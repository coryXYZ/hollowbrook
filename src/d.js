// ================= DATA =================
const CROPS={wheat:{n:'Wheat',seasons:[0,1],grow:1500,col:0x9bd35a,ripe:0xe8c860,food:8,yield:4},
 carrot:{n:'Carrot',seasons:[0,2],grow:1200,col:0x5cbf43,ripe:0x5cbf43,fruit:0xf08a2a,food:10,yield:4},
 potato:{n:'Potato',seasons:[0,1,2],grow:1800,col:0x6fae46,ripe:0x8fbf5a,fruit:0xc8a46a,food:14,yield:5},
 pumpkin:{n:'Pumpkin',seasons:[1,2],grow:2400,col:0x4f9a3a,ripe:0x4f9a3a,fruit:0xf08a1a,food:22,yield:6}};
const SEASON_CROPS=[['wheat','carrot','potato'],['wheat','potato','pumpkin'],['carrot','potato','pumpkin'],[]];
const TIERS=[{n:'Wood'},{n:'Stone',tp:30,cost:{stone:30}},{n:'Copper',tp:90,cost:{copper:20}},{n:'Bronze',tp:200,cost:{copper:15,tin:15}},{n:'Iron',tp:380,cost:{iron:25}},{n:'Steel',tp:650,cost:{iron:30,coal:30}}];
function nextTierReq(v){if(v.tier<5)return TIERS[v.tier+1];const m=v.mastery+1;return{n:'Steel +'+m,tp:650+m*500,cost:{steel:10+5*m}}}
const tierName=v=>v.tier<5||!v.mastery?TIERS[v.tier].n:'Steel +'+v.mastery;
const BASEP={meat:5,leather:8,wool:4,wood:2,stone:2,crops:4,fish:6,copper:6,tin:7,bronze:14,iron:10,coal:4,steel:24,gold:30,gems:40,essence:12};
const GNAME={meat:'Meat',leather:'Leather',wool:'Wool',wood:'Wood',stone:'Stone',crops:'Crops',fish:'Fish',copper:'Copper ore',tin:'Tin ore',bronze:'Bronze',iron:'Iron ore',coal:'Coal',steel:'Steel',gold:'Gold ore',gems:'Gems',essence:'Shade essence'};
const TRADEG=['meat','leather','wool','wood','stone','crops','fish','copper','tin','iron','coal','bronze','steel'];
const TRAITS=[
 {n:'Wise',d:'Pushes research and careful planning.',sci:1.6,happy:0.04},
 {n:'Industrious',d:'Works everyone hard: more resources, less joy.',gather:1.35,happy:-0.08},
 {n:'Greedy',d:'Raises taxes and prices, hoards gold. People resent it.',tax:2.2,price:1.25,happy:-0.15,growth:0.8},
 {n:'Kind',d:'Keeps people fed and happy; taxes are low.',happy:0.15,growth:1.3,tax:0.7,gather:0.95},
 {n:'Lazy',d:'Lets things slide. Work and research crawl.',gather:0.7,sci:0.7,happy:0.05,growth:0.8},
 {n:'Ambitious',d:'Builds fast and wants to grow big.',growth:1.6,gather:1.1,sci:1.1,happy:-0.03},
 {n:'Paranoid',d:'Doubles the guard, distrusts traders and visitors.',guards:2,trade:0.5,growth:0.8,happy:-0.05},
 {n:'Merchant',d:'Loves trade and keeps prices fair.',trade:1.8,tax:1.2,price:0.9,happy:0.03,growth:1.1},
 {n:'Reckless',d:'Big gambles: windfalls, but sometimes houses burn.',gather:1.2,growth:1.2,sci:1.2,happy:-0.05,disaster:1}];
const GOALS=[{n:'Grow the village',say:'I want this place full of families.',mod:{growth:1.25}},{n:'Master metalwork',say:'We will master metal before anyone else.',mod:{sci:1.3}},{n:'Fill the treasury',say:'A full treasury is a safe village.',mod:{tax:1.3}},{n:'Keep people content',say:'Happy people work harder.',mod:{happy:0.08}},{n:'Defend against the forest',say:'The forest is dangerous. We arm ourselves.',mod:{guards:1.8}}];
const NAMES_M=['Aren','Bram','Corin','Dael','Edric','Fen','Garrick','Hollis','Ivo','Joren','Kael','Lorne','Milo','Nils','Oren','Pell','Rowan','Soren','Tam','Ulric','Wes','Yorick','Hiro','Kenji','Ren','Sora','Tomas','Emil'];
const NAMES_F=['Ada','Brin','Cora','Della','Elin','Fay','Greta','Hana','Isla','Juna','Kira','Lena','Mara','Nell','Orla','Pia','Rhea','Sela','Tova','Una','Vera','Wren','Yuki','Aiko','Mei','Rin','Saga','Lio'];
const VPRE=['River','Mill','Ash','Oak','Stone','Willow','Fern','Brook','Elder','Moss','Pike','Reed','Cedar','Amber','Frost','Thorn','Heron','Lark','Mist','Glen'],VSUF=['ford','wick','dale','haven','stead','mere','brook','vale','hollow','field','bridge','ton','by','well'];
const SHIRTS=[0xd84a4a,0x4a7ad8,0x4aa85a,0xd8a04a,0x8a5ad8,0x5ac8c8,0xc85a9a,0x8a8a8a,0xe8e0c8,0x6a4a3a];
const HAIRS=[0x2a1a10,0x5a3a20,0xd8b060,0x8a2a10,0x1a1a1a,0xb0b0b0,0xe8e0d0];
const SKINS=[0xf2c8a0,0xd8a070,0xa86a40,0x704a30,0xf8dcc0];
const JOBN={soldier:'soldier',shop:'shopkeeper',smith:'smith',wood:'woodcutter',stone:'miner',farm:'farmer',build:'builder',fish:'fisher',guard:'guard',trade:'trader',idle:'villager'};
const usedV=new Set();
function vname(){for(let i=0;i<50;i++){const n=pick(VPRE)+pick(VSUF);if(!usedV.has(n)){usedV.add(n);return n}}return 'Newhaven'+villages.length}
const dayNum=()=>Math.floor(totalT/DAYLEN)+1;
const logEl=$('topr');
function log(msg,v){const d=document.createElement('div');d.textContent=msg;logEl.prepend(d);while(logEl.children.length>6)logEl.lastChild.remove();setTimeout(()=>{d.style.opacity=0},9000);setTimeout(()=>d.remove(),10200);if(v){v.log.unshift('Day '+dayNum()+' · '+msg);if(v.log.length>14)v.log.length=14}}

const villages=[],npcs=[],enemies=[];let nid=1;
const BASEM={gather:1,sci:1,happy:0,growth:1,tax:1,trade:1,guards:1,price:1,disaster:0};
const T=v=>v&&v.mods||BASEM;
function recalcMods(v){const m=Object.assign({},BASEM);if(v.elder){const tr=v.elder.trait;for(const k in tr)if(k in m){if(k==='happy'||k==='disaster')m[k]+=tr[k];else m[k]*=tr[k]}const gm=v.elder.goal.mod;for(const k in gm){if(k==='happy')m[k]+=gm[k];else m[k]*=gm[k]}}m.gather*=1+v.mastery*0.05;m.sci*=1+v.mastery*0.05;v.mods=m}
const reserved=o=>o.res>totalT;

// ================= TERRAIN / OCCUPANCY OPS =================
function forVerts(x,z,r,fn){const i0=clamp(Math.floor((x-r+HALF)/GS),0,GN-1),i1=clamp(Math.ceil((x+r+HALF)/GS),0,GN-1),j0=clamp(Math.floor((z-r+HALF)/GS),0,GN-1),j1=clamp(Math.ceil((z+r+HALF)/GS),0,GN-1);for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++)fn(j*GN+i,-HALF+i*GS,-HALF+j*GS)}
function flattenAt(x,z,rad,minH=0.9){let s=0,n=0;forVerts(x,z,rad,(k,vx,vz)=>{if(Math.hypot(vx-x,vz-z)<=rad){s+=H[k];n++}});const avg=Math.max(n?s/n:getH(x,z),minH);
 forVerts(x,z,rad+3,(k,vx,vz)=>{const d=Math.hypot(vx-x,vz-z);if(d<rad+3)H[k]=lerp(H[k],avg,smooth(rad+3,rad,d))});dirtyAt(x,z,rad+6)}
function forCells(x,z,r,fn){const i0=clamp(Math.floor((x-r+HALF)/GS),0,GN-2),i1=clamp(Math.floor((x+r+HALF)/GS),0,GN-2),j0=clamp(Math.floor((z-r+HALF)/GS),0,GN-2),j1=clamp(Math.floor((z+r+HALF)/GS),0,GN-2);for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++)if(fn(j*GN+i)===false)return false;return true}
function markOcc(x,z,r,val){forCells(x,z,r,k=>{OCC[k]=val});dirtyAt(x,z,r+2)}
function occFree(x,z,r){return forCells(x,z,r,k=>!(OCC[k]||FARM.has(k)))}
function clearTrees(x,z,rad){let n=0;for(const ch of chunksNear(x,z,rad+1)){let hit=false;for(const t of ch.trees)if((t.alive||t.stump>0)&&Math.abs(t.x-x)<rad+0.5&&Math.abs(t.z-z)<rad+0.5){if(t.alive){n+=3;tOcc(t,-1)}t.alive=false;t.stump=0;hit=true}
 for(const r of ch.rocks)if(r.alive&&Math.abs(r.x-x)<rad&&Math.abs(r.z-z)<rad){r.alive=false;r.dead=0.01;hit=true}
 if(hit){ch.trees=ch.trees.filter(t=>t.alive||t.stump>0);ch.dirty=true;ch.mod=true}}return n}
