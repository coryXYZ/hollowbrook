// ================= REQUESTS (quests) AND YOUR REPUTATION WITH EACH VILLAGER =================
// The village posts up to three requests: deliveries of fish, cooked food or materials. Finishing one pays gold and raises the
// opinion of the villager who asked.
let qid=1;
// Reputation is personal: every villager has their own opinion of you (0-100). It grows when they buy from your stand (more for
// their favourite fish) and when you finish a request for them, and it drops a little if you let them down. A villager who likes
// you pays more at your stand and offers better rewards. The village market's prices follow the average of everyone's opinion.
const REPN=[[0,'Stranger','#cccccc'],[10,'Acquaintance','#d8e8a0'],[30,'Friendly','#b8f0a0'],[55,'Friend','#7aff9a'],[80,'Close friend','#ffd84a']];
const npcRep=n=>(n&&n.rep)||0;
function npcRepLabel(n){const r=npcRep(n);let o=REPN[0];for(const e of REPN)if(r>=e[0])o=e;return o}
function addNpcRep(n,d){if(!n)return;const b=npcRepLabel(n)[1];n.rep=clamp(npcRep(n)+d,0,100);const a=npcRepLabel(n)[1];if(a!==b&&d>0){toast(n.name+' now thinks of you as '+(a==='Acquaintance'?'an acquaintance':a==='Friendly'?'friendly':'a '+a.toLowerCase())+'.');sfx('coin');friendReward(n,a)}}
// what friendship brings: a small present when someone warms to you, something that fits their trade when they call you a friend,
// and a keepsake from the first person who becomes a close friend
const FPERK={Fishmonger:'Friends\' prices at the market stalls',Boatwright:'A fitting that makes your boats faster',Smith:'A better rod, made for you','Old sailor':'What they know about where every fish hides',Fisher:'What they know about where every fish hides',Ferryman:'What they know about where every fish hides'};
function friendReward(n,lab){const P=player;P.perks=P.perks||{};let msg=null;
 if(lab==='Friendly'){giveOrDrop('bait_worm',8);msg='Here, I dug these this morning. Put them to good use.'}
 else if(lab==='Friend'){const r=n.role;
  if(r==='Fishmonger'&&!P.perks.disc){P.perks.disc=1;msg='From now on you pay what friends pay at the stalls.'}
  else if(r==='Boatwright'&&(P.boatLv||0)<2){P.boatLv=(P.boatLv||0)+1;msg='I have fitted something to the boats for you. They will fly now.'}
  else if(r==='Smith'){const t=Math.min(4,Math.max(1,bestRod()+1));giveOrDrop('rod_'+t,1);msg='I made you this rod. Try it on something big.'}
  else if((r==='Old sailor'||r==='Fisher'||r==='Ferryman')&&!P.perks.lore){P.perks.lore=1;msg='Sit down. I will tell you where every fish in these waters hides. Look in your journal after.'}
  else{P.gold+=40;giveOrDrop('bait_shrimp',6);msg='Take these, and a little coin. You have been good to us.'}}
 else if(lab==='Close friend'){if(!P.perks.charm){P.perks.charm=1;giveOrDrop('charm',1);msg='I want you to have this charm. My grandmother swore the big fish came to it.'}else{P.gold+=80;giveOrDrop('bait_glow',4);msg='For everything you have done. Go on, take it.'}}
 if(msg){n.say=n.name+': '+msg;n.sayT=7;updHotbar()}}
function nextReward(n){const r=npcRep(n);return r<30?'At Friendly: a little bait':r<55?'At Friend: '+(FPERK[n.role]||'a present and some coin'):r<80?'At Close friend: something special':''}
const whoOf=(v,q)=>v.people.find(p=>p.name===q.who&&!p.gone)||null;
const repOf=v=>{let s=0,c=0;for(const p of v.people)if(!p.gone){s+=npcRep(p);c++}return c?s/c:0};
function repLabel(v){const r=repOf(v);let o=REPN[0];for(const e of REPN)if(r>=e[0])o=e;return o}
function addRep(v,d){}
const repMul=v=>repOf(v)/100;// 0..1
function peopleHTML(v){const ppl=v.people.filter(p=>!p.gone).slice().sort((a,b)=>npcRep(b)-npcRep(a));
 let h='<p class="mute">Everyone here has their own opinion of you. Give them presents (hold one, look at them, press G: one a day each), sell them fish at your stand, and help with their requests. Their favourite fish counts most. Friends give things back.</p>';
 h+=ppl.map(p=>{const[,lab,col]=npcRepLabel(p),r=npcRep(p),fav=favFish(p);const nr=nextReward(p);return'<div class="row prow"><span class="nm">'+esc(p.name)+' <span class="mute">'+(p.role||JOBN[p.job]||p.job)+(v.elder&&v.elder.id===p.id?' · elder':'')+'</span><br><span class="mute">Favourite fish: '+(r>=10&&fav?esc(fav):'not known yet')+(nr?' · '+nr:'')+'</span></span><span class="prep"><b style="color:'+col+'">'+lab+'</b><div class="bar"><i style="width:'+r+'%"></i></div></span></div>'}).join('');return h}
const QASK=['{who} wants {n} {what} for {why}.','{who} is asking for {n} {what}. It\'s for {why}.','{who} needs {n} {what} for {why}.'];
const QWHY={fish:['a family dinner','the tavern','a feast','drying for winter'],dish:['a sick neighbour','the builders\' lunch','a birthday','the elder\'s table'],mat:['a new roof','fence repairs','the workshop','a cart'],crop:['the bakery','seed stock','the market stall','winter stores']};
function qName(q){if(q.type==='bounty')return ETIER[q.tier].n+(q.n>1?'s':'');return prodName(q.k)}
function qHave(q){if(q.type==='bounty')return q.have||0;let n=countItem(s=>prodOf(s.id)===q.k);const b=bucketOf();if(b)for(const s of contArr('bucket'))if(s&&prodOf(s.id)===q.k)n+=s.n;return n}
function genRequest(v){const d0=Math.hypot(v.x,v.z),ppl=v.people.filter(p=>!p.soldier);if(!ppl.length)return null;const who=pick(ppl),roll=R();let q;
 if(roll<0.36){const pool=FISH.filter(f=>(f.w==='any'||f.w==='lake'||f.w==='river')&&f.s.includes(SEASON)&&f.r>=8);if(!pool.length)return null;const f=pick(pool),n=f.r>=20?ri(2,4):ri(1,2);q={type:'deliver',cat:'fish',k:f.n,n,gold:Math.round(f.v*n*1.9+6)}}
 else if(roll<0.56){const ds=['grilled_fish','fish_stew','flatbread','veggie_soup','baked_potato','roast_carrot','porridge','fried_egg','steak','roast_chicken','mushroom_soup','berry_jam'].filter(k=>IT[k]);const k=pick(ds),n=ri(1,3);q={type:'deliver',cat:'dish',k,n,gold:Math.round(IT[k].price*n*2+8)}}
 else if(roll<0.74){const k=pick(['wood','wood','stone','plank','leather','brick'].filter(k=>IT[k])),n=k==='leather'?ri(2,4):k==='plank'||k==='brick'?ri(6,10):ri(10,16);q={type:'deliver',cat:'mat',k,n,gold:Math.round(Math.max(1.2,IT[k].price)*n*1.6+6)}}
 else if(roll<0.86){const k=pick(['wheat','carrot','potato','pumpkin','berries','mushroom','egg','milk'].filter(k=>IT[k])),n=ri(3,6);q={type:'deliver',cat:'crop',k,n,gold:Math.round(Math.max(2,IT[k].price)*n*1.8+5)}}
 else{const k=pick(['wood','stone'].filter(k=>IT[k])),n=ri(8,14);q={type:'deliver',cat:'mat',k,n,gold:Math.round(Math.max(1.2,IT[k].price)*n*1.6+6)}}
 q.id=qid++;q.v=v.id;q.who=who.name;q.rep=10;q.gold=Math.round(q.gold*(1+npcRep(who)/100*0.4));q.exp=totalT+DAYLEN*rr(2.5,4);
 q.text=q.type==='bounty'?who.name+' wants '+q.n+' '+qName(q).toLowerCase()+' hunted down. They have been prowling near '+v.name+' at night.':pick(QASK).replace('{who}',who.name).replace('{n}',q.n).replace('{what}',qName(q).toLowerCase()).replace('{why}',pick(QWHY[q.cat]));return q}
