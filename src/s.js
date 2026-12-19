// ================= SOUND: everything is synthesised live with Web Audio (no sound files) =================
let AC=null,MASTER=null,SFXB=null,AMBB=null,REVIN=null,NBUF={},BED={},audioVol=0.8;
try{const v=localStorage.getItem('hbvol');if(v!=null)audioVol=+v}catch(e){}
function audioInit(){if(AC){if(AC.state!=='running')AC.resume();return}
 try{AC=new(window.AudioContext||window.webkitAudioContext)()}catch(e){return}
 MASTER=AC.createGain();MASTER.gain.value=audioVol;const comp=AC.createDynamicsCompressor();comp.threshold.value=-16;comp.knee.value=12;comp.ratio.value=3.5;MASTER.connect(comp);comp.connect(AC.destination);
 SFXB=again(1,MASTER);AMBB=again(0.85,MASTER);const rev=AC.createConvolver();rev.buffer=impulse(2.8,2.6);rev.connect(again(0.9,MASTER));REVIN=again(1,rev);
 NBUF.w=noiseBuf('w');NBUF.p=noiseBuf('p');NBUF.b=noiseBuf('b');initBeds()}
function setVolume(v){audioVol=clamp(v,0,1);try{localStorage.setItem('hbvol',audioVol)}catch(e){}if(MASTER)MASTER.gain.setTargetAtTime(audioVol,AC.currentTime,0.05)}
const again=(v,dest)=>{const g=AC.createGain();g.gain.value=v;if(dest)g.connect(dest);return g};
function noiseBuf(kind){const n=AC.sampleRate*4,b=AC.createBuffer(1,n,AC.sampleRate),d=b.getChannelData(0);let b0=0,b1=0,b2=0,b3=0,b4=0,b5=0,b6=0,last=0;
 for(let i=0;i<n;i++){const w=Math.random()*2-1;if(kind==='w')d[i]=w;else if(kind==='p'){b0=0.99886*b0+w*0.0555179;b1=0.99332*b1+w*0.0750759;b2=0.969*b2+w*0.153852;b3=0.8665*b3+w*0.3104856;b4=0.55*b4+w*0.5329522;b5=-0.7616*b5-w*0.016898;d[i]=(b0+b1+b2+b3+b4+b5+b6+w*0.5362)*0.11;b6=w*0.115926}else{last=(last+0.02*w)/1.02;d[i]=last*3.5}}return b}
function impulse(sec,decay){const n=AC.sampleRate*sec|0,b=AC.createBuffer(2,n,AC.sampleRate);for(let c=0;c<2;c++){const d=b.getChannelData(c);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,decay)*(i<200?i/200:1)}return b}
// where a sound comes from: stereo pan, distance fade, and duller highs far away
function spot(o){let v=o.vol==null?1:o.vol,pan=0,lp=18000,d=0;
 if(o.x!=null){const dx=o.x-player.x,dz=o.z-player.z,dy=(o.y==null?player.y+1:o.y)-player.y-1.6;d=Math.hypot(dx,dy,dz);if(d>(o.max||48))return null;
  const rx=Math.cos(player.yaw),rz=-Math.sin(player.yaw),fx=-Math.sin(player.yaw),fz=-Math.cos(player.yaw);pan=clamp((dx*rx+dz*rz)/Math.max(d,1.5),-1,1)*0.85;
  const behind=(dx*fx+dz*fz)<0?0.85:1;v*=behind/(1+Math.pow(d/(o.ref||7),1.35));lp=clamp(18000/(1+d/10),900,18000)}
 if(v<0.003)return null;const g=again(v);let n=g;if(lp<17000){const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=lp;g.connect(f);n=f}
 if(AC.createStereoPanner){const p=AC.createStereoPanner();p.pan.value=pan;n.connect(p);n=p}n.connect(o.bus||SFXB);
 const rs=(o.rev==null?0.12:o.rev)+(inCave?0.45:0)+Math.min(0.25,d/120);if(rs>0.01)n.connect(again(rs,REVIN));return g}
// building blocks
function tone(dest,t,o){const s=AC.createOscillator(),g=AC.createGain();s.type=o.type||'sine';s.frequency.setValueAtTime(o.f0,t);if(o.f1)s.frequency.exponentialRampToValueAtTime(Math.max(20,o.f1),t+(o.gl||o.dur));
 if(o.vib){const l=AC.createOscillator(),lg=AC.createGain();l.frequency.value=o.vib[0];lg.gain.value=o.vib[1];l.connect(lg);lg.connect(s.frequency);l.start(t);l.stop(t+o.dur+0.05)}
 const a=o.a||0.004,v=o.vol==null?0.3:o.vol;g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(0.0001,t+o.dur);
 let n=s;if(o.bp){for(const[f,q,gv]of o.bp){const bf=AC.createBiquadFilter();bf.type='bandpass';bf.frequency.value=f;bf.Q.value=q;const bg=again(gv||1,g);s.connect(bf);bf.connect(bg)}n=null}
 if(o.lp){const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=o.lp;s.connect(f);f.connect(g);n=null}if(n)s.connect(g);g.connect(dest);s.start(t);s.stop(t+o.dur+0.05)}
function nz(dest,t,o){const s=AC.createBufferSource();s.buffer=NBUF[o.c||'w'];s.loop=true;s.playbackRate.value=o.rate||1;const f=AC.createBiquadFilter();f.type=o.ft||'bandpass';f.frequency.setValueAtTime(o.f0||1000,t);if(o.f1)f.frequency.exponentialRampToValueAtTime(o.f1,t+(o.gl||o.dur));f.Q.value=o.Q==null?1:o.Q;
 const g=AC.createGain(),a=o.a||0.003,v=o.vol==null?0.3:o.vol;g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(v,t+a);if(o.hold)g.gain.setValueAtTime(v,t+a+o.hold);g.gain.exponentialRampToValueAtTime(0.0001,t+o.dur);
 s.connect(f);f.connect(g);g.connect(dest);s.start(t,Math.random()*3);s.stop(t+o.dur+0.05)}
