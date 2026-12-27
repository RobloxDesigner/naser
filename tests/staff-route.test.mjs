import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import hub from "../hub/src/hub-entry.mjs";
import worker from "../hub/src/staff-route.mjs";

const origin = "https://naser.trade";
const page = "/admin/staff";
const tasks = page + "/tasks";
const owner = `naser_owner_session=v1.${Date.now() + 3600000}.${"A".repeat(43)}`;
const session = { Cookie: `theme=dark; ${owner}; business_session=private`, Authorization: "Bearer unrelated" };

function auth(status, overrides = {}) {
  return new Response(null, { status, headers: {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Robots-Tag": "noindex, nofollow",
    ...overrides
  } });
}

function setup(check = () => auth(200)) {
  const calls = [];
  const queries = [];
  const env = {
    HUB: { async fetch(input, init) {
      const request = new Request(input, init);
      calls.push(request);
      return request.headers.get("cookie") ? check() : auth(401);
    } },
    DB: { prepare(sql) {
      queries.push(sql);
      return { all: async () => ({ results: [{ title: "Private task" }] }) };
    } }
  };
  const call = (path, headers = {}, method = "GET") =>
    worker.fetch(new Request(origin + path, { method, headers }), env);
  return { call, calls, queries };
}

test("staff route: signed-out visitors get the owner form and cannot read or change tasks", async () => {
  const { call, queries } = setup(() => auth(401));
  for (const headers of [{}, session]) {
    const response = await call(page, headers);
    assert.equal(response.status, 200);
    assert.match(response.headers.get("cache-control"), /no-store/);
    const html = await response.text();
    assert.match(html, /id="login"/);
    assert.ok(html.includes('action="/admin/staff/login"'));
    assert.doesNotMatch(html, /id="editor"|id="work"/);
    const item = tasks + "/" + "a".repeat(32);
    for (const [method, path] of [["GET", tasks], ["POST", tasks], ["PATCH", item], ["DELETE", item]]) {
      const denied = await call(path, { ...headers, Origin: origin }, method);
      assert.equal(denied.status, 401, method);
      assert.match(denied.headers.get("cache-control"), /no-store/);
    }
  }
  assert.equal(queries.length, 0);
});

test("staff route: each private request checks only the owner cookie with the bound hub", async () => {
  let signedIn = true;
  const { call, calls, queries } = setup(() => auth(signedIn ? 200 : 401));
  const response = await call(page + "?source=private", session);
  assert.equal(response.status, 200);
  assert.match(response.headers.get("cache-control"), /no-store/);
  assert.match(response.headers.get("x-robots-tag"), /noindex/);
  assert.match(response.headers.get("content-security-policy"), /frame-ancestors 'none'/);
  const html = await response.text();
  assert.match(html, /id="editor"/);
  assert.match(html, /href="\/admin\/staff\/staff-hub\.css"/);
  assert.match(html, /src="\/admin\/staff\/staff-hub\.js"/);
  assert.ok(!html.includes(owner));

  const list = await call(tasks, session);
  assert.equal(list.status, 200);
  assert.match(list.headers.get("cache-control"), /no-store/);
  assert.deepEqual((await list.json()).tasks, [{ title: "Private task" }]);
  const crossOrigin = await call(tasks, { ...session, Origin: "https://other.example" }, "POST");
  assert.equal(crossOrigin.status, 403);
  signedIn = false;
  assert.equal((await call(tasks, session)).status, 401);
  assert.equal(queries.length, 1);

  assert.ok(calls.filter(r => r.headers.has("cookie")).length >= 3);
  for (const request of calls) {
    assert.equal(request.url, origin + "/api/directory/admin");
    assert.equal(request.method, "HEAD");
    assert.equal(request.redirect, "manual");
    assert.equal(request.body, null);
    assert.equal(request.headers.has("authorization"), false);
    if (request.headers.has("cookie")) assert.equal(request.headers.get("cookie"), owner);
  }
});

test("staff route: unexpected auth responses and outages fail closed", async () => {
  for (const check of [
    () => { throw new Error("Private service error"); },
    () => auth(503),
    () => auth(302, { Location: origin + "/" }),
    () => auth(200, { "Content-Type": "text/html" }),
    () => auth(200, { "Cache-Control": "public" }),
    () => auth(200, { "X-Robots-Tag": "index" })
  ]) {
    const { call, queries } = setup(check);
    for (const path of [page, tasks]) {
      const response = await call(path, session);
      assert.equal(response.status, 503, String(check));
      assert.match(response.headers.get("cache-control"), /no-store/);
      assert.doesNotMatch(await response.text(), /Private service error|id="editor"|Private task/);
    }
    assert.equal(queries.length, 0);
  }
});

