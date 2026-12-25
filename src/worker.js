import { captchaError, captchaSiteKey } from "./captcha.js";
import { directoryAdminPage, handleDirectoryApi } from "./directory.js";

const HTML_ROUTES = {
  "/": "/index.html",
  "/website": "/website.html",
  "/directory": "/directory.html",
  "/directory/list": "/directory-list.html",
  "/directory/promote": "/directory-promote.html",
  "/directory/featured": "/directory-featured.html",
  "/terms": "/terms.html",
  "/privacy": "/privacy.html",
  "/disclaimer": "/disclaimer.html",
};

const CONTENT_TYPES = {
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".html": "text/html; charset=utf-8",
};

const SECURITY_HEADERS = {
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "X-Frame-Options": "DENY",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
  "Content-Security-Policy":
    "default-src 'self'; img-src 'self' data: blob:; style-src 'self'; script-src 'self' https://challenges.cloudflare.com https://static.cloudflareinsights.com; frame-src https://challenges.cloudflare.com; connect-src 'self'; font-src 'self'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'",
};

const ADMIN_HEADERS = {
  "X-Robots-Tag": "noindex, nofollow",
  "Cache-Control": "no-store",
};

const QUOTE_LIMITS = {
  businessName: 80,
  businessType: 80,
  needs: 600,
  preferredContact: 80,
};

const QUOTE_STATUSES = new Set(["new", "contacted", "done"]);
const QUOTE_KEY_PREFIX = "quote:";
const QUOTE_INDEX_KEY = "quotes:index";
const SESSION_COOKIE = "naser_owner_session";
const SESSION_TTL_MS = 12 * 60 * 60 * 1000;
const MAX_JSON_BYTES = 8_192;
const HONEYPOT_FIELDS = ["companyWebsite", "website", "hp"];

function withHeaders(response, extra = {}, status = response.status) {
  const headers = new Headers(response.headers);
  const { previewNoIndex, ...headerExtra } = extra;
  for (const [key, value] of Object.entries({ ...SECURITY_HEADERS, ...headerExtra })) {
    headers.set(key, value);
  }
  if (previewNoIndex) headers.set("X-Robots-Tag", "noindex, nofollow");
  return new Response(response.body, {
    status,
    statusText: status === 404 ? "Not Found" : response.statusText,
    headers,
  });
}

function jsonResponse(data, status = 200, extra = {}) {
  return withHeaders(
    new Response(JSON.stringify(data), {
      status,
      headers: { "Content-Type": "application/json; charset=utf-8" },
    }),
    extra,
    status,
  );
}

function htmlResponse(html, status = 200, extra = {}) {
  return withHeaders(
    new Response(html, {
      status,
      headers: { "Content-Type": "text/html; charset=utf-8" },
    }),
    extra,
    status,
  );
}

function contentTypeFor(path) {
  const match = path.toLowerCase().match(/\.[a-z0-9]+$/);
  return match ? CONTENT_TYPES[match[0]] : "";
}

function normalizePath(pathname) {
  if (!pathname || pathname === "/") return "/";
  return pathname.replace(/\/+$/, "") || "/";
}

async function serveAsset(env, request, path) {
  const url = new URL(request.url);
  url.pathname = path;
  url.search = "";
  return env.ASSETS.fetch(new Request(url, request));
}

const CLEAN_DIRECTORY_PATHS = {
  "/directory.html": "/directory",
  "/directory/list.html": "/directory/list",
  "/directory/promote.html": "/directory/promote",
  "/directory/featured.html": "/directory/featured",
};

function canonicalRedirect(url) {
  const host = url.hostname.toLowerCase();
  const directoryClean = CLEAN_DIRECTORY_PATHS[url.pathname]
    || (url.pathname.length > 1 && url.pathname.endsWith("/") && HTML_ROUTES[url.pathname.replace(/\/+$/, "")] && url.pathname.startsWith("/directory")
      ? url.pathname.replace(/\/+$/, "")
      : "");
  if (host === "www.naser.trade" || directoryClean) {
    const next = new URL(url);
    next.protocol = "https:";
    if (host === "www.naser.trade") next.hostname = "naser.trade";
    if (directoryClean) next.pathname = directoryClean;
    return Response.redirect(next.toString(), 301);
  }
  return null;
}

