// ================= ITEMS =================
const TIERC=[0x9a6b3c,0x8a8f96,0xd07a45,0xc89a3a,0xb8bcc4,0xdde3ea],TIERN=['Wood','Stone','Copper','Bronze','Iron','Steel'];
const ARMN=['Leather','Copper','Bronze','Iron','Steel'],ARMC=[0x8b5a2b,0xd07a45,0xc89a3a,0xa8adb5,0xdde3ea];
const INGOT=['','','copper','bronze','iron','steel'];
const FISH=[
 {n:'Bluegill',w:'any',s:[0,1,2],t:'day',r:30,v:6,sz:[12,22],d:0.8},{n:'Perch',w:'lake',s:[0,1,2,3],t:'any',r:25,v:8,sz:[15,30],d:0.9},
 {n:'River Trout',w:'river',s:[0,1,2],t:'day',r:22,v:12,sz:[20,45],d:1.1},{n:'Carp',w:'lake',s:[1,2],t:'any',r:18,v:10,sz:[30,70],d:1.2},
 {n:'Catfish',w:'any',s:[1,2],t:'night',r:14,v:16,sz:[35,90],d:1.3},{n:'Pike',w:'lake',s:[0,2,3],t:'any',r:10,v:22,sz:[45,100],d:1.5},
 {n:'Salmon',w:'river',s:[2],t:'any',r:14,v:24,sz:[50,90],d:1.5},{n:'Sunfish',w:'any',s:[1],t:'day',r:16,v:9,sz:[10,20],d:0.8},
 {n:'Eel',w:'river',s:[0,1,2],t:'night',r:9,v:20,sz:[40,110],d:1.4},{n:'Ice Cod',w:'any',s:[3],t:'any',r:22,v:18,sz:[30,60],d:1.2},
 {n:'Moonfin',w:'any',s:[0,1,2,3],t:'night',r:3,v:60,sz:[25,40],d:1.8},{n:'Golden Koi',w:'lake',s:[0,1],t:'day',r:2,v:90,sz:[30,55],d:1.9},
 {n:'Prism Tetra',w:'crystal',s:[0,1,2,3],t:'any',r:12,v:45,sz:[8,16],d:1.2},{n:'Frost Pike',w:'ice',s:[0,1,2,3],t:'any',r:12,v:50,sz:[40,80],d:1.6},{n:'Ember Koi',w:'ember',s:[0,1,2,3],t:'any',r:12,v:55,sz:[25,50],d:1.6},{n:'Moss Loach',w:'moss',s:[0,1,2,3],t:'any',r:14,v:40,sz:[15,30],d:1.2},{n:'Blind Cavefish',w:'drip',s:[0,1,2,3],t:'any',r:14,v:42,sz:[20,40],d:1.3},
 {n:'Mudfin',w:'any',b:1,s:[0,1,2,3],t:'any',r:34,v:11,sz:[12,24],d:0.9},{n:'Bog Gar',w:'any',b:1,s:[0,1,2],t:'any',r:18,v:26,sz:[50,110],d:1.5},{n:'Azure Darter',w:'any',b:2,s:[0,1,2,3],t:'any',r:32,v:17,sz:[10,20],d:1.0},{n:'Glass Trout',w:'any',b:2,s:[0,1,2],t:'day',r:14,v:34,sz:[25,50],d:1.5},{n:'Highland Char',w:'any',hi:1,s:[0,1,2,3],t:'any',r:30,v:28,sz:[30,60],d:1.4},
 {n:'Glowfish',w:'cave',s:[0,1,2,3],t:'any',r:30,v:35,sz:[15,30],d:1.3},{n:'Crystal Eel',w:'cave',s:[0,1,2,3],t:'any',r:6,v:80,sz:[50,90],d:1.9},
 // the sea, the inlet, and fish that only come up in certain weather. deep: only far out, from a boat. dd: only around dawn and dusk.
 {n:'Mackerel',w:'sea',s:[0,1,2,3],t:'day',r:30,v:14,sz:[25,45],d:1.0},{n:'Sea Bream',w:'sea',s:[0,1,2,3],t:'any',r:24,v:18,sz:[20,45],d:1.1},{n:'Flounder',w:'sea',s:[0,1,2],t:'any',r:14,v:26,sz:[25,55],d:1.2},
 {n:'Squid',w:'sea',s:[0,1,2,3],t:'night',r:16,v:30,sz:[20,50],d:1.3},{n:'Sea Bass',w:'sea',s:[0,1,2,3],t:'any',dd:1,r:12,v:38,sz:[40,90],d:1.5},{n:'Storm Ray',w:'sea',s:[0,1,2,3],t:'any',wx:'rain',r:6,v:70,sz:[60,130],d:1.8},
 {n:'Bluefin Tuna',w:'sea',deep:1,s:[1,2],t:'day',r:5,v:95,sz:[90,200],d:2.0},{n:'Swordfish',w:'sea',deep:1,s:[0,1,2],t:'day',wx:'clear',r:2,v:150,sz:[150,280],d:2.2},
 {n:'Mullet',w:'inlet',s:[0,1,2,3],t:'any',r:26,v:13,sz:[20,45],d:1.0},{n:'Rain Loach',w:'any',s:[0,1,2],t:'any',wx:'rain',r:16,v:24,sz:[12,25],d:1.0},
 {n:'Old Whiskers',w:'lake',s:[0,1,2,3],t:'night',wx:'rain',r:1.5,v:220,sz:[140,190],d:2.3}];
// where and when a fish can be caught, in words
function fishWhere(f){const w={any:'Lakes and rivers',lake:'Lakes',river:'Rivers',sea:f.deep?'Far out at sea, from a boat':'The sea',inlet:'The inlet between the lake and the sea',cave:'Cave pools',crystal:'Crystal cave pools',ice:'Ice cave pools',ember:'Ember cave pools',moss:'Moss cave pools',drip:'Dripping cave pools'}[f.w]||'Somewhere';
 const o=[w+(f.b===1?' in the swamp':f.b===2?' in the meadows':f.hi?' on the highland':'')];if(f.dd)o.push('around dawn and dusk');else if(f.t==='day')o.push('by day');else if(f.t==='night')o.push('at night');if(f.wx==='rain')o.push('only in rain');if(f.wx==='clear')o.push('only in clear weather');
 if(f.s.length<4)o.push('in '+f.s.map(i=>['spring','summer','fall','winter'][i]).join(', '));return o.join(' · ')}
const FISHBY={};for(const f of FISH)FISHBY[f.n]=f;
const FISHC=[0x5aa0d8,0x7aa04a,0x9a7a5a,0xc8a050,0x6a6a5a,0x5a8a5a,0xe07a5a,0xe8c040,0x4a5a4a,0xa8c8e0,0xb8c8ff,0xf0b030,0xc8a0ff,0xbfe6ff,0xff7a3a,0x7ab060,0xe0e0e8,0x7a6a4a,0x5a7a3a,0x4ab8ff,0xc8f0ff,0xe8a0a0,0x6fe0d0,0xb48cff,0x4a8ad8,0xe8a0a0,0xc8b080,0xe0c8e8,0x8aa0b8,0x6a5ac8,0x3a5aa8,0x5a7ac8,0xb8c0c8,0x9ab8a0,0x5a5a8a];
const IT={};
function defItem(id,o){return IT[id]=Object.assign({id,n:id,stack:16,price:2,col:0x9a9aa6,ic:'chunk'},o)}
const SIZEN={S:'Small',M:'',L:'Large'},SIZEM={S:0.9,M:1,L:1.15};
[['wood','Wood','log',0x8b5a2b,2,'wood'],['plank','Planks','plank',0xc8955a,1,'wood'],['stone','Stone','chunk',0x8d9096,2,'stone'],['brick','Stone bricks','brick',0xa9a196,3,'stone'],['dirt','Dirt','chunk',0x7a5532,0,null],
 ['copper_ore','Copper ore','ore',0xd07a45,6,'copper'],['tin_ore','Tin ore','ore',0xd8dee4,7,'tin'],['iron_ore','Iron ore','ore',0xb0705a,10,'iron'],['coal','Coal','chunk',0x2a2a30,4,'coal'],['gold_ore','Gold ore','ore',0xe9c34a,30,'gold'],['gems','Gems','gem',0x9b6bff,40,'gems'],
 ['copper','Copper ingot','ingot',0xd07a45,14,'copper'],['bronze','Bronze ingot','ingot',0xc89a3a,20,'bronze'],['iron','Iron ingot','ingot',0xb8bcc4,24,'iron'],['steel','Steel ingot','ingot',0xdde3ea,40,'steel'],
 ['hide','Hide','hide',0x9a6b3c,6,'leather'],['leather','Leather','hide',0x6e4024,10,'leather'],['wool','Wool','wool',0xf2efe6,4,'wool'],['cloth','Cloth','plank',0xe8e0cc,9,'wool'],['feather','Feather','feather',0xffffff,1,null],['fiber','Plant fiber','wool',0x9ab86a,1,null],['essence','Shade essence','orb',0x9b6bff,12,'essence']
].forEach(([id,n,ic,col,price,good])=>defItem(id,{n,ic,col,price,good,cat:'mat'}));
[['beef','Raw beef','meat',0xc0392b,6,6],['pork','Raw pork','meat',0xe88a8a,6,6],['mutton','Raw mutton','meat',0xb85a4a,5,5],['chicken','Raw chicken','meat',0xf2c0a0,4,5],['egg','Egg','egg',0xf6eedb,2,4],['milk','Milk','bottle',0xffffff,3,6],
 ['berries','Berries','berry',0x7a3ad8,2,5],['mushroom','Mushroom','mush',0xc8a070,3,4],['wheat','Wheat','grain',0xe8c860,2,3],['carrot','Carrot','carrot',0xf08a2a,3,8],['potato','Potato','round',0xc8a46a,3,6],['pumpkin','Pumpkin','round',0xf08a1a,6,10],['flour','Flour','sack',0xf2efe6,3,0]
].forEach(([id,n,ic,col,price,food])=>defItem(id,{n,ic,col,price,food,good:['beef','pork','mutton','chicken'].includes(id)?'meat':'crops',cat:'food',raw:true}));
for(const k of['wheat','carrot','potato','pumpkin'])defItem('seed_'+k,{n:CROPS[k].n+' seeds',ic:'seed',col:CROPS[k].fruit||CROPS[k].ripe,price:1.5,cat:'seed',crop:k});
FISH.forEach((f,i)=>{for(const s of['S','M','L'])defItem('fish:'+f.n+':'+s,{n:(SIZEN[s]?SIZEN[s]+' ':'')+f.n,ic:'fish',col:FISHC[i],price:Math.round(f.v*SIZEM[s]),food:10,good:'fish',cat:'fish',fish:f.n,size:s,raw:true});
 defItem('smoked:'+f.n,{n:'Smoked '+f.n,ic:'fish',col:0x8a5a2a,price:Math.round(f.v*2.2),food:22,good:'fish',cat:'smoked',fish:f.n})});
const DISHES=[['grilled_fish','Grilled fish',0xd8a060,25,0,8],['steak','Steak',0x8a3a2a,32,6,14],['roast_pork','Roast pork',0xc87a5a,30,5,13],['mutton_skewer','Mutton skewer',0xa85a3a,26,4,11],['roast_chicken','Roast chicken',0xd8a050,26,4,10],
 ['fried_egg','Fried egg',0xf6e080,14,0,5],['baked_potato','Baked potato',0xb8904a,16,0,6],['roast_carrot','Roast carrot',0xe07a2a,13,0,6],['flatbread','Flatbread',0xe0c080,18,0,6],
 ['fish_stew','Fish stew',0xc8a070,45,12,24],['beef_stew','Beef stew',0x8a4a2a,50,14,26],['veggie_soup','Vegetable soup',0xd8a040,40,8,18],['pumpkin_soup','Pumpkin soup',0xf09a3a,36,6,16],['mushroom_soup','Mushroom soup',0xb89a7a,32,6,14],
 ['porridge','Porridge',0xe8dcc0,28,4,10],['chowder','Fish chowder',0xf0e8d8,44,10,24],['omelette','Omelette',0xf2d060,28,6,12],['berry_jam','Berry jam',0x8a2a6a,16,0,10],['jerky','Jerky',0x6a3a2a,24,4,14],['smoked_chicken','Smoked chicken',0x9a6a3a,26,5,12]];
for(const[id,n,col,food,heal,price]of DISHES)defItem(id,{n,ic:['steak','roast_pork','mutton_skewer','roast_chicken','jerky','smoked_chicken'].includes(id)?'meat':['grilled_fish'].includes(id)?'fish':['fried_egg','baked_potato','roast_carrot','flatbread'].includes(id)?'round':'bowl',col,food,heal,price,good:'crops',cat:'dish'});
const TOOLK={axe:'Axe',pick:'Pickaxe',hoe:'Hoe',shovel:'Shovel',sword:'Sword',rod:'Fishing rod',spear:'Spear'};
const TOOLP=[12,28,55,95,150,230];
for(const k in TOOLK)for(let t=0;t<6;t++){if(k==='spear'&&t<2)continue;defItem(k+'_'+t,{n:TIERN[t]+' '+TOOLK[k].toLowerCase(),ic:k,col:TIERC[t],stack:1,tier:t,tool:k,price:Math.round(TOOLP[t]*(k==='sword'?1.3:k==='rod'?1.1:1)),cat:k==='sword'||k==='spear'?'weapon':'tool'})}
defItem('hammer',{n:'Builder\'s hammer',ic:'hammer',col:0x8a8f96,stack:1,tool:'hammer',price:10,cat:'tool'});
const ARMS={helm:['Helmet',1,3,'helm'],chest:['Chestplate',3,6,'chest'],legs:['Leggings',2,5,'legs'],boots:['Boots',1,2,'boots']};
for(const s in ARMS)for(let t=0;t<5;t++)defItem(s+'_'+t,{n:ARMN[t]+' '+ARMS[s][0].toLowerCase(),ic:ARMS[s][3],col:ARMC[t],stack:1,slot:s,tier:t,armor:Math.round(ARMS[s][1]*(1+t*0.75)*10)/10,price:Math.round((20+t*40)*ARMS[s][1]),cat:'armor'});
defItem('bucket',{n:'Fish bucket',ic:'bucket',col:0x8a8f96,stack:1,price:8,cat:'tool'});
// bait: the first bait in your pack goes on the hook each cast, and one is used up whenever something bites
defItem('bait_worm',{n:'Worms',ic:'seed',col:0xd88a8a,price:1.2,cat:'bait',tip:'Fish bite sooner'});defItem('bait_shrimp',{n:'Shrimp',ic:'seed',col:0xffa07a,price:3,cat:'bait',tip:'Sea fish and uncommon fish bite more'});defItem('bait_glow',{n:'Glow lures',ic:'gem',col:0x7affd0,price:9,cat:'bait',tip:'Rare fish and night fish bite far more'});
defItem('charm',{n:'Lucky charm',ic:'gem',col:0xffd84a,stack:1,price:0,cat:'trinket',tip:'A gift from a close friend. Rare fish find you more often.'});
defItem('pot',{n:'Cooking pot',ic:'pot',col:0x5d5a55,stack:1,price:20,cat:'tool'});
const itemName=s=>s?IT[s.id]?IT[s.id].n:s.id:'';
const hexc=c=>'#'+c.toString(16).padStart(6,'0');

