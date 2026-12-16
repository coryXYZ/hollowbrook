// ================= ANIMALS =================
const SPECIES={cow:{n:'Cow',hp:30,sp:1.4,run:3.6,drops:[['beef',2,3],['hide',1,2]],prod:['milk',300,'Milked the cow.']},
 pig:{n:'Pig',hp:20,sp:1.3,run:3.8,drops:[['pork',2,3]],prod:null},
 sheep:{n:'Sheep',hp:18,sp:1.3,run:4.2,drops:[['mutton',1,2],['wool',1,2]],prod:['wool',420,'Sheared some wool.']},
 deer:{n:'Deer',hp:22,sp:1.6,run:6.2,shy:1,drops:[['beef',1,2],['hide',1,2]],prod:null},
 boar:{n:'Boar',hp:34,sp:1.3,run:4.4,drops:[['pork',2,4],['hide',1,1]],prod:null},
 goat:{n:'Mountain goat',hp:20,sp:1.5,run:5,shy:1,drops:[['mutton',1,2],['hide',1,1]],prod:['milk',360,'Milked the goat.']},
 chicken:{n:'Chicken',hp:6,sp:1.5,run:4.6,drops:[['chicken',1,1],['feather',1,3]],prod:['egg',240,'Found an egg.']}};
const animals=[];
function makeAnimal(sp,x,z,v,pen){return{sp,x,z,y:getH(x,z),ry:R()*TAU,st:'idle',t:rr(1,5),tx:x,tz:z,hp:SPECIES[sp].hp,walk:0,v:v==null?-1:v,pen:pen||null,cd:rr(0,120),flee:0,hit:0,gone:false,hx:x,hz:z}}
function penPoint(f){const i=f.i0+1+Math.floor(R()*f.w),j=f.j0+1+Math.floor(R()*f.h);return[-HALF+i*GS+1,-HALF+j*GS+1]}
function animalUpdate(a,dt){const S=SPECIES[a.sp];a.hit=Math.max(0,a.hit-dt);a.cd-=dt;
 const pd=Math.hypot(player.x-a.x,player.z-a.z);if(!inCave&&a.v<0&&pd<7&&(keys.ShiftLeft||keys.ShiftRight)&&a.flee<=0&&(a.sp==='chicken'||a.sp==='sheep'))a.flee=3;if(!inCave&&a.v<0&&S.shy&&a.flee<=0&&pd<11&&player.moving&&(keys.ShiftLeft||keys.ShiftRight||pd<5))a.flee=4;
 let sp=S.sp;
 if(a.flee>0){a.flee-=dt;sp=S.run;const dx=a.x-player.x,dz=a.z-player.z,d=Math.hypot(dx,dz)||1;a.tx=a.x+dx/d*6;a.tz=a.z+dz/d*6;a.st='walk'}
 else if(a.st==='idle'){a.t-=dt;if(a.t<=0){let x,z;if(a.pen&&a.pen.built>=a.pen.fence.length){[x,z]=penPoint(a.pen)}else{const r=a.v>=0?14:10,cx=a.v>=0&&villages[a.v]?(a.pen?cellX(a.pen.cells[0]):villages[a.v].x):a.hx,cz=a.v>=0&&villages[a.v]?(a.pen?cellZ(a.pen.cells[0]):villages[a.v].z):a.hz;x=cx+rr(-r,r);z=cz+rr(-r,r)}
  if(getH(x,z)>wsAt(x,z)+0.3&&slopeAt(x,z)<2.5){a.tx=x;a.tz=z;a.st='walk'}else a.t=1}}
 if(a.st==='walk'){const dx=a.tx-a.x,dz=a.tz-a.z,d=Math.hypot(dx,dz);if(d<0.4){a.st='idle';a.t=rr(3,12)}else{const s=Math.min(d,sp*dt),nx=a.x+dx/d*s,nz=a.z+dz/d*s;
  if(getH(nx,nz)<wsAt(nx,nz)+0.1||(a.pen&&a.pen.built>=a.pen.fence.length&&OCC[cellK(nx,nz)]!==6)){a.st='idle';a.t=0.5}else{a.x=nx;a.z=nz;a.ry=Math.atan2(dx,dz);a.walk+=s*3}}}
 a.y=getH(a.x,a.z)}
