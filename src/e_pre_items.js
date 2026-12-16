// ================= PLAYER DATA =================
const CY=-400;
const TOOLS=['rod','axe','pick','hoe','shovel','sword','seeds','stand'];
const TOOLN={rod:'Rod',axe:'Axe',pick:'Pickaxe',hoe:'Hoe',shovel:'Shovel',sword:'Sword',seeds:'Seeds',stand:'Stand'};
const TIERC=[0x9a6b3c,0x8a8f96,0xd07a45,0xc89a3a,0xb8bcc4,0xdde3ea],TIERN=['Wood','Stone','Copper','Bronze','Iron','Steel'];
const FISH=[
 {n:'Bluegill',w:'any',s:[0,1,2],t:'day',r:30,v:6,sz:[12,22],d:0.8},{n:'Perch',w:'lake',s:[0,1,2,3],t:'any',r:25,v:8,sz:[15,30],d:0.9},
 {n:'River Trout',w:'river',s:[0,1,2],t:'day',r:22,v:12,sz:[20,45],d:1.1},{n:'Carp',w:'lake',s:[1,2],t:'any',r:18,v:10,sz:[30,70],d:1.2},
 {n:'Catfish',w:'any',s:[1,2],t:'night',r:14,v:16,sz:[35,90],d:1.3},{n:'Pike',w:'lake',s:[0,2,3],t:'any',r:10,v:22,sz:[45,100],d:1.5},
 {n:'Salmon',w:'river',s:[2],t:'any',r:14,v:24,sz:[50,90],d:1.5},{n:'Sunfish',w:'any',s:[1],t:'day',r:16,v:9,sz:[10,20],d:0.8},
 {n:'Eel',w:'river',s:[0,1,2],t:'night',r:9,v:20,sz:[40,110],d:1.4},{n:'Ice Cod',w:'any',s:[3],t:'any',r:22,v:18,sz:[30,60],d:1.2},
 {n:'Moonfin',w:'any',s:[0,1,2,3],t:'night',r:3,v:60,sz:[25,40],d:1.8},{n:'Golden Koi',w:'lake',s:[0,1],t:'day',r:2,v:90,sz:[30,55],d:1.9},
 {n:'Prism Tetra',w:'crystal',s:[0,1,2,3],t:'any',r:12,v:45,sz:[8,16],d:1.2},{n:'Frost Pike',w:'ice',s:[0,1,2,3],t:'any',r:12,v:50,sz:[40,80],d:1.6},{n:'Ember Koi',w:'ember',s:[0,1,2,3],t:'any',r:12,v:55,sz:[25,50],d:1.6},{n:'Moss Loach',w:'moss',s:[0,1,2,3],t:'any',r:14,v:40,sz:[15,30],d:1.2},{n:'Blind Cavefish',w:'drip',s:[0,1,2,3],t:'any',r:14,v:42,sz:[20,40],d:1.3},
 {n:'Glowfish',w:'cave',s:[0,1,2,3],t:'any',r:30,v:35,sz:[15,30],d:1.3},{n:'Crystal Eel',w:'cave',s:[0,1,2,3],t:'any',r:6,v:80,sz:[50,90],d:1.9}];
const FISHBY={};for(const f of FISH)FISHBY[f.n]=f;
const GOODC={wood:0x8b5a2b,stone:0x8d9096,crops:0xe8c860,fish:0x5aa0d8,copper:0xc27a4e,tin:0xb9c3cc,iron:0x9a6450,coal:0x34343a,gold:0xe9c34a,gems:0x9b6bff,loot:0x77726a,coin:0xe9c34a,bronze:0xc89a3a,steel:0xdde3ea};
const player={x:0,y:5,z:0,vy:0,yaw:0,pitch:0,hp:100,food:100,water:100,gold:25,ground:true,swim:false,dead:false,deadT:0,moving:false,bob:0,
 inv:{wood:0,stone:0,dirt:0,copper:0,tin:0,iron:0,coal:0,gold:0,gems:0,essence:0},crops:{wheat:0,carrot:0,potato:0,pumpkin:0},seeds:{wheat:4,carrot:4,potato:0,pumpkin:0},
 bucket:[],bucketCap:12,tools:{rod:0,axe:-1,pick:-1,hoe:-1,shovel:-1,sword:-1},hasStand:true,sel:0,seedSel:'wheat',cd:0,swing:0,swingT:0,spawn:{x:0,z:0},drinkCd:0,ret:null};
const stand={b:null,stock:{},price:{},recent:{},customers:0};

// ================= AUDIO / FX =================
let AC=null;
function sfx(k){try{if(!AC)AC=new(window.AudioContext||window.webkitAudioContext)();const o=AC.createOscillator(),g=AC.createGain(),t0=AC.currentTime;const P={chop:[180,0.08,'square'],hit:[120,0.12,'sawtooth'],bite:[880,0.18,'sine'],cast:[420,0.12,'triangle'],splash:[260,0.15,'sine'],coin:[1250,0.1,'square'],hurt:[90,0.22,'sawtooth'],catch:[660,0.25,'triangle'],thunder:[55,1.2,'sawtooth']}[k]||[300,0.1,'sine'];
 o.type=P[2];o.frequency.setValueAtTime(P[0],t0);o.frequency.exponentialRampToValueAtTime(P[0]*0.6,t0+P[1]);g.gain.setValueAtTime(0.05,t0);g.gain.exponentialRampToValueAtTime(0.001,t0+P[1]);o.connect(g);g.connect(AC.destination);o.start();o.stop(t0+P[1])}catch(e){}}
const toastEl=document.createElement('div');toastEl.className='hud';toastEl.style.cssText='left:50%;bottom:150px;transform:translateX(-50%);font-weight:600;background:#000b;padding:5px 12px;border-radius:5px;text-shadow:none;max-width:90vw;text-align:center;transition:opacity .4s;opacity:0';document.body.appendChild(toastEl);
let toastT=0;function toast(m){toastEl.textContent=m;toastEl.style.opacity=1;toastT=3}
const floats=[];function floatText(x,y,z,text,cls){floats.push({x,y,z,text,cls,t:2})}
const parts=[];const partG=G.box;
function chips(x,y,z,col,n){for(let i=0;i<n;i++){const m=new THREE.Mesh(partG,matC(col));m.scale.setScalar(rr(0.08,0.16));m.position.set(x,y,z);scene.add(m);parts.push({m,vx:rr(-2,2),vy:rr(2,4.5),vz:rr(-2,2),t:0.8})}}
function fxUpdate(dt){for(let i=parts.length-1;i>=0;i--){const p=parts[i];p.t-=dt;p.vy-=12*dt;p.m.position.x+=p.vx*dt;p.m.position.y+=p.vy*dt;p.m.position.z+=p.vz*dt;if(p.t<=0){scene.remove(p.m);parts.splice(i,1)}}
 for(let i=fallers.length-1;i>=0;i--){const f=fallers[i];f.t+=dt;const a=Math.min(Math.PI/2,f.t*f.t*1.6);f.g.rotation.set(Math.cos(f.ax)*a,f.g.rotation.y,Math.sin(f.ax)*a);if(f.t>2.2){world.remove(f.g);fallers.splice(i,1)}}
 for(let i=floats.length-1;i>=0;i--){const f=floats[i];f.t-=dt;f.y+=dt*0.6;if(f.t<=0)floats.splice(i,1)}
 if(toastT>0){toastT-=dt;if(toastT<=0)toastEl.style.opacity=0}}

// ================= CAVES (each one generated uniquely) =================
const CGN=60,CGS=2,CGH=60;
const CAVE_TH=[
 {n:'Crystal Grotto',floor:0x3d3a4c,wall:0x2b2440,ceil:0x1d1828,acc:[0xa77bff,0x5ee0e0],light:0xb994ff,bg:0x140f1f,water:0x3fb6d0,ores:{gems:3,gold:2,tin:1,copper:1},deco:'crystal'},
 {n:'Frozen Hollow',floor:0xb8d0e0,wall:0x7f9db5,ceil:0x5d7a91,acc:[0xe8fbff,0x9fd8ff],light:0xbfe6ff,bg:0x1c2a38,water:0x7fd0f0,ores:{tin:3,iron:2,gems:1,stone:1},deco:'ice'},
 {n:'Ember Depths',floor:0x40302a,wall:0x2c1c17,ceil:0x1c120e,acc:[0xff7a2a,0xffc04a],light:0xff9a4a,bg:0x1c0d08,water:0x3a8aa8,lava:true,ores:{iron:3,coal:3,gold:1},deco:'ember'},
 {n:'Mossy Cavern',floor:0x44503a,wall:0x2f3a2b,ceil:0x1f271d,acc:[0x9be37a,0xd6ff8a],light:0xa8f0a0,bg:0x0f170f,water:0x3fa88a,ores:{copper:3,tin:2,coal:1,stone:1},deco:'moss'},
 {n:'Sunken Lake',floor:0x3d434c,wall:0x2a3038,ceil:0x1a1f26,acc:[0x6fd8ff,0xffffff],light:0x8fd0ff,bg:0x0c1218,water:0x2f9fd0,bigLake:true,ores:{iron:2,copper:2,gold:1,coal:1},deco:'drip'}];
function assignCaveThemes(){const r=RNG(5151),perm=[0,1,2,3,4];for(let i=4;i>0;i--){const j=Math.floor(r()*(i+1)),t=perm[i];perm[i]=perm[j];perm[j]=t}perm.push(Math.floor(r()*5));caves.forEach((c,i)=>{c.theme=perm[i%6]})}
let curCave=null,cd=null;
function genCave(c){const th=CAVE_TH[c.theme],rnd=RNG(91000+c.id*7919),N=CGN,ex=N>>1,ez=N-6;let m,cnt=0,tries=0;
 do{m=new Uint8Array(N*N);for(let j=0;j<N;j++)for(let i=0;i<N;i++)m[j*N+i]=(i<2||j<2||i>N-3||j>N-3||rnd()<(th.bigLake?0.43:0.47))?1:0;
  for(let it=0;it<5;it++){const n2=new Uint8Array(N*N);for(let j=0;j<N;j++)for(let i=0;i<N;i++){if(i<2||j<2||i>N-3||j>N-3){n2[j*N+i]=1;continue}let w=0;for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++)w+=m[(j+dj)*N+i+di];n2[j*N+i]=w>=5?1:0}m=n2}
  for(let j=ez-4;j<=ez+2;j++)for(let i=ex-3;i<=ex+3;i++)m[j*N+i]=0;for(let j=ez-16;j<ez;j++)for(let i=ex-1;i<=ex+1;i++)m[j*N+i]=0;
  const seen=new Uint8Array(N*N),st=[ez*N+ex];seen[ez*N+ex]=1;cnt=0;while(st.length){const k=st.pop();cnt++;const i=k%N,j=(k/N)|0;for(const[di,dj]of[[1,0],[-1,0],[0,1],[0,-1]]){const nk=(j+dj)*N+i+di;if(!seen[nk]&&!m[nk]){seen[nk]=1;st.push(nk)}}}
  for(let k=0;k<N*N;k++)if(!seen[k])m[k]=1;tries++}while(cnt<650&&tries<10);
 const floor=[];for(let k=0;k<N*N;k++)if(!m[k]){const i=k%N,j=(k/N)|0;if(Math.hypot(i-ex,j-ez)>10)floor.push(k)}
 const np=th.bigLake?1:1+Math.floor(rnd()*2),pools=[];
 for(let p=0;p<np+(th.lava?2:0)&&floor.length;p++){const k=floor[Math.floor(rnd()*floor.length)],ci=k%N,cj=(k/N)|0,r=th.bigLake&&p===0?6+rnd()*3:2+rnd()*2.5,type=p>=np?3:2;pools.push({i:ci,j:cj,r,type});
  for(let j=Math.floor(cj-r);j<=cj+r;j++)for(let i=Math.floor(ci-r);i<=ci+r;i++){if(i<1||j<1||i>N-2||j>N-2)continue;const kk=j*N+i;if(m[kk]===0&&Math.hypot(i-ci,j-cj)<=r)m[kk]=type}}
 const V=N+1,FH=new Float32Array(V*V),CH=new Float32Array(V*V);
 for(let j=0;j<V;j++)for(let i=0;i<V;i++){let w=0,wa=0,la=0;for(const[di,dj]of[[-1,-1],[0,-1],[-1,0],[0,0]]){const ii=i+di,jj=j+dj,t=ii>=0&&jj>=0&&ii<N&&jj<N?m[jj*N+ii]:1;if(t===1)w++;else if(t===2)wa++;else if(t===3)la++}
  const base=(noise(i/5+c.id*40,j/5)-0.5)*1.4;let h=w===4?7+noise(i/3+c.id*9,j/3)*6:base+Math.pow(w/4,1.4)*7;
  if(wa===4)h=base-2.4;else if(wa>0&&w===0)h=Math.min(h,base-0.9);if(la>0&&w===0)h=Math.min(h,-0.6);
  FH[j*V+i]=h;CH[j*V+i]=Math.max(h+0.1,(th.bigLake?10:7.5)+noise(i/6+c.id*20,j/6+5)*5-(w>=2?2:0))}
 const exX=-CGH+(ex+0.5)*CGS,exZ=-CGH+(ez+0.5)*CGS;
 return{th,m,FH,CH,pools,ex:exX,ez:exZ,group:null,lights:[]}}