// ---- icons ----
const ICT={chunk:'<path d="M4 16l3-8 7-3 6 6-1 7-8 2z" fill="%C" stroke="#0007"/>',ore:'<path d="M4 16l3-8 7-3 6 6-1 7-8 2z" fill="#7d838c" stroke="#0007"/><circle cx="9" cy="12" r="2.2" fill="%C"/><circle cx="14" cy="9" r="1.7" fill="%C"/><circle cx="15" cy="15" r="1.9" fill="%C"/>',
 gem:'<path d="M12 3l7 7-7 11-7-11z" fill="%C" stroke="#fff8"/>',log:'<rect x="2" y="8" width="18" height="9" rx="4.5" fill="%C"/><ellipse cx="19" cy="12.5" rx="2.8" ry="4.5" fill="#d9b98a" stroke="#7a5532"/>',
 plank:'<rect x="3" y="6" width="18" height="5" fill="%C" stroke="#0006"/><rect x="3" y="13" width="18" height="5" fill="%C" stroke="#0006"/>',brick:'<rect x="3" y="6" width="8" height="5" fill="%C" stroke="#0006"/><rect x="13" y="6" width="8" height="5" fill="%C" stroke="#0006"/><rect x="7" y="13" width="10" height="5" fill="%C" stroke="#0006"/>',
 ingot:'<path d="M3 17l3-7h12l3 7z" fill="%C" stroke="#0007"/><path d="M6 10l2-3h8l2 3z" fill="#fff6"/>',fish:'<path d="M2 12q7-7 14 0q-7 7-14 0z" fill="%C" stroke="#0005"/><path d="M15 12l6-5v10z" fill="%C" stroke="#0005"/><circle cx="6" cy="11" r="1.2" fill="#000"/>',
 meat:'<path d="M5 9q6-6 13 1q3 8-6 9q-9-2-7-10z" fill="%C" stroke="#0005"/><circle cx="15" cy="15" r="2.2" fill="#f2ead8"/>',bowl:'<ellipse cx="12" cy="11" rx="8.5" ry="3" fill="%C"/><path d="M3.5 11h17q-1.5 8-8.5 8t-8.5-8z" fill="#9a6b3c" stroke="#0006"/>',
 round:'<circle cx="12" cy="13" r="7" fill="%C" stroke="#0005"/><path d="M12 6l2-3" stroke="#4f9a3a" stroke-width="2.4"/>',grain:'<path d="M12 21V6" stroke="#b89a40" stroke-width="2"/><ellipse cx="12" cy="6" rx="2.4" ry="3.5" fill="%C"/><ellipse cx="9" cy="11" rx="2.2" ry="3" fill="%C"/><ellipse cx="15" cy="11" rx="2.2" ry="3" fill="%C"/><ellipse cx="9" cy="16" rx="2.2" ry="3" fill="%C"/><ellipse cx="15" cy="16" rx="2.2" ry="3" fill="%C"/>',
 carrot:'<path d="M7 9h10l-5 13z" fill="%C" stroke="#0005"/><path d="M10 9l-2-5M12 9V3M14 9l2-5" stroke="#4f9a3a" stroke-width="2"/>',sack:'<path d="M7 7h10l3 13H4z" fill="%C" stroke="#0006"/><path d="M9 7l3-3 3 3" stroke="#7a5532" stroke-width="2" fill="none"/>',
 seed:'<path d="M7 9q5-5 10 0v8q-5 5-10 0z" fill="#a0784a" stroke="#0006"/><circle cx="12" cy="13" r="2.4" fill="%C"/>',egg:'<ellipse cx="12" cy="13" rx="6" ry="8" fill="%C" stroke="#0004"/>',bottle:'<path d="M10 3h4v4l3 3v11H7V10l3-3z" fill="%C" stroke="#0006"/>',
 berry:'<circle cx="9" cy="14" r="3.5" fill="%C"/><circle cx="15" cy="14" r="3.5" fill="%C"/><circle cx="12" cy="9" r="3.5" fill="%C"/>',mush:'<path d="M4 12q8-11 16 0z" fill="%C" stroke="#0006"/><rect x="10" y="12" width="4" height="8" fill="#f2ead8"/>',
 hide:'<path d="M6 4l4 3h4l4-3 2 8-3 9H7l-3-9z" fill="%C" stroke="#0006"/>',wool:'<circle cx="12" cy="12" r="7.5" fill="%C" stroke="#0004"/><path d="M6 10q6-3 12 2M6 14q6-3 12 2" stroke="#0003" fill="none" stroke-width="1.5"/>',
 feather:'<path d="M18 3q-12 3-12 17l2 1q2-12 10-18z" fill="%C" stroke="#0004"/>',orb:'<circle cx="12" cy="12" r="7" fill="%C"/><circle cx="10" cy="10" r="2.5" fill="#fff8"/>',
 helm:'<path d="M5 15q0-10 7-10t7 10v3H5z" fill="%C" stroke="#0007"/><rect x="5" y="14" width="14" height="2.5" fill="#0003"/>',chest:'<path d="M5 6l4-2h6l4 2 2 6-3 1v8H6v-8l-3-1z" fill="%C" stroke="#0007"/>',
 legs:'<path d="M6 4h12v6l-1 11h-4l-1-9-1 9H7L6 10z" fill="%C" stroke="#0007"/>',boots:'<path d="M5 6h5v9h7q3 0 3 3v2H5z" fill="%C" stroke="#0007"/>',
 block:'<path d="M4 8l8-4 8 4v9l-8 4-8-4z" fill="%C" stroke="#0007"/><path d="M4 8l8 4 8-4M12 12v9" stroke="#0005" fill="none"/>',wall:'<rect x="3" y="4" width="18" height="16" fill="%C" stroke="#0007"/><path d="M3 9h18M3 15h18M9 4v5M15 9v6M9 15v5" stroke="#0005"/>',
 roof:'<path d="M2 17L12 5l10 12z" fill="%C" stroke="#0007"/>',door:'<rect x="6" y="3" width="12" height="18" fill="%C" stroke="#0007"/><circle cx="15" cy="12" r="1.2" fill="#e9c34a"/>',
 fire:'<path d="M4 19h16" stroke="#6b4a2e" stroke-width="3"/><path d="M12 4q5 6 2 10q4-1 3-5q4 6-5 10q-9-4-4-10q1 3 3 2q-3-4 1-7z" fill="#ffa53a" stroke="none"/>',pot:'<path d="M5 9h14v7q0 4-7 4t-7-4z" fill="%C" stroke="#0007"/><path d="M4 9h16" stroke="#0007" stroke-width="2"/>',
 box:'<rect x="4" y="7" width="16" height="12" fill="%C" stroke="#0007"/><rect x="4" y="7" width="16" height="4" fill="#0002"/><rect x="11" y="10" width="2" height="3" fill="#e9c34a"/>',bed:'<rect x="3" y="11" width="18" height="6" fill="#8b5a2b"/><rect x="3" y="8" width="18" height="4" fill="%C"/><rect x="4" y="7" width="5" height="3" fill="#fff"/>',
 torch:'<path d="M11 10h2v11h-2z" fill="#6b4a2e" stroke="none"/><path d="M12 2q4 4 1 8h-2q-3-4 1-8z" fill="#ffa53a" stroke="none"/>',bench:'<rect x="3" y="8" width="18" height="4" fill="%C" stroke="#0007"/><path d="M5 12v8M19 12v8" stroke="#6b4a2e" stroke-width="2.5"/>',
 furnace:'<rect x="4" y="4" width="16" height="17" fill="%C" stroke="#0007"/><rect x="8" y="12" width="8" height="6" fill="#ff8a3a"/>',anvil:'<path d="M3 8h14l4 3h-6v3h-6v-3H3z" fill="%C" stroke="#0007"/><rect x="8" y="14" width="6" height="7" fill="%C"/>',
 bucket:'<path d="M5 8h14l-2 12H7z" fill="#8a8f96" stroke="#0007"/><path d="M5 8q7-8 14 0" stroke="#555" fill="none" stroke-width="1.5"/><path d="M7 11h10" stroke="#5aa0d8" stroke-width="2.5"/>',
 stand:'<path d="M4 9h16l-2-4H6z" fill="#a77bff" stroke="none"/><path d="M6 9v11M18 9v11M5 15h14"/>',spear:'<path d="M5 20L18 6" stroke="#8b5a2b" stroke-width="2.4"/><path d="M17 7l4-4-1 6z" fill="%C"/>',
 hammer:'<path d="M7 21l7-10" stroke="#8b5a2b" stroke-width="2.4"/><path d="M10 6l6-3 4 6-6 3z" fill="%C"/>',
 rod:'<path d="M4 20L19 4"/><circle cx="7" cy="17" r="2.4"/><path d="M19 4v9q0 3-2 3"/>',axe:'<path d="M6 21L16 6"/><path d="M13 3q7 1 7 8l-6-3z" fill="%C" stroke="none"/>',
 pick:'<path d="M8 21L15 8"/><path d="M4 9q8-8 16 0" stroke="%C" stroke-width="3"/>',hoe:'<path d="M7 21L15 5"/><path d="M15 5l5 3-2 3" stroke="%C" stroke-width="3"/>',
 shovel:'<path d="M12 3v11"/><path d="M8 14h8v4q-4 5-8 0z" fill="%C" stroke="none"/>',sword:'<path d="M12 2v14" stroke="%C" stroke-width="3"/><path d="M8 16h8M12 16v5"/>'};
// detailed tool icons: wooden handle with leather grip, tier-coloured metal with a bright edge
const HND='<path d="M%s" stroke="#3a2412" stroke-width="3.6" stroke-linecap="round"/><path d="M%s" stroke="#9a6b3c" stroke-width="2.2" stroke-linecap="round"/>';
const hnd=p=>HND.replace(/%s/g,p);const GRIP=(x,y)=>'<path d="M'+x+' '+y+'l2.2-2.2" stroke="#4a2c18" stroke-width="3.4"/>';
Object.assign(ICT,{
 axe:hnd('6 21L15 8')+GRIP(6.6,19.2)+'<path d="M12.5 4.5l5.2-1.4q3.4 3.8 1.6 9.6l-5.2-1.2z" fill="%C" stroke="#0009" stroke-width=".8"/><path d="M18.3 4q2.2 3.4.9 8.1" stroke="#fffc" stroke-width="1.1" fill="none"/><rect x="12.4" y="6.3" width="3.4" height="4.4" rx=".6" fill="#0004"/>',
 pick:hnd('7 21L14 9')+GRIP(7.6,19.2)+'<path d="M3.5 8.2Q11 1.5 21 6.8l-1.2 1.6Q12 4.6 5 9.6z" fill="%C" stroke="#0009" stroke-width=".8"/><path d="M5 8.2Q11 3.4 19.6 6.6" stroke="#fffb" stroke-width=".9" fill="none"/><rect x="11.6" y="5.4" width="3.6" height="3.4" rx=".6" fill="#0005"/>',
 hoe:hnd('6 21L16 5')+GRIP(6.6,19.2)+'<path d="M14.5 4.2l2.4-1.3 4.6 3.5-1.6 2.4z" fill="%C" stroke="#0009" stroke-width=".8"/><path d="M17.4 3.4l3.6 2.8" stroke="#fffc" stroke-width="1"/>',
 shovel:hnd('5 22L13.5 11')+'<path d="M3.2 20.3l3.4 3.4" stroke="#3a2412" stroke-width="2.6" stroke-linecap="round"/><path d="M12.6 10.2l3.6-4.4q4.2-2.4 5.3-.8t-.8 5.3l-4.4 3.6z" fill="%C" stroke="#0009" stroke-width=".8"/><path d="M17 6.4q3-1.3 3.6-.6" stroke="#fffc" stroke-width="1" fill="none"/><path d="M14.6 9.6l3.6-3.2" stroke="#0004" stroke-width="1"/>',
 sword:'<path d="M14.2 3.4L20.6 3.4 20.6 9.8 9.4 21 3 21 3 14.6z" fill="none"/><path d="M8.6 15.4L19.8 4.2l.8 2.6-10.6 10.6z" fill="%C" stroke="#0009" stroke-width=".8"/><path d="M9.6 15.8L20 5.4" stroke="#fffc" stroke-width=".9"/><path d="M5.6 12.4l6 6" stroke="#6b5232" stroke-width="2.6" stroke-linecap="round"/><path d="M4.6 19.4l3.2-3.2" stroke="#3a2412" stroke-width="2.8" stroke-linecap="round"/><circle cx="3.8" cy="20.2" r="1.6" fill="#c8a040" stroke="#0008" stroke-width=".6"/>',
 spear:hnd('3.5 21.5L15 10')+GRIP(5.6,18.6)+'<path d="M14 9.2q1.8-4.4 7.2-6.2-1.8 5.4-6.2 7.2z" fill="%C" stroke="#0009" stroke-width=".8"/><path d="M15.4 8.6l4.6-4.4" stroke="#fffb" stroke-width=".9"/><path d="M13.6 9.6l2 2" stroke="#4a2c18" stroke-width="2"/>',
 hammer:hnd('6 21L13.6 10')+GRIP(6.6,19.2)+'<path d="M8.8 7.2l5-3.6 4.4 6-5 3.6z" fill="#7d838c" stroke="#0009" stroke-width=".8"/><path d="M16.8 8.2l3.4 1.4M16 9.4l2.4 2.8" stroke="#5d636c" stroke-width="1.6" stroke-linecap="round"/><path d="M9.4 6.6l2.6-1.9" stroke="#fff9" stroke-width="1"/>',
 rod:'<path d="M4 20.5L20 3.5" stroke="%C" stroke-width="1.6" stroke-linecap="round"/><path d="M4 20.5L8 16.3" stroke="#c8a070" stroke-width="3" stroke-linecap="round"/><circle cx="9.2" cy="16.4" r="2.6" fill="#5d636c" stroke="#0009" stroke-width=".7"/><circle cx="9.2" cy="16.4" r=".9" fill="#c8ccd2"/><path d="M20 3.5q2 7-1 11" stroke="#fff9" stroke-width=".6" fill="none"/><circle cx="19" cy="14.8" r="1.1" fill="#e54b4b"/><circle cx="13.6" cy="10" r=".7" fill="none" stroke="#c8ccd2" stroke-width=".5"/><circle cx="16.8" cy="6.6" r=".6" fill="none" stroke="#c8ccd2" stroke-width=".5"/>'});
