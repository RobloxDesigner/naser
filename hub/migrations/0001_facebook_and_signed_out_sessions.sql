-- Run before deploying the Worker in hub/src. The version that is live now keeps working after it.

-- SQLite can't change a CHECK in place, so the table is rebuilt to also accept Facebook.
CREATE TABLE business_accounts_new (
  id TEXT PRIMARY KEY,
  provider TEXT NOT NULL CHECK (provider IN ('google', 'apple', 'facebook')),
  provider_sub TEXT NOT NULL,
  email TEXT NOT NULL DEFAULT '',
  display_name TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  UNIQUE (provider, provider_sub)
);
INSERT INTO business_accounts_new (id, provider, provider_sub, email, display_name, created_at, updated_at)
  SELECT id, provider, provider_sub, email, display_name, created_at, updated_at FROM business_accounts;
DROP TABLE business_accounts;
ALTER TABLE business_accounts_new RENAME TO business_accounts;

-- Hashes of signed-out session cookies, kept only until the cookie would have expired.
CREATE TABLE revoked_sessions (
  token_hash TEXT PRIMARY KEY,
  expires_at INTEGER NOT NULL
);
CREATE INDEX revoked_sessions_expiry ON revoked_sessions (expires_at);
