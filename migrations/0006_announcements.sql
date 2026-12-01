-- Global announcements posted by staff from the dashboard (one per hour, fixed footer).
CREATE TABLE announcements (
  id TEXT PRIMARY KEY,
  body TEXT NOT NULL,
  author_id TEXT NOT NULL,
  author_name TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE INDEX announcements_recent ON announcements (created_at DESC);
