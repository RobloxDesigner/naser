import { captchaError } from "./captcha.js";
import { directoryStore } from "./directory-store.js";

export const DIRECTORY_CATEGORIES = [
  "Food & Drink",
  "Shops & Retail",
  "Home Services",
  "Health & Beauty",
  "Auto",
  "Other",
];

const LIMITS = {
  businessName: 80,
  category: 40,
  neighborhood: 60,
  websiteUrl: 300,
  description: 400,
  contact: 80,
  headline: 80,
  details: 280,
  note: 280,
};

const HONEYPOT_FIELDS = ["companyWebsite", "website", "hp"];
const RATE_LIMIT = 8;
const RATE_WINDOW_MS = 60 * 60 * 1000;
const NEWPORT_NEWS = { latitude: 37.0871, longitude: -76.473 };

function clean(value) {
  return String(value || "").trim();
}

function honeypotFilled(data) {
  return HONEYPOT_FIELDS.some((field) => clean(data[field]));
}

function httpsUrl(value) {
  const raw = clean(value);
  if (!raw || raw.length > LIMITS.websiteUrl) return "";
  try {
    const url = new URL(raw);
    if (url.protocol !== "https:" || url.username || url.password) return "";
    return url.toString();
  } catch {
    return "";
  }
}

function publicListing(record) {
  return {
    id: record.id,
    businessName: record.businessName,
    category: record.category,
    neighborhood: record.neighborhood,
    websiteUrl: record.websiteUrl || "",
    mapsUrl: record.mapsUrl || "",
    description: record.description,
    ownerName: record.ownerName || "",
    source: record.source || (record.sample ? "sample" : "submitted"),
    city: record.city,
    featured: Boolean(record.featured),
    sample: Boolean(record.sample),
  };
}

function publicPromo(record) {
  return {
    id: record.id,
    businessName: record.businessName,
    websiteUrl: record.websiteUrl,
    headline: record.headline,
    details: record.details,
    weeklyPrice: record.weeklyPrice,
    sample: Boolean(record.sample),
    endsAt: record.endsAt || "",
  };
}

function matchesQuery(record, query) {
  if (!query) return true;
  const haystack = [record.businessName, record.category, record.neighborhood, record.description, record.websiteUrl, record.ownerName, record.mapsUrl]
    .join(" ")
    .toLowerCase();
  return haystack.includes(query);
}

function promoIsLive(record, now = Date.now()) {
  if (record.status !== "approved" || record.sample) return false;
  const start = record.startsAt ? Date.parse(record.startsAt) : 0;
  const end = record.endsAt ? Date.parse(record.endsAt) : Number.POSITIVE_INFINITY;
  return (!Number.isFinite(start) || start <= now) && (!Number.isFinite(end) || end > now);
}

function clientBucket(request, kind) {
  const ip = clean(request.headers.get("cf-connecting-ip") || request.headers.get("x-forwarded-for") || "local");
  return `${kind}:${ip.slice(0, 80)}`;
}

function rankPlaces(places) {
  return [...places]
    .filter((place) => Number.isFinite(place.rating) && Number(place.reviewCount) > 0)
    .sort((left, right) => {
      if (right.rating !== left.rating) return right.rating - left.rating;
      return right.reviewCount - left.reviewCount;
    });
}

function placeFromGoogle(place) {
  const name = clean(place.displayName?.text || place.displayName || "");
  const rating = Number(place.rating);
  const reviewCount = Number(place.userRatingCount);
  return {
    placeId: clean(place.id),
    name,
    address: clean(place.formattedAddress),
    rating: Number.isFinite(rating) ? rating : null,
    reviewCount: Number.isFinite(reviewCount) ? reviewCount : 0,
    websiteUrl: httpsUrl(place.websiteUri || ""),
    mapsUrl: clean(place.googleMapsUri),
    category: clean(place.primaryTypeDisplayName?.text || place.primaryTypeDisplayName || ""),
  };
}

