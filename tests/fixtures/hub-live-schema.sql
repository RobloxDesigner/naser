-- The live naser-trade-directory tables the hub Worker uses, as they were before hub/migrations.
CREATE TABLE directory_listings (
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
  reviewed_at TEXT,
  owner_name TEXT NOT NULL DEFAULT '',
  source TEXT NOT NULL DEFAULT 'submitted',
  maps_url TEXT NOT NULL DEFAULT ''
);
CREATE TABLE directory_promos (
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
CREATE INDEX directory_promos_public ON directory_promos (status, ends_at);
CREATE TABLE directory_featured_requests (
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
CREATE TABLE directory_rate_limits (bucket TEXT PRIMARY KEY, count INTEGER NOT NULL, reset_at INTEGER NOT NULL);
CREATE TABLE directory_places_usage (period TEXT PRIMARY KEY, count INTEGER NOT NULL);
CREATE TABLE business_accounts (
  id TEXT PRIMARY KEY,
  provider TEXT NOT NULL CHECK (provider IN ('google', 'apple')),
  provider_sub TEXT NOT NULL,
  email TEXT NOT NULL DEFAULT '',
  display_name TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  UNIQUE (provider, provider_sub)
);
CREATE TABLE business_ownership (
  kind TEXT NOT NULL CHECK (kind IN ('listings', 'promos', 'featured')),
  record_id TEXT NOT NULL,
  account_id TEXT NOT NULL,
  created_at TEXT NOT NULL,
  PRIMARY KEY (kind, record_id)
);
CREATE TABLE site_announcements (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL DEFAULT '',
  body TEXT NOT NULL,
  author_id TEXT NOT NULL,
  author_name TEXT NOT NULL,
  guild_id TEXT NOT NULL DEFAULT '',
  created_at INTEGER NOT NULL,
  hidden INTEGER NOT NULL DEFAULT 0
);
