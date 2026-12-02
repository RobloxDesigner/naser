-- The owner's page moves from /u/naser to /u/official (the Worker redirects the old link).
-- Only renames the page that belongs to the owner's own page when 'official' is still free; UID is unchanged.
UPDATE profiles SET handle = 'official'
  WHERE handle = 'naser' AND NOT EXISTS (SELECT 1 FROM profiles WHERE handle = 'official');