function requestsDaily(v){v.reqs=(v.reqs||[]).filter(q=>q.exp>totalT||q.taken);if(v.people.length<3)return;let guard=0;while(v.reqs.filter(q=>!q.taken).length<3&&guard++<8){const q=genRequest(v);if(q&&!v.reqs.some(o=>o.type===q.type&&o.k===q.k&&o.tier===q.tier))v.reqs.push(q)}}
const activeQ=()=>{const o=[];for(const v of villages)for(const q of v.reqs||[])if(q.taken)o.push(q);return o};
function questAccept(v,id){const q=(v.reqs||[]).find(q=>q.id===id);if(!q||q.taken)return;if(activeQ().length>=6){toast('You already have six requests. Finish or drop one first.');return}q.taken=true;q.exp=Math.max(q.exp,totalT+DAYLEN*3);if(q.type==='bounty')q.have=0;sfx('ui');toast('Accepted: '+q.n+' '+qName(q).toLowerCase()+' for '+v.name+'.')}
function questDrop(v,id){const q=(v.reqs||[]).find(q=>q.id===id);if(!q)return;v.reqs=v.reqs.filter(o=>o!==q);addNpcRep(whoOf(v,q),-2)}
function questTurnIn(v,id){const q=(v.reqs||[]).find(q=>q.id===id);if(!q||!q.taken||qHave(q)<q.n)return;
 if(q.type==='deliver'){let left=q.n;const b=bucketOf();if(b){const arr=contArr('bucket');for(let i=0;i<arr.length&&left>0;i++){const s=arr[i];if(s&&prodOf(s.id)===q.k){const k=Math.min(left,s.n);s.n-=k;left-=k;if(!s.n)arr[i]=null}}}if(left>0)removeItem(s=>prodOf(s.id)===q.k,left);
  const g=q.cat==='fish'?'fish':q.cat==='crop'||q.cat==='dish'?'crops':IT[q.k]&&IT[q.k].good;if(g&&v.stock[g]!=null)v.stock[g]+=q.n}
 player.gold+=q.gold;v.gold=Math.max(0,v.gold-q.gold*0.5);v.happy=Math.min(1,v.happy+0.02);v.reqs=v.reqs.filter(o=>o!==q);addNpcRep(whoOf(v,q),q.rep);player.qDone=(player.qDone||0)+1;sfx('coin');toast('Request complete! +'+q.gold+' gold from '+q.who+'.');log('You completed a request for '+q.who+' of '+v.name+'.',v);updHotbar()}
function questKill(e){for(const q of activeQ())if(q.type==='bounty'&&(e.tier||0)>=q.tier&&q.have<q.n){q.have++;const v=villages[q.v];toast(q.have>=q.n?'Bounty done. Collect your reward in '+(v?v.name:'the village')+'.':'Bounty: '+q.have+' of '+q.n+' '+qName(q).toLowerCase()+'.');break}}
function questsTick(){for(const v of villages){if(!v.reqs)continue;for(const q of v.reqs)if(q.taken&&q.exp<totalT){toast('A request for '+q.who+' of '+v.name+' ran out of time.');addNpcRep(whoOf(v,q),-3);q.dead=true}v.reqs=v.reqs.filter(q=>!q.dead)}}
const qRow=(v,q,inV)=>{const have=Math.min(q.n,qHave(q)),done=have>=q.n,days=Math.max(0,(q.exp-totalT)/DAYLEN);
 return'<div class="qrow'+(q.taken?' on':'')+'"><div class="qt"><b>'+(q.type==='bounty'?'Bounty: ':'')+q.n+' × '+esc(qName(q))+'</b><span>'+esc(q.text)+'</span><span class="mute">Reward '+q.gold+' gold · '+esc(q.who)+' will think better of you · '+(days<1?'ends today':Math.ceil(days)+' days left')+(inV?'':' · '+esc(v.name))+'</span>'
  +(q.taken?'<div class="bar"><i style="width:'+have/q.n*100+'%"></i></div>':'')+'</div>'
  +(q.taken?(inV?'<button class="pri" data-a="qturn" data-q="'+q.id+'" '+(done?'':'disabled')+'>'+(done?'Hand in':have+' / '+q.n)+'</button>':'<b class="qp">'+have+' / '+q.n+'</b>')+'<button data-a="qdrop" data-q="'+q.id+'" data-v="'+v.id+'" aria-label="Drop this request">Drop</button>':'<button class="pri" data-a="qacc" data-q="'+q.id+'">Accept</button>')+'</div>'};
function requestsHTML(v){let h='';
 const qs=v.reqs||[];h+='<h3>Requests</h3>'+(qs.length?qs.slice().sort((a,b)=>(b.taken?1:0)-(a.taken?1:0)).map(q=>qRow(v,q,true)).join(''):'<p class="mute">Nobody needs anything right now. New requests are posted each morning.</p>');return h}
function openJournal(){openPanel('journal');renderJournal()}
let jTab='fish';
function renderJournal(){const qs=activeQ(),P=player,fl=P.flog||{};let h='<button class="close" data-a="close">Close</button><h2>Journal</h2>';
 h+='<div class="tabs">'+[['fish','Fish'],['req','Requests'],['ppl','People']].map(([k,n])=>'<button data-a="jtab" data-t="'+k+'" class="'+(jTab===k?'on':'')+'">'+n+'</button>').join('')+'</div>';
 if(jTab==='fish'){const got=FISH.filter(f=>fl[f.n]).length,lore=P.perks&&P.perks.lore;
  h+='<p class="mute">You have landed <b>'+got+' of '+FISH.length+'</b> kinds of fish.'+(lore?'':' Make friends with the people who fish for a living and they may tell you where the rest hide.')+'</p><div class="jfish">';
  const order=FISH.slice().sort((a,b)=>(fl[b.n]?1:0)-(fl[a.n]?1:0)||b.r-a.r);
  for(const f of order){const e=fl[f.n];if(e)h+='<div><b>'+esc(f.n)+'<i>'+FRARE(f)+'</i></b>Caught '+e[0]+' · biggest '+e[1]+' cm<br><span class="mute">'+esc(fishWhere(f))+'</span></div>';
   else h+='<div class="no"><b>'+(lore?esc(f.n):'Not caught yet')+'<i>'+FRARE(f)+'</i></b><span class="mute">'+(lore?esc(fishWhere(f)):esc(fishWhere(f).split(' · ')[0]))+'</span></div>'}
  h+='</div>'}
 else if(jTab==='req'){h+='<p class="mute">Requests you have accepted. Hand them in at the notice board. Completed so far: '+(P.qDone||0)+'.</p>'+(qs.length?qs.map(q=>qRow(villages[q.v],q,false)).join(''):'<p>You have no requests. Look at the notice board on the plaza.</p>')}
 else h+=villages.filter(v=>v.people.length).map(v=>peopleHTML(v)).join('');
 $('pcard').innerHTML=h}

