const storage=(()=>{try{localStorage.setItem('storageCheck','ok');localStorage.removeItem('storageCheck');return localStorage}catch{
 const memory=new Map();toast('Private storage is blocked. Stay in this tab to keep your progress.');
 return {getItem:key=>memory.get(key),setItem:(key,v)=>memory.set(key,v)}
}})();
const guest=storage.getItem('scholarGuest')||crypto.randomUUID();
storage.setItem('scholarGuest',guest);
let pin='',profile,feedFilter='all',draft=[];
const gradeNames=Object.keys(catalog);
function gradeList(current,options=gradeNames){return options.map(g=>'<option '+(current===g?'selected':'')+'>'+g+'</option>').join('')}
function studentField(level){
 return '<label>My class or exam track<select name="student" required><option value="">Choose your class</option>'+gradeList(level)+'</select></label>'
}
function focusLabel(item){
 return item.topic?' · '+[item.term,item.topic,item.level||item.difficulty].map(esc).join(' · '):''
}
function selector(play=false){
 const range=play?'<label>Topic range<select data-mix><option value="single">One topic</option><option value="all">Full subject · All topics and terms</option><option value="custom">Choose multiple topics</option></select></label>':'';
 return studentField(profile?.me.grade)+'<label>Question standard<select name="grade" required></select></label><label>Subject group<select name="group"></select></label><label>Subject<select name="subject" required></select></label>'+range+'<label><span data-period>Term</span><select required name="term"></select></label><label>Topic<select required name="topic"></select></label><label>Difficulty<select name="level"><option>Beginner</option><option>Intermediate</option><option>Advanced</option><option>Expert</option></select></label><div class="team" data-guide aria-live="polite"></div><small>Original revision questions. WAEC and JAMB tracks are practice, not official past papers.</small>'
}
function bindPicker(f,topic){
 const {student,grade,group,subject}=f.elements;
 const {term,topic:unit,level}=f.elements;
 const entry=()=>outline[grade.value]?.[subject.value];
 let request=0;
 const mix=f.querySelector('[data-mix]'),choices=f.querySelector('[data-choices]');
 const mixing=()=>mix && mix.value!=='single';
 const selected=()=>Array.from(choices.querySelectorAll('input:checked'),input=>JSON.parse(input.value));
 if(mix){
 f.paperSections=()=>mixing()?selected():undefined;
 const count=f.elements.count,source=f.elements.source,minutes=f.elements.minutes;
 const panel=f.querySelector('[data-paper]');
 let cacheKey='',capacity=null,delay;
 function summary(){
 if(!mixing())return;
 const list=selected(),n=Number(count.value),num=list.length;
 const key=JSON.stringify([grade.value,subject.value,level.value,list]);
 if(key!==cacheKey){
 cacheKey=key;capacity=null;clearTimeout(delay);
 const id=++request;
 if(num>=2)delay=setTimeout(async()=>{
 try{
 const data=await api('bank',{grade:grade.value,subject:subject.value,level:level.value,sections:list});
 if(request===id&&mixing()){capacity=data.practice;summary()}
 }catch{if(request===id){cacheKey='';f.querySelector('[data-bank]').textContent='The question count will be checked when you start.'}}
 },200)
 }
 const error=num<2?'Choose at least two topics.':capacity!==null&&n>capacity?'Only '+capacity+' different questions available. Add topics or lower your count.':'';
 count.setCustomValidity(error);
 const total=60*minutes.value+Number(f.elements.seconds.value);
 const pace=n>0?(total/n).toFixed(1)+' seconds per question on average. ':'';
 f.querySelector('[data-bank]').textContent=error||num+' selections · '+(capacity===null?'Checking availability…':capacity+' questions available')+' · '+pace+(num>n?'A random subset of topics will be used.':'Topics share the paper as evenly as possible.')
 }
 function showPaper(){
 const active=mixing();cacheKey='';
 panel.hidden=!active;
 for(const input of [term,unit,source]){
 input.closest('label').hidden=active;
 input.disabled=active;
 input.setCustomValidity('')
 }
 f.querySelector('[data-guide]').hidden=active;
 count.setCustomValidity('');
 if(active){
 ++request;
 const wide=mix.value==='all',seen=new Set();
 const terms=Object.entries(entry()?.terms||{});
 const wideInfo=panel.querySelector('[data-wide]');
 wideInfo.hidden=!wide;
 panel.querySelector('[data-custom]').hidden=wide;
 choices.innerHTML=terms.map(([term,list])=>{
 const topics=list.filter(topic=>!wide||(!seen.has(topic)&&seen.add(topic)));
 return '<fieldset><legend>'+esc(term)+'</legend>'+topics.map(topic=>'<label class="pick"><input type="checkbox" checked value="'+esc(JSON.stringify({term,topic}))+'">'+esc(topic)+'</label>').join('')+'</fieldset>'}).join('');
 wideInfo.textContent=seen.size+' topics across '+terms.length+(['JAMB','WAEC'].includes(grade.value)?' revision blocks':' terms')+'. Exam-style questions rotate through different topics before repeating any.';
 summary()
 }else guide()
 }
 f.refreshPaper=showPaper;
 choices.onchange=minutes.oninput=f.elements.seconds.oninput=summary;
 count.oninput=()=>mixing()?summary():availability();
 panel.querySelectorAll('[data-pick]').forEach(btn=>btn.onclick=()=>{
 choices.querySelectorAll('input').forEach(box=>box.checked=btn.dataset.pick==='all');
 summary()
 });
 mix.onchange=showPaper;
 f.querySelector('[data-forty]').onclick=()=>{count.value=40;summary()};
 f.paperSummary=summary
 }

 async function availability(){
 if(mixing()){f.paperSummary();return}
 const status=f.querySelector('[data-bank]');
 if(!status)return;
 const id=++request;
 const {source,count}=f.elements;
 source.setCustomValidity('');
 count.setCustomValidity('');
 if(!unit.value){status.textContent='';return}
 if(source.value==='builtin'){if(count.value>8)count.setCustomValidity('Quick drills support up to eight questions.');status.textContent='Short revision drills with definitions, matching or calculations.';return}
 status.textContent='Checking the question bank…';
 try{
 const data=await api('bank',{grade:grade.value,subject:subject.value,term:term.value,topic:unit.value,level:level.value});
 if(request!==id)return;
 const deficit=Math.max(0,Number(count.value)-data.count);
 const message='Choose exam practice or a shorter round.';
 const approved=source.value==='practice'?0:Math.min(data.count,Number(count.value));
 if(source.value!=='bank'&&deficit>data.practice){
 const error='Choose up to '+(data.practice+(source.value==='mixed'?data.count:0))+' questions or mix more topics.';
 count.setCustomValidity(error);status.textContent=error;return
 }
 const summary=data.practice+' exam-style questions · '+data.count+' facilitator-approved. ';
 status.textContent=summary+(source.value==='bank'&&deficit?message:
 'This round uses '+approved+' approved and '+(Number(count.value)-approved)+' practice questions.');
 if(source.value==='bank'&&deficit)count.setCustomValidity(message)
 }catch{if(request===id)status.textContent='Bank count unavailable. We’ll check when you start.'}
 }
 if(f.elements.source)f.elements.source.onchange=guide;
 if(f.elements.count)f.elements.count.onchange=availability;
 function guide(){
 availability();
 const info=entry(),box=f.querySelector('[data-guide]');
 if(!info){box.textContent='Choose your class to see topics.';return}
 const numeric=subject.value==='Mathematics';
 const drills=f.elements.source?.value==='builtin';
 const goals=drills?['Recall key facts','Check your understanding','Connect ideas','Review difficult examples']:numeric?['Solve a familiar problem','Calculate from practical data','Work backwards from a result','Reason through a multi-step problem']:['Apply an idea to a familiar situation','Choose the best example','Compare two cases','Evaluate several pieces of evidence'];
 const source=info.exam?'Original '+grade.value+'-style objective practice · Unofficial':info.url?'Suggested term · <a target="_blank" rel="noopener" href="'+info.url+'">Compare Lagos scheme ↗</a>':'Suggested term · Check your school’s scheme of work';
 const year=grade.value.replace('JSS','jss_').replace(/^SS/,'sss_');
 const doc=(numeric||subject.value==='Biology')&&/_[12]$/.test(year)?' · <a target="_blank" rel="noopener" href="https://lmis.nerdcportals.com.ng/viewer/'+year+'/'+(numeric?2:6)+'">NERDC curriculum ↗</a>':'';
 box.innerHTML='<strong>'+esc(unit.value)+'</strong><p>'+goals[level.selectedIndex]+'</p><small>'+source+doc+'</small>'
 }
 function topics(){
 unit.innerHTML=(entry()?.terms[term.value]||[]).map(t=>'<option>'+esc(t)+'</option>').join('');
 guide()
 }
 function terms(){
 f.querySelector('[data-period]').textContent=['WAEC','JAMB'].includes(grade.value)?'Revision block':'Term';
 term.innerHTML=Object.keys(entry()?.terms||{}).map(t=>'<option>'+esc(t)+'</option>').join('');
 topics();if(mixing())f.refreshPaper()
 }
 subject.onchange=terms;term.onchange=topics;unit.onchange=level.onchange=guide;
 function subjects(){
 const list=catalog[grade.value]||[];
 subject.innerHTML=list.filter(([,g])=>!group.value||g===group.value).map(([n])=>{
 const alias=({'Basic Science':'Intermediate Science','Computer Science':'Digital Technologies','Financial Accounting':'Accounting','English Language':grade.value.startsWith('JSS')?'English Studies':''})[n];
 return '<option value="'+esc(n)+'">'+esc(n)+(alias?' / '+alias:'')+'</option>'
 }).join('');
 if(topic&&Array.from(subject.options).some(o=>o.value===topic))subject.value=topic;
 terms();
 }
 function groups(){
 group.innerHTML='<option value="">All subject groups</option>'+[...new Set((catalog[grade.value]||[]).map(pair=>pair[1]))].map(g=>'<option>'+esc(g)+'</option>').join('');
 subjects()
 }
 function levels(){
 const junior=student.value.startsWith('JSS');
 const options=student.value?(junior?gradeNames.slice(0,gradeNames.indexOf(student.value)+1):gradeNames.slice(3)):[];
 grade.innerHTML=gradeList(student.value,options);groups()
 }
 levels();grade.onchange=groups;group.onchange=subjects;
 student.onchange=async()=>{levels();if(student.value)try{await api('grade',{grade:student.value});profile.me.grade=student.value}catch(e){toast(e.message)}}
}

