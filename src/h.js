// ================= VILLAGE SOCIETY: elections, wages, shops, diplomacy, war =================
// personality vector: [aggression, greed, kindness, work ethic, love of trade]
const TVEC={Wise:[0,0,0.5,0.5,0.3],Industrious:[0.2,0.3,0,1,0.2],Greedy:[0.4,1,-0.5,0.3,0.4],Kind:[-0.5,-0.3,1,0.3,0.3],Lazy:[-0.3,0.2,0.2,-1,0],Ambitious:[0.6,0.5,0,0.6,0.3],Paranoid:[0.7,0.2,-0.3,0.2,-0.6],Merchant:[-0.2,0.6,0.2,0.3,1],Reckless:[0.8,0.3,-0.2,0.2,0.2]};
GOALS.push({n:'Conquer the neighbours',say:'Our neighbours will kneel to us.',mod:{guards:1.6},agg:true},{n:'Trade with everyone',say:'Friends make better customers than enemies.',mod:{trade:1.5}});
const pvec=p=>{const b=TVEC[TRAITS[p.pers||0].n];return b.map((x,i)=>x+(p.tw?p.tw[i]:0))};
const dot5=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]+a[3]*b[3]+a[4]*b[4];
const elderVec=v=>v.elder?TVEC[v.elder.trait.n]:[0,0,0,0,0];
const npcById=id=>npcs.find(n=>n.id===id);
function elect(v){const ppl=v.people.filter(p=>!p.gone&&!p.soldier);if(!ppl.length)return;
 const inc=v.elder?ppl.find(p=>p.id===v.elder.id):null,cands=inc?[inc]:[],pool=ppl.filter(p=>p!==inc);
 while(cands.length<3&&pool.length)cands.push(pool.splice(Math.floor(R()*pool.length),1)[0]);
 const tally=cands.map(()=>0),mood=[v.war||v.battle>=0?0.5:0,v.gold<50?0.3:0,v.starving?0.5:0,v.starving?0.6:0,0];
 for(const p of ppl){const pr=pvec(p).map((x,i)=>x+mood[i]);let best=0,bs=-1e9;cands.forEach((c,i)=>{let s=dot5(pr,pvec(c))+rr(-0.5,0.5);if(c===inc)s+=(v.happy-0.5)*2;if(c===p)s+=0.8;if(s>bs){bs=s;best=i}});tally[best]++}
 let wi=0;tally.forEach((t,i)=>{if(t>tally[wi])wi=i});const w=cands[wi],same=inc===w;
 if(v.elder){const o=v.people.find(q=>q.id===v.elder.id);if(o)o.elder=false}
 const tr=TRAITS[w.pers||0],vec=pvec(w);const goal=same&&v.elder?v.elder.goal:vec[0]>0.6&&R()<0.6?GOALS.find(g=>g.agg):vec[4]>0.7?GOALS.find(g=>g.n.startsWith('Trade')):pick(GOALS.filter(g=>!g.agg));
 v.elder={id:w.id,name:w.name,fem:w.fem,trait:tr,goal,since:same&&v.elder?v.elder.since:totalT};w.elder=true;recalcMods(v);v.lastElect=Math.floor(totalT/SEASONLEN);
 v.lastVote={day:dayNum(),res:cands.map((c,i)=>[c.name,TRAITS[c.pers||0].n,tally[i]])};
 log(v.name+(same?' re-elected ':' elected ')+rulerTitle(v,w.fem)+' '+w.name+' ('+tr.n+') with '+tally[wi]+' of '+ppl.length+' votes'+(same?'.':': "'+goal.say+'"'),v)}
const realmPop=v=>v.people.length+villages.reduce((s,o)=>s+(o.lord===v.id?o.people.length:0),0);
const vassalsOf=v=>villages.filter(o=>o.lord===v.id&&o.people.length);

// ---- economy ----
const SHOPK={bakery:{n:'Bakery',awn:0xe8c860,need:v=>v.stock.crops>40,sells:['flatbread','porridge','berry_jam','flour']},
 butcher:{n:'Butcher',awn:0xc0392b,need:v=>(v.stock.meat||0)>8,sells:['beef','pork','mutton','chicken','jerky']},
 smith:{n:'Smithy',awn:0x4a4a52,need:v=>v.tier>=1,sells:'smith'},
 tailor:{n:'Tailor',awn:0x9b6bff,need:v=>(v.stock.wool||0)>6||(v.stock.leather||0)>6,sells:['wool','cloth','leather','helm_0','chest_0','legs_0','boots_0']},
 tavern:{n:'Tavern',awn:0x8a4b2a,need:v=>v.people.length>=15,sells:['fish_stew','beef_stew','chowder','roast_chicken','mushroom_soup']},
 general:{n:'General store',awn:0x4a7ad8,need:v=>true,sells:['seed_wheat','seed_carrot','seed_potato','seed_pumpkin','p_torch','plank','pot','p_campfire']}};
