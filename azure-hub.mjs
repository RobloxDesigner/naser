// Newport News directory (Azure Hub on naser.trade). build.mjs splices this into the Worker.
// Checkout goes through checkoutProviderFor(). The placeholder does not call a payment network.

const AZURE_CITIES = ["Newport News", "Norfolk", "Virginia Beach", "Hampton", "Chesapeake", "Portsmouth", "Suffolk"];
const AZURE_CATEGORIES = ["Food & Drink", "Home Services", "Retail & Makers", "Creative & Tech", "Wellness", "Auto", "Events", "Other"];
const AZURE_PRODUCTS = {
  featured: { sku: "featured", name: "Featured Listing", amountCents: 1900, recurring: false },
  spotlight: { sku: "spotlight", name: "Launch Spotlight", amountCents: 4900, recurring: false }
};
const PREVIEW_CHECKOUT_LABEL = "Preview Checkout — Payment Processor Pending Approval (No Charge)";
const AZURE_LISTING_CAP = 3;
const AZURE_PHONE = /^(?:\+?1[\s.-]?)?(?:\(\d{3}\)|\d{3})[\s.-]?\d{3}[\s.-]?\d{4}$/;

const SAMPLE_LISTINGS = [
  { id: "sample-coastal-crumb", businessName: "Coastal Crumb Bakery", category: "Food & Drink", address: "4100 Washington Ave, Newport News, VA", phone: "(757) 555-0101", description: "Sample preview. A fictional Denbigh bakery. Not a real storefront.", photoUrl: "", city: "Newport News", featured: true, sample: true },
  { id: "sample-denbigh-electric", businessName: "Denbigh Pocket Electric", category: "Home Services", address: "14700 Warwick Blvd, Newport News, VA", phone: "(757) 555-0142", description: "Sample preview. A fictional Newport News electrician for porch lights and panels.", photoUrl: "", city: "Newport News", featured: true, sample: true },
  { id: "sample-city-center-sundays", businessName: "City Center Sundays", category: "Events", address: "701 Town Center Dr, Newport News, VA", phone: "(757) 555-0166", description: "Sample preview. A fictional Sunday market at City Center.", photoUrl: "", city: "Newport News", featured: true, sample: true },
  { id: "sample-hilton-prints", businessName: "Hilton Village Prints", category: "Retail & Makers", address: "103 Main Street, Newport News, VA", phone: "(757) 555-0174", description: "Sample preview. Fictional small-batch prints in Hilton Village.", photoUrl: "", city: "Newport News", featured: false, sample: true },
  { id: "sample-oyster-signal", businessName: "Oyster Point Signal", category: "Creative & Tech", address: "11832 Canon Blvd, Newport News, VA", phone: "(757) 555-0188", description: "Sample preview. A fictional one-person studio in Oyster Point.", photoUrl: "", city: "Newport News", featured: false, sample: true },
  { id: "sample-port-warwick", businessName: "Port Warwick Stretch", category: "Wellness", address: "701 Mariners Row, Newport News, VA", phone: "(757) 555-0190", description: "Sample preview. Fictional stretch sessions in Port Warwick.", photoUrl: "", city: "Newport News", featured: false, sample: true },
  { id: "sample-jefferson-auto", businessName: "Jefferson Ave Auto", category: "Auto", address: "12500 Jefferson Ave, Newport News, VA", phone: "(757) 555-0118", description: "Sample preview. A fictional two-bay shop on Jefferson Avenue.", photoUrl: "", city: "Newport News", featured: false, sample: true },
  { id: "sample-pier-light", businessName: "Pier Light Electric", category: "Home Services", address: "200 Main Street, Norfolk, VA", phone: "(757) 555-0133", description: "Sample preview. A fictional Norfolk shop, outside the Newport News default results.", photoUrl: "", city: "Norfolk", featured: false, sample: true }
];

