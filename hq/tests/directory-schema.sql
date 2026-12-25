-- The two tables NASER HQ reads but does not own. Copied from the live naser-trade-directory database.
CREATE TABLE directory_listings (
  id TEXT PRIMARY KEY, business_name TEXT NOT NULL, category TEXT NOT NULL, neighborhood TEXT NOT NULL DEFAULT '',
  website_url TEXT NOT NULL, description TEXT NOT NULL DEFAULT '', city TEXT NOT NULL DEFAULT 'Newport News',
  featured INTEGER NOT NULL DEFAULT 0, status TEXT NOT NULL DEFAULT 'pending', sample INTEGER NOT NULL DEFAULT 0,
  contact TEXT NOT NULL DEFAULT '', created_at TEXT NOT NULL, updated_at TEXT NOT NULL, reviewed_at TEXT,
  owner_name TEXT NOT NULL DEFAULT '', source TEXT NOT NULL DEFAULT 'submitted', maps_url TEXT NOT NULL DEFAULT ''
);
CREATE TABLE site_announcements (
  id TEXT PRIMARY KEY, title TEXT NOT NULL DEFAULT '', body TEXT NOT NULL, author_id TEXT NOT NULL,
  author_name TEXT NOT NULL, guild_id TEXT NOT NULL DEFAULT '', created_at INTEGER NOT NULL, hidden INTEGER NOT NULL DEFAULT 0
);
