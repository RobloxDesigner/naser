-- Connects the databases through the one table that already carries every member's UID: profiles.
-- (The separate naser-database/ folder planned a second "members" table; this replaces that idea, so do NOT apply
-- naser-database/migrations/0005_connect_members.sql. Everything below is read-only views: no data moves, nothing to back out.)
-- Money is in cents. Refunded sales are excluded from every total.

-- One row per person, whether they have a page (profiles), a membership, or both.
CREATE VIEW IF NOT EXISTS members AS
  SELECT p.uid, p.handle, p.discord_id, p.created_at AS joined_at, p.views AS page_views, p.last_active,
         m.tier, m.status AS membership_status, m.current_period_end, m.stripe_customer_id
  FROM profiles p LEFT JOIN memberships m ON m.discord_id = p.discord_id
  UNION ALL
  SELECT NULL, NULL, m.discord_id, m.updated_at, 0, 0, m.tier, m.status, m.current_period_end, m.stripe_customer_id
  FROM memberships m WHERE m.discord_id NOT IN (SELECT discord_id FROM profiles);

-- Profit ledger: one row per month and plan.
CREATE VIEW IF NOT EXISTS profit_ledger AS
  SELECT strftime('%Y-%m', created_at / 1000, 'unixepoch') AS month, plan,
         COUNT(*) AS sales, SUM(gross_cents) AS gross_cents,
         SUM(fee_cents + cost_cents) AS costs_cents, SUM(net_cents) AS net_cents
  FROM sales WHERE refunded = 0 GROUP BY month, plan;

-- Per member: tier and status, what they have paid and what is kept, last sale and page views.
CREATE VIEW IF NOT EXISTS member_profit AS
  SELECT m.uid, m.handle, m.discord_id, m.tier, m.membership_status, m.current_period_end, m.page_views,
         COUNT(CASE WHEN s.refunded = 0 THEN 1 END) AS sales,
         COALESCE(SUM(CASE WHEN s.refunded = 0 THEN s.gross_cents END), 0) AS gross_cents,
         COALESCE(SUM(CASE WHEN s.refunded = 0 THEN s.net_cents END), 0) AS net_cents,
         MAX(s.created_at) AS last_sale_at
  FROM members m LEFT JOIN sales s ON s.discord_id = m.discord_id
  GROUP BY m.discord_id;