function caveH(x,z){if(!cd)return CY;const V=CGN+1;let fx=(x+CGH)/CGS,fz=(z+CGH)/CGS;fx=clamp(fx,0,CGN-0.001);fz=clamp(fz,0,CGN-0.001);const i=fx|0,j=fz|0,u=fx-i,v=fz-j,k=j*V+i,F=cd.FH;const a=F[k],b=F[k+1],c=F[k+V],d=F[k+V+1];return CY+(u+v<1?a+(b-a)*u+(c-a)*v:d+(c-d)*(1-u)+(b-d)*(1-v))}
function caveCell(x,z){if(!cd)return 1;const i=Math.floor((x+CGH)/CGS),j=Math.floor((z+CGH)/CGS);if(i<0||j<0||i>=CGN||j>=CGN)return 1;return cd.m[j*CGN+i]}
function caveRocksFor(c){if(c.rocks&&totalT-c.t<900)return;c.t=totalT;c.rocks=[];const th=cd.th,N=CGN,rnd=RNG(Math.floor(totalT)+c.id),ks=Object.keys(th.ores);let tot=0;for(const k of ks)tot+=th.ores[k];
 for(let t=0;t<400&&c.rocks.length<18;t++){const i=2+Math.floor(rnd()*(N-4)),j=2+Math.floor(rnd()*(N-4));if(cd.m[j*N+i]!==0)continue;let nearWall=false;for(const[di,dj]of[[1,0],[-1,0],[0,1],[0,-1]])if(cd.m[(j+dj)*N+i+di]===1)nearWall=true;if(!nearWall)continue;
  const x=-CGH+(i+0.5)*CGS,z=-CGH+(j+0.5)*CGS;if(Math.hypot(x-cd.ex,z-cd.ez)<8)continue;let q=rnd()*tot,kind=ks[0];for(const k of ks){q-=th.ores[k];if(q<=0){kind=k;break}}c.rocks.push({x,z,kind,s:0.9+rnd()*0.5,hp:6,alive:true,cave:true})}}
function buildCaveMesh(c){const th=cd.th,N=CGN,V=N+1,F=cd.FH,Cc=cd.CH,g=new THREE.Group();const pos=[],col=[],cpos=[],ccol=[],k1=new THREE.Color(),k2=new THREE.Color();
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const xa=-CGH+i*CGS,xb=xa+CGS,za=-CGH+j*CGS,zb=za+CGS,a=F[j*V+i],b=F[j*V+i+1],cc=F[(j+1)*V+i],d=F[(j+1)*V+i+1],cell=cd.m[j*N+i];
  for(const tr of[[xa,a,za,xa,cc,zb,xb,b,za],[xb,b,za,xa,cc,zb,xb,d,zb]]){const av=(tr[1]+tr[4]+tr[7])/3;k1.setHex(cell===3?0xff6a2a:av>2.2?th.wall:av<-0.8?0x2a3540:th.floor);if(av>2.2&&av<6)k1.lerp(k2.setHex(th.floor),0.3);k1.multiplyScalar(0.82+hash3(i,j,tr[0]>xa?1:2)*0.34);
   pos.push(tr[0],tr[1]+CY,tr[2],tr[3],tr[4]+CY,tr[5],tr[6],tr[7]+CY,tr[8]);for(let q=0;q<3;q++)col.push(k1.r,k1.g,k1.b)}
  if(a>6.5&&b>6.5&&cc>6.5&&d>6.5)continue;const ca=Cc[j*V+i],cb=Cc[j*V+i+1],ccc=Cc[(j+1)*V+i],cdd=Cc[(j+1)*V+i+1];
  for(const tr of[[xa,ca,za,xb,cb,za,xa,ccc,zb],[xb,cb,za,xb,cdd,zb,xa,ccc,zb]]){k1.setHex(th.ceil).multiplyScalar(0.8+hash3(i,j,9)*0.4);cpos.push(tr[0],tr[1]+CY,tr[2],tr[3],tr[4]+CY,tr[5],tr[6],tr[7]+CY,tr[8]);for(let q=0;q<3;q++)ccol.push(k1.r,k1.g,k1.b)}}
 const mk=(p,cl)=>{const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(p,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(cl,3));geo.computeVertexNormals();const m=new THREE.Mesh(geo,MV);m.userData.own=1;m.receiveShadow=true;return m};
 g.add(mk(pos,col),mk(cpos,ccol));
 for(const p of cd.pools){const x=-CGH+(p.i+0.5)*CGS,z=-CGH+(p.j+0.5)*CGS,r=p.r*CGS+1.2;const geo=new THREE.CircleGeometry(r,18);
  const m=p.type===2?new THREE.Mesh(geo,new THREE.MeshPhongMaterial({color:th.water,emissive:th.water,emissiveIntensity:0.25,shininess:90,transparent:true,opacity:0.8})):new THREE.Mesh(geo,new THREE.MeshBasicMaterial({color:0xff7a2a}));
  m.rotation.x=-Math.PI/2;m.position.set(x,CY+(p.type===2?-0.3:-0.25),z);m.userData.own=1;g.add(m)}
 // decorations: glowing accents, stalagmites, stalactites
 const glow=[],rock=[],rnd=RNG(4242+c.id);
 for(let t=0;t<900;t++){const i=2+Math.floor(rnd()*(N-4)),j=2+Math.floor(rnd()*(N-4)),cell=cd.m[j*N+i];if(cell!==0)continue;const x=-CGH+(i+rnd())*CGS,z=-CGH+(j+rnd())*CGS,h=caveH(x,z),ceil=CY+Cc[j*V+i];if(Math.hypot(x-cd.ex,z-cd.ez)<5)continue;
  let wall=0;for(const[di,dj]of[[1,0],[-1,0],[0,1],[0,-1]])if(cd.m[(j+dj)*N+i+di]===1)wall++;const q=rnd(),acc=th.acc[Math.floor(rnd()*2)];
  if(wall&&q<0.25&&glow.length<120){if(th.deco==='moss'){glow.push(part(G.cyl6,x,h+0.2,z,0.06,0.4,0.06,0xe8f0d8),part(G.cone6,x,h+0.45,z,0.32,0.22,0.32,acc))}
   else if(th.deco==='ember')glow.push(part(G.dode,x,h+0.1,z,0.35,0.2,0.35,acc));
   else{const s=0.3+rnd()*0.5;glow.push(part(G.cone6,x,h+s*1.5,z,s,s*3.5,s,acc,rnd()*3,rnd()*0.6-0.3,rnd()*0.6-0.3))}}
  else if(q<0.33){const s=0.3+rnd()*0.6;rock.push(part(G.cone5,x,h+s*1.6,z,s,s*3.2,s,th.deco==='ice'?0xdff4ff:th.wall,rnd()*3))}
  else if(q<0.45&&ceil-h>3){const s=0.25+rnd()*0.5;rock.push(part(G.cone5,x,ceil-s*1.6,z,s,s*3.2,s,th.deco==='ice'?0xcfeaff:th.ceil,rnd()*3,Math.PI))}}
 if(rock.length){const m=new THREE.Mesh(merge(rock),MV);m.userData.own=1;m.castShadow=true;g.add(m)}
 if(glow.length){const m=new THREE.Mesh(merge(glow),new THREE.MeshBasicMaterial({vertexColors:true}));m.userData.own=1;g.add(m)}
 const ex=new THREE.Mesh(merge([part(G.box,-1.5,1.6,0,0.4,3.2,0.4,0x6b4a2e),part(G.box,1.5,1.6,0,0.4,3.2,0.4,0x6b4a2e),part(G.box,0,3.2,0,3.4,0.4,0.4,0x6b4a2e),part(G.box,0,1.5,0.3,2.6,3,0.1,0xfff6e0)]),new THREE.MeshBasicMaterial({vertexColors:true}));ex.userData.own=1;ex.position.set(cd.ex,caveH(cd.ex,cd.ez+2.5),cd.ez+2.5);g.add(ex);
 const rg=new THREE.Group();rg.name='rocks';g.add(rg);
 for(let i=0;i<3;i++){const L=new THREE.PointLight(th.light,1.3,34,1.5);const p=cd.pools[i%Math.max(1,cd.pools.length)];if(p&&i<cd.pools.length)L.position.set(-CGH+(p.i+0.5)*CGS,CY+3,-CGH+(p.j+0.5)*CGS);else{const k=Math.floor(rnd()*N*N);L.position.set(-CGH+(k%N+0.5)*CGS,CY+4,-CGH+((k/N|0)+0.5)*CGS)}g.add(L)}
 return g}
function refreshCaveRocks(){const rg=cd.group.getObjectByName('rocks');for(let i=rg.children.length-1;i>=0;i--)rg.remove(rg.children[i]);for(const r of curCave.rocks)if(r.alive){const m=new THREE.Mesh(rockG,matC(ROCKC[r.kind]));m.position.set(r.x,caveH(r.x,r.z)-0.2,r.z);m.scale.setScalar(r.s);m.castShadow=true;rg.add(m)}}
function enterCave(c){curCave=c;cd=genCave(c);caveRocksFor(c);cd.group=buildCaveMesh(c);caveG.add(cd.group);refreshCaveRocks();
 const ux=Math.cos(c.a),uz=Math.sin(c.a);player.ret={x:c.x-ux*5,z:c.z-uz*5};inCave=true;world.visible=false;caveG.visible=true;scene.background.setHex(cd.th.bg);
 player.x=cd.ex;player.z=cd.ez;player.y=caveH(cd.ex,cd.ez);player.yaw=0;endFish();toast(cd.th.n)}
function exitCave(){inCave=false;world.visible=true;caveG.visible=false;if(cd&&cd.group){cd.group.traverse(o=>{if(o.userData.own){o.geometry.dispose();if(o.material&&o.material!==MV)o.material.dispose()}});caveG.remove(cd.group)}cd=null;
 const r=player.ret;player.x=r.x;player.z=r.z;player.y=getH(r.x,r.z);player.yaw=Math.atan2(r.x,r.z);endFish();firstFrames=6}
const groundAt=(x,z)=>inCave?caveH(x,z):getH(x,z);
const waterLevel=()=>inCave?CY-0.3:0;
const isWaterAt=(x,z)=>inCave?(caveCell(x,z)===2&&caveH(x,z)<CY-0.35?3:0):waterType(x,z);

// ================= INPUT =================
const keys={};let mouseL=false,locked=false,noLock=false,lockFails=0,uiOpen=false,mapOpen=false,sens=0.0022,firstFrames=60;
function requestLock(){if(!cv.requestPointerLock){noLock=true;return}try{const p=cv.requestPointerLock();if(p&&p.catch)p.catch(()=>{if(++lockFails>=2)noLock=true})}catch(e){if(++lockFails>=2)noLock=true}}
document.addEventListener('pointerlockchange',()=>{locked=document.pointerLockElement===cv;if(locked)lockFails=0;if(!locked&&running&&!uiOpen&&!mapOpen&&!paused)showPause()});
document.addEventListener('pointerlockerror',()=>{if(++lockFails>=2)noLock=true});
addEventListener('mousemove',e=>{if(!running||paused||uiOpen||mapOpen)return;if(locked||noLock){player.yaw-=e.movementX*sens;player.pitch=clamp(player.pitch-e.movementY*sens,-1.5,1.5)}});
cv.addEventListener('contextmenu',e=>e.preventDefault());
cv.addEventListener('mousedown',e=>{if(!running||paused||uiOpen)return;if(!locked&&!noLock){requestLock();return}if(e.button===0){mouseL=true;useTool(false)}else if(e.button===2)useTool(true)});
addEventListener('mouseup',e=>{if(e.button===0)mouseL=false});
addEventListener('wheel',e=>{if(!running||paused||uiOpen)return;player.sel=(player.sel+(e.deltaY>0?1:-1)+TOOLS.length)%TOOLS.length;onSel()},{passive:true});
addEventListener('keydown',e=>{if(!running)return;const tag=e.target&&e.target.tagName;if(tag==='INPUT')return;
 if(uiOpen){if(e.code==='Escape'||e.code==='KeyE'||e.code==='KeyH')closePanel();return}
 if(mapOpen){if(e.code==='KeyM'||e.code==='Escape'){mapOpen=false;$('mapw').hidden=true;requestLock()}return}
 if(paused){if(e.code==='Escape')resume();return}
 keys[e.code]=true;
 if(e.code.startsWith('Digit')){const i=+e.code.slice(5)-1;if(i>=0&&i<TOOLS.length){player.sel=i;onSel()}}
 else if(e.code==='KeyE')interact();else if(e.code==='KeyF')eat();else if(e.code==='KeyR')cycleSeed();
 else if(e.code==='KeyM'){mapOpen=true;drawMap();$('mapw').hidden=false;if(document.exitPointerLock)document.exitPointerLock()}
 else if(e.code==='KeyH')openHelp();else if(e.code==='Escape'&&noLock)showPause();
 if(e.code==='Space'||e.code.startsWith('Arrow'))e.preventDefault()});
