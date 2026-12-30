import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {game} from './worker/game.js';
const sql=new DatabaseSync(':memory:');sql.exec(readFileSync('drizzle/0000_rooms.sql','utf8'));
const db={prepare(q){return {bind(...a){const p=sql.prepare(q);return {first:()=>p.get(...a),all:()=>({results:p.all(...a)}),run:()=>({meta:p.run(...a)})}}}},batch(arr){return arr.map(x=>x.run())}};
let now=Date.now();Date.now=()=>now;
const call=(action,data={},s={})=>game(db,{action,...data,...s.session});
const a=await call('create',{name:'Ali',team:'North',duration:60,subject:'Maths'});
const b=await call('join',{code:a.captainCode,team:'South',name:'Sola'});
const c=await call('join',{code:a.teamCode,name:'Ama'});
const d=await call('join',{code:b.teamCode,name:'Ada'});
assert.equal(d.teams[1].players.length,2);
assert(!c.captainCode);assert(!JSON.stringify(b).includes(a.teamCode));
await assert.rejects(call('start',{},b));
await call('start',{},a);await assert.rejects(call('join',{code:a.teamCode,name:'Tim'}));
await assert.rejects(call('chat',{text:'@3 answer is B'},a));
now+=5100;
assert.deepEqual((await call('state',{},a)).questions,(await call('state',{},b)).questions);
assert.equal((await call('state',{},a)).questions[0].length,5);
await call('chat',{text:'@3 answer is B'},c);
assert.equal((await call('state',{},a)).chat[0].text,'answer is B');
assert.equal((await call('state',{},b)).chat.length,0);
await assert.rejects(call('chat',{text:'@6 answer is B'},b));
await Promise.all([a,b,c,d].map(s=>call('answer',{q:0,answer:1},s)));
await assert.rejects(call('answer',{q:0,answer:2},a));
now+=61000;
const final=await call('state',{},a);assert.equal(final.stage,'results');assert.equal(final.chat.length,0);assert.equal(final.teams[0].accuracy,final.teams[1].accuracy);
await assert.rejects(call('chat',{text:'@1 agree'},a));
console.log('4 players, 2 teams, shared clock, invites, chat privacy and scoring passed')
import worker from './dist/server/index.js';
sql.exec(readFileSync('drizzle/0001_scholar.sql','utf8'));
sql.exec(readFileSync('drizzle/0002_grade.sql','utf8'));
sql.exec(readFileSync('drizzle/0003_focus.sql','utf8'));
sql.exec(readFileSync('drizzle/0004_jamb.sql','utf8'));
const one=crypto.randomUUID(),two=crypto.randomUUID();
async function invoke(guest,action,params={}){
 const response=await worker.fetch(new Request('https://scholar.example/api',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({guest,action,...params})}),{DB:db});
 const v=await response.json();if(v.error)throw Error(v.error);return v;
}
const profile=await invoke(one,'profile');
assert.notEqual(profile.me.id,(await invoke(two,'profile')).me.id);
const cards=[['How much is 4 + 2?','1','2','6','9',2,'Add 2 to 4.']];
await invoke(one,'publish',{cards,body:'A new study quiz',level:'Beginner',subject:'Maths'});
assert.equal((await invoke(two,'feed')).list.length,0);
const post=(await invoke(one,'feed',{filter:'mine'})).list[0].id;
await assert.rejects(invoke(two,'review',{post,pin:'wrong',status:'approved'}));
sql.prepare("UPDATE posts SET status='approved' WHERE id=?").run(post);
await invoke(two,'follow',{target:profile.me.id,on:true});
await invoke(two,'rate',{post,rating:5});
const entry=(await invoke(two,'feed',{filter:'following'})).list[0];
assert.equal(entry.rating,5);assert(!entry.cards);
const solo=await invoke(two,'create',{mode:'solo',name:'Beta',duration:60,subject:'Maths',setId:post});
assert.equal(solo.questions[0].length,5);
const end=await invoke(two,'answer',{...solo.session,q:0,answer:2});
assert.equal(end.stage,'results');
await invoke(two,'state',solo.session);
assert.equal((await invoke(two,'leaders',{week:true})).board[0].xp,10);
assert.equal((await invoke(two,'profile')).stats.rounds,1);
const duel=await invoke(one,'create',{mode:'duel',name:'Alpha',duration:120,subject:'Science',count:3});
const rival=await invoke(two,'join',{code:duel.captainCode,name:'Beta'});
await assert.rejects(invoke(crypto.randomUUID(),'join',{code:duel.captainCode,name:'Cheat'}));
await invoke(one,'start',duel.session);
now+=5500;
assert.deepEqual((await invoke(one,'state',duel.session)).questions,(await invoke(two,'state',rival.session)).questions);
console.log('Guest profiles, moderation, practice, custom questions, follows, ratings, XP and duels passed');
import {available,grades,deck} from './worker/curriculum.js';
const html=readFileSync('dist/guest.html','utf8');
const catalog=JSON.parse(html.split('const catalog=')[1].split(';')[0]);
for(const g of grades){
 console.log(g,catalog[g].length);
 for(const [name] of catalog[g]){
 assert(available(name,g));
 const qs=deck(name,g,8);
 assert.equal(qs.length,8);
 for(const q of qs){assert.equal(new Set(q.slice(1,5)).size,4);assert(q[5]>=0&&q[5]<4)}
 }
}
await invoke(one,'grade',{grade:'JSS2'});
await invoke(two,'grade',{grade:'SS3'});
const exam={mode:'team',name:'Senior',team:'Blue',duration:120,subject:'Economics',grade:'JAMB',count:5};
await assert.rejects(invoke(one,'create',exam));
const senior=await invoke(two,'create',exam);
await assert.rejects(invoke(one,'join',{code:senior.teamCode,name:'Junior'}));
const junior=await invoke(one,'create',{...exam,subject:'Basic Science',grade:'JSS2',mode:'solo'});
assert.equal(junior.questions.length,5);
for(let i=0;i<5;i++)await invoke(one,'answer',{...junior.session,q:i,answer:0});
assert.equal((await invoke(one,'leaders',{grade:'JSS2'})).board.length,1);
console.log('Subject pools, JSS2 and JAMB match boundaries and grade leaderboard passed.');
import {outline,generate} from './worker/engine.js';
let checks=0;
for(const [grade,subjects] of Object.entries(outline))
 for(const [subject,info] of Object.entries(subjects))
  for(const [term,topics] of Object.entries(info.terms))
   for(const topic of topics)
    for(const level of ['Beginner','Intermediate','Advanced','Expert']){
     const selection={grade,subject,term,topic,level};
     const questions=generate(selection,8);
     assert.equal(new Set(questions.map(q=>q[0])).size,8,JSON.stringify(selection));
     for(const q of questions){
      assert.equal(new Set(q.slice(1,5)).size,4,JSON.stringify([selection,q]));
      assert(q[5]>=0&&q[5]<4&&q[6]);
     }
     checks++
    }