function hurtAnimal(a,dmg){if(a.v>=0){toast('That '+SPECIES[a.sp].n.toLowerCase()+' belongs to '+(villages[a.v]?villages[a.v].name:'a village')+'.');return}
 a.hp-=dmg;a.hit=0.25;a.flee=4;sfx('hit');sfx(a.sp,a.x,a.y+0.8,a.z,{ref:8});chips(a.x,a.y+0.8,a.z,0xd84a4a,4);
 if(a.hp<=0){a.gone=true;for(const[id,lo,hi]of SPECIES[a.sp].drops)spawnDrop(id,ri(lo,hi),a.x,a.y+0.6,a.z)}}
function useAnimal(a){const S=SPECIES[a.sp];if(!S.prod){toast('The pig snorts at you.');return}if(a.cd>0){toast('Come back later.');return}a.cd=S.prod[1];giveOrDrop(S.prod[0],1);toast(S.prod[2]);sfx('coin')}
let wildT=0;
function animalsTick(dt){wildT-=dt;if(wildT<=0&&!inCave){wildT=2;let n=0;for(const a of animals)if(a.v<0&&Math.hypot(a.x-player.x,a.z-player.z)<170)n++;
  if(n<12){for(let t=0;t<10;t++){const ang=R()*TAU,d=rr(90,150),x=player.x+Math.cos(ang)*d,z=player.z+Math.sin(ang)*d;if(Math.hypot(x,z)>520||getH(x,z)<wsAt(x,z)+0.8||(biomeAt(x,z)===0&&forestD(x,z)>0.5)||slopeAt(x,z)>2)continue;if(villages.some(v=>Math.hypot(v.x-x,v.z-z)<45))continue;
   const q=R(),bi=biomeAt(x,z),sp=bi===1?(q<0.7?'boar':'chicken'):bi===2?(q<0.7?'deer':q<0.85?'pig':'chicken'):bi===3?(q<0.8?'goat':'sheep'):bi===4?(q<0.45?'boar':q<0.8?'goat':'deer'):q<0.25?'cow':q<0.4?'pig':q<0.6?'sheep':q<0.8?'deer':'chicken',k=sp==='chicken'?ri(3,6):sp==='boar'?ri(1,3):ri(2,5);for(let i=0;i<k;i++)animals.push(makeAnimal(sp,x+rr(-4,4),z+rr(-4,4)));break}}
  for(const a of animals)if(a.v<0&&Math.hypot(a.x-player.x,a.z-player.z)>270)a.gone=true}
 for(let i=animals.length-1;i>=0;i--)if(animals[i].gone)animals.splice(i,1)}
