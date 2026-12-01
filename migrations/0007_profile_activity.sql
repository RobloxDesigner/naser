-- Last activity, call-out and video background for member pages.
ALTER TABLE profiles ADD COLUMN last_active INTEGER NOT NULL DEFAULT 0;
ALTER TABLE profiles ADD COLUMN call_out TEXT NOT NULL DEFAULT '';
ALTER TABLE profiles ADD COLUMN bg_video TEXT NOT NULL DEFAULT '';