const focus={...exam,grade:'JSS2',subject:'Mathematics',term:'Term 2',topic:'Linear equations',level:'Advanced',count:3};
for(const invalid of [{term:'Term 3'},{topic:'Integration'},{level:'Invalid'}])
 await assert.rejects(invoke(one,'create',{...focus,...invalid}),/topic/);
const match=await invoke(one,'create',focus);
assert.equal((await invoke(two,'inspect',{code:match.teamCode})).topic,focus.topic);
const practice=await invoke(one,'create',{...focus,mode:'solo'});
assert(practice.questions.every(q=>q[0].includes('taxi')));
for(let i=0;i<3;i++)await invoke(one,'answer',{...practice.session,q:i,answer:0});
const record=(await invoke(one,'profile')).history.find(r=>r.topic===focus.topic);
assert.equal(record.difficulty,focus.level);
await invoke(one,'publish',{...focus,body:'Algebra practice',cards});
assert.equal((await invoke(one,'feed',{filter:'mine'})).list.find(p=>p.topic===focus.topic).term,focus.term);
console.log(checks,'selections passed, including invite, history and studio metadata.');

let slots=0;
for(const grade of grades.slice(0,6)){
 for(const [subject,info] of Object.entries(outline[grade])){
  assert.deepEqual(Object.keys(info.terms),['Term 1','Term 2','Term 3']);
  const previous=new Set();
  for(const [term,topics] of Object.entries(info.terms)){
   assert(topics.length>0);
   for(const topic of topics){
    assert(!previous.has(topic),[grade,subject,term,topic].join('/'));
    previous.add(topic);
   }
   slots++;
  }
 }
}
assert.equal(slots,531);
assert.equal(profile.aiReady,false);
await assert.rejects(invoke(one,'draft',{...focus,pin:'invalid'}),/facilitator/);
// Use a simulated provider and authorisation check. No live credentials or calls.
const sample=Array.from({length:5},(_,i)=>['Question '+i,'One','Two','Three','Four',0,'Explanation']);
const draftWith=new Function('fetch','moderator','requireThat','validChoice','topicsFor','outline',
 readFileSync('worker/scholar.js','utf8').replace('async function moderator(', 'async function unusedModerator(')+';return scholar');