function dirtyCell(k){chunkAt(cellX(k),cellZ(k)).dirty=true}
function till(k,owner){FARM.set(k,{crop:null,g:0,owner,res:0});chunkAt(cellX(k),cellZ(k)).farms.add(k);dirtyCell(k)}
function untill(k){FARM.delete(k);chunkAt(cellX(k),cellZ(k)).farms.delete(k);dirtyCell(k)}
function treeNear(x,z,r){for(const ch of chunksNear(x,z,r))for(const t of ch.trees)if((t.alive||t.stump>0)&&Math.abs(t.x-x)<r&&Math.abs(t.z-z)<r)return t;return null}
function findTree(x,z,rad){let best=null,bd=1e9;for(const ch of chunksNear(x,z,rad))for(const t of ch.trees){if(!t.alive||t.g<1||reserved(t))continue;const d=Math.abs(t.x-x)+Math.abs(t.z-z);if(d<bd&&d<rad*1.3){bd=d;best=t}}return best}
function findRock(x,z,rad){let best=null,bd=1e9;for(const ch of chunksNear(x,z,rad))for(const r of ch.rocks){if(!r.alive||reserved(r))continue;const d=Math.abs(r.x-x)+Math.abs(r.z-z);if(d<bd&&d<rad*1.3){bd=d;best=r}}return best}
const fallers=[];
function fellTree(t,anim){t.alive=false;t.stump=0.01;tOcc(t,-1);sfx('treecrack',t.x,getH(t.x,t.z)+2,t.z,{ref:14,max:90});const ch=chunkAt(t.x,t.z);ch.dirty=true;ch.mod=true;
 if(ch.lod===1&&fallers.length<12){const s=t.s,g=new THREE.Group();const V=TG[t.t][treeVar(t)],lf=leafAmt(t),a=new THREE.Mesh(V[0],matC(TRUNKC[t.t]));g.add(a);if(lf>0.14)g.add(new THREE.Mesh(V[lf>0.6?1:2],matC(crownCol(t).getHex())));g.position.set(t.x,getH(t.x,t.z),t.z);g.scale.set(s,s*treeTall(t),s);g.rotation.y=t.ry;world.add(g);let fx=t.x-player.x,fz=t.z-player.z,fd=Math.hypot(fx,fz);if(fd>9||fd<0.01){const an=R()*TAU;fx=Math.cos(an);fz=Math.sin(an);fd=1}fallers.push({g,t:0,dx:fx/fd,dz:fz/fd,s,leaf:crownCol(t).getHex()})}
 else sfx('treeslam',t.x,getH(t.x,t.z)+0.5,t.z,{ref:16,max:110,delay:2.35})}
function mineRock(r){r.alive=false;r.dead=0.01;sfx('rockbreak',r.x,getH(r.x,r.z)+0.5,r.z,{ref:10});const c=chunkAt(r.x,r.z);c.dirty=true;c.mod=true}

// ================= BUILDINGS =================
const BLABEL={shop:'shop',bridge:'bridge',dock:'dock',house:'house',market:'market',hall:'town hall',tower:'watchtower',keep:'castle keep',fire:'campfire',stand:'fish stand'};
function buildCost(v,type){const t=v.tier;if(type==='house')return t===0?{wood:18,stone:4}:t<3?{wood:14,stone:10}:t<5?{wood:14,stone:18,[t===3?'bronze':'iron']:3}:{wood:12,stone:20,steel:2};
 return type==='market'?{wood:30,stone:8}:type==='hall'?{wood:40,stone:30}:type==='tower'?{wood:24,stone:12}:type==='keep'?{wood:60,stone:140,iron:20}:{wood:10}}
const costStr=c=>Object.keys(c).map(k=>c[k]+' '+(GNAME[k]||k).toLowerCase()).join(', ');
const canPay=(v,c)=>Object.keys(c).every(k=>(v.stock[k]||0)>=c[k]);
function pay(v,c){for(const k in c)v.stock[k]-=c[k]}
function addBuilding(v,type,x,z,ry,prog,tier){const rad=BRAD[type];if(type==='stand')flattenAt(x,z,1.8);else if(type!=='fire')flattenAt(x,z,rad+0.4);
 const wood=clearTrees(x,z,rad+1);if(v)v.stock.wood+=wood;
 const b={type,x,z,y:getH(x,z),ry,prog,tier:tier==null?(v?v.tier:0):tier,v:v?v.id:-1,rad,cap:type==='house'?3:0,cost:null,funded:prog>=1,work:type==='keep'?70:type==='hall'?30:type==='house'?16:12,ch:null};
 markOcc(x,z,rad+0.6,type==='fire'?3:1);if(v&&type!=='fire')villagePath(v,x,z,ry,rad);const ch=chunkAt(x,z);ch.builds.push(b);b.ch=ch;ch.dirty=true;
 if(v){v.builds.push(b);if(prog<1){b.cost=buildCost(v,type);v.sites.push(b)}}return b}
function villagePath(v,x,z,ry,rad){const sx=x+Math.sin(ry)*(rad+1.2),sz=z+Math.cos(ry)*(rad+1.2),L=Math.hypot(v.x-sx,v.z-sz);if(L<1)return;
 for(let t=0;t<=L;t+=1){const px=sx+(v.x-sx)*t/L,pz=sz+(v.z-sz)*t/L,k=cellK(px,pz);if(!OCC[k]&&!FARM.has(k)){OCC[k]=3;if(TOCC[k])clearTrees(px,pz,1)}}dirtyAt((sx+v.x)/2,(sz+v.z)/2,L/2+4)}
function removeBuilding(b){if(b.type==='bridge'||b.type==='dock')unregisterBridge(b);const ch=b.ch;ch.builds.splice(ch.builds.indexOf(b),1);ch.dirty=true;markOcc(b.x,b.z,b.rad+0.6,0);if(b.v>=0){const v=villages[b.v];v.builds=v.builds.filter(o=>o!==b);v.sites=v.sites.filter(o=>o!==b)}}
function findBuildSpot(v,type){const rad=BRAD[type];for(let t=0;t<90;t++){const ring=8+rad+Math.sqrt(v.builds.length)*4.2+R()*10+t*0.2,a=R()*TAU,x=v.x+Math.cos(a)*ring,z=v.z+Math.sin(a)*ring;
 if(Math.hypot(x,z)>520)continue;const h=getH(x,z);if(h<0.9||h>30)continue;let mn=1e9,mx=-1e9;for(const[dx,dz]of[[-1,-1],[1,-1],[-1,1],[1,1],[0,0]]){const hh=getH(x+dx*rad,z+dz*rad);mn=Math.min(mn,hh);mx=Math.max(mx,hh)}
 if(mn<0.6||mx-mn>3.2)continue;if(!occFree(x,z,rad+1.2))continue;if(villages.some(o=>o!==v&&Math.hypot(o.x-x,o.z-z)<45))continue;if(stand.b&&Math.hypot(stand.b.x-x,stand.b.z-z)<rad+4)continue;
 return{x,z,ry:Math.atan2(v.x-x,v.z-z)}}return null}
function findFarmCell(v){for(const f of v.fields)if(f.kind!=='pasture')for(const k of f.cells)if(!FARM.has(k)&&OCC[k]===6&&!TOCC[k])return k;return -1}
const FENCE=new Map();
const fieldTarget=v=>Math.min(10+v.people.length*2,90);
function tryCreateField(v,kind){const pas=kind==='pasture',w=pas?ri(6,8):ri(4,6),h=pas?ri(5,7):ri(3,5);for(let t=0;t<60;t++){const ring=16+Math.sqrt(v.builds.length)*4+R()*20+t*0.3,a=R()*TAU,cx=v.x+Math.cos(a)*ring,cz=v.z+Math.sin(a)*ring;
 const i0=Math.floor((cx+HALF)/GS)-((w+2)>>1),j0=Math.floor((cz+HALF)/GS)-((h+2)>>1);if(i0<2||j0<2||i0+w+4>=GN-2||j0+h+4>=GN-2)continue;
 let ok=true,mn=1e9,mx=-1e9;for(let j=0;j<h+2&&ok;j++)for(let i=0;i<w+2;i++){const k=(j0+j)*GN+i0+i;if(OCC[k]||FARM.has(k)||H[k]<0.8){ok=false;break}mn=Math.min(mn,H[k]);mx=Math.max(mx,H[k])}
 if(!ok||mx-mn>2.6)continue;if(villages.some(o=>Math.hypot(o.x-cx,o.z-cz)<14))continue;if(stand.b&&Math.hypot(stand.b.x-cx,stand.b.z-cz)<7)continue;
 const f={i0,j0,w,h,cells:[],fence:[],gate:-1,built:0,kind:pas?'pasture':'field'},fi=v.fields.length;
 for(let j=0;j<h+2;j++)for(let i=0;i<w+2;i++){const k=(j0+j)*GN+i0+i;if(i===0||j===0||i===w+1||j===h+1){f.fence.push(k);OCC[k]=4}else{f.cells.push(k);OCC[k]=6}}
 const fx=-HALF+(i0+(w+2)/2)*GS,fz=-HALF+(j0+(h+2)/2)*GS,dx=v.x-fx,dz=v.z-fz;
 f.gate=Math.abs(dx)>Math.abs(dz)?(j0+((h+2)>>1))*GN+i0+(dx>0?w+1:0):(j0+(dz>0?h+1:0))*GN+i0+((w+2)>>1);
 for(const k of f.fence){FENCE.set(k,{v:v.id,f:fi,gate:k===f.gate,built:false,res:0});chunkAt(cellX(k),cellZ(k)).fences.add(k)}
 v.stock.wood+=clearTrees(fx,fz,Math.max(w,h)+2);v.fields.push(f);dirtyAt(fx,fz,Math.max(w,h)*2+6);
 log(v.name+' marked out a new '+(pas?'pasture for livestock':'field')+'. Builders need '+Math.ceil(f.fence.length/2)+' wood to fence it.',v);if(pas)for(const a of animals)if(a.v===v.id)a.pen=f;return f}return null}
