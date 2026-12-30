import {curriculum,grades,available,mixCards} from './curriculum.js';

const levelsOfPlay=['Beginner','Intermediate','Advanced','Expert'];
const maths={
 JSS1:['Whole numbers|Factors and multiples','Rounding|Binary numbers','Simple equations|Rectangle area'],
 JSS2:['Profit|Directed numbers','Linear equations|Scale drawings','Polygon angles|Mean'],
 JSS3:['Binary addition|Direct variation','Simultaneous equations|Triangle area','Mean|Pie charts'],
 SS1:['Modular arithmetic|Indices','Trigonometric ratios|Triangle angles','Sector area|Volume'],
 SS2:['Arithmetic sequences|Geometric sequences','Gradient|Circle theorems','Probability|Mean'],
 SS3:['Determinants|Sphere area','Differentiation|Integration','Arithmetic sequences|Gradient|Sector area']
};
export function calculate(topic,x,tier){
 const a=tier+2,b=x%5+2,n=x+2+tier*9;
 const task={
 'Whole numbers':()=>[n*10+b,'Write '+n+' tens and '+b+' units as a number.','Multiply tens by 10 and add the units.'],
 'Factors and multiples':()=>[n*6,'Find the LCM of '+n*2+' and '+n*3+'.','The common factor is '+n+'. Multiply it by 2 × 3.'],
 'Rounding':()=>[n*10,'Round '+(n*10+(x%2?3:-4))+' to the nearest ten.','Choose the nearest multiple of ten.'],
 'Binary numbers':()=>[n,'Convert '+n.toString(2)+' from binary to decimal.','Add the place values of the 1s, counting 1, 2, 4, 8, … from the right.'],
 'Simple equations':()=>[n,'Solve x + '+b+' = '+(n+b)+'.','Subtract '+b+' from both sides.'],
 'Rectangle area':()=>[n*a,'Find the area in cm² of a '+n+' cm by '+a+' cm rectangle.','Area = length × width.'],
 'Profit':()=>[n*10,'A trader pays ₦'+100*b+' and sells for ₦'+(100*b+n*10)+'. Find the profit in naira.','Subtract cost from selling price.'],
 'Directed numbers':()=>[b-n,'Evaluate −'+n+' + '+b+'.','Move '+b+' places right from −'+n+'.'],
 'Linear equations':()=>[n,'Solve '+a+'x − '+b+' = '+(a*n-b)+'.','Add '+b+' and divide by '+a+'.'],
 'Scale drawings':()=>[n*b,'On a map 1 cm represents '+b+' km. How many km does '+n+' cm represent?','Multiply map length by kilometres per cm.'],
 'Polygon angles':()=>[180*(n-2),'Find the interior angle sum in degrees for a polygon with '+n+' sides.','Multiply the number of sides minus two by 180°.'],
 'Mean':()=>[n,'Find the mean of '+[n-b,n+1,n+b-1].join(', ')+'.','Divide the sum '+n*3+' by 3.'],
 'Binary addition':()=>[n+b,'Add binary '+n.toString(2)+' and '+b.toString(2)+'. Give your answer in decimal.','In decimal these are '+n+' and '+b+'.'],
 'Direct variation':()=>[n*b,'y varies directly as x. At x = 2, y = '+2*b+'. Find y at x = '+n+'.','The ratio y/x is '+b+'.'],
 'Simultaneous equations':()=>[n,'Find x if x + y = '+(n+b)+' and x − y = '+(n-b)+'.','Add the equations and halve the result.'],
 'Triangle area':()=>[n*b,'A triangle has base '+2*b+' cm and perpendicular height '+n+' cm. Find its area in cm².','Halve the product of base and height.'],
 'Pie charts':()=>[n*3,'In a survey of 120 pupils, '+n+' choose art. Find their pie chart angle in degrees.','Each pupil represents 360° ÷ 120 = 3°.'],
 'Modular arithmetic':()=>[n%7,'Find the least non-negative residue of '+n+' modulo 7.','Take the remainder after division by 7.'],
 'Indices':()=>[n+b,'If 2^'+n+' × 2^'+b+' = 2^k, find k.','Add indices for products of powers with equal bases.'],
 'Trigonometric ratios':()=>[n,'A right triangle has hypotenuse '+2*n+' cm. Find the length in cm opposite 30°.','Multiply the hypotenuse by sin 30° = ½.'],
 'Triangle angles':()=>[180-n-50,'Two angles of a triangle are '+n+'° and 50°. Find the third in degrees.','Subtract both known angles from 180°.'],
 'Sector area':()=>[n*n,'A sector has radius '+2*n+' cm and angle 90°. Find its area in multiples of π cm².','A quarter circle has area πr²/4.'],
 'Volume':()=>[a*b*n,'Find the volume in cm³ of a cuboid measuring '+[a,b,n].join(' × ')+' cm.','Multiply all three dimensions.'],
 'Arithmetic sequences':()=>[n+4*b,'Find the fifth term of the arithmetic sequence '+n+', '+(n+b)+', …','Add four common differences of '+b+' to the first term.'],
 'Geometric sequences':()=>[n*a*a,'Find the third term of a geometric sequence starting at '+n+' with ratio '+a+'.','Multiply the first term by the ratio twice.'],
 'Gradient':()=>[n,'Find the gradient between (1, '+b+') and (3, '+(b+n*2)+').','Divide the change in y by 2.'],
 'Circle theorems':()=>[2*n,'An angle at the circumference is '+n+'°. Find the central angle in degrees on the same arc.','The central angle is twice the inscribed angle.'],
 'Probability':()=>[n,'A bag contains '+n+' blue and '+(100-n)+' red beads. Find the percentage chance of drawing blue at random.','There are 100 equally likely beads. Count the blue ones.'],
 'Determinants':()=>[n*a-b,'Find the determinant of [['+n+', '+b+'], [1, '+a+']].','Use ad − bc.'],
 'Sphere area':()=>[4*n*n,'A sphere has radius '+n+' cm. Find its surface area in multiples of π cm².','Use 4πr².'],
 'Differentiation':()=>[2*n*a+b,'Find the derivative of '+n+'x² + '+b+'x at x = '+a+'.','Evaluate 2 × '+n+'x + '+b+' at the given x.'],
 'Integration':()=>[n*a*a,'Integrate '+2*n+'x from 0 to '+a+'.','Evaluate '+n+'x² at the upper limit and subtract its value at zero.']
 }[topic]();
 const [value,prompt,why]=task;
 const final=tier===3?a*value-b:tier===2?value+b:value;
 const extra=tier===3?' Call the result k. Report '+a+'k − '+b+'.':tier===2?' Add '+b+' to the result.':'';
 return card(prompt+extra,[final,final+1,final-1,extra&&value!==final&&Math.abs(value-final)>1?value:final+b].map(String),why+' Result: '+value+'.'+(extra?extra+' Answer: '+final+'.':''))
}
function card(prompt,answers,reason){
 const correct=answers[0],choices=mixCards(answers);
 return [prompt,...choices,choices.indexOf(correct),reason]
}
// One row per class, in term order. Each entry pairs a concept with a distinguishing clue.
const units={};
function scheme(subject,first,rows){
 rows.trim().split('\n').forEach((line,i)=>{
 const grade=grades[first+Math.floor(i/3)];
 const [topic,...data]=line.split('|');
 const pairs=data.map(s=>s.split(':'));
 if(pairs.length<4||pairs.some(p=>p.length!==2))throw Error(topic);
 (units[subject]??={})[grade]??=[];
 units[subject][grade].push({topic,pairs})
 })
}
scheme('Basic Science',0,`
Living things|Growth:permanent increase in size|Reproduction:producing offspring|Nutrition:obtaining food|Sensitivity:responding to stimuli|Excretion:removing metabolic waste
Pollution|Air pollution:vehicle fumes in the atmosphere|Water pollution:oil spilling into a river|Noise pollution:loud speakers disturbing neighbours|Land pollution:dumping plastic on farmland
Forces|Gravity:pull towards Earth|Friction:resistance between sliding surfaces|Tension:pull in a stretched rope|Upthrust:upward force from water
Adaptation|Gills:oxygen uptake in fish|Webbed feet:paddling in ducks|Spines:modified cactus leaves|Camouflage:blending with surroundings
Energy transfers|Kinetic:energy of a moving bicycle|Potential:energy stored by lifting a load|Chemical:energy stored in food|Sound:energy carried by audible vibrations
Thermal energy|Conduction:heat moving along a metal spoon|Convection:transfer by circulating fluid|Radiation:heat reaching Earth from the Sun|Insulation:slowing heat transfer
Environmental hazards|Erosion:topsoil carried away|Flooding:water covering normally dry land|Deforestation:large-scale clearing of trees|Desertification:degradation of dry land into desert-like conditions
Light and sound|Reflection:light bouncing off a mirror|Refraction:light changing direction as it enters glass at an angle|Echo:reflected sound heard again|Pitch:how high a note sounds
Simple machines|Lever:crowbar pivoting on a support|Pulley:grooved wheel carrying a rope|Inclined plane:ramp into a truck|Wedge:cutting edge of an axe`)
scheme('Biology',3,`
Cell structure|Nucleus:houses most DNA in a plant cell|Ribosome:site of protein synthesis|Mitochondrion:site of most aerobic ATP production|Chloroplast:site of photosynthesis|Cell membrane:controls entry and exit of substances
Ecology|Population:all members of one species in an area|Community:all populations living together|Habitat:where an organism lives|Niche:role of a species in its community|Ecosystem:community interacting with its physical environment
Habitats|Estuary:river water mixes with seawater|Savanna:grassland with scattered trees|Rainforest:dense trees and high rainfall year-round|Desert:very low precipitation
Respiratory system|Alveoli:tiny air sacs for gas exchange|Trachea:windpipe supported by cartilage rings|Diaphragm:muscular sheet below the lungs|Bronchi:two main branches of the windpipe
Support and movement|Tendon:joins muscle to bone|Ligament:joins bone to bone|Cartilage:cushions bone ends in a joint|Synovial fluid:lubricates movable joints
Circulation|Artery:carries blood away from the heart|Vein:returns blood to the heart|Capillary:thin vessel for substance exchange|Platelet:cell fragment involved in clotting
Homeostasis|Insulin:hormone that lowers blood glucose|Glucagon:hormone that raises blood glucose|Nephron:functional unit of the kidney|Hypothalamus:brain region regulating body temperature
Inheritance|Allele:alternative form of a gene|Genotype:genetic constitution|Phenotype:observable characteristics|Homozygous:having identical alleles at a locus
Evolution revision|Mutation:change in a DNA sequence|Natural selection:unequal reproductive success due to inherited traits|Speciation:formation of new species|Fossil:preserved evidence of past life`)
scheme('English Language',0,`
Parts of speech|Noun:school in “The school opens”|Verb:runs in “She runs daily”|Adjective:blue in “a blue bag”|Adverb:softly in “He spoke softly”|Pronoun:they in “They won”
Sentence purpose|Statement:We study at noon.|Question:When do we study?|Command:Close the door.|Exclamation:What a wonderful day!
Vocabulary|Synonym:a word with a similar meaning|Antonym:a word with an opposite meaning|Homophone:a word sounding like another with a different meaning|Prefix:an element added before a root
Verb forms|Present continuous:She is dancing.|Simple past:She danced.|Present perfect:She has danced.|Past continuous:She was dancing.
Reported speech|She said she was tired.:Report “I am tired” with backshift.|He asked if I agreed.:Report his question “Do you agree?”|She told us to wait.:Report her command “Wait!”|He said he would go.:Report “I will go” with backshift.
Conjunctions|Because:links a reason to a result|Although:introduces a concession|Unless:means “except if”|Before:places an event earlier than another
Phrases|Noun phrase:the tall girl|Prepositional phrase:under the table|Adjective phrase:very happy|Adverb phrase:quite slowly
Letter writing|Salutation:Dear Sir,|Complimentary close:Yours faithfully,|Address:12 School Road, Enugu|Date:15 May 2025
Word formation|Prefix:un- in unhappy|Suffix:-ness in kindness|Compound:classroom formed from class and room|Clipping:exam shortened from examination
Noun classes|Abstract:honesty|Collective:flock|Proper:Kaduna|Material:gold
Tense and aspect|Past perfect:They had left.|Future perfect:They will have left.|Present perfect continuous:They have been reading.|Past perfect continuous:They had been reading.
Voice and mood|Passive voice:The ball was kicked by Ada.|Active voice:Ada kicked the ball.|Imperative mood:Kick the ball.|Subjunctive mood:I insist that he be present.
Plural forms|Children:plural of child|Criteria:plural of criterion|Analyses:plural of analysis|Phenomena:plural of phenomenon
Punctuation|Apostrophe:marks omitted letters in contractions|Semicolon:joins related independent clauses without a conjunction|Colon:introduces a list after a complete clause|Quotation marks:enclose direct speech
Sentence structure|Simple:Ada sang.|Compound:Ada sang and Ben danced.|Complex:When Ada sang, Ben danced.|Compound-complex:When Ada sang, Ben danced and Tola clapped.
Summary skills|Paraphrase:restate an idea in new words|Inference:conclusion drawn from clues|Main idea:central point of a paragraph|Redundancy:unnecessary repetition
Register|Law:affidavit|Medicine:diagnosis|Banking:overdraft|Journalism:editorial
Concord revision|Is:Neither of the boys ___ here now. (be)|Have:The players ___ already arrived.|Does:Which one ___ she prefer? (do)|Were:The girls ___ waiting yesterday. (be)`)
scheme('Chemistry',3,`
Atomic structure|Proton:positively charged nuclear particle|Electron:negatively charged atomic particle|Neutron:neutral nuclear particle|Isotopes:atoms of one element with different neutron counts
Separation techniques|Filtration:remove sand from water with a porous barrier|Distillation:collect pure water from brine using condensation|Chromatography:separate ink pigments on paper|Sieving:sort solids by particle size
Carbon compounds|Diamond:hard tetrahedral carbon lattice|Graphite:conducting carbon with sliding layers|Carbon dioxide:gas that turns limewater milky|Methane:simplest alkane
Periodic groups|Alkali metal:sodium|Halogen:chlorine|Noble gas:argon|Alkaline earth metal:magnesium
Redox and electrolysis|Oxidation:loss of electrons|Reduction:gain of electrons|Anode:electrode where oxidation occurs|Cathode:electrode where reduction occurs
Chemical reactions|Exothermic:releases heat|Endothermic:absorbs heat|Catalyst:speeds reaction without net consumption|Dynamic equilibrium:forward and reverse rates equal
Organic chemistry|Ester:product formed alongside water from an alcohol and carboxylic acid|Polymer:large molecule made of repeating units|Amino acid:building block of proteins|Soap:sodium salt of a long-chain fatty acid
Petroleum|Cracking:breaks long hydrocarbons into shorter molecules|Fractional distillation:separates crude oil by boiling ranges|Bitumen:heavy residue used on roads|Kerosene:fraction commonly used for jet fuel
Bonding revision|Ionic:attraction between oppositely charged ions|Covalent:shared electron pair between atoms|Metallic:positive ions surrounded by delocalised electrons|Hydrogen bonding:attraction between neighbouring water molecules involving hydrogen`)
scheme('Physics',3,`
Motion|Speed:distance per unit time|Velocity:displacement per unit time|Acceleration:change of velocity per unit time|Displacement:directed change of position
Work and power|Joule:SI unit of work|Watt:SI unit of power|Newton:SI unit of force|Metre:SI unit of displacement
Fields|Gravity:attraction between masses|Electric field:force per unit positive test charge|Magnetic field:region where a compass needle can be deflected by a current|Weight:gravitational force on a body
Newtonian mechanics|Inertia:resistance to a change in velocity|Momentum:mass times velocity|Impulse:change in momentum|Resultant force:rate of change of momentum
Changes of state|Fusion:solid to liquid|Condensation:vapour to liquid|Sublimation:solid directly to gas|Vaporisation:liquid to vapour
Lenses|Convex lens:converges parallel light in air|Concave lens:diverges parallel light in air|Focal length:distance from optical centre to principal focus|Dioptre:unit of lens power
Electronics|Diode:allows current mainly one way|Transistor:semiconductor used to amplify signals|Capacitor:stores charge on separated plates|Resistor:limits current by resistance
Electric fields|Coulomb:unit of electric charge|Volt:unit of potential difference|Farad:unit of capacitance|Ampere:unit of electric current
Induction revision|Transformer:changes alternating voltage using coupled coils|Generator:turns mechanical energy into electrical energy|Motor:turns electrical energy into mechanical energy|Weber:SI unit of magnetic flux`)
scheme('Economics',3,`
Basic concepts|Scarcity:limited resources relative to wants|Opportunity cost:next best alternative forgone|Scale of preference:wants ranked by priority|Choice:selecting among alternatives
Production|Land:natural resources|Labour:human effort|Capital:produced means of production|Entrepreneur:organises resources and bears risk
Nigerian economy|Primary sector:cocoa farming|Secondary sector:manufacturing textiles|Tertiary sector:banking services|Crude oil:raw material refined into petrol
Demand and supply|Shortage:quantity demanded exceeds quantity supplied|Surplus:quantity supplied exceeds quantity demanded|Equilibrium:quantity supplied equals quantity demanded|Elastic demand:quantity demanded changes proportionately more than price
Costs|Fixed cost:unchanged as output varies in the short run|Variable cost:changes with production volume|Average cost:total cost divided by output|Marginal cost:additional cost of one more unit
Public finance|Inflation:sustained rise in general price level|Deflation:sustained fall in general price level|Fiscal policy:government spending and taxation decisions|Monetary policy:central bank action on money and credit
Economic development|Human capital:skills and knowledge of workers|Industrialisation:expansion of manufacturing activity|Diversification:reducing dependence on a single economic sector|Productivity:output per unit of input
International trade|Tariff:tax on imports|Quota:limit on quantity imported|Balance of trade:goods exports minus goods imports in value|Exchange rate:price of one currency in another
Market structure revision|Monopoly:one seller|Oligopoly:few dominant firms|Monopsony:single buyer|Perfect competition:many price-taking firms selling identical products`)
scheme('Government',3,`
Political authority|Legitimacy:acceptance of a government's right to rule|Sovereignty:supreme authority of a state|Democracy:rule by the people|Power:ability to influence behaviour
Systems of government|Federal:constitutional division of power between central and regional governments|Unitary:ultimate authority rests with central government|Confederal:union of sovereign member states with a weak centre|Monarchy:head of state is a king or queen
Separation of powers|Legislature:makes laws|Executive:implements laws|Judiciary:interprets laws|Checks and balances:branches limit one another
Elections|Franchise:right to vote|Ballot:method used to record a vote|Constituency:area represented by an elected member|By-election:poll to fill a vacancy between general elections
Nigerian constitutions|Clifford:1922 constitution|Richards:1946 constitution|Macpherson:1951 constitution|Lyttelton:1954 constitution
Political parties|Manifesto:party policy promises|Primary:party vote to choose a candidate|Coalition:parties working together to form a government|Opposition:parties challenging the ruling party in parliament
Conflict resolution|Mediation:neutral third party helps parties reach agreement|Arbitration:third party decides a dispute|Negotiation:parties bargain directly|Ceasefire:agreement to suspend fighting
International organisations|ECOWAS:regional cooperation in West Africa|AU:continental union of African countries|OPEC:coordinates petroleum policies of exporting members|UN:global body founded in 1945 for peace and security
Citizenship revision|Naturalisation:citizenship granted after satisfying legal residence and other requirements|Dual citizenship:membership of two states|Statelessness:no state recognises a person as its national|Renunciation:voluntarily giving up citizenship`)
scheme('Basic Science',0,`
Body systems|Heart:pumps blood|Lungs:exchange gases with air|Skeleton:supports the body|Stomach:churns swallowed food
Energy sources|Solar:sunlight|Wind:moving air|Hydropower:flowing water|Geothermal:heat inside Earth
Space|Earth:planet we live on|Moon:Earth’s natural satellite|Sun:star closest to Earth|Orbit:path of a planet around a star
Relationships in nature|Predation:lion hunting a zebra|Parasitism:tick feeding on a dog|Mutualism:both organisms benefit|Competition:plants struggling for limited light
Particle theory|Solid:fixed shape and volume|Liquid:fixed volume but takes container shape|Gas:expands to fill a container|Diffusion:net movement down a concentration gradient
Heat and matter|Expansion:increase in size on heating|Contraction:decrease in size on cooling|Melting:ice becoming water|Boiling:vapour bubbles forming throughout a liquid
Family traits|Inherited trait:natural blood group|Acquired trait:scar after an accident|Gene:unit of heredity|Variation:differences among individuals
Natural resources|Timber:wood used for construction|Limestone:raw material for cement|Petroleum:source of petrol|Cotton:plant fibre used for cloth
Science ethics|Honesty:reporting actual observations|Consent:permission freely given|Confidentiality:keeping personal data private|Attribution:crediting a source`)
scheme('Biology',3,`
Classification|Kingdom:rank immediately above phylum|Genus:first part of a scientific binomial|Species:basic unit of classification|Family:rank between order and genus
Nutrition|Protein:growth and tissue repair|Iron:needed to make haemoglobin|Calcium:major mineral in bones|Vitamin C:prevents scurvy
Aquatic zones|Littoral:nearshore zone of a lake|Benthic:bottom of a body of water|Pelagic:open water away from the bottom|Aphotic:zone without enough light for photosynthesis
Excretion|Kidney:filters blood to form urine|Ureter:carries urine to the bladder|Bladder:stores urine|Urethra:carries urine out of the body
Plant tissues|Xylem:transports water from roots|Phloem:transports sugars from leaves|Epidermis:outer protective cell layer|Meristem:region of active cell division
Cell division|Prophase:chromosomes condense|Metaphase:chromosomes line up at the equator|Anaphase:sister chromatids separate in mitosis|Telophase:new nuclei form
The eye|Iris:adjusts pupil size|Retina:contains photoreceptors|Lens:changes shape to focus|Optic nerve:carries impulses to the brain
Nervous coordination|Neuron:nerve cell|Synapse:junction between neurons|Reflex:rapid automatic response|Effector:muscle or gland producing a response
Genetics revision|Dominant:expressed in a heterozygote under complete dominance|Recessive:masked in a heterozygote under complete dominance|Gamete:haploid reproductive cell|Zygote:cell formed at fertilisation`)
scheme('Business Studies',0,`
Office departments|Sales:secures customer orders|Accounts:maintains financial records|Personnel:manages staff recruitment|Purchasing:obtains supplies
Factors of production|Land:resources provided by nature|Labour:human effort|Capital:production equipment|Enterprise:organising resources and taking risks
Source documents|Receipt:acknowledges payment|Invoice:requests payment for goods supplied|Quotation:offers prices before an order|Credit note:reduces the amount owed after returns
Distribution|Retailer:sells to final consumers|Wholesaler:sells in bulk to shops|Manufacturer:makes finished products|Consumer:final user
Insurance|Premium:price paid for cover|Policy:document setting out cover|Claim:request for payment after loss|Insurer:company providing cover
Keyboarding|Backspace:deletes the character to the left|Enter:starts a new paragraph|Shift:capitalises one letter while held|Space bar:inserts a blank between words
Advertising media|Radio:audio broadcasts only|Television:broadcasts moving pictures with sound|Billboard:large outdoor display|Newspaper:printed daily news publication
Personal finance|Income:money received|Savings:income set aside|Budget:plan for income and expenses|Debt:money owed
Text layout|Left aligned:straight left edge only|Centred:equal space either side of each line|Justified:even left and right margins in a paragraph|Right aligned:straight right edge only`)
scheme('Commerce',3,`
Occupations|Extractive:fishing|Manufacturing:making shoes|Constructive:building bridges|Direct service:hairdressing
Foreign trade|Import:purchase from abroad|Export:sale abroad|Entrepôt:import for re-export|Tariff:duty imposed on imports
Commodity markets|Spot trade:deal for immediate delivery|Futures contract:standardised deal for later delivery|Broker:intermediary earning commission|Grading:sorting produce by quality
Business ownership|Sole proprietor:one owner with unlimited liability|Partnership:people trading together under a partnership agreement|Cooperative:member-owned society serving common needs|Public corporation:statutory enterprise owned by government
Insurance principles|Indemnity:restore the insured to the previous financial position|Subrogation:insurer takes over recovery rights after payment|Contribution:insurers share the same covered loss|Insurable interest:financial stake in the insured property
Stock exchange|Share:unit of company ownership|Dividend:profit distributed to shareholders|Debenture:company borrowing instrument|Bull:trader expecting prices to rise
Contract law|Offer:proposal made for acceptance|Acceptance:unqualified agreement to an offer|Consideration:value exchanged by parties|Capacity:legal competence to contract
Marketing mix|Product:features of goods offered|Price:amount charged|Place:distribution channels|Promotion:communication with potential buyers
Trade documents revision|Invoice:bill from seller to buyer|Receipt:proof of payment|Consignment note:document accompanying goods in transit|Statement of account:periodic summary of transactions`)
scheme('Literature in English',3,`
Literary devices|Simile:comparison using like or as|Metaphor:direct identification of one thing with another|Hyperbole:deliberate exaggeration|Personification:giving human traits to objects
Drama|Soliloquy:speech revealing thoughts while alone|Aside:remark other characters supposedly cannot hear|Stage direction:instruction for performers|Act:major division of a play
Prose|Setting:time and place of events|Plot:arrangement of events|Narrator:voice telling the story|Theme:central idea
Poetry|Stanza:group of lines|Rhyme:matching end sounds|Metre:regular pattern of stressed and unstressed syllables|Enjambment:sense continuing across a line break
Characterisation|Protagonist:central character|Antagonist:opponent of the central character|Foil:contrasting character highlighting another’s qualities|Dynamic character:character who changes significantly
Sound devices|Alliteration:repeated initial consonant sounds|Assonance:repeated vowel sounds|Onomatopoeia:words imitating sounds|Refrain:recurring line or phrase
Tragedy|Hubris:excessive pride|Hamartia:tragic error|Catharsis:release of emotion in the audience|Peripeteia:reversal of fortune
Narrative techniques|Flashback:return to an earlier event|Foreshadowing:hint about a later event|Suspense:uncertainty about what happens next|Climax:point of greatest tension
Genre revision|Elegy:poem mourning a death|Ode:lyric poem of praise|Sonnet:traditional fourteen-line poem|Epic:long narrative poem about heroic deeds`)
const strands=`
Basic Technology:Hand tools|Drawing and workshop tools|Machines and safety
Social Studies:Community life|Society and environment|Social change
Cultural and Creative Arts:Art forms|Craft and performance|Creative techniques
Civic Education:Citizenship|Democracy|Civic participation|Arms of government
Further Mathematics:Vectors and matrices|Algebra and counting|Vector and matrix operations|Calculus and sequences
Geography:Location and rivers|Relief and mapping|Weather and climate|Land and population
Agricultural Science:Farm inputs|Farm practices|Cropping and storage|Soil and breeding
Computer Science:Peripherals|Computer systems|Software and data|Programming concepts
Data Processing:Data flow|Data storage|Data quality
History:Early societies|Political change|Republic and military rule|Colonial constitutions
Christian Religious Studies:Patriarchs and leaders|Kings and prophets|New Testament figures|Prophets and ministry
Islamic Studies:Pillars of Islam|Faith and holy cities|Belief and worship|Jurisprudence and Hadith
Visual Arts:Art elements|Design principles|Art techniques
Music:Sound qualities|Musical notation|Expressive techniques
Financial Accounting:Balance sheet concepts|Books and documents|Profit and adjustments|Reconciliation
Marketing:Marketing mix|Brand and audience|Pricing and selling
Office Practice:Office documents|Meeting roles|Information management
Home Economics:Nutrients|Household skills|Sewing and food preservation
Foods and Nutrition:Cooking methods|Deficiency diseases|Food chemistry
Technical Drawing:Instruments|Lines and scale|Projection and views
Physical and Health Education:Sports|Fitness and safety|Motor skills
French:Greetings and school|Everyday vocabulary|Verb phrases|Complex verb forms
Yoruba:Home and school|Market vocabulary|Grammar and literature|Oral traditions
Igbo:Home and school|Daily vocabulary|Language and stories|Family and school
Hausa:Home and school|Daily vocabulary|Language and stories|Family and school
Arabic:Home and school|Market and school|Word classes|Sentence structure
Animal Husbandry:Young mammals|Livestock development|Herd management
Fisheries:Anatomy and growth|Fish production|Fishing and processing
Book Keeping:Entries and journals|Source documents|Expenses and discounts
Insurance:Policy basics|Risk management|Claims principles
Catering Craft Practice:Meal service|Kitchen techniques|Menus and safety
Tourism:Travel types|Travel requirements|Tourism services
Health Education:Disease prevention|Nutrition and disease|Personal health
Textiles:Fabric construction|Weaving and dyeing|Fibres and finishing
History of Nigeria:Places|Early history and independence|Key dates
`.trim().split('\n');
const inheritedTitles=new Map(strands.map(row=>row.split(':')));
// A subject heading is followed by three rows per year. Numeric rows reuse
// four related cards from that subject's original bank at the indicated index.
function registerSequences(text){
 let subject,offset;
 for(const line of text.trim().split('\n')){
 if(inheritedTitles.has(line)){
 subject=line;
 offset=available(subject,'JSS1')?0:3;
 units[subject]={};
 continue
 }
 const year=grades[offset];
 const list=units[subject][year]??=[];
 const [name,...items]=line.split('|');
 const block=Number(name);
 const topic=items.length?name:inheritedTitles.get(subject).split('|')[block];
 const pairs=items.length?items.map(item=>{
 const split=item.indexOf(' ');
 return [item.slice(0,split).replaceAll('-',' '),item.slice(split+1)]
 }):curriculum[subject].pairs.slice(block*4,block*4+4);
 if(!topic||pairs.length!==4||pairs.some(p=>!p[0]||!p[1]))throw Error(subject+' '+line);
 list.push({topic,pairs});
 if(list.length===3)offset++;
 }
}
registerSequences(`
Basic Technology
Workshop safety|Goggles eye protection|Apron clothing protection|Gloves hand protection|Boots foot protection
Building materials|Cement binder in concrete|Sand fine aggregate|Gravel coarse aggregate|Timber sawn wood
0
Material properties|Ductility drawing into wire|Malleability hammering into sheets|Elasticity returning to original shape|Hardness resisting scratches
1
2
Wood processing|Felling cutting down trees|Conversion sawing logs into boards|Seasoning reducing moisture|Preservation preventing decay
Building parts|Foundation transfers loads to ground|Roof shelters from rain|Lintel spans doorway|Damp-proof-course blocks rising moisture
Circuit components|Switch opens circuit|Cell supplies voltage|Resistor limits current|Lamp produces light
Social Studies
0
Social groups|Family kinship unit|Peers age mates|School formal learning community|Union association of workers
1
Marriage|Monogamy one spouse|Polygyny multiple wives|Polyandry multiple husbands|Courtship getting to know a prospective spouse
Group conduct|Teamwork sharing tasks|Respect listening politely|Honesty telling truth|Discipline following agreed rules
Community safety|NAFDAC regulates medicines|NDLEA combats drug trafficking|FRSC road safety|NEMA emergency coordination
2
Population change|Births live deliveries|Mortality deaths|Immigration movement into a country|Emigration movement out of a country
Development|Literacy reading and writing|Infrastructure public facilities|Employment paid work|Poverty lack of basic necessities
Cultural and Creative Arts
0
Colour|Red primary colour of ripe tomatoes|Orange red and yellow paint|Green yellow and blue paint|Purple red and blue paint
1
Drawing|Line continuous mark|Tone lightness or darkness|Texture surface quality|Perspective illusion of depth
Drama roles|Actor portrays a character|Director guides performance|Playwright writes script|Audience watches performance
Nigerian crafts|Adire resist-dyed cloth|Benin royal brass plaques|Nok terracotta figures|Aso-oke handwoven Yoruba fabric
2
Music performance|Solo one performer|Duet two performers|Trio three performers|Choir group of singers
Exhibition|Curator selects works|Catalogue list of exhibits|Gallery display venue|Label identifies one exhibit
History of Nigeria
Sources|Oral spoken accounts|Written letters and diaries|Archaeological excavated objects|Visual historical photographs
0
Early communities|Nok terracotta culture near Kaduna|Igbo-Ukwu ancient bronze finds in Anambra|Ile-Ife famous naturalistic heads|Daima settlement near Lake Chad
Northern states|Kano major dyeing centre|Zazzau associated with Queen Amina|Kanem-Bornu associated with Idris Alooma|Sokoto caliphate headquarters
Southern states|Oyo Alaafin|Benin Oba of Edo kingdom|Ile-Ife Ooni|Bonny Niger Delta trading kingdom
Trade routes|Caravan group travelling together|Camel desert pack animal|Cowries shells used as money|Barter direct exchange of goods
Colonial administration|1861 annexation of Lagos|1900 creation of Northern Nigeria Protectorate|1914 amalgamation|1922 Clifford Constitution
1
2
Civic Education
0
Citizenship routes|Birth citizenship through parentage at delivery|Registration route for eligible foreign women married to Nigerian citizens under section 26|Naturalisation citizenship after qualifying residence|Renunciation giving up citizenship
National symbols|Green agriculture on Nigerian flag|White peace on Nigerian flag|Eagle strength on coat of arms|Horses dignity on coat of arms
Integrity|Honesty speaking truth|Contentment satisfaction with what one has|Courage facing fear|Fairness impartial treatment
Rule of law|Equality same law for all|Appeal request for higher court review|Hearing opportunity to present a case|Bail temporary release pending trial
Voting|INEC conducts federal elections|Ballot records a vote|Polling-unit voting location|Register list of voters
1
Work ethics|Punctuality arriving on time|Diligence sustained effort|Loyalty faithful support|Accountability explaining one's actions
Electoral offences|Bribery paying for votes|Intimidation threatening voters|Impersonation voting as someone else|Rigging manipulating vote totals
2
3
Public responsibilities|Tax compulsory payment to government|Service voluntary community work|Conservation protecting resources|Compliance obeying laws
Rights|Expression sharing opinions|Association joining groups|Movement travelling within the country|Privacy protection of personal communications
Participation|Petition written request to authorities|Protest public display of opposition|Referendum direct vote on an issue|Advocacy promoting a cause
Responsible parenthood|Nutrition balanced meals|Education supporting school attendance|Protection keeping children safe|Guidance helping children make choices
Human rights bodies|NHRC Nigerian human rights commission|UNICEF UN agency for children|ILO international labour standards|UNHCR refugee protection
Constitutional limits|Impeachment legislative removal process|Judicial-review court scrutiny of government acts|Federalism division across levels of government|Tenure fixed period in office
Democratic institutions|Senate upper federal chamber|President federal chief executive|Supreme-Court final appellate court|Governor state chief executive
Agricultural Science
Farm systems|Subsistence mainly for family use|Commercial mainly for sale|Arable crop growing|Pastoral livestock grazing
Animals|Poultry domestic birds|Ruminants cud chewers|Swine pigs|Aquaculture farming aquatic organisms
0
Farm buildings|Silo grain storage|Pen animal enclosure|Greenhouse controlled crop environment|Barn general farm storage
Feed classes|Roughage high fibre feed|Concentrate dense nutrient feed|Mineral salt lick|Water hydration
Fish farming|Pond enclosed water body|Fingerling young fish for stocking|Aeration increasing dissolved oxygen|Harvest collecting market fish
Marketing|Packaging wrapping produce|Branding identifying a seller|Pricing setting sale value|Distribution moving produce to buyers
Records|Inventory stock list|Payroll wages record|Diary daily activities|Cashbook money received and paid
Export crops|Cocoa chocolate ingredient|Cotton textile fibre|Rubber latex source|Sesame oilseed also called beniseed
1
Soil|Sand large gritty particles|Clay tiny sticky particles|Loam balanced soil mixture|Humus decomposed organic matter
Farm power|Human manual digging|Animal ox traction|Mechanical tractor engine|Solar photovoltaic pump
Livestock products|Hide cattle skin|Wool sheep fleece|Milk dairy product|Honey bee product
2
Forestry|Afforestation establishing forest on nonforest land|Reforestation replacing cleared forest|Thinning removing selected crowded trees|Nursery raising seedlings
3
Extension|Demonstration showing a technique|Radio audio mass communication|Visit individual farm consultation|Cooperative member-owned association
Farm economics|Revenue sales income|Profit revenue less cost|Depreciation loss of equipment value|Premium insurance payment
Computer Science
Information ages|Stone early hand axes|Industrial steam-powered factories|Electronic transistor circuits|Digital interconnected computers
0
1
Storage|RAM volatile workspace|ROM read-only memory|SSD solid-state drive|DVD optical disc
BASIC statements|PRINT displays output|INPUT receives user data|LET assigns a value|END stops execution
Internet|Browser displays web pages|URL web address|Email electronic mail|ISP provides internet access
Search skills|Keyword search term|Quotes exact phrase search|Bookmark saved page link|History previously visited pages
Spreadsheet|Cell row and column intersection|Row horizontal cells|Column vertical cells|Formula calculation starting with equals
Digital safety|Backup spare data copy|Update software improvement|Privacy control over personal data|Passphrase secret sequence of words
Number systems|Binary base two|Octal base eight|Decimal base ten|Hexadecimal base sixteen
2
Networks|LAN local area network|WAN wide area network|Router forwards packets between networks|Switch connects devices within a LAN
Logic gates|AND all inputs true|OR at least one input true|NOT reverses one input|XOR exactly one of two inputs true
Algorithms|Sequence steps in order|Selection branching on a condition|Iteration repetition of steps|Trace following variable values
Database design|Table collection of rows|Field single attribute|Record related fields for one item|Key unique record identifier
3
Programming|Integer whole number type|String text type|Boolean true or false type|Float approximate real number type
System development|Analysis gathering requirements|Design planning structure|Testing checking behaviour|Maintenance supporting deployed software
Christian Religious Studies
Creation account|Light first day|Sky second day|Vegetation third day|Rest seventh day
0
Exodus|Egypt place of bondage|Pharaoh ruler resisting Moses|Sinai mountain of commandments|Manna food in wilderness
1
Birth narratives|Gabriel messenger to Mary|Bethlehem birthplace of Jesus|Nazareth childhood town|Herod king who questioned the Magi
Disciples|Peter Andrew’s brother|Matthew tax collector|Thomas asked to see wounds|Judas betrayed Jesus
Parables|Sower seed on different soils|Samaritan helped wounded traveller|Prodigal repentant younger son|Talents entrusted resources
Passion|Gethsemane garden of prayer|Pilate Roman governor|Golgotha crucifixion site|Arimathea home of Joseph who provided a tomb
2
Leadership|Deborah judge and prophetess|Joshua succeeded Moses|Samuel anointed Saul|Gideon led three hundred men
Kingship|Saul first king of united Israel|David defeated Goliath|Solomon built temple|Rehoboam faced division of kingdom
3
Covenants|Noah rainbow sign|Abraham promise of descendants|Moses law at Sinai|David promise of enduring throne
Prophets|Elijah Mount Carmel contest|Elisha healing of Naaman|Amos social justice in Israel|Hosea marriage illustrating faithfulness
Gospel themes|Matthew opening genealogy from Abraham|Mark shortest canonical gospel|Luke dedication to Theophilus among gospels|John opening reference to the Word
Early church|Pentecost descent of Holy Spirit in Acts|Stephen first Christian martyr|Saul conversion on Damascus road|Antioch disciples first called Christians
Epistles|James faith and works|Philemon appeal for Onesimus|Galatians fruit of the Spirit|Romans letter to believers in Rome
Christian virtues|Forgiveness letting go of resentment|Humility rejecting pride|Generosity giving freely|Patience enduring delay
Islamic Studies
1
0
Purification|Wudu minor ablution|Ghusl ritual bath|Tayammum dry purification|Taharah ritual purity
Daily prayers|Fajr dawn|Dhuhr midday|Asr afternoon|Maghrib sunset
Fasting|Ramadan fasting month|Suhoor predawn meal|Iftar breaking fast|Eid-al-Fitr festival ending Ramadan
Prophets|Nuh ark|Musa confrontation with Pharaoh|Yusuf interpretation of dreams|Isa son of Maryam
2
Pilgrimage|Ihram sacred state|Tawaf circling Kaaba|Sai movement between Safa and Marwah|Arafat plain of standing
Ethics|Sabr patience|Shukr gratitude|Sidq truthfulness|Amanah trustworthiness
Quranic structure|Ayah verse|Surah chapter|Juz one of thirty divisions|Al-Fatihah opening chapter
Belief|Tawhid oneness of Allah|Risalah messengership|Akhirah hereafter|Qadar divine decree
Seerah|Makkah birthplace of Prophet Muhammad|Hijrah migration to Madinah|Badr battle in second year after Hijrah|Hudaybiyyah truce with Quraysh
Hadith|Isnad chain of narrators|Matn report text|Sahih authentic classification|Daif weak classification
Welfare|Zakat obligatory almsgiving|Sadaqah voluntary charity|Waqf charitable endowment|Qard-hasan benevolent loan
Caliphs|Abu-Bakr first rightly guided caliph|Umar second rightly guided caliph|Uthman third rightly guided caliph|Ali fourth rightly guided caliph
3
Legal categories|Fard obligatory|Haram forbidden|Mubah permissible and neutral|Makruh discouraged
Trade ethics|Riba prohibited interest|Gharar excessive contractual uncertainty|Musharakah partnership financing|Murabahah disclosed cost-plus sale
Home Economics
Home areas|Kitchen cooking|Bedroom sleeping|Bathroom bathing|Dining-room eating meals
0
Sewing tools|Needle carries thread|Thimble protects finger|Scissors cuts fabric|Tape measures body
Family resources|Time hours available|Money purchasing power|Skill learned ability|Energy capacity to work
Meal planning|Breakfast morning meal|Lunch midday meal|Supper evening meal|Snack between meals
1
Laundry|Sorting separating colours|Washing removing dirt|Rinsing removing soap|Ironing smoothing wrinkles
Preservation|Drying removing moisture|Freezing storing below freezing point|Canning heat processing in sealed containers|Salting adding salt to preserve
Consumer skills|Receipt proof of payment|Warranty repair guarantee|Label product information|Budget spending plan
Textile fibres|Cotton plant seed fibre|Wool sheep hair|Silk cocoon fibre|Nylon synthetic polyamide
Nutrition disorders|Scurvy vitamin C deficiency|Rickets vitamin D deficiency in children|Goitre iodine deficiency disorder|Anaemia possible iron deficiency
Housing|Ventilation air circulation|Lighting illumination|Drainage removal of wastewater|Insulation limits heat transfer
2
Garment construction|Dart shaped fold for fit|Pleat pressed fold for fullness|Facing finishes neckline|Gusset insert allowing movement
Child development|Motor movement skills|Language speech skills|Social interacting with others|Cognitive reasoning skills
Household finance|Savings income put aside|Debt money owed|Interest cost of borrowing|Investment resources committed for return
Interior design|Balance visual stability|Contrast striking difference|Emphasis focal point|Harmony coordinated effect
Enterprise|Revenue sales income|Overhead indirect operating cost|Profit income above cost|Inventory goods held for sale
Physical and Health Education
0
Hygiene|Bathing cleans skin|Brushing cleans teeth|Handwashing cleans hands|Laundering cleans clothes
Football|Goalkeeper handles ball in own penalty area|Referee enforces rules|Corner restart from corner arc|Throw-in restart from touchline
1
Track events|Hurdles clearing barriers|Relay passing baton|Sprint short dash|Marathon 42.195 km race
Basketball|Dribble bouncing while moving|Rebound recovering missed shot|Assist pass leading to basket|Free-throw uncontested foul shot
2
Volleyball|Serve starts rally|Set prepares attack|Spike forceful downward hit|Block intercepts attack at net
Community health|Sanitation safe waste management|Nutrition healthy eating|Immunisation vaccine protection|Recreation leisure activity
Skeletal system|Skull protects brain|Ribs protect chest organs|Femur thigh bone|Patella kneecap
Training|Overload increased demand|Progression gradual increase|Specificity matching training to sport|Reversibility fitness loss after stopping
Athletics throws|Shot metal sphere pushed from shoulder|Discus flat circular implement|Javelin spear-like implement|Hammer ball attached to wire
Movement|Flexion decreases joint angle|Extension increases joint angle|Abduction away from midline|Adduction towards midline
Competition formats|Knockout one loss eliminates|League points across fixtures|Bye advance without playing|Seeding separating leading competitors
Nutrition in sport|Carbohydrate main rapid fuel|Protein muscle repair|Water hydration|Iron oxygen transport in haemoglobin
Fitness tests|Sit-and-reach flexibility|Shuttle-run repeated changes of direction|Vertical-jump leg power|Push-ups upper body muscular endurance
Sports ethics|Doping prohibited performance enhancement|Fair-play respect for rules|Discrimination unfair exclusion|Sportsmanship gracious conduct in defeat
Sports management|Coach directs training|Official administers rules|Physiotherapist supports physical rehabilitation|Sponsor provides funding for publicity
French
Family|mère mother|père father|enfant child|ami friend
Numbers|un one|deux two|trois three|quatre four
The body|tête head|œil eye|main hand|bouche mouth
Animals|chien dog|chèvre goat|vache cow|poisson fish
Nature|soleil sun|lune moon|pluie rain|arbre tree
Food|eau water|sel salt|viande meat|riz rice
Action words|manger eat|boire drink|aller go|venir come
Places|marché market|maison house|école school|ville town
Counting beyond four|cinq five|six six|sept seven|huit eight
Time expressions|aujourd’hui today|demain tomorrow|hier yesterday|nuit night
Description|blanc white|noir black|rouge red|vert green
Occupations|enseignant teacher|agriculteur farmer|commerçant trader|médecin doctor
Communication|livre book|langue language|nom name|histoire story
Environment|ciel sky|vent wind|feu fire|pierre stone
Abstract ideas|amour love|paix peace|vérité truth|sagesse wisdom
Past tense|Je-suis-allé I went (male speaker)|Nous-avons-lu we read (completed action)|Elle-a-écrit she wrote|Ils-ont-fini they finished
Future tense|Je-viendrai I will come|Tu-iras you will go (singular)|Nous-ferons we will do|Elle-verra she will see
Connectors|Pourtant however|Donc therefore|Puisque since (reason)|Bien-que although
Yoruba
Family|ìyá mother|bàbá father|ọmọ child|ọ̀rẹ́ friend
Numbers|ọ̀kan one|méjì two|mẹ́ta three|mẹ́rin four
The body|orí head|ojú eye|ọwọ́ hand|ẹnu mouth
Animals|ajá dog|ewúrẹ́ goat|màlúù cow|ẹja fish
Nature|oòrùn sun|òṣùpá moon|òjò rain|igi tree
Food|omi water|iyọ̀ salt|ẹran meat|ìrẹsì rice
Action words|jẹ eat|mu drink|lọ go|wá come
Places|ọjà market|ilé house|ilé-ẹ̀kọ́ school|ìlú town
Counting beyond four|márùn-ún five|mẹ́fà six|méje seven|mẹ́jọ eight
Time expressions|òní today|ọ̀la tomorrow|àná yesterday|òru night
Description|funfun white|dúdú black|pupa red|àwọ̀-ewé green
Occupations|olùkọ́ teacher|àgbẹ̀ farmer|oníṣòwò trader|dókítà doctor
Communication|ìwé book|èdè language|orúkọ name|ìtàn story
Environment|ọ̀run sky|afẹ́fẹ́ wind|iná fire|òkúta stone
Abstract ideas|ìfẹ́ love|àlàáfíà peace|òtítọ́ truth|ọgbọ́n wisdom
Grammar|Ọ̀rọ̀-orúkọ noun|Ọ̀rọ̀-ìṣe verb|Arọ́pò-orúkọ pronoun|Àpèjúwe description
Oral literature|Òwe proverb|Àlọ́ folktale|Oríkì praise poetry|Àdììtú riddle or mystery
Tone distinctions|Ọkọ husband|Ọkọ̀ vehicle|Owó money|Ọwọ́ hand
Igbo
Family|nne mother|nna father|nwa child|enyi friend
Numbers|otu one|abụọ two|atọ three|anọ four
The body|isi head|anya eye|aka hand|ọnụ mouth
Animals|nkịta dog|ewu goat|ehi cow|azụ fish
Nature|anyanwụ sun|ọnwa moon|mmiri-ozuzo rain|osisi tree
Food|mmiri water|nnu salt|anụ meat|osikapa rice
Action words|rie eat|ṅụọ drink|gaa go|bịa come
Places|ahịa market|ụlọ house|ụlọ-akwụkwọ school|obodo town
Counting beyond four|ise five|isii six|asaa seven|asatọ eight
Time expressions|taa today|echi tomorrow|ụnyaahụ yesterday|abalị night
Description|ọcha white|ojii black|uhie red|akwụkwọ-ndụ green
Occupations|onye-nkuzi teacher|onye-ọrụ-ugbo farmer|onye-ahịa trader|dọkịta doctor
Communication|akwụkwọ book|asụsụ language|aha name|akụkọ story
Environment|mbara-igwe sky|ifufe wind|ọkụ fire|nkume stone
Abstract ideas|ịhụnanya love|udo peace|eziokwu truth|amamihe wisdom
Word classes|Aha noun|Ngwaa verb|Nnochiaha pronoun|Nkọwaaha adjective
Literature|Ilu proverb|Akụkọ-ifo folktale|Abụ poem or song|Ejije drama
Market days|Eke day before Orie|Orie day before Afọ|Afọ day before Nkwọ|Nkwọ day before Eke
Hausa
Family|uwa mother|uba father|yaro child|aboki friend
Numbers|ɗaya one|biyu two|uku three|huɗu four
The body|kai head|ido eye|hannu hand|baki mouth
Animals|kare dog|akuya goat|saniya cow|kifi fish
Nature|rana sun|wata moon|ruwa rain|itace tree
Food|ruwa water|gishiri salt|nama meat|shinkafa rice
Action words|ci eat|sha drink|tafi go|zo come
Places|kasuwa market|gida house|makaranta school|gari town
Counting beyond four|biyar five|shida six|bakwai seven|takwas eight
Time expressions|yau today|gobe tomorrow|jiya yesterday|dare night
Description|fari white|baƙi black|ja red|kore green
Occupations|malami teacher|manomi farmer|ɗan-kasuwa trader|likita doctor
Communication|littafi book|harshe language|suna name|labari story
Environment|sama sky|iska wind|wuta fire|dutse stone
Abstract ideas|soyayya love|zaman-lafiya peace|gaskiya truth|hikima wisdom
Grammar|Suna noun|Aikatau verb|Wakilin-suna pronoun|Sifa adjective
Oral literature|Karin-magana proverb|Tatsuniya folktale|Waƙa song or poem|Kacici-kacici riddle
Civic vocabulary|Gwamnati government|Zaɓe election|Doka law|Adalci justice
Further Mathematics
Sets|Union in either set|Intersection in both sets|Complement outside given set within universe|Subset every member belongs to another set
1
Coordinate geometry|Abscissa x coordinate|Ordinate y coordinate|Origin point (0,0)|Intercept crossing of an axis
0
Trigonometry|Sine opposite over hypotenuse|Cosine adjacent over hypotenuse|Tangent opposite over adjacent|Cosecant hypotenuse over opposite
Counting|Factorial product of positive integers up to n|Permutation ordered selection|Combination unordered selection|Probability favourable fraction of equally likely outcomes
2
3
Statistics|Variance mean squared deviation from population mean|Standard-deviation square root of variance|Median middle ordered value|Range maximum minus minimum
Geography
Earth motions|Rotation spinning on axis|Revolution orbit around Sun|Equinox nearly equal day and night|Solstice longest or shortest daylight
0
Transport|Pipeline moves crude oil continuously|Railway runs on tracks|Airway uses airports|Waterway uses navigable rivers
1
2
Industry|Primary resource extraction|Secondary processing materials|Tertiary services|Quaternary knowledge industries
Landforms|Crater volcanic bowl|Stalactite hangs from cave roof|Stalagmite rises from cave floor|Sinkhole depression in soluble rock
Economic geography|Jos tin mining plateau|Enugu coal mining city|Kainji hydroelectric dam on Niger|Apapa Lagos port district
3
Data Processing
0
Devices|Scanner digitises paper|Projector displays enlarged image|Microphone captures sound|Speaker plays audio
Storage units|Bit binary digit|Byte eight bits|Kilobyte thousand bytes in SI|Megabyte million bytes in SI
1
Spreadsheet functions|SUM adds cells|AVERAGE arithmetic mean|MAX largest value|MIN smallest value
Data models|Hierarchical tree structure|Relational linked tables|Network graph of linked records with multiple parents|Object-oriented data stored as objects
2
Charts|Pie part of whole|Line trend over time|Scatter relationship between numeric variables|Histogram continuous grouped frequencies
Data governance|Confidentiality restricted disclosure|Integrity accuracy and consistency|Availability access when needed|Retention duration of storage
History
Historical evidence|Archaeology study of material remains|Chronology arrangement by date|Oral-tradition accounts passed by speech|Historiography study of historical writing
0
1
European contacts|Portuguese early European maritime contact with Benin|British colonised Nigeria|French colonised neighbouring Niger|German colonised Kamerun before World War I
Resistance|Jaja Opobo|Nana Itsekiri trading chief|Ovonramwen Benin expedition of 1897|Attahiru last independent Sokoto caliph in 1903
3
Nationalism|Macaulay NNDP founder|Azikiwe West African Pilot founder|Awolowo Action Group leader|Bello Sardauna of Sokoto
2
Regional integration|OAU founded in Addis Ababa in 1963|ECOWAS Treaty of Lagos in 1975|AU launched in Durban in 2002|UN global organisation founded in 1945
Visual Arts
0
Drawing media|Charcoal burnt wood sticks|Graphite pencil core|Pastel compressed pigment sticks|Ink liquid for pen drawing
Colour relationships|Complementary opposite hues|Analogous neighbouring hues|Monochromatic variations of one hue|Triadic three equally spaced hues
1
Sculpture|Carving subtractive cutting|Modelling shaping soft material|Casting pouring into mould|Assemblage joining found objects
Nigerian art|Nok ancient terracotta heads|Benin royal brass plaques|Igbo-Ukwu intricate ninth-century bronzes|Esie soapstone figures
2
Graphic design|Logo brand symbol|Typography arrangement of type|Poster public display sheet|Layout arrangement of design elements
Art appreciation|Description listing visible features|Analysis examining visual relationships|Interpretation proposing meaning|Judgement evaluating artistic success
Music
0
Note values|Semibreve four crotchets|Minim two crotchets|Quaver half a crotchet|Semiquaver quarter of a crotchet
1
Instrument families|Idiophone vibrating body|Membranophone vibrating skin|Aerophone vibrating air|Chordophone vibrating string
Scale degrees|Tonic first|Mediant third|Subdominant fourth|Dominant fifth
Nigerian instruments|Gangan Yoruba talking drum|Kakaki long metal trumpet|Udu clay pot instrument|Shekere beaded gourd
2
Form|Binary AB|Ternary ABA|Rondo ABACA|Strophic same music for successive verses
Harmony|Unison same pitch|Octave twelve semitones|Perfect-fifth seven semitones|Major-third four semitones
Financial Accounting
0
1
Depreciation|Cost original purchase value|Residual-value expected disposal proceeds|Useful-life estimated service period|Straight-line equal annual charge
3
Incomplete records|Capital net assets|Drawings owner withdrawals|Liabilities amounts owed|Assets controlled economic resources
Partnerships|Goodwill reputation value|Realisation account for disposal on dissolution|Appropriation profit distribution|Deed partnership agreement
Capital market|Share ownership unit|Debenture debt instrument|Dividend distribution to shareholders|Prospectus invitation document for public issue
Special accounts|Branch separate trading location|Joint-venture temporary shared project|Consignment goods sent to agent for sale|Subscription membership fee
2
Marketing
0
Customer needs|Need basic requirement|Want preferred way to meet need|Demand desire backed by purchasing power|Satisfaction perceived fulfilment of expectations
Distribution|Producer makes goods|Wholesaler supplies retailers in bulk|Retailer sells to final users|Agent represents a principal
1
Product life cycle|Introduction launch phase|Growth rapidly increasing sales|Maturity sales level off|Decline sustained falling sales
Promotional mix|Advertising paid mass communication|Publicity unpaid media exposure|Sales-promotion temporary incentives|Personal-selling direct sales conversation
2
Market research|Questionnaire written survey instrument|Interview spoken questioning|Observation watching behaviour|Sample selected respondents
Digital metrics|Reach distinct viewers|Impressions total displays|Clicks link selections|Conversions completed target actions
Office Practice
0
Office equipment|Shredder destroys papers|Scanner digitises pages|Printer produces hard copy|Stapler fastens papers
Mail handling|Sorting grouping letters|Stamping marking receipt date|Registering recording incoming items|Dispatch sending outgoing mail
1
Filing systems|Alphabetical by name|Numerical by number|Geographical by location|Chronological by date
Business correspondence|Enquiry requests information|Quotation states prices|Order requests supply|Complaint reports dissatisfaction
2
Meetings|Motion formal proposal|Seconder supports consideration of motion|Resolution adopted decision|Adjournment suspension of meeting
Financial documents|Invoice bill for goods|Receipt acknowledges payment|Credit-note reduces amount payable|Statement summarises account activity
Foods and Nutrition
Nutrients|Protein tissue repair|Carbohydrate main quick energy source|Fat concentrated energy store|Water hydration
0
Kitchen equipment|Colander drains pasta|Whisk beats eggs|Grater shreds vegetables|Scales measure mass
1
Food storage|Canning sealing heat-treated food|Drying reducing moisture|Freezing storage below freezing|Pickling preserving in vinegar
Meal courses|Starter opening course|Main principal dish|Dessert sweet final course|Accompaniment side dish
2
Flour mixtures|Yeast biological raising agent|Gluten elastic protein network|Shortening fat promoting tenderness|Bicarbonate alkaline raising ingredient
Food budgeting|Unit-price cost per measure|Portion-cost cost per serving|Bulk-buying purchasing large quantities|Substitution replacing an expensive ingredient
Technical Drawing
0
Geometry|Bisector divides into equal parts|Perpendicular meets at right angles|Parallel coplanar lines never meeting|Tangent touches circle at one point
1
Polygons|Pentagon five sides|Hexagon six sides|Heptagon seven sides|Octagon eight sides
Conic sections|Circle constant radius|Ellipse two foci and closed curve|Parabola equidistant from focus and directrix|Hyperbola two open branches
Building views|Plan view from above|Elevation exterior vertical view|Section cut through building|Site-plan building position on plot
2
Surface development|Cube six square faces|Cylinder rectangular wrap and two circles|Cone sector and circular base|Tetrahedron four triangular faces
Engineering drawings|Assembly fitted components|Detail single component dimensions|Exploded separated parts showing fit|Schematic symbolic connections
Arabic
0
1
Pronouns|أنا I|نحن we|هو he|هي she
Numbers|واحد one|اثنان two|ثلاثة three|أربعة four
2
Prepositions|في in|على on|من from|إلى to
3
Verb forms|كتب he wrote|يكتب he writes|نكتب we write|أكتب I write
Interrogatives|أين where|متى when|كيف how|لماذا why
Animal Husbandry
0
Housing|Sty pigs|Coop chickens|Hutch rabbits|Stable horses
Products|Milk dairy liquid|Hide cattle skin|Wool sheep fibre|Egg poultry product in shell
1
Feed|Roughage high fibre feed|Concentrate dense nutrients|Silage fermented forage|Hay dried grass
Breeding terms|Sire male parent|Dam female parent|Gestation pregnancy period|Lactation milk production
2
Farm records|Pedigree ancestry|Mortality deaths|Production output|Inventory stock on hand
Economics|Fixed-cost unchanged with output|Variable-cost changes with output|Revenue sales receipts|Profit receipts minus costs
Fisheries
0
Environments|Freshwater inland lake with little salt|Marine open ocean|Brackish mixed river and sea water|Benthic bottom habitat
Pond parts|Dyke retaining bank|Inlet entry of water|Outlet drainage point|Screen mesh barrier
1
Fish anatomy|Scales protective plates|Operculum gill cover|Swim-bladder buoyancy organ|Caudal-fin tail fin
Water quality|Temperature degree of warmth|Turbidity cloudiness|Salinity dissolved salts|pH acidity measure
2
Preservation|Chilling cooling on ice|Freezing forming ice within product|Salting preserving with salt|Drying removing moisture
Conservation|Quota catch limit|Closed-season period without fishing|Reserve protected area|Mesh-size opening controlling fish size retained
Book Keeping
0
Accounting equation|Assets resources controlled|Liabilities debts owed|Capital owner equity|Drawings personal withdrawals
Transaction evidence|Invoice seller bill|Receipt proof of payment|Cheque written order to bank|Voucher evidence authorising payment
1
Ledger classes|Personal individual customer account|Real building account|Nominal rent expense account|Control summarises subsidiary ledger
Cash book|Contra transfer between cash and bank|Discount-allowed reduction granted to customer|Overdraft negative bank balance|Float petty cash fund
2
Errors|Omission transaction completely unrecorded|Commission wrong customer of same class|Principle asset treated as expense|Reversal debit and credit interchanged
Final accounts|Sales goods sold revenue|Purchases goods acquired for resale|Gross-profit sales less cost of goods sold|Net-profit surplus after operating expenses
Insurance
0
Classes|Marine shipping risks|Motor road vehicle risks|Life benefit on insured death|Fire building damage by flames
Participants|Insurer accepts covered risk|Policyholder owns contract|Beneficiary receives designated benefit|Broker represents buyer in arranging cover
1
Principles|Utmost-good-faith disclosure of material facts|Indemnity restoring prior financial position|Subrogation taking over recovery rights|Contribution sharing loss across insurers
Documentation|Proposal application for insurance|Policy contract terms|Cover-note temporary evidence of cover|Endorsement amendment to policy
2
Risk responses|Avoidance abandoning risky activity|Reduction installing safety controls|Transfer buying cover|Retention bearing loss oneself
Claims|Notification initial loss report|Assessment estimating damage|Settlement agreed payment|Salvage remaining recoverable property
Catering Craft Practice
0
Kitchen brigade|Chef-de-cuisine kitchen head|Sous-chef second in command|Pastry-chef desserts specialist|Steward equipment cleaning
Equipment|Ladle serves soup|Tongs grip food|Sieve sifts flour|Peeler removes vegetable skin
1
Service styles|Buffet guests serve themselves|Plated portions arranged in kitchen|Room-service delivery to guest bedroom|Takeaway food packaged for offsite eating
Food safety|Hygiene personal cleanliness|Separation keeping raw foods apart from cooked foods|Refrigeration chilled storage|Sanitising reducing germs on clean surfaces
2
Event planning|Brief client requirements|Budget spending limit|Headcount number of guests|Schedule timing of activities
Cost control|Yield usable quantity|Waste discarded material|Markup amount added to cost|Revenue total sales
Tourism
0
Attractions|Yankari Bauchi reserve|Obudu Cross River resort|Olumo Abeokuta rock|Zuma rock near Abuja in Niger State
Transport|Rail train travel|Road coach travel|Air flight|Water ferry crossing
1
Accommodation|Hostel shared dormitory|Resort leisure complex|Campsite tent pitches|Homestay lodging with local family
Cultural tourism|Argungu fishing festival in Kebbi|Osun-Osogbo sacred grove festival|Eyo Lagos masquerade festival|Durbar northern equestrian celebration
2
Sustainability|Conservation protecting natural resources|Capacity visitor limit|Leakage tourism income leaving local economy|Participation residents helping make decisions
Travel services|Guide interprets attractions|Agent sells bookings|Operator assembles tours|Concierge assists hotel guests
Health Education
0
Personal hygiene|Dental care of teeth|Bathing cleaning skin|Laundry washing clothes|Grooming maintaining neat appearance
Balanced meals|Protein repairs tissue|Carbohydrate main quick energy source|Fibre supports bowel movement|Calcium strengthens bones
1
Community services|Sanitation safe waste disposal|Vaccination immune protection|Screening early detection checks|Rehabilitation restoring function
Mental wellbeing|Stress response to pressure|Resilience recovery from setbacks|Empathy understanding others’ feelings|Counselling guided professional support
2
Environmental health|Noise excessive unwanted sound|Smog polluted haze|Litter discarded rubbish|Sewage wastewater containing human waste
Health indicators|Incidence new cases during a period|Prevalence existing cases in a population|Mortality deaths|Life-expectancy expected years of life
Textiles
0
Natural fibres|Cotton seed hair|Wool sheep fleece|Silk cocoon filament|Linen flax fibre
Fabric properties|Absorbency takes up moisture|Elasticity returns to shape|Durability resists wear|Drape hangs in folds
1
Weave structures|Plain alternating over and under|Twill diagonal ribs|Satin long floats giving lustre|Pile raised loops or tufts
Decoration|Appliqué attached fabric shapes|Embroidery decorative stitching|Batik wax resist|Tie-dye binding before colouring
2
Finishing|Calendering pressing between rollers|Mercerisation treatment improving cotton lustre|Brushing raising surface fibres|Sanforisation controlled preshrinking
Quality control|Shrinkage reduction in dimensions|Pilling small fibre balls|Fading loss of colour|Fraying unravelling edges
`);
export function topicsFor(grade,subject,index){
 const exam=['WAEC','JAMB'].includes(grade);
 const year=exam?'SS'+(index+1):grade;
 if(subject==='Mathematics')return (exam?maths[year]:[maths[year][index]]).join('|').split('|').map(topic=>({topic}));
 const bank=units[subject];

 return exam?bank[year]:bank[year].filter((_,i)=>i%3===index)
}
export const outline=Object.fromEntries(grades.map(g=>[g,Object.fromEntries(Object.keys(curriculum).filter(s=>available(s,g)).map(s=>{
 const hasSchedule=!inheritedTitles.has(s)||['Basic Technology','Social Studies','Civic Education','Agricultural Science','Geography','Financial Accounting'].includes(s)||(s==='Computer Science'&&g.startsWith('JSS'));
 const exam=['WAEC','JAMB'].includes(g);
 const terms=Object.fromEntries([0,1,2].map(i=>[exam?'Revision '+(i+1):'Term '+(i+1),topicsFor(g,s,i).map(u=>u.topic)]));
 const slug=({'Computer Science':'computer-studies','English Language':'english','Literature in English':'literature-in-english','Mathematics':['JSS1','JSS3'].includes(g)?'math':'mathematics'})[s]||s.toLowerCase().replaceAll(' ','-');
 const url=!hasSchedule||exam?'':'https://syllabus.ng/'+g.toLowerCase()+'-scheme-of-work/'+slug+'/';
 return [s,{terms,url,exam}]
}))]));
export function validChoice(d){
 const entry=outline[d.grade]?.[d.subject];
 return !!entry?.terms&&Object.hasOwn(entry.terms,d.term)&&entry.terms[d.term].includes(d.topic)&&levelsOfPlay.includes(d.level)
}
export function generate(d,count){
 if(!validChoice(d))throw Error('Choose a class, subject, term, topic and difficulty.');
 const index=Object.keys(outline[d.grade][d.subject].terms).indexOf(d.term);
 const {pairs}=topicsFor(d.grade,d.subject,index).find(u=>u.topic===d.topic);
 const tier=levelsOfPlay.indexOf(d.level);
 if(!pairs)return mixCards(Array.from({length:18},(_,i)=>i+1)).slice(0,count).map(i=>calculate(d.topic,i,tier));
 const order=mixCards([...pairs]);
 return Array.from({length:count},(_,i)=>{
 const [word,clue]=order[i%order.length];
 const rest=mixCards(order.filter(p=>p[0]!==word)).slice(0,3);
 const reverse=i>=order.length;
 const reason=word+' — '+clue;
 if(tier<2){
 const side=Number(reverse)!==tier?1:0;
 return card(side?'Which description matches “'+word+'”?':'Which matches “'+clue+'”?',[order[i%order.length],...rest].map(p=>p[side]),reason)
 }
 const [other]=rest;
 const a=word;

 if(tier===2){
 const next=order[(i+(reverse?2:1))%order.length];
 const wrong=rest.find(p=>p!==next);
 return card('Match in order: ① '+clue+' ② '+next[1],[a+' / '+next[0],next[0]+' / '+a,a+' / '+wrong[0],wrong[0]+' / '+next[0]],reason+'. '+next.join(' — '))
 }
 const falsePair=(p,q)=>p[0]+' — '+q[1];
 const set=[order[i%order.length],...rest];
 const pairings=reverse?[reason,...rest.map((p,j)=>falsePair(p,set[j]))]:[falsePair(set[0],other),...rest.map(p=>p.join(' — '))];
 const numbered=mixCards([...pairings]).map((p,j)=>(j+1)+'. '+p);
 return card('Set '+(i+1)+' · Which pairing is '+(reverse?'correct':'incorrect')+'? '+numbered.join(' • '),pairings.map(p=>String(numbered.findIndex(n=>n.slice(3)===p)+1)),set.map(p=>p.join(' — ')).join(' • '))

 })
}