function shopItems(b){const v=villages[b.v],K=SHOPK[b.kind];if(K.sells!=='smith')return K.sells;const o=[];for(const k of['axe','pick','hoe','shovel','sword','spear','rod'])for(let t=0;t<=Math.min(5,v.tier);t++)if(IT[k+'_'+t])o.push(k+'_'+t);for(const s of ARMSL)for(let t=0;t<=Math.max(0,v.mil);t++)o.push(s+'_'+t);o.push('hammer');return o}
const shopPrice=(b,id)=>Math.max(1,Math.round(IT[id].price*(IT[id].good&&BASEP[IT[id].good]?price(villages[b.v],IT[id].good)/BASEP[IT[id].good]:1)*1.15*T(villages[b.v]).price));
function pickShop(v,p){const o=[];for(const w of[v,...villages.filter(x=>x!==v&&isAlly(v,x)&&Math.hypot(x.x-v.x,x.z-v.z)<250)])for(const b of w.builds)if(b.type==='shop'&&b.prog>=1&&b.owner!==p.id&&npcById(b.owner))o.push(b);return o.length?pick(o):null}
function goShop(n,b){n.shopB=b;go(n,b.x+Math.sin(b.ry)*(b.rad+1.2),b.z+Math.cos(b.ry)*(b.rad+1.2),'buyshop',2)}
function buyAtShop(n,v){const b=n.shopB;n.shopB=null;if(!b||b.prog<1)return;const own=npcById(b.owner),w=villages[b.v];const sp=Math.min(n.wallet,rr(5,14));if(sp<=0)return;n.wallet-=sp;if(own)own.wallet+=sp*0.85;if(w)w.gold+=sp*0.15;if(v)v.happy=Math.min(1,v.happy+0.003);if(w&&v&&w!==v)addRel(v,w,0.5);n.say=pick(['Treated myself.','Worth every coin.','Bought something nice.']);n.sayT=3}
function shopDesire(v){const P=v.people.length;if(P<8)return;const shops=v.builds.filter(b=>b.type==='shop');if(shops.length>=Math.min(8,1+Math.floor(P/6))||v.sites.some(s=>s.type==='shop'))return;
 const rich=v.people.filter(p=>!p.elder&&!p.soldier&&!p.shopOwn).sort((a,b)=>b.wallet-a.wallet)[0];if(!rich||rich.wallet<45)return;
 const kinds=Object.keys(SHOPK).filter(k=>!shops.some(b=>b.kind===k)&&SHOPK[k].need(v));if(!kinds.length)return;const kind=kinds[0],s=findBuildSpot(v,'shop');if(!s)return;
 rich.wallet-=40;v.gold+=40;const b=addBuilding(v,'shop',s.x,s.z,s.ry,0);b.kind=kind;b.owner=rich.id;rich.shopOwn=true;log(rich.name+' is saving up to open a '+SHOPK[kind].n.toLowerCase()+' in '+v.name+'. Villagers are gathering '+costStr(b.cost)+'.',v)}
function villageDaily(v){const ppl=v.people;if(!ppl.length)return;
 for(const p of ppl){const pay=Math.min(v.wage,Math.max(0,v.gold)/ppl.length*0.3);v.gold-=pay;const tax=pay*v.tax;p.wallet=(p.wallet||0)+pay-tax;v.gold+=tax;
  const fp=Math.max(1,price(v,'crops')*0.5);if(p.wallet>=fp){p.wallet-=fp;v.gold+=fp}}
 if(v.lord>=0&&villages[v.lord]&&villages[v.lord].people.length){const tr=Math.max(0,v.gold*0.12);v.gold-=tr;villages[v.lord].gold+=tr}
 shopDesire(v);expansion(v);planInfra(v);livestock(v);requestsDaily(v)}
function societyTick(v,dt){const ev=elderVec(v);v.tax=clamp(0.08+ev[1]*0.15-ev[2]*0.06,0.02,0.35);v.wage=Math.max(1,2+ev[2]*1.5+ev[4]*0.5+(v.gold>300?1:0)-(v.gold<40?1.5:0));
 const day=Math.floor(totalT/DAYLEN);if(v.lastDay!==day&&!isNight()){v.lastDay=day;villageDaily(v)}
 v.peaceT=Math.max(0,(v.peaceT||0)-dt);milTick(v,dt);
 const L=v.herd||{cow:0,pig:0,sheep:0,chicken:0};v.stock.leather=(v.stock.leather||0)+L.cow*0.0025*dt;v.stock.wool=(v.stock.wool||0)+L.sheep*0.004*dt;v.stock.meat=(v.stock.meat||0)+(L.pig*0.004+L.chicken*0.001)*dt;v.stock.crops+=(L.cow+L.chicken)*0.003*dt;
 v.tSoc=(v.tSoc||0)-dt;if(v.tSoc<=0){v.tSoc=15;v.herd={cow:0,pig:0,sheep:0,chicken:0};for(const a of animals)if(a.v===v.id)v.herd[a.sp]++}}
function livestock(v){const P=v.people.length;if(P<6)return;const pen=v.fields.find(f=>f.kind==='pasture');const mine=animals.filter(a=>a.v===v.id).length,target=Math.min(16,2+Math.floor(P/3));
 if(mine<target){const order=['cow','sheep','chicken','pig','cow','sheep','chicken','cow'];const sp=order[mine%order.length];let x=v.x+rr(-10,10),z=v.z+rr(-10,10);if(pen)[x,z]=penPoint(pen);animals.push(makeAnimal(sp,x,z,v.id,pen||null))}}