const {validChoice,topicsFor}=await import('./worker/engine.js');
const mockDraft=draftWith(async(url,options)=>{
 const prompt=JSON.parse(options.body).messages[0].content;
 for(const value of ['SS1','Geography','Term 1','Earth motions','Expert','Rotation'])assert(prompt.includes(value));
 assert(!prompt.includes('privateTestPin'));
 return Response.json({choices:[{message:{content:JSON.stringify({cards:sample})}}]});
},async()=>true,(ok,msg)=>{if(!ok)throw Error(msg)},validChoice,topicsFor,outline);
const draftArgs=[db,{action:'draft',grade:'SS1',subject:'Geography',term:'Term 1',topic:'Earth motions',level:'Expert',pin:'privateTestPin'},profile.me];
await assert.rejects(mockDraft(...draftArgs,{}),/not configured/);
assert.equal((await mockDraft(...draftArgs,{OPENAI_API_KEY:'dummy'})).cards.length,5);
sample[1][2]='One';
await assert.rejects(mockDraft(...draftArgs,{OPENAI_API_KEY:'dummy'}),/Invalid/);
console.log(slots,'class-subject terms, AI access, prompt and response validation passed.');

const bankFocus={...focus,mode:'solo',source:'bank',count:3};
const submitSet=async (items,level=focus.level)=>{
 const body='Test set '+crypto.randomUUID();
 await invoke(one,'publish',{...focus,level,body,cards:items});
 return (await invoke(one,'feed',{filter:'mine'})).list.find(p=>p.body===body).id
};
const question=n=>['Bank prompt '+n,'A','B','C','D',1,'Private solution'];
const approve=id=>sql.prepare("UPDATE posts SET status='approved' WHERE id=?").run(id);
const firstSet=await submitSet([question(1),question(2)]);
assert.deepEqual(await invoke(one,'bank',focus),{practice:32,count:0});
approve(firstSet);
approve(await submitSet([question(4)],'Expert'));
assert.deepEqual(await invoke(one,'bank',focus),{practice:32,count:2});
await assert.rejects(invoke(one,'create',bankFocus),/Only 2/);
const mixed=await invoke(one,'create',{...bankFocus,source:'mixed'});
assert.equal(mixed.questions.length,3);
assert.equal(mixed.bankCount,2);
const secondSet=await submitSet([question(2),question(3)]);
approve(secondSet);
assert.deepEqual(await invoke(one,'bank',focus),{practice:32,count:3});
const reused=await invoke(one,'create',bankFocus);
assert.equal(new Set(reused.questions.map(q=>q[0])).size,3);
assert(reused.questions.every(q=>q.length===5&&q[0].startsWith('Bank prompt')));
sql.prepare("UPDATE posts SET status='rejected' WHERE id=?").run(secondSet);
assert.deepEqual(await invoke(one,'bank',focus),{practice:32,count:2});
assert.deepEqual((await invoke(one,'state',reused.session)).questions,reused.questions);
console.log('Bank approval, filtering, deduplication, fill, revocation and room snapshots passed.');