function fenceJob(v){for(const f of v.fields)if(f.built<f.fence.length)for(const k of f.fence){const e=FENCE.get(k);if(e&&!e.built&&!(e.res>totalT))return k}return -1}
function findFishSpot(x,z){for(let r=4;r<48;r+=2)for(let a=0;a<24;a++){const ang=a/24*TAU,px=x+Math.cos(ang)*r,pz=z+Math.sin(ang)*r;if(waterType(px,pz)>0){const lx=x+Math.cos(ang)*(r-3),lz=z+Math.sin(ang)*(r-3);if(getH(lx,lz)>0.2)return{x:lx,z:lz,wx:px,wz:pz}}}return null}
function findSite(cx,cz,opt){opt=opt||{};let best=null,bs=-1e9;const L=lakes.filter(l=>!l.pool);
 for(let t=0;t<260;t++){let x,z;if(R()<0.65){const l=pick(L),a=R()*TAU,d=l.r+rr(9,18);x=l.x+Math.cos(a)*d;z=l.z+Math.sin(a)*d}
  else{const rv=pick(rivers),i=ri(2,rv.pts.length-3),p=rv.pts[i],q=rv.pts[i+1],dx=q[0]-p[0],dz=q[1]-p[1],Ln=Math.hypot(dx,dz),s=R()<0.5?1:-1,o=rv.w+rr(9,15);x=p[0]-dz/Ln*o*s;z=p[1]+dx/Ln*o*s}
  if(Math.hypot(x,z)>470)continue;const wl=wsAt(x,z),h=getH(x,z)-wl;if(h<0.9||h>7)continue;let mn=1e9,mx=-1e9;for(let a=0;a<8;a++){const xx=x+Math.cos(a)*6,zz=z+Math.sin(a)*6,hh=getH(xx,zz);mn=Math.min(mn,hh-wsAt(xx,zz));mx=Math.max(mx,hh)}if(mn<0.5)continue;mn=getH(x,z);
  if(villages.some(v=>Math.hypot(v.x-x,v.z-z)<(opt.minV||150)))continue;if(opt.avoid&&Math.hypot(opt.avoid.x-x,opt.avoid.z-z)<opt.avoidR)continue;const dc=Math.hypot(cx-x,cz-z);if(opt.maxD&&dc>opt.maxD)continue;
  const sc=-(mx-mn)*2-dc/150+R()*0.5;if(sc>bs){bs=sc;best={x,z}}}return best}

// ================= VILLAGES =================
function newVillageObj(id,name,x,z){return{id,name,x,z,stock:{meat:0,leather:0,wool:0,wood:24,stone:8,crops:30,fish:6,copper:0,tin:0,bronze:0,iron:0,coal:0,steel:0,gold:0,gems:0,essence:0},gold:60,tier:0,mastery:0,tp:0,people:[],builds:[],sites:[],plots:[],fields:[],happy:0.62,elder:null,pending:0,log:[],tMig:rr(40,90),tLeave:0,tJob:0,tSlow:0,tDis:300,fishSpot:null,lastElect:-1,mods:null,starving:false,homeless:0,title:'Village',quarry:null,rel:{},al:[],lord:-1,mil:-1,milPts:0,war:null,battle:-1,peaceT:400,tax:0.1,wage:3,lastDay:-1,bridgeB:null,dockB:null,boat:null,herd:null,lastVote:null,lastPlan:null,colonyT:0,joinT:0}}
function foundVillage(x,z,founders,opt){opt=opt||{};
 const v=newVillageObj(villages.length,vname(),x,z);
 villages.push(v);recalcMods(v);
 clearTrees(x,z,14);markOcc(x,z,5,3);addBuilding(v,'fire',x,z,0,1,0);v.fishSpot=findFishSpot(x,z);
 for(let i=0;i<(opt.houses||2);i++){const s=findBuildSpot(v,'house');if(s)addBuilding(v,'house',s.x,s.z,s.ry,1,0)}
 if(opt.market){const s=findBuildSpot(v,'market');if(s)addBuilding(v,'market',s.x,s.z,s.ry,1,0)}
 if(opt.lord!=null&&villages[opt.lord]){v.lord=opt.lord;v.gold+=100;v.stock.wood+=30}
 for(const f of founders){f.v=v.id;f.st='idle';f.t=rr(0.5,2);v.people.push(f)}
 assignJobs(v);log('Settlers founded '+v.name+' by the water'+(v.lord>=0?' under '+villages[v.lord].name+'.':'.'),v);return v}
// nobody shares a name: reputation and requests are tied to the person
function freshName(m){const L=m?NAMES_M:NAMES_F;for(let t=0;t<40;t++){const nm=pick(L);if(!npcs.some(p=>!p.gone&&p.name===nm))return nm}const nm=pick(L);for(const s of['of the Lake','the Younger','of the Hill','the Elder','of the Shore','the Quiet']){if(!npcs.some(p=>!p.gone&&p.name===nm+' '+s))return nm+' '+s}return nm}
function makePerson(vid,x,z){const m=R()<0.5;return{id:nid++,v:vid,name:freshName(m),fem:!m,x,z,y:getH(x,z),job:'idle',st:'idle',t:rr(0.5,3),tx:x,tz:z,act:'',at:0,tgt:null,k:-1,carry:null,cn:0,loot:null,walk:0,ry:R()*TAU,hp:30,shirt:pick(SHIRTS),hair:pick(HAIRS),skin:pick(SKINS),gone:false,speed:rr(2.6,3.3),say:'',sayT:0,elder:false,side:R()<0.5?1:-1,best:1e9,stuck:0,hidden:false,atk:0,wallet:rr(5,20),pers:ri(0,TRAITS.length-1),tw:[0,0,0,0,0].map(()=>rr(-0.3,0.3)),soldier:false,maxhp:30,shopOwn:false}}
const housing=v=>v.builds.reduce((s,b)=>s+(b.type==='house'&&b.prog>=1?b.cap:0),0);
const vacancy=v=>housing(v)-v.people.length;
function spawnMigrants(v,k){for(let i=0;i<k;i++){const a=R()*TAU,x=clamp(v.x+Math.cos(a)*110,-520,520),z=clamp(v.z+Math.sin(a)*110,-520,520);const p=makePerson(v.id,x,z);npcs.push(p);v.people.push(p);go(p,v.x+rr(-4,4),v.z+rr(-4,4),'rest',1)}
 log(k+(k>1?' newcomers are':' newcomer is')+' walking to '+v.name+'.',v);assignJobs(v)}
function removeFromVillage(p,v){if(!v)return;v.people=v.people.filter(q=>q!==p);if(p.shopOwn){const b=v.builds.find(b=>b.type==='shop'&&b.owner===p.id);const h=v.people.filter(q=>!q.shopOwn&&!q.soldier)[0];if(b&&h){b.owner=h.id;h.shopOwn=true;h.wallet+=p.wallet*0.5}p.shopOwn=false}for(const a of animals)if(a.v===v.id&&!v.people.length)a.v=-1;if(p.elder){p.elder=false;v.elder=null;recalcMods(v);log(v.name+' has lost its leader '+p.name+'.',v)}}
function leave(p,v,why){removeFromVillage(p,v);release(p);p.v=-1;p.carry=null;p.loot=null;const a=R()*TAU;go(p,clamp(p.x+Math.cos(a)*130,-520,520),clamp(p.z+Math.sin(a)*130,-520,520),'vanish',0);if(why)log(p.name+' left '+v.name+why,v)}
function killNPC(p,why){const v=villages[p.v];removeFromVillage(p,v);release(p);p.gone=true;if(v)log(p.name+' of '+v.name+(why==='battle'?' fell in battle.':' was killed by a forest shade.'),v)}
function titleOf(v){const P=realmPop(v);return P>=80?'Kingdom':P>=40?'City':P>=16?'Town':'Village'}
function rulerTitle(v,fem){const t=titleOf(v);return t==='Kingdom'?(fem?'Queen':'King'):t==='City'?(fem?'Lady':'Lord'):t==='Town'?'Mayor':'Elder'}
function need(v,g){const P=v.people.length;return g==='wood'?30+P*3:g==='stone'?20+P*3:g==='crops'?P*6:g==='fish'?P*4:g==='essence'?5:(g==='copper'||g==='tin')?(v.tier>=1&&v.tier<4?25:8):(g==='iron'||g==='coal')?(v.tier>=3?30:6):10}
function price(v,g){return BASEP[g]*clamp(Math.sqrt((need(v,g)+5)/((v.stock[g]||0)+5)),0.5,2.6)*T(v).price}
const reserveOf=(v,g)=>g==='wood'?30:g==='stone'?20:g==='crops'?v.people.length*4:g==='fish'?v.people.length*2:5;
function assignJobs(v){const all=v.people.filter(p=>!p.gone),P=all.length;if(!P)return;const m=T(v);for(const p of all)if(p.shopOwn&&v.builds.some(b=>b.type==='shop'&&b.owner===p.id&&b.prog>=1))p.job='shop';const ppl=all.filter(p=>!p.soldier&&p.job!=='shop');
 const want={build:v.sites.length||fenceJob(v)>=0?Math.max(1,Math.round(P*0.22)):0,farm:SEASON===3?0:Math.max(1,Math.round(P*0.24)),fish:v.fishSpot?Math.max(P>=3?1:0,Math.round(P*0.12)):0,guard:0,trade:P>=8&&villages.length>1?Math.max(1,Math.round(P*0.05*m.trade)):0,stone:Math.max(P>=3?1:0,Math.round(P*0.18)),smith:v.tier>=1&&P>=8?Math.max(1,Math.round(P*0.05)):0};
 const slots=[];for(const j of['build','farm','fish','guard','trade','stone','smith'])for(let i=0;i<want[j];i++)slots.push(j);
 ppl.sort((a,b)=>a.id-b.id).forEach((p,i)=>{p.job=slots[i]||'wood'})}
