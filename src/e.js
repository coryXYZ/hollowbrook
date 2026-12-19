// ================= PLAYER DATA =================
const CY=-400;
const GOODC={meat:0xc0392b,leather:0x6e4024,wool:0xf2efe6,wood:0x8b5a2b,stone:0x8d9096,crops:0xe8c860,fish:0x5aa0d8,copper:0xc27a4e,tin:0xb9c3cc,iron:0x9a6450,coal:0x34343a,gold:0xe9c34a,gems:0x9b6bff,loot:0x77726a,coin:0xe9c34a,bronze:0xc89a3a,steel:0xdde3ea};
const player={x:0,y:5,z:0,vy:0,yaw:0,pitch:0,hp:100,food:100,water:100,gold:25,ground:true,swim:false,dead:false,deadT:0,moving:false,bob:0,
 inv:Array(16).fill(null),armor:{helm:null,chest:null,legs:null,boots:null},sel:0,cd:0,swing:0,swingT:0,spawn:{x:0,z:0},drinkCd:0,ret:null};
const stand={b:null,stock:{},price:{},recent:{},customers:0};

// ================= AUDIO / FX =================
const toastEl=document.createElement('div');toastEl.className='hud';toastEl.style.cssText='left:50%;bottom:150px;transform:translateX(-50%);font-weight:600;background:#000b;padding:5px 12px;border-radius:5px;text-shadow:none;max-width:90vw;text-align:center;transition:opacity .4s;opacity:0';document.body.appendChild(toastEl);
let toastT=0;function toast(m){toastEl.textContent=m;toastEl.style.opacity=1;toastT=3}
const floats=[];function floatText(x,y,z,text,cls){floats.push({x,y,z,text,cls,t:2})}
const parts=[];const partG=G.box;
function chips(x,y,z,col,n){for(let i=0;i<n;i++){const m=new THREE.Mesh(partG,matC(col));m.scale.setScalar(rr(0.08,0.16));m.position.set(x,y,z);scene.add(m);parts.push({m,vx:rr(-2,2),vy:rr(2,4.5),vz:rr(-2,2),t:0.8})}}
function fxUpdate(dt){for(let i=parts.length-1;i>=0;i--){const p=parts[i];p.t-=dt;p.vy-=12*dt;p.m.position.x+=p.vx*dt;p.m.position.y+=p.vy*dt;p.m.position.z+=p.vz*dt;if(p.t<=0){scene.remove(p.m);parts.splice(i,1)}}
 // falling trees: a slow creaking lean, then the fall speeds up, slams down, bounces once and settles
 for(let i=fallers.length-1;i>=0;i--){const f=fallers[i];f.t+=dt;const T1=1.25,TI=T1+1.12;let a;
  if(f.t<T1){const u=f.t/T1;a=0.13*u*u+Math.sin(f.t*17)*0.006*u}else if(f.t<TI){const u=f.t-T1;a=0.13+u*u*1.15}else{const u=f.t-TI;a=Math.PI/2-0.04-Math.abs(Math.sin(u*7))*0.09*Math.exp(-u*3.2)}
  a=Math.min(a,Math.PI/2-0.04+0.0);f.g.rotation.set(f.dz*a,f.g.rotation.y,-f.dx*a);
  if(!f.hit&&f.t>=TI){f.hit=true;const L=7*f.s,ix=f.g.position.x+f.dx*L*0.6,iz=f.g.position.z+f.dz*L*0.6,iy=f.g.position.y;sfx('treeslam',ix,iy+0.5,iz,{ref:16,max:110});
   for(let k=0;k<5;k++){const u=0.25+k*0.18;chips(f.g.position.x+f.dx*L*u+rr(-0.8,0.8),iy+0.3,f.g.position.z+f.dz*L*u+rr(-0.8,0.8),k<2?0x9a8a6a:f.leaf,5)}
   const d=Math.hypot(ix-player.x,iz-player.z);if(d<22)shakeT=Math.max(shakeT,0.45*(1-d/22))}
  if(f.t>TI+2.2){f.g.position.y-=dt*0.9;if(f.t>TI+3.4){world.remove(f.g);fallers.splice(i,1)}}}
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
const waterLevel=(x,z)=>inCave?CY-0.3:wsAt(x==null?player.x:x,z==null?player.z:z);
const isWaterAt=(x,z)=>inCave?(caveCell(x,z)===2&&caveH(x,z)<CY-0.35?3:0):waterType(x,z);

// ================= INPUT =================
const keys={};let mouseL=false,locked=false,noLock=false,lockFails=0,lockEver=false,uiOpen=false,mapOpen=false,sens=0.0022,firstFrames=60;
// Pointer lock: the game only turns the camera while the mouse is captured. If capture is refused (for example straight after
// pressing Esc, when browsers block an immediate re-capture), the camera stays still and the next click captures it.
// The no-capture fallback is used only where capture has never worked (the API is missing or the page is not allowed to capture).
function lockErr(){lockFails++;if(!lockEver){noLock=true;document.body.classList.add('nolock')}}
function requestLock(){if(noLock&&!lockEver)return;if(!cv.requestPointerLock){noLock=true;document.body.classList.add('nolock');return}if(document.pointerLockElement===cv)return;try{const p=cv.requestPointerLock();if(p&&p.catch)p.catch(lockErr)}catch(err){lockErr()}}
let selfUnlock=false;function unlockSelf(){if(document.pointerLockElement){selfUnlock=true;document.exitPointerLock()}}
document.addEventListener('pointerlockchange',()=>{locked=document.pointerLockElement===cv;document.body.classList.toggle('locked',locked);if(!locked&&selfUnlock){selfUnlock=false;return}if(locked){lockFails=0;lockEver=true;noLock=false;document.body.classList.remove('nolock')}if(!locked&&running&&!uiOpen&&!mapOpen&&!paused)showPause()});
document.addEventListener('pointerlockerror',lockErr);
addEventListener('mousemove',e=>{if(!running||paused||uiOpen||mapOpen)return;if(locked||noLock){player.yaw-=e.movementX*sens;player.pitch=clamp(player.pitch-e.movementY*sens,-1.5,1.5)}});
addEventListener('contextmenu',e=>{if(running&&!uiOpen)e.preventDefault()});
// any click on the game view (canvas or HUD) captures the mouse
addEventListener('mousedown',e=>{audioInit();if(!running||paused||uiOpen||mapOpen)return;if(e.target.closest&&e.target.closest('#panel,#pause,#mapw,#title'))return;e.preventDefault();
 if(!locked&&!noLock){requestLock();return}if(e.button===0){mouseL=true;useTool(false)}else if(e.button===2)useTool(true)});
addEventListener('mouseup',e=>{if(e.button===0)mouseL=false});
addEventListener('wheel',e=>{if(!running||paused||uiOpen)return;player.sel=(player.sel+(e.deltaY>0?1:-1)+8)%8;onSel()},{passive:true});
addEventListener('keydown',e=>{if(!running)return;const tag=e.target&&e.target.tagName;if(tag==='INPUT')return;
 if(e.code==='Tab')e.preventDefault();
 if(uiOpen){if(e.code==='Escape'||e.code==='KeyE'||e.code==='KeyH'||(e.code==='KeyJ'&&panelKind==='journal')||((e.code==='Tab'||e.code==='KeyI')&&(panelKind==='inv'||panelKind==='cook')))closePanel();return}
 if(mapOpen){if(e.code==='KeyM'||e.code==='Escape'){mapOpen=false;$('mapw').hidden=true;requestLock()}return}
 if(paused){if(e.code==='Escape')resume();return}
 keys[e.code]=true;
 if(e.code.startsWith('Digit')){const i=+e.code.slice(5)-1;if(i>=0&&i<8){player.sel=i;onSel()}}
 else if(e.code==='KeyE')interact();else if(e.code==='KeyF')eat();else if(e.code==='KeyR'){ghostRot+=Math.PI/2;if(ghostRot>Math.PI*1.99)ghostRot=0}
 else if(e.code==='KeyQ')dropOne();
 else if(e.code==='Tab'||e.code==='KeyI')openInventory(null);
 else if(e.code==='KeyM'){mapOpen=true;drawMap();$('mapw').hidden=false;unlockSelf()}
 else if(e.code==='KeyH')openHelp();else if(e.code==='KeyJ')openJournal();else if(e.code==='KeyG')giveGift();else if(e.code==='Escape'&&noLock)showPause();
 if(e.code==='Space'||e.code.startsWith('Arrow'))e.preventDefault()});
addEventListener('keyup',e=>{keys[e.code]=false});
addEventListener('blur',()=>{for(const k in keys)keys[k]=false;mouseL=false});
function onSel(){const d=heldDef();if(!d||d.tool!=='rod')endFish();updHotbar()}
function dropOne(){const s=held();if(!s)return;spawnDrop(s.id,1,player.x+dir.x*1.5,player.y+1.2,player.z+dir.z*1.5,s.d);s.n--;if(!s.n)player.inv[player.sel]=null;updHotbar()}

// ================= TARGETING =================
const eye=new THREE.Vector3(),dir=new THREE.Vector3();let tgt={obj:null,ter:null,wat:null,crop:-1,piece:null};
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
  for(const e of enemies)if(!e.dying&&!e.burn){const sc=ETIER[e.tier||0].sc;test(e.x,e.y,e.y+1.6*sc,e.z,0.9*sc,'enemy',e)}
  for(const a of animals)if(Math.abs(a.x-player.x)<8&&Math.abs(a.z-player.z)<8){const s=a.sp==='chicken'?0.35:a.sp==='cow'?1:0.75;test(a.x,a.y,a.y+1.5*s,a.z,0.75*s,'animal',a)}
  for(const c of caves)if(Math.abs(c.x-player.x)<10&&Math.abs(c.z-player.z)<10)test(c.x,c.y-1,c.y+3.6,c.z,2.2,'cave',c)}
 // terrain
 // building pieces
 let piece=null;if(!inCave)for(const ch of chunksNear(player.x,player.z,9))for(const p of ch.pieces||[]){if(Math.abs(p.x-eye.x)>10||Math.abs(p.z-eye.z)>10)continue;for(const b of pieceBoxes(p,true)){const h=rayOBB(eye,dir,b);if(h&&h.t<9&&(!piece||h.t<piece.t))piece={t:h.t,top:h.top,p}}}
 if(piece&&piece.t<bt){bt=piece.t;best={kind:'piece',obj:piece.p,t:piece.t}}
 // breakable plants, logs and pebbles close by
 if(!inCave&&bt>0.6){let db=3.4,dh=null;for(const ch of chunksNear(player.x,player.z,5)){const D=ch.decor;if(!D||ch.lod!==1)continue;for(const kind of DKINDS){const rad=DRAD[kind],hy=DHY[kind];for(const o of D[kind]){const dx=o[0]-eye.x,dz=o[2]-eye.z;if(dx>4||dx<-4||dz>4||dz<-4)continue;const sc=kind==='tuft'?Math.min(1.6,o[6]):1,cy=o[1]+hy*sc-eye.y,t=dx*dir.x+cy*dir.y+dz*dir.z;if(t<0.3||t>=db)continue;const px=dx-dir.x*t,py=cy-dir.y*t,pz=dz-dir.z*t;if(px*px+py*py+pz*pz<rad*rad*sc*sc){db=t;dh={ch,kind,o}}}}}
  if(dh&&db<bt){bt=db;best={kind:'decor',obj:dh,t:db}}}
 // terrain and water surface (rivers flow downhill, so the surface height changes along the ray)
 let ter=null,wat=null;for(let t=0.3;t<18;t+=t<8?0.15:0.3){const x=eye.x+dir.x*t,y=eye.y+dir.y*t,z=eye.z+dir.z*t;
  if(!wat&&!player.swim){const wl=inCave?CY-0.3:wsAt(x,z);if(y<wl){const wt=isWaterAt(x,z);if(wt)wat={t,x,z,wt,y:wl}}}
  if(y<groundAt(x,z)){if(t<8)ter={t,x,y,z};break}}
 if(player.swim&&!inCave){const wt=isWaterAt(player.x+dir.x*2,player.z+dir.z*2);if(wt)wat={t:2,x:player.x+dir.x*2,z:player.z+dir.z*2,wt,y:wsAt(player.x,player.z)}}
 // boards, walls and furniture hide the water behind them: no casting or drinking through a floor
 if(wat&&!player.swim&&!inCave&&((piece&&piece.t<wat.t)||playerSurface(wat.x,wat.z,wat.y+3)>wat.y+0.3))wat=null;
 let crop=-1;if(ter&&!inCave&&ter.t<5){const k=cellK(ter.x,ter.z);if(FARM.has(k))crop=k}
 tgt={obj:best,ter,wat,crop,piece}}

// ================= ACTIONS =================
function swing(t,atk){player.swing=t;player.swingT=t;player.cd=t;player.swingAtk=!!atk;sfx('swing');if(atk){whoosh.t=0;whoosh.dur=t}}
function hurtPlayer(d,silent){const p=player;if(p.dead)return;const av=armorValue();p.hp-=silent?d:d*25/(25+av);if(!silent){$('vig').style.opacity=1;setTimeout(()=>$('vig').style.opacity=0,180);sfx('hurt')}if(p.hp<=0)die()}
function die(){const p=player;p.dead=true;p.deadT=4;p.hp=0;const lost=Math.floor(p.gold*0.3);p.gold-=lost;const b=bucketOf();let lf=0;if(b&&b.d&&b.d.f){for(const s of b.d.f)if(s)lf+=s.n;b.d.f=b.d.f.map(()=>null)}endFish();toast('You collapsed. You lost '+lost+' gold'+(lf?' and the '+lf+' fish in your bucket':'')+'.');$('vig').style.opacity=1}
function respawn(){const p=player;let best=p.spawn,bd=1e9;for(const v of villages){const d=Math.hypot(v.x-p.x,v.z-p.z);if(d<bd&&v.people.length){bd=d;best={x:v.x+4,z:v.z+4}}}if(p.bed){best={x:p.bed.x+1.2,z:p.bed.z}}if(inCave)exitCave();p.x=best.x;p.z=best.z;p.y=getH(p.x,p.z);p.hp=60;p.food=Math.max(p.food,50);p.water=Math.max(p.water,50);p.dead=false;$('vig').style.opacity=0;firstFrames=6}
const RKI={stone:'stone',copper:'copper_ore',tin:'tin_ore',iron:'iron_ore',coal:'coal',gold:'gold_ore',gems:'gems'};
function weaponDmg(d){if(!d)return 3;const t=d.tier||0;return d.tool==='sword'?8+5*t:d.tool==='spear'?10+5*t:d.tool==='axe'?7+3*t:4}
function useTool(alt){const p=player;if(p.cd>0||p.dead)return;const s=held(),d=s?IT[s.id]:null,kind=d&&d.tool,tier=d&&d.tier!=null?d.tier:0,o=tgt.obj;
 // anything in hand can be swung at an enemy or animal in reach: a quick right-to-left slash. Swords and axes hit hardest.
 const fishingNow=kind==='rod'&&fishing.st!=='none';
 if(!alt&&!fishingNow&&o&&o.kind==='enemy'&&o.t<(kind==='spear'?4.2:3.4)){hurtEnemy(o.obj,weaponDmg(d),p.x,p.z,true);chips(o.obj.x,o.obj.y+1,o.obj.z,0x3a2a55,5);swing(0.34,true);sfx('hit');return}
 if(!alt&&!fishingNow&&o&&o.kind==='animal'&&o.t<3.4){hurtAnimal(o.obj,weaponDmg(d));swing(0.34,true);sfx('hit');return}
 if(kind==='rod'&&!alt)return fishClick();
 // placing building pieces (left click places, right click rotates)
 if(d&&d.place){if(alt){ghostRot+=Math.PI/2;if(ghostRot>Math.PI*1.99)ghostRot=0;p.cd=0.15;return}placeHeld();p.cd=0.2;return}
 if(!alt&&o&&o.kind==='decor'&&!(d&&(d.place||d.cat==='seed'))&&kind!=='hoe'&&kind!=='shovel'&&kind!=='hammer')return hitDecor(o.obj,d);
 if(kind==='hammer'){if(o&&o.kind==='piece'&&o.t<6){hammerPiece(o.obj);swing(0.4)}else{toast('Aim at something you built to take it down.');p.cd=0.4}return}
 // food and seeds in hand
 if(d&&d.food&&alt)return eatItem(player.sel);
 if(d&&d.cat==='seed'){const ter=tgt.ter&&tgt.ter.t<5.5?tgt.ter:null;plantAt(ter,s);p.cd=0.25;return}
 const ter=tgt.ter&&tgt.ter.t<5.5?tgt.ter:null;
 // bare hands: punch trees for a little wood, pick berries, harvest
 if(!kind){if(tgt.crop>=0&&FARM.get(tgt.crop).crop&&FARM.get(tgt.crop).g>=1){harvestPlot(tgt.crop);return}
  if(o&&o.kind==='tree'&&o.t<3){const t=o.obj;t.hp-=0.35;sfx('punch');chips(t.x,getH(t.x,t.z)+1.2,t.z,0xc8a070,2);if(t.hp<=0){fellTree(t);const w=Math.max(1,Math.round(2*t.s*Math.max(0.3,t.g)));giveOrDrop('wood',w);floatText(t.x,getH(t.x,t.z)+2,t.z,'+'+w+' wood','g')}swing(0.45);return}
  if(ter&&!inCave&&R()<0.5){const D=decorNear(ter.x,ter.z);if(D){giveOrDrop(D,1);floatText(ter.x,ter.y+0.6,ter.z,'+1 '+IT[D].n.toLowerCase(),'g')}}swing(0.35);return}
 switch(kind){
 case'axe':if(o&&o.kind==='tree'&&o.t<3.6){const t=o.obj;t.hp-=1+tier*0.6;sfx('chop');chips(t.x,getH(t.x,t.z)+1.2,t.z,0xc8a070,4);if(t.hp<=0){fellTree(t);const w=Math.round((3+tier)*t.s*Math.max(0.3,t.g));giveOrDrop('wood',w);floatText(t.x,getH(t.x,t.z)+2,t.z,'+'+w+' wood','g')}}swing(0.42);break;
 case'pick':if(o&&o.kind==='rock'&&o.t<3.6){const r=o.obj,need={stone:0,copper:1,tin:1,iron:2,coal:2,gold:3,gems:3}[r.kind];if(tier<need){toast('Your '+TIERN[tier].toLowerCase()+' pickaxe is too weak for '+GNAME[r.kind].toLowerCase()+'. You need '+TIERN[need]+' or better.');swing(0.3);break}
   r.hp-=1+tier*0.6;sfx('mine');const y=(r.cave?caveH(r.x,r.z):getH(r.x,r.z))+0.5;chips(r.x,y,r.z,ROCKC[r.kind],5);
   if(r.hp<=0){if(r.cave){r.alive=false;refreshCaveRocks()}else mineRock(r);const q=r.kind==='stone'?2+tier:ri(1,2)+(tier>=3?1:0);giveOrDrop(RKI[r.kind],q);if(r.kind!=='stone')giveOrDrop('stone',1);floatText(r.x,y+1,r.z,'+'+q+' '+IT[RKI[r.kind]].n.toLowerCase(),'g')}}swing(0.42);break;
 case'hoe':if(alt){toast('Hold seeds to plant.');break}if(tgt.crop>=0&&FARM.get(tgt.crop).crop&&FARM.get(tgt.crop).g>=1){harvestPlot(tgt.crop);break}if(ter)tillAt(ter);swing(0.38);break;
 case'shovel':if(!ter||inCave){toast(inCave?'The cave rock is too hard to dig.':'Aim at the ground.');p.cd=0.4;break}
   if(keys.ShiftLeft||keys.ShiftRight)terraform(ter.x,ter.z,0,p.y);else if(alt){if(!removeItem('dirt',1)){toast('You need dirt to raise ground. Dig some first.');p.cd=0.4;break}terraform(ter.x,ter.z,0.35+0.1*tier)}else{giveOrDrop('dirt',1);terraform(ter.x,ter.z,-(0.35+0.12*tier))}sfx('dig');chips(ter.x,ter.y+0.2,ter.z,0x7a5532,4);swing(0.35);break;
 default:swing(0.35)}}
