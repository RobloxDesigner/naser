import test from "node:test";
import assert from "node:assert/strict";
import { assetEnv, loadWorker, TEST_ADMIN_PASSWORD } from "./helpers.mjs";

const worker = await loadWorker();

function envWithStore(overrides = {}) {
  return assetEnv(overrides);
}

async function get(path, host = "naser.trade", env = envWithStore()) {
  return worker.fetch(new Request(`https://${host}${path}`), env);
}

async function send(path, { method = "GET", body, cookie, env = envWithStore(), headers = {} } = {}) {
  const requestHeaders = { ...headers };
  if (body !== undefined) requestHeaders["Content-Type"] = "application/json";
  if (cookie) requestHeaders.Cookie = cookie;
  return worker.fetch(
    new Request(`https://naser.trade${path}`, {
      method,
      headers: requestHeaders,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    }),
    env,
  );
}

function cookieFrom(response) {
  return response.headers.get("set-cookie") || "";
}

function sessionCookie(response) {
  const header = cookieFrom(response);
  const match = header.match(/naser_owner_session=([^;]*)/);
  return match ? `naser_owner_session=${match[1]}` : "";
}

const sampleQuote = {
  businessName: "Your Corner Market",
  businessType: "Shop · City Center",
  needs: "Hours, services, and a contact page",
  preferredContact: "Instagram handle",
  source: "naser.trade/website",
};

test("studio and legal routes return HTML", async () => {
  for (const [path, needle] of [
    ["/", "Free promo graphics"],
    ["/website", "Get Your Own Website"],
    ["/directory", "Newport News businesses and websites"],
    ["/directory/list", "List your Newport News business"],
    ["/directory/promote", "sponsored weekly promo"],
    ["/directory/featured", "featured spot"],
    ["/terms", "Terms of Service"],
    ["/privacy", "Privacy Policy"],
    ["/disclaimer", "visual graphic design tool and a place to request a custom local website"],
  ]) {
    const res = await get(path);
    const html = await res.text();
    assert.equal(res.status, 200, path);
    assert.match(res.headers.get("content-type"), /text\/html/);
    assert.match(html, new RegExp(needle));
    assert.match(html, /Built by Naser LLC/);
  }
});

test("static assets are served with browser MIME types", async () => {
  const expected = {
    "/styles.css": "text/css",
    "/js/studio.js": "text/javascript",
    "/js/website.js": "text/javascript",
    "/js/inquiry.js": "text/javascript",
    "/js/admin-requests.js": "text/javascript",
    "/js/directory.js": "text/javascript",
    "/js/directory-forms.js": "text/javascript",
    "/js/admin-directory.js": "text/javascript",
    "/js/copy.js": "text/javascript",
    "/favicon.svg": "image/svg+xml",
    "/robots.txt": "text/plain",
    "/sitemap.xml": "application/xml",
    "/config/monetization.json": "application/json",
    "/og.png": "image/png",
  };
  for (const [path, type] of Object.entries(expected)) {
    const res = await get(path);
    assert.equal(res.status, 200, path);
    assert.equal((res.headers.get("content-type") || "").startsWith(type), true, path);
  }
});

test("unknown paths return 404", async () => {
  const res = await get("/guide");
  assert.equal(res.status, 404);
});

test("www host redirects to the canonical apex domain", async () => {
  const res = await get("/privacy", "www.naser.trade");
  assert.equal(res.status, 301);
  assert.equal(res.headers.get("location"), "https://naser.trade/privacy");
});

test("duplicate directory URLs redirect to the clean path", async () => {
  const cases = [
    ["/directory/", "https://naser.trade/directory"],
    ["/directory.html", "https://naser.trade/directory"],
    ["/directory/list/", "https://naser.trade/directory/list"],
    ["/directory/promote/", "https://naser.trade/directory/promote"],
    ["/directory/featured/", "https://naser.trade/directory/featured"],
    ["/directory/list.html", "https://naser.trade/directory/list"],
    ["/directory/promote.html", "https://naser.trade/directory/promote"],
    ["/directory/featured.html", "https://naser.trade/directory/featured"],
  ];
  for (const [path, location] of cases) {
    const res = await get(path);
    assert.equal(res.status, 301, path);
    assert.equal(res.headers.get("location"), location, path);
  }
  const clean = await get("/directory");
  assert.equal(clean.status, 200);
});

