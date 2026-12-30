import {createServer} from 'node:http';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import worker from './dist/server/index.js';
const sqlite=new DatabaseSync(':memory:');
for(const f of ['0000_rooms','0001_scholar','0002_grade','0003_focus','0004_jamb'])sqlite.exec(readFileSync('drizzle/'+f+'.sql','utf8'));
const DB={prepare(q){return {bind(...a){const p=sqlite.prepare(q);return {first:()=>p.get(...a),all:()=>({results:p.all(...a)}),run:()=>({meta:p.run(...a)})}}}},batch(arr){return arr.map(x=>x.run())}};
createServer(async(req,res)=>{
 let data='';for await (const chunk of req)data+=chunk;
 const r=await worker.fetch(new Request('http://localhost'+req.url,{method:req.method,headers:req.headers,body:data||undefined}),{DB});
 res.writeHead(r.status,Object.fromEntries(r.headers));res.end(await r.text());
}).listen(Number(process.argv[process.argv.indexOf('--port')+1])||4173,'127.0.0.1');