// ---- animal models ----
function animalModel(sp){const g=new THREE.Group();let body,legs=[],legLen,legY,pos;const L=(x,z,c,w)=>{const p=new THREE.Group();p.position.set(x,legY,z);const m=new THREE.Mesh(G.box,matC(c));m.scale.set(w,legLen,w);m.position.y=-legLen/2;p.add(m);g.add(p);legs.push(p)};
 if(sp==='cow'){legLen=0.7;legY=0.72;body=merge([part(G.box,0,1.05,0,0.9,0.8,1.7,0xf4f1ea),part(G.box,0.46,1.1,0.2,0.02,0.45,0.6,0x2a2a2a),part(G.box,-0.46,1.0,-0.4,0.02,0.4,0.5,0x2a2a2a),part(G.box,0,1.46,-0.2,0.5,0.02,0.6,0x2a2a2a),part(G.box,0,1.3,0.98,0.5,0.5,0.55,0xf4f1ea),part(G.box,0,1.18,1.27,0.42,0.22,0.08,0xe8a0a0),part(G.box,0.2,1.6,0.98,0.08,0.18,0.08,0xe8e0c8),part(G.box,-0.2,1.6,0.98,0.08,0.18,0.08,0xe8e0c8),part(G.box,0.13,1.38,1.26,0.06,0.06,0.02,0x111111),part(G.box,-0.13,1.38,1.26,0.06,0.06,0.02,0x111111),part(G.box,0,0.66,-0.35,0.35,0.18,0.3,0xf0a8b8),part(G.box,0,1.0,-0.88,0.06,0.6,0.06,0x2a2a2a)]);pos=[[0.3,0.6],[-0.3,0.6],[0.3,-0.6],[-0.3,-0.6]];for(const[x,z]of pos)L(x,z,0x2a2a2a,0.18)}
 else if(sp==='pig'){legLen=0.38;legY=0.4;body=merge([part(G.box,0,0.68,0,0.75,0.62,1.15,0xf2a8b0),part(G.box,0,0.78,0.7,0.5,0.45,0.35,0xf2a8b0),part(G.box,0,0.72,0.9,0.28,0.2,0.08,0xe8808c),part(G.box,0.17,1.03,0.68,0.12,0.12,0.06,0xe8808c),part(G.box,-0.17,1.03,0.68,0.12,0.12,0.06,0xe8808c),part(G.box,0.12,0.86,0.88,0.05,0.05,0.02,0x111111),part(G.box,-0.12,0.86,0.88,0.05,0.05,0.02,0x111111),part(G.box,0,0.82,-0.62,0.06,0.06,0.12,0xe8808c)]);for(const[x,z]of[[0.24,0.38],[-0.24,0.38],[0.24,-0.38],[-0.24,-0.38]])L(x,z,0xe8909c,0.16)}
 else if(sp==='sheep'){legLen=0.5;legY=0.55;body=merge([part(G.ico,0,0.95,0,0.62,0.48,0.75,0xf4f2ea),part(G.ico,0.25,1.15,0.2,0.35,0.3,0.35,0xffffff),part(G.ico,-0.25,1.1,-0.25,0.35,0.3,0.35,0xffffff),part(G.box,0,1.05,0.72,0.34,0.36,0.4,0x3a3a3a),part(G.box,0.22,1.12,0.68,0.16,0.07,0.08,0x3a3a3a),part(G.box,-0.22,1.12,0.68,0.16,0.07,0.08,0x3a3a3a),part(G.ico,0,1.28,0.66,0.22,0.12,0.2,0xffffff)]);for(const[x,z]of[[0.22,0.35],[-0.22,0.35],[0.22,-0.35],[-0.22,-0.35]])L(x,z,0x3a3a3a,0.12)}
 else if(sp==='deer'){legLen=0.75;legY=0.8;const c=0xb8824a,c2=0xe8d8b8;body=merge([part(G.box,0,1.08,0,0.5,0.55,1.3,c),part(G.box,0,0.86,0,0.4,0.12,1.1,c2),part(G.box,0,1.5,0.72,0.26,0.7,0.28,c,0,-0.5),part(G.box,0,1.86,0.98,0.3,0.3,0.46,c),part(G.box,0,1.8,1.22,0.2,0.18,0.14,0x3a2a1c),part(G.box,0.2,2.02,0.84,0.06,0.2,0.12,c),part(G.box,-0.2,2.02,0.84,0.06,0.2,0.12,c),
   part(G.box,0.13,2.2,0.9,0.05,0.4,0.05,0xe8dcc0,0,0,-0.3),part(G.box,-0.13,2.2,0.9,0.05,0.4,0.05,0xe8dcc0,0,0,0.3),part(G.box,0.26,2.36,0.9,0.05,0.22,0.05,0xe8dcc0,0,0,-0.9),part(G.box,-0.26,2.36,0.9,0.05,0.22,0.05,0xe8dcc0,0,0,0.9),part(G.box,0.16,1.9,1.2,0.05,0.06,0.02,0x111111),part(G.box,-0.16,1.9,1.2,0.05,0.06,0.02,0x111111),part(G.box,0,1.2,-0.7,0.16,0.2,0.12,c2)]);for(const[x,z]of[[0.17,0.5],[-0.17,0.5],[0.17,-0.5],[-0.17,-0.5]])L(x,z,0x8a5e34,0.11)}
 else if(sp==='boar'){legLen=0.4;legY=0.42;const c=0x4a3a30,c2=0x362a22;body=merge([part(G.box,0,0.74,0,0.72,0.66,1.2,c),part(G.box,0,1.1,-0.05,0.14,0.14,1.0,c2),part(G.box,0,0.78,0.74,0.5,0.5,0.4,c2),part(G.box,0,0.68,1.0,0.26,0.22,0.16,0x6a5448),part(G.box,0.16,0.62,0.98,0.05,0.16,0.05,0xf0ead8,0,0,-0.3),part(G.box,-0.16,0.62,0.98,0.05,0.16,0.05,0xf0ead8,0,0,0.3),part(G.box,0.2,1.06,0.66,0.1,0.14,0.06,c2),part(G.box,-0.2,1.06,0.66,0.1,0.14,0.06,c2),part(G.box,0.13,0.88,0.95,0.05,0.05,0.02,0xd83a3a),part(G.box,-0.13,0.88,0.95,0.05,0.05,0.02,0xd83a3a)]);for(const[x,z]of[[0.24,0.4],[-0.24,0.4],[0.24,-0.4],[-0.24,-0.4]])L(x,z,c2,0.15)}
 else if(sp==='goat'){legLen=0.5;legY=0.55;const c=0xe8e2d4;body=merge([part(G.box,0,0.92,0,0.5,0.52,0.95,c),part(G.box,0,0.66,0,0.4,0.1,0.8,0xf4f0e6),part(G.box,0,1.2,0.56,0.26,0.4,0.26,c,0,-0.4),part(G.box,0,1.42,0.74,0.28,0.28,0.4,c),part(G.box,0,1.26,0.86,0.08,0.2,0.08,0xd8d0c0),part(G.box,0.1,1.66,0.62,0.06,0.3,0.06,0x6a6058,0,0.5),part(G.box,-0.1,1.66,0.62,0.06,0.3,0.06,0x6a6058,0,0.5),part(G.box,0.15,1.46,0.94,0.05,0.05,0.02,0x111111),part(G.box,-0.15,1.46,0.94,0.05,0.05,0.02,0x111111),part(G.box,0,1.08,-0.5,0.1,0.14,0.1,c)]);for(const[x,z]of[[0.18,0.36],[-0.18,0.36],[0.18,-0.36],[-0.18,-0.36]])L(x,z,0x9a9288,0.11)}
 else{legLen=0.25;legY=0.26;body=merge([part(G.box,0,0.45,0,0.32,0.32,0.42,0xffffff),part(G.box,0,0.72,0.18,0.2,0.24,0.2,0xffffff),part(G.box,0,0.88,0.18,0.06,0.1,0.14,0xd83a3a),part(G.box,0,0.7,0.32,0.08,0.06,0.1,0xf0b030),part(G.box,0,0.62,0.29,0.05,0.08,0.03,0xd83a3a),part(G.box,0,0.55,-0.26,0.22,0.24,0.1,0xf2f2f2,0,-0.4),part(G.box,0.17,0.48,0,0.04,0.2,0.3,0xeeeeee),part(G.box,-0.17,0.48,0,0.04,0.2,0.3,0xeeeeee)]);for(const x of[0.08,-0.08])L(x,0,0xf0b030,0.05)}
 const bm=new THREE.Mesh(body,MV);bm.castShadow=true;g.add(bm);g.userData={legs};g.visible=false;scene.add(g);return g}
