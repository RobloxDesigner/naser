-- @naser is UID 1.
-- If the owner's page (handle 'naser') exists under another number, it moves to UID 1 and whoever held UID 1 takes the next free number.
-- If the page does not exist yet, nothing changes here: the Worker gives the owner UID 1 when the page is first created (while UID 1 is free).
-- Page URLs use the handle, so no link breaks. profile_views is only a two-day de-duplication table, so its rows for the two UIDs are cleared.
DELETE FROM profile_views WHERE uid = 1 OR uid = (SELECT uid FROM profiles WHERE handle = 'naser');
UPDATE profiles SET uid = (SELECT MAX(uid) + 1 FROM profiles)
  WHERE uid = 1 AND handle <> 'naser' AND EXISTS (SELECT 1 FROM profiles WHERE handle = 'naser' AND uid <> 1);
UPDATE profiles SET uid = 1 WHERE handle = 'naser' AND uid <> 1;