function has(v,type,done){return v.builds.some(b=>b.type===type&&(!done||b.prog>=1))}
function villageTick(v,dt){// the village is a fixed place now: no economy, building or elections, only fresh requests each morning
 {const dn=dayNum();if(v._day!==dn){v._day=dn;requestsDaily(v)}villagersTick(v,dt);return}
 const P=v.people.length;if(!P)return;const m=T(v);
 let eat=P*dt/240;const c=Math.min(eat,v.stock.crops);v.stock.crops-=c;eat-=c;const f=Math.min(eat,v.stock.fish);v.stock.fish-=f;eat-=f;v.starving=eat>1e-4;
 v.homeless=Math.max(0,P-housing(v));const food=v.stock.crops+v.stock.fish;
 const tgt=0.55+(food>P*4?0.12:food<P?-0.12:0)+(v.starving?-0.4:0)+(v.homeless>0?-0.12:0)+m.happy+Math.min(v.tier,5)*0.02+(has(v,'market',1)?0.04:0)+(has(v,'hall',1)?0.04:0);
 v.happy=lerp(v.happy,clamp(tgt,0,1),Math.min(1,dt*0.012));
 v.gold+=P*dt*0.004*m.tax;
 v.tp+=P*dt*0.012*m.sci*(has(v,'hall',1)?1.3:1);
 const nt=nextTierReq(v);if(v.tp>=nt.tp&&canPay(v,nt.cost)){pay(v,nt.cost);if(v.tier<5){v.tier++;log(v.name+' entered the '+TIERS[v.tier].n+' Age — better tools and houses.',v)}else{v.mastery++;log(v.name+' reached '+tierName(v)+' mastery.',v)}recalcMods(v)}
 if(v.tier>=3){const q=Math.min(v.stock.copper,v.stock.tin,dt*0.01*P);if(q>0){v.stock.copper-=q;v.stock.tin-=q;v.stock.bronze+=q}}
 if(v.tier>=5){const q=Math.min(v.stock.iron,v.stock.coal,dt*0.008*P);if(q>0){v.stock.iron-=q;v.stock.coal-=q;v.stock.steel+=q}}
 v.tMig-=dt;if(v.tMig<=0){v.tMig=rr(80,140)/m.growth;
  if(v.happy>0.5&&!v.starving&&v.pending===0){const vac=vacancy(v);
   if(vac>=1)spawnMigrants(v,Math.min(vac,ri(1,3)));
   else if(v.sites.filter(s=>s.type==='house').length<1+Math.floor(v.tier/2)){const s=findBuildSpot(v,'house');if(s){const b=addBuilding(v,'house',s.x,s.z,s.ry,0);v.pending=ri(1,3);log('A family of '+v.pending+' wants to move to '+v.name+'. Villagers are gathering '+costStr(b.cost)+' for their new house.',v);assignJobs(v)}}}}
 if(v.happy<0.3&&P>2){v.tLeave+=dt;if(v.tLeave>110){v.tLeave=0;const p=pick(v.people.filter(p=>!p.elder));if(p)leave(p,v,' — life there got too hard.')}}else v.tLeave=Math.max(0,v.tLeave-dt);
 if(P>=8&&!v.elder)elect(v);
 const tt=titleOf(v);if(tt!==v.title){const up=['Village','Town','City','Kingdom'].indexOf(tt)>['Village','Town','City','Kingdom'].indexOf(v.title);v.title=tt;log(v.name+(up?' has grown into a '+tt+'!':' has shrunk to a '+tt+'.'),v)}
 v.tSlow-=dt;if(v.tSlow<=0){v.tSlow=20;
  const want=(t,cond)=>{if(cond&&!has(v,t)){const s=findBuildSpot(v,t);if(s){const b=addBuilding(v,t,s.x,s.z,s.ry,0);log(v.name+' started building a '+BLABEL[t]+' ('+costStr(b.cost)+').',v);assignJobs(v)}}};
  want('market',P>=5);want('hall',P>=8&&v.elder);want('keep',P>=80);
  if(v.tier>=1&&P>=10&&v.builds.filter(b=>b.type==='tower').length<1+Math.floor(P/20)&&!v.sites.some(s=>s.type==='tower')){const s=findBuildSpot(v,'tower');if(s){addBuilding(v,'tower',s.x,s.z,s.ry,0);assignJobs(v)}}
  const old=v.builds.find(b=>b.type==='house'&&b.prog>=1&&b.tier<v.tier);if(old){const uc={wood:6,stone:8};if(canPay(v,uc)){pay(v,uc);old.tier=v.tier;old.ch.dirty=true}}
  v.plots=v.plots.filter(k=>FARM.has(k));
  if(SEASON!==3&&v.fields.reduce((s,f)=>s+(f.kind==='pasture'?0:f.cells.length),0)<fieldTarget(v)&&!v.fields.some(f=>f.built<f.fence.length*0.6)&&v.fields.length<14)tryCreateField(v)}
 if(m.disaster>0){v.tDis-=dt;if(v.tDis<=0){v.tDis=rr(300,500);if(R()<0.5){const hs=v.builds.filter(b=>b.type==='house'&&b.prog>=1);if(hs.length>2){removeBuilding(pick(hs));log('A fire destroyed a house in '+v.name+'! '+v.elder.name+"'s gamble went wrong.",v)}}else{v.gold+=120;v.stock.iron+=10;log(v.name+' struck it rich on one of '+v.elder.name+"'s gambles.",v)}}}
 v.tJob-=dt;if(v.tJob<=0){v.tJob=6;assignJobs(v)}
 societyTick(v,dt)}
function completeSite(s,v){s.prog=1;s.funded=true;v.sites=v.sites.filter(o=>o!==s);s.ch.dirty=true;if(s.type==='bridge'||s.type==='dock'){infraDone(s,v);assignJobs(v);return}if(s.type==='shop'){const o=npcById(s.owner);if(o){o.job='shop';log(o.name+' opened a '+SHOPK[s.kind].n.toLowerCase()+' in '+v.name+'.',v)}assignJobs(v);return}
 if(s.type==='house'&&v.pending>0){spawnMigrants(v,v.pending);v.pending=0}else if(s.type!=='house')log(v.name+' finished its '+BLABEL[s.type]+'.',v);assignJobs(v)}

// ================= NPC BEHAVIOUR =================
function go(n,x,z,act,t){n.tx=x;n.tz=z;n.act=act;n.at=t;n.st='go';n.best=1e9;n.stuck=0;n.path=null;n.pi=0;n.retry=0;if(!n.pq){n.pq=true;pathQ.push(n)}}
function release(n){if(n.tgt&&n.tgt.res)n.tgt.res=0;n.tgt=null}
function stepToward(n,dt,sp){const dx=n.tx-n.x,dz=n.tz-n.z,d=Math.hypot(dx,dz);if(d<0.05)return d;let a=Math.atan2(dx,dz);const tw=waterType(n.tx,n.tz)>0;
 for(const off of[0,0.7,-0.7,1.4,-1.4,2.1,-2.1]){const b=a+off*n.side;if(tw&&off===0)break;{const lx=n.x+Math.sin(b)*2.2,lz=n.z+Math.cos(b)*2.2;if(getH(lx,lz)>wsAt(lx,lz)-0.35&&!tooSteep(n.x,n.z,Math.sin(b),Math.cos(b))){a=b;break}}}
 if(tooSteep(n.x,n.z,Math.sin(a),Math.cos(a)))return d;
 const s=Math.min(sp*dt,d);n.x+=Math.sin(a)*s;n.z+=Math.cos(a)*s;n.ry=a;n.walk+=s*2.4;return d}
function wander(n,v,r){go(n,v.x+rr(-r,r),v.z+rr(-r,r),'rest',rr(2,6))}
function nearestEnemy(x,z,r){let b=null,bd=r;for(const e of enemies){if(e.dying||e.burn)continue;const d=Math.hypot(e.x-x,e.z-z);if(d<bd){bd=d;b=e}}return b}
function nearestNPC(x,z,r){let b=null,bd=r;for(const n of npcs){if(n.hidden||n.gone||n.v<0)continue;const d=Math.hypot(n.x-x,n.z-z);if(d<bd){bd=d;b=n}}return b}
function npcUpdate(n,dt){if(n.sayT>0)n.sayT-=dt;const v=n.v>=0?villages[n.v]:null;
 if(n.st==='home'||n.st==='away'){n.hidden=true;n.t-=dt;
  if(n.st==='home'&&(!(isNight()||shelter())||!v||v.battle>=0)){n.hidden=false;n.st='idle';n.t=rr(0,4);if(v){n.x=n.hx!=null?n.hx:v.x+rr(-5,5);n.z=n.hz!=null?n.hz:v.z+rr(-5,5)}}
  if(n.st==='away'&&n.t<=0){n.hidden=false;n.st='idle';n.t=0.2;if(v)expeditionLoot(n,v)}return}
 n.hidden=false;
 if(n.st==='boat')return;
 if(fightTick(n,v,dt)){n.y=npcGround(n);return}
 if(v&&(n.job==='guard'||n.hp<30)){const e=nearestEnemy(n.x,n.z,n.job==='guard'?24:6);if(e){if(n.job!=='guard'){n.tx=n.x*2-e.x;n.tz=n.z*2-e.z;stepToward(n,dt,n.speed*1.3);n.y=Math.max(getH(n.x,n.z),wsAt(n.x,n.z)-0.7);return}
   n.tx=e.x;n.tz=e.z;const d=Math.hypot(e.x-n.x,e.z-n.z);if(d>1.6)stepToward(n,dt,n.speed*1.25);else{n.atk-=dt;if(n.atk<=0){n.atk=0.9;hurtEnemy(e,5+v.tier*2,n.x,n.z,false)}}n.y=Math.max(getH(n.x,n.z),wsAt(n.x,n.z)-0.7);return}}
 if(n.st==='go'){const d=moveAlong(n,dt,n.speed*(waterType(n.x,n.z)?0.5:1));if(d<1.4){n.st='act';n.t=n.at}else if(d<n.best-0.5){n.best=d;n.stuck=0}else if(!n.pq){n.stuck+=dt;if(n.stuck>10){if(n.retry<1&&n.path){n.retry++;n.stuck=0;n.path=false}else{n.st='idle';n.t=1;release(n);if(n.act==='vanish'||n.act==='settle'){n.st='act';n.t=0}}}}}
 else if(n.st==='act'){n.t-=dt;if(n.spot)spotTick(n,dt);if(n.t<=0)finish(n,v)}
 else if(n.st==='idle'){n.t-=dt;if(n.t<=0)think(n,v)}
 n.y=npcGround(n)}
function npcGround(n){const k=cellK(n.x,n.z);if(BRIDGE.has(k))return BRIDGE.get(k);if(n.role)for(const[ox,oz]of[[1.05,0],[-1.05,0],[0,1.05],[0,-1.05]])if(BRIDGE.has(cellK(n.x+ox,n.z+oz)))return VF;return Math.max(getH(n.x,n.z),wsAt(n.x,n.z)-0.7)}
function think(n,v){if(v)return villagerThink(n,v);if(!v){if(n.settle&&!n.settle.done){go(n,n.settle.x,n.settle.z,'settle',0.5);return}go(n,n.x+rr(-60,60),n.z+rr(-60,60),'vanish',0);return}
 if(n.soldier){const w=v.war;if(!w){n.soldier=false;n.job='idle'}else{const b=villages[w.target];if(w.state==='muster')return wander(n,v,8);if(b)return go(n,b.x+rr(-10,10),b.z+rr(-10,10),'rest',0.5)}}
 if(n.carry){go(n,v.x+rr(-3,3),v.z+rr(-3,3),'deposit',0.6);return}
 if(!isNight()&&n.wallet>25&&R()<0.05){const s=pickShop(v,n);if(s)return goShop(n,s)}
 if((isNight()||shelter())&&n.job!=='guard'){go(n,v.x+rr(-4,4),v.z+rr(-4,4),'home',0.2);return}
 switch(n.job){case'wood':return jWood(n,v);case'stone':return jStone(n,v);case'farm':return jFarm(n,v);case'build':return jBuild(n,v);case'fish':return jFish(n,v);case'guard':return jGuard(n,v);case'trade':return jTrade(n,v);case'shop':return jShop(n,v);case'smith':return jSmith(n,v);default:return wander(n,v,10)}}
