import { computeTrade, displayPnl, formatPrice, formatRoi, formatUsd } from "./math.js";
import { getTheme } from "./themes.js";

export const RATIOS = {
  "16:9": { id: "16:9", label: "X / Twitter", width: 1600, height: 900 },
  "1:1": { id: "1:1", label: "Discord / Square", width: 1080, height: 1080 },
  "9:16": { id: "9:16", label: "TikTok / Story", width: 1080, height: 1920 },
};

function roundRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function fitText(ctx, text, maxWidth) {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let next = text;
  while (next.length > 1 && ctx.measureText(`${next}…`).width > maxWidth) {
    next = next.slice(0, -1);
  }
  return `${next}…`;
}

function drawGrid(ctx, width, height, color) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1;
  const step = Math.max(36, Math.round(width / 28));
  for (let x = 0; x <= width; x += step) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  for (let y = 0; y <= height; y += step) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }
  ctx.restore();
}

function assetLabel(state) {
  if (state.assetClass === "options") {
    const side = (state.optionType || "call").toUpperCase();
    const strike = state.strike ? ` ${state.strike}` : "";
    const expiry = state.expiry ? ` · ${state.expiry}` : "";
    return `${state.ticker || "OPTION"} ${side}${strike}${expiry}`;
  }
  return state.ticker || "PAIR";
}

export function cardModel(state) {
  const trade = computeTrade(state);
  const theme = getTheme(state.theme);
  const accent = state.accent || theme.accent;
  return { trade, theme, accent, display: displayPnl(trade) };
}

