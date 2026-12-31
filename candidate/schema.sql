-- Apply only to a new isolated D1 database in review. All dates are UTC epoch seconds.
PRAGMA foreign_keys=ON;
CREATE TABLE IF NOT EXISTS mk_users(
 uid TEXT PRIMARY KEY, alias TEXT NOT NULL UNIQUE, accepted TEXT NOT NULL, accepted_at INTEGER NOT NULL,
 suspended INTEGER NOT NULL DEFAULT 0 CHECK(suspended IN(0,1))
);
CREATE TABLE IF NOT EXISTS mk_items(
 id TEXT PRIMARY KEY, owner TEXT NOT NULL REFERENCES mk_users(uid) ON DELETE CASCADE,
 title TEXT NOT NULL, description TEXT NOT NULL, cents INTEGER NOT NULL CHECK(cents BETWEEN 1 AND 1000000),
 kind TEXT NOT NULL CHECK(kind IN('sale','auction')), duration INTEGER NOT NULL,
 category TEXT NOT NULL, condition TEXT NOT NULL, city TEXT NOT NULL, auto INTEGER NOT NULL,
 status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN('pending','live','rejected','held','sold','ended')),
 created INTEGER NOT NULL, start INTEGER, expires INTEGER, request_key TEXT NOT NULL, UNIQUE(owner,request_key)
);
CREATE INDEX IF NOT EXISTS mk_feed ON mk_items(status,created DESC);
CREATE TABLE IF NOT EXISTS mk_media(
 id TEXT PRIMARY KEY, owner TEXT NOT NULL REFERENCES mk_users(uid) ON DELETE CASCADE,
 item TEXT REFERENCES mk_items(id) ON DELETE CASCADE, mime TEXT NOT NULL, digest TEXT NOT NULL,
 created INTEGER NOT NULL, position INTEGER, UNIQUE(item,position)
);
CREATE INDEX IF NOT EXISTS mk_media_content ON mk_media(digest);
CREATE TABLE IF NOT EXISTS mk_blocks(
 uid TEXT NOT NULL REFERENCES mk_users(uid) ON DELETE CASCADE,
 target TEXT NOT NULL REFERENCES mk_users(uid) ON DELETE CASCADE, PRIMARY KEY(uid,target), CHECK(uid<>target)
);
CREATE TABLE IF NOT EXISTS mk_flags(
 id TEXT PRIMARY KEY, item TEXT NOT NULL REFERENCES mk_items(id) ON DELETE CASCADE,
 reporter TEXT NOT NULL REFERENCES mk_users(uid) ON DELETE CASCADE, kind TEXT NOT NULL, reason TEXT NOT NULL,
 created INTEGER NOT NULL, resolved INTEGER, UNIQUE(item,reporter,kind)
);
CREATE TABLE IF NOT EXISTS mk_questions(
 id TEXT PRIMARY KEY, item TEXT NOT NULL REFERENCES mk_items(id) ON DELETE CASCADE,
 buyer TEXT NOT NULL REFERENCES mk_users(uid) ON DELETE CASCADE,
 reply TEXT NOT NULL CHECK(reply IN ('pending','available','unavailable')), created INTEGER NOT NULL, UNIQUE(item,buyer)
);
CREATE TABLE IF NOT EXISTS mk_bids(
 id TEXT PRIMARY KEY, item TEXT NOT NULL REFERENCES mk_items(id) ON DELETE CASCADE,
 bidder TEXT NOT NULL REFERENCES mk_users(uid) ON DELETE CASCADE,
 cents INTEGER NOT NULL CHECK(cents BETWEEN 1 AND 1000000), created INTEGER NOT NULL,
 request_key TEXT NOT NULL, retracted INTEGER, UNIQUE(bidder,request_key)
);
CREATE INDEX IF NOT EXISTS mk_top ON mk_bids(item,cents DESC);
CREATE TABLE IF NOT EXISTS mk_removals(id TEXT PRIMARY KEY,created INTEGER NOT NULL);
CREATE TRIGGER IF NOT EXISTS mk_collect_media AFTER DELETE ON mk_media BEGIN
 INSERT OR IGNORE INTO mk_removals VALUES(OLD.id,unixepoch());
