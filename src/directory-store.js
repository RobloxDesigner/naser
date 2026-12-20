const SAMPLE_LISTINGS = [
  {
    id: "sample-hausers",
    businessName: "Hauser's Jewelers",
    category: "Shops & Retail",
    neighborhood: "City Center",
    websiteUrl: "https://hausersjewelers.com/",
    description: "Sample listing for a Newport News jewelry shop. Open the business website for current details.",
    city: "Newport News",
    featured: 1,
    status: "approved",
    sample: 1,
    contact: "",
    createdAt: "2026-12-20T00:00:00.000Z",
    updatedAt: "2026-12-20T00:00:00.000Z",
    reviewedAt: "2026-12-20T00:00:00.000Z",
  },
  {
    id: "sample-hilton-wine",
    businessName: "The Hilton Wine Shop",
    category: "Shops & Retail",
    neighborhood: "Hilton Village",
    websiteUrl: "https://thehiltonwineshop.com/",
    description: "Sample listing for a Hilton Village wine and cheese shop. Open the business website for current details.",
    city: "Newport News",
    featured: 0,
    status: "approved",
    sample: 1,
    contact: "",
    createdAt: "2026-12-20T00:00:00.000Z",
    updatedAt: "2026-12-20T00:00:00.000Z",
    reviewedAt: "2026-12-20T00:00:00.000Z",
  },
  {
    id: "sample-city-center-ice-cream",
    businessName: "City Center Ice Cream",
    category: "Food & Drink",
    neighborhood: "City Center",
    websiteUrl: "https://www.citycentericecream.com/",
    description: "Sample listing for a City Center ice cream shop. Open the business website for current details.",
    city: "Newport News",
    featured: 0,
    status: "approved",
    sample: 1,
    contact: "",
    createdAt: "2026-12-20T00:00:00.000Z",
    updatedAt: "2026-12-20T00:00:00.000Z",
    reviewedAt: "2026-12-20T00:00:00.000Z",
  },
  {
    id: "sample-hilton-creamery",
    businessName: "The Hilton Creamery",
    category: "Food & Drink",
    neighborhood: "Hilton Village",
    websiteUrl: "https://thehiltoncreamery.com/",
    description: "Sample listing for a Hilton Village ice cream shop. Open the business website for current details.",
    city: "Newport News",
    featured: 0,
    status: "approved",
    sample: 1,
    contact: "",
    createdAt: "2026-12-20T00:00:00.000Z",
    updatedAt: "2026-12-20T00:00:00.000Z",
    reviewedAt: "2026-12-20T00:00:00.000Z",
  },
];

const SAMPLE_PROMOS = [
  {
    id: "sample-promo",
    listingId: "sample-hilton-wine",
    businessName: "The Hilton Wine Shop",
    websiteUrl: "https://thehiltonwineshop.com/",
    headline: "Sample sponsored weekly promo",
    details: "This is sample sponsored content so the Sponsored section and pop-up can be reviewed. It is not a paid placement.",
    weeklyPrice: 10,
    status: "approved",
    sample: 1,
    contact: "",
    startsAt: "2026-12-20T00:00:00.000Z",
    endsAt: "2027-12-20T00:00:00.000Z",
    createdAt: "2026-12-20T00:00:00.000Z",
    updatedAt: "2026-12-20T00:00:00.000Z",
    reviewedAt: "2026-12-20T00:00:00.000Z",
  },
];

function listingFromRow(row) {
  return {
    id: row.id,
    businessName: row.business_name,
    category: row.category,
    neighborhood: row.neighborhood,
    websiteUrl: row.website_url,
    description: row.description,
    city: row.city,
    featured: Number(row.featured) === 1,
    status: row.status,
    sample: Number(row.sample) === 1,
    contact: row.contact || "",
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    reviewedAt: row.reviewed_at || "",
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
    reviewedAt: row.reviewed_at || "",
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
    reviewedAt: row.reviewed_at || "",
  };
}

export function createMemoryDirectoryStore() {
  const listings = new Map(SAMPLE_LISTINGS.map((row) => [row.id, { ...row, featured: row.featured === 1, sample: row.sample === 1 }]));
  const promos = new Map(SAMPLE_PROMOS.map((row) => [row.id, { ...row, sample: row.sample === 1 }]));
  const featured = new Map();
  const limits = new Map();
  const placesUsage = new Map();
  return {
    kind: "memory",
    async listListings() {
      return [...listings.values()];
    },
    async getListing(id) {
      return listings.get(id) || null;
    },
    async putListing(record) {
      listings.set(record.id, record);
    },
    async listPromos() {
      return [...promos.values()];
    },
    async getPromo(id) {
      return promos.get(id) || null;
    },
    async putPromo(record) {
      promos.set(record.id, record);
    },
    async listFeaturedRequests() {
      return [...featured.values()];
    },
    async getFeaturedRequest(id) {
      return featured.get(id) || null;
    },
    async putFeaturedRequest(record) {
      featured.set(record.id, record);
    },
    async hitRateLimit(bucket, limit, windowMs) {
      const now = Date.now();
      const current = limits.get(bucket);
      if (!current || current.resetAt <= now) {
        limits.set(bucket, { count: 1, resetAt: now + windowMs });
        return false;
      }
      current.count += 1;
      return current.count > limit;
    },
    async getPlacesUsage(dayKey, monthKey) {
      return {
        dayCount: placesUsage.get(dayKey) || 0,
        monthCount: placesUsage.get(monthKey) || 0,
      };
    },
    async reservePlacesRequests(count, dailyLimit, monthlyLimit, dayKey, monthKey) {
      const dayCount = placesUsage.get(dayKey) || 0;
      const monthCount = placesUsage.get(monthKey) || 0;
      if (dayCount + count > dailyLimit || monthCount + count > monthlyLimit) {
        return { ok: false, dayCount, monthCount };
      }
      placesUsage.set(dayKey, dayCount + count);
      placesUsage.set(monthKey, monthCount + count);
      return { ok: true, dayCount: dayCount + count, monthCount: monthCount + count };
    },
  };
}

