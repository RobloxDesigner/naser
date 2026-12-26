import test from "node:test";
import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import vm from "node:vm";
import { root } from "./helpers.mjs";
import worker from "../hub/src/hub-entry.mjs";
import { CONSENT_JS } from "../hub/src/consent.mjs";
import { BUSINESS_JS } from "../hub/src/business-client.mjs";

const ORIGIN = "https://naser.trade";
const PASSWORD = "test-owner-password";
const liveSchema = await readFile(join(root, "tests/fixtures/hub-live-schema.sql"), "utf8");
const migrationDir = join(root, "hub/migrations");
const migrations = await Promise.all((await readdir(migrationDir)).sort().map((name) => readFile(join(migrationDir, name), "utf8")));

// The parts of D1 the Worker uses, on a real SQLite database.
function d1(sqlite) {
  const statement = (sql, args = []) => ({
    bind: (...values) => statement(sql, values),
    first: async () => sqlite.prepare(sql).get(...args) ?? null,
    all: async () => ({ results: sqlite.prepare(sql).all(...args) }),
    run: async () => ({ success: true, meta: sqlite.prepare(sql).run(...args) }),
    sql,
    args
  });
  return {
    prepare: (sql) => statement(sql),
    batch: async (statements) => {
      sqlite.exec("BEGIN");
      try {
        const results = statements.map((item) => sqlite.prepare(item.sql).run(...item.args));
        sqlite.exec("COMMIT");
        return results;
      } catch (error) {
        sqlite.exec("ROLLBACK");
        throw error;
      }
    }
  };
}

function setup(extra = {}) {
  const sqlite = new DatabaseSync(":memory:");
  sqlite.exec(liveSchema);
  for (const sql of migrations) sqlite.exec(sql);
  const env = {
    DB: d1(sqlite),
    QUOTE_REQUESTS: { get: async () => null, put: async () => {}, list: async () => ({ keys: [] }), delete: async () => {} },
    SITE_ORIGIN: ORIGIN,
    ADMIN_PASSWORD: PASSWORD,
    SESSION_SECRET: "test-session-secret-that-is-long-enough",
    BUSINESS_SESSION_SECRET: "test-business-secret-that-is-long-enough",
    ...extra
  };
  const call = (path, { method = "GET", body, cookie, headers = {}, ip = "192.0.2.1" } = {}) =>
    worker.fetch(new Request(ORIGIN + path, {
      method,
      redirect: "manual",
      headers: {
        "cf-connecting-ip": ip,
        ...(method === "GET" ? {} : { Origin: ORIGIN }),
        ...(body === undefined ? {} : { "Content-Type": "application/json" }),
        ...(cookie ? { Cookie: cookie } : {}),
        ...headers
      },
      body: body === undefined ? undefined : JSON.stringify(body)
    }), env, { waitUntil() {} });
  return { sqlite, env, call };
}

const cookiesFrom = (response) => response.headers.getSetCookie().map((value) => value.split(";")[0]).filter((value) => !value.endsWith("="));

async function ownerCookie(call) {
  const response = await call("/api/admin/login", { method: "POST", body: { password: PASSWORD } });
  assert.equal(response.status, 200);
  return cookiesFrom(response)[0];
}

const FACEBOOK = { FACEBOOK_APP_ID: "123", FACEBOOK_APP_SECRET: "test-facebook-secret" };

// Signs in through the whole Facebook flow, with Meta's servers replaced.
async function facebookSignIn(t, call, profile = { id: "42", name: "Pat", email: "" }) {
  const start = await call("/auth/facebook");
  assert.equal(start.status, 302);
  const state = new URL(start.headers.get("location")).searchParams.get("state");
  const requests = [];
  t.mock.method(globalThis, "fetch", async (input, init = {}) => {
    const url = new URL(String(input));
    requests.push({ url, init });
    return Response.json(url.pathname.endsWith("/access_token") ? { access_token: "test-token" } : profile);
  });
  const done = await call(`/auth/facebook/callback?code=abc&state=${encodeURIComponent(state)}`, { cookie: cookiesFrom(start).join("; ") });
  t.mock.restoreAll();
  return { start, done, requests, cookie: cookiesFrom(done).join("; ") };
}

