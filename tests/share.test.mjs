import test from "node:test";
import assert from "node:assert/strict";
import { buildShareUrl, decodeCard, encodeCard, readCardFromSearch } from "../public/js/share.js";

const sample = {
  kind: "food",
  business: "Hilton Village Bakery",
  neighborhood: "Hilton Village",
  headline: "Saturday cinnamon rolls",
  details: "Fresh tray at open.",
  hours: "Sat 8am to 1pm",
  reach: "Message the page",
  price: "$4",
  cta: "Stop by this weekend",
  date: "2026-12-19",
  theme: "counter",
  accent: "",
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