assert.equal(mixed.practiceCount,1);
assert(!html.includes('A leaf cell has lost'));
for(const [grade,subject,term,topic] of [
 ['JAMB','Mathematics','Revision 1','Volume'],
 ['JSS2','Mathematics','Term 2','Linear equations'],
 ['JSS1','English Language','Term 1','Parts of speech'],
 ['SS1','Biology','Term 1','Cell structure'],
 ['WAEC','Financial Accounting','Revision 1','Balance sheet concepts'],
 ['JAMB','Economics','Revision 1','Basic concepts']
]){
 const player=crypto.randomUUID();
 await invoke(player,'grade',{grade});
 for(const level of ['Beginner','Intermediate','Advanced','Expert']){
 const params={...bankFocus,source:'practice',grade,subject,term,topic,level,count:8};
 const availability=await invoke(player,'bank',params);
 assert(availability.practice>=8);
 const round=await invoke(player,'create',params);
 assert.equal(round.practiceCount,8);
 if(topic==='Volume')assert.equal(new Set(round.questions.map(q=>q[0].replace(/\d+/g,'#'))).size,8);
 assert(round.questions.every(q=>!/Which entry matches|revision card pairs|Match these clues|Report 5k|Add .* to the result/.test(q[0])));
 if(subject==='Biology'&&level==='Expert')assert(round.questions.some(q=>q[0].includes('Two identical leaf samples')));
 assert.equal(new Set(round.questions.map(q=>q[0])).size,8);
 assert(round.questions.every(q=>q.length===5));
 const stored=JSON.parse(sql.prepare('SELECT * FROM rooms WHERE id=?').get(round.session.id).state);
 for(const [i,q] of stored.cards.entries()){
 assert(q[6]&&q[5]>=0&&q[5]<4);
 assert.deepEqual(round.questions[i],q.slice(0,5));
 await invoke(player,'answer',{...round.session,q:i,answer:q[5]})
 }
 assert.equal((await invoke(player,'profile')).stats.hits%8,0)
 }
}
console.log('Packed practice rounds, live answer privacy and scoring passed.');

assert(html.includes('<option value="practice">Exam-style practice only'));
const mockExam=crypto.randomUUID();
await invoke(mockExam,'grade',{grade:'JAMB'});
const paper=await invoke(mockExam,'create',{...focus,grade:'JAMB',mode:'solo',term:'Revision 2',subject:'Economics',topic:'Demand and supply',level:'Advanced'});
const shortage=paper.questions.find(q=>q[0].includes('buyers demand 600'));
assert(shortage);
const i=paper.questions.indexOf(shortage);
await invoke(mockExam,'answer',{...paper.session,q:i,answer:shortage.indexOf('A ₦20 price increase')-1});
for(let j=0;j<3;j++)if(j!==i)await invoke(mockExam,'answer',{...paper.session,q:j,answer:0});
const reviewed=await invoke(mockExam,'state',paper.session);
assert.equal(reviewed.questions[i][5],shortage.indexOf('A ₦20 price increase')-1);
assert(reviewed.questions[i][6].includes('500')||reviewed.questions[i][6].includes('₦100'));
console.log('Exam default, applied questions and shuffled answer review passed.');

{
const allSections=(g,s)=>Object.entries(outline[g][s].terms).flatMap(([term,topics])=>topics.map(topic=>({term,topic})));
const mathsPaper={name:'Chidi',team:'West',mode:'team',grade:'JAMB',subject:'Mathematics',source:'practice',level:'Advanced',sections:allSections('JAMB','Mathematics'),count:40,duration:47*60+30};
for(const invalid of [{duration:0},{duration:180*60+60},{duration:1.5},{count:0},{count:1.5},{sections:[{},{}]},{sections:mathsPaper.sections.slice(0,1)},{sections:Array(2).fill(mathsPaper.sections[0])}]){
 await assert.rejects(invoke(mockExam,'create',{...mathsPaper,...invalid}))
}
await assert.rejects(invoke(one,'create',mathsPaper));
const captain=await invoke(mockExam,'create',mathsPaper);
const rival=await invoke(two,'join',{code:captain.captainCode,name:'Tola',team:'East'});
await invoke(mockExam,'start',captain.session);
now+=5100;
const live=await invoke(mockExam,'state',captain.session);
const other=await invoke(two,'state',rival.session);
assert.equal(live.end-live.start,47*60000+30000);
assert.equal(live.end,other.end);
assert.deepEqual(live.questions,other.questions);
assert.equal(new Set(live.questions.map(q=>q[0])).size,40);
assert(live.questions.every(q=>q.length===5));
const spread=[...new Set(mathsPaper.sections.map(p=>p.topic))].map(topic=>live.coverage.filter(item=>item.topic===topic).length);
assert(Math.min(...spread)>0&&Math.max(...spread)-Math.min(...spread)<=1);
await invoke(mockExam,'chat',{...captain.session,text:'@40 answer is B'});
await assert.rejects(invoke(two,'chat',{...rival.session,text:'@41 answer is A'}));
await invoke(mockExam,'answer',{...captain.session,q:39,answer:1});
now+=47*60000+30000;
assert.equal((await invoke(mockExam,'state',captain.session)).stage,'results');
const juniorPaper={...mathsPaper,mode:'solo',grade:'JSS2',subject:'Basic Science',sections:allSections('JSS2','Basic Science').slice(0,3),level:'Beginner'};
await assert.rejects(invoke(one,'create',juniorPaper),/Only/);
const schoolPaper=await invoke(one,'create',{...juniorPaper,count:12});
assert.equal(schoolPaper.questions.length,12);
assert.deepEqual(new Set(schoolPaper.coverage.map(p=>p.term)),new Set(['Term 1','Term 2']));
console.log('40-question shared JAMB paper, custom timer, @40 and multi-term JSS practice passed.');
}
const flexible={...focus,mode:'solo',source:'practice',sections:Object.entries(outline.JSS2.Mathematics.terms).flatMap(([term,list])=>list.map(topic=>({term,topic}))),count:73,duration:93};
const large=await invoke(one,'create',flexible);
assert.equal(large.questions.length,73);
assert.equal(large.end-large.start,93000);
const short=await invoke(one,'create',{...flexible,count:1,duration:30});
assert.equal(short.questions.length,1);
assert.equal(short.end-short.start,30000);
assert.equal((await invoke(one,'bank',flexible)).practice,193);
console.log('Custom counts, seconds and availability passed');

