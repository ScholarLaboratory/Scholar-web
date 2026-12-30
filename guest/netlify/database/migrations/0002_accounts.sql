CREATE TABLE scholar_accounts (
 player TEXT PRIMARY KEY REFERENCES players(id) ON DELETE CASCADE,
 username TEXT NOT NULL UNIQUE,
 salt TEXT NOT NULL,
 password_hash TEXT NOT NULL
);
CREATE TABLE scholar_sessions (
 digest TEXT PRIMARY KEY,
 player TEXT NOT NULL REFERENCES scholar_accounts(player) ON DELETE CASCADE,
 expires BIGINT NOT NULL
);
CREATE INDEX scholar_sessions_expiry ON scholar_sessions(expires);
CREATE TABLE scholar_limits (bucket TEXT PRIMARY KEY, hits INTEGER NOT NULL, expires BIGINT NOT NULL);
CREATE INDEX scholar_limits_expiry ON scholar_limits(expires);