function clean(value) {
  return String(value || "").trim();
}

function quoteStore(env) {
  return env && env.QUOTE_REQUESTS && typeof env.QUOTE_REQUESTS.get === "function" ? env.QUOTE_REQUESTS : null;
}

function bytesToBase64Url(bytes) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
}

function base64UrlToBytes(value) {
  const padded = value.replaceAll("-", "+").replaceAll("_", "/") + "===".slice((value.length + 3) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

async function sha256Bytes(text) {
  return new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text)));
}

function timingSafeEqualBytes(left, right) {
  if (left.byteLength !== right.byteLength) return false;
  if (typeof crypto.subtle.timingSafeEqual === "function") {
    return crypto.subtle.timingSafeEqual(left, right);
  }
  let diff = 0;
  for (let i = 0; i < left.byteLength; i += 1) diff |= left[i] ^ right[i];
  return diff === 0;
}

async function secretsMatch(given, expected) {
  const [left, right] = await Promise.all([sha256Bytes(String(given || "")), sha256Bytes(String(expected || ""))]);
  return timingSafeEqualBytes(left, right);
}

async function sessionKey(env) {
  const material = clean(env.SESSION_SECRET) || clean(env.ADMIN_PASSWORD);
  if (!material) return null;
  const raw = await sha256Bytes(`naser-owner-session:${material}`);
  return crypto.subtle.importKey("raw", raw, { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);
}

async function signSession(env, expiresAt) {
  const key = await sessionKey(env);
  if (!key) return "";
  const payload = `v1.${expiresAt}`;
  const signature = new Uint8Array(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(payload)));
  return `${payload}.${bytesToBase64Url(signature)}`;
}

async function sessionIsValid(env, token) {
  const parts = String(token || "").split(".");
  if (parts.length !== 3 || parts[0] !== "v1") return false;
  const expiresAt = Number(parts[1]);
  if (!Number.isFinite(expiresAt) || expiresAt < Date.now()) return false;
  const key = await sessionKey(env);
  if (!key) return false;
  try {
    return crypto.subtle.verify(
      "HMAC",
      key,
      base64UrlToBytes(parts[2]),
      new TextEncoder().encode(`v1.${parts[1]}`),
    );
  } catch {
    return false;
  }
}

function readCookie(request, name) {
  const header = request.headers.get("cookie") || "";
  for (const part of header.split(";")) {
    const [key, ...rest] = part.trim().split("=");
    if (key === name) return rest.join("=");
  }
  return "";
}

function cookieHeader(request, value, maxAge) {
  const secure = new URL(request.url).protocol === "https:" ? "; Secure" : "";
  return `${SESSION_COOKIE}=${value}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${maxAge}${secure}`;
}

async function ownerSignedIn(request, env) {
  if (!clean(env.ADMIN_PASSWORD)) return false;
  return sessionIsValid(env, readCookie(request, SESSION_COOKIE));
}

async function readJsonBody(request) {
  const length = Number(request.headers.get("content-length") || "0");
  if (Number.isFinite(length) && length > MAX_JSON_BYTES) {
    return { error: "Request is too large." };
  }
  const text = await request.text();
  if (text.length > MAX_JSON_BYTES) return { error: "Request is too large." };
  if (!text) return { error: "Send the quote request as JSON." };
  try {
    const data = JSON.parse(text);
    if (!data || typeof data !== "object" || Array.isArray(data)) {
      return { error: "Send the quote request as JSON." };
    }
    return { data };
  } catch {
    return { error: "Send the quote request as JSON." };
  }
}

function honeypotFilled(data) {
  return HONEYPOT_FIELDS.some((field) => clean(data[field]));
}