function iconSVG(id){const d=IT[id];if(!d)return'';return'<svg viewBox="0 0 24 24">'+(ICT[d.ic]||ICT.chunk).replace(/%C/g,hexc(d.col))+'</svg>'}

// ================= INVENTORY =================
const SLOT_MAX={inv:16,chest:16,bucket:4,armor:1,smoker:1,stock:16};
const ARMSL=['helm','chest','legs','boots'];
function stackMax(c,id){return Math.min(IT[id]?IT[id].stack:16,SLOT_MAX[c]||16)}
function canHold(c,i,s){if(!s)return true;if(c==='armor')return IT[s.id]&&IT[s.id].slot===ARMSL[i];if(c==='bucket')return IT[s.id]&&IT[s.id].cat==='fish';if(c==='smoker')return IT[s.id]&&(IT[s.id].cat==='fish'||['beef','pork','mutton','chicken'].includes(s.id));return true}
const sameStack=(a,b)=>a&&b&&a.id===b.id&&!a.d&&!b.d;
function addTo(arr,c,id,n,d){if(d){for(let i=0;i<arr.length;i++)if(!arr[i]&&canHold(c,i,{id})){arr[i]={id,n:1,d};return n-1}return n}
 const mx=stackMax(c,id);for(let i=0;i<arr.length&&n>0;i++){const s=arr[i];if(s&&s.id===id&&!s.d&&s.n<mx){const k=Math.min(n,mx-s.n);s.n+=k;n-=k}}
 for(let i=0;i<arr.length&&n>0;i++)if(!arr[i]&&canHold(c,i,{id})){const k=Math.min(n,mx);arr[i]={id,n:k};n-=k}return n}
function addItem(id,n,d){const left=addTo(player.inv,'inv',id,n||1,d);updHotbar();return left}
function giveOrDrop(id,n,d){const left=addItem(id,n,d);if(left>0){spawnDrop(id,left,player.x+dir.x*1.2,player.y+1,player.z+dir.z*1.2,d);toast('Your inventory is full — dropped '+left+' '+IT[id].n.toLowerCase()+'.')}}
function countItem(pred){let n=0;const f=typeof pred==='function'?pred:(s=>s.id===pred);for(const s of player.inv)if(s&&f(s))n+=s.n;return n}
function removeItem(pred,n){const f=typeof pred==='function'?pred:(s=>s.id===pred);for(let i=player.inv.length-1;i>=0&&n>0;i--){const s=player.inv[i];if(s&&f(s)){const k=Math.min(n,s.n);s.n-=k;n-=k;if(!s.n)player.inv[i]=null}}updHotbar();return n===0}
const takeOne=pred=>{for(let i=0;i<player.inv.length;i++){const s=player.inv[i];if(s&&pred(s)){const id=s.id;s.n--;if(!s.n)player.inv[i]=null;updHotbar();return id}}return null};
const held=()=>player.inv[player.sel];
const heldDef=()=>{const s=held();return s?IT[s.id]:null};
function bestTool(kind){let b=-1;for(const s of player.inv){const d=s&&IT[s.id];if(d&&d.tool===kind&&d.tier>b)b=d.tier}return b}
function bucketOf(){return player.inv.find(s=>s&&s.id==='bucket')}
function armorValue(){let a=0;for(const k of ARMSL){const s=player.armor[k];if(s)a+=IT[s.id].armor}return a}

// ---- dropped items ----
const drops=[];const dropMeshes=[];
function spawnDrop(id,n,x,y,z,d){drops.push({id,n,d,x,y,z,vy:2,t:0,ry:R()*TAU})}
function dropsUpdate(dt){let used=0;for(let i=drops.length-1;i>=0;i--){const o=drops[i];o.t+=dt;const g=inCave?caveH(o.x,o.z):getH(o.x,o.z);o.vy-=14*dt;o.y+=o.vy*dt;if(o.y<g+0.2){o.y=g+0.2;o.vy=0}
  if(o.t>0.6&&Math.hypot(o.x-player.x,o.z-player.z)<1.7&&Math.abs(o.y-player.y-0.5)<2.2&&!player.dead){const left=addItem(o.id,o.n,o.d);if(left<o.n){sfx('pickup');if(left===0){drops.splice(i,1);continue}o.n=left}}
  if(o.t>600){drops.splice(i,1);continue}
  if(used<40&&Math.abs(o.x-player.x)<60&&Math.abs(o.z-player.z)<60){let m=dropMeshes[used];if(!m){m=new THREE.Mesh(G.box,matC(0xffffff));m.castShadow=true;scene.add(m);dropMeshes.push(m)}m.visible=true;m.material=matC(IT[o.id]?IT[o.id].col:0xffffff);m.scale.setScalar(0.32);m.position.set(o.x,o.y+0.12+Math.sin(o.t*3)*0.06,o.z);m.rotation.set(0.4,o.ry+o.t*1.5,0.3);used++}}
 for(let i=used;i<dropMeshes.length;i++)dropMeshes[i].visible=false}

// ================= CRAFTING =================
const RECIPES=[];
function rec(out,n,inp,st,cat){RECIPES.push({out,n:n||1,in:inp,st:st||null,cat:cat||(IT[out]&&IT[out].cat)||'mat'})}
rec('plank',4,{wood:1},null,'mat');rec('brick',2,{stone:2},'bench','mat');rec('flour',1,{wheat:3},null,'mat');rec('leather',1,{hide:1},'bench','mat');rec('cloth',1,{wool:2},'bench','mat');rec('cloth',1,{fiber:5},'bench','mat');
rec('copper',1,{copper_ore:2,wood:1},'furnace','mat');rec('bronze',2,{copper:1,tin_ore:2},'furnace','mat');rec('iron',1,{iron_ore:2,coal:1},'furnace','mat');rec('steel',1,{iron:2,coal:2},'furnace','mat');
rec('hammer',1,{plank:2,stone:2},null,'tool');rec('pot',1,{copper:3},'bench','tool');rec('bucket',1,{plank:4},'bench','tool');
for(const k of['axe','pick','hoe','shovel','sword','rod','spear'])for(let t=0;t<6;t++){if(k==='spear'&&t<2)continue;const id=k+'_'+t,m={axe:3,pick:3,hoe:2,shovel:2,sword:4,rod:1,spear:2}[k];
 if(t===0)rec(id,1,k==='rod'?{plank:3}:k==='sword'?{plank:4}:{plank:3},null);else if(t===1)rec(id,1,k==='rod'?{plank:2,stone:1,wool:1}:{plank:k==='sword'?1:2,stone:m+1},'bench');
 else rec(id,1,Object.assign({plank:k==='sword'?1:k==='spear'?3:2,[INGOT[t]]:m},k==='rod'?{wool:1}:{}),'anvil')}
const ARMQ={helm:3,chest:6,legs:5,boots:2};
for(const s in ARMQ)for(let t=0;t<5;t++)rec(s+'_'+t,1,t===0?{leather:ARMQ[s]+(s==='boots'?1:0)}:{[INGOT[t+1]]:ARMQ[s],leather:1},t===0?'bench':'anvil','armor');
const STN={bench:'Workbench',furnace:'Furnace',anvil:'Anvil'};
function nearStation(st){if(!st)return true;for(const ch of chunksNear(player.x,player.z,6))for(const p of ch.pieces||[])if(PIECES[p.t].station===st&&Math.hypot(p.x-player.x,p.z-player.z)<5)return true;return false}
const haveAll=inp=>Object.keys(inp).every(k=>countItem(k)>=inp[k]);
function craft(r,times){let made=0;for(let i=0;i<times;i++){if(!haveAll(r.in)||!nearStation(r.st))break;for(const k in r.in)removeItem(k,r.in[k]);giveOrDrop(r.out,r.n,r.out==='bucket'?{cap:3}:null);made++}if(made){sfx(r.st==='anvil'?'anvil':'craft');toast('Crafted '+(r.n*made>1?r.n*made+' × ':'')+IT[r.out].n.toLowerCase()+'.')}return made}