const metal=(dest,t,base,dur,vol,ratios)=>{for(const[r,v]of ratios||[[1,1],[2.76,0.55],[5.4,0.3],[8.93,0.15]])tone(dest,t,{f0:base*r*rr(0.99,1.01),dur:dur*(1.2-r*0.05),vol:vol*v,a:0.001})};
const grains=(dest,t,n,span,o)=>{for(let i=0;i<n;i++)nz(dest,t+R()*span,Object.assign({dur:rr(0.015,0.04),f0:rr(1500,4500),Q:1.4,vol:rr(0.05,0.18)},o))};

const SND={
 chop:(d,t)=>{tone(d,t,{f0:150,f1:70,dur:0.1,vol:0.5});nz(d,t,{f0:rr(240,290),Q:6,dur:0.16,vol:0.6,c:'p'});nz(d,t,{f0:rr(620,760),Q:5,dur:0.09,vol:0.4,c:'p'});nz(d,t,{ft:'lowpass',f0:3200,f1:900,Q:0.7,dur:0.035,vol:0.35});if(R()<0.5)nz(d,t+rr(0.03,0.07),{f0:rr(1400,2200),Q:3,dur:0.03,vol:0.08,c:'p'})},
 rustle:(d,t)=>{nz(d,t,{f0:rr(1800,2600),f1:900,Q:0.6,dur:0.2,vol:0.16,a:0.03,c:'p'});nz(d,t+0.04,{ft:'lowpass',f0:1200,f1:500,Q:0.5,dur:0.18,vol:0.14,a:0.03,c:'b'});if(R()<0.5)nz(d,t+0.03,{f0:rr(900,1400),Q:3,dur:0.03,vol:0.06,c:'p'})},
 boar:(d,t)=>SND.pig(d,t),goat:(d,t)=>SND.sheep(d,t),
 punch:(d,t)=>{tone(d,t,{f0:95,f1:55,dur:0.09,vol:0.35});nz(d,t,{ft:'lowpass',f0:700,Q:0.8,dur:0.07,vol:0.3,c:'b'});nz(d,t,{f0:320,Q:4,dur:0.08,vol:0.2,c:'p'})},
 mine:(d,t)=>{metal(d,t,rr(1900,2300),0.35,0.16);nz(d,t,{ft:'highpass',f0:3000,Q:0.7,dur:0.05,vol:0.45});tone(d,t,{f0:140,f1:70,dur:0.1,vol:0.35});grains(d,t+0.02,6,0.12,{f0:3200,vol:0.07,c:'w'})},
 rockbreak:(d,t)=>{nz(d,t,{f0:600,f1:200,Q:0.8,dur:0.5,vol:0.5,c:'b'});grains(d,t,14,0.35,{f0:2200,vol:0.12});tone(d,t,{f0:90,f1:40,dur:0.3,vol:0.5})},
 dig:(d,t)=>{nz(d,t,{ft:'lowpass',f0:1100,f1:380,Q:0.6,dur:0.22,vol:0.5,a:0.02,c:'b'});nz(d,t+0.02,{f0:1500,Q:0.8,dur:0.12,vol:0.07,a:0.03,c:'p'});tone(d,t,{f0:80,f1:50,dur:0.09,vol:0.28})},
 swing:(d,t)=>nz(d,t,{f0:350,f1:1100,gl:0.12,Q:1.6,dur:0.24,vol:0.1,a:0.08,c:'p'}),
 hit:(d,t)=>{tone(d,t,{f0:160,f1:60,dur:0.16,vol:0.5});nz(d,t,{ft:'lowpass',f0:1400,f1:300,Q:0.7,dur:0.18,vol:0.45,c:'p'});nz(d,t,{f0:2600,Q:1.5,dur:0.03,vol:0.25})},
 hurt:(d,t)=>{tone(d,t,{type:'sawtooth',f0:150,f1:105,dur:0.22,vol:0.35,a:0.015,bp:[[650,5,1],[1150,6,0.6]]});tone(d,t,{f0:80,f1:45,dur:0.12,vol:0.4})},
 knock:(d,t)=>{for(let i=0;i<2;i++){tone(d,t+i*0.09,{f0:180,f1:120,dur:0.08,vol:0.4});nz(d,t+i*0.09,{f0:900,Q:3,dur:0.06,vol:0.25,c:'p'})}},
 place:(d,t)=>{tone(d,t,{f0:150,f1:95,dur:0.11,vol:0.45});nz(d,t,{f0:700,Q:2.5,dur:0.12,vol:0.3,c:'p'});nz(d,t+0.05,{f0:2400,Q:1.5,dur:0.03,vol:0.08})},
 creak:(d,t)=>{const f=rr(260,420);nz(d,t,{f0:f,f1:f*rr(1.2,1.6),Q:16,dur:rr(0.3,0.55),vol:0.09,a:0.06,c:'p'});tone(d,t,{type:'sawtooth',f0:rr(70,95),f1:60,dur:0.3,vol:0.03,a:0.05,lp:300})},
 lap:(d,t)=>{nz(d,t,{f0:rr(420,640),f1:rr(200,300),Q:1.2,dur:rr(0.5,0.9),vol:0.1,a:0.12,c:'b',ft:'lowpass'});if(R()<0.5)tone(d,t+rr(0.1,0.4),{f0:rr(280,420),f1:rr(140,200),dur:0.09,vol:0.06})},
 gull:(d,t)=>{const n=ri(2,5);for(let i=0;i<n;i++){const f=rr(1300,1700)*(1-i*0.04);tone(d,t+i*rr(0.3,0.42),{type:'sawtooth',f0:f,f1:f*0.62,dur:rr(0.24,0.36),vol:0.13,a:0.03,vib:[9,40],bp:[[1900,5,1],[3100,5,0.5]]})}},
 murmur:(d,t)=>{const n=ri(3,6),base=rr(105,200);let u=t;for(let i=0;i<n;i++){const dur=rr(0.09,0.2);tone(d,u,{type:'sawtooth',f0:base*rr(0.9,1.2),f1:base*rr(0.8,1.1),dur,vol:0.07,a:0.02,bp:[[rr(450,850),4,1],[rr(1100,1900),5,0.45]]});u+=dur+rr(0.02,0.1)}},
 door:(d,t)=>{nz(d,t,{f0:rr(700,900),f1:rr(1100,1500),Q:18,dur:0.35,vol:0.12,a:0.05});tone(d,t+0.3,{f0:120,f1:80,dur:0.09,vol:0.3})},
 craft:(d,t)=>{for(let i=0;i<3;i++){tone(d,t+i*0.13,{f0:170,f1:110,dur:0.07,vol:0.3});nz(d,t+i*0.13,{f0:1200,Q:2,dur:0.05,vol:0.15,c:'p'})}metal(d,t+0.4,1500,0.2,0.05)},
 anvil:(d,t)=>{for(let i=0;i<2;i++)metal(d,t+i*0.32,rr(1050,1150),0.6,0.12,[[1,1],[2.2,0.6],[3.9,0.4],[6.1,0.2]])},
 ui:(d,t)=>nz(d,t,{f0:2400,Q:3,dur:0.025,vol:0.12}),
 equip:(d,t)=>{nz(d,t,{f0:1800,f1:900,Q:0.8,dur:0.15,vol:0.15,c:'p'});metal(d,t+0.02,2600,0.15,0.03)},
 pickup:(d,t)=>{nz(d,t,{f0:2200,Q:1,dur:0.05,vol:0.1,c:'p'});tone(d,t+0.02,{f0:880,f1:1320,dur:0.08,vol:0.04})},
 coin:(d,t)=>{metal(d,t,2600,0.22,0.07,[[1,1],[1.5,0.6],[2.4,0.3]]);metal(d,t+0.07,3100,0.3,0.06,[[1,1],[1.5,0.6],[2.4,0.3]])},
 eat:(d,t)=>{for(let i=0;i<3;i++){nz(d,t+i*0.17,{ft:'lowpass',f0:rr(900,1300),f1:500,Q:0.9,dur:0.09,vol:0.16,a:0.01,c:'p'});nz(d,t+i*0.17+0.03,{f0:rr(1400,2000),Q:2,dur:0.04,vol:0.06,c:'p'})}tone(d,t+0.6,{f0:210,f1:150,dur:0.12,vol:0.1,lp:500})},
 drink:(d,t)=>{for(let i=0;i<3;i++){tone(d,t+i*0.26,{f0:260,f1:170,dur:0.13,vol:0.22,a:0.02,lp:600});nz(d,t+i*0.26,{ft:'lowpass',f0:700,Q:1,dur:0.1,vol:0.1,c:'b'})}},
 cast:(d,t)=>{nz(d,t,{f0:400,f1:2200,gl:0.18,Q:3,dur:0.3,vol:0.18,a:0.08,c:'p'});for(let i=0;i<10;i++)nz(d,t+0.1+i*0.025,{ft:'highpass',f0:4000,Q:1,dur:0.012,vol:0.07*(1-i/12)})},
 reel:(d,t)=>nz(d,t,{ft:'highpass',f0:3500,Q:1,dur:0.012,vol:0.07}),
 splash:(d,t)=>{nz(d,t,{ft:'lowpass',f0:3500,f1:450,Q:0.7,dur:0.45,vol:0.5,c:'w'});for(let i=0;i<5;i++)tone(d,t+0.05+R()*0.3,{f0:rr(500,1100),f1:rr(1200,2000),dur:0.05,vol:0.06})},
 plop:(d,t)=>{tone(d,t,{f0:700,f1:220,dur:0.1,vol:0.3});nz(d,t,{ft:'lowpass',f0:1800,f1:400,Q:0.7,dur:0.18,vol:0.18})},
 bite:(d,t)=>{SND.plop(d,t);SND.plop(d,t+0.18)},
 // line running off the reel: a quick fading ratchet whirr; then the float landing: a plop with a little splash
 reelout:(d,t)=>{for(let i=0;i<26;i++)nz(d,t+i*0.024,{ft:'bandpass',f0:2400+i*55,Q:7,dur:0.013,vol:0.055*(1-i/30)});nz(d,t,{ft:'highpass',f0:3000,Q:0.7,dur:0.55,vol:0.03,a:0.1,c:'p'})},
 linehit:(d,t)=>{SND.plop(d,t);nz(d,t+0.01,{ft:'lowpass',f0:2600,f1:700,Q:0.8,dur:0.22,vol:0.2,c:'w'});tone(d,t+0.06,{f0:900,f1:1500,dur:0.05,vol:0.05})},
 catch:(d,t)=>{SND.splash(d,t);for(let i=0;i<6;i++)nz(d,t+0.3+i*0.07,{ft:'lowpass',f0:2500,Q:0.8,dur:0.05,vol:0.18,c:'p'})},
 thunder:(d,t)=>{nz(d,t,{ft:'highpass',f0:1500,Q:0.5,dur:0.25,vol:0.4});nz(d,t+0.05,{ft:'lowpass',f0:420,f1:80,gl:3,Q:0.6,dur:rr(3.5,5.5),vol:0.9,a:0.12,c:'b'});for(let i=0;i<4;i++)nz(d,t+0.5+R()*2.5,{ft:'lowpass',f0:200,Q:0.7,dur:1.2,vol:0.5,a:0.2,c:'b'})},
 treecrack:(d,t)=>{// a sharp crack, then wood fibres groaning and snapping faster and faster as the trunk leans, then the crown rushing through the air
  nz(d,t,{f0:1100,Q:1.2,dur:0.07,vol:0.7,c:'p'});tone(d,t,{f0:170,f1:70,dur:0.14,vol:0.5});nz(d,t,{f0:300,Q:5,dur:0.2,vol:0.4,c:'p'});
  tone(d,t+0.1,{type:'sawtooth',f0:38,f1:95,gl:1.15,dur:1.25,vol:0.2,a:0.25,bp:[[430,9,1],[880,11,0.7],[1500,9,0.35]]});tone(d,t+0.5,{type:'sawtooth',f0:55,f1:130,gl:0.8,dur:0.85,vol:0.16,a:0.2,bp:[[620,10,1],[1150,10,0.5]]});
  let tt=0.28,gap=0.24;while(tt<1.3){nz(d,t+tt,{f0:rr(700,1700),Q:4,dur:rr(0.02,0.05),vol:rr(0.12,0.3),c:'p'});if(R()<0.4)tone(d,t+tt,{f0:rr(180,260),f1:90,dur:0.05,vol:0.15});tt+=gap*rr(0.7,1.2);gap*=0.84}
  nz(d,t+1.2,{f0:260,f1:900,gl:1.05,Q:0.9,dur:1.2,vol:0.3,a:0.7,c:'p'});nz(d,t+1.5,{ft:'highpass',f0:2500,Q:0.5,dur:0.9,vol:0.08,a:0.6,c:'p'})},
 treeslam:(d,t)=>{// the trunk hits: a deep boom you feel, the ground thud, branches snapping and leaves settling
  tone(d,t,{f0:62,f1:28,dur:0.75,vol:1.0,a:0.005});tone(d,t,{f0:110,f1:45,dur:0.3,vol:0.7});nz(d,t,{ft:'lowpass',f0:520,f1:70,Q:0.7,dur:1.3,vol:1.0,a:0.006,c:'b'});nz(d,t,{f0:340,Q:3,dur:0.28,vol:0.5,c:'p'});
  for(let i=0;i<9;i++){const o=R()*0.45;nz(d,t+o,{f0:rr(600,1800),Q:3.5,dur:rr(0.02,0.06),vol:rr(0.12,0.3)*(1-o),c:'p'})}
  tone(d,t+0.22,{f0:70,f1:35,dur:0.3,vol:0.4});nz(d,t+0.22,{ft:'lowpass',f0:350,Q:0.7,dur:0.4,vol:0.4,c:'b'});
  nz(d,t+0.05,{f0:2600,Q:0.4,dur:1.5,vol:0.14,a:0.08,c:'p'});nz(d,t+0.3,{ft:'lowpass',f0:1400,f1:500,Q:0.5,dur:1.6,vol:0.12,a:0.3,c:'p'})},
 land:(d,t)=>{tone(d,t,{f0:100,f1:50,dur:0.12,vol:0.45});nz(d,t,{ft:'lowpass',f0:900,Q:0.6,dur:0.12,vol:0.3,c:'b'})},
 shadeDie:(d,t)=>{nz(d,t,{f0:1400,f1:200,Q:4,dur:0.9,vol:0.3,c:'p'});tone(d,t,{type:'sawtooth',f0:220,f1:60,dur:0.8,vol:0.15,lp:800})},
 // animals
 cow:(d,t)=>tone(d,t,{type:'sawtooth',f0:rr(130,150),f1:rr(95,110),gl:1,dur:1.25,vol:0.4,a:0.18,vib:[5,3],bp:[[320,4,1],[720,5,0.5],[2400,4,0.1]]}),
 pig:(d,t)=>{for(let i=0;i<ri(2,3);i++){tone(d,t+i*0.2,{type:'sawtooth',f0:rr(170,220),f1:140,dur:0.16,vol:0.3,a:0.01,vib:[30,40],bp:[[600,3,1],[1500,4,0.4]]});nz(d,t+i*0.2,{f0:900,Q:2,dur:0.12,vol:0.12,c:'p'})}},
 sheep:(d,t)=>tone(d,t,{type:'sawtooth',f0:rr(300,360),f1:rr(280,320),dur:0.75,vol:0.3,a:0.05,vib:[8,28],bp:[[850,6,1],[1250,6,0.7],[2700,5,0.2]]}),
 chicken:(d,t)=>{const n=ri(3,6);for(let i=0;i<n;i++)tone(d,t+i*rr(0.09,0.14),{type:'sawtooth',f0:rr(650,850),f1:rr(450,550),dur:0.07,vol:0.22,bp:[[1300,4,1],[2600,5,0.4]]});if(R()<0.4)tone(d,t+n*0.13+0.05,{type:'sawtooth',f0:800,f1:1100,dur:0.3,vol:0.2,bp:[[1500,4,1]]})},
 rooster:(d,t)=>{const ns=[[600,0.12],[900,0.18],[1000,0.22],[820,0.6]];let tt=t;for(const[f,du]of ns){tone(d,tt,{type:'sawtooth',f0:f,f1:f*0.95,dur:du,vol:0.3,a:0.02,vib:[12,10],bp:[[1300,4,1],[2500,5,0.5]]});tt+=du*0.9}},
 growl:(d,t,o)=>{const lo=o&&o.lo||1;tone(d,t,{type:'sawtooth',f0:70/lo,f1:55/lo,dur:0.9,vol:0.35,a:0.15,vib:[18,8],lp:500});nz(d,t,{ft:'lowpass',f0:400/lo,Q:1,dur:0.9,vol:0.25,a:0.2,c:'b'})},
 // birds and wildlife
 robin:(d,t)=>{let tt=t;const n=ri(4,8);for(let i=0;i<n;i++){const f=rr(2200,4300),du=rr(0.06,0.14);tone(d,tt,{f0:f,f1:f*rr(0.75,1.3),dur:du,vol:0.12,a:0.01,vib:[rr(30,60),rr(40,150)]});tt+=du+rr(0.03,0.09)}},
 chickadee:(d,t)=>{for(let k=0;k<ri(1,3);k++){const tt=t+k*0.75;tone(d,tt,{f0:3950,f1:3900,dur:0.28,vol:0.11,a:0.04});tone(d,tt+0.32,{f0:3350,f1:3250,dur:0.3,vol:0.1,a:0.04})}},
 trill:(d,t)=>tone(d,t,{f0:rr(4200,5600),dur:rr(0.6,1.3),vol:0.08,a:0.05,vib:[rr(18,28),rr(400,800)]}),
 dove:(d,t)=>{[[0,0.35,1],[0.45,0.55,1.25],[1.1,0.35,1],[1.5,0.35,0.9]].forEach(([o,du,v])=>tone(d,t+o,{f0:rr(500,530),f1:470,dur:du,vol:0.13*v,a:0.08,lp:900}))},
 crow:(d,t)=>{for(let i=0;i<ri(2,3);i++){tone(d,t+i*0.42,{type:'sawtooth',f0:rr(800,950),f1:650,dur:0.32,vol:0.18,a:0.02,bp:[[1300,3,1],[2400,3,0.5]]});nz(d,t+i*0.42,{f0:1500,Q:2,dur:0.25,vol:0.05,c:'p'})}},
 woodpecker:(d,t)=>{const n=ri(12,20),f=rr(1000,1500);for(let i=0;i<n;i++)nz(d,t+i*0.055,{f0:f,Q:8,dur:0.03,vol:0.3*(1-i/n*0.5),c:'p'})},
 owl:(d,t)=>{[[0,0.4],[0.75,0.18],[0.98,0.5]].forEach(([o,du])=>tone(d,t+o,{f0:rr(370,395),f1:340,dur:du,vol:0.2,a:0.07,lp:700}))},
 cricket:(d,t)=>{const f=rr(4200,4700);for(let k=0;k<2;k++)for(let i=0;i<ri(3,4);i++)tone(d,t+k*0.35+i*0.045,{f0:f,dur:0.022,vol:0.05,a:0.003})},
 frog:(d,t)=>{for(let i=0;i<ri(1,3);i++)tone(d,t+i*0.5,{type:'sawtooth',f0:rr(85,110),dur:0.35,vol:0.25,a:0.02,vib:[28,30],bp:[[700,2,1],[1400,3,0.4]]})},
 drip:(d,t)=>{const f=rr(900,1700);tone(d,t,{f0:f,f1:f*2.2,gl:0.04,dur:0.09,vol:0.16,a:0.002})},
 crackle:(d,t)=>{nz(d,t,{f0:rr(1800,5000),Q:1.5,dur:rr(0.008,0.03),vol:rr(0.08,0.3)});if(R()<0.15)tone(d,t,{f0:rr(120,200),f1:60,dur:0.05,vol:0.15})},
 // footsteps
 step_grass:(d,t)=>{nz(d,t,{ft:'lowpass',f0:rr(650,850),f1:350,Q:0.5,dur:0.17,vol:0.16,a:0.035,c:'b'});nz(d,t+0.02,{f0:rr(2400,3200),Q:0.5,dur:0.12,vol:0.018,a:0.05,c:'p'});tone(d,t,{f0:72,f1:48,dur:0.07,vol:0.11,a:0.012})},
 step_dirt:(d,t)=>{nz(d,t,{ft:'lowpass',f0:rr(900,1200),f1:400,Q:0.6,dur:0.13,vol:0.2,a:0.015,c:'b'});nz(d,t+0.015,{f0:1800,Q:0.8,dur:0.06,vol:0.035,a:0.02,c:'p'});tone(d,t,{f0:85,f1:52,dur:0.06,vol:0.15})},
 step_stone:(d,t)=>{nz(d,t,{f0:rr(1500,2100),Q:1.2,dur:0.04,vol:0.12,c:'p'});nz(d,t,{ft:'lowpass',f0:900,Q:0.7,dur:0.06,vol:0.14,c:'b'});tone(d,t,{f0:120,f1:75,dur:0.05,vol:0.16})},
 step_wood:(d,t)=>{tone(d,t,{f0:rr(150,180),f1:110,dur:0.09,vol:0.3});nz(d,t,{f0:900,Q:2.5,dur:0.06,vol:0.12,c:'p'})},
 step_sand:(d,t)=>nz(d,t,{f0:1300,Q:0.5,dur:0.18,vol:0.07,a:0.05,c:'p'}),
 step_snow:(d,t)=>{nz(d,t,{f0:rr(900,1200),Q:1.5,dur:0.16,vol:0.12,a:0.03,c:'p'});nz(d,t,{ft:'lowpass',f0:600,Q:0.7,dur:0.16,vol:0.14,a:0.02,c:'b'})},
 step_water:(d,t)=>{nz(d,t,{ft:'lowpass',f0:2600,f1:600,Q:0.8,dur:0.2,vol:0.22});tone(d,t+0.03,{f0:rr(500,900),f1:1500,dur:0.05,vol:0.05})},
 swim:(d,t)=>{nz(d,t,{ft:'lowpass',f0:1800,f1:400,Q:0.7,dur:0.5,vol:0.22,a:0.1});for(let i=0;i<3;i++)tone(d,t+0.1+R()*0.3,{f0:rr(400,800),f1:rr(900,1400),dur:0.05,vol:0.05})}};