const modes={solo:'Practice',duel:'1v1 challenge',team:'Team rooms',school:'School cup',class:'Class cup'};
const nav=[['home','Dashboard'],['team','Compete'],['board','Leaderboard'],['club','Study club'],['studio','Create'],['profile','Profile']];
function menu(active){
 $('nav').innerHTML=nav.map(([k,label])=>'<a class="'+(k===active?'active':'')+'" href="#'+k+'">'+label+'</a>').join('')
}
function hero(tag,title,text){return '<section class="hero"><div><span class="tag">'+tag+'</span><h1>'+title+'</h1><p>'+text+'</p></div>'+trophy+'</section>'}
function playerTag(p){return esc(p.alias)+' <small>· '+p.id.slice(0,4)+'</small>'}
function recent(){
 const old=storage.getItem('recent');
 return old?'<a class="btn" href="#room='+esc(old)+'">Resume last round ↗</a>':''
}
async function show(section,params){
 const run=last;
 menu(modes[section]?'team':section);
 if(section==='jamb'||section==='jamb-week')return jambBoard(section==='jamb-week');
 if(section==='board'||section==='alltime')return board(section==='board');
 if(section==='club'||section==='review')return feed(section==='review'?'review':'all');

 profile=await api('profile');if(run!==last)return;
 if(section==='studio')return studio();
 if(Object.hasOwn(modes,section))return arena(section,params);
 const {stats,me,history,streak,hits}=profile,xp=stats.hits*10;
 const league=['Bronze','Silver','Gold','Scholar Elite'][[250,750,1500].filter(n=>xp>=n).length];
 const focus=[...new Set(history.map(h=>h.subject))].map(name=>{
 const rounds=history.slice(0,20).filter(r=>r.subject===name);
 return {name,accuracy:rounds.reduce((s,r)=>s+r.points,0)/rounds.reduce((s,r)=>s+r.total,0)}
 }).filter(r=>r.accuracy<1).sort((a,b)=>a.accuracy-b.accuracy)[0];
 const list=history.slice(0,10).map(r=>'<div class="line"><b>'+esc(r.subject)+focusLabel(r)+' · '+modes[r.mode]+'</b><span>'+(r.jamb_marks!=null?marksLabel(r.jamb_marks)+' / 400':r.points+'/'+r.total)+' &nbsp; <b>+'+r.points*10+' XP</b></span></div>').join('')||'<p>Play your first round to see results here.</p>';
 if(section==='profile'){
 app.innerHTML=hero('Your profile',playerTag(me),'This guest profile is saved in this browser. Use a nickname and avoid personal details.')+
 '<div class="grid"><section><h2>Nickname</h2><form id="rename">'+studentField(me.grade)+'<label>Visible on the leaderboard<input name="alias" minlength="2" maxlength="24" required value="'+esc(me.alias)+'"></label><button class="primary">Save nickname</button></form><p style="margin-top:15px">Clearing browser data removes your access to this guest profile.</p><a href="#review">Facilitator access</a></section><section><h2>Recent rounds</h2>'+list+'</section></div>';
 $('rename').onsubmit=async e=>{e.preventDefault();try{await api('grade',{grade:e.target.student.value});await api('rename',{alias:e.target.alias.value});toast('Saved');route()}catch(err){toast(err.message)}};return
 }
 app.innerHTML='<section class="hero"><div><span class="tag">✦ '+(me.grade||'Guest')+' · '+league+' league · '+xp+' XP</span><h1>Hi, '+esc(me.alias)+'!</h1><p>Invite your classmates or warm up with a solo quiz.</p><div class="quick"><a class="btn warm" href="#team">Create a room →</a><a class="btn" href="#join">Join with code</a></div></div>'+trophy+'</section>'+
 '<div class="team row"><strong>'+esc(me.grade||'Choose your class')+' · '+(me.grade?'Personalised subject choices':'JSS1–3, SS1–3, WAEC or JAMB')+'</strong><a class="btn" href="#profile">Edit profile →</a></div><div class="stats"><article><span class="tag">Daily mission</span><b>'+Math.min(5,hits)+' / 5 correct</b><progress max="5" value="'+hits+'"></progress><small>'+(hits>=5?'★ Daily ace earned':'Resets at midnight UTC')+'</small></article><article><span class="tag">Streak</span><b>'+streak+' day'+(streak===1?'':'s')+'</b><p>'+(streak>=3?'★ On fire':'Play three days in a row')+'</p></article><article><span class="tag">Accuracy</span><b>'+(stats.total?Math.round(100*stats.hits/stats.total)+'%':'—')+'</b><p>'+stats.rounds+' rounds played</p></article></div>'+
 '<div class="row"><h2>Choose your next round</h2>'+recent()+'</div><div class="tiles">'+
 [['solo','✎','Practice',focus?'Revisit '+focus.name+' · '+Math.round(focus.accuracy*100)+'% correct':'Review answers and explanations'],['duel','⚡','1v1 challenge','Race a friend on a shared clock'],['school','⚑','School cup','Compete by school or class'],['board','★','Leaderboard','See weekly and all-time ranks'],['club','✦','Study club','Follow students and try their sets'],['studio','＋','Question studio','Write questions or import CSV']].map(([k,i,t,sub])=>'<a href="#'+k+(k==='solo'&&focus?'&topic='+encodeURIComponent(focus.name):'')+'"><i>'+i+'</i><h3>'+t+'</h3><p>'+sub+'</p></a>').join('')+'</div><section><h2>Recent results</h2>'+list+'</section>'
}
function examBuilder(mode){
 const solo=mode==='solo',duel=mode==='duel';
 const student=profile.me.grade||'JAMB';
 app.innerHTML='<div class="quick">'+Object.entries(modes).map(([k,t])=>'<a class="btn '+(mode===k?'selected':'')+'" href="#'+k+'&exam=jamb">'+t+'</a>').join('')+'</div>'+
 '<section><div class="row"><span class="tag">Multi-subject exam</span><a href="#'+mode+'">Single subject →</a></div><h2>Build your paper</h2><form id="examForm">'+
 '<div class="grid"><div>'+fields(!duel&&!solo)+studentField(student)+'</div><div><label>Question standard<select name="grade"></select></label><label>Difficulty<select name="level"><option>Beginner</option><option selected>Intermediate</option><option>Advanced</option><option>Expert</option></select></label></div></div>'+
 '<div class="row"><h2>Subjects</h2><button type="button" id="preset">JAMB preset · 180 questions</button></div><p>Choose the number of questions for each subject. Exam-style practice draws from all terms or revision blocks.</p>'+
 '<label>Timing<select name="timing"><option value="shared">One clock · Switch subjects freely</option><option value="sections">Separate timers · Subjects open in order</option></select></label>'+
 '<div id="subjectRows"></div><button type="button" id="addSubject">+ Add subject</button>'+
 '<fieldset id="wholeTime"><legend>Shared timer</legend><div class="timer"><label>Minutes<input type="number" name="minutes" required min="0" max="180" value="120"></label><label>Seconds<input type="number" name="seconds" required min="0" max="59" value="0"></label></div></fieldset>'+
 '<div class="team" id="examTotal" aria-live="polite"></div><button class="primary" id="makeExam">'+(solo?'Start practice':'Create exam room')+' →</button></form></section>'
 const f=$('examForm'),{grade,level,timing,minutes,seconds}=f.elements;
 f.elements.name.value=profile.me.alias;
 const eligible=()=>f.elements.student.value.startsWith('JSS')?gradeNames.slice(0,gradeNames.indexOf(f.elements.student.value)+1):gradeNames.slice(3);
 const options=()=>catalog[grade.value].map(x=>x[0]);
 let rows=[];
 function setGrade(){
 const allowed=eligible();
 grade.innerHTML=gradeList(allowed.includes('JAMB')?'JAMB':f.elements.student.value,allowed);
 $('preset').hidden=!allowed.includes('JAMB');
 reset()
 }
 function reset(){
 const jamb=grade.value==='JAMB';
 const names=jamb?['English Language','Mathematics','Physics','Chemistry']:options().slice(0,2);
 rows=names.map((subject,i)=>({subject,count:jamb?(i?40:60):5,min:jamb?(i?25:45):5,sec:0}));
 minutes.value=jamb?120:10;seconds.value=0;
 draw()
 }
 function draw(){
 const split=timing.value==='sections';
 $('wholeTime').hidden=$('wholeTime').disabled=split;
 $('subjectRows').innerHTML=rows.map((row,i)=>'<fieldset class="examRow"><legend>Section '+(i+1)+'</legend><div class="examFields"><label>Subject<select data-key="subject">'+options().map(n=>'<option '+(row.subject===n?'selected':rows.some(r=>r.subject===n)?'disabled':'')+'>'+esc(n)+'</option>').join('')+'</select></label>'+
 '<label>Questions<input type="number" min="1" required data-key="count" value="'+row.count+'"></label>'+
 (split?'<label>Minutes<input type="number" required min="0" max="180" data-key="min" value="'+row.min+'"></label><label>Seconds<input type="number" required min="0" max="59" data-key="sec" value="'+row.sec+'"></label>':'')+
 '</div><div class="row"><small data-limit></small>'+(rows.length>2?'<button type="button" data-remove>Remove</button>':'')+'</div></fieldset>').join('');
 f.querySelectorAll('.examRow').forEach((el,i)=>{
 el.querySelectorAll('[data-key]').forEach(input=>{
 const key=input.dataset.key;
 if(key==='subject')input.onchange=()=>{rows[i].subject=input.value;draw()};
 else input.oninput=()=>{rows[i][key]=Number(input.value);summary()}
 });
 const remove=el.querySelector('[data-remove]');
 if(remove)remove.onclick=()=>{rows.splice(i,1);draw()}
 });
 $('addSubject').disabled=rows.length>=options().length;
 summary()
 }
 function summary(){
 const split=timing.value==='sections';
 let duration=split?0:Number(minutes.value)*60+Number(seconds.value),total=0,bad='';
 const subjects=rows.map((r,i)=>{
 const max=capacities[grade.value][r.subject][level.selectedIndex];
 const t=r.min*60+r.sec;
 total+=r.count;
 if(split)duration+=t;
 const el=f.querySelectorAll('.examRow')[i];
 el.querySelector('[data-limit]').textContent=max+' different questions available';
 el.querySelector('[data-key=count]').max=max;
 if(r.count>max||r.count<1)bad='Choose 1–'+max+' questions for '+r.subject+'.';
 if(split&&t<1)bad='Set a time for '+r.subject+'.';
 return {subject:r.subject,count:r.count,seconds:split?t:0}
 });
 if(duration<1||duration>10800)bad='Set a total time from 1 second to 180 minutes.';
 $('examTotal').innerHTML='<strong>'+total+' questions · '+(timerLabel(duration)||'0 sec')+'</strong>'+(grade.value==='JAMB'&&rows.length===4?'<p>Mock score out of 400 · Each subject carries 100 marks.</p>':'')+'<p>'+esc(bad||(split?'Each section closes when its time runs out. Unanswered questions score zero.':'One shared deadline for all subjects.'))+'</p>';
 $('makeExam').disabled=!!bad;
 return {subjects,duration,source:'practice',mode}
 }
 f.elements.student.onchange=setGrade;
 grade.onchange=reset;level.onchange=summary;timing.onchange=draw;
 minutes.oninput=seconds.oninput=summary;
 $('preset').onclick=()=>{grade.value='JAMB';timing.value='shared';reset()};
 $('addSubject').onclick=()=>{rows.push({subject:options().find(n=>!rows.some(r=>r.subject===n)),count:5,min:5,sec:0});draw()};
 f.onsubmit=e=>form(e,'create',undefined,summary());
 setGrade()
}
function arena(mode,params){
 if(params.get('exam')==='jamb')return examBuilder(mode);
 const solo=mode==='solo',duel=mode==='duel',setId=params.get('set');
 const subtitle=solo?'Answer at your own pace within the timer. Review every solution when you finish.':duel?'Send one opponent a private link. Start once you’re both in the lobby.':'Send teammates your team code and give opposing captains a separate code. Team accuracy determines the winner.';
 app.innerHTML='<div class="quick">'+Object.entries(modes).map(([k,t])=>'<a class="btn '+(mode===k?'selected':'')+'" href="#'+k+(setId?'&set='+encodeURIComponent(setId):'')+'">'+t+'</a>').join('')+'</div>'+
 '<div class="team row"><strong>Mix subjects in one exam</strong><a class="btn" href="#'+mode+'&exam=jamb">Build a multi-subject paper →</a></div>'+
 '<div class="grid"><section><span class="tag">New round</span><h2>'+modes[mode]+'</h2><p>'+subtitle+'</p><form id="create">'+fields(!duel&&!solo)+
 (setId?'<p class="team">Study club · Selected question set</p>'+studentField(profile.me.grade)+'<label>Number of questions<input name="count" type="number" min="1" step="1" placeholder="All questions"></label>':selector(true)+'<label>Question source<select name="source"><option value="practice">Exam-style practice only</option><option value="mixed">Exam practice + approved sets</option><option value="bank">Facilitator-approved only</option><option value="builtin">Quick drills · Recall and matching</option></select></label><div data-paper hidden><p data-wide class="team" hidden></p><div data-custom><p>Choose across terms or revision blocks. This paper uses exam-style practice questions.</p><div class="quick"><button type="button" data-forty>Set 40 questions</button><button type="button" data-pick="all">Select all</button><button type="button" data-pick="none">Clear all</button></div><div data-choices></div></div></div><label>Number of questions<input type="number" required min="1" step="1" value="5" name="count"></label><small data-bank aria-live="polite"></small>')+
 '<fieldset><legend>Shared timer</legend><div class="timer"><label>Minutes<input name="minutes" type="number" min="0" max="180" step="1" required value="2"></label><label>Seconds<input name="seconds" type="number" min="0" max="59" step="1" required value="0"></label></div><small>Set any duration from 1 second to 180 minutes.</small></fieldset><button class="primary">'+(solo?'Start practice':'Create room')+' →</button></form></section>'+
 '<aside><span class="tag">Already invited?</span><h2>Join a room</h2><form id="enter"><label>Invite code<input required name="code" minlength="10" maxlength="10" placeholder="10 characters"></label><button class="primary">Find room →</button></form><div class="team"><strong>Fair play</strong><p>Everyone receives the same questions and answer order. Correct answers earn 10 XP.</p>Use a separate browser or device for each player.</div>'+recent()+'</aside></div>';
 const f=$('create');f.elements.name.value=profile.me.alias;
 const {minutes,seconds}=f.elements;
 function checkTimer(){
 const t=Number(minutes.value)*60+Number(seconds.value);
 seconds.setCustomValidity(t<1||t>10800?'Enter a time between 1 second and 180 minutes.':'')
 }
 minutes.addEventListener('input',checkTimer);seconds.addEventListener('input',checkTimer);
 if(!setId)bindPicker(f,params.get('topic'));
 if(f.team&&['school','class'].includes(mode))f.team.placeholder=mode==='school'?'School alias':'School and class alias';
 f.onsubmit=e=>form(e,'create',undefined,{mode,setId,subject:f.subject?.value||'Maths',duration:60*Number(minutes.value)+Number(seconds.value),count:f.elements.count.value?Number(f.elements.count.value):undefined,...(f.paperSections?.()?{sections:f.paperSections(),source:"practice"}:{})});
 $('enter').onsubmit=e=>{e.preventDefault();location.hash='invite='+encodeURIComponent(e.target.code.value.trim().toUpperCase())};
 if(location.hash==='#join')$('enter').elements.code.focus()
}
function marksLabel(value){return String(value/100)}
async function jambBoard(week){
 const seq=last,{me,board}=await api('leaders',{jamb:true,week});if(last!==seq)return;
 menu('board');
 app.innerHTML=hero('JAMB mock · Shared ranks','Best scores out of 400','Your best completed four-subject JAMB mock counts once. Each subject carries 100 marks. Question counts and difficulty can vary.')+
 '<div class="quick"><a class="btn '+(!week?'selected':'')+'" href="#jamb">All time</a><a class="btn '+(week?'selected':'')+'" href="#jamb-week">This week</a><a class="btn" href="#board">XP rankings</a></div>'+
 '<section><h2>Top 20 and your rank</h2>'+(board.map(p=>'<div class="line '+(p.player===me.id?'mine':'')+'"><div><b>#'+p.place+' · '+playerTag({...p,id:p.player})+(p.player===me.id?' · You':'')+'</b><p>'+p.total+' questions · '+esc(p.difficulty)+'<br>'+esc(p.subject)+'</p></div><strong class="score">'+marksLabel(p.marks)+' / 400</strong></div>').join('')||'<p>No completed mocks yet.</p>')+
 '<p>Unofficial practice scores. Equal totals share a rank.</p><a class="btn" href="#solo&exam=jamb">Take a mock</a> <a class="btn" href="#team&exam=jamb">Host a mock</a></section>'
}
async function board(week,grade=''){
 const seq=last,{me,board}=await api('leaders',{week,grade});if(last!==seq)return;
 menu('board');
 app.innerHTML=hero('Top 20 · Shared ranks','Leaderboard','Earn 10 XP for each correct answer in a completed round. Weekly rankings restart on Monday at 00:00 UTC.')+
 '<div class="quick"><a class="btn '+(week?'selected':'')+'" href="#board">This week</a><a class="btn '+(!week?'selected':'')+'" href="#alltime">All time</a><a class="btn" href="#jamb">JAMB · /400</a></div>'+
 '<section><label>Filter by question standard<select id="boardgrade"><option value="">All levels</option>'+gradeList(grade)+'</select></label>'+(board.map(p=>'<div class="line '+(p.player===me.id?'mine':'')+'"><div><b>'+(p.place<=3?['🥇','🥈','🥉'][p.place-1]:'#'+p.place)+' '+playerTag({...p,id:p.player})+(p.player===me.id?' · You':'')+'</b><p>'+p.rounds+' rounds</p></div><strong class="score">'+p.xp+' XP</strong></div>').join('')||'<p>No scores yet. Finish a round to claim the first spot.</p>')+'<a class="btn" href="#solo">Practice now →</a></section>'; $('boardgrade').onchange=e=>board(week,e.target.value)
}
async function feed(filter){
 const staff=['review','manage'].includes(filter);feedFilter=filter;
 if(staff&&!pin){app.innerHTML='<section><h2>Facilitator access</h2><p>Only the facilitator can approve posts and publish question sets.</p><form id="access"><label>Private key<input type="password" autocomplete="off" required></label><button class="primary">Open review queue</button></form></section>';
 $('access').onsubmit=e=>{e.preventDefault();pin=e.target.querySelector('input').value;feed('review')};return}
 const seq=last;let data;
 try{data=await api('feed',{filter,pin:staff?pin:''})}catch(e){if(staff){pin='';feed('review')}toast(e.message);return}
 if(seq!==last)return;
 const {me,list}=data;
 app.innerHTML=hero(staff?'Facilitator':'Community',staff?'Review submissions':'Study club',staff?'Check academic relevance, accuracy and privacy. Reject contact details and personal information.':'Share a study tip, find someone to follow or challenge a friend with a student-made quiz.')+
 '<div class="quick">'+(staff?['review','manage']:['all','following','mine']).map(v=>'<button class="'+(filter===v?'selected':'')+'" data-filter="'+v+'">'+(v==='manage'?'Published':v[0].toUpperCase()+v.slice(1))+'</button>').join('')+(staff?'<button id="exit">Lock review</button>':'<a class="btn warm" href="#studio">＋ Create</a><a class="btn" href="#review">Facilitator</a>')+'</div><div id="posts"></div>';
 if(staff)$('exit').onclick=()=>{pin='';location.hash='club'};
 document.querySelectorAll('[data-filter]').forEach(b=>b.onclick=()=>feed(b.dataset.filter));
 if(!list.length)$('posts').innerHTML='<section>No posts here yet.</section>';
 for(const p of list){
 const el=document.createElement('section'),mine=p.author===me.id;
 el.innerHTML='<div class="row"><strong>'+esc(p.alias)+' · '+p.author.slice(0,4)+'</strong><span class="tag">'+esc(p.subject)+focusLabel(p)+' · '+(p.grade||'Mixed')+' · '+p.status+'</span></div><p style="white-space:pre-wrap">'+esc(p.body)+'</p>'+
 (p.count?'<p><b>'+p.count+' questions · '+p.difficulty+'</b> · '+(p.rating?'★ '+p.rating:'Unrated')+'</p>':'')+
 (staff?p.cards.map(q=>'<div class="team"><strong>'+esc(q[0])+'</strong><p>'+q.slice(1,5).map((o,i)=>(q[5]===i?'✓ ':'')+esc(o)).join(' · ')+'</p>'+esc(q[6])+'</div>').join(''):'');
 const bar=document.createElement('div');bar.className='quick';el.append(bar);
 function btn(title,fn){const b=document.createElement('button');b.textContent=title;b.onclick=async()=>{b.disabled=true;try{await fn()}catch(e){toast(e.message)}finally{b.disabled=false}};bar.append(b)}
 async function update(action,d){await api(action,d);await feed(filter)}
 if(staff){
 if(p.status==='pending')btn(p.topic&&p.count?'Approve & add to bank':'Approve',()=>update('review',{pin,post:p.id,status:'approved'}));
 btn(p.status==='pending'?'Reject':'Unpublish',()=>update('review',{pin,post:p.id,status:'rejected'}))
 }else if(p.status==='approved'){
 if(!mine)btn(p.following?'Unfollow':'+ Follow',()=>update('follow',{on:!p.following,target:p.author}));
 if(p.count){
 for(const k of ['solo','duel','team'])btn(modes[k],()=>location.hash=k+'&set='+p.id);
 if(!mine){const select=document.createElement('select');select.setAttribute('aria-label','Rate set');select.innerHTML='<option value="">Rate</option>'+[1,2,3,4,5].map(n=>'<option value="'+n+'">'+'★'.repeat(n)+'</option>').join('');select.onchange=()=>select.value&&update('rate',{post:p.id,rating:Number(select.value)}).catch(e=>toast(e.message));bar.append(select)}
 }
 btn('Share ↗',async()=>{if(navigator.share)await navigator.share({text:p.body});else{await navigator.clipboard.writeText(p.body);toast('Post copied')}})
 }
 $('posts').append(el)
 }
}
function studio(){
 draft=[];
 app.innerHTML=hero('Create & share','Question studio','Write a study post, add questions or import a CSV file. Approved questions join the reusable bank for this class, subject, term, topic and difficulty.')+
 '<section><form id="editor"><div class="grid">'+selector()+'</div><label>Study post or set introduction<textarea name="body" required minlength="8" maxlength="800" placeholder="Share a study tip or describe your quiz…"></textarea></label><p>Academic topics only. Leave out names, contact information and links.</p><div class="quick"><button type="button" id="add">＋ Add question</button><a class="btn" download="questions.csv" id="sample">Sample CSV ↓</a></div><details><summary>Facilitator AI drafts</summary><p>Draft five questions for the selected class, subject, term, topic and difficulty. Check every answer before submitting. Only enter your facilitator key here.</p><label>Facilitator key<input id="aiKey" type="password" autocomplete="off"></label><button type="button" id="ai">Draft 5 questions</button></details><label>Import up to 20 questions<input type="file" id="csv" accept=".csv"></label><div id="cards"></div><button class="primary">Submit for review →</button></form></section>';
 bindPicker($('editor'));
 if(!profile.aiReady){
 $('ai').disabled=true;
 $('ai').textContent='AI setup pending';
 $('aiKey').disabled=true;
 $('ai').closest('details').querySelector('p').textContent='AI drafting needs a server API key. You can still add questions or upload a CSV.'
 }
 $('ai').onclick=async e=>{
 const b=e.target;b.disabled=true;b.textContent='Drafting…';
 try{if(draft.length>15)throw Error('Make space for five questions.');
 const editor=$('editor'),r=await api('draft',{grade:editor.grade.value,subject:editor.subject.value,term:editor.term.value,topic:editor.topic.value,level:editor.level.value,pin:$('aiKey').value});
 const seen=new Set(draft.map(c=>c[0].trim().toLowerCase()));
 if(r.cards.some(c=>seen.has(c[0].trim().toLowerCase())))throw Error('A question was repeated. Please draft again.');
 draft.push(...r.cards);editCards();toast('Check all answers before submitting.')}
 catch(err){toast(err.message)}finally{b.disabled=false;b.textContent='Draft 5 questions'}
 };
 $('sample').href='data:text/csv;charset=utf-8,'+encodeURIComponent('question,A,B,C,D,answer,explanation\nWhat is 15% of 80?,8,12,15,20,B,Multiply 80 by 0.15 to get 12.\n');
 $('add').onclick=()=>{if(draft.length>=20)return toast('20 questions maximum.');draft.push(['','','','','',0,'']);editCards()};
 $('csv').onchange=async e=>{
 try{
 const f=e.target.files[0];if(!f||f.size>100000)throw Error('Choose a CSV up to 100 KB.');
 const rows=csvRows(await f.text());
 if(rows.shift()?.join(',')!=='question,A,B,C,D,answer,explanation'||!rows.length||rows.length+draft.length>20)throw Error('Use the sample headers and 1–20 questions.');
 const cards=rows.map((row,i)=>{if(row.length!==7||!row.every(x=>x.trim())||!/^([A-D])$/i.test(row[5]))throw Error('Check row '+(i+2)+'. Use A–D for the answer.');row[5]=ABC.indexOf(row[5].toUpperCase());return row});
 draft.push(...cards);editCards();toast('Imported '+cards.length+' questions.')
 }catch(err){toast(err.message)}finally{e.target.value=''}
 };
 $('editor').onsubmit=async e=>{
 e.preventDefault();const f=e.target,b=f.querySelector('.primary');b.disabled=true;
 try{await api('publish',{...Object.fromEntries(new FormData(f)),cards:draft});location.hash='club';toast('Submitted. Check Mine for review status.')}catch(err){toast(err.message)}finally{b.disabled=false}
 }
}
function csvRows(text){
 let rows=[],row=[],v='',quoted=false;
 for(let i=0;i<text.length;i++){
 const x=text[i];if(x==='"'){if(quoted&&text[i+1]==='"'){v+='"';i++}else quoted=!quoted}
 else if(!quoted&&(x===','||x==='\n')){row.push(v.trim());v='';if(x==='\n'){if(row.some(Boolean))rows.push(row);row=[]}}else v+=x
 }
 if(quoted)throw Error('Check the quotation marks in your CSV.');
 row.push(v.trim());if(row.some(Boolean))rows.push(row);return rows
}
function editCards(){
 $('cards').innerHTML='';
 draft.forEach((card,n)=>{
 const block=document.createElement('div');block.className='team';
 block.innerHTML='<div class="row"><h3>Question '+(n+1)+'</h3><button type="button">Remove</button></div>';
 block.querySelector('button').onclick=()=>{draft.splice(n,1);editCards()};
 ['Question','A','B','C','D','Correct answer','Explain the answer'].forEach((title,i)=>{
 const l=document.createElement('label');l.textContent=title;
 const input=document.createElement(i===5?'select':'input');
 if(i===5)input.innerHTML=[...ABC].map((a,j)=>'<option value="'+j+'">'+a+'</option>').join('');
 else{input.required=true;input.maxLength=500}
 input.value=card[i];input.oninput=()=>card[i]=i===5?Number(input.value):input.value;l.append(input);block.append(l)
 });$('cards').append(block)
 })
}