{
 const west=crypto.randomUUID(),east=crypto.randomUUID();
 for(const person of [west,east])await invoke(person,'grade',{grade:'JAMB'});
 const mock={grade:'JAMB',mode:'team',name:'Emeka',team:'West',level:'Intermediate',source:'practice',duration:7200,timing:'shared',
 subjects:['English Language','Mathematics','Physics','Chemistry'].map((subject,i)=>({subject,count:i?40:60}))};
 const exam=await invoke(west,'create',mock);
 assert.equal(exam.count,180);
 assert.deepEqual(exam.parts.map(p=>p.first),[0,60,100,140]);
 const visitor=await invoke(east,'join',{name:'Lola',team:'East',code:exam.captainCode});
 await invoke(west,'start',exam.session);now+=5100;
 const shared=await invoke(west,'state',exam.session);
 assert.deepEqual(shared.questions,(await invoke(east,'state',visitor.session)).questions);
 assert.equal(shared.end-shared.start,7200000);
 assert.equal(shared.questions.length,180);
 for(const p of shared.parts){
 assert.equal(shared.coverage.filter(x=>x.subject===p.subject).length,p.count);
 assert.equal(new Set(shared.questions.slice(p.first,p.first+p.count).map(q=>q[0])).size,p.count)
 }
 assert.equal((await invoke(west,'answer',{...exam.session,q:179,answer:0,cached:'all'})).questions,undefined);
 await invoke(west,'answer',{...exam.session,q:0,answer:1});
 await invoke(west,'chat',{...exam.session,text:'@180 answer is A'});
 const timed={...mock,timing:'sections',mode:'solo',duration:90,subjects:[{subject:'English Language',count:3,seconds:30},{subject:'Physics',count:2,seconds:60}]};
 await assert.rejects(invoke(one,'create',timed));
 for(const bad of [{duration:91},{subjects:[timed.subjects[0],timed.subjects[0]]},{subjects:[{...timed.subjects[0],count:0},timed.subjects[1]]}]){
 await assert.rejects(invoke(west,'create',{...timed,...bad}))
 }
 const soloExam=await invoke(west,'create',timed);
 assert.equal(soloExam.active,0);
 assert.equal(soloExam.questions[3],null);
 await assert.rejects(invoke(west,'answer',{...soloExam.session,q:3,answer:0}),/not open/);
 now+=30000;
 const next=await invoke(west,'state',{...soloExam.session,cached:0});
 assert.equal(next.active,1);
 assert.equal(next.questions[0],null);
 assert(next.questions[3]);
 await assert.rejects(invoke(west,'answer',{...soloExam.session,q:1,answer:0}),/not open/);
 await invoke(west,'answer',{...soloExam.session,q:3,answer:0});
 const final=await invoke(west,'answer',{...soloExam.session,q:4,answer:1});
 assert.equal(final.stage,'results');
 assert(final.questions.every(q=>q.length===7));
 console.log('JAMB 60/40/40/40, shared two-hour paper, timed section boundaries and results passed.');
}

