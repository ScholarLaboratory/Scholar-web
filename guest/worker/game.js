import {generate,validChoice} from './engine.js';
const banks={
'Maths':[
['What is 15% of 240?','24','36','30','48',1,'10% is 24 and 5% is 12. Add these to get 36.'],
['Solve 3x + 7 = 28.','5','6','7','9',2,'Subtract 7, then divide both sides by 3.'],
['A bag holds 3 red and 5 blue balls. What is the probability of drawing red?','3/8','3/5','5/8','1/3',0,'Three of the eight equally likely outcomes are red.'],
['A price rises by 20%, then falls by 20%. What is the overall change?','No change','4% rise','2% fall','4% fall',3,'Starting at 100 gives 120, then 96.'],
['Which fraction is greatest?','5/8','2/3','3/5','7/12',1,'In units of 1/120 the numerators are 75, 80, 72 and 70.'],
['The angles of a triangle are in the ratio 2 : 3 : 4. Find the largest.','80°','90°','60°','100°',0,'Each part is 180° divided by 9. Four parts give 80°.'],
['Find the median of 2, 8, 3, 11, 6.','8','5','6','3',2,'Sort the numbers to get 2, 3, 6, 8, 11.'],
['How many seconds are in 2.5 hours?','150','7200','7500','9000',3,'Multiply 2.5 by 3600 seconds per hour.']],
'Science':[
['Which gas do plants absorb during photosynthesis?','Oxygen','Hydrogen','Carbon dioxide','Helium',2,'Carbon dioxide supplies the carbon for sugars.'],
['Which unit measures electric current?','Ampere','Volt','Ohm','Watt',0,'An ampere is one coulomb of charge per second.'],
['Where does most absorption of digested nutrients happen?','Stomach','Small intestine','Liver','Large intestine',1,'Villi in the small intestine increase the surface area for absorption.'],
['Which planet has the shortest year?','Mars','Earth','Venus','Mercury',3,'Mercury completes its orbit in about 88 Earth days.'],
['Which particle has a negative charge?','Proton','Electron','Neutron','Photon',1,'The electron has a charge opposite to that of the proton.'],
['What force gives a 3 kg mass an acceleration of 4 m/s²?','12 N','7 N','1 N','24 N',0,'Net force equals mass times acceleration.'],
['Which change releases heat to the surroundings?','Melting','Boiling','Condensation','Evaporation',2,'A gas releases energy as it turns into liquid.'],
['Which organ pumps blood through the body?','Kidney','Lung','Pancreas','Heart',3,'Heart muscle contracts to drive blood through the circulation.']]
};
const code=()=>Array.from(crypto.getRandomValues(new Uint8Array(10)),v=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[v%32]).join('');
function requireThat(ok,m){if(!ok)throw new Error(m)}
function label(s){
 s=String(s??'').trim().replace(/ +/g,' ');
 requireThat(/^[a-zA-Z0-9][a-zA-Z0-9 -]{1,23}$/.test(s)&&!/[0-9]{5}/.test(s),'Use 2–24 letters, short numbers, spaces or hyphens.');
 return s
}
function shuffled(a){for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function team(s,d){
 const name=label(s.mode==="duel"||s.mode==="solo"?d.name:d.team);
 requireThat(s.teams.length<8,'The room already has eight teams.');
 requireThat(!s.teams.some(t=>t.name.toLowerCase()===name.toLowerCase()),'That team name is taken.');
 s.teams.push({name,code:code(),players:[],chat:[]});return s.teams.at(-1)
}
function enter(s,t,d,key){
 const name=label(d.name);
 requireThat(!d.uid||!s.teams.some(group=>group.players.some(p=>p.uid===d.uid)),'You are already in this room. Use Resume on the dashboard.');
 requireThat(t.players.length<8,'This team is full.');
 requireThat(!t.players.some(p=>p.name.toLowerCase()===name.toLowerCase()),'Pick another nickname.');
 t.players.push({name,key,uid:d.uid,answers:Array(s.ids.length).fill(null)})
}
// Each exam section occupies a contiguous range in the shared question snapshot.
// With separate clocks the ranges open at fixed offsets from the server start.
function currentPart(s,now){
 if(!s.parts?.[0].seconds||!s.start||now<s.start||now>=s.end)return null;
 return s.parts.findIndex(p=>now<s.start+p.until*1000)
}
function partContains(part,q){return q>=part.first&&q<part.first+part.count}
async function examPaper(d){
 requireThat(!d.setId&&!d.sections&&d.source==='practice'&&allowed(d.student,d.grade),'Select a compatible class for the exam.');
 requireThat(Array.isArray(d.subjects)&&d.subjects.length>=2&&d.subjects.length<=Object.keys(outline[d.grade]).length,'Choose two or more different subjects.');
 const timed=d.timing==='sections',parts=[],names=new Set();
 requireThat(timed||d.timing==='shared','Choose a timer mode.');
 let total=0,until=0;
 for(const row of d.subjects){
 const {subject,count,seconds}=row||{};
 requireThat(typeof subject==='string'&&available(subject,d.grade)&&!names.has(subject),'Use different subjects offered at this level.');
 requireThat(Number.isSafeInteger(count)&&count>0,'Enter a positive question count for '+subject+'.');
 if(timed)requireThat(Number.isInteger(seconds)&&seconds>0&&seconds<=10800,'Set a time for '+subject+'.');
 names.add(subject);
 until+=timed?seconds:0;
 parts.push({subject,count,first:total,seconds:timed?seconds:0,until});
 total+=count
 }
 requireThat(!timed||until===d.duration,'Subject times must add up to the exam duration.');
 const cards=[],coverage=[];
 for(const part of parts){
 const subject=part.subject;
 const sections=Object.entries(outline[d.grade][subject].terms).flatMap(([term,list])=>list.map(topic=>({term,topic})));
 let paper;
 try{paper=await buildPaper({...d,subject,sections,count:part.count})}
 catch(e){throw Error(subject+' — '+e.message)}
 for(const item of paper){
 cards.push(item.card);
 coverage.push({...item.section,subject})
 }
 }
 d.subject=parts.map(p=>p.subject).join(' + ');
 d.term=timed?'Timed sections':'Shared timer';
 d.topic=parts.length+' subjects';
 return {cards,coverage,parts}
}
function phase(s,now){
 if(!s.start)return 'lobby';
 if(now<s.start)return 'countdown';
 const index=currentPart(s,now);
 const first=index===null?0:s.parts[index].first;
 return now>=s.end||s.teams.every(t=>t.players.every(p=>p.answers.every((a,i)=>i<first||a!==null)))?'results':'live'
}
// Store hundredths of a mark. Rounding once per subject makes the four
// displayed contributions add up to the exact score used for ranking.
function jambScore(s,player){
 if(s.grade!=='JAMB'||s.parts?.length!==4)return null;
 const marks=s.parts.map(({first,count})=>{
 let correct=0;
 for(let i=first;i<first+count;i++)if(player.answers[i]===s.cards[i][5])correct++;
 return Math.round(correct*10000/count)
 });
 return {marks,total:marks.reduce((sum,value)=>sum+value,0)}
}
function view(s,key,now,cached){
 const me=s.teams.flatMap(t=>t.players).find(p=>p.key===key);
 requireThat(me,'This player session is unavailable.');
 const own=s.teams.find(t=>t.players.includes(me)),stage=phase(s,now),done=stage==='results',host=s.host===key;
 const qs=s.cards||s.ids.map(i=>banks[s.subject][i]);
 const active=currentPart(s,now);
 const reuse=stage==='live'&&s.parts&&cached===(active??'all');
 const jamb=done?jambScore(s,me):null;
 return {jamb,parts:s.parts,active,coverage:reuse?undefined:s.coverage,practiceCount:s.practiceCount,bankCount:s.bankCount,grade:s.grade,term:s.term,topic:s.topic,level:s.level,mode:s.mode||"team",count:s.ids.length,now,stage,host,name:me.name,team:own.name,subject:s.subject,duration:s.duration,start:s.start,end:s.end,
 ...(stage==='lobby'?{teamCode:own.code,...(host?{captainCode:s.captain}:{})}:{}),
 questions:reuse?undefined:done?qs:stage==='live'?qs.map((q,i)=>active===null||partContains(s.parts[active],i)?q.slice(0,5):null):[],
 answers:me.answers,chat:stage==='live'?own.chat:[],
 teams:s.teams.map(t=>{
 const players=t.players.map(p=>({name:p.name,...(done?{marks:jamb?jambScore(s,p).total:null,score:p.answers.filter((a,i)=>a===qs[i][5]).length}:{})}));
 return {name:t.name,players,...(done?{accuracy:jamb?players.reduce((a,p)=>a+p.marks,0)/(40000*players.length):players.reduce((a,p)=>a+p.score,0)/(s.ids.length*players.length)}:{})}
 })}
}
import {available,allowed,deck,grades} from './curriculum.js';
// The build packs question sets once, sharing identical exam and class units.
// Only the selected difficulty is decompressed. Keys never enter the page.
function practicePack(d){
 const key=JSON.stringify([d.grade,d.subject,d.term,d.topic]);
 return practiceData[practiceIndex[key]][levelsOfPlay.indexOf(d.level)]
}
async function drawPractice(d,count,existing){
 const [,encoded,hasScenes,calculationCount]=practicePack(d);
 const bytes=Uint8Array.from(atob(encoded),c=>c.charCodeAt(0));
 const stream=new Response(bytes).body.pipeThrough(new DecompressionStream('gzip'));
 const pack=await new Response(stream).json();
 const seen=new Set(existing.map(q=>q[0].trim().toLowerCase()));
 const fresh=q=>!seen.has(q[0].trim().toLowerCase());
 let selection=shuffled([...pack]).filter(fresh);
 // Cycle through problem types before reusing a numerical variant.
 if(d.subject==='Mathematics'&&d.topic==='Volume'){
 const groups=new Map();
 for(const card of selection){
 const family=card[0].replace(/\d+/g,'#');
 if(!groups.has(family))groups.set(family,[]);
 groups.get(family).push(card)
 }
 selection=[];
 while(groups.size){
 for(const [family,cards] of groups){
 selection.push(cards.pop());
 if(!cards.length)groups.delete(family)
 }
 }
 }
 if(hasScenes){
 // Draw different situations before reversing an earlier question.
 // Reserve space for reasoning and calculations in short rounds.
 const direct=shuffled(pack.slice(0,4)).filter(fresh);
 const follow=shuffled(pack.slice(4,8)).filter(fresh);
 const sums=shuffled(pack.slice(8,8+calculationCount)).filter(fresh);
 const written=shuffled(pack.slice(8+calculationCount)).filter(fresh);
 const demanding=['Advanced','Expert'].includes(d.level);
 const reasoning=demanding?follow.splice(0,Math.ceil(count/3)):[];
 if(!demanding&&count<=4&&d.level==='Intermediate'&&follow.length){
 const item=follow.pop();
 const same=direct.findIndex(q=>item[1]&&q[0].endsWith('\n'+item[1]));
 if(same>=0){direct.splice(same,1)}
 reasoning.push(item)
 }
 selection=[...written,...sums.slice(0,2),...reasoning,...direct,...sums.slice(2),...follow]
 // Mixed papers draw one card at a time. Keep volume families apart
 // and give different formats a chance in short rounds.
 if(d.sections){
 const early=shuffled([...written.slice(0,1),...sums.slice(0,1),...direct.slice(0,1),...follow.slice(0,1),...reasoning.slice(0,1)]);
 const priority=new Set(early);
 selection=[...early,...selection.filter(card=>!priority.has(card))]
 }
 }
 const chosen=selection.slice(0,count);
 return (d.sections?chosen:shuffled(chosen)).map(q=>{
 const choices=shuffled(q.slice(1,5));
 return [q[0],...choices,choices.indexOf(q[1]),q[5]]
 })
}
// Query approved posts directly so revoking a set affects all future draws.
// Select at most eight cards, keeping the newest version of repeated prompts.
async function bankDraw(db,d,count){
 const query=`WITH candidates AS (
 SELECT j.value card, row_number() OVER (
 PARTITION BY lower(trim(json_extract(j.value,'$[0]')))
 ORDER BY p.created DESC,p.id,j.key) priority
 FROM posts p, json_each(p.cards) j
 WHERE p.status='approved' AND p.grade=? AND p.subject=? AND p.term=?
 AND p.topic=? AND p.difficulty=?
 ), pool AS (SELECT card FROM candidates WHERE priority=1) `;
 const stmt=count? 'SELECT card FROM pool ORDER BY random() LIMIT ?':'SELECT count(*) total FROM pool';
 const args=[d.grade,d.subject,d.term,d.topic,d.level];
 const prepared=db.prepare(query+stmt);
 if(!count)return (await prepared.bind(...args).first()).total;
 const rows=await prepared.bind(...args,count).all();
 return rows.results.map(row=>JSON.parse(row.card))
}
// Build one shuffled snapshot per room. Each selected topic gets a turn
// before another contributes a second question. Skip repeated prompts even
// when a revision block revisits material from an earlier year.
async function buildPaper(d,preview=false){
 requireThat(!d.setId&&d.source==='practice'&&available(d.subject,d.grade)&&(preview||allowed(d.student,d.grade)),'Use exam practice for a compatible class.');
 requireThat(Number.isSafeInteger(d.count)&&d.count>0,'Enter a positive whole question count.');
 requireThat(Array.isArray(d.sections)&&d.sections.length>=2,'Choose at least two topics.');
 const keys=new Set(),seen=new Set(),paper=[],pools=[];
 for(const part of d.sections){
 const section={term:part?.term,topic:part?.topic};
 const choice={...d,...section};
 const key=JSON.stringify(section);
 requireThat(typeof section.term==='string'&&typeof section.topic==='string'&&validChoice(choice)&&!keys.has(key),'Check your selected topics and terms.');
 keys.add(key);
 pools.push({section,choice})
 }
 await Promise.all(pools.map(async pool=>{
 pool.items=(await drawPractice(pool.choice,practicePack(pool.choice)[0],[])).reverse()
 }));
 if(preview)return new Set(pools.flatMap(p=>p.items.map(q=>q[0].trim().toLowerCase()))).size;
 // A repeated topic in a second term gets another pool, not another
 // turn. Rotate the pools within a topic to balance revision blocks.
 const groups=new Map();
 for(const pool of shuffled(pools)){
 const topic=pool.section.topic;
 if(!groups.has(topic))groups.set(topic,[]);
 groups.get(topic).push(pool)
 }
 while(paper.length<d.count){
 const before=paper.length;
 const cycle=shuffled([...groups.keys()]);
 if(cycle.length>1 && cycle[0]===paper.at(-1)?.section.topic)cycle.push(cycle.shift());
 for(const topic of cycle){
 const queue=groups.get(topic);
 while(queue.length){
 const pool=queue.shift();
 let card;
 while(pool.items.length){
 const candidate=pool.items.pop(),key=candidate[0].trim().toLowerCase();
 if(seen.has(key))continue;
 seen.add(key);
 card=candidate;
 break
 }
 if(!card)continue;
 paper.push({card,section:pool.section});
 if(pool.items.length)queue.push(pool);
 break
 }
 if(!queue.length)groups.delete(topic);
 if(paper.length===d.count)break
 }
 requireThat(paper.length>before,'Only '+paper.length+' different questions available. Add topics or lower the count.')
 }
 const terms=[...new Set(paper.map(p=>p.section.term))];
 d.term=terms.length===1?terms[0]:terms.length+(['WAEC','JAMB'].includes(d.grade)?' revision blocks':' terms');
 d.topic='Mixed paper · '+new Set(paper.map(p=>p.section.topic)).size+' topics';
 return paper
}
export async function game(db,d){
 const sql=(q,...args)=>db.prepare(q).bind(...args);
 const now=Date.now(),key=crypto.randomUUID();
 if(d.action==='create'){
 requireThat((d.subjects!==undefined||d.setId||available(d.subject,d.grade)||(!d.grade&&Object.hasOwn(banks,d.subject)))&&Number.isInteger(d.duration)&&d.duration>=1&&d.duration<=10800,'Choose a subject and a time between 1 second and 180 minutes.');
 requireThat(d.count==null||(Number.isSafeInteger(d.count)&&d.count>0),'Enter a positive whole question count.');
 const id=crypto.randomUUID();
 const mode=['duel','solo','school','class','team'].includes(d.mode)?d.mode:'team';
 let cards=null,bankCount=0,coverage,parts;
 if(d.subjects!==undefined)({cards,coverage,parts}=await examPaper(d));
 if(d.sections!==undefined){
 const paper=await buildPaper(d);
 cards=paper.map(p=>p.card);
 coverage=paper.map(p=>p.section)
 }
 const source=d.source??(!d.setId&&d.topic?'practice':'builtin');
 requireThat(['builtin','mixed','bank','practice'].includes(source),'Choose a question source.');
 if(!coverage&&source!=='builtin')requireThat(!d.setId&&validChoice(d),'Choose a valid topic for the question bank.');
 if(d.setId){
 const set=await sql("SELECT * FROM posts WHERE id=? AND status='approved' AND cards<>'[]'",d.setId).first();
 requireThat(set,'This set is unavailable.');
 cards=shuffled(JSON.parse(set.cards));
 requireThat(d.count==null||d.count<=cards.length,'This set has '+cards.length+' questions.');
 cards=cards.slice(0,d.count??cards.length);d.subject=set.subject;d.grade=set.grade;d.term=set.term;d.topic=set.topic;d.level=set.difficulty
 }
 if(d.grade){
 requireThat(allowed(d.student,d.grade),'Choose a compatible class in Profile before playing this level.');
 if(!cards){
 const count=d.count??5;

 requireThat(count<=8||source!=='builtin','Quick drills support up to 8 questions.');
 if(d.term!==undefined||d.topic!==undefined||d.level!==undefined){
 requireThat(validChoice(d),'Select a topic for this class and term.');
 cards=['builtin','practice'].includes(source)?[]:await bankDraw(db,d,count);
 bankCount=cards.length;
 requireThat(source!=='bank'||bankCount===count,'Only '+bankCount+' approved questions match. Choose a shorter round or use automatic fill.');
 if(source==='mixed'||source==='practice'){
 const extra=bankCount<count?await drawPractice(d,count-bankCount,cards):[];
 cards=shuffled(cards.concat(extra))
 }else if(bankCount<count){
 const seen=new Set(cards.map(q=>q[0].trim().toLowerCase()));
 const extra=generate(d,count).filter(q=>!seen.has(q[0].trim().toLowerCase()));
 cards=shuffled(cards.concat(extra.slice(0,count-bankCount)))
 }
 }else cards=deck(d.subject,d.grade,count)
 requireThat(cards.length===count,'Only '+cards.length+' questions available. Mix topics or lower the count.');
 }
 }
 const s={parts,coverage,practiceCount:!d.setId&&cards&&['mixed','practice'].includes(source)?cards.length-bankCount:0,bankCount,...(cards?{term:d.term,topic:d.topic,level:d.level}:{}),grade:d.grade,mode,cards,subject:d.subject,duration:d.duration,host:key,captain:code(),teams:[],ids:cards?cards.map((_,i)=>i):shuffled([0,1,2,3,4,5,6,7]).slice(0,[3,5,8].includes(d.count)?d.count:5)};
 enter(s,team(s,d),d,key);
 requireThat(new TextEncoder().encode(JSON.stringify(s)).length+s.ids.length*400<1800000,'This paper is too large for a room. Reduce the question count.');
 if(mode==='solo'){s.start=Date.now();s.end=s.start+s.duration*1000}
 await db.batch([sql('DELETE FROM rooms WHERE expires<=?',now),sql('INSERT INTO rooms VALUES(?,0,?,?)',id,JSON.stringify(s),now+86400000),...[s.captain,s.teams[0].code].map(c=>sql('INSERT INTO invites VALUES(?,?)',c,id))]);
 return {session:{id,key},...view(s,key,now)}
 }
 const invite=['join','inspect'].includes(d.action);
 const id=invite?(await sql('SELECT room FROM invites WHERE code=?',String(d.code).trim().toUpperCase()).first())?.room:d.id;
 requireThat(typeof id==='string','Check the invite code.');
 for(let retry=0;retry<8;retry++){
 const row=await sql('SELECT * FROM rooms WHERE id=? AND expires>?',id,Date.now()).first();
 requireThat(row,'Room expired or unavailable.');
 const s=JSON.parse(row.state),time=Date.now(),stage=phase(s,time);
 let add=null;
 if(invite){
 const c=String(d.code).trim().toUpperCase(),captain=c===s.captain;
 const existing=s.teams.find(t=>t.code===c);
 requireThat(stage==='lobby'&&(captain||existing),'This invitation is closed.');
 requireThat(s.mode!=='duel'||(captain&&s.teams.length===1),'Both duel places are taken.');
 if(d.action==='inspect')return {parts:s.parts,count:s.ids.length,duration:s.duration,practiceCount:s.practiceCount,bankCount:s.bankCount,grade:s.grade,term:s.term,topic:s.topic,level:s.level,mode:s.mode||'team',captain,team:existing?.name,subject:s.subject};
 requireThat(!s.grade||allowed(d.student,s.grade),'This match is for '+s.grade+'. Choose a room that matches your class.');
 const t=captain?team(s,d):existing;
 if(captain)add=t.code;
 enter(s,t,d,key)
 }else{
 const own=s.teams.find(t=>t.players.some(p=>p.key===d.key));
 requireThat(own,'Unknown player.');
 const me=own.players.find(p=>p.key===d.key);
 if(d.action==='state'){
 if(stage==='results'&&!s.awarded&&s.teams.some(t=>t.players.some(p=>p.uid))){
 await award(db,id,s);s.awarded=true;
 await sql('UPDATE rooms SET state=?, version=version+1 WHERE id=? AND version=?',JSON.stringify(s),id,row.version).run()
 }
 return view(s,d.key,time,d.cached);
 }
 if(d.action==='start'){
 requireThat(s.host===d.key&&stage==='lobby'&&s.teams.length>=2,'Only the host can start once two teams join.');
 s.start=time+5000;s.end=s.start+s.duration*1000
 }else{
 requireThat(stage==='live','The round is not live.');
 const active=currentPart(s,time);
 if(d.action==='answer'){
 requireThat(active===null||partContains(s.parts[active],d.q),'That subject is not open.');
 requireThat(Number.isInteger(d.q)&&d.q>=0&&d.q<s.ids.length&&me.answers[d.q]===null&&[0,1,2,3].includes(d.answer),'This answer is already locked or invalid.');
 me.answers[d.q]=d.answer
 }else if(d.action==='chat'){
 requireThat(!['duel','solo'].includes(s.mode),'Chat is for teams only.');
 const m=String(d.text).trim().match(/^@([1-9][0-9]*) +(answer is [a-d]|[a-d]|agree|check again|need help|why|unsure|good job|let me try)[.!?]?$/i);
 requireThat(m&&Number(m[1])<=s.ids.length,'Use the question number and a quick message, e.g. @3 answer is B.');
 requireThat(active===null||partContains(s.parts[active],Number(m[1])-1),'Tag a question in the current subject.');
 requireThat(!me.last||time-me.last>=900,'Give teammates a second.');
 me.last=time;
 own.chat.push({q:Number(m[1]),name:me.name,text:m[2],at:time});own.chat=own.chat.slice(-40)
 }else throw Error('Unknown action.')
 }}
 const update=sql('UPDATE rooms SET state=?, version=version+1 WHERE id=? AND version=?',JSON.stringify(s),id,row.version);
 const result=add?(await db.batch([update,sql('INSERT INTO invites SELECT ?,? WHERE changes()=1',add,id)]))[0]:await update.run();
 if(result.meta.changes===1){
 if(phase(s,time)==='results'&&d.uid)await award(db,id,s);
 return {...(invite?{session:{id,key}}:{}),...view(s,invite?key:d.key,time,d.cached)}}
 }
 throw Error('Room is busy. Try again.')
}
