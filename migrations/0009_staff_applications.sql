-- Staff applications: submitted from /staff with Discord sign-in, reviewed by Naser (owner) on the site or with
-- the Accept/Deny buttons the bot posts in Discord. One open application per person.
CREATE TABLE IF NOT EXISTS staff_applications (
  id TEXT PRIMARY KEY,
  discord_id TEXT NOT NULL,
  discord_name TEXT NOT NULL,
  role TEXT NOT NULL,
  timezone TEXT,
  hours TEXT,
  experience TEXT,
  why TEXT NOT NULL,
  age18 INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  reviewer_id TEXT,
  reviewer_name TEXT,
  review_note TEXT,
  message_id TEXT,
  created_at INTEGER NOT NULL,
  reviewed_at INTEGER
);
CREATE INDEX IF NOT EXISTS staff_applications_status ON staff_applications (status, created_at);
CREATE INDEX IF NOT EXISTS staff_applications_user ON staff_applications (discord_id, created_at);
CREATE UNIQUE INDEX IF NOT EXISTS staff_applications_one_pending ON staff_applications (discord_id) WHERE status = 'pending';