const NOW = "2026-12-24T00:00:00.000Z";
function addListing(sqlite, id, { name = "Shop", website = "https://shop.example/", status = "approved", featured = 0 } = {}) {
  sqlite.prepare("INSERT INTO directory_listings (id, business_name, category, website_url, status, featured, created_at, updated_at) VALUES (?, ?, 'Other', ?, ?, ?, ?, ?)")
    .run(id, name, website, status, featured, NOW, NOW);
}
function addFeatured(sqlite, id, { name = "Shop", website = "https://shop.example/", status = "pending" } = {}) {
  sqlite.prepare("INSERT INTO directory_featured_requests (id, business_name, website_url, status, contact, created_at, updated_at) VALUES (?, ?, ?, ?, 'x', ?, ?)")
    .run(id, name, website, status, NOW, NOW);
}
function own(sqlite, kind, id) {
  const account = sqlite.prepare("SELECT id FROM business_accounts").get().id;
  sqlite.prepare("INSERT INTO business_ownership VALUES (?, ?, ?, ?)").run(kind, id, account, NOW);
}
const listing = (sqlite, id) => sqlite.prepare("SELECT status, featured FROM directory_listings WHERE id = ?").get(id);

test("hub: main pages load, use HTTPS only, and fill in contact details", async () => {
  const { call } = setup({ SUPPORT_EMAIL: ["help", "shop.example"].join("@"), SUPPORT_PHONE: "+1 000" });
  for (const path of ["/", "/privacy", "/terms", "/support", "/refunds", "/disclaimer", "/business", "/website", "/updates", "/announcements", "/delete-account"]) {
    const response = await call(path);
    assert.equal(response.status, 200, path);
    assert.equal(response.headers.get("strict-transport-security"), "max-age=31536000", path);
    assert.doesNotMatch(await response.text(), /\{\{[A-Z_]+\}\}/, path);
  }
  assert.match(await (await call("/privacy")).text(), /mailto:help.shop\.example/);
});

