-- Community lobby: public chat, shoutouts, opt-in featuring, polls, reactions, presence.
-- No private messages. Discord IDs stay on the server; pages never receive them.
-- Apply with the other files in migrations/ (wrangler d1 migrations apply). See docs/community.md.

CREATE TABLE community_messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  discord_id TEXT NOT NULL,
  handle TEXT NOT NULL,
  display_name TEXT NOT NULL,
  body TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  deleted_at INTEGER,
  deleted_by TEXT
);
CREATE INDEX community_messages_author ON community_messages (discord_id, created_at);

CREATE TABLE community_reports (
  id TEXT PRIMARY KEY,
  message_id INTEGER NOT NULL,
  reporter_id TEXT NOT NULL,
  reason TEXT NOT NULL CHECK (reason IN ('harassment', 'spam', 'links', 'adult', 'other')),
  created_at INTEGER NOT NULL,
  UNIQUE (message_id, reporter_id)
);

CREATE TABLE community_mutes (
  discord_id TEXT PRIMARY KEY,
  until_at INTEGER NOT NULL,
  by_id TEXT NOT NULL,
  reason TEXT NOT NULL DEFAULT ''
);

CREATE TABLE community_bans (
  discord_id TEXT PRIMARY KEY,
  until_at INTEGER,
  by_id TEXT NOT NULL,
  reason TEXT NOT NULL DEFAULT '',
  created_at INTEGER NOT NULL
);

CREATE TABLE community_kudos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  from_id TEXT NOT NULL,
  to_id TEXT NOT NULL,
  note TEXT NOT NULL DEFAULT '',
  created_at INTEGER NOT NULL
);
CREATE INDEX community_kudos_to ON community_kudos (to_id, created_at);

CREATE TABLE community_prefs (
  discord_id TEXT PRIMARY KEY,
  discover INTEGER NOT NULL DEFAULT 0 CHECK (discover IN (0, 1)),
  spotlight INTEGER NOT NULL DEFAULT 0 CHECK (spotlight IN (0, 1)),
  updated_at INTEGER NOT NULL
);

CREATE TABLE community_polls (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  question TEXT NOT NULL,
  options TEXT NOT NULL,
  created_by TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  ends_at INTEGER NOT NULL,
  closed INTEGER NOT NULL DEFAULT 0 CHECK (closed IN (0, 1))
);

CREATE TABLE community_votes (
  poll_id INTEGER NOT NULL,
  discord_id TEXT NOT NULL,
  option_index INTEGER NOT NULL,
  created_at INTEGER NOT NULL,
  PRIMARY KEY (poll_id, discord_id)
);

CREATE TABLE community_bursts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  kind TEXT NOT NULL CHECK (kind IN ('confetti', 'hype', 'fire', 'gg')),
  discord_id TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE INDEX community_bursts_recent ON community_bursts (created_at);

CREATE TABLE community_presence (
  token TEXT PRIMARY KEY,
  discord_id TEXT,
  seen_at INTEGER NOT NULL
);
CREATE INDEX community_presence_seen ON community_presence (seen_at);

-- One row. updated_at is the last time old community rows were pruned.
CREATE TABLE community_signal (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  updated_at INTEGER NOT NULL DEFAULT 0
);
INSERT INTO community_signal (id, updated_at) VALUES (1, 0);