addEventListener('keyup',e=>{keys[e.code]=false});
addEventListener('blur',()=>{for(const k in keys)keys[k]=false;mouseL=false});
function onSel(){if(TOOLS[player.sel]!=='rod')endFish();updHotbar()}
function cycleSeed(){const ks=Object.keys(player.seeds);let i=ks.indexOf(player.seedSel);for(let n=0;n<ks.length;n++){i=(i+1)%ks.length;if(player.seeds[ks[i]]>0)break}player.seedSel=ks[i];toast('Seeds: '+CROPS[ks[i]].n+' ('+player.seeds[ks[i]]+')');updHotbar()}

// ================= TARGETING =================
const eye=new THREE.Vector3(),dir=new THREE.Vector3();let tgt={obj:null,ter:null,wat:null,crop:-1};
function pickTarget(){camera.getWorldPosition(eye);camera.getWorldDirection(dir);let best=null,bt=6.5;const hl2=dir.x*dir.x+dir.z*dir.z;
 const test=(ox,y0,y1,oz,r,kind,obj)=>{const wx=ox-eye.x,wz=oz-eye.z;const ts=[];if(hl2>1e-6){const tc=(wx*dir.x+wz*dir.z)/hl2;ts.push(tc);const px=eye.x+dir.x*tc-ox,pz=eye.z+dir.z*tc-oz,dd=px*px+pz*pz;if(dd<r*r)ts.push(tc-Math.sqrt((r*r-dd)/hl2))}
  if(Math.abs(dir.y)>1e-4){ts.push((y1-eye.y)/dir.y,(y0-eye.y)/dir.y)}
  let hit=1e9;for(const t of ts){if(t<0||t>bt||t>=hit)continue;const px=eye.x+dir.x*t-ox,pz=eye.z+dir.z*t-oz,py=eye.y+dir.y*t;if(px*px+pz*pz<=r*r+0.01&&py>=y0-0.01&&py<=y1+0.01)hit=t}
  if(hit<bt){bt=hit;best={kind,obj,t:hit}}};
 if(inCave){for(const r of curCave.rocks)if(r.alive){const y=caveH(r.x,r.z);test(r.x,y-0.3,y+0.9*r.s,r.z,0.95*r.s,'rock',r)}const ey=caveH(cd.ex,cd.ez+2.5);test(cd.ex,ey,ey+3.4,cd.ez+2.5,1.9,'exit',null)}
 else{for(const ch of chunksNear(player.x,player.z,8)){for(const t of ch.trees)if(t.alive){const s=t.s*(0.25+0.75*t.g),y=getH(t.x,t.z);test(t.x,y-0.3,y+4*s,t.z,0.5*s+0.15,'tree',t)}
   for(const r of ch.rocks)if(r.alive){const y=getH(r.x,r.z);test(r.x,y-0.3,y+0.8*r.s,r.z,0.95*r.s,'rock',r)}
   for(const b of ch.builds){const h=b.type==='fire'?1:b.type==='keep'?10:b.type==='tower'?8:4;test(b.x,b.y-0.5,b.y+h,b.z,b.type==='fire'?1.2:b.rad*0.85,'build',b)}}
  for(const n of npcs)if(!n.hidden&&!n.gone&&Math.abs(n.x-player.x)<8&&Math.abs(n.z-player.z)<8)test(n.x,n.y,n.y+1.9,n.z,0.45,'npc',n);
  for(const e of enemies)if(!e.dying&&!e.burn)test(e.x,e.y,e.y+1.6,e.z,0.9,'enemy',e);
  for(const c of caves)if(Math.abs(c.x-player.x)<10&&Math.abs(c.z-player.z)<10)test(c.x,c.y-1,c.y+3.6,c.z,2.2,'cave',c)}
 // terrain
 let ter=null;for(let t=0.3;t<8;t+=0.15){const x=eye.x+dir.x*t,y=eye.y+dir.y*t,z=eye.z+dir.z*t;if(y<groundAt(x,z)){ter={t,x,y,z};break}}
 let wat=null;const wl=waterLevel();if(dir.y<-0.02){const t=(wl-eye.y)/dir.y;if(t>0&&t<18&&(!ter||t<ter.t+0.2)){const x=eye.x+dir.x*t,z=eye.z+dir.z*t;const wt=isWaterAt(x,z);if(wt)wat={t,x,z,wt}}}
 let crop=-1;if(ter&&!inCave&&ter.t<5){const k=cellK(ter.x,ter.z);if(FARM.has(k))crop=k}
 tgt={obj:best,ter,wat,crop}}

// ================= ACTIONS =================
function swing(t){player.swing=t;player.swingT=t;player.cd=t}
function hurtPlayer(d,silent){const p=player;if(p.dead)return;p.hp-=d;if(!silent){$('vig').style.opacity=1;setTimeout(()=>$('vig').style.opacity=0,180);sfx('hurt')}if(p.hp<=0)die()}
function die(){const p=player;p.dead=true;p.deadT=4;p.hp=0;const lost=Math.floor(p.gold*0.3);p.gold-=lost;const lf=p.bucket.length;p.bucket=[];endFish();toast('You collapsed. You lost '+lost+' gold and '+lf+' fish.');$('vig').style.opacity=1}
function respawn(){const p=player;let best=p.spawn,bd=1e9;for(const v of villages){const d=Math.hypot(v.x-p.x,v.z-p.z);if(d<bd&&v.people.length){bd=d;best={x:v.x+4,z:v.z+4}}}if(inCave)exitCave();p.x=best.x;p.z=best.z;p.y=getH(p.x,p.z);p.hp=60;p.food=Math.max(p.food,50);p.water=Math.max(p.water,50);p.dead=false;$('vig').style.opacity=0;firstFrames=6}
function useTool(alt){const p=player;if(p.cd>0||p.dead)return;const tool=TOOLS[p.sel],tier=p.tools[tool]==null?0:p.tools[tool],o=tgt.obj;
 if(tool==='rod'&&!alt)return fishClick();
 if(!alt&&o&&o.kind==='enemy'&&o.t<3.4){const dmg=tool==='sword'&&tier>=0?8+5*tier:tool==='axe'&&tier>=0?6+2*tier:tool==='pick'&&tier>=0?5+2*tier:3;hurtEnemy(o.obj,dmg,p.x,p.z,true);chips(o.obj.x,o.obj.y+1,o.obj.z,0x3a2a55,5);swing(0.42);sfx('hit');return}
 if(['axe','pick','hoe','shovel','sword'].includes(tool)&&tier<0){toast('You need a '+TOOLN[tool].toLowerCase()+'. Buy one at a village market.');p.cd=0.6;return}
 const ter=tgt.ter&&tgt.ter.t<5.5?tgt.ter:null;
 switch(tool){
 case'axe':if(o&&o.kind==='tree'&&o.t<3.6){const t=o.obj;t.hp-=1+tier*0.6;sfx('chop');chips(t.x,getH(t.x,t.z)+1.2,t.z,0xc8a070,4);if(t.hp<=0){fellTree(t);const w=Math.round((3+tier)*t.s*Math.max(0.3,t.g));p.inv.wood+=w;floatText(t.x,getH(t.x,t.z)+2,t.z,'+'+w+' wood','g')}}swing(0.42);break;
 case'pick':if(o&&o.kind==='rock'&&o.t<3.6){const r=o.obj,need={stone:0,copper:1,tin:1,iron:2,coal:2,gold:3,gems:3}[r.kind];if(tier<need){toast('Your '+TIERN[tier].toLowerCase()+' pickaxe is too weak for '+GNAME[r.kind].toLowerCase()+'. You need '+TIERN[need]+' or better.');swing(0.3);break}
   r.hp-=1+tier*0.6;sfx('chop');const y=(r.cave?caveH(r.x,r.z):getH(r.x,r.z))+0.5;chips(r.x,y,r.z,ROCKC[r.kind],5);
   if(r.hp<=0){if(r.cave){r.alive=false;refreshCaveRocks()}else mineRock(r);const q=r.kind==='stone'?2+tier:ri(1,2)+(tier>=3?1:0);p.inv[r.kind]+=q;if(r.kind!=='stone')p.inv.stone+=1;floatText(r.x,y+1,r.z,'+'+q+' '+GNAME[r.kind].toLowerCase(),'g')}}swing(0.42);break;
 case'hoe':if(alt){plantAt(ter);break}if(tgt.crop>=0&&FARM.get(tgt.crop).crop&&FARM.get(tgt.crop).g>=1){harvestPlot(tgt.crop);break}if(ter)tillAt(ter);swing(0.38);break;
 case'shovel':if(!ter||inCave){toast(inCave?'The cave rock is too hard to dig.':'Aim at the ground.');p.cd=0.4;break}
   if(keys.ShiftLeft||keys.ShiftRight)terraform(ter.x,ter.z,0,p.y);else if(alt){if(p.inv.dirt<1){toast('You need dirt to raise ground. Dig some first.');p.cd=0.4;break}p.inv.dirt--;terraform(ter.x,ter.z,0.35+0.1*tier)}else{p.inv.dirt++;terraform(ter.x,ter.z,-(0.35+0.12*tier))}chips(ter.x,ter.y+0.2,ter.z,0x7a5532,4);swing(0.35);break;
 case'seeds':plantAt(ter);p.cd=0.25;break;
 case'stand':placeStand(ter);break;
 default:swing(0.35)}}
function terraform(x,z,amt,flatTo){let blocked=false;forCells(x,z,2.6,k=>{if(OCC[k]===1||OCC[k]===3)blocked=true});if(blocked){toast('Too close to a building to reshape the ground.');return}
 forVerts(x,z,2.6,(k,vx,vz)=>{const d=Math.hypot(vx-x,vz-z);if(d>2.6)return;const f=1-d/2.6;if(flatTo!=null)H[k]=lerp(H[k],flatTo,f*0.6);else H[k]+=amt*f;H[k]=clamp(H[k],-6,130);if(H[k]<-0.05&&!WT[k])WT[k]=1});
 for(const ch of chunksNear(x,z,4)){ch.minY=Math.min(ch.minY,getH(x,z)-4);ch.maxY=Math.max(ch.maxY,getH(x,z)+24)}dirtyAt(x,z,5)}
function tillAt(ter){if(!ter||inCave)return;const k=cellK(ter.x,ter.z),cx=cellX(k),cz=cellZ(k);if(FARM.has(k)){toast('Already tilled. Plant some seeds here.');return}
 if(OCC[k]||getH(cx,cz)<0.6||slopeAt(cx,cz)>2.5||treeNear(cx,cz,1.2)){toast("You can't till here.");return}till(k,'p');sfx('chop')}
function plantAt(ter){if(!ter||inCave)return;const k=cellK(ter.x,ter.z),pl=FARM.get(k);if(!pl){toast('Till the soil with a hoe first.');return}if(pl.crop){toast('Something is already growing here.');return}
 if(SEASON===3){toast('The ground is frozen. Nothing grows in Winter.');return}const s=player.seedSel;if(player.seeds[s]<1){toast('No '+CROPS[s].n.toLowerCase()+' seeds left. Switch seeds or buy more at a market.');return}
 player.seeds[s]--;pl.crop=s;pl.g=0;pl.owner='p';dirtyCell(k);if(!CROPS[s].seasons.includes(SEASON))toast(CROPS[s].n+' is out of season and will grow slowly.');updHotbar()}
