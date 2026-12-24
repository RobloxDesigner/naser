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
