CREATE TABLE team_people (
 handle TEXT PRIMARY KEY, role TEXT NOT NULL CHECK(role IN ('owner','staff','member')),
 name TEXT NOT NULL, bio TEXT NOT NULL DEFAULT '', invite TEXT UNIQUE, session TEXT UNIQUE,
 expires INTEGER, seen INTEGER NOT NULL DEFAULT 0, active INTEGER NOT NULL DEFAULT 1
);
INSERT INTO team_people(handle,role,name,bio) VALUES ('naser','owner','Naser','Founder of Naser LLC · Newport News, VA. Web Studio, Hospital Siege and NASER HQ. Discord @dev.naser');
CREATE TABLE team_messages (
 id INTEGER PRIMARY KEY, author TEXT NOT NULL REFERENCES team_people(handle),
 recipient TEXT REFERENCES team_people(handle), ping TEXT REFERENCES team_people(handle),
 body TEXT NOT NULL, sent INTEGER NOT NULL, removed INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX team_limits ON team_messages(author,sent);
CREATE INDEX team_time ON team_messages(sent);