// ---- military gear: leather first, then slowly copper, bronze, iron, steel ----
const MILR=[{pts:40,need:{leather:10},tech:0},{pts:300,need:{copper:15,leather:6},tech:2},{pts:700,need:{bronze:15},tech:3},{pts:1300,need:{iron:25},tech:4},{pts:2200,need:{steel:20},tech:5}];
function milTick(v,dt){return;const P=v.people.length;let sm=0;for(const p of v.people)if(p.job==='smith')sm++;v.milPts=(v.milPts||0)+dt*(0.004*P+0.03*sm)*(elderVec(v)[0]>0.4?1.5:1);
 const nx=(v.mil==null?-1:v.mil)+1;if(nx<5){const r=MILR[nx];if(v.milPts>=r.pts&&v.tier>=r.tech&&canPay(v,r.need)){pay(v,r.need);v.mil=nx;log(v.name+"'s guards and soldiers now wear "+ARMN[nx].toLowerCase()+' armor.',v)}}}
const gearOf=v=>v&&v.mil!=null?v.mil:-1;
function strength(v){let s=0;for(const p of v.people)s+=p.job==='guard'||p.soldier?1.2:0.5;s*=1+(gearOf(v)+1)*0.35;for(const a of allies(v))s+=a.people.length*0.15;return s}

// ---- diplomacy ----
const relOf=(a,b)=>a.rel[b.id]||0;
function addRel(a,b,d){if(a===b)return;a.rel[b.id]=clamp(relOf(a,b)+d,-100,100);b.rel[a.id]=clamp((b.rel[a.id]||0)+d,-100,100)}
const isAlly=(a,b)=>a.al.includes(b.id);
const allies=v=>v.al.map(i=>villages[i]).filter(o=>o&&o.people.length);
const sameRealm=(a,b)=>a.lord===b.id||b.lord===a.id||(a.lord>=0&&a.lord===b.lord);
function relLabel(a,b){if(a.war&&a.war.target===b.id||b.war&&b.war.target===a.id)return['At war','#ff6a6a'];if(sameRealm(a,b))return['Same realm','#c8a0ff'];if(isAlly(a,b))return['Allied','#7aff9a'];const r=relOf(a,b);return r>40?['Friendly','#b8f0a0']:r<-40?['Hostile','#ff9a7a']:r<-15?['Rival','#f0c070']:['Neutral','#cccccc']}
let dipAcc=0;
function diplomacyTick(dt){return;dipAcc+=dt;if(dipAcc<10)return;const st=dipAcc;dipAcc=0;const live=villages.filter(v=>v.people.length);
 for(let i=0;i<live.length;i++)for(let j=i+1;j<live.length;j++){const a=live[i],b=live[j],d=Math.hypot(a.x-b.x,a.z-b.z);if(d>650)continue;const ea=elderVec(a),eb=elderVec(b);
  let dr=-0.25*(ea[0]+eb[0])+0.2*(ea[4]+eb[4])+0.15*(ea[2]+eb[2])-(d<260?0.15:0)+(sameRealm(a,b)?1:0);addRel(a,b,dr*st/10);
  const r=relOf(a,b);
  if(!isAlly(a,b)&&r>60&&ea[0]<0.6&&eb[0]<0.6&&!sameRealm(a,b)){a.al.push(b.id);b.al.push(a.id);log(a.name+' and '+b.name+' formed an alliance.',a);b.log.unshift('Day '+dayNum()+' · Allied with '+a.name+'.')}
  else if(isAlly(a,b)&&r<25){a.al=a.al.filter(x=>x!==b.id);b.al=b.al.filter(x=>x!==a.id);log(a.name+' and '+b.name+' broke off their alliance.',a)}
  if(isAlly(a,b)&&!a.war&&!b.war&&R()<0.05*st/10){const[big,small]=a.people.length>=b.people.length?[a,b]:[b,a];if(small.lord<0&&!vassalsOf(small).length&&big.lord<0&&big.people.length>=small.people.length*3&&!(small.joinT>totalT))joinVote(small,big)}
  maybeWar(a,b);maybeWar(b,a)}}
function joinVote(small,big){small.joinT=totalT+DAYLEN*4;const ppl=small.people;let yes=0;for(const p of ppl){const v=pvec(p);if(0.3+v[2]*0.3-v[0]*0.3+(small.happy<0.5?0.2:0)+(relOf(small,big)>80?0.2:0)+rr(-0.3,0.3)>0.45)yes++}
 if(yes>ppl.length/2){small.lord=big.id;small.al=small.al.filter(x=>x!==big.id);big.al=big.al.filter(x=>x!==small.id);log(small.name+' voted '+yes+'–'+(ppl.length-yes)+' to join the realm of '+big.name+'.',small);big.log.unshift('Day '+dayNum()+' · '+small.name+' joined our realm.')}
 else log(small.name+' voted '+yes+'–'+(ppl.length-yes)+' against joining '+big.name+'.',small)}

// ---- war: plan, vote, muster, march, battle, outcome ----
const GOALN={absorb:'conquer it and make it part of their realm',burn:'burn it to the ground',plunder:'plunder its riches'};
function maybeWar(a,b){if(a.war||b.war||a.battle>=0||b.battle>=0||(a.peaceT||0)>0||a.people.length<6||!b.people.length)return;if(isAlly(a,b)||sameRealm(a,b))return;if(relOf(a,b)>-45)return;
 if(elderVec(a)[0]<0.45)return;if(strength(a)<strength(b)*1.15)return;if(Math.hypot(a.x-b.x,a.z-b.z)>520)return;if(R()>0.25)return;proposeWar(a,b)}