// ================= BUILDING PIECES =================
const PIECES={};
function defP(t,o){PIECES[t]=Object.assign({t,snap:'free',col:[],occ:false,rec:{}},o);defItem('p_'+t,{n:o.n,ic:o.ic||'block',col:o.icol||0xb07a44,price:o.price||4,place:t,stack:o.stack||16,cat:'build'});if(!o.norec)rec('p_'+t,o.out||1,o.rec,o.st===undefined?'bench':o.st,'build')}
const WD=0xb07a44,WD2=0x8b5a2b,ST=0xa3a7ad,ST2=0x7d838c;
for(const[m,c1,c2,mat,mn,rc]of[['w',WD,WD2,'plank','Wooden',0xa0522d],['s',ST,ST2,'brick','Stone',0x4a5568]]){
 const lines=(w,h,d,y0)=>{const o=[];for(let y=y0+0.45;y<y0+h-0.1;y+=0.65)o.push(part(G.box,0,y,0,w+0.02,0.05,d+0.02,c2));return o};
 defP('foundation_'+m,{n:mn+' foundation',snap:'grid',ic:'block',icol:c1,parts:()=>[part(G.box,0,0.3,0,2,0.6,2,c1),part(G.box,0,0.61,0,1.9,0.02,1.9,c2)],col:[[0,0.3,0,1,0.3,1]],rec:{[mat]:4}});
 defP('floor_'+m,{n:mn+' floor',snap:'grid',ic:'plank',icol:c1,parts:()=>[part(G.box,0,0.06,0,2,0.12,2,c1),part(G.box,-0.5,0.125,0,0.04,0.01,2,c2),part(G.box,0.5,0.125,0,0.04,0.01,2,c2)],col:[[0,0.06,0,1,0.06,1]],rec:{[mat]:2}});
 defP('wall_'+m,{n:mn+' wall',snap:'edge',ic:'wall',icol:c1,parts:()=>[part(G.box,0,1.3,0,2,2.6,0.2,c1),...lines(2,2.6,0.2,0)],col:[[0,1.3,0,1,1.3,0.1]],occ:true,rec:{[mat]:4}});
 defP('window_'+m,{n:mn+' window wall',snap:'edge',ic:'wall',icol:c1,parts:()=>[part(G.box,0,0.45,0,2,0.9,0.2,c1),part(G.box,0,2.25,0,2,0.7,0.2,c1),part(G.box,-0.75,1.35,0,0.5,0.9,0.2,c1),part(G.box,0.75,1.35,0,0.5,0.9,0.2,c1),part(G.box,0,0.88,0,1.16,0.07,0.34,c2),part(G.box,0,1.83,0,1.1,0.06,0.26,c2),part(G.box,-0.52,1.35,0,0.06,0.9,0.26,c2),part(G.box,0.52,1.35,0,0.06,0.9,0.26,c2)],col:[[0,1.3,0,1,1.3,0.1]],occ:true,rec:{[mat]:4}});
 defP('doorway_'+m,{n:mn+' doorway',snap:'edge',ic:'wall',icol:c1,parts:()=>[part(G.box,-0.75,1.3,0,0.5,2.6,0.2,c1),part(G.box,0.75,1.3,0,0.5,2.6,0.2,c1),part(G.box,0,2.4,0,1,0.4,0.2,c1),part(G.box,0,2.18,0,1.04,0.06,0.24,c2)],col:[[-0.75,1.3,0,0.25,1.3,0.1],[0.75,1.3,0,0.25,1.3,0.1],[0,2.4,0,0.5,0.2,0.1]],occ:false,rec:{[mat]:3}});
 defP('roof_'+m,{n:mn+' roof',snap:'grid',ic:'roof',icol:rc,parts:()=>[part(G.box,0,0.72,0,2.2,0.14,2.45,rc,0,-0.62),part(G.box,0,1.48,-1.0,2.25,0.12,0.25,c2)],col:[],pick:[[0,0.7,0,1,0.7,1]],rec:{[mat]:3}});
 defP('stairs_'+m,{n:mn+' stairs',snap:'grid',ic:'block',icol:c1,parts:()=>{const o=[];for(let i=0;i<6;i++)o.push(part(G.box,0,(i+1)*0.217,-1+i*0.333+0.167,2,0.12,0.333,c1),part(G.box,0,(i+1)*0.217/2,-1+i*0.333+0.167,1.9,(i+1)*0.217,0.3,c2));return o},ramp:1.3,pick:[[0,0.65,0,1,0.65,1]],rec:{[mat]:4}});
 defP('pillar_'+m,{n:mn+' pillar',snap:'corner',ic:'block',icol:c1,parts:()=>[part(G.box,0,1.3,0,0.36,2.6,0.36,c1),part(G.box,0,0.08,0,0.5,0.16,0.5,c2),part(G.box,0,2.55,0,0.5,0.1,0.5,c2)],col:[[0,1.3,0,0.18,1.3,0.18]],occ:true,rec:{[mat]:2}});
}
defP('door',{n:'Door',snap:'edge',ic:'door',icol:WD,door:1,parts:()=>[part(G.box,0,1.03,0,0.95,2.05,0.07,WD),part(G.box,0,1.6,0.05,0.8,0.08,0.03,WD2),part(G.box,0,0.5,0.05,0.8,0.08,0.03,WD2),part(G.box,0.37,1.05,0.06,0.06,0.06,0.06,0xe9c34a),part(G.box,0.37,1.05,-0.06,0.06,0.06,0.06,0xe9c34a)],hinge:-0.48,col:[[0,1.03,0,0.48,1.03,0.05]],rec:{plank:4}});
defP('fence',{n:'Fence',snap:'edge',ic:'bench',icol:WD2,parts:()=>[part(G.box,-0.95,0.55,0,0.14,1.1,0.14,WD2),part(G.box,0.95,0.55,0,0.14,1.1,0.14,WD2),part(G.box,0,0.45,0,2,0.09,0.07,0x8b6a42),part(G.box,0,0.85,0,2,0.09,0.07,0x8b6a42)],col:[[0,0.55,0,1,0.55,0.08]],occ:true,rec:{plank:2},out:2});
defP('gate',{n:'Fence gate',snap:'edge',ic:'door',icol:0xa07a4a,door:1,parts:()=>[part(G.box,0.95,0.6,0,1.8,0.95,0.06,0xa07a4a),part(G.box,0.95,0.6,0.04,1.9,0.09,0.04,WD2,0,0,0.3)],hinge:-0.95,col:[[0,0.55,0,1,0.55,0.08]],rec:{plank:3}});
defP('torch',{n:'Torch',ic:'torch',icol:0xffa53a,parts:()=>[part(G.cyl5,0,0.6,0,0.05,1.2,0.05,WD2),part(G.box,0,1.2,0,0.12,0.12,0.12,0x3a2a1a)],flame:[0,1.32,0,0.35],pick:[[0,0.7,0,0.2,0.7,0.2]],rec:{wood:1,coal:1},out:4,st:null});
defP('chest',{n:'Chest',ic:'box',icol:WD,parts:()=>[part(G.box,0,0.3,0,0.9,0.6,0.6,WD),part(G.box,0,0.65,0,0.92,0.12,0.62,WD2),part(G.box,0,0.45,0.31,0.12,0.16,0.03,0xe9c34a),part(G.box,-0.4,0.35,0,0.04,0.7,0.62,0x5d5a55),part(G.box,0.4,0.35,0,0.04,0.7,0.62,0x5d5a55)],col:[[0,0.36,0,0.46,0.36,0.31]],inter:'chest',rec:{plank:8}});
defP('bed',{n:'Bed',ic:'bed',icol:0x9b6bff,parts:()=>[part(G.box,0,0.22,0,1.1,0.3,2.1,WD2),part(G.box,0,0.42,0.05,1,0.14,1.95,0xf2f2f4),part(G.box,0,0.5,0.35,1.04,0.1,1.3,0x9b6bff),part(G.box,0,0.55,-0.75,0.7,0.12,0.35,0xffffff),part(G.box,0,0.6,-1.03,1.1,0.8,0.08,WD2)],col:[[0,0.25,0,0.55,0.25,1.05]],inter:'bed',rec:{plank:6,wool:3}});
defP('bench',{n:'Workbench',ic:'bench',icol:WD,parts:()=>[part(G.box,0,0.85,0,1.6,0.12,0.8,WD),...[[-0.7,-0.32],[0.7,-0.32],[-0.7,0.32],[0.7,0.32]].map(([a,b])=>part(G.box,a,0.4,b,0.1,0.8,0.1,WD2)),part(G.box,0.4,0.97,0,0.4,0.1,0.15,0x8a8f96),part(G.box,-0.35,0.96,0.1,0.5,0.06,0.3,0xd9b98a)],col:[[0,0.46,0,0.8,0.46,0.4]],station:'bench',rec:{plank:8},st:null});
defP('furnace',{n:'Furnace',ic:'furnace',icol:ST,parts:()=>[part(G.box,0,0.7,0,1.2,1.4,1.2,ST),part(G.box,0,0.45,0.58,0.55,0.45,0.08,0x2a1a10),part(G.box,0,1.6,0,0.35,0.5,0.35,ST2)],glow:[0,0.45,0.6],col:[[0,0.7,0,0.6,0.7,0.6]],station:'furnace',rec:{stone:14}});
defP('anvil',{n:'Anvil',ic:'anvil',icol:0x5d5a55,parts:()=>[part(G.box,0,0.25,0,0.5,0.5,0.4,0x6b4a2e),part(G.box,0,0.6,0,0.9,0.2,0.3,0x4a4a52),part(G.cone4,0.55,0.62,0,0.12,0.4,0.14,0x4a4a52,0,0,-Math.PI/2)],col:[[0,0.36,0,0.46,0.36,0.2]],station:'anvil',rec:{iron:5}});
defP('campfire',{n:'Campfire',ic:'fire',icol:0xffa53a,parts:()=>{const o=[];for(let i=0;i<8;i++){const a=i/8*TAU;o.push(part(G.dode,Math.cos(a)*0.7,0.12,Math.sin(a)*0.7,0.22,0.18,0.22,0x8d9096,a))}o.push(part(G.box,0,0.14,0,1,0.16,0.16,0x5e3f26,0.5),part(G.box,0,0.18,0,1,0.16,0.16,0x5e3f26,-0.6));return o},flame:[0,0.05,0,0.75],pick:[[0,0.3,0,0.75,0.3,0.75]],inter:'cook',rec:{wood:3,stone:4},st:null});
defP('smoker',{n:'Smoker',ic:'furnace',icol:WD2,parts:()=>[part(G.box,0,0.3,0,1.2,0.6,0.9,ST2),part(G.box,0,0.32,0.46,0.4,0.3,0.04,0x2a1a10),...[[-0.55,-0.4],[0.55,-0.4],[-0.55,0.4],[0.55,0.4]].map(([a,b])=>part(G.box,a,1.1,b,0.08,1.6,0.08,WD2)),part(G.box,0,1.3,0,1.2,0.05,0.9,WD2),part(G.box,0,1.65,0,1.2,0.05,0.9,WD2),part(G.cone4,0,2.15,0,1,0.6,0.8,WD2,Math.PI/4)],col:[[0,0.9,0,0.65,0.9,0.5]],inter:'smoke',rec:{plank:6,stone:4}});
defP('stand',{n:'Fish stand',ic:'stand',icol:0xa77bff,geo:()=>bGeo('stand',0,4),col:[[0,0.5,0.6,1.5,0.5,0.55]],inter:'stand',rec:{plank:10},stack:1});
// ---- furniture and village fittings ----
defP('chair',{n:'Chair',ic:'bench',icol:WD,parts:()=>[part(G.box,0,0.45,0,0.5,0.07,0.5,WD),part(G.box,0,0.85,-0.22,0.5,0.75,0.06,WD),...[[-0.2,-0.2],[0.2,-0.2],[-0.2,0.2],[0.2,0.2]].map(([a,b])=>part(G.box,a,0.22,b,0.06,0.44,0.06,WD2))],col:[[0,0.24,0,0.22,0.24,0.22]],inter:'sit',rec:{plank:3}});
defP('table',{n:'Table',ic:'bench',icol:WD,parts:()=>[part(G.box,0,0.78,0,1.5,0.08,0.9,WD),...[[-0.65,-0.35],[0.65,-0.35],[-0.65,0.35],[0.65,0.35]].map(([a,b])=>part(G.box,a,0.38,b,0.09,0.76,0.09,WD2)),part(G.box,-0.3,0.86,0.05,0.22,0.08,0.22,0xd8c8a8),part(G.box,0.25,0.9,-0.1,0.1,0.16,0.1,0x7a9ad8)],col:[[0,0.4,0,0.75,0.4,0.45]],rec:{plank:5}});
defP('shelf',{n:'Shelf',ic:'box',icol:WD2,parts:()=>[part(G.box,-0.55,1,0,0.07,2,0.36,WD2),part(G.box,0.55,1,0,0.07,2,0.36,WD2),...[0.25,0.85,1.45,1.97].map(y=>part(G.box,0,y,0,1.17,0.06,0.36,WD)),part(G.box,-0.25,1.0,0,0.3,0.24,0.2,0xc86a4a),part(G.box,0.2,1.62,0,0.36,0.26,0.22,0x6a9ad8),part(G.box,0.25,0.42,0,0.4,0.28,0.24,0xd8b84a),part(G.box,-0.3,1.56,0,0.12,0.2,0.12,0x8ad86a)],col:[[0,1,0,0.6,1,0.18]],occ:true,rec:{plank:6}});
defP('barrel',{n:'Barrel',ic:'box',icol:WD2,parts:()=>[part(G.cyl8,0,0.45,0,0.42,0.9,0.42,0x9a6b3c),part(G.cyl8,0,0.2,0,0.45,0.07,0.45,0x5d5a55),part(G.cyl8,0,0.7,0,0.45,0.07,0.45,0x5d5a55),part(G.cyl8,0,0.91,0,0.38,0.03,0.38,0x7a5230)],col:[[0,0.45,0,0.4,0.45,0.4]],occ:true,rec:{plank:4}});
defP('crate',{n:'Crate',ic:'box',icol:WD,parts:()=>[part(G.box,0,0.35,0,0.7,0.7,0.7,0xb8905a),part(G.box,0,0.35,0.36,0.72,0.1,0.02,WD2),part(G.box,0,0.35,-0.36,0.72,0.1,0.02,WD2),part(G.box,0.36,0.35,0,0.02,0.1,0.72,WD2),part(G.box,-0.36,0.35,0,0.02,0.1,0.72,WD2)],col:[[0,0.35,0,0.35,0.35,0.35]],occ:true,rec:{plank:3}});
defP('netrack',{n:'Net rack',ic:'bench',icol:WD2,parts:()=>{const o=[part(G.box,-0.9,0.9,0,0.09,1.8,0.09,WD2),part(G.box,0.9,0.9,0,0.09,1.8,0.09,WD2),part(G.box,0,1.75,0,1.95,0.08,0.08,WD2)];for(let i=0;i<7;i++)o.push(part(G.box,-0.75+i*0.25,1.15,0,0.02,1.15,0.02,0xd8d0b8));for(let i=0;i<4;i++)o.push(part(G.box,0,0.7+i*0.3,0,1.7,0.02,0.02,0xd8d0b8));o.push(part(G.ico,0.55,0.55,0.05,0.1,0.1,0.1,0xe84a3a),part(G.ico,-0.4,0.62,0.05,0.1,0.1,0.1,0xe84a3a));return o},col:[[0,0.9,0,0.9,0.9,0.06]],rec:{plank:3,fiber:4}});
defP('lamp',{n:'Lantern post',ic:'torch',icol:0xffd27a,parts:()=>[part(G.box,0,1.0,0,0.1,2.0,0.1,WD2),part(G.box,0,2.14,0,0.24,0.3,0.24,0xffd27a),part(G.box,0,2.32,0,0.32,0.06,0.32,0x3a2a1a),part(G.box,0,1.97,0,0.32,0.05,0.32,0x3a2a1a)],flame:[0,2.1,0,0.24],pick:[[0,1.1,0,0.16,1.1,0.16]],rec:{plank:2,coal:1}});
defP('board',{n:'Notice board',ic:'wall',icol:WD,parts:()=>[part(G.box,-0.8,0.9,0,0.12,1.8,0.12,WD2),part(G.box,0.8,0.9,0,0.12,1.8,0.12,WD2),part(G.box,0,1.3,0,1.7,1,0.08,0xc8a878),part(G.box,0,1.9,0,1.9,0.1,0.3,0x8b3a2a,0,0.3),part(G.box,-0.4,1.4,0.05,0.4,0.5,0.01,0xf4f0e0),part(G.box,0.25,1.25,0.05,0.5,0.36,0.01,0xf0e8c8),part(G.box,0.35,1.6,0.05,0.3,0.2,0.01,0xffffff)],col:[[0,0.9,0,0.85,0.9,0.08]],inter:'village',norec:true});
defP('stilt',{n:'Stilt',ic:'block',icol:WD2,parts:()=>[part(G.cyl5,0,3,0,0.17,6,0.17,0x6a4a30),part(G.cyl5,0,5.6,0,0.2,0.3,0.2,0x4a3524)],col:[],norec:true});
defP('gable2',{n:'Gable',ic:'wall',icol:WD,parts:()=>{const o=[];for(let i=0;i<5;i++)o.push(part(G.box,0,0.14+i*0.28,0,3.9*(1-i/5.2),0.28,0.16,i%2?WD:0xa87242));return o},col:[],norec:true});
defP('gable4',{n:'Gable',ic:'wall',icol:WD,parts:()=>{const o=[];for(let i=0;i<10;i++)o.push(part(G.box,0,0.14+i*0.28,0,7.9*(1-i/10.3),0.28,0.16,i%2?WD:0xa87242));return o},col:[],norec:true});
// ---- village-only pieces: whole roofs, trim and dressing ----
const RCOL={w:[0xa0522d,0x7a3a1e],s:[0x4a5568,0x353d4c],t:[0xd8b25a,0xb08a3a],g:[0x5a8a5a,0x3f6a44],r:[0xb8443a,0x8a2c28]};
for(const wm of['w','s'])for(const rc in RCOL)for(let w=2;w<=5;w++)for(const d of[2,3,4,5]){const[c1,c2]=RCOL[rc],wc=wm==='w'?WD:ST,wc2=wm==='w'?0xa87242:ST2;
 defP('vroof_'+wm+rc+w+d,{n:'Roof',ic:'roof',icol:c1,norec:true,col:[],parts:()=>{const W=2*w,D=2*d,pit=0.82,rise=D/2*pit,run=D/2+0.5,len=run*Math.hypot(1,pit),a=Math.atan(pit),o=[];
  for(const s of[-1,1]){o.push(part(G.box,0,rise-run*pit/2+0.06,s*run/2,W+0.8,0.14,len,c1,0,s*a,0));
   // rows of shingles, a fascia board along the eave and rafters showing under it
   const rows=Math.round(len/0.62);for(let i=0;i<rows;i++){const t=(i+0.75)/rows;o.push(part(G.box,0,rise-run*pit*t+0.15,s*run*t,W+0.84,0.05,0.16,c2,0,s*a,0))}
   o.push(part(G.box,0,rise-run*pit+0.02,s*(run+0.02),W+0.86,0.2,0.09,wc2));for(let x=-W/2+0.5;x<W/2;x+=1)o.push(part(G.box,x,rise-run*pit/2-0.06,s*run/2,0.1,0.12,len*0.98,WD2,0,s*a,0))}
  o.push(part(G.box,0,rise+0.14,0,W+0.9,0.14,0.34,c2));
  // gable ends: boards stepping up to the ridge, with a little vent, and barge boards along the roof edge
  for(const e of[-1,1]){const n=Math.round(rise/0.26);for(let i=0;i<n;i++){const y=(i+0.5)*rise/n,hw=(D/2)*(1-y/rise);o.push(part(G.box,e*(W/2),y,0,0.18,rise/n+0.01,hw*2+0.1,i%2?wc:wc2))}
   o.push(part(G.box,e*(W/2+0.1),rise*0.45,0,0.06,0.34,0.3,0x2a2018));for(const s of[-1,1])o.push(part(G.box,e*(W/2+0.42),rise-run*pit/2+0.05,s*run/2,0.07,0.2,len,wc2,0,s*a,0))}
  return o}})}
