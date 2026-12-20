-- Preview-only Places usage counters. Apply to the directory preview database,
-- not production. These rows store request counts only, never Places content.
CREATE TABLE IF NOT EXISTS directory_places_usage (
  period TEXT PRIMARY KEY,
  count INTEGER NOT NULL
);
