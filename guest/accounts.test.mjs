import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {account} from './accounts.mjs';
import {database} from './postgres.mjs';
import worker from './dist/server/index.js';
import {PGlite} from 'pglite-test';
const client=new PGlite();
for(const migration of ['0001_scholar','0002_accounts','0003_recovery'])await client.exec(readFileSync('netlify/database/migrations/'+migration+'.sql','utf8'));
const sql={query:async(...args)=>{const result=await client.query(...args);return {...result,rowCount:result.affectedRows}}};
const guest=randomUUID(),second=randomUUID(),credentials={username:'StudyFox',password:randomUUID()};
async function send(action,token=guest,cookie='',args={}){
 const req=new Request('https://school.local/api',{headers:{cookie}});
 const data={action,guest:token,...args};
 const who=await account(sql,req,data,'127.0.0.1');
 if(who instanceof Response)return who;
 return worker.fetch(new Request(req,{method:'POST',body:JSON.stringify(data),headers:{'Content-Type':'application/json'}}),{DB:database(sql)})
}
const original=await (await send('profile')).json();
await send('grade',guest,'',{grade:'JSS2'});
await client.query("INSERT INTO results(room,player,subject,mode,points,total,finished) VALUES('round',$1,'Maths','solo',4,5,$2)",[original.me.id,Date.now()]);
const cookie=r=>r.headers.get('set-cookie').split(';')[0];
const signup=await send('register',guest,'',credentials);
const first=cookie(signup), initial=(await signup.json()).code;
assert(initial);
assert.notEqual((await (await send('profile')).json()).me.id,original.me.id);
const other=await (await send('profile',second)).json();
assert.equal((await send('register',second,'',credentials)).status,409);
assert.equal((await send('login',second,'',{...credentials,password:randomUUID()})).status,401);
const next=cookie(await send('login',second,'',credentials));
for(const session of [first,next]){
 const result=await (await send('profile',second,session)).json();
 assert.equal(result.me.id,original.me.id);assert.equal(result.stats.hits,4);assert.equal(result.me.grade,'JSS2')
}
await send('logout',second,next);
assert.equal((await send('profile',second,next)).status,401);
assert.equal((await (await send('profile',second)).json()).me.id,other.me.id);
assert.equal((await (await send('profile',guest,first)).json()).stats.hits,4);
const rotated=await (await send('rotate',guest,first,credentials)).json();
assert(rotated.code && rotated.code!==initial);
const reset={username:credentials.username,password:randomUUID(),code:rotated.code};
assert.equal((await send('reset',second,'',{...reset,code:initial})).status,400);
const updated=await (await send('reset',second,'',reset)).json();
assert(updated.code && updated.code!==reset.code);
assert.equal((await send('reset',second,'',reset)).status,400);
assert.equal((await send('profile',guest,first)).status,401);
assert.equal((await send('login',second,'',credentials)).status,401);
const fresh=cookie(await send('login',second,'',reset));
assert.equal((await (await send('profile',second,fresh)).json()).stats.hits,4);
console.log('Recovery rotation, rejection of replaced and used codes, session revocation and progress retention passed');
await client.close();
console.log('Guest conversion, score transfer, duplicate rollback, wrong password, second device and sign-out passed');
