import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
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
