import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { assetEnv, loadWorker, publicDir, root } from "./helpers.mjs";
import {
  buildQuoteSummary,
  inquiryConfig,
  isStaleSampleDraft,
  mergePrefill,
  missingInquiryFields,
  prefillFromStudio,
  readPrefillFromSearch,
  websiteHref,
} from "../public/js/inquiry.js";

const worker = await loadWorker();
const env = assetEnv();

async function get(path) {
  return worker.fetch(new Request(`https://naser.trade${path}`), env);
}

test("website route returns HTML with the Naser LLC service page", async () => {
  const res = await get("/website");
  const html = await res.text();
  assert.equal(res.status, 200);
  assert.match(res.headers.get("content-type"), /text\/html/);
  assert.match(html, /Get Your Own Website/);
  assert.match(html, /Request a Custom Website Quote/);
  assert.match(html, /Built by Naser LLC/);
  assert.match(html, /Newport News/);
  assert.match(html, /Hampton Roads/);
});

test("homepage and website page do not quote a website price", async () => {
  for (const path of ["/", "/website"]) {
    const html = await (await get(path)).text();
    assert.doesNotMatch(html, /\$400/);
    assert.doesNotMatch(html, /\$25\s*\/\s*mo/i);
    assert.match(html, /Naser LLC/);
    assert.doesNotMatch(html, /\bRose\b/);
    assert.doesNotMatch(html, /mailto:/i);
  }
});

test("studio details prefill a website quote request", () => {
  const studio = {
    kind: "shop",
    business: "Your Corner Market",
    neighborhood: "City Center",
    headline: "Friday lunch special",
    details: "Made to order.",
    hours: "Fri 11am to 2pm",
    reach: "Message the page",
    price: "$9",
  };
  const prefill = prefillFromStudio(studio);
  assert.equal(prefill.business, "Your Corner Market");
  assert.match(prefill.typeArea, /Shop/);
  assert.match(prefill.typeArea, /City Center/);
  assert.match(prefill.need, /Friday lunch special/);
  assert.match(prefill.need, /Fri 11am to 2pm/);
  assert.equal(prefill.contact, "Message the page");

  const href = websiteHref(studio);
  assert.match(href, /^\/website\?/);
  const fromSearch = readPrefillFromSearch(href.slice(href.indexOf("?")));
  assert.equal(fromSearch.business, "Your Corner Market");
  assert.match(fromSearch.need, /Made to order/);

  const merged = mergePrefill(fromSearch, { business: "Ignored later value" });
  assert.equal(merged.business, "Your Corner Market");
});

test("quote summary is copy-ready and names missing fields", () => {
  const summary = buildQuoteSummary({
    business: "Your Corner Market",
    typeArea: "Shop · City Center",
    need: "Hours, services, and a contact page",
    contact: "Instagram handle",
  });
  assert.match(summary, /Naser LLC website quote request/);
  assert.match(summary, /Your Corner Market/);
  assert.match(summary, /Shop · City Center/);
  assert.match(summary, /free custom quote/);
  assert.doesNotMatch(summary, /\$400|email was sent/i);
  assert.deepEqual(missingInquiryFields({ business: "", typeArea: "Shop", need: "", contact: "page" }), [
    "business name",
    "what they need",
  ]);
});

test("stale sample bakery drafts are ignored", () => {
  assert.equal(
    isStaleSampleDraft({ business: "Hilton Village Bakery", headline: "Saturday cinnamon rolls" }),
    true,
  );
  assert.equal(isStaleSampleDraft({ business: "Your Corner Market", headline: "Friday lunch" }), false);
});

test("website form sends a real quote request instead of a copyable summary", async () => {
  const html = await (await get("/website")).text();
  const script = await readFile(join(publicDir, "js", "website.js"), "utf8");
  assert.match(html, /Send Quote Request/);
  assert.match(html, /companyWebsite/);
  assert.doesNotMatch(html, /Copy Quote Request|Prepare quote request|Quote request copied/);
  assert.match(script, /\/api\/quote-requests/);
  assert.doesNotMatch(script, /Copy Quote Request|clipboard/);
});

test("website inquiry config does not publish a contact email", async () => {
  const source = JSON.parse(await readFile(join(root, "config", "monetization.json"), "utf8"));
  const built = JSON.parse(await readFile(join(publicDir, "config", "monetization.json"), "utf8"));
  for (const config of [source, built]) {
    const inquiry = inquiryConfig(config);
    assert.equal(config.websiteService.enabled, true);
    assert.equal(inquiry.contactEmail, "");
  }
});