// ================= THE LAKE VILLAGE =================
// One fixed fishing village on stilts over the centre lake. Its layout is generated (always the same way): an uneven plaza, three
// boardwalk arms that jog as they go, end platforms, side jetties, and houses of different sizes set at different depths off the walk.
const VD=0.9,VF=VD+0.12;let _vplan=null;
function villagePlan(){if(_vplan)return _vplan;const rnd=RNG(4417),rr2=(a,b)=>a+rnd()*(b-a),ri2=(a,b)=>Math.floor(rr2(a,b+0.999)),pk=a=>a[Math.floor(rnd()*a.length)];
 const walk=new Set(),occ=new Set(),key=(x,z)=>x+','+z,houses=[],jetties=[];
 // plaza: an 8 x 8 square of boards with its corners bitten off unevenly
 for(let x=-8;x<=6;x+=2)for(let z=-8;z<=6;z+=2)walk.add(key(x,z));
 for(const[cx,cz,sx,sz]of[[-8,-8,1,1],[6,-8,-1,1],[-8,6,1,-1],[6,6,-1,-1]]){const n=ri2(1,2);for(let a=0;a<=n;a++)for(let b=0;a+b<=n-(rnd()<0.5?1:0);b++)walk.delete(key(cx+2*a*sx,cz+2*b*sz))}
 const kinds4=['family','hall','workshop'],kinds3=['boathouse','family2','workshop'],kinds2=['cottage','fisher','cottage2','fisher2'];let k4=ri2(0,2),k3=ri2(0,2),k2=ri2(0,3),tav=false;
 // an arm: 2 boards wide, running out from the plaza, shifting sideways by a board once or twice along the way
 const arm=(x0,z0,ax,az,lx,lz,L)=>{const off=[];let o=0;const j1=ri2(4,6),j2=ri2(9,11),d1=pk([-1,1]),d2=pk([-1,1,0]);for(let a=0;a<L;a++){if(a===j1)o+=d1;if(a===j2)o+=d2;off.push(o)}
  const W=(a,v)=>[x0+2*a*ax+2*v*lx,z0+2*a*az+2*v*lz];
  for(let a=0;a<L;a++)for(const v of[off[a],off[a]+1]){const c=W(a,v);walk.add(key(c[0],c[1]))}
  // where it jogs, fill the inside corner so the walk never pinches
  for(let a=1;a<L;a++)if(off[a]!==off[a-1])for(const v of[off[a],off[a]+1]){const c=W(a-1,v);walk.add(key(c[0],c[1]))}
  // end platform
  const pl=ri2(3,4),pw=ri2(1,2);for(let a=L;a<L+pl;a++)for(let v=off[L-1]-pw;v<=off[L-1]+1+pw;v++){if((a===L+pl-1)&&(v===off[L-1]-pw||v===off[L-1]+1+pw)&&rnd()<0.6)continue;const c=W(a,v);walk.add(key(c[0],c[1]))}
  const end=W(L+pl-1,off[L-1]),endc=W(L+1,off[L-1]);
  // houses down both sides, each a different size, some pushed back behind a small porch deck
  for(const s of[1,-1]){let a=ri2(1,2);while(a<L-1){let w=pk([2,3,3,3,4,4,5]),d=pk([2,2,4,4]);if(w===2)d=2;if(w===5){d=4;if(tav)w=4}if(a+w>L-1){w=L-1-a;if(w<2)break;if(w===2)d=2}
    let edge=-1e9;for(let q=a;q<a+w;q++)edge=Math.max(edge,s>0?off[q]+2:-(off[q]-1));const sb=rnd()<0.45?1:0,front=edge+sb;
    const cells=[];let ok=true;for(let i=0;i<w&&ok;i++)for(let j=0;j<d;j++){const c=W(a+i,s*(front+j));if(walk.has(key(c[0],c[1]))||occ.has(key(c[0],c[1]))){ok=false;break}cells.push(c)}
    // keep a board's width clear of other houses
    if(ok)for(let i=-1;i<=w&&ok;i++)for(let j=0;j<=d;j++){const c=W(a+i,s*(front+j));if(occ.has(key(c[0],c[1]))&&!cells.some(q=>q[0]===c[0]&&q[1]===c[1])){ok=false;break}}
    if(!ok){a++;continue}
    for(const c of cells)occ.add(key(c[0],c[1]));
    const door=w>=4?ri2(1,2):w===3?1:ri2(0,1),porch=[];
    for(let i=0;i<w;i++){const q=a+i,e0=s>0?off[q]+2:-(off[q]-1);for(let v=e0;v<front;v++){const c=W(q,s*v);walk.add(key(c[0],c[1]));porch.push(c)}}
    const o=W(a,s*front),kind=w===5?(tav=true,'tavern'):d===4?(w===4?kinds4[k4++%3]:kinds3[k3++%3]):w>=4?'long':w===3?kinds2[k2++%4]:'hut';
    const h={ox:o[0],oz:o[1],w,d,kind,wm:pk(['w','w','w','s']),rm:pk(['w','s','t','g','r','w','t']),door,ix:ax,iz:az,jx:lx*s,jz:lz*s,sb};
    h.cell=(i,j)=>[h.ox+2*i*h.ix+2*j*h.jx,h.oz+2*i*h.iz+2*j*h.jz];h.beds={cottage:1,cottage2:1,family:w>3?3:2,family2:w>3?3:2,fisher:1,fisher2:1,boathouse:1,long:2,tavern:2,hut:1,workshop:1,hall:2}[kind];houses.push(h);a+=w+ri2(1,2)}}
  // a short fishing jetty off one side
  for(let t=0;t<12;t++){const a=ri2(2,L-4),s=pk([1,-1]),n=ri2(2,3),cs=[];let ok=true;for(let v=-1;v<n+1;v++)for(const da of[-1,0,1,2]){const c=W(a+da,s>0?off[a]+2+v:off[a]-1-v);if(occ.has(key(c[0],c[1])))ok=false;if(v>=0&&v<n&&(da===0||da===1))cs.push(c)}
   if(!ok)continue;for(const c of cs)walk.add(key(c[0],c[1]));const c0=W(a,s>0?off[a]+1+n:off[a]-n),c1=W(a+1,s>0?off[a]+1+n:off[a]-n);jetties.push({c:[(c0[0]+c1[0])/2,(c0[1]+c1[1])/2],dx:lx*s,dz:lz*s});break}
  return{end,endc,ax,az}};
 const arms=[arm(8,-2,1,0,0,1,ri2(13,15)),arm(-10,-2,-1,0,0,1,ri2(13,15)),arm(-2,-10,0,-1,1,0,ri2(13,15))];
 // the south pier runs until it reaches dry land, then a few boards more, with a jetty off it
 let zs=8;for(;zs<96;zs+=2){walk.add(key(-2,zs));walk.add(key(0,zs));if(!waterType(-1,zs+2)&&getH(-1,zs+2)>VD-0.25)break}const shore={x:-1,z:zs+8};
 {const z=8+2*ri2(3,6),s=pk([1,-1]);for(let i=1;i<=3;i++)for(const zz of[z,z+2])walk.add(key(s>0?0+2*i:-2-2*i,zz));jetties.push({c:[s>0?6:-8,z+1],dx:s,dz:0})}
 // no odd single gaps in the boards: an open square boxed in on three sides is boarded over
 for(let pass=0;pass<2;pass++){const add=[];for(const s of walk){const[x,z]=s.split(',').map(Number);for(const[dx,dz]of[[2,0],[-2,0],[0,2],[0,-2]]){const cx=x+dx,cz=z+dz,k=key(cx,cz);if(walk.has(k)||occ.has(k))continue;let n=0,nw=0;for(const[ex,ez]of[[2,0],[-2,0],[0,2],[0,-2]]){const q=key(cx+ex,cz+ez);if(walk.has(q)){n++;nw++}else if(occ.has(q))n++}if(n>=3&&nw>=2)add.push(k)}}for(const k of add)walk.add(k)}
 // nav cells (2 m squares with corners on even coordinates) that are fully boarded over
 const nav=[];for(const s of walk){const[x,z]=s.split(',').map(Number);if(walk.has(key(x+2,z))&&walk.has(key(x,z+2))&&walk.has(key(x+2,z+2)))nav.push([x+1,z+1])}
 const near=(x,z)=>{let b=nav[0],bd=1e9;for(const n of nav){const d=(n[0]-x)*(n[0]-x)+(n[1]-z)*(n[1]-z);if(d<bd){bd=d;b=n}}return b};
 for(const h of houses){const dc=h.cell(h.door,0);h.home=near(dc[0]-h.jx*2.5,dc[1]-h.jz*2.5)}
 // one small house near the plaza is the player's own cabin: nobody else lives there
 let mine=null;{let bd=1e9;for(const h of houses){if(!['hut','cottage','cottage2','fisher','fisher2'].includes(h.kind))continue;const d=Math.hypot(h.home[0],h.home[1]);if(d<bd){bd=d;mine=h}}if(mine){mine.mine=true;mine.beds=0;const dc=mine.cell(mine.door,0);mine.dx=dc[0]-mine.jx;mine.dz=dc[1]-mine.jz;mine.hx=mine.home[0];mine.hz=mine.home[1]}}
 const pois=[];for(let i=0;i<14;i++)pois.push(near(-7+((i*5)%14),-7+((i*9)%14)));for(const A of arms){pois.push(near(A.end[0],A.end[1]),near(A.endc[0],A.endc[1]),near(A.endc[0]+3,A.endc[1]+3))}for(const j of jetties)pois.push(near(j.c[0],j.c[1]));for(const p of[[-1,zs],[-1,zs+4],[20,-1],[-22,-1],[-1,-22],[-1,20]])pois.push(near(p[0],p[1]));for(const h of houses)pois.push(h.home);
 return _vplan={walk,occ,nav,houses,pois,shore,pierZ:zs,arms,jetties,mine}}
