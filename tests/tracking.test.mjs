import test from "node:test";
import assert from "node:assert/strict";
import { assetEnv, loadWorker } from "./helpers.mjs";

const worker = await loadWorker();
const keys = { TURNSTILE_SITE_KEY: "site-key", TURNSTILE_SECRET_KEY: "secret-key" };
const quote = { businessName: "Shop", businessType: "Retail", needs: "A site", preferredContact: "handle" };

function post(path, body, env, headers = {}) {
  return worker.fetch(new Request(`https://naser.trade${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...headers },
    body: JSON.stringify(body),
  }), env);
}

test("captcha stays off until both keys are set", async () => {
  const env = assetEnv({ TURNSTILE_SITE_KEY: "site-key" });
  const config = await worker.fetch(new Request("https://naser.trade/api/captcha"), env);
  assert.equal((await config.json()).siteKey, "");
  assert.equal((await post("/api/quote-requests", quote, env)).status, 201);
});

test("forms require a verified token when captcha is on", async (t) => {
  t.mock.method(globalThis, "fetch", async (url, init) =>
    Response.json({ success: init.body.get("response") === "good" }));
  const env = assetEnv(keys);
  assert.equal((await post("/api/quote-requests", quote, env)).status, 400);
  assert.equal((await post("/api/quote-requests", { ...quote, captchaToken: "bad" }, env)).status, 400);
  assert.equal((await post("/api/quote-requests", { ...quote, captchaToken: "good" }, env)).status, 201);
  const listing = { businessName: "Shop", category: "Other", websiteUrl: "https://example.com", contact: "handle" };
  assert.equal((await post("/api/directory/listings", listing, env)).status, 400);
  assert.equal((await post("/api/directory/listings", { ...listing, captchaToken: "good" }, env)).status, 201);
});

test("error reports are same-origin and drop query strings", async (t) => {
  const logged = [];
  t.mock.method(console, "error", (line) => logged.push(line));
  const report = { message: "boom at https://naser.trade/?card=private", page: "/" };
  assert.equal((await post("/api/errors", report, assetEnv())).status, 404);
  const ok = await post("/api/errors", report, assetEnv(), { Origin: "https://naser.trade" });
  assert.equal(ok.status, 204);
  assert.equal(logged.length, 1);
  assert.doesNotMatch(logged[0], /private/);
});
