export default {async fetch(req,env){
 const url=new URL(req.url),headers={'Cache-Control':'no-store','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff'};
 if(url.pathname==='/api'){
 if(req.method!=='POST'||!req.headers.get('content-type')?.startsWith('application/json'))return new Response(null,{status:405});
 try{const text=await req.text();if(text.length>90000)throw Error('Message too long.');
 const d=JSON.parse(text);
 const me=d.guest?await player(env.DB,d.guest):null;
 d.uid=me?.id;
 d.student=me?.grade||d.student;
 if(me&&['join','create'].includes(d.action)&&!me.grade&&grades.includes(d.student)){
 await env.DB.prepare('UPDATE players SET grade=? WHERE id=?').bind(d.student,me.id).run()
 }
 if(me?.grade&&d.action==='create'&&!d.grade&&!d.setId)throw Error('Select your level first.');
 const room=['create','inspect','join','state','start','answer','chat'].includes(d.action);
 if(!room&&!me)throw Error('Refresh the page.');
 const result=room?await game(env.DB,d):await scholar(env.DB,d,me,env);if(me&&result.session&&result.name&&result.name!==me.alias)await env.DB.prepare('UPDATE players SET alias=? WHERE id=?').bind(result.name,me.id).run();
 return Response.json(result,{headers})}
 catch(e){return Response.json({error:/D1|SQLITE|undefined|JSON|TypeError/i.test(e.message)?'Request failed. Please retry.':e.message},{status:400,headers})}
 }
 return new Response(html,{headers:{...headers,'Content-Type':'text/html; charset=utf-8'}})
}}
