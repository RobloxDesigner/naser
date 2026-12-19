import test from "node:test";
import assert from "node:assert/strict";
import { assetEnv, loadWorker } from "./helpers.mjs";

const worker = await loadWorker();
const env = assetEnv();

async function get(path, host = "naser.trade") {
  return worker.fetch(new Request(`https://${host}${path}`), env);
}

test("studio and legal routes return HTML", async () => {
  for (const [path, needle] of [
    ["/", "Free promo graphics"],
    ["/website", "Get Your Own Website"],
    ["/terms", "Terms of Service"],
    ["/privacy", "Privacy Policy"],
    ["/disclaimer", "visual graphic design tool and a place to request a custom local website"],
  ]) {
    const res = await get(path);
    const html = await res.text();
    assert.equal(res.status, 200, path);
    assert.match(res.headers.get("content-type"), /text\/html/);
    assert.match(html, new RegExp(needle));
    assert.match(html, /Built by Naser LLC/);
  }
});

test("static assets are served with browser MIME types", async () => {
  const expected = {
    "/styles.css": "text/css",
    "/js/studio.js": "text/javascript",
    "/js/website.js": "text/javascript",
    "/js/inquiry.js": "text/javascript",
    "/js/copy.js": "text/javascript",
    "/favicon.svg": "image/svg+xml",
    "/robots.txt": "text/plain",
    "/sitemap.xml": "application/xml",
    "/config/monetization.json": "application/json",
    "/og.png": "image/png",
  };
  for (const [path, type] of Object.entries(expected)) {
    const res = await get(path);
    assert.equal(res.status, 200, path);
    assert.equal((res.headers.get("content-type") || "").startsWith(type), true, path);
  }
});

test("unknown paths return 404", async () => {
  const res = await get("/guide");
  assert.equal(res.status, 404);
});

test("www host redirects to the canonical apex domain", async () => {
  const res = await get("/privacy", "www.naser.trade");
  assert.equal(res.status, 301);
  assert.equal(res.headers.get("location"), "https://naser.trade/privacy");
});
