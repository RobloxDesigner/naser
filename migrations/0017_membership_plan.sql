-- The live plan is one membership. Sales previously only allowed the old plan names.
DROP VIEW IF EXISTS profit_ledger;
DROP VIEW IF EXISTS member_profit;
DROP VIEW IF EXISTS profit_by_plan;
DROP VIEW IF EXISTS profit_total;
DROP VIEW IF EXISTS sales_detail;

CREATE TABLE sales_new (
  id TEXT PRIMARY KEY,
  plan TEXT NOT NULL CHECK (plan IN ('pro-annual', 'premium-monthly', 'silver', 'gold', 'champion', 'membership')),
  sponsor_id TEXT REFERENCES sponsors (id),
  discord_id TEXT REFERENCES memberships (discord_id),
  stripe_customer_id TEXT,
  gross_cents INTEGER NOT NULL CHECK (gross_cents > 0),
  fee_cents INTEGER NOT NULL DEFAULT 0,
  cost_cents INTEGER NOT NULL DEFAULT 0,
  net_cents INTEGER GENERATED ALWAYS AS (gross_cents - fee_cents - cost_cents) STORED,
  refunded INTEGER NOT NULL DEFAULT 0 CHECK (refunded IN (0, 1)),
  created_at INTEGER NOT NULL
);
INSERT INTO sales_new (id, plan, sponsor_id, discord_id, stripe_customer_id, gross_cents, fee_cents, cost_cents, refunded, created_at)
  SELECT id, plan, sponsor_id, discord_id, stripe_customer_id, gross_cents, fee_cents, cost_cents, refunded, created_at FROM sales;
DROP TABLE sales;
ALTER TABLE sales_new RENAME TO sales;

CREATE VIEW IF NOT EXISTS sales_detail AS
  SELECT s.id, s.created_at, s.plan, s.gross_cents, s.fee_cents, s.cost_cents, s.net_cents, s.refunded,
         sp.name AS sponsor_name, sp.ends_at AS sponsor_ends_at, sp.approved AS sponsor_approved,
         m.discord_id, m.tier, m.status AS membership_status, m.current_period_end
    FROM sales s LEFT JOIN sponsors sp ON sp.id = s.sponsor_id LEFT JOIN memberships m ON m.discord_id = s.discord_id;

CREATE VIEW IF NOT EXISTS profit_total AS
  SELECT COUNT(*) AS sales, COALESCE(SUM(gross_cents), 0) AS gross_cents,
         COALESCE(SUM(fee_cents + cost_cents), 0) AS costs_cents, COALESCE(SUM(net_cents), 0) AS net_cents
    FROM sales WHERE refunded = 0;

CREATE VIEW IF NOT EXISTS profit_by_plan AS
  SELECT plan, COUNT(*) AS sales, SUM(gross_cents) AS gross_cents,
         SUM(fee_cents + cost_cents) AS costs_cents, SUM(net_cents) AS net_cents
    FROM sales WHERE refunded = 0 GROUP BY plan;

CREATE VIEW IF NOT EXISTS profit_ledger AS
  SELECT strftime('%Y-%m', created_at / 1000, 'unixepoch') AS month, plan,
         COUNT(*) AS sales, SUM(gross_cents) AS gross_cents,
         SUM(fee_cents + cost_cents) AS costs_cents, SUM(net_cents) AS net_cents
    FROM sales WHERE refunded = 0 GROUP BY month, plan;

CREATE VIEW IF NOT EXISTS member_profit AS
  SELECT m.uid, m.handle, m.discord_id, m.tier, m.membership_status, m.current_period_end, m.page_views,
         COUNT(CASE WHEN s.refunded = 0 THEN 1 END) AS sales,
         COALESCE(SUM(CASE WHEN s.refunded = 0 THEN s.gross_cents END), 0) AS gross_cents,
         COALESCE(SUM(CASE WHEN s.refunded = 0 THEN s.net_cents END), 0) AS net_cents,
         MAX(s.created_at) AS last_sale_at
  FROM members m LEFT JOIN sales s ON s.discord_id = m.discord_id
  GROUP BY m.discord_id;