defP('chimney',{n:'Chimney',ic:'block',icol:ST,norec:true,col:[],parts:()=>[part(G.box,0,0.9,0,0.62,1.8,0.62,ST),part(G.box,0,1.84,0,0.76,0.14,0.76,ST2),part(G.box,0,2,0,0.4,0.2,0.4,0x2a2a30),part(G.box,0.2,0.5,0.32,0.24,0.14,0.02,ST2),part(G.box,-0.15,1.1,0.32,0.26,0.14,0.02,ST2),part(G.box,0.32,1.3,0.1,0.02,0.14,0.26,ST2)]});
defP('shutters',{n:'Shutters',ic:'wall',icol:0x3f8a7a,norec:true,col:[],parts:()=>{const o=[];for(const s of[-1,1]){o.push(part(G.box,s*0.8,1.35,0.14,0.42,0.96,0.05,0x3f8a7a));for(let i=0;i<4;i++)o.push(part(G.box,s*0.8,1.02+i*0.22,0.175,0.36,0.04,0.02,0x2f6a5e))}return o}});
defP('shutters2',{n:'Shutters',ic:'wall',icol:0xc86a4a,norec:true,col:[],parts:()=>{const o=[];for(const s of[-1,1]){o.push(part(G.box,s*0.8,1.35,0.14,0.42,0.96,0.05,0xc86a4a));for(let i=0;i<4;i++)o.push(part(G.box,s*0.8,1.02+i*0.22,0.175,0.36,0.04,0.02,0x9a4a32))}return o}});
defP('fbox',{n:'Flower box',ic:'box',icol:0x8ad86a,norec:true,col:[],parts:()=>{const o=[part(G.box,0,0.74,0.26,1.05,0.2,0.24,WD2),part(G.box,0,0.85,0.26,0.98,0.05,0.18,0x3a2a1a)];const C=[0xff6a8a,0xffd23a,0xff8a3a,0xc88aff,0xffffff];for(let i=0;i<6;i++){o.push(part(G.box,-0.4+i*0.16,0.95,0.24+(i%2)*0.05,0.04,0.2,0.04,0x4a9a3a));o.push(part(G.ico,-0.4+i*0.16,1.08+(i%3)*0.03,0.24+(i%2)*0.05,0.075,0.075,0.075,C[i%5]))}return o}});
defP('awning',{n:'Porch roof',ic:'roof',icol:0xa0522d,norec:true,col:[],parts:()=>{const o=[part(G.box,0,2.62,0.62,1.9,0.08,1.3,0x8a4a2a,0,0.32,0),part(G.box,-0.85,1.2,1.12,0.09,2.4,0.09,WD2),part(G.box,0.85,1.2,1.12,0.09,2.4,0.09,WD2),part(G.box,0,2.36,1.12,1.8,0.08,0.08,WD2)];for(let i=0;i<3;i++)o.push(part(G.box,0,2.72-i*0.13,0.3+i*0.4,1.94,0.04,0.12,0x6a3418,0,0.32,0));return o}});
defP('rail',{n:'Railing',ic:'bench',icol:WD2,norec:true,parts:()=>{const o=[part(G.box,-0.95,0.52,0,0.12,1.04,0.12,WD2),part(G.box,0.95,0.52,0,0.12,1.04,0.12,WD2),part(G.box,0,0.98,0,2.04,0.08,0.14,0xa87242),part(G.box,0,0.2,0,1.8,0.07,0.07,0x8b6a42)];for(let i=0;i<5;i++)o.push(part(G.box,-0.6+i*0.3,0.59,0,0.05,0.72,0.05,0x8b6a42));return o},col:[[0,0.5,0,1,0.5,0.07]]});
defP('mooring',{n:'Mooring post',ic:'block',icol:WD2,norec:true,parts:()=>[part(G.cyl8,0,0.2,0,0.16,1.6,0.16,0x5a3e28),part(G.cyl8,0,1.02,0,0.2,0.08,0.2,0x3a2a1a),part(G.cyl8,0,0.62,0,0.2,0.16,0.2,0xd8c8a0),part(G.cyl8,0,0.46,0,0.21,0.1,0.21,0xc8b890)],col:[[0,0.5,0,0.16,0.5,0.16]]});
defP('ladder',{n:'Ladder',ic:'bench',icol:WD2,norec:true,col:[],parts:()=>{const o=[part(G.box,-0.28,-0.6,0,0.07,1.7,0.07,WD2),part(G.box,0.28,-0.6,0,0.07,1.7,0.07,WD2)];for(let i=0;i<5;i++)o.push(part(G.box,0,0.05-i*0.32,0,0.56,0.05,0.06,0xa87242));return o}});
defP('fishrack',{n:'Drying rack',ic:'bench',icol:WD2,norec:true,parts:()=>{const o=[part(G.box,-0.9,0.85,0,0.08,1.7,0.08,WD2),part(G.box,0.9,0.85,0,0.08,1.7,0.08,WD2),part(G.box,0,1.66,0,2,0.06,0.06,WD2),part(G.box,0,1.2,0,1.9,0.04,0.04,WD2)];const C=[0xff9a6a,0xd8d0c0,0xf0b84a,0xc8d8e0];for(let i=0;i<6;i++){o.push(part(G.ico,-0.7+i*0.28,1.42,0,0.07,0.2,0.03,C[i%4]));o.push(part(G.cone4,-0.7+i*0.28,1.2,0,0.06,0.1,0.02,C[i%4],0,0,Math.PI))}for(let i=0;i<4;i++)o.push(part(G.ico,-0.5+i*0.33,0.98,0,0.06,0.17,0.03,C[(i+1)%4]));return o},col:[[0,0.85,0,0.95,0.85,0.06]]});
defP('stall',{n:'Market stall',ic:'stand',icol:0xe86a4a,inter:'store',norec:true,parts:()=>{const o=[part(G.box,0,0.8,0,2.4,0.1,1,WD),part(G.box,0,0.4,0.4,2.3,0.8,0.08,0xa87242)];for(const[x,z]of[[-1.15,-0.45],[1.15,-0.45],[-1.15,0.45],[1.15,0.45]])o.push(part(G.box,x,1.2,z,0.09,2.4,0.09,WD2));
  for(let i=0;i<6;i++)o.push(part(G.box,-1.05+i*0.42,2.5,0.05,0.42,0.07,1.5,i%2?0xf4f0e0:0xe86a4a,0,0.2,0));o.push(part(G.box,-0.7,0.95,0,0.7,0.2,0.6,0xb8905a),part(G.box,0.6,0.93,0.05,0.8,0.16,0.6,0xb8905a));
  const C=[0x5ac8ff,0xff8a6a,0xffd23a,0x8ad86a,0xc88aff];for(let i=0;i<5;i++){o.push(part(G.ico,-0.95+i*0.13,1.08,(i%2)*0.14-0.07,0.05,0.07,0.16,C[i]));o.push(part(G.ico,0.32+i*0.14,1.04,(i%2)*0.12-0.06,0.05,0.07,0.16,C[(i+2)%5]))}return o},col:[[0,0.45,0,1.2,0.45,0.5]]});
