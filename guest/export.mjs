// Offline answer-key export. Keep out of the public build.
import {compile} from './practice.mjs';
import {gunzipSync} from 'node:zlib';
import {createWriteStream} from 'node:fs';
import {createHash} from 'node:crypto';
const out=createWriteStream(process.argv[2]||'/tmp/Scholar-review.csv');
const prompts=new Set();
function row(fields){
 out.write(fields.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')+'\r\n')
}
out.write('\ufeff');
row(['Class','Subject','Term or block','Topic','Difficulty','Question','A','B','C','D','Key','Correct answer','Explanation']);
compile((tags,packs,levels)=>packs.forEach(([count,bytes],tier)=>{
 const cards=JSON.parse(gunzipSync(Buffer.from(bytes,'base64')));
 if(count!==cards.length)throw Error('Missing cards');
 for(const [question,answer,b,c,d,explanation] of cards){
 prompts.add(question);
 const key=createHash('sha256').update(question).digest()[0]%4;
 const options=[b,c,d];
 options.splice(key,0,answer);
 row([...tags,levels[tier],question,...options,'ABCD'[key],answer,explanation])
 }
}));
out.end();
console.log('Distinct prompt texts:',prompts.size);