function jShop(n,v){const b=v.builds.find(b=>b.type==='shop'&&b.owner===n.id&&b.prog>=1);if(!b)return wander(n,v,10);go(n,b.x+Math.sin(b.ry)*(b.rad+0.4),b.z+Math.cos(b.ry)*(b.rad+0.4),'tend',rr(15,30))}
function jSmith(n,v){const b=v.builds.find(b=>b.type==='shop'&&b.kind==='smith'&&b.prog>=1)||v.builds.find(b=>b.type==='fire');go(n,b.x+rr(-2,2),b.z+rr(-2,2)+2,'forge',rr(10,20))}
function finish(n,v){const a=n.act;n.st='idle';n.t=rr(0.3,1.5);if(n.spot){n.spot.busy=0;n.spot=null;n.near=false}
 switch(a){
 case'home':n.st='home';return;
 case'vanish':n.gone=true;return;
 case'settle':if(n.settle&&!n.settle.done){n.settle.done=true;foundVillage(n.settle.x,n.settle.z,n.grp.filter(p=>!p.gone),{lord:n.settle.lord})}n.settle=null;return;
 case'deposit':if(v&&n.carry&&n.carry!=='coin'&&n.carry!=='loot'&&v.gold>0){const pay=Math.min(v.gold*0.02,n.cn*(BASEP[n.carry]||2)*0.25);v.gold-=pay;n.wallet=(n.wallet||0)+pay}if(v&&n.carry){if(n.carry==='coin')v.gold+=n.cn;else if(n.carry==='loot'){for(const[k,q]of n.loot||[])v.stock[k]=(v.stock[k]||0)+q}else v.stock[n.carry]=(v.stock[n.carry]||0)+n.cn}n.carry=null;n.cn=0;n.loot=null;return;
 case'chop':{const t=n.tgt;release(n);if(t&&t.alive&&v){fellTree(t);n.carry='wood';n.cn=Math.round((3+v.tier)*T(v).gather)}return}
 case'mine':{const r=n.tgt;release(n);if(r&&r.alive&&v){mineRock(r);n.carry=r.kind;n.cn=Math.max(1,Math.round((r.kind==='stone'?3+v.tier:2)*T(v).gather))}return}
 case'exped':n.st='away';n.t=rr(40,70);return;
 case'quarry':if(v&&v.quarry){const q=v.quarry;forVerts(q.x,q.z,2.4,(k,vx,vz)=>{const dd=Math.hypot(vx-q.x,vz-q.z);if(dd<2.4)H[k]=Math.max(1.05,H[k]-0.16*(1-dd/2.4))});dirtyAt(q.x,q.z,4);n.carry='stone';n.cn=Math.round((3+v.tier)*T(v).gather)}return;
 case'fence':{const e=FENCE.get(n.k);if(v&&e&&!e.built&&v.stock.wood>=0.5){v.stock.wood-=0.5;e.built=true;const f=v.fields[e.f];if(f){f.built++;if(f.built>=f.fence.length)log(v.name+' finished fencing a field, with a gate facing the village.',v)}dirtyCell(n.k)}return}
 case'till':{const k=n.k;if(v&&k>=0&&!FARM.has(k)&&(OCC[k]===6||!OCC[k])){till(k,v.id);v.plots.push(k);const pl=FARM.get(k),cr=seasonCrop(v);if(cr){pl.crop=cr;pl.g=0}}return}
 case'plant':{const pl=FARM.get(n.k);if(pl&&!pl.crop){const cr=seasonCrop(v);if(cr){pl.crop=cr;pl.g=0;dirtyCell(n.k)}}if(pl)pl.res=0;return}
 case'harvest':{const pl=FARM.get(n.k);if(pl&&pl.crop&&pl.g>=1){n.carry='crops';n.cn=Math.round(CROPS[pl.crop].yield*T(v).gather);pl.crop=null;pl.g=0;dirtyCell(n.k)}if(pl)pl.res=0;return}
 case'fish':n.carry='fish';n.cn=ri(1,3);return;
 case'build':{const s=n.tgt;if(v&&s&&s.prog<1&&s.funded&&v.sites.includes(s)){const old=Math.floor(s.prog*4);s.prog+=2/s.work*T(v).gather*(1+v.tier*0.08);if(s.prog>=1){completeSite(s,v);n.tgt=null}else{if(Math.floor(s.prog*4)!==old)s.ch.dirty=true;n.st='act';n.t=2;n.act='build'}}else n.tgt=null;return}
 case'trade':tradeArrive(n,v);return;
 case'buyshop':buyAtShop(n,v);return;
 case'board':if(v&&v.boat&&!v.boat.user){if(n.trip){const t=n.trip;n.trip=null;boatTrade(n,v,t)}else boatFish(n,v)}return;
 case'shop':shopVisit(n,v);return}}
function seasonCrop(v){const l=SEASON_CROPS[SEASON];return l.length?l[(v.id+Math.floor(totalT/300))%l.length]:null}
function jWood(n,v){const t=findTree(v.x,v.z,80);if(!t)return wander(n,v,12);t.res=totalT+60;n.tgt=t;go(n,t.x,t.z,'chop',rr(5,7)/(1+v.tier*0.25))}
function jStone(n,v){const r=findRock(v.x,v.z,60);if(r){r.res=totalT+60;n.tgt=r;go(n,r.x,r.z,'mine',rr(6,8)/(1+v.tier*0.25));return}
 if(v.tier<1||R()<0.6){if(!v.quarry||getH(v.quarry.x,v.quarry.z)<1.4){const s=findBuildSpot(v,'tower');v.quarry=s?{x:s.x,z:s.z}:null;if(s)markOcc(s.x,s.z,2.4,2)}
  if(v.quarry)return go(n,v.quarry.x+rr(-1.5,1.5),v.quarry.z+rr(-1.5,1.5),'quarry',rr(7,9)/(1+v.tier*0.25))}
 let best=caves[0],bd=1e9;for(const c of caves){const d=Math.hypot(c.x-v.x,c.z-v.z);if(d<bd){bd=d;best=c}}go(n,best.x*0.985,best.z*0.985,'exped',0.5)}
function expeditionLoot(n,v){const g=T(v).gather,l=[['stone',10]];if(v.tier>=1)l.push(['copper',ri(1,3)],['tin',ri(0,2)]);if(v.tier>=3)l.push(['iron',ri(1,3)],['coal',ri(1,3)]);if(R()<0.1)l.push(['gold',1]);if(R()<0.05)l.push(['gems',1]);n.loot=l.map(([k,q])=>[k,Math.round(q*g)]);n.carry='loot'}
function jFarm(n,v){if(SEASON===3)return jWood(n,v);
 for(const k of v.plots){const pl=FARM.get(k);if(pl&&pl.crop&&pl.g>=1&&!reserved(pl)){pl.res=totalT+40;n.k=k;return go(n,cellX(k),cellZ(k),'harvest',2)}}
 for(const k of v.plots){const pl=FARM.get(k);if(pl&&!pl.crop&&!reserved(pl)){pl.res=totalT+40;n.k=k;return go(n,cellX(k),cellZ(k),'plant',2)}}
 {const k=findFarmCell(v);if(k>=0){n.k=k;return go(n,cellX(k),cellZ(k),'till',2.5)}}wander(n,v,18)}
function jBuild(n,v){const s=v.sites.find(s=>s.funded)||v.sites.find(s=>canPay(v,s.cost))||v.sites[0];if(!s){const k=fenceJob(v);if(k>=0){if(v.stock.wood<1)return jWood(n,v);FENCE.get(k).res=totalT+40;n.k=k;return go(n,cellX(k),cellZ(k),'fence',2.5)}return R()<0.5?jWood(n,v):jStone(n,v)}
 if(!s.funded){if(canPay(v,s.cost)){pay(v,s.cost);s.funded=true}else{const miss=Object.keys(s.cost).find(k=>(v.stock[k]||0)<s.cost[k]);return miss==='wood'?jWood(n,v):jStone(n,v)}}
 n.tgt=s;if(s.type==='bridge'||s.type==='dock'){const e=(R()<0.5?-1:1)*(s.len/2+1.2),c=Math.cos(s.ry),sn=Math.sin(s.ry);return s.type==='bridge'?go(n,s.x+e*c,s.z-e*sn,'build',2):go(n,s.x-sn*0+Math.sin(s.ry)*(-s.len/2-1),s.z+Math.cos(s.ry)*(-s.len/2-1),'build',2)}const a=R()*TAU;go(n,s.x+Math.cos(a)*(s.rad+0.6),s.z+Math.sin(a)*(s.rad+0.6),'build',2)}
function jFish(n,v){const s=v.fishSpot;if(!s)return jWood(n,v);if(v.boat&&!v.boat.user&&R()<0.6)return go(n,v.boat.land.x,v.boat.land.z,'board',0.5);go(n,s.x+rr(-1.5,1.5),s.z+rr(-1.5,1.5),'fish',rr(14,26))}
function jGuard(n,v){if(isNight()){const a=R()*TAU;go(n,v.x+Math.cos(a)*15,v.z+Math.sin(a)*15,'patrol',2)}else wander(n,v,14)}
function jTrade(n,v){const others=villages.filter(o=>o!==v&&o.people.length&&Math.hypot(o.x-v.x,o.z-v.z)<700);if(!others.length)return jWood(n,v);
 let best=null,bs=0;for(const o of others)for(const g of TRADEG){const q=Math.min(12,Math.floor((v.stock[g]||0)-reserveOf(v,g)));if(q<3)continue;const gain=(price(o,g)-price(v,g))*q;if(gain>bs){bs=gain;best=[o,g,q]}}
 if(!best)return wander(n,v,10);const[o,g,q]=best;v.stock[g]-=q;n.carry=g;n.cn=q;n.tv=o.id;
 if(v.boat&&!v.boat.user&&o.boat){const r=waterRoute(v.boat.home,o.boat.home);if(r&&Math.hypot(o.x-v.x,o.z-v.z)>120){n.trip={o:o.id,r};return go(n,v.boat.land.x,v.boat.land.z,'board',0.5)}}
 go(n,o.x+rr(-3,3),o.z+rr(-3,3),'trade',1.5)}