function harvestPlot(k){const pl=FARM.get(k);if(!pl||!pl.crop)return;if(pl.g<1){toast(CROPS[pl.crop].n+' is '+Math.floor(pl.g*100)+'% grown.');return}
 if(pl.owner!=='p'&&pl.owner>=0){toast('That field belongs to '+villages[pl.owner].name+'.');return}const C=CROPS[pl.crop],q=C.yield;player.crops[pl.crop]+=q;player.seeds[pl.crop]+=1+(R()<0.5?1:0);floatText(cellX(k),getH(cellX(k),cellZ(k))+1,cellZ(k),'+'+q+' '+C.n.toLowerCase(),'g');pl.crop=null;pl.g=0;dirtyCell(k);updHotbar()}
function placeStand(ter){const p=player;if(!p.hasStand){toast('Your stand is already set up. Open it to pack it up.');return}if(!ter||inCave||ter.t>7){toast('Aim at open ground to set up your stand.');return}
 if(getH(ter.x,ter.z)<0.6||!occFree(ter.x,ter.z,2.4)||treeNear(ter.x,ter.z,2.2)){toast('Not enough space here. Find flat, open ground.');return}
 stand.b=addBuilding(null,'stand',ter.x,ter.z,Math.atan2(p.x-ter.x,p.z-ter.z),1,0);p.hasStand=false;updHotbar();toast('Stand set up. Open it to stock fish and set prices.')}
function interact(){const o=tgt.obj;
 if(o&&o.t<4.8){switch(o.kind){case'build':{const b=o.obj;if(b.type==='stand')return openStand();const v=villages[b.v];if(!v)return;return openVillage(v,b.type==='market'?'market':'info')}
  case'npc':return talk(o.obj);case'cave':return enterCave(o.obj);case'exit':return exitCave()}}
 if(tgt.crop>=0){const pl=FARM.get(tgt.crop);if(pl&&pl.crop)return harvestPlot(tgt.crop)}
 if((tgt.wat&&tgt.wat.t<4.5)||player.swim)return drink()}
function drink(){const p=player;if(p.drinkCd>0)return;p.drinkCd=0.6;p.water=Math.min(100,p.water+25);sfx('splash');floatText(player.x+dir.x*2,player.y+1,player.z+dir.z*2,'+25 water','g')}
function eat(){const p=player;const ck=Object.keys(p.crops).filter(k=>p.crops[k]>0).sort((a,b)=>p.crops[b]-p.crops[a])[0];
 if(ck){p.crops[ck]--;p.food=Math.min(100,p.food+CROPS[ck].food*1.6);toast('Ate a '+CROPS[ck].n.toLowerCase()+'.');return}
 if(p.bucket.length){p.bucket.sort((a,b)=>a.v-b.v);const f=p.bucket.shift();p.food=Math.min(100,p.food+20);toast('Ate a '+f.sp+' raw. It was… fine.');return}
 toast('Nothing to eat. Catch a fish, harvest crops, or buy a meal at a market.')}
function talk(n){const v=n.v>=0?villages[n.v]:null;let s;
 if(!v)s=n.settle?"We're looking for good land by the water.":n.traveler?'Just passing through. Heard there was fish for sale.':'Hello there.';
 else if(n.elder)s='I am '+rulerTitle(v,n.fem)+' of '+v.name+'. '+v.elder.goal.say;
 else if(v.starving)s="We're running out of food. Fish would help.";
 else if(v.pending)s="We're gathering wood and stone for a new family's house.";
 else if(v.happy>0.72)s='Life is good in '+v.name+'.';else if(v.happy<0.35)s='Things are hard here. Some of us want to leave.';
 else s=pick(['Fine weather for '+JOBN[n.job]+' work.','Stay out of the deep forest at night.','Have you tried the fish at the lake stand?','The '+(v.elder?rulerTitle(v,v.elder.fem).toLowerCase()+' keeps us busy':'village needs a leader')+'.']);
 n.say=n.name+': '+s;n.sayT=5}

// ================= FISHING =================
const fishing={st:'none',t:0,x:0,z:0,wt:0,sp:null,ten:0,prog:0,pull:0,pt:0,idle:0};
const bobber=new THREE.Mesh(merge([part(G.ico,0,0.1,0,0.12,0.12,0.12,0xe53935),part(G.ico,0,0,0,0.13,0.08,0.13,0xffffff)]),MV);bobber.visible=false;scene.add(bobber);
const lineGeo=new THREE.BufferGeometry();lineGeo.setAttribute('position',new THREE.BufferAttribute(new Float32Array(6),3));const fishLine=new THREE.Line(lineGeo,new THREE.LineBasicMaterial({color:0xf0f0f0}));fishLine.frustumCulled=false;fishLine.visible=false;scene.add(fishLine);
function endFish(){fishing.st='none';bobber.visible=false;fishLine.visible=false;$('fishui').hidden=true}
function fishClick(){const f=fishing,p=player;
 if(f.st==='none'){const w=tgt.wat;if(!w||w.t>17){toast('Aim at the water to cast your line.');p.cd=0.4;return}if(w.t<2.2){toast('Aim a little further out.');return}
  const h=hourNow(),dd=(h>5&&h<8)||(h>17&&h<20);f.st='wait';f.x=w.x;f.z=w.z;f.wt=w.wt;f.t=rr(4,12)/(1+p.tools.rod*0.2)*(dd?0.7:1)*(weather.cur.rain>0.2?0.75:1);swing(0.5);sfx('cast');return}
 if(f.st==='wait'){endFish();p.cd=0.3;return}
 if(f.st==='bite'){f.st='reel';f.sp=chooseFish(f.wt);f.ten=20;f.prog=0;f.pt=0;f.idle=0;$('fishui').hidden=false;return}}
function chooseFish(wt){const night=isNight(),rod=player.tools.rod;const cw=inCave&&cd?cd.th.deco:'';const ok=FISH.filter(f=>(f.w==='any'?wt!==3:f.w==='lake'?wt===1:f.w==='river'?wt===2:f.w==='cave'?wt===3:wt===3&&f.w===cw)&&f.s.includes(SEASON)&&(f.t==='any'||(f.t==='night')===night));const L=ok.length?ok:[FISHBY.Perch];
 let tot=0;const w=L.map(f=>{const x=f.r*(f.r<10?1+rod*0.25:1);tot+=x;return x});let q=R()*tot;for(let i=0;i<L.length;i++){q-=w[i];if(q<=0)return L[i]}return L[0]}
function fishUpdate(dt){const f=fishing;if(f.st==='none')return;const wl=waterLevel();
 if(TOOLS[player.sel]!=='rod'||Math.hypot(player.x-f.x,player.z-f.z)>22||player.dead){endFish();return}
 bobber.visible=fishLine.visible=true;bobber.position.set(f.x,wl+Math.sin(totalT*3)*0.04-(f.st==='bite'?0.22:f.st==='reel'?0.12+Math.sin(totalT*14)*0.06:0),f.z);
 const tip=vmRod.localToWorld(_v.set(0,1.32,0));const a=lineGeo.attributes.position.array;a[0]=tip.x;a[1]=tip.y;a[2]=tip.z;a[3]=bobber.position.x;a[4]=bobber.position.y+0.1;a[5]=bobber.position.z;lineGeo.attributes.position.needsUpdate=true;
 if(f.st==='wait'){f.t-=dt;if(f.t<=0){f.st='bite';f.t=1.2;sfx('bite');chips(f.x,wl+0.1,f.z,0xbfe6ff,6)}}
 else if(f.st==='bite'){f.t-=dt;if(f.t<=0){f.st='wait';f.t=rr(4,10);toast('It got away.')}}
 else if(f.st==='reel'){const sp=f.sp,rod=player.tools.rod;f.pt-=dt;if(f.pt<=0){f.pt=rr(0.5,1.6);f.pull=R()<0.45?rr(0.6,1.4)*sp.d:0}
  if(mouseL){f.prog+=dt*(26+rod*5)/sp.d;f.ten+=dt*(26+f.pull*55)/(1+rod*0.12);f.idle=0}else{f.ten-=dt*48;f.prog-=dt*f.pull*6;f.idle+=dt}
  f.ten=clamp(f.ten,0,100);f.prog=clamp(f.prog,0,100);$('ften').style.width=f.ten+'%';$('fprog').style.width=f.prog+'%';
  if(f.ten>=100){toast('Snap! Something big broke your line.');endFish()}else if(f.idle>6){toast('The fish slipped away.');endFish()}else if(f.prog>=100){caught(sp);endFish()}}}
function caught(sp){const p=player,q=Math.pow(R(),1.6),size=Math.round(lerp(sp.sz[0],sp.sz[1],q)),v=Math.round(sp.v*(0.75+0.5*q));sfx('catch');
 if(p.bucket.length>=p.bucketCap){toast('Caught a '+size+' cm '+sp.n+", but your bucket is full! You let it go.");return}
 p.bucket.push({sp:sp.n,size,v});toast('Caught a '+size+' cm '+sp.n+'! (bucket '+p.bucket.length+'/'+p.bucketCap+')');floatText(fishing.x,waterLevel()+1,fishing.z,sp.n+' '+size+' cm','g')}

// ================= STAND & SELLING =================
function localBuyers(){if(!stand.b)return 0;let s=0;for(const v of villages){const d=Math.hypot(v.x-stand.b.x,v.z-stand.b.z);if(d<300)s+=v.people.length/(1+d/80)}return s}
function fairPrice(sp){const F=FISHBY[sp];let w=0,ws=0;for(const v of villages){const d=Math.hypot(v.x-stand.b.x,v.z-stand.b.z);if(d>300||!v.people.length)continue;const k=v.people.length/(1+d/60);w+=k*(1+v.tier*0.12)*(1+Math.min(v.gold,600)/2400);ws+=k}
 return Math.max(1,F.v*(ws?w/ws:0.85)/(1+(stand.recent[sp]||0)*0.12))}
const buyChance=(pr,fair)=>1/(1+Math.exp((pr/fair-1)*6));
const chanceCol=p=>'hsl('+Math.round(p*120)+',78%,58%)';
function standTick(dt){if(!stand.b)return;for(const k in stand.recent)stand.recent[k]*=Math.pow(0.992,dt);
 let n=0;for(const k in stand.stock)n+=stand.stock[k].length;const near=!inCave&&Math.hypot(player.x-stand.b.x,player.z-stand.b.z)<14,h=hourNow();
 if(!n||!near||h<7||h>=20||stand.customers>=3)return;if(R()<(0.015+localBuyers()*0.004)*dt)sendCustomer()}
function sendCustomer(){const sx=stand.b.x,sz=stand.b.z,c=[];for(const v of villages){if(Math.hypot(v.x-sx,v.z-sz)>260)continue;for(const n of v.people)if(!n.carry&&!n.hidden&&!n.shopping&&n.job!=='guard'&&(n.st==='idle'||(n.st==='go'&&(n.act==='rest'||n.act==='patrol'))))c.push(n)}
 let n;if(c.length&&R()<0.8){n=pick(c);release(n)}else{const a=R()*TAU;n=makePerson(-1,sx+Math.cos(a)*70,sz+Math.sin(a)*70);n.traveler=true;npcs.push(n)}
 const a=stand.b.ry;go(n,sx+Math.sin(a)*2.7+rr(-0.9,0.9),sz+Math.cos(a)*2.7+rr(-0.9,0.9),'shop',1.4);n.shopping=true;stand.customers++}
function shopVisit(n,v){stand.customers=Math.max(0,stand.customers-1);n.shopping=false;if(!stand.b)return;
 const avail=Object.keys(stand.stock).filter(k=>stand.stock[k].length);if(!avail.length){n.say='Sold out? Oh well.';n.sayT=3;return}
 let bestK=null,bp=-1;for(const k of avail){const p=buyChance(stand.price[k],fairPrice(k))*(0.6+R()*0.8);if(p>bp){bp=p;bestK=k}}
 const pr=stand.price[bestK],p=buyChance(pr,fairPrice(bestK));
 if(R()<p){const q=Math.min(stand.stock[bestK].length,1+(p>0.75&&R()<0.4?1:0));stand.stock[bestK].splice(0,q);const paid=pr*q;player.gold+=paid;if(v){v.gold-=paid;n.carry='fish';n.cn=q}stand.recent[bestK]=(stand.recent[bestK]||0)+q;
  floatText(stand.b.x,stand.b.y+3,stand.b.z,'+'+paid+'g '+bestK+(q>1?' ×'+q:''),'g');sfx('coin');n.say=pick(['Thanks!','Looks fresh!','Dinner sorted.','Good price.']);n.sayT=3;if(uiOpen&&panelKind==='stand')renderStand()}
 else{n.say=p<0.25?'Way too pricey!':p<0.5?'Hmm, a bit much.':'Maybe next time.';n.sayT=3;floatText(stand.b.x,stand.b.y+3,stand.b.z,'No sale: '+bestK,'r')}}

