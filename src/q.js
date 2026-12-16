// ================= REQUESTS (quests) AND YOUR STANDING WITH EACH VILLAGE =================
// Every village posts up to three requests: deliveries of fish, cooked food or materials, and bounties on shades.
// Finishing them pays gold and raises your standing there, which improves market prices and how readily villagers buy from your stand.
let qid=1;
const REPN=[[-100,'Distrusted','#ff8a7a'],[-15,'Stranger','#cccccc'],[10,'Known','#d8e8a0'],[30,'Liked','#b8f0a0'],[55,'Trusted','#7aff9a'],[80,'Honored','#ffd84a']];
const repOf=v=>(player.rep&&player.rep[v.id])||0;
function repLabel(v){const r=repOf(v);let o=REPN[0];for(const e of REPN)if(r>=e[0])o=e;return o}
function addRep(v,d){if(!v)return;player.rep=player.rep||{};const b=repLabel(v)[1];player.rep[v.id]=clamp(repOf(v)+d,-100,100);const a=repLabel(v)[1];if(a!==b&&d>0)toast(v.name+' now sees you as '+a.toLowerCase()+'.')}
const repMul=v=>repOf(v)/100;// -1..1
const QASK=['{who} wants {n} {what} for {why}.','{who} is asking for {n} {what}. It\'s for {why}.','{who} needs {n} {what} for {why}.'];
const QWHY={fish:['a family dinner','the tavern','a feast','drying for winter'],dish:['a sick neighbour','the builders\' lunch','a birthday','the elder\'s table'],mat:['a new roof','fence repairs','the workshop','a cart'],crop:['the bakery','seed stock','the market stall','winter stores']};
function qName(q){if(q.type==='bounty')return ETIER[q.tier].n+(q.n>1?'s':'');return prodName(q.k)}
function qHave(q){if(q.type==='bounty')return q.have||0;let n=countItem(s=>prodOf(s.id)===q.k);const b=bucketOf();if(b)for(const s of contArr('bucket'))if(s&&prodOf(s.id)===q.k)n+=s.n;return n}
function genRequest(v){const d0=Math.hypot(v.x,v.z),ppl=v.people.filter(p=>!p.soldier);if(!ppl.length)return null;const who=pick(ppl),roll=R();let q;
 if(roll<0.36){const pool=FISH.filter(f=>(f.w==='any'||f.w==='lake'||f.w==='river')&&f.s.includes(SEASON)&&f.r>=8);if(!pool.length)return null;const f=pick(pool),n=f.r>=20?ri(2,4):ri(1,2);q={type:'deliver',cat:'fish',k:f.n,n,gold:Math.round(f.v*n*1.9+6)}}
 else if(roll<0.56){const ds=['grilled_fish','fish_stew','flatbread','veggie_soup','baked_potato','roast_carrot','porridge','fried_egg','steak','roast_chicken','mushroom_soup','berry_jam'].filter(k=>IT[k]);const k=pick(ds),n=ri(1,3);q={type:'deliver',cat:'dish',k,n,gold:Math.round(IT[k].price*n*2+8)}}
 else if(roll<0.74){const k=pick(['wood','wood','stone','plank','leather','brick'].filter(k=>IT[k])),n=k==='leather'?ri(2,4):k==='plank'||k==='brick'?ri(6,10):ri(10,16);q={type:'deliver',cat:'mat',k,n,gold:Math.round(Math.max(1.2,IT[k].price)*n*1.6+6)}}
 else if(roll<0.86){const k=pick(['wheat','carrot','potato','pumpkin','berries','mushroom','egg','milk'].filter(k=>IT[k])),n=ri(3,6);q={type:'deliver',cat:'crop',k,n,gold:Math.round(Math.max(2,IT[k].price)*n*1.8+5)}}
 else{const tier=d0>330?2:d0>200?1:R()<0.3?1:0,n=tier?ri(1,2):ri(2,4);q={type:'bounty',tier,n,have:0,gold:(18+tier*22)*n}}
 q.id=qid++;q.v=v.id;q.who=who.name;q.rep=q.type==='bounty'?8+q.tier*4:6;q.exp=totalT+DAYLEN*rr(2.5,4);
 q.text=q.type==='bounty'?who.name+' wants '+q.n+' '+qName(q).toLowerCase()+' hunted down. They have been prowling near '+v.name+' at night.':pick(QASK).replace('{who}',who.name).replace('{n}',q.n).replace('{what}',qName(q).toLowerCase()).replace('{why}',pick(QWHY[q.cat]));return q}