export function createD1DirectoryStore(db) {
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
      await db
        .prepare(
          `INSERT INTO directory_listings (
            id, business_name, category, neighborhood, website_url, description, city,
            featured, status, sample, contact, created_at, updated_at, reviewed_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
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
            reviewed_at = excluded.reviewed_at`,
        )
        .bind(
          record.id,
          record.businessName,
          record.category,
          record.neighborhood,
          record.websiteUrl,
          record.description,
          record.city,
          record.featured ? 1 : 0,
          record.status,
          record.sample ? 1 : 0,
          record.contact || "",
          record.createdAt,
          record.updatedAt,
          record.reviewedAt || null,
        )
        .run();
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
      await db
        .prepare(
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
            reviewed_at = excluded.reviewed_at`,
        )
        .bind(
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
          record.reviewedAt || null,
        )
        .run();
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
      await db
        .prepare(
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
            reviewed_at = excluded.reviewed_at`,
        )
        .bind(
          record.id,
          record.listingId || null,
          record.businessName,
          record.websiteUrl,
          record.note || "",
          record.status,
          record.contact || "",
          record.createdAt,
          record.updatedAt,
          record.reviewedAt || null,
        )
        .run();
    },
    async hitRateLimit(bucket, limit, windowMs) {
      const now = Date.now();
      const row = await db.prepare("SELECT count, reset_at FROM directory_rate_limits WHERE bucket = ?").bind(bucket).first();
      if (!row || Number(row.reset_at) <= now) {
        await db
          .prepare(
            `INSERT INTO directory_rate_limits (bucket, count, reset_at) VALUES (?, 1, ?)
             ON CONFLICT(bucket) DO UPDATE SET count = 1, reset_at = excluded.reset_at`,
          )
          .bind(bucket, now + windowMs)
          .run();
        return false;
      }
      const next = Number(row.count) + 1;
      await db.prepare("UPDATE directory_rate_limits SET count = ? WHERE bucket = ?").bind(next, bucket).run();
      return next > limit;
    },
    async getPlacesUsage(dayKey, monthKey) {
      const day = await db.prepare("SELECT count FROM directory_places_usage WHERE period = ?").bind(dayKey).first();
      const month = await db.prepare("SELECT count FROM directory_places_usage WHERE period = ?").bind(monthKey).first();
      return {
        dayCount: Number(day?.count || 0),
        monthCount: Number(month?.count || 0),
      };
    },
    async reservePlacesRequests(count, dailyLimit, monthlyLimit, dayKey, monthKey) {
      await db.prepare("INSERT INTO directory_places_usage (period, count) VALUES (?, 0) ON CONFLICT(period) DO NOTHING").bind(dayKey).run();
      await db.prepare("INSERT INTO directory_places_usage (period, count) VALUES (?, 0) ON CONFLICT(period) DO NOTHING").bind(monthKey).run();
      const dayUpdate = await db
        .prepare("UPDATE directory_places_usage SET count = count + ? WHERE period = ? AND count + ? <= ?")
        .bind(count, dayKey, count, dailyLimit)
        .run();
      if (!dayUpdate.meta || dayUpdate.meta.changes !== 1) {
        return { ok: false, ...(await this.getPlacesUsage(dayKey, monthKey)) };
      }
      const monthUpdate = await db
        .prepare("UPDATE directory_places_usage SET count = count + ? WHERE period = ? AND count + ? <= ?")
        .bind(count, monthKey, count, monthlyLimit)
        .run();
      if (!monthUpdate.meta || monthUpdate.meta.changes !== 1) {
        await db.prepare("UPDATE directory_places_usage SET count = count - ? WHERE period = ?").bind(count, dayKey).run();
        return { ok: false, ...(await this.getPlacesUsage(dayKey, monthKey)) };
      }
      return { ok: true, ...(await this.getPlacesUsage(dayKey, monthKey)) };
    },
  };
}

export function directoryStore(env) {
  if (env && env.DIRECTORY_STORE) return env.DIRECTORY_STORE;
  if (env && env.DB && typeof env.DB.prepare === "function") return createD1DirectoryStore(env.DB);
  return null;
}