function proposeWar(a,b){const ppl=a.people.filter(p=>!p.gone);let yes=0;const goals={absorb:0,burn:0,plunder:0},ratio=strength(a)/Math.max(1,strength(b));
 for(const p of ppl){const v=pvec(p);const sup=v[0]*0.6+(relOf(a,b)<-60?0.25:0.1)+(ratio-1)*0.35-(a.happy<0.4?0.2:0)-v[2]*0.35+(a.elder&&p.id===a.elder.id?0.6:0.1)+rr(-0.25,0.25);
  if(sup>0.3){yes++;const g=v[1]>0.55?'plunder':v[0]>0.65&&R()<0.6?'burn':'absorb';goals[g]++}}
 const goal=Object.keys(goals).sort((x,y)=>goals[y]-goals[x])[0];a.lastPlan={target:b.name,yes,no:ppl.length-yes,goal,goals,day:dayNum()};
 const who=a.elder?rulerTitle(a,a.elder.fem)+' '+a.elder.name:'The council';
 if(yes>ppl.length/2)declareWar(a,b,goal,yes,ppl.length-yes);else{log(who+' of '+a.name+' proposed war on '+b.name+', but the people voted it down '+yes+'–'+(ppl.length-yes)+'.',a);a.peaceT=900;addRel(a,b,8)}}
function declareWar(a,b,goal,yes,no){const ppl=a.people.filter(p=>!p.gone&&!p.away),maxA=Math.max(3,Math.floor(ppl.length*0.45));
 const army=ppl.filter(p=>p.job==='guard').concat(ppl.filter(p=>p.job!=='guard'&&!p.elder&&!p.shopOwn&&pvec(p)[0]>0.1)).slice(0,maxA);
 for(const al of allies(a))if(al!==b)army.push(...al.people.filter(p=>p.job==='guard').slice(0,2));
 for(const s of army){s.soldier=true;s.job='soldier';release(s);s.carry=null;s.loot=null;s.hp=30+12*(gearOf(villages[s.v])+1);s.maxhp=s.hp;s.hidden=false;go(s,a.x+rr(-6,6),a.z+rr(-6,6),'rest',1)}
 a.war={target:b.id,goal,state:'muster',t:45,army:army.map(s=>s.id),n0:army.length};addRel(a,b,-30);for(const al of allies(b))addRel(al,a,-20);
 log(a.name+' voted '+yes+'–'+no+' for war on '+b.name+'! An army of '+army.length+' will try to '+GOALN[goal]+'.',a);b.log.unshift('Day '+dayNum()+' · '+a.name+' declared war on us.')}
const burning=[];
function burnBuilding(h){const g=new THREE.Group();for(let i=0;i<5;i++){const f=new THREE.Mesh(flameG,flameMat);f.position.set(rr(-2,2),rr(0.5,3),rr(-2,2));f.scale.setScalar(rr(1.5,3));g.add(f)}g.position.set(h.x,h.y,h.z);world.add(g);burning.push({g,h,t:20})}
function burnUpdate(dt){for(let i=burning.length-1;i>=0;i--){const b=burning[i];b.t-=dt;b.g.children.forEach((f,j)=>{f.scale.y=2+Math.sin(totalT*12+j)*0.8});if(b.t<=0){world.remove(b.g);if(b.h.ch&&b.h.ch.builds.includes(b.h))removeBuilding(b.h);burning.splice(i,1)}else if(R()<dt*3)chips(b.h.x+rr(-2,2),b.h.y+3,b.h.z+rr(-2,2),0x333333,1)}}
function warTick(dt){return;for(const a of villages){const w=a.war;if(!w)continue;const b=villages[w.target],army=w.army.map(npcById).filter(n=>n&&!n.gone&&n.soldier);
 if(!b||!b.people.length){endWar(a,true);continue}if(!army.length){endWar(a,false);continue}w.t-=dt;
 if(w.state==='muster'&&w.t<=0){w.state='march';w.t=360;for(const s of army)go(s,b.x+rr(-10,10),b.z+rr(-10,10),'rest',0.5);log(a.name+"'s army marches on "+b.name+'.',b)}
 else if(w.state==='march'){const near=army.filter(s=>Math.hypot(s.x-b.x,s.z-b.z)<35).length;if(near>=Math.ceil(army.length*0.6)||w.t<=0){w.state='battle';w.t=240;b.battle=a.id;log('Battle! '+a.name+"'s army attacks "+b.name+'.',b)}}
 else if(w.state==='battle'){const att=army.filter(s=>Math.hypot(s.x-b.x,s.z-b.z)<80),def=b.people.filter(p=>!p.gone&&!(p.surr>totalT)&&Math.hypot(p.x-b.x,p.z-b.z)<70);
  if(att.length<w.n0*0.25)endWar(a,false);else if(!def.length||def.length<att.length*0.2)endWar(a,true);else if(w.t<=0)endWar(a,att.length>def.length*1.5)}}}