function placeholderCheckoutProvider() {
  return {
    id: "placeholder",
    label: PREVIEW_CHECKOUT_LABEL,
    async createCheckout(order) {
      if (order.recurring !== false) throw new Error("Recurring billing is not offered");
      const product = AZURE_PRODUCTS[order.sku];
      if (!product || product.amountCents !== order.amountCents || product.recurring) throw new Error("Unknown one-time product");
      return {
        provider: "placeholder", mode: "preview", charge: false, label: PREVIEW_CHECKOUT_LABEL,
        orderId: order.id, sku: order.sku, productName: product.name, amountCents: product.amountCents,
        currency: "usd", recurring: false
      };
    }
  };
}

function checkoutProviderFor() {
  return placeholderCheckoutProvider();
}

function publicAzureListing(row) {
  const featured = Boolean(row.featured);
  const sample = Boolean(row.sample);
  const badges = [];
  if (featured) badges.push("Featured", "Verified Local");
  if (sample) badges.push("Sample preview");
  return {
    id: row.id,
    businessName: row.businessName,
    category: row.category,
    address: row.address,
    phone: row.phone,
    description: row.description,
    photoUrl: row.photoUrl || "",
    city: row.city || "Newport News",
    featured, sample, badges
  };
}

function azureListingRank(item) {
  let rank = item.city === "Newport News" ? 0 : 5;
  rank += item.featured ? 0 : 2;
  if (item.sample) rank += 1;
  return rank;
}

function azureQueryText(value) {
  return typeof value === "string" ? value.trim().replace(/\s+/g, " ").slice(0, 80) : "";
}

function azureMatchesQuery(item, q) {
  if (!q) return true;
  const hay = [item.businessName, item.category, item.address, item.description, item.phone, item.city].join(" ").toLowerCase();
  return q.toLowerCase().split(/\s+/).filter(Boolean).every((word) => hay.includes(word));
}

function azureLine(value, min, max) {
  if (typeof value !== "string") return "";
  const cleaned = stripControl(value, false).trim().replace(/\s+/g, " ");
  if (cleaned.length < min || cleaned.length > max) return "";
  return cleaned;
}

function cityFromAddress(address) {
  const lower = address.toLowerCase();
  const found = [...AZURE_CITIES].sort((a, b) => b.length - a.length).find((city) => lower.includes(city.toLowerCase()));
  return found || "Newport News";
}

function parseAzureListing(item) {
  if (!item || typeof item !== "object") return { error: "Send the listing as JSON." };
  const businessName = azureLine(item.businessName, 2, 80);
  if (!businessName || !/[\p{L}\p{N}]/u.test(businessName)) return { error: "Enter a business name (2–80 characters)." };
  if (!AZURE_CATEGORIES.includes(item.category)) return { error: "Choose a category." };
  const address = azureLine(item.address, 6, 160);
  if (!address) return { error: "Enter the business address (6–160 characters)." };
  const phone = azureLine(item.phone, 7, 40);
  if (!phone || !AZURE_PHONE.test(phone)) return { error: "Enter a public US phone number." };
  const description = azureLine(item.description, 20, 280);
  if (!description) return { error: "Write a short description (20–280 characters)." };
  let photoUrl = "";
  if (item.photoUrl != null && String(item.photoUrl).trim() !== "") {
    photoUrl = String(item.photoUrl).trim();
    if (!isHttps(photoUrl)) return { error: "Optional photo must be an https link." };
  }
  return { value: { businessName, category: item.category, address, phone, description, photoUrl, city: cityFromAddress(address) } };
}

async function readApprovedRows(env) {
  if (!env.DB?.prepare) return { source: "preview", rows: [] };
  const sql = `SELECT id, business_name AS businessName, category, address, phone, description,
      photo_url AS photoUrl, city, featured, sample
    FROM directory_listings WHERE status = 'approved' AND sample = 0
    ORDER BY featured DESC, created_at DESC LIMIT 200`;
  try {
    const result = await env.DB.prepare(sql).all();
    return { source: "database", rows: result?.results || [] };
  } catch {
    return { source: "preview", rows: [] };
  }
}