export function drawCard(canvas, state, options = {}) {
  const ratio = RATIOS[state.ratio] || RATIOS["16:9"];
  const scale = options.scale || 1;
  const width = ratio.width;
  const height = ratio.height;
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  const ctx = canvas.getContext("2d");
  ctx.setTransform(scale, 0, 0, scale, 0, 0);

  const { trade, theme, accent, display } = cardModel(state);
  const pad = ratio.id === "9:16" ? 72 : 64;
  const pnlColor = trade.losing ? theme.loss : theme.win;

  const gradient = ctx.createLinearGradient(0, 0, width, height);
  gradient.addColorStop(0, theme.bg);
  gradient.addColorStop(1, theme.bg2);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  drawGrid(ctx, width, height, theme.line);

  const glow = ctx.createRadialGradient(width * 0.82, height * 0.18, 20, width * 0.82, height * 0.18, width * 0.45);
  glow.addColorStop(0, theme.glow);
  glow.addColorStop(1, "transparent");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  ctx.strokeStyle = accent;
  ctx.lineWidth = 3;
  roundRect(ctx, 18, 18, width - 36, height - 36, 28);
  ctx.stroke();

  ctx.fillStyle = theme.muted;
  ctx.font = `600 ${ratio.id === "9:16" ? 28 : 22}px "Segoe UI", system-ui, sans-serif`;
  ctx.fillText("P&L FLEX CARD", pad, pad + 8);

  ctx.fillStyle = theme.ink;
  ctx.font = `700 ${ratio.id === "9:16" ? 34 : 26}px "Segoe UI", system-ui, sans-serif`;
  const handle = state.handle ? `@${String(state.handle).replace(/^@/, "")}` : "@trader";
  ctx.fillText(fitText(ctx, handle, width * 0.45), pad, pad + 52);

  if (state.venue) {
    ctx.fillStyle = accent;
    ctx.font = `600 ${ratio.id === "9:16" ? 24 : 20}px "Segoe UI", system-ui, sans-serif`;
    const venue = fitText(ctx, String(state.venue).toUpperCase(), width * 0.32);
    ctx.fillText(venue, width - pad - ctx.measureText(venue).width, pad + 52);
  }

  if (options.logoImage) {
    const size = ratio.id === "9:16" ? 84 : 64;
    ctx.save();
    roundRect(ctx, width - pad - size, pad - 8, size, size, 14);
    ctx.clip();
    ctx.drawImage(options.logoImage, width - pad - size, pad - 8, size, size);
    ctx.restore();
  }

  const titleY = ratio.id === "9:16" ? 280 : ratio.id === "1:1" ? 230 : 210;
  ctx.fillStyle = theme.ink;
  ctx.font = `800 ${ratio.id === "9:16" ? 64 : 52}px "Segoe UI", system-ui, sans-serif`;
  ctx.fillText(fitText(ctx, assetLabel(state), width - pad * 2), pad, titleY);

  const dir = trade.direction.toUpperCase();
  const chip = `${dir}  ${trade.leverage}x`;
  ctx.font = `700 22px "Segoe UI", system-ui, sans-serif`;
  const chipW = ctx.measureText(chip).width + 36;
  roundRect(ctx, pad, titleY + 24, chipW, 42, 21);
  ctx.fillStyle = trade.direction === "short" ? "rgba(251,113,133,0.16)" : "rgba(52,211,153,0.16)";
  ctx.fill();
  ctx.fillStyle = trade.direction === "short" ? theme.loss : theme.win;
  ctx.fillText(chip, pad + 18, titleY + 53);

  const primaryY = ratio.id === "9:16" ? 560 : ratio.id === "1:1" ? 470 : 430;
  ctx.fillStyle = pnlColor;
  ctx.font = `800 ${ratio.id === "9:16" ? 108 : 92}px "Segoe UI", system-ui, sans-serif`;
  ctx.fillText(display.primary, pad, primaryY);

  ctx.fillStyle = theme.muted;
  ctx.font = `600 ${ratio.id === "9:16" ? 36 : 30}px "Segoe UI", system-ui, sans-serif`;
  ctx.fillText(display.hideUsd ? "Privacy mode · ROI only" : display.secondary, pad, primaryY + 52);

  const statsY = primaryY + (ratio.id === "9:16" ? 160 : 120);
  const stats = [
    ["ENTRY", formatPrice(trade.entry)],
    ["EXIT", formatPrice(trade.exit)],
    ["SIZE", trade.positionSize ? formatUsd(trade.positionSize).replace("+", "") : "—"],
    ["ROI", formatRoi(trade.roiPct)],
  ];
  if (display.hideUsd) stats[2] = ["MOVE", `${trade.movePct >= 0 ? "+" : ""}${trade.movePct.toFixed(2)}%`];

  const colW = (width - pad * 2) / (ratio.id === "9:16" ? 2 : 4);
  stats.forEach((stat, index) => {
    const col = ratio.id === "9:16" ? index % 2 : index;
    const row = ratio.id === "9:16" ? Math.floor(index / 2) : 0;
    const x = pad + col * colW;
    const y = statsY + row * 110;
    ctx.fillStyle = theme.muted;
    ctx.font = `600 18px "Segoe UI", system-ui, sans-serif`;
    ctx.fillText(stat[0], x, y);
    ctx.fillStyle = theme.ink;
    ctx.font = `700 32px "Segoe UI", system-ui, sans-serif`;
    ctx.fillText(stat[1], x, y + 40);
  });

  const footerY = height - pad - 18;
  ctx.fillStyle = theme.muted;
  ctx.font = `500 20px "Segoe UI", system-ui, sans-serif`;
  const meta = [state.date, state.caption].filter(Boolean).join("  ·  ");
  if (meta) ctx.fillText(fitText(ctx, meta, width - pad * 2 - 180), pad, footerY);

  if (options.watermark !== false) {
    ctx.fillStyle = accent;
    ctx.globalAlpha = 0.9;
    ctx.font = `700 20px "Segoe UI", system-ui, sans-serif`;
    const mark = "naser.trade";
    ctx.fillText(mark, width - pad - ctx.measureText(mark).width, footerY);
    ctx.globalAlpha = 1;
  }

  return { width: canvas.width, height: canvas.height, trade };
}

export async function exportPng(state, options = {}) {
  const canvas = document.createElement("canvas");
  drawCard(canvas, state, { ...options, scale: 2 });
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
  return blob;
}

export function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
