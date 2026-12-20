-- Preview-only. Hide the sample sponsored promo so the public directory
-- does not show sample placement. Apply to the directory preview database, not production.

UPDATE directory_promos
SET status = 'hidden', updated_at = '2026-12-20T16:10:00.000Z'
WHERE id = 'sample-promo' OR sample = 1;
