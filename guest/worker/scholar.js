function validCard(c){return Array.isArray(c)&&c.length===7&&[0,1,2,3].includes(c[5])&&[0,1,2,3,4,6].every(i=>typeof c[i]==='string'&&c[i].trim().length>0&&c[i].length<=500)&&new Set(c.slice(1,5).map(v=>v.trim().toLowerCase())).size===4}
async function moderator(pin){
 const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(String(pin||'')));
 return Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join('')===staffDigest
}
function monday(){
 const d=new Date();d.setUTCHours(0,0,0,0);d.setUTCDate(d.getUTCDate()-(d.getUTCDay()+6)%7);return +d
}
async function player(db,token){
 requireThat(typeof token==='string'&&/^[a-f0-9-]{36}$/.test(token),'Guest session unavailable. Reload this page.');
 const q=db.prepare('SELECT id,alias,grade FROM players WHERE token=?').bind(token);
 const existing=await q.first();
 if(existing)return existing;
 const alias=['Comet','Nova','Falcon','Orbit','Lynx','Pixel','Cobalt','Sage'][Math.floor(Math.random()*8)]+' X'+code().slice(0,4);
 await db.prepare('INSERT OR IGNORE INTO players(id,token,alias,created) VALUES(?,?,?,?)').bind(crypto.randomUUID(),token,alias,Date.now()).run();
 return q.first()
}
async function scholar(db,d,me,env){
 const sql=(q,...args)=>db.prepare(q).bind(...args),uid=me.id,now=Date.now();
 const rows=async(q,...args)=>(await sql(q,...args).all()).results;
 switch(d.action){
 case 'bank':{
 if(d.sections!==undefined)return {practice:await buildPaper({...d,count:1,source:'practice'},true)};
 requireThat(validChoice(d),'Choose a valid topic and difficulty.');
 return {count:await bankDraw(db,d,0),practice:practicePack(d)[0]}
 }
 case 'draft':{
 requireThat(validChoice(d),'Choose a valid class, term, topic and difficulty.');
 if(!await moderator(d.pin))throw Error('Enter your private facilitator key.');
 if(!env.OPENAI_API_KEY)throw Error('AI drafting is not configured here. Type questions or upload a CSV.');
 const demand={
 Beginner:'Recognise key ideas using simple language.',
 Intermediate:'Apply one idea in a familiar example.',
 Advanced:'Combine ideas and reason through two steps.',
 Expert:'Analyse unfamiliar examples or diagnose a misconception, staying within the class syllabus.'
 };
 const block=Object.keys(outline[d.grade][d.subject].terms).indexOf(d.term);
 const unit=topicsFor(d.grade,d.subject,block).find(u=>u.topic===d.topic);
 const anchors=unit.pairs?.map(pair=>pair[0]).join(', ')||d.topic;
 const prompt='Create five distinct original Nigerian secondary school practice questions. '+
 [d.grade,d.subject,d.term,d.topic,d.level].join(' / ')+'. '+demand[d.level]+
 ' Focus on '+anchors+'. Write original four-option exam problems using brief Nigerian scenarios, data or short extracts. Test application, prediction and inference with plausible distractors. Avoid matching lists, isolated definitions and official exam claims. '+
 'Return JSON with cards, an array of 5 arrays formatted [question, option A, option B, option C, option D, zero-based integer correct index, explanation]. Exactly one choice is correct. Each text field must be under 500 characters.';
 const response=await fetch('https://api.openai.com/v1/chat/completions',{
 method:'POST',headers:{Authorization:'Bearer '+env.OPENAI_API_KEY,'Content-Type':'application/json'},
 body:JSON.stringify({model:'gpt-4.1-mini',store:false,max_completion_tokens:2500,
 response_format:{type:'json_object'},messages:[{role:'user',content:prompt}]})
 });
 if(!response.ok)throw Error('AI drafting unavailable. Check API access, billing and usage limits.');
 const {cards}=JSON.parse((await response.json()).choices[0].message.content);
 requireThat(Array.isArray(cards)&&cards.length===5&&cards.every(validCard)&&
 new Set(cards.map(c=>c[0].trim().toLowerCase())).size===5,'Invalid or repeated questions. Please draft again.');
 return {cards}
 }
 case 'profile':{
 const history=await rows('SELECT * FROM results WHERE player=? ORDER BY finished DESC LIMIT 30',uid);
 const stats=await sql('SELECT count(*) rounds,coalesce(sum(points),0) hits,coalesce(sum(total),0) total FROM results WHERE player=?',uid).first();
 const days=await rows('SELECT CAST(finished/86400000 AS INTEGER) day,sum(points) hits FROM results WHERE player=? GROUP BY day ORDER BY day DESC LIMIT 366',uid);
 const today=Math.floor(now/86400000),hits=days[0]?.day===today?days[0].hits:0;
 let streak=0;while(days[streak]?.day===Math.min(today,days[0]?.day)-streak&&days[0]?.day>=today-1)streak++;
 return {me,history,stats,streak,hits,aiReady:!!env.OPENAI_API_KEY}
 }
 case 'grade':{
 requireThat(grades.includes(d.grade),'Select a class.');
 await sql('UPDATE players SET grade=? WHERE id=?',d.grade,uid).run();return {grade:d.grade}
 }
 case 'rename':{
 const alias=label(d.alias);await sql('UPDATE players SET alias=? WHERE id=?',alias,uid).run();return {alias}
 }
 case 'leaders':{
 if(d.jamb){
 const board=await rows(`WITH attempts AS (
 SELECT player, jamb_marks marks, total, topic, difficulty, subject,
 row_number() OVER(PARTITION BY player ORDER BY jamb_marks DESC,total DESC,finished DESC,room) best
 FROM results WHERE jamb_marks IS NOT NULL AND finished>=?
 ), ranked AS (
 SELECT *,rank() OVER(ORDER BY marks DESC) place FROM attempts WHERE best=1
 ) SELECT alias, ranked.* FROM ranked JOIN players ON players.id=player
 WHERE place<=20 OR player=? ORDER BY place,alias,player`,d.week?monday():0,uid);
 return {board,me}
 }
 const board=await rows('WITH scores AS (SELECT player, sum(points)*10 xp,count(*) rounds FROM results WHERE finished>=? AND (? IS NULL OR grade=?) GROUP BY player), ranked AS (SELECT scores.*,rank() OVER(ORDER BY xp DESC) place FROM scores) SELECT alias,ranked.* FROM ranked JOIN players ON players.id=player WHERE place<=20 OR player=? ORDER BY place,alias LIMIT 100',d.week?monday():0,d.grade||null,d.grade||null,uid);
 return {board,me}
 }
 case 'publish':{
 if(d.term!==undefined||d.topic!==undefined)requireThat(validChoice(d),'Choose a valid topic.');
 if(me.grade)requireThat(allowed(me.grade,d.grade),'Select a level compatible with your student class.');
 requireThat((available(d.subject,d.grade)||(!d.grade&&Object.hasOwn(banks,d.subject)))&&['Beginner','Intermediate','Advanced','Expert'].includes(d.level),'Choose a topic and difficulty.');
 const body=String(d.body||'').trim();
 requireThat(body.length>=8&&body.length<=800,'Write 8–800 characters.');
 requireThat(Array.isArray(d.cards)&&d.cards.length<=20,'Supply up to 20 questions.');
 for(const c of d.cards){
 requireThat(validCard(c),'Every question needs four distinct choices, a correct letter and an explanation.')
 }
 const recent=await sql('SELECT count(*) n FROM posts WHERE author=? AND created>?',uid,now-3600000).first();
 requireThat(recent.n<20,'Please wait before posting again.');
 await sql("INSERT INTO posts(id,author,subject,body,difficulty,cards,status,created,grade,term,topic) VALUES(?,?,?,?,?,?,'pending',?,?,?,?)",crypto.randomUUID(),uid,d.subject,body,d.level,JSON.stringify(d.cards),now,d.grade||null,d.term||null,d.topic||null).run();
 return {ok:true}
 }
 case 'review':{
 requireThat(await moderator(d.pin),'Check your facilitator key.');
 requireThat(['approved','rejected'].includes(d.status),'Invalid action.');
 await sql('UPDATE posts SET status=? WHERE id=? AND status IN (\'approved\',\'pending\')',d.status,d.post).run();
 return {ok:true}
 }
 case 'feed':{
 const staff=d.filter==='review'||d.filter==='manage';
 if(staff)requireThat(await moderator(d.pin),'Check your facilitator key.');
 let where="p.status='approved'";
 if(d.filter==='mine')where='p.author=?';
 if(d.filter==='following')where+=' AND f.player IS NOT NULL';
 if(d.filter==='review')where="p.status='pending'";
 const list=await rows(`SELECT p.*,u.alias,f.player following,(SELECT round(avg(rating),1) FROM stars WHERE post=p.id) rating FROM posts p JOIN players u ON u.id=p.author LEFT JOIN follows f ON f.target=p.author AND f.player=? WHERE ${where} ORDER BY p.created ${d.filter==='review'?'ASC':'DESC'} LIMIT 60`,uid,...(d.filter==='mine'?[uid]:[]));
 return {me,list:list.map(({cards,...p})=>({...p,count:JSON.parse(cards).length,...(staff?{cards:JSON.parse(cards)}:{})}))}
 }
 case 'follow':{
 requireThat(d.target!==uid&&await sql('SELECT id FROM players WHERE id=?',d.target).first(),'Unknown student.');
 await sql(d.on?'INSERT OR IGNORE INTO follows VALUES(?,?)':'DELETE FROM follows WHERE player=? AND target=?',uid,d.target).run();return {ok:true}
 }
 case 'rate':{
 requireThat([1,2,3,4,5].includes(d.rating)&&await sql("SELECT id FROM posts WHERE id=? AND status='approved' AND author<>? AND cards<>'[]'",d.post,uid).first(),'Choose another player’s set.');
 await sql('INSERT OR REPLACE INTO stars VALUES(?,?,?)',uid,d.post,d.rating).run();return {ok:true}
 }
 default:throw Error('Unknown request.')
 }
}
async function award(db,id,s){
 const qs=s.cards||s.ids.map(i=>banks[s.subject][i]);
 const finished=Math.min(Date.now(),s.end);
 const records=s.teams.flatMap(t=>t.players.filter(p=>p.uid).map(p=>db.prepare('INSERT OR IGNORE INTO results(room,player,subject,mode,points,total,finished,grade,term,topic,difficulty,jamb_marks) VALUES(?,?,?,?,?,?,?,?,?,?,?,?)').bind(id,p.uid,s.subject,s.mode||'team',p.answers.filter((a,i)=>a===qs[i][5]).length,qs.length,finished,s.grade||null,s.term||null,s.topic||null,s.level||null,jambScore(s,p)?.total??null)));
 if(records.length)await db.batch(records)
}