END;
-- A single checked insert serializes simultaneous bids. No buyer or seller settlement.
CREATE TRIGGER IF NOT EXISTS mk_bid_check BEFORE INSERT ON mk_bids BEGIN
 SELECT CASE WHEN NOT EXISTS (
   SELECT 1 FROM mk_items i JOIN mk_users u ON i.owner=u.uid
   WHERE i.id=NEW.item AND i.kind='auction' AND i.status='live' AND i.expires>unixepoch()
    AND i.owner<>NEW.bidder AND u.suspended=0 AND NEW.cents>=i.cents
    AND NOT EXISTS(SELECT 1 FROM mk_blocks WHERE (uid=NEW.bidder AND target=i.owner) OR (uid=i.owner AND target=NEW.bidder))
    AND NEW.cents>COALESCE((SELECT MAX(cents) FROM mk_bids WHERE item=i.id AND retracted IS NULL),0)
 ) THEN RAISE(ABORT,'bid_unavailable') END;
END;
CREATE TRIGGER IF NOT EXISTS mk_inventory BEFORE INSERT ON mk_items BEGIN
 SELECT CASE WHEN (SELECT COUNT(*) FROM mk_items WHERE owner=NEW.owner AND created>unixepoch()-86400)>=10 THEN RAISE(ABORT,'daily_limit') END;
END;
CREATE TRIGGER IF NOT EXISTS mk_upload_cap BEFORE INSERT ON mk_media BEGIN
 SELECT CASE WHEN (SELECT COUNT(*) FROM mk_media WHERE owner=NEW.owner AND created>unixepoch()-86400)>=39 THEN RAISE(ABORT,'daily_limit') END;
END;
CREATE TRIGGER IF NOT EXISTS mk_block_cleanup AFTER INSERT ON mk_blocks BEGIN
 DELETE FROM mk_questions WHERE (buyer=NEW.uid AND item IN (SELECT id FROM mk_items WHERE owner=NEW.target))
  OR (buyer=NEW.target AND item IN (SELECT id FROM mk_items WHERE owner=NEW.uid));
 UPDATE mk_bids SET retracted=unixepoch() WHERE retracted IS NULL AND
  ((bidder=NEW.uid AND item IN (SELECT id FROM mk_items WHERE owner=NEW.target))
  OR (bidder=NEW.target AND item IN (SELECT id FROM mk_items WHERE owner=NEW.uid)));
END;
-- The entire draft and its media links commit or roll back together.
CREATE TABLE IF NOT EXISTS mk_pins(
 item TEXT NOT NULL REFERENCES mk_items(id) ON DELETE CASCADE,
 media TEXT NOT NULL UNIQUE REFERENCES mk_media(id) ON DELETE CASCADE,
 position INTEGER NOT NULL, PRIMARY KEY(item,position)
);
CREATE TRIGGER IF NOT EXISTS mk_check_pin BEFORE INSERT ON mk_pins BEGIN
 SELECT CASE WHEN NOT EXISTS (
   SELECT 1 FROM mk_media m JOIN mk_items i ON m.owner=i.owner WHERE m.id=NEW.media AND i.id=NEW.item
   AND m.item IS NULL AND m.created>unixepoch()-86400 AND i.status='pending'
   AND (SELECT COUNT(*) FROM mk_media a WHERE a.item=i.id AND a.mime=m.mime)<(CASE WHEN m.mime='video/mp4' THEN 1 ELSE 12 END)
 ) THEN RAISE(ABORT,'wrong_media') END;
END;
CREATE TRIGGER IF NOT EXISTS mk_pin AFTER INSERT ON mk_pins BEGIN
 UPDATE mk_media SET item=NEW.item,position=NEW.position WHERE id=NEW.media;
END;
-- Trusted access service only. Store no ID scans, dates of birth or addresses.
CREATE TABLE IF NOT EXISTS mk_permissions(
 uid TEXT PRIMARY KEY, role TEXT NOT NULL CHECK(role IN ('member','reviewer')),
 expires INTEGER NOT NULL, disabled INTEGER NOT NULL DEFAULT 0 CHECK(disabled IN (0,1))
);