function requestsDaily(v){v.reqs=(v.reqs||[]).filter(q=>q.exp>totalT||q.taken);if(v.people.length<3)return;let guard=0;while(v.reqs.filter(q=>!q.taken).length<3&&guard++<8){const q=genRequest(v);if(q&&!v.reqs.some(o=>o.type===q.type&&o.k===q.k&&o.tier===q.tier))v.reqs.push(q)}}
const activeQ=()=>{const o=[];for(const v of villages)for(const q of v.reqs||[])if(q.taken)o.push(q);return o};
function questAccept(v,id){const q=(v.reqs||[]).find(q=>q.id===id);if(!q||q.taken)return;if(activeQ().length>=6){toast('You already have six requests. Finish or drop one first.');return}q.taken=true;q.exp=Math.max(q.exp,totalT+DAYLEN*3);if(q.type==='bounty')q.have=0;sfx('ui');toast('Accepted: '+q.n+' '+qName(q).toLowerCase()+' for '+v.name+'.')}
function questDrop(v,id){const q=(v.reqs||[]).find(q=>q.id===id);if(!q)return;v.reqs=v.reqs.filter(o=>o!==q);addRep(v,-2)}
function questTurnIn(v,id){const q=(v.reqs||[]).find(q=>q.id===id);if(!q||!q.taken||qHave(q)<q.n)return;
 if(q.type==='deliver'){let left=q.n;const b=bucketOf();if(b){const arr=contArr('bucket');for(let i=0;i<arr.length&&left>0;i++){const s=arr[i];if(s&&prodOf(s.id)===q.k){const k=Math.min(left,s.n);s.n-=k;left-=k;if(!s.n)arr[i]=null}}}if(left>0)removeItem(s=>prodOf(s.id)===q.k,left);
  const g=q.cat==='fish'?'fish':q.cat==='crop'||q.cat==='dish'?'crops':IT[q.k]&&IT[q.k].good;if(g&&v.stock[g]!=null)v.stock[g]+=q.n}
 player.gold+=q.gold;v.gold=Math.max(0,v.gold-q.gold*0.5);v.happy=Math.min(1,v.happy+0.02);v.reqs=v.reqs.filter(o=>o!==q);addRep(v,q.rep);player.qDone=(player.qDone||0)+1;sfx('coin');toast('Request complete! +'+q.gold+' gold from '+q.who+'.');log('You completed a request for '+q.who+' of '+v.name+'.',v);updHotbar()}
function questKill(e){for(const q of activeQ())if(q.type==='bounty'&&(e.tier||0)>=q.tier&&q.have<q.n){q.have++;const v=villages[q.v];toast(q.have>=q.n?'Bounty done. Collect your reward in '+(v?v.name:'the village')+'.':'Bounty: '+q.have+' of '+q.n+' '+qName(q).toLowerCase()+'.');break}}
function questsTick(){for(const v of villages){if(!v.reqs)continue;for(const q of v.reqs)if(q.taken&&q.exp<totalT){toast('A request for '+q.who+' of '+v.name+' ran out of time.');addRep(v,-3);q.dead=true}v.reqs=v.reqs.filter(q=>!q.dead)}}
const qRow=(v,q,inV)=>{const have=Math.min(q.n,qHave(q)),done=have>=q.n,days=Math.max(0,(q.exp-totalT)/DAYLEN);
 return'<div class="qrow'+(q.taken?' on':'')+'"><div class="qt"><b>'+(q.type==='bounty'?'Bounty: ':'')+q.n+' × '+esc(qName(q))+'</b><span>'+esc(q.text)+'</span><span class="mute">Reward '+q.gold+' gold · standing +'+q.rep+' · '+(days<1?'ends today':Math.ceil(days)+' days left')+(inV?'':' · '+esc(v.name))+'</span>'
  +(q.taken?'<div class="bar"><i style="width:'+have/q.n*100+'%"></i></div>':'')+'</div>'
  +(q.taken?(inV?'<button class="pri" data-a="qturn" data-q="'+q.id+'" '+(done?'':'disabled')+'>'+(done?'Hand in':have+' / '+q.n)+'</button>':'<b class="qp">'+have+' / '+q.n+'</b>')+'<button data-a="qdrop" data-q="'+q.id+'" data-v="'+v.id+'" aria-label="Drop this request">Drop</button>':'<button class="pri" data-a="qacc" data-q="'+q.id+'">Accept</button>')+'</div>'};
function requestsHTML(v){const[,lab,col]=repLabel(v),r=repOf(v);let h='<div class="grid"><div>Your standing<b style="color:'+col+'">'+lab+'</b><div class="bar"><i style="width:'+(r+100)/2+'%"></i></div></div><div>Market prices<b>'+(r>=0?Math.round(r*0.15)+'% better':Math.round(-r*0.15)+'% worse')+'</b></div></div>';
 const qs=v.reqs||[];h+='<h3>Requests</h3>'+(qs.length?qs.slice().sort((a,b)=>(b.taken?1:0)-(a.taken?1:0)).map(q=>qRow(v,q,true)).join(''):'<p class="mute">Nobody needs anything right now. New requests are posted each morning.</p>');return h}
function openJournal(){openPanel('journal');renderJournal()}
function renderJournal(){const qs=activeQ();let h='<button class="close" data-a="close">Close</button><h2>Journal</h2><p class="mute">Requests you have accepted. Hand them in at the village that asked. Requests completed so far: '+(player.qDone||0)+'.</p>';
 h+=qs.length?qs.map(q=>qRow(villages[q.v],q,false)).join(''):'<p>You have no requests. Visit a village and look at its Requests tab.</p>';
 h+='<h3>Standing</h3>'+villages.filter(v=>v.people.length).map(v=>{const[,lab,col]=repLabel(v);return'<div class="row"><span class="nm">'+esc(v.name)+'</span><b style="color:'+col+'">'+lab+'</b></div>'}).join('');$('pcard').innerHTML=h}
