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
    v: 2,
    k: state.kind || "food",
    b: state.business || "",
    n: state.neighborhood || "",
    h: state.headline || "",
    d: state.details || "",
    hr: state.hours || "",
    r: state.reach || "",
    p: state.price || "",
    c: state.cta || "",
    dt: state.date || "",
    th: state.theme || "counter",
    ac: state.accent || "",
    rt: state.ratio || "1:1",
  };
}

export function expandCard(payload) {
  if (!payload || typeof payload !== "object" || payload.v !== 2) return null;
  return {
    kind: payload.k || "food",
    business: payload.b || "",
    neighborhood: payload.n || "",
    headline: payload.h || "",
    details: payload.d || "",
    hours: payload.hr || "",
    reach: payload.r || "",
    price: payload.p || "",
    cta: payload.c || "",
    date: payload.dt || "",
    theme: payload.th || "counter",
    accent: payload.ac || "",
    ratio: payload.rt || "1:1",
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