// ================= PANELS =================
let panelKind='',panelV=null,panelTab='info';
function openPanel(kind){uiOpen=true;panelKind=kind;$('panel').hidden=false;mouseL=false;if(document.exitPointerLock)document.exitPointerLock()}
function closePanel(){uiOpen=false;panelKind='';$('panel').hidden=true;requestLock()}
$('panel').addEventListener('mousedown',e=>{if(e.target.id==='panel')closePanel()});
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function openStand(){openPanel('stand');renderStand()}
function renderStand(){const P=player,lb=localBuyers();let bucketN=P.bucket.length;const sp=Object.keys(stand.stock).filter(k=>stand.stock[k].length);
 for(const k of sp)if(stand.price[k]==null)stand.price[k]=Math.round(fairPrice(k));
 let h='<button class="close" data-a="close">Close</button><h2>Your fish stand</h2><p class="mute">Customers walk over while you stay within 14 m of the stand between 07:00 and 20:00. About <b>'+Math.round(lb)+'</b> potential buyers live nearby — more people and richer villages mean more customers and higher prices.</p>';
 h+='<div class="row"><span class="nm">Bucket: '+bucketN+'/'+P.bucketCap+' fish · Gold: '+P.gold+'</span><button class="pri" data-a="stock" '+(bucketN?'':'disabled')+'>Stock all fish from bucket</button><button data-a="back" '+(sp.length?'':'disabled')+'>Take fish back</button><button data-a="pack">Pack up stand</button></div>';
 if(!sp.length)h+='<p style="margin-top:12px">The stand is empty. Catch fish with your rod, then stock them here.</p>';
 else{h+='<h3>Prices</h3><p class="mute">Green means most buyers will take it, red means most will walk away. The bar shows where your price sits.</p>';
  for(const k of sp){const fair=fairPrice(k),pr=stand.price[k],p=buyChance(pr,fair),lo=Math.max(1,Math.floor(fair*0.77)),hi=Math.ceil(fair*1.23),pos=clamp((pr/fair-0.5)/1.0,0,1)*100;
   h+='<div class="row" data-k="'+esc(k)+'"><span class="nm">'+esc(k)+' ×'+stand.stock[k].length+'</span><button data-a="m" data-k="'+esc(k)+'" aria-label="Lower price">−</button><input type="number" min="1" value="'+pr+'" data-k="'+esc(k)+'" aria-label="Price for '+esc(k)+'"><button data-a="p" data-k="'+esc(k)+'" aria-label="Raise price">+</button>'
    +'<b class="pc" style="color:'+chanceCol(p)+';min-width:118px">'+pr+'g · '+Math.round(p*100)+'% buy</b><div class="scale" title="Price range"><u style="left:'+pos+'%"></u></div>'
    +'<span class="mute" style="flex-basis:100%">Sells well at <b style="color:'+chanceCol(0.8)+'">'+lo+'g or less</b> · hard to sell above <b style="color:'+chanceCol(0.2)+'">'+hi+'g</b></span></div>'}}
 $('pcard').innerHTML=h;
 $('pcard').querySelectorAll('input[type=number]').forEach(inp=>inp.addEventListener('input',()=>{const k=inp.dataset.k,v=Math.max(1,Math.round(+inp.value||1));stand.price[k]=v;const row=inp.closest('.row'),fair=fairPrice(k),p=buyChance(v,fair);const pc=row.querySelector('.pc');pc.style.color=chanceCol(p);pc.textContent=v+'g · '+Math.round(p*100)+'% buy';row.querySelector('u').style.left=clamp((v/fair-0.5),0,1)*100+'%'}))}
function openVillage(v,tab){panelV=v;panelTab=tab;openPanel('village');renderVillage()}
function toolPrice(t,tier,v){return Math.round([12,28,55,95,150,230][tier]*(t==='sword'?1.3:t==='rod'?1.1:1)*T(v).price)}
const SEEDP={wheat:5,carrot:6,potato:8,pumpkin:12};
function renderVillage(){const v=panelV,P=player,pop=v.people.length;let h='<button class="close" data-a="close">Close</button><h2>'+esc(v.name)+'</h2><p class="mute">'+titleOf(v)+' · '+tierName(v)+' Age · Gold '+Math.round(v.gold)+'</p>';
 h+='<div class="tabs"><button data-a="tab" data-t="info" class="'+(panelTab==='info'?'on':'')+'">Overview</button><button data-a="tab" data-t="market" class="'+(panelTab==='market'?'on':'')+'">Market</button></div>';
 if(panelTab==='info'){const food=Math.round(v.stock.crops+v.stock.fish),cap=housing(v);
  h+='<div class="grid"><div>Population<b>'+pop+'</b></div><div>Housing<b>'+cap+' beds</b></div><div>Happiness<b>'+Math.round(v.happy*100)+'%</b><div class="bar"><i style="width:'+v.happy*100+'%"></i></div></div><div>Food<b>'+food+(v.starving?' (starving)':'')+'</b></div><div>Waiting to move in<b>'+v.pending+'</b></div></div>';
  h+='<h3>Leadership</h3>';if(v.elder){const e=v.elder;h+='<p><b>'+rulerTitle(v,e.fem)+' '+esc(e.name)+'</b> — '+e.trait.n+'. '+e.trait.d+'</p><p class="mute">Goal: '+e.goal.n+'. Elections are held each new season.</p>'}else h+='<p class="mute">No leader yet. The village elects an elder once it reaches 8 people.</p>';
  const nt=nextTierReq(v);h+='<h3>Technology</h3><p>Next: <b>'+nt.n+' Age</b> — research '+Math.floor(Math.min(v.tp,nt.tp))+'/'+nt.tp+', needs '+costStr(nt.cost)+'.</p><div class="bar"><i style="width:'+Math.min(100,v.tp/nt.tp*100)+'%"></i></div>';
  h+='<h3>Construction</h3>'+(v.sites.length?v.sites.map(s=>'<div class="row"><span class="nm">'+BLABEL[s.type]+'</span><span class="mute">'+(s.funded?'Building · '+Math.round(s.prog*100)+'%':'Needs '+costStr(s.cost))+'</span></div>').join(''):'<p class="mute">Nothing under construction.</p>');
  h+='<div class="row"><span class="nm">Help them build</span><button data-a="give" data-g="wood" '+(P.inv.wood>=10?'':'disabled')+'>Give 10 wood</button><button data-a="give" data-g="stone" '+(P.inv.stone>=10?'':'disabled')+'>Give 10 stone</button></div>';
  h+='<h3>Stockpile</h3><div class="grid">'+Object.keys(v.stock).filter(k=>v.stock[k]>=1).map(k=>'<div>'+GNAME[k]+'<b>'+Math.floor(v.stock[k])+'</b></div>').join('')+'</div>';
  const jc={};for(const n of v.people)jc[n.job]=(jc[n.job]||0)+1;h+='<h3>Jobs</h3><p>'+Object.keys(jc).map(j=>jc[j]+' '+JOBN[j]+(jc[j]>1?'s':'')).join(' · ')+'</p>';
  h+='<h3>Recent events</h3>'+(v.log.length?v.log.map(l=>'<p class="mute">'+esc(l)+'</p>').join(''):'<p class="mute">Quiet so far.</p>')}
 else{if(!has(v,'market',1)){h+='<p>'+esc(v.name)+" doesn't have a market yet. One is built once the village reaches 5 people.</p>"}
  else{h+='<p class="mute">Your gold: <b>'+P.gold+'</b>. Tools up to the village\'s '+TIERS[Math.min(v.tier,5)].n+' Age are for sale.</p><h3>Tools</h3>';
   for(const t of['axe','pick','hoe','shovel','sword','rod']){const cur=P.tools[t],nt=cur+1;let btn;
    if(nt>5)btn='<span class="mute">Best tier owned</span>';else if(nt>v.tier)btn='<span class="mute">Needs a village in the '+TIERN[nt]+' Age</span>';else{const pr=toolPrice(t,nt,v);btn='<button data-a="tool" data-t="'+t+'" '+(P.gold>=pr?'':'disabled')+'>Buy '+TIERN[nt]+' '+TOOLN[t].toLowerCase()+' · '+pr+'g</button>'}
    h+='<div class="row"><span class="nm">'+TOOLN[t]+' <span class="mute">('+(cur<0?'none':TIERN[cur])+')</span></span>'+btn+'</div>'}
   h+='<h3>Seeds &amp; supplies</h3>';for(const k in SEEDP){const pr=Math.round(SEEDP[k]*T(v).price);h+='<div class="row"><span class="nm">'+CROPS[k].n+' seeds ×4 <span class="mute">('+CROPS[k].seasons.map(s=>SEAS[s]).join(', ')+')</span></span><button data-a="seed" data-k="'+k+'" '+(P.gold>=pr?'':'disabled')+'>'+pr+'g</button></div>'}
   const mp=Math.max(3,Math.round(price(v,'crops')*2));h+='<div class="row"><span class="nm">Hot meal <span class="mute">(+35 food now)</span></span><button data-a="meal" '+(P.gold>=mp?'':'disabled')+'>'+mp+'g</button></div>';
   if(P.bucketCap<40){const nb=P.bucketCap<24?[24,45]:[40,140];h+='<div class="row"><span class="nm">Bigger bucket <span class="mute">('+nb[0]+' fish)</span></span><button data-a="bucket" '+(P.gold>=nb[1]?'':'disabled')+'>'+nb[1]+'g</button></div>'}
   h+='<h3>Sell</h3><p class="mute">The market pays less than your own stand for fish. Village gold: '+Math.round(v.gold)+'.</p>';
   const sellables=['wood','stone','copper','tin','iron','coal','gold','gems','essence'].filter(k=>P.inv[k]>0);
   for(const k of sellables){const pr=Math.max(1,Math.floor(price(v,k)*0.85));h+='<div class="row"><span class="nm">'+GNAME[k]+' ×'+P.inv[k]+'</span><button data-a="sell" data-k="'+k+'" data-n="1">Sell 1 · '+pr+'g</button><button data-a="sell" data-k="'+k+'" data-n="all">Sell all · '+pr*P.inv[k]+'g</button></div>'}
   for(const k in P.crops)if(P.crops[k]>0){const pr=Math.max(1,Math.floor(price(v,'crops')*CROPS[k].food/10*0.85));h+='<div class="row"><span class="nm">'+CROPS[k].n+' ×'+P.crops[k]+'</span><button data-a="sellc" data-k="'+k+'" data-n="all">Sell all · '+pr*P.crops[k]+'g</button></div>'}
   if(P.bucket.length){const tot=P.bucket.reduce((s,f)=>s+Math.max(1,Math.floor(f.v*0.5*price(v,'fish')/BASEP.fish)),0);h+='<div class="row"><span class="nm">Fish ×'+P.bucket.length+'</span><button data-a="sellf">Sell all fish · '+tot+'g</button></div>'}
   if(!sellables.length&&!P.bucket.length&&!Object.values(P.crops).some(x=>x>0))h+='<p class="mute">You have nothing to sell yet.</p>'}}
 $('pcard').innerHTML=h}
