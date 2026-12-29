CREATE TABLE players(id TEXT PRIMARY KEY, token TEXT NOT NULL UNIQUE, alias TEXT NOT NULL, created INTEGER NOT NULL);
--> statement-breakpoint
CREATE TABLE results(room TEXT NOT NULL, player TEXT NOT NULL, subject TEXT NOT NULL, mode TEXT NOT NULL, points INTEGER NOT NULL, total INTEGER NOT NULL, finished INTEGER NOT NULL, PRIMARY KEY(room,player));
--> statement-breakpoint
CREATE INDEX player_history ON results(player,finished);
--> statement-breakpoint
CREATE INDEX weekly ON results(finished);
--> statement-breakpoint
CREATE TABLE posts(id TEXT PRIMARY KEY, author TEXT NOT NULL, subject TEXT NOT NULL, body TEXT NOT NULL, difficulty TEXT NOT NULL, cards TEXT NOT NULL, status TEXT NOT NULL, created INTEGER NOT NULL);
--> statement-breakpoint
CREATE INDEX feed ON posts(status,created);
--> statement-breakpoint
CREATE TABLE follows(player TEXT NOT NULL, target TEXT NOT NULL,PRIMARY KEY(player,target));
--> statement-breakpoint
CREATE TABLE stars(player TEXT NOT NULL, post TEXT NOT NULL, rating INTEGER NOT NULL, PRIMARY KEY(player,post));
