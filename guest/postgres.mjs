// Translate the worker's fixed SQLite statements. All user values remain parameters.
function translate(query){
 let n=0;
 return query.replace(/^INSERT OR IGNORE (.*)$/,'INSERT $1 ON CONFLICT DO NOTHING')
 .replace(/^INSERT OR REPLACE (.*)$/,'INSERT $1 ON CONFLICT(player,post) DO UPDATE SET rating=excluded.rating')
 .replace('? IS NULL','?::text IS NULL')
 .replace('INTEGER) day,','INTEGER) AS day,')
 .replace('SELECT j.value card','SELECT j.value::text card')
 .replace("json_extract(j.value,'$[0]')","j.value->>0")
 .replace('json_each(p.cards) j','jsonb_array_elements(p.cards::jsonb) WITH ORDINALITY j(value,key)')
 .replace('WHERE changes()=1','WHERE ?::int=1')
 .replaceAll('?',()=>'$'+(++n))
}
export function database(client){
 return {
  prepare(query){
   const sql=translate(query);
   return {bind(...args){
    async function execute(changes){
     try{
      return await client.query(sql,query.includes('changes()')?[...args,changes]:args)
     }catch(e){
      console.error('Database statement failed',e.code);
      throw Error('Database unavailable. Please retry.')
     }
    }
    return {
     first:async()=> (await execute()).rows[0],
     all:async()=>({results:(await execute()).rows}),
     run:async changes=>({meta:{changes:(await execute(changes)).rowCount}})
    }
   }}
  },
  async batch(commands){
   await client.query('BEGIN');
   try{
    const results=[];
    for(const c of commands)results.push(await c.run(results.at(-1)?.meta.changes));
    await client.query('COMMIT');
    return results
   }catch(e){await client.query('ROLLBACK');throw e}
  }
 }
}

// Read the old service only with the returning browser's bearer token.
// Never accept client-provided scores or overwrite a newer profile.
export async function recover(client,guest){
 if(!/^[a-f0-9-]{36}$/.test(guest))return false;
 const exists=await client.query('SELECT id FROM players WHERE token=$1',[guest]);
 if(exists.rows.length)return true;
 const res=await fetch('https://scholar-academic-arena.onrender.com/api',{
  method:'POST',headers:{'Content-Type':'application/json'},
  body:JSON.stringify({guest,action:'profile'}),signal:AbortSignal.timeout(8000),redirect:'error'
 });
 if(!res.ok)throw Error('Recovery unavailable');
 const {me,history}=await res.json();
 await client.query('BEGIN');
 try{
  const added=await client.query('INSERT INTO players(id,token,alias,created,grade) VALUES($1,$2,$3,$4,$5) ON CONFLICT DO NOTHING RETURNING id',[me.id,guest,me.alias,Date.now(),me.grade]);
  if(added.rows.length)for(const r of history){
   await client.query('INSERT INTO results(room,player,subject,mode,points,total,finished,grade,term,topic,difficulty,jamb_marks) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12) ON CONFLICT DO NOTHING',
    [r.room,me.id,r.subject,r.mode,r.points,r.total,r.finished,r.grade,r.term,r.topic,r.difficulty,r.jamb_marks])
  }
  await client.query('COMMIT');return true
 }catch(e){await client.query('ROLLBACK');throw e}
}