const animalPool={cow:[],pig:[],sheep:[],chicken:[],deer:[],boar:[],goat:[]};
for(const sp in animalPool)for(let i=0;i<(sp==='chicken'?18:sp==='deer'||sp==='boar'||sp==='goat'?8:14);i++)animalPool[sp].push(animalModel(sp));
// birds: flocks circling overhead
const NBIRD=36,birdBody=new THREE.InstancedMesh(merge([part(G.box,0,0,0,0.12,0.1,0.32),part(G.box,0,0.02,0.18,0.08,0.08,0.1,0x333333)]),MI,NBIRD),birdWR=new THREE.InstancedMesh(merge([part(G.box,0.22,0,0,0.42,0.03,0.16)]),MI,NBIRD),birdWL=new THREE.InstancedMesh(merge([part(G.box,-0.22,0,0,0.42,0.03,0.16)]),MI,NBIRD);
birdBody.frustumCulled=birdWR.frustumCulled=birdWL.frustumCulled=false;scene.add(birdBody,birdWR,birdWL);
const flocks=[];for(let f=0;f<4;f++){const n=f<2?10:8;flocks.push({cx:rr(-60,60),cz:rr(-60,60),y:rr(22,40),r:rr(10,22),sp:rr(0.25,0.45)*(R()<0.5?-1:1),dx:rr(-3,3),dz:rr(-3,3),n,col:[0x2a2a2a,0x5a4a3a,0xf2f2f2,0x3a3a5a][f]})}
for(let i=0;i<NBIRD;i++){birdBody.setColorAt(i,_c.setHex(0xffffff));birdWR.setColorAt(i,_c.setHex(0xffffff));birdWL.setColorAt(i,_c.setHex(0xffffff))}
let birdT=0;
function birdsUpdate(dt){birdT+=dt;const show=!inCave&&weather.cur.rain<0.7&&weather.cur.snow<0.7;birdBody.visible=birdWR.visible=birdWL.visible=show;if(!show)return;let k=0;
 for(const f of flocks){f.cx+=f.dx*dt;f.cz+=f.dz*dt;if(Math.hypot(f.cx-player.x,f.cz-player.z)>180||R()<dt*0.02){f.cx=player.x+rr(-90,90);f.cz=player.z+rr(-90,90);f.dx=rr(-3,3);f.dz=rr(-3,3)}
  const night=isNight();for(let i=0;i<f.n&&k<NBIRD;i++,k++){const a=birdT*f.sp+i/f.n*TAU,rr2=f.r*(0.7+0.3*Math.sin(i*1.7)),x=f.cx+Math.cos(a)*rr2,z=f.cz+Math.sin(a)*rr2,y=getH(f.cx,f.cz)+f.y+Math.sin(birdT*0.8+i)*2+(night?-200:0);
   const head=a+(f.sp>0?Math.PI/2:-Math.PI/2),flap=Math.sin(birdT*12+i*1.3)*0.7;
   setM(x,y,z,1,1,1,-head+Math.PI/2);birdBody.setMatrixAt(k,_m);birdBody.setColorAt(k,_c.setHex(f.col));
   for(const s of[-1,1]){_e.set(0,-head+Math.PI/2,s*flap,'YXZ');_q.setFromEuler(_e);_m.compose(_v.set(x,y,z),_q,_s.set(1,1,1));const W=s>0?birdWR:birdWL;W.setMatrixAt(k,_m);W.setColorAt(k,_c.setHex(f.col))}}}
 for(;k<NBIRD;k++){setM(0,-999,0,0.001,0.001,0.001,0);birdBody.setMatrixAt(k,_m);birdWR.setMatrixAt(k,_m);birdWL.setMatrixAt(k,_m)}
 for(const M of[birdBody,birdWR,birdWL]){M.instanceMatrix.needsUpdate=true;if(M.instanceColor)M.instanceColor.needsUpdate=true}}