// play a sound; give a position (x,y,z) for sounds that happen out in the world
function sfx(k,x,y,z,o){if(!AC||AC.state!=='running'||!SND[k])return;const opt=Object.assign({x,y,z},o||{});if(x==null)opt.x=null;const d=spot(opt);if(!d)return;try{SND[k](d,AC.currentTime+0.005+(opt.delay||0),opt)}catch(e){}}

// ---- ambient beds: wind, leaves, rivers, waterfalls, lake shore, rain, cave air ----
function bed(c,ft,f,q,extra){const s=AC.createBufferSource();s.buffer=NBUF[c];s.loop=true;const fl=AC.createBiquadFilter();fl.type=ft;fl.frequency.value=f;fl.Q.value=q;const g=again(0,AMBB);s.connect(fl);let n=fl;if(extra){const f2=AC.createBiquadFilter();f2.type=extra[0];f2.frequency.value=extra[1];f2.Q.value=extra[2]||0.7;fl.connect(f2);n=f2}n.connect(g);
 const p=AC.createStereoPanner?AC.createStereoPanner():null;if(p){g.disconnect();g.connect(p);p.connect(AMBB)}s.start(0,Math.random()*3);return{g,f:fl,p}}
function initBeds(){BED.wind=bed('b','lowpass',380,0.8);BED.leaves=bed('p','bandpass',3800,0.6,['highshelf',6000]);BED.river=bed('p','bandpass',900,0.5);BED.babble=bed('w','bandpass',2400,1.3);
 BED.fall=bed('b','lowpass',1400,0.5);BED.fallHi=bed('p','bandpass',1800,0.4);BED.shore=bed('b','lowpass',520,0.7);BED.rain=bed('p','highpass',900,0.6,['lowpass',7000]);BED.cave=bed('b','lowpass',160,1);BED.fire=bed('b','lowpass',300,0.8)}
