const CARD_PARAM = "card";

function bytesToBase64Url(bytes) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function base64UrlToBytes(value) {
  const padded = value.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((value.length + 3) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

export function compactCard(state) {
  return {
    v: 1,
    a: state.assetClass || "crypto",
    t: state.ticker || "",
    d: state.direction || "long",
    e: state.entry ?? "",
    x: state.exit ?? "",
    l: state.leverage ?? 1,
    m: state.sizeMode || "position",
    s: state.positionSize ?? "",
    p: state.dollarProfit ?? "",
    y: state.privacy ? 1 : 0,
    h: state.handle || "",
    n: state.venue || "",
    dt: state.date || "",
    c: state.caption || "",
    th: state.theme || "obsidian",
    ac: state.accent || "",
    ot: state.optionType || "",
    k: state.strike ?? "",
    ex: state.expiry || "",
    r: state.ratio || "16:9",
  };
}

export function expandCard(payload) {
  if (!payload || typeof payload !== "object") return null;
  return {
    assetClass: payload.a || "crypto",
    ticker: payload.t || "",
    direction: payload.d === "short" ? "short" : "long",
    entry: payload.e ?? "",
    exit: payload.x ?? "",
    leverage: payload.l ?? 1,
    sizeMode: payload.m === "profit" ? "profit" : "position",
    positionSize: payload.s ?? "",
    dollarProfit: payload.p ?? "",
    privacy: payload.y === 1 || payload.y === true,
    handle: payload.h || "",
    venue: payload.n || "",
    date: payload.dt || "",
    caption: payload.c || "",
    theme: payload.th || "obsidian",
    accent: payload.ac || "",
    optionType: payload.ot || "",
    strike: payload.k ?? "",
    expiry: payload.ex || "",
    ratio: payload.r || "16:9",
  };
}

export function encodeCard(state) {
  const json = JSON.stringify(compactCard(state));
  return bytesToBase64Url(new TextEncoder().encode(json));
}

export function decodeCard(token) {
  if (!token || typeof token !== "string") return null;
  try {
    const json = new TextDecoder().decode(base64UrlToBytes(token.trim()));
    return expandCard(JSON.parse(json));
  } catch {
    return null;
  }
}

export function buildShareUrl(state, origin = "https://naser.trade") {
  const url = new URL("/", origin);
  url.searchParams.set(CARD_PARAM, encodeCard(state));
  return url.toString();
}

export function readShareToken(search = "") {
  const params = new URLSearchParams(search.startsWith("?") ? search.slice(1) : search);
  return params.get(CARD_PARAM);
}

export function readCardFromSearch(search = "") {
  return decodeCard(readShareToken(search));
}