async function searchPlaces(apiKey, textQuery, includedType) {
  const body = {
    textQuery,
    pageSize: 20,
    languageCode: "en",
    regionCode: "US",
    locationBias: {
      circle: {
        center: NEWPORT_NEWS,
        radius: 12000,
      },
    },
  };
  if (includedType) body.includedType = includedType;
  const response = await fetch("https://places.googleapis.com/v1/places:searchText", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Goog-Api-Key": apiKey,
      "X-Goog-FieldMask":
        "places.id,places.displayName,places.formattedAddress,places.rating,places.userRatingCount,places.websiteUri,places.googleMapsUri,places.primaryTypeDisplayName",
    },
    body: JSON.stringify(body),
  });
  if (!response.ok) {
    const error = new Error("Google Places request failed.");
    error.status = response.status;
    throw error;
  }
  const payload = await response.json();
  return (payload.places || []).map(placeFromGoogle).filter((place) => place.name);
}

export const PLACES_DAILY_LIMIT = 32;
export const PLACES_MONTHLY_LIMIT = 960;
const PLACES_REQUESTS_PER_REFRESH = 2;
const UNAVAILABLE_RANKINGS = "Google Maps rankings are unavailable right now.";

let inFlightRankings = null;

export function placesPeriodKeys(now = new Date()) {
  const day = now.toISOString().slice(0, 10);
  return { dayKey: `day:${day}`, monthKey: `month:${day.slice(0, 7)}`, day, month: day.slice(0, 7) };
}

export async function readPlacesUsage(env, now = new Date()) {
  const store = directoryStore(env);
  const keys = placesPeriodKeys(now);
  const usage = store && typeof store.getPlacesUsage === "function"
    ? await store.getPlacesUsage(keys.dayKey, keys.monthKey)
    : { dayCount: 0, monthCount: 0 };
  return {
    day: keys.day,
    month: keys.month,
    dayCount: usage.dayCount,
    monthCount: usage.monthCount,
    dailyLimit: PLACES_DAILY_LIMIT,
    monthlyLimit: PLACES_MONTHLY_LIMIT,
    requestsPerRefresh: PLACES_REQUESTS_PER_REFRESH,
  };
}

async function fetchRankingsFromGoogle(apiKey) {
  const [shops, restaurants] = await Promise.all([
    searchPlaces(apiKey, "shops and stores in Newport News, VA"),
    searchPlaces(apiKey, "restaurants in Newport News, VA", "restaurant"),
  ]);
  return {
    shops: rankPlaces(shops).slice(0, 8),
    restaurants: rankPlaces(restaurants).slice(0, 8),
  };
}

export async function loadRankings(env) {
  const apiKey = clean(env.GOOGLE_PLACES_API_KEY);
  const base = {
    attribution: "Google Maps",
    rankingBasis: "Google Maps rating, then review count. Payment never changes this order.",
    reviewNote: "Rankings use Google Maps ratings and review counts. Google checks for fake reviews when it finds them.",
  };
  const unavailable = (source) => ({
    ...base,
    source,
    configured: Boolean(apiKey),
    shops: [],
    restaurants: [],
    message: UNAVAILABLE_RANKINGS,
  });
  if (!apiKey) return unavailable("unconfigured");

  const store = directoryStore(env);
  if (!store || typeof store.reservePlacesRequests !== "function") return unavailable("unavailable");

  if (inFlightRankings) return inFlightRankings;

  inFlightRankings = (async () => {
    const keys = placesPeriodKeys();
    const reserved = await store.reservePlacesRequests(
      PLACES_REQUESTS_PER_REFRESH,
      PLACES_DAILY_LIMIT,
      PLACES_MONTHLY_LIMIT,
      keys.dayKey,
      keys.monthKey,
    );
    if (!reserved.ok) return unavailable("limited");
    try {
      const ranked = await fetchRankingsFromGoogle(apiKey);
      return {
        ...base,
        source: "google-places",
        configured: true,
        shops: ranked.shops,
        restaurants: ranked.restaurants,
        message: "",
      };
    } catch {
      return unavailable("error");
    }
  })().finally(() => {
    inFlightRankings = null;
  });

  return inFlightRankings;
}

function validateListing(data) {
  const fields = {
    businessName: clean(data.businessName),
    category: clean(data.category),
    neighborhood: clean(data.neighborhood),
    websiteUrl: httpsUrl(data.websiteUrl),
    description: clean(data.description),
    contact: clean(data.contact),
  };
  const missing = [];
  if (!fields.businessName) missing.push("business name");
  if (!fields.category) missing.push("category");
  if (!fields.websiteUrl) missing.push("website");
  if (!fields.contact) missing.push("contact");
  if (missing.length) return { error: `Add ${missing.join(", ")} before sending the listing.` };
  if (!DIRECTORY_CATEGORIES.includes(fields.category)) return { error: "Choose a category from the list." };
  for (const [key, limit] of Object.entries(LIMITS)) {
    if (fields[key] && fields[key].length > limit) return { error: "One of the listing fields is longer than allowed." };
  }
  return { fields };
}