const AMB={gust:0.5,gv:0,t:0,step:0,swimT:0,wasG:true,vy:0,lv:{},ev:{},waterDir:0,fallDir:0};
function setBed(k,v,pan){const b=BED[k];if(!b)return;b.g.gain.setTargetAtTime(Math.max(0,v),AC.currentTime,0.5);if(b.p&&pan!=null)b.p.pan.setTargetAtTime(pan,AC.currentTime,0.4)}
function panTo(x,z){const dx=x-player.x,dz=z-player.z,d=Math.hypot(dx,dz)||1;return clamp((dx*Math.cos(player.yaw)-dz*Math.sin(player.yaw))/d,-1,1)*0.7}
function surfaceAt(){const p=player;if(inCave)return'stone';const k=cellK(p.x,p.z),g=getH(p.x,p.z);if(BRIDGE.has(k)&&p.y>=BRIDGE.get(k)-0.3)return'wood';if(playerSurface(p.x,p.z,p.y)>g+0.05)return'wood';
 const ws=wsAt(p.x,p.z);if(g<ws-0.1&&isWaterAt(p.x,p.z))return'water';if(SEASON===3||g>80)return'snow';if(OCC[k]===3||OCC[k]===2)return'dirt';if(FARM.has(k))return'dirt';if(g<ws+0.85)return'sand';if(slopeAt(p.x,p.z)>2.1||g>36)return'stone';return'grass'}
