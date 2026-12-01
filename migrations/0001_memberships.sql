CREATE TABLE memberships (
  discord_id TEXT PRIMARY KEY,
  tier TEXT NOT NULL CHECK (tier IN ('silver', 'gold', 'champion')),
  status TEXT NOT NULL,
  stripe_customer_id TEXT NOT NULL,
  stripe_subscription_id TEXT NOT NULL,
  current_period_end INTEGER NOT NULL,
  trial_used INTEGER NOT NULL DEFAULT 0 CHECK (trial_used IN (0, 1)),
  updated_at INTEGER NOT NULL
);
CREATE INDEX memberships_customer ON memberships (stripe_customer_id);
