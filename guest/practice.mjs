import {applied} from './applied.mjs';
import {applications} from './calculations.mjs';
// Build-time only. All questions are original exercises based on Scholar's
// concept pairs. The first answer is the key until the server shuffles it.
import {gzipSync} from 'node:zlib';
import {mathsCases} from './maths.mjs';
import {outline,topicsFor} from './worker/engine.js';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const extended=readFileSync('exam-items.txt','utf8').trim().split('\n').map(l=>l.split('|'));
const cases=readFileSync('applications.txt','utf8').trim().split('\n').map(l=>l.split('|'));
export function compile(collect){
 const levels=['Beginner','Intermediate','Advanced','Expert'];
 const data=[],index={},reused=new Map(),unique=new Map(),matched=new Set();
 let count=0,slots=0;
 for(const [grade,subjects] of Object.entries(outline))for(const [subject,info] of Object.entries(subjects)){
 Object.entries(info.terms).forEach(([term,topics],t)=>{
 for(const topic of topics){
 const {pairs}=topicsFor(grade,subject,t).find(u=>u.topic===topic);
 const bonus=extended.filter(row=>row[0]===subject&&row[1]===topic);
 const key=JSON.stringify([subject,topic,pairs,!!(info.exam&&bonus.length)]);
 const id=JSON.stringify([grade,subject,term,topic]);
 if(!reused.has(key)){
 const packs=levels.map((level,tier)=>{
 const cards=pairs?applied(subject,topic,pairs,tier):mathsCases(topic,tier);
 const additions=applications(subject,topic,tier);
 cards.push(...additions);
 for(const row of cases)if(row[0]===subject&&row[1]===topic&&row[2]===level){
 cards.push(row.slice(3));matched.add(row)
 }
 if(info.exam||tier>=2)for(const row of bonus){
 cards.push(row.slice(2));matched.add(row)
 }
 assert(cards.length>=8);
 assert.equal(new Set(cards.map(q=>q[0])).size,cards.length);
 for(const q of cards){
 assert.equal(q.length,6,q[0]);
 assert(q.every(s=>typeof s==='string'&&s.trim()&&s.length<=500),q[0]);
 assert.equal(new Set(q.slice(1,5).map(s=>s.trim().toLowerCase())).size,4,q[0]);
 const ref=JSON.stringify([subject,topic,q[0]]);
 if(unique.has(ref))assert.equal(unique.get(ref),q[1],ref);
 unique.set(ref,q[1])
 }
 return [cards.length,gzipSync(JSON.stringify(cards),{level:9}).toString('base64'),!!pairs,additions.length]
 });
 reused.set(key,data.push(packs)-1)
 }
 index[id]=reused.get(key);
 if(collect)collect([grade,subject,term,topic],data[index[id]],levels);
 for(const [size] of data[index[id]]){count+=size;slots++}
 }
 })
 }
 assert.equal(matched.size,cases.length+extended.length,'Unmapped application question');
 console.log({slots,count,uniqueTopicPrompts:unique.size,applicationQuestions:matched.size});
 return 'const practiceData='+JSON.stringify(data)+',practiceIndex='+JSON.stringify(index)+';\n'
}