function validateQuoteFields(data) {
  const fields = {
    businessName: clean(data.businessName || data.business),
    businessType: clean(data.businessType || data.typeArea),
    needs: clean(data.needs || data.need),
    preferredContact: clean(data.preferredContact || data.contact),
  };
  const missing = [];
  if (!fields.businessName) missing.push("business name");
  if (!fields.businessType) missing.push("business type or area");
  if (!fields.needs) missing.push("what they need");
  if (!fields.preferredContact) missing.push("preferred contact");
  if (missing.length) {
    return { error: `Add ${missing.join(", ")} before sending a quote request.` };
  }
  for (const [key, limit] of Object.entries(QUOTE_LIMITS)) {
    if (fields[key].length > limit) {
      return { error: "One of the quote fields is longer than allowed." };
    }
  }
  return { fields };
}

async function listQuoteKeys(store) {
  const keys = [];
  let cursor;
  do {
    const page = await store.list({ prefix: QUOTE_KEY_PREFIX, cursor });
    keys.push(...(page.keys || []).map((entry) => entry.name));
    cursor = page.list_complete === false ? page.cursor : undefined;
  } while (cursor);
  return keys;
}

async function readQuoteIndex(store) {
  const saved = await store.get(QUOTE_INDEX_KEY, "json");
  return Array.isArray(saved) ? saved.filter((id) => typeof id === "string" && id) : [];
}

async function writeQuoteIndex(store, ids) {
  await store.put(QUOTE_INDEX_KEY, JSON.stringify(ids));
}

async function listQuoteRequests(store) {
  const indexed = await readQuoteIndex(store);
  const seen = new Set();
  const records = [];
  for (const id of indexed) {
    const record = await store.get(`${QUOTE_KEY_PREFIX}${id}`, "json");
    if (record && typeof record === "object" && record.id) {
      records.push(record);
      seen.add(record.id);
    }
  }
  const leftovers = [];
  for (const key of await listQuoteKeys(store)) {
    const record = await store.get(key, "json");
    if (record && typeof record === "object" && record.id && !seen.has(record.id)) {
      leftovers.push(record);
    }
  }
  leftovers.sort((a, b) => String(b.createdAt || "").localeCompare(String(a.createdAt || "")));
  return [...records, ...leftovers];
}

function quoteCounts(records) {
  const counts = { total: records.length, new: 0, contacted: 0, done: 0 };
  for (const record of records) {
    if (counts[record.status] !== undefined) counts[record.status] += 1;
  }
  return counts;
}

function sourceMetadata(request, data) {
  const url = new URL(request.url);
  return {
    path: "/website",
    origin: clean(data.source) || "naser.trade/website",
    host: url.hostname,
    userAgent: clean(request.headers.get("user-agent")).slice(0, 180),
  };
}

async function handleQuoteSubmit(request, env) {
  const parsed = await readJsonBody(request);
  if (parsed.error) return jsonResponse({ ok: false, error: parsed.error }, 400);

  if (honeypotFilled(parsed.data)) {
    return jsonResponse({ ok: true, received: true }, 200);
  }

  const validated = validateQuoteFields(parsed.data);
  if (validated.error) return jsonResponse({ ok: false, error: validated.error }, 400);

  const store = quoteStore(env);
  if (!store) {
    return jsonResponse({ ok: false, error: "Quote request storage is not configured." }, 503);
  }

  const blocked = await captchaError(request, env, parsed.data);
  if (blocked) return jsonResponse({ ok: false, error: blocked }, 400);

  const id = crypto.randomUUID();
  const record = {
    id,
    createdAt: new Date().toISOString(),
    businessName: validated.fields.businessName,
    businessType: validated.fields.businessType,
    needs: validated.fields.needs,
    preferredContact: validated.fields.preferredContact,
    status: "new",
    source: sourceMetadata(request, parsed.data),
  };
  await store.put(`${QUOTE_KEY_PREFIX}${id}`, JSON.stringify(record));
  const index = await readQuoteIndex(store);
  await writeQuoteIndex(store, [id, ...index.filter((existing) => existing !== id)]);
  return jsonResponse({ ok: true, id, received: true }, 201);
}