function boatTrade(n,v,t){const o=villages[t.o],bt=v.boat;if(!o){n.st='idle';return}boatRide(n,v,t.r,()=>{n.tv=o.id;tradeArrive(n,v);addRel(v,o,3);bt.wait=4;bt.after=()=>{bt.path=t.r.slice().reverse();bt.pi=0;bt.after=()=>{bt.user=null;n.st='idle';n.t=0.3;n.x=bt.land.x;n.z=bt.land.z}}})}
function tradeArrive(n,v){const o=villages[n.tv];if(o&&n.carry&&n.carry!=='coin'&&o.people.length){const g=n.carry,pay=Math.min(Math.max(o.gold,0),n.cn*price(o,g));o.gold-=pay;o.stock[g]=(o.stock[g]||0)+n.cn;n.say='Sold '+n.cn+' '+GNAME[g].toLowerCase()+' in '+o.name;n.sayT=4;n.carry='coin';n.cn=pay;if(v)addRel(v,o,3)}}

// ================= ENEMIES =================
function spawnEnemy(){for(let t=0;t<14;t++){const a=R()*TAU,d=rr(45,110),x=player.x+Math.cos(a)*d,z=player.z+Math.sin(a)*d,r=Math.hypot(x,z);const bi=biomeAt(x,z);if(bi===0?forestD(x,z)<(r>450?0.35:0.72):(bi>=3&&R()<0.5))continue;const h=getH(x,z);if(h<wsAt(x,z)+0.8||r>600)continue;if(villages.some(v=>Math.hypot(v.x-x,v.z-z)<90))continue;
 const tr=tierAt(x,z),E=ETIER[tr],V=BVAR[bi];enemies.push({x,z,y:h,tier:tr,bi,hp:Math.round(E.hp*V.hp),max:Math.round(E.hp*V.hp),dmg:Math.round(E.dmg*V.dmg),sp:E.sp*V.sp,t:0,tx:x,tz:z,ry:0,walk:0,atk:0,home:{x,z},hit:0,dying:0,burn:0,kx:0,kz:0});return}}
function hurtEnemy(e,dmg,fx,fz,byPlayer){if(e.dying||e.burn)return;e.hp-=dmg;e.hit=0.25;const dx=e.x-fx,dz=e.z-fz,d=Math.hypot(dx,dz)||1;e.kx=dx/d*9;e.kz=dz/d*9;
 if(e.hp<=0){e.dying=0.01;sfx('shadeDie',e.x,e.y+1,e.z);if(byPlayer){questKill(e);const k=(e.tier||0)+1;spawnDrop('essence',k,e.x,e.y+1,e.z);if((e.tier||0)>=3&&R()<0.4)spawnDrop('gems',1,e.x,e.y+1,e.z);floatText(e.x,e.y+1.5,e.z,BVAR[e.bi||0].pre+ETIER[e.tier||0].n+' defeated','g')}}}
function enemyUpdate(e,dt){if(e.dying){e.dying+=dt;if(e.dying>0.8)e.gone=true;return}if(!isNight()&&!e.burn)e.burn=0.01;if(e.burn){e.burn+=dt;if(e.burn>2)e.gone=true;return}
 e.atk-=dt;e.hit=Math.max(0,e.hit-dt);let tx=null,tz=0,tg=null;const pd=inCave||player.dead?1e9:Math.hypot(player.x-e.x,player.z-e.z);
 if(pd<30){tx=player.x;tz=player.z;tg='p'}else{const n=nearestNPC(e.x,e.z,18);if(n){tx=n.x;tz=n.z;tg=n}}
 if(tx===null){e.t-=dt;if(e.t<=0){e.t=rr(3,7);e.tx=e.home.x+rr(-25,25);e.tz=e.home.z+rr(-25,25)}tx=e.tx;tz=e.tz}
 const dx=tx-e.x,dz=tz-e.z,d=Math.hypot(dx,dz);
 if(tg&&d<1.8){e.ry=Math.atan2(dx,dz);if(e.atk<=0){e.atk=1.1;if(tg==='p')hurtPlayer(e.dmg||9);else{tg.hp-=e.dmg||9;tg.say='Help!';tg.sayT=2;if(tg.hp<=0)killNPC(tg)}}}
 else if(d>0.3&&!tooSteep(e.x,e.z,dx/d,dz/d)){const sp=tg?(e.sp||5.2):2;e.x+=dx/d*sp*dt;e.z+=dz/d*sp*dt;e.ry=Math.atan2(dx,dz);e.walk+=dt*sp*2.5}
 if(e.kx||e.kz){e.x+=e.kx*dt;e.z+=e.kz*dt;e.kx*=0.88;e.kz*=0.88;if(Math.abs(e.kx)<0.05){e.kx=0;e.kz=0}}
 e.y=Math.max(getH(e.x,e.z),wsAt(e.x,e.z)-0.8)}

// ================= WORLD TICKS =================
let natureAcc=0,settleT=200;
function natureTick(dt){
 for(const ch of chunks){let dirty=false,remove=false;
  for(const t of ch.trees){if(!t.alive){if(t.stump>0){t.stump+=dt;if(t.stump>300){t.stump=0;remove=true;dirty=true;seedSpread(ch)}}}
   else if(t.g<1){const o=Math.floor(t.g*4);t.g=Math.min(1,t.g+dt/600);if(Math.floor(t.g*4)!==o)dirty=true}}
  if(remove)ch.trees=ch.trees.filter(t=>t.alive||t.stump>0);
  if(ch.trees.length<ch.cap*0.6&&ch.trees.length&&R()<0.02)seedSpread(ch);
  for(const r of ch.rocks)if(!r.alive){r.dead+=dt;if(r.dead>900){const x=ch.x0+R()*CS,z=ch.z0+R()*CS;if(getH(x,z)>0.8&&occFree(x,z,1.5)){r.x=x;r.z=z;r.alive=true;r.dead=0;r.hp=r.kind==='stone'?4:6;dirty=true}}}
  if(dirty){ch.dirty=true;ch.mod=true}}
 if(SEASON!==3)for(const[k,pl]of FARM){if(!pl.crop||pl.g>=1)continue;const C=CROPS[pl.crop],o=Math.floor(pl.g*4);pl.g=Math.min(1,pl.g+dt/C.grow*(C.seasons.includes(SEASON)?1:0.35)*(pl.owner==='p'?1+Math.max(0,bestTool('hoe'))*0.12:1)*(weather.cur.rain>0.2?1.4:1));if(Math.floor(pl.g*4)!==o)dirtyCell(k)}}
// realistic regrowth: a new sapling sprouts near a living tree, never inside houses, farms, roads or water
function seedSpread(ch){const live=ch.trees.filter(t=>t.alive&&t.g>=1);if(!live.length)return;const p=pick(live),a=R()*TAU,d=rr(3,9),x=p.x+Math.cos(a)*d,z=p.z+Math.sin(a)*d;
 if(Math.abs(x)>HALF-2||Math.abs(z)>HALF-2)return;const tc=chunkAt(x,z);if(tc.trees.length>=tc.cap)return;
 if(villages.some(v=>Math.hypot(v.x-x,v.z-z)<14))return;if(stand.b&&Math.hypot(stand.b.x-x,stand.b.z-z)<5)return;if(!canTree(x,z,true))return;
 if(!forCells(x,z,3,k=>!(OCC[k]||FARM.has(k))))return;const nt=newTree(x,z,p.t,rr(0.8,1.25),0.12);tc.trees.push(nt);tOcc(nt,1);tc.dirty=true;tc.mod=true}
function spawnSettlers(){const a=R()*TAU,sx=Math.cos(a)*515,sz=Math.sin(a)*515,site=findSite(sx*0.55,sz*0.55,{maxD:420});if(!site)return;const grp=[];site.done=false;
 for(let i=0;i<3;i++){const p=makePerson(-1,sx+rr(-3,3),sz+rr(-3,3));p.settle=site;go(p,site.x+rr(-2,2),site.z+rr(-2,2),'settle',0.5);grp.push(p);npcs.push(p)}grp.forEach(p=>p.grp=grp);log('A group of settlers is searching for land by the water.')}
function worldTick(dt){for(const v of villages)villageTick(v,dt);
 natureAcc+=dt;if(natureAcc>=4){natureTick(natureAcc);natureAcc=0}
 // (no night creatures any more: Hollowbrook is a peaceful island)
 settleT-=dt;if(settleT<=0){settleT=rr(420,640);if(villages.length<1)spawnSettlers()}
 standTick(dt);diplomacyTick(dt);warTick(dt);questsTick();firesTick(dt);animalsTick(dt);
 for(let i=npcs.length-1;i>=0;i--)if(npcs[i].gone)npcs.splice(i,1);
 for(let i=enemies.length-1;i>=0;i--)if(enemies[i].gone)enemies.splice(i,1)}

// ================= PATHFINDING (A* on the 2 m terrain grid) =================
const pathQ=[];
const pG=new Float32Array(GN*GN),pPar=new Int32Array(GN*GN),pSt=new Uint32Array(GN*GN),pCl=new Uint32Array(GN*GN);let pStamp=0;
const hK=new Int32Array(1<<18),hP=new Float32Array(1<<18);let hN=0;
function hPush(k,p){if(hN>=hK.length)return;let i=hN++;while(i>0){const q=(i-1)>>1;if(hP[q]<=p)break;hK[i]=hK[q];hP[i]=hP[q];i=q}hK[i]=k;hP[i]=p}
function hPop(){const top=hK[0],k=hK[--hN],p=hP[hN];let i=0;for(;;){let c=i*2+1;if(c>=hN)break;if(c+1<hN&&hP[c+1]<hP[c])c++;if(hP[c]>=p)break;hK[i]=hK[c];hP[i]=hP[c];i=c}hK[i]=k;hP[i]=p;return top}
function navCost(k){if(BRIDGE.has(k))return 0.8;const a=H[k],b=H[k+1],c=H[k+GN],d=H[k+GN+1],mx=Math.max(a,b,c,d),mn=Math.min(a,b,c,d),av=(a+b+c+d)*0.25,dep=Math.max(WS[k],WS[k+1],WS[k+GN],WS[k+GN+1])-av;
 if(mx-mn>2.8||dep>1.9)return -1;const o=OCC[k];if(o===1||o===7)return -1;if(o===4){const f=FENCE.get(k);if(f&&f.built&&!f.gate)return -1}if(TOCC[k])return -1;
 let cst=1+(mx-mn)*0.5;if(dep>0.1)cst+=6;if(o===3)cst*=0.75;return cst}
