// V30.5 app support (installable PWA, used for the Google Play / App Store builds). Deliberately tiny:
// it never caches the site, it only answers page loads that fail (offline) with a short notice, so it can't serve stale pages.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));
self.addEventListener("fetch", (event) => {
  if (event.request.mode !== "navigate") return;
  event.respondWith(fetch(event.request).catch(() => new Response(
    '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Offline | NASER</title>' +
    '<body style="margin:0;min-height:100vh;display:grid;place-items:center;background:#0b0b1a;color:#eeeaf8;font:16px system-ui,sans-serif;text-align:center;padding:16px">' +
    '<div><p style="font-size:42px;margin:0">N</p><h1 style="font-size:20px">You are offline</h1><p>Check your connection, then pull to refresh.</p></div>',
    { status: 503, headers: { "Content-Type": "text/html; charset=utf-8" } })));
});