// ---- footpaths: worn into the ground from the pier's landing, round the lake and off across the island, fading as they go ----
let _paths=false;
function computePaths(clear){if(_paths&&!clear)return;_paths=true;PATHG.fill(0);const P=villagePlan(),rnd=RNG(771);
 const stamp=(x,z,w,s)=>{const r=Math.ceil(w/GS)+1,i0=Math.round((x+HALF)/GS),j0=Math.round((z+HALF)/GS);for(let j=j0-r;j<=j0+r;j++)for(let i=i0-r;i<=i0+r;i++){if(i<1||j<1||i>=GN-1||j>=GN-1)continue;const k=j*GN+i;if(WT[k]&&H[k]<WS[k]-0.05)continue;const d=Math.hypot(-HALF+i*GS-x,-HALF+j*GS-z),v=255*s*(1-smooth(w*0.6,w+1.2,d));if(v>PATHG[k])PATHG[k]=v}if(clear&&s>0.35)clearTrees(x,z,w+0.6)};
 // a trail wanders from a start point on a heading, narrowing and fading; it stops at water or cliffs
 const trail=(x,z,hd,len,w0,s0)=>{for(let d=0;d<len;d+=1.2){const t=d/len;stamp(x,z,lerp(w0,w0*0.6,t),s0*(1-t*t*t));hd+=(noise(x/23+len,z/23-len)-0.5)*0.5;let nx=x+Math.sin(hd)*1.2,nz=z+Math.cos(hd)*1.2;
   if(waterType(nx,nz)||Math.abs(getH(nx,nz)-getH(x,z))>0.9||PLB[vK(nx,nz)]){let ok=false;for(const da of[0.5,-0.5,1,-1,1.5,-1.5]){const ax=x+Math.sin(hd+da)*1.2,az=z+Math.cos(hd+da)*1.2;if(!waterType(ax,az)&&Math.abs(getH(ax,az)-getH(x,z))<=0.9&&!PLB[vK(ax,az)]){hd+=da;nx=ax;nz=az;ok=true;break}}if(!ok)return}x=nx;z=nz}};
 // the landing itself, well trodden
 const S=P.shore;for(let z=S.z-9;z<=S.z+4;z+=1)stamp(S.x,z,4,1);
 // round the lake, a few metres back from the water
 const ring=[];for(let i=0;i<120;i++){const a=i/120*TAU,ca=Math.cos(a),sa=Math.sin(a);let r=30;while(r<110&&(waterType(ca*r,sa*r)||getH(ca*r,sa*r)<0.5))r+=1.5;ring.push(r<110?r+6+noise(ca*3+5,sa*3)*4:0)}
 const a0=Math.atan2(S.z,S.x);for(let i=0;i<120;i++){const a=i/120*TAU,r=ring[i],r2=ring[(i+1)%120];if(!r||!r2||Math.abs(r-r2)>9)continue;const da=Math.abs(Math.atan2(Math.sin(a-a0),Math.cos(a-a0))),s=lerp(0.95,0.4,da/Math.PI);for(let t=0;t<1;t+=0.25){const aa=a+t*TAU/120,rr3=lerp(r,r2,t);stamp(Math.cos(aa)*rr3,Math.sin(aa)*rr3,lerp(3,2.2,da/Math.PI),s)}}
 // and off across the island: straight on from the landing, and from a few points round the ring
 trail(S.x,S.z+4,0,170,3.4,1);trail(S.x+3,S.z+2,1.2,100,2.8,0.9);trail(S.x-3,S.z+2,-1.2,100,2.8,0.9);
 for(const fa of[0.9,2.2,3.4,4.3,5.4]){const i=Math.round(((a0+fa)%TAU+TAU)%TAU/TAU*120)%120,r=ring[i];if(!r)continue;const a=i/120*TAU;trail(Math.cos(a)*r,Math.sin(a)*r,Math.atan2(Math.cos(a),Math.sin(a))+(rnd()-0.5)*0.6,80+rnd()*80,2.6,0.85)}
 for(const ch of chunks)ch.dirty=true}