function endWar(a,win){const w=a.war,b=villages[w.target];a.war=null;a.peaceT=1200;const army=w.army.map(npcById).filter(n=>n&&!n.gone);
 if(b){b.battle=-1;b.peaceT=800;for(const p of b.people){p.hp=Math.max(p.hp,30)}}
 if(win&&b&&b.people.length){if(w.goal==='absorb'){b.lord=a.id;b.al=[];a.al=a.al.filter(x=>x!==b.id);b.rel[a.id]=a.rel[b.id]=10;if(b.elder){const o=npcById(b.elder.id);if(o)o.elder=false;b.elder=null}elect(b);log(a.name+' conquered '+b.name+'. It is now part of '+a.name+"'s realm.",a);b.log.unshift('Day '+dayNum()+' · Conquered by '+a.name+'.')}
  else if(w.goal==='burn'){const hs=b.builds.filter(x=>x.type!=='fire'&&x.type!=='bridge'&&x.type!=='dock');for(let i=Math.ceil(hs.length*0.6);i>0&&hs.length;i--)burnBuilding(hs.splice(Math.floor(R()*hs.length),1)[0]);for(const k in b.stock)b.stock[k]*=0.3;b.gold*=0.5;b.happy=0.15;
   for(const p of b.people.slice())if(R()<0.3)leave(p,b,' after the village burned.');addRel(a,b,-60);log(a.name+' burned '+b.name+'!',a)}
  else{let tot=0;for(const k in b.stock){const q=b.stock[k]*0.5;b.stock[k]-=q;a.stock[k]=(a.stock[k]||0)+q;tot+=q}const g=b.gold*0.4;b.gold-=g;a.gold+=g;for(const s of army){s.carry='coin';s.cn=0}addRel(a,b,-25);log(a.name+' plundered '+b.name+', carrying off '+Math.round(g)+' gold and '+Math.round(tot)+' goods.',a)}}
 else if(b){addRel(a,b,-20);log(b.name+' drove off '+a.name+"'s army.",b)}
 for(const s of army){s.soldier=false;s.job='idle';const hv=villages[s.v];if(hv)go(s,hv.x+rr(-5,5),hv.z+rr(-5,5),'rest',1)}assignJobs(a);if(b)assignJobs(b)}
function fightTick(n,v,dt){// returns true if the NPC is busy fighting
 let foe=null,bd=1e9;
 if(n.soldier){const w=villages[n.v]&&villages[n.v].war;if(!w||w.state!=='battle')return false;const b=villages[w.target];if(!b)return false;for(const p of b.people){if(p.gone||p.surr>totalT)continue;const d=Math.hypot(p.x-n.x,p.z-n.z);if(d<bd&&d<50){bd=d;foe=p}}if(!foe){n.tx=b.x;n.tz=b.z;stepToward(n,dt,n.speed*1.2);return true}}
 else if(v&&v.battle>=0&&!(n.surr>totalT)){const a=villages[v.battle];if(!a||!a.war)return false;for(const id of a.war.army){const s=npcById(id);if(!s||s.gone)continue;const d=Math.hypot(s.x-n.x,s.z-n.z);if(d<bd&&d<45){bd=d;foe=s}}if(!foe)return false;n.hidden=false;if(n.st==='home')n.st='idle'}
 else return false;
 n.tx=foe.x;n.tz=foe.z;if(bd>1.6)stepToward(n,dt,n.speed*1.25);else{n.ry=Math.atan2(foe.x-n.x,foe.z-n.z);n.atk-=dt;if(n.atk<=0){n.atk=1;n.swingT=0.4;const g=gearOf(villages[n.v]),gt=gearOf(villages[foe.v]);foe.hp-=(5+3*(g+1))/(1+(gt+1)*0.25)*(n.soldier||n.job==='guard'?1:0.6);if(foe.hp<=0){if(foe.soldier||foe.job==='guard'?R()<0.5:R()<0.2)killNPC(foe,'battle');else{foe.surr=totalT+240;foe.hp=12;release(foe);const hv=villages[foe.v];foe.say=foe.soldier?'I yield!':'Mercy!';foe.sayT=3;if(foe.soldier){foe.soldier=false;foe.job='idle'}if(hv)go(foe,hv.x+rr(-4,4),hv.z+rr(-4,4),'home',0.2)}}}}
 return true}

// ---- expansion: the elder decides where new villages go ----
function compass(dx,dz){const a=(Math.atan2(dx,-dz)/TAU*8+8.5|0)%8;return['north','north-east','east','south-east','south','south-west','west','north-west'][a]}
function expansion(v){return;// one village only
 if(v.lord>=0||!v.elder)return;const ev=elderVec(v);if(!(ev[0]>0.3||ev[1]>0.4||v.elder.goal.n==='Grow the village'))return;
 if(v.people.length<22||v.happy<0.55||v.gold<150||villages.length>=16||(v.colonyT||0)>totalT)return;
 const s=findSite(v.x,v.z,{maxD:300,minV:140});if(!s)return;v.colonyT=totalT+DAYLEN*3;const grp=v.people.filter(p=>!p.elder&&!p.soldier&&!p.shopOwn).slice(-4);if(grp.length<3)return;
 for(const p of grp){removeFromVillage(p,v);p.v=-1;p.job='idle';p.settle=s;p.grp=grp;go(p,s.x+rr(-2,2),s.z+rr(-2,2),'settle',0.5)}s.done=false;s.lord=v.id;v.gold-=100;v.stock.wood=Math.max(0,v.stock.wood-30);
 log(rulerTitle(v,v.elder.fem)+' '+v.elder.name+' sent settlers '+compass(s.x-v.x,s.z-v.z)+' to found a new village under '+v.name+'.',v)}

