-- v25: remember when an announcement was also posted to the Discord announcements channel (0 = not yet),
-- so the "Share latest banner to Discord" button can never post the same announcement twice.
ALTER TABLE announcements ADD COLUMN discord_posted_at INTEGER NOT NULL DEFAULT 0;