function audioTick(dt){if(!AC||AC.state!=='running'||!running)return;const p=player,W=weather.cur,night=isNight(),h=hourNow();AMB.t+=dt;
 // footsteps follow the walking bob; swimming strokes; landing thuds
 const st=Math.floor(p.bob/Math.PI);if(st!==AMB.step){AMB.step=st;if(p.ground&&p.moving&&!p.swim&&!p.dead){const sf=surfaceAt();sfx('step_'+sf,null,null,null,{vol:keys.ShiftLeft||keys.ShiftRight?1.1:0.8});if(sf==='wood'&&R()<0.14)sfx('creak',null,null,null,{vol:0.6})}}
 if(p.swim&&p.moving){AMB.swimT-=dt;if(AMB.swimT<=0){AMB.swimT=0.9;sfx('swim')}}
 if(p.ground&&!AMB.wasG&&AMB.vy<-6)sfx('land');AMB.wasG=p.ground;AMB.vy=p.vy;
 if(fishing.st==='reel'){AMB.reel=(AMB.reel||0)-dt;if(AMB.reel<=0){AMB.reel=0.07;sfx('reel')}}
 // ambient bed levels, sampled a few times a second
 AMB.gv+=(R()-0.5)*dt*1.5;AMB.gv*=0.98;AMB.gust=clamp(AMB.gust+AMB.gv*dt,0.15,1);
 AMB.lt=(AMB.lt||0)-dt;if(AMB.lt<=0){AMB.lt=0.25;const L=AMB.lv;
  if(inCave){L.wind=0;L.leaves=0;L.river=0;L.fall=0;L.shore=0;L.rain=0;L.cave=0.22}
  else{L.cave=0;const alt=Math.max(0,p.y-wsAt(p.x,p.z));L.wind=0.012+W.wind*0.045+alt/90*0.06;
   let fd=forestD(p.x,p.z);if(SEASON===3)fd*=0.35;L.leaves=fd*(0.045+W.wind*0.08);
   // look for flowing water and lake edges around the listener
   let rv=0,rx=0,rz=0,lk=0,lx=0,lz=0;for(const r of[3,7,13,20])for(let a=0;a<8;a++){const an=a/8*TAU,x=p.x+Math.cos(an)*r,z=p.z+Math.sin(an)*r,k=vK(x,z),w=1/(1+r*0.35);if(FLOW[k]>=0){const f=flowAt(x,z);const s=f?0.6+f.sp*0.25:1;rv+=w*s;rx+=(x-p.x)*w;rz+=(z-p.z)*w}else if(WT[k]===1){lk+=w;lx+=(x-p.x)*w;lz+=(z-p.z)*w}}
   L.river=Math.min(0.5,rv*0.09);AMB.rpan=rv?panTo(p.x+rx,p.z+rz):0;L.shore=Math.min(0.22,lk*0.05);AMB.span=lk?panTo(p.x+lx,p.z+lz):0;
   let fb=1e9,ff=null;for(const f of falls){const d=Math.hypot(f.x-p.x,f.z-p.z);if(d<fb){fb=d;ff=f}}L.fall=ff&&fb<110?Math.min(0.75,(Math.max(1,ff.top-ff.bot)*0.12)/(1+fb/14)):0;AMB.fpan=ff?panTo(ff.x,ff.z):0;
   L.rain=W.rain*0.4}
  // nearby fires
  let fr=0;for(const f of activeFires)if(f.d&&f.d.fuel>0){const d=Math.hypot(f.x-p.x,f.z-p.z);if(d<20)fr+=1/(1+d*0.4)}
  if(!inCave)for(const ch of chunksNear(p.x,p.z,16))for(const b of ch.builds)if(b.type==='fire'&&b.prog>=1){const d=Math.hypot(b.x-p.x,b.z-p.z);if(d<20)fr+=0.7/(1+d*0.4)}L.fire=Math.min(0.3,fr*0.2);AMB.fireN=fr}
 const L=AMB.lv;setBed('wind',(L.wind||0)*(0.6+AMB.gust*0.7));BED.wind.f.frequency.setTargetAtTime(260+AMB.gust*500+W.wind*200,AC.currentTime,0.6);setBed('leaves',(L.leaves||0)*(0.4+AMB.gust));
 const wob=0.8+0.2*Math.sin(AMB.t*1.7)+0.1*Math.sin(AMB.t*4.3);setBed('river',L.river||0,AMB.rpan);setBed('babble',(L.river||0)*0.35*wob,AMB.rpan);setBed('fall',L.fall||0,AMB.fpan);setBed('fallHi',(L.fall||0)*0.5,AMB.fpan);
 setBed('shore',(L.shore||0)*(0.35+0.65*Math.max(0,Math.sin(AMB.t*1.4))),AMB.span);setBed('rain',L.rain||0);setBed('cave',L.cave||0);setBed('fire',(L.fire||0)*0.5);
 // events: fire crackle, birds, insects, frogs, owls, cave drips
 const chance=r=>R()<r*dt;
 if(AMB.fireN>0&&chance(AMB.fireN*9))sfx('crackle',null,null,null,{vol:Math.min(1,AMB.fireN)});
 if(inCave){if(chance(0.6))sfx('drip',p.x+rr(-14,14),p.y+rr(1,5),p.z+rr(-14,14),{rev:0.6})}
 else{const wet=W.rain>0.5||W.snow>0.6,fd=forestD(p.x,p.z),rnd=()=>{const a=R()*TAU,d=rr(10,38);return[p.x+Math.cos(a)*d,p.z+Math.sin(a)*d]};
  if(!night&&!wet&&SEASON!==3){const dawn=h>=5&&h<9?2.2:h>=17&&h<20?1.4:1;if(chance((0.12+fd*0.35)*dawn)){const[x,z]=rnd();const sp=fd>0.5?pick(['robin','robin','chickadee','trill','dove','woodpecker']):pick(['robin','chickadee','trill','dove','crow']);sfx(sp,x,getH(x,z)+rr(4,9),z,{ref:12,max:60})}}
  else if(!night&&SEASON===3&&chance(0.05)){const[x,z]=rnd();sfx(pick(['crow','chickadee']),x,getH(x,z)+6,z,{ref:12,max:60})}
  if(night&&SEASON!==3&&W.rain<0.4){if(chance(1.4)){const[x,z]=rnd();sfx('cricket',x,getH(x,z)+0.3,z,{ref:8})}if(SEASON<2&&(L.shore>0.02||L.river>0.02)&&chance(0.35)){const[x,z]=rnd();sfx('frog',x,getH(x,z),z,{ref:9})}if(fd>0.45&&chance(0.03)){const[x,z]=rnd();sfx('owl',x,getH(x,z)+8,z,{ref:14,max:70})}}
  // rooster at dawn in villages
  if(h>=5&&h<6.5&&chance(0.04))for(const v of villages)if(Math.hypot(v.x-p.x,v.z-p.z)<120&&v.herd&&v.herd.chicken){sfx('rooster',v.x+rr(-15,15),getH(v.x,v.z)+1,v.z+rr(-15,15),{ref:18,max:130});break}}
 // the village and the coast: water lapping under the boards, timbers creaking, gulls over the sea, people talking
 if(!inCave){const onBoards=BRIDGE.has(cellK(p.x,p.z))||playerSurface(p.x,p.z,p.y)>getH(p.x,p.z)+0.3;
  if(onBoards&&isWaterAt(p.x,p.z)){if(chance(0.55)){const a=R()*TAU,d=rr(1,7);sfx('lap',p.x+Math.cos(a)*d,p.y-1,p.z+Math.sin(a)*d,{ref:5})}if(chance(0.07+W.wind*0.2)){const a=R()*TAU,d=rr(3,12);sfx('creak',p.x+Math.cos(a)*d,p.y,p.z+Math.sin(a)*d,{ref:6,vol:0.8})}}
  const dc=coastR(p.x,p.z)-Math.hypot(p.x,p.z);if(dc<70&&!night&&W.rain<0.5&&chance(dc<25?0.16:0.07)){const a=Math.atan2(p.z,p.x)+rr(-0.5,0.5),r=coastR(p.x,p.z)+rr(-10,40);sfx('gull',Math.cos(a)*r,p.y+rr(10,22),Math.sin(a)*r,{ref:26,max:160})}
  let talk=null,tn=0;for(const n of npcs){if(n.hidden||!n.role||Math.abs(n.x-p.x)>14||Math.abs(n.z-p.z)>14)continue;if(n.st==='act'&&(n.act==='chat'||n.act==='warm'||n.act==='tend'||n.act==='sit')){tn++;if(R()<1/tn)talk=n}}
  if(talk&&!night&&chance(Math.min(0.9,tn*0.22))||talk&&night&&chance(tn*0.1))sfx('murmur',talk.x,talk.y+1.5,talk.z,{ref:5,max:22})}
 // animals, shades and working villagers near you
 for(const a of animals){if(Math.abs(a.x-p.x)>32||Math.abs(a.z-p.z)>32)continue;if(chance(a.sp==='chicken'?0.06:0.025))sfx(a.sp,a.x,a.y+0.8,a.z,{ref:8})}
 for(const e of enemies){if(e.dying||Math.abs(e.x-p.x)>35||Math.abs(e.z-p.z)>35)continue;if(chance(0.07))sfx('growl',e.x,e.y+1,e.z,{ref:9,lo:1+(e.tier||0)*0.25,vol:1+(e.tier||0)*0.2})}
 for(const n of npcs){if(n.hidden||n.st!=='act'||Math.abs(n.x-p.x)>30||Math.abs(n.z-p.z)>30)continue;const k={chop:'chop',mine:'mine',build:'knock',till:'dig',forge:'anvil'}[n.act];if(k&&chance(0.8))sfx(k,n.x,n.y+1,n.z,{vol:0.55,ref:6})}}

