// Draws the NASER "N" app icon as PNGs (no dependencies): favicon-48, apple-touch-icon (180), icon-192, icon-512 and a
// maskable 512 (extra padding for Android's round/squircle masks). Run: node tools/make-icons.mjs  → writes into icons/
import { deflateSync } from "node:zlib";
import { mkdirSync, writeFileSync } from "node:fs";

const BG = [11, 11, 26], RING = [120, 104, 255], INK = [167, 157, 255], MINT = [120, 242, 172];
// The N, in a 96x96 design grid (same shape as favicon.svg).
const N = [[28, 72], [28, 24], [37, 24], [59, 55], [59, 24], [68, 24], [68, 72], [59, 72], [37, 41], [37, 72]];
const inside = (x, y, poly) => {
  let hit = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit;
  }
  return hit;
};
const inRounded = (x, y, x0, y0, size, r) => {
  const cx = Math.min(Math.max(x, x0 + r), x0 + size - r), cy = Math.min(Math.max(y, y0 + r), y0 + size - r);
  return (x - cx) ** 2 + (y - cy) ** 2 <= r * r;
};

function draw(px, { maskable = false } = {}) {
  const ss = 4; // 4x4 supersampling for smooth edges
  const rgba = Buffer.alloc(px * px * 4);
  const pad = maskable ? 0 : 0; // full-bleed background; maskable shrinks the glyph instead
  const glyphScale = maskable ? 0.72 : 1; // keep the N inside the safe zone (inner 80%)
  for (let y = 0; y < px; y++) for (let x = 0; x < px; x++) {
    let r = 0, g = 0, b = 0, a = 0;
    for (let sy = 0; sy < ss; sy++) for (let sx = 0; sx < ss; sx++) {
      const u = ((x + (sx + 0.5) / ss) / px) * 96, v = ((y + (sy + 0.5) / ss) / px) * 96;
      let c = null;
      const bgShape = maskable ? true : inRounded(u, v, pad, pad, 96 - 2 * pad, 22);
      if (bgShape) {
        c = BG;
        if (!maskable && !inRounded(u, v, 5, 5, 86, 18)) c = RING;
        const gu = 48 + (u - 48) / glyphScale, gv = 48 + (v - 48) / glyphScale;
        if (inside(gu, gv, N)) c = INK;
        if ((gu - 77) ** 2 + (gv - 19) ** 2 <= 5.5 * 5.5) c = MINT;
      }
      if (c) { r += c[0]; g += c[1]; b += c[2]; a += 255; }
    }
    const n = ss * ss, i = (y * px + x) * 4;
    const alpha = a / n;
    rgba[i] = alpha ? Math.round(r / (a / 255)) : 0;
    rgba[i + 1] = alpha ? Math.round(g / (a / 255)) : 0;
    rgba[i + 2] = alpha ? Math.round(b / (a / 255)) : 0;
    rgba[i + 3] = Math.round(alpha);
  }
  return png(px, px, rgba);
}

function png(w, h, rgba) {
  const crcTable = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
  const crc = (buf) => { let c = 0xffffffff; for (const byte of buf) c = crcTable[(c ^ byte) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  const chunk = (type, data) => {
    const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
    const body = Buffer.concat([Buffer.from(type, "ascii"), data]);
    const sum = Buffer.alloc(4); sum.writeUInt32BE(crc(body));
    return Buffer.concat([len, body, sum]);
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 6; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  const raw = Buffer.alloc((w * 4 + 1) * h);
  for (let y = 0; y < h; y++) { raw[y * (w * 4 + 1)] = 0; rgba.copy(raw, y * (w * 4 + 1) + 1, y * w * 4, (y + 1) * w * 4); }
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", ihdr), chunk("IDAT", deflateSync(raw, { level: 9 })), chunk("IEND", Buffer.alloc(0))]);
}

const out = new URL("../icons/", import.meta.url);
mkdirSync(out, { recursive: true });
for (const [name, size, opts] of [["favicon-48.png", 48], ["apple-touch-icon.png", 180, { maskable: true }], ["icon-192.png", 192], ["icon-512.png", 512], ["icon-maskable-512.png", 512, { maskable: true }]]) {
  writeFileSync(new URL(name, out), draw(size, opts));
  console.log("wrote icons/" + name);
}