function villageDecks(){computePaths(false);const P=villagePlan();for(const n of P.nav){const k=cellK(n[0],n[1]);BRIDGE.set(k,VF);if(OCC[k]===7)OCC[k]=0}}
function buildLakeVillage(v){const P=villagePlan(),rnd=RNG(9031),pk=a=>a[Math.floor(rnd()*a.length)],allp=[],put0=(t,x,y,z,ry)=>{const p=addPiece(t,x,y,z,ry||0);p.d=Object.assign(p.d||{},{vil:1});allp.push(p);if(/^(lamp|netrack|fishrack|smoker|stall|brazier|board|chair)$/.test(t))p.d.out=1;return p};
 // the way through every door is kept clear, inside and out: nothing may stand in it
 const inDoor=(x,z,m)=>{for(const h of P.houses){const c=h.cell(h.door,0),rx=x-(c[0]-h.jx),rz=z-(c[1]-h.jz),al=-(rx*h.jx+rz*h.jz),la=rx*h.ix+rz*h.iz;if(al>-1.9&&al<2.2&&Math.abs(la)<(m||0.95))return h}return null};
 const put=(t,x,y,z,ry)=>{if(t==='lamp'){const h=inDoor(x,z,1.15);if(h){let done=false;for(const s of[1.5,-1.5,2.2,-2.2]){const nx=x+h.ix*s,nz=z+h.iz*s;if(!inDoor(nx,nz,1.15)&&P.walk.has(Math.round(nx/2)*2+','+Math.round(nz/2)*2)){x=nx;z=nz;done=true;break}}if(!done)return null}}return put0(t,x,y,z,ry)};
 const floors=new Set(P.walk);for(const s of P.occ)floors.add(s);const has=(x,z)=>floors.has(x+','+z),hw=(x,z)=>P.walk.has(x+','+z);
 _vwi=0;const floorAt={};let n=0;for(const s of floors){const[x,z]=s.split(',').map(Number);const fp=put('floor_w',x,VD,z,((x+z)/2)%2?Math.PI/2:0);{const u=rnd(),v=0.9+u*0.16;if(P.walk.has(s))fp.d.tint=[v,v,v*0.98];else floorAt[s]=fp}
  // stilts under the boards
  if((x/2+z/2)%3===0||!has(x+2,z)&&!has(x,z+2))put('stilt',x+0.8,VD-5.92,z+0.8,n++)}
 for(const h of P.houses){const tone=buildVHouse(h,put,rnd);if(tone)for(let i=0;i<h.w;i++)for(let j=0;j<h.d;j++){const c=h.cell(i,j),f=floorAt[c[0]+','+c[1]];if(f)f.d.tint=tone}}
 // the edges of the walk: railings with gaps, mooring posts, and the odd ladder down to the water
 const edges=[];for(const s of P.walk){const[x,z]=s.split(',').map(Number);for(const[dx,dz]of[[1,0],[-1,0],[0,1],[0,-1]])if(!has(x+2*dx,z+2*dz))edges.push([x,z,dx,dz])}
 const boats=[];
 for(const[x,z,dx,dz]of edges){const r=rnd(),ex=x+dx,ez=z+dz,ry=Math.atan2(dx,dz);if(getH(x+dx*1.2,z+dz*1.2)>VD-0.45||getH(x,z)>VD-0.3)continue;
  if(r<0.5)put('rail',ex-dx*0.07,VF,ez-dz*0.07,ry);else if(r<0.62)put('mooring',ex-dx*0.2+dz*0.8,VD-0.5,ez-dz*0.2+dx*0.8,0);else if(r<0.67)put('ladder',ex+dx*0.06,VF,ez+dz*0.06,ry);
  else if(r<0.7&&boats.length<7&&!has(x+4*dx,z+4*dz)&&!has(x+6*dx,z+6*dz)&&isWaterAt(x+3.2*dx,z+3.2*dz)&&boats.every(b=>Math.hypot(b[0]-x,b[1]-z)>12)){boats.push([x,z]);addPiece('boat',x+2.1*dx,wsAt(x,z)-0.14,z+2.1*dz,ry+Math.PI/2);put('mooring',ex-dx*0.2,VD-0.5,ez-dz*0.2,0)}}
 // plaza: notice board, brazier, market stalls, benches, lanterns, strings of flags
 put('brazier',-1,VF,-1,0);put('board',-1,VF,-6.6,0);put('stall',-6.2,VF,-2,Math.PI/2);put('stall',4.2,VF,1,-Math.PI/2);put('stall',3.2,VF,-5.4,-0.5);
 for(const[x,z,ry]of VSEATS)put('chair',x,VF,z,ry);
 for(const[t,x,z,ry]of[['barrel',-6.4,1.4,0],['crate',-6.3,2.6,0.3],['crate',-5.4,2.2,-0.2],['barrel',4.6,-2.4,0],['crate',4.5,3.4,0.5],['fishrack',-4.6,4.9,0.15],['netrack',2.6,5.2,-0.1],['barrel',0.9,-6.4,0],['crate',-3.2,-6.3,0.2]])if(hw(Math.round((x-1)/2)*2,Math.round((z-1)/2)*2))put(t,x,VF,z,ry);
 for(const[x,z]of[[-6,-6],[4,-6],[-6,4],[4,4]])if(hw(x,z)||hw(x-2,z-2))put('lamp',x,VF,z,0);
 put('bunting',-1,VF+3.4,-5,0.12);put('bunting',-1,VF+3.5,3,-0.1);put('bunting',-5,VF+3.3,-1,Math.PI/2+0.08);
 // arm ends and jetties: working corners with racks, barrels, a smoker, seats for fishing
 let e=0;for(const A of P.arms){const[x,z]=A.end,px=-A.az,pz=A.ax;put('lamp',x+1,VF,z+1,0);put(e%2?'fishrack':'netrack',x+1-A.ax*0.2+px*2.4,VF,z+1-A.az*0.2+pz*2.4,Math.atan2(A.ax,A.az)+Math.PI/2);put('barrel',x+1-px*2.2,VF,z+1-pz*2.2,0);put('crate',x+1-px*2.3-A.ax*1.1,VF,z+1-pz*2.3-A.az*1.1,0.4);put('crate',x+1-px*1.4-A.ax*1.3,VF,z+1-pz*1.4-A.az*1.3,-0.2);if(e===0)put('smoker',A.endc[0]+1+px*2.4,VF,A.endc[1]+1+pz*2.4,0);put('chair',x+1+A.ax*0.4,VF,z+1+A.az*0.4,Math.atan2(-A.ax,-A.az)+Math.PI);e++
  // lanterns along the arm
  for(let t=0.28;t<0.9;t+=0.3){const lx=Math.round(lerp(A.ax*9,A.endc[0],t)/2)*2,lz=Math.round(lerp(A.az*9,A.endc[1],t)/2)*2;for(const[ox,oz]of[[0,0],[2,0],[0,2],[-2,0],[0,-2]])if(hw(lx+ox,lz+oz)&&(!hw(lx+ox+2*px,lz+oz+2*pz)||!hw(lx+ox-2*px,lz+oz-2*pz))){const sd=hw(lx+ox+2*px,lz+oz+2*pz)?-1:1;put('lamp',lx+ox+sd*px*0.7,VF,lz+oz+sd*pz*0.7,0);break}}}
 for(const j of P.jetties){const[x,z]=j.c;put('stool',x-j.dz*1.2,VF,z-j.dx*1.2,0);put('bucket',x+j.dz*1.4+j.dx*0.4,VF,z+j.dx*1.4+j.dz*0.4,0);put('fishcrate',x+j.dz*1.3-j.dx*0.8,VF,z+j.dx*1.3-j.dz*0.8,0.3);put('mooring',x+j.dx*0.9-j.dz*1.8,VD-0.5,z+j.dz*0.9-j.dx*1.8,0)}
 for(const z of[P.pierZ-1,Math.round(P.pierZ/2/2)*2+2,12]){put('lamp',-2.7,VF,z,0)}
 if(boats.length<3)for(const[x,z,ry]of[[3.6,P.pierZ-10,0],[-5.6,P.pierZ-16,0]])if(isWaterAt(x,z)&&!has(Math.round(x/2)*2,Math.round(z/2)*2))addPiece('boat',x,wsAt(x,z)-0.14,z,ry);
 // ---- clutter: small things along the edges of the boards, by the houses, across the walks and on the water ----
 const small=['pot1','pot2','pot3','bucket','ropecoil','sacks','fishcrate','crate','barrel','firewood','pot1','pot2','stool'];
 for(const[x,z,dx,dz]of edges){if(rnd()>0.3)continue;if(getH(x,z)>VD-0.5)continue;const t=pk(small),o=rnd()*1.2-0.6;put(t,x+dx*0.4+dz*o,VF,z+dz*0.4+dx*o,rnd()*TAU);if(rnd()<0.3)put(pk(['pot1','bucket','ropecoil']),x+dx*0.5+dz*(o+0.7),VF,z+dz*0.5+dx*(o+0.7),rnd()*TAU)}
 let ci=0;for(const A of P.arms){const px=-A.az,pz=A.ax;for(const t of[0.3,0.62]){const x=lerp(A.ax*9,A.endc[0],t),z=lerp(A.az*9,A.endc[1],t);put(ci++%2?'lanternstr':'bunting',x+px,VF+3.5,z+pz,Math.atan2(A.ax,A.az))}
  put('laundry',A.end[0]+1+px*0.5-A.ax*2.2,VF,A.end[1]+1+pz*0.5-A.az*2.2,Math.atan2(A.ax,A.az)+Math.PI/2)}
 put('lanternstr',-1,VF+3.2,-1,0.8);put('lanternstr',-1,VF+3.25,-1,-0.75);
 for(const[x,z]of[[-5.6,-4.6],[3.4,-3.2],[36,1]])put('cat',x,VF,z,rnd()*TAU);
 put('signpost',P.shore.x+2.2,getH(P.shore.x+2.2,P.shore.z-1),P.shore.z-1,0.4);
 for(let i=0;i<46;i++){const a=rnd()*TAU,r=10+rnd()*44,x=Math.cos(a)*r,z=Math.sin(a)*r;if(!isWaterAt(x,z)||wsAt(x,z)-getH(x,z)<0.5)continue;const cx=Math.round(x/2)*2,cz=Math.round(z/2)*2;let near=false;for(const[ox,oz]of[[0,0],[2,0],[-2,0],[0,2],[0,-2]])if(has(cx+ox,cz+oz))near=true;if(!near)put('lily',x,wsAt(x,z)+0.03,z,rnd()*TAU)}
 {const keep=/^(floor_|doorway_|door$|rug|awning|sign|vroof|wall_|window_|pillar_|shutters|fbox|bracket|bunting|lanternstr|gable|chimney|stilt|stairs_|rail|wall[a-z]|hooks)/;for(const p of allp)if(!keep.test(p.t)&&inDoor(p.x,p.z,0.95))removePiece(p)}
 // nothing small may be left standing inside something else
 {const skip=/^(floor_|rug|vroof|stilt|bunting|lanternstr|lily|awning|shutters|fbox|sign|bracket|gable|chimney|tableset|boat|laundry)/,small=/^(mooring|pot\d|bucket|ropecoil|sacks|fishcrate|crate|barrel|firewood|stool|cat|nightstand|chair)$/;
  const bx=p=>{const D=PIECES[p.t],L=(D.col&&D.col.length?D.col:D.pick)||[],c=Math.cos(p.ry),sn=Math.sin(p.ry);return L.map(b=>{const x=p.x+b[0]*c+b[2]*sn,z=p.z-b[0]*sn+b[2]*c,ex=Math.abs(b[3]*c)+Math.abs(b[5]*sn),ez=Math.abs(b[3]*sn)+Math.abs(b[5]*c);return[x-ex,x+ex,p.y+b[1]-b[4],p.y+b[1]+b[4],z-ez,z+ez]})};
  const L=allp.filter(p=>!skip.test(p.t)&&(p.ch||chunkAt(p.x,p.z)).pieces.includes(p)).map(p=>({p,b:bx(p),sm:small.test(p.t),gone:false}));
  for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const A=L[i],B=L[j];const ra=A.p.t==='rail'&&B.p.d.out,rb=B.p.t==='rail'&&A.p.d.out;if(A.gone||B.gone||!(A.sm||B.sm||ra||rb)||Math.abs(A.p.x-B.p.x)>4||Math.abs(A.p.z-B.p.z)>4)continue;let w=0;for(const a of A.b)for(const b of B.b)w=Math.max(w,Math.min(Math.min(a[1],b[1])-Math.max(a[0],b[0]),Math.min(a[3],b[3])-Math.max(a[2],b[2]),Math.min(a[5],b[5])-Math.max(a[4],b[4])));
   if(w>0.05){const k=ra?A:rb?B:B.sm?B:A;k.gone=true;removePiece(k.p)}}}
 clearTrees(P.shore.x,P.shore.z-3,8);computePaths(true);villageDecks();return P}
// places where villagers do things: [x, z, facing, activity]. Worked out from the plan each time the game starts.
const VSEATS=[[-3,2.6,Math.PI],[1,2.6,Math.PI],[-4.6,-0.4,-Math.PI/2],[2.6,-1.6,Math.PI/2]];let _vspots=null;
function villageSpots(){if(_vspots)return _vspots;const P=villagePlan(),S=[],ok=(x,z)=>BRIDGE.has(cellK(x,z)),add=(x,z,ry,act,w)=>{if(ok(x,z))S.push({x,z,ry,act,w:w||1,busy:0})};
 for(const[x,z,ry]of VSEATS)add(x,z,ry,'sit',2);
 for(const j of P.jetties){const f=Math.atan2(j.dx,j.dz);add(j.c[0]+j.dx*0.55,j.c[1]+j.dz*0.55,f,'fish',4);add(j.c[0]+j.dx*0.5+j.dz*1.1,j.c[1]+j.dz*0.5+j.dx*1.1,f,'fish',2)}
 for(const A of P.arms){const f=Math.atan2(A.ax,A.az);add(A.end[0]+1+A.ax*0.6,A.end[1]+1+A.az*0.6,f,'fish',4);add(A.end[0]+1+A.ax*0.5-A.az*1.6,A.end[1]+1+A.az*0.5+A.ax*1.6,f,'look',2);add(A.endc[0]+1,A.endc[1]+1,f+2,'sweep',1)}
 for(const[x,z,ry]of[[-5.0,-2,-Math.PI/2],[3.0,1,Math.PI/2],[2.4,-4.6,2.4]])add(x,z,ry,'tend',5);
 for(let i=0;i<7;i++){const a=i/7*TAU+0.3;add(-1+Math.cos(a)*2.3,-1+Math.sin(a)*2.3,Math.atan2(-Math.cos(a),-Math.sin(a)),'warm',1)}
 // leaning on the rail here and there along the walks
 const rnd=RNG(5521);for(const n of P.nav){if(rnd()>0.12)continue;for(const[dx,dz]of[[1,0],[-1,0],[0,1],[0,-1]])if(!ok(n[0]+2*dx,n[1]+2*dz)&&!P.occ.has((n[0]+dx*3-1)+','+(n[1]+dz*3-1))&&!P.occ.has((n[0]+dx*3+1)+','+(n[1]+dz*3+1))&&!P.occ.has((n[0]+dx*3+1)+','+(n[1]+dz*3-1))&&!P.occ.has((n[0]+dx*3-1)+','+(n[1]+dz*3+1))){add(n[0]+dx*0.55,n[1]+dz*0.55,Math.atan2(dx,dz),'look',1);break}}
 for(const h of P.houses){const dc=h.cell(h.door,0);if(h.kind==='workshop')add(h.home[0],h.home[1],Math.atan2(h.jx,h.jz),'forge',6);else if(h.kind==='tavern'||h.kind==='hall')add(h.home[0],h.home[1],Math.atan2(-h.jx,-h.jz),'sweep',3)}
 return _vspots=S}
