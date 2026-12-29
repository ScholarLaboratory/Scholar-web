CREATE TABLE rooms (id TEXT PRIMARY KEY, version INTEGER NOT NULL, state TEXT NOT NULL, expires INTEGER NOT NULL);
--> statement-breakpoint
CREATE TABLE invites (code TEXT PRIMARY KEY, room TEXT NOT NULL REFERENCES rooms(id) ON DELETE CASCADE);
--> statement-breakpoint
CREATE INDEX room_expiry ON rooms(expires);
--> statement-breakpoint
CREATE INDEX invite_room ON invites(room);