defP('brazier',{n:'Brazier',ic:'fire',icol:0xffa53a,norec:true,parts:()=>{const o=[part(G.cyl8,0,0.2,0,1.0,0.4,1.0,ST2),part(G.cyl8,0,0.46,0,1.12,0.12,1.12,ST),part(G.cyl8,0,0.55,0,0.8,0.1,0.8,0x2a1a10)];for(let i=0;i<8;i++){const a=i/8*TAU;o.push(part(G.dode,Math.cos(a)*1.02,0.56,Math.sin(a)*1.02,0.2,0.16,0.2,i%2?ST:0x8d9096,a))}o.push(part(G.box,0,0.66,0,0.9,0.14,0.14,0x5e3f26,0.5),part(G.box,0,0.7,0,0.9,0.14,0.14,0x5e3f26,-0.7));return o},flame:[0,0.62,0,0.8],col:[[0,0.3,0,0.95,0.3,0.95]]});
defP('bunting',{n:'Bunting',ic:'plank',icol:0xff6a8a,norec:true,col:[],parts:()=>{const o=[],C=[0xff6a8a,0xffd23a,0x5ac8ff,0x8ad86a,0xc88aff,0xff8a3a];for(let i=0;i<14;i++){const u=(i+0.5)/14,x=-7+u*14,y=-1.1*4*u*(1-u);o.push(part(G.box,x,y,0,1.02,0.025,0.025,0xe8e0d0,0,0,Math.atan2(-1.1*4*(1-2*u),14)));o.push(part(G.cone4,x,y-0.2,0,0.16,0.34,0.02,C[i%6],0,0,Math.PI))}return o}});
defP('sign',{n:'Hanging sign',ic:'wall',icol:WD,norec:true,col:[],parts:()=>[part(G.box,0,2.5,0.5,0.07,0.07,1,WD2),part(G.box,0,2.12,0.62,0.06,0.5,0.66,0xd8b25a),part(G.box,0,2.12,0.62,0.08,0.4,0.56,0x3f8a7a),part(G.ico,0,2.12,0.62,0.05,0.12,0.2,0xfff0c0),part(G.box,0,2.42,0.4,0.02,0.12,0.02,0x3a2a1a),part(G.box,0,2.42,0.84,0.02,0.12,0.02,0x3a2a1a)]});
defP('rug',{n:'Rug',ic:'plank',icol:0xb8443a,norec:true,col:[],parts:()=>[part(G.box,0,0.015,0,1.5,0.02,1.0,0xb8443a),part(G.box,0,0.02,0,1.2,0.02,0.7,0xe8c88a),part(G.box,0,0.025,0,0.8,0.02,0.4,0x3f8a7a)]});
// ---- small props that fill the village in ----
const PROP=(id,n,parts,extra)=>defP(id,Object.assign({n,ic:'box',icol:WD,norec:true,col:[],parts},extra||{}));
const FLW=[0xff6a8a,0xffd23a,0xff8a3a,0xc88aff,0xffffff,0x6ac8ff];
PROP('pot1','Flower pot',()=>{const o=[part(G.cyl8,0,0.17,0,0.2,0.34,0.2,0xb8603a),part(G.cyl8,0,0.34,0,0.23,0.05,0.23,0x9a4a2a)];for(let i=0;i<5;i++){const a=i*1.26;o.push(part(G.box,Math.cos(a)*0.07,0.5,Math.sin(a)*0.07,0.03,0.3,0.03,0x4a9a3a));o.push(part(G.ico,Math.cos(a)*0.1,0.66+(i%2)*0.06,Math.sin(a)*0.1,0.07,0.07,0.07,FLW[i%6]))}return o});
PROP('pot2','Potted bush',()=>[part(G.box,0,0.2,0,0.46,0.4,0.46,0x8b6a42),part(G.box,0,0.4,0,0.52,0.05,0.52,0x6a4a30),part(G.dode,0,0.72,0,0.36,0.34,0.36,0x4a9a44),part(G.dode,0.14,0.9,0.05,0.22,0.22,0.22,0x5cb054),part(G.dode,-0.12,0.86,-0.08,0.2,0.2,0.2,0x3f8a3c),part(G.ico,0.2,0.78,0.2,0.06,0.06,0.06,0xff6a8a),part(G.ico,-0.22,0.9,0.1,0.06,0.06,0.06,0xffd23a)]);
PROP('pot3','Herb trough',()=>{const o=[part(G.box,0,0.16,0,0.9,0.32,0.32,0x8b6a42),part(G.box,0,0.31,0,0.84,0.04,0.26,0x3a2a1a)];for(let i=0;i<7;i++)o.push(part(G.cone4,-0.36+i*0.12,0.46+(i%3)*0.03,(i%2)*0.08-0.04,0.07,0.3,0.07,i%2?0x5cb054:0x3f8a3c));return o});
PROP('bucket','Bucket',()=>[part(G.cyl8,0,0.16,0,0.19,0.32,0.19,0x9a7a52),part(G.cyl8,0,0.08,0,0.2,0.03,0.2,0x5d5a55),part(G.cyl8,0,0.27,0,0.21,0.03,0.21,0x5d5a55),part(G.cyl8,0,0.3,0,0.16,0.02,0.16,0x4a9ad0),part(G.box,0,0.46,0,0.36,0.02,0.02,0x5d5a55),part(G.box,-0.18,0.38,0,0.02,0.16,0.02,0x5d5a55),part(G.box,0.18,0.38,0,0.02,0.16,0.02,0x5d5a55)]);
PROP('ropecoil','Coil of rope',()=>{const o=[];for(let i=0;i<4;i++)o.push(part(G.cyl8,0,0.04+i*0.07,0,0.3-i*0.025,0.07,0.3-i*0.025,i%2?0xd8c8a0:0xc8b488));o.push(part(G.cyl8,0,0.2,0,0.14,0.3,0.14,0x3a2a1a));return o});
PROP('firewood','Firewood',()=>{const o=[];let k=0;for(let r=0;r<3;r++)for(let i=0;i<4-r;i++){o.push(part(G.cyl8,-0.38+i*0.25+r*0.125,0.12+r*0.21,0,0.12,0.7,0.12,k%2?0x8b5a2b:0x9a6b3c,0,Math.PI/2,0));o.push(part(G.cyl8,-0.38+i*0.25+r*0.125,0.12+r*0.21,0.351,0.09,0.01,0.09,0xd8b888,0,Math.PI/2,0));k++}return o});
PROP('sacks','Sacks',()=>[part(G.dode,0,0.24,0,0.34,0.3,0.28,0xc8b488),part(G.dode,0.42,0.22,0.08,0.3,0.28,0.26,0xb8a478),part(G.dode,0.2,0.56,0.02,0.3,0.26,0.26,0xd0bc90),part(G.box,0,0.5,0,0.1,0.08,0.1,0x8b6a42),part(G.box,0.2,0.8,0.02,0.1,0.08,0.1,0x8b6a42)]);
PROP('fishcrate','Crate of fish',()=>{const o=[part(G.box,0,0.14,0,0.8,0.28,0.56,0xb8905a),part(G.box,0,0.27,0,0.72,0.04,0.48,0xdff0f8)];const C=[0x5ac8ff,0xff8a6a,0xffd23a,0x8ad86a,0xc88aff,0xff6a8a];for(let i=0;i<6;i++)o.push(part(G.ico,-0.25+(i%3)*0.25,0.32,(i<3?-0.1:0.12),0.11,0.05,0.045,C[i],0.3*i));return o});
PROP('stool','Stool',()=>[part(G.cyl8,0,0.42,0,0.22,0.06,0.22,WD),...[0,1,2].map(i=>part(G.box,Math.cos(i*2.09)*0.14,0.2,Math.sin(i*2.09)*0.14,0.05,0.4,0.05,WD2))]);
PROP('nightstand','Night stand',()=>[part(G.box,0,0.28,0,0.46,0.56,0.4,WD),part(G.box,0,0.57,0,0.5,0.04,0.44,WD2),part(G.box,0,0.3,0.205,0.34,0.16,0.01,WD2),part(G.cyl8,0.08,0.68,0,0.035,0.2,0.035,0xf4f0e0),part(G.cone4,0.08,0.82,0,0.03,0.08,0.03,0xffd27a),part(G.box,-0.12,0.62,0.02,0.16,0.05,0.22,0x3f6a9a)]);
PROP('tableset','Table setting',()=>[part(G.cyl8,-0.42,0.835,0.12,0.13,0.02,0.13,0xf4f0e0),part(G.cyl8,0.4,0.835,-0.1,0.13,0.02,0.13,0xf4f0e0),part(G.cyl8,-0.4,0.88,-0.2,0.05,0.11,0.05,0xc88a4a),part(G.cyl8,0.44,0.88,0.22,0.05,0.11,0.05,0x7a9ad8),part(G.cyl8,0,0.86,0,0.07,0.06,0.07,0x8b6a42),part(G.cyl8,0,0.95,0,0.03,0.14,0.03,0xf4f0e0),part(G.cone4,0,1.06,0,0.03,0.08,0.03,0xffd27a),part(G.ico,-0.42,0.87,0.12,0.07,0.03,0.04,0xff9a6a),part(G.box,0.1,0.84,0.26,0.22,0.03,0.12,0xd8a860)]);
PROP('wallfish','Mounted fish',()=>[part(G.box,0,1.6,-0.05,0.9,0.42,0.04,WD2),part(G.ico,0.03,1.6,0,0.3,0.13,0.05,0x5ac8ff),part(G.cone4,-0.34,1.6,0,0.12,0.16,0.03,0x2a8ad8,0,0,-Math.PI/2),part(G.ico,0.2,1.63,0.045,0.025,0.025,0.012,0x101018),part(G.cone4,0.02,1.75,0,0.1,0.1,0.02,0x2a8ad8)]);
PROP('wallmap','Wall chart',()=>[part(G.box,0,1.55,-0.05,0.86,0.64,0.03,0xe8dcb8),part(G.box,0,1.88,-0.04,0.92,0.04,0.05,WD2),part(G.box,0,1.22,-0.04,0.92,0.04,0.05,WD2),part(G.dode,-0.05,1.56,-0.03,0.2,0.15,0.01,0x6aa86a),part(G.box,0.22,1.4,-0.03,0.1,0.02,0.01,0xc84a3a),part(G.box,0.22,1.4,-0.03,0.02,0.1,0.01,0xc84a3a),part(G.box,-0.28,1.74,-0.03,0.16,0.02,0.01,0x3f6a9a)]);
PROP('walloars','Crossed oars',()=>{const o=[];for(const s of[-1,1]){o.push(part(G.box,0,1.55,-0.04,0.06,1.3,0.04,0xd8c8a8,0,0,s*0.7));o.push(part(G.box,s*0.42,1.98,-0.04,0.18,0.34,0.03,0xc84a3a,0,0,s*0.7))}return o});
PROP('wallshelf','Wall shelf',()=>[part(G.box,0,1.5,0.02,0.9,0.05,0.22,WD2),part(G.box,-0.38,1.4,0.02,0.04,0.18,0.18,WD2),part(G.box,0.38,1.4,0.02,0.04,0.18,0.18,WD2),part(G.cyl8,-0.28,1.62,0.02,0.06,0.2,0.06,0xc86a4a),part(G.cyl8,-0.1,1.6,0.02,0.07,0.15,0.07,0x6a9ad8),part(G.cyl8,0.1,1.64,0.02,0.05,0.24,0.05,0x8ad86a),part(G.box,0.3,1.6,0.02,0.12,0.16,0.14,0xd8b84a)]);
PROP('hooks','Coat hooks',()=>[part(G.box,0,1.75,-0.04,0.9,0.07,0.04,WD2),part(G.box,-0.28,1.4,0,0.26,0.62,0.07,0x3f6a9a),part(G.box,0.05,1.45,0,0.22,0.5,0.07,0xb8443a),part(G.cyl8,0.32,1.72,0.02,0.15,0.04,0.15,0xd8b25a,0,Math.PI/2,0),part(G.cyl8,0.32,1.72,0.05,0.08,0.08,0.08,0xd8b25a,0,Math.PI/2,0)]);
PROP('laundry','Washing line',()=>{const o=[part(G.box,-2,1.15,0,0.08,2.3,0.08,WD2),part(G.box,2,1.15,0,0.08,2.3,0.08,WD2),part(G.box,0,2.2,0,4,0.02,0.02,0xe8e0d0)];const C=[0xf4f0e0,0x3f8a7a,0xc86a4a,0xf4f0e0,0xd8b25a,0x6a9ad8,0xff9ab0];for(let i=0;i<7;i++){const w=i%3===1?0.5:0.34,hh=i%2?0.62:0.44;o.push(part(G.box,-1.62+i*0.54,2.2-hh/2,0,w,hh,0.03,C[i],0,0,(i%2?0.04:-0.05)))}return o});
PROP('lanternstr','String of lanterns',()=>{const o=[],C=[0xffd27a,0xffd27a,0xffd27a];for(let i=0;i<9;i++){const u=(i+0.5)/9,x=-3.2+u*6.4,y=-0.7*4*u*(1-u);o.push(part(G.box,x,y,0,0.74,0.02,0.02,0x3a2a1a,0,0,Math.atan2(-0.7*4*(1-2*u),6.4)));if(i%2===0){o.push(part(G.box,x,y-0.2,0,0.16,0.2,0.16,0xffd27a));o.push(part(G.box,x,y-0.08,0,0.2,0.03,0.2,i%4?0xb8443a:0x3f8a7a));o.push(part(G.box,x,y-0.31,0,0.2,0.03,0.2,i%4?0xb8443a:0x3f8a7a))}}return o});
PROP('lily','Lily pads',()=>{const o=[];for(const[x,z,r,fl]of[[0,0,0.42,1],[0.7,0.3,0.3,0],[-0.5,0.62,0.34,0],[0.25,-0.7,0.26,1],[-0.8,-0.3,0.22,0]]){o.push(part(G.cyl8,x,0,z,r,0.02,r,0x4aa85a));o.push(part(G.cyl8,x+r*0.3,0.008,z,r*0.5,0.02,r*0.5,0x5cc06a));if(fl){o.push(part(G.cone4,x,0.07,z,0.1,0.12,0.1,0xffb8d0));o.push(part(G.ico,x,0.1,z,0.04,0.04,0.04,0xffe14a))}}return o});
PROP('signpost','Signpost',()=>[part(G.box,0,1.1,0,0.1,2.2,0.1,WD2),part(G.box,0.34,1.9,0,0.8,0.22,0.05,0xd8b888),part(G.cone4,0.82,1.9,0,0.16,0.2,0.03,0xd8b888,0,0,-Math.PI/2),part(G.box,-0.3,1.56,0,0.7,0.2,0.05,0xc8a878),part(G.cone4,-0.72,1.56,0,0.15,0.18,0.03,0xc8a878,0,0,Math.PI/2),part(G.box,0.3,1.9,0.03,0.5,0.04,0.01,0x3a2a1a),part(G.box,-0.28,1.56,0.03,0.4,0.04,0.01,0x3a2a1a)]);
PROP('cat','Cat',()=>{const c=0xe8a04a,d=0xb8742a;return[part(G.box,0,0.14,0,0.2,0.24,0.34,c),part(G.box,0,0.34,0.14,0.2,0.18,0.18,c),part(G.cone4,-0.07,0.47,0.14,0.05,0.09,0.05,d),part(G.cone4,0.07,0.47,0.14,0.05,0.09,0.05,d),part(G.box,0.1,0.05,-0.22,0.05,0.05,0.3,d,0.9),part(G.box,-0.05,0.36,0.232,0.03,0.03,0.01,0x1a3a1a),part(G.box,0.05,0.36,0.232,0.03,0.03,0.01,0x1a3a1a),part(G.box,0,0.14,0.172,0.12,0.2,0.01,0xfff0d8)]});
PROP('bracket','Bracket',()=>[part(G.box,0,-0.12,0.5,0.14,0.14,1.0,WD2),part(G.box,0,-0.62,0.08,0.14,1.0,0.14,WD2),part(G.box,0,-0.55,0.45,0.1,0.1,1.25,WD2,0,0.82,0)]);
// a rowing boat: place it on water, press E to climb in, row with W and S while looking where you want to go, E again by a shore or pier to step out
defP('boat',{n:'Rowing boat',ic:'plank',icol:0x9a6b3c,parts:()=>boatParts(),col:[],pick:[[0,0.3,0,0.75,0.4,1.7]],inter:'boat',rec:{plank:14},stack:1});
function boatParts(){const C1=0x9a6b3c,C2=0x6a4630;return[part(G.box,0,0.1,0,1.0,0.1,2.6,C2),part(G.box,-0.55,0.32,0,0.09,0.5,2.7,C1,0,0,-0.18),part(G.box,0.55,0.32,0,0.09,0.5,2.7,C1,0,0,0.18),part(G.box,0,0.32,1.38,1.1,0.5,0.09,C1),
 part(G.box,-0.3,0.32,-1.62,0.09,0.5,0.85,C1,-0.62),part(G.box,0.3,0.32,-1.62,0.09,0.5,0.85,C1,0.62),part(G.box,0,0.1,-1.6,0.6,0.1,0.8,C2),part(G.box,0,0.42,0.35,1.06,0.06,0.3,0xb8905a),part(G.box,0,0.42,-0.75,0.95,0.06,0.28,0xb8905a),
 part(G.box,-0.95,0.52,0.1,1.5,0.05,0.07,0xd8c8a8,0,0,0.2),part(G.box,0.95,0.52,0.1,1.5,0.05,0.07,0xd8c8a8,0,0,-0.2),part(G.box,-1.6,0.38,0.1,0.34,0.03,0.2,0xd8c8a8),part(G.box,1.6,0.38,0.1,0.34,0.03,0.2,0xd8c8a8)]}
// bridge section: 2 m wide, 4 m long, chains end to end across ravines and rivers
defP('bridge',{n:'Bridge section',snap:'span',ic:'plank',icol:0x9a6b3c,parts:()=>{const o=[part(G.box,-0.8,0.02,0,0.12,0.12,4,WD2),part(G.box,0.8,0.02,0,0.12,0.12,4,WD2)];for(let i=0;i<10;i++)o.push(part(G.box,0,0.1,-1.8+i*0.4,2,0.06,0.34,i%3?0x9a6b3c:0xa8774a,(i%2-0.5)*0.03));
 for(const s of[-1,1]){o.push(part(G.box,s*0.98,0.55,-1.9,0.12,1,0.12,WD2),part(G.box,s*0.98,0.55,1.9,0.12,1,0.12,WD2),part(G.box,s*0.98,1.02,0,0.07,0.07,4,0xc8a070),part(G.box,s*0.98,0.6,0,0.04,0.04,4,0xc8a070))}return o},
 col:[[0,0.065,0,1,0.065,2],[-0.98,0.6,0,0.06,0.5,2],[0.98,0.6,0,0.06,0.5,2]],pick:[[0,0.3,0,1,0.3,2]],rec:{plank:5,wood:2},st:null});
const pgeoCache={};
function pieceGeo(t){if(!pgeoCache[t]){const P=PIECES[t];pgeoCache[t]=P.geo?P.geo():aoY(merge(P.parts()),0,1,0.8)}return pgeoCache[t]}
const doorGeoCache={};
function doorPanelGeo(t){if(!doorGeoCache[t]){const P=PIECES[t];const g=merge(P.parts());g.translate(-P.hinge,0,0);doorGeoCache[t]=g}return doorGeoCache[t]}
const potGeo=merge([part(G.cyl8,0,0.75,0,0.35,0.4,0.35,0x4a4a52),part(G.cyl8,0,0.96,0,0.3,0.04,0.3,0x8a6a4a),part(G.box,-0.55,0.75,0,0.06,1.5,0.06,WD2,0,0,0.25),part(G.box,0.55,0.75,0,0.06,1.5,0.06,WD2,0,0,-0.25),part(G.box,0,1.42,0,1.3,0.05,0.05,WD2)]);
const glowMat=new THREE.MeshBasicMaterial({color:0xff8a3a});
function pieceObj(p){const P=PIECES[p.t];let m;
 if(P.door){m=new THREE.Group();const piv=new THREE.Mesh(doorPanelGeo(p.t),MP);piv.position.x=P.hinge;piv.rotation.y=p.d&&p.d.open?-1.5:0;piv.castShadow=true;m.add(piv)}
 else{m=new THREE.Mesh(pieceGeo(p.t),MP);m.castShadow=true;m.receiveShadow=true}
 m.position.set(p.x,p.y,p.z);m.rotation.y=p.ry;
 if(P.flame&&(p.t==='torch'||p.t==='lamp'||p.t==='brazier'||(p.d&&p.d.fuel>0))){const f=new THREE.Mesh(flameG,flameMat);f.position.set(P.flame[0],P.flame[1],P.flame[2]);f.scale.setScalar(P.flame[3]);f.name='flame';m.add(f)}
 if(P.glow&&p.d&&p.d.fuel>0){const g=new THREE.Mesh(G.box,glowMat);g.position.set(P.glow[0],P.glow[1],P.glow[2]);g.scale.set(0.45,0.35,0.04);m.add(g)}
 if(p.t==='campfire'&&p.d&&p.d.pot){const pm=new THREE.Mesh(potGeo,MV);m.add(pm)}
 return m}