// ================= MUSIC: soft forest music for the title screen, composed live =================
// Slow chord pads, a fingerpicked harp-like arpeggio, and a wooden flute that wanders over a pentatonic scale, with birdsong.
let musicVol=0.7;try{const v=localStorage.getItem('hbmus');if(v!=null)musicVol=+v}catch(e){}
const MUS={on:false,bus:null,timer:0,next:0,bar:0,beat:0,mel:0};
const mtof=m=>440*Math.pow(2,(m-69)/12);
// D major: Dmaj9, Bm7, Gmaj7, Aadd4 / Em7 ... (MIDI notes)
const PROG=[[50,57,62,64,66,69],[47,54,59,62,66,69],[43,50,55,59,62,66],[45,52,57,62,64,69],[50,57,62,66,69,71],[52,59,62,66,67,71],[43,50,55,59,62,64],[45,52,57,61,64,69]];
const PENTA=[62,64,66,69,71,74,76,78,81];
function musicSetVol(v){musicVol=clamp(v,0,1);try{localStorage.setItem('hbmus',musicVol)}catch(e){}if(MUS.bus)MUS.bus.gain.setTargetAtTime(MUS.on?musicVol*0.55:0,AC.currentTime,0.1)}
function musicStart(){audioInit();if(!AC||MUS.on)return;MUS.on=true;if(!MUS.bus){MUS.bus=again(0,MASTER);MUS.rev=again(0.55,REVIN);MUS.bus.connect(MUS.rev)}
 MUS.bus.gain.cancelScheduledValues(AC.currentTime);MUS.bus.gain.setTargetAtTime(musicVol*0.55,AC.currentTime,1.2);MUS.next=AC.currentTime+0.2;MUS.bar=0;MUS.beat=0;
 clearInterval(MUS.timer);MUS.timer=setInterval(musicSched,90);if(!running)for(const k in BED)setBed(k,0)}
