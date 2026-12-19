CREATE TABLE runs (
  id TEXT PRIMARY KEY NOT NULL,
  name TEXT NOT NULL,
  start INTEGER NOT NULL,
  finished INTEGER NOT NULL,
  age INTEGER,
  job TEXT,
  seconds INTEGER,
  net INTEGER,
  cause TEXT
);
