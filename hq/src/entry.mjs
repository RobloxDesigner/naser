import { configure } from "./data.mjs";
import { html, currentMember } from "./lib.mjs";
import { layout } from "./pages.mjs";
import { handleHq } from "./app.mjs";
import { handleStatsRoute, statsScheduled } from "./traffic-stats.mjs";

// Pages HQ doesn't own (/home, /guide, /privacy, /u/...) come from the naser-trade Worker.
// The CREATOR service binding is the normal route. UPSTREAM_ORIGIN is a fallback for a setup without it.
function upstreamOrigin(env) {
  try {
    const u = new URL(String(env.UPSTREAM_ORIGIN || ""));
    return u.protocol === "https:" ? u.origin : "";
  } catch {
    return "";
  }
}
export function toUpstream(request, origin) {
  const incoming = new URL(request.url);
  // Set the parts one by one: a path like //other.example must not change the host.
  const upstream = new URL(origin);
  upstream.pathname = incoming.pathname;
  upstream.search = incoming.search;
  const headers = new Headers(request.headers);
  headers.delete("host");
  headers.set("x-forwarded-host", incoming.host);
  // The other Worker never needs HQ's own cookies.
  const kept = (headers.get("cookie") || "").split(";").map((c) => c.trim()).filter((c) => c && !/^(hq_session|hq_oauth_state)=/.test(c));
  if (kept.length) headers.set("cookie", kept.join("; "));
  else headers.delete("cookie");
  return new Request(upstream, {
    method: request.method,
    headers,
    redirect: "manual",
    ...(request.method === "GET" || request.method === "HEAD" ? {} : { body: request.body, duplex: "half" })
  });
}
export function rewriteLocation(response, request, origin) {
  const location = response.headers.get("location");
  if (!location) return response;
  try {
    const target = new URL(location, origin);
    if (target.origin !== origin) return response;
    const incoming = new URL(request.url);
    const headers = new Headers(response.headers);
    target.protocol = incoming.protocol;
    target.host = incoming.host;
    headers.set("location", target.toString());
    return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
  } catch {
    return response;
  }
}
async function fromUpstream(request, env) {
  if (env.CREATOR) return env.CREATOR.fetch(toUpstream(request, new URL(request.url).origin));
  const origin = upstreamOrigin(env);
  if (!origin) return new Response("This page isn't available right now.", { status: 503, headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" } });
  return rewriteLocation(await fetch(toUpstream(request, origin)), request, origin);
}
function withHsts(response) {
  if (response.status === 101) return response;
  const headers = new Headers(response.headers);
  headers.set("strict-transport-security", "max-age=31536000");
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
}
async function route(request, env, ctx) {
  const url = new URL(request.url);
  if (url.hostname === "www.naser.trade" && (request.method === "GET" || request.method === "HEAD")) {
    url.hostname = "naser.trade";
    return new Response(null, { status: 301, headers: { location: url.toString() } });
  }
  const stats = await handleStatsRoute(request, env, ctx, async (main) => {
    let member = null;
    try {
      member = await currentMember(request, env);
    } catch (_) {
      member = null;
    }
    return html(layout({ title: "Site stats", active: "/stats", member, main, path: "/stats", description: "Live traffic for naser.trade, refreshed every 30 minutes." }));
  });
  if (stats) return stats;
  try {
    const own = await handleHq(request, env);
    if (own) return own;
  } catch (err) {
    console.error("NASER HQ error", err && err.stack ? err.stack : err);
    return new Response('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Something went wrong \xB7 NASER HQ</title><body style="font-family:system-ui;background:#0c0d0e;color:#eef4f8;padding:2rem"><h1>Something went wrong</h1><p>Please try again in a minute. <a style="color:#8ab4ff" href="/home">Open Naser Hub</a></p></body>', {
      status: 500,
      headers: { "content-type": "text/html; charset=UTF-8", "cache-control": "no-store", "content-security-policy": "default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'" }
    });
  }
  return fromUpstream(request, env);
}

export default {
  async scheduled(controller, env, ctx) {
    statsScheduled(controller, env, ctx);
  },
  async fetch(request, env, ctx) {
    configure(env);
    return withHsts(await route(request, env, ctx));
  }
};