function musicStop(fade){if(!MUS.on||!AC)return;MUS.on=false;MUS.bus.gain.cancelScheduledValues(AC.currentTime);MUS.bus.gain.setTargetAtTime(0,AC.currentTime,(fade||2)/3);setTimeout(()=>{if(!MUS.on)clearInterval(MUS.timer)},(fade||2)*1000+500)}
const SPB=60/66;// seconds per beat
function musicSched(){if(!AC||AC.state!=='running')return;if(MUS.next<AC.currentTime)MUS.next=AC.currentTime+0.05;while(MUS.next<AC.currentTime+0.5){mBeat(MUS.next,MUS.bar,MUS.beat);MUS.next+=SPB/2;MUS.beat++;if(MUS.beat>=8){MUS.beat=0;MUS.bar++}}}
function mPad(t,ch,dur){for(const m of ch.slice(0,4)){for(const det of[-4,4]){const o=AC.createOscillator(),g=AC.createGain(),f=AC.createBiquadFilter();o.type='triangle';o.frequency.value=mtof(m);o.detune.value=det;f.type='lowpass';f.frequency.value=900;f.Q.value=0.3;
  g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(0.028,t+1.6);g.gain.setValueAtTime(0.028,t+dur-1.2);g.gain.linearRampToValueAtTime(0.0001,t+dur+0.8);o.connect(f);f.connect(g);g.connect(MUS.bus);o.start(t);o.stop(t+dur+1)}}}