function renderPanel(){if(panelKind==='stand')renderStand();else if(panelKind==='village')renderVillage()}
$('pcard').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const a=b.dataset.a,P=player,v=panelV,k=b.dataset.k;
 if(a==='close')return closePanel();
 if(a==='tab'){panelTab=b.dataset.t;return renderVillage()}
 if(a==='stock'){for(const f of P.bucket)(stand.stock[f.sp]=stand.stock[f.sp]||[]).push(f);P.bucket=[]}
 else if(a==='back'){for(const k2 in stand.stock){while(stand.stock[k2].length&&P.bucket.length<P.bucketCap)P.bucket.push(stand.stock[k2].shift())}}
 else if(a==='pack'){for(const k2 in stand.stock){while(stand.stock[k2].length&&P.bucket.length<P.bucketCap)P.bucket.push(stand.stock[k2].shift())}removeBuilding(stand.b);stand.b=null;P.hasStand=true;updHotbar();closePanel();toast('Stand packed up. You can place it again anywhere.');return}
 else if(a==='m'||a==='p'){stand.price[k]=Math.max(1,stand.price[k]+(a==='p'?1:-1))}
 else if(a==='tool'){const t=b.dataset.t,nt=P.tools[t]+1,pr=toolPrice(t,nt,v);if(P.gold>=pr){P.gold-=pr;v.gold+=pr;P.tools[t]=nt;sfx('coin');toast('Bought a '+TIERN[nt].toLowerCase()+' '+TOOLN[t].toLowerCase()+'.');updHotbar()}}
 else if(a==='seed'){const pr=Math.round(SEEDP[k]*T(v).price);if(P.gold>=pr){P.gold-=pr;v.gold+=pr;P.seeds[k]+=4;if(!P.seeds[P.seedSel])P.seedSel=k;updHotbar()}}
 else if(a==='meal'){const mp=Math.max(3,Math.round(price(v,'crops')*2));if(P.gold>=mp){P.gold-=mp;v.gold+=mp;P.food=Math.min(100,P.food+35);v.stock.crops=Math.max(0,v.stock.crops-2)}}
 else if(a==='bucket'){const nb=P.bucketCap<24?[24,45]:[40,140];if(P.gold>=nb[1]){P.gold-=nb[1];v.gold+=nb[1];P.bucketCap=nb[0]}}
 else if(a==='sell'){const pr=Math.max(1,Math.floor(price(v,k)*0.85));let n=b.dataset.n==='all'?P.inv[k]:1;n=Math.min(n,Math.floor(Math.max(0,v.gold)/pr));if(n<1){toast(v.name+" can't afford that right now.");return}P.inv[k]-=n;v.stock[k]=(v.stock[k]||0)+n;P.gold+=n*pr;v.gold-=n*pr;sfx('coin')}
 else if(a==='sellc'){const pr=Math.max(1,Math.floor(price(v,'crops')*CROPS[k].food/10*0.85));let n=Math.min(P.crops[k],Math.floor(Math.max(0,v.gold)/pr));if(n<1){toast(v.name+" can't afford that right now.");return}P.crops[k]-=n;v.stock.crops+=n*CROPS[k].food/8;P.gold+=n*pr;v.gold-=n*pr;sfx('coin')}
 else if(a==='sellf'){let got=0;while(P.bucket.length){const f=P.bucket[0],pr=Math.max(1,Math.floor(f.v*0.5*price(v,'fish')/BASEP.fish));if(v.gold<pr)break;P.bucket.shift();v.gold-=pr;P.gold+=pr;got+=pr;v.stock.fish++}if(got)sfx('coin');else toast(v.name+" can't afford that right now.")}
 else if(a==='give'){const g=b.dataset.g;if(P.inv[g]>=10){P.inv[g]-=10;v.stock[g]+=10;v.happy=Math.min(1,v.happy+0.02);toast(v.name+' thanks you for the '+g+'.')}}
 renderPanel()});
function openHelp(){openPanel('help');$('pcard').innerHTML='<button class="close" data-a="close">Close</button><h2>Field guide</h2>'
 +'<h3>Fishing and your stand</h3><p>Cast your rod into a lake, river or cave pool. When the bobber dips, strike fast, then reel while watching the red tension bar. Different fish bite by place, season, time and weather — rain brings faster bites. Set up your stand near villages, stock it and set prices: green prices sell, red ones don\'t. Stay close during the day and customers walk over.</p>'
 +'<h3>Survival</h3><p>Health, food and water drain over time. Drink at any water and eat fish or crops. At night, shades hunt in the deep forest. Blizzards slow you down and make you hungry faster.</p>'
 +'<h3>Tools</h3><p>Buy an axe, pickaxe, hoe, shovel and sword at village markets. Better tiers unlock as villages advance from Wood to Stone, Copper, Bronze, Iron and Steel.</p>'
 +'<h3>Villages</h3><p>Settlers found villages by lakes and rivers. Villagers find their own way around trees, water and fences; they chop, mine, quarry, farm inside fenced fields, fish, build and trade. New families need a new house built from the village\'s wood and stone. At 8 people a village elects an elder whose personality shapes it; it becomes a town at 16, a city at 40 and a kingdom at 80.</p>'
 +'<h3>World</h3><p>Days and nights last 10 minutes each and seasons 1.5 hours. Weather follows the season: rain, fog and storms in the warm months, snow and blizzards in winter. Every cave in the mountains is different inside. Your game saves automatically every few minutes and from the pause menu.</p>'}
$('pcard').addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.tagName==='INPUT')e.target.blur()});

// ================= PAUSE / MAP =================
function showPause(){paused=true;$('pause').hidden=false;renderPause()}
function resume(){paused=false;$('pause').hidden=true;requestLock()}
function renderPause(){const ps=[[1,'Sharp'],[0.5,'Retro'],[0.34,'Chunky']],ts=[1,2,5,20],vd=[[160,'Short'],[240,'Medium'],[320,'Far']];
 $('pausecard').innerHTML='<h2>Paused</h2><p class="mute">Day '+dayNum()+' · '+SEAS[SEASON]+' · '+WXT[weather.id].n+' · '+clockStr()+'</p>'
 +'<div class="set"><span>Pixel size</span>'+ps.map(p=>'<button data-s="px" data-v="'+p[0]+'" class="'+(pixelScale===p[0]?'pri':'')+'">'+p[1]+'</button>').join('')+'</div>'
 +'<div class="set"><span>Shadows</span><button data-s="sh" data-v="1" class="'+(shadowsOn?'pri':'')+'">On</button><button data-s="sh" data-v="0" class="'+(!shadowsOn?'pri':'')+'">Off</button></div>'
 +'<div class="set"><span>Effects</span><button data-s="fx" data-v="1" class="'+(post.on?'pri':'')+'">On</button><button data-s="fx" data-v="0" class="'+(!post.on?'pri':'')+'">Off</button></div>'+'<div class="set"><span>Time speed</span>'+ts.map(t=>'<button data-s="ts" data-v="'+t+'" class="'+(timeScale===t?'pri':'')+'">'+t+'×</button>').join('')+'</div>'
 +'<div class="set"><span>Detail distance</span>'+vd.map(p=>'<button data-s="vd" data-v="'+p[0]+'" class="'+(NEAR_R===p[0]?'pri':'')+'">'+p[1]+'</button>').join('')+'</div>'
 +'<div class="set"><span>Mouse sensitivity</span><button data-s="ms" data-v="-1">−</button><b style="width:44px;text-align:center">'+Math.round(sens*1000*10)/10+'</b><button data-s="ms" data-v="1">+</button></div>'
 +'<div class="set" style="margin-top:14px"><button class="pri" data-s="resume">Resume</button><button data-s="save" id="savebtn">Save game</button><button data-s="help">Field guide</button></div>'}
$('pausecard').addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;const s=b.dataset.s,v=+b.dataset.v;
 if(s==='resume')return resume();if(s==='help'){paused=false;$('pause').hidden=true;return openHelp()}
 if(s==='save'){b.textContent='Saving…';b.disabled=true;const ok=await saveGame();b.textContent=ok?'Saved':'Could not save';b.disabled=false;return}
 if(s==='px'){pixelScale=v;resize()}else if(s==='sh'){shadowsOn=!!v;for(const ch of chunks)ch._sh=null;for(const g of charPool)g.traverse(o=>{if(o.isMesh)o.castShadow=shadowsOn})}else if(s==='fx'){post.on=!!v;if(!post.on)$('vig2').style.display=''}else if(s==='ts')timeScale=v;else if(s==='vd'){NEAR_R=v;for(const ch of chunks)if(ch.lod)ch.dirty=true}else if(s==='ms')sens=clamp(sens+v*0.0004,0.0006,0.006);renderPause()});
let mapBase=null;
function drawMapBase(){const c=document.createElement('canvas');c.width=c.height=400;const x=c.getContext('2d'),img=x.createImageData(400,400);
 for(let j=0;j<400;j++)for(let i=0;i<400;i++){const wx=-HALF+i*4+2,wz=-HALF+j*4+2,h=getH(wx,wz),o=(j*400+i)*4;let r,g,b;
  if(h<0){r=58;g=150;b=214}else if(h>36){const s=clamp((h-36)/90,0,1);r=g=b=120+s*120}else{const f=forestD(wx,wz);r=120-f*70;g=196-f*70;b=84-f*40;if(h>12){r+=20;g+=10;b+=20}}
  img.data[o]=r;img.data[o+1]=g;img.data[o+2]=b;img.data[o+3]=255}x.putImageData(img,0,0);mapBase=c}
function drawMap(){const c=$('map'),x=c.getContext('2d');x.imageSmoothingEnabled=false;x.drawImage(mapBase,0,0);const m=v=>(v+HALF)/4;
 x.font='bold 11px Rubik,sans-serif';x.textAlign='center';
 for(const cv2 of caves){x.fillStyle='#ddd';x.fillRect(m(cv2.x)-3,m(cv2.z)-3,6,6)}
 for(const f of FARM.keys()){x.fillStyle='#7a5030';x.fillRect(m(cellX(f))-0.5,m(cellZ(f))-0.5,1,1)}
 for(const v of villages){const s=4+Math.min(8,v.people.length/4);x.fillStyle='#a77bff';x.fillRect(m(v.x)-s/2,m(v.z)-s/2,s,s);x.fillStyle='#fff';x.strokeStyle='#000';x.lineWidth=3;x.strokeText(v.name,m(v.x),m(v.z)-s);x.fillText(v.name,m(v.x),m(v.z)-s)}
 if(stand.b){x.fillStyle='#ffd34a';x.fillRect(m(stand.b.x)-2,m(stand.b.z)-2,4,4)}
 const px=inCave?m(player.ret.x):m(player.x),pz=inCave?m(player.ret.z):m(player.z);x.save();x.translate(px,pz);x.rotate(-player.yaw);x.fillStyle='#fff';x.strokeStyle='#000';x.lineWidth=1.5;x.beginPath();x.moveTo(0,-7);x.lineTo(5,5);x.lineTo(-5,5);x.closePath();x.fill();x.stroke();x.restore()}
$('mapw').addEventListener('mousedown',()=>{mapOpen=false;$('mapw').hidden=true;requestLock()});

// ================= CHARACTER MESHES =================
function toolGeo(kind,tier){const c=TIERC[clamp(tier,0,5)],w=0x6b4a2e;
 if(kind==='rod')return merge([part(G.cyl5,0,0.6,0,0.025,1.45,0.025,0x3a2a1a),part(G.box,0,0.1,0.05,0.08,0.08,0.08,0x888888),part(G.box,0,1.33,0,0.04,0.04,0.04,0xdddddd)]);
 if(kind==='axe')return merge([part(G.box,0,0.35,0,0.06,0.8,0.06,w),part(G.box,0.11,0.66,0,0.22,0.2,0.05,c)]);
 if(kind==='pick')return merge([part(G.box,0,0.35,0,0.06,0.8,0.06,w),part(G.box,0,0.7,0,0.5,0.07,0.07,c,0,0,0.12)]);
 if(kind==='hoe')return merge([part(G.box,0,0.45,0,0.05,1,0.05,w),part(G.box,0.08,0.92,0,0.2,0.05,0.12,c)]);
 if(kind==='shovel')return merge([part(G.box,0,0.4,0,0.05,0.85,0.05,w),part(G.box,0,0.92,0,0.22,0.28,0.03,c)]);
 if(kind==='sword')return merge([part(G.box,0,0.08,0,0.06,0.22,0.06,0x3a2a1a),part(G.box,0,0.2,0,0.26,0.04,0.06,0x8a7a5a),part(G.box,0,0.62,0,0.07,0.8,0.02,c)]);
 if(kind==='seeds')return merge([part(G.ico,0,0.12,0,0.13,0.15,0.13,0xa0784a),part(G.box,0,0.27,0,0.05,0.05,0.05,0x6aa84f)]);
 if(kind==='stand')return merge([part(G.box,0,0.15,0,0.3,0.2,0.2,0x9a6b3c),part(G.box,0,0.3,0,0.32,0.06,0.22,0xa77bff)]);
 if(kind==='spear')return merge([part(G.box,0,0.5,0,0.05,1.5,0.05,w),part(G.cone4,0,1.32,0,0.07,0.25,0.07,0xb8bcc4)]);
 return merge([part(G.box,0,0.08,0,0.13,0.16,0.14,0xf2c8a0)])}
