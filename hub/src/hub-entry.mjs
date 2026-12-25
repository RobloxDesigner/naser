import { withTrafficStats } from "./traffic-stats.mjs";
import { creatorRoute, isCreatorPath } from "./creator-routes.mjs";
import { mobileGuidePage } from "./mobile-guide.mjs";
import { handleStaffTasks } from "./staff-tasks.mjs";
import { staffPage, staffAsset } from "./staff-page.mjs";
import worker_social_verified_default, { ownerSignedIn } from "./worker.social-verified.js";
import { MAX_PAYLOAD_BYTES, announcementsPage, handleInteractions, homeSection, listAnnouncements } from "./announce.mjs";
import { handleBotAnnouncement } from "./announce-bot-route.mjs";
import { addLogLink, updatesPage } from "./updates-page.mjs";
import { clearRateLimit, hitRateLimit } from "./rate-limit.mjs";
import { CONSENT_JS } from "./consent.mjs";
import { fillContacts } from "./contacts.mjs";
import { deleteAccountPage } from "./delete-account.mjs";
var HOME_ANCHOR = '  <footer class="shell site-footer">';
var DIRECTORY_STORY = '  <section class="browse-panel" id="directory-story" aria-labelledby="directory-story-title"><div class="section-heading"><div><p class="kicker">Our backstory</p><h2 id="directory-story-title">How the 757 Directory started</h2><p class="lead">I started using computers at 10. I went from learning how they worked to building Roblox games, websites, and tools of my own. NASER HQ is where I share those projects with people anywhere. The 757 Directory is the local side of that work: a free way to find Newport News businesses and go straight to their websites.</p></div></div></section>\n';
var QUICK_START_ANNOUNCEMENT = { "id": "naser-hq-quick-start-2026-12-24", "title": "NASER HQ 2026: Start here", "body": "The NASER HQ quick-start guide is here: https://naser.trade/mobile-guide. Start at https://naser.trade/ to find local businesses, list yours for free, or explore the creator page builder.\n\nFind or list a business: https://naser.trade/directory\nBuild a creator page: https://naser.trade/build\nRequest a website quote: https://naser.trade/website\n\nOn iPhone, open the site in Safari and choose Share > Add to Home Screen. On Android, open it in Chrome and look for a home-screen shortcut in the three-dot menu. This opens the website, not a native app. No public App Store or Google Play launch is confirmed.\n\nHospital Siege remains in private testing. Follow its progress at https://hospital.naser.trade/ or get help at https://naser.trade/support", "author": "NASER HQ", "createdAt": "2026-12-24T23:20:43.433Z" };
var DIRECTORY_ANNOUNCEMENT = { "id": "naser-hq-directory-story-2026-12-24", "title": "How NASER HQ got started", "body": "I started using computers at 10. That grew into building games, websites, and tools through NASER HQ. The 757 Directory helps people discover Newport News businesses, and Hospital Siege is still in private testing. I am sharing what I am building and what is next at naser.trade.", "author": "NASER HQ", "createdAt": "2026-12-24T22:48:00.000Z" };
var LOGIN_FAIL_LIMIT = 5;
var LOGIN_WINDOW_MS = 15 * 60 * 1e3;
var QUOTE_LIMIT = 8;
var QUOTE_WINDOW_MS = 60 * 60 * 1e3;
function clientIp(request) {
  return String(request.headers.get("cf-connecting-ip") || request.headers.get("x-forwarded-for") || "local").trim().slice(0, 80);
}
function tooMany(message, resetAt, now) {
  const retry = Math.max(1, Math.ceil((resetAt - now) / 1e3));
  return new Response(JSON.stringify({ ok: false, error: message }), {
    status: 429,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "retry-after": String(retry), "x-content-type-options": "nosniff" }
  });
}
// Every try is counted before the password is checked, so a burst of parallel guesses can't slip through.
// If the counter can't be reached, sign-in is refused rather than left unlimited.
async function guardedAdminLogin(request, env, ctx) {
  const unavailable = () => new Response(JSON.stringify({ ok: false, error: "Owner sign-in is not available right now. Try again in a minute." }), {
    status: 503,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "x-content-type-options": "nosniff" }
  });
  if (!env.DB) return unavailable();
  const bucket = `admin-login-fail:${clientIp(request)}`;
  const now = Date.now();
  try {
    const state = await hitRateLimit(env.DB, bucket, LOGIN_WINDOW_MS, now);
    if (state.count > LOGIN_FAIL_LIMIT) return tooMany("Too many wrong passwords. Wait 15 minutes and try again.", state.resetAt, now);
  } catch {
    return unavailable();
  }
  const response = await worker_social_verified_default.fetch(request, env, ctx);
  if (response.status === 200) {
    try {
      await clearRateLimit(env.DB, bucket);
    } catch {
    }
  }
  return response;
}
async function guardedQuoteSubmit(request, env, ctx) {
  if (!env.DB) return worker_social_verified_default.fetch(request, env, ctx);
  const now = Date.now();
  try {
    const state = await hitRateLimit(env.DB, `quote:${clientIp(request)}`, QUOTE_WINDOW_MS, now);
    if (state.count > QUOTE_LIMIT) return tooMany("Too many requests from this connection. Please try again in an hour.", state.resetAt, now);
  } catch {
  }
  return worker_social_verified_default.fetch(request, env, ctx);
}
var PAGE_HEADERS = {
  "x-content-type-options": "nosniff",
  "referrer-policy": "strict-origin-when-cross-origin",
  "x-frame-options": "DENY",
  "permissions-policy": "camera=(), microphone=(), geolocation=()",
  "content-security-policy": "frame-ancestors 'none'; base-uri 'self'; object-src 'none'"
};
function withPageHeaders(response) {
  const type = response.headers.get("content-type") || "";
  if (!type.toLowerCase().includes("text/html")) return response;
  if (response.headers.has("content-security-policy")) return response;
  const headers = new Headers(response.headers);
  for (const [name, value] of Object.entries(PAGE_HEADERS)) {
    if (!headers.has(name)) headers.set(name, value);
  }
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
}
async function finishResponse(request, env, response) {
  // Creator pages come from another Worker, so their content is passed through as it is.
  const creatorPage = env.CREATOR && isCreatorPath(new URL(request.url));
  return withTransportSecurity(request, creatorPage ? response : await fillContacts(response, env));
}
// Tells browsers to use HTTPS for this host only. Subdomains are left out because they are run separately.
function withTransportSecurity(request, response) {
  if (new URL(request.url).protocol !== "https:") return response;
  const headers = new Headers(response.headers);
  headers.set("strict-transport-security", "max-age=31536000");
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
}
async function serveMedia(request, env) {
  if (!env.ASSETS) return new Response("Not found", { status: 404 });
  const asset = await env.ASSETS.fetch(new Request(new URL(request.url).toString(), { method: "GET" }));
  if (asset.status !== 200) return asset;
  const headers = new Headers(asset.headers);
  headers.set("accept-ranges", "bytes");
  headers.set("cache-control", "public, max-age=86400");
  headers.set("x-content-type-options", "nosniff");
  if (request.method === "HEAD") return new Response(null, { status: 200, headers });
  const range = (request.headers.get("range") || "").trim();
  if (!range) return new Response(asset.body, { status: 200, headers });
  const buf = await asset.arrayBuffer();
  const size = buf.byteLength;
  const m = /^bytes=(\d*)-(\d*)$/.exec(range);
  let start, end;
  if (m && m[1] === "" && m[2] !== "") {
    start = Math.max(0, size - Number(m[2]));
    end = size - 1;
  } else if (m && m[1] !== "") {
    start = Number(m[1]);
    end = m[2] === "" ? size - 1 : Math.min(Number(m[2]), size - 1);
  }
  if (!m || start === void 0 || start >= size || start > end) {
    return new Response(null, { status: 416, headers: { "content-range": `bytes */${size}` } });
  }
  headers.set("content-range", `bytes ${start}-${end}/${size}`);
  headers.set("content-length", String(end - start + 1));
  return new Response(buf.slice(start, end + 1), { status: 206, headers });
}
async function route(request, env, ctx) {
  const url = new URL(request.url);
  const path = url.pathname.length > 1 ? url.pathname.replace(/\/+$/, "") : url.pathname;
  if (path === "/api/admin/tasks" || path.startsWith("/api/admin/tasks/")) {
    if (!await ownerSignedIn(request, env)) {
      return Response.json({ error: "Sign in required." }, { status: 401, headers: { "cache-control": "no-store" } });
    }
    return handleStaffTasks(request, env, path);
  }
  if (path === "/admin/staff" || path === "/js/staff-hub.js" || path === "/staff-hub.css") {
    if (request.method !== "GET" && request.method !== "HEAD") {
      return new Response(null, { status: 405, headers: { allow: "GET, HEAD" } });
    }
    if (path === "/admin/staff") return staffPage(request, await ownerSignedIn(request, env));
    return staffAsset(request, path);
  }
  if (path === "/api/discord/interactions") return handleInteractions(request, env);
  if (path.startsWith("/media/") && (request.method === "GET" || request.method === "HEAD")) return serveMedia(request, env);
  if (env.CREATOR && isCreatorPath(url)) return creatorRoute(request, env);
  if (path === "/api/admin/login" && request.method === "POST") return guardedAdminLogin(request, env, ctx);
  if (path === "/api/quote-requests" && request.method === "POST") return guardedQuoteSubmit(request, env, ctx);
  if (path === "/api/announcements" && request.method === "POST") return handleBotAnnouncement(request, env);
  if (path === "/api/announcements" && (request.method === "GET" || request.method === "HEAD")) {
    const items = await listAnnouncements(env);
    return new Response(request.method === "HEAD" ? null : JSON.stringify({ announcements: items, maxPayloadBytes: MAX_PAYLOAD_BYTES }), {
      headers: { "content-type": "application/json; charset=utf-8", "cache-control": "public, max-age=30", "access-control-allow-origin": "*" }
    });
  }
  if (path === "/js/consent.js" && (request.method === "GET" || request.method === "HEAD")) {
    return new Response(request.method === "HEAD" ? null : CONSENT_JS, {
      headers: { "content-type": "text/javascript; charset=utf-8", "cache-control": "public, max-age=300", "x-content-type-options": "nosniff" }
    });
  }
  if (path === "/delete-business-account" && (request.method === "GET" || request.method === "HEAD")) {
    return new Response(request.method === "HEAD" ? null : deleteAccountPage(), {
      headers: { "content-type": "text/html; charset=UTF-8", "cache-control": "no-store" }
    });
  }
  if (path === "/changelog") return Response.redirect(new URL("/updates", url).toString(), 301);
  if (path === "/updates" && (request.method === "GET" || request.method === "HEAD")) {
    return new Response(request.method === "HEAD" ? null : updatesPage(), {
      headers: { "content-type": "text/html; charset=UTF-8", "cache-control": "public, max-age=300" }
    });
  }
  if (path === "/mobile-guide" && (request.method === "GET" || request.method === "HEAD")) {
    return new Response(request.method === "HEAD" ? null : mobileGuidePage(), {
      headers: { "content-type": "text/html; charset=UTF-8", "cache-control": "public, max-age=120", "content-security-policy": "default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'", "x-content-type-options": "nosniff", "referrer-policy": "strict-origin-when-cross-origin" }
    });
  }
  if (path === "/announcements" && (request.method === "GET" || request.method === "HEAD")) {
    const items = await listAnnouncements(env);
    return new Response(request.method === "HEAD" ? null : addLogLink(announcementsPage([QUICK_START_ANNOUNCEMENT, DIRECTORY_ANNOUNCEMENT, ...items])), {
      headers: { "content-type": "text/html; charset=UTF-8", "cache-control": "no-store" }
    });
  }
  const response = await worker_social_verified_default.fetch(request, env, ctx);
  if (request.method === "GET" && path === "/directory" && response.status === 200 && (response.headers.get("content-type") || "").includes("text/html")) {
    const html = await response.text();
    const anchor = "  </main>";
    if (html.split(anchor).length !== 2 || !html.includes('id="browse"')) return new Response(html, response);
    const headers = new Headers(response.headers);
    headers.delete("content-length");
    headers.delete("etag");
    return new Response(html.replace(anchor, DIRECTORY_STORY + anchor), { status: 200, headers });
  }
  if (request.method === "GET" && path === "/" && response.status === 200 && (response.headers.get("content-type") || "").includes("text/html")) {
    const html = await response.text();
    if (html.split(HOME_ANCHOR).length === 2 && !html.includes('id="announcements"')) {
      const items = await listAnnouncements(env, 3);
      const headers = new Headers(response.headers);
      headers.delete("content-length");
      headers.delete("etag");
      return new Response(addLogLink(html.replace(HOME_ANCHOR, homeSection(items) + HOME_ANCHOR)), { status: 200, headers });
    }
    return new Response(html, { status: response.status, headers: response.headers });
  }
  return response;
}
var statsWorker = withTrafficStats({ fetch: (request, env, ctx) => route(request, env, ctx) });
var hub_entry_default = {
  async scheduled(controller, env, ctx) {
    return statsWorker.scheduled(controller, env, ctx);
  },
  async fetch(request, env, ctx) {
    return finishResponse(request, env, withPageHeaders(await statsWorker.fetch(request, env, ctx)));
  }
};
export { hub_entry_default as default, withPageHeaders };
