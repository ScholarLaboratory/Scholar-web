import {getConnectionString} from '@netlify/database';
import {account} from '../../accounts.mjs';
import pg from 'pg';
import worker from '../../dist/server/index.js';
import {database,recover} from '../../postgres.mjs';
pg.types.setTypeParser(20,Number);
pg.types.setTypeParser(1700,Number);
let pool;
export const config={path:'/api'};
export default async function handler(request,context){
 let client;
 try{
  if(request.method!=='POST')return new Response(null,{status:405});
  const origin=request.headers.get('origin');
  if((origin&&origin!==new URL(request.url).origin)||request.headers.get('content-type')?.split(';')[0]!=='application/json')
   return Response.json({error:'Use the Scholar website.'},{status:403});
  const text=await request.text();
  if(text.length>90000)return Response.json({error:'Message too long.'},{status:413});
  const d=JSON.parse(text);
  pool??=new pg.Pool({connectionString:getConnectionString(),max:3,connectionTimeoutMillis:6000,idleTimeoutMillis:10000});
  client=await pool.connect();
  const identity=await account(client,request,d,context.ip);
  if(identity instanceof Response)return identity;
  const restored=d.recover===true && await recover(client,d.guest);
  const response=await worker.fetch(new Request('https://scholar.local/api',{method:'POST',headers:request.headers,body:JSON.stringify(d)}),{DB:database(client)});
  if(identity)response.headers.set('X-Scholar-Account',identity.username);
  if(restored)response.headers.set('X-Scholar-Recovered','1');
  return response
 }catch(error){
  console.error('Scholar unavailable',error.code||error.name);
  return Response.json({error:'Could not load your saved profile. Please retry in a moment.'},{status:503})
 }finally{client?.release()}
}
