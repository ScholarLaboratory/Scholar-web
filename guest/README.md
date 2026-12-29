# Scholar guest mode

The main site serves the guest UI at /play. /play#team and /play#join are cookie-free. The same client and Worker run at the public Sites URL, where all invitation links point. Guest identity is per browser origin. No registered account data is shared. Invite links grant access to one lobby until kickoff. Rooms expire after 24 hours. Guest results and approved posts persist separately.

Run `node build.mjs && node test.mjs` in this directory with Node 24. The Worker requires the D1 binding DB and ordered migrations in drizzle/. The hosted build also includes the Sites project manifest. Keep worker files in sync when publishing changes. To rotate moderator access, replace only the SHA-256 digest in worker/staff.js and distribute the new random key privately. Never put the raw key or the optional OPENAI_API_KEY in client code.

## Curriculum practice

Edit worker/engine.js to add class sequences. Each scheme uses one line per term, starting at grade index 0 for JSS1 or 3 for SS1. Provide at least four distinct pairs per topic. Additional lines after the third term of the final class belong in a separate scheme call for that subject. Rebuild to regenerate the public outline. Answers stay on the Worker.

Term placements are editorial suggestions informed by Lagos schemes on https://syllabus.ng/ and Nigerian curriculum materials at https://nerdc.gov.ng/content_manager/new_curriculum_home.html and https://nerdc.gov.ng/content_manager/new_senior_curriculum_home.html. Confirm the current school timetable before assigning a graded quiz. The supplementary library is cross-term revision. Exam blocks revisit SS1–3 topics. Neither practice cards nor student submissions are official exam questions. A facilitator should check the correctness and placement of submissions before approving them.