function visibleAzureListings(rows, { q, city }) {
  const real = rows.map(publicAzureListing);
  const seen = new Set(real.map((item) => item.id));
  const samples = SAMPLE_LISTINGS.map(publicAzureListing).filter((item) => !seen.has(item.id));
  return [...real, ...samples]
    .filter((item) => !city || item.city === city)
    .filter((item) => azureMatchesQuery(item, q))
    .sort((a, b) => azureListingRank(a) - azureListingRank(b) || a.businessName.localeCompare(b.businessName));
}

async function listAzureDirectory(request, env) {
  if (request.method !== "GET") return json({ error: "Method not allowed" }, 405);
  const params = new URL(request.url).searchParams;
  const q = azureQueryText(params.get("q") || "");
  const requested = params.get("city") || "";
  if (requested && requested !== "all" && !AZURE_CITIES.includes(requested)) return json({ error: "Unknown city" }, 400);
  const city = requested === "all" || q ? "" : (requested || "Newport News");
  const loaded = await readApprovedRows(env);
  return json({
    source: loaded.source,
    focus: "Newport News",
    query: q,
    city: city || "all",
    cities: AZURE_CITIES,
    categories: AZURE_CATEGORIES,
    products: {
      featured: { name: AZURE_PRODUCTS.featured.name, amountCents: 1900, recurring: false }
    },
    listings: visibleAzureListings(loaded.rows, { q, city })
  });
}

async function azureSession(request, env) {
  if (!env.SESSION_SECRET) return { error: "Sign-in is not configured yet.", status: 503 };
  const session = await sessionOf(request, env);
  if (!session || !isSessionUid(session.uid)) return { error: "Sign in to continue.", status: 401 };
  return { session };
}

async function createAzureListing(request, env) {
  if (request.method !== "POST") return json({ error: "Method not allowed" }, 405);
  if (request.headers.get("Origin") !== siteOrigin(request, env)) return json({ error: "Forbidden" }, 403);
  const auth = await azureSession(request, env);
  if (auth.error) return json({ error: auth.status === 503 ? auth.error : "Sign in to submit a listing." }, auth.status);
  if (!env.DB?.prepare) return json({ error: "Directory storage is not ready yet." }, 503);
  const item = await boundedJson(request, 8192).catch(() => null);
  const parsed = parseAzureListing(item);
  if (parsed.error) return json({ error: parsed.error }, 400);
  // Session id is the owner: a Discord snowflake or acct:<id> for Google and other social sign-in.
  // This insert never reads memberships.discord_id.
  const ownerUid = auth.session.uid;
  let count;
  try {
    count = await env.DB.prepare("SELECT COUNT(*) AS n FROM directory_listings WHERE owner_uid = ? AND sample = 0").bind(ownerUid).first();
  } catch {
    return json({ error: "Directory storage is not ready yet." }, 503);
  }
  if ((count?.n || 0) >= AZURE_LISTING_CAP) return json({ error: "You can submit up to 3 listings on this account." }, 429);
  const listing = parsed.value;
  const id = crypto.randomUUID();
  const now = Date.now();
  try {
    await env.DB.prepare(`INSERT INTO directory_listings
      (id, owner_uid, business_name, category, address, phone, description, photo_url, city, featured, status, sample, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 'pending', 0, ?, ?)`)
      .bind(id, ownerUid, listing.businessName, listing.category, listing.address, listing.phone, listing.description,
        listing.photoUrl || null, listing.city, now, now).run();
  } catch {
    return json({ error: "Directory storage is not ready yet." }, 503);
  }
  return json({
    ok: true,
    listing: { id, businessName: listing.businessName, category: listing.category, city: listing.city, status: "pending", featured: false, sample: false }
  }, 201);
}

