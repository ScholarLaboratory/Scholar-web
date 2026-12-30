import {applications} from './calculations.mjs';
// Build-time only. All questions are original exercises based on Scholar's
// concept pairs. The first answer is the key until the server shuffles it.
import {gzipSync} from 'node:zlib';
import {outline,topicsFor,calculate} from './worker/engine.js';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const cases=readFileSync('applications.txt','utf8').trim().split('\n').map(l=>l.split('|'));
function concepts(pairs,tier){
 const cards=[];
 const term=i=>pairs[i][0], clue=i=>pairs[i][1];
 const why=indices=>indices.map(i=>pairs[i].join(' — ')).join('. ');
 const indices=pairs.map((_,i)=>i);
 for(const i of indices){
  const others=indices.filter(k=>k!==i);
  if(!tier){
   cards.push(['Which entry matches “'+clue(i)+'”?',term(i),...others.slice(0,3).map(term),why([i])]);
   cards.push(['Choose the best match for “'+term(i)+'”.',clue(i),...others.slice(0,3).map(clue),why([i])]);
   continue
  }
  for(const j of others){
   const rest=others.filter(k=>k!==j);
   const [k,l]=rest;
   if(tier===1){
    const answers=[i,j,k,l];
    const ask='A revision card pairs “'+term(j)+'” with “'+clue(i)+'”. ';
    if((i+j)%2===0){
     cards.push([ask+'Keep the first entry. Which clue should replace the second?',...[j,i,k,l].map(clue),why([j,i])])
    }else cards.push([ask+'Keep the clue. Which entry should replace “'+term(j)+'”?',...answers.map(term),why([i,j])])
   }
   if(tier===2){
    const join=(a,b)=>term(a)+' / '+term(b);
    cards.push(['Match these clues in order. ① '+clue(i)+' ② '+clue(j),join(i,j),join(j,i),join(i,k),join(l,j),why([i,j])])
   }
   if(tier===3)for(const z of rest){
    const join=(...ids)=>ids.map(term).join(' / ');
    cards.push(['Which sequence matches all three clues in order? ① '+clue(i)+' ② '+clue(j)+' ③ '+clue(z),
     join(i,j,z),join(j,i,z),join(z,j,i),join(i,z,j),why([i,j,z])])
   }
  }
 }
 return cards
}
// Independent numerical checks against the base problem before the extra operation.
function numeric(topic,tier){
 return Array.from({length:32},(_,i)=>{
 const x=i+1,a=tier+2,b=x%5+2,n=x+2+tier*9;
 const q=calculate(topic,x,tier);
 const result=Number(q[1+q[5]]);
 const v=tier===3?(result+b)/a:tier===2?result-b:result;
 const rules={
 'Whole numbers':Math.floor(v/10)===n&&v%10===b,
 'Factors and multiples':v>0&&v%(2*n)===0&&v%(3*n)===0&&v<=6*n,
 'Rounding':Math.round((n*10+(x%2?3:-4))/10)*10===v,
 'Binary numbers':parseInt(n.toString(2),2)===v,
 'Simple equations':v+b===n+b,
 'Rectangle area':v/a===n,'Profit':v+100*b===100*b+n*10,'Directed numbers':v+n===b,
 'Linear equations':a*v-b===a*n-b,'Scale drawings':v/n===b,'Polygon angles':v/180+2===n,
 'Mean':v*3===(n-b)+(n+1)+(n+b-1),'Binary addition':v-b===n,'Direct variation':v/n===b,
 'Simultaneous equations':v+(v-(n-b))===n+b,'Triangle area':v*2===2*b*n,'Pie charts':v*120===360*n,
 'Modular arithmetic':v>=0&&v<7&&(n-v)%7===0,'Indices':2**v===2**n*2**b,
 'Trigonometric ratios':v*2===2*n,'Triangle angles':v+50+n===180,'Sector area':4*v===(2*n)**2,
 'Volume':v/n===a*b,'Arithmetic sequences':v===n+b+b+b+b,'Geometric sequences':v/n===a**2,
 'Gradient':2*v===b+n*2-b,'Circle theorems':v/2===n,'Probability':v===100-(100-n),
 'Determinants':v+b===n*a,'Sphere area':v===(2*n)**2,
 'Differentiation':v===((n*(a+1)**2+b*(a+1))-(n*(a-1)**2+b*(a-1)))/2,
 'Integration':v*2===a*(2*n*a)
 };
 assert(rules[topic],q[0]);
 return [q[0],String(result),...q.slice(1,5).filter(o=>o!==String(result)).sort(),q[6]]
 })
}
export function compile(collect){
 const levels=['Beginner','Intermediate','Advanced','Expert'];
 const data=[],index={},reused=new Map(),unique=new Map(),matched=new Set();
 let count=0,slots=0;
 for(const [grade,subjects] of Object.entries(outline))for(const [subject,info] of Object.entries(subjects)){
 Object.entries(info.terms).forEach(([term,topics],t)=>{
 for(const topic of topics){
 const {pairs}=topicsFor(grade,subject,t).find(u=>u.topic===topic);
 const key=JSON.stringify([subject,topic,pairs]);
 const id=JSON.stringify([grade,subject,term,topic]);
 if(!reused.has(key)){
 const packs=levels.map((level,tier)=>{
 const cards=pairs?concepts(pairs,tier):numeric(topic,tier);
 cards.push(...applications(subject,topic,tier));
 for(const row of cases)if(row[0]===subject&&row[1]===topic&&row[2]===level){
 cards.push(row.slice(3));matched.add(row)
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
 return [cards.length,gzipSync(JSON.stringify(cards),{level:9}).toString('base64')]
 });
 reused.set(key,data.push(packs)-1)
 }
 index[id]=reused.get(key);
 if(collect)collect([grade,subject,term,topic],data[index[id]],levels);
 for(const [size] of data[index[id]]){count+=size;slots++}
 }
 })
 }
 assert.equal(matched.size,cases.length,'Unmapped application question');
 console.log({slots,count,uniqueTopicPrompts:unique.size,applicationQuestions:matched.size});
 return 'const practiceData='+JSON.stringify(data)+',practiceIndex='+JSON.stringify(index)+';\n'
}
