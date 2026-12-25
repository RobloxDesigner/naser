-- The live site sells sponsored listings at $100 a week and $200 a month, but this table only accepts the
-- old $10 and $20 prices, so those requests fail to save. Old rows keep their prices.
CREATE TABLE directory_promos_new (
  id TEXT PRIMARY KEY,
  listing_id TEXT,
  business_name TEXT NOT NULL,
  website_url TEXT NOT NULL,
  headline TEXT NOT NULL,
  details TEXT NOT NULL DEFAULT '',
  weekly_price INTEGER NOT NULL CHECK (weekly_price IN (10, 20, 100, 200)),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'hidden', 'rejected')),
  sample INTEGER NOT NULL DEFAULT 0 CHECK (sample IN (0, 1)),
  contact TEXT NOT NULL DEFAULT '',
  starts_at TEXT,
  ends_at TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  reviewed_at TEXT
);
INSERT INTO directory_promos_new (id, listing_id, business_name, website_url, headline, details, weekly_price, status, sample, contact, starts_at, ends_at, created_at, updated_at, reviewed_at)
  SELECT id, listing_id, business_name, website_url, headline, details, weekly_price, status, sample, contact, starts_at, ends_at, created_at, updated_at, reviewed_at FROM directory_promos;
DROP TABLE directory_promos;
ALTER TABLE directory_promos_new RENAME TO directory_promos;
CREATE INDEX directory_promos_public ON directory_promos (status, ends_at);
