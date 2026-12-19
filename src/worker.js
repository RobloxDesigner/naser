const HTML_ROUTES = {
  "/": "/index.html",
  "/website": "/website.html",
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
    "default-src 'self'; img-src 'self' data: blob:; style-src 'self'; script-src 'self'; connect-src 'self'; font-src 'self'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'",
};

function withHeaders(response, extra = {}, status = response.status) {
  const headers = new Headers(response.headers);
  for (const [key, value] of Object.entries({ ...SECURITY_HEADERS, ...extra })) {
    headers.set(key, value);
  }
  return new Response(response.body, {
    status,
    statusText: status === 404 ? "Not Found" : response.statusText,
    headers,
  });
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

function canonicalRedirect(url) {
  const host = url.hostname.toLowerCase();
  if (host === "www.naser.trade") {
    const next = new URL(url);
    next.protocol = "https:";
    next.hostname = "naser.trade";
    return Response.redirect(next.toString(), 301);
  }
  return null;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const redirected = canonicalRedirect(url);
    if (redirected) return redirected;

    const path = normalizePath(url.pathname);

    console.log(JSON.stringify({ message: "incoming request", method: request.method, path }));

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
  },
};
