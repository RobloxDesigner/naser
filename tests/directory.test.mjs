import test from "node:test";
import assert from "node:assert/strict";
import { assetEnv, loadWorker, TEST_ADMIN_PASSWORD } from "./helpers.mjs";
import { loadRankings, PLACES_DAILY_LIMIT, PLACES_MONTHLY_LIMIT, placesPeriodKeys } from "../src/directory.js";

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
    assert.doesNotMatch(html, /this preview|workers\.dev|https\.trade|preview\.web\.dev/i);
    assert.doesNotMatch(html, /placeholder="https:\/\/"/);
  }
});

test("public listings support search and category filters", async () => {
  const env = envWithStore();
  const all = await (await send("/api/directory/listings", { env })).json();
  assert.equal(all.ok, true);
  assert.ok(all.listings.length >= 12);
  assert.ok(all.listings.every((listing) => listing.source === "public"));
  assert.ok(all.listings.every((listing) => !listing.sample));
  assert.ok(all.listings.every((listing) => listing.websiteUrl.startsWith("https://") || listing.mapsUrl.startsWith("https://www.google.com/maps/")));
  const listingHost = (value) => {
    try {
      return new URL(String(value || "")).hostname.toLowerCase();
    } catch {
      return "";
    }
  };
  assert.ok(all.listings.every((listing) => listingHost(listing.websiteUrl) !== "powercabtaxi.com" && listingHost(listing.mapsUrl) !== "powercabtaxi.com"));
  assert.ok(all.listings.every((listing) => !String(listing.description || "").toLowerCase().includes("powercabtaxi")));
  const powerCab = all.listings.find((listing) => listing.businessName === "Power Cab");
  assert.ok(powerCab);
  assert.equal(powerCab.websiteUrl, "");
  assert.match(powerCab.mapsUrl, /^https:\/\/www\.google\.com\/maps\/place\/Power\+Cab/);
  assert.equal(all.listings.find((listing) => listing.businessName === "Hauser's Jewelers").ownerName, "Amy Hart and Brad Hart");
  assert.equal(all.listings.find((listing) => listing.businessName === "The Hilton Wine Shop").ownerName, "");
  assert.equal(all.listings.some((listing) => /cups & claws/i.test(listing.businessName)), false);
  assert.equal(all.listings.find((listing) => listing.businessName === "Bisou Bar & Bistro").websiteUrl, "");
  assert.match(all.listings.find((listing) => listing.businessName === "Toby's Cat Cafe").websiteUrl, /^https:\/\/tobyscatcafe\.com\/$/);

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
  assert.equal(rankings.message, "Google Maps rankings are unavailable right now.");
  assert.doesNotMatch(rankings.message, /Places API key|configured/i);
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
  assert.equal(live.promos.some((promo) => promo.sample), false);
});

test("public sponsored list stays empty until a paid promo is approved", async () => {
  const live = await (await send("/api/directory/promos")).json();
  assert.deepEqual(live.promos, []);
});

