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
function calculate(topic,x,tier){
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
Nigerian constitutions|Clifford:1922 constitution|Richards:1946 constitution|Macpherson:1951 constitution|Lyttleton:1954 constitution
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
// The supplementary library groups legacy revision cards by concept.
// It is available across terms and never presented as a verified teaching sequence.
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
for(const row of strands){
 const [name,titles]=row.split(':');
 units[name]={library:titles.split('|').map((topic,i)=>({topic,pairs:curriculum[name].pairs.slice(i*4,i*4+4)}))}
}
function topicsFor(grade,subject,index){
 const exam=['WAEC','JAMB'].includes(grade);
 const year=exam?'SS'+(index+1):grade;
 if(subject==='Mathematics')return (exam?maths[year]:[maths[year][index]]).join('|').split('|').map(topic=>({topic}));
 const bank=units[subject];
 if(bank.library)return bank.library;
 return exam?bank[year]:bank[year].filter((_,i)=>i%3===index)
}
export const outline=Object.fromEntries(grades.map(g=>[g,Object.fromEntries(Object.keys(curriculum).filter(s=>available(s,g)).map(s=>{
 const library=!!units[s]?.library;
 const exam=['WAEC','JAMB'].includes(g);
 const terms=Object.fromEntries([0,1,2].map(i=>[exam?'Revision '+(i+1):'Term '+(i+1),topicsFor(g,s,i).map(u=>u.topic)]));
 const slug=({'English Language':'english','Literature in English':'literature-in-english','Mathematics':['JSS1','JSS3'].includes(g)?'math':'mathematics'})[s]||s.toLowerCase().replaceAll(' ','-');
 const url=library||exam?'':'https://syllabus.ng/'+g.toLowerCase()+'-scheme-of-work/'+slug+'/';
 return [s,{terms,url,library}]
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