test("staff route: assets stay inside the staff prefix and unrelated paths are rejected", async () => {
  const { call, calls, queries } = setup();
  const css = await call(page + "/staff-hub.css");
  assert.equal(css.status, 200);
  assert.match(css.headers.get("content-type"), /text\/css/);
  const script = await call(page + "/staff-hub.js");
  assert.equal(script.status, 200);
  assert.match(script.headers.get("content-type"), /javascript/);
  const js = await script.text();
  new vm.Script(js);
  assert.ok(js.includes(tasks));
  assert.ok(js.includes("/admin/staff/login") && js.includes("/admin/staff/logout"));
  assert.ok(js.includes("/api/admin/login") && js.includes("/api/admin/logout"));
  for (const path of ["/admin/requests", "/api/admin/login", "/admin/staffing", page + "/unknown"]) {
    assert.equal((await call(path, session)).status, 404, path);
  }
  assert.equal(calls.length, 0);
  assert.equal(queries.length, 0);
});

test("staff route: rejects public auth endpoints, duplicate cookies and unexpected hosts", async () => {
  const { call, queries, calls } = setup();
  assert.equal((await call(tasks, { Cookie: owner + "; " + owner })).status, 401);
  assert.equal(calls.length, 0);
  const env = { HUB: { fetch: async () => auth(200) } };
  const request = url => new Request(url + tasks, { headers: session });
  assert.equal((await worker.fetch(request(origin), env)).status, 503);
  assert.equal((await worker.fetch(request("https://example.org"), env)).status, 404);
  assert.equal((await worker.fetch(request("http://naser.trade"), env)).status, 404);
  assert.equal(queries.length, 0);
});

const login = page + "/login", logout = page + "/logout";
const posted = { Origin: origin, "Content-Type": "application/json", "cf-connecting-ip": "192.0.2.12" };
const send = (env, path, body, headers = {}) => worker.fetch(new Request(origin + path, {
  method: "POST", headers: { ...posted, ...headers }, body
}), env);

test("staff route: sign-in and sign-out accept only same-origin POSTs to the exact routes", async () => {
  const { call, calls } = setup();
  for (const path of [login, logout]) {
    for (const method of ["GET", "HEAD", "PUT", "OPTIONS"]) {
      assert.equal((await call(path, posted, method)).status, 405);
    }
    for (const Origin of ["", "null", "https://other.example"]) {
      assert.equal((await call(path, { ...posted, Origin }, "POST")).status, 403);
    }
    assert.equal((await call(path + "/other", posted, "POST")).status, 404);
  }
  assert.equal((await call(login, { ...posted, "Content-Type": "text/plain" }, "POST")).status, 415);
  assert.equal((await call(logout, { ...posted, Cookie: owner + "; " + owner }, "POST")).status, 401);
  assert.equal(calls.length, 0);
});

test("staff route: unavailable or public owner checks prevent sending login data", async () => {
  for (const check of [() => auth(200), () => auth(404), () => auth(401, { "Cache-Control": "public" }),
    () => auth(401, { "X-Robots-Tag": "index" }), () => { throw new Error("Internal error"); }]) {
    const calls = [];
    const result = await send({ HUB: { fetch(req) { calls.push(req); return check(); } } }, login, "{}");
    assert.equal(result.status, 503);
    assert.match(result.headers.get("cache-control"), /no-store/);
    assert.match((await result.json()).error, /sign-in is temporarily unavailable/);
    assert.deepEqual(calls.map(r => r.method), ["HEAD"]);
  }
  const onlyHead = [];
  const env = { HUB: { fetch(req) { onlyHead.push(req.method); return auth(401); } } };
  assert.equal((await send(env, login, "x".repeat(8193))).status, 413);
  assert.deepEqual(onlyHead, ["HEAD"]);
});

test("staff route: login never relays redirects, arbitrary cookies or unverified sessions", async () => {
  for (const reply of [
    () => auth(302, { Location: "https://elsewhere.example/" }),
    () => auth(200, { "Set-Cookie": owner }),
    () => auth(200, { "Set-Cookie": "business_session=unrelated" }),
    () => auth(200, { "Set-Cookie": owner + "; Path=/; HttpOnly; SameSite=Strict; Max-Age=43200; Secure" }),
    () => auth(503)
  ]) {
    const env = { HUB: { fetch: req => req.method === "HEAD" ? auth(401) : reply() } };
    const result = await send(env, login, "{}");
    assert.equal(result.status, 503);
    assert.equal(result.headers.has("location"), false);
    assert.equal(result.headers.has("set-cookie"), false);
  }
});

