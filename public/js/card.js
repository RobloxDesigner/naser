import { KINDS } from "./copy.js";
import { getTheme } from "./themes.js";

export const RATIOS = {
  "1:1": { id: "1:1", label: "Feed post", width: 1080, height: 1080 },
  "9:16": { id: "9:16", label: "Story", width: 1080, height: 1920 },
  "16:9": { id: "16:9", label: "Wide post", width: 1600, height: 900 },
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
  const value = String(text || "");
  if (ctx.measureText(value).width <= maxWidth) return value;
  let next = value;
  while (next.length > 1 && ctx.measureText(`${next}…`).width > maxWidth) {
    next = next.slice(0, -1);
  }
  return `${next}…`;
}

function wrapText(ctx, text, maxWidth, maxLines) {
  const words = String(text || "").trim().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const lines = [];
  let line = "";
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width <= maxWidth) {
      line = next;
      continue;
    }
    if (line) lines.push(line);
    line = word;
    if (lines.length === maxLines) break;
  }
  if (line && lines.length < maxLines) lines.push(line);
  const used = lines.join(" ");
  if (lines.length && used !== words.join(" ")) {
    lines[lines.length - 1] = fitText(ctx, `${lines[lines.length - 1]}…`, maxWidth);
  }
  return lines;
}

export function cardModel(state) {
  const theme = getTheme(state.theme);
  const accent = state.accent || theme.accent;
  return { theme, accent, kind: KINDS[state.kind] || KINDS.food };
}

