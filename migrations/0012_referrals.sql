-- v25 referrals: each member shares naser.trade/i/<UID>. When someone they invited pays their first real bill
-- (not a $0 trial invoice), the inviter gets a $10 credit on their Stripe customer balance (off their next bill).
-- One credit per invited person, ever (referred_id is the key). status: earned -> credited, or void if that bill was refunded first.
CREATE TABLE IF NOT EXISTS referrals (
  referred_id TEXT PRIMARY KEY,
  referrer_id TEXT NOT NULL,
  invoice_id TEXT NOT NULL,
  amount_cents INTEGER NOT NULL DEFAULT 1000,
  status TEXT NOT NULL DEFAULT 'earned' CHECK (status IN ('earned', 'credited', 'void')),
  created_at INTEGER NOT NULL,
  credited_at INTEGER
);
CREATE INDEX IF NOT EXISTS referrals_referrer ON referrals (referrer_id, status);
