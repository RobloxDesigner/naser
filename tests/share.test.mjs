import test from "node:test";
import assert from "node:assert/strict";
import { buildShareUrl, decodeCard, encodeCard, readCardFromSearch } from "../public/js/share.js";

const sample = {
  assetClass: "crypto",
  ticker: "ETH/USDT",
  direction: "short",
  entry: "3500",
  exit: "3325",
  leverage: 8,
  sizeMode: "position",
  positionSize: "750",
  dollarProfit: "",
  privacy: true,
  handle: "desk",
  venue: "CME",
  date: "2026-12-19",
  caption: "Fade the spike",
  theme: "emerald",
  accent: "",
  optionType: "",
  strike: "",
  expiry: "",
  ratio: "1:1",
};

test("share encoding round-trips card settings", () => {
  const token = encodeCard(sample);
  assert.match(token, /^[A-Za-z0-9_-]+$/);
  assert.deepEqual(decodeCard(token), sample);
});

test("share URLs use the card query parameter", () => {
  const url = buildShareUrl(sample, "https://naser.trade");
  assert.equal(new URL(url).origin, "https://naser.trade");
  assert.equal(new URL(url).searchParams.has("card"), true);
  assert.deepEqual(readCardFromSearch(new URL(url).search), sample);
});

test("invalid share tokens decode to null", () => {
  assert.equal(decodeCard("%%%"), null);
  assert.equal(readCardFromSearch("?card=not-valid"), null);
});
