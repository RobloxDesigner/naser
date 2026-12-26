import test from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import worker from "../hub/src/staff-route.mjs";

const origin = "https://naser.trade",
  path = "/admin/staff/team";
const owner = "naser_owner_session=v1.1234567890123." + "A".repeat(43);
function setup(t) {
  const db = new DatabaseSync(":memory:");
  t.after(() => db.close());
  db.exec(
    readFileSync(
      new URL("../hub/staff-migrations/0003_team.sql", import.meta.url),
      "utf8",
    ),
  );
  const prepare = (sql, ...args) => ({
    bind: (...values) => prepare(sql, ...values),
    first: async () => db.prepare(sql).get(...args),
    run: async () => db.prepare(sql).run(...args),
    all: async () => ({ results: db.prepare(sql).all(...args) }),
  });
  const env = {
    DB: { prepare },
    HUB: {
      fetch: async (r) =>
        new Response(null, {
          status: r.headers.get("cookie") === owner ? 200 : 401,
          headers: {
            "cache-control": "no-store",
            "x-robots-tag": "noindex",
            "content-type": "application/json",
          },
        }),
    },
  };
  const call = (cookie = "", data, suffix = path + "/api", from = origin) =>
    worker.fetch(
      new Request(origin + suffix, {
        method: data ? "POST" : "GET",
        headers: { cookie, origin: from, "content-type": "application/json" },
        body: data ? JSON.stringify(data) : undefined,
      }),
      env,
    );
  async function join(handle, role) {
    const { code } = await (
      await call(owner, { action: "invite", handle, role })
    ).json();
    const enter = () => call("", { action: "join", code });
    const r = await enter();
    assert.equal(r.status, 200);
    assert.equal((await enter()).status, 403);
    return r.headers.get("set-cookie").split(";")[0];
  }
  return { call, join };
}
test("Team Hub sessions enforce membership, owner-only tasks, direct-message privacy and revocation", async (t) => {
  const { call, join } = setup(t);
  const a = await join("alex", "staff"),
    b = await join("sam", "member");
  assert.equal((await call()).status, 401);
  assert.equal((await call(a, null, "/admin/staff/tasks")).status, 401);
  assert.equal(
    (await call(a, { action: "invite", handle: "other" })).status,
    403,
  );
  assert.equal(
    (
      await call(b, {
        action: "profile",
        name: "Sam",
        bio: "Hello",
        role: "owner",
      })
    ).status,
    200,
  );
  assert.equal(
    (await call(b, { action: "remove", handle: "alex" })).status,
    403,
  );
  const message = { action: "send", peer: "alex", text: "@alex private" };
  assert.equal(
    (await call(b, message, undefined, "https://example.org")).status,
    403,
  );
  assert.equal((await call(b, message)).status, 200);
  const result = await (await call(a, null, path + "/api?peer=sam")).json();
  assert.equal(result.alerts.length, 1);
  assert.equal(result.messages[0].body, message.text);
  const other = await (await call(owner, null, path + "/api?peer=sam")).json();
  assert.deepEqual(other.messages, []);
  assert.deepEqual(other.stats, []);
  assert.equal(
    (await call(owner, { action: "remove", handle: "alex" })).status,
    200,
  );
  assert.equal((await call(a)).status, 401);
});
test("Rolling limits count deleted messages and reject group mentions for every role", async (t) => {
  const { call, join } = setup(t);
  for (const [cookie, rate, pings] of [
    [owner, 30, 6],
    [await join("max", "staff"), 15, 3],
    [await join("sky", "member"), 8, 1],
  ]) {
    const send = (text) => call(cookie, { action: "send", text });
    assert.equal((await send("@everyone")).status, 400);
    const tag = cookie === owner ? "@sky" : "@naser";
    for (let n = 0; n < pings; n++) assert.equal((await send(tag)).status, 200);
    const id = (await (await call(cookie)).json()).messages[0].id;
    await call(cookie, { action: "delete", id });
    assert.equal((await send(tag)).status, 429);
    for (let n = pings; n < rate; n++)
      assert.equal((await send("Hi")).status, 200);
    assert.equal((await send("Over limit")).status, 429);
  }
});