const NB=[[1,0,1],[-1,0,1],[0,1,1],[0,-1,1],[1,1,1.4142],[1,-1,1.4142],[-1,1,1.4142],[-1,-1,1.4142]];
function findPath(sx,sz,tx,tz){const s=cellK(sx,sz),g=cellK(tx,tz);if(s===g)return[[tx,tz]];pStamp++;hN=0;const gi=g%GN,gj=(g/GN)|0;
 pG[s]=0;pSt[s]=pStamp;pPar[s]=-1;hPush(s,0);let exp=0,found=-1;
 while(hN){const k=hPop();if(pCl[k]===pStamp)continue;pCl[k]=pStamp;const ki=k%GN,kj=(k/GN)|0;
  if(Math.abs(ki-gi)<=1&&Math.abs(kj-gj)<=1){found=k;break}if(++exp>25000)break;
  for(const[di,dj,w]of NB){const ni=ki+di,nj=kj+dj;if(ni<0||nj<0||ni>GN-2||nj>GN-2)continue;const nk=nj*GN+ni;if(pCl[nk]===pStamp)continue;
   const c=navCost(nk);if(c<0)continue;if(w>1&&(navCost(kj*GN+ni)<0||navCost(nj*GN+ki)<0))continue;
   const ng=pG[k]+c*w;if(pSt[nk]!==pStamp||ng<pG[nk]){pSt[nk]=pStamp;pG[nk]=ng;pPar[nk]=k;const dx=Math.abs(ni-gi),dz=Math.abs(nj-gj);hPush(nk,ng+(dx+dz-0.586*Math.min(dx,dz))*1.15)}}}
 if(found<0)return null;const cells=[];for(let k=found;k!==-1;k=pPar[k])cells.push(k);cells.reverse();
 const pts=[];let a=0;while(a<cells.length-1){let b=Math.min(cells.length-1,a+30);while(b>a+1&&!navLine(cells[a],cells[b]))b--;pts.push([cellX(cells[b]),cellZ(cells[b])]);a=b}
 pts.push([tx,tz]);return pts}
function navLine(a,b){const ax=cellX(a),az=cellZ(a),bx=cellX(b),bz=cellZ(b),d=Math.hypot(bx-ax,bz-az),n=Math.ceil(d/0.9);for(let i=1;i<n;i++){const c=navCost(cellK(ax+(bx-ax)*i/n,az+(bz-az)*i/n));if(c<0||c>2.6)return false}return true}
function pathTick(){let b=8;while(b>0&&pathQ.length){const n=pathQ.shift();if(!n.pq)continue;n.pq=false;if(n.gone||n.st!=='go')continue;b--;const d=Math.hypot(n.tx-n.x,n.tz-n.z);if(n.role){// villagers never leave the boards: path from the nearest boarded cell, and give up rather than wade
   const s=deckSnap(n.x,n.z),t=deckSnap(n.tx,n.tz);if(!s||!t){vGiveUp(n);continue}const p=d<2.2?[[n.tx,n.tz]]:findPath(s[0],s[1],t[0],t[1]);if(!p){vGiveUp(n);continue}if(d>=2.2)p.push([n.tx,n.tz]);n.path=p;n.pi=0;continue}
  n.path=d<4?false:(findPath(n.x,n.z,n.tx,n.tz)||false);n.pi=0}}
function deckSnap(x,z){if(BRIDGE.has(cellK(x,z)))return[x,z];for(const r of[1.1,2.1])for(const[ox,oz]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){const k=cellK(x+ox*r,z+oz*r);if(BRIDGE.has(k))return[cellX(k),cellZ(k)]}return null}
function vGiveUp(n){if(n.spot){n.spot.busy=0;n.spot=null}n.mate=null;n.st='idle';n.t=rr(1,3);if(!deckSnap(n.x,n.z)&&n.hx!=null){n.x=n.hx;n.z=n.hz}}
function moveAlong(n,dt,sp){if(n.pq)return Math.hypot(n.tx-n.x,n.tz-n.z);if(!n.path)return stepToward(n,dt,sp);
 let wp=n.path[n.pi],dx=wp[0]-n.x,dz=wp[1]-n.z,d=Math.hypot(dx,dz);while(d<0.6&&n.pi<n.path.length-1){n.pi++;wp=n.path[n.pi];dx=wp[0]-n.x;dz=wp[1]-n.z;d=Math.hypot(dx,dz)}
 if(d>0.01){const s=Math.min(sp*dt,d);n.x+=dx/d*s;n.z+=dz/d*s;n.ry=Math.atan2(dx,dz);n.walk+=s*2.4}return Math.hypot(n.tx-n.x,n.tz-n.z)}

// ================= WEATHER =================
const WXT={clear:{n:'Clear',rain:0,snow:0,fog:0,cloud:0.12,dark:0,wind:0.3,thunder:0},cloudy:{n:'Cloudy',rain:0,snow:0,fog:0.05,cloud:0.75,dark:0.12,wind:0.5,thunder:0},
 lightRain:{n:'Light rain',rain:0.3,snow:0,fog:0.12,cloud:0.85,dark:0.22,wind:0.5,thunder:0},rain:{n:'Rain',rain:0.65,snow:0,fog:0.2,cloud:0.95,dark:0.35,wind:0.8,thunder:0},
 heavyRain:{n:'Heavy rain',rain:1,snow:0,fog:0.3,cloud:1,dark:0.5,wind:1.1,thunder:0.3},storm:{n:'Thunderstorm',rain:1,snow:0,fog:0.25,cloud:1,dark:0.6,wind:1.3,thunder:1},
 fog:{n:'Fog',rain:0,snow:0,fog:1,cloud:0.5,dark:0.12,wind:0.08,thunder:0},lightSnow:{n:'Light snow',rain:0,snow:0.35,fog:0.15,cloud:0.8,dark:0.15,wind:0.35,thunder:0},
 snow:{n:'Snow',rain:0,snow:0.7,fog:0.3,cloud:0.95,dark:0.25,wind:0.6,thunder:0},blizzard:{n:'Blizzard',rain:0,snow:1,fog:0.85,cloud:1,dark:0.45,wind:1.8,thunder:0}};
const WXW=[{clear:3,cloudy:2,lightRain:2.5,rain:1.6,heavyRain:0.7,fog:1.3},{clear:5,cloudy:1.5,lightRain:0.8,rain:0.5,storm:0.9,fog:0.3},{clear:2,cloudy:2.5,lightRain:2,rain:2,heavyRain:0.8,fog:2},{clear:2,cloudy:2,lightSnow:2.5,snow:1.8,blizzard:0.7,fog:1.2}];
const WXMSG={clear:'The sky clears.',cloudy:'Clouds roll in.',lightRain:'A light rain begins to fall.',rain:'It starts to rain.',heavyRain:'Heavy rain pours down.',storm:'A thunderstorm rolls in.',fog:'A thick fog settles over the land.',lightSnow:'Light snow begins to fall.',snow:'Snow falls steadily.',blizzard:'A blizzard sweeps in! Find shelter.'};
const weather={id:'clear',t:300,cur:Object.assign({},WXT.clear)};
function pickWeather(){const w=WXW[SEASON];let tot=0;for(const k in w)tot+=w[k];let q=R()*tot;for(const k in w){q-=w[k];if(q<=0)return k}return 'clear'}
const shelter=()=>weather.id==='blizzard'||weather.id==='storm';
function weatherTick(dt){weather.t-=dt;if(weather.t<=0||!(weather.id in WXW[SEASON])){const n=pickWeather();weather.t=rr(240,600);if(n!==weather.id){weather.id=n;log(WXMSG[n])}}
 // weather changes slowly: clouds build over a few minutes, and rain, snow and thunder only start once the sky has filled in
 const tg=WXT[weather.id],c=weather.cur,f=Math.min(1,dt/110),fc=Math.min(1,dt/(tg.cloud>c.cloud?150:200));for(const k in c)if(typeof c[k]==='number')c[k]=lerp(c[k],tg[k],k==='cloud'?fc:f);
 const ready=smooth(Math.max(0.3,tg.cloud-0.35),Math.max(0.35,tg.cloud-0.05),c.cloud);for(const k of['rain','snow','thunder','dark'])if(tg[k]>0)c[k]=Math.min(c[k],tg[k]*(k==='dark'?Math.max(ready,c.cloud*0.6):ready))}

