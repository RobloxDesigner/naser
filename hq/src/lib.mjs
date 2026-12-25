export const SESSION_COOKIE = "hq_session";
export const STATE_COOKIE = "hq_oauth_state";
export const SESSION_MS = 14 * 24 * 60 * 60 * 1e3;
const enc = new TextEncoder();
const dec = new TextDecoder();
export function esc(value) {
  return String(value ?? "").replace(/[&<>"'`=]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;", "`": "&#96;", "=": "&#61;" })[c]);
}
export function clean(value, max = 200) {
  return String(value ?? "").replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "").trim().slice(0, max);
}
export function nowIso() {
  return (new Date()).toISOString();
}
export function newId(prefix) {
  const bytes = crypto.getRandomValues(new Uint8Array(12));
  return prefix + "_" + [...bytes].map((b) => b.toString(16).padStart(2, "0")).join("");
}
function csp(extraScript = "") {
  return [
    "default-src 'self'",
    "script-src 'self'" + (extraScript ? " " + extraScript : ""),
    "style-src 'self'",
    "img-src 'self' data: https://unpkg.com",
    "connect-src 'self'",
    "font-src 'self'",
    "frame-ancestors 'none'",
    "base-uri 'none'",
    "object-src 'none'",
    "form-action 'self' https://www.google.com"
  ].join("; ");
}
export function html(body, { status = 200, scriptSrc = "", cache = "no-store", headers = {} } = {}) {
  return new Response(body, {
    status,
    headers: {
      "content-type": "text/html; charset=UTF-8",
      "cache-control": cache,
      "content-security-policy": csp(scriptSrc),
      "x-content-type-options": "nosniff",
      "referrer-policy": "strict-origin-when-cross-origin",
      "x-frame-options": "DENY",
      "permissions-policy": "camera=(), microphone=(), geolocation=()",
      ...headers
    }
  });
}
export function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "x-content-type-options": "nosniff", ...headers }
  });
}
export function redirect(location, headers = {}) {
  return new Response(null, { status: 303, headers: { location, "cache-control": "no-store", ...headers } });
}
export function readCookie(request, name) {
  const header = request.headers.get("cookie") || "";
  for (const part of header.split(";")) {
    const [key, ...rest] = part.trim().split("=");
    if (key === name) return rest.join("=");
  }
  return "";
}
export function setCookie(name, value, maxAgeSeconds) {
  return `${name}=${value}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAgeSeconds}`;
}
export function sameOrigin(request) {
  const expected = new URL(request.url).origin;
  const origin = request.headers.get("origin");
  if (origin) return origin === expected;
  const site = request.headers.get("sec-fetch-site");
  if (site) return site === "same-origin";
  const referer = request.headers.get("referer");
  if (!referer) return false;
  try {
    return new URL(referer).origin === expected;
  } catch {
    return false;
  }
}
function b64url(bytes) {
  let s = "";
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function fromB64url(text) {
  if (!/^[A-Za-z0-9_-]*$/.test(text)) throw new Error("bad encoding");
  const s = atob(text.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((text.length + 3) % 4));
  return Uint8Array.from(s, (c) => c.charCodeAt(0));
}
async function hmacKey(env) {
  const secret = clean(env.HQ_SESSION_SECRET || env.SESSION_SECRET, 500);
  if (secret.length < 16) return null;
  const raw = new Uint8Array(await crypto.subtle.digest("SHA-256", enc.encode("naser-hq-session:" + secret)));
  return crypto.subtle.importKey("raw", raw, { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);
}
export async function sessionsReady(env) {
  return Boolean(await hmacKey(env));
}
export async function signValue(env, value, expiresAt) {
  const key = await hmacKey(env);
  if (!key) return "";
  const payload = "h1." + b64url(enc.encode(value)) + "." + expiresAt;
  const sig = new Uint8Array(await crypto.subtle.sign("HMAC", key, enc.encode(payload)));
  return payload + "." + b64url(sig);
}
export async function verifyValue(env, token) {
  const parts = String(token || "").split(".");
  if (parts.length !== 4 || parts[0] !== "h1") return "";
  const expiresAt = Number(parts[2]);
  if (!Number.isFinite(expiresAt) || expiresAt < Date.now()) return "";
  const key = await hmacKey(env);
  if (!key) return "";
  try {
    const ok = await crypto.subtle.verify("HMAC", key, fromB64url(parts[3]), enc.encode(parts.slice(0, 3).join(".")));
    return ok ? dec.decode(fromB64url(parts[1])) : "";
  } catch {
    return "";
  }
}
async function tokenHash(token) {
  const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", enc.encode(String(token))));
  return [...digest].map((b) => b.toString(16).padStart(2, "0")).join("");
}
// The same sign-in always gets the same member ID, so deleting an account and coming back doesn't clear a suspension or an open report.
export async function memberIdFor(env, provider, sub) {
  const sig = new Uint8Array(await crypto.subtle.sign("HMAC", await hmacKey(env), enc.encode(`member:${provider}:${sub}`)));
  return "m_" + [...sig.slice(0, 12)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
// Signed out, suspended and deleted members all stop here. If the check can't run, nobody is signed in.
export async function currentMember(request, env) {
  if (!env.DB) return null;
  const token = readCookie(request, SESSION_COOKIE);
  // created_at ties the session to this account, so sessions from before a deletion stay dead if the person comes back.
  const [id, createdAt] = (await verifyValue(env, token)).split("|");
  if (!id || !createdAt) return null;
  try {
    return await env.DB.prepare(
      `SELECT id, provider, display_name FROM hq_members WHERE id = ?1 AND created_at = ?3
         AND NOT EXISTS (SELECT 1 FROM hq_suspensions WHERE member_id = ?1)
         AND NOT EXISTS (SELECT 1 FROM hq_revoked_sessions WHERE token_hash = ?2)`
    ).bind(id, await tokenHash(token), createdAt).first() || null;
  } catch (err) {
    console.error("session check failed", err);
    return null;
  }
}
// Signing out records a hash of the cookie, so a copied cookie stops working too.
export async function revokeSession(request, env) {
  const token = readCookie(request, SESSION_COOKIE);
  if (!env.DB || !await verifyValue(env, token)) return;
  const now = Date.now();
  await env.DB.prepare("DELETE FROM hq_revoked_sessions WHERE expires_at <= ?").bind(now).run();
  await env.DB.prepare("INSERT OR IGNORE INTO hq_revoked_sessions (token_hash, expires_at) VALUES (?, ?)").bind(await tokenHash(token), now + SESSION_MS).run();
}
export async function isSuspended(env, memberId) {
  if (!memberId) return false;
  return Boolean(await env.DB.prepare("SELECT 1 AS x FROM hq_suspensions WHERE member_id = ?").bind(memberId).first());
}
export function isAdmin(env, member) {
  if (!member) return false;
  const ids = String(env.HQ_ADMIN_IDS || "").split(",").map((s) => s.trim()).filter(Boolean);
  return ids.includes(member.id);
}
export function clientIp(request) {
  return clean(request.headers.get("cf-connecting-ip") || "local", 80);
}
// Counts in one statement, so requests sent at the same moment can't slip past the limit.
export async function allow(env, bucket, limit, windowMs) {
  const now = Date.now();
  // Buckets can hold IP addresses, so expired ones are removed instead of kept.
  await env.DB.prepare("DELETE FROM hq_rate_limits WHERE reset_at <= ?").bind(now).run();
  const row = await env.DB.prepare(
    "INSERT INTO hq_rate_limits (bucket, count, reset_at) VALUES (?, 1, ?) ON CONFLICT(bucket) DO UPDATE SET count = count + 1 RETURNING count"
  ).bind(bucket, now + windowMs).first();
  return Number(row.count) <= limit;
}
export function safeUrl(value, hosts = null) {
  const text = clean(value, 300);
  if (!text) return "";
  let url;
  try {
    url = new URL(text);
  } catch {
    return null;
  }
  if (url.protocol !== "https:" || url.username || url.password) return null;
  if (hosts && !hosts.some((h) => url.hostname === h || url.hostname.endsWith("." + h))) return null;
  return url.toString();
}
export const SQUARE_HOSTS = ["square.link", "checkout.square.site", "square.site", "squareup.com"];
export const PLAY_HOSTS = ["play.google.com"];
export async function readForm(request, maxBytes = 8e3) {
  const length = Number(request.headers.get("content-length") || "0");
  if (length > maxBytes) return null;
  const type = (request.headers.get("content-type") || "").toLowerCase();
  const text = await request.text();
  if (text.length > maxBytes) return null;
  if (type.includes("application/json")) {
    try {
      const data = JSON.parse(text);
      return data && typeof data === "object" && !Array.isArray(data) ? data : null;
    } catch {
      return null;
    }
  }
  return Object.fromEntries(new URLSearchParams(text));
}
