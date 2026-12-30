// Application problems with an inverse check on every generated key.
import assert from 'node:assert/strict';
export function applications(subject,topic,tier){
 const rows=[];
 for(let i=0;i<16;i++){
 const a=i+3+tier*17,b=2+tier+i%4,c=2+tier;
 const add=(stem,value,check,reason)=>{
 assert(Number.isSafeInteger(value)&&check(value),stem);
 const step=subject==='Geography'?1:Math.max(1,Math.min(b,Math.floor(value/4)));
 const start=Math.max(0,value-(i%4)*step);
 const choices=Array.from({length:4},(_,j)=>start+j*step).filter(n=>n!==value);
 rows.push([stem,String(value),...choices.map(String),reason+' The answer is '+value+'.'])
 };
 switch(subject+' / '+topic){
 case 'Physics / Motion':
 if(tier===0)add('A cyclist covers '+a*b+' m in '+b+' s. Find the average speed in m/s.',a,v=>v*b===a*b,'Divide distance by time.');
 if(tier===1)add('A bus speeds up uniformly from '+b+' m/s to '+(b+a*c)+' m/s in '+c+' s. Find its acceleration in m/s².',a,v=>b+v*c===b+a*c,'Subtract initial velocity from final velocity, then divide by time.');
 if(tier===2)add('A runner goes '+(a*b+20)+' m east and 20 m west in '+b+' seconds. Find the magnitude of the average velocity in m/s.',a,v=>v*b+20===a*b+20,'Divide net eastward displacement by elapsed time.');
 if(tier===3)add('A vehicle starts at '+a+' m/s and accelerates uniformly at '+b+' m/s² for 4 seconds. How far does it travel in metres?',4*a+8*b,v=>v===2*(a+a+4*b),'Average the initial and final speeds, then multiply by four.');
 break;
 case 'Financial Accounting / Balance sheet concepts':{
 const loan=b*1000,assets=a*10000;
 const changes=['',' The owner then adds ₦2,000 cash.',' The owner then withdraws ₦3,000 and adds ₦5,000 in equipment.',' A ₦4,000 loan is repaid from cash, then the business earns ₦6,000 profit and the owner withdraws ₦2,000.'];
 const delta=[0,2000,2000,4000][tier];
 add('Assets total ₦'+assets+' and liabilities ₦'+loan+'.'+changes[tier]+' Find closing equity in thousands of naira.',(assets-loan+delta)/1000,v=>v*1000+loan-delta===assets,'Subtract liabilities from assets. Net change in equity is ₦'+delta+'. Divide by 1,000.');
 break}
 case 'Economics / Costs':{
 const fixed=a*b,rate=5+c;
 const story='A bakery has fixed costs of ₦'+fixed+' and variable costs of ₦'+rate+' per loaf. ';
 if(!tier)add(story+'Find the variable cost in naira of '+b+' loaves.',rate*b,v=>v/rate===b,'Multiply output by variable cost per loaf.');
 if(tier===1)add(story+'Find total cost in naira for '+b+' loaves.',fixed+rate*b,v=>v-fixed===rate*b,'Add fixed and variable costs.');
 if(tier===2)add(story+'Find average total cost in naira per loaf at '+b+' loaves.',a+rate,v=>v*b===fixed+rate*b,'Divide total cost by output.');
 if(tier===3)add(story+'With a selling price of ₦'+(rate+b)+', how many loaves must be sold to break even?',a,v=>v*(rate+b)===fixed+rate*v,'Divide fixed costs by selling price minus variable cost per loaf.');
 break}
 case 'Geography / Earth motions':{
 const longitude=15*((tier<2?1:2)+i%8),hour=8+Math.floor(i/8),east=tier%2===0;
 const origin=tier<2?0:15;
 const result=(hour+(east?1:-1)*(longitude-origin)/15+24)%24;
 add('Local solar time is '+hour+':00 at '+origin+'°'+(origin?(east?' E':' W'):'')+'. What is the hour on a 24-hour clock at '+longitude+'° '+(east?'E':'W')+'?',result,v=>(v+(east?-1:1)*(longitude-origin)/15+24)%24===hour,'Allow one hour per 15° of longitude. Add when moving east and subtract when moving west.');
 break}
 case 'Chemistry / Atomic structure':{
 const p=3+i,n=p+c,charge=tier===3?2:1;
 if(!tier)add('An atom has atomic number '+p+'. How many protons does it have?',p,v=>v===p,'The atomic number is the proton count.');
 if(tier===1)add('A nucleus has '+p+' protons and '+n+' neutrons. Find the mass number.',p+n,v=>v-p===n,'Count all protons and neutrons.');
 if(tier===2)add('A neutral atom has mass number '+(p+n)+' and '+p+' electrons. Find the neutron count.',n,v=>v+p===p+n,'A neutral atom has equal numbers of electrons and protons. Subtract that number from the mass number.');
 if(tier===3)add('An ion of charge 2+ has '+(p-charge)+' electrons and mass number '+(p+n)+'. Find the neutron count.',n,v=>p+n-v-charge===p-charge,'The proton count exceeds the electron count by two. Subtract the protons from the mass number.');
 break}
 case 'Music / Note values':
 add('How many quavers have the same total duration as '+a+' crotchets'+(tier?' and '+b+' minims':'')+(tier>1?' plus one semibreve':'')+(tier>2?' and four semiquavers':'')+'?',2*a+(tier?4*b:0)+(tier>1?8:0)+(tier>2?2:0),v=>v/2===a+(tier?2*b:0)+(tier>1?4:0)+(tier>2?1:0),'A crotchet equals two quavers, a minim four, a semibreve eight and a semiquaver half a quaver.');
 break;
 case 'Further Mathematics / Sets':{
 const both=b,onlyA=a,onlyB=c+2,total=both+onlyA+onlyB;
 if(!tier)add('Two disjoint sets have '+a+' and '+b+' elements. Find the size of their union.',a+b,v=>v-b===a,'Disjoint sets have no common elements. Add their sizes.');
 if(tier===1)add('Sets A and B contain '+(a+b)+' and '+(onlyB+b)+' elements. They share '+b+'. Find the union size.',total,v=>v+b===a+b+onlyB+b,'Subtract the intersection once from the sum.');
 if(tier===2)add('Of '+total+' pupils, '+(a+b)+' take art, '+(onlyB+b)+' take music and every pupil takes at least one. How many take both?',b,v=>total+v===a+b+onlyB+b,'Subtract the class total from the two enrolments added together.');
 if(tier===3)add('Of '+(total+4)+' pupils, four play neither sport, '+(a+b)+' play tennis and '+(onlyB+b)+' play football. How many play exactly one sport?',a+onlyB,v=>2*total-v===a+b+onlyB+b,'Subtract four from the class size to find the union. Subtract the intersection from that union.');
 break}
 case 'Data Processing / Storage units':{
 const factor=[8,1000,8000,8000000][tier];
 add('How many '+(tier===1?'bytes':'bits')+' are in '+a+' '+['bytes','kilobytes','kilobytes','megabytes'][tier]+' using decimal SI prefixes?',a*factor,v=>v/factor===a,'Each unit in this question contains '+factor+' requested units. Multiply by '+a+'.');
 break}
 case 'Marketing / Digital metrics':
 add('A campaign records '+(100*b)+' impressions and '+(a*b)+' clicks.'+(tier>1?' Each click costs ₦'+c+'.':'')+' Find '+['the number of impressions without a click if each impression gets at most one click','the click-through rate as a percentage','the total spend in naira','the cost in naira per 100 impressions'][tier]+'.',[b*(100-a),a,c*a*b,c*a][tier],v=>[v+a*b===100*b,v*b===a*b,v/c===a*b,v*b===a*b*c][tier],['Subtract clicks from impressions.','Divide clicks by impressions and multiply by 100.','Multiply clicks by cost per click.','Divide total spend by the number of groups of 100 impressions.'][tier]);
 break;
 }
 }
 return rows
}