{
 const students=[crypto.randomUUID(),crypto.randomUUID(),crypto.randomUUID()];
 for(const who of students)await invoke(who,'grade',{grade:'JAMB'});
 const config={grade:'JAMB',level:'Intermediate',mode:'team',team:'Red',name:'Ade',source:'practice',timing:'shared',duration:7200,
 subjects:['English Language','Mathematics','Physics','Chemistry'].map((subject,i)=>({subject,count:i?40:60}))};
 const host=await invoke(students[0],'create',config);
 const opponent=await invoke(students[1],'join',{code:host.captainCode,team:'Blue',name:'Ife'});
 const mate=await invoke(students[2],'join',{code:opponent.teamCode,name:'Chi'});
 await invoke(students[0],'start',host.session);
 now+=5100;
 assert.equal((await invoke(students[0],'state',host.session)).jamb,null);
 // Simulate different patterns of correct and skipped questions on a full paper.
 const room=JSON.parse(sql.prepare('SELECT state FROM rooms WHERE id=?').get(host.session.id).state);
 const targets=[[60,0,0,0],[0,20,20,10],[15,10,10,20]];
 room.teams.flatMap(t=>t.players).forEach((player,j)=>{
 room.parts.forEach((p,k)=>{
 for(let n=0;n<targets[j][k];n++)player.answers[p.first+n]=room.cards[p.first+n][5]
 })
 });
 sql.prepare('UPDATE rooms SET state=? WHERE id=?').run(JSON.stringify(room),host.session.id);
 now+=7200000;
 const red=await invoke(students[0],'state',host.session);
 const blue=await invoke(students[1],'state',opponent.session);
 assert.deepEqual(red.jamb,{marks:[10000,0,0,0],total:10000});
 assert.deepEqual(blue.jamb,{marks:[0,5000,5000,2500],total:12500});
 assert(blue.teams[1].accuracy>red.teams[0].accuracy);
 for(const week of [true,false]){
 const {board}=await invoke(students[0],'leaders',{jamb:true,week});
 assert.deepEqual(board.map(p=>[p.place,p.marks]),[[1,12500],[1,12500],[3,10000]]);
 }
 const retry=await invoke(students[1],'create',{...config,mode:'solo',subjects:config.subjects.map(s=>({...s,count:3}))});
 const stored=JSON.parse(sql.prepare('SELECT state FROM rooms WHERE id=?').get(retry.session.id).state);
 for(const p of stored.parts)await invoke(students[1],'answer',{...retry.session,q:p.first,answer:stored.cards[p.first][5]});
 now+=7200000;
 const finished=await invoke(students[1],'state',retry.session);
 assert.equal(finished.jamb.total,13332);
 assert.deepEqual((await invoke(students[1],'leaders',{jamb:true})).board.map(p=>p.marks),[13332,12500,10000]);
 assert.equal((await invoke(students[1],'profile')).history[0].jamb_marks,13332);
 console.log('JAMB weighted ranking, skipped questions, ties, rounding and best attempt passed.');
}

{
 let runs=0;
 for(const [grade,subjects] of Object.entries(outline)){
 const player=crypto.randomUUID();
 await invoke(player,'grade',{grade});
 for(const [subject,info] of Object.entries(subjects)){
 const sections=Object.entries(info.terms).flatMap(([term,list])=>list.map(topic=>({term,topic})));
 const width=new Set(sections.map(p=>p.topic)).size;
 assert(width>=2);
 for(const level of ['Beginner','Intermediate','Advanced','Expert']){
 const count=width*2;
 const round=await invoke(player,'create',{grade,subject,sections,level,count,name:'Tester',duration:600,source:'practice',mode:'solo'});
 const label=[grade,subject,level].join(' ');
 assert.equal(new Set(round.questions.map(q=>q[0])).size,count,label);
 const topics=round.coverage.map(p=>p.topic);
 for(const start of [0,width])assert.equal(new Set(topics.slice(start,start+width)).size,width,label);
 assert.notEqual(topics[width-1],topics[width],label);
 runs++
 }
 }
 }
 console.log(runs,'full subject rounds passed two distinct topic cycles');
}