// ---- infrastructure: pastures, bridges, docks and boats ----
const BRIDGE=new Map();
function planInfra(v){const P=v.people.length;if(P>=6&&!v.fields.some(f=>f.kind==='pasture'))tryCreateField(v,'pasture');if(P>=6&&!v.bridgeB&&!v.sites.some(s=>s.type==='bridge'&&s.kind!=='rav'))planBridge(v);if(P>=5&&!v.ravB&&!v.sites.some(s=>s.kind==='rav'))planRavineBridge(v);if(P>=6&&!v.dockB&&v.fishSpot&&!v.sites.some(s=>s.type==='dock'))planDock(v)}
function planBridge(v){let best=null;for(const rv of rivers){const q=riverNear(rv,v.x,v.z);if(q.d>90)continue;
 for(let i=Math.max(2,q.i-12);i<Math.min(rv.iEdge-2,q.i+12);i+=2){const a=rv.P[i-1],b=rv.P[i+1],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz)||1,px=-dz/L,pz=dx/L,cx=rv.P[i][0],cz=rv.P[i][1];let e1=0,e2=0;
  for(let s=1;s<18;s+=0.5){if(!e1){const x=cx+px*s,z=cz+pz*s;if(!waterType(x,z)&&getH(x,z)>wsAt(x,z)+0.3)e1=s}if(!e2){const x=cx-px*s,z=cz-pz*s;if(!waterType(x,z)&&getH(x,z)>wsAt(x,z)+0.3)e2=s}}
  if(!e1||!e2)continue;const len=e1+e2+2.5,sc=len+Math.hypot(cx-v.x,cz-v.z)*0.1;if(!best||sc<best.sc){const h1=getH(cx+px*(e1+1),cz+pz*(e1+1)),h2=getH(cx-px*(e2+1),cz-pz*(e2+1));best={sc,x:cx+px*(e1-e2)/2,z:cz+pz*(e1-e2)/2,len,px,pz,deck:Math.max(h1,h2,rv.S[i]+0.9)+0.12}}}}
 if(!best||best.len>34)return;const b={type:'bridge',x:best.x,z:best.z,y:best.deck,ry:Math.atan2(-best.pz,best.px),len:Math.round(best.len*2)/2,prog:0,tier:v.tier,v:v.id,rad:2,cap:0,cost:{wood:Math.round(best.len*1.6)},funded:false,work:22,ch:chunkAt(best.x,best.z)};
 b.ch.builds.push(b);b.ch.dirty=true;v.builds.push(b);v.sites.push(b);assignJobs(v);log(v.name+' is building a '+Math.round(best.len)+' m bridge across the river ('+costStr(b.cost)+').',v)}
// bridges across ravines: find the narrowest nearby crossing and span it rim to rim
function planRavineBridge(v){let best=null;for(const rv of ravines){const q=riverNear(rv,v.x,v.z);if(q.d>130)continue;
 for(let i=Math.max(8,q.i-14);i<Math.min(rv.P.length-8,q.i+14);i+=2){const a=rv.P[i-1],b=rv.P[i+1],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz)||1,px=-dz/L,pz=dx/L,cx=rv.P[i][0],cz=rv.P[i][1];
  let e1=0,e2=0;const floor=getH(cx,cz);for(let s=2;s<20;s+=0.5){if(!e1&&getH(cx+px*s,cz+pz*s)>floor+rv.dep*0.6&&slopeAt(cx+px*(s+1),cz+pz*(s+1))<1.6)e1=s;if(!e2&&getH(cx-px*s,cz-pz*s)>floor+rv.dep*0.6&&slopeAt(cx-px*(s+1),cz-pz*(s+1))<1.6)e2=s}
  if(!e1||!e2)continue;const h1=getH(cx+px*(e1+1.5),cz+pz*(e1+1.5)),h2=getH(cx-px*(e2+1.5),cz-pz*(e2+1.5));if(Math.abs(h1-h2)>2.5)continue;
  const len=e1+e2+3,sc=len+Math.hypot(cx-v.x,cz-v.z)*0.08;if(!best||sc<best.sc)best={sc,x:cx+px*(e1-e2)/2,z:cz+pz*(e1-e2)/2,len,px,pz,deck:Math.max(h1,h2)+0.12}}}
 if(!best||best.len>38)return;const b={type:'bridge',kind:'rav',x:best.x,z:best.z,y:best.deck,ry:Math.atan2(-best.pz,best.px),len:Math.round(best.len*2)/2,prog:0,tier:v.tier,v:v.id,rad:2,cap:0,cost:{wood:Math.round(best.len*1.8)},funded:false,work:26,ch:chunkAt(best.x,best.z)};
 b.ch.builds.push(b);b.ch.dirty=true;v.builds.push(b);v.sites.push(b);assignJobs(v);log(v.name+' is building a '+Math.round(best.len)+' m bridge across the ravine ('+costStr(b.cost)+').',v)}
function bridgeCells(b,fn){const c=Math.cos(b.ry),s=Math.sin(b.ry),L=b.type==='dock'?b.len:b.len;for(let u=-L/2;u<=L/2;u+=0.5)for(let w=-1;w<=1;w+=0.5){const x=b.type==='dock'?b.x+w*c+u*s:b.x+u*c+w*s,z=b.type==='dock'?b.z-w*s+u*c:b.z-u*s+w*c;fn(cellK(x,z))}}
function registerBridge(b){bridgeCells(b,k=>BRIDGE.set(k,b.y))}
function unregisterBridge(b){bridgeCells(b,k=>{if(BRIDGE.get(k)===b.y)BRIDGE.delete(k)})}
function planDock(v){const s=v.fishSpot;if(!s||!waterType(s.wx,s.wz))return;const ry=Math.atan2(s.wx-s.x,s.wz-s.z),len=Math.hypot(s.wx-s.x,s.wz-s.z)+3;
 const b={type:'dock',x:(s.x+s.wx)/2+Math.sin(ry)*1.5,z:(s.z+s.wz)/2+Math.cos(ry)*1.5,y:Math.max(getH(s.x,s.z),wsAt(s.wx,s.wz)+0.45),ry,len:Math.round(len*2)/2,prog:0,tier:v.tier,v:v.id,rad:1.5,cap:0,cost:{wood:24},funded:false,work:16,ch:null};
 b.ch=chunkAt(b.x,b.z);b.ch.builds.push(b);b.ch.dirty=true;v.builds.push(b);v.sites.push(b);assignJobs(v);log(v.name+' is building a dock and a rowing boat ('+costStr(b.cost)+').',v)}
