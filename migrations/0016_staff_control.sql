-- Staff control: append-only audit log and bot settings (status, disabled commands, spotlight pin).
-- Rows in staff_audit are never updated or deleted by the Worker.
-- DISCORD_BOT_TOKEN stays a Worker secret. It is not stored in this table.

CREATE TABLE staff_audit (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  at INTEGER NOT NULL,
  actor_id TEXT NOT NULL,
  actor_name TEXT NOT NULL,
  actor_level TEXT NOT NULL,
  action TEXT NOT NULL,
  target TEXT NOT NULL DEFAULT '',
  detail TEXT NOT NULL DEFAULT '',
  ok INTEGER NOT NULL CHECK (ok IN (0, 1))
);
CREATE INDEX staff_audit_actor ON staff_audit (actor_id, at);

CREATE TABLE bot_settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at INTEGER NOT NULL
);