test("staff route: real hub limits login, validates the cookie and revokes it on logout", async (t) => {
  const sqlite = new DatabaseSync(":memory:");
  t.after(() => sqlite.close());
  for (const name of ["./fixtures/hub-live-schema.sql", "../hub/migrations/0001_facebook_and_signed_out_sessions.sql"]) {
    sqlite.exec(readFileSync(new URL(name, import.meta.url), "utf8"));
  }
  const prepare = (sql, args = []) => ({
    bind: (...values) => prepare(sql, values),
    first: async () => sqlite.prepare(sql).get(...args) ?? null,
    all: async () => ({ results: sqlite.prepare(sql).all(...args) }),
    run: async () => ({ meta: sqlite.prepare(sql).run(...args) })
  });
  const service = { ADMIN_PASSWORD: "fixture-owner", DB: { prepare }, SITE_ORIGIN: origin };
  const calls = [];
  const env = { HUB: { fetch(req) {
    calls.push(req);
    return hub.fetch(req, service, { waitUntil() {} });
  } } };
  const data = JSON.stringify({ password: service.ADMIN_PASSWORD });
  for (let i = 0; i < 5; i++) {
    const wrong = await send(env, login, '{"password":"invalid"}', { "x-forwarded-for": "192.0.2." + i });
    assert.equal(wrong.status, 401);
    assert.equal(wrong.headers.has("set-cookie"), false);
  }
  const limited = await send(env, login, data);
  assert.equal(limited.status, 429);
  assert.match(limited.headers.get("retry-after"), /^\d+$/);
  const signIn = await send(env, login + "?ignored=1", data, { ...session, "cf-connecting-ip": "192.0.2.15" });
  assert.equal(signIn.status, 200);
  assert.deepEqual(await signIn.json(), { ok: true });
  assert.equal(signIn.headers.get("cache-control"), "no-store");
  const cookie = signIn.headers.get("set-cookie").split(";")[0];
  assert.match(cookie, /^naser_owner_session=v1\./);
  assert.match(signIn.headers.get("set-cookie"), /HttpOnly; SameSite=Strict; Max-Age=43200; Secure/);
  const dashboard = () => worker.fetch(new Request(origin + page, { headers: { Cookie: cookie } }), env);
  assert.match(await (await dashboard()).text(), /id="editor"/);
  const signOut = await send(env, logout + "?ignored=1", "ignored", { ...session, Cookie: "other=ignored; " + cookie });
  assert.equal(signOut.status, 200);
  assert.match(signOut.headers.get("set-cookie"), /^naser_owner_session=; .*Max-Age=0; Secure$/);
  assert.match(await (await dashboard()).text(), /id="login"/);

  for (const req of calls) {
    assert.equal(req.redirect, "manual");
    assert.equal(req.headers.has("authorization"), false);
    assert.equal(req.headers.has("x-forwarded-for"), false);
    if (req.method === "HEAD") {
      assert.equal(req.url, origin + "/api/directory/admin");
    } else if (req.url === origin + "/api/admin/login") {
      assert.equal(req.headers.has("cookie"), false);
      assert.match(req.headers.get("cf-connecting-ip"), /^192\.0\.2\.(12|15)$/);
    } else {
      assert.equal(req.url, origin + "/api/admin/logout");
      assert.equal(req.headers.get("cookie"), cookie);
      assert.equal(req.body, null);
    }
  }
});

test("Naser Hub uses the same name on team, owner and mobile launch screens", async () => {
  const { call, queries } = setup();
  const team = page + "/team";
  for (const [path, headers, title] of [
    [team, {}, "Naser Hub"],
    [team, session, "Naser Hub"],
    [page, {}, "Naser Hub · Owner sign-in"],
    [page, session, "Naser Hub · Dashboard"]
  ]) {
    const html = await (await call(path, headers)).text();
    assert.ok(html.includes(`<title>${title}</title>`));
    assert.ok(html.includes('name="apple-mobile-web-app-title" content="Naser Hub"'));
    assert.ok(html.includes('name="application-name" content="Naser Hub"'));
    assert.ok(html.includes('property="og:title" content="Naser Hub"'));
    assert.ok(html.includes('rel="apple-touch-icon"'));
    if (path === team) {
      assert.match(html, /<h1>Naser Hub<\/h1>/);
      assert.match(html, /role="status"/);
      assert.doesNotMatch(html, /@naser|Private task/);
    }
  }
  const icon = await call(team + "/icon.png");
  assert.equal(icon.headers.get("content-type"), "image/png");
  const png = Buffer.from(await icon.arrayBuffer());
  assert.equal(png.toString("ascii", 1, 4), "PNG");
  assert.equal(png.readUInt32BE(16), 180);
  assert.equal(png.readUInt32BE(20), 180);
  assert.equal(queries.length, 0);
});
