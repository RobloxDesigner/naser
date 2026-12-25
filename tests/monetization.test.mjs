import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { publicDir, root } from "./helpers.mjs";

test("Pro checkout uses the live Square link and partner slots stay disabled", async () => {
  const source = JSON.parse(await readFile(join(root, "config", "monetization.json"), "utf8"));
  const built = JSON.parse(await readFile(join(publicDir, "config", "monetization.json"), "utf8"));

  for (const config of [source, built]) {
    assert.equal(config.pro.enabled, true);
    assert.equal(config.pro.priceLabel, "$12 one-time");
    assert.equal(config.pro.checkoutUrl, "https://square.link/u/hWmeOSsZ");
    assert.equal(config.partners.every((slot) => slot.enabled === false && slot.url === ""), true);
    assert.equal(config.sponsor.enabled, false);
    assert.equal(config.sponsor.url, "");
    assert.equal(config.websiteInquiry.endpoint, "");
    assert.equal(config.websiteInquiry.contactEmail, "");
    assert.equal(config.directory.promos[0].checkoutUrl, "https://square.link/u/dwC6BUDt");
    assert.equal(config.directory.promos[1].checkoutUrl, "https://square.link/u/4cZonNXb");
    assert.equal(config.directory.featured.checkoutUrl, "https://square.link/u/hsOKReMq");
    assert.equal(config.directory.featured.priceDecided, true);
    assert.equal(config.directory.featured.priceLabel, "$20");
  }
});

test("sponsored promo page offers the matching Square checkout for each weekly option", async () => {
  const html = await readFile(join(publicDir, "directory-promote.html"), "utf8");
  assert.match(html, /id="promo-pay-10"[^>]*href="https:\/\/square\.link\/u\/dwC6BUDt"/);
  assert.match(html, /id="promo-pay-20"[^>]*href="https:\/\/square\.link\/u\/4cZonNXb"/);
  assert.match(html, /id="promo-pay-10"[^>]*target="_blank"/);
  assert.match(html, /id="promo-pay-20"[^>]*rel="noopener noreferrer"/);
  assert.doesNotMatch(html, /square\.link\/u\/hWmeOSsZ|not set yet|does not charge a card|\$400|\$25\s*\/\s*mo/);
  assert.match(html, /Naser LLC approves/);
});

test("featured page offers the dedicated $20 Square checkout", async () => {
  const html = await readFile(join(publicDir, "directory-featured.html"), "utf8");
  assert.match(html, /id="featured-pay"[^>]*href="https:\/\/square\.link\/u\/hsOKReMq"/);
  assert.match(html, /id="featured-pay"[^>]*target="_blank"/);
  assert.match(html, /id="featured-pay"[^>]*rel="noopener noreferrer"/);
  assert.match(html, /Featured spot price: \$20/);
  assert.match(html, /reviews and approves/);
  assert.doesNotMatch(html, /not yet decided|undecided|not set|nothing is charged|dwC6BUDt|4cZonNXb|hWmeOSsZ|weekly|one week/);
});

test("Unlock Pro checkout markup opens in a new tab", async () => {
  const html = await readFile(join(publicDir, "index.html"), "utf8");
  assert.match(html, /id="pro-checkout"[^>]*href="https:\/\/square\.link\/u\/hWmeOSsZ"/);
  assert.match(html, /id="pro-checkout"[^>]*target="_blank"/);
  assert.match(html, /id="pro-checkout"[^>]*rel="noopener noreferrer"/);
});