const pieceList=()=>{const a=[];for(const ch of chunks)for(const p of ch.pieces||[])a.push(p);return a};
const activeFires=new Set();
function addPiece(t,x,y,z,ry,d){lampDirty=true;const p={t,x,y,z,ry,d:d||null};const P=PIECES[t];if(P.inter==='chest')p.d={inv:Array(16).fill(null)};if(P.inter==='cook')p.d={fuel:0,pot:false,q:[],out:[]};if(P.inter==='smoke')p.d={fuel:0,s:Array(6).fill(null)};if(P.door)p.d={open:false};
 const ch=chunkAt(x,z);(ch.pieces||(ch.pieces=[])).push(p);p.ch=ch;ch.dirty=true;ch.mod=true;pieceOcc(p,true);if(P.inter==='cook'||P.inter==='smoke')activeFires.add(p);if(t==='bridge')registerBridge(p.br=bridgeRec(p));return p}
function removePiece(p){lampDirty=true;const ch=p.ch||chunkAt(p.x,p.z);ch.pieces=(ch.pieces||[]).filter(o=>o!==p);ch.dirty=true;ch.mod=true;pieceOcc(p,false);activeFires.delete(p);if(p.br)unregisterBridge(p.br);if(stand.b===p)stand.b=null}
function pieceOcc(p,on){const P=PIECES[p.t];if(!P.occ)return;const c=Math.cos(p.ry),s=Math.sin(p.ry);for(const b of P.col){for(let u=-b[3];u<=b[3]+0.01;u+=0.9)for(let w=-b[5];w<=b[5]+0.01;w+=0.9){const lx=b[0]+u,lz=b[2]+w,x=p.x+lx*c+lz*s,z=p.z-lx*s+lz*c,k=cellK(x,z);if(on){if(!OCC[k])OCC[k]=7}else if(OCC[k]===7)OCC[k]=0}}}
// world-space oriented boxes for a piece: [cx,cy,cz,hx,hy,hz,ry]
function pieceBoxes(p,pick){const P=PIECES[p.t];let list=(pick&&P.pick)||P.col;if(P.door&&p.d&&p.d.open&&!pick)list=[];if(P.door&&pick)list=P.col;const c=Math.cos(p.ry),s=Math.sin(p.ry);return list.map(b=>[p.x+b[0]*c+b[2]*s,p.y+b[1],p.z-b[0]*s+b[2]*c,b[3],b[4],b[5],p.ry])}
// ray vs oriented box, returns distance and whether the hit face is a top face
function rayOBB(o,d,b){const c=Math.cos(b[6]),s=Math.sin(b[6]);const rx=o.x-b[0],ry=o.y-b[1],rz=o.z-b[2];const lo=[rx*c-rz*s,ry,rx*s+rz*c],ld=[d.x*c-d.z*s,d.y,d.x*s+d.z*c],h=[b[3],b[4],b[5]];let tmin=-1e9,tmax=1e9,ax=-1;
 for(let i=0;i<3;i++){if(Math.abs(ld[i])<1e-8){if(Math.abs(lo[i])>h[i])return null;continue}let t1=(-h[i]-lo[i])/ld[i],t2=(h[i]-lo[i])/ld[i];if(t1>t2){const q=t1;t1=t2;t2=q}if(t1>tmin){tmin=t1;ax=i}if(t2<tmax)tmax=t2;if(tmin>tmax)return null}
 if(tmax<0)return null;return{t:tmin>0?tmin:tmax,top:ax===1&&ld[1]<0}}
function playerSurface(x,z,y){let best=-1e9;for(const ch of chunksNear(x,z,3))for(const p of ch.pieces||[]){if(Math.abs(p.x-x)>3||Math.abs(p.z-z)>3)continue;const P=PIECES[p.t];
  if(P.ramp){const c=Math.cos(p.ry),s=Math.sin(p.ry),lx=(x-p.x)*c-(z-p.z)*s,lz=(x-p.x)*s+(z-p.z)*c;if(Math.abs(lx)<=1&&Math.abs(lz)<=1){const h=p.y+(lz+1)/2*1.3;if(h<=y+0.7&&h>best)best=h}continue}
  for(const b of pieceBoxes(p,false)){const c=Math.cos(b[6]),s=Math.sin(b[6]),lx=(x-b[0])*c-(z-b[2])*s,lz=(x-b[0])*s+(z-b[2])*c;if(Math.abs(lx)<=b[3]+0.1&&Math.abs(lz)<=b[5]+0.1){const top=b[1]+b[4];if(top<=y+0.65&&top>best)best=top}}}return best}
function pushPieces(x,z,y){for(const ch of chunksNear(x,z,3))for(const p of ch.pieces||[]){if(Math.abs(p.x-x)>4||Math.abs(p.z-z)>4)continue;
  for(const b of pieceBoxes(p,false)){const top=b[1]+b[4],bot=b[1]-b[4];if(top<=y+0.65||bot>y+1.75)continue;const c=Math.cos(b[6]),s=Math.sin(b[6]);let lx=(x-b[0])*c-(z-b[2])*s,lz=(x-b[0])*s+(z-b[2])*c;const r=0.35,qx=clamp(lx,-b[3],b[3]),qz=clamp(lz,-b[5],b[5]),dx=lx-qx,dz=lz-qz,dd=Math.hypot(dx,dz);
   if(dd<r){if(dd>1e-5){lx=qx+dx/dd*r;lz=qz+dz/dd*r}else{const ox=b[3]-Math.abs(lx),oz=b[5]-Math.abs(lz);if(ox<oz)lx=Math.sign(lx||1)*(b[3]+r);else lz=Math.sign(lz||1)*(b[5]+r)}x=b[0]+lx*c+lz*s;z=b[2]-lx*s+lz*c}}}return[x,z]}

// ---- placement ghost (aqua) ----
const ghostMat=new THREE.MeshBasicMaterial({color:0x40fff0,transparent:true,opacity:0.42,depthWrite:false});
const ghost=new THREE.Mesh(new THREE.BufferGeometry(),ghostMat);ghost.visible=false;ghost.renderOrder=5;scene.add(ghost);let ghostT='',ghostRot=0,ghostPose=null;
function computeGhost(){const s=held(),d=s&&IT[s.id];if(!d||!d.place||uiOpen||inCave||player.dead){ghost.visible=false;ghostPose=null;return}
 const t=d.place,P=PIECES[t];if(ghostT!==t){ghostT=t;ghost.geometry=P.door?doorPanelGeo(t):pieceGeo(t);ghost.position.set(0,0,0)}
 let hx,hz,hy,onTop=false;const ph=tgt.piece;
 if(P.snap==='span'){const sp=spanChain();if(sp){ghostPose={t,...sp};ghost.visible=true;ghost.position.set(sp.x,sp.y+0.01,sp.z);ghost.rotation.set(0,sp.ry,0);ghost.scale.setScalar(1.002);return}}
 if(ph&&ph.t<7&&ph.top){hx=eye.x+dir.x*ph.t;hz=eye.z+dir.z*ph.t;hy=eye.y+dir.y*ph.t;onTop=true}else if(tgt.ter&&tgt.ter.t<7){hx=tgt.ter.x;hz=tgt.ter.z;hy=getH(hx,hz)}else{ghost.visible=false;ghostPose=null;return}
 if(P.snap==='span'){const sp=spanPose(hx,hz,hy);ghostPose={t,...sp};ghost.visible=true;ghost.position.set(sp.x,sp.y+0.01,sp.z);ghost.rotation.set(0,sp.ry,0);ghost.scale.setScalar(1.002);return}
 let x=hx,z=hz,ry=ghostRot;const q=Math.round(ry/(Math.PI/2));
 if(P.snap==='grid'){x=Math.round(hx/2)*2;z=Math.round(hz/2)*2;ry=q*Math.PI/2}
 else if(P.snap==='edge'){ry=q*Math.PI/2;if(Math.abs(q)%2===0){x=Math.round(hx/2)*2;z=Math.round((hz-1)/2)*2+1}else{x=Math.round((hx-1)/2)*2+1;z=Math.round(hz/2)*2}}
 else if(P.snap==='corner'){x=Math.round((hx-1)/2)*2+1;z=Math.round((hz-1)/2)*2+1}
 let y=hy;if(!onTop){if(P.snap==='free')y=t==='boat'&&isWaterAt(x,z)?wsAt(x,z)-0.14:getH(x,z);else{let mx=-1e9,mn=1e9;for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1],[0,0]]){const h=getH(x+a*0.9,z+b*0.9);mx=Math.max(mx,h);mn=Math.min(mn,h)}y=t.startsWith('foundation')?mx-0.55:mn-0.04}}
 ghostPose={t,x,y,z,ry};ghost.visible=true;ghost.position.set(x,y+0.01,z);ghost.rotation.set(0,ry,0);if(P.door)ghost.position.x+=0;ghost.scale.setScalar(1.002)}
// continue a bridge (or start one from a floor/foundation edge) in the direction you are looking
function spanChain(){let best=null,bc=0.93;const tryC=(x,y,z,ry)=>{const vx=x-eye.x,vy=y+0.1-eye.y,vz=z-eye.z,d=Math.hypot(vx,vy,vz);if(d<1.5||d>13)return;const c=(vx*dir.x+vy*dir.y+vz*dir.z)/d;if(c<=bc)return;
  for(const ch of chunksNear(x,z,3))for(const p of ch.pieces||[])if(p.t==='bridge'&&Math.hypot(p.x-x,p.z-z)<1&&Math.abs(p.y-y)<0.5)return;bc=c;best={x,y,z,ry}};
 for(const ch of chunksNear(player.x,player.z,14))for(const p of ch.pieces||[]){if(Math.abs(p.x-player.x)>16||Math.abs(p.z-player.z)>16)continue;const s=Math.sin(p.ry),c=Math.cos(p.ry);
  if(p.t==='bridge'){for(const e of[-1,1])tryC(p.x+s*4*e,p.y,p.z+c*4*e,p.ry);for(const e of[-1,1])tryC(p.x+c*2*e,p.y,p.z-s*2*e,p.ry)}
  else if(p.t.startsWith('floor')||p.t.startsWith('foundation')){const top=p.t.startsWith('floor')?0:0.5;for(const[ax,az,r]of[[s,c,p.ry],[-s,-c,p.ry],[c,-s,p.ry+Math.PI/2],[-c,s,p.ry+Math.PI/2]])tryC(p.x+ax*3,p.y+top,p.z+az*3,r)}}
 return best}
function spanPose(hx,hz,hy){const ry=Math.round(Math.atan2(dir.x,dir.z)/(Math.PI/12))*(Math.PI/12),s=Math.sin(ry),c=Math.cos(ry);const x=hx+s*2,z=hz+c*2;
 return{x,z,y:Math.max(hy,getH(hx,hz))-0.04,ry}}
function bridgeRec(p){return{type:'dock',x:p.x,z:p.z,ry:p.ry,len:4,y:p.y+0.13}}
function placeHeld(){const s=held(),d=s&&IT[s.id];if(!d||!d.place)return false;if(inCave){toast("You can't build inside caves.");return true}
 if(!ghostPose){toast('Aim at the ground or a building piece to place it.');return true}
 const gp=ghostPose;for(const ch of chunksNear(gp.x,gp.z,2))for(const p of ch.pieces||[])if(p.t===gp.t&&Math.abs(p.x-gp.x)<0.05&&Math.abs(p.z-gp.z)<0.05&&Math.abs(p.y-gp.y)<0.3&&Math.abs(p.ry-gp.ry)<0.05){toast('Something is already built there.');return true}
 if(gp.t==='stand'){if(stand.b){toast('You only have one fish stand.');return true}}
 const p=addPiece(gp.t,gp.x,gp.y,gp.z,gp.ry);if(gp.t==='stand'){stand.b=p;p.type='stand'}
 s.n--;if(!s.n)player.inv[player.sel]=null;updHotbar();sfx('place',gp.x,gp.y+0.5,gp.z);chips(gp.x,gp.y+0.5,gp.z,0x40fff0,5);return true}
function hammerPiece(p){const P=PIECES[p.t];if(p.d&&p.d.vil){toast('That belongs to the village.');return}if(p.d&&p.d.inv&&p.d.inv.some(Boolean)){for(const s of p.d.inv)if(s)spawnDrop(s.id,s.n,p.x,p.y+0.8,p.z,s.d)}
 if(p.d&&p.d.out)for(const s of p.d.out)spawnDrop(s.id,s.n,p.x,p.y+0.8,p.z);if(p.d&&p.d.s)for(const s of p.d.s)if(s)spawnDrop(s.id,s.n,p.x,p.y+0.8,p.z);if(p.d&&p.d.pot)giveOrDrop('pot',1);
 if(p===stand.b){for(const k in stand.stock)if(stand.stock[k]>0)giveOrDrop(k,stand.stock[k]);stand.stock={}}
 removePiece(p);giveOrDrop('p_'+p.t,1);sfx('knock',p.x,p.y+0.8,p.z);chips(p.x,p.y+1,p.z,0xc8955a,6)}

// ================= COOKING =================
// grill = campfire only, pot = campfire with a pot hung over it
const COOK=[{out:'grilled_fish',in:{'fish*':1},st:'grill',t:8},{out:'steak',in:{beef:1},st:'grill',t:10},{out:'roast_pork',in:{pork:1},st:'grill',t:10},{out:'mutton_skewer',in:{mutton:1},st:'grill',t:9},{out:'roast_chicken',in:{chicken:1},st:'grill',t:9},
 {out:'fried_egg',in:{egg:1},st:'grill',t:5},{out:'baked_potato',in:{potato:1},st:'grill',t:8},{out:'roast_carrot',in:{carrot:1},st:'grill',t:6},{out:'flatbread',in:{flour:1},st:'grill',t:8},
 {out:'fish_stew',in:{'fish*':1,potato:1,carrot:1},st:'pot',t:15},{out:'beef_stew',in:{beef:1,potato:1,carrot:1},st:'pot',t:16},{out:'veggie_soup',in:{carrot:1,potato:1,pumpkin:1},st:'pot',t:14},{out:'pumpkin_soup',in:{pumpkin:1,milk:1},st:'pot',t:12},
 {out:'mushroom_soup',in:{mushroom:2,milk:1},st:'pot',t:12},{out:'porridge',in:{wheat:2,milk:1},st:'pot',t:10},{out:'chowder',in:{'fish*':1,milk:1,potato:1},st:'pot',t:15},{out:'omelette',in:{egg:2,mushroom:1},st:'pot',t:9},{out:'berry_jam',in:{berries:3},st:'pot',t:12}];