// small forage from the ground around you
const DKINDS=['bush','log','mush','reed','fern','tuft','flower','pebble'],DRAD={bush:0.75,log:0.6,mush:0.3,reed:0.45,fern:0.5,tuft:0.34,flower:0.25,pebble:0.3},DHY={bush:0.5,log:0.3,mush:0.2,reed:0.8,fern:0.3,tuft:0.3,flower:0.3,pebble:0.1};
// breaking foliage: grass, ferns and reeds give plant fiber, bushes give berries or sticks, logs give wood
function hitDecor(dh,d){const{ch,kind,o}=dh,id=o[4],kindT=d&&d.tool,x=o[0],y=o[1],z=o[2];ch.dhp=ch.dhp||new Map();const need=kind==='log'?(kindT==='axe'?2:4):kind==='bush'?2:1,n=(ch.dhp.get(id)||0)+1;
 const colr=kind==='log'?0xc8a070:kind==='pebble'?0x8d9096:o[5]||0x5a9a40;chips(x,y+DHY[kind],z,colr,kind==='log'?4:6);sfx(kind==='log'?'chop':kind==='pebble'?'pickup':'rustle',x,y+0.4,z);swing(kind==='log'?0.42:0.3);
 if(n<need){ch.dhp.set(id,n);return}ch.dhp.delete(id);ch.cut=ch.cut||new Set();ch.cut.add(id);ch.dirty=true;const give=(it,q)=>{if(q>0&&IT[it]){spawnDrop(it,q,x,y+0.5,z)}};
 if(kind==='log')give('wood',ri(2,3));else if(kind==='bush'){const berry=ch.decor.berry.some(q=>q[4]===id);if(berry)give('berries',ri(1,3));else if(R()<0.5)give('wood',1);if(R()<0.4)give('fiber',1)}
 else if(kind==='mush')give('mushroom',1);else if(kind==='reed')give('fiber',ri(1,2));else if(kind==='fern'){if(R()<0.5)give('fiber',1)}
 else if(kind==='tuft'){if(R()<(o[7]?0.7:0.4))give('fiber',1);if(R()<0.06)give('seed_wheat',1)}else if(kind==='pebble')give('stone',1)}
function decorNear(x,z){const f=forestD(x,z);if(SEASON===3)return null;if(f>0.6&&R()<0.4)return'mushroom';if(f>0.3&&R()<0.5)return'berries';return null}
const _tf=[];
function terraform(x,z,amt,flatTo){let blocked=false;forCells(x,z,2.6,k=>{if(OCC[k]===1||OCC[k]===3||OCC[k]===7)blocked=true});if(blocked){toast('Too close to a building to reshape the ground.');return}
 forVerts(x,z,2.6,(k,vx,vz)=>{const d=Math.hypot(vx-x,vz-z);if(d>2.6)return;const f=1-d/2.6;if(flatTo!=null)H[k]=lerp(H[k],flatTo,f*0.6);else H[k]+=amt*f;H[k]=clamp(H[k],-6,130);_tf.push(k)});
 if(floodFrom(_tf)){computeShore();sfx('splash',x,getH(x,z),z);dirtyAt(x,z,60)}_tf.length=0;waterDirty=true;
 for(const ch of chunksNear(x,z,4)){ch.minY=Math.min(ch.minY,getH(x,z)-4);ch.maxY=Math.max(ch.maxY,getH(x,z)+24)}dirtyAt(x,z,5)}
function tillAt(ter){if(!ter||inCave)return;const k=cellK(ter.x,ter.z),cx=cellX(k),cz=cellZ(k);if(FARM.has(k)){toast('Already tilled. Plant some seeds here.');return}
 if(OCC[k]||getH(cx,cz)<wsAt(cx,cz)+0.6||slopeAt(cx,cz)>2.5||treeNear(cx,cz,1.2)){toast("You can't till here.");return}till(k,'p');sfx('dig')}
function plantAt(ter,s){if(!ter||inCave)return;const k=cellK(ter.x,ter.z),pl=FARM.get(k);if(!pl){toast('Till the soil with a hoe first.');return}if(pl.crop){toast('Something is already growing here.');return}
 if(SEASON===3){toast('The ground is frozen. Nothing grows in Winter.');return}const crop=IT[s.id].crop;
 s.n--;if(!s.n)player.inv[player.sel]=null;pl.crop=crop;pl.g=0;pl.owner='p';dirtyCell(k);if(!CROPS[crop].seasons.includes(SEASON))toast(CROPS[crop].n+' is out of season and will grow slowly.');updHotbar()}
function harvestPlot(k){const pl=FARM.get(k);if(!pl||!pl.crop)return;if(pl.g<1){toast(CROPS[pl.crop].n+' is '+Math.floor(pl.g*100)+'% grown.');return}
 if(pl.owner!=='p'&&pl.owner>=0){toast('That field belongs to '+villages[pl.owner].name+'.');return}const C=CROPS[pl.crop],q=C.yield;giveOrDrop(pl.crop,q);giveOrDrop('seed_'+pl.crop,1+(R()<0.5?1:0));floatText(cellX(k),getH(cellX(k),cellZ(k))+1,cellZ(k),'+'+q+' '+C.n.toLowerCase(),'g');pl.crop=null;pl.g=0;dirtyCell(k);updHotbar()}
function interact(){if(player.boat)return leaveBoat();const o=tgt.obj;
 if(o&&o.t<4.8){switch(o.kind){case'build':{const b=o.obj;const v=villages[b.v];if(b.type==='shop'&&b.prog>=1)return openShop(b);if(!v)return;return openVillage(v,b.type==='market'?'market':'info')}
  case'npc':return talk(o.obj);case'cave':return enterCave(o.obj);case'exit':return exitCave();case'animal':return useAnimal(o.obj);
  case'piece':return usePiece(o.obj)}}
 if(tgt.crop>=0){const pl=FARM.get(tgt.crop);if(pl&&pl.crop)return harvestPlot(tgt.crop)}
 if((tgt.wat&&tgt.wat.t<4.5)||player.swim)return drink()}
function usePiece(p){const P=PIECES[p.t];
 if(P.inter==='sit'){player.sit={x:p.x,z:p.z};toast('You sit down. Move to get up.');return}
 if(P.inter==='boat')return boardBoat(p);
 if(P.inter==='village')return openVillage(villages[0],'req');
 if(P.inter==='store')return openStore();
 if(p===stand.b||p.t==='stand'){if(!stand.b)stand.b=p;return openStand()}
 if(P.door){p.d.open=!p.d.open;p.ch.dirty=true;sfx('door',p.x,p.y+1,p.z);return}
 if(P.inter==='chest')return openInventory({t:'chest',d:p.d,p});
 if(P.inter==='cook'){invCtx=p;openPanel('cook');return renderCook()}
 if(P.inter==='smoke')return openInventory({t:'smoker',d:p.d,p});
 if(P.inter==='bed')return sleep(p);
 if(P.station)return openInventory(null);
 toast(P.n+'.')}
function sleep(p){player.bed=p;const h=hourNow();if(!isNight()&&h>6&&h<19){toast('Your spawn point is set. You can only sleep at night.');return}
 const c=cyc(),skip=(DAYLEN-c+DAYLEN*2)%DAYLEN+DAYLEN*0.02;let n=enemies.filter(e=>!e.dying&&Math.hypot(e.x-p.x,e.z-p.z)<25).length;if(n){toast('You can\'t sleep with shades nearby.');return}
 totalT+=Math.min(skip,DAYLEN);player.food=Math.max(0,player.food-15);player.water=Math.max(0,player.water-15);player.hp=Math.min(100,player.hp+40);for(const e of enemies)e.burn=0.01;toast('You slept until morning. Spawn point set.')}
function drink(){const p=player;if(p.drinkCd>0)return;p.drinkCd=0.6;p.water=Math.min(100,p.water+25);sfx('drink');floatText(player.x+dir.x*2,player.y+1,player.z+dir.z*2,'+25 water','g')}
function eatItem(i){const s=player.inv[i];if(!s)return false;const d=IT[s.id];if(!d||!d.food)return false;const p=player;if(p.food>=99.5&&!(d.heal&&p.hp<100)){toast('You are full.');return true}
 p.food=Math.min(100,p.food+d.food*(d.raw&&(d.cat==='fish'||d.good==='meat')?0.6:1));if(d.heal)p.hp=Math.min(100,p.hp+d.heal);if(d.id==='milk')p.water=Math.min(100,p.water+15);
 if(d.raw&&(d.cat==='fish'||d.good==='meat')&&R()<0.3){hurtPlayer(4,true);toast('Ate '+d.n.toLowerCase()+' raw. Your stomach disagrees. Cook it next time.')}else toast('Ate '+d.n.toLowerCase()+'.');
 s.n--;if(!s.n)player.inv[i]=null;sfx('eat');updHotbar();return true}
function eat(){const p=player;if(eatItem(p.sel))return;let bi=-1,bs=-1;p.inv.forEach((s,i)=>{const d=s&&IT[s.id];if(!d||!d.food)return;const sc=d.food*(d.raw?0.5:1)+(d.heal||0);if(sc>bs){bs=sc;bi=i}});
 if(bi>=0){eatItem(bi);return}toast('Nothing to eat. Catch and cook a fish, harvest crops, or buy food.')}
function talk(n){const v=n.v>=0?villages[n.v]:null;let s;
 // people who know you greet you by how well they like you, and friends will tell you their favourite fish
 if(v&&!n.elder&&npcRep(n)>=10&&R()<0.6){const r=npcRep(n),f=favFish(n);s=r>=55?pick(['Good to see you, friend!','There you are! I was hoping you\'d come by.'])+(f?' If you ever land a '+f+', think of me.':''):pick(['Hello again!','Nice to see you.'])+(f?' I do love a good '+f+', you know.':'');n.say=n.name+': '+s;n.sayT=5;return}
 if(v){s=villagerLine(n);n.say=n.name+': '+s;n.sayT=6;return}
 if(!v)s=n.settle?"We're looking for good land by the water.":n.traveler?'Just passing through. Heard there was fish for sale.':'Hello there.';
 else if(n.soldier){const w=v.war,b=w&&villages[w.target];s=b?'We march on '+b.name+'. We voted to '+GOALN[w.goal]+'.':'Back from the war.'}
 else if(n.elder)s='I am '+rulerTitle(v,n.fem)+' of '+v.name+'. '+v.elder.goal.say;
 else if(v.battle>=0)s=villages[v.battle]?villages[v.battle].name+' is attacking us!':'We are under attack!';
 else if(v.war)s='We are at war with '+(villages[v.war.target]?villages[v.war.target].name:'our enemies')+'.';
 else if(n.shopOwn){const b=v.builds.find(b=>b.type==='shop'&&b.owner===n.id);s=b&&b.prog>=1?'Come by my '+SHOPK[b.kind].n.toLowerCase()+' sometime.':'I\'m saving up to open a shop.'}
 else if(v.starving)s="We're running out of food. Fish would help.";
 else if(v.pending)s="We're gathering wood and stone for a new family's house.";
 else if(v.happy>0.72)s='Life is good in '+v.name+'. I have '+Math.round(n.wallet||0)+' coins saved.';else if(v.happy<0.35)s='Things are hard here. Some of us want to leave.';
 else s=pick(['Fine weather for '+(JOBN[n.job]||'honest')+' work.','The sea was calm this morning. Good day for a line.','They say the cliffs up on the highland have caves in them.','Have you tried the fish at the lake stand?','The '+(v.elder?rulerTitle(v,v.elder.fem).toLowerCase()+' keeps us busy':'village needs a leader')+'.','My wage is '+v.wage.toFixed(1)+' gold a day, minus '+Math.round(v.tax*100)+'% tax.']);
 n.say=n.name+': '+s;n.sayT=5}

// ================= FISHING =================
const rodTier=()=>{const d=heldDef();return d&&d.tool==='rod'?d.tier:0};
const fishing={st:'none',t:0,x:0,z:0,y:0,wt:0,sp:null,ten:0,prog:0,pull:0,pt:0,idle:0};
const bobber=new THREE.Mesh(merge([part(G.ico,0,0.1,0,0.12,0.12,0.12,0xe53935),part(G.ico,0,0,0,0.13,0.08,0.13,0xffffff)]),MV);bobber.visible=false;scene.add(bobber);
const lineGeo=new THREE.BufferGeometry();lineGeo.setAttribute('position',new THREE.BufferAttribute(new Float32Array(6),3));const fishLine=new THREE.Line(lineGeo,new THREE.LineBasicMaterial({color:0xf0f0f0}));fishLine.frustumCulled=false;fishLine.visible=false;scene.add(fishLine);
function endFish(){fishing.st='none';bobber.visible=false;fishLine.visible=false;$('fishui').hidden=true}
function fishClick(){const f=fishing,p=player;
 if(f.st==='none'){let w=tgt.wat;
  // from a pier or boardwalk you rarely see the water straight down your line of sight, so cast the way you are facing: further out the higher you look
  if((!w||w.t>17||w.t<2.2)&&!inCave&&!(tgt.piece&&tgt.piece.t<3.2&&p.pitch<-0.6)){const fx=-Math.sin(p.yaw),fz=-Math.cos(p.yaw),eye=p.y+1.65,want=clamp(p.pitch<-0.05?(eye-wsAt(p.x,p.z))/Math.tan(-p.pitch):11,4,14);let best=null;
   for(let d=3;d<=15;d+=0.5){const x=p.x+fx*d,z=p.z+fz*d,wt=isWaterAt(x,z);if(!wt)continue;const wl=wsAt(x,z);if(wl-getH(x,z)<0.3||eye-wl>6||eye<wl||playerSurface(x,z,wl+3)>wl+0.3)continue;if(!best||Math.abs(d-want)<Math.abs(best.t-want))best={t:d,x,z,wt,y:wl}}
   if(best)w=best}
  if(!w||w.t>17){toast('Face the water to cast your line.');p.cd=0.4;return}if(w.t<2.2){toast('Aim a little further out.');return}
  const h=hourNow(),dd=(h>5&&h<8)||(h>17&&h<20);f.st='wait';f.x=w.x;f.z=w.z;f.y=w.y!=null?w.y:waterLevel(w.x,w.z);f.wt=w.wt;{const bt=curBait();f.bait=bt?bt.id:null;f.t=rr(4,12)/(1+rodTier()*0.2)*(dd?0.7:1)*(weather.cur.rain>0.2?0.75:1)*(f.bait==='bait_worm'?0.6:f.bait?0.8:1);baitHud()}swing(0.5);sfx('cast');
  // the float is flicked out on the forward stroke, flies in an arc with line whirring off the reel, and lands with a plop
  f.st='cast';f.ct=-0.2;f.cd=0.42+Math.min(w.t,17)*0.032;f.whir=false;return}
 if(f.st==='cast')return;
 if(f.st==='wait'){endFish();p.cd=0.3;return}
 if(f.st==='bite'){f.st='reel';f.sp=chooseFish(f.wt);if(f.bait&&countItem(f.bait)>0){removeItem(f.bait,1);updHotbar()}else f.bait=null;baitHud();f.ten=20;f.prog=0;f.pt=0;f.idle=0;$('fishui').hidden=false;return}}
const curBait=()=>player.inv.find(s=>s&&IT[s.id]&&IT[s.id].cat==='bait')||null;
function baitHud(){const b=curBait(),e=$('fbait');if(e)e.textContent=b?'Bait: '+IT[b.id].n+' × '+b.n:'No bait'}
// what kind of water a spot is: the lake, a river, the inlet, the sea near shore, the deep sea, or a cave pool
function fishSpot(x,z,wt){if(wt===3||inCave)return'cave';if(SEA[vK(x,z)])return Math.hypot(x,z)>coastR(x,z)+20?'deep':'sea';if(wt===2)return'river';for(const l of lakes)if(l.chan&&Math.hypot(x-l.x,z-l.z)<l.r+3)return'inlet';return'lake'}
function fishOK(f,sp,x,z){const night=isNight(),h=hourNow(),W=weather.cur,cw=inCave&&cd?cd.th.deco:'';
 const w=sp==='cave'?(f.w==='cave'||f.w===cw):sp==='sea'||sp==='deep'?(f.w==='sea'&&(!f.deep||sp==='deep')):sp==='inlet'?(f.w==='inlet'||f.w==='any'||(f.w==='sea'&&!f.deep&&f.r>=14)):sp==='river'?(f.w==='any'||f.w==='river'):(f.w==='any'||f.w==='lake');
 if(!w||!f.s.includes(SEASON)||!(f.t==='any'||(f.t==='night')===night))return false;
 if(f.dd&&!((h>4.5&&h<8)||(h>17&&h<20.5)))return false;if(f.wx==='rain'&&!(W.rain>0.25))return false;if(f.wx==='clear'&&(W.rain>0.1||W.cloud>0.6))return false;
 if(sp==='lake'||sp==='river'||sp==='inlet'){const b=biomeAt(x,z);if(f.b!=null&&f.b!==b)return false;if(f.hi&&!(wsAt(x,z)>18||b===3))return false}return true}
function chooseFish(wt){const rod=rodTier(),sp=fishSpot(fishing.x,fishing.z,wt),bait=fishing.bait,charm=player.perks&&player.perks.charm;const ok=FISH.filter(f=>fishOK(f,sp,fishing.x,fishing.z));const L=ok.length?ok:[sp==='sea'||sp==='deep'?FISHBY['Sea Bream']:FISHBY.Perch];
 let tot=0;const w=L.map(f=>{let x=f.r*(f.r<10?(1+rod*0.25)*(charm?1.35:1):1);if(sp==='inlet'&&f.w==='sea')x*=0.45;if(bait==='bait_worm'&&f.r>=20)x*=1.2;if(bait==='bait_shrimp'){if(f.w==='sea'||f.w==='inlet')x*=1.4;if(f.r<20&&f.r>=5)x*=1.5}if(bait==='bait_glow'){if(f.r<10)x*=2.4;if(f.t==='night')x*=1.5}tot+=x;return x});let q=R()*tot;for(let i=0;i<L.length;i++){q-=w[i];if(q<=0)return L[i]}return L[0]}
// rings spreading on the water where something lands
const ripples=[];{const g=new THREE.RingGeometry(0.82,1,28);g.rotateX(-Math.PI/2);for(let i=0;i<4;i++){const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0,depthWrite:false,fog:true}));m.visible=false;m.renderOrder=6;scene.add(m);ripples.push({m,t:9,d:0})}}
function ripple(x,y,z){let k=0;for(const r of ripples){if(r.t>1.4){r.t=0;r.d=k*0.22;r.m.position.set(x,y+0.04,z);if(++k>=3)break}}}
function ripplesTick(dt){for(const r of ripples){if(r.t>1.6){r.m.visible=false;continue}r.t+=dt;const u=(r.t-r.d)/1.1;if(u<=0||u>=1){r.m.visible=false;continue}r.m.visible=true;r.m.scale.setScalar(0.15+u*1.5);r.m.material.opacity=0.6*(1-u)}}
function fishUpdate(dt){ripplesTick(dt);const f=fishing;if(f.st==='none')return;const wl=inCave?waterLevel():wsAt(f.x,f.z);
 // the river current slowly drags the bobber downstream
 if(!inCave&&f.st!=='none'){const fl=flowAt(f.x,f.z);if(fl&&fl.sp>0.05&&isWaterAt(f.x+fl.x*fl.sp*dt*0.3,f.z+fl.z*fl.sp*dt*0.3)){f.x+=fl.x*fl.sp*dt*0.3;f.z+=fl.z*fl.sp*dt*0.3}}
 const hd=heldDef();if(!hd||hd.tool!=='rod'||Math.hypot(player.x-f.x,player.z-f.z)>22||player.dead){endFish();return}
 const tip=vmTool.localToWorld(_v.set(0,1.32,0));
 if(f.st==='cast'){f.ct+=dt;const u=clamp(f.ct/f.cd,0,1);bobber.visible=fishLine.visible=f.ct>=0;
  if(f.ct>=0&&!f.whir){f.whir=true;sfx('reelout');f.sx=tip.x;f.sy=tip.y;f.sz=tip.z}
  if(f.ct>=0){const e2=1-(1-u)*(1-u)*0.35-0.65*(1-u),arc=(0.6+Math.hypot(f.x-f.sx,f.z-f.sz)*0.16)*4*u*(1-u);bobber.position.set(lerp(f.sx,f.x,e2),lerp(f.sy,wl,u*u)+arc,lerp(f.sz,f.z,e2));bobber.rotation.x=u*9}
  if(u>=1){f.st='wait';bobber.rotation.x=0;sfx('linehit',f.x,wl,f.z);chips(f.x,wl+0.1,f.z,0xdff4ff,10);ripple(f.x,wl,f.z)}}
 else{bobber.visible=fishLine.visible=true;bobber.position.set(f.x,wl+Math.sin(totalT*3)*0.04-(f.st==='bite'?0.22:f.st==='reel'?0.12+Math.sin(totalT*14)*0.06:0),f.z)}
const a=lineGeo.attributes.position.array;a[0]=tip.x;a[1]=tip.y;a[2]=tip.z;a[3]=bobber.position.x;a[4]=bobber.position.y+0.1;a[5]=bobber.position.z;lineGeo.attributes.position.needsUpdate=true;
 if(f.st==='wait'){f.t-=dt;if(f.t<=0){f.st='bite';f.t=1.2;sfx('bite');chips(f.x,wl+0.1,f.z,0xbfe6ff,6)}}
 else if(f.st==='bite'){f.t-=dt;if(f.t<=0){f.st='wait';f.t=rr(4,10);toast('It got away.')}}
 else if(f.st==='reel'){const sp=f.sp,rod=rodTier();f.pt-=dt;if(f.pt<=0){f.pt=rr(0.5,1.6);f.pull=R()<0.45?rr(0.6,1.4)*sp.d:0}
  if(mouseL){f.prog+=dt*(26+rod*5)/sp.d;f.ten+=dt*(26+f.pull*55)/(1+rod*0.12);f.idle=0}else{f.ten-=dt*48;f.prog-=dt*f.pull*6;f.idle+=dt}
  f.ten=clamp(f.ten,0,100);f.prog=clamp(f.prog,0,100);$('ften').style.width=f.ten+'%';$('fprog').style.width=f.prog+'%';
  if(f.ten>=100){toast('Snap! Something big broke your line.');endFish()}else if(f.idle>6){toast('The fish slipped away.');endFish()}else if(f.prog>=100){caught(sp);endFish()}}}