export function drawCard(canvas, state, options = {}) {
  const ratio = RATIOS[state.ratio] || RATIOS["1:1"];
  const scale = options.scale || 1;
  const width = ratio.width;
  const height = ratio.height;
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  const ctx = canvas.getContext("2d");
  ctx.setTransform(scale, 0, 0, scale, 0, 0);

  const { theme, accent, kind } = cardModel(state);
  const pad = ratio.id === "9:16" ? 72 : 64;
  const story = ratio.id === "9:16";
  const wide = ratio.id === "16:9";

  const gradient = ctx.createLinearGradient(0, 0, width, height);
  gradient.addColorStop(0, theme.bg);
  gradient.addColorStop(1, theme.bg2);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  const glow = ctx.createRadialGradient(width * 0.86, height * 0.12, 20, width * 0.86, height * 0.12, width * 0.5);
  glow.addColorStop(0, theme.glow);
  glow.addColorStop(1, "transparent");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  ctx.strokeStyle = accent;
  ctx.lineWidth = 4;
  roundRect(ctx, 22, 22, width - 44, height - 44, 32);
  ctx.stroke();

  ctx.fillStyle = accent;
  ctx.font = `700 ${story ? 28 : 22}px "Segoe UI", system-ui, sans-serif`;
  ctx.fillText("NEWPORT NEWS", pad, pad + 10);

  ctx.fillStyle = theme.muted;
  ctx.font = `600 ${story ? 26 : 22}px "Segoe UI", system-ui, sans-serif`;
  const place = fitText(ctx, state.neighborhood || "Your neighborhood", width * 0.42);
  ctx.fillText(place, width - pad - ctx.measureText(place).width, pad + 10);

  if (options.logoImage) {
    const size = story ? 92 : 72;
    ctx.save();
    roundRect(ctx, width - pad - size, pad + 28, size, size, 16);
    ctx.clip();
    ctx.drawImage(options.logoImage, width - pad - size, pad + 28, size, size);
    ctx.restore();
  }

  const nameY = story ? 250 : wide ? 156 : 190;
  ctx.fillStyle = theme.ink;
  ctx.font = `800 ${story ? 56 : wide ? 46 : 52}px "Segoe UI", system-ui, sans-serif`;
  const nameLines = wrapText(ctx, state.business || "Your business here", width - pad * 2 - (options.logoImage ? 90 : 0), wide ? 1 : 2);
  nameLines.forEach((line, index) => {
    ctx.fillText(line, pad, nameY + index * (story ? 64 : 58));
  });
  const nameBlock = Math.max(nameLines.length - 1, 0) * (story ? 64 : 58);

  const chip = kind.label.toUpperCase();
  ctx.font = `700 20px "Segoe UI", system-ui, sans-serif`;
  const chipW = ctx.measureText(chip).width + 32;
  roundRect(ctx, pad, nameY + nameBlock + 22, chipW, 40, 20);
  ctx.fillStyle = accent;
  ctx.globalAlpha = 0.16;
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = accent;
  ctx.fillText(chip, pad + 16, nameY + nameBlock + 49);

  const headlineY = (story ? 430 : wide ? 300 : 340) + nameBlock;
  const headlineStep = story ? 78 : wide ? 58 : 68;
  ctx.fillStyle = theme.ink;
  ctx.font = `800 ${story ? 68 : wide ? 52 : 60}px "Segoe UI", system-ui, sans-serif`;
  const headlineLines = wrapText(ctx, state.headline || "This week's headline", width - pad * 2, 2);
  headlineLines.forEach((line, index) => {
    ctx.fillText(line, pad, headlineY + index * headlineStep);
  });

  const detailsY = headlineY + headlineLines.length * headlineStep + (story ? 28 : 18);
  ctx.fillStyle = theme.muted;
  ctx.font = `500 ${story ? 32 : wide ? 24 : 28}px "Segoe UI", system-ui, sans-serif`;
  const detailLines = wrapText(ctx, state.details || "A short line neighbors should know", width - pad * 2, story ? 3 : wide ? 1 : 2);
  detailLines.forEach((line, index) => {
    ctx.fillText(line, pad, detailsY + index * (story ? 42 : 34));
  });

  const detailsBottom = detailsY + Math.max(detailLines.length, 1) * (story ? 42 : 34);
  const ctaY = height - pad - (story ? 150 : wide ? 96 : 108);
  const factsBlock = story ? 390 : 200;
  const factsY = wide ? ctaY - factsBlock - 18 : Math.max(detailsBottom + (story ? 56 : 36), 0);
  const factsFloor = ctaY - factsBlock - 18;
  const placedFactsY = Math.min(factsY, factsFloor);
  const facts = [
    ["HOURS", state.hours || "Your hours"],
    ["PRICE", state.price || "Your price"],
    ["REACH", state.reach || "How customers reach you"],
  ];
  const drawFact = (fact, x, y, maxWidth) => {
    ctx.fillStyle = theme.muted;
    ctx.font = `700 18px "Segoe UI", system-ui, sans-serif`;
    ctx.fillText(fact[0], x, y);
    ctx.fillStyle = theme.ink;
    ctx.font = `700 ${story ? 36 : 28}px "Segoe UI", system-ui, sans-serif`;
    const lines = wrapText(ctx, fact[1], maxWidth, 2);
    lines.forEach((line, index) => ctx.fillText(line, x, y + 42 + index * 34));
  };
  if (story) {
    facts.forEach((fact, index) => drawFact(fact, pad, placedFactsY + index * 130, width - pad * 2));
  } else {
    const half = (width - pad * 2) / 2;
    drawFact(facts[0], pad, placedFactsY, half - 24);
    drawFact(facts[1], pad + half, placedFactsY, half - 24);
    drawFact(facts[2], pad, placedFactsY + 118, width - pad * 2);
  }

  const cta = state.cta || "Your call to action";
  ctx.font = `800 ${story ? 32 : 26}px "Segoe UI", system-ui, sans-serif`;
  const ctaW = Math.min(width - pad * 2, ctx.measureText(cta).width + 48);
  roundRect(ctx, pad, ctaY, ctaW, story ? 64 : 54, 27);
  ctx.fillStyle = accent;
  ctx.fill();
  ctx.fillStyle = theme.id === "counter" ? "#f7f3ec" : "#081018";
  ctx.fillText(fitText(ctx, cta, ctaW - 36), pad + 22, ctaY + (story ? 42 : 36));

  const footerY = height - pad + 8;
  ctx.fillStyle = theme.muted;
  ctx.font = `500 20px "Segoe UI", system-ui, sans-serif`;
  if (state.date) ctx.fillText(state.date, pad, footerY);

  if (options.watermark !== false) {
    ctx.fillStyle = accent;
    ctx.font = `700 20px "Segoe UI", system-ui, sans-serif`;
    const mark = "naser.trade";
    ctx.fillText(mark, width - pad - ctx.measureText(mark).width, footerY);
  }

  return { width: canvas.width, height: canvas.height };
}

export async function exportPng(state, options = {}) {
  const canvas = document.createElement("canvas");
  drawCard(canvas, state, { ...options, scale: 2 });
  return new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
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
