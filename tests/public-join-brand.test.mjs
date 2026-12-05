// Run after PLACEHOLDER_BUILD=1 node build.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const source = readFileSync(new URL("../dist/server/index.js", import.meta.url), "utf8");
const { default: worker } = await import("data:text/javascript;base64," + Buffer.from(source).toString("base64"));
const env = { SITE_ORIGIN: "https://www.naser.trade" };
const ctx = { waitUntil() {} };
const request = (path, method = "GET") => worker.fetch(new Request("https://www.naser.trade" + path, { method }), env, ctx);
test("public join link is a temporary redirect to the official Discord", async () => {
  for (const path of ["/join", "/join/", "/join?redirect=https://example.org"]) {
    for (const method of ["GET", "HEAD"]) {
      const response = await request(path, method);
      assert.equal(response.status, 302);
      assert.equal(response.headers.get("location"), "https://discord.gg/M95UEUUpth");
      assert.equal(response.headers.get("cache-control"), "no-store");
    }
  }
  const response = await request("/join", "POST");
  assert.equal(response.status, 405);
  assert.equal(response.headers.get("allow"), "GET, HEAD");
});
test("homepage has service metadata even when a database is unavailable", async () => {
  const response = await request("/");
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.match(html, /<title>Naser Services \(NASER HQ\) \| Your own page\. One link\.<\/title>/);
  assert.match(html, /<meta name="description" content="Naser Services \(NASER HQ\) is an online service/);
  assert.equal((html.match(/<meta name="description"/g) || []).length, 1);
  assert.match(html, /<link rel="canonical" href="https:\/\/www\.naser\.trade\/">/);
});
test("individual profile pages retain their own metadata", async () => {
  const response = await request("/u/example");
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.match(html, /<meta name="robots" content="noindex">/);
  assert.doesNotMatch(html, /<title>Naser Services \(NASER HQ\) \| Your own page/);
});
