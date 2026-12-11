-- Azure Hub / Newport News directory.
-- Existing membership, profile, wallet, and sales tables are not changed.
-- New listings start as 'pending' and stay off the public results grid until staff approve them.
-- Sample cards are not inserted here. The Worker shows them as marked previews when D1 is unbound
-- or alongside approved rows.
CREATE TABLE directory_listings (
  id TEXT PRIMARY KEY,
  owner_uid TEXT NOT NULL,
  business_name TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN (
    'Food & Drink', 'Home Services', 'Retail & Makers', 'Creative & Tech', 'Wellness', 'Auto', 'Events', 'Other'
  )),
  address TEXT NOT NULL,
  phone TEXT NOT NULL,
  description TEXT NOT NULL,
  photo_url TEXT,
  city TEXT NOT NULL DEFAULT 'Newport News',
  featured INTEGER NOT NULL DEFAULT 0 CHECK (featured IN (0, 1)),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'hidden')),
  sample INTEGER NOT NULL DEFAULT 0 CHECK (sample IN (0, 1)),
  reviewed_by TEXT,
  reviewed_at INTEGER,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE INDEX directory_listings_public ON directory_listings (status, city, featured);
CREATE INDEX directory_listings_owner ON directory_listings (owner_uid);

-- One-time orders only. recurring must stay 0. Placeholder checkout writes status 'preview'
-- and does not collect money.
CREATE TABLE directory_orders (
  id TEXT PRIMARY KEY,
  listing_id TEXT,
  owner_uid TEXT NOT NULL,
  sku TEXT NOT NULL CHECK (sku IN ('featured', 'spotlight')),
  amount_cents INTEGER NOT NULL CHECK (amount_cents IN (1900, 4900)),
  currency TEXT NOT NULL DEFAULT 'usd' CHECK (currency = 'usd'),
  status TEXT NOT NULL CHECK (status IN ('preview', 'pending_processor', 'paid', 'canceled')),
  provider TEXT NOT NULL,
  recurring INTEGER NOT NULL DEFAULT 0 CHECK (recurring = 0),
  created_at INTEGER NOT NULL
);

CREATE INDEX directory_orders_owner ON directory_orders (owner_uid, created_at);