function caught(sp){const q=Math.pow(R(),1.6),size=Math.round(lerp(sp.sz[0],sp.sz[1],q)),sz=q<0.33?'S':q<0.8?'M':'L',id='fish:'+sp.n+':'+sz;sfx('catch');
 const b=bucketOf();let where='inv',kept=true;if(b){const arr=contArr('bucket');if(addTo(arr,'bucket',id,1)===0)where='bucket'}
 if(where!=='bucket'&&addItem(id,1)>0)kept=false;
 const fl=player.flog=player.flog||{},e=fl[sp.n],isNew=!e,rec=!!e&&size>e[1];fl[sp.n]=[(e?e[0]:0)+1,Math.max(e?e[1]:0,size)];
 floatText(fishing.x,fishing.y+1,fishing.z,sp.n+' '+size+' cm','g');openFishInfo(sp,size,sz,id,kept,where,isNew?'new':rec?'rec':'')}
// ---- every villager has a favourite fish and pays well over the going rate for it at your stand ----
const FAVPOOL=FISH.filter(f=>f.w==='any'||f.w==='lake'||f.w==='river');
function favFish(n){if(!n||!n.name)return null;let h=7;for(let i=0;i<n.name.length;i++)h=(h*31+n.name.charCodeAt(i))>>>0;return FAVPOOL[h%FAVPOOL.length].n}
const FAVMUL=1.35;
// ---- fish models: bright, chunky, built in three parts (front, rear, tail) so they can bend ----
// [body, belly, fins, markings, height, length, style]
const FLOOK={Bluegill:[0x3f8fe8,0xffb84a,0x2a5fc0,0x1c3f8a,1.4,0.85,'bars'],Perch:[0x9bdc3a,0xfff2a8,0xff6a2a,0x2f6a1c,1.1,1,'bars'],'River Trout':[0x5fc8a0,0xfff0d8,0xffa03a,0xff6a9a,0.95,1.1,'stripe'],
 Carp:[0xf0a83a,0xfff0c0,0xe0602a,0xc8801c,1.25,1.05,'scales'],Catfish:[0x6a7ae8,0xe8e0ff,0x4450c0,0x2a2a7a,1,1.15,'whisk'],Pike:[0x4fd06a,0xf8ffd8,0xf0c03a,0xe8f08a,0.75,1.45,'spots'],
 Salmon:[0xff7a6a,0xffe6dc,0xd83a4a,0xb02a3a,1,1.25,'stripe'],Sunfish:[0xffc83a,0xff7a3a,0x3ac8d8,0xe85a1c,1.5,0.8,'spots'],Eel:[0x3ad8b8,0xfff8a8,0x1c9a8a,0x157a6a,0.5,1.9,'plain'],
 'Ice Cod':[0x8ad8ff,0xffffff,0x4a9ae8,0x2a6ac8,1,1.15,'spots'],Moonfin:[0xb08aff,0xece4ff,0xffe86a,0x6a3ae0,1.2,1,'stripe'],'Golden Koi':[0xffd23a,0xffffff,0xff7a2a,0xff4a1c,1.1,1.1,'patch'],
 'Prism Tetra':[0xff5ad0,0xd8f8ff,0x5ae0ff,0x8a5aff,1.05,0.8,'stripe'],'Frost Pike':[0x9ae8ff,0xffffff,0x5a8aff,0xd8f4ff,0.75,1.45,'spots'],'Ember Koi':[0xff5a2a,0xffd23a,0xffb03a,0xb01c1c,1.1,1.1,'patch'],
 'Moss Loach':[0x8ad83a,0xe8f8a8,0x4a9a2a,0x2f6a1c,0.6,1.5,'bars'],'Blind Cavefish':[0xffc8e0,0xffffff,0xff8ab8,0xe86a9a,0.95,1,'plain'],Mudfin:[0xd89a4a,0xffe8b8,0x9a5a2a,0x6a3a1c,1.05,1,'spots'],
 'Bog Gar':[0x7ac83a,0xf0f8c0,0xd8a02a,0x3a6a1c,0.6,1.7,'bars'],'Azure Darter':[0x2aa8ff,0xd8f4ff,0xffd23a,0x1c5ad0,0.85,0.9,'stripe'],'Glass Trout':[0x8af0e0,0xf4fffc,0x5ad8ff,0xff8ad0,0.95,1.1,'stripe'],
 'Highland Char':[0xff6a8a,0xfff0e8,0xffb03a,0x3a8ad8,1,1.15,'spots'],Glowfish:[0x5affb0,0xf0ffd8,0xfff05a,0x2ad88a,1.1,0.9,'spots'],'Crystal Eel':[0xc88aff,0xf0e0ff,0x5ae0ff,0x8a3ae0,0.5,1.9,'plain'],
 Mackerel:[0x3ab0e8,0xf4fbff,0x2a7ac8,0x1c4a9a,0.8,1.25,'bars'],'Sea Bream':[0xff9ab0,0xfff4f0,0xff6a8a,0xe84a7a,1.35,0.95,'scales'],Flounder:[0xd8b070,0xfff0d0,0xb88a4a,0x8a5a2a,1.5,1.0,'spots'],Squid:[0xff8ac8,0xffe8f4,0xff5aa8,0xc83a8a,0.8,1.3,'plain'],
 'Sea Bass':[0x8ab8d8,0xffffff,0x4a7aa8,0x2a4a7a,1.0,1.35,'stripe'],'Storm Ray':[0x6a5ae8,0xe0dcff,0xfff05a,0x3a2ab0,1.5,1.2,'spots'],'Bluefin Tuna':[0x2a5ad8,0xf0f4ff,0xffd23a,0x1c2a8a,1.15,1.5,'stripe'],Swordfish:[0x4a6ae0,0xe8f0ff,0x2a3aa8,0x9ab8ff,0.8,1.9,'plain'],
 Mullet:[0xb8c8d8,0xffffff,0x8aa0b8,0x5a7a9a,0.9,1.2,'stripe'],'Rain Loach':[0x6ad8c8,0xf0fff8,0x3aa8d8,0x2a7a9a,0.6,1.4,'bars'],'Old Whiskers':[0x5a4ab8,0xe8dcff,0xffd23a,0x2a1c6a,1.2,1.5,'whisk']};
const fishMat=new THREE.MeshLambertMaterial({vertexColors:true}),fishGlow=new THREE.MeshBasicMaterial({vertexColors:true});
function fishModel(name){const L=FLOOK[name]||FLOOK.Perch,[body,belly,fin,mark,hF,lF,style]=L,H=0.2*hF,g=new THREE.Group(),HPI=Math.PI/2;
 const fr=[part(G.ico,0.12*lF,0,0,0.42*lF,H,0.105,body),part(G.ico,0.12*lF,-H*0.3,0,0.37*lF,H*0.75,0.098,belly),
  part(G.ico,0.43*lF,-0.01,0,0.14,H*0.62,0.085,body),part(G.box,0.555*lF+0.02,-H*0.22,0,0.05,0.025,0.07,mark),
  part(G.cone4,0.05*lF,H+0.06,0,0.2*lF,0.15,0.016,fin,0,0,-0.35),part(G.cone4,0.2*lF,-H*0.55,0.1,0.08,0.17,0.014,fin,0,0.9,2.4),part(G.cone4,0.2*lF,-H*0.55,-0.1,0.08,0.17,0.014,fin,0,-0.9,2.4)];
 for(const s of[1,-1])fr.push(part(G.ico,0.42*lF+0.03,H*0.22,s*0.078,0.042,0.042,0.022,0xffffff),part(G.ico,0.42*lF+0.04,H*0.22,s*0.092,0.022,0.022,0.012,0x101018));
 if(style==='bars')for(const x of[-0.05,0.12,0.29])fr.push(part(G.box,x*lF,H*0.12,0,0.035,H*1.35,0.215,mark));
 if(style==='stripe')fr.push(part(G.box,0.1*lF,H*0.1,0,0.7*lF,0.035,0.218,mark));
 if(style==='spots'||style==='scales')for(let i=0;i<7;i++){const x=(-0.2+0.1*i)*lF,y=H*(0.45-0.5*((i*7)%3)/2);for(const s of[1,-1])fr.push(part(G.ico,x,y,s*0.098,0.03,0.03,0.012,mark))}
 if(style==='patch')for(const[x,y,r]of[[0.3,0.3,0.09],[0.05,0.5,0.11],[-0.12,0.1,0.08]])for(const s of[1,-1])fr.push(part(G.ico,x*lF,H*y,s*0.085,r,r*0.8,0.035,mark));
 if(style==='whisk')for(const s of[1,-1])fr.push(part(G.box,0.56*lF+0.06,-H*0.3,s*0.09,0.2,0.012,0.012,mark,s*0.5,0,-0.4),part(G.box,0.56*lF+0.05,-H*0.45,s*0.06,0.15,0.012,0.012,mark,s*0.25,0,-0.9));
 const front=new THREE.Mesh(merge(fr),fishMat);g.add(front);
 // rear body tapers to the tail; it pivots where it joins the front, and the tail fin pivots at its tip
 const rear=new THREE.Group();rear.position.x=-0.16*lF;g.add(rear);const rl=0.5*lF;
 const rp=[part(G.cone6,-rl/2+0.03,0,0,H*0.93,rl+0.1,0.096,body,0,0,HPI),part(G.cone6,-rl/2+0.03,-H*0.26,0,H*0.6,rl,0.086,belly,0,0,HPI),part(G.cone4,-rl*0.45,-H*0.5,0,0.07,0.12,0.012,fin,0,0,2.6)];
 if(style==='bars')rp.push(part(G.box,-rl*0.3,H*0.05,0,0.03,H*0.9,0.15,mark));if(style==='stripe')rp.push(part(G.box,-rl*0.45,H*0.06,0,rl*0.8,0.03,0.14,mark));
 rear.add(new THREE.Mesh(merge(rp),fishMat));
 const tail=new THREE.Group();tail.position.x=-rl+0.04;rear.add(tail);
 tail.add(new THREE.Mesh(merge([part(G.cone4,-0.13,0.11,0,0.085,0.34,0.016,fin,0,0,HPI+0.75),part(G.cone4,-0.13,-0.11,0,0.085,0.34,0.016,fin,0,0,HPI-0.75),part(G.ico,-0.01,0,0,0.05,H*0.42,0.03,body)]),fishMat));
 g.userData={front,rear,tail,len:(0.58+0.68)*lF+0.45,mouth:0.56*lF+0.04,glow:name==='Moonfin'||name==='Glowfish'||name==='Crystal Eel'||name==='Prism Tetra'};return g}
// ---- Fish Info: the catch hangs wriggling on the line in front of you, the world behind goes soft and grey, and a small card tells you what you caught ----
const fishView={cvs:null,r:null,scene:null,cam:null,pivot:null,fish:null,raf:0,t:0};
function fishViewInit(cvs){const fv=fishView;if(!fv.r){fv.r=new THREE.WebGLRenderer({canvas:cvs,alpha:true,antialias:true});fv.r.setPixelRatio(Math.min(devicePixelRatio||1,2));
  fv.scene=new THREE.Scene();fv.cam=new THREE.PerspectiveCamera(34,1,0.1,50);fv.cam.position.set(0,0,7.2);
  fv.scene.add(new THREE.HemisphereLight(0xffffff,0x8090b0,0.95));const d=new THREE.DirectionalLight(0xfff4e0,0.95);d.position.set(2,3,4);fv.scene.add(d);const rim=new THREE.DirectionalLight(0x9ad0ff,0.5);rim.position.set(-3,1,-2);fv.scene.add(rim);
  fv.pivot=new THREE.Group();fv.pivot.position.y=2.6;fv.scene.add(fv.pivot);
  const ln=new THREE.Mesh(new THREE.CylinderGeometry(0.008,0.008,1,5),new THREE.MeshBasicMaterial({color:0xf4f8ff}));ln.name='line';fv.pivot.add(ln);
  const hook=new THREE.Mesh(new THREE.TorusGeometry(0.045,0.012,5,10,4.4),new THREE.MeshBasicMaterial({color:0xd8dce4}));hook.name='hook';fv.pivot.add(hook)}}
function fishViewShow(name,size){const fv=fishView,cvs=$('fishcv');if(!cvs)return;try{fishViewInit(cvs)}catch(err){console.warn('fish view unavailable',err);return}
 const w=cvs.clientWidth||420,h=cvs.clientHeight||380;fv.r.setSize(w,h,false);fv.cam.aspect=w/h;fv.cam.updateProjectionMatrix();
 if(fv.fish)fv.pivot.remove(fv.fish);const f=fishModel(name),u=f.userData;fv.fish=f;fv.pivot.add(f);
 // bigger fish look bigger, within what fits under the line
 const s=Math.min(lerp(1.0,1.9,clamp((size-8)/90,0,1)),2.75/u.len);f.scale.set(s,s,s*1.45);f.rotation.z=Math.PI/2;
 const drop=4.55-u.len*s;f.position.set(0,-drop-u.mouth*s,0);const ln=fv.pivot.getObjectByName('line');ln.scale.y=drop+0.6;ln.position.y=-(drop-0.6)/2;fv.pivot.getObjectByName('hook').position.set(0.03,-drop-0.02,0);
 fv.t=0;cancelAnimationFrame(fv.raf);let last=performance.now();
 const tick=now=>{const dt=Math.min(0.05,(now-last)/1000);last=now;fv.t+=dt;const t=fv.t,u=f.userData;
  // thrashes in bursts, then hangs and twitches, like a real fish on a line; it also drops in with a bounce
  const burst=Math.pow(Math.max(0,Math.sin(t*1.9+0.6)),2),env=0.18+0.82*burst,w=t*(13+burst*9);
  u.front.rotation.y=-Math.sin(w)*0.16*env;u.rear.rotation.y=Math.sin(w-0.5)*0.5*env;u.tail.rotation.y=Math.sin(w-1.5)*0.85*env;
  f.rotation.y=Math.sin(t*0.8)*0.42+Math.sin(w*0.5)*0.1*env+0.32;f.rotation.x=Math.sin(w*0.5+1)*0.07*env;
  const fall=Math.exp(-t*4.5);fv.pivot.rotation.z=Math.sin(t*2.6)*0.07+Math.sin(w)*0.02*env+Math.sin(t*9)*0.35*fall;fv.pivot.position.y=2.6+fall*1.6*Math.cos(t*10);
  fv.r.render(fv.scene,fv.cam);if(panelKind==='fish')fv.raf=requestAnimationFrame(tick)};
 fv.raf=requestAnimationFrame(tick)}
function fishInfoClose(){cancelAnimationFrame(fishView.raf);cv.style.filter='';document.body.classList.remove('finfo');$('pcard').classList.remove('bare')}
const FRARE=f=>f.r>=20?'Common':f.r>=12?'Uncommon':f.r>=5?'Rare':'Legendary';
function openFishInfo(sp,size,sz,id,kept,where,badge){const base=IT[id].price,rows=[];
 rows.push(['Kind',esc(sp.n)+' <i>'+FRARE(sp)+'</i>'+(badge==='new'?' <b class="fnew">New in your journal!</b>':'')]);rows.push(['Size',size+' cm <i>'+(sz==='S'?'small':sz==='M'?'medium':'large')+' for its kind</i>'+(badge==='rec'?' <b class="fnew">Your biggest yet!</b>':'')]);rows.push(['Found',esc(fishWhere(sp))]);
 // what it sells for, and who would pay more
 let sell='about <b>'+base+'g</b>';if(stand.b){const f=Math.max(1,Math.round(fairPrice(sp.n)*sizeMul(id)));sell='about <b>'+f+'g</b> at your stand'}
 let fan=null,fd=1e9,rich=null,rf=0;const ox=stand.b?stand.b.x:player.x,oz=stand.b?stand.b.z:player.z;
 for(const v of villages){const d=Math.hypot(v.x-ox,v.z-oz);if(!v.people.length)continue;const w=(1+v.tier*0.12)*(1+Math.min(v.gold,600)/2400);if(d<420&&w>rf){rf=w;rich=v}
  if(d<420)for(const n of v.people)if(!n.soldier&&favFish(n)===sp.n&&d<fd){fd=d;fan={n,v}}}
 if(fan&&npcRep(fan.n)<10)sell+='<br><span class="fan">Someone in '+esc(fan.v.name)+' loves '+esc(sp.n)+'. Get to know people to learn who.</span>';
 else if(fan)sell+='<br><span class="fan">'+esc(fan.n.name)+' of '+esc(fan.v.name)+' loves '+esc(sp.n)+' and would pay about <b>'+Math.round((stand.b?fairPrice(sp.n)*sizeMul(id):base)*FAVMUL)+'g</b></span>';
 else if(rich)sell+='<br><span class="fan">Buyers from '+esc(rich.name)+' pay the most around here</span>';
 rows.push(['Sells for',sell]);
 // requests this fish would help with: ones you have accepted first, then open ones on a village board
 const mine=[],open=[];for(const v of villages)for(const q of v.reqs||[])if(q.type==='deliver'&&q.k===sp.n)(q.taken?mine:open).push([q,v]);
 if(mine.length)rows.push(['Quest',mine.map(([q,v])=>'<b>'+esc(q.who)+'</b> of '+esc(v.name)+' asked for '+q.n+' <i>you have '+Math.min(qHave(q),q.n)+' of '+q.n+'</i>').join('<br>')]);
 else if(open.length)rows.push(['Quest','Not on any request you have accepted. <i>'+esc(open[0][1].name)+' has an open request for '+open[0][0].n+'</i>']);
 else if(activeQ().length)rows.push(['Quest','Not needed for your current requests']);
 const note=!kept?'<p class="frel">No room to carry it, so you let it go.</p>':where==='bucket'?'<p class="fkeep">Dropped in your bucket.</p>':'';
 openPanel('fish');const pc=$('pcard');pc.classList.add('bare');
 if(!fishView.cvs){fishView.cvs=document.createElement('canvas');fishView.cvs.id='fishcv'}
 pc.innerHTML='<div class="fcard"><h2>Fish Info</h2><dl>'+rows.map(r=>'<dt>'+r[0]+'</dt><dd>'+r[1]+'</dd>').join('')+'</dl>'+note+'<button data-a="close">Keep fishing</button></div>';
 pc.insertBefore(fishView.cvs,pc.firstChild);cv.style.filter='blur(5px) grayscale(0.6) brightness(0.82)';document.body.classList.add('finfo');fishViewShow(sp.n,size)}

// ================= STAND & SELLING =================
// Stand prices are set per product (fish species, smoked fish or dish). Size only nudges the price: small ×0.9, large ×1.15.
const prodOf=id=>{const d=IT[id];return d&&d.cat==='fish'?d.fish:id};
const prodName=k=>FISHBY[k]?k:IT[k]?IT[k].n:k;
const prodBase=k=>FISHBY[k]?FISHBY[k].v:IT[k]?IT[k].price:5;
const sellableAtStand=d=>d&&(d.cat==='fish'||d.cat==='smoked'||d.cat==='dish');
function standProducts(){const m={};for(const id in stand.stock){if(!stand.stock[id])continue;const k=prodOf(id);(m[k]=m[k]||[]).push(id)}return m}
function localBuyers(){if(!stand.b)return 0;let s=0;for(const v of villages){const d=Math.hypot(v.x-stand.b.x,v.z-stand.b.z);if(d<300)s+=v.people.length/(1+d/80)}return s}
function fairPrice(k){let w=0,ws=0;for(const v of villages){const d=Math.hypot(v.x-stand.b.x,v.z-stand.b.z);if(d>300||!v.people.length)continue;const q=v.people.length/(1+d/60);w+=q*(1+v.tier*0.12)*(1+Math.min(v.gold,600)/2400);ws+=q}
 return Math.max(1,prodBase(k)*(ws?w/ws:0.85)/(1+(stand.recent[k]||0)*0.12))}
