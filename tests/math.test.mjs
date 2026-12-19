import test from "node:test";
import assert from "node:assert/strict";
import { computeTrade, displayPnl, formatRoi, formatUsd } from "../public/js/math.js";

test("long ROI applies leverage to the price move", () => {
  const trade = computeTrade({
    direction: "long",
    entry: 100,
    exit: 110,
    leverage: 10,
    positionSize: 1000,
  });
  assert.equal(trade.roiPct, 100);
  assert.equal(trade.pnlUsd, 1000);
  assert.equal(trade.notional, 10000);
});

test("short ROI is positive when price falls", () => {
  const trade = computeTrade({
    direction: "short",
    entry: 200,
    exit: 180,
    leverage: 5,
    positionSize: 400,
  });
  assert.equal(trade.roiPct, 50);
  assert.equal(trade.pnlUsd, 200);
});

test("short ROI is negative when price rises", () => {
  const trade = computeTrade({
    direction: "short",
    entry: 50,
    exit: 55,
    leverage: 2,
    positionSize: 1000,
  });
  assert.equal(trade.roiPct, -20);
  assert.equal(trade.pnlUsd, -200);
});

test("dollar profit mode back-solves position size from ROI", () => {
  const trade = computeTrade({
    direction: "long",
    entry: 100,
    exit: 110,
    leverage: 10,
    sizeMode: "profit",
    dollarProfit: 500,
  });
  assert.equal(trade.roiPct, 100);
  assert.equal(trade.pnlUsd, 500);
  assert.equal(trade.positionSize, 500);
});

test("privacy mode displays ROI only", () => {
  const trade = computeTrade({
    direction: "long",
    entry: 100,
    exit: 105,
    leverage: 4,
    positionSize: 250,
    privacy: true,
  });
  const display = displayPnl(trade);
  assert.equal(display.hideUsd, true);
  assert.equal(display.primary, "+20.00%");
  assert.equal(formatUsd(trade.pnlUsd), "+$50.00");
  assert.equal(formatRoi(trade.roiPct), "+20.00%");
});

test("leverage is clamped between 1x and 125x", () => {
  assert.equal(computeTrade({ entry: 1, exit: 1, leverage: 0 }).leverage, 1);
  assert.equal(computeTrade({ entry: 1, exit: 1, leverage: 999 }).leverage, 125);
});