// ================= SAVE / LOAD =================
const SAVE_V=19;// requests and standing were added without changing the save format: older saves just start with none
function serialize(){const r1=x=>Math.round(x*10)/10,r2=x=>Math.round(x*100)/100,r3=x=>Math.round(x*1000)/1000;
 const Hd=[];for(let k=0;k<H.length;k++)if(H[k]!==H0[k])Hd.push(k,r3(H[k]));
 const Wd=[];for(let k=0;k<WT.length;k++)if(WT[k]!==WT0[k])Wd.push(k,WT[k]);const Wl=[];for(let i=0;i<Wd.length;i+=2)Wl.push(r3(WS[Wd[i]]));
 const Od=[];for(let k=0;k<OCC.length;k++)if(OCC[k])Od.push(k,OCC[k]);
 const farm=[];for(const[k,p]of FARM)farm.push([k,p.crop,r2(p.g),p.owner]);
 const fence=[];for(const[k,e]of FENCE)fence.push([k,e.v,e.f,e.gate?1:0,e.built?1:0]);
 const ch=[];for(const c of chunks)if(c.mod){const tr=[];for(const t of c.trees)tr.push(r1(t.x),r1(t.z),t.t,r2(t.s),r2(t.g),t.alive?1:0,Math.round(t.stump),r2(t.ry));const rk=[];for(const r of c.rocks)rk.push(r1(r.x),r1(r.z),r.kind,r2(r.s),r.alive?1:0,Math.round(r.dead),r2(r.ry));ch.push([c.id,tr,rk])}
 const builds=[];for(const c of chunks)for(const b of c.builds)builds.push([b.type,r2(b.x),r2(b.z),r2(b.y),r2(b.ry),r3(b.prog),b.tier,b.v,b.cap,b.cost,b.funded?1:0,b.work,0,b.kind||null,b.owner||null,b.len||null]);
 const vs=villages.map(v=>({id:v.id,name:v.name,x:v.x,z:v.z,stock:v.stock,gold:v.gold,tier:v.tier,mastery:v.mastery,tp:v.tp,people:v.people.map(p=>p.id),plots:v.plots,happy:v.happy,pending:v.pending,log:v.log,tMig:v.tMig,tLeave:v.tLeave,tSlow:v.tSlow,tDis:v.tDis,fishSpot:v.fishSpot,lastElect:v.lastElect,title:v.title,quarry:v.quarry,fields:v.fields,rel:v.rel,al:v.al,lord:v.lord,mil:v.mil,milPts:v.milPts,war:v.war,battle:v.battle,peaceT:v.peaceT,lastDay:v.lastDay,lastVote:v.lastVote,reqs:v.reqs||[],lastPlan:v.lastPlan,colonyT:v.colonyT,joinT:v.joinT,
  elder:v.elder?{id:v.elder.id,name:v.elder.name,fem:v.elder.fem,tr:TRAITS.indexOf(v.elder.trait),g:GOALS.indexOf(v.elder.goal),since:v.elder.since}:null}));
 const ns=npcs.filter(n=>!n.gone&&n.v>=0).map(n=>({id:n.id,v:n.v,name:n.name,rep:Math.round((n.rep||0)*10)/10,hx:n.hx,hz:n.hz,role:n.role,fem:n.fem,x:r2(n.x),z:r2(n.z),job:n.job,shirt:n.shirt,hair:n.hair,skin:n.skin,speed:n.speed,hp:n.hp,elder:n.elder,side:n.side,carry:n.carry==='coin'?null:n.carry,cn:n.cn,loot:n.loot,wallet:Math.round(n.wallet||0),pers:n.pers,tw:n.tw,soldier:n.soldier,shopOwn:n.shopOwn,maxhp:n.maxhp}));
 const cuts=[];for(const c of chunks)if(c.cut&&c.cut.size)cuts.push([c.id,[...c.cut]]);
 const pcs=[];for(const c of chunks)for(const p of c.pieces||[])pcs.push([p.t,r2(p.x),r2(p.y),r2(p.z),r2(p.ry),p.d?JSON.parse(JSON.stringify(p.d)):null,p===stand.b?1:0]);if(player.boat)pcs.push(['boat',r2(player.boat.x),r2(wsAt(player.boat.x,player.boat.z)-0.14),r2(player.boat.z),r2(player.boat.ry),null,0]);
 const ans=animals.filter(a=>a.v>=0).map(a=>[a.sp,r1(a.x),r1(a.z),a.v,a.pen?villages[a.v].fields.indexOf(a.pen):-1]);
 const P=player,ret=inCave&&P.ret;
 const pl={x:ret?ret.x:P.x,z:ret?ret.z:P.z,yaw:P.yaw,pitch:P.pitch,hp:Math.max(P.hp,20),food:P.food,water:P.water,gold:P.gold,inv:P.inv,armor:P.armor,rep:P.rep||{},qDone:P.qDone||0,flog:P.flog||{},perks:P.perks||{},gifts:P.gifts||{},boatLv:P.boatLv||0,qid,sel:P.sel,seedSel:P.seedSel,spawn:P.spawn};
 return{v:SAVE_V,at:Date.now(),totalT,nid,settleT,usedV:[...usedV],weather:{id:weather.id,t:weather.t},Hd,Wd,Wl,Od,farm,fence,ch,builds,vs,ns,pl,pcs,ans,cuts,stand:{stock:stand.stock,price:stand.price,recent:stand.recent},caves:caves.map(c=>({rocks:c.rocks,t:c.t}))}}
function applySave(S){totalT=S.totalT;nid=S.nid;settleT=S.settleT;for(const n of S.usedV)usedV.add(n);weather.id=S.weather.id;weather.t=S.weather.t;Object.assign(weather.cur,WXT[weather.id]);SEASON=seasonOf(totalT);
 for(let i=0;i<S.Hd.length;i+=2)H[S.Hd[i]]=S.Hd[i+1];for(let i=0;i<S.Wd.length;i+=2)WT[S.Wd[i]]=S.Wd[i+1];if(S.Wl)for(let i=0;i<S.Wl.length;i++)WS[S.Wd[i*2]]=S.Wl[i];waterDirty=true;if(S.Wd.length)computeShore();OCC.fill(0);for(let i=0;i<S.Od.length;i+=2)OCC[S.Od[i]]=S.Od[i+1];
 FARM.clear();FENCE.clear();for(const c of chunks){c.farms.clear();c.fences.clear();c.builds=[]}
 for(const[k,crop,g,owner]of S.farm){FARM.set(k,{crop,g,owner,res:0});chunkAt(cellX(k),cellZ(k)).farms.add(k)}
 for(const[k,v,f,gate,built]of S.fence){FENCE.set(k,{v,f,gate:!!gate,built:!!built,res:0});chunkAt(cellX(k),cellZ(k)).fences.add(k)}
 for(const[id,tr,rk]of S.ch){const c=chunks[id];c.trees=[];for(let i=0;i<tr.length;i+=8)c.trees.push({x:tr[i],z:tr[i+1],t:tr[i+2],s:tr[i+3],g:tr[i+4],alive:!!tr[i+5],stump:tr[i+6],ry:tr[i+7],hp:5,res:0});
  c.rocks=[];for(let i=0;i<rk.length;i+=7)c.rocks.push({x:rk[i],z:rk[i+1],kind:rk[i+2],s:rk[i+3],alive:!!rk[i+4],dead:rk[i+5],ry:rk[i+6],hp:rk[i+2]==='stone'?4:6,res:0});c.mod=true}
 TOCC.fill(0);for(const c of chunks)for(const t of c.trees)if(t.alive)tOcc(t,1);
 villages.length=0;for(const d of S.vs){const v=Object.assign(newVillageObj(d.id,d.name,d.x,d.z),d);v.people=[];v.builds=[];v.sites=[];v.mods=null;
  v.elder=d.elder?{id:d.elder.id,name:d.elder.name,fem:d.elder.fem,trait:TRAITS[d.elder.tr]||TRAITS[0],goal:GOALS[d.elder.g]||GOALS[0],since:d.elder.since}:null;villages.push(v)}
 BRIDGE.clear();for(const a of S.builds){const[type,x,z,y,ry,prog,tier,vid,cap,cost,funded,work,isStand,kind,owner,len]=a;const b={type,x,z,y,ry,prog,tier,v:vid,rad:BRAD[type],cap,cost,funded:!!funded,work,ch:chunkAt(x,z)};if(kind)b.kind=kind;if(owner)b.owner=owner;if(len)b.len=len;b.ch.builds.push(b);
  if(vid>=0&&villages[vid]){const v=villages[vid];v.builds.push(b);if(prog<1)v.sites.push(b);else if(type==='bridge'||type==='dock')infraDone(b,v)}}
 for(const c of chunks)c.pieces=[];activeFires.clear();stand.b=null;for(const[t,x,y,z,ry,dd,isSt]of S.pcs||[]){if(!PIECES[t])continue;const p=addPiece(t,x,y,z,ry);if(dd)p.d=dd;if(isSt)stand.b=p}
 for(const c of chunks){c.cut=null;c.dhp=null}for(const[id,list]of S.cuts||[])if(chunks[id])chunks[id].cut=new Set(list);
 animals.length=0;for(const[sp,x,z,vid,pi]of S.ans||[]){if(!SPECIES[sp])continue;const v=villages[vid];animals.push(makeAnimal(sp,x,z,vid,v&&pi>=0?v.fields[pi]:null))}
 npcs.length=0;enemies.length=0;for(const d of S.ns){const n=Object.assign(makePerson(d.v,d.x,d.z),d);n.spot=null;n.near=false;n.st='idle';n.t=rr(0.2,2);n.y=getH(n.x,n.z);npcs.push(n);const v=villages[n.v];if(v)v.people.push(n)}
 for(const v of villages)recalcMods(v);
 Object.assign(player,S.pl);if(!player.armor)player.armor={helm:null,chest:null,legs:null,boots:null};if(S.pl.qid)qid=S.pl.qid;delete player.qid;if(!player.rep)player.rep={};player.y=getH(player.x,player.z);player.ret=null;player.dead=false;
 stand.stock=S.stand.stock||{};stand.price=S.stand.price||{};stand.recent=S.stand.recent||{};stand.customers=0;
 S.caves.forEach((c,i)=>{if(caves[i]){caves[i].rocks=c.rocks;caves[i].t=c.t}});
 for(const c of chunks){chunkBounds(c);c.dirty=true}
 villageDecks();player.boat=null;player.sit=null}
const store={db:null,uid:null};let storeReady=null;
function initStore(){if(storeReady)return storeReady;storeReady=(async()=>{try{if(window.claude&&claude.use){const db=await claude.use('db');if(db){const u=await claude.use('user');const id=u?await u.id():null;if(id){store.db=db;store.uid=id}}}}catch(e){}})();return storeReady}
function toB64(buf){const a=new Uint8Array(buf);let s='';for(let i=0;i<a.length;i+=0x8000)s+=String.fromCharCode.apply(null,a.subarray(i,i+0x8000));return btoa(s)}
async function packSave(obj){const s=JSON.stringify(obj);try{if(window.CompressionStream){const buf=await new Response(new Blob([s]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer();return'g:'+toB64(buf)}}catch(e){}return'j:'+s}
async function unpackSave(str){if(str.startsWith('g:')){const bin=atob(str.slice(2)),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);const txt=await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).text();return JSON.parse(txt)}return JSON.parse(str.slice(2))}
let saving=false;
async function saveGame(){if(saving||!running)return false;saving=true;try{const str=await packSave(serialize());const parts=[];for(let i=0;i<str.length;i+=150000)parts.push(str.slice(i,i+150000));
  if(store.db){const base='data/users/'+store.uid+'/';for(let i=0;i<parts.length;i++)await store.db.doc(base+'hbpart'+i).set({d:parts[i]});await store.db.doc(base+'hbsave').set({v:SAVE_V,n:parts.length,at:Date.now(),day:dayNum()});return true}
  localStorage.setItem('hollowbrook-save',str);return true}catch(e){console.warn('save failed',e);return false}finally{saving=false}}
async function readSave(){try{if(store.db){const base='data/users/'+store.uid+'/',m=await store.db.doc(base+'hbsave').get();if(m.exists){const md=m.data();if(md.v===SAVE_V){let s='';for(let i=0;i<md.n;i++){const p=await store.db.doc(base+'hbpart'+i).get();if(!p.exists)return null;s+=p.data().d}return s}}}}catch(e){}
 try{const s=localStorage.getItem('hollowbrook-save');if(s){const o=await unpackSave(s);if(o.v===SAVE_V)return s}}catch(e){}return null}