const buyChance=(pr,fair)=>1/(1+Math.exp((pr/fair-1)*6));
const chanceCol=p=>'hsl('+Math.round(p*120)+',78%,58%)';
const sizeMul=id=>IT[id]&&IT[id].size?SIZEM[IT[id].size]:1;
function standTick(dt){if(!stand.b)return;for(const k in stand.recent)stand.recent[k]*=Math.pow(0.992,dt);
 let n=0;for(const k in stand.stock)n+=stand.stock[k];const near=!inCave&&Math.hypot(player.x-stand.b.x,player.z-stand.b.z)<14,h=hourNow();
 if(!n||!near||h<7||h>=20||stand.customers>=3)return;if(R()<(0.015+localBuyers()*0.004)*dt)sendCustomer()}
function sendCustomer(){const sx=stand.b.x,sz=stand.b.z,c=[];for(const v of villages){if(Math.hypot(v.x-sx,v.z-sz)>260)continue;for(const n of v.people)if(!n.carry&&!n.hidden&&!n.shopping&&!n.soldier&&n.job!=='guard'&&(n.st==='idle'||(n.st==='go'&&(n.act==='rest'||n.act==='patrol'))))c.push(n)}
 let n;if(c.length&&R()<0.8){n=pick(c);release(n)}else{const a=R()*TAU;n=makePerson(-1,sx+Math.cos(a)*70,sz+Math.sin(a)*70);n.traveler=true;npcs.push(n)}
 const a=stand.b.ry;go(n,sx+Math.sin(a)*2.7+rr(-0.9,0.9),sz+Math.cos(a)*2.7+rr(-0.9,0.9),'shop',1.4);n.shopping=true;stand.customers++}
function shopVisit(n,v){stand.customers=Math.max(0,stand.customers-1);n.shopping=false;if(!stand.b)return;
 const P=standProducts(),avail=Object.keys(P);if(!avail.length){n.say='Sold out? Oh well.';n.sayT=3;return}
 let bestK=null,bp=-1;for(const k of avail){if(stand.price[k]==null)stand.price[k]=Math.round(fairPrice(k));const p=buyChance(stand.price[k],fairPrice(k))*(0.6+R()*0.8);if(p>bp){bp=p;bestK=k}}
 // a customer whose favourite fish is on the stand goes straight for it and will pay well over the usual price
 const fav=favFish(n),isFav=fav&&P[fav]&&stand.price[fav]!=null;if(isFav)bestK=fav;
 const p=buyChance(stand.price[bestK],fairPrice(bestK)*(1+npcRep(n)/100*0.25)*(isFav?FAVMUL:1)),name=prodName(bestK);
 if(R()<p){const id=pick(P[bestK]),paid=Math.max(1,Math.round(stand.price[bestK]*sizeMul(id)));stand.stock[id]--;if(!stand.stock[id])delete stand.stock[id];player.gold+=paid;if(v){v.gold-=paid;n.carry='fish';n.cn=1}else n.wallet=Math.max(0,(n.wallet||0)-paid);stand.recent[bestK]=(stand.recent[bestK]||0)+1;
  floatText(stand.b.x,stand.b.y+3,stand.b.z,'+'+paid+'g '+IT[id].n,'g');sfx('coin');addNpcRep(n,isFav?4:1.5);n.say=isFav?'My favourite!':pick(['Thanks!','Looks fresh!','Dinner sorted.','Good price.']);n.sayT=3;if(uiOpen&&panelKind==='stand')renderStand()}
 else{n.say=p<0.25?'Way too pricey!':p<0.5?'Hmm, a bit much.':'Maybe next time.';n.sayT=3;floatText(stand.b.x,stand.b.y+3,stand.b.z,'No sale: '+name,'r')}}
function stockStand(){let n=0;const b=bucketOf(),arrs=[player.inv];if(b)arrs.push(contArr('bucket'));for(const a of arrs)for(let i=0;i<a.length;i++){const s=a[i];if(s&&IT[s.id]&&sellableAtStand(IT[s.id])&&s.id!=='bucket'){stand.stock[s.id]=(stand.stock[s.id]||0)+s.n;n+=s.n;a[i]=null}}updHotbar();return n}
function unstockStand(){for(const id in stand.stock){let left=stand.stock[id];const b=bucketOf();if(b&&IT[id].cat==='fish')left=addTo(contArr('bucket'),'bucket',id,left);left=addItem(id,left);if(left>0)spawnDrop(id,left,player.x,player.y+1,player.z);delete stand.stock[id]}}

// ================= PANELS =================
let panelKind='',panelV=null,panelTab='info',panelShop=null;
function openPanel(kind){sfx('ui');if(panelKind==='fish')fishInfoClose();uiOpen=true;panelKind=kind;$('panel').hidden=false;$('pcard').classList.remove('wide');mouseL=false;ghost.visible=false;unlockSelf()}
function closePanel(){if(panelKind==='inv'||panelKind==='cook')invClosing();if(panelKind==='fish')fishInfoClose();uiOpen=false;panelKind='';$('panel').hidden=true;requestLock()}
$('panel').addEventListener('mousedown',e=>{if(e.target.id==='panel')closePanel()});
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function openStand(){openPanel('stand');renderStand()}
function renderStand(){const P=player,lb=localBuyers(),Pr=standProducts(),ks=Object.keys(Pr);
 for(const k of ks)if(stand.price[k]==null)stand.price[k]=Math.round(fairPrice(k));
 let have=0;const b=bucketOf();for(const a of[P.inv,b?contArr('bucket'):[]])for(const s of a)if(s&&sellableAtStand(IT[s.id]))have+=s.n;
 let h='<button class="close" data-a="close">Close</button><h2>Your fish stand</h2><p class="mute">Customers walk over while you stay within 14 m of the stand between 07:00 and 20:00. About <b>'+Math.round(lb)+'</b> potential buyers live nearby. Each kind of fish has one price; small fish sell for 10% less and large fish for 15% more.</p>';
 h+='<div class="row"><span class="nm">Gold: '+P.gold+'</span><button class="pri" data-a="stock" '+(have?'':'disabled')+'>Stock '+have+' fish &amp; food</button><button data-a="back" '+(ks.length?'':'disabled')+'>Take everything back</button><button data-a="pack">Pack up stand</button></div>';
 if(!ks.length)h+='<p style="margin-top:12px">The stand is empty. Catch fish, smoke or cook them, then stock them here.</p>';
 else{h+='<h3>Prices</h3><p class="mute">Green means most buyers will take it, red means most will walk away.</p>';
  for(const k of ks){const fair=fairPrice(k),pr=stand.price[k],p=buyChance(pr,fair),lo=Math.max(1,Math.floor(fair*0.77)),hi=Math.ceil(fair*1.23),pos=clamp((pr/fair-0.5)/1.0,0,1)*100;
   const cnt=Pr[k].map(id=>{const d=IT[id];return stand.stock[id]+(d.size?' '+(d.size==='S'?'small':d.size==='L'?'large':'medium'):'')}).join(', ');
   h+='<div class="row" data-k="'+esc(k)+'"><span class="nm">'+esc(prodName(k))+' <span class="mute">('+cnt+')</span></span><button data-a="m" data-k="'+esc(k)+'" aria-label="Lower price">−</button><input type="number" min="1" value="'+pr+'" data-k="'+esc(k)+'" aria-label="Price for '+esc(prodName(k))+'"><button data-a="p" data-k="'+esc(k)+'" aria-label="Raise price">+</button>'
    +'<b class="pc" style="color:'+chanceCol(p)+';min-width:118px">'+pr+'g · '+Math.round(p*100)+'% buy</b><div class="scale" title="Price range"><u style="left:'+pos+'%"></u></div>'
    +'<span class="mute" style="flex-basis:100%">Sells well at <b style="color:'+chanceCol(0.8)+'">'+lo+'g or less</b> · hard to sell above <b style="color:'+chanceCol(0.2)+'">'+hi+'g</b></span></div>'}}
 $('pcard').innerHTML=h;
 $('pcard').querySelectorAll('input[type=number]').forEach(inp=>inp.addEventListener('input',()=>{const k=inp.dataset.k,v=Math.max(1,Math.round(+inp.value||1));stand.price[k]=v;const row=inp.closest('.row'),fair=fairPrice(k),p=buyChance(v,fair);const pc=row.querySelector('.pc');pc.style.color=chanceCol(p);pc.textContent=v+'g · '+Math.round(p*100)+'% buy';row.querySelector('u').style.left=clamp((v/fair-0.5),0,1)*100+'%'}))}
function openVillage(v,tab){panelV=v;panelTab=tab;openPanel('village');renderVillage()}
// village market prices follow the village's own supply and demand
const mktMul=(v,id)=>{const d=IT[id];return d&&d.good&&BASEP[d.good]?price(v,d.good)/BASEP[d.good]:1};
const buyPrice=(v,id)=>Math.max(1,Math.round(IT[id].price*mktMul(v,id)*1.1*T(v).price*(1-repMul(v)*0.15)));
const sellPrice=(v,id)=>Math.max(1,Math.floor(IT[id].price*mktMul(v,id)*(IT[id].cat==='fish'?0.5:0.75)*(1+repMul(v)*0.15)));
function marketGoods(v){const o=[];for(const k of['axe','pick','hoe','shovel','sword','rod','spear'])for(let t=0;t<=Math.min(5,v.tier);t++)if(IT[k+'_'+t])o.push(k+'_'+t);
 for(const s of ARMSL)for(let t=0;t<=Math.max(0,gearOf(v));t++)o.push(s+'_'+t);o.push('hammer','bucket','pot','seed_wheat','seed_carrot','seed_potato','seed_pumpkin','plank','p_campfire','p_bench','p_chest','p_bed');return o}
const relRow=(v,o)=>{const[l,c]=relLabel(v,o);return'<div class="row"><span class="nm">'+esc(o.name)+' <span class="mute">('+titleOf(o)+', '+o.people.length+' people'+(o.lord>=0&&villages[o.lord]?', under '+esc(villages[o.lord].name):'')+')</span></span><b style="color:'+c+'">'+l+'</b><span class="mute">'+Math.round(relOf(v,o))+'</span></div>'};
function renderVillage(){const v=panelV,P=player,pop=v.people.length;const lord=null;if(panelTab!=='req'&&panelTab!=='ppl')panelTab='req';
 let h='<button class="close" data-a="close">Close</button><h2>'+esc(v.name)+'</h2><p class="mute">Fishing village on the lake · '+pop+' people</p>';
 h+='<div class="tabs">'+[['req','Requests'],['ppl','People']].map(([k,n])=>'<button data-a="tab" data-t="'+k+'" class="'+(panelTab===k?'on':'')+'">'+n+'</button>').join('')+'</div>';
 if(panelTab==='info'){const food=Math.round(v.stock.crops+v.stock.fish+(v.stock.meat||0)),cap=housing(v);
  h+='<div class="grid"><div>Population<b>'+pop+'</b></div><div>Housing<b>'+cap+' beds</b></div><div>Happiness<b>'+Math.round(v.happy*100)+'%</b><div class="bar"><i style="width:'+v.happy*100+'%"></i></div></div><div>Food<b>'+food+(v.starving?' (starving)':'')+'</b></div><div>Waiting to move in<b>'+v.pending+'</b></div></div>';
  h+='<h3>Leadership</h3>';if(v.elder){const e=v.elder;h+='<p><b>'+rulerTitle(v,e.fem)+' '+esc(e.name)+'</b> — '+e.trait.n+'. '+e.trait.d+'</p><p class="mute">Goal: '+e.goal.n+'. Elections are held each new season.</p>'}else h+='<p class="mute">No leader yet. The village elects an elder once it reaches 8 people.</p>';
  const nt=nextTierReq(v);h+='<h3>Technology</h3><p>Next: <b>'+nt.n+' Age</b> — research '+Math.floor(Math.min(v.tp,nt.tp))+'/'+nt.tp+', needs '+costStr(nt.cost)+'.</p><div class="bar"><i style="width:'+Math.min(100,v.tp/nt.tp*100)+'%"></i></div>';
  h+='<h3>Construction</h3>'+(v.sites.length?v.sites.map(s=>'<div class="row"><span class="nm">'+(s.type==='shop'?SHOPK[s.kind].n:BLABEL[s.type])+'</span><span class="mute">'+(s.funded?'Building · '+Math.round(s.prog*100)+'%':'Needs '+costStr(s.cost))+'</span></div>').join(''):'<p class="mute">Nothing under construction.</p>');
  h+='<div class="row"><span class="nm">Help them build</span><button data-a="give" data-g="wood" '+(countItem('wood')>=10?'':'disabled')+'>Give 10 wood</button><button data-a="give" data-g="stone" '+(countItem('stone')>=10?'':'disabled')+'>Give 10 stone</button></div>';
  h+='<h3>Stockpile</h3><div class="grid">'+Object.keys(v.stock).filter(k=>v.stock[k]>=1).map(k=>'<div>'+GNAME[k]+'<b>'+Math.floor(v.stock[k])+'</b></div>').join('')+'</div>';
  const jc={};for(const n of v.people)jc[n.job]=(jc[n.job]||0)+1;h+='<h3>Jobs</h3><p>'+Object.keys(jc).map(j=>jc[j]+' '+(JOBN[j]||j)+(jc[j]>1?'s':'')).join(' · ')+'</p>';
  h+='<h3>Recent events</h3>'+(v.log.length?v.log.slice(0,12).map(l=>'<p class="mute">'+esc(l)+'</p>').join(''):'<p class="mute">Quiet so far.</p>')}
 else if(panelTab==='req')h+=requestsHTML(v);
 else if(panelTab==='ppl')h+=peopleHTML(v);
 else if(panelTab==='eco'){const ppl=v.people,wal=ppl.reduce((s,p)=>s+(p.wallet||0),0),rich=ppl.slice().sort((a,b)=>(b.wallet||0)-(a.wallet||0)).slice(0,5);
  h+='<div class="grid"><div>Treasury<b>'+Math.round(v.gold)+'g</b></div><div>Daily wage<b>'+v.wage.toFixed(1)+'g</b></div><div>Tax<b>'+Math.round(v.tax*100)+'%</b></div><div>People\'s savings<b>'+Math.round(wal)+'g</b></div></div>';
  h+='<p class="mute">Everyone is paid a wage from the treasury each morning and pays tax back. Villagers buy food from the village market and spend their savings at shops here and in allied villages. Workers who bring goods to the market are paid for them.'+(lord?' A share of the treasury goes to '+esc(lord.name)+' as tribute.':'')+'</p>';
  h+='<h3>Shops</h3>';const shops=v.builds.filter(b=>b.type==='shop');h+=shops.length?shops.map(b=>{const o=npcById(b.owner);return'<div class="row"><span class="nm">'+SHOPK[b.kind].n+'</span><span class="mute">'+(o?'Owned by '+esc(o.name)+' · '+Math.round(o.wallet||0)+'g saved':'No owner')+(b.prog<1?' · under construction':'')+'</span></div>'}).join(''):'<p class="mute">No shops yet. Villagers who save enough money will open one.</p>';
  h+='<h3>Livestock</h3><p>'+(Object.entries(v.herd||{}).filter(x=>x[1]).map(([k,n])=>n+' '+SPECIES[k].n.toLowerCase()+(n>1&&k!=='sheep'?'s':'')).join(' · ')||'<span class="mute">None yet</span>')+'</p>';
  h+='<h3>Wealthiest villagers</h3>'+rich.map(p=>'<div class="row"><span class="nm">'+esc(p.name)+' <span class="mute">('+(JOBN[p.job]||p.job)+')</span></span><span>'+Math.round(p.wallet||0)+'g</span></div>').join('')}
 else if(panelTab==='pol'){
  if(v.lastVote)h+='<h3>Last election · day '+v.lastVote.day+'</h3>'+v.lastVote.res.map(([n,t,c])=>'<div class="row"><span class="nm">'+esc(n)+' <span class="mute">('+t+')</span></span><b>'+c+' votes</b></div>').join('');
  if(v.war){const b=villages[v.war.target],n=v.war.army.map(npcById).filter(x=>x&&!x.gone).length;h+='<h3>At war</h3><p>'+esc(v.name)+' is at war with <b>'+esc(b?b.name:'?')+'</b>. Goal: '+GOALN[v.war.goal]+'. Army: '+n+' of '+v.war.n0+' · '+(v.war.state==='muster'?'gathering':v.war.state==='march'?'marching':'fighting')+'.</p>'}
  if(v.battle>=0&&villages[v.battle])h+='<h3>Under attack</h3><p>'+esc(villages[v.battle].name)+"'s army is attacking. Everyone is fighting back.</p>";
  if(v.lastPlan){const L=v.lastPlan;h+='<h3>Last war vote · day '+L.day+'</h3><p>Against '+esc(L.target)+': '+L.yes+' for, '+L.no+' against. Wanted: absorb '+L.goals.absorb+', burn '+L.goals.burn+', plunder '+L.goals.plunder+'.</p>'}
  const al=allies(v);h+='<h3>Alliances</h3><p>'+(al.length?al.map(o=>esc(o.name)).join(', '):'<span class="mute">None</span>')+'</p>';
  h+='<h3>Relations</h3>'+villages.filter(o=>o!==v&&o.people.length).sort((a,b)=>relOf(v,b)-relOf(v,a)).map(o=>relRow(v,o)).join('')}
 else{if(!has(v,'market',1)){h+='<p>'+esc(v.name)+" doesn't have a market yet. One is built once the village reaches 5 people.</p>"}
  else{h+='<p class="mute">Your gold: <b>'+P.gold+'</b>. Tools up to the '+TIERS[Math.min(v.tier,5)].n+' Age. Armor follows what the village\'s own guards wear.</p><h3>Buy</h3>';
   for(const id of marketGoods(v)){const pr=buyPrice(v,id);h+='<div class="crow"><div class="sl small">'+iconSVG(id)+'</div><div class="cinfo"><b>'+esc(IT[id].n)+'</b><span>'+(IT[id].armor?'armor '+IT[id].armor:IT[id].cat==='seed'?'×4':'')+'</span></div><button data-a="buy" data-k="'+id+'" '+(P.gold>=pr?'':'disabled')+'>'+pr+'g</button></div>'}
   const mp=Math.max(3,Math.round(price(v,'crops')*2));h+='<div class="row"><span class="nm">Hot meal <span class="mute">(+35 food now)</span></span><button data-a="meal" '+(P.gold>=mp?'':'disabled')+'>'+mp+'g</button></div>';
   h+='<h3>Sell</h3><p class="mute">The market pays less than your own stand for fish. Village treasury: '+Math.round(v.gold)+'g.</p>';
   const seen=new Set();let any=false;for(const s of P.inv){if(!s||seen.has(s.id)||!IT[s.id]||s.d||IT[s.id].price<=0)continue;seen.add(s.id);any=true;const n=countItem(s.id),pr=sellPrice(v,s.id);
    h+='<div class="crow"><div class="sl small">'+iconSVG(s.id)+'<b>'+n+'</b></div><div class="cinfo"><b>'+esc(IT[s.id].n)+'</b><span>'+pr+'g each</span></div><button data-a="sell" data-k="'+s.id+'" data-n="1">Sell 1</button><button data-a="sell" data-k="'+s.id+'" data-n="all">All · '+pr*n+'g</button></div>'}
   const b=bucketOf();if(b&&contArr('bucket').some(Boolean)){any=true;let tot=0;for(const s of contArr('bucket'))if(s)tot+=sellPrice(v,s.id)*s.n;h+='<div class="row"><span class="nm">Fish in your bucket</span><button data-a="sellf">Sell all · '+tot+'g</button></div>'}
   if(!any)h+='<p class="mute">You have nothing to sell yet.</p>'}}
 $('pcard').innerHTML=h}
function openShop(b){panelShop=b;openPanel('shop');renderShop()}
function renderShop(){const b=panelShop,v=villages[b.v],o=npcById(b.owner),P=player;let h='<button class="close" data-a="close">Close</button><h2>'+SHOPK[b.kind].n+'</h2><p class="mute">'+(o?esc(o.name)+"'s shop in ":'A shop in ')+esc(v?v.name:'')+'. Your gold: '+P.gold+'</p>';
 for(const id of shopItems(b)){const pr=shopPrice(b,id);h+='<div class="crow"><div class="sl small">'+iconSVG(id)+'</div><div class="cinfo"><b>'+esc(IT[id].n)+'</b><span>'+(IT[id].food?'food '+IT[id].food:IT[id].armor?'armor '+IT[id].armor:'')+'</span></div><button data-a="sbuy" data-k="'+id+'" '+(P.gold>=pr?'':'disabled')+'>'+pr+'g</button></div>'}
 $('pcard').innerHTML=h}
