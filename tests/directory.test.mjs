import test from "node:test";
import assert from "node:assert/strict";
import { assetEnv, loadWorker, TEST_ADMIN_PASSWORD } from "./helpers.mjs";
import { loadRankings } from "../src/directory.js";

const worker = await loadWorker();

function envWithStore(overrides = {}) {
  return assetEnv(overrides);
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

function sessionCookie(response) {
  const header = response.headers.get("set-cookie") || "";
  const match = header.match(/naser_owner_session=([^;]*)/);
  return match ? `naser_owner_session=${match[1]}` : "";
}

const sampleListing = {
  businessName: "Harbor Corner Shop",
  category: "Shops & Retail",
  neighborhood: "Hilton Village",
  websiteUrl: "https://example.com/harbor-corner",
  description: "A neighborhood shop",
  contact: "shop page",
};

test("directory pages stay free of invented website prices and personal names", async () => {
  for (const path of ["/directory", "/directory/list", "/directory/promote", "/directory/featured"]) {
    const html = await (await send(path)).text();
    assert.match(html, /Naser LLC/);
    assert.doesNotMatch(html, /\$400|\$25\s*\/\s*mo|\$19|square\.link\/u\/hWmeOSsZ/i);
    assert.doesNotMatch(html, /\bRose\b/);
  }
});

test("public listings support search and category filters", async () => {
  const env = envWithStore();
  const all = await (await send("/api/directory/listings", { env })).json();
  assert.equal(all.ok, true);
  assert.ok(all.listings.length >= 4);
  assert.ok(all.listings.every((listing) => listing.websiteUrl.startsWith("https://")));
  assert.ok(all.listings.some((listing) => listing.sample));

  const shops = await (await send("/api/directory/listings?category=Shops%20%26%20Retail", { env })).json();
  assert.ok(shops.listings.every((listing) => listing.category === "Shops & Retail"));

  const search = await (await send("/api/directory/listings?q=hilton", { env })).json();
  assert.ok(search.listings.length >= 1);
  assert.ok(search.listings.every((listing) => /hilton/i.test(`${listing.businessName} ${listing.neighborhood}`)));
});

test("rankings do not invent Google reviews when no Places key is configured", async () => {
  const rankings = await loadRankings({});
  assert.equal(rankings.configured, false);
  assert.equal(rankings.source, "unconfigured");
  assert.deepEqual(rankings.shops, []);
  assert.deepEqual(rankings.restaurants, []);
  assert.match(rankings.message, /No sample ratings/);
  assert.equal(rankings.attribution, "Google Maps");
});

test("listing submit validates, ignores honeypot spam, and stays pending", async () => {
  const env = envWithStore();
  const missing = await send("/api/directory/listings", { method: "POST", env, body: { businessName: "" } });
  assert.equal(missing.status, 400);

  const spam = await send("/api/directory/listings", {
    method: "POST",
    env,
    body: { ...sampleListing, companyWebsite: "https://spam.example" },
  });
  assert.equal(spam.status, 200);
  const publicAfterSpam = await (await send("/api/directory/listings?q=Harbor%20Corner", { env })).json();
  assert.equal(publicAfterSpam.listings.length, 0);

  const created = await send("/api/directory/listings", { method: "POST", env, body: sampleListing });
  assert.equal(created.status, 201);
  const payload = await created.json();
  assert.equal(payload.status, "pending");
  const stillHidden = await (await send("/api/directory/listings?q=Harbor%20Corner", { env })).json();
  assert.equal(stillHidden.listings.length, 0);
});

test("promo requests accept only $10 or $20 and stay off the public sponsored list until approval", async () => {
  const env = envWithStore();
  const bad = await send("/api/directory/promos", {
    method: "POST",
    env,
    body: {
      businessName: "Harbor Corner Shop",
      websiteUrl: "https://example.com/harbor-corner",
      headline: "Friday bread",
      weeklyPrice: 12,
      contact: "shop page",
    },
  });
  assert.equal(bad.status, 400);

  const created = await send("/api/directory/promos", {
    method: "POST",
    env,
    body: {
      businessName: "Harbor Corner Shop",
      websiteUrl: "https://example.com/harbor-corner",
      headline: "Friday bread",
      details: "Fresh loaves",
      weeklyPrice: 20,
      contact: "shop page",
    },
  });
  assert.equal(created.status, 201);
  const live = await (await send("/api/directory/promos", { env })).json();
  assert.equal(live.label, "Sponsored");
  assert.equal(live.promos.some((promo) => promo.headline === "Friday bread"), false);
});

test("directory admin APIs reject unauthenticated access and let the owner approve", async () => {
  const env = envWithStore();
  const created = await send("/api/directory/listings", { method: "POST", env, body: sampleListing });
  const { id } = await created.json();

  const locked = await send("/api/directory/admin", { env });
  assert.equal(locked.status, 401);
  const lockedPage = await send("/admin/directory", { env });
  const lockedHtml = await lockedPage.text();
  assert.equal(lockedPage.status, 200);
  assert.match(lockedHtml, /Sign in/);
  assert.equal(lockedPage.headers.get("x-robots-tag"), "noindex, nofollow");

  const login = await send("/api/admin/login", {
    method: "POST",
    env,
    body: { password: TEST_ADMIN_PASSWORD },
  });
  const cookie = sessionCookie(login);
  const queue = await send("/api/directory/admin", { env, cookie });
  assert.equal(queue.status, 200);
  const approved = await send(`/api/directory/admin/listings/${id}`, {
    method: "PATCH",
    env,
    cookie,
    body: { status: "approved" },
  });
  assert.equal(approved.status, 200);
  const visible = await (await send("/api/directory/listings?q=Harbor%20Corner", { env })).json();
  assert.equal(visible.listings.length, 1);
  assert.equal(visible.listings[0].websiteUrl, "https://example.com/harbor-corner");
});

test("featured requests stay pending and the public price stays undecided", async () => {
  const env = envWithStore();
  const created = await send("/api/directory/featured", {
    method: "POST",
    env,
    body: {
      businessName: "Harbor Corner Shop",
      websiteUrl: "https://example.com/harbor-corner",
      contact: "shop page",
      note: "Please feature the shop",
    },
  });
  assert.equal(created.status, 201);
  const html = await (await send("/directory/featured", { env })).text();
  assert.match(html, /not yet decided/);
  assert.doesNotMatch(html, /\$19/);
});

test("quote request flow still works beside the directory", async () => {
  const env = envWithStore();
  const saved = await send("/api/quote-requests", {
    method: "POST",
    env,
    body: {
      businessName: "Your Corner Market",
      businessType: "Shop",
      needs: "Hours and a contact page",
      preferredContact: "Instagram handle",
    },
  });
  assert.equal(saved.status, 201);
});
