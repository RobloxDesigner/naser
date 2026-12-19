export const LEVERAGE_MIN = 1;
export const LEVERAGE_MAX = 125;

export function clamp(value, min, max) {
  const n = Number(value);
  if (!Number.isFinite(n)) return min;
  return Math.min(max, Math.max(min, n));
}

export function parseNumber(value) {
  if (typeof value === "number") return Number.isFinite(value) ? value : NaN;
  if (typeof value !== "string") return NaN;
  const cleaned = value.replace(/[$,%\s,]/g, "");
  if (!cleaned) return NaN;
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : NaN;
}

export function priceMoveRatio({ direction, entry, exit }) {
  const entryPrice = parseNumber(entry);
  const exitPrice = parseNumber(exit);
  if (!(entryPrice > 0) || !Number.isFinite(exitPrice)) return 0;
  if (String(direction).toLowerCase() === "short") {
    return (entryPrice - exitPrice) / entryPrice;
  }
  return (exitPrice - entryPrice) / entryPrice;
}

export function computeTrade(input = {}) {
  const direction = String(input.direction || "long").toLowerCase() === "short" ? "short" : "long";
  const entry = parseNumber(input.entry);
  const exit = parseNumber(input.exit);
  const leverage = clamp(input.leverage ?? 1, LEVERAGE_MIN, LEVERAGE_MAX);
  const sizeMode = input.sizeMode === "profit" ? "profit" : "position";
  const privacy = Boolean(input.privacy);
  const move = priceMoveRatio({ direction, entry, exit });
  const roiPct = move * leverage * 100;

  let positionSize = parseNumber(input.positionSize);
  let pnlUsd = parseNumber(input.dollarProfit);

  if (sizeMode === "profit" && Number.isFinite(pnlUsd)) {
    positionSize = roiPct === 0 ? 0 : pnlUsd / (roiPct / 100);
  } else {
    if (!Number.isFinite(positionSize)) positionSize = 0;
    pnlUsd = positionSize * (roiPct / 100);
  }

  if (!Number.isFinite(pnlUsd)) pnlUsd = 0;
  if (!Number.isFinite(positionSize)) positionSize = 0;

  return {
    direction,
    entry: Number.isFinite(entry) ? entry : 0,
    exit: Number.isFinite(exit) ? exit : 0,
    leverage,
    sizeMode,
    privacy,
    movePct: move * 100,
    roiPct,
    pnlUsd,
    positionSize,
    notional: positionSize * leverage,
    winning: roiPct > 0,
    losing: roiPct < 0,
  };
}

export function formatRoi(roiPct) {
  const n = Number(roiPct) || 0;
  const sign = n > 0 ? "+" : "";
  return `${sign}${n.toFixed(2)}%`;
}

export function formatUsd(amount) {
  const n = Number(amount) || 0;
  const sign = n > 0 ? "+" : n < 0 ? "-" : "";
  const abs = Math.abs(n);
  return `${sign}$${abs.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatPrice(value) {
  const n = parseNumber(value);
  if (!Number.isFinite(n)) return "—";
  const digits = Math.abs(n) >= 1000 ? 2 : Math.abs(n) >= 1 ? 4 : 6;
  return n.toLocaleString("en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits: digits,
  });
}

export function displayPnl(result) {
  if (result.privacy) {
    return { primary: formatRoi(result.roiPct), secondary: "ROI only", hideUsd: true };
  }
  return {
    primary: formatUsd(result.pnlUsd),
    secondary: formatRoi(result.roiPct),
    hideUsd: false,
  };
}