function renderPanel(){if(panelKind==='journal')return renderJournal();if(panelKind==='store')return renderStore();if(panelKind==='stand')renderStand();else if(panelKind==='village')renderVillage();else if(panelKind==='shop')renderShop();else if(panelKind==='inv')renderInvPanel();else if(panelKind==='cook')renderCook()}
$('pcard').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const a=b.dataset.a,P=player,v=panelV,k=b.dataset.k;
 if(a==='close')return closePanel();
 if(panelKind==='inv'||panelKind==='cook')return;
 if(panelKind==='store'){if(a==='st')storeAct(k);return renderStore()}
 if(a==='jtab'){jTab=b.dataset.t;return renderJournal()}
 if(a==='tab'){panelTab=b.dataset.t;return renderVillage()}
 if(a==='stock'){const n=stockStand();toast('Stocked '+n+' items.')}
 else if(a==='back')unstockStand();
 else if(a==='pack'){unstockStand();const p=stand.b;stand.b=null;if(p&&p.ch)removePiece(p);giveOrDrop('p_stand',1);closePanel();toast('Stand packed up. Place it again from your hotbar.');return}
 else if(a==='m'||a==='p'){stand.price[k]=Math.max(1,stand.price[k]+(a==='p'?1:-1))}
 else if(a==='buy'){const pr=buyPrice(v,k);if(P.gold>=pr){const n=IT[k].cat==='seed'?4:1;const left=addItem(k,n,k==='bucket'?{cap:3}:null);if(left>=n){toast('No room in your inventory.');return}P.gold-=pr;v.gold+=pr;sfx('coin')}}
 else if(a==='sbuy'){const sb=panelShop,pr=shopPrice(sb,k);if(P.gold>=pr){if(addItem(k,1,k==='bucket'?{cap:3}:null)>0){toast('No room in your inventory.');return}P.gold-=pr;const o=npcById(sb.owner);if(o)o.wallet=(o.wallet||0)+pr*0.85;if(villages[sb.v])villages[sb.v].gold+=pr*0.15;sfx('coin')}return renderShop()}
 else if(a==='meal'){const mp=Math.max(3,Math.round(price(v,'crops')*2));if(P.gold>=mp){P.gold-=mp;v.gold+=mp;P.food=Math.min(100,P.food+35);v.stock.crops=Math.max(0,v.stock.crops-2)}}
 else if(a==='sell'){const pr=sellPrice(v,k);let n=b.dataset.n==='all'?countItem(k):1;n=Math.min(n,Math.floor(Math.max(0,v.gold)/pr));if(n<1){toast(v.name+" can't afford that right now.");return}removeItem(k,n);const g=IT[k].good;if(g&&BASEP[g])v.stock[g]=(v.stock[g]||0)+n*Math.max(0.2,IT[k].price/BASEP[g]);P.gold+=n*pr;v.gold-=n*pr;sfx('coin')}
 else if(a==='sellf'){let got=0;const arr=contArr('bucket');for(let i=0;i<arr.length;i++){const s=arr[i];if(!s)continue;const pr=sellPrice(v,s.id);while(s.n>0&&v.gold>=pr){s.n--;v.gold-=pr;P.gold+=pr;got+=pr;v.stock.fish++}if(!s.n)arr[i]=null}if(got)sfx('coin');else toast(v.name+" can't afford that right now.")}
 else if(a==='qacc')questAccept(v,+b.dataset.q);else if(a==='qturn')questTurnIn(v,+b.dataset.q);else if(a==='qdrop'){const qv=villages[+b.dataset.v];if(qv)questDrop(qv,+b.dataset.q)}
 else if(a==='give'){const g=b.dataset.g;if(removeItem(g,10)){v.stock[g]+=10;v.happy=Math.min(1,v.happy+0.02);if(v.elder){const el=v.people.find(p=>p.id===v.elder.id);if(el)addNpcRep(el,2)}toast(v.name+' thanks you for the '+g+'.')}}
 renderPanel();updHotbar()});
// ================= THE VILLAGE STALLS: tackle, bait, gear, and a buyer for your catch =================
const STORE={bait:[['bait_worm',10,12],['bait_shrimp',10,30],['bait_glow',5,45]],creel:[60,140,260],boat:[['Better oars',120,'Row a good deal faster'],['A small sail',300,'Faster again, enough for the open sea']],food:[['flatbread',8],['fish_stew',22]]};
const storeDisc=()=>player.perks&&player.perks.disc?0.85:1,storeP=g=>Math.max(1,Math.round(g*storeDisc()));
const fishSellP=id=>Math.max(1,Math.round(IT[id].price*0.8));
function storeFish(){let n=0,g=0;const each=s=>{if(s&&IT[s.id]&&(IT[s.id].cat==='fish'||IT[s.id].cat==='smoked')){n+=s.n;g+=s.n*fishSellP(s.id)}};player.inv.forEach(each);if(bucketOf())contArr('bucket').forEach(each);return[n,g]}
function bestRod(){let t=-1;for(const s of player.inv)if(s&&IT[s.id].tool==='rod')t=Math.max(t,IT[s.id].tier);return t}
function openStore(){openPanel('store');renderStore()}
function renderStore(){const P=player,[fn,fg]=storeFish(),row=(nm,sub,pr,k,ok,lab)=>'<div class="row"><span class="nm">'+nm+(sub?'<br><span class="mute">'+sub+'</span>':'')+'</span><button class="pri" data-a="st" data-k="'+k+'" '+(ok&&P.gold>=pr?'':'disabled')+'>'+(lab||pr+' gold')+'</button></div>';
 let h='<button class="close" data-a="close">Close</button><h2>Market stalls</h2><p class="mute">You have <b>'+Math.floor(P.gold)+' gold</b>.'+(storeDisc()<1?' Friends\' prices: 15% off.':'')+'</p>';
 h+='<h3>Sell your catch</h3><div class="row"><span class="nm">'+(fn?fn+' fish in your pack and bucket':'No fish to sell')+'<br><span class="mute">The stalls pay a fair price straight away. Your own stand earns more, in time.</span></span><button class="pri" data-a="st" data-k="sellfish" '+(fn?'':'disabled')+'>'+(fn?'Sell all for '+fg+' gold':'Nothing to sell')+'</button></div>';
 h+='<h3>Bait</h3>'+STORE.bait.map(([id,n,g])=>row(IT[id].n+' × '+n,IT[id].tip+' · you have '+countItem(id),storeP(g),'b:'+id,true)).join('')+'<p class="mute">The first bait in your pack goes on the hook. One is used each time something bites.</p>';
 const br=bestRod();h+='<h3>Rods</h3>';let any=false;for(let t=Math.max(1,br+1);t<=Math.min(5,Math.max(1,br+1)+1);t++){any=true;h+=row(IT['rod_'+t].n,'Reels faster, holds bigger fish, and tempts rarer ones',storeP(IT['rod_'+t].price),'r:'+t,true)}if(!any)h+='<p class="mute">You already carry the finest rod there is.</p>';
 h+='<h3>Gear</h3>';const b=bucketOf(),cap=b?(b.d&&b.d.cap)||3:0,lv=b?Math.round((cap-3)/3):0;
 if(!b)h+=row('Fish bucket','Holds your catch so it does not fill your pack',storeP(15),'bucket',true);else if(lv<STORE.creel.length)h+=row('Bigger bucket','Holds '+(cap+3)+' kinds of fish instead of '+cap,storeP(STORE.creel[lv]),'creel',true);else h+='<p class="mute">Your bucket is as big as they come.</p>';
 const bl=P.boatLv||0;if(bl<STORE.boat.length)h+=row(STORE.boat[bl][0],STORE.boat[bl][2]+' in any boat you take out',storeP(STORE.boat[bl][1]),'boat',true);else h+='<p class="mute">Your boats are fitted as well as they can be.</p>';
 h+='<h3>Something to eat</h3>'+STORE.food.map(([id,g])=>row(IT[id].n,'',storeP(g),'f:'+id,true)).join('');$('pcard').innerHTML=h}
function storeAct(k){const P=player,pay=g=>{if(P.gold<g)return false;P.gold-=g;sfx('coin');return true};
 if(k==='sellfish'){let g=0;const each=arr=>{for(let i=0;i<arr.length;i++){const s=arr[i];if(s&&IT[s.id]&&(IT[s.id].cat==='fish'||IT[s.id].cat==='smoked')){g+=s.n*fishSellP(s.id);arr[i]=null}}};each(P.inv);if(bucketOf())each(contArr('bucket'));if(g){P.gold+=g;sfx('coin');toast('Sold your catch for '+g+' gold.')}}
 else if(k.startsWith('b:')){const id=k.slice(2),e=STORE.bait.find(b=>b[0]===id),g=storeP(e[2]);if(P.gold>=g){if(addItem(id,e[1])>=e[1]){toast('No room in your pack.');return}pay(g)}}
 else if(k.startsWith('r:')){const id='rod_'+k.slice(2),g=storeP(IT[id].price);if(P.gold>=g){if(addItem(id,1)>0){toast('No room in your pack.');return}pay(g);toast('A fine rod. Put it on your hotbar.')}}
 else if(k==='bucket'){const g=storeP(15);if(P.gold>=g){if(addItem('bucket',1,{cap:3})>0){toast('No room in your pack.');return}pay(g)}}
 else if(k==='creel'){const b=bucketOf();if(!b)return;b.d=b.d||{cap:3};const lv=Math.round((b.d.cap-3)/3),g=storeP(STORE.creel[lv]);if(pay(g)){b.d.cap+=3;contArr('bucket');toast('Your bucket now holds '+b.d.cap+' kinds of fish.')}}
 else if(k==='boat'){const bl=P.boatLv||0,g=storeP(STORE.boat[bl][1]);if(pay(g)){P.boatLv=bl+1;toast(STORE.boat[bl][0]+' fitted. Your boats are faster now.')}}
 else if(k.startsWith('f:')){const id=k.slice(2),e=STORE.food.find(b=>b[0]===id),g=storeP(e[1]);if(P.gold>=g){if(addItem(id,1)>0){toast('No room in your pack.');return}pay(g)}}
 updHotbar()}
// ---- giving something to a villager: hold it, look at them, and press G. One gift a day each. ----
function giveGift(){const o=tgt.obj;if(!o||o.kind!=='npc'||o.t>4.8||uiOpen)return;const n=o.obj,s=held(),d=s&&IT[s.id];if(!n.role){return}
 if(!d){n.say=n.name+': Hold something in your hand if you want to give it to me.';n.sayT=4;return}
 const P=player;P.gifts=P.gifts||{};const day=dayNum();if(P.gifts[n.id]===day){n.say=n.name+': You have already been kind today. Tomorrow, maybe!';n.sayT=4;return}
 const fav=favFish(n);let r=0,line;
 if(d.cat==='fish'||d.cat==='smoked'){if(d.fish===fav){r=12;line=pick(['A '+fav+'! My favourite. You remembered!','Oh, '+fav+'! Nothing better. Thank you!'])}else{const f=FISHBY[d.fish];r=f&&f.r<10?8:4;line=r>4?'That is a rare one! Are you sure? Thank you!':pick(['Fresh fish. Thank you kindly.','That will do nicely for supper.'])}}
 else if(d.cat==='dish'){r=6;line=pick(['You cooked this? It smells wonderful.','A hot meal! Thank you.'])}
 else if(d.id==='berries'||d.id==='mushroom'){r=2;line='A little something from the woods. Thanks.'}
 else{n.say=n.name+': Kind of you, but I would not know what to do with that.';n.sayT=4;return}
 s.n--;if(!s.n)P.inv[P.sel]=null;P.gifts[n.id]=day;n.say=n.name+': '+line;n.sayT=5;sfx('coin');floatText(n.x,n.y+2.2,n.z,'♥','g');addNpcRep(n,r);updHotbar()}
function openHelp(){openPanel('help');$('pcard').innerHTML='<button class="close" data-a="close">Close</button><h2>Field guide</h2>'
 +'<h3>Controls</h3><p>WASD to move, mouse to look, left click to use what you hold, right click for its second use. 1–8 or the mouse wheel pick a hotbar slot. Tab or I opens your inventory and crafting. E uses things, F eats, Q drops one item, R turns a building piece, M opens the map, J opens your journal, Esc pauses.</p>'
 +'<h3>Biomes</h3><p>The land changes as you travel. Woodland surrounds your starting lake. Swamps lie low beside water, full of reeds, pools and cypress trees. Meadows are dense groves of tall blue-green trees you can walk between. Highlands are flat-topped rises with cliff edges, a ramp or two leading up, and long views from the rim. Dry heath lies far from water, with straw grass and thorn trees. Each has its own plants, animals, ores and, where there is water, fish. Bushes, tall grass, ferns, reeds, mushrooms and fallen logs can all be broken for fiber, berries, mushrooms and wood, and grow back next season. Leafy trees thin out through fall, stand bare in winter and are green again by mid spring.</p>'
 +'<h3>Requests and friends</h3><p>The village posts requests on its Requests tab: fish, cooked food or materials. Accept up to six and hand them in at the village. Each pays gold and the villager who asked thinks better of you. Everyone has their own opinion of you, shown on the People tab, and their own favourite fish. Selling to someone at your stand raises their opinion, their favourite most of all. Friends pay more and offer better rewards. Dropping a request or letting it run out disappoints the person who asked.</p>'
 +'<h3>Inventory and crafting</h3><p>You have 16 slots that each hold up to 16 of an item, plus four armor slots. Drag items between slots; right click splits a stack and shift click moves it. Craft tools, weapons, armor and building pieces from the crafting list. Some recipes need a workbench, furnace or anvil close by, which you build yourself.</p>'
 +'<h3>Building</h3><p>Hold a building piece and an aqua outline shows where it will go. Walls snap to the edges of floors and foundations, and pieces can sit on top of each other. Left click places it, R or right click turns it. A builder\'s hammer takes a piece down and gives it back.</p>'
 +'<h3>Fishing, cooking and your stand</h3><p>Cast into lakes, rivers or cave pools. Rivers flow downhill and carry your bobber with the current. Fish go into your bucket. Grill fish and meat on a campfire, hang a pot over it for stews and soups, or smoke fish and meat on a smoker. At your stand, each kind of fish has one price; small ones sell for a little less and large ones for a little more.</p>'
 +'<h3>Bait, the stalls and your journal</h3><p>Where and when you fish decides what bites. The lake, the rivers, the inlet, the sea by the shore and the deep sea far out all hold different fish, and some only come up at night, at dawn and dusk, in rain, or in one season. Bait helps: worms bring bites sooner, shrimp tempt sea fish and uncommon ones, glow lures tempt the rare and the nocturnal. The market stalls on the plaza sell bait, better rods, a bigger bucket and fittings that make boats faster, and will buy your whole catch on the spot. Your journal (J) keeps a page for every fish you have landed with your biggest of each.</p><h3>Friends and your cabin</h3><p>To give someone a present, hold it, look at them and press G: one gift a day each. Fish are welcome, their favourite most of all, and so is cooked food. As people warm to you they give things back: bait, coin, a better rod, cheaper prices, faster boats, and what they know about where rare fish hide. One cabin in the village is yours, marked when you are near. Its bed and chest are yours to use, and you can add furniture of your own.</p>'
 +'<h3>Survival</h3><p>Health, food and water drain over time. Drink at any water and eat what you catch, grow or cook; raw meat and fish can upset your stomach. The island is peaceful: nothing hunts you at night. Sleep in a bed to skip the night and set where you wake up.</p>'
 +'<h3>The village</h3><p>The fishing village stands on stilts over the big lake in the middle of the island, at the end of the pier where you start. Its houses are open: walk in, sit on the chairs, sleep in a bed at night. The notice board on the plaza lists requests and shows what everyone thinks of you. Rowing boats are tied up around the boardwalks for anyone to use: press E on one to climb in, look where you want to go and hold W to row, and press E by a shore or pier to step out. An inlet joins the lake to the sea, so you can row all the way out. Everyone in the village has a trade and a routine: they fish from the jetties, mind the stalls, sweep, sit, stop to talk, and gather round the fire at dusk before going home. After dark the lanterns light the boardwalks, and mist lies on the lake around dawn.</p>'
 +'<h3>World</h3><p>Hollowbrook is a small island ringed by open sea, with the village in the middle. Days and nights last 10 minutes each and seasons 40 minutes, two days each. In winter the shallows of lakes and ponds freeze over, thick enough to walk on. Weather follows the season. Every cave in the highland cliffs is different inside. Your game saves automatically every few minutes and from the pause menu.</p>'}
$('pcard').addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.tagName==='INPUT')e.target.blur()});

// ================= PAUSE / MAP =================
function showPause(){paused=true;$('pause').hidden=false;renderPause()}
function resume(){paused=false;$('pause').hidden=true;requestLock()}
// shared settings rows for the pause menu and the title-screen settings
function settingsHTML(inGame){const ps=[[1,'Sharp'],[0.5,'Retro'],[0.34,'Chunky']],ts=[1,2,5,20],vd=[[160,'Short'],[240,'Medium'],[320,'Far']];
 const opt=(k,list,cur)=>list.map(p=>'<button data-s="'+k+'" data-v="'+p[0]+'" class="'+(cur===p[0]?'pri':'')+'">'+p[1]+'</button>').join('');
 const step=(k,val,lo,hi)=>'<button data-s="'+k+'" data-v="-1" aria-label="'+lo+'">−</button><b style="width:52px;text-align:center">'+val+'</b><button data-s="'+k+'" data-v="1" aria-label="'+hi+'">+</button>';
 return'<div class="set"><span>Pixel size</span>'+opt('px',ps,pixelScale)+'</div>'
 +'<div class="set"><span>Shadows</span>'+opt('sh',[[1,'On'],[0,'Off']],shadowsOn?1:0)+'</div>'
 +'<div class="set"><span>Effects</span>'+opt('fx',[[1,'On'],[0,'Off']],post.on?1:0)+'</div>'
 +(inGame?'<div class="set"><span>Time speed</span>'+opt('ts',ts.map(t=>[t,t+'×']),timeScale)+'</div>':'')
 +'<div class="set"><span>Detail distance</span>'+opt('vd',vd,NEAR_R)+'</div>'
 +'<div class="set"><span>Sound volume</span>'+step('vol',Math.round(audioVol*100)+'%','Quieter','Louder')+'</div>'
 +'<div class="set"><span>Music volume</span>'+step('mus',Math.round(musicVol*100)+'%','Quieter music','Louder music')+'</div>'
 +'<div class="set"><span>Mouse sensitivity</span>'+step('ms',Math.round(sens*1000*10)/10,'Lower','Higher')+'</div>'}
function applySetting(s,v){if(s==='px'){pixelScale=v;resize()}else if(s==='sh'){shadowsOn=!!v;for(const ch of chunks)ch._sh=null;for(const g of charPool)g.traverse(o=>{if(o.isMesh)o.castShadow=shadowsOn})}else if(s==='fx'){post.on=!!v;if(!post.on)$('vig2').style.display=''}
 else if(s==='ts')timeScale=v;else if(s==='vd'){NEAR_R=v;for(const ch of chunks)if(ch.lod)ch.dirty=true}else if(s==='ms')sens=clamp(sens+v*0.0004,0.0006,0.006);
 else if(s==='vol'){audioInit();setVolume(Math.round((audioVol+v*0.1)*10)/10);sfx('coin')}else if(s==='mus'){audioInit();musicSetVol(Math.round((musicVol+v*0.1)*10)/10)}else return;saveSettings()}
function saveSettings(){try{localStorage.setItem('hbset',JSON.stringify({px:pixelScale,sh:shadowsOn,fx:post.on,vd:NEAR_R,ms:sens}))}catch(e){}}
function loadSettings(){try{const o=JSON.parse(localStorage.getItem('hbset')||'null');if(!o)return;if(o.px)pixelScale=o.px;if(o.sh!=null)shadowsOn=!!o.sh;if(o.fx!=null)post.on=!!o.fx;if(o.vd)NEAR_R=o.vd;if(o.ms)sens=o.ms;resize()}catch(e){}}
function renderPause(){$('pausecard').innerHTML='<h2>Paused</h2><p class="mute">Day '+dayNum()+' · '+SEAS[SEASON]+' · '+WXT[weather.id].n+' · '+clockStr()+'</p>'+settingsHTML(true)
 +'<div class="set" style="margin-top:14px"><button class="pri" data-s="resume">Resume</button><button data-s="save" id="savebtn">Save game</button><button data-s="help">Field guide</button></div>'}
$('pausecard').addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;const s=b.dataset.s,v=+b.dataset.v;
 if(s==='resume')return resume();if(s==='help'){paused=false;$('pause').hidden=true;return openHelp()}
 if(s==='save'){b.textContent='Saving…';b.disabled=true;const ok=await saveGame();b.textContent=ok?'Saved':'Could not save';b.disabled=false;return}
 applySetting(s,v);renderPause()});
