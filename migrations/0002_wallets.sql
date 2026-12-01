-- Plans are now monthly / yearly. The old CHECK only allowed silver/gold/champion,
-- which made every new purchase fail to save. Rebuild the table without it.
CREATE TABLE memberships_new (
  discord_id TEXT PRIMARY KEY,
  tier TEXT NOT NULL,
  status TEXT NOT NULL,
  stripe_customer_id TEXT NOT NULL,
  stripe_subscription_id TEXT NOT NULL,
  current_period_end INTEGER NOT NULL,
  trial_used INTEGER NOT NULL DEFAULT 0 CHECK (trial_used IN (0, 1)),
  updated_at INTEGER NOT NULL
);
INSERT INTO memberships_new SELECT discord_id, tier, status, stripe_customer_id, stripe_subscription_id,
  current_period_end, trial_used, updated_at FROM memberships;
DROP TABLE memberships;
ALTER TABLE memberships_new RENAME TO memberships;
CREATE INDEX memberships_customer ON memberships (stripe_customer_id);

-- Verified PnL: one proven wallet per premium member, plus one opening balance per day.
CREATE TABLE wallets (
  discord_id TEXT PRIMARY KEY,
  address TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  linked_at INTEGER NOT NULL
);
CREATE TABLE wallet_snapshots (
  address TEXT NOT NULL,
  day TEXT NOT NULL,
  usd REAL NOT NULL,
  PRIMARY KEY (address, day)
);
