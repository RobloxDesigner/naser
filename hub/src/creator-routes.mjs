var PAGES2 = new Set([
  "/home",
  "/guide",
  "/dashboard",
  "/verify",
  "/report",
  "/staff",
  "/profits",
  "/delete-account",
  "/disclosures",
  "/join",
  "/auth"
]);
var FILES = new Set([
  "/favicon-48.png",
  "/favicon.ico",
  "/apple-touch-icon.png",
  "/manifest.webmanifest",
  "/media-kit.pdf",
  "/hero.jpg",
  "/naser-x-proof.png",
  "/site.js",
  "/updates.js",
  "/globe.js",
  "/profile.js",
  "/dashboard.js",
  "/report.js",
  "/delete-account.js",
  "/profits.js"
]);
var APIS = new Set([
  "/api/me",
  "/api/feed",
  "/api/markets",
  "/api/announcement",
  "/api/account/delete",
  "/api/profile",
  "/api/profiles-wall",
  "/api/profiles-available",
  "/api/referrals/me",
  "/api/reports",
  "/api/staff-apply",
  "/api/square/product-checkout",
  "/api/square/webhook",
  "/api/stripe/webhook"
]);
var PREFIXES = [
  "/auth/discord/",
  "/api/membership/",
  "/api/profile/",
  "/api/profiles/",
  "/api/avatars/",
  "/api/staff/",
  "/api/wallet/"
];
function isCreatorPath(url) {
  const path = url.pathname.length > 1 ? url.pathname.replace(/\/+$/, "") : url.pathname;
  if (path.toLowerCase() === "/u/naser") return false;
  if (/^\/u\/[^/]+$/.test(path) || /^\/i\/\d+$/.test(path)) return true;
  if (path === "/auth/discord") return true;
  if (path === "/styles.css") return url.searchParams.has("v");
  return PAGES2.has(path) || FILES.has(path) || APIS.has(path) || PREFIXES.some((prefix) => path.startsWith(prefix));
}
async function creatorRoute(request, env) {
  try {
    return await env.CREATOR.fetch(request);
  } catch {
    return new Response(JSON.stringify({ error: "Temporarily unavailable. Try again in a minute." }), {
      status: 503,
      headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "retry-after": "60" }
    });
  }
}
export { creatorRoute, isCreatorPath };