const VWOOD=[[1,1,1],[1.16,1.1,0.94],[0.84,0.88,0.92],[0.6,0.54,0.5],[1.12,0.78,0.64],[1.3,1.28,1.12],[0.84,0.96,0.76],[0.74,0.66,0.56],[1.05,0.92,0.7]];let _vwi=0;
const VTINT=/^(wall_|window_|doorway_|pillar_|floor_|stairs_|gable|bracket|rail|awning)/;
function vTwo(h){return h.d===4&&h.w>=3&&(h.kind==='tavern'||h.kind==='hall'||h.kind==='family'||h.kind==='workshop'||h.kind==='family2')}
function buildVHouse(h,putRaw,rnd){let yo=0;const tone=h.wm==='w'?VWOOD[(_vwi++*4+Math.floor(rnd()*2))%VWOOD.length]:[1,1,1],put0=(t,x,y,z,ry)=>{const p=putRaw(t,x,y,z,ry);if(tone[0]!==1&&VTINT.test(t))p.d.tint=tone;return p};const put=(t,x,y,z,ry)=>put0(t,x,y+yo,z,ry);const two=vTwo(h);const{w,d,ix,iz,jx,jz,cell}=h,kind=h.mine?'cottage':h.kind,W='wall_'+h.wm,WI='window_'+h.wm,DW='doorway_'+h.wm,pk=a=>a[Math.floor(rnd()*a.length)],sh=pk(['shutters','shutters2','shutters',null]),fb=rnd()<0.75;
 const edge=(i,j,ux,uz,t)=>{const c=cell(i,j),ry=Math.atan2(ux,uz),p=put(t,c[0]+ux,VF,c[1]+uz,ry);
  // dress the outside of window walls
  if(t===WI){if(sh)put(sh,c[0]+ux,VF,c[1]+uz,ry);if(fb&&rnd()<0.7)put('fbox',c[0]+ux,VF,c[1]+uz,ry)}return p};
 const open=kind==='boathouse';
 for(let i=0;i<w;i++){if(i===h.door){edge(i,0,-jx,-jz,DW);const c=cell(i,0);if(!open)put('door',c[0]-jx,VF,c[1]-jz,Math.atan2(-jx,-jz));if(!two&&(h.sb||rnd()<0.5))put('awning',c[0]-jx,VF,c[1]-jz,Math.atan2(-jx,-jz));
    if(kind==='tavern'||kind==='workshop'||kind==='hall'||h.mine)put('sign',c[0]-jx*1.1+ix*0.95,VF,c[1]-jz*1.1+iz*0.95,Math.atan2(-jx,-jz))}
  else if(!open||i===0)edge(i,0,-jx,-jz,w===2||(i+h.door)%2?WI:W);
  edge(i,d-1,jx,jz,(i%2===1||w===2)?WI:W)}
 for(let j=0;j<d;j++){edge(0,j,-ix,-iz,j%2||d===2?WI:W);edge(w-1,j,ix,iz,(j+1)%2?WI:W)}
 // corner posts
 for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]]){const c=cell(a<0?0:w-1,b<0?0:d-1);put('pillar_w',c[0]+a*ix+b*jx,VF,c[1]+a*iz+b*jz,0)}
 // one roof over the whole house, ridge along its length; a chimney where there is a hearth
 const c0=cell(0,0),cx=c0[0]+ix*(w-1)+jx*(d-1),cz=c0[1]+iz*(w-1)+jz*(d-1),b0=Math.atan2(jx,jz),HP=Math.PI/2,B=d-1,R=w-1;
 if(two){// upper storey: one cell deeper than the ground floor, jutting out over the walk on brackets (or on posts where there is a porch)
  const U=2.6,front=Math.atan2(-jx,-jz);
  // the stairs run up the left-hand wall from just inside the front, so the stairwell is the two middle cells along that wall
  for(let i=0;i<w;i++)for(let j=-1;j<d;j++){if(i===0&&(j===1||j===2))continue;const c=cell(i,j);put0('floor_w',c[0],VD+U,c[1],(i+j)%2?HP:0)}
  yo=U;
  for(let i=0;i<w;i++){edge(i,-1,-jx,-jz,i%2?W:WI);edge(i,B,jx,jz,i%2?WI:W)}
  for(let j=-1;j<d;j++){edge(0,j,-ix,-iz,j===0||j===B?WI:W);edge(R,j,ix,iz,j%2?WI:W)}
  for(const[a,bq]of[[-1,-1],[1,-1],[-1,1],[1,1]]){const c=cell(a<0?0:R,bq<0?-1:B);put('pillar_w',c[0]+a*ix+bq*jx,VF,c[1]+a*iz+bq*jz,0)}
  // rail round the stairwell: along its open side and across its front end; the top of the stairs is left open
  for(const j of[1,2]){const c=cell(0,j);put('rail',c[0]+ix*0.95,VF,c[1]+iz*0.95,Math.atan2(ix,iz))}
  {const c=cell(0,1);put('rail',c[0]-jx*0.95,VF,c[1]-jz*0.95,front)}
  yo=0;
  // what holds the overhang up
  for(let i=0;i<=w;i++){const c=cell(Math.min(i,R),0),ex=c[0]+(i>R?ix:-ix)-jx,ez=c[1]+(i>R?iz:-iz)-jz;if(h.sb&&(i===0||i===w))put('pillar_w',ex-jx*2,VF,ez-jz*2,0);else if(!h.sb||i%2===0)put('bracket',ex,VF+U-0.12,ez,front)}
  // two flights, bottom step facing the front of the room
  {const c=cell(0,1),c2=cell(0,2);put('stairs_w',c[0],VF,c[1],b0);put('stairs_w',c2[0],VF+1.3,c2[1],b0)}
  put('vroof_'+h.wm+h.rm+w+(d+1),cx-jx,VF+2*U,cz-jz,Math.atan2(-iz,ix));put('chimney',cx+ix*(w-1.3)-jx,VF+2*U+2.9,cz+iz*(w-1.3)-jz,0);
  const FL=(yy)=>(t,i,j,di,dj,r)=>{const c=cell(i,j);return put0(t,c[0]+ix*di+jx*dj,VF+yy,c[1]+iz*di+jz*dj,b0+(r||0))},G1=FL(0),G2=FL(U);
  // Downstairs: everything stands against the right-hand and back walls. The left-hand column (foot of the stairs, the flights,
  // the space under the landing) and the way from the door to the stairs are kept clear.
  {const tc=h.door===R?R-1:R;G1('torch',R,1,0.7,0.9,0);G1('rug',h.door,0,0,0.35,0);
  if(tc>0){G1('table',tc,0,0.3,0.15,HP);G1('tableset',tc,0,0.3,0.15,HP);G1('chair',tc,0,-0.5,0.15,HP)}}
  G1('firewood',R,1,0.55,0.1,-HP);G1('furnace',R,2,0.35,0,-HP);G1('shelf',R,B,0.76,-0.1,-HP);
  if(kind==='workshop'){G1('bench',1,B,0.2,0.5,Math.PI);G1('anvil',1,2,0.5,0,0);if(R>1)G1('crate',2,B,0.2,0.55,0.2)}
  else{G1('chest',1,B,0.1,0.6,Math.PI);G1('barrel',Math.min(2,R),B,R>2?0:-0.55,0.55,0);if(R>2){G1('crate',R-1,B,0.4,0.55,0.3);G1('table',2,2,0,-0.2,0);G1('tableset',2,2,0,-0.2,0);G1('chair',2,2,0,0.55,0);G1('chair',2,2,0,-0.95,Math.PI)}}
  // Upstairs: beds stand along the front wall under the overhang, well away from the top of the stairs at the back left
  G2('torch',0,-1,-0.66,-0.66,0);
  G2('bed',R,-1,0.35,0.22,0);G2('nightstand',R,-1,-0.6,-0.55,0);if(R>=2){G2('bed',R-1,-1,0.1,0.22,0);if(R>=4)G2('bed',R-3,-1,0.35,0.22,0)}
  G2('chest',R,1,0.55,0,-HP);G2('shelf',R,2,0.76,0,-HP);G2('rug',Math.max(1,R-1),1,0.3,0,HP);G2('pot1',R,B,0.6,0.6,0);if(R>=3){G2('table',R-1,B,0.2,0.4,0);G2('chair',R-1,B,0.2,-0.4,Math.PI)}
  return tone}
 put('vroof_'+h.wm+h.rm+w+d,cx,VF+2.6,cz,Math.atan2(-iz,ix));
 if(d===4&&kind!=='boathouse')put('chimney',cx+ix*(w-1.3),VF+2.6+2.45,cz+iz*(w-1.3),0);
 // furniture: positions are (cell i, cell j, offset along the house, offset toward the back, turn)
 const F=(t,i,j,di,dj,r)=>{const c=cell(i,j);return put(t,c[0]+ix*di+jx*dj,VF,c[1]+iz*di+jz*dj,b0+(r||0))};
 const bed=(i,side)=>{if(Math.abs(side)===1)F('nightstand',i,B,-side*0.55,0.55,Math.PI);return F('bed',i,B,side*0.35,-0.24,Math.PI)},chairs=(i,j,di,dj)=>{F('table',i,j,di,dj,0);F('tableset',i,j,di,dj,rnd()<0.5?0:Math.PI);F('chair',i,j,di-1.05,dj,HP);F('chair',i,j,di+1.05,dj,-HP)};
 // things on the walls: back wall panels without a window, and the solid panels of the side walls
 const deco=['wallfish','wallmap','walloars','wallshelf','hooks','wallfish','wallshelf'];
 for(let i=0;i<w;i++)if(!(i%2===1||w===2)&&rnd()<0.85){const c=cell(i,B);put(pk(deco),c[0]+jx*0.86,VF,c[1]+jz*0.86,Math.atan2(-jx,-jz))}
 for(let j=0;j<d;j++){if(!(j%2||d===2)&&rnd()<0.7){const c=cell(0,j);put(pk(deco),c[0]-ix*0.86,VF,c[1]-iz*0.86,Math.atan2(ix,iz))}if(!((j+1)%2)&&rnd()<0.7){const c=cell(R,j);put(pk(deco),c[0]+ix*0.86,VF,c[1]+iz*0.86,Math.atan2(-ix,-iz))}}
 // and by the front wall outside: pots, a stool, firewood
 for(let i=0;i<w;i++)if(i!==h.door&&rnd()<0.7){const c=cell(i,0);put(pk(['pot1','pot2','pot3','firewood','stool','barrel','bucket','sacks']),c[0]-jx*1.42+ix*(rnd()*0.8-0.4),VF,c[1]-jz*1.42+iz*(rnd()*0.8-0.4),Math.atan2(-jx,-jz))}
 if(h.door===0)F('torch',R,0,0.66,-0.66,0);else F('torch',0,0,-0.66,-0.66,0);F('rug',h.door,0,0,0.35,0);
 if(kind==='cottage'||kind==='cottage2'){bed(0,-1);F('chest',R,B,0.3,0.6,Math.PI);chairs(R,0,-0.2,0.1);if(w>2)F('shelf',1,B,0,0.76,Math.PI);if(kind==='cottage2')F('barrel',0,0,-0.5,0.2,0)}
 else if(kind==='family'||kind==='family2'){bed(0,-1);bed(R,1);if(w>3)bed(1,0.4);chairs(1,1,0.6,0);F('chair',1,1,0.6,0.9,Math.PI);F('furnace',R,1,0.35,0.2,-HP);F('chest',0,1,-0.55,0.3,HP);F('chest',R,2,0.55,0.2,-HP);F('shelf',0,2,-0.76,0,HP);F('crate',R,0,0.5,-0.4,0.3);F('rug',1,2,0.5,0.3,HP)}
 else if(kind==='fisher'||kind==='fisher2'){bed(0,-1);F('netrack',R,B,-0.15,0.55,0);F('barrel',R,0,0.5,-0.3,0);F('crate',R,0,-0.6,-0.45,0.2);if(w>2)F('chest',1,B,0,0.6,Math.PI);F('chair',0,0,0.3,0.2,HP)}
 else if(kind==='boathouse'){bed(0,-1);F('bench',R,B,0.1,0.5,Math.PI);F('netrack',1,B,0.3,0.55,0);F('barrel',R,1,0.55,0,0);F('barrel',R,1,0.5,0.9,0);F('crate',0,1,-0.5,0,0.2);F('crate',0,2,-0.5,-0.3,-0.3);F('chest',R,2,0.55,0.4,-HP);F('fishrack',1,1,0.4,0.3,HP)}
 else if(kind==='long'){bed(0,-1);bed(R,1);chairs(1,0,0.3,0.2);F('shelf',2,B,0,0.76,Math.PI);F('chest',1,B,0,0.6,Math.PI);F('barrel',R,0,0.5,-0.4,0)}
 else if(kind==='tavern'){chairs(0,1,0.2,0);chairs(1,2,0.6,0.3);chairs(3,1,0.4,0.2);F('table',R,2,0.1,0.4,HP);F('tableset',R,2,0.1,0.4,HP);F('shelf',R,3,0.76,0,-HP);F('barrel',R,2,0.6,-0.7,0);F('barrel',R,1,0.6,-0.3,0);F('barrel',R,0,0.55,-0.3,0);F('furnace',0,2,-0.35,0.2,HP);bed(0,-1);bed(1,0.4);F('chest',2,B,0.3,0.6,Math.PI);F('chair',3,3,0,0.3,Math.PI);F('rug',2,1,0,0.3,0)}
 else if(kind==='hut'){bed(0,-1);F('chest',R,B,0.3,0.6,Math.PI);F('chair',R,0,0.3,0,-HP)}
 else if(kind==='workshop'){bed(0,-1);F('bench',2,B,0.3,0.5,Math.PI);F('furnace',R,1,0.35,0.3,-HP);F('anvil',1,1,0.6,0.3,0);F('crate',0,1,-0.5,0,0.2);F('crate',0,1,-0.45,0.8,-0.2);F('barrel',0,2,-0.55,0.2,0);F('shelf',R,2,0.76,0.4,-HP);F('chest',1,B,0,0.6,Math.PI)}
 else if(kind==='hall'){bed(0,-1);bed(R,1);F('table',1,1,1,0.4,0);F('table',1,1,1,1.3,0);F('tableset',1,1,1,0.4,0);F('tableset',1,1,1,1.3,Math.PI);for(const s of[-1,1]){F('chair',1,1,1+s*1.05,0.4,-s*HP);F('chair',1,1,1+s*1.05,1.3,-s*HP)}F('shelf',0,1,-0.76,0.3,HP);F('shelf',R,1,0.76,0.3,-HP);F('chest',1,B,0,0.6,Math.PI);F('chest',2,B,0,0.6,Math.PI);F('furnace',R,2,0.35,0.3,-HP);F('rug',1,2,1,0.6,HP)}
 return tone}
