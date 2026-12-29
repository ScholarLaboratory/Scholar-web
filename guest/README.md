# Scholar guest mode

The main site serves the guest UI at /play. /play#team and /play#join are cookie-free. The same client and Worker run at the public Sites URL, where all invitation links point. Guest identity is per browser origin. No registered account data is shared. Invite links grant access to one lobby until kickoff. Rooms expire after 24 hours. Guest results and approved posts persist separately.

Run `node build.mjs && node test.mjs` in this directory with Node 24. The Worker requires the D1 binding DB and ordered migrations in drizzle/. The hosted build also includes the Sites project manifest. Keep worker files in sync when publishing changes. To rotate moderator access, replace only the SHA-256 digest in worker/staff.js and distribute the new random key privately. Never put the raw key or the optional OPENAI_API_KEY in client code.