async function startAzureCheckout(request, env) {
  if (request.method !== "POST") return json({ error: "Method not allowed" }, 405);
  if (request.headers.get("Origin") !== siteOrigin(request, env)) return json({ error: "Forbidden" }, 403);
  const auth = await azureSession(request, env);
  if (auth.error) return json({ error: auth.status === 503 ? auth.error : "Sign in to start checkout." }, auth.status);
  const item = await boundedJson(request, 2048).catch(() => null);
  const product = AZURE_PRODUCTS[item?.sku];
  if (!product || product.recurring) return json({ error: "Choose the $19 Featured Listing." }, 400);
  let listingId = null;
  if (item.listingId != null && item.listingId !== "") {
    if (typeof item.listingId !== "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(item.listingId)) {
      return json({ error: "Unknown listing." }, 400);
    }
    listingId = item.listingId;
    if (env.DB?.prepare) {
      try {
        const row = await env.DB.prepare("SELECT id, status FROM directory_listings WHERE id = ? AND owner_uid = ? AND sample = 0")
          .bind(listingId, auth.session.uid).first();
        if (!row) return json({ error: "That listing is not on your account." }, 404);
      } catch {
        listingId = null;
      }
    } else listingId = null;
  }
  const order = { id: crypto.randomUUID(), listingId, ownerUid: auth.session.uid, sku: product.sku, amountCents: product.amountCents, recurring: false };
  const checkout = await checkoutProviderFor().createCheckout(order);
  if (checkout.charge !== false || checkout.recurring !== false || checkout.provider !== "placeholder") {
    return json({ error: "Checkout provider refused the preview." }, 503);
  }
  let stored = false;
  if (env.DB?.prepare) {
    try {
      await env.DB.prepare(`INSERT INTO directory_orders
        (id, listing_id, owner_uid, sku, amount_cents, currency, status, provider, recurring, created_at)
        VALUES (?, ?, ?, ?, ?, 'usd', 'preview', 'placeholder', 0, ?)`)
        .bind(checkout.orderId, listingId, order.ownerUid, checkout.sku, checkout.amountCents, Date.now()).run();
      stored = true;
    } catch { stored = false; }
  }
  return json({ ok: true, stored, checkout });
}

async function staffDirectory(request, env) {
  const session = await sessionOf(request, env);
  if (!session) return json({ error: "Sign in with Discord first" }, 401);
  if (!isDiscordUid(session.uid)) return json({ error: "Staff tools use a Discord staff role." }, 403);
  const level = await staffLevel(env, session.uid);
  if (!level) return json({ error: "Staff only. Ask Naser for a staff role in NASER HQ." }, 403);
  if (!env.DB?.prepare) return json({ error: "Directory storage is not ready yet." }, 503);
  if (request.method === "GET") {
    try {
      const { results } = await env.DB.prepare(`SELECT id, business_name AS businessName, category, address, phone,
        description, photo_url AS photoUrl, city, status, created_at AS createdAt
        FROM directory_listings WHERE sample = 0 AND status = 'pending' ORDER BY created_at ASC LIMIT 100`).all();
      return json({ level, listings: results || [] });
    } catch {
      return json({ error: "Directory storage is not ready yet." }, 503);
    }
  }
  if (request.method !== "POST") return json({ error: "Method not allowed" }, 405);
  if (request.headers.get("Origin") !== siteOrigin(request, env)) return json({ error: "Forbidden" }, 403);
  const item = await boundedJson(request, 2048).catch(() => null);
  if (!item || (item.decision !== "approved" && item.decision !== "hidden")) return json({ error: "Choose approved or hidden." }, 400);
  if (typeof item.id !== "string" || item.id.length > 80) return json({ error: "Unknown listing." }, 400);
  try {
    const result = await env.DB.prepare(`UPDATE directory_listings
      SET status = ?, reviewed_by = ?, reviewed_at = ?, updated_at = ?
      WHERE id = ? AND sample = 0 AND status = 'pending'`)
      .bind(item.decision, session.uid, Date.now(), Date.now(), item.id).run();
    if (!result.meta?.changes) return json({ error: "That listing is not waiting for review." }, 404);
  } catch {
    return json({ error: "Directory storage is not ready yet." }, 503);
  }
  return json({ ok: true, id: item.id, status: item.decision });
}

async function azureHubRoute(request, env, path) {
  if (path === "/api/azure-hub/listings") return request.method === "POST" ? createAzureListing(request, env) : listAzureDirectory(request, env);
  if (path === "/api/azure-hub/checkout/placeholder") return startAzureCheckout(request, env);
  if (path === "/api/staff/directory") return staffDirectory(request, env);
  return json({ error: "Not found" }, 404);
}
