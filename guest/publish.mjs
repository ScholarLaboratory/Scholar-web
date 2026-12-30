import {mkdirSync,readFileSync,writeFileSync} from 'node:fs';
mkdirSync('dist/public',{recursive:true});
// Only browsers carrying a pre-upgrade guest ID request recovery.
const page=readFileSync('dist/guest.html','utf8')
 .replace('const guest=storage.getItem',`const returning=storage.getItem('scholarGuest')&&!storage.getItem('scholarPg');
const guest=storage.getItem`)
 .replace("storage.setItem('scholarGuest',guest);","storage.setItem('scholarGuest',guest);if(!returning)storage.setItem('scholarPg','1');")
 .replace('...data,action,guest}',"...data,action,guest,recover:Boolean(returning&&!storage.getItem('scholarPg'))}")
 .replace('const v=await r.json();',"if(r.headers.get('X-Scholar-Recovered'))storage.setItem('scholarPg','1');const v=await r.json();")
 .replace('</header>',()=>'</header>'+readFileSync('account-ui.html','utf8'))
 .replace('function timerLabel',()=>readFileSync('account-ui.js','utf8')+'\nfunction timerLabel')
 .replace('action,guest,recover:', 'action,guest,signedIn:Boolean(signedName),recover:')
 .replace('const v=await r.json();', "if(r.status===401){location.reload()}if(r.ok)identity(r.headers.get('X-Scholar-Account')||'');const v=await r.json();")
 .replace("'This guest profile", "signedName?'Your progress is saved to your account. Your nickname is public.':'This guest profile")
 .replace('Clearing browser data removes your access to this guest profile.',"'+(signedName?'Sign out on shared devices.':'Clearing browser data removes your access to this guest profile.')+'");
new Function(page.split('<script>')[1].split('</script>')[0]);
writeFileSync('dist/public/index.html',page);
