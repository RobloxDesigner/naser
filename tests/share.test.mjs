import test from "node:test";
import assert from "node:assert/strict";
import { buildShareUrl, decodeCard, encodeCard, readCardFromSearch } from "../public/js/share.js";

const sample = {
  kind: "food",
  business: "Your Corner Market",
  neighborhood: "City Center",
  headline: "Friday lunch special",
  details: "Made to order.",
  hours: "Fri 11am to 2pm",
  reach: "Message the page",
  price: "$9",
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
  const url = buildShareUrl(sample);
  assert.equal(new URL(url).origin, "https://naser.trade");
  assert.equal(new URL(url).searchParams.has("card"), true);
  assert.deepEqual(readCardFromSearch(new URL(url).search), sample);
});

test("share URLs stay on naser.trade", () => {
  const url = buildShareUrl(sample);
  assert.equal(url.startsWith("https://naser.trade/?card="), true);
  assert.equal(url.includes("workers.dev"), false);
});

test("invalid share tokens decode to null", () => {
  assert.equal(decodeCard("%%%"), null);
  assert.equal(readCardFromSearch("?card=not-valid"), null);
});
