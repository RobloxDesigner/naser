import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { test } from "node:test";
import worker, { rewriteLocation, toUpstream } from "../src/entry.mjs";
import { finishSignIn } from "../src/auth.mjs";
import { allow } from "../src/lib.mjs";
import { OFFICIAL_ACCOUNTS, PROFILE } from "../src/data.mjs";
import { addListing, get, ORIGIN, post, testEnv } from "./helpers.mjs";

const ctx = { waitUntil() {} };
const send = (env, request) => worker.fetch(request, env, ctx);
const cookieFrom = (response, name) => response.headers.getSetCookie().find((c) => c.startsWith(name + "="))?.split(";")[0] || "";
const count = (env, table) => env.DB.sqlite.prepare(`SELECT COUNT(*) AS n FROM ${table}`).get().n;

// Goes through the real start and callback steps, with Discord's two API calls faked.
async function signIn(env, person) {
  const start = await send(env, get("/hq/auth/discord?next=/hq/messages"));
  const state = new URL(start.headers.get("location")).searchParams.get("state");
  const discord = async (url) => Response.json(String(url).includes("/token") ? { access_token: "t" } : { id: person, global_name: person });
  const done = await finishSignIn(get(`/hq/auth/discord/callback?code=c&state=${state}`, cookieFrom(start, "hq_oauth_state")), env, "discord", discord);
  return { response: done, cookie: cookieFrom(done, "hq_session"), id: env.DB.sqlite.prepare("SELECT id FROM hq_members WHERE provider_sub = ?").get(person).id };
}

async function shopWithOwner(env) {
  addListing(env, "shop");
  const owner = await signIn(env, "owner");
  const staff = await signIn(env, "staff");
  env.HQ_ADMIN_IDS = staff.id;
  await send(env, post("/hq/claim", { listing_id: "shop", note: "Call the shop" }, owner.cookie));
  const claim = env.DB.sqlite.prepare("SELECT id FROM hq_claims").get().id;
  await send(env, post("/hq/admin/decide", { kind: "claim", id: claim, decision: "approve" }, staff.cookie));
  return { owner, staff };
}

