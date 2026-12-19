import test from "node:test";
import assert from "node:assert/strict";
import { cardSummary, KINDS, missingFields } from "../public/js/copy.js";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { publicDir } from "./helpers.mjs";

test("card summary explains the weekly post in plain language", () => {
  const summary = cardSummary({
    business: "Your Corner Market",
    neighborhood: "City Center",
    headline: "Friday lunch special",
    hours: "Fri 11am to 2pm",
    price: "$9",
  });
  assert.match(summary, /Your Corner Market/);
  assert.match(summary, /Friday lunch special/);
  assert.match(summary, /Fri 11am to 2pm/);
});

test("blank cards use generic placeholders instead of another shop", () => {
  const summary = cardSummary({});
  assert.match(summary, /Your business here: This week's headline/);
  assert.doesNotMatch(summary, /Hilton Village Bakery|cinnamon rolls|Your Newport News shop in Newport News/i);
  assert.equal(KINDS.service.label, "Home service");
});

test("missing weekly fields are named before download", () => {
  assert.deepEqual(missingFields({ business: "", headline: "Open", hours: "" }), [
    "business name",
    "hours",
  ]);
});

test("studio form starts empty so visitors fill in their own business", async () => {
  const home = await readFile(join(publicDir, "index.html"), "utf8");
  const studio = await readFile(join(publicDir, "js/studio.js"), "utf8");
  assert.doesNotMatch(home, /Hilton Village Bakery|Saturday cinnamon rolls/);
  assert.match(home, /placeholder="Your business here"/);
  assert.match(home, /Get Your Own Website/);
  assert.match(home, /Fill in your own business/);
  assert.match(home, /Make a Free Promo Card/);
  assert.match(home, /Step 1/);
  assert.match(studio, /formStarted/);
  assert.match(home, /Clear form/);
  assert.match(studio, /business: ""/);
  assert.match(studio, /headline: ""/);
});
