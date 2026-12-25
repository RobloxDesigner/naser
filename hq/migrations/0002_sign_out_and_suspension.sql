-- Run before the Worker that uses these tables goes live. Safe to run again.
CREATE TABLE IF NOT EXISTS hq_revoked_sessions ( token_hash TEXT PRIMARY KEY, expires_at INTEGER NOT NULL );
CREATE TABLE IF NOT EXISTS hq_suspensions ( member_id TEXT PRIMARY KEY, suspended_by TEXT NOT NULL, created_at TEXT NOT NULL );