test("sign-in buttons appear only for providers that are set up", async () => {
  const both = await (await send(testEnv(), get("/hq/signin"))).text();
  assert.match(both, /Continue with Google/);
  assert.match(both, /Continue with Discord/);
  assert.doesNotMatch(both, /Continue with (Apple|TikTok|Facebook)/);
  const none = await (await send(testEnv({ DISCORD_CLIENT_ID: "", GOOGLE_CLIENT_ID: "" }), get("/hq/signin"))).text();
  assert.match(none, /isn't open yet/);
});

test("sign-in returns to the page asked for and refuses a wrong state", async () => {
  const env = testEnv();
  const member = await signIn(env, "ana");
  assert.equal(member.response.headers.get("location"), "/hq/messages");
  const start = await send(env, get("/hq/auth/discord"));
  const bad = await finishSignIn(get("/hq/auth/discord/callback?code=c&state=other", cookieFrom(start, "hq_oauth_state")), env, "discord", async () => assert.fail("must not call Discord"));
  assert.equal(bad.headers.get("location"), "/hq/signin?error=failed");
});

test("a cookie copied before sign-out stops working", async () => {
  const env = testEnv();
  const { cookie } = await signIn(env, "ana");
  assert.equal((await send(env, get("/hq/dashboard", cookie))).status, 200);
  await send(env, post("/hq/signout", {}, cookie));
  assert.equal((await send(env, get("/hq/dashboard", cookie))).status, 303);
});

test("nobody is signed in when the session tables are missing", async () => {
  const env = testEnv();
  const { cookie } = await signIn(env, "ana");
  env.DB.sqlite.exec("DROP TABLE hq_revoked_sessions");
  assert.equal((await send(env, get("/hq/dashboard", cookie))).headers.get("location"), "/hq/signin?next=/hq/dashboard");
});

test("a claimed business can be messaged, and only the two people can read it", async () => {
  const env = testEnv();
  const { owner } = await shopWithOwner(env);
  const ana = await signIn(env, "ana");
  const outsider = await signIn(env, "outsider");
  const sent = await send(env, post("/hq/b/shop/message", { body: "Open Saturday?" }, ana.cookie));
  const thread = new URL(sent.headers.get("location"), ORIGIN);
  const path = thread.pathname + thread.search;
  assert.match(await (await send(env, get(path, owner.cookie))).text(), /Open Saturday\?/);
  assert.doesNotMatch(await (await send(env, get(path, outsider.cookie))).text(), /Open Saturday\?/);
});

test("staff can read a reported message, remove it and suspend the sender", async () => {
  const env = testEnv();
  const { owner, staff } = await shopWithOwner(env);
  const ana = await signIn(env, "ana");
  await send(env, post("/hq/b/shop/message", { body: "rude <words>" }, ana.cookie));
  const message = env.DB.sqlite.prepare("SELECT id FROM hq_messages").get().id;
  await send(env, post("/hq/report", { kind: "message", target: message }, owner.cookie));
  assert.match(await (await send(env, get("/hq/admin", staff.cookie))).text(), /rude &lt;words&gt;/);

  const report = env.DB.sqlite.prepare("SELECT id FROM hq_reports").get().id;
  await send(env, post("/hq/admin/decide", { kind: "report", id: report, decision: "suspend" }, ana.cookie));
  assert.equal(count(env, "hq_suspensions"), 0, "a member can't suspend anyone");
  await send(env, post("/hq/admin/decide", { kind: "report", id: report, decision: "suspend" }, staff.cookie));
  assert.match(env.DB.sqlite.prepare("SELECT body FROM hq_messages").get().body, /Removed/);
  assert.equal((await send(env, get("/hq/dashboard", ana.cookie))).status, 303);
  assert.equal((await signIn(env, "ana")).response.headers.get("location"), "/hq/signin?error=suspended");

  await send(env, post("/hq/admin/decide", { kind: "suspension", id: ana.id, decision: "lift" }, staff.cookie));
  assert.equal((await signIn(env, "ana")).response.headers.get("location"), "/hq/messages");
});

test("staff can't be suspended through a report", async () => {
  const env = testEnv();
  const { owner, staff } = await shopWithOwner(env);
  await send(env, post("/hq/b/shop/message", { body: "hello" }, staff.cookie));
  await send(env, post("/hq/report", { kind: "member", target: staff.id }, owner.cookie));
  const report = env.DB.sqlite.prepare("SELECT id FROM hq_reports").get().id;
  await send(env, post("/hq/admin/decide", { kind: "report", id: report, decision: "suspend" }, staff.cookie));
  assert.equal(count(env, "hq_suspensions"), 0);
});

test("deleting an account removes its data and leaves other members alone", async () => {
  const env = testEnv();
  const { owner } = await shopWithOwner(env);
  const ana = await signIn(env, "ana");
  addListing(env, "other");
  await send(env, post("/hq/b/shop/message", { body: "hi" }, ana.cookie));
  await send(env, post("/hq/b/shop/review", { rating: "5" }, ana.cookie));
  await send(env, post("/hq/b/other/review", { rating: "4" }, owner.cookie));
  await send(env, post("/hq/dashboard/profile", { listing_id: "shop", services: "Cakes", square_link: "https://square.link/u/x" }, owner.cookie));

  await send(env, post("/hq/account/delete", { confirm: "no" }, owner.cookie));
  assert.equal(count(env, "hq_members"), 3, "nothing happens without the word DELETE");
  const done = await send(env, post("/hq/account/delete", { confirm: "DELETE" }, owner.cookie));
  assert.equal(done.headers.get("location"), "/hq/signin?ok=deleted");

  for (const table of ["hq_messages", "hq_threads", "hq_claims"]) assert.equal(count(env, table), 0, table);
  assert.deepEqual(env.DB.sqlite.prepare("SELECT member_id FROM hq_reviews").all().map((r) => r.member_id), [ana.id]);
  assert.deepEqual({ ...env.DB.sqlite.prepare("SELECT owner_member_id, services, square_link FROM hq_business_profiles").get() }, { owner_member_id: null, services: "[]", square_link: "" });
  assert.equal((await send(env, get("/hq/dashboard", owner.cookie))).status, 303);
  assert.equal((await send(env, get("/hq/dashboard", ana.cookie))).status, 200);
});

test("deleting an account doesn't escape an open report or revive old sessions", async () => {
  const env = testEnv();
  const { owner, staff } = await shopWithOwner(env);
  const ana = await signIn(env, "ana");
  await send(env, post("/hq/b/shop/message", { body: "send money here" }, ana.cookie));
  const message = env.DB.sqlite.prepare("SELECT id FROM hq_messages").get().id;
  await send(env, post("/hq/report", { kind: "message", target: message, reason: "scam" }, owner.cookie));
  await send(env, post("/hq/account/delete", { confirm: "DELETE" }, ana.cookie));
  assert.equal(count(env, "hq_messages"), 0);

  const back = await signIn(env, "ana");
  assert.equal(back.id, ana.id);
  assert.equal((await send(env, get("/hq/dashboard", ana.cookie))).status, 303, "the old cookie stays dead");
  await send(env, post("/hq/account/delete", { confirm: "DELETE" }, back.cookie));

  assert.match(await (await send(env, get("/hq/admin", staff.cookie))).text(), /scam Reported message: send money here/);
  const report = env.DB.sqlite.prepare("SELECT id FROM hq_reports").get().id;
  await send(env, post("/hq/admin/decide", { kind: "report", id: report, decision: "suspend" }, staff.cookie));
  assert.equal(count(env, "hq_reports"), 0, "the kept text goes once staff decide");
  const start = await send(env, get("/hq/auth/discord"));
  const state = new URL(start.headers.get("location")).searchParams.get("state");
  const refused = await finishSignIn(get(`/hq/auth/discord/callback?code=c&state=${state}`, cookieFrom(start, "hq_oauth_state")), env, "discord", async (url) => Response.json(String(url).includes("/token") ? { access_token: "t" } : { id: "ana", global_name: "ana" }));
  assert.equal(refused.headers.get("location"), "/hq/signin?error=suspended");
  assert.equal(count(env, "hq_members"), 2, "no new account is made");
});

test("a suspended owner loses the badge, the verified entry and the payment button", async () => {
  const env = testEnv();
  const { owner, staff } = await shopWithOwner(env);
  await send(env, post("/hq/dashboard/profile", { listing_id: "shop", services: "Cakes", square_link: "https://square.link/u/x" }, owner.cookie));
  env.DB.sqlite.prepare("INSERT INTO hq_verifications (id, member_id, entity_name, entity_state, registry_url, status, created_at, reviewed_at) VALUES ('v1', ?, 'Shop Holdings', 'Virginia', 'https://x.example', 'approved', 'a', 'a')").run(owner.id);
  const pages = async () => (await (await send(env, get("/hq/b/shop"))).text()) + (await (await send(env, get("/hq/verified"))).text());
  const shown = /Owner verified by|Shop Holdings|Pay with Square/g;
  assert.equal(new Set((await pages()).match(shown)).size, 3);
  env.DB.sqlite.prepare("INSERT INTO hq_suspensions VALUES (?, ?, 'a')").run(owner.id, staff.id);
  const after = await pages();
  assert.equal(after.match(shown), null);
  assert.match(after, /can't take messages right now/);
});

test("sign-out clears the cookie even when the session can't be ended on the server", async () => {
  const env = testEnv();
  const { cookie } = await signIn(env, "ana");
  env.DB.sqlite.exec("DROP TABLE hq_revoked_sessions");
  const res = await send(env, post("/hq/signout", {}, cookie));
  assert.equal(res.headers.get("location"), "/hq/signin?error=signout");
  assert.match(res.headers.get("set-cookie"), /^hq_session=;.*Max-Age=0/);
});

test("requests sent together can't pass a limit", async () => {
  const env = testEnv();
  const results = await Promise.all(Array.from({ length: 12 }, () => allow(env, "msg:m_1", 5, 60000)));
  assert.equal(results.filter(Boolean).length, 5);
});

test("writes from another site are refused", async () => {
  const env = testEnv();
  const { cookie } = await signIn(env, "ana");
  const res = await send(env, post("/hq/account/delete", { confirm: "DELETE" }, cookie, { origin: "https://evil.example" }));
  assert.equal(res.status, 403);
  assert.equal(count(env, "hq_members"), 1);
});

test("other pages come from the CREATOR Worker without HQ's cookies", async () => {
  let seen;
  const env = testEnv({ CREATOR: { fetch: async (request) => ((seen = request), new Response("guide")) } });
  const res = await send(env, get("/guide?a=1", "hq_session=secret; nh_session=keep"));
  assert.equal(await res.text(), "guide");
  assert.equal(seen.url, ORIGIN + "/guide?a=1");
  assert.equal(seen.headers.get("cookie"), "nh_session=keep");
  assert.equal(res.headers.get("strict-transport-security"), "max-age=31536000");
  assert.equal((await send(testEnv(), get("/guide"))).status, 503);
});

test("a path can't send the fallback to another host", () => {
  const upstream = "https://upstream.example";
  assert.equal(new URL(toUpstream(new Request(ORIGIN + "//evil.example/x"), upstream).url).origin, upstream);
  const moved = rewriteLocation(new Response(null, { status: 302, headers: { location: upstream + "/home#a" } }), get("/x"), upstream);
  assert.equal(moved.headers.get("location"), ORIGIN + "/home#a");
});

test("pages need no inline styles or scripts, which the security policy blocks", async () => {
  const env = testEnv();
  const { owner, staff } = await shopWithOwner(env);
  for (const [path, cookie] of [["/"], ["/directory"], ["/u/naser"], ["/hq/signin"], ["/hq/privacy"], ["/hq/b/shop"], ["/hq/dashboard", owner.cookie], ["/hq/account/delete", owner.cookie], ["/hq/admin", staff.cookie]]) {
    const res = await send(env, get(path, cookie));
    assert.equal(res.status, 200, path);
    assert.doesNotMatch(await res.text(), /\sstyle=|<style|<script(?![^>]*src=)|\son[a-z]+=/i, path);
  }
});

test("no contact details are in the public source, and the phone number comes from a variable", async () => {
  const root = new URL("../", import.meta.url);
  const files = readdirSync(root, { recursive: true, withFileTypes: true }).filter((f) => f.isFile() && /\.(mjs|toml|md|css|sql)$/.test(f.name));
  for (const f of files) {
    const text = readFileSync(f.parentPath + "/" + f.name, "utf8");
    assert.doesNotMatch(text, /\(\d{3}\)\s?\d{3}-\d{4}|[\w.+-]+@[\w-]+\.(com|net|org)\b|[\w-]+\.[\w-]+\.workers\.dev/, f.name);
  }
  assert.doesNotMatch(await (await send(testEnv(), get("/verify"))).text(), /tel:/);
  assert.match(await (await send(testEnv({ SUPPORT_PHONE: ["757", "555", "0100"].join("-") }), get("/verify"))).text(), /href="tel:\+1757/);
});

test("the profile lists every confirmed account and checks only the ones linked on Discord", async () => {
  const env = testEnv({ CREATOR: { fetch: async () => new Response("creator page") } });
  const page = await (await send(env, get("/u/naser"))).text();
  const rows = page.match(/<li><a [\s\S]*?<\/li>/g);
  const confirmed = [...PROFILE.sites, ...OFFICIAL_ACCOUNTS, ...PROFILE.personal].filter((a) => a.url);
  assert.equal(rows.length, confirmed.length);
  confirmed.forEach((a, i) => {
    assert.ok(rows[i].includes(a.handle) && rows[i].includes(a.url), a.handle);
    assert.equal(rows[i].includes("Linked on Discord"), Boolean(a.onDiscord), a.handle);
  });
  assert.doesNotMatch(page, /pending confirmation/);
  const verify = await (await send(env, get("/verify"))).text();
  for (const a of PROFILE.personal) assert.ok(!verify.includes(a.url), a.handle);
  assert.equal(await (await send(env, get("/u/someone"))).text(), "creator page");
});