test("hub: contact details fall back to the support page when unset or unsafe", async () => {
  for (const extra of [{}, { SUPPORT_EMAIL: '"><script>x</script>', SUPPORT_PHONE: "<b>" }]) {
    const html = await (await setup(extra).call("/delete-account")).text();
    assert.doesNotMatch(html, /\{\{|mailto:|<script>x/);
    assert.match(html, /Email <a href="\/support">Support<\/a>/);
  }
});

test("hub: parallel wrong owner passwords are limited", async () => {
  const { call } = setup();
  const statuses = await Promise.all(Array.from({ length: 30 }, async () => (await call("/api/admin/login", { method: "POST", body: { password: "wrong" } })).status));
  assert.equal(statuses.filter((status) => status === 401).length, 5);
  assert.equal(statuses.filter((status) => status === 429).length, 25);
  assert.equal((await call("/api/admin/login", { method: "POST", body: { password: PASSWORD }, ip: "192.0.2.2" })).status, 200);
});

test("hub: owner sign-in is refused when attempts can't be counted", async () => {
  const { env, call } = setup();
  env.DB = { prepare() { throw new Error("down"); } };
  assert.equal((await call("/api/admin/login", { method: "POST", body: { password: PASSWORD } })).status, 503);
});

test("hub: expired rate limit rows are removed", async () => {
  const { sqlite, call } = setup();
  sqlite.prepare("INSERT INTO directory_rate_limits VALUES ('old', 3, 1)").run();
  await call("/api/admin/login", { method: "POST", body: { password: "wrong" } });
  assert.equal(sqlite.prepare("SELECT COUNT(*) AS n FROM directory_rate_limits WHERE bucket = 'old'").get().n, 0);
});

test("hub: a copied owner cookie stops working after sign-out", async () => {
  const { call } = setup();
  const cookie = await ownerCookie(call);
  assert.equal((await call("/api/directory/admin", { cookie })).status, 200);
  assert.equal((await call("/api/admin/logout", { method: "POST", cookie, body: {} })).status, 200);
  assert.equal((await call("/api/directory/admin", { cookie })).status, 401);
});

test("hub: approving a featured request never publishes or features a different business", async () => {
  const { sqlite, call } = setup();
  addListing(sqlite, "same-name", { website: "https://other.example/", status: "approved" });
  addListing(sqlite, "waiting", { status: "pending" });
  addFeatured(sqlite, "f1");
  const cookie = await ownerCookie(call);
  const approve = () => call("/api/directory/admin/featured/f1", { method: "PATCH", cookie, body: { status: "approved" } });
  const first = await (await approve()).json();
  assert.equal(first.ok, true);
  assert.match(first.notice, /nothing is featured yet/);
  assert.deepEqual({ ...listing(sqlite, "same-name") }, { status: "approved", featured: 0 });
  assert.deepEqual({ ...listing(sqlite, "waiting") }, { status: "pending", featured: 0 });

  sqlite.prepare("UPDATE directory_listings SET status = 'approved' WHERE id = 'waiting'").run();
  assert.equal((await (await approve()).json()).notice, "");
  assert.equal(listing(sqlite, "waiting").featured, 1);
  assert.equal(listing(sqlite, "same-name").featured, 0);
  await call("/api/directory/admin/featured/f1", { method: "PATCH", cookie, body: { status: "hidden" } });
  assert.equal(listing(sqlite, "waiting").featured, 0);
});

test("hub: Facebook sign-in stays off without credentials", async () => {
  const { call } = setup();
  assert.equal((await (await call("/api/business/providers")).json()).facebook, false);
  assert.match((await call("/auth/facebook")).headers.get("location"), /error=facebook-unavailable$/);
});

test("hub: Facebook sign-in works without an email and lasts 12 hours", async (t) => {
  const { sqlite, call } = setup(FACEBOOK);
  const { start, done, requests, cookie } = await facebookSignIn(t, call);
  assert.equal(new URL(start.headers.get("location")).searchParams.get("redirect_uri"), ORIGIN + "/auth/facebook/callback");
  assert.doesNotMatch(start.headers.get("location"), /test-facebook-secret/);
  assert.equal(done.status, 303);
  assert.ok(done.headers.getSetCookie().some((value) => /Max-Age=43200/.test(value) && /HttpOnly/.test(value) && /Secure/.test(value)));
  assert.match(requests[1].url.searchParams.get("appsecret_proof"), /^[0-9a-f]{64}$/);
  assert.equal(requests[1].url.searchParams.has("access_token"), false);
  assert.equal(sqlite.prepare("SELECT provider FROM business_accounts").get().provider, "facebook");
  assert.equal((await (await call("/api/business/me", { cookie })).json()).signedIn, true);
});

test("hub: Facebook sign-in rejects a state from another browser", async (t) => {
  const { sqlite, call } = setup(FACEBOOK);
  const mine = await call("/auth/facebook");
  const theirs = await call("/auth/facebook");
  const state = new URL(theirs.headers.get("location")).searchParams.get("state");
  const fetchMock = t.mock.method(globalThis, "fetch", async () => { throw new Error("must not be called"); });
  const done = await call(`/auth/facebook/callback?code=abc&state=${encodeURIComponent(state)}`, { cookie: cookiesFrom(mine).join("; ") });
  assert.match(done.headers.get("location"), /error=facebook$/);
  assert.equal(fetchMock.mock.callCount(), 0);
  assert.equal(sqlite.prepare("SELECT COUNT(*) AS n FROM business_accounts").get().n, 0);
});

test("hub: business sign-out ends the session", async (t) => {
  const { call } = setup(FACEBOOK);
  const { cookie } = await facebookSignIn(t, call);
  assert.equal((await call("/api/business/logout", { method: "POST", cookie })).status, 200);
  assert.equal((await call("/api/business/me", { cookie })).status, 401);
});

test("hub: editing the website of an approved featured request removes the old spot", async (t) => {
  const { sqlite, call } = setup(FACEBOOK);
  const { cookie } = await facebookSignIn(t, call);
  addListing(sqlite, "l1", { featured: 1 });
  addFeatured(sqlite, "f1", { status: "approved" });
  own(sqlite, "featured", "f1");
  const response = await call("/api/business/featured/f1", { method: "PATCH", cookie, body: { websiteUrl: "https://new.example/" } });
  assert.equal(response.status, 200);
  assert.equal(listing(sqlite, "l1").featured, 0);
});

test("hub: deleting an account removes everything it owns and nothing else", async (t) => {
  const { sqlite, call } = setup(FACEBOOK);
  const { cookie } = await facebookSignIn(t, call);
  addListing(sqlite, "mine", { website: "https://mine.example/" });
  addListing(sqlite, "not-mine", { featured: 1 });
  addFeatured(sqlite, "f1", { status: "approved" });
  addFeatured(sqlite, "f2", { status: "approved" });
  own(sqlite, "listings", "mine");
  own(sqlite, "featured", "f1");
  own(sqlite, "featured", "f2");

  assert.equal((await call("/api/business/account", { method: "DELETE" })).status, 401);
  assert.equal((await call("/api/business/account", { method: "DELETE", cookie, headers: { Origin: "https://evil.example" } })).status, 403);
  assert.ok(listing(sqlite, "mine"));

  assert.equal((await call("/api/business/account", { method: "DELETE", cookie })).status, 200);
  assert.equal(listing(sqlite, "mine"), undefined);
  assert.deepEqual({ ...listing(sqlite, "not-mine") }, { status: "approved", featured: 0 });
  for (const table of ["business_accounts", "business_ownership", "directory_featured_requests"]) {
    assert.equal(sqlite.prepare(`SELECT COUNT(*) AS n FROM ${table}`).get().n, 0, table);
  }
  assert.equal((await call("/api/business/me", { cookie })).status, 401);
});

test("hub: the migration keeps existing accounts", () => {
  const sqlite = new DatabaseSync(":memory:");
  sqlite.exec(liveSchema);
  sqlite.prepare("INSERT INTO business_accounts VALUES ('a', 'google', 's', 'e', 'n', ?, ?)").run(NOW, NOW);
  for (const sql of migrations) sqlite.exec(sql);
  assert.deepEqual({ ...sqlite.prepare("SELECT * FROM business_accounts").get() },
    { id: "a", provider: "google", provider_sub: "s", email: "e", display_name: "n", created_at: NOW, updated_at: NOW });
});

test("hub: no page loads the tracker by itself", async () => {
  const { call } = setup();
  for (const path of ["/", "/privacy", "/directory", "/business"]) {
    assert.doesNotMatch(await (await call(path)).text(), /tracker\.metricool\.com/, path);
  }
  for (const path of ["/", "/privacy"]) assert.match(await (await call(path)).text(), /src="\/js\/consent\.js"/, path);
  assert.match((await call("/js/consent.js")).headers.get("content-type"), /javascript/);
});

test("hub: browser scripts parse", () => {
  new vm.Script(CONSENT_JS);
  new vm.Script(`(async () => {${BUSINESS_JS}})`);
});

const tasksPath = "/api/admin/tasks";

test("hub: private tasks require an active owner session and same-origin edits", async (t) => {
  const { call } = setup(FACEBOOK);
  const business = await facebookSignIn(t, call);
  const cookie = await ownerCookie(call);
  const list = await call(tasksPath, { cookie });
  assert.equal(list.status, 200);
  assert.equal(list.headers.get("cache-control"), "no-store");
  const { tasks } = await list.json();
  const item = tasksPath + "/" + tasks[0].id;
  assert.equal((await call(tasksPath, { cookie: business.cookie })).status, 401);
  for (const [method, path] of [["GET", tasksPath], ["POST", tasksPath], ["PATCH", item], ["DELETE", item]]) {
    assert.equal((await call(path, { method })).status, 401);
    if (method === "GET") continue;
    for (const Origin of ["", "https://other.example"]) {
      assert.equal((await call(path, { method, cookie, headers: { Origin } })).status, 403);
    }
  }
  assert.deepEqual((await (await call(tasksPath, { cookie })).json()).tasks, tasks);
  await call("/api/admin/logout", { method: "POST", cookie });
  assert.equal((await call(tasksPath, { cookie })).status, 401);
});

test("hub: task changes persist, preserve omitted fields and never recreate removed tasks", async () => {
  const { call } = setup();
  const cookie = await ownerCookie(call);
  const list = async () => (await (await call(tasksPath, { cookie })).json()).tasks;
  const initial = await list();
  assert.deepEqual(new Set(initial.map((task) => task.project)), new Set(["web", "directory", "siege", "roleplay", "hq", "studio"]));
  assert.ok(initial.every((task) => task.status === "todo" && !task.assignee && !task.dueDate));
  const create = await call(tasksPath, { method: "POST", cookie, body: { title: "  Check the roster  ", project: "siege" } });
  assert.equal(create.status, 201);
  const { task } = await create.json();
  assert.equal(task.title, "Check the roster");
  assert.equal(task.priority, "medium");
  assert.equal(task.status, "todo");
  assert.ok(Number.isFinite(Date.parse(task.updatedAt)));
  const path = tasksPath + "/" + task.id;
  const patch = (body) => call(path, { method: "PATCH", cookie, body });
  const changes = { notes: "Player's report\nSecond line", status: "in_progress", priority: "high", assignee: "QA", dueDate: "2028-02-29" };
  assert.equal((await patch(changes)).status, 200);
  const { task: done } = await (await patch({ status: "done", dueDate: "" })).json();
  assert.deepEqual(done, { ...task, ...changes, status: "done", dueDate: "", updatedAt: done.updatedAt });
  assert.deepEqual(await list(), [done, ...initial]);
  assert.equal((await call(path, { method: "DELETE", cookie })).status, 200);
  assert.equal((await patch({ status: "todo" })).status, 404);
  assert.deepEqual(await list(), initial);
  const first = tasksPath + "/" + initial[0].id;
  assert.equal((await call(first, { method: "DELETE", cookie })).status, 200);
  assert.equal((await call(first, { method: "DELETE", cookie })).status, 404);
  assert.deepEqual(await list(), initial.slice(1));
});

test("hub: task input is validated before writing", async () => {
  const { call, sqlite } = setup();
  const cookie = await ownerCookie(call);
  const post = (body, headers) => call(tasksPath, { method: "POST", cookie, body, headers });
  const { tasks } = await (await call(tasksPath, { cookie })).json();
  const path = tasksPath + "/" + tasks[0].id;
  for (const body of [{}, null, [], { title: " " }, { assignee: 123 }, { title: "x".repeat(121) },
    { notes: "x".repeat(2001) }, { assignee: "x".repeat(81) }, { project: "other" }, { priority: "urgent" },
    { status: "open" }, { dueDate: "2027-02-29" }, { dueDate: "01/01/2027" }, { id: "changed" }]) {
    assert.equal((await call(path, { method: "PATCH", cookie, body })).status, 400);
  }
  assert.equal((await post({ title: "Missing project" })).status, 400);
  assert.equal((await post({ project: "hq" })).status, 400);
  assert.equal((await post({}, { "Content-Type": "text/plain" })).status, 415);
  assert.equal((await post({ notes: "x".repeat(17000) })).status, 413);
  assert.equal((await call(tasksPath, { method: "DELETE", cookie })).status, 405);
  assert.deepEqual((await (await call(tasksPath, { cookie })).json()).tasks, tasks);
  sqlite.exec("DROP TABLE staff_tasks");
  assert.equal((await call(tasksPath, { cookie })).status, 503);
});

test("hub: staff page uses owner sessions, safe scripts and private responses", async (t) => {
  const { call } = setup();
  const business = await facebookSignIn(t, call);
  const path = "/admin/staff";
  for (const cookie of ["", business.cookie]) {
    const page = await call(path, { cookie });
    const html = await page.text();
    assert.match(html, /Owner sign-in/);
    assert.doesNotMatch(html, /id="work"|id="editor"/);
    assert.equal(page.headers.get("cache-control"), "no-store");
  }
  const cookie = await ownerCookie(call);
  const page = await call(path, { cookie });
  const html = await page.text();
  assert.equal(page.headers.get("cache-control"), "no-store");
  assert.match(page.headers.get("x-robots-tag"), /noindex/);
  assert.match(page.headers.get("content-security-policy"), /frame-ancestors 'none'/);
  assert.match(html, /id="work"/);
  assert.match(html, /id="editor"/);
  assert.match(html, /https:\/\/naser\.trade\//);
  for (const account of ["757naserllc", "@nasertrade", "@dev.naser", "DeveloperNaser", "backyards studios"]) {
    assert.ok(html.includes(account), account);
  }
  for (const name of ["requests", "directory"]) {
    assert.match(await (await call("/admin/" + name, { cookie })).text(), /href="\/admin\/staff"/);
  }
  assert.equal(await (await call(path, { cookie, method: "HEAD" })).text(), "");
  assert.equal((await call(path, { cookie, method: "POST" })).status, 405);
  const js = await call("/js/staff-hub.js");
  assert.match(js.headers.get("content-type"), /javascript/);
  new vm.Script(await js.text());
  assert.match((await call("/staff-hub.css")).headers.get("content-type"), /text\/css/);
  await call("/api/admin/logout", { cookie, method: "POST" });
  assert.match(await (await call(path, { cookie })).text(), /Owner sign-in/);
});

test("hub: the home page points visitors to current Naser services", async () => {
  const { call } = setup();
  const home = await (await call("/")).text();
  assert.match(home, /independent web studio, community hub and Roblox game development workspace in Newport News, Virginia/);
  assert.match(home, /v0\.35 is in private beta on Roblox for approved playtesters/);
  assert.match(home, /href="\/build">Naser Trade/);
  assert.doesNotMatch(home, /trade\.naser|private beta opens December 23|id="editor"/);
});

test("staff deployment: real hub session checks and isolated task persistence", async () => {
  const { default: isolated } = await import("../hub/src/staff-route.mjs");
  const { env, call, sqlite } = setup();
  const staffDb = new DatabaseSync(":memory:");
  staffDb.exec(await readFile(join(migrationDir, "0002_staff_tasks.sql"), "utf8"));
  staffDb.exec(await readFile(join(root, "hub/staff-migrations/0001_verify_release.sql"), "utf8"));
  const cookie = await ownerCookie(call);
  const bindings = { HUB: { fetch: req => worker.fetch(req, env, {}) }, DB: d1(staffDb) };
  const fetchStaff = (path, method = "GET", data) => isolated.fetch(new Request(ORIGIN + "/admin/staff" + path, {
    method, headers: { Cookie: cookie, Origin: ORIGIN, "Content-Type": "application/json" },
    body: data ? JSON.stringify(data) : undefined
  }), bindings);
  assert.match(await (await fetchStaff("")).text(), /id="work"/);
  const listing = await fetchStaff("/tasks");
  assert.equal(listing.status, 200);
  assert.equal((await listing.json()).tasks.length, 15);
  const { task } = await (await fetchStaff("/tasks", "POST", { title: "Private test", project: "web" })).json();
  assert.equal((await fetchStaff("/tasks/" + task.id, "PATCH", { status: "done" })).status, 200);
  assert.equal(staffDb.prepare("SELECT status FROM staff_tasks WHERE id = ?").get(task.id).status, "done");
  assert.equal(sqlite.prepare("SELECT id FROM staff_tasks WHERE id = ?").get(task.id), undefined);
  assert.equal((await fetchStaff("/tasks/" + task.id, "DELETE")).status, 200);
  await call("/api/admin/logout", { cookie, method: "POST" });
  assert.equal((await fetchStaff("/tasks")).status, 401);
  assert.match(await (await fetchStaff("")).text(), /id="login"/);
  staffDb.close();
  sqlite.close();
});

const launchDone = "2026-12-24T21:08:52.911Z";
const newRequest = "2026-12-24T21:10:00.000Z";
const firstTick = Date.parse("2026-12-24T21:30:00.000Z");

async function scheduledStaff(t) {
  const { default: isolated } = await import("../hub/src/staff-route.mjs");
  const { env: hub, sqlite: directory, call } = setup();
  const staff = new DatabaseSync(":memory:");
  t.after(() => { staff.close(); directory.close(); });
  const loadSql = file => readFile(join(root, "hub", file), "utf8");
  staff.exec(await loadSql("migrations/0002_staff_tasks.sql"));
  staff.exec(await loadSql("staff-migrations/0001_verify_release.sql"));
  staff.prepare("UPDATE staff_tasks SET status = 'done', updated_at = ?").run(launchDone);
  staff.exec(await loadSql("staff-migrations/0002_request_sync.sql"));
  const quotes = new Map();
  const env = {
    HUB: { fetch: req => worker.fetch(req, hub, {}) },
    DB: d1(staff), DIRECTORY: d1(directory),
    QUOTE_REQUESTS: {
      async list({ prefix, cursor = 0 }) {
        assert.equal(prefix, "quote:");
        const keys = [...quotes.keys()].slice(cursor, cursor + 2).map(name => ({ name }));
        return { keys, cursor: cursor + 2, list_complete: cursor + 2 >= quotes.size };
      },
      async get(keys, type) {
        assert.equal(type, "text");
        assert.ok(keys.length <= 100);
        return new Map(keys.map(k => [k, typeof quotes.get(k) === "string" ? quotes.get(k) : JSON.stringify(quotes.get(k))]));
      }
    }
  };
  const cookie = await ownerCookie(call);
  const dashboard = async () => {
    const req = new Request(ORIGIN + "/admin/staff/tasks", { headers: { Cookie: cookie } });
    const response = await isolated.fetch(req, env);
    assert.equal(response.status, 200);
    return response.json();
  };
  const quote = (id, createdAt = newRequest, status = "new") =>
    quotes.set("quote:" + id, { id, createdAt, status, preferredContact: "PRIVATE_CONTACT", needs: "PRIVATE_NOTES" });
  const tick = (scheduledTime = firstTick) => isolated.scheduled({ scheduledTime }, env);
  const send = (inquiries, origin = ORIGIN, session = cookie) =>
    isolated.fetch(new Request(ORIGIN + "/admin/staff/tasks/inquiries", {
      method: "POST", headers: { Origin: origin, Cookie: session, "Content-Type": "application/json" },
      body: JSON.stringify({ inquiries })
    }), env);
  return { env, staff, directory, dashboard, quote, tick, quotes, send };
}

test("staff schedule: a half-hour check creates only new review tasks, with no customer data", async t => {
  const { staff, directory, dashboard, quote, quotes, tick } = await scheduledStaff(t);
  quotes.set("quote:corrupt", "{");
  const before = await dashboard();
  assert.equal(before.lastCheckedAt, null);
  assert.equal(before.tasks.length, 15);
  assert.equal(new Set(before.suggestions.map(s => s.project)).size, 6);
  quote("new-quote");
  quote("at-cutoff", launchDone);
  quote("old-quote", "2026-12-24T19:00:00.000Z");
  quote("contacted", newRequest, "contacted");
  quote("finished", newRequest, "done");
  directory.exec(`
    CREATE TABLE hq_claims (id TEXT PRIMARY KEY, status TEXT, created_at TEXT);
    CREATE TABLE hq_verifications (id TEXT PRIMARY KEY, status TEXT, created_at TEXT);
    INSERT INTO hq_claims VALUES ('claim', 'pending', '${newRequest}');
    INSERT INTO hq_verifications VALUES ('verification', 'pending', '${newRequest}');
    INSERT INTO directory_listings (id, business_name, category, website_url, description, sample, created_at, updated_at) VALUES
      ('new-quote', 'PRIVATE_NAME', 'food', '', '', 0, '${newRequest}', '${newRequest}'),
      ('sample', 'PRIVATE_NAME', 'food', '', '', 1, '${newRequest}', '${newRequest}'),
      ('old', 'PRIVATE_NAME', 'food', '', '', 0, '${launchDone}', '${newRequest}');
    INSERT INTO directory_promos (id, business_name, website_url, headline, weekly_price, status, created_at, updated_at) VALUES
      ('promo', 'PRIVATE_NAME', '', '', 10, 'pending', '${newRequest}', '${newRequest}'),
      ('seen', 'PRIVATE_NAME', '', '', 10, 'approved', '${newRequest}', '${newRequest}');
    INSERT INTO directory_featured_requests (id, business_name, website_url, created_at, updated_at)
      VALUES ('featured', 'PRIVATE_NAME', '', '${newRequest}', '${newRequest}');`);
  await tick();
  const result = await dashboard();
  assert.equal(result.lastCheckedAt, new Date(firstTick).toISOString());
  assert.equal(result.checkFailed, false);
  assert.equal(result.tasks.filter(r => r.status === "done").length, 15);
  const added = result.tasks.filter(r => r.status === "todo");
  assert.deepEqual(added.map(r => r.project).sort(), ["directory", "directory", "directory", "hq", "hq", "web"]);
  assert.ok(added.every(r => r.priority === "high"));
  assert.doesNotMatch(JSON.stringify(added), /PRIVATE_|at-cutoff|sample|contacted|finished|seen|old-quote/);
  assert.equal(directory.prepare("SELECT status FROM directory_promos WHERE id='promo'").get().status, "pending");

  // A completed or deleted review stays that way even if the submission is still pending.
  staff.prepare("UPDATE staff_tasks SET status='done',title='Handled' WHERE id=?").run(added[0].id);
  staff.prepare("DELETE FROM staff_tasks WHERE id=?").run(added[1].id);
  await tick();
  quote("late-visibility", "2026-12-24T21:15:00.000Z");
  await tick(firstTick + 1800000);
  const after = await dashboard();
  assert.equal(after.tasks.length, 21);
  assert.equal(after.tasks.filter(r => r.status === "done").length, 16);
  assert.match(after.tasks[0].notes, /late-visibility/);
  assert.ok(after.tasks.some(r => r.title === "Handled"));
});

test("staff schedule: an outage keeps the last success, retries missing requests and never logs private data", async t => {
  const { env, dashboard, quote, tick, directory } = await scheduledStaff(t);
  await tick();
  const realGet = env.QUOTE_REQUESTS.get;
  env.QUOTE_REQUESTS.get = async () => { throw new Error("PRIVATE_DATA"); };
  quote("retry");
  directory.exec(`INSERT INTO directory_featured_requests (id, business_name, website_url, created_at, updated_at)
      VALUES ('featured', 'PRIVATE_NAME', '', '${newRequest}', '${newRequest}')`);
  await assert.rejects(tick(firstTick + 1800000), { message: "Staff request check failed for quotes" });
  const partial = await dashboard();
  assert.equal(partial.checkFailed, true);
  assert.equal(partial.lastCheckedAt, new Date(firstTick).toISOString());
  assert.equal(partial.tasks.length, 16);
  env.QUOTE_REQUESTS.get = realGet;
  await tick(firstTick + 3600000);
  const restored = await dashboard();
  assert.equal(restored.checkFailed, false);
  assert.equal(restored.tasks.length, 17);
  assert.equal(restored.lastCheckedAt, new Date(firstTick + 3600000).toISOString());
});

test("staff schedule: rolled back writes leave no receipts and repeated ticks do not duplicate tasks", async t => {
  const { staff, dashboard, quote, tick } = await scheduledStaff(t);
  quote("persistent");
  staff.exec("CREATE TRIGGER stop_insert BEFORE INSERT ON staff_request_receipts BEGIN SELECT RAISE(ABORT, 'test'); END");
  await assert.rejects(tick(), /check failed for quotes/);
  assert.equal((await dashboard()).tasks.length, 15);
  staff.exec("DROP TRIGGER stop_insert");
  await Promise.all([tick(), tick()]);
  assert.equal((await dashboard()).tasks.length, 16);
  assert.equal(staff.prepare("SELECT COUNT(*) AS n FROM staff_request_receipts").get().n, 1);
});

test("staff inbox: owner-only references exclude customer details and cannot re-open a task", async t => {
  const { dashboard, send, staff } = await scheduledStaff(t);
  const ref = { id: "q-2345", createdAt: newRequest };
  assert.equal((await send([ref], ORIGIN, "")).status, 401);
  assert.equal((await send([ref], "https://other.example")).status, 403);
  for (const bad of [[], {}, [{ ...ref, senderName: "PRIVATE_NAME" }], [{ ...ref, id: "invalid / id" }],
    [{ ...ref, createdAt: "later" }], Array(51).fill(ref)]) {
    assert.equal((await send(bad)).status, 400);
  }
  assert.equal((await send([ref, ref, { id: "previous", createdAt: launchDone }])).status, 200);
  const items = await dashboard();
  assert.equal(items.tasks.length, 16);
  assert.match(items.tasks[0].title, /creator inquiry/);
  staff.prepare("UPDATE staff_tasks SET status='done' WHERE id=?").run(items.tasks[0].id);
  await send([ref]);
  const after = await dashboard();
  assert.equal(after.tasks.length, 16);
  assert.ok(after.tasks.every(r => r.status === "done"));
});
