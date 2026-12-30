CREATE TABLE IF NOT EXISTS comments (
  id TEXT PRIMARY KEY,
  channel TEXT NOT NULL,
  author TEXT NOT NULL,
  text TEXT NOT NULL,
  tag TEXT DEFAULT '',
  client_id TEXT DEFAULT '',
  ts INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_comments_channel_ts ON comments(channel, ts);

CREATE TABLE IF NOT EXISTS leaderboard (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  faction TEXT NOT NULL,
  difficulty TEXT NOT NULL,
  level INTEGER NOT NULL,
  kills INTEGER NOT NULL,
  clear_ms INTEGER NOT NULL,
  mode TEXT NOT NULL,
  ts INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_leaderboard_rank ON leaderboard(clear_ms ASC, level DESC);
