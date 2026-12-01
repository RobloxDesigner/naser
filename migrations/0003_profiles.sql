-- Public member profiles (naser.trade/u/<handle>): socials and game IDs.
-- uid is the public profile number. AUTOINCREMENT means a deleted UID is never reused.
CREATE TABLE profiles (
  uid INTEGER PRIMARY KEY AUTOINCREMENT,
  discord_id TEXT NOT NULL UNIQUE,
  handle TEXT NOT NULL UNIQUE,
  display_name TEXT NOT NULL,
  bio TEXT NOT NULL DEFAULT '',
  links TEXT NOT NULL DEFAULT '[]',
  ids TEXT NOT NULL DEFAULT '[]',
  hidden INTEGER NOT NULL DEFAULT 0 CHECK (hidden IN (0, 1)),
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