function infraDone(s,v){if(s.type==='bridge'){registerBridge(s);if(s.kind==='rav')v.ravB=s;else v.bridgeB=s;log(v.name+' finished its bridge. Villagers can now cross the '+(s.kind==='rav'?'ravine':'river')+'.',v)}
 if(s.type==='dock'){registerBridge(s);v.dockB=s;const f=v.fishSpot;const tip={x:s.x+Math.sin(s.ry)*(s.len/2+1.2),z:s.z+Math.cos(s.ry)*(s.len/2+1.2)};v.boat={x:tip.x,z:tip.z,ry:s.ry,home:tip,user:null,path:null,pi:0,land:{x:f.x,z:f.z}};log(v.name+' finished its dock and launched a boat.',v)}}
// water routes for boats
function lakeAt(x,z){let best=null,bd=1e9;for(const l of lakes){if(l.pool)continue;const d=Math.hypot(l.x-x,l.z-z)-l.r;if(d<6&&d<bd){bd=d;best=l}}return best}
function riverAt(x,z){const f=FLOW[vK(x,z)];if(f>=0)return rivers[f>>16];for(const rv of rivers){const q=riverNear(rv,x,z);if(q.d<rv.w+3)return rv}return null}
function waterRoute(a,b){const la=lakeAt(a.x,a.z),lb=lakeAt(b.x,b.z);if(la&&la===lb)return[[a.x,a.z],[(a.x+b.x)/2*0.5+la.x*0.5,(a.z+b.z)/2*0.5+la.z*0.5],[b.x,b.z]];
 const ra=riverAt(a.x,a.z);if(ra&&lb&&lakes[ra.lake]===lb){const q=riverNear(ra,a.x,a.z),pts=[[a.x,a.z]];for(let i=q.i+1;i<=Math.min(ra.iEdge,ra.P.length-1);i+=2)pts.push(ra.P[i]);pts.push([b.x,b.z]);return pts}
 const rb=riverAt(b.x,b.z);if(rb&&la&&lakes[rb.lake]===la){const r=waterRoute(b,a);return r?r.reverse():null}return null}
function boatRide(n,v,route,after){const bt=v.boat;bt.user=n;bt.path=route;bt.pi=0;bt.after=after;n.st='boat';n.hidden=false;n.x=bt.x;n.z=bt.z}
function boatsTick(dt){for(const v of villages){const bt=v.boat;if(!bt||!bt.user)continue;const n=bt.user;if(n.gone||n.v!==v.id&&!n.trip){bt.user=null;bt.path=null;bt.x=bt.home.x;bt.z=bt.home.z;continue}
 if(bt.wait>0){bt.wait-=dt;if(bt.wait<=0&&bt.after)bt.after()}else if(bt.path){const p=bt.path[bt.pi];const dx=p[0]-bt.x,dz=p[1]-bt.z,d=Math.hypot(dx,dz);const fl=flowAt(bt.x,bt.z);let sp=3;if(fl){sp+=(fl.x*dx+fl.z*dz)/(d||1)*fl.sp*0.6}sp=Math.max(1.2,sp);
  if(d<1){bt.pi++;if(bt.pi>=bt.path.length){bt.path=null;if(bt.after)bt.after()}}else{const s=Math.min(d,sp*dt);bt.x+=dx/d*s;bt.z+=dz/d*s;bt.ry=Math.atan2(dx,dz)}}
 n.x=bt.x;n.z=bt.z;n.y=wsAt(bt.x,bt.z)+0.25;n.ry=bt.ry}}
function boatFish(n,v){const bt=v.boat,l=lakeAt(bt.home.x,bt.home.z),rv=l?null:riverAt(bt.home.x,bt.home.z);let tgt;
 if(l){const a=R()*TAU,r=l.r*rr(0.2,0.55);tgt=[l.x+Math.cos(a)*r,l.z+Math.sin(a)*r]}else if(rv){const q=riverNear(rv,bt.home.x,bt.home.z),j=Math.min(rv.iEdge-1,q.i+8);tgt=rv.P[j]}else return false;
 boatRide(n,v,[[tgt[0],tgt[1]]],()=>{n.act='fish';bt.wait=rr(25,40);bt.after=()=>{bt.path=[[bt.home.x,bt.home.z]];bt.pi=0;bt.after=()=>{bt.user=null;n.st='idle';n.t=0.5;n.x=bt.land.x;n.z=bt.land.z;n.carry='fish';n.cn=ri(2,4)}}});return true}