// ---- the people who live there: each has a trade and a daily round of small things to do ----
const VROLES={tavern:['Innkeeper','Cook'],workshop:['Smith'],hall:['Elder','Clerk'],boathouse:['Boatwright'],fisher:['Fisher'],fisher2:['Fisher'],family:['Fishmonger','Weaver','Net-mender'],family2:['Carpenter','Baker','Herbalist'],cottage:['Net-mender'],cottage2:['Herbalist'],long:['Ferryman','Baker'],hut:['Old sailor']};
// what each trade likes doing: weights for fish, sit, look, tend a stall, sweep, forge, chat, stroll
const VLIKE={Fisher:{fish:8},'Old sailor':{fish:4,sit:4,look:3},Fishmonger:{tend:9},Baker:{tend:7},Herbalist:{tend:5,look:2},Smith:{forge:9},Innkeeper:{sweep:6,chat:3},Cook:{sweep:2,tend:3,chat:3},Boatwright:{look:3,fish:2,sweep:2},Ferryman:{look:4,fish:3},Elder:{sit:4,chat:5,look:2},Clerk:{chat:4,sit:2},Weaver:{sit:4,chat:3},'Net-mender':{sit:3,fish:3},Carpenter:{sweep:3,look:2,chat:2}};
function spotTick(n,dt){const s=n.spot,dx=s.x-n.x,dz=s.z-n.z,d=Math.hypot(dx,dz);if(d>0.08){const st=Math.min(d,dt*1.4);n.x+=dx/d*st;n.z+=dz/d*st;n.ry=Math.atan2(dx,dz);n.walk+=dt*6;n.near=false}
 else{n.near=true;let ry=s.ry;if(n.mate){const m=n.mate;if(m.hidden||m.st!=='act'){n.t=0;n.mate=null}else ry=Math.atan2(m.x-n.x,m.z-n.z)}n.ry+=Math.atan2(Math.sin(ry-n.ry),Math.cos(ry-n.ry))*Math.min(1,dt*6)}}