const vm=new THREE.Group();camera.add(vm);vm.position.set(0.38,-0.42,-0.62);
const vmRod=new THREE.Mesh(toolGeo('rod',0),MV);let vmKey='';const vmTool=new THREE.Mesh(toolGeo('axe',0),MV);vm.add(vmRod,vmTool);vmRod.rotation.set(-0.55,0.2,0.1);vmTool.rotation.set(-0.25,0.35,0.15);
const vmGeoCache={};
function updViewmodel(dt){const t=TOOLS[player.sel],tier=player.tools[t]==null?0:player.tools[t];vm.visible=!player.dead;vmRod.visible=t==='rod';vmTool.visible=t!=='rod';
 const kind=t==='stand'&&!player.hasStand?'hand':['axe','pick','hoe','shovel','sword'].includes(t)&&tier<0?'hand':t;const key=kind+tier;if(t!=='rod'&&key!==vmKey){vmKey=key;vmTool.geometry=vmGeoCache[key]||(vmGeoCache[key]=toolGeo(kind,tier))}
 if(player.swing>0)player.swing=Math.max(0,player.swing-dt);const s=player.swingT?Math.sin((1-player.swing/player.swingT)*Math.PI):0;
 const bob=player.moving&&player.ground?Math.sin(player.bob*2)*0.02:0;vm.position.set(0.38+bob,-0.42+Math.abs(bob),-0.62);vm.rotation.x=-s*1.1;
 if(fishing.st==='reel')vm.rotation.x=0.25+Math.sin(totalT*20)*0.03}
const charPool=[],shadePool=[];const _sph=new THREE.Sphere();
function makeChar(){const g=new THREE.Group(),M=(geo,c,sx,sy,sz,x,y,z)=>{const m=new THREE.Mesh(geo,matC(c));m.scale.set(sx,sy,sz);m.position.set(x,y,z);return m};
 const torso=M(G.box,0xffffff,0.52,0.62,0.3,0,1.08,0),head=M(G.box,0xf2c8a0,0.38,0.38,0.36,0,1.6,0),hair=M(G.box,0x2a1a10,0.41,0.13,0.39,0,1.82,0),hat=M(G.cone4,0x9b6bff,0.32,0.4,0.32,0,2.08,0),pack=M(G.box,0x8b5a2b,0.4,0.4,0.22,0,1.1,-0.28);hat.rotation.y=Math.PI/4;
 const limb=(x,y,len,c,w)=>{const p=new THREE.Group();p.position.set(x,y,0);const m=M(G.box,c,w,len,w,0,-len/2,0);p.add(m);g.add(p);p.userData.m=m;return p};
 const legL=limb(-0.13,0.78,0.78,0x3a3a48,0.2),legR=limb(0.13,0.78,0.78,0x3a3a48,0.2),armL=limb(-0.34,1.36,0.6,0xffffff,0.16),armR=limb(0.34,1.36,0.6,0xffffff,0.16);
 const tool=new THREE.Mesh(toolGeo('axe',0),MV);tool.position.set(0,-0.55,0.05);tool.rotation.x=Math.PI/2;armR.add(tool);
 const eyes=new THREE.Mesh(merge([part(G.box,0.09,1.63,0.185,0.07,0.07,0.02,0x1a1a1a),part(G.box,-0.09,1.63,0.185,0.07,0.07,0.02,0x1a1a1a)]),MV);
 g.add(torso,head,hair,hat,pack,eyes);g.traverse(o=>{if(o.isMesh)o.castShadow=true});g.userData={torso,head,hair,hat,pack,legL,legR,armL,armR,tool,tk:''};g.visible=false;scene.add(g);return g}
function makeShade(){const g=new THREE.Group(),mat=new THREE.MeshLambertMaterial({vertexColors:true,emissive:0x000000});
 const body=new THREE.Mesh(merge([part(G.box,0,0.95,0,0.75,0.6,1.5,0x2a1e3c),part(G.box,0,1.2,0.95,0.6,0.5,0.6,0x33264a),part(G.cone4,0.2,1.55,0.85,0.1,0.32,0.1,0x2a1e3c),part(G.cone4,-0.2,1.55,0.85,0.1,0.32,0.1,0x2a1e3c),part(G.box,0,1.15,-0.95,0.15,0.15,0.8,0x2a1e3c,0,0.5),part(G.cone4,0,1.32,0,0.16,0.3,0.6,0x4a3866)]),mat);
 const eyes=new THREE.Mesh(merge([part(G.box,0.16,1.28,1.26,0.11,0.08,0.04),part(G.box,-0.16,1.28,1.26,0.11,0.08,0.04)],false),new THREE.MeshBasicMaterial({color:0xd9a8ff}));
 g.add(body,eyes);const legs=[];for(const[x,z]of[[-0.25,0.55],[0.25,0.55],[-0.25,-0.55],[0.25,-0.55]]){const p=new THREE.Group();p.position.set(x,0.7,z);const m=new THREE.Mesh(G.box,matC(0x1e1530));m.scale.set(0.16,0.7,0.16);m.position.y=-0.35;p.add(m);g.add(p);legs.push(p)}
 g.userData={mat,legs};g.visible=false;scene.add(g);return g}
for(let i=0;i<44;i++)charPool.push(makeChar());for(let i=0;i<10;i++)shadePool.push(makeShade());
const WORKA=new Set(['chop','mine','till','build','harvest','plant']);
function renderChars(){let used=0;if(!inCave){const c=[];for(const n of npcs){if(n.hidden||n.gone)continue;const dx=n.x-player.x,dz=n.z-player.z,d2=dx*dx+dz*dz;if(d2>150*150)continue;_sph.center.set(n.x,n.y+1,n.z);_sph.radius=1.3;if(!frustum.intersectsSphere(_sph))continue;c.push([d2,n])}
 c.sort((a,b)=>a[0]-b[0]);for(const[,n]of c){if(used>=charPool.length)break;const g=charPool[used++],u=g.userData;g.visible=true;g.position.set(n.x,n.y,n.z);g.rotation.y=n.ry;
  u.torso.material=matC(n.elder?0x6d3fe0:n.shirt);u.armL.userData.m.material=u.armR.userData.m.material=u.torso.material;u.head.material=matC(n.skin);u.hair.material=matC(n.hair);u.hat.visible=n.elder;
  u.pack.visible=!!n.carry;if(n.carry)u.pack.material=matC(GOODC[n.carry]||0x8b5a2b);
  const tk=n.job==='wood'?'axe':n.job==='stone'?'pick':n.job==='farm'?'hoe':n.job==='fish'?'rod':n.job==='guard'?'spear':n.job==='build'?'shovel':'';const v=villages[n.v],tier=v?v.tier:0;
  if(u.tk!==tk+tier){u.tk=tk+tier;u.tool.visible=!!tk;if(tk)u.tool.geometry=vmGeoCache['n'+tk+tier]||(vmGeoCache['n'+tk+tier]=toolGeo(tk,tier))}
  const walking=n.st==='go',work=n.st==='act'&&WORKA.has(n.act),sw=walking?Math.sin(n.walk)*0.7:0;
  u.legL.rotation.x=sw;u.legR.rotation.x=-sw;u.armL.rotation.x=-sw*0.7;u.armR.rotation.x=work?-1.3+Math.sin(totalT*9+n.id)*0.9:n.st==='act'&&n.act==='fish'?-1.1:sw*0.7}}
 for(let i=used;i<charPool.length;i++)charPool[i].visible=false;
 let su=0;if(!inCave)for(const e of enemies){if(su>=shadePool.length)break;_sph.center.set(e.x,e.y+1,e.z);_sph.radius=1.6;if(!frustum.intersectsSphere(_sph))continue;const g=shadePool[su++],u=g.userData;g.visible=true;
  g.position.set(e.x,e.y-(e.burn?e.burn*0.8:0),e.z);g.rotation.y=e.ry;const sc=e.dying?Math.max(0.01,1-e.dying*1.25):1;g.scale.set(sc,sc,sc);u.mat.emissive.setHex(e.hit>0?0x884444:0x000000);
  const sw=Math.sin(e.walk)*0.6;u.legs[0].rotation.x=u.legs[3].rotation.x=sw;u.legs[1].rotation.x=u.legs[2].rotation.x=-sw}
 for(let i=su;i<shadePool.length;i++)shadePool[i].visible=false}

// ================= HUD & LABELS =================
const lblPool=[];let lblUsed=0;const _lp=new THREE.Vector3();
function lbl(x,y,z,text,cls){_lp.set(x-eye.x,y-eye.y,z-eye.z);if(_lp.dot(dir)<0.5)return;_v.set(x,y,z).project(camera);if(Math.abs(_v.x)>1.1||Math.abs(_v.y)>1.1)return;
 let el=lblPool[lblUsed];if(!el){el=document.createElement('div');$('labels').appendChild(el);lblPool.push(el)}lblUsed++;const c='lbl '+(cls||'');if(el.className!==c)el.className=c;if(el.textContent!==text)el.textContent=text;el.style.display='';el.style.left=((_v.x+1)/2*innerWidth)+'px';el.style.top=((1-_v.y)/2*innerHeight)+'px'}
function drawLabels(){lblUsed=0;camera.getWorldPosition(eye);camera.getWorldDirection(dir);
 if(!inCave){for(const v of villages){const d=Math.hypot(v.x-player.x,v.z-player.z);if(d<150&&d>6)lbl(v.x,getH(v.x,v.z)+7,v.z,v.name+' · '+titleOf(v)+' · '+v.people.length,'v')}
  for(const n of npcs)if(n.sayT>0&&!n.hidden&&Math.hypot(n.x-player.x,n.z-player.z)<30)lbl(n.x,n.y+2.4,n.z,n.say,'')}
 for(const f of floats)lbl(f.x,f.y,f.z,f.text,f.cls);
 for(let i=lblUsed;i<lblPool.length;i++)if(lblPool[i].style.display!=='none')lblPool[i].style.display='none'}
const ICON={rod:'<path d="M4 20L19 4"/><circle cx="7" cy="17" r="2.4"/><path d="M19 4v9q0 3-2 3"/>',
 axe:'<path d="M6 21L16 6"/><path d="M13 3q7 1 7 8l-6-3z" fill="@" stroke="none"/>',pick:'<path d="M8 21L15 8"/><path d="M4 9q8-8 16 0" stroke="@" stroke-width="3"/>',
 hoe:'<path d="M7 21L15 5"/><path d="M15 5l5 3-2 3" stroke="@" stroke-width="3"/>',shovel:'<path d="M12 3v11"/><path d="M8 14h8v4q-4 5-8 0z" fill="@" stroke="none"/>',
 sword:'<path d="M12 2v14" stroke="@" stroke-width="3"/><path d="M8 16h8M12 16v5"/>',seeds:'<path d="M7 9q5-5 10 0v8q-5 5-10 0z" fill="#a0784a" stroke="none"/><path d="M10 6l2 3 2-3"/>',
 stand:'<path d="M4 9h16l-2-4H6z" fill="#a77bff" stroke="none"/><path d="M6 9v11M18 9v11M5 15h14"/>'};
function buildHotbar(){$('hotbar').innerHTML=TOOLS.map(t=>'<div><svg viewBox="0 0 24 24"></svg><b></b></div>').join('')}
function updHotbar(){const P=player;[...$('hotbar').children].forEach((el,i)=>{const t=TOOLS[i],tier=P.tools[t];const own=t==='seeds'?true:t==='stand'?P.hasStand:tier>=0;el.className=(i===P.sel?'sel ':'')+(own?'':'lock');
 const col=tier!=null&&tier>=0?'#'+TIERC[tier].toString(16).padStart(6,'0'):'#888';el.querySelector('svg').innerHTML=ICON[t].replace(/@/g,col);el.querySelector('b').textContent=t==='seeds'?P.seeds[P.seedSel]:''})}
function crossState(){const o=tgt.obj;if(fishing.st==='bite')return'bite';if(o&&o.t<4.8&&o.kind!=='tree'&&o.kind!=='rock')return'on';if(o&&o.t<3.6)return'on';if(tgt.crop>=0&&FARM.get(tgt.crop).crop&&FARM.get(tgt.crop).g>=1)return'on';return''}
let hudAcc=0;
function updHud(dt){const P=player;$('hpf').style.width=Math.max(0,P.hp)+'%';$('hpt').textContent=Math.max(0,Math.ceil(P.hp))+'%';$('fdf').style.width=P.food+'%';$('wtf').style.width=P.water+'%';
 const cs=crossState();if($('cross').className!==cs)$('cross').className=cs;
 hudAcc-=dt;if(hudAcc>0)return;hudAcc=0.15;
 $('topl').innerHTML='Day '+dayNum()+' · '+clockStr()+'<span>'+SEAS[SEASON]+' · '+(inCave&&cd?esc(cd.th.n):WXT[weather.id].n)+'</span>';
 $('bucket').textContent=P.gold+' gold · '+P.bucket.length+'/'+P.bucketCap+' fish'+(P.inv.wood?' · '+P.inv.wood+' wood':'')+(P.inv.stone?' · '+P.inv.stone+' stone':'');
 if(fishing.st!=='reel')$('fishui').hidden=true}

