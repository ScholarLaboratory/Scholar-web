import {gunzipSync} from 'node:zlib';
import {compile} from './practice.mjs';
import {readFileSync as read,writeFileSync as write, mkdirSync,cpSync} from 'node:fs';
mkdirSync('dist/server',{recursive:true});
cpSync('drizzle','dist/drizzle',{recursive:true});
const source=read('worker/curriculum.js','utf8').replaceAll('export ','');
const engine=read('worker/engine.js','utf8').replace(/^import .*$/gm,'').replaceAll('export ','');
const outline=new Function(source+engine+';return outline')();
const catalog=new Function(source+';return Object.fromEntries(grades.map(g=>[g,Object.entries(curriculum).filter(([name])=>available(name,g)).map(([name,c])=>[name,c.group])]))')();
const capacities={},sets={};
const compiled=compile(([grade,subject],packs)=>{
 const pool=((sets[grade]??={})[subject]??=packs.map(()=>new Set()));
 packs.forEach(([,encoded],i)=>{
 for(const [prompt] of JSON.parse(gunzipSync(Buffer.from(encoded,'base64'))))pool[i].add(prompt.trim().toLowerCase())
 });
 (capacities[grade]??={})[subject]=pool.map(s=>s.size)
});
const page=read('worker/ui.html','utf8').replace('/*APP*/',()=> 'const catalog='+JSON.stringify(catalog)+';const outline='+JSON.stringify(outline)+';const capacities='+JSON.stringify(capacities)+';'+read('worker/app.js','utf8'));
write('dist/guest.html',page);
new Function(page.split('<script>')[1].split('</script>')[0]);
write('dist/server/index.js',read('worker/staff.js','utf8')+source+engine+compiled+read('worker/scholar.js','utf8')+read('worker/game.js','utf8').replace(/^import .*$/gm,'').replace('export async','async')+'\nconst html='+JSON.stringify(page)+';\n'+read('worker/handler.js','utf8'))