function validatePromo(data) {
  const weeklyPrice = Number(data.weeklyPrice);
  const fields = {
    businessName: clean(data.businessName),
    websiteUrl: httpsUrl(data.websiteUrl),
    headline: clean(data.headline),
    details: clean(data.details),
    contact: clean(data.contact),
    weeklyPrice,
  };
  const missing = [];
  if (!fields.businessName) missing.push("business name");
  if (!fields.websiteUrl) missing.push("website");
  if (!fields.headline) missing.push("promo headline");
  if (!fields.contact) missing.push("contact");
  if (missing.length) return { error: `Add ${missing.join(", ")} before sending the promo request.` };
  if (weeklyPrice !== 10 && weeklyPrice !== 20) return { error: "Choose the $10 or $20 weekly promo." };
  for (const key of ["businessName", "websiteUrl", "headline", "details", "contact"]) {
    if (fields[key] && fields[key].length > LIMITS[key]) return { error: "One of the promo fields is longer than allowed." };
  }
  return { fields };
}

function validateFeatured(data) {
  const fields = {
    businessName: clean(data.businessName),
    websiteUrl: httpsUrl(data.websiteUrl),
    note: clean(data.note),
    contact: clean(data.contact),
  };
  const missing = [];
  if (!fields.businessName) missing.push("business name");
  if (!fields.websiteUrl) missing.push("website");
  if (!fields.contact) missing.push("contact");
  if (missing.length) return { error: `Add ${missing.join(", ")} before sending the featured request.` };
  for (const key of ["businessName", "websiteUrl", "note", "contact"]) {
    if (fields[key] && fields[key].length > LIMITS[key]) return { error: "One of the featured fields is longer than allowed." };
  }
  return { fields };
}

async function requireStore(env, jsonResponse) {
  const store = directoryStore(env);
  if (!store) return { error: jsonResponse({ ok: false, error: "Directory storage is not configured." }, 503) };
  return { store };
}