function renderAnimals(){const used={cow:0,pig:0,sheep:0,chicken:0,deer:0,boar:0,goat:0};if(!inCave){const c=[];for(const a of animals){const dx=a.x-player.x,dz=a.z-player.z,d2=dx*dx+dz*dz;if(d2>150*150)continue;_sph.center.set(a.x,a.y+0.7,a.z);_sph.radius=1.5;if(!frustum.intersectsSphere(_sph))continue;c.push([d2,a])}
 c.sort((a,b)=>a[0]-b[0]);for(const[,a]of c){const pool=animalPool[a.sp];if(used[a.sp]>=pool.length)continue;const g=pool[used[a.sp]++];g.visible=true;g.position.set(a.x,a.y,a.z);g.rotation.y=a.ry;const w=a.st==='walk'?Math.sin(a.walk)*0.6:0;g.userData.legs.forEach((l,i)=>{l.rotation.x=(i%2?-w:w)*(i>1?-1:1)});
  g.children[g.children.length-1].rotation.x=a.st==='idle'&&a.sp!=='chicken'?Math.sin(totalT*0.7+a.x)*0.05:0}}
 for(const sp in animalPool)for(let i=used[sp];i<animalPool[sp].length;i++)animalPool[sp][i].visible=false}

// ================= ENEMY TIERS (tougher toward the mountains) =================
const ETIER=[{n:'Shade pup',hp:18,dmg:5,sp:4.4,sc:0.75,eye:0xd9a8ff,body:0x2a1e3c},{n:'Shade wolf',hp:34,dmg:9,sp:5.2,sc:1,eye:0xd9a8ff,body:0x2a1e3c},{n:'Dire shade',hp:65,dmg:15,sp:5.8,sc:1.25,eye:0xff9a5a,body:0x241a30},{n:'Mountain wraith',hp:120,dmg:24,sp:6.3,sc:1.6,eye:0xff3a3a,body:0x1a1220}];
// shades differ by biome: bog shades are slow and tough, grove shades quick, peak stalkers hit hard, dust shades are fast and frail
const BVAR=[{pre:'',eye:0,hp:1,sp:1,dmg:1},{pre:'Bog ',eye:0x7aff6a,hp:1.45,sp:0.8,dmg:1.1},{pre:'Grove ',eye:0x5ae0ff,hp:1,sp:1.12,dmg:1},{pre:'Peak ',eye:0xffffff,hp:1.2,sp:1.15,dmg:1.35},{pre:'Dust ',eye:0xffb04a,hp:0.85,sp:1.3,dmg:1}];
const tierAt=(x,z)=>{const r=Math.hypot(x,z);return r<230?0:r<360?1:r<470?2:3};
