var PUBLIC_LISTED_AT = "2026-12-20T00:00:00.000Z";
function publicSeed(listing) {
  return {
    city: "Newport News",
    featured: 0,
    status: "approved",
    sample: 0,
    source: "public",
    contact: "",
    ownerName: "",
    mapsUrl: "",
    websiteUrl: "",
    createdAt: PUBLIC_LISTED_AT,
    updatedAt: PUBLIC_LISTED_AT,
    reviewedAt: PUBLIC_LISTED_AT,
    ...listing
  };
}
var SAMPLE_LISTINGS = [
  publicSeed({
    id: "public-hausers",
    businessName: "Hauser's Jewelers",
    category: "Shops & Retail",
    neighborhood: "City Center",
    websiteUrl: "https://hausersjewelers.com/",
    description: "Jewelry shop at City Center in Newport News.",
    ownerName: "Amy Hart and Brad Hart"
  }),
  publicSeed({
    id: "public-hilton-wine",
    businessName: "The Hilton Wine Shop",
    category: "Shops & Retail",
    neighborhood: "Hilton Village",
    websiteUrl: "https://thehiltonwineshop.com/",
    description: "Wine and cheese shop in Hilton Village."
  }),
  publicSeed({
    id: "public-bird-girl",
    businessName: "Bird Girl Bottle Shop",
    category: "Food & Drink",
    neighborhood: "Hilton Village",
    websiteUrl: "https://birdgirlbottleshop.com/",
    description: "Bottle shop with pizza in Historic Hilton Village."
  }),
  publicSeed({
    id: "public-city-center-ice-cream",
    businessName: "City Center Ice Cream",
    category: "Food & Drink",
    neighborhood: "City Center",
    websiteUrl: "https://www.citycentericecream.com/",
    description: "Ice cream shop at City Center in Newport News.",
    ownerName: "Young Choi"
  }),
  publicSeed({
    id: "public-hilton-creamery",
    businessName: "The Hilton Creamery",
    category: "Food & Drink",
    neighborhood: "Hilton Village",
    websiteUrl: "https://thehiltoncreamery.com/",
    description: "Ice cream shop in Hilton Village, with a second shop in Phoebus.",
    ownerName: "Will Auman, Megan Auman, Steven Carpenter, and Candice Carpenter"
  }),
  publicSeed({
    id: "public-cozzys",
    businessName: "Cozzy's Comedy Club",
    category: "Food & Drink",
    neighborhood: "Warwick Boulevard",
    websiteUrl: "https://www.cozzys.com/",
    description: "Comedy club and tavern at 9700 Warwick Blvd.",
    ownerName: "Lorain Cosgrave"
  }),
  publicSeed({
    id: "public-tobys-cat-cafe",
    businessName: "Toby's Cat Cafe",
    category: "Food & Drink",
    neighborhood: "Jefferson Avenue",
    websiteUrl: "https://tobyscatcafe.com/",
    description: "Cat cafe and lounge at 10605 Jefferson Ave."
  }),
  publicSeed({
    id: "public-busy-nothings",
    businessName: "Busy Nothings Coffee Company",
    category: "Food & Drink",
    neighborhood: "City Center",
    websiteUrl: "https://busynothingscoffee.com/",
    description: "Specialty coffee shop at 2170 William Styron Square S.",
    ownerName: "Debra Carroll"
  }),
  publicSeed({
    id: "public-circa-1918",
    businessName: "Circa 1918 Kitchen + Bar",
    category: "Food & Drink",
    neighborhood: "Hilton Village",
    websiteUrl: "https://circa1918kitchenandbar.com/",
    description: "Restaurant in Historic Hilton Village."
  }),
  publicSeed({
    id: "public-bisou",
    businessName: "Bisou Bar & Bistro",
    category: "Food & Drink",
    neighborhood: "Hilton Village",
    websiteUrl: "",
    mapsUrl: "https://www.google.com/maps/place/Bisou+Bar+and+Bistro/@37.0320918,-76.4612358,17z/data=!3m1!4b1!4m6!3m5!1s0x89b079bb65ee789b:0x917b914867b7e12a!8m2!3d37.0320918!4d-76.4612358!16s%2Fg%2F11xt3q1_m4",
    description: "Bistro at 99 Main Street in Historic Hilton Village."
  }),
  publicSeed({
    id: "public-cove-tavern",
    businessName: "Cove Tavern",
    category: "Food & Drink",
    neighborhood: "City Center",
    websiteUrl: "https://covetavern.com/",
    description: "Restaurant listed by City Center at Oyster Point."
  }),
  publicSeed({
    id: "public-cure-coffee",
    businessName: "Cure Coffeehouse",
    category: "Food & Drink",
    neighborhood: "City Center",
    websiteUrl: "https://www.curecoffeehouse.com/",
    description: "Coffeehouse listed by City Center at Oyster Point."
  }),
  publicSeed({
    id: "public-steak-tonic",
    businessName: "Steak & Tonic",
    category: "Food & Drink",
    neighborhood: "City Center",
    websiteUrl: "https://steakandtonic.com/",
    description: "Steakhouse in Newport News, listed by City Center at Oyster Point."
  }),
  publicSeed({
    id: "public-michoacan",
    businessName: "Michoacan A Pedir De Boca Ice Cream Shop",
    category: "Food & Drink",
    neighborhood: "Denbigh",
    websiteUrl: "",
    mapsUrl: "https://www.google.com/maps/place/Michoacan+A+Pedir+De+Boca+Ice+Cream+Shop/@37.1277728,-76.5363495,17z/data=!3m1!4b1!4m6!3m5!1s0x89b07fb602d4b419:0x1bd01111356cef27!8m2!3d37.1277728!4d-76.5363495!16s%2Fg%2F11l6_b93nj",
    description: "Ice cream shop at 14333 Warwick Blvd."
  }),
  publicSeed({
    id: "public-crab-shack",
    businessName: "Crab Shack on the James",
    category: "Food & Drink",
    neighborhood: "Huntington Park",
    websiteUrl: "",
    mapsUrl: "https://www.google.com/maps/place/Crab+Shack+on+the+James/@37.0134318,-76.4563892,17z/data=!3m1!4b1!4m6!3m5!1s0x89b077e200b8d757:0xa34408610ee94f40!8m2!3d37.0134318!4d-76.4563892!16s%2Fg%2F1tj2js4t",
    description: "Seafood restaurant at 7601 River Rd."
  }),
  publicSeed({
    id: "public-hilton-tavern",
    businessName: "Hilton Tavern Brewing Co.",
    category: "Food & Drink",
    neighborhood: "Hilton Village",
    websiteUrl: "",
    mapsUrl: "https://www.google.com/maps/place/Hilton+Tavern+Brewing+Co./@37.0297226,-76.4573683,17z/data=!3m1!4b1!4m6!3m5!1s0x89b078001a7f254f:0x110497a982baeca2!8m2!3d37.0297226!4d-76.4573683!16s%2Fg%2F12jf8b6_0",
    description: "Tavern at 10184 Warwick Blvd."
  }),
  publicSeed({
    id: "public-power-cab",
    businessName: "Power Cab",
    category: "Auto",
    neighborhood: "Newport News",
    websiteUrl: "",
    mapsUrl: "https://www.google.com/maps/place/Power+Cab/@37.075615,-76.5038515,11z/data=!3m1!4b1!4m6!3m5!1s0x89b07fd2e48a98bb:0x4b194d85693871ef!8m2!3d37.075615!4d-76.5038515!16s%2Fg%2F11h91q0mnj",
    description: "Taxi service serving the Newport News area."
  })
];
function listingFromRow(row) {
  return {
    id: row.id,
    businessName: row.business_name,
    category: row.category,
    neighborhood: row.neighborhood,
    websiteUrl: row.website_url || "",
    mapsUrl: row.maps_url || "",
    description: row.description,
    ownerName: row.owner_name || "",
    source: row.source || (Number(row.sample) === 1 ? "sample" : "submitted"),
    city: row.city,
    featured: Number(row.featured) === 1,
    status: row.status,
    sample: Number(row.sample) === 1,
    contact: row.contact || "",
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    reviewedAt: row.reviewed_at || ""
  };
}
function promoFromRow(row) {
  return {
    id: row.id,
    listingId: row.listing_id || "",
    businessName: row.business_name,
    websiteUrl: row.website_url,
    headline: row.headline,
    details: row.details || "",
    weeklyPrice: Number(row.weekly_price),
    status: row.status,
    sample: Number(row.sample) === 1,
    contact: row.contact || "",
    startsAt: row.starts_at || "",
    endsAt: row.ends_at || "",
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    reviewedAt: row.reviewed_at || ""
  };
}
function featuredFromRow(row) {
  return {
    id: row.id,
    listingId: row.listing_id || "",
    businessName: row.business_name,
    websiteUrl: row.website_url,
    note: row.note || "",
    status: row.status,
    contact: row.contact || "",
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    reviewedAt: row.reviewed_at || ""
  };
}
function accountFromRow(row) {
  return {
    id: row.id,
    provider: row.provider,
    providerSub: row.provider_sub,
    email: row.email || "",
    displayName: row.display_name || "",
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}
function createD1DirectoryStore(db) {
  return {
    kind: "d1",
    async listListings() {
      const result = await db.prepare("SELECT * FROM directory_listings ORDER BY created_at DESC").all();
      return (result.results || []).map(listingFromRow);
    },
    async getListing(id) {
      const row = await db.prepare("SELECT * FROM directory_listings WHERE id = ?").bind(id).first();
      return row ? listingFromRow(row) : null;
    },
    async putListing(record) {
      await db.prepare(
        `INSERT INTO directory_listings (
            id, business_name, category, neighborhood, website_url, description, city,
            featured, status, sample, contact, created_at, updated_at, reviewed_at,
            owner_name, source, maps_url
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          ON CONFLICT(id) DO UPDATE SET
            business_name = excluded.business_name,
            category = excluded.category,
            neighborhood = excluded.neighborhood,
            website_url = excluded.website_url,
            description = excluded.description,
            city = excluded.city,
            featured = excluded.featured,
            status = excluded.status,
            sample = excluded.sample,
            contact = excluded.contact,
            updated_at = excluded.updated_at,
            reviewed_at = excluded.reviewed_at,
            owner_name = excluded.owner_name,
            source = excluded.source,
            maps_url = excluded.maps_url`
      ).bind(
        record.id,
        record.businessName,
        record.category,
        record.neighborhood,
        record.websiteUrl || "",
        record.description,
        record.city,
        record.featured ? 1 : 0,
        record.status,
        record.sample ? 1 : 0,
        record.contact || "",
        record.createdAt,
        record.updatedAt,
        record.reviewedAt || null,
        record.ownerName || "",
        record.source || "submitted",
        record.mapsUrl || ""
      ).run();
    },
    async listPromos() {
      const result = await db.prepare("SELECT * FROM directory_promos ORDER BY created_at DESC").all();
      return (result.results || []).map(promoFromRow);
    },
    async getPromo(id) {
      const row = await db.prepare("SELECT * FROM directory_promos WHERE id = ?").bind(id).first();
      return row ? promoFromRow(row) : null;
    },
    async putPromo(record) {
      await db.prepare(
        `INSERT INTO directory_promos (
            id, listing_id, business_name, website_url, headline, details, weekly_price,
            status, sample, contact, starts_at, ends_at, created_at, updated_at, reviewed_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          ON CONFLICT(id) DO UPDATE SET
            listing_id = excluded.listing_id,
            business_name = excluded.business_name,
            website_url = excluded.website_url,
            headline = excluded.headline,
            details = excluded.details,
            weekly_price = excluded.weekly_price,
            status = excluded.status,
            sample = excluded.sample,
            contact = excluded.contact,
            starts_at = excluded.starts_at,
            ends_at = excluded.ends_at,
            updated_at = excluded.updated_at,
            reviewed_at = excluded.reviewed_at`
      ).bind(
        record.id,
        record.listingId || null,
        record.businessName,
        record.websiteUrl,
        record.headline,
        record.details || "",
        record.weeklyPrice,
        record.status,
        record.sample ? 1 : 0,
        record.contact || "",
        record.startsAt || null,
        record.endsAt || null,
        record.createdAt,
        record.updatedAt,
        record.reviewedAt || null
      ).run();
    },
    async listFeaturedRequests() {
      const result = await db.prepare("SELECT * FROM directory_featured_requests ORDER BY created_at DESC").all();
      return (result.results || []).map(featuredFromRow);
    },
    async getFeaturedRequest(id) {
      const row = await db.prepare("SELECT * FROM directory_featured_requests WHERE id = ?").bind(id).first();
      return row ? featuredFromRow(row) : null;
    },
    async putFeaturedRequest(record) {
      await db.prepare(
        `INSERT INTO directory_featured_requests (
            id, listing_id, business_name, website_url, note, status, contact, created_at, updated_at, reviewed_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          ON CONFLICT(id) DO UPDATE SET
            listing_id = excluded.listing_id,
            business_name = excluded.business_name,
            website_url = excluded.website_url,
            note = excluded.note,
            status = excluded.status,
            contact = excluded.contact,
            updated_at = excluded.updated_at,
            reviewed_at = excluded.reviewed_at`
      ).bind(
        record.id,
        record.listingId || null,
        record.businessName,
        record.websiteUrl,
        record.note || "",
        record.status,
        record.contact || "",
        record.createdAt,
        record.updatedAt,
        record.reviewedAt || null
      ).run();
    },
    async hitRateLimit(bucket, limit, windowMs) {
      const now = Date.now();
      const row = await db.prepare("SELECT count, reset_at FROM directory_rate_limits WHERE bucket = ?").bind(bucket).first();
      if (!row || Number(row.reset_at) <= now) {
        await db.prepare(
          `INSERT INTO directory_rate_limits (bucket, count, reset_at) VALUES (?, 1, ?)
             ON CONFLICT(bucket) DO UPDATE SET count = 1, reset_at = excluded.reset_at`
        ).bind(bucket, now + windowMs).run();
        return false;
      }
      const next = Number(row.count) + 1;
      await db.prepare("UPDATE directory_rate_limits SET count = ? WHERE bucket = ?").bind(next, bucket).run();
      return next > limit;
    },
    async getBusinessAccount(provider, providerSub) {
      const row = await db.prepare("SELECT * FROM business_accounts WHERE provider = ? AND provider_sub = ?").bind(provider, providerSub).first();
      return row ? accountFromRow(row) : null;
    },
    async getBusinessAccountById(id) {
      const row = await db.prepare("SELECT * FROM business_accounts WHERE id = ?").bind(id).first();
      return row ? accountFromRow(row) : null;
    },
    async putBusinessAccount(account) {
      await db.prepare(
        `INSERT INTO business_accounts (id, provider, provider_sub, email, display_name, created_at, updated_at)
          VALUES (?, ?, ?, ?, ?, ?, ?)
          ON CONFLICT(provider, provider_sub) DO UPDATE SET
            email = excluded.email,
            display_name = excluded.display_name,
            updated_at = excluded.updated_at`
      ).bind(
        account.id,
        account.provider,
        account.providerSub,
        account.email || "",
        account.displayName || "",
        account.createdAt,
        account.updatedAt
      ).run();
    },
    async linkBusinessRecord(kind, recordId, accountId, createdAt) {
      await db.prepare(
        `INSERT INTO business_ownership (kind, record_id, account_id, created_at) VALUES (?, ?, ?, ?)
          ON CONFLICT(kind, record_id) DO UPDATE SET account_id = excluded.account_id`
      ).bind(kind, recordId, accountId, createdAt).run();
    },
    async getBusinessRecordOwner(kind, recordId) {
      const row = await db.prepare("SELECT account_id FROM business_ownership WHERE kind = ? AND record_id = ?").bind(kind, recordId).first();
      return row ? row.account_id : "";
    },
    async listBusinessRecordIds(accountId, kind) {
      const result = await db.prepare("SELECT record_id FROM business_ownership WHERE account_id = ? AND kind = ? ORDER BY created_at DESC").bind(accountId, kind).all();
      return (result.results || []).map((row) => row.record_id);
    },
    async getPlacesUsage(dayKey, monthKey) {
      const day = await db.prepare("SELECT count FROM directory_places_usage WHERE period = ?").bind(dayKey).first();
      const month = await db.prepare("SELECT count FROM directory_places_usage WHERE period = ?").bind(monthKey).first();
      return {
        dayCount: Number(day?.count || 0),
        monthCount: Number(month?.count || 0)
      };
    },
    async reservePlacesRequests(count, dailyLimit, monthlyLimit, dayKey, monthKey) {
      await db.prepare("INSERT INTO directory_places_usage (period, count) VALUES (?, 0) ON CONFLICT(period) DO NOTHING").bind(dayKey).run();
      await db.prepare("INSERT INTO directory_places_usage (period, count) VALUES (?, 0) ON CONFLICT(period) DO NOTHING").bind(monthKey).run();
      const dayUpdate = await db.prepare("UPDATE directory_places_usage SET count = count + ? WHERE period = ? AND count + ? <= ?").bind(count, dayKey, count, dailyLimit).run();
      if (!dayUpdate.meta || dayUpdate.meta.changes !== 1) {
        return { ok: false, ...await this.getPlacesUsage(dayKey, monthKey) };
      }
      const monthUpdate = await db.prepare("UPDATE directory_places_usage SET count = count + ? WHERE period = ? AND count + ? <= ?").bind(count, monthKey, count, monthlyLimit).run();
      if (!monthUpdate.meta || monthUpdate.meta.changes !== 1) {
        await db.prepare("UPDATE directory_places_usage SET count = count - ? WHERE period = ?").bind(count, dayKey).run();
        return { ok: false, ...await this.getPlacesUsage(dayKey, monthKey) };
      }
      return { ok: true, ...await this.getPlacesUsage(dayKey, monthKey) };
    }
  };
}
function directoryStore(env) {
  if (env && env.DIRECTORY_STORE) return env.DIRECTORY_STORE;
  if (env && env.DB && typeof env.DB.prepare === "function") return createD1DirectoryStore(env.DB);
  return null;
}
var BUSINESS_COOKIE = "naser_business_session";
var OAUTH_COOKIE = "naser_business_oauth";
var BUSINESS_SESSION_MS = 14 * 24 * 60 * 60 * 1e3;
var OAUTH_TTL_SECONDS = 600;
var BUSINESS_HEADERS = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow" };
var RETURN_PATHS = new Set(["/business", "/directory", "/directory/list", "/directory/promote", "/directory/featured"]);
var KINDS = {
  listings: { get: "getListing", put: "putListing", validate: (data) => validateListing(data) },
  promos: { get: "getPromo", put: "putPromo", validate: (data) => validatePromo(data) },
  featured: { get: "getFeaturedRequest", put: "putFeaturedRequest", validate: (data) => validateFeatured(data) }
};
function clean(value) {
  return String(value || "").trim();
}
function bytesToBase64Url(bytes) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
}
function base64UrlToBytes(value) {
  const text = String(value);
  const padded = text.replaceAll("-", "+").replaceAll("_", "/") + "===".slice((text.length + 3) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return bytes;
}
function base64UrlText(value) {
  return bytesToBase64Url(new TextEncoder().encode(value));
}
function timingSafeEqualBytes(left, right) {
  if (left.byteLength !== right.byteLength) return false;
  if (typeof crypto.subtle.timingSafeEqual === "function") return crypto.subtle.timingSafeEqual(left, right);
  let diff = 0;
  for (let i = 0; i < left.byteLength; i += 1) diff |= left[i] ^ right[i];
  return diff === 0;
}
async function safeEqualText(left, right) {
  const [a, b] = await Promise.all([
    crypto.subtle.digest("SHA-256", new TextEncoder().encode(String(left || ""))),
    crypto.subtle.digest("SHA-256", new TextEncoder().encode(String(right || "")))
  ]);
  return Boolean(left) && Boolean(right) && timingSafeEqualBytes(new Uint8Array(a), new Uint8Array(b));
}
function readCookie(request, name) {
  const header = request.headers.get("cookie") || "";
  for (const part of header.split(";")) {
    const [key, ...rest] = part.trim().split("=");
    if (key === name) return rest.join("=");
  }
  return "";
}
function cookie(request, name, value, maxAge, sameSite = "Lax") {
  const secure = new URL(request.url).protocol === "https:" || sameSite === "None" ? "; Secure" : "";
  return name + "=" + value + "; Path=/; HttpOnly; SameSite=" + sameSite + "; Max-Age=" + maxAge + secure;
}
function authOrigin(request, env) {
  const url = new URL(request.url);
  const configured = clean(env.SITE_ORIGIN).replace(/\/+$/, "");
  if (url.hostname.endsWith(".workers.dev") || !configured) return url.origin;
  try {
    const site = new URL(configured);
    if (url.hostname === site.hostname || url.hostname === "www." + site.hostname) return site.origin;
  } catch {
    return url.origin;
  }
  return url.origin;
}
function googleRedirectUri(request, env) {
  const origin = authOrigin(request, env);
  const url = new URL(origin);
  if (url.hostname === "naser.trade") url.hostname = "www.naser.trade";
  return url.origin + "/auth/google/callback";
}
function googleConfigured(env) {
  return Boolean(clean(env.GOOGLE_CLIENT_ID) && clean(env.GOOGLE_CLIENT_SECRET));
}
function appleConfigured(env) {
  return Boolean(
    clean(env.APPLE_CLIENT_ID) && clean(env.APPLE_TEAM_ID) && clean(env.APPLE_KEY_ID) && clean(env.APPLE_PRIVATE_KEY)
  );
}
async function businessKey(env) {
  const material = clean(env.SESSION_SECRET) || clean(env.ADMIN_PASSWORD);
  if (!material) return null;
  const raw = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode("naser-business-session:" + material)));
  return crypto.subtle.importKey("raw", raw, { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);
}
async function signBusinessSession(env, accountId, expiresAt) {
  const key = await businessKey(env);
  if (!key) return "";
  const payload = "b1." + base64UrlText(accountId) + "." + expiresAt;
  const signature = new Uint8Array(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(payload)));
  return payload + "." + bytesToBase64Url(signature);
}
async function businessSessionAccountId(env, token) {
  const parts = String(token || "").split(".");
  if (parts.length !== 4 || parts[0] !== "b1") return "";
  const expiresAt = Number(parts[2]);
  if (!Number.isFinite(expiresAt) || expiresAt < Date.now()) return "";
  const key = await businessKey(env);
  if (!key) return "";
  try {
    const ok = await crypto.subtle.verify("HMAC", key, base64UrlToBytes(parts[3]), new TextEncoder().encode("b1." + parts[1] + "." + parts[2]));
    if (!ok) return "";
    return new TextDecoder().decode(base64UrlToBytes(parts[1]));
  } catch {
    return "";
  }
}
async function businessAccountForSubmission(request, env, store = directoryStore(env)) {
  try {
    const id = await businessSessionAccountId(env, readCookie(request, BUSINESS_COOKIE));
    if (!id || !store || typeof store.getBusinessAccountById !== "function") return null;
    return await store.getBusinessAccountById(id) || null;
  } catch {
    return null;
  }
}
async function linkBusinessSubmission(request, env, store, kind, recordId) {
  try {
    const account = await businessAccountForSubmission(request, env, store);
    if (!account || typeof store.linkBusinessRecord !== "function") return false;
    await store.linkBusinessRecord(kind, recordId, account.id, (new Date()).toISOString());
    return true;
  } catch {
    return false;
  }
}
function sameOriginWrite(request) {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  try {
    return new URL(origin).host === new URL(request.url).host;
  } catch {
    return false;
  }
}
function decodeJwtPayload(token) {
  const parts = String(token || "").split(".");
  if (parts.length !== 3) return null;
  try {
    return JSON.parse(new TextDecoder().decode(base64UrlToBytes(parts[1])));
  } catch {
    return null;
  }
}
function truthy(value) {
  return value === true || value === "true";
}
function randomToken() {
  return crypto.randomUUID().replaceAll("-", "") + crypto.randomUUID().replaceAll("-", "");
}
function safeReturnPath(value) {
  const path = clean(value);
  return RETURN_PATHS.has(path) ? path : "/business";
}
function redirect(location, cookies = [], status = 302) {
  const headers = new Headers({ Location: location, "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" });
  for (const value of cookies) headers.append("Set-Cookie", value);
  return new Response(null, { status, headers });
}
function encodeState(data) {
  return base64UrlText(JSON.stringify(data));
}
function decodeState(value) {
  try {
    const data = JSON.parse(new TextDecoder().decode(base64UrlToBytes(value)));
    return data && typeof data === "object" ? data : null;
  } catch {
    return null;
  }
}
function clearOauthCookies(request) {
  return [cookie(request, OAUTH_COOKIE, "", 0, "None"), cookie(request, OAUTH_COOKIE, "", 0, "Lax")];
}
async function finishSignIn(request, env, provider, identity, next) {
  const store = directoryStore(env);
  const origin = authOrigin(request, env);
  const fail = (reason) => redirect(origin + "/business?error=" + reason, clearOauthCookies(request));
  if (!store || typeof store.getBusinessAccount !== "function") return fail("storage");
  try {
    const now = (new Date()).toISOString();
    let account = await store.getBusinessAccount(provider, identity.sub);
    if (!account) {
      account = {
        id: crypto.randomUUID(),
        provider,
        providerSub: identity.sub,
        email: identity.email || "",
        displayName: identity.name || "",
        createdAt: now,
        updatedAt: now
      };
    } else {
      account = {
        ...account,
        email: identity.email || account.email || "",
        displayName: identity.name || account.displayName || "",
        updatedAt: now
      };
    }
    await store.putBusinessAccount(account);
    const expiresAt = Date.now() + BUSINESS_SESSION_MS;
    const token = await signBusinessSession(env, account.id, expiresAt);
    if (!token) return fail("session");
    return redirect(origin + safeReturnPath(next), [
      ...clearOauthCookies(request),
      cookie(request, BUSINESS_COOKIE, token, Math.floor(BUSINESS_SESSION_MS / 1e3))
    ], 303);
  } catch {
    return fail("storage");
  }
}
async function startOauth(request, env, provider) {
  const origin = authOrigin(request, env);
  const configured = provider === "google" ? googleConfigured(env) : appleConfigured(env);
  if (!configured) return redirect(origin + "/business?error=" + provider + "-unavailable");
  const params = new URL(request.url).searchParams;
  const state = {
    s: randomToken(),
    n: randomToken(),
    p: provider,
    r: safeReturnPath(params.get("next"))
  };
  const encoded = encodeState(state);
  if (provider === "google") {
    const url2 = new URL("https://accounts.google.com/o/oauth2/v2/auth");
    url2.search = new URLSearchParams({
      client_id: clean(env.GOOGLE_CLIENT_ID),
      response_type: "code",
      scope: "openid email profile",
      redirect_uri: googleRedirectUri(request, env),
      state: encoded,
      nonce: state.n,
      prompt: "select_account"
    }).toString();
    return redirect(url2.toString(), [cookie(request, OAUTH_COOKIE, encoded, OAUTH_TTL_SECONDS, "Lax")]);
  }
  const url = new URL("https://appleid.apple.com/auth/authorize");
  url.search = new URLSearchParams({
    client_id: clean(env.APPLE_CLIENT_ID),
    response_type: "code",
    response_mode: "form_post",
    scope: "name email",
    redirect_uri: origin + "/auth/apple/callback",
    state: encoded,
    nonce: state.n
  }).toString();
  return redirect(url.toString(), [cookie(request, OAUTH_COOKIE, encoded, OAUTH_TTL_SECONDS, "None")]);
}
async function checkState(request, provider, returnedState) {
  const saved = decodeState(readCookie(request, OAUTH_COOKIE));
  const returned = decodeState(returnedState);
  if (!saved || !returned || saved.p !== provider || returned.p !== provider) return null;
  if (!await safeEqualText(saved.s, returned.s)) return null;
  return saved;
}
async function googleCallback(request, env) {
  const origin = authOrigin(request, env);
  const fail = (reason) => redirect(origin + "/business?error=" + reason, clearOauthCookies(request));
  const params = new URL(request.url).searchParams;
  if (!googleConfigured(env)) return fail("google-unavailable");
  if (params.get("error")) return fail("cancelled");
  const saved = await checkState(request, "google", params.get("state"));
  const code = params.get("code");
  if (!saved || !code) return fail("google");
  let claims;
  try {
    const response = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: clean(env.GOOGLE_CLIENT_ID),
        client_secret: clean(env.GOOGLE_CLIENT_SECRET),
        grant_type: "authorization_code",
        code,
        redirect_uri: googleRedirectUri(request, env)
      })
    });
    if (!response.ok) return fail("google");
    claims = decodeJwtPayload((await response.json()).id_token);
  } catch {
    return fail("google");
  }
  if (!claims) return fail("google");
  const clientId = clean(env.GOOGLE_CLIENT_ID);
  const validIssuer = claims.iss === "https://accounts.google.com" || claims.iss === "accounts.google.com";
  const audience = Array.isArray(claims.aud) ? claims.aud.includes(clientId) : claims.aud === clientId;
  if (!validIssuer || !audience || !(Number(claims.exp) * 1e3 > Date.now()) || !await safeEqualText(String(claims.nonce || ""), saved.n) || !/^[A-Za-z0-9._-]{1,255}$/.test(String(claims.sub || "")) || !truthy(claims.email_verified)) return fail("google");
  return finishSignIn(request, env, "google", {
    sub: String(claims.sub),
    email: String(claims.email || "").slice(0, 200),
    name: String(claims.name || "").slice(0, 80)
  }, saved.r);
}
function pemToBytes(pem) {
  const body = String(pem || "").replaceAll("\\n", "\n").replace(/-----BEGIN [A-Z ]+-----/, "").replace(/-----END [A-Z ]+-----/, "").replace(/\s+/g, "");
  const binary = atob(body);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return bytes;
}
async function appleClientSecret(env, now = Date.now()) {
  const key = await crypto.subtle.importKey(
    "pkcs8",
    pemToBytes(env.APPLE_PRIVATE_KEY),
    { name: "ECDSA", namedCurve: "P-256" },
    false,
    ["sign"]
  );
  const iat = Math.floor(now / 1e3);
  const header = base64UrlText(JSON.stringify({ alg: "ES256", kid: clean(env.APPLE_KEY_ID) }));
  const payload = base64UrlText(JSON.stringify({
    iss: clean(env.APPLE_TEAM_ID),
    iat,
    exp: iat + 3600,
    aud: "https://appleid.apple.com",
    sub: clean(env.APPLE_CLIENT_ID)
  }));
  const signature = new Uint8Array(await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, key, new TextEncoder().encode(header + "." + payload)));
  return header + "." + payload + "." + bytesToBase64Url(signature);
}
async function appleCallback(request, env) {
  const origin = authOrigin(request, env);
  const fail = (reason) => redirect(origin + "/business?error=" + reason, clearOauthCookies(request));
  if (!appleConfigured(env)) return fail("apple-unavailable");
  let form;
  try {
    const type = request.headers.get("content-type") || "";
    form = type.includes("application/x-www-form-urlencoded") ? new URLSearchParams(await request.text()) : new URL(request.url).searchParams;
  } catch {
    return fail("apple");
  }
  if (form.get("error")) return fail("cancelled");
  const saved = await checkState(request, "apple", form.get("state"));
  const code = form.get("code");
  if (!saved || !code) return fail("apple");
  let claims;
  try {
    const response = await fetch("https://appleid.apple.com/auth/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: clean(env.APPLE_CLIENT_ID),
        client_secret: await appleClientSecret(env),
        grant_type: "authorization_code",
        code,
        redirect_uri: origin + "/auth/apple/callback"
      })
    });
    if (!response.ok) return fail("apple");
    claims = decodeJwtPayload((await response.json()).id_token);
  } catch {
    return fail("apple");
  }
  if (!claims) return fail("apple");
  const clientId = clean(env.APPLE_CLIENT_ID);
  const audience = Array.isArray(claims.aud) ? claims.aud.includes(clientId) : claims.aud === clientId;
  if (claims.iss !== "https://appleid.apple.com" || !audience || !(Number(claims.exp) * 1e3 > Date.now()) || !await safeEqualText(String(claims.nonce || ""), saved.n) || !/^[A-Za-z0-9._-]{1,255}$/.test(String(claims.sub || ""))) return fail("apple");
  let name = "";
  try {
    const user = JSON.parse(form.get("user") || "null");
    if (user && user.name) name = [user.name.firstName, user.name.lastName].map(clean).filter(Boolean).join(" ");
  } catch {
    name = "";
  }
  return finishSignIn(request, env, "apple", {
    sub: String(claims.sub),
    email: String(claims.email || "").slice(0, 200),
    name: name.slice(0, 80)
  }, saved.r);
}
function ownerView(kind, record) {
  const base = {
    id: record.id,
    businessName: record.businessName,
    websiteUrl: record.websiteUrl,
    contact: record.contact || "",
    status: record.status,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt
  };
  if (kind === "listings") {
    return {
      ...base,
      category: record.category,
      neighborhood: record.neighborhood || "",
      city: record.city,
      description: record.description || "",
      featured: Boolean(record.featured)
    };
  }
  if (kind === "promos") {
    return { ...base, headline: record.headline, details: record.details || "", weeklyPrice: record.weeklyPrice };
  }
  return { ...base, note: record.note || "" };
}
async function ownedRecords(store, accountId, kind) {
  const ids = await store.listBusinessRecordIds(accountId, kind);
  const records = [];
  for (const id of ids) {
    const record = await store[KINDS[kind].get](id);
    if (record) records.push(ownerView(kind, record));
  }
  return records;
}
async function unfeatureIfNeeded(store, record, now) {
  const listings = await store.listListings();
  const match = listings.find((listing) => listing.websiteUrl === record.websiteUrl || listing.businessName === record.businessName);
  if (!match || !match.featured) return;
  const others = (await store.listFeaturedRequests()).some(
    (item) => item.id !== record.id && item.status === "approved" && (item.websiteUrl === match.websiteUrl || item.businessName === match.businessName)
  );
  if (!others) {
    match.featured = false;
    match.updatedAt = now;
    await store.putListing(match);
  }
}
async function handleBusinessApi(request, env, path, helpers) {
  const { jsonResponse: jsonResponse2, readJsonBody: readJsonBody2 } = helpers;
  const reply = (data, status = 200, extra = {}) => jsonResponse2(data, status, { ...BUSINESS_HEADERS, ...extra });
  if (path === "/api/business/providers" && (request.method === "GET" || request.method === "HEAD")) {
    return reply({ ok: true, google: googleConfigured(env), apple: appleConfigured(env) });
  }
  if (path === "/api/business/logout" && request.method === "POST") {
    if (!sameOriginWrite(request)) return reply({ ok: false, error: "Forbidden" }, 403);
    return reply({ ok: true }, 200, { "Set-Cookie": cookie(request, BUSINESS_COOKIE, "", 0) });
  }
  const store = directoryStore(env);
  const account = await businessAccountForSubmission(request, env, store);
  if (path === "/api/business/me" && (request.method === "GET" || request.method === "HEAD")) {
    if (!account) return reply({ ok: false, signedIn: false, error: "Sign in required." }, 401);
    try {
      return reply({
        ok: true,
        signedIn: true,
        account: { provider: account.provider, displayName: account.displayName || "", email: account.email || "" },
        listings: await ownedRecords(store, account.id, "listings"),
        promos: await ownedRecords(store, account.id, "promos"),
        featured: await ownedRecords(store, account.id, "featured")
      });
    } catch {
      return reply({ ok: false, error: "Business accounts are not available right now." }, 503);
    }
  }
  const match = path.match(/^\/api\/business\/(listings|promos|featured)\/([A-Za-z0-9-]+)$/);
  if (match && request.method === "PATCH") {
    if (!account) return reply({ ok: false, error: "Sign in required." }, 401);
    if (!sameOriginWrite(request)) return reply({ ok: false, error: "Forbidden" }, 403);
    const parsed = await readJsonBody2(request);
    if (parsed.error) return reply({ ok: false, error: parsed.error }, 400);
    const kind = match[1];
    const id = match[2];
    try {
      const owner = await store.getBusinessRecordOwner(kind, id);
      if (!owner || owner !== account.id) return reply({ ok: false, error: "That request was not found in your business account." }, 404);
      const record = await store[KINDS[kind].get](id);
      if (!record) return reply({ ok: false, error: "That request was not found in your business account." }, 404);
      const now = (new Date()).toISOString();
      const wasApproved = record.status === "approved";
      if (parsed.data.withdraw === true) {
        record.status = "hidden";
        record.updatedAt = now;
        if (kind === "listings") record.featured = false;
        await store[KINDS[kind].put](record);
        if (kind === "featured" && wasApproved) await unfeatureIfNeeded(store, record, now);
        return reply({ ok: true, record: ownerView(kind, record) });
      }
      const merged = { ...record, ...parsed.data };
      const validated = KINDS[kind].validate(merged);
      if (validated.error) return reply({ ok: false, error: validated.error }, 400);
      Object.assign(record, validated.fields);
      record.status = "pending";
      record.updatedAt = now;
      if (kind === "listings") record.featured = false;
      await store[KINDS[kind].put](record);
      if (kind === "featured" && wasApproved) await unfeatureIfNeeded(store, record, now);
      return reply({ ok: true, record: ownerView(kind, record), review: "pending" });
    } catch {
      return reply({ ok: false, error: "Business accounts are not available right now." }, 503);
    }
  }
  return null;
}
function businessAccountPage() {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Business sign-in \xB7 757 Area Directory by Naser LLC</title>
  <meta name="description" content="Business owners sign in to manage their 757 area directory listing, sponsored promo request, and featured spot request.">
  <meta name="robots" content="noindex,nofollow">
  <link rel="canonical" href="https://naser.trade/business">
  <meta name="theme-color" content="#faf9f6">
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="/styles.css">
</head>
<body>
  <a class="skip" href="#main">Skip to content</a>
  <header class="topbar">
    <div class="wrap header-row">
      <a class="brand" href="/"><img src="/favicon.svg" alt=""> naser.trade <span>\xB7 Naser LLC</span></a>
      <nav aria-label="Main">
        <a href="/directory">Directory</a>
        <a href="/directory/list">List a business</a>
        <a href="/directory/promote">Sponsored promo</a>
        <a href="/business" aria-current="page">Business sign-in</a>
      </nav>
    </div>
  </header>
  <main id="main" class="wrap">
    <section class="hero">
      <p class="kicker">Naser LLC \xB7 Business owners</p>
      <h1>Business sign-in</h1>
      <p class="lead">Sign in to keep track of the free listing, sponsored promo request, and featured spot request you send. You can edit them or withdraw them here. Naser LLC still reviews every listing and paid placement before it appears.</p>
    </section>
    <p class="warn" id="business-error" hidden></p>
    <section class="panel" id="business-signin" hidden>
      <h2>Sign in</h2>
      <div class="hero-actions" id="business-buttons"></div>
      <p class="fine" id="business-unavailable" hidden>Business sign-in is not available yet. You can still send a free listing, a promo request, or a featured spot request without signing in.</p>
      <p class="fine">Signing in shares your name and email address from Google or Apple with Naser LLC so your requests can be linked to you. See the <a href="/privacy">privacy policy</a>.</p>
    </section>
    <section class="admin-dashboard" id="business-dashboard" hidden>
      <div class="admin-heading">
        <div>
          <h2>Your business account</h2>
          <p class="lead" id="business-who"></p>
        </div>
        <button type="button" class="ghost" id="business-logout">Sign out</button>
      </div>
      <div class="hero-actions">
        <a class="primary" href="/directory/list">Send a free listing</a>
        <a class="ghost" href="/directory/promote">Request a sponsored promo</a>
        <a class="ghost" href="/directory/featured">Request a featured spot</a>
      </div>
      <p class="fine">Requests you send while signed in show up here. Requests sent without signing in are not linked to an account.</p>
      <p class="warn" id="business-save-error" hidden></p>
      <h2>Your listings</h2>
      <div class="request-list" id="business-listings"></div>
      <h2>Your sponsored promo requests</h2>
      <div class="request-list" id="business-promos"></div>
      <h2>Your featured spot requests</h2>
      <div class="request-list" id="business-featured"></div>
    </section>
    <noscript><p class="fine">Turn on JavaScript to sign in and manage your business requests.</p></noscript>
  </main>
  <footer class="footer">
    <div class="wrap footer-row">
      <div>
        <strong>naser.trade \xB7 Built by Naser LLC</strong>
        <div class="footer-contact">Naser LLC \xB7 <a href="tel:{{SUPPORT_PHONE}}">{{SUPPORT_PHONE}}</a></div>
        <div>757 area, Virginia \xB7 Local business directory</div>
      </div>
      <nav aria-label="Legal">
        <a href="/directory">Directory</a>
        <a href="/privacy">Privacy</a>
        <a href="/terms">Terms</a>
      </nav>
    </div>
  </footer>
  <script type="module" src="/js/business.js"><\/script>
</body>
</html>`;
}
async function handleBusinessRoutes(request, env, path, helpers) {
  if (path === "/business" && (request.method === "GET" || request.method === "HEAD")) {
    const response = helpers.htmlResponse(businessAccountPage(), 200, BUSINESS_HEADERS);
    if (request.method === "HEAD") return new Response(null, { status: 200, headers: response.headers });
    return response;
  }
  if (path === "/auth/google" && request.method === "GET") return startOauth(request, env, "google");
  if (path === "/auth/google/callback" && request.method === "GET") return googleCallback(request, env);
  if (path === "/auth/apple" && request.method === "GET") return startOauth(request, env, "apple");
  if (path === "/auth/apple/callback" && (request.method === "POST" || request.method === "GET")) return appleCallback(request, env);
  if (path.startsWith("/api/business/")) return handleBusinessApi(request, env, path, helpers);
  if (path.startsWith("/auth/google") || path.startsWith("/auth/apple") || path === "/business") {
    return new Response("Method Not Allowed", { status: 405 });
  }
  return null;
}
var DIRECTORY_CATEGORIES = [
  "Food & Drink",
  "Shops & Retail",
  "Home Services",
  "Health & Beauty",
  "Auto",
  "Other"
];
var LIMITS = {
  businessName: 80,
  category: 40,
  neighborhood: 60,
  websiteUrl: 300,
  description: 400,
  contact: 80,
  headline: 80,
  details: 280,
  note: 280
};
var HONEYPOT_FIELDS = ["companyWebsite", "website", "hp"];
var RATE_LIMIT = 8;
var RATE_WINDOW_MS = 60 * 60 * 1e3;
var AREA_757_BOUNDS = {
  low: { latitude: 36.5, longitude: -76.95 },
  high: { latitude: 38.03, longitude: -75.2 }
};
var AREA_757_CITIES = new Set([
  "newport news",
  "hampton",
  "norfolk",
  "portsmouth",
  "chesapeake",
  "suffolk",
  "virginia beach",
  "williamsburg",
  "poquoson",
  "franklin",
  "yorktown",
  "smithfield",
  "carrollton",
  "windsor",
  "isle of wight",
  "surry",
  "dendron",
  "claremont",
  "wakefield",
  "waverly",
  "ivor",
  "courtland",
  "capron",
  "boykins",
  "sedley",
  "zuni",
  "toano",
  "norge",
  "lightfoot",
  "seaford",
  "grafton",
  "tabb",
  "lackey",
  "chincoteague",
  "wallops island",
  "new church",
  "atlantic",
  "greenbackville",
  "horntown",
  "oak hall",
  "nelsonia",
  "modest town",
  "pungoteague",
  "onancock",
  "onley",
  "tasley",
  "accomac",
  "parksley",
  "bessemer",
  "melfa",
  "keller",
  "painter",
  "belle haven",
  "exmore",
  "nassawadox",
  "jamesville",
  "eastville",
  "cape charles",
  "cheriton",
  "townsend",
  "machipongo",
  "willis wharf",
  "quinby",
  "wachapreague",
  "tangier",
  "saxis",
  "sanford",
  "hallwood",
  "greenbush",
  "craddockville",
  "locustville",
  "mappsville",
  "brownsville",
  "temperanceville"
]);
function normalizeAreaCity(value) {
  const raw = clean2(value).toLowerCase().replace(/\s+/g, " ").replace(/,?\s*(va|virginia)\.?$/, "").replace(/^city of /, "").trim();
  if (!AREA_757_CITIES.has(raw)) return "";
  return raw.replace(/\b[a-z]/g, (letter) => letter.toUpperCase());
}
function virginiaCityFromAddress(address) {
  const parts = clean2(address).split(",").map((part) => part.trim());
  for (let i = 1; i < parts.length; i += 1) {
    if (/^(?:VA|Virginia)(?:\s+\d{5}(?:-\d{4})?)?$/i.test(parts[i])) return parts[i - 1].toLowerCase();
  }
  return "";
}
function placeIn757(place) {
  const city = virginiaCityFromAddress(place.formattedAddress);
  return Boolean(city) && AREA_757_CITIES.has(city);
}
function clean2(value) {
  return String(value || "").trim();
}
function honeypotFilled(data) {
  return HONEYPOT_FIELDS.some((field) => clean2(data[field]));
}
function httpsUrl(value) {
  const raw = clean2(value);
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
    sample: Boolean(record.sample)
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
    endsAt: record.endsAt || ""
  };
}
function matchesQuery(record, query) {
  if (!query) return true;
  const haystack = [record.businessName, record.category, record.neighborhood, record.description, record.websiteUrl, record.ownerName, record.mapsUrl].join(" ").toLowerCase();
  return haystack.includes(query);
}
function promoIsLive(record, now = Date.now()) {
  if (record.status !== "approved" || record.sample) return false;
  const start = record.startsAt ? Date.parse(record.startsAt) : 0;
  const end = record.endsAt ? Date.parse(record.endsAt) : Number.POSITIVE_INFINITY;
  return (!Number.isFinite(start) || start <= now) && (!Number.isFinite(end) || end > now);
}
function clientBucket(request, kind) {
  const ip = clean2(request.headers.get("cf-connecting-ip") || request.headers.get("x-forwarded-for") || "local");
  return `${kind}:${ip.slice(0, 80)}`;
}
function rankPlaces(places) {
  return [...places].filter((place) => Number.isFinite(place.rating) && Number(place.reviewCount) > 0).sort((left, right) => {
    if (right.rating !== left.rating) return right.rating - left.rating;
    return right.reviewCount - left.reviewCount;
  });
}
function placeFromGoogle(place) {
  const name = clean2(place.displayName?.text || place.displayName || "");
  const rating = Number(place.rating);
  const reviewCount = Number(place.userRatingCount);
  return {
    placeId: clean2(place.id),
    name,
    address: clean2(place.formattedAddress),
    rating: Number.isFinite(rating) ? rating : null,
    reviewCount: Number.isFinite(reviewCount) ? reviewCount : 0,
    websiteUrl: httpsUrl(place.websiteUri || ""),
    mapsUrl: clean2(place.googleMapsUri),
    category: clean2(place.primaryTypeDisplayName?.text || place.primaryTypeDisplayName || ""),
    city: placeCity(place)
  };
}
function placeCity(place) {
  const city = virginiaCityFromAddress(place.formattedAddress);
  return AREA_757_CITIES.has(city) ? city : "";
}
async function searchPlaces(apiKey, textQuery, includedType) {
  const body = {
    textQuery,
    pageSize: 20,
    languageCode: "en",
    regionCode: "US",
    locationRestriction: {
      rectangle: AREA_757_BOUNDS
    }
  };
  if (includedType) body.includedType = includedType;
  const response = await fetch("https://places.googleapis.com/v1/places:searchText", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Goog-Api-Key": apiKey,
      "X-Goog-FieldMask": "places.id,places.displayName,places.formattedAddress,places.rating,places.userRatingCount,places.websiteUri,places.googleMapsUri,places.primaryTypeDisplayName"
    },
    body: JSON.stringify(body)
  });
  if (!response.ok) {
    const error = new Error("Google Places request failed.");
    error.status = response.status;
    throw error;
  }
  const payload = await response.json();
  return (payload.places || []).filter(placeIn757).map(placeFromGoogle).filter((place) => place.name);
}
var RANKING_CITIES = ["Newport News", "Hampton", "Norfolk", "Virginia Beach"];
var PLACES_DAILY_LIMIT = 32;
var PLACES_MONTHLY_LIMIT = 960;
var PLACES_REQUESTS_PER_REFRESH = RANKING_CITIES.length * 2;
var UNAVAILABLE_RANKINGS = "Google Maps rankings are unavailable right now.";
var inFlightRankings = null;
function placesPeriodKeys(now = new Date()) {
  const day = now.toISOString().slice(0, 10);
  return { dayKey: `day:${day}`, monthKey: `month:${day.slice(0, 7)}`, day, month: day.slice(0, 7) };
}
async function readPlacesUsage(env, now = new Date()) {
  const store = directoryStore(env);
  const keys = placesPeriodKeys(now);
  const usage = store && typeof store.getPlacesUsage === "function" ? await store.getPlacesUsage(keys.dayKey, keys.monthKey) : { dayCount: 0, monthCount: 0 };
  return {
    day: keys.day,
    month: keys.month,
    dayCount: usage.dayCount,
    monthCount: usage.monthCount,
    dailyLimit: PLACES_DAILY_LIMIT,
    monthlyLimit: PLACES_MONTHLY_LIMIT,
    requestsPerRefresh: PLACES_REQUESTS_PER_REFRESH
  };
}
var RANKINGS_PER_LIST = 8;
function dedupePlaces(places) {
  const seen = new Set();
  return places.filter((place) => {
    const nameKey = (place.name + "|" + place.address).toLowerCase();
    if (place.placeId && seen.has(place.placeId) || seen.has(nameKey)) return false;
    if (place.placeId) seen.add(place.placeId);
    seen.add(nameKey);
    return true;
  });
}
function pickAcrossCities(places, limit = RANKINGS_PER_LIST) {
  const ranked = rankPlaces(dedupePlaces(places));
  const byCity = new Map();
  for (const place of ranked) {
    const city = place.city || "";
    if (!byCity.has(city)) byCity.set(city, []);
    byCity.get(city).push(place);
  }
  const queues = [...byCity.values()];
  const chosen = [];
  while (chosen.length < limit && queues.some((queue) => queue.length)) {
    for (const queue of queues) {
      if (chosen.length >= limit) break;
      if (queue.length) chosen.push(queue.shift());
    }
  }
  return rankPlaces(chosen);
}
async function fetchRankingsFromGoogle(apiKey) {
  const searches = (kind, includedType) => Promise.allSettled(RANKING_CITIES.map((city) => searchPlaces(apiKey, kind + " in " + city + ", VA", includedType)));
  const [shopResults, restaurantResults] = await Promise.all([
    searches("shops and stores"),
    searches("restaurants", "restaurant")
  ]);
  const all = [...shopResults, ...restaurantResults];
  if (all.every((result) => result.status === "rejected")) throw all[0].reason;
  const places = (results) => results.flatMap((result) => result.status === "fulfilled" ? result.value : []);
  return {
    shops: pickAcrossCities(places(shopResults)),
    restaurants: pickAcrossCities(places(restaurantResults))
  };
}
var RANKINGS_CACHE_SECONDS = 6 * 60 * 60;
var RANKINGS_CACHE_URL = "https://naser.trade/__rankings-cache/v3-757-cities";
var memoryRankingsCache = null;
function rankingsCacheStore() {
  try {
    return typeof caches !== "undefined" && caches.default ? caches.default : null;
  } catch {
    return null;
  }
}
async function readRankingsCache(now) {
  if (memoryRankingsCache && memoryRankingsCache.expiresAt > now) return memoryRankingsCache.payload;
  const store = rankingsCacheStore();
  if (!store) return null;
  try {
    const hit = await store.match(new Request(RANKINGS_CACHE_URL));
    if (!hit) return null;
    const payload = await hit.json();
    return payload && Array.isArray(payload.shops) && Array.isArray(payload.restaurants) ? payload : null;
  } catch {
    return null;
  }
}
async function writeRankingsCache(payload, now) {
  memoryRankingsCache = { payload, expiresAt: now + RANKINGS_CACHE_SECONDS * 1e3 };
  const store = rankingsCacheStore();
  if (!store) return;
  try {
    await store.put(
      new Request(RANKINGS_CACHE_URL),
      new Response(JSON.stringify(payload), {
        headers: {
          "Content-Type": "application/json",
          "Cache-Control": "max-age=" + RANKINGS_CACHE_SECONDS
        }
      })
    );
  } catch {
  }
}
async function loadRankings(env) {
  const apiKey = clean2(env.GOOGLE_PLACES_API_KEY);
  if (!apiKey) return loadFreshRankings(env);
  const cached = await readRankingsCache(Date.now());
  if (cached) return { ...cached, cached: true };
  if (inFlightRankings) return inFlightRankings;
  inFlightRankings = loadFreshRankings(env).finally(() => {
    inFlightRankings = null;
  });
  return inFlightRankings;
}
async function loadFreshRankings(env) {
  const apiKey = clean2(env.GOOGLE_PLACES_API_KEY);
  const base = {
    attribution: "Google Maps",
    rankingBasis: "Google Maps rating, then review count. Payment never changes this order.",
    reviewNote: "Rankings use Google Maps ratings and review counts. Google checks for fake reviews when it finds them."
  };
  const unavailable = (source) => ({
    ...base,
    source,
    configured: Boolean(apiKey),
    shops: [],
    restaurants: [],
    message: UNAVAILABLE_RANKINGS
  });
  if (!apiKey) return unavailable("unconfigured");
  const store = directoryStore(env);
  if (!store || typeof store.reservePlacesRequests !== "function") return unavailable("unavailable");
  {
    const compute = (async () => {
      const keys = placesPeriodKeys();
      const reserved = await store.reservePlacesRequests(
        PLACES_REQUESTS_PER_REFRESH,
        PLACES_DAILY_LIMIT,
        PLACES_MONTHLY_LIMIT,
        keys.dayKey,
        keys.monthKey
      );
      if (!reserved.ok) return unavailable("limited");
      try {
        const ranked = await fetchRankingsFromGoogle(apiKey);
        const payload = {
          ...base,
          source: "google-places",
          configured: true,
          shops: ranked.shops,
          restaurants: ranked.restaurants,
          message: ""
        };
        if (payload.shops.length || payload.restaurants.length) {
          await writeRankingsCache(payload, Date.now());
        }
        return payload;
      } catch {
        return unavailable("error");
      }
    })();
    return compute;
  }
}
function validateListing(data) {
  const fields = {
    businessName: clean2(data.businessName),
    category: clean2(data.category),
    neighborhood: clean2(data.neighborhood),
    city: normalizeAreaCity(data.city),
    websiteUrl: httpsUrl(data.websiteUrl),
    description: clean2(data.description),
    contact: clean2(data.contact)
  };
  const missing = [];
  if (!fields.businessName) missing.push("business name");
  if (!fields.category) missing.push("category");
  if (!clean2(data.city)) missing.push("city");
  if (!fields.websiteUrl) missing.push("website");
  if (!fields.contact) missing.push("contact");
  if (missing.length) return { error: `Add ${missing.join(", ")} before sending the listing.` };
  if (!DIRECTORY_CATEGORIES.includes(fields.category)) return { error: "Choose a category from the list." };
  if (!fields.city) {
    return { error: "Listings are for businesses in the 757 area, such as Newport News, Hampton, Norfolk, Portsmouth, Chesapeake, Suffolk, Virginia Beach, Williamsburg, and Poquoson." };
  }
  for (const [key, limit] of Object.entries({ ...LIMITS, city: 60 })) {
    if (fields[key] && fields[key].length > limit) return { error: "One of the listing fields is longer than allowed." };
  }
  return { fields };
}
function validatePromo(data) {
  const weeklyPrice = Number(data.weeklyPrice);
  const fields = {
    businessName: clean2(data.businessName),
    websiteUrl: httpsUrl(data.websiteUrl),
    headline: clean2(data.headline),
    details: clean2(data.details),
    contact: clean2(data.contact),
    weeklyPrice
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
    businessName: clean2(data.businessName),
    websiteUrl: httpsUrl(data.websiteUrl),
    note: clean2(data.note),
    contact: clean2(data.contact)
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
async function requireStore(env, jsonResponse2) {
  const store = directoryStore(env);
  if (!store) return { error: jsonResponse2({ ok: false, error: "Directory storage is not configured." }, 503) };
  return { store };
}
async function handleDirectoryApi(request, env, path, helpers) {
  const { jsonResponse: jsonResponse2, readJsonBody: readJsonBody2, requireOwner: requireOwner2, ADMIN_HEADERS: ADMIN_HEADERS2 } = helpers;
  if (path === "/api/directory/listings" && (request.method === "GET" || request.method === "HEAD")) {
    const ready = await requireStore(env, jsonResponse2);
    if (ready.error) return ready.error;
    const url = new URL(request.url);
    const query = clean2(url.searchParams.get("q")).toLowerCase();
    const category = clean2(url.searchParams.get("category"));
    const listings = (await ready.store.listListings()).filter((record) => record.status === "approved" && !record.sample).filter((record) => !category || record.category === category).filter((record) => matchesQuery(record, query)).sort((left, right) => Number(right.featured) - Number(left.featured) || left.businessName.localeCompare(right.businessName)).map(publicListing);
    return jsonResponse2({
      ok: true,
      listings,
      featured: listings.filter((record) => record.featured),
      categories: DIRECTORY_CATEGORIES
    });
  }
  if (path === "/api/directory/listings" && request.method === "POST") {
    const parsed = await readJsonBody2(request);
    if (parsed.error) return jsonResponse2({ ok: false, error: parsed.error }, 400);
    if (honeypotFilled(parsed.data)) return jsonResponse2({ ok: true, received: true }, 200);
    const validated = validateListing(parsed.data);
    if (validated.error) return jsonResponse2({ ok: false, error: validated.error }, 400);
    const ready = await requireStore(env, jsonResponse2);
    if (ready.error) return ready.error;
    if (await ready.store.hitRateLimit(clientBucket(request, "listing"), RATE_LIMIT, RATE_WINDOW_MS)) {
      return jsonResponse2({ ok: false, error: "Too many listing requests. Try again later." }, 429);
    }
    const now = (new Date()).toISOString();
    const record = {
      id: crypto.randomUUID(),
      ...validated.fields,
      featured: false,
      status: "pending",
      sample: false,
      source: "submitted",
      ownerName: "",
      mapsUrl: "",
      createdAt: now,
      updatedAt: now,
      reviewedAt: ""
    };
    await ready.store.putListing(record);
    await linkBusinessSubmission(request, env, ready.store, "listings", record.id);
    return jsonResponse2({ ok: true, id: record.id, status: "pending", received: true }, 201);
  }
  if (path === "/api/directory/rankings" && (request.method === "GET" || request.method === "HEAD")) {
    const rankings = await loadRankings(env);
    return jsonResponse2({ ok: true, ...rankings }, 200, { "Cache-Control": "no-store" });
  }
  if (path === "/api/directory/promos" && (request.method === "GET" || request.method === "HEAD")) {
    const ready = await requireStore(env, jsonResponse2);
    if (ready.error) return ready.error;
    const promos = (await ready.store.listPromos()).filter((record) => promoIsLive(record)).map(publicPromo);
    return jsonResponse2({ ok: true, promos, label: "Sponsored" });
  }
  if (path === "/api/directory/promos" && request.method === "POST") {
    const parsed = await readJsonBody2(request);
    if (parsed.error) return jsonResponse2({ ok: false, error: parsed.error }, 400);
    if (honeypotFilled(parsed.data)) return jsonResponse2({ ok: true, received: true }, 200);
    const validated = validatePromo(parsed.data);
    if (validated.error) return jsonResponse2({ ok: false, error: validated.error }, 400);
    const ready = await requireStore(env, jsonResponse2);
    if (ready.error) return ready.error;
    if (await ready.store.hitRateLimit(clientBucket(request, "promo"), RATE_LIMIT, RATE_WINDOW_MS)) {
      return jsonResponse2({ ok: false, error: "Too many promo requests. Try again later." }, 429);
    }
    const now = (new Date()).toISOString();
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
      reviewedAt: ""
    };
    await ready.store.putPromo(record);
    await linkBusinessSubmission(request, env, ready.store, "promos", record.id);
    return jsonResponse2({ ok: true, id: record.id, status: "pending", received: true }, 201);
  }
  if (path === "/api/directory/featured" && request.method === "POST") {
    const parsed = await readJsonBody2(request);
    if (parsed.error) return jsonResponse2({ ok: false, error: parsed.error }, 400);
    if (honeypotFilled(parsed.data)) return jsonResponse2({ ok: true, received: true }, 200);
    const validated = validateFeatured(parsed.data);
    if (validated.error) return jsonResponse2({ ok: false, error: validated.error }, 400);
    const ready = await requireStore(env, jsonResponse2);
    if (ready.error) return ready.error;
    if (await ready.store.hitRateLimit(clientBucket(request, "featured"), RATE_LIMIT, RATE_WINDOW_MS)) {
      return jsonResponse2({ ok: false, error: "Too many featured requests. Try again later." }, 429);
    }
    const now = (new Date()).toISOString();
    const record = {
      id: crypto.randomUUID(),
      listingId: "",
      ...validated.fields,
      status: "pending",
      createdAt: now,
      updatedAt: now,
      reviewedAt: ""
    };
    await ready.store.putFeaturedRequest(record);
    await linkBusinessSubmission(request, env, ready.store, "featured", record.id);
    return jsonResponse2({ ok: true, id: record.id, status: "pending", received: true }, 201);
  }
  if (path === "/api/directory/admin" && (request.method === "GET" || request.method === "HEAD")) {
    const denied = await requireOwner2(request, env);
    if (denied) return denied;
    const ready = await requireStore(env, (data, status) => jsonResponse2(data, status, ADMIN_HEADERS2));
    if (ready.error) return ready.error;
    const listings = await ready.store.listListings();
    const promos = await ready.store.listPromos();
    const featured = await ready.store.listFeaturedRequests();
    const placesUsage = await readPlacesUsage(env);
    return jsonResponse2({ ok: true, listings, promos, featured, placesUsage }, 200, ADMIN_HEADERS2);
  }
  const review = path.match(/^\/api\/directory\/admin\/(listings|promos|featured)\/([A-Za-z0-9-]+)$/);
  if (review && request.method === "PATCH") {
    const denied = await requireOwner2(request, env);
    if (denied) return denied;
    const parsed = await readJsonBody2(request);
    if (parsed.error) return jsonResponse2({ ok: false, error: parsed.error }, 400, ADMIN_HEADERS2);
    const ready = await requireStore(env, (data, status2) => jsonResponse2(data, status2, ADMIN_HEADERS2));
    if (ready.error) return ready.error;
    const kind = review[1];
    const id = review[2];
    const status = clean2(parsed.data.status);
    if (!["approved", "hidden", "rejected", "pending"].includes(status)) {
      return jsonResponse2({ ok: false, error: "Choose approve, hide, or reject." }, 400, ADMIN_HEADERS2);
    }
    const now = (new Date()).toISOString();
    if (kind === "listings") {
      const record2 = await ready.store.getListing(id);
      if (!record2) return jsonResponse2({ ok: false, error: "Listing not found." }, 404, ADMIN_HEADERS2);
      record2.status = status;
      record2.featured = parsed.data.featured === true ? true : parsed.data.featured === false ? false : record2.featured;
      record2.updatedAt = now;
      record2.reviewedAt = now;
      await ready.store.putListing(record2);
      return jsonResponse2({ ok: true, listing: record2 }, 200, ADMIN_HEADERS2);
    }
    if (kind === "promos") {
      const record2 = await ready.store.getPromo(id);
      if (!record2) return jsonResponse2({ ok: false, error: "Promo request not found." }, 404, ADMIN_HEADERS2);
      record2.status = status;
      record2.updatedAt = now;
      record2.reviewedAt = now;
      if (status === "approved") {
        const start = new Date();
        const end = new Date(start.getTime() + 7 * 24 * 60 * 60 * 1e3);
        record2.startsAt = start.toISOString();
        record2.endsAt = end.toISOString();
      }
      await ready.store.putPromo(record2);
      return jsonResponse2({ ok: true, promo: record2 }, 200, ADMIN_HEADERS2);
    }
    const record = await ready.store.getFeaturedRequest(id);
    if (!record) return jsonResponse2({ ok: false, error: "Featured request not found." }, 404, ADMIN_HEADERS2);
    record.status = status;
    record.updatedAt = now;
    record.reviewedAt = now;
    await ready.store.putFeaturedRequest(record);
    const listings = await ready.store.listListings();
    const match = listings.find(
      (listing) => listing.websiteUrl === record.websiteUrl || listing.businessName === record.businessName
    );
    if (status === "approved" && match) {
      match.featured = true;
      match.status = match.status === "pending" ? "approved" : match.status;
      match.updatedAt = now;
      await ready.store.putListing(match);
    } else if ((status === "hidden" || status === "rejected") && match?.featured) {
      const others = (await ready.store.listFeaturedRequests()).some(
        (item) => item.id !== record.id && item.status === "approved" && (item.websiteUrl === match.websiteUrl || item.businessName === match.businessName)
      );
      if (!others) {
        match.featured = false;
        match.updatedAt = now;
        await ready.store.putListing(match);
      }
    }
    return jsonResponse2({ ok: true, featured: record }, 200, ADMIN_HEADERS2);
  }
  return null;
}
function directoryAdminPage({ signedIn, shell }) {
  if (!signedIn) {
    return shell({
      title: "Owner sign-in \xB7 naser.trade",
      current: "directory",
      body: `
    <section class="admin-login panel">
      <p class="kicker">Naser LLC \xB7 Private</p>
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
      scriptSrc: "/js/admin-directory.js"
    });
  }
  return shell({
    title: "Directory review \xB7 naser.trade",
    current: "directory",
    body: `
    <section class="admin-dashboard">
      <div class="admin-heading">
        <div>
          <p class="kicker">Naser LLC \xB7 Private</p>
          <h1>Directory review</h1>
          <p class="lead">Approve free listings, sponsored weekly promos, and featured-spot requests. Rankings stay based on Google Maps reviews only.</p>
        </div>
        <button type="button" class="ghost" id="admin-logout">Sign out</button>
      </div>
      <p class="warn" id="admin-error" hidden></p>
      <p class="lead" id="places-usage">Google Places requests this month: loading\u2026</p>
      <h2>Listing submissions</h2>
      <div class="request-list" id="listing-queue"></div>
      <h2>Sponsored promo requests</h2>
      <div class="request-list" id="promo-queue"></div>
      <h2>Featured spot requests</h2>
      <div class="request-list" id="featured-queue"></div>
    </section>`,
    scriptSrc: "/js/admin-directory.js"
  });
}
var HTML_ROUTES = {
  "/": "/index.html",
  "/website": "/website.html",
  "/directory": "/directory.html",
  "/directory/list": "/directory-list.html",
  "/directory/promote": "/directory-promote.html",
  "/directory/featured": "/directory-featured.html",
  "/terms": "/terms.html",
  "/privacy": "/privacy.html",
  "/disclaimer": "/disclaimer.html"
};
var CONTENT_TYPES = {
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".html": "text/html; charset=utf-8"
};
var SECURITY_HEADERS = {
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "X-Frame-Options": "DENY",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
  "Content-Security-Policy": "default-src 'self'; img-src 'self' data: blob:; style-src 'self'; script-src 'self'; connect-src 'self'; font-src 'self'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'"
};
var ADMIN_HEADERS = {
  "X-Robots-Tag": "noindex, nofollow",
  "Cache-Control": "no-store"
};
var QUOTE_LIMITS = {
  businessName: 80,
  businessType: 80,
  needs: 600,
  preferredContact: 80
};
var QUOTE_STATUSES = new Set(["new", "contacted", "done"]);
var QUOTE_KEY_PREFIX = "quote:";
var QUOTE_INDEX_KEY = "quotes:index";
var SESSION_COOKIE = "naser_owner_session";
var SESSION_TTL_MS = 12 * 60 * 60 * 1e3;
var MAX_JSON_BYTES = 8192;
var HONEYPOT_FIELDS2 = ["companyWebsite", "website", "hp"];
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
    headers
  });
}
function jsonResponse(data, status = 200, extra = {}) {
  return withHeaders(
    new Response(JSON.stringify(data), {
      status,
      headers: { "Content-Type": "application/json; charset=utf-8" }
    }),
    extra,
    status
  );
}
function htmlResponse(html, status = 200, extra = {}) {
  return withHeaders(
    new Response(html, {
      status,
      headers: { "Content-Type": "text/html; charset=utf-8" }
    }),
    extra,
    status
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
var CLEAN_DIRECTORY_PATHS = {
  "/directory.html": "/directory",
  "/directory/list.html": "/directory/list",
  "/directory/promote.html": "/directory/promote",
  "/directory/featured.html": "/directory/featured"
};
function canonicalRedirect(url) {
  const host = url.hostname.toLowerCase();
  const directoryClean = CLEAN_DIRECTORY_PATHS[url.pathname] || (url.pathname.length > 1 && url.pathname.endsWith("/") && HTML_ROUTES[url.pathname.replace(/\/+$/, "")] && url.pathname.startsWith("/directory") ? url.pathname.replace(/\/+$/, "") : "");
  if (host === "www.naser.trade" || directoryClean) {
    const next = new URL(url);
    next.protocol = "https:";
    if (host === "www.naser.trade") next.hostname = "naser.trade";
    if (directoryClean) next.pathname = directoryClean;
    if (host === "www.naser.trade" && url.pathname === "/auth/google/callback") {
      return new Response(null, {
        status: 302,
        headers: {
          Location: next.toString(),
          "Cache-Control": "no-store",
          "Referrer-Policy": "no-referrer"
        }
      });
    }
    return Response.redirect(next.toString(), 301);
  }
  return null;
}
function clean3(value) {
  return String(value || "").trim();
}
function quoteStore(env) {
  return env && env.QUOTE_REQUESTS && typeof env.QUOTE_REQUESTS.get === "function" ? env.QUOTE_REQUESTS : null;
}
function bytesToBase64Url2(bytes) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
}
function base64UrlToBytes2(value) {
  const padded = value.replaceAll("-", "+").replaceAll("_", "/") + "===".slice((value.length + 3) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return bytes;
}
async function sha256Bytes(text) {
  return new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text)));
}
function timingSafeEqualBytes2(left, right) {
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
  return timingSafeEqualBytes2(left, right);
}
async function sessionKey(env) {
  const material = clean3(env.SESSION_SECRET) || clean3(env.ADMIN_PASSWORD);
  if (!material) return null;
  const raw = await sha256Bytes(`naser-owner-session:${material}`);
  return crypto.subtle.importKey("raw", raw, { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);
}
async function signSession(env, expiresAt) {
  const key = await sessionKey(env);
  if (!key) return "";
  const payload = `v1.${expiresAt}`;
  const signature = new Uint8Array(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(payload)));
  return `${payload}.${bytesToBase64Url2(signature)}`;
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
      base64UrlToBytes2(parts[2]),
      new TextEncoder().encode(`v1.${parts[1]}`)
    );
  } catch {
    return false;
  }
}
function readCookie2(request, name) {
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
  if (!clean3(env.ADMIN_PASSWORD)) return false;
  return sessionIsValid(env, readCookie2(request, SESSION_COOKIE));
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
function honeypotFilled2(data) {
  return HONEYPOT_FIELDS2.some((field) => clean3(data[field]));
}
function validateQuoteFields(data) {
  const fields = {
    businessName: clean3(data.businessName || data.business),
    businessType: clean3(data.businessType || data.typeArea),
    needs: clean3(data.needs || data.need),
    preferredContact: clean3(data.preferredContact || data.contact)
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
    cursor = page.list_complete === false ? page.cursor : void 0;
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
    if (counts[record.status] !== void 0) counts[record.status] += 1;
  }
  return counts;
}
function sourceMetadata(request, data) {
  const url = new URL(request.url);
  return {
    path: "/website",
    origin: clean3(data.source) || "naser.trade/website",
    host: url.hostname,
    userAgent: clean3(request.headers.get("user-agent")).slice(0, 180)
  };
}
async function handleQuoteSubmit(request, env) {
  const parsed = await readJsonBody(request);
  if (parsed.error) return jsonResponse({ ok: false, error: parsed.error }, 400);
  if (honeypotFilled2(parsed.data)) {
    return jsonResponse({ ok: true, received: true }, 200);
  }
  const validated = validateQuoteFields(parsed.data);
  if (validated.error) return jsonResponse({ ok: false, error: validated.error }, 400);
  const store = quoteStore(env);
  if (!store) {
    return jsonResponse({ ok: false, error: "Quote request storage is not configured." }, 503);
  }
  const id = crypto.randomUUID();
  const record = {
    id,
    createdAt: (new Date()).toISOString(),
    businessName: validated.fields.businessName,
    businessType: validated.fields.businessType,
    needs: validated.fields.needs,
    preferredContact: validated.fields.preferredContact,
    status: "new",
    source: sourceMetadata(request, parsed.data)
  };
  await store.put(`${QUOTE_KEY_PREFIX}${id}`, JSON.stringify(record));
  const index = await readQuoteIndex(store);
  await writeQuoteIndex(store, [id, ...index.filter((existing) => existing !== id)]);
  return jsonResponse({ ok: true, id, received: true }, 201);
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
  const status = clean3(parsed.data.status);
  if (!QUOTE_STATUSES.has(status)) {
    return jsonResponse({ ok: false, error: "Choose New, Contacted, or Done." }, 400, ADMIN_HEADERS);
  }
  const key = `${QUOTE_KEY_PREFIX}${id}`;
  const record = await store.get(key, "json");
  if (!record) return jsonResponse({ ok: false, error: "Quote request not found." }, 404, ADMIN_HEADERS);
  record.status = status;
  record.updatedAt = (new Date()).toISOString();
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
  if (!clean3(env.ADMIN_PASSWORD)) {
    return jsonResponse({ ok: false, error: "Owner sign-in is not configured." }, 503, ADMIN_HEADERS);
  }
  const parsed = await readJsonBody(request);
  if (parsed.error) return jsonResponse({ ok: false, error: "Enter the owner password." }, 400, ADMIN_HEADERS);
  const password = String(parsed.data.password || "");
  if (!await secretsMatch(password, env.ADMIN_PASSWORD)) {
    return jsonResponse({ ok: false, error: "That password did not match." }, 401, ADMIN_HEADERS);
  }
  const expiresAt = Date.now() + SESSION_TTL_MS;
  const token = await signSession(env, expiresAt);
  return jsonResponse(
    { ok: true },
    200,
    { ...ADMIN_HEADERS, "Set-Cookie": cookieHeader(request, token, Math.floor(SESSION_TTL_MS / 1e3)) }
  );
}
function handleAdminLogout(request) {
  return jsonResponse(
    { ok: true },
    200,
    { ...ADMIN_HEADERS, "Set-Cookie": cookieHeader(request, "", 0) }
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
      <a class="brand" href="/"><img src="/favicon.svg" alt=""> naser.trade <span>\xB7 Naser LLC</span></a>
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
        <strong>naser.trade \xB7 Built by Naser LLC</strong>
        <div class="footer-contact">Naser LLC \xB7 <a href="tel:{{SUPPORT_PHONE}}">{{SUPPORT_PHONE}}</a></div>
        <div>Private owner requests for Naser LLC</div>
      </div>
    </div>
  </footer>
  ${script ? `<script type="module" src="${scriptSrc}"><\/script>` : ""}
</body>
</html>`;
}
function adminLoginPage() {
  return adminPageShell({
    title: "Owner sign-in \xB7 naser.trade",
    body: `
    <section class="admin-login panel">
      <p class="kicker">Naser LLC \xB7 Private</p>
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
    </section>`
  });
}
function adminDashboardPage() {
  return adminPageShell({
    title: "Owner requests \xB7 naser.trade",
    body: `
    <section class="admin-dashboard">
      <div class="admin-heading">
        <div>
          <p class="kicker">Naser LLC \xB7 Private</p>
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
    </section>`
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
      ADMIN_HEADERS
    });
  }
  if (path.startsWith("/api/")) {
    return jsonResponse({ ok: false, error: "Not Found" }, 404);
  }
  return null;
}
var index_default = {
  async fetch(request, env) {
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
        shell: adminPageShell
      });
      if (request.method === "HEAD") {
        return withHeaders(new Response(null, { status: 200, headers: { "Content-Type": "text/html; charset=utf-8" } }), { ...ADMIN_HEADERS, ...previewNoIndex });
      }
      return htmlResponse(html, 200, { ...ADMIN_HEADERS, ...previewNoIndex });
    }
    if (path === "/business" || path.startsWith("/auth/google") || path.startsWith("/auth/apple") || path.startsWith("/api/business/")) {
      const businessResponse = await handleBusinessRoutes(request, env, path, { jsonResponse, readJsonBody, htmlResponse });
      if (businessResponse) return withHeaders(businessResponse, previewNoIndex);
    }
    if (path.startsWith("/api/")) {
      const apiResponse = await handleApi(request, env, path);
      if (apiResponse) return apiResponse;
    }
    if (request.method !== "GET" && request.method !== "HEAD") {
      return withHeaders(new Response("Method Not Allowed", { status: 405 }));
    }
    if (HTML_ROUTES[path]) {
      const asset2 = await serveAsset(env, request, HTML_ROUTES[path]);
      if (asset2.status === 404) {
        return withHeaders(new Response("Not Found", { status: 404 }));
      }
      return withHeaders(asset2, {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "public, max-age=60",
        ...previewNoIndex
      });
    }
    const asset = await env.ASSETS.fetch(request);
    if (asset.status !== 404) {
      const cache = path.startsWith("/config/") ? "public, max-age=30" : "public, max-age=300";
      const type = contentTypeFor(path);
      return withHeaders(asset, type ? { "Content-Type": type, "Cache-Control": cache } : { "Cache-Control": cache });
    }
    const notFound = await serveAsset(env, request, "/404.html");
    if (notFound.status !== 404) {
      return withHeaders(
        notFound,
        {
          "Content-Type": "text/html; charset=utf-8",
          "Cache-Control": "no-store"
        },
        404
      );
    }
    return withHeaders(new Response("Not Found", { status: 404 }));
  }
};
var WEBSITE_HTML = '<!doctype html>\n<html lang="en">\n<head>\n  <meta charset="utf-8">\n  <meta name="viewport" content="width=device-width, initial-scale=1">\n  <title>Get Your Own Website \xB7 naser.trade by Naser LLC</title>\n  <meta name="description" content="Naser LLC builds custom mobile-friendly websites for Newport News and Hampton Roads businesses. Request a free custom quote for hours, services, and contact setup.">\n  <meta name="robots" content="index,follow,max-image-preview:large">\n  <link rel="canonical" href="https://naser.trade/website">\n  <meta property="og:type" content="website">\n  <meta property="og:site_name" content="naser.trade">\n  <meta property="og:title" content="Get Your Own Website \xB7 naser.trade by Naser LLC">\n  <meta property="og:description" content="Custom small-business websites for Newport News and Hampton Roads, managed by Naser LLC. Request a free custom quote.">\n  <meta property="og:url" content="https://naser.trade/website">\n  <meta property="og:image" content="https://naser.trade/og.png">\n  <meta property="og:image:alt" content="Get Your Own Website from Naser LLC">\n  <meta name="twitter:card" content="summary_large_image">\n  <meta name="twitter:title" content="Get Your Own Website \xB7 naser.trade by Naser LLC">\n  <meta name="twitter:description" content="Custom small-business websites for Newport News and Hampton Roads, managed by Naser LLC.">\n  <meta name="twitter:image" content="https://naser.trade/og.png">\n  <meta name="theme-color" content="#faf9f6">\n  <link rel="icon" href="/favicon.svg" type="image/svg+xml">\n  <link rel="stylesheet" href="/styles.css?v=mxxbkjp9">\n</head>\n<body>\n  <a class="skip" href="#main">Skip to content</a>\n  <header class="topbar">\n    <div class="wrap header-row">\n      <a class="brand" href="/"><img src="/favicon.svg" alt=""> naser.trade <span>\xB7 Naser LLC</span></a>\n      <nav aria-label="Main">\n        <a href="/">Promo cards</a>\n        <a href="/directory">Directory</a>\n        <a href="/website" aria-current="page">Websites</a>\n      </nav>\n    </div>\n  </header>\n\n  <main id="main" class="wrap">\n    <section class="hero reveal" id="hero">\n      <p class="kicker">Naser LLC \xB7 Newport News / Hampton Roads</p>\n      <h1>Get Your Own Website</h1>\n      <p class="lead">Naser LLC builds a custom mobile-friendly site with your hours, services, and contact details. Request a free custom quote.</p>\n      <div class="hero-actions">\n        <a class="primary" href="#quote">Request a Custom Website Quote</a>\n        <a class="ghost" href="/">Make a Free Promo Card</a>\n      </div>\n    </section>\n\n    <section class="service-grid reveal reveal-2" id="included">\n      <article>\n        <h2>Custom and mobile-friendly</h2>\n        <p>The site is built around your business, not a generic template dump. It is laid out so a neighbor can read it on a phone between errands.</p>\n      </article>\n      <article>\n        <h2>Hours, services, and contact</h2>\n        <p>Naser LLC sets up the practical pages a local business actually uses: what you offer, when you are open, and how customers reach you.</p>\n      </article>\n      <article>\n        <h2>Fast turnaround, optional updates</h2>\n        <p>Most local sites can move quickly once the quote is clear. Ongoing updates are optional and stay managed by Naser LLC.</p>\n      </article>\n    </section>\n\n    <section class="quote-layout reveal reveal-3" id="quote">\n      <form class="quote-panel" id="website-form">\n        <div id="quote-form-panel">\n          <h2>Request a Custom Website Quote</h2>\n          <p class="fine">Tell Naser LLC about the business. If you already filled in the Post Card Studio, those details are copied here.</p>\n          <p class="lead" id="prefill-note" hidden>Studio details were copied into this form. Edit anything that should change.</p>\n          <div class="fields">\n            <label>Business name\n              <input id="website-business" name="businessName" maxlength="80" placeholder="Your business here" autocomplete="organization" required>\n            </label>\n            <label>Business type / area\n              <input id="website-type" name="businessType" maxlength="80" placeholder="Shop, service, or neighborhood" required>\n            </label>\n            <label>What they need\n              <textarea id="website-need" name="needs" maxlength="600" placeholder="Hours, services, contact page, or other needs" required></textarea>\n            </label>\n            <label>Preferred contact\n              <input id="website-contact" name="preferredContact" maxlength="80" placeholder="Phone, email, or Instagram handle" required>\n            </label>\n            <label class="hp-field" aria-hidden="true">Company website\n              <input id="website-company-site" name="companyWebsite" tabindex="-1" autocomplete="off">\n            </label>\n          </div>\n          <div class="hero-actions">\n            <button type="submit" class="primary" id="quote-submit">Send Quote Request</button>\n          </div>\n          <p class="warn" id="quote-warning" hidden></p>\n        </div>\n        <div class="confirm-card" id="quote-result" hidden>\n          <h2>Quote request received</h2>\n          <p class="quote-note" id="quote-status"></p>\n          <div class="hero-actions">\n            <button type="button" class="primary" id="quote-again">Send another request</button>\n          </div>\n        </div>\n      </form>\n\n      <div class="preview-panel">\n        <div class="panel">\n          <h2>What happens next</h2>\n          <p class="lead">Naser LLC reviews the request and replies with a free custom quote for this business. Pricing depends on the pages, setup, and whether you want ongoing updates.</p>\n        </div>\n      </div>\n    </section>\n  </main>\n\n  <footer class="footer">\n    <div class="wrap footer-row">\n      <div>\n        <strong>naser.trade \xB7 Built by Naser LLC</strong>\n        <div class="footer-contact">Naser LLC \xB7 <a href="tel:{{SUPPORT_PHONE}}">{{SUPPORT_PHONE}}</a></div>\n        <div>Newport News, Virginia \xB7 Promo cards and local business websites</div>\n        <div>Not a brokerage or trading platform.</div>\n      </div>\n      <nav aria-label="Legal">\n        <a href="/">Studio</a>\n        <a href="/terms">Terms</a>\n        <a href="/privacy">Privacy</a>\n        <a href="/disclaimer">Disclaimer</a>\n      </nav>\n    </div>\n  </footer>\n\n  <script type="module" src="/js/website.js?v=mxxbkjp9"><\/script>\n</body>\n</html>\n';
var WEBSITE_JS = 'import {\n  STUDIO_DRAFT_KEY,\n  WEBSITE_PREFILL_KEY,\n  hasPrefillValues,\n  isStaleSampleDraft,\n  mergePrefill,\n  missingInquiryFields,\n  prefillFromStudio,\n  readPrefillFromSearch,\n} from "./inquiry.js";\n\nconst $ = (id) => document.getElementById(id);\n\nfunction readStorage(key) {\n  try {\n    const saved = JSON.parse(localStorage.getItem(key) || "null");\n    if (!saved || typeof saved !== "object") return null;\n    if (isStaleSampleDraft(saved)) {\n      localStorage.removeItem(key);\n      return null;\n    }\n    return saved;\n  } catch {\n    return null;\n  }\n}\n\nfunction readForm() {\n  return {\n    business: $("website-business").value.trim(),\n    typeArea: $("website-type").value.trim(),\n    need: $("website-need").value.trim(),\n    contact: $("website-contact").value.trim(),\n    companyWebsite: $("website-company-site")?.value.trim() || "",\n  };\n}\n\nfunction applyPrefill(prefill) {\n  if (prefill.business) $("website-business").value = prefill.business;\n  if (prefill.typeArea) $("website-type").value = prefill.typeArea;\n  if (prefill.need) $("website-need").value = prefill.need;\n  if (prefill.contact) $("website-contact").value = prefill.contact;\n  $("prefill-note").hidden = !hasPrefillValues(prefill);\n}\n\nfunction showWarning(message) {\n  $("quote-warning").hidden = !message;\n  $("quote-warning").textContent = message || "";\n}\n\nfunction showConfirmation(contact) {\n  $("quote-form-panel").hidden = true;\n  $("quote-result").hidden = false;\n  $("quote-status").textContent =\n    `Quote request received \u2014 Naser LLC will review your details and reach out via ${contact}.`;\n}\n\nfunction showFormAgain() {\n  $("quote-result").hidden = true;\n  $("quote-form-panel").hidden = false;\n  $("website-form").reset();\n  $("prefill-note").hidden = true;\n  showWarning("");\n  $("website-business").focus();\n}\n\nasync function submitInquiry(fields) {\n  const response = await fetch("/api/quote-requests", {\n    method: "POST",\n    headers: { "Content-Type": "application/json", Accept: "application/json" },\n    body: JSON.stringify({\n      businessName: fields.business,\n      businessType: fields.typeArea,\n      needs: fields.need,\n      preferredContact: fields.contact,\n      companyWebsite: fields.companyWebsite,\n      source: "naser.trade/website",\n    }),\n  });\n  const payload = await response.json().catch(() => ({}));\n  if (!response.ok || payload.ok === false) {\n    throw new Error(payload.error || "The quote request could not be sent. Try again in a moment.");\n  }\n}\n\nasync function boot() {\n  const searchPrefill = readPrefillFromSearch(location.search);\n  const storedPrefill = readStorage(WEBSITE_PREFILL_KEY);\n  const studioDraft = readStorage(STUDIO_DRAFT_KEY);\n  const draftPrefill = studioDraft ? prefillFromStudio(studioDraft) : null;\n  const prefill = mergePrefill(searchPrefill, storedPrefill, draftPrefill);\n  applyPrefill(prefill);\n\n  $("website-form").addEventListener("submit", async (event) => {\n    event.preventDefault();\n    const fields = readForm();\n    const missing = missingInquiryFields(fields);\n    if (missing.length) {\n      showWarning(`Add ${missing.join(", ")} before sending a quote request.`);\n      return;\n    }\n    showWarning("");\n    localStorage.setItem(\n      WEBSITE_PREFILL_KEY,\n      JSON.stringify({\n        business: fields.business,\n        typeArea: fields.typeArea,\n        need: fields.need,\n        contact: fields.contact,\n      }),\n    );\n    const button = $("quote-submit");\n    button.disabled = true;\n    try {\n      await submitInquiry(fields);\n      showConfirmation(fields.contact);\n    } catch (error) {\n      showWarning(error.message || "The quote request could not be sent. Try again in a moment.");\n    } finally {\n      button.disabled = false;\n    }\n  });\n\n  $("quote-again").addEventListener("click", () => {\n    showFormAgain();\n  });\n}\n\nboot();\n';
var INQUIRY_JS = 'export const STUDIO_DRAFT_KEY = "naserTradeDraft";\nexport const WEBSITE_PREFILL_KEY = "naserTradeWebsitePrefill";\n\nconst KIND_LABELS = {\n  food: "Food",\n  service: "Home service",\n  shop: "Shop",\n  hustle: "Side hustle",\n  event: "Event",\n};\n\nfunction clean(value) {\n  return String(value || "").trim();\n}\n\nexport function isStaleSampleDraft(saved) {\n  if (!saved || typeof saved !== "object") return false;\n  const blob = JSON.stringify(saved);\n  return /Hilton Village Bakery|Saturday cinnamon rolls/i.test(blob);\n}\n\nexport function kindLabel(kind) {\n  return KIND_LABELS[kind] || clean(kind) || "";\n}\n\nexport function prefillFromStudio(state = {}) {\n  const business = clean(state.business);\n  const kind = clean(state.kind);\n  const neighborhood = clean(state.neighborhood);\n  const headline = clean(state.headline);\n  const details = clean(state.details);\n  const hours = clean(state.hours);\n  const reach = clean(state.reach);\n  const price = clean(state.price);\n  const typeBits = [kindLabel(kind), neighborhood].filter(Boolean);\n  const needBits = [\n    headline,\n    details,\n    hours ? `Hours: ${hours}` : "",\n    price ? `Price or deal: ${price}` : "",\n    reach ? `Customers reach them at: ${reach}` : "",\n  ].filter(Boolean);\n\n  return {\n    business,\n    kind,\n    neighborhood,\n    typeArea: typeBits.join(" \xB7 "),\n    need: needBits.join("\\n"),\n    contact: reach,\n    hours,\n    reach,\n    headline,\n    details,\n    price,\n  };\n}\n\nexport function readPrefillFromSearch(search = "") {\n  const params = new URLSearchParams(search.startsWith("?") ? search.slice(1) : search);\n  const state = {\n    business: params.get("business") || "",\n    kind: params.get("kind") || "",\n    neighborhood: params.get("neighborhood") || params.get("area") || "",\n    headline: params.get("headline") || "",\n    details: params.get("details") || "",\n    hours: params.get("hours") || "",\n    reach: params.get("reach") || params.get("contact") || "",\n    price: params.get("price") || "",\n  };\n  const prefill = prefillFromStudio(state);\n  if (params.get("type")) prefill.typeArea = clean(params.get("type"));\n  if (params.get("need")) prefill.need = clean(params.get("need"));\n  return prefill;\n}\n\nexport function hasPrefillValues(prefill = {}) {\n  return Boolean(\n    clean(prefill.business) ||\n      clean(prefill.typeArea) ||\n      clean(prefill.need) ||\n      clean(prefill.contact) ||\n      clean(prefill.neighborhood) ||\n      clean(prefill.hours),\n  );\n}\n\nexport function mergePrefill(...sources) {\n  const merged = {\n    business: "",\n    kind: "",\n    neighborhood: "",\n    typeArea: "",\n    need: "",\n    contact: "",\n    hours: "",\n    reach: "",\n    headline: "",\n    details: "",\n    price: "",\n  };\n  for (const source of sources) {\n    if (!source || typeof source !== "object") continue;\n    for (const key of Object.keys(merged)) {\n      const value = clean(source[key]);\n      if (value && !merged[key]) merged[key] = value;\n    }\n  }\n  if (!merged.typeArea) {\n    merged.typeArea = [kindLabel(merged.kind), merged.neighborhood].filter(Boolean).join(" \xB7 ");\n  }\n  return merged;\n}\n\nexport function websiteHref(state = {}, path = "/website") {\n  const prefill = prefillFromStudio(state);\n  const url = new URL(path, "https://naser.trade");\n  const pairs = {\n    business: prefill.business,\n    kind: prefill.kind,\n    neighborhood: prefill.neighborhood,\n    headline: prefill.headline,\n    details: prefill.details,\n    hours: prefill.hours,\n    reach: prefill.reach,\n    price: prefill.price,\n    type: prefill.typeArea,\n    need: prefill.need,\n    contact: prefill.contact,\n  };\n  for (const [key, value] of Object.entries(pairs)) {\n    if (value) url.searchParams.set(key, value);\n  }\n  return `${url.pathname}${url.search}`;\n}\n\nexport function inquiryConfig(monetization = {}) {\n  const service = monetization.websiteService || {};\n  const inquiry = monetization.websiteInquiry || service.inquiry || {};\n  return {\n    enabled: service.enabled !== false,\n    endpoint: clean(inquiry.endpoint),\n    contactEmail: clean(inquiry.contactEmail),\n  };\n}\n\nexport function buildQuoteSummary(fields = {}) {\n  const business = clean(fields.business) || "Not given";\n  const typeArea = clean(fields.typeArea) || "Not given";\n  const need = clean(fields.need) || "Not given";\n  const contact = clean(fields.contact) || "Not given";\n  return [\n    "Naser LLC website quote request",\n    "naser.trade \xB7 Newport News / Hampton Roads",\n    "",\n    `Business name: ${business}`,\n    `Business type / area: ${typeArea}`,\n    `What they need: ${need}`,\n    `Preferred contact: ${contact}`,\n    "",\n    "Please send a free custom quote tailored to this business.",\n  ].join("\\n");\n}\n\nexport function missingInquiryFields(fields = {}) {\n  const missing = [];\n  if (!clean(fields.business)) missing.push("business name");\n  if (!clean(fields.typeArea)) missing.push("business type or area");\n  if (!clean(fields.need)) missing.push("what they need");\n  if (!clean(fields.contact)) missing.push("preferred contact");\n  return missing;\n}\n';
var BUSINESS_JS = 'const $ = (id) => document.getElementById(id);\n\nconst STATUS_LABELS = {\n  pending: "Waiting for Naser LLC review",\n  approved: "Approved",\n  hidden: "Withdrawn or hidden",\n  rejected: "Not approved",\n};\n\nconst ERRORS = {\n  cancelled: "Sign-in was cancelled. You can try again.",\n  google: "Google sign-in did not finish. Please try again.",\n  apple: "Apple sign-in did not finish. Please try again.",\n  "google-unavailable": "Google sign-in is not available yet.",\n  "apple-unavailable": "Apple sign-in is not available yet.",\n  storage: "Business accounts are not available right now. Please try again later.",\n  session: "Business accounts are not available right now. Please try again later.",\n};\n\nconst CATEGORIES = ["Food & Drink", "Shops & Retail", "Home Services", "Health & Beauty", "Auto", "Other"];\n\nfunction show(id, message) {\n  const node = $(id);\n  if (!node) return;\n  node.hidden = !message;\n  node.textContent = message || "";\n}\n\nasync function api(path, options = {}) {\n  const response = await fetch(path, {\n    credentials: "same-origin",\n    ...options,\n    headers: { Accept: "application/json", ...(options.body ? { "Content-Type": "application/json" } : {}) },\n  });\n  const payload = await response.json().catch(() => ({}));\n  return { response, payload };\n}\n\nfunction el(tag, props = {}, children = []) {\n  const node = document.createElement(tag);\n  for (const [key, value] of Object.entries(props)) {\n    if (key === "text") node.textContent = value;\n    else node.setAttribute(key, value);\n  }\n  for (const child of children) node.append(child);\n  return node;\n}\n\nfunction field(labelText, input) {\n  const label = el("label", { text: labelText });\n  label.append(input);\n  return label;\n}\n\nfunction input(value, attrs = {}) {\n  const node = el("input", attrs);\n  node.value = value || "";\n  return node;\n}\n\nfunction editForm(kind, record) {\n  const form = el("form", { class: "fields business-edit" });\n  const fields = {};\n  fields.businessName = input(record.businessName, { maxlength: "80", required: "" });\n  form.append(field("Business name", fields.businessName));\n  fields.websiteUrl = input(record.websiteUrl, { type: "url", maxlength: "300", required: "" });\n  form.append(field("Business website", fields.websiteUrl));\n  if (kind === "listings") {\n    const select = el("select", { required: "" });\n    for (const category of CATEGORIES) {\n      const option = el("option", { text: category });\n      option.selected = category === record.category;\n      select.append(option);\n    }\n    fields.category = select;\n    form.append(field("Category", select));\n    fields.city = input(record.city, { maxlength: "60", required: "" });\n    form.append(field("City in the 757 area", fields.city));\n    fields.neighborhood = input(record.neighborhood, { maxlength: "60" });\n    form.append(field("Neighborhood", fields.neighborhood));\n    fields.description = el("textarea", { maxlength: "400" });\n    fields.description.value = record.description || "";\n    form.append(field("Short description", fields.description));\n  }\n  if (kind === "promos") {\n    fields.headline = input(record.headline, { maxlength: "80", required: "" });\n    form.append(field("Promo headline", fields.headline));\n    fields.details = el("textarea", { maxlength: "280" });\n    fields.details.value = record.details || "";\n    form.append(field("Promo details", fields.details));\n    const price = el("select", {});\n    for (const value of [10, 20]) {\n      const option = el("option", { value: String(value), text: "$" + value + " weekly" });\n      option.selected = Number(record.weeklyPrice) === value;\n      price.append(option);\n    }\n    fields.weeklyPrice = price;\n    form.append(field("Weekly promo", price));\n  }\n  if (kind === "featured") {\n    fields.note = el("textarea", { maxlength: "280" });\n    fields.note.value = record.note || "";\n    form.append(field("Note for Naser LLC", fields.note));\n  }\n  fields.contact = input(record.contact, { maxlength: "80", required: "" });\n  form.append(field("Contact for Naser LLC", fields.contact));\n  const actions = el("div", { class: "hero-actions" });\n  actions.append(el("button", { type: "submit", class: "primary", text: "Save and send for review" }));\n  const cancel = el("button", { type: "button", class: "ghost", text: "Cancel" });\n  cancel.addEventListener("click", () => form.remove());\n  actions.append(cancel);\n  form.append(actions);\n  form.addEventListener("submit", async (event) => {\n    event.preventDefault();\n    show("business-save-error", "");\n    const body = {};\n    for (const [key, node] of Object.entries(fields)) body[key] = key === "weeklyPrice" ? Number(node.value) : node.value;\n    const { response, payload } = await api("/api/business/" + kind + "/" + encodeURIComponent(record.id), {\n      method: "PATCH",\n      body: JSON.stringify(body),\n    });\n    if (!response.ok || payload.ok === false) {\n      show("business-save-error", payload.error || "The change could not be saved.");\n      return;\n    }\n    await loadAccount();\n  });\n  return form;\n}\n\nfunction recordCard(kind, record) {\n  const card = el("article", { class: "panel business-record" });\n  card.append(el("h3", { text: record.businessName }));\n  card.append(el("p", { class: "fine", text: "Status: " + (STATUS_LABELS[record.status] || record.status) }));\n  if (kind === "promos") card.append(el("p", { text: record.headline }));\n  if (kind === "listings" && record.description) card.append(el("p", { text: record.description }));\n  if (kind === "featured" && record.note) card.append(el("p", { text: record.note }));\n  if (record.status !== "hidden") {\n    const actions = el("div", { class: "hero-actions" });\n    const edit = el("button", { type: "button", class: "ghost", text: "Edit" });\n    edit.addEventListener("click", () => {\n      if (card.querySelector("form")) return;\n      card.append(editForm(kind, record));\n    });\n    const withdraw = el("button", { type: "button", class: "ghost", text: "Withdraw" });\n    withdraw.addEventListener("click", async () => {\n      show("business-save-error", "");\n      const { response, payload } = await api("/api/business/" + kind + "/" + encodeURIComponent(record.id), {\n        method: "PATCH",\n        body: JSON.stringify({ withdraw: true }),\n      });\n      if (!response.ok || payload.ok === false) {\n        show("business-save-error", payload.error || "The request could not be withdrawn.");\n        return;\n      }\n      await loadAccount();\n    });\n    actions.append(edit, withdraw);\n    card.append(actions);\n  }\n  return card;\n}\n\nfunction fillList(id, kind, records) {\n  const node = $(id);\n  node.replaceChildren();\n  if (!records.length) {\n    node.append(el("p", { class: "fine", text: "None yet." }));\n    return;\n  }\n  for (const record of records) node.append(recordCard(kind, record));\n}\n\nfunction signInButton(provider, label) {\n  const next = new URLSearchParams(location.search).get("next");\n  const allowed = ["/business", "/directory", "/directory/list", "/directory/promote", "/directory/featured"];\n  const query = allowed.includes(next) ? "?next=" + encodeURIComponent(next) : "";\n  return el("a", { class: provider === "google" ? "primary" : "ghost", href: "/auth/" + provider + query, text: label });\n}\n\nasync function loadAccount() {\n  const { response, payload } = await api("/api/business/me");\n  if (response.ok && payload.signedIn) {\n    $("business-signin").hidden = true;\n    $("business-dashboard").hidden = false;\n    const account = payload.account || {};\n    const providerName = account.provider === "apple" ? "Apple" : "Google";\n    $("business-who").textContent = "Signed in with " + providerName + (account.email ? " as " + account.email : "") + ".";\n    fillList("business-listings", "listings", payload.listings || []);\n    fillList("business-promos", "promos", payload.promos || []);\n    fillList("business-featured", "featured", payload.featured || []);\n    return;\n  }\n  $("business-dashboard").hidden = true;\n  $("business-signin").hidden = false;\n  const providers = await api("/api/business/providers");\n  const buttons = $("business-buttons");\n  buttons.replaceChildren();\n  if (providers.payload.google) buttons.append(signInButton("google", "Continue with Google"));\n  if (providers.payload.apple) buttons.append(signInButton("apple", "Continue with Apple"));\n  $("business-unavailable").hidden = Boolean(providers.payload.google || providers.payload.apple);\n}\n\n$("business-logout").addEventListener("click", async () => {\n  await api("/api/business/logout", { method: "POST" });\n  await loadAccount();\n});\n\nconst error = new URLSearchParams(location.search).get("error");\nif (error && ERRORS[error]) show("business-error", ERRORS[error]);\n\nloadAccount().catch(() => show("business-error", "Business sign-in could not load. Please refresh the page."));\n';
var LEGACY_CSS = ':root {\n  --paper: #faf9f6;\n  --paper-2: #f3f1ec;\n  --sheet: #fffdf9;\n  --ink: #1c1915;\n  --muted: #6b645c;\n  --line: rgba(28, 25, 21, 0.12);\n  --line-strong: rgba(28, 25, 21, 0.22);\n  --accent: #0f6e56;\n  --accent-ink: #0b5341;\n  --gold: #9a6b12;\n  --warn: #9a3412;\n  --shadow: 0 1px 0 rgba(255, 255, 255, 0.8) inset, 0 18px 40px rgba(48, 38, 24, 0.08);\n  --shadow-soft: 0 10px 28px rgba(48, 38, 24, 0.07);\n  --radius: 18px;\n  --ease: cubic-bezier(0.22, 1, 0.36, 1);\n  font-family: "Avenir Next", "Segoe UI", ui-sans-serif, system-ui, sans-serif;\n}\n\n* { box-sizing: border-box; }\n[hidden] { display: none !important; }\nhtml, body { margin: 0; min-height: 100%; background: var(--paper); color: var(--ink); }\nbody {\n  background:\n    linear-gradient(180deg, rgba(255, 255, 255, 0.55), transparent 180px),\n    radial-gradient(900px 420px at 100% 0%, rgba(15, 110, 86, 0.06), transparent 55%),\n    radial-gradient(700px 380px at 0% 100%, rgba(154, 107, 18, 0.05), transparent 50%),\n    var(--paper);\n}\na { color: var(--accent-ink); text-decoration: none; }\na:hover { text-decoration: underline; }\nbutton, input, select, textarea { font: inherit; color: inherit; }\nimg { max-width: 100%; }\n\n.skip {\n  position: absolute;\n  left: -999px;\n}\n.skip:focus { left: 12px; top: 12px; background: var(--ink); color: var(--paper); padding: 8px 12px; z-index: 20; }\n\n.wrap { width: min(1180px, calc(100% - 32px)); margin: 0 auto; }\n\n.topbar, .footer { border-color: var(--line); }\n.topbar {\n  position: sticky;\n  top: 0;\n  z-index: 10;\n  backdrop-filter: blur(16px);\n  background: rgba(250, 249, 246, 0.88);\n  border-bottom: 1px solid var(--line);\n}\n.header-row, .footer-row {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 16px;\n  padding: 16px 0;\n}\n.brand {\n  display: flex;\n  align-items: center;\n  gap: 10px;\n  color: var(--ink);\n  font-weight: 750;\n  letter-spacing: -0.03em;\n  text-decoration: none;\n}\n.brand img { width: 32px; height: 32px; }\n.brand span { color: var(--muted); font-weight: 600; }\nnav { display: flex; gap: 16px; flex-wrap: wrap; }\nnav a { color: var(--muted); text-decoration: none; }\nnav a:hover, nav a[aria-current="page"] { color: var(--ink); }\n\n#studio-view, #pricing, #website-offer, #quote { scroll-margin-top: 128px; }\n.hero { padding: 36px 0 8px; }\n.hero h1 { max-width: 22ch; }\n.hero .lead { font-size: 1.08rem; max-width: 42ch; }\n.hero-actions, .price-grid, .cta-row, .export-row, .modal-actions {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 12px;\n}\n.hero-actions { margin-top: 22px; }\n.hero-actions .primary, .hero-actions .ghost, .pricing .primary, .website-offer .primary, .website-offer .ghost, .quote-panel .primary, .quote-panel .ghost, .cta-row .primary, .cta-row .ghost {\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  text-decoration: none;\n}\n\n.why, .pricing, .website-offer, .service-grid { padding: 12px 0 8px; }\n.why, .service-grid {\n  display: grid;\n  grid-template-columns: repeat(3, 1fr);\n  gap: 14px;\n}\n.why article, .price-grid article, .service-grid article, .website-offer, .quote-summary {\n  background: var(--sheet);\n  border: 1px solid var(--line);\n  border-radius: var(--radius);\n  box-shadow: var(--shadow-soft);\n  padding: 18px;\n}\n.why h2, .pricing h2, .pricing h3, .service-grid h2, .website-offer h2 { margin: 0 0 8px; }\n.why p, .pricing li, .fine, .service-grid p { color: var(--muted); line-height: 1.55; }\n.fine { margin: 0 0 12px; font-size: 13px; }\n.preset-row { margin-top: 10px; }\n.price-grid { display: grid; grid-template-columns: 1fr 1fr; margin-top: 18px; }\n.price { font-size: 2rem; font-weight: 800; margin: 0 0 8px; letter-spacing: -0.04em; }\n.price span { color: var(--muted); font-size: 0.9rem; font-weight: 600; }\n.featured-price { border-color: rgba(15, 110, 86, 0.35); }\n.warn { color: var(--warn); margin: 0; }\n.kicker {\n  color: var(--accent);\n  text-transform: uppercase;\n  letter-spacing: 0.16em;\n  font-size: 12px;\n  font-weight: 700;\n  margin: 0 0 10px;\n}\nh1, h2, h3 { font-family: "Iowan Old Style", "Palatino Linotype", Palatino, Georgia, serif; }\nh1 { margin: 0 0 12px; font-size: clamp(2.1rem, 4.4vw, 3.6rem); letter-spacing: -0.045em; line-height: 1.05; }\n.lead { margin: 0; color: var(--muted); max-width: 64ch; line-height: 1.6; }\n\n.studio, .quote-layout {\n  display: grid;\n  grid-template-columns: minmax(300px, 420px) 1fr;\n  gap: 28px;\n  padding: 28px 0 48px;\n  align-items: start;\n}\n.studio-form { display: grid; gap: 18px; }\n.panel, .quote-panel {\n  background: linear-gradient(180deg, var(--sheet), var(--paper-2));\n  border: 1px solid var(--line);\n  border-radius: var(--radius);\n  box-shadow: var(--shadow);\n  padding: 22px;\n}\n.step-label {\n  margin: 0 0 6px;\n  color: var(--accent);\n  font-size: 12px;\n  font-weight: 750;\n  letter-spacing: 0.14em;\n  text-transform: uppercase;\n}\n.panel h2, .quote-panel h2 {\n  margin: 0 0 8px;\n  font-size: 1.45rem;\n  letter-spacing: -0.03em;\n  color: var(--ink);\n}\n.field-label {\n  margin: 16px 0 8px;\n  color: var(--muted);\n  font-size: 13px;\n}\n.preview-panel { position: sticky; top: 88px; }\n.download-main {\n  width: 100%;\n  min-height: 48px;\n  border-radius: 12px;\n  font-size: 1.05rem;\n}\n\n.switcher, .theme-row, .ratio-row, .dir-row {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 8px;\n}\n.chip, .theme-btn, .ratio-btn, .ghost, .primary, .dir-btn {\n  border: 1px solid var(--line-strong);\n  background: var(--sheet);\n  color: var(--ink);\n  border-radius: 999px;\n  padding: 9px 14px;\n  cursor: pointer;\n  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.9), 0 1px 1px rgba(28, 25, 21, 0.04);\n  transition:\n    transform 180ms var(--ease),\n    box-shadow 180ms var(--ease),\n    background 180ms var(--ease),\n    border-color 180ms var(--ease),\n    color 180ms var(--ease);\n}\n.chip:hover, .theme-btn:hover, .ratio-btn:hover, .ghost:hover, .dir-btn:hover {\n  transform: translateY(-1px);\n  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.95), 0 8px 16px rgba(48, 38, 24, 0.08);\n}\n.chip:active, .theme-btn:active, .ratio-btn:active, .ghost:active, .primary:active, .dir-btn:active {\n  transform: translateY(1px);\n  box-shadow: inset 0 2px 4px rgba(28, 25, 21, 0.12);\n}\n.chip.active, .theme-btn.active, .ratio-btn.active, .dir-btn.active {\n  border-color: var(--accent);\n  background: #eef6f2;\n  box-shadow: inset 0 0 0 1px var(--accent), 0 6px 14px rgba(15, 110, 86, 0.08);\n}\n.theme-btn small, .chip small { color: var(--gold); margin-left: 6px; }\n\n.fields { display: grid; gap: 12px; margin-top: 14px; }\nlabel { display: grid; gap: 6px; color: var(--muted); font-size: 13px; }\ninput, select, textarea {\n  width: 100%;\n  background: var(--paper);\n  border: 1px solid var(--line-strong);\n  border-radius: 12px;\n  padding: 10px 12px;\n  box-shadow: inset 0 1px 2px rgba(28, 25, 21, 0.04);\n  transition: border-color 180ms var(--ease), box-shadow 180ms var(--ease);\n}\ninput:focus, select:focus, textarea:focus {\n  outline: none;\n  border-color: var(--accent);\n  box-shadow: 0 0 0 3px rgba(15, 110, 86, 0.12);\n}\ntextarea { min-height: 88px; resize: vertical; }\ninput::placeholder, textarea::placeholder { color: #8a8178; }\ninput[type="color"] {\n  width: 56px;\n  height: 40px;\n  padding: 4px;\n  cursor: pointer;\n}\n.two { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }\n\n.preview-panel { display: grid; gap: 14px; align-content: start; }\n.preview-frame {\n  background: var(--paper-2);\n  border: 1px solid var(--line);\n  border-radius: 24px;\n  padding: 16px;\n  min-height: 320px;\n  display: grid;\n  place-items: center;\n  box-shadow: var(--shadow);\n  transform-style: preserve-3d;\n  transition: transform 280ms var(--ease), box-shadow 280ms var(--ease);\n}\n.preview-frame:hover {\n  transform: perspective(1000px) rotateX(1.2deg) rotateY(-1.5deg) translateY(-3px);\n  box-shadow: 0 24px 48px rgba(48, 38, 24, 0.12);\n}\n.preview-frame canvas {\n  width: auto;\n  max-width: 100%;\n  max-height: min(48vh, 440px);\n  height: auto;\n  border-radius: 16px;\n  display: block;\n  transition: opacity 220ms var(--ease), transform 280ms var(--ease);\n}\n.preview-frame.is-updating canvas {\n  opacity: 0.72;\n  transform: scale(0.992);\n}\n\n.primary {\n  background: linear-gradient(180deg, #17856a, #0f6e56);\n  color: #f7f4ee;\n  border: 0;\n  font-weight: 750;\n  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.28), 0 1px 0 #0b5341, 0 10px 18px rgba(15, 110, 86, 0.18);\n}\n.primary:hover {\n  transform: translateY(-1px);\n  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.34), 0 2px 0 #0b5341, 0 14px 22px rgba(15, 110, 86, 0.2);\n}\n.ghost { background: var(--sheet); }\n.export-row .primary, .export-row .ghost, .hero-actions .primary, .hero-actions .ghost, .quote-panel .primary, .quote-panel .ghost {\n  border-radius: 12px;\n}\n.export-actions { margin-top: 12px; }\n.export-status { margin-top: 10px; }\n.is-confirmed {\n  animation: confirmPulse 520ms var(--ease);\n}\n\n.partners, .sponsor, .share-banner { margin: 0 0 20px; }\n.partner-list { display: flex; gap: 10px; flex-wrap: wrap; }\n.partner, .sponsor-card, .share-banner {\n  border: 1px dashed var(--line-strong);\n  border-radius: 16px;\n  padding: 12px 14px;\n  color: var(--muted);\n  background: var(--sheet);\n}\n\n.share-view { padding: 20px 0 48px; display: grid; gap: 18px; }\n.share-view .preview-frame { min-height: 0; }\n.share-banner { margin-top: 8px; }\n\n.website-offer {\n  margin: 8px 0 28px;\n  display: grid;\n  gap: 10px;\n}\n.website-offer .offer-actions { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 8px; }\n\n.quote-summary {\n  white-space: pre-wrap;\n  font-family: ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace;\n  font-size: 13px;\n  line-height: 1.55;\n  color: var(--ink);\n}\n.quote-note { color: var(--muted); line-height: 1.55; }\n.hp-field {\n  position: absolute;\n  width: 1px;\n  height: 1px;\n  overflow: hidden;\n  clip: rect(0 0 0 0);\n  white-space: nowrap;\n}\n.confirm-card h2 { margin-top: 0; }\n.admin-main { padding: 36px 0 64px; }\n.admin-login { max-width: 460px; }\n.admin-login h1, .admin-dashboard h1 { font-size: clamp(2rem, 4vw, 3rem); }\n.admin-heading {\n  display: flex;\n  justify-content: space-between;\n  gap: 16px;\n  align-items: flex-start;\n  flex-wrap: wrap;\n  margin-bottom: 18px;\n}\n.admin-counts { display: flex; flex-wrap: wrap; gap: 8px; margin: 0 0 18px; }\n.count-badge, .status-pill {\n  display: inline-flex;\n  align-items: center;\n  border: 1px solid var(--line);\n  border-radius: 999px;\n  padding: 6px 10px;\n  background: var(--sheet);\n  color: var(--muted);\n  font-size: 13px;\n  font-weight: 700;\n}\n.status-new { color: var(--accent-ink); border-color: rgba(15, 110, 86, 0.28); background: #eef6f2; }\n.status-contacted { color: var(--gold); }\n.status-done { color: var(--muted); }\n.request-list { display: grid; gap: 14px; }\n.request-card {\n  background: var(--sheet);\n  border: 1px solid var(--line);\n  border-radius: var(--radius);\n  box-shadow: var(--shadow-soft);\n  padding: 18px;\n}\n.request-card-top {\n  display: flex;\n  justify-content: space-between;\n  gap: 12px;\n  align-items: flex-start;\n}\n.request-card h2 { margin: 0; font-size: 1.35rem; }\n.request-needs, .request-contact { color: var(--ink); line-height: 1.55; }\n.request-actions {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 12px;\n  align-items: end;\n  margin-top: 12px;\n}\n.request-actions label { min-width: 160px; }\n.danger { color: var(--warn); }\n\n/* Admin review cards: keep long URLs, contacts, and descriptions inside the card on phones. */\n.admin-main, .admin-dashboard, .admin-login { min-width: 0; max-width: 100%; }\n.request-list { grid-template-columns: minmax(0, 1fr); min-width: 0; }\n.request-card { min-width: 0; max-width: 100%; overflow-wrap: anywhere; word-break: break-word; }\n.request-card-top { flex-wrap: wrap; min-width: 0; }\n.request-card-top > * { min-width: 0; }\n.request-card h2, .request-card p, .request-needs, .request-contact, .request-card .fine {\n  min-width: 0;\n  max-width: 100%;\n  overflow-wrap: anywhere;\n  word-break: break-word;\n}\n.request-actions { min-width: 0; max-width: 100%; }\n.request-actions > * { min-width: 0; max-width: 100%; }\n.request-actions button { min-height: 44px; touch-action: manipulation; }\n.request-actions label, .request-actions select { min-width: 0; max-width: 100%; }\n@media (max-width: 640px) {\n  .request-card { padding: 16px; }\n  .request-actions { gap: 10px; align-items: center; }\n  .request-actions button { flex: 0 1 auto; padding: 10px 16px; }\n  .request-actions label { flex: 1 1 100%; }\n}\n\n.modal[hidden] { display: none; }\n.modal {\n  position: fixed;\n  inset: 0;\n  background: rgba(28, 25, 21, 0.42);\n  display: grid;\n  place-items: center;\n  padding: 20px;\n  z-index: 30;\n}\n.modal-card {\n  width: min(480px, 100%);\n  background: var(--sheet);\n  border: 1px solid var(--line);\n  border-radius: 20px;\n  padding: 22px;\n  box-shadow: var(--shadow);\n}\n.modal-card ul { color: var(--muted); padding-left: 18px; }\n.modal-actions { justify-content: flex-end; margin-top: 16px; }\n\n.legal { padding: 36px 0 64px; }\n.legal h1 { font-size: 2.4rem; }\n.legal h2 { margin-top: 28px; }\n.legal p, .legal li { color: #3f3a34; line-height: 1.65; }\n\n.footer {\n  border-top: 1px solid var(--line);\n  color: var(--muted);\n  padding-bottom: 24px;\n  background: var(--paper-2);\n}\n.footer-row { align-items: flex-start; flex-wrap: wrap; }\n.footer nav { gap: 12px; }\n.footer-contact { margin-top: 6px; }\n.footer-contact a { color: inherit; }\n.footer-contact a:hover { color: var(--ink); }\n\n.reveal {\n  animation: rise 640ms var(--ease) both;\n}\n.reveal-2 { animation-delay: 80ms; }\n.reveal-3 { animation-delay: 140ms; }\n.reveal-4 { animation-delay: 200ms; }\n.reveal-5 { animation-delay: 260ms; }\n\n@keyframes rise {\n  from { opacity: 0; transform: translateY(12px); }\n  to { opacity: 1; transform: translateY(0); }\n}\n@keyframes confirmPulse {\n  0% { transform: scale(1); }\n  40% { transform: scale(0.98); }\n  100% { transform: scale(1); }\n}\n\n.sr-only {\n  position: absolute;\n  width: 1px;\n  height: 1px;\n  overflow: hidden;\n  clip: rect(0 0 0 0);\n}\n.directory-search {\n  display: flex;\n  gap: 10px;\n  margin-top: 22px;\n  max-width: 640px;\n}\n.directory-search input { flex: 1; }\n.section-heading, .listing-top, .rank-links, .chip-row {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 10px;\n  align-items: flex-start;\n  justify-content: space-between;\n}\n.rank-panel, .featured-panel, .sponsored-panel, .browse-panel {\n  margin: 28px 0;\n  padding: 22px;\n  background: var(--sheet);\n  border: 1px solid var(--line);\n  border-radius: var(--radius);\n  box-shadow: var(--shadow-soft);\n}\n.rank-panel { border-color: rgba(15, 110, 86, 0.22); }\n.sponsored-panel { border-style: dashed; }\n.rank-grid, .listing-grid {\n  display: grid;\n  grid-template-columns: 1fr 1fr;\n  gap: 14px;\n  margin-top: 16px;\n}\n.listing-grid { grid-template-columns: repeat(2, 1fr); }\n.listing-card, .rank-item {\n  background: var(--paper);\n  border: 1px solid var(--line);\n  border-radius: 16px;\n  padding: 16px;\n}\n.listing-card h3, .rank-item strong { margin: 0; }\n.listing-copy, .rank-item { color: var(--ink); line-height: 1.55; }\n.listing-link { display: inline-flex; margin-top: 12px; text-decoration: none; }\n.badge {\n  display: inline-flex;\n  border-radius: 999px;\n  padding: 4px 8px;\n  font-size: 12px;\n  font-weight: 700;\n}\n.featured-badge, .sponsored-badge { background: #f4ead2; color: var(--gold); }\n.sample-badge, .public-badge { background: #eef6f2; color: var(--accent-ink); }\n.gmaps-attr {\n  margin: 0;\n  color: #5e5e5e;\n  font-family: Roboto, Sans-Serif;\n  font-size: 14px;\n  font-weight: 400;\n  letter-spacing: normal;\n  white-space: nowrap;\n}\n.rank-list { list-style: none; padding: 0; margin: 12px 0 0; display: grid; gap: 10px; }\n.rank-score { display: block; color: var(--accent-ink); font-weight: 700; margin-top: 4px; }\n.price-note {\n  margin: 12px 0 0;\n  padding: 10px 12px;\n  border-radius: 12px;\n  background: #f4ead2;\n  color: var(--gold);\n  font-weight: 700;\n}\n.promo-prices { margin: 8px 0 18px; }\n.promo-prices .primary { display: inline-flex; margin-top: 12px; }\n.chip-row { justify-content: flex-start; margin: 12px 0; }\n.is-featured { border-color: rgba(154, 107, 18, 0.35); }\n.is-sponsored { border-style: dashed; }\n\n@media (max-width: 900px) {\n  .studio, .quote-layout, .two, .why, .price-grid, .service-grid, .rank-grid, .listing-grid { grid-template-columns: 1fr; }\n  .directory-search { flex-direction: column; }\n  .studio { display: flex; flex-direction: column; }\n  .preview-panel { position: static; }\n  .preview-frame canvas { max-height: 420px; }\n  .hero h1 { max-width: none; }\n  .hero, .why, .pricing, .studio, .panel, .website-offer, .quote-layout { scroll-margin-top: 108px; }\n  .header-row { flex-direction: column; align-items: flex-start; }\n  .hero-actions .primary, .hero-actions .ghost { width: 100%; }\n}\n\n@media (prefers-reduced-motion: reduce) {\n  *, *::before, *::after {\n    animation: none !important;\n    transition: none !important;\n    scroll-behavior: auto !important;\n  }\n  .preview-frame:hover, .chip:hover, .theme-btn:hover, .ratio-btn:hover, .ghost:hover, .primary:hover, .dir-btn:hover {\n    transform: none;\n  }\n}\n\n.announcement-panel {\n  margin: 28px 0;\n  padding: 22px;\n  background: var(--sheet);\n  border: 1px solid var(--line);\n  border-radius: var(--radius);\n  box-shadow: var(--shadow-soft);\n}\n.announcement-panel h2 { margin: 4px 0 14px; }\n.announcement-link { display: block; }\n.announcement-image {\n  display: block;\n  width: 100%;\n  max-width: 750px;\n  height: auto;\n  margin: 0 auto;\n  border: 1px solid var(--line);\n  border-radius: 16px;\n}\n@media (max-width: 640px) {\n  .announcement-panel { padding: 16px; }\n}\n';
var FAVICON = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="naser.trade">\n  <rect width="64" height="64" rx="14" fill="#1c1915"/>\n  <rect x="7" y="7" width="50" height="50" rx="10" fill="#faf9f6"/>\n  <path d="M18 44V20h9c6.4 0 10.2 3.3 10.2 8.5S33.4 37 27 37h-2.4V44H18zm6.6-12.6h1.8c2.5 0 4-1.2 4-3.1s-1.5-3.1-4-3.1h-1.8v6.2z" fill="#1c1915"/>\n  <path d="M41 44V20h6.4v24H41z" fill="#0f6e56"/>\n</svg>\n';
var LEGACY_ASSETS = { WEBSITE_HTML, WEBSITE_JS, INQUIRY_JS, BUSINESS_JS, LEGACY_CSS, FAVICON };
var DIR_FILES = { "/directory.html": '<!doctype html>\n<html lang="en">\n<head>\n  <meta charset="utf-8">\n  <meta name="viewport" content="width=device-width, initial-scale=1">\n  <title>Newport News Directory \xB7 naser.trade by Naser LLC</title>\n  <meta name="description" content="Browse Newport News businesses and websites. Free listings, Google Maps rankings, and sponsored weekly promos from Naser LLC.">\n  <meta name="robots" content="index,follow,max-image-preview:large">\n  <link rel="canonical" href="https://naser.trade/directory">\n  <meta property="og:type" content="website">\n  <meta property="og:site_name" content="naser.trade">\n  <meta property="og:title" content="Newport News Directory \xB7 naser.trade by Naser LLC">\n  <meta property="og:description" content="Scroll local businesses and websites in Newport News. Rankings use Google Maps reviews.">\n  <meta property="og:url" content="https://naser.trade/directory">\n  <meta property="og:image" content="https://naser.trade/og.png">\n  <meta name="theme-color" content="#faf9f6">\n  <link rel="icon" href="/favicon.svg" type="image/svg+xml">\n  <link rel="stylesheet" href="/styles.css?v=mxw1hdh4">\n</head>\n<body class="directory-body">\n  <a class="skip" href="#main">Skip to content</a>\n  <header class="topbar">\n    <div class="wrap header-row">\n      <a class="brand" href="/"><img src="/favicon.svg" alt=""> naser.trade <span>\xB7 Naser LLC</span></a>\n      <nav aria-label="Main">\n        <a href="/directory" aria-current="page">Directory</a>\n        <a href="/directory/list">List a business</a>\n        <a href="/directory/promote">Sponsored promo</a>\n        <a href="/">Promo cards</a>\n        <a href="/website">Websites</a>\n      </nav>\n    </div>\n  </header>\n\n  <main id="main" class="wrap">\n    <section class="hero reveal" id="hero">\n      <p class="kicker">Naser LLC \xB7 Newport News, Virginia</p>\n      <h1>Newport News businesses and websites, in one place.</h1>\n      <p class="lead">Scroll local shops and places to eat, open their websites, and see this week\u2019s top-ranked spots from Google Maps reviews. Business listings are free.</p>\n      <form class="directory-search" id="directory-search" role="search">\n        <label class="sr-only" for="directory-q">Search businesses</label>\n        <input id="directory-q" name="q" type="search" maxlength="80" placeholder="Search a shop, restaurant, or neighborhood">\n        <button type="submit" class="primary">Search</button>\n      </form>\n      <div class="hero-actions">\n        <a class="primary" href="/directory/list">List your business free</a>\n        <a class="ghost" href="/directory/promote">Request a sponsored promo</a>\n      </div>\n    </section>\n\n    <section class="rank-panel reveal reveal-2" id="rankings">\n      <div class="section-heading">\n        <div>\n          <p class="kicker">Google Maps rankings</p>\n          <h2>Top-ranked shops and places to eat right now</h2>\n          <p class="lead">Order uses Google Maps ratings and review counts only. Payment never moves a business up this list.</p>\n        </div>\n        <p class="gmaps-attr">Google Maps</p>\n      </div>\n      <p class="lead" id="rankings-status">Google Maps rankings are unavailable right now.</p>\n      <div class="rank-grid">\n        <div>\n          <h3>Top-ranked shops</h3>\n          <ol class="rank-list" id="rank-shops"></ol>\n        </div>\n        <div>\n          <h3>Top places to eat</h3>\n          <ol class="rank-list" id="rank-eats"></ol>\n        </div>\n      </div>\n      <p class="fine" id="rankings-note">Google checks for fake reviews when it finds them. Open a place on Google Maps for the source listing.</p>\n    </section>\n\n    <section class="featured-panel reveal reveal-3" id="featured">\n      <div class="section-heading">\n        <div>\n          <p class="kicker">Featured / Sponsored</p>\n          <h2>Featured spots</h2>\n          <p class="lead">Featured listings are paid placements. They are labeled Featured / Sponsored and do not change Google Maps rankings.</p>\n        </div>\n        <a class="ghost" href="/directory/featured">Request a featured spot</a>\n      </div>\n      <p class="price-note" id="featured-price">Featured spot price: not yet decided by Naser LLC.</p>\n      <div class="listing-grid" id="featured-list"></div>\n      <p class="lead" id="featured-empty" hidden>No featured spots are live right now.</p>\n    </section>\n\n    <section class="sponsored-panel reveal reveal-4" id="sponsored">\n      <div class="section-heading">\n        <div>\n          <p class="kicker">Sponsored</p>\n          <h2>Sponsored weekly promos</h2>\n          <p class="lead">Businesses can request a $10 or $20 weekly promo. Approved promos appear here and can pop up for visitors.</p>\n        </div>\n        <a class="ghost" href="/directory/promote">Request a weekly promo</a>\n      </div>\n      <div class="listing-grid" id="promo-list"></div>\n      <p class="lead" id="promo-empty" hidden>No sponsored weekly promos are live right now.</p>\n    </section>\n\n    <section class="browse-panel reveal reveal-5" id="browse">\n      <div class="section-heading">\n        <div>\n          <p class="kicker">Free listings</p>\n          <h2>Browse Newport News businesses</h2>\n          <p class="lead">Listings link to a working business website, or to Google Maps when the website could not be verified. Listings added from public information are marked Added from public listings. They were not submitted by the business.</p>\n        </div>\n      </div>\n      <div class="chip-row" id="category-filters" role="toolbar" aria-label="Categories"></div>\n      <p class="lead" id="listing-status">Loading listings\u2026</p>\n      <div class="listing-grid" id="listing-grid"></div>\n    </section>\n  </main>\n\n  <footer class="footer">\n    <div class="wrap footer-row">\n      <div>\n        <strong>naser.trade \xB7 Built by Naser LLC</strong>\n        <div>Newport News, Virginia \xB7 Local business directory</div>\n        <div>Not a brokerage or trading platform.</div>\n      </div>\n      <nav aria-label="Legal">\n        <a href="/">Studio</a>\n        <a href="/website">Website</a>\n        <a href="/terms">Terms</a>\n        <a href="/privacy">Privacy</a>\n        <a href="/disclaimer">Disclaimer</a>\n      </nav>\n    </div>\n  </footer>\n\n  <div class="modal" id="promo-modal" hidden>\n    <div class="modal-card promo-pop" role="dialog" aria-labelledby="promo-pop-title" aria-modal="true">\n      <p class="kicker">Sponsored</p>\n      <h2 id="promo-pop-title">This week\u2019s sponsored promo</h2>\n      <p class="lead" id="promo-pop-copy"></p>\n      <p class="fine" id="promo-pop-sample" hidden>Sample data. This is not a paid placement.</p>\n      <div class="modal-actions">\n        <button type="button" class="ghost" id="promo-pop-dismiss">Dismiss</button>\n        <a class="primary" id="promo-pop-link" href="#" target="_blank" rel="noopener noreferrer">Visit website</a>\n      </div>\n    </div>\n  </div>\n\n  <script type="module" src="/js/directory.js?v=mxw1hdh4"><\/script>\n</body>\n</html>\n', "/directory-list.html": '<!doctype html>\n<html lang="en">\n<head>\n  <meta charset="utf-8">\n  <meta name="viewport" content="width=device-width, initial-scale=1">\n  <title>List your business \xB7 Newport News Directory by Naser LLC</title>\n  <meta name="description" content="List a Newport News business for free on the Naser LLC directory. Listings wait for approval before they appear.">\n  <link rel="canonical" href="https://naser.trade/directory/list">\n  <meta name="theme-color" content="#faf9f6">\n  <link rel="icon" href="/favicon.svg" type="image/svg+xml">\n  <link rel="stylesheet" href="/styles.css?v=mxw1hdh4">\n</head>\n<body>\n  <a class="skip" href="#main">Skip to content</a>\n  <header class="topbar">\n    <div class="wrap header-row">\n      <a class="brand" href="/"><img src="/favicon.svg" alt=""> naser.trade <span>\xB7 Naser LLC</span></a>\n      <nav aria-label="Main">\n        <a href="/directory">Directory</a>\n        <a href="/directory/list" aria-current="page">List a business</a>\n        <a href="/directory/promote">Sponsored promo</a>\n      </nav>\n    </div>\n  </header>\n  <main id="main" class="wrap">\n    <section class="hero">\n      <p class="kicker">Naser LLC \xB7 Free listing</p>\n      <h1>List your Newport News business.</h1>\n      <p class="lead">Business listings are free. Add the website customers should visit. Naser LLC reviews each listing before it appears.</p>\n    </section>\n    <section class="quote-layout">\n      <form class="quote-panel" id="listing-form">\n        <div id="listing-form-panel">\n          <h2>Free business listing</h2>\n          <p class="fine">No listing fee. Rankings on the directory home stay based on Google Maps reviews, not payment.</p>\n          <div class="fields">\n            <label>Business name\n              <input id="listing-name" name="businessName" maxlength="80" required>\n            </label>\n            <label>Category\n              <select id="listing-category" name="category" required>\n                <option value="">Choose a category</option>\n                <option>Food &amp; Drink</option>\n                <option>Shops &amp; Retail</option>\n                <option>Home Services</option>\n                <option>Health &amp; Beauty</option>\n                <option>Auto</option>\n                <option>Other</option>\n              </select>\n            </label>\n            <label>Neighborhood\n              <input id="listing-neighborhood" name="neighborhood" maxlength="60" placeholder="City Center, Hilton Village, Denbigh">\n            </label>\n            <label>Business website\n              <input id="listing-website" name="websiteUrl" type="url" maxlength="300" placeholder="https://yourbusiness.com" required>\n            </label>\n            <label>Short description\n              <textarea id="listing-description" name="description" maxlength="400" placeholder="What neighbors should know"></textarea>\n            </label>\n            <label>Contact for Naser LLC\n              <input id="listing-contact" name="contact" maxlength="80" placeholder="Phone, email, or Instagram handle" required>\n            </label>\n            <label class="hp-field" aria-hidden="true">Company website\n              <input id="listing-hp" name="companyWebsite" tabindex="-1" autocomplete="off">\n            </label>\n          </div>\n          <div class="hero-actions">\n            <button type="submit" class="primary" id="listing-submit">Send listing for review</button>\n          </div>\n          <p class="warn" id="listing-warning" hidden></p>\n        </div>\n        <div class="confirm-card" id="listing-result" hidden>\n          <h2>Listing received</h2>\n          <p class="quote-note">Naser LLC will review this free listing before it appears in the directory.</p>\n          <div class="hero-actions">\n            <a class="primary" href="/directory">Back to the directory</a>\n          </div>\n        </div>\n      </form>\n      <div class="preview-panel">\n        <div class="panel">\n          <h2>What happens next</h2>\n          <p class="lead">The listing stays private until Naser LLC approves it. After approval, visitors can open the business website from the directory.</p>\n        </div>\n      </div>\n    </section>\n  </main>\n  <footer class="footer">\n    <div class="wrap footer-row">\n      <div>\n        <strong>naser.trade \xB7 Built by Naser LLC</strong>\n        <div>Newport News, Virginia \xB7 Local business directory</div>\n      </div>\n      <nav aria-label="Legal">\n        <a href="/directory">Directory</a>\n        <a href="/privacy">Privacy</a>\n        <a href="/terms">Terms</a>\n      </nav>\n    </div>\n  </footer>\n  <script type="module" src="/js/directory-forms.js?v=mxw1hdh4"><\/script>\n</body>\n</html>\n', "/directory-promote.html": '<!doctype html>\n<html lang="en">\n<head>\n  <meta charset="utf-8">\n  <meta name="viewport" content="width=device-width, initial-scale=1">\n  <title>Sponsored weekly promo \xB7 Newport News Directory by Naser LLC</title>\n  <meta name="description" content="Request a $10 or $20 sponsored weekly promo on the Naser LLC Newport News directory.">\n  <link rel="canonical" href="https://naser.trade/directory/promote">\n  <meta name="theme-color" content="#faf9f6">\n  <link rel="icon" href="/favicon.svg" type="image/svg+xml">\n  <link rel="stylesheet" href="/styles.css?v=mxw1hdh4">\n</head>\n<body>\n  <a class="skip" href="#main">Skip to content</a>\n  <header class="topbar">\n    <div class="wrap header-row">\n      <a class="brand" href="/"><img src="/favicon.svg" alt=""> naser.trade <span>\xB7 Naser LLC</span></a>\n      <nav aria-label="Main">\n        <a href="/directory">Directory</a>\n        <a href="/directory/list">List a business</a>\n        <a href="/directory/promote" aria-current="page">Sponsored promo</a>\n      </nav>\n    </div>\n  </header>\n  <main id="main" class="wrap">\n    <section class="hero">\n      <p class="kicker">Sponsored</p>\n      <h1>Request a sponsored weekly promo.</h1>\n      <p class="lead">Weekly promos are $10 or $20. Pay for the option you choose, and send the request form. A promo appears in the Sponsored section only after Naser LLC approves it.</p>\n    </section>\n    <section class="price-grid promo-prices">\n      <article class="panel">\n        <h3>Sponsored \xB7 $10 weekly</h3>\n        <p class="price">$10 <span>one week</span></p>\n        <p class="lead">A weekly promo in the Sponsored section.</p>\n        <a class="primary" id="promo-pay-10" href="https://square.link/u/dwC6BUDt" target="_blank" rel="noopener noreferrer">Pay $10 weekly</a>\n      </article>\n      <article class="panel featured-price">\n        <h3>Sponsored \xB7 $20 weekly</h3>\n        <p class="price">$20 <span>one week</span></p>\n        <p class="lead">The same Sponsored placement, requested at the higher weekly option.</p>\n        <a class="primary" id="promo-pay-20" href="https://square.link/u/4cZonNXb" target="_blank" rel="noopener noreferrer">Pay $20 weekly</a>\n      </article>\n    </section>\n    <p class="price-note" id="promo-pay-note">Payment is a one-time Square checkout for one week. Paying does not publish the promo. Naser LLC still reviews the request first.</p>\n    <section class="quote-layout">\n      <form class="quote-panel" id="promo-form">\n        <div id="promo-form-panel">\n          <h2>Sponsored promo request</h2>\n          <div class="fields">\n            <label>Business name\n              <input id="promo-name" maxlength="80" required>\n            </label>\n            <label>Business website\n              <input id="promo-website" type="url" maxlength="300" placeholder="https://yourbusiness.com" required>\n            </label>\n            <label>Promo headline\n              <input id="promo-headline" maxlength="80" required>\n            </label>\n            <label>Promo details\n              <textarea id="promo-details" maxlength="280"></textarea>\n            </label>\n            <label>Weekly option\n              <select id="promo-price" required>\n                <option value="10">$10 weekly</option>\n                <option value="20">$20 weekly</option>\n              </select>\n            </label>\n            <label>Contact for Naser LLC\n              <input id="promo-contact" maxlength="80" required>\n            </label>\n            <label class="hp-field" aria-hidden="true">Company website\n              <input id="promo-hp" name="companyWebsite" tabindex="-1" autocomplete="off">\n            </label>\n          </div>\n          <div class="hero-actions">\n            <button type="submit" class="primary" id="promo-submit">Send promo request</button>\n          </div>\n          <p class="warn" id="promo-warning" hidden></p>\n        </div>\n        <div class="confirm-card" id="promo-result" hidden>\n          <h2>Promo request received</h2>\n          <p class="quote-note">Naser LLC will review this sponsored request before it appears. Use the matching Square link if you have not paid yet.</p>\n          <div class="hero-actions">\n            <a class="primary" href="/directory">Back to the directory</a>\n          </div>\n        </div>\n      </form>\n      <div class="preview-panel">\n        <div class="panel">\n          <h2>Sponsored means paid</h2>\n          <p class="lead">Sponsored promos are labeled Sponsored. They do not change Google Maps rankings.</p>\n        </div>\n      </div>\n    </section>\n  </main>\n  <footer class="footer">\n    <div class="wrap footer-row">\n      <div>\n        <strong>naser.trade \xB7 Built by Naser LLC</strong>\n        <div>Newport News, Virginia \xB7 Local business directory</div>\n      </div>\n    </div>\n  </footer>\n  <script type="module" src="/js/directory-forms.js?v=mxw1hdh4"><\/script>\n</body>\n</html>\n', "/directory-featured.html": '<!doctype html>\n<html lang="en">\n<head>\n  <meta charset="utf-8">\n  <meta name="viewport" content="width=device-width, initial-scale=1">\n  <title>Featured spot \xB7 Newport News Directory by Naser LLC</title>\n  <meta name="description" content="Request a featured spot on the Naser LLC Newport News directory. The featured price is not yet decided.">\n  <link rel="canonical" href="https://naser.trade/directory/featured">\n  <meta name="theme-color" content="#faf9f6">\n  <link rel="icon" href="/favicon.svg" type="image/svg+xml">\n  <link rel="stylesheet" href="/styles.css?v=mxw1hdh4">\n</head>\n<body>\n  <a class="skip" href="#main">Skip to content</a>\n  <header class="topbar">\n    <div class="wrap header-row">\n      <a class="brand" href="/"><img src="/favicon.svg" alt=""> naser.trade <span>\xB7 Naser LLC</span></a>\n      <nav aria-label="Main">\n        <a href="/directory">Directory</a>\n        <a href="/directory/featured" aria-current="page">Featured spot</a>\n      </nav>\n    </div>\n  </header>\n  <main id="main" class="wrap">\n    <section class="hero">\n      <p class="kicker">Featured / Sponsored</p>\n      <h1>Request a featured spot.</h1>\n      <p class="lead">Featured spots are paid placements and stay labeled Featured / Sponsored. The featured-spot price is not yet decided by Naser LLC.</p>\n      <p class="price-note" id="featured-price">Featured spot price: not yet decided. This is configurable and is not a final price.</p>\n      <p class="lead" id="featured-pay-note">A featured payment link is not set yet. The featured-spot price is still undecided, and nothing is charged here.</p>\n    </section>\n    <section class="quote-layout">\n      <form class="quote-panel" id="featured-form">\n        <div id="featured-form-panel">\n          <h2>Featured request</h2>\n          <div class="fields">\n            <label>Business name\n              <input id="featured-name" maxlength="80" required>\n            </label>\n            <label>Business website\n              <input id="featured-website" type="url" maxlength="300" placeholder="https://yourbusiness.com" required>\n            </label>\n            <label>Note for Naser LLC\n              <textarea id="featured-note" maxlength="280"></textarea>\n            </label>\n            <label>Contact for Naser LLC\n              <input id="featured-contact" maxlength="80" required>\n            </label>\n            <label class="hp-field" aria-hidden="true">Company website\n              <input id="featured-hp" name="companyWebsite" tabindex="-1" autocomplete="off">\n            </label>\n          </div>\n          <div class="hero-actions">\n            <button type="submit" class="primary" id="featured-submit">Send featured request</button>\n          </div>\n          <p class="warn" id="featured-warning" hidden></p>\n        </div>\n        <div class="confirm-card" id="featured-result" hidden>\n          <h2>Featured request received</h2>\n          <p class="quote-note">Naser LLC will review this request. The featured price is still undecided, and nothing is charged here.</p>\n          <div class="hero-actions">\n            <a class="primary" href="/directory">Back to the directory</a>\n          </div>\n        </div>\n      </form>\n    </section>\n  </main>\n  <footer class="footer">\n    <div class="wrap footer-row">\n      <div>\n        <strong>naser.trade \xB7 Built by Naser LLC</strong>\n        <div>Newport News, Virginia \xB7 Local business directory</div>\n      </div>\n    </div>\n  </footer>\n  <script type="module" src="/js/directory-forms.js?v=mxw1hdh4"><\/script>\n</body>\n</html>\n', "/js/directory.js": 'const $ = (id) => document.getElementById(id);\n\nconst state = {\n  query: "",\n  category: "",\n  listings: [],\n  categories: [],\n};\n\nfunction el(tag, className, text) {\n  const node = document.createElement(tag);\n  if (className) node.className = className;\n  if (text) node.textContent = text;\n  return node;\n}\n\nfunction httpsHref(value) {\n  try {\n    const url = new URL(String(value || ""));\n    return url.protocol === "https:" ? url.href : "";\n  } catch {\n    return "";\n  }\n}\n\nfunction listingCard(listing, extraLabel) {\n  const card = el("article", `listing-card${listing.featured ? " is-featured" : ""}`);\n  const top = el("div", "listing-top");\n  top.append(el("h3", "", listing.businessName));\n  if (listing.featured) top.append(el("span", "badge featured-badge", "Featured / Sponsored"));\n  if (listing.source === "public") top.append(el("span", "badge public-badge", "Added from public listings"));\n  else if (listing.sample) top.append(el("span", "badge sample-badge", "Sample data"));\n  if (extraLabel) top.append(el("span", "badge sponsored-badge", extraLabel));\n  card.append(top);\n  card.append(el("p", "fine", [listing.category, listing.neighborhood].filter(Boolean).join(" \xB7 ")));\n  if (listing.ownerName) card.append(el("p", "fine", `Owner: ${listing.ownerName}`));\n  if (listing.description) card.append(el("p", "listing-copy", listing.description));\n  const websiteHref = httpsHref(listing.websiteUrl);\n  const mapsHref = httpsHref(listing.mapsUrl);\n  const href = websiteHref || mapsHref;\n  if (href) {\n    const link = el("a", "primary listing-link", websiteHref ? "Visit website" : "View on Google Maps");\n    link.href = href;\n    link.target = "_blank";\n    link.rel = "noopener noreferrer";\n    card.append(link);\n  } else {\n    card.append(el("p", "fine", "No website listed."));\n  }\n  return card;\n}\n\nfunction promoCard(promo) {\n  const card = el("article", "listing-card is-sponsored");\n  const top = el("div", "listing-top");\n  top.append(el("h3", "", promo.headline));\n  top.append(el("span", "badge sponsored-badge", "Sponsored"));\n  if (promo.sample) top.append(el("span", "badge sample-badge", "Sample data"));\n  card.append(top);\n  card.append(el("p", "fine", `${promo.businessName} \xB7 $${promo.weeklyPrice} weekly`));\n  if (promo.details) card.append(el("p", "listing-copy", promo.details));\n  const promoHref = httpsHref(promo.websiteUrl);\n  if (promoHref) {\n    const link = el("a", "primary listing-link", "Visit website");\n    link.href = promoHref;\n    link.target = "_blank";\n    link.rel = "noopener noreferrer";\n    card.append(link);\n  }\n  return card;\n}\n\nfunction rankItem(place) {\n  const item = el("li", "rank-item");\n  const title = el("strong", "", place.name);\n  item.append(title);\n  item.append(el("span", "rank-score", `${place.rating.toFixed(1)} \xB7 ${place.reviewCount} Google Maps reviews`));\n  if (place.address) item.append(el("span", "fine", place.address));\n  const links = el("div", "rank-links");\n  const websiteHref = httpsHref(place.websiteUrl);\n  const mapsHref = httpsHref(place.mapsUrl);\n  if (websiteHref) {\n    const site = el("a", "", "Website");\n    site.href = websiteHref;\n    site.target = "_blank";\n    site.rel = "noopener noreferrer";\n    links.append(site);\n  }\n  if (mapsHref) {\n    const maps = el("a", "", "Google Maps");\n    maps.href = mapsHref;\n    maps.target = "_blank";\n    maps.rel = "noopener noreferrer";\n    links.append(maps);\n  }\n  item.append(links);\n  return item;\n}\n\nfunction renderFilters() {\n  const row = $("category-filters");\n  const buttons = ["All", ...state.categories].map((category) => {\n    const button = el("button", `chip${(category === "All" ? "" : category) === state.category ? " active" : ""}`, category);\n    button.type = "button";\n    button.addEventListener("click", () => {\n      state.category = category === "All" ? "" : category;\n      loadListings();\n    });\n    return button;\n  });\n  row.replaceChildren(...buttons);\n}\n\nfunction renderListings() {\n  const featured = state.listings.filter((listing) => listing.featured);\n  $("featured-list").replaceChildren(...featured.map((listing) => listingCard(listing)));\n  $("featured-empty").hidden = featured.length > 0;\n  $("listing-grid").replaceChildren(...state.listings.map((listing) => listingCard(listing)));\n  $("listing-status").textContent = state.listings.length\n    ? `${state.listings.length} listing${state.listings.length === 1 ? "" : "s"}`\n    : "No listings match that search.";\n}\n\nasync function loadListings() {\n  const params = new URLSearchParams();\n  if (state.query) params.set("q", state.query);\n  if (state.category) params.set("category", state.category);\n  const response = await fetch(`/api/directory/listings?${params}`);\n  const payload = await response.json().catch(() => ({}));\n  if (!response.ok) {\n    $("listing-status").textContent = payload.error || "Listings could not be loaded.";\n    return;\n  }\n  state.listings = payload.listings || [];\n  state.categories = payload.categories || [];\n  renderFilters();\n  renderListings();\n}\n\nasync function loadRankings() {\n  const response = await fetch("/api/directory/rankings");\n  const payload = await response.json().catch(() => ({}));\n  const hasRankings = (payload.shops || []).length || (payload.restaurants || []).length;\n  $("rankings-status").textContent = hasRankings\n    ? payload.rankingBasis || ""\n    : payload.message || "Google Maps rankings are unavailable right now.";\n  $("rank-shops").replaceChildren(...(payload.shops || []).map(rankItem));\n  $("rank-eats").replaceChildren(...(payload.restaurants || []).map(rankItem));\n}\n\nfunction showPromoPopup(promo) {\n  if (!promo || sessionStorage.getItem("naserDirectoryPromoDismissed") === promo.id) return;\n  $("promo-pop-title").textContent = promo.headline;\n  $("promo-pop-copy").textContent = `${promo.businessName}: ${promo.details || "Sponsored weekly promo."}`;\n  $("promo-pop-sample").hidden = !promo.sample;\n  const popupHref = httpsHref(promo.websiteUrl);\n  $("promo-pop-link").href = popupHref || "/directory";\n  $("promo-modal").hidden = false;\n  $("promo-pop-dismiss").onclick = () => {\n    sessionStorage.setItem("naserDirectoryPromoDismissed", promo.id);\n    $("promo-modal").hidden = true;\n  };\n}\n\nasync function loadPromos() {\n  const response = await fetch("/api/directory/promos");\n  const payload = await response.json().catch(() => ({}));\n  const promos = payload.promos || [];\n  $("promo-list").replaceChildren(...promos.map(promoCard));\n  $("promo-empty").hidden = promos.length > 0;\n  if (promos[0]) showPromoPopup(promos[0]);\n}\n\nasync function loadPricing() {\n  const response = await fetch("/config/monetization.json");\n  const config = await response.json().catch(() => ({}));\n  const featured = config.directory?.featured || {};\n  if (featured.priceDecided && featured.priceLabel) {\n    $("featured-price").textContent = `Featured spot price: ${featured.priceLabel}`;\n  }\n}\n\n$("directory-search").addEventListener("submit", (event) => {\n  event.preventDefault();\n  state.query = $("directory-q").value.trim();\n  loadListings();\n});\n\ndocument.addEventListener("keydown", (event) => {\n  if (event.key === "Escape" && !$("promo-modal").hidden) $("promo-pop-dismiss").click();\n});\n\nloadPricing();\nloadRankings();\nloadPromos();\nloadListings();\n', "/js/directory-forms.js": 'const $ = (id) => document.getElementById(id);\n\nfunction show(id, message) {\n  const node = $(id);\n  if (!node) return;\n  node.hidden = !message;\n  node.textContent = message || "";\n}\n\nasync function post(path, body) {\n  const response = await fetch(path, {\n    method: "POST",\n    headers: { "Content-Type": "application/json", Accept: "application/json" },\n    body: JSON.stringify(body),\n  });\n  const payload = await response.json().catch(() => ({}));\n  if (!response.ok || payload.ok === false) {\n    throw new Error(payload.error || "The request could not be sent.");\n  }\n  return payload;\n}\n\nfunction bindListing() {\n  const form = $("listing-form");\n  if (!form) return;\n  form.addEventListener("submit", async (event) => {\n    event.preventDefault();\n    show("listing-warning", "");\n    const button = $("listing-submit");\n    button.disabled = true;\n    try {\n      await post("/api/directory/listings", {\n        businessName: $("listing-name").value,\n        category: $("listing-category").value,\n        neighborhood: $("listing-neighborhood").value,\n        websiteUrl: $("listing-website").value,\n        description: $("listing-description").value,\n        contact: $("listing-contact").value,\n        companyWebsite: $("listing-hp").value,\n      });\n      $("listing-form-panel").hidden = true;\n      $("listing-result").hidden = false;\n    } catch (error) {\n      show("listing-warning", error.message);\n    } finally {\n      button.disabled = false;\n    }\n  });\n}\n\nfunction bindPromo() {\n  const form = $("promo-form");\n  if (!form) return;\n  form.addEventListener("submit", async (event) => {\n    event.preventDefault();\n    show("promo-warning", "");\n    const button = $("promo-submit");\n    button.disabled = true;\n    try {\n      await post("/api/directory/promos", {\n        businessName: $("promo-name").value,\n        websiteUrl: $("promo-website").value,\n        headline: $("promo-headline").value,\n        details: $("promo-details").value,\n        weeklyPrice: Number($("promo-price").value),\n        contact: $("promo-contact").value,\n        companyWebsite: $("promo-hp").value,\n      });\n      $("promo-form-panel").hidden = true;\n      $("promo-result").hidden = false;\n    } catch (error) {\n      show("promo-warning", error.message);\n    } finally {\n      button.disabled = false;\n    }\n  });\n}\n\nfunction bindFeatured() {\n  const form = $("featured-form");\n  if (!form) return;\n  form.addEventListener("submit", async (event) => {\n    event.preventDefault();\n    show("featured-warning", "");\n    const button = $("featured-submit");\n    button.disabled = true;\n    try {\n      await post("/api/directory/featured", {\n        businessName: $("featured-name").value,\n        websiteUrl: $("featured-website").value,\n        note: $("featured-note").value,\n        contact: $("featured-contact").value,\n        companyWebsite: $("featured-hp").value,\n      });\n      $("featured-form-panel").hidden = true;\n      $("featured-result").hidden = false;\n    } catch (error) {\n      show("featured-warning", error.message);\n    } finally {\n      button.disabled = false;\n    }\n  });\n}\n\nasync function loadPaymentNotes() {\n  const response = await fetch("/config/monetization.json");\n  const config = await response.json().catch(() => ({}));\n  const directory = config.directory || {};\n  for (const item of directory.promos || []) {\n    const button = item.sku === "promo-10" ? $("promo-pay-10") : item.sku === "promo-20" ? $("promo-pay-20") : null;\n    if (!button || !item.checkoutUrl) continue;\n    let checkout = "";\n    try {\n      const url = new URL(item.checkoutUrl);\n      if (url.protocol === "https:" && url.hostname === "square.link") checkout = url.href;\n    } catch {\n      checkout = "";\n    }\n    if (!checkout) continue;\n    button.href = checkout;\n    button.target = "_blank";\n    button.rel = "noopener noreferrer";\n  }\n  const featuredPrice = $("featured-price");\n  if (featuredPrice && directory.featured?.priceDecided && directory.featured.priceLabel) {\n    featuredPrice.textContent = `Featured spot price: ${directory.featured.priceLabel}`;\n  }\n}\n\nbindListing();\nbindPromo();\nbindFeatured();\nloadPaymentNotes();\n', "/js/admin-directory.js": 'const $ = (id) => document.getElementById(id);\n\nfunction setError(message) {\n  const node = $("admin-error") || $("admin-login-error");\n  if (!node) return;\n  node.hidden = !message;\n  node.textContent = message || "";\n}\n\nasync function api(path, options = {}) {\n  const response = await fetch(path, {\n    credentials: "same-origin",\n    headers: { Accept: "application/json", ...(options.body ? { "Content-Type": "application/json" } : {}) },\n    ...options,\n  });\n  const payload = await response.json().catch(() => ({}));\n  return { response, payload };\n}\n\nfunction card(title, meta, body, actions) {\n  const article = document.createElement("article");\n  article.className = "request-card";\n  const heading = document.createElement("h2");\n  heading.textContent = title;\n  const fine = document.createElement("p");\n  fine.className = "fine";\n  fine.textContent = meta;\n  const copy = document.createElement("p");\n  copy.className = "request-needs";\n  copy.textContent = body;\n  const row = document.createElement("div");\n  row.className = "request-actions";\n  row.append(...actions);\n  article.append(heading, fine, copy, row);\n  return article;\n}\n\nfunction actionButton(label, onClick, className = "ghost") {\n  const button = document.createElement("button");\n  button.type = "button";\n  button.className = className;\n  button.textContent = label;\n  button.addEventListener("click", onClick);\n  return button;\n}\n\nasync function review(kind, id, status, extra = {}) {\n  const { response, payload } = await api(`/api/directory/admin/${kind}/${id}`, {\n    method: "PATCH",\n    body: JSON.stringify({ status, ...extra }),\n  });\n  if (!response.ok) {\n    setError(payload.error || "Could not update that request.");\n    return;\n  }\n  await loadQueue();\n}\n\nfunction listingCard(record) {\n  return card(\n    record.businessName,\n    `${record.status}${record.source === "public" ? " \xB7 Added from public listings" : record.sample ? " \xB7 Sample data" : ""} \xB7 ${record.category || ""}`,\n    `${record.websiteUrl || record.mapsUrl || "No website"} \xB7 ${record.ownerName ? `Owner: ${record.ownerName} \xB7 ` : ""}${record.contact || "No contact"} \xB7 ${record.description || ""}`,\n    [\n      actionButton("Approve", () => review("listings", record.id, "approved"), "primary"),\n      actionButton("Feature", () => review("listings", record.id, "approved", { featured: true })),\n      actionButton("Hide", () => review("listings", record.id, "hidden")),\n      actionButton("Reject", () => review("listings", record.id, "rejected")),\n    ],\n  );\n}\n\nfunction promoCard(record) {\n  return card(\n    record.headline || record.businessName,\n    `${record.status}${record.sample ? " \xB7 Sample data" : ""} \xB7 $${record.weeklyPrice} weekly`,\n    `${record.businessName} \xB7 ${record.websiteUrl} \xB7 ${record.contact || "No contact"}`,\n    [\n      actionButton("Approve", () => review("promos", record.id, "approved"), "primary"),\n      actionButton("Hide", () => review("promos", record.id, "hidden")),\n      actionButton("Reject", () => review("promos", record.id, "rejected")),\n    ],\n  );\n}\n\nfunction featuredCard(record) {\n  return card(\n    record.businessName,\n    `${record.status} \xB7 Featured / Sponsored \xB7 price not yet decided`,\n    `${record.websiteUrl} \xB7 ${record.contact || "No contact"} \xB7 ${record.note || ""}`,\n    [\n      actionButton("Approve", () => review("featured", record.id, "approved"), "primary"),\n      actionButton("Hide", () => review("featured", record.id, "hidden")),\n      actionButton("Reject", () => review("featured", record.id, "rejected")),\n    ],\n  );\n}\n\nasync function loadQueue() {\n  setError("");\n  const { response, payload } = await api("/api/directory/admin");\n  if (response.status === 401) {\n    location.reload();\n    return;\n  }\n  if (!response.ok) {\n    setError(payload.error || "Could not load the directory queue.");\n    return;\n  }\n  const usage = payload.placesUsage || {};\n  if ($("places-usage")) {\n    $("places-usage").textContent =\n      `Google Places requests this month: ${usage.monthCount || 0} of ${usage.monthlyLimit || 960}. Today: ${usage.dayCount || 0} of ${usage.dailyLimit || 32}.`;\n  }\n  $("listing-queue").replaceChildren(...(payload.listings || []).map(listingCard));\n  $("promo-queue").replaceChildren(...(payload.promos || []).map(promoCard));\n  $("featured-queue").replaceChildren(...(payload.featured || []).map(featuredCard));\n}\n\nfunction bindLogin() {\n  const form = $("admin-login");\n  if (!form) return;\n  form.addEventListener("submit", async (event) => {\n    event.preventDefault();\n    setError("");\n    const { response, payload } = await api("/api/admin/login", {\n      method: "POST",\n      body: JSON.stringify({ password: $("admin-password").value }),\n    });\n    if (!response.ok) {\n      setError(payload.error || "Could not sign in.");\n      return;\n    }\n    location.reload();\n  });\n}\n\nfunction bindDashboard() {\n  const logout = $("admin-logout");\n  if (!logout || !$("listing-queue")) return;\n  logout.addEventListener("click", async () => {\n    await api("/api/admin/logout", { method: "POST", body: JSON.stringify({}) });\n    location.reload();\n  });\n  loadQueue();\n}\n\nbindLogin();\nbindDashboard();\n', "/js/admin-requests.js": 'const $ = (id) => document.getElementById(id);\n\nfunction setError(id, message) {\n  const node = $(id);\n  if (!node) return;\n  node.hidden = !message;\n  node.textContent = message || "";\n}\n\nfunction formatWhen(value) {\n  const date = new Date(value);\n  if (Number.isNaN(date.getTime())) return value || "";\n  return new Intl.DateTimeFormat("en-US", {\n    dateStyle: "medium",\n    timeStyle: "short",\n  }).format(date);\n}\n\nfunction statusLabel(status) {\n  if (status === "contacted") return "Contacted";\n  if (status === "done") return "Done";\n  return "New";\n}\n\nasync function api(path, options = {}) {\n  const response = await fetch(path, {\n    credentials: "same-origin",\n    headers: { Accept: "application/json", ...(options.body ? { "Content-Type": "application/json" } : {}) },\n    ...options,\n  });\n  const payload = await response.json().catch(() => ({}));\n  return { response, payload };\n}\n\nfunction renderCounts(counts = {}) {\n  const items = [\n    ["All", counts.total || 0],\n    ["New", counts.new || 0],\n    ["Contacted", counts.contacted || 0],\n    ["Done", counts.done || 0],\n  ];\n  $("request-counts").replaceChildren(\n    ...items.map(([label, count]) => {\n      const badge = document.createElement("span");\n      badge.className = "count-badge";\n      badge.textContent = `${label} ${count}`;\n      return badge;\n    }),\n  );\n}\n\nfunction requestCard(record) {\n  const card = document.createElement("article");\n  card.className = "request-card";\n  card.dataset.id = record.id;\n\n  const top = document.createElement("div");\n  top.className = "request-card-top";\n  const title = document.createElement("h2");\n  title.textContent = record.businessName || "Untitled business";\n  const status = document.createElement("span");\n  status.className = `status-pill status-${record.status || "new"}`;\n  status.textContent = statusLabel(record.status);\n  top.append(title, status);\n\n  const meta = document.createElement("p");\n  meta.className = "fine";\n  meta.textContent = `${record.businessType || "Type not given"} \xB7 ${formatWhen(record.createdAt)}`;\n\n  const needs = document.createElement("p");\n  needs.className = "request-needs";\n  needs.textContent = record.needs || "";\n\n  const contact = document.createElement("p");\n  contact.className = "request-contact";\n  contact.textContent = `Preferred contact: ${record.preferredContact || "Not given"}`;\n\n  const actions = document.createElement("div");\n  actions.className = "request-actions";\n  const label = document.createElement("label");\n  label.textContent = "Status";\n  const select = document.createElement("select");\n  select.setAttribute("aria-label", `Status for ${record.businessName || "request"}`);\n  for (const value of ["new", "contacted", "done"]) {\n    const option = document.createElement("option");\n    option.value = value;\n    option.textContent = statusLabel(value);\n    option.selected = record.status === value;\n    select.append(option);\n  }\n  select.addEventListener("change", async () => {\n    const { response, payload } = await api(`/api/quote-requests/${record.id}`, {\n      method: "PATCH",\n      body: JSON.stringify({ status: select.value }),\n    });\n    if (!response.ok) {\n      setError("admin-error", payload.error || "Could not update that request.");\n      select.value = record.status;\n      return;\n    }\n    await loadRequests();\n  });\n  label.append(select);\n\n  const remove = document.createElement("button");\n  remove.type = "button";\n  remove.className = "ghost danger";\n  remove.textContent = "Delete";\n  remove.addEventListener("click", async () => {\n    if (!confirm(`Delete the quote request from ${record.businessName || "this business"}?`)) return;\n    const { response, payload } = await api(`/api/quote-requests/${record.id}`, { method: "DELETE" });\n    if (!response.ok) {\n      setError("admin-error", payload.error || "Could not delete that request.");\n      return;\n    }\n    await loadRequests();\n  });\n\n  actions.append(label, remove);\n  card.append(top, meta, needs, contact, actions);\n  return card;\n}\n\nasync function loadRequests() {\n  setError("admin-error", "");\n  const { response, payload } = await api("/api/quote-requests");\n  if (response.status === 401) {\n    location.reload();\n    return;\n  }\n  if (!response.ok) {\n    setError("admin-error", payload.error || "Could not load quote requests.");\n    return;\n  }\n  const requests = payload.requests || [];\n  renderCounts(payload.counts || {});\n  $("request-empty").hidden = requests.length > 0;\n  $("request-list").replaceChildren(...requests.map(requestCard));\n}\n\nfunction bindLogin() {\n  const form = $("admin-login");\n  if (!form) return;\n  form.addEventListener("submit", async (event) => {\n    event.preventDefault();\n    setError("admin-login-error", "");\n    const { response, payload } = await api("/api/admin/login", {\n      method: "POST",\n      body: JSON.stringify({ password: $("admin-password").value }),\n    });\n    if (!response.ok) {\n      setError("admin-login-error", payload.error || "Could not sign in.");\n      return;\n    }\n    location.reload();\n  });\n}\n\nfunction bindDashboard() {\n  const logout = $("admin-logout");\n  if (!logout) return;\n  logout.addEventListener("click", async () => {\n    await api("/api/admin/logout", { method: "POST", body: JSON.stringify({}) });\n    location.reload();\n  });\n  loadRequests();\n}\n\nbindLogin();\nbindDashboard();\n', "/config/monetization.json": '{\n  "_help": "Single monetization switchboard for naser.trade. Pro checkout is live. Leave partner and sponsor URLs empty until Naser LLC has a real approved link. Never paste fabricated referral IDs.",\n  "pro": {\n    "enabled": true,\n    "priceLabel": "$12 one-time",\n    "checkoutUrl": "https://square.link/u/hWmeOSsZ",\n    "unlockToken": "",\n    "features": [\n      "Your logo on every weekly card",\n      "Your shop colors",\n      "No naser.trade watermark",\n      "Gold Sign, Night Market, and Minimal looks"\n    ]\n  },\n  "partners": [\n    {\n      "id": "exchange-slot-1",\n      "label": "Local partner slot",\n      "enabled": false,\n      "url": "",\n      "note": "Placeholder. Add a real partner URL only after approval."\n    },\n    {\n      "id": "tool-slot-1",\n      "label": "Tool partner slot",\n      "enabled": false,\n      "url": "",\n      "note": "Placeholder. Add a real tool partner URL only after approval."\n    }\n  ],\n  "sponsor": {\n    "enabled": false,\n    "label": "",\n    "url": "",\n    "imageUrl": ""\n  },\n  "websiteService": {\n    "enabled": true,\n    "name": "Get Your Own Website",\n    "area": "Newport News / Hampton Roads",\n    "managedBy": "Naser LLC"\n  },\n  "websiteInquiry": {\n    "endpoint": "",\n    "contactEmail": "",\n    "note": "The /website form posts to the Worker at /api/quote-requests. Keep contactEmail empty. Never invent a public inbox address."\n  },\n  "directory": {\n    "listingPrice": "free",\n    "promos": [\n      {\n        "sku": "promo-10",\n        "priceLabel": "$10 weekly",\n        "checkoutUrl": "https://square.link/u/dwC6BUDt",\n        "note": "Dedicated $10 weekly sponsored promo link. Do not reuse the $12 Pro card link."\n      },\n      {\n        "sku": "promo-20",\n        "priceLabel": "$20 weekly",\n        "checkoutUrl": "https://square.link/u/4cZonNXb",\n        "note": "Dedicated $20 weekly sponsored promo link. Do not reuse the $12 Pro card link."\n      }\n    ],\n    "featured": {\n      "priceDecided": false,\n      "priceLabel": "",\n      "checkoutUrl": "",\n      "note": "Featured-spot price is not yet decided. Do not publish an invented price as final."\n    }\n  }\n}\n' };
var HTML = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="Follow Hospital Siege development, get playtest updates, and explore NASER community projects.">
  <title>Hospital Siege [BETA] | NASER Projects</title>
  <link rel="stylesheet" href="/styles.css">
  <script>function loadScript(a){var b=document.getElementsByTagName("head")[0],c=document.createElement("script");c.type="text/javascript",c.src="https://tracker.metricool.com/resources/be.js",c.onreadystatechange=a,c.onload=a,b.appendChild(c)}loadScript(function(){beTracker.t({hash:"5567b869320a0c53a9cfb0f7661d5766"})});<\/script>
</head>
<body>
  <div class="grain" aria-hidden="true"></div>
  <header class="shell site-header">
    <a class="brand" href="#top" aria-label="Naser home"><span class="brand-mark">N</span><span>Naser</span></a>
    <nav aria-label="Primary navigation"><a href="#game">Hospital Siege</a><a href="#business-tools">Business tools</a><a href="#projects">Other projects</a><a href="#related-projects">Game servers</a><a href="#roadmap">Q1 plan</a><a href="#legal">Legal</a></nav>
  </header>

  <main id="top">
    <section class="shell hero" id="game" aria-labelledby="hero-title">
      <div class="hero-copy">
        <p class="eyebrow"><span class="pulse"></span> ROBLOX DEVELOPMENT &middot; v0.35 PRIVATE BETA</p>
        <h1 id="hero-title">Hospital Siege<br><em>[BETA]</em></h1>
        <p class="lede">The private beta opens December 23 on Roblox for approved playtesters. Follow development and watch for future playtest openings.</p><p>Development estimates (December 22, 2026): <strong>35% overall</strong> and <strong>about 80% for the map</strong>.</p><p><strong>December 23 update:</strong> Game v0.35, published Roblox build 93; last verified Studio save 173 (unpublished, Dec 22). The experience is private with a 15-player capacity. Version 1.01 is in development; five players per role remains a multiplayer testing goal. Doctor remains locked in the last verified build.</p><p><strong>Public release: on hold.</strong> January 1 is a conditional testing milestone, not a release date. January 2027 is a target only. Follow the development site for updates.</p>
        <div class="hero-actions"><a class="button primary" href="https://hospital.naser.trade/">Follow Hospital Siege</a><a class="button ghost" href="/website">Get a website quote</a></div>
      </div>
      <div class="hero-art" aria-hidden="true">
        <div class="orbit orbit-one"></div>
        <div class="orbit orbit-two"></div>
        <div class="orb orb-main">N</div>
        <span class="spark spark-one"></span><span class="spark spark-two"></span><span class="spark spark-three"></span>
      </div>
    </section>

    <section class="shell" id="teaser" aria-labelledby="teaser-title" style="margin-top:2.5rem;margin-bottom:2.5rem"><p class="eyebrow">TEASER &middot; v0.35 PRIVATE BETA</p><h2 id="teaser-title">Hospital Siege teaser</h2><video controls playsinline preload="metadata" src="/media/hospital-siege-teaser-v2.mp4" style="display:block;width:100%;max-width:960px;aspect-ratio:16/9;border-radius:18px;background:#000" aria-label="Hospital Siege teaser trailer">Your browser can't play this video. <a href="/media/hospital-siege-teaser-v2.mp4">Download the Hospital Siege teaser</a>.</video></section>
    <section class="shell hub" id="business-tools" aria-labelledby="business-tools-title"><div class="hub-copy"><p class="eyebrow">FOR LOCAL BUSINESSES</p><h2 id="business-tools-title">Business tools</h2><p>Request a website quote, add your business to the directory, or sign in to manage your listings and promotional requests.</p></div><div class="hub-actions"><a class="button primary" href="/website">Request a website quote</a><a class="button ghost" href="/directory/list">List your business</a><a class="button ghost" href="/business">Business sign-in</a></div></section>
    <section id="projects" class="shell projects" aria-labelledby="projects-title">
      <div class="section-head">
        <div><p class="eyebrow">SELECTED WORK</p><h2 id="projects-title">More from NASER</h2></div>
          <p class="section-note">Five projects.<br>One builder's desk.</p>
      </div>
      <div class="project-grid">
        <article class="project-card featured trade">
          <div class="card-top"><span class="number">01</span><span class="status live">LIVE</span></div>
          <div class="project-icon">NT</div>
          <h3>NASER.TRADE</h3>
          <p>A public studio for promo cards and websites from the Naser workspace.</p>
          <a class="card-link" href="/website">Open project <span>&rarr;</span></a>
        </article>

        <article class="project-card siege">
          <div class="card-top"><span class="number">02</span><span class="status beta">BETA</span></div>
          <div class="project-icon">HS</div>
          <h3>HOSPITAL SIEGE</h3>
          <p>A tactical Roblox hospital scenario with changing roles and new challenges each round.</p>
          <a class="card-link" href="https://hospital.naser.trade/" target="_blank" rel="noopener noreferrer">Open project <span>&rarr;</span></a>
        </article>





        <article class="project-card hub-card">
          <div class="card-top"><span class="number">03</span><span class="status live">COMMUNITY</span></div>
          <div class="project-icon">NH</div>
          <h3>NASER.HUB</h3>
          <p>A public community space for announcements and project drops.</p>
          <a class="card-link" href="https://discord.gg/CYS5uqkunY" target="_blank" rel="noopener noreferrer">Join the community <span>&rarr;</span></a>
        </article>

        <article class="project-card directory">
          <div class="card-top"><span class="number">04</span><span class="status live">LIVE</span></div>
          <div class="project-icon">757</div>
          <h3>NASER DIRECTORY</h3>
          <p>A public directory for 757 business owners and local projects.</p>
          <a class="card-link" href="/directory">Open directory <span>&rarr;</span></a>
        </article>

        <article class="project-card rcr">
          <div class="card-top"><span class="number">05</span><span class="status live">LIVE</span></div>
          <div class="project-icon">RC</div>
          <h3>RENSSELAER COUNTY ROLEPLAY SERVER</h3>
          <p>Your Roblox roleplay server based around Rensselaer County, New York, founded in March 2025.</p>
          <a class="card-link" href="https://discord.gg/hpcKMK5PN" target="_blank" rel="noopener noreferrer">Visit community <span>&rarr;</span></a>
        </article>
      </div>
    </section>

    <section id="roadmap" class="shell welcome" aria-labelledby="roadmap-title">
      <div class="section-head">
        <div><p class="eyebrow">ROADMAP &middot; JANUARY TO MARCH 2027</p><h2 id="roadmap-title">Q1 2027<br><em>plan.</em></h2></div>
        <p class="section-note">What I&rsquo;m building<br>from January to March.</p>
      </div>
      <div class="guide-grid">
        <article class="guide-card"><span class="number">01</span><h3>Websites for 757 businesses</h3><p>Build custom sites for more Newport News and Hampton Roads businesses. <a href="/website">Request a free quote</a>.</p></article>
        <article class="guide-card"><span class="number">02</span><h3>Hospital Siege</h3><p>Fix the deployment bugs and add a tutorial and a round system by the end of February, then aim to set a public beta date in March.</p></article>
        <article class="guide-card"><span class="number">03</span><h3>naser.trade</h3><p>Keep this site current with announcements straight from Discord, and make it easier to ask for a website.</p></article>
        <article class="guide-card"><span class="number">04</span><h3>NASER HQ</h3><p>More drops and updates for the community. In January I&rsquo;ll decide whether NASER HQ needs its own app on the App Store and Google Play.</p></article>
      </div>
    </section>

    <section id="build" class="shell hub build" aria-labelledby="build-title">
      <div class="hub-copy"><p class="eyebrow">PERSONAL PAGES</p><h2 id="build-title">Make your page<br><em>your own.</em></h2><p>Create a simple personal page for your work, links, and next project.</p></div>
      <div class="hub-actions"><a class="button primary" href="/build">Start building &rarr;</a><a class="hub-domain" href="/directory">757 business directory <span>&rarr;</span></a></div>
    </section>

    <section id="hub" class="shell hub" aria-labelledby="hub-title">
      <div class="hub-copy"><p class="eyebrow">NASER HUB COMMUNITY</p><h2 id="hub-title">The public room<br><em>for everything else.</em></h2><p>A place for announcements and project drops.</p></div>
      <div class="hub-actions"><a class="button primary" href="https://discord.gg/CYS5uqkunY" target="_blank" rel="noopener noreferrer">Join Naser Discord &rarr;</a><a class="hub-domain" href="/hub">Community details <span>&rarr;</span></a></div>
    </section>

    <section id="welcome" class="shell welcome" aria-labelledby="welcome-title">
      <div class="section-head">
        <div><p class="eyebrow">NASER HQ WELCOME GUIDE</p><h2 id="welcome-title">Connect.<br><em>Build. Grow.</em></h2></div>
        <p class="section-note">A starting point for<br>new community members.</p>
      </div>
      <div class="guide-grid">
        <article class="guide-card"><span class="number">01</span><h3>Read the rules</h3><p>Review the community rules and the NASER LLC policy notice before participating.</p></article>
        <article class="guide-card"><span class="number">02</span><h3>Introduce yourself</h3><p>Share your interests and goals. Keep passwords verification codes and personal information private.</p></article>
        <article class="guide-card"><span class="number">03</span><h3>Explore the rooms</h3><p>Meet other members and find ways to collaborate.</p></article>
        <article class="guide-card"><span class="number">04</span><h3>Build your page</h3><p>Use <a href="https://naser.trade/" target="_blank" rel="noopener noreferrer">naser.trade</a> to build your creator page. Share your latest work on the Hub.</p></article>
      </div>
      <div class="welcome-bottom"><p><strong>Community opportunities:</strong> creator networking and project collaboration.</p><a class="button ghost" href="https://discord.gg/CYS5uqkunY" target="_blank" rel="noopener noreferrer">Join NASER HQ &rarr;</a></div>
    </section>

    <section id="about" class="shell about" aria-labelledby="about-title">
      <div class="about-label"><p class="eyebrow">ABOUT</p><span class="about-line"></span></div>
      <div class="about-copy"><h2 id="about-title">Build it. Test it.<br><em>Keep moving.</em></h2><p>I&rsquo;m Naser. I&rsquo;m an independent builder working on web products and creator tools. I also explore markets, communities, and game systems. This page is the front door. Each project has its own room.</p></div>
    </section>

    <section id="legal" class="shell legal" aria-labelledby="legal-title">
      <div class="section-head">
        <div><p class="eyebrow">POLICY UPDATE</p><h2 id="legal-title">NASER LLC<br><em>Official Legal Notice</em></h2></div>
        <p class="section-note">Effective December 9, 2026. Updated December 23, 2026.<br>Community and project policy.</p>
      </div>
      <div class="legal-copy">
        <p>This community is officially operated by Naser LLC, a Virginia limited liability company.</p>
        <h3>01 | Community Access</h3>
        <ul><li>Minimum age: 13 years old.</li><li>Paid memberships: 18 years or older.</li><li>All members must follow Discord&rsquo;s Terms of Service, Community Guidelines, and NASER community policies.</li></ul>
        <h3>02 | Staff &amp; Employment</h3>
        <ul><li>Staff applicants must demonstrate maturity, professionalism, and reliability.</li><li>HR oversees recruitment, promotions, and disciplinary decisions.</li><li>Community participation is voluntary.</li><li>Employment and compensation follow applicable labor laws.</li><li>Staff permissions do not establish company ownership or contractual authority.</li></ul>
        <h3>03 | Payments &amp; Memberships</h3>
        <ul><li>Payments go only through Naser LLC\u2019s Square checkout.</li><li>Staff must not request unauthorized personal payments.</li><li>Membership purchases do not guarantee staff positions or administrative privileges.</li></ul>
        <h3>04 | Privacy &amp; Security</h3>
        <ul><li>Sharing confidential information is prohibited.</li><li>Members must protect their account credentials.</li><li>Payment verification must not expose sensitive financial or personal information.</li></ul>
        <h3>05 | Official Sites &amp; Policies</h3>
        <p><a href="https://naser.trade/" target="_blank" rel="noopener noreferrer">Naser Trade</a><br><a href="https://discord.gg/CYS5uqkunY" target="_blank" rel="noopener noreferrer">Naser Community</a></p>
         <p><a href="/terms">Terms</a><br><a href="/privacy">Privacy</a><br><a href="/refunds">Refunds</a><br><a href="/disclaimer">Disclaimer</a><br><a href="/support">Support</a><br><a href="/u/naser">Official profile</a></p>
        <h3>06 | Enforcement</h3>
        <p>NASER LLC reserves the right to restrict or remove community access for policy violations, subject to applicable law. Contact SUPPORT for legal inquiries, complaints, reports, or appeals.</p>
        <p class="legal-small">&copy; 2026 Naser LLC. All rights reserved.</p>
      </div>
    </section>
  <section id="related-projects" class="shell hub" aria-labelledby="related-title"><div class="hub-copy"><p class="eyebrow">COMMUNITY &amp; SIDE PROJECTS</p><h2 id="related-title">Game servers</h2><ul><li><strong>Hospital Siege Discord:</strong> dedicated game server coming soon. Follow NASER HQ for playtest announcements in the meantime.</li></ul><p class="section-note"><strong>Discord role:</strong> Join the dedicated Hospital Siege Discord and the role is assigned automatically. Roblox beta access is separate and limited to approved playtesters.</p><p><strong>Doctor reward:</strong> The Discord role is automatic on joining. The in-game Doctor unlock has not been confirmed. The dedicated server invite is not posted here yet.</p><ul><li><strong>Rensselaer County Roleplay:</strong> a separate Roblox game for special roleplay sessions, coming soon. <a href="https://discord.gg/hpcKMK5PN" target="_blank" rel="noopener noreferrer">Join the Rensselaer County Discord</a></li></ul></div></section></main>

  <footer class="shell site-footer"><span>&copy; 2026 NASER LLC</span><span>BUILT IN PUBLIC</span></footer>
</body>
</html>
`;
var CSS = `@import url('https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&family=Space+Grotesk:wght@400;500;600;700&display=swap');

:root { --bg: #0b0d0f; --panel: #111518; --line: #263036; --text: #eef3f1; --muted: #9aa8a5; --acid: #d8f36b; --aqua: #79e6d3; --orange: #ff9d6b; }
* { box-sizing: border-box; }
html { scroll-behavior: smooth; }
body { margin: 0; color: var(--text); background: var(--bg); font-family: 'Space Grotesk', system-ui, sans-serif; overflow-x: hidden; }
body::before { content: ''; position: fixed; inset: 0; pointer-events: none; background: radial-gradient(circle at 70% 10%, rgba(121,230,211,.11), transparent 25rem), radial-gradient(circle at 5% 80%, rgba(216,243,107,.07), transparent 28rem); }
.grain { position: fixed; inset: 0; opacity: .04; pointer-events: none; background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 140 140' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='.55'/%3E%3C/svg%3E"); }
.shell { width: min(1120px, calc(100% - 48px)); margin-inline: auto; }
.site-header { display: flex; justify-content: space-between; align-items: center; padding: 26px 0; border-bottom: 1px solid var(--line); }
.brand { display: inline-flex; align-items: center; gap: 10px; color: var(--text); text-decoration: none; font-weight: 700; letter-spacing: -.03em; font-size: 1.05rem; }
.brand-mark { display: grid; place-items: center; width: 28px; height: 28px; color: var(--bg); background: var(--acid); border-radius: 50%; font-size: .85rem; }
.dim { color: var(--muted); font-weight: 400; }
nav { display: flex; align-items: center; gap: 26px; }
nav a, .eyebrow, .status, .number, .site-footer, .card-link { font-family: 'DM Mono', monospace; }
nav a { color: var(--muted); text-decoration: none; font-size: .78rem; transition: color .2s ease; } nav a:hover { color: var(--text); }
nav .nav-cta { color: var(--bg); background: var(--acid); padding: 10px 14px; border-radius: 999px; }
.hero { min-height: 650px; display: grid; grid-template-columns: 1.05fr .95fr; align-items: center; gap: 60px; }
.eyebrow { color: var(--muted); font-size: .7rem; letter-spacing: .14em; margin: 0 0 22px; } .pulse { display: inline-block; width: 7px; height: 7px; margin-right: 8px; border-radius: 50%; background: var(--acid); box-shadow: 0 0 14px var(--acid); }
h1, h2, h3, p { margin-top: 0; } h1 { max-width: 680px; margin-bottom: 24px; font-size: clamp(4rem, 8vw, 7rem); line-height: .88; letter-spacing: -.09em; } h1 em, h2 em { color: var(--acid); font-style: normal; }
.lede { max-width: 470px; color: var(--muted); font-size: 1.18rem; line-height: 1.55; }
.hero-actions { display: flex; gap: 12px; margin-top: 34px; flex-wrap: wrap; }
.button { display: inline-flex; align-items: center; gap: 12px; border: 1px solid var(--line); border-radius: 999px; padding: 13px 17px; font-size: .82rem; font-family: 'DM Mono', monospace; text-decoration: none; transition: transform .2s ease, border-color .2s ease; } .button:hover { transform: translateY(-2px); border-color: var(--acid); }
.primary { color: var(--bg); background: var(--acid); border-color: var(--acid); } .ghost { color: var(--text); }
.hero-art { position: relative; height: 380px; display: grid; place-items: center; }
.orb { position: relative; z-index: 2; display: grid; place-items: center; width: 170px; height: 170px; color: var(--bg); background: linear-gradient(145deg, var(--acid), #9dbc52); border-radius: 50%; font-size: 5rem; font-weight: 700; letter-spacing: -.12em; box-shadow: 0 0 70px rgba(216,243,107,.2); transform: rotate(-10deg); }
.orbit { position: absolute; width: 320px; height: 145px; border: 1px solid rgba(121,230,211,.35); border-radius: 50%; transform: rotate(-25deg); } .orbit-two { width: 390px; height: 185px; transform: rotate(44deg); border-color: rgba(216,243,107,.25); }
.spark { position: absolute; width: 8px; height: 8px; border-radius: 50%; background: var(--aqua); box-shadow: 0 0 18px var(--aqua); } .spark-one { top: 28%; left: 17%; } .spark-two { right: 14%; top: 26%; background: var(--orange); box-shadow: 0 0 18px var(--orange); } .spark-three { bottom: 18%; left: 29%; }
.projects { padding: 80px 0 120px; border-top: 1px solid var(--line); } .section-head { display: flex; justify-content: space-between; align-items: end; margin-bottom: 32px; } .section-head h2, .about h2 { font-size: clamp(2.3rem, 5vw, 4rem); line-height: .95; letter-spacing: -.07em; margin: 0; } .section-note { margin: 0; color: var(--muted); text-align: right; font-size: .85rem; line-height: 1.45; }
.project-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 14px; }
.project-card { min-height: 330px; padding: 26px; border: 1px solid var(--line); background: rgba(17,21,24,.8); display: flex; flex-direction: column; position: relative; overflow: hidden; transition: transform .25s ease, border-color .25s ease; } .project-card:hover { transform: translateY(-4px); border-color: #536067; } .project-card::after { content: ''; position: absolute; width: 180px; height: 180px; right: -55px; bottom: -70px; border-radius: 50%; opacity: .13; background: var(--accent, var(--acid)); filter: blur(1px); }
.trade { --accent: var(--acid); } .siege { --accent: var(--orange); } .market { --accent: var(--aqua); } .intelligence { --accent: #b7a4ff; } .hub-card { --accent: #ff77c8; } .directory { --accent: #79e6d3; } .rcr { --accent: #f4c95d; }
.card-top { display: flex; justify-content: space-between; align-items: center; } .number { color: var(--muted); font-size: .72rem; } .status { padding: 5px 8px; font-size: .6rem; letter-spacing: .08em; border: 1px solid currentColor; border-radius: 999px; } .live { color: var(--acid); } .beta { color: var(--orange); } .private { color: var(--aqua); } .community { color: #f4c95d; }
.project-icon { width: 48px; height: 48px; display: grid; place-items: center; margin: 30px 0 20px; color: var(--bg); background: var(--accent); font-size: .72rem; font-weight: 700; border-radius: 12px; }
.project-card h3 { margin-bottom: 10px; font-size: 1.35rem; letter-spacing: -.04em; } .project-card p { max-width: 390px; color: var(--muted); line-height: 1.55; font-size: .92rem; }
.card-link { position: relative; z-index: 1; margin-top: auto; color: var(--text); text-decoration: none; font-size: .74rem; } .card-link span { color: var(--accent); margin-left: 7px; } .card-link:hover { color: var(--accent); } .muted-link { color: #66747a; cursor: default; }
.about { display: grid; grid-template-columns: .35fr 1fr; gap: 50px; padding: 85px 0 110px; border-top: 1px solid var(--line); } .about-label { display: flex; gap: 18px; } .about-label .eyebrow { margin: 5px 0 0; } .about-line { width: 1px; height: 60px; background: var(--acid); } .about-copy p { max-width: 540px; margin: 25px 0 0; color: var(--muted); font-size: 1.08rem; line-height: 1.65; }
.hub { display: flex; justify-content: space-between; align-items: end; gap: 30px; padding: 72px 0; border-top: 1px solid var(--line); border-bottom: 1px solid var(--line); } .hub h2 { margin: 0; font-size: clamp(2.3rem, 5vw, 4rem); line-height: .95; letter-spacing: -.07em; } .hub-copy > p:last-child { max-width: 500px; margin: 23px 0 0; color: var(--muted); line-height: 1.6; } .hub-actions { display: flex; align-items: center; gap: 20px; flex-wrap: wrap; justify-content: flex-end; } .hub-domain { color: var(--aqua); font-family: 'DM Mono', monospace; font-size: .75rem; text-decoration: none; } .hub-domain span { margin-left: 6px; }
.legal { padding: 85px 0 110px; border-top: 1px solid var(--line); } .legal-copy { max-width: 780px; color: var(--muted); line-height: 1.65; } .legal-copy h3 { margin: 28px 0 8px; color: var(--text); font-size: 1rem; } .legal-copy ul { margin: 0; padding-left: 22px; } .legal-copy a { color: var(--aqua); } .legal-small { color: #657276; font-family: 'DM Mono', monospace; font-size: .72rem; margin-top: 28px; }
.builder { padding: 72px 0 110px; border-top: 1px solid var(--line); } .builder-grid { display: grid; grid-template-columns: .75fr 1.25fr; gap: 18px; align-items: start; } .builder-form, .builder-preview { border: 1px solid var(--line); background: rgba(17,21,24,.8); padding: 24px; } .builder-form { display: grid; gap: 16px; } .builder-form label { display: grid; gap: 7px; color: var(--muted); font-family: 'DM Mono', monospace; font-size: .72rem; } .builder-form input, .builder-form textarea { width: 100%; border: 1px solid var(--line); border-radius: 8px; padding: 12px; color: var(--text); background: var(--bg); font: inherit; } .builder-form textarea { min-height: 110px; resize: vertical; } .builder-preview { min-height: 390px; display: flex; align-items: center; } .preview-card { width: 100%; padding: 34px; border: 1px solid rgba(216,243,107,.35); background: linear-gradient(145deg, rgba(216,243,107,.08), rgba(121,230,211,.05)); } .preview-card h2 { margin: 0 0 8px; font-size: clamp(2rem, 5vw, 4rem); line-height: .95; letter-spacing: -.07em; } .preview-card .preview-headline { color: var(--acid); font-size: 1.1rem; } .preview-card .preview-bio { max-width: 540px; margin: 22px 0; color: var(--muted); line-height: 1.6; } .preview-links { display: flex; flex-wrap: wrap; gap: 10px; } .preview-links a { color: var(--bg); background: var(--acid); border-radius: 999px; padding: 10px 14px; font-family: 'DM Mono', monospace; font-size: .72rem; text-decoration: none; }
.welcome { padding: 85px 0 100px; border-top: 1px solid var(--line); } .guide-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; } .guide-card { min-height: 220px; padding: 22px; border: 1px solid var(--line); background: rgba(17,21,24,.62); } .guide-card h3 { margin: 35px 0 10px; font-size: 1.05rem; } .guide-card p { color: var(--muted); line-height: 1.55; font-size: .88rem; } .guide-card a { color: var(--aqua); } .welcome-bottom { display: flex; align-items: center; justify-content: space-between; gap: 24px; margin-top: 20px; padding: 22px; border: 1px solid var(--line); } .welcome-bottom p { max-width: 690px; margin: 0; color: var(--muted); line-height: 1.55; font-size: .9rem; }
.site-footer { display: flex; justify-content: space-between; padding: 22px 0 28px; border-top: 1px solid var(--line); color: #657276; font-size: .65rem; letter-spacing: .08em; }
@media (max-width: 900px) { .guide-grid { grid-template-columns: repeat(2, 1fr); } }
@media (max-width: 760px) { .shell { width: min(100% - 32px, 560px); } nav a:not(.nav-cta) { display: none; } .hero { min-height: auto; grid-template-columns: 1fr; gap: 18px; padding: 90px 0 50px; } .hero-art { height: 270px; order: -1; } .orb { width: 130px; height: 130px; font-size: 4rem; } .orbit { width: 270px; } .orbit-two { width: 310px; } h1 { font-size: clamp(3.7rem, 17vw, 6rem); } .section-head { display: block; } .section-note { margin-top: 18px; text-align: left; } .project-grid, .guide-grid { grid-template-columns: 1fr; } .hub { display: block; } .hub-actions { justify-content: flex-start; margin-top: 28px; } .welcome-bottom { display: block; } .welcome-bottom .button { margin-top: 18px; } .about { grid-template-columns: 1fr; gap: 24px; } .about-label { align-items: center; } .about-line { width: 60px; height: 1px; } .builder-grid { grid-template-columns: 1fr; } .site-footer { display: block; line-height: 2; } }
`;
var BUILD = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="Build a simple personal page with Naser.">
  <title>Build your personal page | Naser</title>
  <link rel="stylesheet" href="/styles.css">
</head>
<body>
  <div class="grain" aria-hidden="true"></div>
  <header class="shell site-header">
    <a class="brand" href="/" aria-label="Naser home"><span class="brand-mark">N</span><span>Naser</span></a>
    <nav aria-label="Primary navigation"><a href="/#projects">Projects</a><a href="/directory">Directory</a><a href="/#about">About</a><a href="/#legal">Legal</a></nav>
  </header>
  <main class="shell builder">
    <p class="eyebrow">PERSONAL PAGE BUILDER</p>
    <h1>Make your page<br><em>your own.</em></h1>
    <p class="lede">Fill this out, preview your page, and download a ready-to-share HTML file.</p>
    <div class="builder-grid">
      <form class="builder-form" id="page-form">
        <label>Name<input id="page-name" value="Your name" maxlength="60"></label>
        <label>Headline<input id="page-headline" value="I make things on the internet." maxlength="100"></label>
        <label>About you<textarea id="page-bio" maxlength="300">Tell people what you do and what you are building.</textarea></label>
        <label>Website link<input id="page-site" type="url" placeholder="https://example.com"></label>
        <label>Community link<input id="page-community" type="url" placeholder="https://discord.gg/..."></label>
        <button class="button primary" type="submit">Download my page &rarr;</button>
      </form>
      <section class="builder-preview" aria-label="Live preview">
        <div class="preview-card" id="preview-card"></div>
      </section>
    </div>
  </main>
  <footer class="shell site-footer"><span>&copy; 2026 NASER LLC</span><span>BUILT IN PUBLIC</span></footer>
  <script>
    const form = document.getElementById('page-form');
    const preview = document.getElementById('preview-card');
    const fields = ['page-name', 'page-headline', 'page-bio', 'page-site', 'page-community'];
      const clean = value => value.replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
      const safeUrl = value => {
        try {
          const url = new URL(value, window.location.href);
          return ['http:', 'https:'].includes(url.protocol) ? clean(url.href) : '';
        } catch {
          return '';
        }
      };
      const render = () => {
      const name = clean(document.getElementById('page-name').value || 'Your name');
      const headline = clean(document.getElementById('page-headline').value || 'I make things on the internet.');
      const bio = clean(document.getElementById('page-bio').value || 'Tell people what you do.');
       const site = safeUrl(document.getElementById('page-site').value.trim());
       const community = safeUrl(document.getElementById('page-community').value.trim());
      preview.innerHTML = \`<h2>\${name}</h2><p class="preview-headline">\${headline}</p><p class="preview-bio">\${bio}</p><div class="preview-links">\${site ? \`<a href="\${site}" target="_blank" rel="noopener noreferrer">Website</a>\` : ''}\${community ? \`<a href="\${community}" target="_blank" rel="noopener noreferrer">Community</a>\` : ''}</div>\`;
    };
    fields.forEach(id => document.getElementById(id).addEventListener('input', render));
    form.addEventListener('submit', event => {
      event.preventDefault();
      const name = clean(document.getElementById('page-name').value || 'Your name');
      const headline = clean(document.getElementById('page-headline').value || 'I make things on the internet.');
      const bio = clean(document.getElementById('page-bio').value || 'Tell people what you do.');
       const site = safeUrl(document.getElementById('page-site').value.trim());
       const community = safeUrl(document.getElementById('page-community').value.trim());
      const links = \`\${site ? \`<a href="\${site}" target="_blank" rel="noopener noreferrer">Website</a>\` : ''}\${community ? \`<a href="\${community}" target="_blank" rel="noopener noreferrer">Community</a>\` : ''}\`;
      const doc = \`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>\${name}</title><style>body{margin:0;min-height:100vh;display:grid;place-items:center;padding:24px;background:#0b0d0f;color:#eef3f1;font:18px system-ui,sans-serif}main{max-width:680px;padding:48px;border:1px solid #263036;border-radius:20px}h1{font-size:clamp(2.5rem,8vw,5rem);line-height:.95;margin:0 0 12px}h2{color:#d8f36b;font-size:1.1rem}p{color:#9aa8a5;line-height:1.6}.links{display:flex;gap:10px;flex-wrap:wrap}.links a{color:#0b0d0f;background:#d8f36b;padding:10px 14px;border-radius:99px;text-decoration:none}</style></head><body><main><h1>\${name}</h1><h2>\${headline}</h2><p>\${bio}</p><div class="links">\${links}</div></main></body></html>\`;
      const blob = new Blob([doc], {type: 'text/html'});
      const link = document.createElement('a'); link.href = URL.createObjectURL(blob); link.download = \`\${(name || 'personal-page').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.html\`; link.click(); URL.revokeObjectURL(link.href);
    });
    render();
  <\/script>
</body>
</html>
`;
var DIRECTORY_URL = "https://naser-trade-directory-preview.rosexdev1.workers.dev/directory";
var PAGES = { "/terms": `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="description" content="Terms for naser.trade, Naser LLC services and NASER community spaces."><title>Terms | Naser LLC</title><link rel="canonical" href="https://www.naser.trade/terms"><link rel="stylesheet" href="/styles.css"></head><body><div class="grain" aria-hidden="true"></div><header class="shell site-header"><a class="brand" href="/" aria-label="Naser home"><span class="brand-mark">N</span><span>Naser</span></a><nav aria-label="Primary navigation"><a href="/#projects">Projects</a><a href="/#build">Build</a><a href="/directory">Directory</a><a href="/#about">About</a><a href="/#legal">Legal</a></nav></header><main class="shell legal"><p class="eyebrow">SITE TERMS</p><h1>Terms</h1><div class="legal-copy"><p>Effective December 23, 2026.</p>
<p>These terms cover naser.trade, the NASER HQ app, Naser LLC\u2019s services and its official community spaces. They are run by Naser LLC, a Virginia limited liability company in Newport News, Virginia. By using them, you agree to these terms.</p><p>Naser LLC is owned by its CEO, Gulwais Fazlee, and managed by Meelad Naser Fazlee.</p>
<h3>Using the site</h3><p>Use the site lawfully and respectfully. Don\u2019t impersonate Naser LLC or its staff, send spam or false requests, or try to reach systems or information that aren\u2019t yours.</p>
<h3>Age</h3><p>You must be at least 13 to use naser.trade and NASER community spaces, and 18 or older to buy a service or send a paid request.</p>
<h3>Services and prices</h3><ul><li><strong>Website package:</strong> $400, quoted to you before any work starts.</li><li><strong>757 business directory:</strong> a basic listing is free. Sponsored promos are $10 or $20 per week, and a featured spot is $12 one time.</li></ul><p>The price shown when you make a request is the price that applies. Naser LLC reviews every listing and paid request and may decline one. Paying doesn\u2019t publish anything by itself.</p>
<h3>Payments</h3><p>All payments go through Naser LLC\u2019s Square checkout. Staff will never ask you to pay by direct message, gift card, crypto or a personal account. See <a href="/refunds">Refunds</a> for refunds.</p>
<h3>Your content</h3><p>When you send a listing, logo, text or link, you confirm you have the right to share it, and you let Naser LLC show it on naser.trade and its official channels to run the directory and your project. You can ask us to remove it.</p>
<h3>Other services</h3><p>Discord, Roblox, Square, Facebook, Instagram, Nextdoor, X and TikTok have their own terms, which apply when you use them. Hospital Siege is a Roblox experience and follows Roblox\u2019s rules.</p>
<h3>Availability and liability</h3><p>Projects may change, pause or be removed as they are built. The site is provided as it is, without promises that it will always be available or error free. To the extent the law allows, Naser LLC is not responsible for indirect losses from using the site, and its total responsibility for a paid service is limited to what you paid for it.</p>
<h3>Law</h3><p>These terms are governed by the laws of Virginia.</p>
<h3>Official Naser LLC channels</h3><p>These are the only places that speak for Naser LLC. Check the name before you follow or reply.</p><ul><li><strong>The face of Naser LLC:</strong> Nextdoor (naser.trade business page), Facebook (naser.trade Page), Instagram (<a href="https://www.instagram.com/757naserllc">@757naserllc</a>), Discord (<a href="https://discord.gg/CYS5uqkunY">Naser Discord</a>, owner dev.naser). Facebook and Instagram are Naser LLC's Meta accounts.</li><li><strong>Main hubs for news and help:</strong> X (<a href="https://x.com/devnaserhim">@devnaserhim</a>), Nextdoor, Facebook and Discord.</li><li><strong>Also from Naser LLC:</strong> TikTok <a href="https://www.tiktok.com/@nasertrade">@nasertrade</a>, Roblox <a href="https://www.roblox.com/users/9781784676/profile">DeveloperNaser</a> and the <a href="https://www.roblox.com/communities/784391705">backyards studios</a> group.</li></ul><p>Naser LLC staff will never message you first to ask for money, gift cards, crypto, a password, a verification code or card details.</p>
<h3>Contact</h3><p>Support: <a href="mailto:{{SUPPORT_EMAIL}}">{{SUPPORT_EMAIL}}</a>. Legal notices: <a href="mailto:{{LEGAL_EMAIL}}">{{LEGAL_EMAIL}}</a>.</p></div><p class="legal-links"><a href="/terms">Terms</a> \xB7 <a href="/privacy">Privacy</a> \xB7 <a href="/refunds">Refunds</a> \xB7 <a href="/disclaimer">Disclaimer</a> \xB7 <a href="/support">Support</a></p><p><a class="button ghost" href="/">Back to Naser</a></p></main><footer class="shell site-footer"><span>&copy; 2026 Naser LLC</span><span>BUILT IN PUBLIC</span></footer></body></html>`, "/privacy": `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="description" content="How Naser LLC handles information on naser.trade and in the NASER HQ app."><title>Privacy | Naser LLC</title><link rel="canonical" href="https://www.naser.trade/privacy"><link rel="stylesheet" href="/styles.css"></head><body><div class="grain" aria-hidden="true"></div><header class="shell site-header"><a class="brand" href="/" aria-label="Naser home"><span class="brand-mark">N</span><span>Naser</span></a><nav aria-label="Primary navigation"><a href="/#projects">Projects</a><a href="/#build">Build</a><a href="/directory">Directory</a><a href="/#about">About</a><a href="/#legal">Legal</a></nav></header><main class="shell legal"><p class="eyebrow">PRIVACY</p><h1>Privacy</h1><div class="legal-copy"><p>Last updated: December 23, 2026.</p>
<p>naser.trade and the NASER HQ app are run by Naser LLC, a Virginia limited liability company in Newport News, Virginia. This page says what information we get, why, and what you can ask us to do with it.</p>
<h3>NASER HQ app</h3><p>The NASER HQ app is made by Naser LLC in Newport News, Virginia. It shows public information from naser.trade: official announcements, the Newport News business directory and Naser LLC\u2019s official accounts.</p><p>To do that, the app downloads this public information from naser.trade and keeps a copy on your device so it works offline. Directory searches stay on your device. Naser LLC doesn\u2019t ask for or receive your name, contacts, location or anything you type in the app, and deleting the app removes the saved copy.</p><p>Like any website, naser.trade and its host, Cloudflare, may log technical details of each request, such as your IP address, to keep the service running and secure.</p><p>The app has no account or sign-in, takes no payments, and has no ads or analytics. Links in the app open naser.trade and other websites in your browser, where those sites\u2019 own privacy policies apply.</p><p>The app doesn\u2019t knowingly collect information from anyone, including children.</p>
<h3>What this website collects</h3><ul>
<li><strong>Website requests.</strong> When you ask for a website, we keep your business name, type of business, what you need, how you want to be contacted and your browser type, so we can reply. We keep the request until we delete it.</li>
<li><strong>757 business directory.</strong> When you send a listing, sponsored promo or featured spot request, we keep the business details and contact you enter. Approved listings are shown publicly, without your contact details unless you put them in the listing text.</li>
<li><strong>Business sign-in.</strong> If you sign in with Google or Apple, they share your name and email address with us, and we keep them with your account ID so your requests stay linked to you. The sign-in cookie lasts up to 12 hours.</li>
<li><strong>Abuse protection.</strong> We use your IP address to count form sends and wrong passwords, so we can slow down spam. These counts reset after 15 to 60 minutes.</li>
<li><strong>Visit statistics.</strong> The home page uses Metricool to count visits. Metricool may record the page you viewed, the site that sent you, your device and browser, and an approximate location, and it may use cookies to do this.</li>
<li><strong>Announcements.</strong> Announcements on the site are posted by Naser LLC staff from Discord. We store the announcement and the staff member\u2019s Discord name and ID.</li>
<li><strong>Hosting.</strong> The site runs on Cloudflare, which processes every request and may keep standard security logs.</li></ul>
<h3>Payments</h3><p>Payments to Naser LLC go through Square. You enter your card on Square\u2019s own checkout page, so Naser LLC never sees or stores your full card number. Square shares a record of the payment with us, such as your name, the amount and the email you gave Square. Square\u2019s privacy policy applies to what you enter there.</p>
<h3>How we use information</h3><p>We use it to answer you, review and show directory listings, deliver the services you buy, keep the site working and safe, and meet legal duties such as tax records. We don\u2019t sell personal information, and we don\u2019t show ads on naser.trade.</p>
<h3>Who we share it with</h3><p>Only the services that run the site and payments for us (Cloudflare, Square, Google or Apple sign-in, Metricool and Discord), or when the law requires it.</p>
<h3>Your choices</h3><p>You can ask to see, correct or delete the information we hold about you by emailing <a href="mailto:{{SUPPORT_EMAIL}}">{{SUPPORT_EMAIL}}</a>. Signed-in businesses can edit or withdraw their directory requests on the <a href="/business">business page</a>.</p>
<h3>Children</h3><p>naser.trade is not meant for children under 13, and we don\u2019t knowingly collect their information. If you think a child under 13 sent us information, email us and we will delete it. Hospital Siege runs on Roblox, under Roblox\u2019s own rules and privacy policy.</p>
<h3>Official Naser LLC channels</h3><p>These are the only places that speak for Naser LLC. Check the name before you follow or reply.</p><ul><li><strong>The face of Naser LLC:</strong> Nextdoor (naser.trade business page), Facebook (naser.trade Page), Instagram (<a href="https://www.instagram.com/757naserllc">@757naserllc</a>), Discord (<a href="https://discord.gg/CYS5uqkunY">Naser Discord</a>, owner dev.naser). Facebook and Instagram are Naser LLC's Meta accounts.</li><li><strong>Main hubs for news and help:</strong> X (<a href="https://x.com/devnaserhim">@devnaserhim</a>), Nextdoor, Facebook and Discord.</li><li><strong>Also from Naser LLC:</strong> TikTok <a href="https://www.tiktok.com/@nasertrade">@nasertrade</a>, Roblox <a href="https://www.roblox.com/users/9781784676/profile">DeveloperNaser</a> and the <a href="https://www.roblox.com/communities/784391705">backyards studios</a> group.</li></ul><p>Naser LLC staff will never message you first to ask for money, gift cards, crypto, a password, a verification code or card details.</p>
<h3>Changes and questions</h3><p>If this policy changes, we update the date at the top. Questions go to <a href="mailto:{{SUPPORT_EMAIL}}">{{SUPPORT_EMAIL}}</a>, or see <a href="/support">Support</a>.</p></div><p class="legal-links"><a href="/terms">Terms</a> \xB7 <a href="/privacy">Privacy</a> \xB7 <a href="/refunds">Refunds</a> \xB7 <a href="/disclaimer">Disclaimer</a> \xB7 <a href="/support">Support</a></p><p><a class="button ghost" href="/">Back to Naser</a></p></main><footer class="shell site-footer"><span>&copy; 2026 Naser LLC</span><span>BUILT IN PUBLIC</span></footer></body></html>`, "/support": `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="description" content="Get help with naser.trade, Naser LLC services and the NASER HQ app."><title>Support | Naser LLC</title><link rel="canonical" href="https://www.naser.trade/support"><link rel="stylesheet" href="/styles.css"></head><body><div class="grain" aria-hidden="true"></div><header class="shell site-header"><a class="brand" href="/" aria-label="Naser home"><span class="brand-mark">N</span><span>Naser</span></a><nav aria-label="Primary navigation"><a href="/#projects">Projects</a><a href="/#build">Build</a><a href="/directory">Directory</a><a href="/#about">About</a><a href="/#legal">Legal</a></nav></header><main class="shell legal"><p class="eyebrow">SUPPORT</p><h1>Support</h1><div class="legal-copy"><p>Need help with naser.trade, a Naser LLC service or the NASER HQ app? Open a ticket in the <a href="https://discord.gg/CYS5uqkunY">Naser Discord</a>, or email <a href="mailto:{{SUPPORT_EMAIL}}">{{SUPPORT_EMAIL}}</a>. We aim to reply within 2 business days.</p>
<h3>Common questions</h3><p><strong>Does the app work offline?</strong> Yes. It keeps the last news and directory it downloaded, and updates them when you\u2019re back online.</p><p><strong>Do I need an account?</strong> No. The NASER HQ app works without signing in.</p><ul><li><strong>How do I pay?</strong> Through Naser LLC\u2019s Square checkout link only.</li><li><strong>How do I get a refund?</strong> See <a href="/refunds">Refunds</a>.</li></ul>
<h3>Official Naser LLC channels</h3><p>These are the only places that speak for Naser LLC. Check the name before you follow or reply.</p><ul><li><strong>The face of Naser LLC:</strong> Nextdoor (naser.trade business page), Facebook (naser.trade Page), Instagram (<a href="https://www.instagram.com/757naserllc">@757naserllc</a>), Discord (<a href="https://discord.gg/CYS5uqkunY">Naser Discord</a>, owner dev.naser). Facebook and Instagram are Naser LLC's Meta accounts.</li><li><strong>Main hubs for news and help:</strong> X (<a href="https://x.com/devnaserhim">@devnaserhim</a>), Nextdoor, Facebook and Discord.</li><li><strong>Also from Naser LLC:</strong> TikTok <a href="https://www.tiktok.com/@nasertrade">@nasertrade</a>, Roblox <a href="https://www.roblox.com/users/9781784676/profile">DeveloperNaser</a> and the <a href="https://www.roblox.com/communities/784391705">backyards studios</a> group.</li></ul><p>Naser LLC staff will never message you first to ask for money, gift cards, crypto, a password, a verification code or card details.</p>
<h3>Stay safe</h3><p>Never send a password, verification code or full card number in a support message. See the <a href="/privacy">privacy policy</a> for how we handle information.</p></div><p class="legal-links"><a href="/terms">Terms</a> \xB7 <a href="/privacy">Privacy</a> \xB7 <a href="/refunds">Refunds</a> \xB7 <a href="/disclaimer">Disclaimer</a> \xB7 <a href="/support">Support</a></p><p><a class="button ghost" href="/">Back to Naser</a></p></main><footer class="shell site-footer"><span>&copy; 2026 Naser LLC</span><span>BUILT IN PUBLIC</span></footer></body></html>`, "/refunds": '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="description" content="Refunds for Naser LLC website packages and 757 directory payments."><title>Refunds | Naser LLC</title><link rel="canonical" href="https://www.naser.trade/refunds"><link rel="stylesheet" href="/styles.css"></head><body><div class="grain" aria-hidden="true"></div><header class="shell site-header"><a class="brand" href="/" aria-label="Naser home"><span class="brand-mark">N</span><span>Naser</span></a><nav aria-label="Primary navigation"><a href="/#projects">Projects</a><a href="/#build">Build</a><a href="/directory">Directory</a><a href="/#about">About</a><a href="/#legal">Legal</a></nav></header><main class="shell legal"><p class="eyebrow">REFUNDS</p><h1>Refunds</h1><div class="legal-copy"><p>Last updated: December 23, 2026.</p>\n<p>All payments to Naser LLC go through Square, and refunds go back to the card you paid with.</p>\n<h3>Website package</h3><ul><li><strong>Before work starts:</strong> full refund if you ask.</li><li><strong>After work starts:</strong> we review the request and refund any part that hasn\u2019t been delivered.</li><li><strong>After the site is delivered:</strong> no refund, but we fix problems with what we promised.</li></ul>\n<h3>757 business directory</h3><ul><li><strong>Declined request:</strong> if Naser LLC doesn\u2019t approve a paid promo or featured spot, you get a full refund.</li><li><strong>Already running:</strong> time that has already been shown isn\u2019t refunded.</li></ul>\n<h3>How to ask</h3><p>Email <a href="mailto:{{SUPPORT_EMAIL}}">{{SUPPORT_EMAIL}}</a> with the date, amount and what you bought. We aim to answer within 2 business days. Once we send a refund through Square, your bank decides how soon it shows up. Never send a password, verification code or full card number.</p>\n<p>If a specific agreement or checkout page shows different refund terms, those terms apply.</p></div><p class="legal-links"><a href="/terms">Terms</a> \xB7 <a href="/privacy">Privacy</a> \xB7 <a href="/refunds">Refunds</a> \xB7 <a href="/disclaimer">Disclaimer</a> \xB7 <a href="/support">Support</a></p><p><a class="button ghost" href="/">Back to Naser</a></p></main><footer class="shell site-footer"><span>&copy; 2026 Naser LLC</span><span>BUILT IN PUBLIC</span></footer></body></html>', "/hub": '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="description" content="Naser Hub | Naser"><title>Naser Hub | Naser</title><link rel="stylesheet" href="/styles.css"></head><body><div class="grain" aria-hidden="true"></div><header class="shell site-header"><a class="brand" href="/" aria-label="Naser home"><span class="brand-mark">N</span><span>Naser</span></a><nav aria-label="Primary navigation"><a href="/#projects">Projects</a><a href="/#build">Build</a><a href="/directory">Directory</a><a href="/#about">About</a><a href="/#legal">Legal</a></nav></header><main class="shell legal"><p class="eyebrow">NASER HUB COMMUNITY</p><h1>Naser Hub</h1><div class="legal-copy"><p>The public room for announcements, project drops, collaborations, and the people behind the work.</p><h3>Join the community</h3><p>Naser LLC\u2019s main hubs are X (@devnaserhim), Nextdoor, Facebook and Discord. Discord is where the community chats.</p><p><a class="button primary" href="https://discord.gg/CYS5uqkunY" target="_blank" rel="noopener noreferrer">Join Naser Discord &rarr;</a></p><h3>Safety</h3><p>NASER staff will never ask for your password, verification code, or unauthorized payment.</p></div><p><a class="button ghost" href="/">Back to Naser</a></p></main><footer class="shell site-footer"><span>&copy; 2026 NASER LLC</span><span>BUILT IN PUBLIC</span></footer></body></html>', "/u/naser": '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="description" content="Naser | Naser"><title>Naser | Naser</title><link rel="stylesheet" href="/styles.css"></head><body><div class="grain" aria-hidden="true"></div><header class="shell site-header"><a class="brand" href="/" aria-label="Naser home"><span class="brand-mark">N</span><span>Naser</span></a><nav aria-label="Primary navigation"><a href="/#projects">Projects</a><a href="/#build">Build</a><a href="/directory">Directory</a><a href="/#about">About</a><a href="/#legal">Legal</a></nav></header><main class="shell legal"><p class="eyebrow">OFFICIAL PROFILE</p><h1>Naser</h1><div class="legal-copy"><p>I am Naser, an independent builder working on web products, creator tools, communities, and game systems.</p><h3>Current work</h3><p><a href="/">Naser projects</a><br><a href="/directory">757 business directory</a><br><a href="/build">Personal page builder</a><br><a href="https://hospital.naser.trade/" target="_blank" rel="noopener noreferrer">Hospital Siege</a></p><h3>Community</h3><p><a href="https://discord.gg/CYS5uqkunY" target="_blank" rel="noopener noreferrer">Join Naser Discord</a><br><a href="https://www.instagram.com/757naserllc" target="_blank" rel="noopener noreferrer">Instagram: @757naserllc</a></p></div><p><a class="button ghost" href="/">Back to Naser</a></p></main><footer class="shell site-footer"><span>&copy; 2026 NASER LLC</span><span>BUILT IN PUBLIC</span></footer></body></html>', "/disclaimer": '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="description" content="Disclaimer for naser.trade and the 757 business directory."><title>Disclaimer | Naser LLC</title><link rel="canonical" href="https://www.naser.trade/disclaimer"><link rel="stylesheet" href="/styles.css"></head><body><div class="grain" aria-hidden="true"></div><header class="shell site-header"><a class="brand" href="/" aria-label="Naser home"><span class="brand-mark">N</span><span>Naser</span></a><nav aria-label="Primary navigation"><a href="/#projects">Projects</a><a href="/#build">Build</a><a href="/directory">Directory</a><a href="/#about">About</a><a href="/#legal">Legal</a></nav></header><main class="shell legal"><p class="eyebrow">DISCLAIMER</p><h1>Disclaimer</h1><div class="legal-copy"><p>Last updated: December 23, 2026.</p>\n<h3>General information</h3><p>naser.trade shares Naser LLC\u2019s projects and services. Nothing on the site is financial, legal or professional advice.</p>\n<h3>757 business directory</h3><p>Listings come from businesses and from public sources such as Google Maps. A listing is not an endorsement, and details such as hours or prices can change, so check with the business. Paid placements are marked as sponsored or featured.</p>\n<h3>Games</h3><p>Hospital Siege is made by Naser LLC on Roblox. It isn\u2019t made, sponsored or endorsed by Roblox Corporation.</p>\n<h3>Names and numbers</h3><p>Other companies\u2019 names and logos belong to them. Visit and follower numbers on the site are estimates or dated snapshots.</p>\n<h3>Questions</h3><p>Email <a href="mailto:{{SUPPORT_EMAIL}}">{{SUPPORT_EMAIL}}</a>.</p></div><p class="legal-links"><a href="/terms">Terms</a> \xB7 <a href="/privacy">Privacy</a> \xB7 <a href="/refunds">Refunds</a> \xB7 <a href="/disclaimer">Disclaimer</a> \xB7 <a href="/support">Support</a></p><p><a class="button ghost" href="/">Back to Naser</a></p></main><footer class="shell site-footer"><span>&copy; 2026 Naser LLC</span><span>BUILT IN PUBLIC</span></footer></body></html>' };
var roseSite = { async fetch(request) {
  const url = new URL(request.url);
  if (url.pathname === "/styles.css") return new Response(CSS, { headers: { "content-type": "text/css; charset=UTF-8", "cache-control": "public, max-age=300" } });
  if (url.pathname === "/directory") return fetch(DIRECTORY_URL);
  if (url.pathname === "/build") return new Response(BUILD, { headers: { "content-type": "text/html; charset=UTF-8", "cache-control": "no-store" } });
  if (PAGES[url.pathname]) return new Response(PAGES[url.pathname], { headers: { "content-type": "text/html; charset=UTF-8", "cache-control": "no-store" } });
  return new Response(HTML, { headers: { "content-type": "text/html; charset=UTF-8", "cache-control": "no-store" } });
} };
var legacyPath = (p) => p.length > 1 ? p.replace(/\/+$/, "") : p;
var LEGACY_FILES = { "/js/website.js": ["WEBSITE_JS", "text/javascript; charset=utf-8"], "/js/inquiry.js": ["INQUIRY_JS", "text/javascript; charset=utf-8"], "/js/business.js": ["BUSINESS_JS", "text/javascript; charset=utf-8"], "/legacy-styles.css": ["LEGACY_CSS", "text/css; charset=utf-8"], "/favicon.svg": ["FAVICON", "image/svg+xml"] };
var legacyHtml = (h) => new Response(h.replace(/href="\/styles\.css(?:\?[^"]*)?"/g, 'href="/legacy-styles.css"'), { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "x-content-type-options": "nosniff" } });
var embeddedAssets = { async fetch(req) {
  const path = new URL(typeof req === "string" ? req : req.url).pathname;
  if (Object.prototype.hasOwnProperty.call(DIR_FILES, path)) return new Response(DIR_FILES[path], { headers: { "content-type": "text/plain" } });
  return new Response("Not Found", { status: 404 });
} };
var rewriteLegacyCss = (h) => h.replace(/href="\/styles\.css(?:\?[^"]*)?"/g, 'href="/legacy-styles.css"');
var isLegacyRoute = (p) => p === "/directory" || p.startsWith("/directory/") || p === "/admin/requests" || p === "/admin/directory" || p.startsWith("/api/directory/") || p.startsWith("/api/admin/") || p.startsWith("/api/quote-requests/") || p === "/config/monetization.json" || /^\/js\/(directory|directory-forms|admin-directory|admin-requests)\.js$/.test(p);
var worker_social_verified_default = { async fetch(request, env) {
  const url = new URL(request.url);
  const p = legacyPath(url.pathname);
  if (p === "/website" && (request.method === "GET" || request.method === "HEAD")) return legacyHtml(WEBSITE_HTML);
  if (LEGACY_FILES[p] && (request.method === "GET" || request.method === "HEAD")) {
    const [k, t] = LEGACY_FILES[p];
    return new Response(LEGACY_ASSETS[k], { headers: { "content-type": t, "cache-control": "public, max-age=300" } });
  }
  if (p === "/business" || p.startsWith("/auth/google") || p.startsWith("/auth/apple") || p.startsWith("/api/business/") || p === "/api/quote-requests") {
    const e = Object.create(env || null);
    if (!e.SITE_ORIGIN) e.SITE_ORIGIN = "https://naser.trade";
    const res = await index_default.fetch(request, e);
    if (p === "/business" && (res.headers.get("content-type") || "").includes("text/html")) {
      const h = (await res.text()).replace(/href="\/styles\.css(?:\?[^"]*)?"/g, 'href="/legacy-styles.css"');
      const hd = new Headers(res.headers);
      hd.delete("content-length");
      return new Response(h, { status: res.status, headers: hd });
    }
    return res;
  }
  if (isLegacyRoute(p)) {
    const e = Object.create(env || null);
    if (!e.SITE_ORIGIN) e.SITE_ORIGIN = "https://naser.trade";
    e.ASSETS = embeddedAssets;
    const res = await index_default.fetch(request, e);
    if ((res.headers.get("content-type") || "").includes("text/html")) {
      const h = rewriteLegacyCss(await res.text());
      const hd = new Headers(res.headers);
      hd.delete("content-length");
      return new Response(request.method === "HEAD" ? null : h, { status: res.status, headers: hd });
    }
    return res;
  }
  const response = await roseSite.fetch(request);
  if (request.method !== "GET" || p !== "/" || !["naser.trade", "www.naser.trade"].includes(url.hostname) && !/^[0-9a-f]{8}-naser-hub\.rosexdev1\.workers\.dev$/.test(url.hostname) || response.status !== 200 || !(response.headers.get("content-type") || "").includes("text/html")) return response;
  const html = await response.text(), anchor = '  <footer class="shell site-footer">';
  const body = html.includes('id="socials"') || html.split(anchor).length !== 2 ? html : html.replace(anchor, '    <section id="socials" class="shell legal" aria-labelledby="socials-title"><div class="section-head"><div><p class="eyebrow">NASER SOCIALS</p><h2 id="socials-title">Naser LLC official accounts</h2></div><p class="section-note">These accounts are owned by Naser LLC. Check the name before you follow.</p></div><div class="legal-copy"><h3>The face of Naser LLC</h3><ul><li>Nextdoor: naser.trade business page</li><li>Facebook: naser.trade Page</li><li><a href="https://www.instagram.com/757naserllc">Instagram: @757naserllc</a></li><li><a href="https://discord.gg/CYS5uqkunY">Discord: Naser Discord</a> (owner dev.naser)</li></ul><p>Facebook and Instagram are Naser LLC\u2019s Meta accounts.</p><h3>Main hubs</h3><ul><li><a href="https://x.com/devnaserhim">X: @devnaserhim</a></li><li>Nextdoor: naser.trade</li><li>Facebook: naser.trade</li><li><a href="https://discord.gg/CYS5uqkunY">Discord: Naser Discord</a></li></ul><h3>Also from Naser LLC</h3><ul><li><a href="https://www.tiktok.com/@nasertrade">TikTok: @nasertrade</a></li><li><a href="https://www.tiktok.com/@nasertechhub">TikTok: @nasertechhub</a></li><li><a href="https://www.tiktok.com/@dev.naser">TikTok: @dev.naser</a></li><li><a href="https://www.roblox.com/users/9781784676/profile">Roblox: DeveloperNaser</a></li><li><a href="https://www.roblox.com/communities/784391705">Roblox group: backyards studios</a></li></ul></div></section>\n' + anchor);
  const headers = new Headers(response.headers);
  headers.delete("content-length");
  headers.delete("etag");
  return new Response(body, { status: response.status, headers });
} };
export default worker_social_verified_default;