test("rejecting a paid promo or featured request keeps it hidden from visitors", async () => {
  const env = envWithStore();
  const promo = await send("/api/directory/promos", {
    method: "POST",
    env,
    body: {
      businessName: "Harbor Corner Shop",
      websiteUrl: "https://example.com/harbor-corner",
      headline: "Friday bread",
      details: "Fresh loaves",
      weeklyPrice: 10,
      contact: "shop page",
    },
  });
  const featured = await send("/api/directory/featured", {
    method: "POST",
    env,
    body: {
      businessName: "Harbor Corner Shop",
      websiteUrl: "https://example.com/harbor-corner",
      contact: "shop page",
      note: "Please feature the shop",
    },
  });
  const promoId = (await promo.json()).id;
  const featuredId = (await featured.json()).id;
  const login = await send("/api/admin/login", {
    method: "POST",
    env,
    body: { password: TEST_ADMIN_PASSWORD },
  });
  const cookie = sessionCookie(login);
  const queue = await send("/api/directory/admin", { env, cookie });
  assert.equal(queue.status, 200);
  const payload = await queue.json();
  assert.equal(payload.promos.some((item) => item.id === promoId && item.contact === "shop page"), true);
  assert.equal(payload.featured.some((item) => item.id === featuredId && item.websiteUrl === "https://example.com/harbor-corner"), true);

  await send(`/api/directory/admin/promos/${promoId}`, {
    method: "PATCH",
    env,
    cookie,
    body: { status: "rejected" },
  });
  await send(`/api/directory/admin/featured/${featuredId}`, {
    method: "PATCH",
    env,
    cookie,
    body: { status: "rejected" },
  });
  const publicPromos = await (await send("/api/directory/promos", { env })).json();
  const publicListings = await (await send("/api/directory/listings", { env })).json();
  assert.equal(publicPromos.promos.some((item) => item.headline === "Friday bread"), false);
  assert.equal(publicListings.featured.length, 0);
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

test("featured requests stay hidden until Naser LLC approves them", async () => {
  const env = envWithStore();
  const listing = await send("/api/directory/listings", { method: "POST", env, body: sampleListing });
  const { id: listingId } = await listing.json();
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
  const { id } = await created.json();
  const before = await (await send("/api/directory/listings?q=Harbor%20Corner", { env })).json();
  assert.equal(before.listings.some((item) => item.featured), false);
  assert.equal(before.featured.length, 0);

  const html = await (await send("/directory/featured", { env })).text();
  assert.match(html, /Featured spot price: \$20/);
  assert.match(html, /https:\/\/square\.link\/u\/hsOKReMq/);
  assert.doesNotMatch(html, /not yet decided|undecided|\$19|dwC6BUDt|4cZonNXb|hWmeOSsZ/);

  const login = await send("/api/admin/login", {
    method: "POST",
    env,
    body: { password: TEST_ADMIN_PASSWORD },
  });
  const cookie = sessionCookie(login);
  await send(`/api/directory/admin/listings/${listingId}`, {
    method: "PATCH",
    env,
    cookie,
    body: { status: "approved" },
  });
  const approvedListing = await (await send("/api/directory/listings?q=Harbor%20Corner", { env })).json();
  assert.equal(approvedListing.listings.length, 1);
  assert.equal(approvedListing.listings[0].featured, false);

  const approved = await send(`/api/directory/admin/featured/${id}`, {
    method: "PATCH",
    env,
    cookie,
    body: { status: "approved" },
  });
  assert.equal(approved.status, 200);
  const live = await (await send("/api/directory/listings?q=Harbor%20Corner", { env })).json();
  assert.equal(live.listings[0].featured, true);

  const hidden = await send(`/api/directory/admin/featured/${id}`, {
    method: "PATCH",
    env,
    cookie,
    body: { status: "hidden" },
  });
  assert.equal(hidden.status, 200);
  const afterHide = await (await send("/api/directory/listings?q=Harbor%20Corner", { env })).json();
  assert.equal(afterHide.listings[0].featured, false);
});

function placesEnv() {
  const env = envWithStore({ GOOGLE_PLACES_API_KEY: "test-places-key" });
  return env;
}

function mockPlacesFetch() {
  const calls = [];
  const original = globalThis.fetch;
  globalThis.fetch = async (url, options = {}) => {
    calls.push({ url: String(url), body: String(options.body || "") });
    const query = JSON.parse(options.body || "{}").textQuery || "";
    const name = /restaurant/i.test(query) ? "Sample Cafe" : "Sample Shop";
    return Response.json({
      places: [
        {
          id: "place-1",
          displayName: { text: name },
          formattedAddress: "Newport News, VA",
          rating: 4.8,
          userRatingCount: 120,
          websiteUri: "https://example.com/sample-place",
          googleMapsUri: "https://maps.google.com/?cid=1",
          primaryTypeDisplayName: { text: "Shop" },
        },
      ],
    });
  };
  return {
    calls,
    restore() {
      globalThis.fetch = original;
    },
  };
}

test("Places usage stops at the daily ceiling and counts both ranking searches", async () => {
  const env = placesEnv();
  const mock = mockPlacesFetch();
  try {
    const refreshes = PLACES_DAILY_LIMIT / 2;
    for (let i = 0; i < refreshes; i += 1) {
      const rankings = await loadRankings(env);
      assert.equal(rankings.source, "google-places");
      assert.equal(rankings.shops[0].name, "Sample Shop");
    }
    assert.equal(mock.calls.length, PLACES_DAILY_LIMIT);
    const blocked = await loadRankings(env);
    assert.equal(blocked.source, "limited");
    assert.equal(blocked.message, "Google Maps rankings are unavailable right now.");
    assert.equal(blocked.shops.length, 0);
    assert.equal(mock.calls.length, PLACES_DAILY_LIMIT);
    const keys = placesPeriodKeys();
    const usage = await env.DIRECTORY_STORE.getPlacesUsage(keys.dayKey, keys.monthKey);
    assert.equal(usage.dayCount, PLACES_DAILY_LIMIT);
    assert.equal(usage.monthCount, PLACES_DAILY_LIMIT);
  } finally {
    mock.restore();
  }
});

test("monthly Places ceiling blocks requests even when the day still has room", async () => {
  const env = envWithStore();
  const keys = placesPeriodKeys();
  for (let i = 0; i < PLACES_MONTHLY_LIMIT / 2; i += 1) {
    const reserved = await env.DIRECTORY_STORE.reservePlacesRequests(2, 10_000, PLACES_MONTHLY_LIMIT, `day:fill-${i}`, keys.monthKey);
    assert.equal(reserved.ok, true);
  }
  const blocked = await env.DIRECTORY_STORE.reservePlacesRequests(2, PLACES_DAILY_LIMIT, PLACES_MONTHLY_LIMIT, keys.dayKey, keys.monthKey);
  assert.equal(blocked.ok, false);
  assert.equal(blocked.monthCount, PLACES_MONTHLY_LIMIT);
});

test("concurrent Places reservations cannot pass the daily ceiling", async () => {
  const env = envWithStore();
  const keys = placesPeriodKeys();
  const attempts = await Promise.all(
    Array.from({ length: 20 }, () =>
      env.DIRECTORY_STORE.reservePlacesRequests(2, PLACES_DAILY_LIMIT, PLACES_MONTHLY_LIMIT, keys.dayKey, keys.monthKey),
    ),
  );
  const accepted = attempts.filter((result) => result.ok).length;
  const usage = await env.DIRECTORY_STORE.getPlacesUsage(keys.dayKey, keys.monthKey);
  assert.equal(accepted, PLACES_DAILY_LIMIT / 2);
  assert.equal(usage.dayCount, PLACES_DAILY_LIMIT);
  assert.equal(usage.monthCount, PLACES_DAILY_LIMIT);
  const blocked = await env.DIRECTORY_STORE.reservePlacesRequests(2, PLACES_DAILY_LIMIT, PLACES_MONTHLY_LIMIT, keys.dayKey, keys.monthKey);
  assert.equal(blocked.ok, false);
  assert.equal(blocked.dayCount, PLACES_DAILY_LIMIT);
});

test("concurrent ranking page loads share one in-flight Google refresh", async () => {
  const env = placesEnv();
  const mock = mockPlacesFetch();
  try {
    const results = await Promise.all(Array.from({ length: 8 }, () => loadRankings(env)));
    assert.equal(mock.calls.length, 2);
    assert.ok(results.every((result) => result.source === "google-places"));
    const keys = placesPeriodKeys();
    const usage = await env.DIRECTORY_STORE.getPlacesUsage(keys.dayKey, keys.monthKey);
    assert.equal(usage.dayCount, 2);
  } finally {
    mock.restore();
  }
});

test("owner can read the monthly Places request count and visitors cannot", async () => {
  const env = envWithStore();
  const locked = await send("/api/directory/admin", { env });
  assert.equal(locked.status, 401);
  const login = await send("/api/admin/login", {
    method: "POST",
    env,
    body: { password: TEST_ADMIN_PASSWORD },
  });
  const queue = await send("/api/directory/admin", { env, cookie: sessionCookie(login) });
  assert.equal(queue.status, 200);
  const payload = await queue.json();
  assert.equal(payload.placesUsage.monthlyLimit, PLACES_MONTHLY_LIMIT);
  assert.equal(payload.placesUsage.dailyLimit, PLACES_DAILY_LIMIT);
  assert.equal(typeof payload.placesUsage.monthCount, "number");
  const page = await (await send("/directory", { env })).text();
  assert.doesNotMatch(page, /Places API key is configured/);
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
