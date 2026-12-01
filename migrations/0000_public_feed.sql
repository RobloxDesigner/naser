CREATE TABLE theses (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  mint TEXT NOT NULL,
  body TEXT NOT NULL,
  url TEXT NOT NULL,
  published_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  pnl_cents INTEGER,
  pnl_at INTEGER,
  published INTEGER NOT NULL CHECK (published IN (0, 1))
);
CREATE INDEX theses_recent ON theses (published_at DESC, id) WHERE published = 1;

CREATE TABLE sponsors (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  message TEXT NOT NULL,
  url TEXT,
  plan TEXT NOT NULL CHECK (plan IN ('pro-annual', 'premium-monthly')),
  starts_at INTEGER NOT NULL,
  ends_at INTEGER NOT NULL CHECK (ends_at > starts_at),
  approved INTEGER NOT NULL CHECK (approved IN (0, 1)),
  updated_at INTEGER NOT NULL
);
CREATE INDEX sponsors_active ON sponsors (starts_at DESC, ends_at, id) WHERE approved = 1;
