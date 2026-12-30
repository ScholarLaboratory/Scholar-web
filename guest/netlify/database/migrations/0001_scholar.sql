CREATE TABLE rooms (id TEXT PRIMARY KEY, version INTEGER NOT NULL, state TEXT NOT NULL, expires BIGINT NOT NULL);
--> statement-breakpoint
CREATE TABLE invites (code TEXT PRIMARY KEY, room TEXT NOT NULL REFERENCES rooms(id) ON DELETE CASCADE);
--> statement-breakpoint
CREATE INDEX room_expiry ON rooms(expires);
--> statement-breakpoint
CREATE INDEX invite_room ON invites(room);
CREATE TABLE players(id TEXT PRIMARY KEY, token TEXT NOT NULL UNIQUE, alias TEXT NOT NULL, created BIGINT NOT NULL);
--> statement-breakpoint
CREATE TABLE results(room TEXT NOT NULL, player TEXT NOT NULL, subject TEXT NOT NULL, mode TEXT NOT NULL, points INTEGER NOT NULL, total INTEGER NOT NULL, finished BIGINT NOT NULL, PRIMARY KEY(room,player));
--> statement-breakpoint
CREATE INDEX player_history ON results(player,finished);
--> statement-breakpoint
CREATE INDEX weekly ON results(finished);
--> statement-breakpoint
CREATE TABLE posts(id TEXT PRIMARY KEY, author TEXT NOT NULL, subject TEXT NOT NULL, body TEXT NOT NULL, difficulty TEXT NOT NULL, cards TEXT NOT NULL, status TEXT NOT NULL, created BIGINT NOT NULL);
--> statement-breakpoint
CREATE INDEX feed ON posts(status,created);
--> statement-breakpoint
CREATE TABLE follows(player TEXT NOT NULL, target TEXT NOT NULL,PRIMARY KEY(player,target));
--> statement-breakpoint
CREATE TABLE stars(player TEXT NOT NULL, post TEXT NOT NULL, rating INTEGER NOT NULL, PRIMARY KEY(player,post));
ALTER TABLE players ADD COLUMN grade TEXT;
--> statement-breakpoint
ALTER TABLE results ADD COLUMN grade TEXT;
--> statement-breakpoint
ALTER TABLE posts ADD COLUMN grade TEXT;
ALTER TABLE results ADD COLUMN term TEXT;
--> statement-breakpoint
ALTER TABLE results ADD COLUMN topic TEXT;
--> statement-breakpoint
ALTER TABLE results ADD COLUMN difficulty TEXT;
--> statement-breakpoint
ALTER TABLE posts ADD COLUMN term TEXT;
--> statement-breakpoint
ALTER TABLE posts ADD COLUMN topic TEXT;
ALTER TABLE results ADD COLUMN jamb_marks INTEGER;
--> statement-breakpoint
CREATE INDEX jamb_results ON results(finished,player,jamb_marks) WHERE jamb_marks IS NOT NULL;
