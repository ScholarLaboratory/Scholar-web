// Free, single-process preview. Data lasts only for this process.
import {createServer} from 'node:http';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync,readdirSync} from 'node:fs';
import worker from './dist/server/index.js';

const sqlite=new DatabaseSync(':memory:');
for(const file of readdirSync('drizzle').filter(f=>f.endsWith('.sql')).sort()){
 sqlite.exec(readFileSync('drizzle/'+file,'utf8'));
}
const DB={
 prepare(query){
  const statement=sqlite.prepare(query);
  return {bind(...args){
   return {
    first:()=>statement.get(...args),
    all:()=>({results:statement.all(...args)}),
    run:()=>({meta:statement.run(...args)})
   }
  }};
 },
 batch(commands){
  sqlite.exec('BEGIN');
  try{
   const results=commands.map(c=>c.run());
   sqlite.exec('COMMIT');
   return results;
  }catch(error){
   sqlite.exec('ROLLBACK');
   throw error;
  }
 }
};
const warning='<div style="background:#fff0be;color:#341b65;text-align:center;padding:10px">Free test room · Use a nickname only. Rooms, posts and scores reset when the server restarts.</div>';
createServer(async(req,res)=>{
 try{
  if(req.url==='/health'){res.end('ok');return}
  if(!['/','/api','/index.html'].includes(req.url)){res.writeHead(404).end();return}
  const chunks=[];
  let bytes=0;
  for await(const chunk of req){
   if((bytes+=chunk.length)>360000){res.writeHead(413).end();return}
   chunks.push(chunk);
  }
  const response=await worker.fetch(new Request('https://scholar.local'+req.url,{
   method:req.method,headers:req.headers,body:bytes?Buffer.concat(chunks):undefined
  }),{DB});
  const text=await response.text();
  res.writeHead(response.status,Object.fromEntries(response.headers));
  res.end(req.url==='/api'?text:text.replace('<body>','<body>'+warning));
 }catch{
  res.writeHead(500,{'Content-Type':'application/json'}).end('{"error":"Please retry."}');
 }
}).listen(Number(process.env.PORT||10000),'0.0.0.0');