test("POST /api/quote-requests validates required fields and length limits", async () => {
  const env = envWithStore();
  const missing = await send("/api/quote-requests", {
    method: "POST",
    env,
    body: { businessName: "", businessType: "Shop", needs: "", preferredContact: "page" },
  });
  assert.equal(missing.status, 400);
  const missingBody = await missing.json();
  assert.equal(missingBody.ok, false);
  assert.match(missingBody.error, /business name/);

  const tooLong = await send("/api/quote-requests", {
    method: "POST",
    env,
    body: { ...sampleQuote, businessName: "A".repeat(81) },
  });
  assert.equal(tooLong.status, 400);
});

test("POST /api/quote-requests ignores honeypot submissions without saving", async () => {
  const env = envWithStore();
  const res = await send("/api/quote-requests", {
    method: "POST",
    env,
    body: { ...sampleQuote, companyWebsite: "https://spam.example" },
  });
  assert.equal(res.status, 200);
  const payload = await res.json();
  assert.equal(payload.ok, true);
  assert.equal(env.QUOTE_REQUESTS.store.size, 0);
});

test("POST /api/quote-requests saves a request and returns 503 without KV", async () => {
  const env = envWithStore();
  const saved = await send("/api/quote-requests", { method: "POST", env, body: sampleQuote });
  assert.equal(saved.status, 201);
  const payload = await saved.json();
  assert.equal(payload.ok, true);
  assert.equal(typeof payload.id, "string");
  const stored = await env.QUOTE_REQUESTS.get(`quote:${payload.id}`, "json");
  assert.equal(stored.businessName, sampleQuote.businessName);
  assert.equal(stored.businessType, sampleQuote.businessType);
  assert.equal(stored.needs, sampleQuote.needs);
  assert.equal(stored.preferredContact, sampleQuote.preferredContact);
  assert.equal(stored.status, "new");
  assert.match(stored.createdAt, /^\d{4}-\d{2}-\d{2}T/);
  assert.equal(stored.source.path, "/website");

  const unavailable = await send("/api/quote-requests", {
    method: "POST",
    env: envWithStore({ QUOTE_REQUESTS: undefined }),
    body: sampleQuote,
  });
  assert.equal(unavailable.status, 503);
});

test("quote list, patch, and delete stay private without an owner session", async () => {
  const env = envWithStore();
  const created = await send("/api/quote-requests", { method: "POST", env, body: sampleQuote });
  const { id } = await created.json();

  const list = await send("/api/quote-requests", { env });
  assert.equal(list.status, 401);

  const patch = await send(`/api/quote-requests/${id}`, {
    method: "PATCH",
    env,
    body: { status: "contacted" },
  });
  assert.equal(patch.status, 401);

  const remove = await send(`/api/quote-requests/${id}`, { method: "DELETE", env });
  assert.equal(remove.status, 401);
});

test("admin login rejects a wrong password and sets an HttpOnly cookie for the owner", async () => {
  const env = envWithStore();
  const denied = await send("/api/admin/login", {
    method: "POST",
    env,
    body: { password: "wrong-password" },
  });
  assert.equal(denied.status, 401);
  assert.equal(cookieFrom(denied), "");

  const accepted = await send("/api/admin/login", {
    method: "POST",
    env,
    body: { password: TEST_ADMIN_PASSWORD },
  });
  assert.equal(accepted.status, 200);
  const cookie = cookieFrom(accepted);
  assert.match(cookie, /naser_owner_session=/);
  assert.match(cookie, /HttpOnly/i);
  assert.match(cookie, /Secure/i);
  assert.match(cookie, /SameSite=Strict/i);
});

