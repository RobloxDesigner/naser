-- Newport News directory for naser.trade.
-- Apply only to preview or later approved databases. Do not run against production
-- until Naser LLC decides to publish the directory.
-- Sample rows are marked sample = 1 and must stay labeled as sample data.
-- Google ratings are never stored here. Rankings are fetched live from Places.

CREATE TABLE IF NOT EXISTS directory_listings (
  id TEXT PRIMARY KEY,
  business_name TEXT NOT NULL,
  category TEXT NOT NULL,
  neighborhood TEXT NOT NULL DEFAULT '',
  website_url TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  city TEXT NOT NULL DEFAULT 'Newport News',
  featured INTEGER NOT NULL DEFAULT 0 CHECK (featured IN (0, 1)),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'hidden', 'rejected')),
  sample INTEGER NOT NULL DEFAULT 0 CHECK (sample IN (0, 1)),
  contact TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  reviewed_at TEXT
);

CREATE INDEX IF NOT EXISTS directory_listings_public
  ON directory_listings (status, featured, category);

CREATE TABLE IF NOT EXISTS directory_promos (
  id TEXT PRIMARY KEY,
  listing_id TEXT,
  business_name TEXT NOT NULL,
  website_url TEXT NOT NULL,
  headline TEXT NOT NULL,
  details TEXT NOT NULL DEFAULT '',
  weekly_price INTEGER NOT NULL CHECK (weekly_price IN (10, 20)),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'hidden', 'rejected')),
  sample INTEGER NOT NULL DEFAULT 0 CHECK (sample IN (0, 1)),
  contact TEXT NOT NULL DEFAULT '',
  starts_at TEXT,
  ends_at TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  reviewed_at TEXT
);

CREATE INDEX IF NOT EXISTS directory_promos_public
  ON directory_promos (status, ends_at);

CREATE TABLE IF NOT EXISTS directory_featured_requests (
  id TEXT PRIMARY KEY,
  listing_id TEXT,
  business_name TEXT NOT NULL,
  website_url TEXT NOT NULL,
  note TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'hidden', 'rejected')),
  contact TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  reviewed_at TEXT
);

CREATE TABLE IF NOT EXISTS directory_rate_limits (
  bucket TEXT PRIMARY KEY,
  count INTEGER NOT NULL,
  reset_at INTEGER NOT NULL
);

INSERT OR IGNORE INTO directory_listings (
  id, business_name, category, neighborhood, website_url, description, city,
  featured, status, sample, contact, created_at, updated_at, reviewed_at
) VALUES
  ('sample-hausers', 'Hauser''s Jewelers', 'Shops & Retail', 'City Center', 'https://hausersjewelers.com/', 'Sample listing for a Newport News jewelry shop. Open the business website for current details.', 'Newport News', 1, 'approved', 1, '', '2026-12-20T00:00:00.000Z', '2026-12-20T00:00:00.000Z', '2026-12-20T00:00:00.000Z'),
  ('sample-hilton-wine', 'The Hilton Wine Shop', 'Shops & Retail', 'Hilton Village', 'https://thehiltonwineshop.com/', 'Sample listing for a Hilton Village wine and cheese shop. Open the business website for current details.', 'Newport News', 0, 'approved', 1, '', '2026-12-20T00:00:00.000Z', '2026-12-20T00:00:00.000Z', '2026-12-20T00:00:00.000Z'),
  ('sample-city-center-ice-cream', 'City Center Ice Cream', 'Food & Drink', 'City Center', 'https://www.citycentericecream.com/', 'Sample listing for a City Center ice cream shop. Open the business website for current details.', 'Newport News', 0, 'approved', 1, '', '2026-12-20T00:00:00.000Z', '2026-12-20T00:00:00.000Z', '2026-12-20T00:00:00.000Z'),
  ('sample-hilton-creamery', 'The Hilton Creamery', 'Food & Drink', 'Hilton Village', 'https://thehiltoncreamery.com/', 'Sample listing for a Hilton Village ice cream shop. Open the business website for current details.', 'Newport News', 0, 'approved', 1, '', '2026-12-20T00:00:00.000Z', '2026-12-20T00:00:00.000Z', '2026-12-20T00:00:00.000Z');

INSERT OR IGNORE INTO directory_promos (
  id, listing_id, business_name, website_url, headline, details, weekly_price,
  status, sample, contact, starts_at, ends_at, created_at, updated_at, reviewed_at
) VALUES (
  'sample-promo',
  'sample-hilton-wine',
  'The Hilton Wine Shop',
  'https://thehiltonwineshop.com/',
  'Sample sponsored weekly promo',
  'This is sample sponsored content so the Sponsored section and pop-up can be reviewed. It is not a paid placement.',
  10,
  'approved',
  1,
  '',
  '2026-12-20T00:00:00.000Z',
  '2027-12-20T00:00:00.000Z',
  '2026-12-20T00:00:00.000Z',
  '2026-12-20T00:00:00.000Z',
  '2026-12-20T00:00:00.000Z'
);