export async function handleDirectoryApi(request, env, path, helpers) {
  const { jsonResponse, readJsonBody, requireOwner, ADMIN_HEADERS } = helpers;

  if (path === "/api/directory/listings" && (request.method === "GET" || request.method === "HEAD")) {
    const ready = await requireStore(env, jsonResponse);
    if (ready.error) return ready.error;
    const url = new URL(request.url);
    const query = clean(url.searchParams.get("q")).toLowerCase();
    const category = clean(url.searchParams.get("category"));
    const listings = (await ready.store.listListings())
      .filter((record) => record.status === "approved" && !record.sample)
      .filter((record) => !category || record.category === category)
      .filter((record) => matchesQuery(record, query))
      .sort((left, right) => Number(right.featured) - Number(left.featured) || left.businessName.localeCompare(right.businessName))
      .map(publicListing);
    return jsonResponse({
      ok: true,
      listings,
      featured: listings.filter((record) => record.featured),
      categories: DIRECTORY_CATEGORIES,
    });
  }

  if (path === "/api/directory/listings" && request.method === "POST") {
    const parsed = await readJsonBody(request);
    if (parsed.error) return jsonResponse({ ok: false, error: parsed.error }, 400);
    if (honeypotFilled(parsed.data)) return jsonResponse({ ok: true, received: true }, 200);
    const validated = validateListing(parsed.data);
    if (validated.error) return jsonResponse({ ok: false, error: validated.error }, 400);
    const ready = await requireStore(env, jsonResponse);
    if (ready.error) return ready.error;
    if (await ready.store.hitRateLimit(clientBucket(request, "listing"), RATE_LIMIT, RATE_WINDOW_MS)) {
      return jsonResponse({ ok: false, error: "Too many listing requests. Try again later." }, 429);
    }
    const blocked = await captchaError(request, env, parsed.data);
    if (blocked) return jsonResponse({ ok: false, error: blocked }, 400);
    const now = new Date().toISOString();
    const record = {
      id: crypto.randomUUID(),
      ...validated.fields,
      city: "Newport News",
      featured: false,
      status: "pending",
      sample: false,
      source: "submitted",
      ownerName: "",
      mapsUrl: "",
      createdAt: now,
      updatedAt: now,
      reviewedAt: "",
    };
    await ready.store.putListing(record);
    return jsonResponse({ ok: true, id: record.id, status: "pending", received: true }, 201);
  }

  if (path === "/api/directory/rankings" && (request.method === "GET" || request.method === "HEAD")) {
    const rankings = await loadRankings(env);
    return jsonResponse({ ok: true, ...rankings }, 200, { "Cache-Control": "no-store" });
  }

  if (path === "/api/directory/promos" && (request.method === "GET" || request.method === "HEAD")) {
    const ready = await requireStore(env, jsonResponse);
    if (ready.error) return ready.error;
    const promos = (await ready.store.listPromos()).filter((record) => promoIsLive(record)).map(publicPromo);
    return jsonResponse({ ok: true, promos, label: "Sponsored" });
  }

  if (path === "/api/directory/promos" && request.method === "POST") {
    const parsed = await readJsonBody(request);
    if (parsed.error) return jsonResponse({ ok: false, error: parsed.error }, 400);
    if (honeypotFilled(parsed.data)) return jsonResponse({ ok: true, received: true }, 200);
    const validated = validatePromo(parsed.data);
    if (validated.error) return jsonResponse({ ok: false, error: validated.error }, 400);
    const ready = await requireStore(env, jsonResponse);
    if (ready.error) return ready.error;
    if (await ready.store.hitRateLimit(clientBucket(request, "promo"), RATE_LIMIT, RATE_WINDOW_MS)) {
      return jsonResponse({ ok: false, error: "Too many promo requests. Try again later." }, 429);
    }
    const blocked = await captchaError(request, env, parsed.data);
    if (blocked) return jsonResponse({ ok: false, error: blocked }, 400);
    const now = new Date().toISOString();
    const record = {
      id: crypto.randomUUID(),
      listingId: "",
      ...validated.fields,
      status: "pending",
      sample: false,
      startsAt: "",
      endsAt: "",
      createdAt: now,
      updatedAt: now,
      reviewedAt: "",
    };
    await ready.store.putPromo(record);
    return jsonResponse({ ok: true, id: record.id, status: "pending", received: true }, 201);
  }

  if (path === "/api/directory/featured" && request.method === "POST") {
    const parsed = await readJsonBody(request);
    if (parsed.error) return jsonResponse({ ok: false, error: parsed.error }, 400);
    if (honeypotFilled(parsed.data)) return jsonResponse({ ok: true, received: true }, 200);
    const validated = validateFeatured(parsed.data);
    if (validated.error) return jsonResponse({ ok: false, error: validated.error }, 400);
    const ready = await requireStore(env, jsonResponse);
    if (ready.error) return ready.error;
    if (await ready.store.hitRateLimit(clientBucket(request, "featured"), RATE_LIMIT, RATE_WINDOW_MS)) {
      return jsonResponse({ ok: false, error: "Too many featured requests. Try again later." }, 429);
    }
    const blocked = await captchaError(request, env, parsed.data);
    if (blocked) return jsonResponse({ ok: false, error: blocked }, 400);
    const now = new Date().toISOString();
    const record = {
      id: crypto.randomUUID(),
      listingId: "",
      ...validated.fields,
      status: "pending",
      createdAt: now,
      updatedAt: now,
      reviewedAt: "",
    };
    await ready.store.putFeaturedRequest(record);
    return jsonResponse({ ok: true, id: record.id, status: "pending", received: true }, 201);
  }

  if (path === "/api/directory/admin" && (request.method === "GET" || request.method === "HEAD")) {
    const denied = await requireOwner(request, env);
    if (denied) return denied;
    const ready = await requireStore(env, (data, status) => jsonResponse(data, status, ADMIN_HEADERS));
    if (ready.error) return ready.error;
    const listings = await ready.store.listListings();
    const promos = await ready.store.listPromos();
    const featured = await ready.store.listFeaturedRequests();
    const placesUsage = await readPlacesUsage(env);
    return jsonResponse({ ok: true, listings, promos, featured, placesUsage }, 200, ADMIN_HEADERS);
  }

  const review = path.match(/^\/api\/directory\/admin\/(listings|promos|featured)\/([A-Za-z0-9-]+)$/);
  if (review && request.method === "PATCH") {
    const denied = await requireOwner(request, env);
    if (denied) return denied;
    const parsed = await readJsonBody(request);
    if (parsed.error) return jsonResponse({ ok: false, error: parsed.error }, 400, ADMIN_HEADERS);
    const ready = await requireStore(env, (data, status) => jsonResponse(data, status, ADMIN_HEADERS));
    if (ready.error) return ready.error;
    const kind = review[1];
    const id = review[2];
    const status = clean(parsed.data.status);
    if (!["approved", "hidden", "rejected", "pending"].includes(status)) {
      return jsonResponse({ ok: false, error: "Choose approve, hide, or reject." }, 400, ADMIN_HEADERS);
    }
    const now = new Date().toISOString();
    if (kind === "listings") {
      const record = await ready.store.getListing(id);
      if (!record) return jsonResponse({ ok: false, error: "Listing not found." }, 404, ADMIN_HEADERS);
      record.status = status;
      record.featured = parsed.data.featured === true ? true : parsed.data.featured === false ? false : record.featured;
      record.updatedAt = now;
      record.reviewedAt = now;
      await ready.store.putListing(record);
      return jsonResponse({ ok: true, listing: record }, 200, ADMIN_HEADERS);
    }
    if (kind === "promos") {
      const record = await ready.store.getPromo(id);
      if (!record) return jsonResponse({ ok: false, error: "Promo request not found." }, 404, ADMIN_HEADERS);
      record.status = status;
      record.updatedAt = now;
      record.reviewedAt = now;
      if (status === "approved") {
        const start = new Date();
        const end = new Date(start.getTime() + 7 * 24 * 60 * 60 * 1000);
        record.startsAt = start.toISOString();
        record.endsAt = end.toISOString();
      }
      await ready.store.putPromo(record);
      return jsonResponse({ ok: true, promo: record }, 200, ADMIN_HEADERS);
    }
    const record = await ready.store.getFeaturedRequest(id);
    if (!record) return jsonResponse({ ok: false, error: "Featured request not found." }, 404, ADMIN_HEADERS);
    record.status = status;
    record.updatedAt = now;
    record.reviewedAt = now;
    await ready.store.putFeaturedRequest(record);
    const listings = await ready.store.listListings();
    const match = listings.find(
      (listing) => listing.websiteUrl === record.websiteUrl || listing.businessName === record.businessName,
    );
    if (status === "approved" && match) {
      match.featured = true;
      match.status = match.status === "pending" ? "approved" : match.status;
      match.updatedAt = now;
      await ready.store.putListing(match);
    } else if ((status === "hidden" || status === "rejected") && match?.featured) {
      const others = (await ready.store.listFeaturedRequests()).some(
        (item) => item.id !== record.id
          && item.status === "approved"
          && (item.websiteUrl === match.websiteUrl || item.businessName === match.businessName),
      );
      if (!others) {
        match.featured = false;
        match.updatedAt = now;
        await ready.store.putListing(match);
      }
    }
    return jsonResponse({ ok: true, featured: record }, 200, ADMIN_HEADERS);
  }

  return null;
}