test("signed-in owner can list, update, delete, and sign out", async () => {
  const env = envWithStore();
  const first = await send("/api/quote-requests", { method: "POST", env, body: sampleQuote });
  const second = await send("/api/quote-requests", {
    method: "POST",
    env,
    body: { ...sampleQuote, businessName: "Harbor Bakery", preferredContact: "the shop page" },
  });
  const firstId = (await first.json()).id;
  const secondId = (await second.json()).id;

  const login = await send("/api/admin/login", {
    method: "POST",
    env,
    body: { password: TEST_ADMIN_PASSWORD },
  });
  const cookie = sessionCookie(login);

  const list = await send("/api/quote-requests", { env, cookie });
  assert.equal(list.status, 200);
  const listed = await list.json();
  assert.equal(listed.requests.length, 2);
  assert.equal(listed.counts.total, 2);
  assert.equal(listed.counts.new, 2);
  assert.equal(listed.requests[0].id, secondId);

  const patched = await send(`/api/quote-requests/${firstId}`, {
    method: "PATCH",
    env,
    cookie,
    body: { status: "contacted" },
  });
  assert.equal(patched.status, 200);
  assert.equal((await patched.json()).request.status, "contacted");

  const deleted = await send(`/api/quote-requests/${secondId}`, { method: "DELETE", env, cookie });
  assert.equal(deleted.status, 200);

  const afterDelete = await (await send("/api/quote-requests", { env, cookie })).json();
  assert.equal(afterDelete.requests.length, 1);
  assert.equal(afterDelete.requests[0].id, firstId);
  assert.equal(afterDelete.requests[0].status, "contacted");

  const logout = await send("/api/admin/logout", { method: "POST", env, cookie, body: {} });
  assert.equal(logout.status, 200);
  assert.match(cookieFrom(logout), /Max-Age=0/);

  const locked = await send("/api/quote-requests", { env });
  assert.equal(locked.status, 401);
});

test("owner requests page is private to crawlers and absent from the sitemap", async () => {
  const env = envWithStore();
  const loginPage = await get("/admin/requests", "naser.trade", env);
  const loginHtml = await loginPage.text();
  assert.equal(loginPage.status, 200);
  assert.match(loginPage.headers.get("content-type"), /text\/html/);
  assert.equal(loginPage.headers.get("x-robots-tag"), "noindex, nofollow");
  assert.equal(loginPage.headers.get("cache-control"), "no-store");
  assert.match(loginHtml, /Owner requests/);
  assert.match(loginHtml, /Sign in/);
  assert.doesNotMatch(loginHtml, /Copy Quote Request/);

  const login = await send("/api/admin/login", {
    method: "POST",
    env,
    body: { password: TEST_ADMIN_PASSWORD },
  });
  const dashboard = await send("/admin/requests", { env, cookie: sessionCookie(login) });
  const dashboardHtml = await dashboard.text();
  assert.equal(dashboard.status, 200);
  assert.equal(dashboard.headers.get("x-robots-tag"), "noindex, nofollow");
  assert.equal(dashboard.headers.get("cache-control"), "no-store");
  assert.match(dashboardHtml, /Website quote requests/);
  assert.match(dashboardHtml, /Sponsored promo requests/);
  assert.match(dashboardHtml, /Featured spot requests/);
  assert.match(dashboardHtml, /Sign out/);
  assert.doesNotMatch(loginHtml, /Sponsored promo requests|Featured spot requests/);

  const robots = await (await get("/robots.txt", "naser.trade", env)).text();
  const sitemap = await (await get("/sitemap.xml", "naser.trade", env)).text();
  assert.match(robots, /Disallow: \/admin\//);
  assert.doesNotMatch(sitemap, /\/admin/);
});

test("website page sends quote requests and public pages stay free of old copy and prices", async () => {
  const website = await (await get("/website")).text();
  const home = await (await get("/")).text();
  assert.match(website, /Send Quote Request/);
  assert.doesNotMatch(website, /Copy Quote Request/);
  assert.doesNotMatch(website, /Prepare quote request/);
  for (const html of [website, home]) {
    assert.doesNotMatch(html, /\$400/);
    assert.doesNotMatch(html, /\bRose\b/);
  }
});
