// Run after PLACEHOLDER_BUILD=1 node build.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const source = readFileSync(new URL("../dist/server/index.js", import.meta.url), "utf8");
const { default: worker } = await import("data:text/javascript;base64," + Buffer.from(source).toString("base64"));
const env = { SITE_ORIGIN: "https://www.naser.trade" };
const ctx = { waitUntil() {} };
const get = (url, method = "GET") => worker.fetch(new Request(url, { method }), env, ctx);
test("bare root opens management without caching", async () => {
  for (const method of ["GET", "HEAD"]) {
    const res = await get("https://naser.trade/?from=shortcut", method);
    assert.equal(res.status, 302);
    assert.equal(res.headers.get("location"), "https://www.naser.trade/dashboard?from=shortcut");
    assert.equal(res.headers.get("cache-control"), "no-store");
  }
});
test("existing public profile links still resolve canonically", async () => {
  const res = await get("https://naser.trade/u/example?ref=1");
  assert.equal(res.status, 308);
  assert.equal(res.headers.get("location"), "https://www.naser.trade/u/example?ref=1");
});
test("public entrance works even without a profile database", async () => {
  const res = await get("https://www.naser.trade/");
  assert.equal(res.status, 200);
  const html = await res.text();
  assert.match(html, /id="creator-start" class="panel"/);
  assert.match(html, /href="\/home#claim">Create my free page/);
  assert.match(html, /href="https:\/\/naser.trade\/">Manage my page/);
});
test("member profiles do not show the home-only entrance", async () => {
  const res = await get("https://www.naser.trade/u/example");
  assert.equal(res.status, 200);
  assert.match(await res.text(), /id="creator-start" hidden/);
});
test("management destination is the existing dashboard", async () => {
  const res = await get("https://www.naser.trade/dashboard");
  assert.equal(res.status, 200);
  assert.match(await res.text(), /Continue with Discord/);
});