function villagerThink(n,v){const P=villagePlan(),S=villageSpots();if(n.spot){n.spot.busy=0;n.spot=null}n.mate=null;n.near=false;
 if((isNight()||shelter())&&n.hx!=null){go(n,n.hx,n.hz,'home',0.6);return}
 const c=cyc(),evening=c>HALFDAY-170,like=VLIKE[n.role]||{},r=R();
 // a chat: walk up to someone who is settled somewhere and stand with them a while
 if(r<0.1+(like.chat||0)*0.02){const o=v.people.filter(p=>p!==n&&!p.hidden&&p.st==='act'&&p.near&&!p.mate&&p.act!=='chat'&&Math.hypot(p.x-n.x,p.z-n.z)<40);if(o.length){const m=o[Math.floor(R()*o.length)];for(let k=0;k<8;k++){const a=m.ry+(k%2?-1:1)*(0.5+k*0.35),x=m.x+Math.sin(a)*1.25,z=m.z+Math.cos(a)*1.25;if(BRIDGE.has(cellK(x,z))&&BRIDGE.has(cellK(x+Math.sin(a)*0.5,z+Math.cos(a)*0.5))){n.spot={x,z,ry:a+Math.PI,act:'chat',busy:n.id};n.mate=m;n.chatT=rr(1,3);go(n,x,z,'chat',rr(14,30));return}}}}
 if(r<0.82){let tot=0;const c2=[];for(const s of S){if(s.busy)continue;let w=s.w*(0.25+(like[s.act]||0));if(s.act==='warm')w=evening?s.w*5:0.05;if(evening&&s.act==='fish')w*=0.4;if(weather.cur.rain>0.3&&s.act==='sit')w*=0.2;w/=1+Math.hypot(s.x-n.x,s.z-n.z)/40;tot+=w;c2.push([w,s])}
  let k=R()*tot;for(const[w,s]of c2){k-=w;if(k<=0){s.busy=n.id;n.spot=s;go(n,s.x,s.z,s.act,s.act==='fish'?rr(40,90):s.act==='tend'?rr(50,110):s.act==='forge'?rr(30,60):rr(14,40));return}}}
 const p=P.pois[Math.floor(R()*P.pois.length)];go(n,p[0]+rr(-0.35,0.35),p[1]+rr(-0.35,0.35),'rest',rr(3,9))}
const CHATL=[['Catch anything today?','Two perch and a boot.'],['Rain by evening, I reckon.','My knee says the same.'],['Did you hear the owl last night?','Kept me up till dawn.'],['The inlet was thick with mist this morning.','Lovely, wasn\'t it?'],['Your roof still leaking?','Only when it rains.'],['Someone left a boat untied again.','It wasn\'t me this time.'],['I\'m baking tomorrow.','Save me a loaf!'],['The newcomer seems to know a rod.','We\'ll see come winter.'],['Koi were jumping by the north walk.','Don\'t tell everyone.'],['Lanterns need oil.','I\'ll see to it.']];
function villagersTick(v,dt){const pl=player;for(const n of v.people){if(n.hidden)continue;
  // nobody ends up in the lake: anyone who steps off the boards is put back on the nearest one
  if(n.y<VF-0.3){const s=deckSnap(n.x,n.z);if(s){n.x=s[0];n.z=s[1]}else if(n.hx!=null){n.x=n.hx;n.z=n.hz}n.y=VF;if(n.st==='go')vGiveUp(n)}
  // pairs talking take turns
  if(n.mate&&n.near&&n.st==='act'){n.chatT-=dt;if(n.chatT<=0){const L=CHATL[Math.floor(R()*CHATL.length)];n.say=L[0];n.sayT=3.2;const m=n.mate;m.sayQ={t:3.4,s:L[1]};n.chatT=rr(8,13)}}
  if(n.sayQ){n.sayQ.t-=dt;if(n.sayQ.t<=0){n.say=n.sayQ.s;n.sayT=3.2;n.sayQ=null}}
  // a word as you walk past, warmer the better they know you
  n.greetT=(n.greetT||rr(2,20))-dt;if(n.greetT<=0&&!(n.sayT>0)&&!pl.boat&&!uiOpen){const d=Math.hypot(n.x-pl.x,n.z-pl.z);if(d<4.2&&Math.abs(n.y-pl.y)<1.5){const r=npcRep(n),c=cyc(),when=c<HALFDAY*0.3?'Morning':c>HALFDAY-170?'Evening':'Hello';
    n.say=r>=55?when+', friend!':r>=10?when+'! Good to see you.':n.st==='act'&&n.act==='fish'?'Shh. They\'re biting.':pick([when+'.',when+', stranger.','Mind the wet boards.','Fine day for it.']);n.sayT=3.5;n.greetT=rr(40,80)}else n.greetT=1}}}
function villagerLine(n){const role=n.role||'',c=cyc(),rain=weather.cur.rain>0.3,L=[];
 if(n.st==='act'&&n.near){if(n.act==='fish')L.push('Slow morning. They\'ll come up when the light changes.','I\'ve had a nibble or two. Patience.','Cast where the lilies are. Fish like the shade.');if(n.act==='warm')L.push('Nothing like a fire on the water at dusk.','Pull up. There\'s room.');if(n.act==='tend')L.push('Fresh today! Well, fresh enough.','If you catch more than you can eat, set up a stand. Folk here will buy.');if(n.act==='sit')L.push('I\'m just resting my legs. Lovely view.');if(n.act==='look')L.push('You can see the fish from here when the water\'s still.')}
 if(rain)L.push('Rain brings the fish up. Good for you, bad for my washing.');if(c>HALFDAY-170)L.push('Lanterns will be lit soon. Prettiest time of day.');if(c<HALFDAY*0.25)L.push('Did you see the mist on the lake at dawn?');
 const R2={Fisher:['The big ones sit under the boardwalk. Don\'t tell the others.','Dawn and dusk. Everything else is just waiting.'],'Old sailor':['I rowed that inlet to the sea and back before you were born.','There are caves in the highland cliffs. Strange fish down there.'],Fishmonger:['Bring me something rare and I\'ll make it worth your while.','Everyone here has a favourite fish. Learn them and you\'ll never go hungry.'],Baker:['Bread and smoked fish. That\'s all a body needs.'],Herbalist:['The swamp has herbs you won\'t find anywhere else on the island.'],Smith:['A better rod needs better metal. There\'s ore in the caves.','Mind the sparks.'],Innkeeper:['Sit anywhere. The chairs are for sitting.','We keep a bed made up for anyone caught out after dark.'],Cook:['Smoked fish keeps for days. Raw fish does not, as you\'ll learn.'],Boatwright:['The boats are for everyone. Just tie them up after.','Row with your eyes: look where you want her to go.'],Ferryman:['The inlet\'s the easy way to the sea. Follow it west of north... or was it east.'],Elder:['The notice board on the plaza has work for willing hands.','This village has stood on these stilts longer than anyone remembers.'],Clerk:['I keep the notice board. People do ask for odd things.'],Weaver:['I mend the flags when the wind tears them.'],'Net-mender':['A net is mostly holes. The trick is keeping them the right size.'],Carpenter:['Every board on these walks, I\'ve replaced at least once.']}[role]||[];
 for(const s of R2)L.push(s,s);L.push('Fine day on the water.','Take a boat out if you like.','Have a look at the notice board if you want work.','The stalls on the plaza buy fish and sell bait.','Different water, different fish. Have you tried the sea?','Some fish only show themselves in the rain.');return L[Math.floor(R()*L.length)]}
function settleVillagers(v){const P=villagePlan();const used={};
 for(const h of P.houses)for(let b=0;b<h.beds;b++){const p=makePerson(v.id,h.home[0],h.home[1]);p.hx=h.home[0];p.hz=h.home[1];const rl=VROLES[h.kind]||['Fisher'];let role=rl[b%rl.length];if(role==='Elder'&&used.Elder)role='Clerk';if((role==='Innkeeper'||role==='Smith'||role==='Boatwright')&&used[role])role='Fisher';used[role]=1;p.role=role;p.elder=role==='Elder';
   p.job=role==='Fisher'||role==='Old sailor'||role==='Ferryman'?'fish':role==='Smith'?'smith':role==='Fishmonger'||role==='Baker'?'trade':'idle';p.st='idle';p.t=rr(0.5,6);p.y=VF;v.people.push(p);npcs.push(p)}
 // the stalls always have a fishmonger, and somebody always builds the boats
 for(const[role,job]of[['Fishmonger','trade'],['Boatwright','idle']])if(!v.people.some(p=>p.role===role)){const c=v.people.filter(p=>['Fisher','Net-mender','Herbalist','Baker'].includes(p.role));const p=c[c.length-1]||v.people[v.people.length-1];if(p){p.role=role;p.job=job}}}
