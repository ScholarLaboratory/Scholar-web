# Scholar guest mode

The main site serves the guest UI at /play. /play#team and /play#join are cookie-free. The same client and Worker run at the public Sites URL, where all invitation links point. Guest identity is per browser origin. No registered account data is shared. Invite links grant access to one lobby until kickoff. Rooms expire after 24 hours. Guest results and approved posts persist separately.

Run `node build.mjs && node test.mjs` in this directory with Node 24. The Worker requires the D1 binding DB and ordered migrations in drizzle/. The hosted build also includes the Sites project manifest. Keep worker files in sync when publishing changes. To rotate moderator access, replace only the SHA-256 digest in worker/staff.js and distribute the new random key privately. Never put the raw key or the optional OPENAI_API_KEY in client code.

## Curriculum practice

Edit worker/engine.js to add class sequences. Each scheme uses one line per term, starting at grade index 0 for JSS1 or 3 for SS1. Provide at least four distinct pairs per topic. Additional lines after the third term of the final class belong in a separate scheme call for that subject. Rebuild to regenerate the public outline. Answers stay on the Worker.

Term placements are editorial suggestions informed by Lagos schemes on https://syllabus.ng/ and Nigerian curriculum materials at https://nerdc.gov.ng/content_manager/new_curriculum_home.html and https://nerdc.gov.ng/content_manager/new_senior_curriculum_home.html. Confirm the current school timetable before assigning a graded quiz. The 35 additional subjects use registerSequences in engine.js. Each class has three rows in term order. Numeric rows reference groups of four legacy cards. These placements are suggested and require local teacher review. Exam blocks revisit SS1–3 topics. Neither practice cards nor student submissions are official exam questions. A facilitator should check the correctness and placement of submissions before approving them.

## Facilitator drafting

Configure OPENAI_API_KEY as a secret on the Worker serving /api and redeploy. The Next /play proxy uses that same hosted Worker. Never expose the API key through NEXT_PUBLIC variables or enter it in the facilitator field. Use a project with API billing, spending alerts and access to gpt-4.1-mini. Drafting sends subject, class, term, topic, learning concepts and difficulty to OpenAI. The facilitator key stays with Scholar. Each click requests five questions and can incur API charges. Review, edit and submit up to 20 questions per set before moderation. The built-in question generator works without API billing.

## Approved question bank

Approval makes tagged Studio questions eligible for matching class, subject, term, topic and difficulty draws. AI, typed and CSV questions share the same moderation rules. Unpublish from Review → Published to withdraw a set from future draws. Existing rooms retain their fixed question and answer order. Automatic fill draws approved questions first and fills gaps from the precompiled Scholar practice bank without AI calls. Bank-only rounds require enough distinct prompts. The count endpoint returns no answers.

## Offline practice bank

The build compiles original exercises and answer keys into server-only compressed packs from the curriculum pairs, calculation rules and applications.txt. No provider or API key is needed. The default round draws facilitator-approved items first and fills from Scholar practice. Practice-only rounds draw exclusively from those packs. Run node export.mjs /tmp/Scholar-review.csv to make a private review file with answer keys. Never serve this file publicly. Shared SS material also appears in WAEC and JAMB revision. The number of placements counts those repeats and variations on common facts. These are suggested practice materials pending subject-teacher review.

## Exam-style rounds

Exam-style practice is the default for new topic rounds. The quick drills option retains recall practice. Each line of situations.txt holds a subject, topic, ordered answer labels, instruction and four situations. The build checks these labels against the corresponding curriculum unit. Keep the four scenarios in the same order as their labels. applied.mjs creates the single-situation and comparative questions, maths.mjs checks numerical word problems, and exam-items.txt adds extended items to exam tracks and higher difficulty rounds. All are original exercises, with shared material across levels. They have not been endorsed by an exam board.

## Custom competitions

Hosts can enter the exact number of questions and a shared timer (1 second through 180 minutes). Mixed papers use the exam practice bank at one subject, class and difficulty. The picker accepts multiple term/topic selections. The server shuffles and draws evenly, redistributes unused capacity, skips repeated prompts and refuses undersized papers. If fewer questions than selections are requested it samples a subset. The finished room stores the chosen cards and each question’s term and topic. Quick drills allow up to eight questions. Approved sets can be sampled or used whole.

## Multi-subject exams

Open /play#team&exam=jamb or /play#solo&exam=jamb. The JAMB preset uses 60 English, 40 Maths, 40 Physics and 40 Chemistry questions in 120 minutes. Choose a different class for a custom school paper. Each subject draws across all available terms for the selected standard and difficulty. One clock allows free navigation. Separate timers open each subject at the same server-defined offset for every player. The end of one section automatically opens the next, and the sum of allocations may not exceed 180 minutes. Each correct answer earns one raw mark. These are unofficial practice scores.

## JAMB mock scoring

Four-subject JAMB papers award 100 marks per subject, rounding the percentage to two decimals before summing. Unanswered items earn zero. The team result averages each member’s total as a percentage of 400. Room standings list individual marks. /play#jamb and /play#jamb-week rank each player's best completed mock by total with shared ranks. These include custom four-subject papers, so question counts and difficulty can vary. Existing raw marks and XP are preserved. Earlier results lacking section breakdowns do not enter the new rankings. Apply 0004_jamb.sql before deploying.
