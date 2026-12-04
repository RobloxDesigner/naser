-- Linked sign-in providers (Discord, Google, Facebook/Meta, Sign in with Apple).
-- Social-only sessions use uid "acct:<auth_accounts.id>" in the session cookie.
CREATE TABLE auth_accounts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  display_name TEXT NOT NULL DEFAULT '',
  created_at INTEGER NOT NULL
);

CREATE TABLE auth_identities (
  provider TEXT NOT NULL CHECK (provider IN ('discord', 'google', 'facebook', 'apple')),
  subject TEXT NOT NULL,
  account_id INTEGER NOT NULL REFERENCES auth_accounts(id),
  email TEXT,
  created_at INTEGER NOT NULL,
  PRIMARY KEY (provider, subject)
);

CREATE INDEX auth_identities_account ON auth_identities (account_id);
