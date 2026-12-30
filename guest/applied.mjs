import fs from 'node:fs';
import assert from 'node:assert/strict';
// Each scene has four independent observations, in answer-key order.
// Assert the key against the curriculum so edits cannot silently change marks.
const scenes=new Map();
for(const line of fs.readFileSync('situations.txt','utf8').trim().split('\n')){
 const [subject,topic,key,task,...events]=line.split('|');
 const id=subject+'|'+topic;
 assert(!scenes.has(id)&&events.length===4&&new Set(events).size===4,id);
 scenes.set(id,{key,task,events});
}
const punctuation=s=>/[.?!…]$/.test(s)?s:s+'.';
const roman=['I','II','III','IV'];
export function applied(subject,topic,pairs,tier){
 const id=subject+'|'+topic;
 const {key,task,events}=scenes.get(id);
 const labels=pairs.slice(0,4).map(p=>p[0]);
 assert.equal(labels.join(','),key,id);
 const cards=[],indices=[0,1,2,3];
 const ask=/^(Which|Who|What|How|Where|Why|In which)/.test(task)?task+'?':punctuation(task);
 const reason=i=>labels[i]+' — '+punctuation(pairs[i][1]);
 for(const i of indices){
 const others=indices.filter(n=>n!==i);
 const seq=[i,...others];
 const stem=ask+'\n'+events[i];
 cards.push([stem,...seq.map(k=>labels[k]),reason(i)])
 }
 // Different assessment formats for each level. The four core items
 // remain available as short questions in all bands.
 for(const i of indices){
 const seq=indices.map(n=>(n+i)%4);
 if(tier<2){
 const prompt=(tier===0?'Which item calls for the answer “':'For which situation would a candidate correctly choose “')+labels[i]+'”?'+(topic==='Market days'?' '+ask:'');
 cards.push([prompt,...seq.map(k=>events[k]),reason(i)]);
 continue
 }
 const size=tier===2?2:3;
 const chosen=seq.slice(0,size);
 const why=chosen.map(reason).join(' ');
 const prompt=ask+'\n'+chosen.map((k,j)=>roman[j]+'. '+events[k]).join('\n')+'\nChoose the answers in order.';
 const options=size===2?[[0,1],[1,0],[0,2],[3,1]]:[[0,1,2],[1,0,2],[0,2,1],[2,1,0]];
 cards.push([prompt,...options.map(order=>order.map(n=>labels[seq[n]]).join(' / ')),why]);
 }
 return cards
}