function renderTitleSettings(){$('tsetcard').innerHTML='<h2>Settings</h2>'+settingsHTML(false)+'<div class="set" style="margin-top:14px"><button class="pri" data-s="back">Back</button></div>'}
$('tset').addEventListener('click',()=>{musicKick();$('tsettings').hidden=false;renderTitleSettings();sfx('ui')});
$('tsetcard').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const s=b.dataset.s;if(s==='back'){$('tsettings').hidden=true;sfx('ui');return}applySetting(s,+b.dataset.v);renderTitleSettings()});
$('tsettings').addEventListener('mousedown',e=>{if(e.target.id==='tsettings')$('tsettings').hidden=true});
addEventListener('keydown',e=>{if(e.code==='Escape'&&!running&&!$('tsettings').hidden)$('tsettings').hidden=true});
// title music starts as soon as the browser allows sound (the first click or key press)
function musicKick(){if(running||$('title').hidden)return;musicStart();if(AC&&AC.state!=='running')AC.resume()}
addEventListener('pointerdown',musicKick);addEventListener('keydown',musicKick);
for(const b of document.querySelectorAll('.tmenu button'))b.addEventListener('mouseenter',()=>{if(!b.disabled)sfx('ui')});
let mapBase=null;
function drawMapBase(){const c=document.createElement('canvas');c.width=c.height=400;const x=c.getContext('2d'),img=x.createImageData(400,400);
 for(let j=0;j<400;j++)for(let i=0;i<400;i++){const wx=-400+i*2+1,wz=-400+j*2+1,h=getH(wx,wz),o=(j*400+i)*4;let r,g,b;
  if(waterType(wx,wz)){const dp=clamp((wsAt(wx,wz)-h)/8,0,1);r=70-dp*26;g=160-dp*40;b=220-dp*26}else if(h>36){const s=clamp((h-36)/90,0,1);r=g=b=120+s*120}else{const f=forestD(wx,wz);r=120-f*70;g=196-f*70;b=84-f*40;if(h>12){r+=20;g+=10;b+=20}}
  img.data[o]=r;img.data[o+1]=g;img.data[o+2]=b;img.data[o+3]=255}x.putImageData(img,0,0);mapBase=c}
function drawMap(){const c=$('map'),x=c.getContext('2d');x.imageSmoothingEnabled=false;x.drawImage(mapBase,0,0);const m=v=>(v+400)/2;
 x.font='bold 11px Rubik,sans-serif';x.textAlign='center';
 for(const cv2 of caves){x.fillStyle='#ddd';x.fillRect(m(cv2.x)-3,m(cv2.z)-3,6,6)}
 for(const f of FARM.keys()){x.fillStyle='#7a5030';x.fillRect(m(cellX(f))-0.5,m(cellZ(f))-0.5,1,1)}
 for(const v of villages){const s=4+Math.min(8,v.people.length/4);x.fillStyle='#a77bff';x.fillRect(m(v.x)-s/2,m(v.z)-s/2,s,s);x.fillStyle='#fff';x.strokeStyle='#000';x.lineWidth=3;x.strokeText(v.name,m(v.x),m(v.z)-s);x.fillText(v.name,m(v.x),m(v.z)-s)}
 if(stand.b){x.fillStyle='#ffd34a';x.fillRect(m(stand.b.x)-2,m(stand.b.z)-2,4,4)}
 const px=inCave?m(player.ret.x):m(player.x),pz=inCave?m(player.ret.z):m(player.z);x.save();x.translate(px,pz);x.rotate(-player.yaw);x.fillStyle='#fff';x.strokeStyle='#000';x.lineWidth=1.5;x.beginPath();x.moveTo(0,-7);x.lineTo(5,5);x.lineTo(-5,5);x.closePath();x.fill();x.stroke();x.restore()}
$('mapw').addEventListener('mousedown',()=>{mapOpen=false;$('mapw').hidden=true;requestLock()});

// ================= CHARACTER MESHES =================
// first-person tool models: shaped wooden hafts with leather grips, tier-coloured metal heads with bright cutting edges
const shade=(c,k)=>{_tc.setHex(c);if(k>1)_tc.lerp(_tc2.setHex(0xffffff),k-1);else _tc.multiplyScalar(k);return _tc.getHex()};const _tc=new THREE.Color(),_tc2=new THREE.Color();
function haft(len,r,o,wraps){const w=0x7a5232,p=[part(G.cyl6,0,len/2,0,r,len,r,w),part(G.cyl6,0,len/2,r*0.35,r*0.45,len*0.98,r*0.45,0x8f6440),part(G.cyl6,0,0.01,0,r*1.25,0.04,r*1.25,0x4a2f1a)];
 for(let i=0;i<(wraps||4);i++)p.push(part(G.cyl6,0,0.06+i*0.055,0,r*1.28,0.04,r*1.28,i%2?0x4a2c18:0x5a3a22,i*0.4));o.push(...p);return o}
function handArm(o){o.push(part(G.box,0,0.12,-0.005,0.11,0.13,0.12,0xf2c8a0),part(G.box,0.035,0.17,0.045,0.05,0.05,0.07,0xe8b890),part(G.box,0.02,-0.02,0.12,0.13,0.24,0.13,0x4a5a7a,0,-0.55),part(G.box,0.02,0.04,0.075,0.14,0.05,0.14,0x3a4862,0,-0.55));return o}
function toolGeo(kind,tier,fp){const c=TIERC[clamp(tier,0,5)],cd=shade(c,0.62),cl=shade(c,1.45),o=[],H=a=>merge(fp?handArm(a):a);
 if(kind==='rod'){const r=c;o.push(part(G.cyl6,0,0.17,0,0.035,0.3,0.035,0xc8a070),part(G.cyl6,0,0.04,0,0.04,0.04,0.04,0x3a2a1a));for(let i=0;i<5;i++)o.push(part(G.cyl6,0,0.06+i*0.055,0,0.037,0.012,0.037,0x9a7a50));
  o.push(part(G.cyl6,0,0.35,0,0.03,0.08,0.03,0x8a8f96),part(G.cyl8,0.065,0.33,0,0.06,0.04,0.06,0x5d636c,0,0,Math.PI/2),part(G.cyl8,0.088,0.33,0,0.035,0.012,0.035,0xc8ccd2,0,0,Math.PI/2),part(G.box,0.1,0.29,0,0.012,0.07,0.012,0x8a8f96),part(G.box,0.1,0.255,0.012,0.02,0.02,0.03,0x2a2a2a));
  o.push(part(G.cyl6,0,0.64,0,0.022,0.5,0.022,r),part(G.cyl6,0,1.0,0,0.016,0.3,0.016,shade(r,0.85)),part(G.cyl6,0,1.24,0,0.01,0.2,0.01,shade(r,0.75)));
  for(const y of[0.55,0.8,1.02,1.2])o.push(part(G.box,0,y,0.025,0.024,0.006,0.03,0xc8ccd2));o.push(part(G.box,0,1.33,0,0.018,0.018,0.018,0xe0e0e0));return H(o)}
 if(kind==='axe'){haft(0.82,0.028,o,5);o.push(part(G.box,0.05,0.7,0,0.14,0.13,0.07,c),part(G.box,-0.04,0.7,0,0.05,0.1,0.065,cd),part(G.box,0.14,0.7,0,0.08,0.2,0.05,c),part(G.box,0.17,0.765,0,0.06,0.09,0.035,c,0,0,0.5),part(G.box,0.17,0.635,0,0.06,0.09,0.035,c,0,0,-0.5),
   part(G.box,0.205,0.7,0,0.018,0.29,0.03,cl),part(G.box,0.05,0.7,0.036,0.05,0.05,0.005,cd),part(G.box,0.05,0.7,-0.036,0.05,0.05,0.005,cd));return H(o)}
 if(kind==='pick'){haft(0.82,0.028,o,5);o.push(part(G.box,0,0.72,0,0.08,0.09,0.08,cd));for(const s of[-1,1])o.push(part(G.box,s*0.15,0.705,0,0.22,0.06,0.06,c,0,0,s*-0.18),part(G.cone4,s*0.29,0.672,0,0.035,0.12,0.035,cl,Math.PI/4,0,s*Math.PI/2+s*-0.35),part(G.box,s*0.15,0.738,0,0.2,0.012,0.04,cl,0,0,s*-0.18));return H(o)}
 if(kind==='hoe'){haft(1.02,0.026,o,4);o.push(part(G.box,0.03,1.0,0,0.08,0.05,0.05,cd),part(G.box,0.075,0.975,0,0.03,0.08,0.04,c),part(G.box,0.11,0.935,0,0.11,0.035,0.17,c,0,0,-0.25),part(G.box,0.165,0.915,0,0.012,0.03,0.17,cl,0,0,-0.25));return H(o)}
 if(kind==='shovel'){haft(0.8,0.026,o,2);o.push(part(G.box,0,-0.02,0,0.16,0.035,0.04,0x7a5232),part(G.box,-0.07,0.03,0,0.03,0.12,0.035,0x7a5232),part(G.box,0.07,0.03,0,0.03,0.12,0.035,0x7a5232),
   part(G.cone4,0,0.84,0,0.05,0.12,0.03,cd,Math.PI/4,Math.PI),part(G.box,0,0.98,0,0.22,0.24,0.025,c),part(G.cone4,0,1.13,0,0.15,0.1,0.018,c,Math.PI/4),part(G.box,0,0.98,0.015,0.03,0.22,0.01,cd),part(G.box,-0.112,0.98,0,0.012,0.22,0.03,cl),part(G.box,0.112,0.98,0,0.012,0.22,0.03,cl));return H(o)}
 if(kind==='sword'){o.push(part(G.cyl6,0,0.08,0,0.03,0.2,0.03,0x3a2412));for(let i=0;i<4;i++)o.push(part(G.cyl6,0,0.01+i*0.045,0,0.034,0.02,0.034,0x5a3a22,i));o.push(part(G.ico,0,-0.04,0,0.045,0.045,0.045,0xc8a040),
   part(G.box,0,0.2,0,0.3,0.035,0.06,0x8a7a5a),part(G.ico,-0.15,0.2,0,0.03,0.03,0.03,0xc8a040),part(G.ico,0.15,0.2,0,0.03,0.03,0.03,0xc8a040),part(G.box,0,0.24,0,0.09,0.05,0.035,c),
   part(G.box,0,0.6,0,0.075,0.7,0.016,c),part(G.box,0,0.58,0.009,0.02,0.6,0.004,cd),part(G.box,0,0.58,-0.009,0.02,0.6,0.004,cd),part(G.box,-0.036,0.6,0,0.008,0.7,0.012,cl),part(G.box,0.036,0.6,0,0.008,0.7,0.012,cl),part(G.cone4,0,0.995,0,0.053,0.1,0.012,cl,Math.PI/4));return H(o)}
 if(kind==='spear'){haft(1.5,0.024,o,3);o.push(part(G.cyl6,0,1.52,0,0.032,0.1,0.032,cd),part(G.box,0,1.475,0,0.07,0.02,0.07,0x4a2c18),part(G.cone4,0,1.63,0,0.06,0.12,0.018,c,Math.PI/4,Math.PI),part(G.cone4,0,1.78,0,0.06,0.2,0.018,c,Math.PI/4),part(G.box,0,1.7,0.01,0.012,0.25,0.005,cd),part(G.box,0.035,1.71,0,0.006,0.18,0.012,cl,0,0,0.25),part(G.box,-0.035,1.71,0,0.006,0.18,0.012,cl,0,0,-0.25));return H(o)}
 if(kind==='hammer'){haft(0.66,0.026,o,4);o.push(part(G.box,0,0.65,0,0.12,0.1,0.09,0x6d737c),part(G.cyl8,-0.1,0.65,0,0.05,0.09,0.05,0x8a8f96,0,0,Math.PI/2),part(G.cyl8,-0.148,0.65,0,0.052,0.012,0.052,0xc8ccd2,0,0,Math.PI/2),part(G.box,0.1,0.665,0.018,0.13,0.025,0.022,0x5d636c,0,0,-0.45),part(G.box,0.1,0.665,-0.018,0.13,0.025,0.022,0x5d636c,0,0,-0.45));return H(o)}
 if(kind==='item')return H([part(G.box,0,0.22,0,0.2,0.2,0.2,tier),part(G.box,0,0.325,0,0.2,0.01,0.2,shade(tier,1.3))]);
 return H([part(G.box,0,0.08,0,0.13,0.16,0.14,0xf2c8a0)])}
// ---- first-person arm and tools ----
// The arm and the tool sit in a swing group that pivots at the fist. Each tool has its own rest pose, the way its head faces,
// and its own keyframed swing: wind-up, a fast strike, a short hold on impact, then recovery.
const vm=new THREE.Group();camera.add(vm);const vmSw=new THREE.Group();vm.add(vmSw);
// white speed lines for an attack: three thin arcs in front of the camera that are drawn from right to left with the blade and fade out
const whoosh={t:9,dur:0.34,arcs:[]};
{const N=28;for(const[y,r,a0,a1,w,tilt,lag]of[[0.1,1.0,0.95,-1.05,0.02,-0.14,0],[-0.08,1.1,0.85,-1.15,0.015,-0.22,0.05],[-0.26,0.95,0.7,-0.95,0.011,-0.28,0.1]]){const pos=[],idx=[];
  for(let i=0;i<=N;i++){const u=i/N,a=lerp(a0,a1,u),hw=w*Math.sin(Math.PI*u)**0.7,x=Math.sin(a)*r,z=-Math.cos(a)*r,yy=y+tilt*(u-0.5);pos.push(x,yy+hw,z,x,yy-hw,z)}
  for(let i=0;i<N;i++){const a=i*2;idx.push(a,a+1,a+2,a+1,a+3,a+2)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);
  const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0,depthTest:false,depthWrite:false,side:THREE.DoubleSide,fog:false}));m.frustumCulled=false;m.renderOrder=50;m.visible=false;m.userData={N,lag};camera.add(m);whoosh.arcs.push(m)}}
function updWhoosh(dt){whoosh.t+=dt;const p=whoosh.t/whoosh.dur;
 for(const m of whoosh.arcs){const{N,lag}=m.userData;const q=(p-0.18-lag)/0.34;if(q<=0||q>=1.9||!player.swingAtk){m.visible=false;continue}
  // the head of the line runs across during the cut; the tail follows and the whole thing fades
  const head=clamp(q,0,1),e=head*head*(3-2*head),tail=clamp((q-0.45)/1.1,0,1);const i0=Math.floor(tail*N),i1=Math.ceil(e*N);if(i1<=i0){m.visible=false;continue}
  m.visible=true;m.geometry.setDrawRange(i0*6,(i1-i0)*6);m.material.opacity=0.85*(1-smooth(0.9,1.9,q))}}
const SK=0xf0c49c,SK2=0xd9a880,SL=0x46587a,SL2=0x394a68;
const vmArm=new THREE.Mesh(merge([part(G.box,0.005,0.13,0,0.12,0.135,0.125,SK),part(G.box,0.005,0.095,-0.062,0.122,0.008,0.01,SK2),part(G.box,0.005,0.13,-0.062,0.122,0.008,0.01,SK2),part(G.box,0.005,0.165,-0.062,0.122,0.008,0.01,SK2),
 part(G.box,-0.068,0.165,-0.015,0.04,0.055,0.1,SK),part(G.box,-0.07,0.165,-0.07,0.036,0.045,0.03,SK2),part(G.box,0.012,0.12,0.1,0.1,0.105,0.09,SK),
 part(G.box,0.014,0.11,0.165,0.13,0.13,0.05,0x6a7ea6)]),MV);
let vmKey='';const vmTool=new THREE.Mesh(toolGeo('axe',0),MV);vmSw.add(vmArm,vmTool);vmArm.scale.setScalar(0.62);vmArm.position.set(0.06,-0.1,0.05);
const vmGeoCache={};const HP=Math.PI/2;
// rest pose [rx,ry,rz, x,y,z] and which way the tool's head is turned (yaw) so blades and points face away from you
const VPOSE={axe:[-0.38,-0.18,0.1,0,0,0,HP],pick:[-0.38,-0.18,0.1,0,0,0,HP],hoe:[-0.42,-0.15,0.1,0,-0.05,0,HP],hammer:[-0.35,-0.18,0.1,0,0.02,0,HP],shovel:[-0.55,-0.1,0.12,0,-0.06,0,0],
 sword:[-0.3,-0.25,0.18,0,0,0,HP],spear:[-1.3,0.12,0,0.02,0.1,0.2,HP],rod:[-0.62,0.12,0.08,0,0,0,Math.PI],item:[-0.15,0,0,0,0,0,0],hand:[-0.2,0.25,0,0,0,0,0]};
// swing keyframes: [time, rx,ry,rz, x,y,z] as offsets from the rest pose
const VANIM={axe:[[0],[0.3,0.8,0.4,-0.4,0.06,0.1,0.05],[0.5,-1.2,-0.5,0.5,-0.2,-0.12,-0.14],[0.64,-1.1,-0.46,0.46,-0.19,-0.11,-0.12],[1]],
 pick:[[0],[0.34,1.05,0,0,0,0.15,0.07],[0.52,-1.3,0,0,0,-0.17,-0.16],[0.64,-1.18,0,0,0,-0.15,-0.14],[1]],
 hoe:[[0],[0.3,0.85,0,0,0,0.1,0.05],[0.48,-1.3,0,0,0,-0.2,-0.22],[0.74,-0.95,0,0,0,-0.16,0.1],[1]],
 hammer:[[0],[0.3,0.65,0,0,0,0.06,0.03],[0.48,-0.95,0,0,0,-0.08,-0.1],[0.6,-0.82,0,0,0,-0.07,-0.08],[1]],
 shovel:[[0],[0.2,0.3,0,0,0,0.08,0.08],[0.42,-0.7,0,0,0,-0.2,-0.3],[0.55,-0.7,0,0,0,-0.2,-0.3],[0.76,0.45,0,-0.35,0.1,0.08,-0.05],[1]],
 sword:[[0],[0.26,0.25,-0.95,-0.55,0.22,0.1,0.05],[0.48,-0.55,1.0,1.25,-0.52,-0.06,-0.16],[0.62,-0.5,1.1,1.3,-0.56,-0.09,-0.12],[1]],
 spear:[[0],[0.26,0,0,0,0.03,0.02,0.24],[0.44,0,-0.06,0,-0.06,0.04,-0.62],[0.58,0,-0.06,0,-0.06,0.04,-0.55],[1]],
 hand:[[0],[0.22,0.1,0,0,0.04,0,0.12],[0.44,-0.35,0.25,0,-0.22,0.1,-0.46],[0.56,-0.32,0.22,0,-0.2,0.09,-0.4],[1]],
 cast:[[0],[0.4,1.0,0,0,0,0.12,0.1],[0.62,-0.75,0,0,0,-0.06,-0.12],[0.75,-0.6,0,0,0,-0.05,-0.1],[1]]};VANIM.item=VANIM.hand;
// attack: wind up to the right, cut across to the left, settle
VANIM.slash=[[0],[0.2,0.1,-1.05,-0.3,0.32,0.05,0.03],[0.5,-0.28,1.2,0.85,-0.62,-0.05,-0.2],[0.64,-0.26,1.24,0.9,-0.64,-0.07,-0.16],[1]];
const _va=[0,0,0,0,0,0];
function vAnim(K,p){let i=0;while(i<K.length-2&&p>K[i+1][0])i++;const a=K[i],b=K[i+1],t0=a[0],t1=b[0];let u=clamp((p-t0)/(t1-t0||1),0,1);u=i===1?u*u*u:u*u*(3-2*u);for(let k=0;k<6;k++)_va[k]=lerp(a[k+1]||0,b[k+1]||0,u);return _va}
const vmS={eq:0,cast:0,fst:'none',imp:0};
function updViewmodel(dt){const s=held(),d=s&&IT[s.id];const P=player;vm.visible=!P.dead;
 let kind,tier=0;if(d&&d.tool){kind=d.tool;tier=d.tier||0}else if(d&&d.place)kind='none';else if(d){kind='item';tier=d.col}else kind='hand';
 const key=kind+tier;if(key!==vmKey){vmKey=key;vmS.eq=0.28;vmTool.visible=kind!=='none'&&kind!=='hand';if(vmTool.visible)vmTool.geometry=vmGeoCache[key]||(vmGeoCache[key]=toolGeo(kind,tier))}
 vmArm.visible=kind==='hand';const B=VPOSE[kind]||VPOSE.hand;vmTool.rotation.set(0,B[6],0);
 if(P.swing>0)P.swing=Math.max(0,P.swing-dt);let A=null;
 if(P.swing>0&&P.swingT)A=vAnim(P.swingAtk?VANIM.slash:VANIM[kind]||VANIM.hand,1-P.swing/P.swingT);updWhoosh(dt);
 // casting the rod, the pull of a bite, and reeling
 if(kind==='rod'){if(fishing.st!==vmS.fst){if(vmS.fst==='none'&&fishing.st!=='none')vmS.cast=0.55;vmS.fst=fishing.st}if(vmS.cast>0){vmS.cast=Math.max(0,vmS.cast-dt);A=vAnim(VANIM.cast,1-vmS.cast/0.55)}}else vmS.fst='none';
 let rx=B[0],ry=B[1],rz=B[2],x=B[3],y=B[4],z=B[5];if(A){rx+=A[0];ry+=A[1];rz+=A[2];x+=A[3];y+=A[4];z+=A[5]}
 if(kind==='rod'&&!A){if(fishing.st==='bite'){rx-=0.12+Math.sin(totalT*30)*0.04;rz+=Math.sin(totalT*23)*0.03}else if(fishing.st==='reel'){rx+=0.3+Math.sin(totalT*20)*0.03;y+=Math.sin(totalT*14)*0.006}}
 // taking a tool out, breathing, and the sway of walking
 if(vmS.eq>0){vmS.eq=Math.max(0,vmS.eq-dt);const q=vmS.eq/0.28;y-=0.4*q*q;rx+=0.6*q}
 const bob=P.moving&&P.ground?Math.sin(P.bob*2):0,bob2=P.moving&&P.ground?Math.cos(P.bob):0;y+=Math.sin(totalT*1.7)*0.004+Math.abs(bob)*0.014;x+=bob2*0.012;rz+=bob2*0.02;if(!P.ground&&!P.swim)y+=clamp(P.vy*0.006,-0.05,0.05);
 vm.position.set(0.36,-0.4,-0.6);vmSw.position.set(x,y,z);vmSw.rotation.set(rx,ry,rz)}
