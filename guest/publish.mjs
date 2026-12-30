import {mkdirSync,readFileSync,writeFileSync} from 'node:fs';
mkdirSync('dist/public',{recursive:true});
// Only browsers carrying a pre-upgrade guest ID request recovery.
const page=readFileSync('dist/guest.html','utf8')
 .replace('const guest=storage.getItem',`const returning=storage.getItem('scholarGuest')&&!storage.getItem('scholarPg');
const guest=storage.getItem`)
 .replace("storage.setItem('scholarGuest',guest);","storage.setItem('scholarGuest',guest);if(!returning)storage.setItem('scholarPg','1');")
 .replace('...data,action,guest}',"...data,action,guest,recover:Boolean(returning&&!storage.getItem('scholarPg'))}")
 .replace('const v=await r.json();',"if(r.headers.get('X-Scholar-Recovered'))storage.setItem('scholarPg','1');const v=await r.json();")
 .replace('<body>','<body><div style="padding:9px;text-align:center;background:#eeeaff;color:#392884">Use a nickname. Return in this browser to access your saved progress.</div>');
writeFileSync('dist/public/index.html',page);
