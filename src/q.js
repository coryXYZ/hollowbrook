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
function addNpcRep(n,d){if(!n)return;const b=npcRepLabel(n)[1];n.rep=clamp(npcRep(n)+d,0,100);const a=npcRepLabel(n)[1];if(a!==b&&d>0){toast(n.name+' now thinks of you as '+(a==='Acquaintance'?'an acquaintance':a==='Friendly'?'friendly':'a '+a.toLowerCase())+'.');sfx('coin')}}
const whoOf=(v,q)=>v.people.find(p=>p.name===q.who&&!p.gone)||null;
const repOf=v=>{let s=0,c=0;for(const p of v.people)if(!p.gone){s+=npcRep(p);c++}return c?s/c:0};
function repLabel(v){const r=repOf(v);let o=REPN[0];for(const e of REPN)if(r>=e[0])o=e;return o}
function addRep(v,d){}
const repMul=v=>repOf(v)/100;// 0..1
function peopleHTML(v){const ppl=v.people.filter(p=>!p.gone).slice().sort((a,b)=>npcRep(b)-npcRep(a));
 let h='<p class="mute">Everyone here has their own opinion of you. Sell them fish at your stand, especially their favourite, and help with their requests. Friends pay more and reward you better.</p>';
 h+=ppl.map(p=>{const[,lab,col]=npcRepLabel(p),r=npcRep(p),fav=favFish(p);return'<div class="row prow"><span class="nm">'+esc(p.name)+' <span class="mute">'+(JOBN[p.job]||p.job)+(v.elder&&v.elder.id===p.id?' · elder':'')+'</span><br><span class="mute">Favourite fish: '+(r>=10&&fav?esc(fav):'not known yet')+'</span></span><span class="prep"><b style="color:'+col+'">'+lab+'</b><div class="bar"><i style="width:'+r+'%"></i></div></span></div>'}).join('');return h}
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
function renderJournal(){const qs=activeQ();let h='<button class="close" data-a="close">Close</button><h2>Journal</h2><p class="mute">Requests you have accepted. Hand them in at the village that asked. Requests completed so far: '+(player.qDone||0)+'.</p>';
 h+=qs.length?qs.map(q=>qRow(villages[q.v],q,false)).join(''):'<p>You have no requests. Visit a village and look at its Requests tab.</p>';
 h+='<h3>People</h3>'+villages.filter(v=>v.people.length).map(v=>peopleHTML(v)).join('');$('pcard').innerHTML=h}
