-- Profile perks and Discord role badges.
-- roles: cached [{name, color}] of the member's NASER HQ roles, refreshed on save, sign-in and every 6 hours.
ALTER TABLE profiles ADD COLUMN accent TEXT NOT NULL DEFAULT 'green';
ALTER TABLE profiles ADD COLUMN banner TEXT NOT NULL DEFAULT 'none';
ALTER TABLE profiles ADD COLUMN avatar TEXT;
ALTER TABLE profiles ADD COLUMN roles TEXT NOT NULL DEFAULT '[]';
ALTER TABLE profiles ADD COLUMN roles_at INTEGER NOT NULL DEFAULT 0;
ALTER TABLE profiles ADD COLUMN views INTEGER NOT NULL DEFAULT 0;
-- 0 when the owner was last seen without the required role (PROFILE_REQUIRED_ROLE) or outside the server: page not public.
ALTER TABLE profiles ADD COLUMN eligible INTEGER NOT NULL DEFAULT 1 CHECK (eligible IN (0, 1));