// ================= MAIN LOOP =================
let last=performance.now(),simAcc=0,wasNight=false,autoT=0,mistT=0;
function onSeason(s){SEASON=s;for(const ch of chunks)ch.dirty=true;if(s===3){for(const[k,pl]of FARM)if(pl.crop){pl.crop=null;pl.g=0}log('Winter has come. Fields freeze and crops wither.')}else log(SEAS[s]+' has arrived.');
 for(const v of villages){if(v.elder)elect(v,true);assignJobs(v)}}
function playerUpdate(dt){const p=player;if(p.cd>0)p.cd-=dt;if(p.drinkCd>0)p.drinkCd-=dt;
 if(p.dead){p.deadT-=dt;if(p.deadT<=0)respawn();return}
 const frozen=uiOpen||mapOpen;let mx=0,mz=0;if(!frozen){if(keys.KeyW)mz-=1;if(keys.KeyS)mz+=1;if(keys.KeyA)mx-=1;if(keys.KeyD)mx+=1;if(keys.ArrowLeft)p.yaw+=dt*2.2;if(keys.ArrowRight)p.yaw-=dt*2.2;if(keys.ArrowUp)p.pitch=clamp(p.pitch+dt*1.6,-1.5,1.5);if(keys.ArrowDown)p.pitch=clamp(p.pitch-dt*1.6,-1.5,1.5)}
 const wl=waterLevel();p.swim=groundAt(p.x,p.z)<wl-1.25;const sprint=(keys.ShiftLeft||keys.ShiftRight)&&TOOLS[p.sel]!=='shovel';const W=weather.cur;
 const sp=(p.swim?2.8:sprint&&p.food>5&&p.water>5?8.5:5)*(fishing.st==='reel'?0.35:1)*(inCave?1:1-W.snow*W.wind*0.15);const l=Math.hypot(mx,mz);
 if(l){mx/=l;mz/=l;const s=Math.sin(p.yaw),c=Math.cos(p.yaw);const dx=(mx*c+mz*s)*sp*dt,dz=(-mx*s+mz*c)*sp*dt;let x=p.x+dx,z=p.z+dz;
  if(inCave){const lim=p.y+1.0;if(caveH(x,z)>lim){if(caveH(p.x+dx,p.z)<=lim){z=p.z}else if(caveH(p.x,p.z+dz)<=lim){x=p.x}else{x=p.x;z=p.z}}}
  const r=collide(x,z);p.x=r[0];p.z=r[1];p.moving=true;p.bob+=dt*sp*1.6}else p.moving=false;
 if(inCave){p.x=clamp(p.x,-CGH+3,CGH-3);p.z=clamp(p.z,-CGH+3,CGH-3)}else{p.x=clamp(p.x,-785,785);p.z=clamp(p.z,-785,785)}
 const g=groundAt(p.x,p.z);
 if(p.swim){p.vy=0;p.y=Math.max(g,wl-1.3+(keys.Space?0.35:0));p.ground=false}
 else{p.vy-=24*dt;p.y+=p.vy*dt;if(p.y<=g){p.y=g;p.vy=0;p.ground=true}else p.ground=p.y-g<0.08;if(keys.Space&&p.ground&&!frozen){p.vy=7.5;p.ground=false}}
 if(inCave&&caveCell(p.x,p.z)===3&&p.y<CY+0.3){hurtPlayer(dt*15,true);if(R()<dt*4){$('vig').style.opacity=0.8;setTimeout(()=>$('vig').style.opacity=0,150)}}
 const cold=inCave?0:W.snow*0.6;const m=(sprint&&p.moving?1.8:1);p.food=Math.max(0,p.food-dt*0.12*m*(1+cold));p.water=Math.max(0,p.water-dt*0.17*m*(SEASON===1&&!isNight()&&W.cloud<0.5?1.25:1));
 if(p.food<=0||p.water<=0)hurtPlayer(dt*0.8,true);else if(p.food>40&&p.water>40&&p.hp<100)p.hp=Math.min(100,p.hp+dt*0.5);
 camera.position.set(p.x,p.y+1.65+(p.moving&&p.ground?Math.sin(p.bob*2)*0.05:0),p.z);camera.rotation.set(p.pitch,p.yaw,0)}
function collide(x,z){const push=(ox,oz,r)=>{const dx=x-ox,dz=z-oz,d=Math.hypot(dx,dz),m=r+0.35;if(d<m&&d>1e-4){x=ox+dx/d*m;z=oz+dz/d*m}};
 if(inCave){for(const r of curCave.rocks)if(r.alive)push(r.x,r.z,0.85*r.s);return[x,z]}
 for(const ch of chunksNear(x,z,3)){for(const t of ch.trees)if(t.alive&&t.g>0.45&&Math.abs(t.x-x)<2&&Math.abs(t.z-z)<2)push(t.x,t.z,0.32*t.s);
  for(const r of ch.rocks)if(r.alive&&Math.abs(r.x-x)<3&&Math.abs(r.z-z)<3)push(r.x,r.z,0.85*r.s);
  for(const b of ch.builds)if(Math.abs(b.x-x)<9&&Math.abs(b.z-z)<9)push(b.x,b.z,b.type==='fire'?0.9:b.type==='stand'?1.3:b.rad*0.82)}
 forCells(x,z,2.5,k=>{if(OCC[k]!==4)return;const f=FENCE.get(k);if(f&&f.built&&!f.gate)push(cellX(k),cellZ(k),0.72)});return[x,z]}
function animGates(dt){for(const ch of chunks){if(!ch.near)continue;for(const g of ch.near.userData.gates){let near=Math.hypot(player.x-g.x,player.z-g.z)<3;if(!near)for(const n of npcs)if(!n.hidden&&Math.abs(n.x-g.x)<2.6&&Math.abs(n.z-g.z)<2.6){near=true;break}
  g.o=clamp(g.o+(near?dt*3:-dt*1.5),0,1);g.piv.rotation.y=-g.o*1.6}}}
function updFireLight(){if(inCave){fireLight.intensity=0;return}let best=null,bd=70;for(const v of villages){const d=Math.hypot(v.x-player.x,v.z-player.z);if(d<bd){bd=d;best=v}}
 const dark=isNight()||weather.cur.dark>0.4;if(best&&dark){fireLight.position.set(best.x,getH(best.x,best.z)+1.6,best.z);fireLight.intensity=1.6+Math.sin(totalT*13)*0.25+Math.sin(totalT*7.3)*0.2}else fireLight.intensity=0}
function frame(now){requestAnimationFrame(frame);const rdt=Math.min(0.05,Math.max(0,(now-last)/1000));last=now;
 if(running&&!paused){const dt=rdt*timeScale;totalT+=dt;const s=seasonOf(totalT);if(s!==SEASON)onSeason(s);
  const n=isNight();if(n!==wasNight){wasNight=n;log(n?'Night falls. Shades stir in the deep forest.':'Dawn breaks over the forest.')}
  weatherTick(dt);playerUpdate(rdt);fishUpdate(rdt);pathTick();
  for(let i=0;i<npcs.length;i++)npcUpdate(npcs[i],dt);for(const e of enemies)enemyUpdate(e,dt);
  simAcc+=dt;let guard=0;while(simAcc>=1&&guard++<40){worldTick(1);simAcc-=1}
  if(!uiOpen)pickTarget();
  fxUpdate(rdt);windU.uTime.value+=rdt;windU.uWind.value=0.25+weather.cur.wind;
  for(const f of falls)if(f.foam)f.foam.position.y=f.fy+0.08+Math.sin(totalT*4+f.a)*0.06;if(fallTex)fallTex.offset.y-=rdt*0.9;
  mistT-=rdt;if(mistT<=0&&!inCave){mistT=0.2;for(const f of falls){if(f.fx!=null&&Math.hypot(f.fx-player.x,f.fz-player.z)<70)chips(f.fx+rr(-2,2),f.fy+0.3,f.fz+rr(-2,2),0xf4fbff,2)}}
  if(!inCave)updateWater(totalT,player.x,player.z,1+weather.cur.wind*1.6);
  detU.uP.value.set(player.x,player.y,player.z);
  for(const ch of chunks)if(ch.near){const fl=ch.near.getObjectByName('flame');if(fl){fl.scale.y=0.85+Math.sin(totalT*17+ch.id)*0.2}}
  animGates(rdt);updFireLight();
  if(inCave){caveLight.position.set(player.x,player.y+2.2,player.z);caveLight.intensity=1.5;caveLight.color.setHex(0xffc888);hemi.intensity=0.3;hemi.color.setHex(cd?cd.th.light:0xffffff);amb.intensity=0.35;scene.fog.color.setHex(cd?cd.th.bg:0);scene.fog.near=4;scene.fog.far=70}else caveLight.intensity=0;
  autoT+=rdt;if(autoT>150){autoT=0;saveGame()}}
 updateSky(rdt);
 if(running){updateChunks(player.x,player.z,firstFrames>0?60:5);if(firstFrames>0)firstFrames--;renderChars();updViewmodel(rdt);drawLabels();updHud(rdt)}
 renderFrame()}

// ================= INIT =================
async function init(){const btn=$('start'),tick=()=>new Promise(r=>setTimeout(r,0));
 try{genLayout();assignCaveThemes();
 for(let j=0;j<GN;j+=40){genRows(j,Math.min(GN,j+40));btn.textContent='Loading '+Math.round(j/GN*80)+'%';await tick()}
 initChunks();for(const ch of chunks)populate(ch);btn.textContent='Loading 90%';await tick();
 buildFalls();buildCaveEntrances();H0=H.slice();WT0=WT.slice();
 btn.textContent='New game';btn.disabled=false;initStore().then(checkSave);checkSave()}catch(err){btn.textContent='Error';console.error(err)}}
let saveStr=null,checking=false;
async function checkSave(){if(checking||running)return;checking=true;const s=await readSave();checking=false;if(s&&!running){saveStr=s;$('cont').hidden=false}}
function newGame(){const l0=lakes[0];let sp=null;for(let a=0;a<96&&!sp;a++){const ang=a/96*TAU,x=l0.x+Math.cos(ang)*(l0.r+7),z=l0.z+Math.sin(ang)*(l0.r+7),h=getH(x,z);if(h>0.7&&h<4&&slopeAt(x,z)<1.6)sp={x,z}}
 if(!sp)sp={x:l0.x+l0.r+9,z:l0.z};clearTrees(sp.x,sp.z,5);player.x=sp.x;player.z=sp.z;player.y=getH(sp.x,sp.z);player.spawn={x:sp.x,z:sp.z};player.yaw=Math.atan2(sp.x-l0.x,sp.z-l0.z);
 const grp=n=>{const a=[];for(let i=0;i<n;i++){const p=makePerson(-1,0,0);a.push(p);npcs.push(p)}return a};
 const s=findSite(sp.x,sp.z,{avoid:sp,avoidR:45,maxD:170})||findSite(sp.x,sp.z,{avoid:sp,avoidR:45,maxD:320});if(s)foundVillage(s.x,s.z,grp(6),{houses:2,market:true});
 for(let i=0;i<2;i++){const s2=findSite(rr(-300,300),rr(-300,300),{});if(s2)foundVillage(s2.x,s2.z,grp(4),{houses:2})}
 for(const n of npcs){const v=villages[n.v];if(v){n.x=v.x+rr(-6,6);n.z=v.z+rr(-6,6);n.y=getH(n.x,n.z)}else n.gone=true}
 for(const v of villages)tryCreateField(v);SEASON=seasonOf(totalT);begin()}
function begin(){drawMapBase();buildHotbar();updHotbar();camera.position.set(player.x,player.y+1.65,player.z);camera.rotation.set(player.pitch,player.yaw,0);wasNight=isNight();
 $('title').hidden=true;running=true;firstFrames=60;requestLock();sfx('cast')}
$('start').addEventListener('click',()=>{if(!running)newGame()});
$('cont').addEventListener('click',async()=>{if(running||!saveStr)return;const b=$('cont');b.textContent='Loading';b.disabled=true;try{const S=await unpackSave(saveStr);applySave(S);begin()}catch(err){console.error(err);b.textContent='Save unreadable';b.disabled=true}});
requestAnimationFrame(frame);init();
