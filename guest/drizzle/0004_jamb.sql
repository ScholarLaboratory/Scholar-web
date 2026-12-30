ALTER TABLE results ADD COLUMN jamb_marks INTEGER;
--> statement-breakpoint
CREATE INDEX jamb_results ON results(finished,player,jamb_marks) WHERE jamb_marks IS NOT NULL;
