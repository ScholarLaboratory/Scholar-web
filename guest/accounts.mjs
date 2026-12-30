import {randomBytes,randomUUID,createHash,scrypt,timingSafeEqual} from 'node:crypto';
import {promisify} from 'node:util';
const hash=value=>createHash('sha256').update(value).digest('hex');
const derive=(password,salt)=>promisify(scrypt)(password,salt,64,{N:32768,r:8,p:3,maxmem:64*1024*1024});
const cookie='__Host-scholar';
const reply=(data,status=200,key)=>Response.json(data,{status,headers:{
 'Cache-Control':'private, no-store',
 ...(key===undefined?{}:{'Set-Cookie':cookie+'='+key+'; Path=/; HttpOnly; Secure; SameSite=Lax'+(key?'':'; Max-Age=0')})
}});
async function limited(db,scope,max){
 const now=Date.now(),end=now+900000;
 const r=await db.query(`INSERT INTO scholar_limits VALUES($1,1,$2)
 ON CONFLICT(bucket) DO UPDATE SET hits=CASE WHEN scholar_limits.expires<=$3 THEN 1 ELSE scholar_limits.hits+1 END,
 expires=CASE WHEN scholar_limits.expires<=$3 THEN $2 ELSE scholar_limits.expires END RETURNING hits`,[hash(scope),end,now]);
 return r.rows[0].hits>max
}
export async function account(db,request,d,ip){
 const secret=request.headers.get('cookie')?.match(/(?:^|;\s*)__Host-scholar=([a-f0-9]{64})(?:;|$)/)?.[1];
 const digest=secret&&hash(secret);
 if(d.action==='logout'){
  if(digest)await db.query('DELETE FROM scholar_sessions WHERE digest=$1',[digest]);
  return reply({ok:true},200,'')
 }
 const current=digest&&(await db.query(`SELECT p.token,a.username FROM scholar_sessions s
 JOIN players p ON p.id=s.player JOIN scholar_accounts a ON a.player=s.player
 WHERE s.digest=$1 AND s.expires>$2`,[digest,Date.now()])).rows[0];
 if(!['register','login','reset','rotate'].includes(d.action)){
  if(current){d.guest=current.token;d.recover=false}
  else if(secret||d.signedIn)return reply({error:'Session ended. Refresh to sign in again.'},401,'');
  return current
 }
 if(d.action==='rotate'&&!current)return reply({error:'Sign in first.'},401);
 if(current&&d.action!=='rotate')return reply({error:'Sign out first.'},409);
 const username=current?.username||(typeof d.username==='string'?d.username.trim().toLowerCase():'');
 const password=d.password;
 if(!/^[a-z][a-z0-9_]{3,23}$/.test(username)||typeof password!=='string'||password.length<12||password.length>128)
  return reply({error:'Choose a 4–24 character username starting with a letter and a password of 12–128 characters.'},400);
 await db.query('DELETE FROM scholar_limits WHERE expires<=$1',[Date.now()]);
 if(await limited(db,'ip:'+ip,80)||await limited(db,'user:'+username,10))
  return reply({error:'Too many attempts. Try again in 15 minutes.'},429);
 const code=randomBytes(16).toString('hex').match(/.{4}/g).join('-');
 const recovery=hash(code.replaceAll('-',''));
 if(d.action==='reset'){
  const input=typeof d.code==='string'?d.code.toLowerCase().replace(/[-\s]/g,''):'';
  const salt=randomBytes(16).toString('hex');
  const key=await derive(password,salt);
  // Consume the code, rotate it and revoke all sessions in one statement.
  const result=await db.query(`WITH changed AS (
   UPDATE scholar_accounts SET salt=$1,password_hash=$2,recovery_digest=$3
   WHERE username=$4 AND recovery_digest=$5 RETURNING player
  ), revoked AS (
   DELETE FROM scholar_sessions WHERE player IN (SELECT player FROM changed)
  ) SELECT player FROM changed`,[salt,key.toString('hex'),recovery,username,hash(input)]);
  if(!result.rows.length)return reply({error:'Check your username and recovery code.'},400);
  return reply({ok:true,code,username},200,'')
 }
 const registering=d.action==='register';
 const saved=!registering&&(await db.query('SELECT * FROM scholar_accounts WHERE username=$1',[username])).rows[0];
 const salt=saved?.salt||randomBytes(16).toString('hex');
 const key=await derive(password,salt);
 if(!registering&&(!saved||!timingSafeEqual(key,Buffer.from(saved.password_hash,'hex'))))
  return reply({error:'Check your username and password.'},401);
 if(d.action==='rotate'){
  const result=await db.query('UPDATE scholar_accounts SET recovery_digest=$1 WHERE player=$2 AND password_hash=$3 RETURNING player',[recovery,saved.player,saved.password_hash]);
  return result.rows.length?reply({ok:true,code,username}):reply({error:'Sign in again.'},401)
 }
 const session=randomBytes(32).toString('hex');
 await db.query('BEGIN');
 try{
  let player=saved?.player;
  let issued=registering;
  if(!registering){
   const locked=await db.query('SELECT recovery_digest FROM scholar_accounts WHERE player=$1 AND password_hash=$2 FOR UPDATE',[player,saved.password_hash]);
   if(!locked.rows.length){await db.query('ROLLBACK');return reply({error:'Sign in again.'},401)}
   issued=!locked.rows[0].recovery_digest;
   if(issued)await db.query('UPDATE scholar_accounts SET recovery_digest=$1 WHERE player=$2',[recovery,player])
  }
  if(registering){
   // Rotate the guest bearer token atomically. References to the player ID survive.
   const change=await db.query('UPDATE players SET token=$1 WHERE token=$2 AND NOT EXISTS (SELECT 1 FROM scholar_accounts WHERE player=players.id) RETURNING id',[randomUUID(),d.guest]);
   if(!change.rows.length){await db.query('ROLLBACK');return reply({error:'Reload the dashboard to load your guest profile first.'},409)}
   player=change.rows[0].id;
   await db.query('INSERT INTO scholar_accounts(player,username,salt,password_hash,recovery_digest) VALUES($1,$2,$3,$4,$5)',[player,username,salt,key.toString('hex'),recovery])
  }
  await db.query('DELETE FROM scholar_sessions WHERE expires<=$1',[Date.now()]);
  await db.query('INSERT INTO scholar_sessions VALUES($1,$2,$3)',[hash(session),player,Date.now()+7*86400000]);
  await db.query('COMMIT');
  return reply(issued?{ok:true,code,username}:{ok:true},200,session)
 }catch(e){
  await db.query('ROLLBACK');
  if(e.code==='23505')return reply({error:'That username is taken. Try another.'},409);
  throw e
 }
}
