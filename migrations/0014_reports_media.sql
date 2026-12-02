-- V30.5: member reports (naser.trade/report -> staff queue) and page media (background image, music link).
CREATE TABLE IF NOT EXISTS reports (
  id TEXT PRIMARY KEY,
  handle TEXT NOT NULL,
  reason TEXT NOT NULL CHECK (reason IN ('impersonation', 'scam', 'harassment', 'adult', 'spam', 'other')),
  details TEXT NOT NULL DEFAULT '',
  evidence_url TEXT NOT NULL DEFAULT '',
  reporter_id TEXT NOT NULL,
  reporter_name TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'hidden', 'dismissed')),
  created_at INTEGER NOT NULL,
  resolved_at INTEGER,
  resolved_by TEXT
);
CREATE INDEX IF NOT EXISTS reports_open ON reports (status, created_at DESC);
CREATE INDEX IF NOT EXISTS reports_reporter ON reports (reporter_id, created_at DESC);

ALTER TABLE profiles ADD COLUMN bg_image TEXT NOT NULL DEFAULT '';
ALTER TABLE profiles ADD COLUMN music_url TEXT NOT NULL DEFAULT '';
-- Optional, member-chosen: a short location label and an IANA time zone for the live local clock.
ALTER TABLE profiles ADD COLUMN location TEXT NOT NULL DEFAULT '';
ALTER TABLE profiles ADD COLUMN timezone TEXT NOT NULL DEFAULT '';
-- Page stats for the member's dashboard: impressions (every page load), link clicks (one per visitor per link per day),
-- and clicks per link as JSON {"x:devnaserhim": 12, ...}. Visitors are an HMAC of IP + day, never the IP itself.
ALTER TABLE profiles ADD COLUMN impressions INTEGER NOT NULL DEFAULT 0;
ALTER TABLE profiles ADD COLUMN clicks INTEGER NOT NULL DEFAULT 0;
ALTER TABLE profiles ADD COLUMN link_clicks TEXT NOT NULL DEFAULT '{}';
CREATE TABLE IF NOT EXISTS profile_clicks (
  uid INTEGER NOT NULL,
  visitor TEXT NOT NULL,
  day INTEGER NOT NULL,
  link TEXT NOT NULL,
  PRIMARY KEY (uid, visitor, day, link)
);