// ---- building looks for shops, bridges and docks ----
function shopGeo(kind,stage){const K=SHOPK[kind],p=[];const W=4.2,Hh=2.8;p.push(part(G.box,0,0.1,0,W+0.6,0.6,W+0.6,0x77726a));
 if(stage<4){const f=(stage+1)/4;p.push(part(G.box,0,0.25+Hh*f/2,0,W,Hh*f,W,0xd8cdb8));for(const[sx,sz]of[[-1,-1],[1,-1],[-1,1],[1,1]])p.push(part(G.box,sx*W/2,Hh/2,sz*W/2,0.18,Hh+0.6,0.18,0xc79a5a))}
 else{p.push(part(G.box,0,0.25+Hh/2,0,W,Hh,W,0xe0d4bc),part(G.box,0,0.9,W/2+0.5,W*0.8,0.9,0.9,0x8b5a2b),part(G.box,0,1.38,W/2+0.5,W*0.82,0.08,0.95,0xa8743f));for(let i=0;i<5;i++)p.push(part(G.box,-W*0.4+i*W*0.2+W*0.1,2.55,W/2+0.7,W*0.2,0.1,1.6,i%2?0xf2f2f4:K.awn,0,0.25));
  p.push(part(G.box,0,3.3,W/2+0.06,1.6,0.5,0.08,0x2a2a33),part(G.box,0,3.3,W/2+0.1,1.3,0.3,0.04,K.awn),part(G.cone4,0,0.25+Hh+1.1,0,W*0.8,2.2,W*0.8,0x7a3a2a,Math.PI/4),part(G.box,0,1.15,-W/2-0.03,1,1.8,0.1,0x4a2f1a));
  for(let i=0;i<3;i++)p.push(part(G.box,-1+i,1.55,W/2+0.5,0.5,0.25,0.4,[K.awn,0xe8c860,0xc0392b][i]))}
 return aoY(merge(p),0.1,1.6,0.72)}
function bridgeGeo(len,stage,rav){const p=[],L=stage<4?len*(stage+1)/4:len;p.push(part(G.box,-len/2+L/2,-0.12,0,L,0.24,2.4,0x9a6b3c));for(let u=-len/2;u<-len/2+L;u+=0.6)p.push(part(G.box,u+0.3,0.005,0,0.08,0.02,2.4,0x7a5230));
 if(rav){for(const e of[-1,1])for(const s of[-1,1])p.push(part(G.box,e*len/2,0.7,s*1.15,0.3,1.8,0.3,0x5d3f24));const n=8;for(let i=0;i<n;i++){const u0=-len/2+len*i/n,u1=u0+len/n,y0=-1.1*Math.sin(Math.PI*i/n)*Math.min(1,len/20),y1=-1.1*Math.sin(Math.PI*(i+1)/n)*Math.min(1,len/20);p.push(part(G.box,(u0+u1)/2,-0.35+(y0+y1)/2,0,len/n+0.05,0.1,1.6,0x6b4a2e,0,0,Math.atan2(y1-y0,len/n)))}}
 else for(let u=-len/2;u<=len/2;u+=Math.max(2,len/6))p.push(part(G.box,u,-2.2,1.05,0.25,4.2,0.25,0x6b4a2e),part(G.box,u,-2.2,-1.05,0.25,4.2,0.25,0x6b4a2e));
 if(stage>=4)for(const s of[-1,1]){p.push(part(G.box,0,0.95,s*1.15,len,0.09,0.09,0x8b5a2b));for(let u=-len/2;u<=len/2+0.01;u+=1.5)p.push(part(G.box,u,0.5,s*1.15,0.1,1,0.1,0x6b4a2e))}return merge(p)}
function dockGeo(len,stage){const p=[],L=stage<4?len*(stage+1)/4:len;p.push(part(G.box,0,-0.1,-len/2+L/2,1.8,0.2,L,0x9a6b3c));for(let u=-len/2;u<-len/2+L;u+=0.5)p.push(part(G.box,0,0.005,u+0.25,1.8,0.02,0.06,0x7a5230));for(let u=-len/2+1;u<=len/2;u+=2)for(const s of[-1,1])p.push(part(G.cyl6,s*0.85,-1.2,u,0.12,2.6,0.12,0x6b4a2e));return merge(p)}
const boatGeo=merge([part(G.box,0,0.12,0,1.1,0.3,2.6,0x8b5a2b),part(G.box,0.52,0.32,0,0.08,0.3,2.6,0x6b4a2e),part(G.box,-0.52,0.32,0,0.08,0.3,2.6,0x6b4a2e),part(G.box,0,0.32,1.25,1.1,0.3,0.1,0x6b4a2e),part(G.cone4,0,0.2,1.55,0.55,0.6,0.3,0x8b5a2b,Math.PI/4,Math.PI/2),part(G.box,0,0.3,0.4,1,0.06,0.3,0xa07a4a),part(G.box,0.75,0.4,0,0.05,0.05,1.8,0xc8a070,0,0,0.3),part(G.box,-0.75,0.4,0,0.05,0.05,1.8,0xc8a070,0,0,-0.3)]);
const boatPool=[];for(let i=0;i<8;i++){const m=new THREE.Mesh(boatGeo,MV);m.castShadow=true;m.visible=false;scene.add(m);boatPool.push(m)}
function renderBoats(){let u=0;if(!inCave)for(const v of villages){const bt=v.boat;if(!bt||u>=boatPool.length)continue;if(Math.hypot(bt.x-player.x,bt.z-player.z)>220)continue;const m=boatPool[u++];m.visible=true;m.position.set(bt.x,wsAt(bt.x,bt.z)-0.05+Math.sin(totalT*1.5+v.id)*0.04,bt.z);m.rotation.set(Math.sin(totalT*1.2)*0.03,bt.ry,0)}for(;u<boatPool.length;u++)boatPool[u].visible=false}
