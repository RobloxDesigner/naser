-- Google sign-in: each Google account (the stable "sub" id) is linked to exactly one NASER account (Discord id).
-- Plans, profiles and Discord roles all stay keyed on discord_id, so a linked Google login opens the same account.
CREATE TABLE IF NOT EXISTS google_links (
  google_sub TEXT PRIMARY KEY,
  discord_id TEXT NOT NULL UNIQUE,
  discord_name TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL DEFAULT '',
  created_at INTEGER NOT NULL
);
