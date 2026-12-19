import test from "node:test";
import assert from "node:assert/strict";
import { cardSummary, kindInfo, missingFields } from "../public/js/copy.js";

test("card summary explains the weekly post in plain language", () => {
  const summary = cardSummary({
    business: "Hilton Village Bakery",
    neighborhood: "Hilton Village",
    headline: "Saturday cinnamon rolls",
    hours: "Sat 8am to 1pm",
    price: "$4",
  });
  assert.match(summary, /Hilton Village Bakery/);
  assert.match(summary, /Saturday cinnamon rolls/);
  assert.match(summary, /Sat 8am to 1pm/);
});

test("missing weekly fields are named before download", () => {
  assert.deepEqual(missingFields({ business: "", headline: "Open", hours: "" }), [
    "business name",
    "hours",
  ]);
  assert.equal(kindInfo("service").cta, "Message to book");
});