export function directoryAdminPage({ signedIn, shell }) {
  if (!signedIn) {
    return shell({
      title: "Owner sign-in · naser.trade",
      current: "directory",
      body: `
    <section class="admin-login panel">
      <p class="kicker">Naser LLC · Private</p>
      <h1>Owner requests</h1>
      <p class="lead">Sign in to review directory listings, sponsored promo requests, and website quotes.</p>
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
      scriptSrc: "/js/admin-directory.js",
    });
  }
  return shell({
    title: "Directory review · naser.trade",
    current: "directory",
    body: `
    <section class="admin-dashboard">
      <div class="admin-heading">
        <div>
          <p class="kicker">Naser LLC · Private</p>
          <h1>Directory review</h1>
          <p class="lead">Approve free listings, sponsored weekly promos, and featured-spot requests. Rankings stay based on Google Maps reviews only.</p>
        </div>
        <button type="button" class="ghost" id="admin-logout">Sign out</button>
      </div>
      <p class="warn" id="admin-error" hidden></p>
      <p class="lead" id="places-usage">Google Places requests this month: loading…</p>
      <h2>Listing submissions</h2>
      <div class="request-list" id="listing-queue"></div>
      <h2>Sponsored promo requests</h2>
      <div class="request-list" id="promo-queue"></div>
      <h2>Featured spot requests</h2>
      <div class="request-list" id="featured-queue"></div>
    </section>`,
    scriptSrc: "/js/admin-directory.js",
  });
}