function mPluck(t,m,v){const f=mtof(m);for(const[mul,gv,dec]of[[1,1,1.6],[2,0.35,0.7],[3,0.12,0.35]]){const o=AC.createOscillator(),g=AC.createGain();o.type=mul===1?'triangle':'sine';o.frequency.value=f*mul;g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(0.09*v*gv,t+0.006);g.gain.exponentialRampToValueAtTime(0.0001,t+dec);o.connect(g);g.connect(MUS.bus);o.start(t);o.stop(t+dec+0.05)}}
function mFlute(t,m,dur){const o=AC.createOscillator(),g=AC.createGain(),l=AC.createOscillator(),lg=AC.createGain(),f=AC.createBiquadFilter();o.type='sine';o.frequency.value=mtof(m);l.frequency.value=5;lg.gain.value=mtof(m)*0.006;l.connect(lg);lg.connect(o.frequency);
 f.type='lowpass';f.frequency.value=2600;g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(0.05,t+0.12);g.gain.setValueAtTime(0.045,t+dur*0.7);g.gain.linearRampToValueAtTime(0.0001,t+dur);o.connect(f);f.connect(g);g.connect(MUS.bus);o.start(t);l.start(t);o.stop(t+dur+0.05);l.stop(t+dur+0.05);
}
function mBeat(t,bar,beat){const ch=PROG[Math.floor(bar/2)%PROG.length];const hum=()=>(Math.random()-0.5)*0.025;
 if(beat===0&&bar%2===0)mPad(t,ch,SPB*8);
 // fingerpicked pattern: bass on 1, then rising and falling through the chord
 const pat=[0,2,3,4,5,4,3,2];if(beat===0)mPluck(t+hum(),ch[0]-12,0.9);if(Math.random()<(bar%8<2?0.55:0.85))mPluck(t+hum(),ch[1+pat[beat]%5]+(beat===4&&Math.random()<0.3?12:0),beat%2?0.45:0.6);
 // flute phrases on some bars, resting on chord tones
 if(bar>=4&&bar%8>=4&&beat%2===0&&Math.random()<0.55){if(MUS.mel===0)MUS.mel=4;let i=clamp(MUS.mel+Math.round((Math.random()-0.5)*3),0,PENTA.length-1);MUS.mel=i;let m=PENTA[i];if(beat===0){let b=m,bd=99;for(const c of ch){for(const o of[0,12,24]){const d=Math.abs(c+o-m);if(d<bd){bd=d;b=c+o}}}m=b}
  mFlute(t+hum(),m,SPB*(Math.random()<0.4?2:1)*0.95)}
 // forest birds now and then, from either side
 if(beat===3&&Math.random()<0.18&&SND.robin){const k=pick(['robin','chickadee','trill','dove']);const d=spot({vol:0.35,bus:MUS.bus,rev:0.3});if(d){if(d.pan)d.pan.value=Math.random()*1.4-0.7;SND[k](d,t+0.1)}}}
