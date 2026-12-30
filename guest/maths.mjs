import assert from 'node:assert/strict';

// Generate from an integer solution, then verify it against the givens.
// Keep units in the prompt so distractors are comparable.
export function mathsCases(topic,tier){
 return Array.from({length:32},(_,i)=>{
 const n=5+i+tier*9,b=2+i%5,a=2+tier,k=n+b,h=tier>=2;
 function item(prompt,key,check,reason,...errors){
 assert(Number.isSafeInteger(key)&&check(key),prompt);
 const wrong=[...new Set([...errors,key+b,key-b,key+1,key-1,key+2,key+3])]
 .filter(x=>Number.isSafeInteger(x)&&x!==key&&(key<0||x>=0));
 assert(wrong.length>=3);
 return [prompt,String(key),...wrong.slice(0,3).map(String),reason+' Answer: '+key+'.']
 }
 switch(topic){
 case 'Whole numbers':return item('A school receives '+n+' boxes of '+10*a+' pencils and '+b+' loose pencils.'+(h?' After giving each of '+a+' classes 10 pencils, how many pencils remain?':' How many pencils arrive?'),n*10*a+b-(h?10*a:0),x=>x+(h?10*a:0)===n*10*a+b,'Multiply boxes by pencils per box, add loose pencils'+(h?' and subtract '+a*10+' given out.':'.'),n*10*a,n*10*a-b,n*10+b);
 case 'Factors and multiples':return item('Two buses leave a park together. One leaves every '+2*n+' minutes and the other every '+3*n+' minutes. How many minutes pass before they next leave together'+(h?' if a third bus also leaves every '+4*n+' minutes and all three must leave together':'')+'?',n*(h?12:6),x=>x%(2*n)===0&&x%(3*n)===0&&(!h||x%(4*n)===0),'The first shared departure is the LCM. Factor out '+n+' and find the LCM of '+(h?'2, 3 and 4.':'2 and 3.'),5*n,3*n,6*n,9*n);
 case 'Rounding':{
 const m=h?100:10,x=m*n+(i%2?Math.ceil(m*.6):-Math.ceil(m*.7)),y=Math.round(x/m)*m;
 return item('A stadium reports '+x+' spectators. Round this attendance to the nearest '+m+'.',y,v=>Math.abs(v-x)<m/2&&v%m===0,'Compare the two neighbouring multiples of '+m+' and choose the closer one.',y-m,y+m,x)}
 case 'Binary numbers':{
 const r=h?n+b:n;
 return item('A counter displays '+n.toString(2)+' in base two. '+(h?'It then advances by '+b+' units. ':'')+'What is its final reading in base ten?',r,v=>(v-(h?b:0)).toString(2)===n.toString(2),'Add the place values of the 1 digits to get '+n+(h?', then add '+b+'.':'.'),n,n*2,n-b)}
 case 'Simple equations':return item('A pupil had some exercise books, bought '+b+' more'+(h?' and gave away '+a+' books':'')+'. She now has '+(n+b-(h?a:0))+' books. How many did she start with?',n,v=>v+b-(h?a:0)===n+b-(h?a:0),'Reverse the transactions. '+(h?'Add back the gifts and ':'')+'Subtract the purchase.',n+2*b,n+b,n-a);
 case 'Rectangle area':return item('A rectangular garden is '+n+' m long and '+b+' m wide.'+(h?' A strip 2 m long across its full width is paved. What area remains unpaved in square metres?':' What is its area in square metres?'),(n-(h?2:0))*b,v=>v/b+(h?2:0)===n,'Multiply the usable length by the width.',n*b,2*(n+b),n*b-2,n+b);
 case 'Profit':{
 const fees=h?b*10:0;
 return item('A trader buys '+n+' oranges at ₦'+10*a+' each and sells them at ₦'+(10*a+b*5)+' each.'+(h?' Transport costs ₦'+fees+'.':'')+' Find the net profit in naira.',n*b*5-fees,v=>v+fees+10*a*n===(10*a+b*5)*n,'The margin per orange is ₦'+5*b+'. Multiply by '+n+(h?' and deduct transport.':'.'),n*b*5,n*10*a,n*(10*a+b*5),5*b)}
 case 'Directed numbers':return item('A diver is '+n+' m below sea level and rises '+b+' m'+(h?' before descending a further '+a+' m':'')+'. Taking sea level as zero, find the signed height in metres.',-n+b-(h?a:0),v=>v+n+(h?a:0)===b,'Start at −'+n+'. Add the rise'+(h?' and subtract the descent.':'.'),n-b,-n-b,n+b);
 case 'Linear equations':return item('A taxi charges ₦'+100*b+' plus ₦'+50*a+' per kilometre. '+(h?'After a ₦100 discount the bill is ':'The bill is ')+'₦'+(100*b+50*a*n-(h?100:0))+'. How many kilometres were travelled?',n,v=>50*a*v===50*a*n,(h?'Restore the ₦100 discount. ':'')+'Subtract the fixed charge and divide by '+50*a+'.',n+b,n+a,n-2);
 case 'Scale drawings':return item('On a map, 1 cm represents '+b+' km. A route measures '+n+' cm.'+(h?' A driver makes a return trip along it. Find the total distance in km.':' Find the actual distance in km.'),n*b*(h?2:1),v=>v/b/(h?2:1)===n,'Multiply centimetres by '+b+(h?' and double the one-way distance.':'.'),n*b,n+b,2*n,n*b*2);
 case 'Polygon angles':return h?item('The interior angles of a polygonal fence add up to '+(n-2)*180+'°. How many sides does it have?',n,v=>(v-2)*180===(n-2)*180,'Divide by 180 and add two.',n-2,n-1,n+2):item('A floor tile has '+n+' straight sides. Find the sum of its interior angles in degrees.',(n-2)*180,v=>v/180+2===n,'Divide the polygon into '+(n-2)+' triangles of 180° each.',n*180,(n-1)*180,360);
 case 'Mean':return h?item('A learner needs a mean of '+n+' over four tests. The first three marks are '+(n-b)+', '+n+' and '+(n-2)+'. What mark is needed on the fourth?',n+b+2,v=>v+3*n-b-2===4*n,'Subtract the sum of the first three scores from '+4*n+'.',n,n-b,n+b):item('Three vendors sell '+(n-b)+', '+n+' and '+(n+b+3)+' loaves. Find the mean number sold.',n+1,v=>v*3===3*n+3,'Divide the total '+(3*n+3)+' by three.',n,n+b,3*n+3);
 case 'Binary addition':return item('Two counters record '+n.toString(2)+' and '+b.toString(2)+' in binary.'+(h?' A third counter records 11 in binary.':'')+' Find their sum in decimal.',n+b+(h?3:0),v=>(v-b-(h?3:0)).toString(2)===n.toString(2),'The decimal readings are '+n+' and '+b+(h?' and 3.':'.'),n+b,n-b,n+b+11);
 case 'Direct variation':return item('At a constant rate a tap fills '+a*b+' litres in '+a+' minutes. How many '+(h?'minutes will it take to fill '+n*b+' litres?':'litres flow in '+n+' minutes?'),h?n:n*b,v=>h?v*b===n*b:v/n===b,'The rate is '+b+' litres per minute. '+(h?'Divide the volume by this rate.':'Multiply by the time.'),n*b,n+a,n*b*a);
 case 'Simultaneous equations':return item('A school sold '+(n+b)+' tickets. Adult tickets cost ₦'+a*100+' and student tickets ₦100. Receipts were ₦'+(n*a+b)*100+'. How many '+(h?'student':'adult')+' tickets were sold?',h?b:n,v=>h?(n+b-v)*a+v===n*a+b:v*a+n+b-v===n*a+b,'Charging student price for all gives ₦'+(n+b)*100+'. Divide the excess by ₦'+(a-1)*100+' to find '+n+' adults.'+(h?' Subtract from total tickets.':''),n,b,n+b,n-b);
 case 'Triangle area':return item('A triangular plot has base '+2*b+' m and '+(h?'area '+n*b+' m². Find its perpendicular height in metres.':'height '+n+' m. Find its area in square metres.'),h?n:n*b,v=>h?v*b===n*b:v*2===n*2*b,'Area equals half the base times the perpendicular height.'+(h?' Divide the area by '+b+'.':''),n*b,n,2*n*b,2*n);
 case 'Pie charts':return item('A survey covers 120 pupils. '+(h?'The football sector covers '+3*n+'°. How many pupils chose football?':n+' chose football. Find the sector angle in degrees.'),h?n:3*n,v=>h?v*3===3*n:v/3===n,'Each pupil accounts for 360° ÷ 120 = 3°.',n,3*n,n*2,120-n);
 case 'Modular arithmetic':return item('A market meets every seven days. Today is day 0 in the cycle. What is the day number (0 to 6) after '+n+(h?' weeks and '+k:'')+' days?',(h?k:n)%7,v=>((h?n*7+k:n)-v)%7===0,'Whole weeks leave the day unchanged. Divide the remaining days by seven and take the remainder.',((h?k:n)+1)%7,((h?k:n)+6)%7,((h?k:n)+2)%7);
 case 'Indices':return item('A software archive contains 2^'+n+' files in each of 2^'+b+' folders.'+(h?' The files are split evenly between four drives.':'')+' If '+(h?'one drive':'the archive')+' holds 2^x files, find x.',n+b-(h?2:0),v=>2**v*(h?4:1)===2**n*2**b,'Add the indices for multiplication.'+(h?' Subtract 2 because four is 2².':''),n+b,n-b,n*b,n+b-4);
 case 'Trigonometric ratios':return item('A straight ramp makes an angle of 30° with level ground. '+(h?'It rises '+n+' m vertically. Find its length in metres.':'It is '+2*n+' m long. Find the vertical rise in metres.'),h?2*n:n,v=>h?v/2===n:v*2===2*n,'Vertical rise divided by length is sin 30° = ½.',n,2*n,3*n,4*n);
 case 'Triangle angles':return item('A triangular frame has '+(h?'an exterior angle of '+(n+70)+'° and one opposite interior angle of 70°. Find the other opposite interior angle':'two interior angles of '+n+'° and 70°. Find the third angle')+' in degrees.',h?n:110-n,v=>h?v+70===n+70:v+n+70===180,h?'The exterior angle equals the sum of the two opposite interior angles.':'Subtract the known angles from 180°.',n+70,110-n,180-n);
 case 'Sector area':return item('A sprinkler waters a '+(h?'180':'90')+'° sector of radius '+2*n+' m. Express the area as kπ m². Find k.',n*n*(h?2:1),v=>v*(h?2:4)===(2*n)**2,'Multiply the squared radius by the angle divided by 360°.',n*n,4*n*n,2*n,2*n*n);
 case 'Volume':{
 const side=3+Math.floor(i/8)+tier;
 const depth=h?2*n:n;
 switch(i%8){
 case 0:return item(`A cylindrical drum has internal ${h?'diameter 14':'radius 7'} cm and height ${n} cm. Use π = 22/7. Find its capacity in cm³.`,154*n,v=>v*7===22*49*n,'The radius is 7 cm. Multiply π × 7² by the height.',44*n,22*n,616*n);
 case 1:return item(`A solid metal cube of side ${side*(h?3:2)} cm is melted into cubes of side ${side} cm without waste. How many small cubes can be made from ${n} large cubes?`,n*(h?27:8),v=>v*side**3===n*(side*(h?3:2))**3,'Divide total metal volume by one small cube’s volume. Cube the ratio of side lengths, then multiply by the number of large cubes.',n*(h?3:2),n*(h?9:4),n*6);
 case 2:return item(`${h?'Six identical stones are':'A stone is'} submerged in a measuring jar. The reading rises from ${n*10} mL to ${n*10+side*12} mL. ${h?'Find the volume of one stone':'Find the volume of the stone'} in cm³.`,side*(h?2:12),v=>n*10+v*(h?6:1)===n*10+side*12,'Subtract the initial reading from the final reading. One mL equals one cm³.'+(h?' Divide by six.':''),n*10,side*6,side*24);
 case 3:return item(`A cone has a base area of ${3*side} cm² and vertical height ${n} cm. Find the volume of ${h?'four such cones':'this cone'} in cm³.`,side*n*(h?4:1),v=>3*v===3*side*n*(h?4:1),'Multiply base area by perpendicular height and divide by three for each cone.',3*side*n,side*n,12*side*n);
 case 4:return item(`A triangular drainage channel has a cross-section of base 4 m and depth ${side} m. It runs for ${depth} m. How many cubic metres of water does it hold when ${h?'filled to half its capacity':'full'}?`,2*side*n,v=>v*(h?2:1)===4*side*depth/2,'Multiply the triangular area (½ × base × depth) by the length.'+(h?' Halve that volume.':''),4*side*depth,side*n,2*side);
 case 5:return item(`A dairy has ${n} litres of milk. ${h?'It reserves one litre. ':''}How many 250 mL bottles can it fill with the ${h?'remaining ':''}milk?`,4*(n-(h?1:0)),v=>v*250+(h?1000:0)===1000*n,'Each available litre fills four 250 mL bottles.',4*n,2*n,5*n,n);
 case 6:return item(`A pyramid has a square base of side ${side} m and volume ${side**2*n} m³. Find its vertical height in metres.`,3*n,v=>side**2*v===3*side**2*n,'Triple the volume and divide by the square of the base side.',n,n*side,2*n);
 case 7:return item(`A spherical bead has ${h?'diameter '+6*side:'radius '+3*side} mm. Its volume is kπ mm³. Find k.`,36*side**3,v=>3*v===4*(3*side)**3,'For a sphere, divide four times the cube of the radius by three to obtain k.',27*side**3,36*side**2,108*side**3);
 }
 }

 case 'Arithmetic sequences':return item('A hall has '+n+' seats in row one and '+b+' more seats in each successive row. '+(h?'Which row has '+(n+(4+i%9)*b)+' seats?':'How many seats are in row five?'),h?5+i%9:n+4*b,v=>h?n+(v-1)*b===n+(4+i%9)*b:v-n===4*b,'The increase over row one equals the row number minus one times '+b+'.',n+5*b,7,9,n+b);
 case 'Geometric sequences':return item('A design starts with '+n+' dots at stage one. Each new stage has '+a+' times as many dots. How many dots appear at stage '+(h?4:3)+'?',n*a**(h?3:2),v=>v/n===a**(h?3:2),'Multiply the first term by '+a+' once for each transition.',n*a,n+a,n*a**(h?2:3));
 case 'Gradient':return item('A road rises '+n*b+' m over a horizontal distance of '+b*100+' m.'+(h?' How many metres would it rise over 300 horizontal metres at the same gradient?':' Express the gradient as a percentage.'),h?3*n:n,v=>v*b*100===n*b*(h?300:100),'Divide rise by horizontal distance, then multiply by '+(h?300:100)+'.',n,3*n,n*b,n+b);
 case 'Circle theorems':return item('A circular track has two points A and B. '+(h?'The minor arc AB subtends '+2*n+'° at the centre. What angle does it subtend at a point on the major arc?':'The minor arc AB subtends '+n+'° at a point on the major arc. What angle does it subtend at the centre?')+' Give degrees.',h?n:n*2,v=>h?2*v===2*n:v/2===n,'The central angle is twice the angle at the circumference on the same arc.',n,2*n,180-n,90-n);
 case 'Probability':return item('A bag contains '+n+' red beads and '+(100-n)+' blue beads. One is chosen at random. Find the percentage probability of choosing '+(h?'a bead that is not red.':'a red bead.'),h?100-n:n,v=>h?v+n===100:v===n,'There are 100 beads so the required count equals the percentage.',n,100-n,50,100);
 case 'Determinants':return item('A transformation has matrix [['+n+', '+b+'], [1, '+a+']]. Find the area of the image of a rectangle of area '+(h?3:1)+' square units.',(n*a-b)*(h?3:1),v=>v/(h?3:1)+b===n*a,'The area scale factor is the absolute determinant, '+n+' × '+a+' − '+b+'. Multiply by the original area.',n*a+b,n*a-b,n*a,3*(n*a+b));
 case 'Sphere area':return item('A spherical tank has '+(h?'diameter '+2*n:'radius '+n)+' m. Its outer area is kπ m². Find k.',4*n*n,v=>v===(2*n)**2,'The radius is '+n+' m. Use 4πr².',n*n,2*n*n,16*n*n);
 case 'Differentiation':return item('A cart’s displacement in metres after t seconds is '+n+'t² + '+b+'t'+(h?' + 12':'')+'. Find its instantaneous speed in m/s at t = '+a+'.',2*n*a+b,v=>v-b===2*n*a,'Differentiate displacement to get '+2*n+'t + '+b+' and substitute t = '+a+'.',n*a*a+b*a,2*n*a,n*a+b);
 case 'Integration':return item('Water flows into a tank at '+2*n+'t litres per minute at time t minutes. Find the volume added between t = '+(h?1:0)+' and t = '+a+' minutes.',n*(a*a-(h?1:0)),v=>v+(h?n:0)===n*a*a,'The integral is '+n+'t². Subtract its value at the lower limit from its value at the upper limit.',n*a*a,2*n*a,n*a);
 default:throw Error(topic)
 }
 })
}