const charPool=[],shadePool=[];const _sph=new THREE.Sphere();
// villagers: chunky low-poly people with faces, hair styles, hands, boots and belts; guards wear a helmet and plates
const headGeo=merge([part(G.box,0,0,0,0.4,0.38,0.36),part(G.box,0.21,-0.01,0,0.04,0.1,0.08),part(G.box,-0.21,-0.01,0,0.04,0.1,0.08),part(G.box,0,-0.04,0.19,0.06,0.08,0.05),part(G.box,0,-0.17,0.01,0.3,0.06,0.3)],false);
const hairShort=merge([part(G.box,0,0.2,-0.01,0.44,0.1,0.41),part(G.box,0,0.1,-0.17,0.44,0.24,0.1),part(G.box,0.2,0.12,-0.04,0.05,0.14,0.26),part(G.box,-0.2,0.12,-0.04,0.05,0.14,0.26),part(G.box,0.08,0.17,0.17,0.26,0.07,0.06),part(G.box,-0.13,0.19,0.16,0.14,0.05,0.06)],false);
const hairLong=merge([part(G.box,0,0.2,-0.01,0.45,0.1,0.42),part(G.box,0,-0.04,-0.18,0.44,0.56,0.1),part(G.box,0.21,0,-0.06,0.05,0.42,0.24),part(G.box,-0.21,0,-0.06,0.05,0.42,0.24),part(G.box,0,0.17,0.17,0.4,0.07,0.06),part(G.box,0.15,0.1,0.17,0.08,0.1,0.05),part(G.box,-0.15,0.1,0.17,0.08,0.1,0.05),part(G.ico,0,0.3,-0.12,0.1,0.09,0.1)],false);
const faceGeo=merge([part(G.box,0.095,0.02,0.181,0.1,0.075,0.01,0xfafafa),part(G.box,-0.095,0.02,0.181,0.1,0.075,0.01,0xfafafa),part(G.box,0.1,0.015,0.187,0.05,0.06,0.01,0x2a2018),part(G.box,-0.09,0.015,0.187,0.05,0.06,0.01,0x2a2018),
 part(G.box,0.095,0.085,0.185,0.12,0.025,0.012,0x3a281a,0,0,-0.12),part(G.box,-0.095,0.085,0.185,0.12,0.025,0.012,0x3a281a,0,0,0.12),part(G.box,0,-0.115,0.183,0.1,0.025,0.01,0x8a3a34),part(G.box,0.13,-0.06,0.182,0.06,0.04,0.008,0xf0a090),part(G.box,-0.13,-0.06,0.182,0.06,0.04,0.008,0xf0a090)]);
const bodyDet=merge([part(G.box,0,0.82,0,0.54,0.07,0.31,0x5a3a20),part(G.box,0,0.82,0.158,0.09,0.09,0.02,0xd8b040),part(G.box,0.17,0.8,0.14,0.1,0.12,0.06,0x7a5230),part(G.box,0,1.36,0.146,0.16,0.07,0.01,0x3a2e28),part(G.box,0,1.31,0.146,0.08,0.06,0.01,0x3a2e28)]);
const armorGeo=merge([part(G.box,0,1.84,-0.01,0.46,0.14,0.43),part(G.box,0,1.74,-0.18,0.46,0.2,0.09),part(G.box,0.22,1.72,-0.03,0.04,0.2,0.3),part(G.box,-0.22,1.72,-0.03,0.04,0.2,0.3),part(G.box,0,1.68,0.2,0.05,0.2,0.03),part(G.box,0,1.93,0,0.06,0.06,0.3),
 part(G.box,0.34,1.4,0,0.22,0.1,0.3),part(G.box,-0.34,1.4,0,0.22,0.1,0.3),part(G.box,0,1.14,0.155,0.42,0.42,0.03),part(G.box,0,1.14,-0.155,0.42,0.42,0.03)],false);
const strawGeo=merge([part(G.cyl8,0,1.84,0,0.42,0.03,0.42,0xd8b860),part(G.cyl8,0,1.9,0,0.22,0.12,0.22,0xe0c470),part(G.cyl8,0,1.86,0,0.225,0.03,0.225,0x8a4a2a)]);
const elderHat=merge([part(G.cyl8,0,1.84,0,0.36,0.03,0.36),part(G.cone6,0,2.06,0,0.24,0.44,0.24),part(G.cyl8,0,1.87,0,0.245,0.05,0.245)],false);
function makeChar(){const g=new THREE.Group(),M=(geo,c,sx,sy,sz,x,y,z)=>{const m=new THREE.Mesh(geo,matC(c));m.scale.set(sx,sy,sz);m.position.set(x,y,z);return m};
 const torso=M(G.box,0xffffff,0.5,0.56,0.28,0,1.12,0),skirt=M(G.box,0xffffff,0.53,0.14,0.3,0,0.74,0),neck=M(G.box,0xf2c8a0,0.17,0.1,0.17,0,1.43,0),head=M(headGeo,0xf2c8a0,1,1,1,0,1.64,0),hair=M(hairShort,0x2a1a10,1,1,1,0,1.64,0),
  hat=M(elderHat,0x7d4fe0,1,1,1,0,0,0),armor=M(armorGeo,0x888888,1,1,1,0,0,0),straw=new THREE.Mesh(strawGeo,MV),pack=new THREE.Mesh(merge([part(G.box,0,1.12,-0.27,0.4,0.42,0.22,0xffffff),part(G.box,0,1.36,-0.27,0.42,0.06,0.24,0xcccccc)]),matC(0x8b5a2b)),face=new THREE.Mesh(faceGeo,MV),det=new THREE.Mesh(bodyDet,MV);face.position.y=1.64;
 const limb=(x,y,len,c,w,leg)=>{const p=new THREE.Group();p.position.set(x,y,0);const m=M(G.box,c,w,len*(leg?0.78:0.8),w,0,-len*(leg?0.39:0.4),0);p.add(m);p.userData.m=m;
  if(leg){p.add(new THREE.Mesh(merge([part(G.box,0,-len+0.1,0.03,w+0.04,0.22,w+0.1,0x4a3220),part(G.box,0,-len+0.02,0.04,w+0.05,0.05,w+0.13,0x2a1c12),part(G.box,0,-len+0.21,0.03,w+0.05,0.04,w+0.11,0x6a4a30)]),MV))}
  else{const h=M(G.box,0xf2c8a0,w*0.9,len*0.2,w*0.95,0,-len*0.9,0);p.add(h);p.userData.h=h;p.add(M(G.box,0x000000,w+0.02,0.035,w+0.02,0,-len*0.8,0));p.children[2].material=matC(0x00000);p.userData.cuff=p.children[2]}
  g.add(p);return p};
 const legL=limb(-0.13,0.78,0.78,0x3a3a48,0.2,true),legR=limb(0.13,0.78,0.78,0x3a3a48,0.2,true),armL=limb(-0.335,1.38,0.62,0xffffff,0.15),armR=limb(0.335,1.38,0.62,0xffffff,0.15);
 const tool=new THREE.Mesh(toolGeo('axe',0),MV);tool.position.set(0,-0.57,0.04);tool.rotation.set(Math.PI/2,-Math.PI/2,0);armR.add(tool);
 g.add(torso,skirt,neck,head,hair,hat,armor,straw,pack,face,det);g.traverse(o=>{if(o.isMesh)o.castShadow=true});g.userData={torso,skirt,neck,head,hair,hat,armor,straw,pack,legL,legR,armL,armR,tool,tk:'',hs:0};g.visible=false;scene.add(g);return g}
function makeShade(){const g=new THREE.Group(),mat=new THREE.MeshLambertMaterial({vertexColors:true,emissive:0x000000});
 const body=new THREE.Mesh(merge([part(G.box,0,0.95,0,0.75,0.6,1.5,0x2a1e3c),part(G.box,0,1.2,0.95,0.6,0.5,0.6,0x33264a),part(G.cone4,0.2,1.55,0.85,0.1,0.32,0.1,0x2a1e3c),part(G.cone4,-0.2,1.55,0.85,0.1,0.32,0.1,0x2a1e3c),part(G.box,0,1.15,-0.95,0.15,0.15,0.8,0x2a1e3c,0,0.5),part(G.cone4,0,1.32,0,0.16,0.3,0.6,0x4a3866)]),mat);
 const eyes=new THREE.Mesh(merge([part(G.box,0.16,1.28,1.26,0.11,0.08,0.04),part(G.box,-0.16,1.28,1.26,0.11,0.08,0.04)],false),new THREE.MeshBasicMaterial({color:0xd9a8ff}));
 g.add(body,eyes);const legs=[];for(const[x,z]of[[-0.25,0.55],[0.25,0.55],[-0.25,-0.55],[0.25,-0.55]]){const p=new THREE.Group();p.position.set(x,0.7,z);const m=new THREE.Mesh(G.box,matC(0x1e1530));m.scale.set(0.16,0.7,0.16);m.position.y=-0.35;p.add(m);g.add(p);legs.push(p)}
 g.userData={mat,legs,eyes,tier:-1};g.visible=false;scene.add(g);return g}
for(let i=0;i<44;i++)charPool.push(makeChar());for(let i=0;i<10;i++)shadePool.push(makeShade());
const WORKA=new Set(['chop','mine','till','build','harvest','plant','forge']);
function renderChars(){let used=0;if(!inCave){const c=[];for(const n of npcs){if(n.hidden||n.gone)continue;const dx=n.x-player.x,dz=n.z-player.z,d2=dx*dx+dz*dz;if(d2>150*150)continue;_sph.center.set(n.x,n.y+1,n.z);_sph.radius=1.3;if(!frustum.intersectsSphere(_sph))continue;c.push([d2,n])}
 c.sort((a,b)=>a[0]-b[0]);for(const[,n]of c){if(used>=charPool.length)break;const g=charPool[used++],u=g.userData;g.visible=true;g.position.set(n.x,n.y,n.z);g.rotation.y=n.ry;
  const nv=villages[n.v],gear=nv&&(n.soldier||n.job==='guard')?gearOf(nv):-1;u.torso.material=u.skirt.material=matC(n.elder?0x6d3fe0:n.shirt);u.hair.material=matC(n.hair);u.armL.userData.m.material=u.armR.userData.m.material=u.torso.material;u.head.material=u.neck.material=u.armL.userData.h.material=u.armR.userData.h.material=matC(n.skin);u.hat.visible=n.elder;
  u.armL.userData.cuff.material=u.armR.userData.cuff.material=matC(n.pants||0x3a3a48);const hs=n.fem?2:1;if(u.hs!==hs){u.hs=hs;u.hair.geometry=n.fem?hairLong:hairShort}u.armor.visible=gear>=0;if(gear>=0)u.armor.material=matC(ARMC[gear]);u.straw.visible=!n.elder&&gear<0&&(n.job==='farm'||n.job==='fish');u.skirt.scale.y=n.fem?0.3:0.14;u.skirt.position.y=n.fem?0.66:0.74;
  u.head.rotation.y=u.hair.rotation.y=0;
  u.pack.visible=!!n.carry;if(n.carry)u.pack.material=matC(GOODC[n.carry]||0x8b5a2b);
  const acting=n.st==='act'&&n.spot&&n.near,A=acting?n.act:'';const tk=n.role?(A==='fish'?'rod':A==='forge'?'hammer':A==='sweep'?'hoe':''):n.soldier?'sword':n.job==='smith'?'hammer':n.job==='wood'?'axe':n.job==='stone'?'pick':n.job==='farm'?'hoe':n.job==='fish'?'rod':n.job==='guard'?'spear':n.job==='build'?'shovel':'';const v=villages[n.v],tier=v?v.tier:0;
  if(u.tk!==tk+tier){u.tk=tk+tier;u.tool.visible=!!tk;if(tk)u.tool.geometry=vmGeoCache['n'+tk+tier]||(vmGeoCache['n'+tk+tier]=toolGeo(tk,tier))}
  const walking=n.st==='go'||(n.soldier&&n.st!=='act'),work=n.st==='act'&&WORKA.has(n.act),sw=walking?Math.sin(n.walk)*0.7:0;
  u.legL.rotation.x=sw;u.legR.rotation.x=-sw;u.armL.rotation.x=-sw*0.7;u.armR.rotation.x=work?-1.3+Math.sin(totalT*9+n.id)*0.9:n.st==='act'&&n.act==='fish'?-1.1:sw*0.7;
  // what they are doing shows in how they hold themselves
  const tt=totalT+n.id*1.7;
  if(A==='sit'){g.position.y=n.y-0.3;u.legL.rotation.x=u.legR.rotation.x=-1.45;u.armL.rotation.x=u.armR.rotation.x=-0.35;u.head.rotation.y=u.hair.rotation.y=Math.sin(tt*0.4)*0.5}
  else if(A==='fish'){u.armR.rotation.x=-1.05+Math.sin(tt*0.9)*0.06;u.armL.rotation.x=-0.5}
  else if(A==='warm'){u.armL.rotation.x=u.armR.rotation.x=-1.1+Math.sin(tt*1.3)*0.08}
  else if(A==='look'){u.armL.rotation.x=u.armR.rotation.x=-0.7;u.head.rotation.y=u.hair.rotation.y=Math.sin(tt*0.3)*0.6}
  else if(A==='chat'||A==='tend'){u.armR.rotation.x=-0.5-Math.max(0,Math.sin(tt*2.2))*0.7*(Math.sin(tt*0.5)>0?1:0);u.head.rotation.y=u.hair.rotation.y=Math.sin(tt*0.7)*0.25}
  else if(A==='sweep'){u.armL.rotation.x=u.armR.rotation.x=-0.8+Math.sin(tt*3.2)*0.35}
  else if(n.role&&n.st!=='go'){u.head.rotation.y=u.hair.rotation.y=Math.sin(tt*0.35)*0.4}}}
 for(let i=used;i<charPool.length;i++)charPool[i].visible=false;
 let su=0;if(!inCave)for(const e of enemies){if(su>=shadePool.length)break;_sph.center.set(e.x,e.y+1,e.z);_sph.radius=1.6;if(!frustum.intersectsSphere(_sph))continue;const g=shadePool[su++],u=g.userData;g.visible=true;
  g.position.set(e.x,e.y-(e.burn?e.burn*0.8:0),e.z);g.rotation.y=e.ry;const E=ETIER[e.tier||0],sc=(e.dying?Math.max(0.01,1-e.dying*1.25):1)*E.sc;g.scale.set(sc,sc,sc);u.mat.emissive.setHex(e.hit>0?0x884444:0x000000);const tk2=e.tier*10+(e.bi||0);if(u.tier!==tk2){u.tier=tk2;u.eyes.material.color.setHex(e.bi?BVAR[e.bi].eye:E.eye);u.mat.color.setHex(e.tier>=2?0xc8a8a8:0xffffff)}
  const sw=Math.sin(e.walk)*0.6;u.legs[0].rotation.x=u.legs[3].rotation.x=sw;u.legs[1].rotation.x=u.legs[2].rotation.x=-sw}
 for(let i=su;i<shadePool.length;i++)shadePool[i].visible=false}

// ================= HUD & LABELS =================
const lblPool=[];let lblUsed=0;const _lp=new THREE.Vector3();
function lbl(x,y,z,text,cls){_lp.set(x-eye.x,y-eye.y,z-eye.z);if(_lp.dot(dir)<0.5)return;_v.set(x,y,z).project(camera);if(Math.abs(_v.x)>1.1||Math.abs(_v.y)>1.1)return;
 let el=lblPool[lblUsed];if(!el){el=document.createElement('div');$('labels').appendChild(el);lblPool.push(el)}lblUsed++;const c='lbl '+(cls||'');if(el.className!==c)el.className=c;if(el.textContent!==text)el.textContent=text;el.style.display='';el.style.left=((_v.x+1)/2*innerWidth)+'px';el.style.top=((1-_v.y)/2*innerHeight)+'px'}
function drawLabels(){lblUsed=0;camera.getWorldPosition(eye);camera.getWorldDirection(dir);
 if(!inCave){for(const v of villages){const d=Math.hypot(v.x-player.x,v.z-player.z);}
  {const hm=villagePlan().mine;if(hm&&villages.length){const d=Math.hypot(hm.dx-player.x,hm.dz-player.z);if(d<34&&d>2.5)lbl(hm.dx,VF+3.3,hm.dz,'Your cabin','v')}}
  for(const n of npcs)if(n.sayT>0&&!n.hidden&&Math.hypot(n.x-player.x,n.z-player.z)<30)lbl(n.x,n.y+2.4,n.z,n.say,'')}
 for(const f of floats)lbl(f.x,f.y,f.z,f.text,f.cls);
 for(let i=lblUsed;i<lblPool.length;i++)if(lblPool[i].style.display!=='none')lblPool[i].style.display='none'}
const hbKey=[];
function buildHotbar(){hbKey.length=0;$('hotbar').innerHTML=Array.from({length:8},()=>'<div><span class="ic"></span><b></b></div>').join('')}
function updHotbar(){const P=player;if(!$('hotbar').children.length)buildHotbar();[...$('hotbar').children].forEach((el,i)=>{const s=P.inv[i];el.className=i===P.sel?'sel':'';const k=s?s.id+'|'+s.n:'';if(hbKey[i]===k)return;hbKey[i]=k;
  el.querySelector('.ic').innerHTML=s?iconSVG(s.id):'';el.querySelector('b').textContent=s&&s.n>1?s.n:'';el.title=s?itemName(s):''});
 if(uiOpen&&panelKind==='inv'&&!heldStack)renderInvPanel()}
function crossState(){const o=tgt.obj;if(fishing.st==='bite')return'bite';if(o&&o.kind==='decor')return'on';if(o&&o.kind==='piece'&&o.t<4.8&&(PIECES[o.obj.t].inter||PIECES[o.obj.t].door||o.obj===stand.b))return'on';if(o&&o.kind==='animal'&&o.t<4)return'on';if(o&&o.t<4.8&&o.kind!=='tree'&&o.kind!=='rock')return'on';if(o&&o.t<3.6)return'on';if(tgt.crop>=0&&FARM.get(tgt.crop).crop&&FARM.get(tgt.crop).g>=1)return'on';return''}
let hudAcc=0;
// health as 10 hearts, each worth 10 health; half and partial hearts fill from the left
const HEART='M1 0H3V1H4V0H6V1H7V3H6V4H5V5H4V6H3V5H2V4H1V3H0V1H1Z';
const heartSVG=(fill,hi)=>'<svg viewBox="-0.5 -0.5 8 7"><path d="'+HEART+'" fill="'+fill+'" stroke="#000" stroke-width=".55" stroke-linejoin="miter"/>'+(hi?'<rect x="1" y="1" width="1" height="1" fill="#ffb3b0"/><rect x="5" y="3" width="1" height="1" fill="#9c1f1c"/><rect x="4" y="4" width="1" height="1" fill="#9c1f1c"/>':'')+'</svg>';
let heartEls=null,lastHp=100,heartFx=0;
function buildHearts(){$('hearts').innerHTML=Array.from({length:10},()=>'<span class="ht">'+heartSVG('#2a1416',false)+'<span class="f">'+heartSVG('#e53935',true)+'</span></span>').join('');heartEls=[...$('hearts').querySelectorAll('.f')]}
function updHearts(hp){if(!heartEls)buildHearts();hp=Math.max(0,hp);for(let i=0;i<10;i++){const f=clamp((hp-i*10)/10,0,1),q=f>0?Math.max(0.5,Math.round(f*2)/2):0;heartEls[i].style.width=(q*100)+'%'}
 const hs=$('hearts');if(hp<lastHp-0.5){hs.classList.remove('hit');void hs.offsetWidth;hs.classList.add('hit')}else if(hp>lastHp+3){hs.classList.add('heal');heartFx=0.3}heartFx-=0.016;if(heartFx<=0)hs.classList.remove('heal');hs.classList.toggle('low',hp>0&&hp<=25);hs.setAttribute('aria-label','Health '+Math.ceil(hp)+' of 100');lastHp=hp}