function withoutQuery(value, limit) {
  return clean(value).replace(/[?#][^\s)]*/g, "").slice(0, limit);
}

// Browser error reports go to Workers logs only. Query strings are dropped because
// share links carry card text.
async function handleErrorReport(request) {
  if (request.headers.get("origin") !== new URL(request.url).origin) {
    return jsonResponse({ ok: false, error: "Not Found" }, 404);
  }
  const parsed = await readJsonBody(request);
  if (parsed.error) return jsonResponse({ ok: false, error: "Send the report as JSON." }, 400);
  console.error(JSON.stringify({
    message: "browser error",
    error: withoutQuery(parsed.data.message, 300),
    source: withoutQuery(parsed.data.source, 200),
    page: withoutQuery(parsed.data.page, 100),
    line: Number(parsed.data.line) || 0,
    column: Number(parsed.data.column) || 0,
  }));
  return withHeaders(new Response(null, { status: 204 }));
}

async function requireOwner(request, env) {
  if (await ownerSignedIn(request, env)) return null;
  return jsonResponse({ ok: false, error: "Sign in required." }, 401, ADMIN_HEADERS);
}

async function handleQuoteList(request, env) {
  const denied = await requireOwner(request, env);
  if (denied) return denied;
  const store = quoteStore(env);
  if (!store) {
    return jsonResponse({ ok: false, error: "Quote request storage is not configured." }, 503, ADMIN_HEADERS);
  }
  const requests = await listQuoteRequests(store);
  return jsonResponse({ ok: true, requests, counts: quoteCounts(requests) }, 200, ADMIN_HEADERS);
}

function quoteIdFromPath(path) {
  const match = path.match(/^\/api\/quote-requests\/([A-Za-z0-9-]+)$/);
  return match ? match[1] : "";
}

async function handleQuotePatch(request, env, id) {
  const denied = await requireOwner(request, env);
  if (denied) return denied;
  const store = quoteStore(env);
  if (!store) {
    return jsonResponse({ ok: false, error: "Quote request storage is not configured." }, 503, ADMIN_HEADERS);
  }
  const parsed = await readJsonBody(request);
  if (parsed.error) return jsonResponse({ ok: false, error: parsed.error }, 400, ADMIN_HEADERS);
  const status = clean(parsed.data.status);
  if (!QUOTE_STATUSES.has(status)) {
    return jsonResponse({ ok: false, error: "Choose New, Contacted, or Done." }, 400, ADMIN_HEADERS);
  }
  const key = `${QUOTE_KEY_PREFIX}${id}`;
  const record = await store.get(key, "json");
  if (!record) return jsonResponse({ ok: false, error: "Quote request not found." }, 404, ADMIN_HEADERS);
  record.status = status;
  record.updatedAt = new Date().toISOString();
  await store.put(key, JSON.stringify(record));
  return jsonResponse({ ok: true, request: record }, 200, ADMIN_HEADERS);
}

async function handleQuoteDelete(request, env, id) {
  const denied = await requireOwner(request, env);
  if (denied) return denied;
  const store = quoteStore(env);
  if (!store) {
    return jsonResponse({ ok: false, error: "Quote request storage is not configured." }, 503, ADMIN_HEADERS);
  }
  const key = `${QUOTE_KEY_PREFIX}${id}`;
  const record = await store.get(key, "json");
  if (!record) return jsonResponse({ ok: false, error: "Quote request not found." }, 404, ADMIN_HEADERS);
  await store.delete(key);
  const index = await readQuoteIndex(store);
  await writeQuoteIndex(store, index.filter((existing) => existing !== id));
  return jsonResponse({ ok: true, deleted: id }, 200, ADMIN_HEADERS);
}

async function handleAdminLogin(request, env) {
  if (!clean(env.ADMIN_PASSWORD)) {
    return jsonResponse({ ok: false, error: "Owner sign-in is not configured." }, 503, ADMIN_HEADERS);
  }
  const parsed = await readJsonBody(request);
  if (parsed.error) return jsonResponse({ ok: false, error: "Enter the owner password." }, 400, ADMIN_HEADERS);
  const password = String(parsed.data.password || "");
  if (!(await secretsMatch(password, env.ADMIN_PASSWORD))) {
    return jsonResponse({ ok: false, error: "That password did not match." }, 401, ADMIN_HEADERS);
  }
  const expiresAt = Date.now() + SESSION_TTL_MS;
  const token = await signSession(env, expiresAt);
  return jsonResponse(
    { ok: true },
    200,
    { ...ADMIN_HEADERS, "Set-Cookie": cookieHeader(request, token, Math.floor(SESSION_TTL_MS / 1000)) },
  );
}

function handleAdminLogout(request) {
  return jsonResponse(
    { ok: true },
    200,
    { ...ADMIN_HEADERS, "Set-Cookie": cookieHeader(request, "", 0) },
  );
}

function adminPageShell({ title, body, script = true, scriptSrc = "/js/admin-requests.js", current = "requests" }) {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title}</title>
  <meta name="robots" content="noindex,nofollow">
  <meta name="theme-color" content="#faf9f6">
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="/styles.css">
</head>
<body class="admin-body">
  <a class="skip" href="#main">Skip to content</a>
  <header class="topbar">
    <div class="wrap header-row">
      <a class="brand" href="/"><img src="/favicon.svg" alt=""> naser.trade <span>· Naser LLC</span></a>
      <nav aria-label="Owner">
        <a href="/website">Website</a>
        <a href="/admin/requests"${current === "requests" ? ' aria-current="page"' : ""}>Requests</a>
        <a href="/admin/directory"${current === "directory" ? ' aria-current="page"' : ""}>Directory</a>
      </nav>
    </div>
  </header>
  <main id="main" class="wrap admin-main">
    ${body}
  </main>
  <footer class="footer">
    <div class="wrap footer-row">
      <div>
        <strong>naser.trade · Built by Naser LLC</strong>
        <div>Private owner requests for Naser LLC</div>
      </div>
    </div>
  </footer>
  ${script ? `<script type="module" src="${scriptSrc}"></script>` : ""}
</body>
</html>`;
}

function adminLoginPage() {
  return adminPageShell({
    title: "Owner sign-in · naser.trade",
    body: `
    <section class="admin-login panel">
      <p class="kicker">Naser LLC · Private</p>
      <h1>Owner requests</h1>
      <p class="lead">Sign in to review website quote requests, sponsored promo requests, and featured spot requests.</p>
      <form id="admin-login" class="fields">
        <label>Owner password
          <input id="admin-password" name="password" type="password" autocomplete="current-password" required>
        </label>
        <div class="hero-actions">
          <button type="submit" class="primary">Sign in</button>
        </div>
        <p class="warn" id="admin-login-error" hidden></p>
      </form>
    </section>`,
  });
}

function adminDashboardPage() {
  return adminPageShell({
    title: "Owner requests · naser.trade",
    body: `
    <section class="admin-dashboard">
      <div class="admin-heading">
        <div>
          <p class="kicker">Naser LLC · Private</p>
          <h1>Owner requests</h1>
          <p class="lead">Website quote requests, sponsored promo requests, and featured spot requests stay on this owner page.</p>
        </div>
        <button type="button" class="ghost" id="admin-logout">Sign out</button>
      </div>
      <p class="warn" id="admin-error" hidden></p>
      <h2>Website quote requests</h2>
      <p class="lead">Newest requests from /website.</p>
      <div class="admin-counts" id="request-counts" aria-live="polite"></div>
      <div class="request-list" id="request-list"></div>
      <p class="lead" id="request-empty" hidden>No website quote requests yet.</p>
      <h2>Sponsored promo requests</h2>
      <p class="lead">A paid promo appears to visitors only after you approve it. Payment alone does not publish it.</p>
      <div class="request-list" id="promo-queue"></div>
      <p class="lead" id="promo-empty" hidden>No sponsored promo requests yet.</p>
      <h2>Featured spot requests</h2>
      <p class="lead">A featured spot costs $20 and appears to visitors only after you approve it. Payment alone does not publish it.</p>
      <div class="request-list" id="featured-queue"></div>
      <p class="lead" id="featured-empty" hidden>No featured spot requests yet.</p>
    </section>`,
  });
}

async function handleAdminPage(request, env) {
  const signedIn = await ownerSignedIn(request, env);
  const html = signedIn ? adminDashboardPage() : adminLoginPage();
  if (request.method === "HEAD") {
    return withHeaders(new Response(null, { status: 200, headers: { "Content-Type": "text/html; charset=utf-8" } }), ADMIN_HEADERS);
  }
  return htmlResponse(html, 200, ADMIN_HEADERS);
}

async function handleApi(request, env, path) {
  if (path === "/api/errors" && request.method === "POST") return handleErrorReport(request);
  if (path === "/api/captcha" && request.method === "GET") {
    return jsonResponse({ ok: true, siteKey: captchaSiteKey(env) }, 200, { "Cache-Control": "no-store" });
  }
  if (path === "/api/quote-requests" && request.method === "POST") {
    return handleQuoteSubmit(request, env);
  }
  if (path === "/api/quote-requests" && (request.method === "GET" || request.method === "HEAD")) {
    return handleQuoteList(request, env);
  }
  const id = quoteIdFromPath(path);
  if (id && request.method === "PATCH") return handleQuotePatch(request, env, id);
  if (id && request.method === "DELETE") return handleQuoteDelete(request, env, id);
  if (path === "/api/admin/login" && request.method === "POST") return handleAdminLogin(request, env);
  if (path === "/api/admin/logout" && request.method === "POST") return handleAdminLogout(request);
  if (path.startsWith("/api/directory/")) {
    return handleDirectoryApi(request, env, path, {
      jsonResponse,
      readJsonBody,
      requireOwner,
      ADMIN_HEADERS,
    });
  }
  if (path.startsWith("/api/")) {
    return jsonResponse({ ok: false, error: "Not Found" }, 404);
  }
  return null;
}

async function route(request, env) {
  const url = new URL(request.url);
  const redirected = canonicalRedirect(url);
  if (redirected) return redirected;
  const previewNoIndex = url.hostname.endsWith(".workers.dev") ? { previewNoIndex: true } : {};

  const path = normalizePath(url.pathname);

  console.log(JSON.stringify({ message: "incoming request", method: request.method, path }));

  if (path === "/admin/requests" && (request.method === "GET" || request.method === "HEAD")) {
    return handleAdminPage(request, env);
  }

  if (path === "/admin/directory" && (request.method === "GET" || request.method === "HEAD")) {
    const signedIn = await ownerSignedIn(request, env);
    const html = directoryAdminPage({
      signedIn,
      shell: adminPageShell,
    });
    if (request.method === "HEAD") {
      return withHeaders(new Response(null, { status: 200, headers: { "Content-Type": "text/html; charset=utf-8" } }), { ...ADMIN_HEADERS, ...previewNoIndex });
    }
    return htmlResponse(html, 200, { ...ADMIN_HEADERS, ...previewNoIndex });
  }

  if (path.startsWith("/api/")) {
    const apiResponse = await handleApi(request, env, path);
    if (apiResponse) return apiResponse;
  }

  if (request.method !== "GET" && request.method !== "HEAD") {
    return withHeaders(new Response("Method Not Allowed", { status: 405 }));
  }

  if (HTML_ROUTES[path]) {
    const asset = await serveAsset(env, request, HTML_ROUTES[path]);
    if (asset.status === 404) {
      return withHeaders(new Response("Not Found", { status: 404 }));
    }
    return withHeaders(asset, {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "public, max-age=60",
      ...previewNoIndex,
    });
  }

  const asset = await env.ASSETS.fetch(request);
  if (asset.status !== 404) {
    const cache = path.startsWith("/config/")
      ? "public, max-age=30"
      : "public, max-age=300";
    const type = contentTypeFor(path);
    return withHeaders(asset, type ? { "Content-Type": type, "Cache-Control": cache } : { "Cache-Control": cache });
  }

  const notFound = await serveAsset(env, request, "/404.html");
  if (notFound.status !== 404) {
    return withHeaders(
      notFound,
      {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "no-store",
      },
      404,
    );
  }

  return withHeaders(new Response("Not Found", { status: 404 }));
}

export default {
  async fetch(request, env) {
    try {
      return await route(request, env);
    } catch (error) {
      console.error(JSON.stringify({
        message: "worker error",
        path: new URL(request.url).pathname,
        error: String(error?.stack || error).slice(0, 1000),
      }));
      return withHeaders(new Response("Something went wrong.", { status: 500 }));
    }
  },
};