const ingPred=k=>k==='fish*'?(s=>IT[s.id]&&IT[s.id].cat==='fish'):(s=>s.id===k);
const ingName=k=>k==='fish*'?'any raw fish':IT[k].n.toLowerCase();
const canCook=r=>Object.keys(r.in).every(k=>countItem(ingPred(k))>=r.in[k]);
function startCook(p,r){if(!canCook(r))return;if(p.d.fuel<=0){toast('The fire is out. Add some wood first.');return}for(const k in r.in)removeItem(ingPred(k),r.in[k]);p.d.q.push({out:r.out,t:r.t,T:r.t});sfx('cast')}
const SMOKE_T=90;
function smokeOut(id){const d=IT[id];if(!d)return null;if(d.cat==='fish')return'smoked:'+d.fish;if(id==='chicken')return'smoked_chicken';if(['beef','pork','mutton'].includes(id))return'jerky';return null}
function firesTick(dt){for(const p of activeFires){const d=p.d;if(!d)continue;const wasLit=d.fuel>0;
  if(p.t==='campfire'){if(d.fuel>0){d.fuel=Math.max(0,d.fuel-dt);const j=d.q[0];if(j){j.t-=dt;if(j.t<=0){d.q.shift();const o=d.out.find(s=>s.id===j.out&&s.n<16);if(o)o.n++;else d.out.push({id:j.out,n:1})}}}}
  else if(p.t==='smoker'){if(d.fuel>0){let any=false;for(const s of d.s)if(s&&smokeOut(s.id)){any=true;s.p=(s.p||0)+dt;if(s.p>=SMOKE_T){s.id=smokeOut(s.id);s.p=0}}d.fuel=Math.max(0,d.fuel-dt*(any?1:0.3))}}
  if(wasLit!==(d.fuel>0))p.ch.dirty=true}}
function addFuel(p){const id=countItem('wood')?'wood':countItem('plank')?'plank':null;if(!id){toast('You need wood or planks for fuel.');return}removeItem(id,1);p.d.fuel+=id==='wood'?75:30;if(p.d.fuel<=105)p.ch.dirty=true;sfx('chop')}

// ================= INVENTORY / CRAFTING / STATION PANELS =================
let heldStack=null,invCtx=null,craftCat='all';
const heldEl=document.createElement('div');heldEl.className='hud slot heldslot';heldEl.style.cssText='position:fixed;z-index:20;pointer-events:none;display:none;width:44px;height:44px';document.body.appendChild(heldEl);
addEventListener('mousemove',e=>{if(heldStack){heldEl.style.left=(e.clientX-22)+'px';heldEl.style.top=(e.clientY-22)+'px'}});
function slotHTML(c,i,s,extra){const tip=s?esc(itemName(s))+(IT[s.id]&&IT[s.id].armor?' (armor '+IT[s.id].armor+')':'')+(IT[s.id]&&IT[s.id].food?' (food '+IT[s.id].food+')':''):'';
 return'<div class="sl'+(extra||'')+'" data-c="'+c+'" data-i="'+i+'" title="'+tip+'">'+(s?iconSVG(s.id)+(s.n>1?'<b>'+s.n+'</b>':''):'')+(s&&s.p&&s.p>0?'<i style="width:'+Math.min(100,s.p/SMOKE_T*100)+'%"></i>':'')+'</div>'}
function renderHeld(){if(!heldStack){heldEl.style.display='none';return}heldEl.style.display='flex';heldEl.innerHTML=iconSVG(heldStack.id)+(heldStack.n>1?'<b>'+heldStack.n+'</b>':'')}
function contArr(c){if(c==='inv')return player.inv;if(c==='armor')return ARMSL.map(k=>player.armor[k]);if(c==='chest')return invCtx&&invCtx.d.inv;if(c==='bucket'){const b=bucketOf();if(!b)return null;b.d=b.d||{cap:3};b.d.f=b.d.f||Array(b.d.cap).fill(null);while(b.d.f.length<b.d.cap)b.d.f.push(null);return b.d.f}if(c==='smoker')return invCtx&&invCtx.d.s;return null}
function setSlot(c,i,v){if(c==='armor'){player.armor[ARMSL[i]]=v;return}const a=contArr(c);if(a)a[i]=v}
function slotClick(c,i,btn,shift){const a=contArr(c);if(!a)return;const cur=a[i];
 if(shift&&cur&&!heldStack){quickMove(c,i);return}
 if(btn===2){if(!heldStack&&cur){if(c==='armor')return;const k=Math.ceil(cur.n/2);heldStack={id:cur.id,n:k,d:cur.d};cur.n-=k;if(!cur.n)setSlot(c,i,null)}
  else if(heldStack&&canHold(c,i,heldStack)){if(!cur){setSlot(c,i,{id:heldStack.id,n:1,d:heldStack.d});heldStack.n--}else if(sameStack(cur,heldStack)&&cur.n<stackMax(c,cur.id)){cur.n++;heldStack.n--}if(heldStack.n<=0)heldStack=null}}
 else{if(!heldStack){if(cur){heldStack=cur;setSlot(c,i,null)}}
  else if(!canHold(c,i,heldStack)){toast(c==='armor'?'That doesn\'t go in this armor slot.':c==='bucket'?'Only raw fish go in the bucket.':'That doesn\'t fit there.');}
  else if(!cur){const mx=stackMax(c,heldStack.id);if(heldStack.n<=mx){setSlot(c,i,heldStack);heldStack=null}else{setSlot(c,i,{id:heldStack.id,n:mx,d:heldStack.d});heldStack.n-=mx}}
  else if(sameStack(cur,heldStack)){const k=Math.min(heldStack.n,stackMax(c,cur.id)-cur.n);cur.n+=k;heldStack.n-=k;if(heldStack.n<=0)heldStack=null}
  else if(stackMax(c,heldStack.id)>=heldStack.n){setSlot(c,i,heldStack);heldStack=cur}}
 renderHeld();renderInvPanel();updHotbar()}
function quickMove(c,i){const a=contArr(c),s=a[i];if(!s)return;let left=s.n;const d=IT[s.id];
 const tryArr=(c2)=>{const b=contArr(c2);if(!b)return;if(c2==='armor'){const k=ARMSL.indexOf(d.slot);if(k>=0&&!player.armor[d.slot]){player.armor[d.slot]=s;left=0}return}left=addTo(b,c2,s.id,left,s.d)};
 if(c==='inv'){if(d.slot)tryArr('armor');else if(invCtx&&invCtx.d&&invCtx.d.inv)tryArr('chest');else if(invCtx&&invCtx.d&&invCtx.d.s&&canHold('smoker',0,s))tryArr('smoker');else if(d.cat==='fish'&&bucketOf())tryArr('bucket');
  else{const hb=i<8;const b=player.inv;for(let j=hb?8:0;j<(hb?16:8)&&left>0;j++){if(!b[j]){b[j]={id:s.id,n:left,d:s.d};left=0}else if(sameStack(b[j],s)){const k=Math.min(left,stackMax('inv',s.id)-b[j].n);b[j].n+=k;left-=k}}}}
 else tryArr('inv');
 if(left===0)setSlot(c,i,null);else if(c!=='armor')a[i].n=left;renderInvPanel();updHotbar()}
function dropHeld(){if(!heldStack)return;spawnDrop(heldStack.id,heldStack.n,player.x+dir.x*1.5,player.y+1.2,player.z+dir.z*1.5,heldStack.d);heldStack=null;renderHeld();renderInvPanel()}
function openInventory(ctx){invCtx=ctx||null;openPanel('inv');renderInvPanel()}
function invClosing(){if(heldStack){const left=addItem(heldStack.id,heldStack.n,heldStack.d);if(left>0)spawnDrop(heldStack.id,left,player.x,player.y+1,player.z,heldStack.d);heldStack=null;renderHeld()}invCtx=null}
const CATS=[['all','All'],['tool','Tools'],['weapon','Weapons'],['armor','Armor'],['build','Building'],['mat','Materials']];
function renderInvPanel(){if(panelKind!=='inv')return;const P=player,ctx=invCtx,b=bucketOf();let h='<button class="close" data-a="close">Close</button><h2>'+(ctx&&ctx.t==='chest'?'Chest':ctx&&ctx.t==='smoker'?'Smoker':'Inventory')+'</h2>';
 h+='<div class="invwrap"><div class="invl"><h3>Armor</h3><div class="armorcol">'+ARMSL.map((k,i)=>slotHTML('armor',i,P.armor[k],' arm-'+k)).join('')+'</div><p class="mute">Armor '+armorValue().toFixed(1)+' · '+Math.round(armorValue()/(armorValue()+25)*100)+'% less damage</p><p class="mute">Gold '+P.gold+'</p></div>';
 h+='<div class="invm"><h3>Hotbar</h3><div class="g8">'+P.inv.slice(0,8).map((s,i)=>slotHTML('inv',i,s,i===P.sel?' cur':'')).join('')+'</div><h3>Backpack</h3><div class="g8">'+P.inv.slice(8).map((s,i)=>slotHTML('inv',i+8,s)).join('')+'</div>';
 if(b){const f=contArr('bucket');h+='<h3>Bucket <span class="mute">('+f.length*4+' fish)</span></h3><div class="g8">'+f.map((s,i)=>slotHTML('bucket',i,s)).join('')+'</div>'}
 if(ctx&&ctx.t==='chest')h+='<h3>Chest</h3><div class="g8">'+ctx.d.inv.map((s,i)=>slotHTML('chest',i,s)).join('')+'</div>';
 if(ctx&&ctx.t==='smoker'){h+='<h3>Smoking racks</h3><p class="mute">Raw fish and meat smoke slowly while the fire burns. Fuel '+Math.ceil(ctx.d.fuel)+'s</p><div class="g8">'+ctx.d.s.map((s,i)=>slotHTML('smoker',i,s)).join('')+'</div><div class="row"><button data-a="fuel">Add wood</button></div>'}
 h+='<div class="row"><button data-a="drop" '+(heldStack?'':'disabled')+'>Drop held item</button><span class="mute">Right click splits a stack · Shift click moves it</span></div></div>';
 h+='<div class="invr"><h3>Crafting</h3><div class="tabs">'+CATS.map(([k,n])=>'<button data-a="ccat" data-k="'+k+'" class="'+(craftCat===k?'on':'')+'">'+n+'</button>').join('')+'</div><div class="clist">';
 const list=RECIPES.filter(r=>craftCat==='all'||r.cat===craftCat).map(r=>({r,ok:haveAll(r.in),st:nearStation(r.st)})).sort((a,b)=>(b.ok&&b.st)-(a.ok&&a.st));
 for(const{r,ok,st}of list.slice(0,craftCat==='all'?60:200)){const ri=RECIPES.indexOf(r);h+='<div class="crow"><div class="sl small">'+iconSVG(r.out)+(r.n>1?'<b>'+r.n+'</b>':'')+'</div><div class="cinfo"><b>'+esc(IT[r.out].n)+'</b><span>'+Object.keys(r.in).map(k=>'<em class="'+(countItem(k)>=r.in[k]?'':'miss')+'">'+r.in[k]+' '+esc(IT[k].n.toLowerCase())+'</em>').join(', ')+(r.st?' · <em class="'+(st?'':'miss')+'">at '+STN[r.st].toLowerCase()+'</em>':'')+'</span></div><button data-a="craft" data-r="'+ri+'" '+(ok&&st?'':'disabled')+'>Craft</button></div>'}
 h+='</div></div></div>';$('pcard').innerHTML=h;$('pcard').classList.add('wide')}
function renderCook(){if(panelKind!=='cook')return;const p=invCtx,d=p.d;let h='<button class="close" data-a="close">Close</button><h2>Campfire</h2>';
 h+='<div class="row"><span class="nm">Fuel</span><div class="bar" style="flex:1"><i style="width:'+Math.min(100,d.fuel/150*100)+'%;background:#ffa53a"></i></div><button data-a="fuel">Add wood</button>'+(d.pot?'<span class="mute">Pot hung over the fire</span>':'<button data-a="pot" '+(countItem('pot')?'':'disabled')+'>Hang a pot</button>')+'</div>';
 if(d.q.length)h+='<div class="row"><span class="nm">Cooking: '+esc(IT[d.q[0].out].n)+(d.q.length>1?' (+'+(d.q.length-1)+' queued)':'')+'</span><div class="bar" style="flex:1"><i style="width:'+(1-d.q[0].t/d.q[0].T)*100+'%"></i></div></div>';
 if(d.out.length)h+='<div class="row"><span class="nm">Ready: '+d.out.map(s=>s.n+' '+esc(IT[s.id].n.toLowerCase())).join(', ')+'</span><button class="pri" data-a="take">Take</button></div>';
 for(const st of['grill','pot']){h+='<h3>'+(st==='grill'?'Grill':'Pot recipes'+(d.pot?'':' — hang a pot first'))+'</h3>';
  for(const r of COOK.filter(r=>r.st===st)){const ok=canCook(r)&&(st==='grill'||d.pot);const ri=COOK.indexOf(r);h+='<div class="crow"><div class="sl small">'+iconSVG(r.out)+'</div><div class="cinfo"><b>'+esc(IT[r.out].n)+' <span class="mute">food '+IT[r.out].food+(IT[r.out].heal?' · +'+IT[r.out].heal+' health':'')+'</span></b><span>'+Object.keys(r.in).map(k=>'<em class="'+(countItem(ingPred(k))>=r.in[k]?'':'miss')+'">'+r.in[k]+' '+esc(ingName(k))+'</em>').join(', ')+'</span></div><button data-a="cook" data-r="'+ri+'" '+(ok?'':'disabled')+'>Cook</button></div>'}}
 $('pcard').innerHTML=h;$('pcard').classList.remove('wide')}
$('pcard').addEventListener('mousedown',e=>{const sl=e.target.closest('.sl[data-c]');if(!sl)return;e.preventDefault();slotClick(sl.dataset.c,+sl.dataset.i,e.button,e.shiftKey)});
$('pcard').addEventListener('contextmenu',e=>{if(e.target.closest('.sl'))e.preventDefault()});
$('pcard').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const a=b.dataset.a;
 if(a==='ccat'){craftCat=b.dataset.k;renderInvPanel()}else if(a==='craft'){craft(RECIPES[+b.dataset.r],1);renderInvPanel()}else if(a==='drop')dropHeld();
 else if(a==='fuel'){addFuel(invCtx.p||invCtx);panelKind==='cook'?renderCook():renderInvPanel()}else if(a==='pot'){if(removeItem('pot',1)){invCtx.d.pot=true;invCtx.ch.dirty=true}renderCook()}
 else if(a==='cook'){startCook(invCtx,COOK[+b.dataset.r]);renderCook()}else if(a==='take'){for(const s of invCtx.d.out)giveOrDrop(s.id,s.n);invCtx.d.out=[];sfx('coin');renderCook()}});