function updHud(dt){const P=player;updHearts(P.hp);$('fdf').style.width=P.food+'%';$('wtf').style.width=P.water+'%';
 const cs=crossState();if($('cross').className!==cs)$('cross').className=cs;
 hudAcc-=dt;if(hudAcc>0)return;hudAcc=0.15;
 $('topl').innerHTML='Day '+dayNum()+' · '+clockStr()+'<span>'+SEAS[SEASON]+' · '+(inCave&&cd?esc(cd.th.n):WXT[weather.id].n)+'</span>';
 const s=held();let fishN=0;const bk=bucketOf();if(bk&&bk.d&&bk.d.f)for(const q of bk.d.f)if(q)fishN+=q.n;$('bucket').textContent=P.gold+' gold'+(bk?' · '+fishN+'/'+bk.d.cap*4+' fish':'')+(s?' · '+itemName(s):'');
 if(fishing.st!=='reel')$('fishui').hidden=true}

// ================= MAIN LOOP =================
let last=performance.now(),simAcc=0,wasNight=false,autoT=0,mistT=0;
function onSeason(s){SEASON=s;buildCliffs();for(const ch of chunks){ch.dirty=true;ch.cut=null;ch.dhp=null}if(s===3){for(const[k,pl]of FARM)if(pl.crop){pl.crop=null;pl.g=0}log('Winter has come. Fields freeze and crops wither.')}else log(SEAS[s]+' has arrived.');
}
// ---- rowing boats ----
const boatMesh=new THREE.Mesh(merge(boatParts()),MV);boatMesh.visible=false;scene.add(boatMesh);
function boardBoat(p){if(player.boat||inCave)return;if(fishing.st!=='none')endFish();player.boat={x:p.x,z:p.z,ry:p.ry,v:0,st:0};removePiece(p);player.sit=null;sfx('water',p.x,p.y,p.z);toast('You climb into the boat. Look where you want to go and hold W to row, S to back up. Press E by a shore or pier to get out.')}
function leaveBoat(){const b=player.boat,wl=wsAt(b.x,b.z);let best=null;
 for(let r=1.7;r<=4.6&&!best;r+=0.6)for(let i=0;i<16&&!best;i++){const a=i/16*TAU,x=b.x+Math.cos(a)*r,z=b.z+Math.sin(a)*r,g=getH(x,z),ps=playerSurface(x,z,wl+2.2),s=Math.max(g,ps);if(s>wl+0.08&&s<wl+2.1&&(ps>g||slopeAt(x,z)<1.6))best={x,z,s}}
 if(!best){toast('Row up to a shore or a pier to get out.');return}
 player.boat=null;addPiece('boat',b.x,wl-0.14,b.z,b.ry);player.x=best.x;player.z=best.z;player.y=best.s;player.vy=0;sfx('step',best.x,best.s,best.z)}
function boatDrive(dt,mx,mz){const b=player.boat,p=player,thr=-mz;b.v+=((thr>0?5.4*(1+0.3*(p.boatLv||0)):thr<0?-2:0)-b.v)*Math.min(1,dt*1.3);
 {const da=Math.atan2(Math.sin(p.yaw-b.ry),Math.cos(p.yaw-b.ry));b.ry+=clamp(da,-1,1)*dt*1.7*Math.min(1,Math.abs(b.v)/2.5+(thr?0.8:0.25))}
 const fx=-Math.sin(b.ry),fz=-Math.cos(b.ry),ok=(x,z)=>isWaterAt(x,z)&&wsAt(x,z)-getH(x,z)>0.4&&playerSurface(x,z,wsAt(x,z)+2.4)<wsAt(x,z)+0.2;
 const nx=b.x+fx*b.v*dt,nz=b.z+fz*b.v*dt,sg=b.v<0?-1:1;if(ok(nx,nz)&&ok(nx+fx*1.5*sg,nz+fz*1.5*sg)){b.x=nx;b.z=nz}else b.v*=-0.15;
 b.st+=Math.abs(b.v)*dt;if(b.st>2.4){b.st=0;sfx('water',b.x,0,b.z)}}
function playerUpdate(dt){const p=player;if(p.cd>0)p.cd-=dt;if(p.drinkCd>0)p.drinkCd-=dt;
 if(p.dead){p.deadT-=dt;if(p.deadT<=0)respawn();return}
 const frozen=uiOpen||mapOpen;let mx=0,mz=0;if(!frozen){if(keys.KeyW)mz-=1;if(keys.KeyS)mz+=1;if(keys.KeyA)mx-=1;if(keys.KeyD)mx+=1;if(keys.ArrowLeft)p.yaw+=dt*2.2;if(keys.ArrowRight)p.yaw-=dt*2.2;if(keys.ArrowUp)p.pitch=clamp(p.pitch+dt*1.6,-1.5,1.5);if(keys.ArrowDown)p.pitch=clamp(p.pitch-dt*1.6,-1.5,1.5)}
 if(p.sit){if(mx||mz||keys.Space)p.sit=null;else{p.x=p.sit.x;p.z=p.sit.z}}
 if(p.boat){boatDrive(dt,frozen?0:mx,frozen?0:mz);mx=0;mz=0}
 const wl=waterLevel();const hd=heldDef();const deck=inCave?-1e9:BRIDGE.has(cellK(p.x,p.z))?BRIDGE.get(cellK(p.x,p.z)):-1e9,psf=inCave?-1e9:playerSurface(p.x,p.z,p.y),onDeck=(deck>-1e8&&p.y>=deck-0.6)||(psf>-1e8&&psf>groundAt(p.x,p.z)+0.3&&p.y<=psf+0.7);p.swim=!onDeck&&groundAt(p.x,p.z)<wl-1.25&&!!isWaterAt(p.x,p.z);const sprint=(keys.ShiftLeft||keys.ShiftRight)&&!(hd&&hd.tool==='shovel');const W=weather.cur;
 const sp=(p.swim?2.8:sprint&&p.food>5&&p.water>5?8.5:5)*(fishing.st==='reel'?0.35:1)*(inCave?1:1-W.snow*W.wind*0.15);const l=Math.hypot(mx,mz);
 if(l){mx/=l;mz/=l;const s=Math.sin(p.yaw),c=Math.cos(p.yaw);const dx=(mx*c+mz*s)*sp*dt,dz=(-mx*s+mz*c)*sp*dt;let x=p.x+dx,z=p.z+dz;
  if(inCave){const lim=p.y+1.0;if(caveH(x,z)>lim){if(caveH(p.x+dx,p.z)<=lim){z=p.z}else if(caveH(p.x,p.z+dz)<=lim){x=p.x}else{x=p.x;z=p.z}}}
  // steep ground can't be walked up: slide along it instead, or stop. Not while swimming, wading out of water, or on something built
  if(!inCave&&!p.swim&&!onDeck&&getH(p.x,p.z)>wl-0.3&&playerSurface(p.x,p.z,p.y)<=getH(p.x,p.z)+0.05&&playerSurface(x,z,p.y+0.6)<=getH(x,z)+0.05){const ml=Math.hypot(dx,dz)||1;
   if(tooSteep(p.x,p.z,dx/ml,dz/ml)){if(dx&&!tooSteep(p.x,p.z,Math.sign(dx),0)){z=p.z}else if(dz&&!tooSteep(p.x,p.z,0,Math.sign(dz))){x=p.x}else{x=p.x;z=p.z}}}
  const r=collide(x,z);p.x=r[0];p.z=r[1];p.moving=true;p.bob+=dt*sp*1.6}else p.moving=false;
 // river current pushes you downstream when swimming or wading
 if(!inCave&&!onDeck&&groundAt(p.x,p.z)<wl-0.3){const fl=flowAt(p.x,p.z);if(fl&&fl.sp>0.02){const k=p.swim?0.85:0.35;const r=collide(p.x+fl.x*fl.sp*k*dt,p.z+fl.z*fl.sp*k*dt);p.x=r[0];p.z=r[1]}}
 if(inCave){p.x=clamp(p.x,-CGH+3,CGH-3);p.z=clamp(p.z,-CGH+3,CGH-3)}else{p.x=clamp(p.x,-785,785);p.z=clamp(p.z,-785,785);const pr=Math.hypot(p.x,p.z);if(pr>620){p.x*=620/pr;p.z*=620/pr}}
 let g=groundAt(p.x,p.z);if(!inCave){const d2=BRIDGE.has(cellK(p.x,p.z))?BRIDGE.get(cellK(p.x,p.z)):-1e9;if(d2>g&&d2<=p.y+0.6)g=d2;const cs=cliffShelf(p.x,p.z,p.y);if(cs>g)g=cs;const ps=playerSurface(p.x,p.z,p.y);if(ps>g)g=ps;if(iceAt(p.x,p.z)){const ws=wsAt(p.x,p.z);if(ws>g)g=ws}}
 if(p.swim){p.vy=0;p.y=Math.max(g,wl-1.3+(keys.Space?0.35:0));p.ground=false}
 else{p.vy-=24*dt;p.y+=p.vy*dt;if(p.y<=g){p.y=g;p.vy=0;p.ground=true}else p.ground=p.y-g<0.08;if(keys.Space&&p.ground&&!frozen){p.vy=7.5;p.ground=false}}
 if(inCave&&caveCell(p.x,p.z)===3&&p.y<CY+0.3){hurtPlayer(dt*15,true);if(R()<dt*4){$('vig').style.opacity=0.8;setTimeout(()=>$('vig').style.opacity=0,150)}}
 if(p.boat){const b=p.boat,w0=wsAt(b.x,b.z);p.x=b.x;p.z=b.z;p.y=w0-0.5;p.vy=0;p.swim=false;p.moving=false;boatMesh.visible=true;boatMesh.position.set(b.x,w0-0.14+Math.sin(totalT*2)*0.03,b.z);boatMesh.rotation.set(Math.sin(totalT*1.7)*0.02,b.ry,Math.sin(totalT*2.3)*0.025)}else boatMesh.visible=false;
 const cold=inCave?0:W.snow*0.6;const m=(sprint&&p.moving?1.8:1);p.food=Math.max(0,p.food-dt*0.12*m*(1+cold));p.water=Math.max(0,p.water-dt*0.17*m*(SEASON===1&&!isNight()&&W.cloud<0.5?1.25:1));
 if(p.food<=0||p.water<=0)hurtPlayer(dt*0.8,true);else if(p.food>40&&p.water>40&&p.hp<100)p.hp=Math.min(100,p.hp+dt*0.5);
 camera.position.set(p.x,p.y+1.65-(p.sit?0.55:0)+(p.moving&&p.ground?Math.sin(p.bob*2)*0.05:0),p.z);camera.rotation.set(p.pitch,p.yaw,0);
 if(shakeT>0){shakeT=Math.max(0,shakeT-dt);const k=shakeT*shakeT*0.5;camera.position.y+=Math.sin(totalT*61)*k;camera.rotation.x+=Math.sin(totalT*47)*k*0.12;camera.rotation.z=Math.sin(totalT*53)*k*0.08}}
let shakeT=0,leafStep=-1;
function collide(x,z){const push=(ox,oz,r)=>{const dx=x-ox,dz=z-oz,d=Math.hypot(dx,dz),m=r+0.35;if(d<m&&d>1e-4){x=ox+dx/d*m;z=oz+dz/d*m}};
 if(inCave){for(const r of curCave.rocks)if(r.alive)push(r.x,r.z,0.85*r.s);return[x,z]}
 for(const ch of chunksNear(x,z,3)){for(const t of ch.trees)if(t.alive&&t.g>0.45&&Math.abs(t.x-x)<2&&Math.abs(t.z-z)<2)push(t.x,t.z,0.32*t.s);
  for(const r of ch.rocks)if(r.alive&&Math.abs(r.x-x)<3&&Math.abs(r.z-z)<3)push(r.x,r.z,0.85*r.s);
  for(const b of ch.builds)if(b.type!=='bridge'&&b.type!=='dock'&&Math.abs(b.x-x)<9&&Math.abs(b.z-z)<9)push(b.x,b.z,b.type==='fire'?0.9:b.type==='stand'?1.3:b.rad*0.82)}
 const pp=pushPieces(x,z,player.y);x=pp[0];z=pp[1];{const cp=cliffPush(x,z,player.y);x=cp[0];z=cp[1]}
 forCells(x,z,2.5,k=>{if(OCC[k]!==4)return;const f=FENCE.get(k);if(f&&f.built&&!f.gate)push(cellX(k),cellZ(k),0.72)});return[x,z]}
function animGates(dt){for(const ch of chunks){if(!ch.near)continue;for(const g of ch.near.userData.gates){let near=Math.hypot(player.x-g.x,player.z-g.z)<3;if(!near)for(const n of npcs)if(!n.hidden&&Math.abs(n.x-g.x)<2.6&&Math.abs(n.z-g.z)<2.6){near=true;break}
  g.o=clamp(g.o+(near?dt*3:-dt*1.5),0,1);g.piv.rotation.y=-g.o*1.6}}}
function updFireLight(){if(inCave){fireLight.intensity=0;return}let best=null,bd=70;for(const v of villages){const d=Math.hypot(v.x-player.x,v.z-player.z);if(d<bd){bd=d;best=v}}
 const dark=nightK>0.3;if(best&&dark){fireLight.position.set(-1,VF+1.5,-1);fireLight.intensity=1.6+Math.sin(totalT*13)*0.25+Math.sin(totalT*7.3)*0.2}else fireLight.intensity=0}
function frame(now){requestAnimationFrame(frame);const rdt=Math.min(0.05,Math.max(0,(now-last)/1000));last=now;
 if(running&&!paused){const dt=rdt*timeScale;totalT+=dt;const s=seasonOf(totalT);if(s!==SEASON)onSeason(s);{const ls=Math.floor(seasonFrac()*14);if(ls!==leafStep){leafStep=ls;if(SEASON!==1)for(const ch of chunks)if(ch.lod)ch.dirty=true}}
  const n=isNight();if(n!==wasNight){wasNight=n;log(n?'Night falls. Shades stir in the deep forest.':'Dawn breaks over the forest.')}
  weatherTick(dt);playerUpdate(rdt);fishUpdate(rdt);pathTick();
  for(let i=0;i<npcs.length;i++)npcUpdate(npcs[i],dt);for(const e of enemies)enemyUpdate(e,dt);for(const a of animals)animalUpdate(a,dt);boatsTick(dt);burnUpdate(dt);dropsUpdate(rdt);birdsUpdate(rdt);audioTick(rdt);
  simAcc+=dt;let guard=0;while(simAcc>=1&&guard++<40){worldTick(1);simAcc-=1}
  if(!uiOpen)pickTarget();computeGhost();
  fxUpdate(rdt);windU.uTime.value+=rdt;windU.uWind.value=0.25+weather.cur.wind;
  for(const f of falls)if(f.foam)f.foam.position.y=f.fy+0.08+Math.sin(totalT*4+f.a)*0.06;if(fallTex)fallTex.offset.y-=rdt*0.9;
  mistT-=rdt;if(mistT<=0&&!inCave){mistT=0.2;for(const f of falls){if(f.fx!=null&&Math.hypot(f.fx-player.x,f.fz-player.z)<70)chips(f.fx+rr(-2,2),f.fy+0.3,f.fz+rr(-2,2),0xf4fbff,2)}}
  if(!inCave)updateWater(totalT,player.x,player.z,1+weather.cur.wind*1.6);
  detU.uP.value.set(player.x,player.y,player.z);
  for(const ch of chunks)if(ch.near){const fl=ch.near.getObjectByName('flame');if(fl){fl.scale.y=0.85+Math.sin(totalT*17+ch.id)*0.2}}
  animGates(rdt);updFireLight();updLights(rdt);
  if(inCave){caveLight.position.set(player.x,player.y+2.2,player.z);caveLight.intensity=1.5;caveLight.color.setHex(0xffc888);hemi.intensity=0.3;hemi.color.setHex(cd?cd.th.light:0xffffff);amb.intensity=0.35;scene.fog.color.setHex(cd?cd.th.bg:0);scene.fog.near=4;scene.fog.far=70}else caveLight.intensity=0;
  autoT+=rdt;if(autoT>150){autoT=0;saveGame()}}
 updateSky(rdt);
 if(running){updateChunks(player.x,player.z,firstFrames>0?60:5);if(firstFrames>0)firstFrames--;renderChars();renderAnimals();renderBoats();updViewmodel(rdt);drawLabels();updHud(rdt)}
 renderFrame()}

// ================= INIT =================
async function init(){const btn=$('start'),tick=()=>new Promise(r=>setTimeout(r,0));
 loadSettings();titleInit();try{musicStart()}catch(e){}
 try{genLayout();assignCaveThemes();
 for(let j=0;j<GN;j+=40){genRows(j,Math.min(GN,j+40));btn.textContent='LOADING '+Math.round(j/GN*80)+'%';await tick()}
 initChunks();finishWorld();for(const ch of chunks)populate(ch);btn.textContent='LOADING 90%';await tick();
 buildFalls();buildCaveEntrances();H0=H.slice();WT0=WT.slice();
 btn.textContent='NEW GAME';btn.disabled=false;initStore().then(checkSave);checkSave()}catch(err){btn.textContent='ERROR';console.error(err)}}
let saveStr=null,checking=false;
async function checkSave(){if(checking||running)return;checking=true;const s=await readSave();checking=false;if(s&&!running){saveStr=s;$('cont').hidden=false;$('loadb').disabled=false}}
function newGame(){const l0=lakes[0];let sp=null;for(let a=0;a<96&&!sp;a++){const ang=a/96*TAU,rr0=lakeRad(l0,l0.x+Math.cos(ang),l0.z+Math.sin(ang))+7,x=l0.x+Math.cos(ang)*rr0,z=l0.z+Math.sin(ang)*rr0,h=getH(x,z);if(h>0.7&&h<4&&slopeAt(x,z)<1.6)sp={x,z}}
 if(!sp)sp={x:l0.x+l0.r+9,z:l0.z};clearTrees(sp.x,sp.z,5);player.x=sp.x;player.z=sp.z;player.y=getH(sp.x,sp.z);player.spawn={x:sp.x,z:sp.z};player.yaw=Math.atan2(sp.x-l0.x,sp.z-l0.z);
 // the lake village and the people who live in it; you start on the shore at the foot of its pier
 {const v=newVillageObj(villages.length,vname(),0,0);villages.push(v);recalcMods(v);const P=buildLakeVillage(v);settleVillagers(v);
  sp={x:P.shore.x+3,z:P.shore.z+2};clearTrees(sp.x,sp.z,5);player.x=sp.x;player.z=sp.z;player.y=getH(sp.x,sp.z);player.spawn={x:sp.x,z:sp.z};player.yaw=0}
 SEASON=seasonOf(totalT);
 player.inv=Array(16).fill(null);player.armor={helm:null,chest:null,legs:null,boots:null};
 player.rep={};player.qDone=0;player.flog={};player.perks={};player.gifts={};player.boatLv=0;player.bed=null;{const hm=villagePlan().mine;if(hm)player.spawn={x:hm.hx,z:hm.hz}}qid=1;for(const v of villages)requestsDaily(v);
 for(const[id,n,d]of[['rod_0',1],['bucket',1,{cap:3}],['p_stand',1],['seed_wheat',4],['seed_carrot',4]])if(IT[id]&&n)addItem(id,n,d);addItem('berries',6);addItem('bait_worm',6);addItem('p_campfire',1);
 begin()}
function begin(){buildCliffs();drawMapBase();buildHotbar();updHotbar();camera.position.set(player.x,player.y+1.65,player.z);camera.rotation.set(player.pitch,player.yaw,0);wasNight=isNight();
 audioInit();musicStop(2.5);$('title').hidden=true;$('tsettings').hidden=true;running=true;firstFrames=60;document.body.classList.add('playing');requestLock();sfx('cast')}
$('start').addEventListener('click',()=>{if(!running){sfx('ui');newGame()}});
for(const id of['cont','loadb'])$(id).addEventListener('click',async()=>{if(running||!saveStr)return;const b=$(id);b.textContent='LOADING';$('cont').disabled=$('loadb').disabled=true;sfx('ui');try{const S=await unpackSave(saveStr);applySave(S);begin()}catch(err){console.error(err);b.textContent='SAVE UNREADABLE';b.disabled=true}});
// Quit closes the game window. A browser tab can refuse to be closed by the page, so say so if it stays open.
$('quitb').addEventListener('click',()=>{sfx('ui');try{window.close()}catch(err){}setTimeout(()=>{if(!window.closed)$('quitb').textContent='CLOSE THIS TAB TO QUIT'},400)});
requestAnimationFrame(frame);init();
