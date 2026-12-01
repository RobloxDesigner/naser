-- Unique daily visitors per profile, so the view counter can't be inflated by refreshing.
-- visitor is an HMAC of the IP address and the day (keyed by SESSION_SECRET): no raw IPs are stored,
-- and rows older than two days are deleted.
CREATE TABLE profile_views (
  uid INTEGER NOT NULL,
  visitor TEXT NOT NULL,
  day INTEGER NOT NULL,
  PRIMARY KEY (uid, visitor, day)
);
CREATE INDEX profile_views_day ON profile_views (day);
