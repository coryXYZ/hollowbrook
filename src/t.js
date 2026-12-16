// ================= TITLE SCREEN: a slowly scrolling pixel-art forest with a day/night cycle =================
const TB={cv:null,x:null,W:320,H:180,layers:[],t:0,cam:0,parts:[],birds:[],raf:0,last:0,tmp:null,tx:null,stars:[]};
function tRng(seed){let s=seed>>>0;return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296}}
function tNoise1(r,n){const v=[];for(let i=0;i<n;i++)v.push(r());return x=>{const i=Math.floor(x),f=x-i,a=v[((i%n)+n)%n],b=v[(((i+1)%n)+n)%n];return a+(b-a)*(f*f*(3-2*f))}}
function tStrip(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');draw(x,w,h);return c}
const px=(x,c,X,Y,w,h)=>{x.fillStyle=c;x.fillRect(Math.round(X),Math.round(Y),w||1,h||1)};
function pine(x,X,base,hgt,c1,c2,trunk){px(x,trunk,X-1,base-3,2,3);const tiers=Math.max(3,Math.round(hgt/6));for(let t=0;t<tiers;t++){const y0=base-3-t*(hgt-3)/tiers,wd=Math.max(1,Math.round((tiers-t)*hgt/tiers*0.42));for(let r=0;r<Math.ceil((hgt-3)/tiers)+2;r++){const ww=Math.max(1,Math.round(wd*(1-r/(hgt/tiers+2))));px(x,r%3===0?c2:c1,X-ww,y0-r,ww*2,1);px(x,c2,X+ww-1,y0-r,1,1)}}px(x,c1,X,base-hgt-1,1,2)}
function oak(x,X,base,hgt,R,cols,trunk,trunk2,r){px(x,trunk,X-2,base-hgt*0.55,4,hgt*0.55);px(x,trunk2,X+1,base-hgt*0.55,1,hgt*0.55);px(x,trunk,X-4,base-2,8,2);
 const cy=base-hgt*0.6;const blobs=[[0,-R*0.55,R*0.75],[-R*0.6,-R*0.15,R*0.62],[R*0.6,-R*0.1,R*0.62],[-R*0.25,R*0.25,R*0.55],[R*0.3,R*0.28,R*0.55],[0,-R*0.05,R*0.7]];
 for(const[ci,col]of cols.entries())for(const[bx,by,br]of blobs){const rr=br-ci*1.2,ox=ci===2?-1:ci===1?0:1,oy=ci===2?-1.5:0;for(let yy=-rr;yy<=rr;yy++){const half=Math.sqrt(Math.max(0,rr*rr-yy*yy));px(x,col,X+bx-half+ox,cy+by+yy+oy,half*2,1)}}
 for(let i=0;i<R*1.2;i++){const a=r()*6.28,d=r()*R*0.9;px(x,cols[2],X+Math.cos(a)*d,cy+Math.sin(a)*d*0.8-R*0.2,1,1)}}
function buildTitleLayers(){const r=tRng(77),W=640,H=TB.H,L=[];
 // 0: far snowy mountains
 L.push({sp:0.06,hz:0.55,c:tStrip(W,H,(x)=>{const n=tNoise1(r,24),n2=tNoise1(r,64);for(let i=0;i<W;i++){const t=i/W*24,y=Math.round(58+n(t)*42+n2(i/W*64)*9);px(x,'#7d8fb0',i,y,1,H-y);const s=y+5+Math.round(n2(i/W*64+9)*5);if(y<78)px(x,'#e6eef7',i,y,1,Math.max(1,s-y-(y>70?3:0)));px(x,'#6a7c9d',i,y+28+Math.round(n(t+3)*6),1,H)}})});
 // 1: rolling blue-green hills with a distant tree line
 L.push({sp:0.14,hz:0.38,c:tStrip(W,H,(x)=>{const n=tNoise1(r,12),n2=tNoise1(r,80);for(let i=0;i<W;i++){const y=Math.round(100+n(i/W*12)*22);px(x,'#5d8a74',i,y,1,H-y);px(x,'#4f7a66',i,y+6+Math.round(n2(i/W*80)*4),1,H)}
  for(let i=0;i<W;i+=3){const y=Math.round(100+n(i/W*12)*22);pine(x,i,y+3,8+Math.round(r()*7),'#3f6b5a','#35604f','#2e4a3e')}})});
 // far shore of the lake: a dark line of pines
 TB.shore=tStrip(W,30,(x)=>{const n=tNoise1(r,40);for(let i=0;i<W;i++)px(x,'#2a1f44',i,25+Math.round(n(i/W*40)*2),1,6);for(let i=0;i<W;i+=2+Math.floor(r()*3))pine(x,i,27,7+Math.round(r()*13),r()<0.5?'#2a1f44':'#33264e','#3d2c56','#1c1430')});
 // big framing trees, lit warm on the sun side
 const mkOak=(h,R)=>tStrip(150,170,(x)=>{for(let y=0;y<h*0.62;y++){const w=Math.round(5+Math.pow(1-y/(h*0.62),3)*7+(y>h*0.5?2:0));px(x,'#120e1e',75-w,168-y,w*2,1);px(x,'#3a2430',75+w-2,168-y,2,1)}for(let k=0;k<R*0.7;k++){px(x,'#120e1e',75-6-k,168-h*0.5-k*0.8,3,2);px(x,'#120e1e',75+4+k,168-h*0.46-k*0.9,3,2)}oak(x,75,168,h,R,['#161226','#201a30','#3a2838'],'#120e1e','#2a1c28',r);for(let i=0;i<70;i++){const a=r()*6.28,d=R*(0.6+r()*0.5);if(Math.cos(a)>0.1)px(x,r()<0.5?'#c8604a':'#e8905a',75+Math.cos(a)*d,168-h*0.6+Math.sin(a)*d*0.8-R*0.2,1,1)}});
 TB.oakA=mkOak(120,40);TB.oakB=mkOak(96,32);
 TB.layers=L;const sr=tRng(5);for(let i=0;i<90;i++)TB.stars.push([sr()*TB.W,sr()*TB.H*0.55,sr()]);
 for(let i=0;i<5;i++)TB.parts.push({k:'cloud',x:sr()*TB.W*1.5,y:10+sr()*40,w:20+sr()*30,s:0.5+sr()*0.6})}
// time of day on the title screen loops every 3 minutes
const TSKY=[[0,'#0b1430','#24305a'],[0.18,'#2a3a6e','#e8946a'],[0.27,'#5fa8e0','#bfe3f2'],[0.5,'#4a9ce6','#b6e0f5'],[0.7,'#5a8fd0','#f0c58a'],[0.78,'#3a3570','#e0765a'],[0.86,'#0d1534','#2a3260'],[1,'#0b1430','#24305a']];
function tLerpCol(a,b,t){const A=parseInt(a.slice(1),16),B=parseInt(b.slice(1),16);const ch=s=>Math.round(((A>>s)&255)*(1-t)+((B>>s)&255)*t);return'rgb('+ch(16)+','+ch(8)+','+ch(0)+')'}
function tSky(p){for(let i=0;i<TSKY.length-1;i++){const a=TSKY[i],b=TSKY[i+1];if(p>=a[0]&&p<=b[0]){const t=(p-a[0])/(b[0]-a[0]);return[tLerpCol(a[1],b[1],t),tLerpCol(a[2],b[2],t)]}}return['#0b1430','#24305a']}
function titleInit(){TB.cv=$('tbg');TB.x=TB.cv.getContext('2d');TB.tmp=document.createElement('canvas');TB.tmp.width=TB.W;TB.tmp.height=TB.H;TB.tx=TB.tmp.getContext('2d');buildTitleLayers();
 const fit=()=>{const a=innerWidth/innerHeight;TB.W=Math.round(TB.H*a);TB.cv.width=TB.W;TB.cv.height=TB.H;TB.tmp.width=TB.W;TB.x.imageSmoothingEnabled=false};fit();addEventListener('resize',fit);
 TB.last=performance.now();const loop=now=>{if($('title').hidden){TB.raf=0;return}const dt=Math.min(0.05,(now-TB.last)/1000);TB.last=now;titleDraw(dt);TB.raf=requestAnimationFrame(loop)};TB.raf=requestAnimationFrame(loop)}
// dusk lake scene: setting sun over the water, far shore, a cabin, and someone fishing off the dock
const hsh=(a,b)=>{const v=Math.sin(a*127.1+b*311.7)*43758.5453;return v-Math.floor(v)};
function titleDraw(dt){const x=TB.x,W=TB.W,H=TB.H,T=TB.t+=dt;TB.cam+=dt*4;TB.mx=(TB.mx||0)+((TB.tmx||0)-(TB.mx||0))*Math.min(1,dt*3);const mx=TB.mx;
 const br=0.5+0.5*Math.sin(T/45),night=0.3+0.12*br,HZ=122,sx=Math.round(W*0.69-mx*1),sy=86;
 const g=x.createLinearGradient(0,0,0,HZ);g.addColorStop(0,'#1c1642');g.addColorStop(0.3,'#43296a');g.addColorStop(0.58,'#a04a78');g.addColorStop(0.82,'#f0785a');g.addColorStop(1,'#ffcc84');x.fillStyle=g;x.fillRect(0,0,W,H);
 for(const[stx,sty,b]of TB.stars){const tw=0.6+0.4*Math.sin(T*2+b*40);x.globalAlpha=night*tw*(0.5+b*0.6)*Math.max(0,1-sty/(H*0.42));px(x,'#ffffff',stx%W,sty,1,1)}x.globalAlpha=1;
 // shooting star now and then
 if(!TB.ss&&Math.random()<dt*0.07)TB.ss={x:Math.random()*W*0.7,y:4+Math.random()*30,l:0.9};if(TB.ss){const s=TB.ss;s.l-=dt;s.x+=dt*150;s.y+=dt*38;for(let i=0;i<9;i++){x.globalAlpha=Math.max(0,s.l)*(1-i/9);px(x,'#fff4d8',s.x-i*2,s.y-i*0.5,2,1)}x.globalAlpha=1;if(s.l<=0)TB.ss=null}
 // sun and its glow
 for(const[r,a]of[[58,0.05],[42,0.07],[28,0.11],[19,0.16]]){x.fillStyle='rgba(255,186,120,'+a+')';x.beginPath();x.arc(sx,sy,r,0,7);x.fill()}
 for(let yy=-12;yy<=12;yy++){const hw=Math.round(Math.sqrt(144-yy*yy));px(x,yy<-5?'#fff4c8':yy<2?'#ffdc80':yy<8?'#ffac54':'#ff8848',sx-hw,sy+yy,hw*2,1)}
 for(const c of TB.parts){if(c.k!=='cloud')continue;c.x-=dt*c.s*2;if(c.x<-c.w-10)c.x=W+10;const cx=Math.round(c.x),cy=Math.round(c.y+8),cw=Math.round(c.w);x.fillStyle='rgba(96,52,104,0.85)';x.fillRect(cx,cy+2,cw,3);x.fillRect(cx+4,cy+5,cw-10,1);x.fillStyle='rgba(255,150,124,0.95)';x.fillRect(cx,cy,cw,3);x.fillRect(Math.round(cx+cw*0.2),cy-3,Math.round(cw*0.45),3);x.fillStyle='rgba(255,214,150,0.95)';x.fillRect(cx+2,cy+2,cw-6,1)}
 // mountains and hills
 TB.layers.forEach((L,li)=>{const t=TB.tx;t.clearRect(0,0,W,H);const off=Math.floor(TB.cam*L.sp+mx*(li+1)*1.5+L.c.width*4)%L.c.width;for(let ox=-off;ox<W;ox+=L.c.width)t.drawImage(L.c,ox,0);
  t.globalCompositeOperation='source-atop';t.globalAlpha=li?0.5:0.6;t.fillStyle=li?'#6a3a6e':'#c8607a';t.fillRect(0,0,W,H);t.globalAlpha=0.25;t.fillStyle='#1c1040';t.fillRect(0,0,W,H);t.globalAlpha=1;t.globalCompositeOperation='source-over';x.drawImage(TB.tmp,0,0)});
 // far shore
 const so=Math.floor(mx*4+TB.shore.width*2)%TB.shore.width;for(let ox=-so;ox<W;ox+=TB.shore.width)x.drawImage(TB.shore,ox,HZ-27);
 // the lake mirrors the sky, with shimmer and the sun's reflection
 const lg=x.createLinearGradient(0,HZ,0,H);lg.addColorStop(0,'#f08a64');lg.addColorStop(0.18,'#b8527a');lg.addColorStop(0.5,'#5a3070');lg.addColorStop(1,'#1e1640');x.fillStyle=lg;x.fillRect(0,HZ,W,H-HZ);
 x.save();x.globalAlpha=0.5;x.translate(0,HZ*2-4);x.scale(1,-1);for(let ox=-so;ox<W;ox+=TB.shore.width)x.drawImage(TB.shore,ox,HZ-27);x.restore();
 for(let y=HZ+1;y<H;y++){const d=(y-HZ)/(H-HZ),ph=Math.floor(T*(2.2-d)+y*0.7);for(let k=0;k<5;k++){const hx=hsh(y,k+ph*0.13),len=2+Math.floor(hsh(k,y)*6*(0.4+d));x.globalAlpha=0.1+0.14*hsh(y+k,ph);px(x,d<0.3?'#ffd0a0':'#c880b0',(hx*W+T*(3+d*6))%W,y,len,1)}
  const w=Math.round(4+d*20+Math.sin(T*3+y*1.3)*3),jx=Math.round(Math.sin(T*2.1+y*0.9)*(1+d*4));if((y+Math.floor(T*4))%3){x.globalAlpha=0.85-d*0.5;px(x,d<0.25?'#fff0c0':d<0.6?'#ffc878':'#ff9c5c',sx-w/2+jx,y,w,1)}}x.globalAlpha=1;
 // drifting mist over the water
 for(let k=0;k<4;k++){const mw=90+k*30,mxp=((T*(3+k*1.5)+k*137)%(W+mw*2))-mw;x.fillStyle='rgba(255,200,190,0.09)';x.fillRect(Math.round(mxp),HZ-3+k*2,mw,3);x.fillRect(Math.round(mxp+12),HZ-5+k*2,mw-30,2)}
 // light shafts fanning out from the sun
 x.globalCompositeOperation='lighter';for(let k=0;k<7;k++){const a=-2.5+k*0.62+Math.sin(T*0.13+k)*0.08,al=0.035+0.03*Math.sin(T*0.5+k*1.9);if(al<=0)continue;x.fillStyle='rgba(255,170,100,'+al+')';x.beginPath();x.moveTo(sx,sy);x.lineTo(sx+Math.cos(a)*W,sy+Math.sin(a)*W);x.lineTo(sx+Math.cos(a+0.13)*W,sy+Math.sin(a+0.13)*W);x.fill()}x.globalCompositeOperation='source-over';
 // ---- right bank: cabin, dock and the fisher ----
 const px2=Math.round(mx*7),bx=Math.round(W*0.76)-px2,D='#141024',D2='#1e1830';
 for(let i=bx;i<W+10;i++){const u=(i-bx)/(W-bx),top=Math.round(150-u*9-Math.sin(u*9)*1.5);px(x,D,i,top,1,H-top);px(x,'#2a3040',i,top,1,1);if(hsh(i,3)<0.4)px(x,'#2a3040',i,top-1-Math.floor(hsh(i,7)*2),1,1)}
 const cbx=Math.round(W*0.875)-px2,cby=143;x.drawImage(TB.oakB,cbx-38,cby-164);
 px(x,D2,cbx,cby-14,30,15);for(let k=0;k<11;k++)px(x,'#0e0a1a',cbx-3+k*1.6,cby-15-k,36-k*3.2,1);px(x,'#0e0a1a',cbx+21,cby-27,4,8);px(x,'#0e0a1a',cbx+20,cby-28,6,1);
 for(let k=1;k<5;k++)px(x,'#28203a',cbx,cby-14+k*3,30,1);px(x,'#0e0a1a',cbx+19,cby-9,6,10);
 const fl=0.85+0.15*Math.sin(T*9)*Math.sin(T*3.3);x.globalAlpha=fl;px(x,'#ffb84a',cbx+5,cby-10,7,6);px(x,'#fff0a8',cbx+6,cby-9,5,4);x.globalAlpha=1;px(x,D2,cbx+8,cby-10,1,6);px(x,D2,cbx+5,cby-7,7,1);
 x.globalCompositeOperation='lighter';x.fillStyle='rgba(255,170,70,'+(0.1*fl)+')';x.beginPath();x.arc(cbx+8,cby-7,12,0,7);x.fill();x.globalCompositeOperation='source-over';
 TB.smk=TB.smk||[];if(Math.random()<dt*5)TB.smk.push({x:0,y:0,l:5});for(let i=TB.smk.length-1;i>=0;i--){const s=TB.smk[i];s.l-=dt;s.y-=dt*5;s.x+=dt*(2+(5-s.l)*1.2);x.globalAlpha=Math.max(0,s.l/5)*0.5;const z=1+Math.floor((5-s.l)*0.8);px(x,'#c89ab0',cbx+22+s.x+Math.sin(s.l*2+i)*1.5,cby-30+s.y,z,z);if(s.l<=0)TB.smk.splice(i,1)}x.globalAlpha=1;
 const dx0=Math.round(W*0.635)-px2,dy=152;px(x,'#2a1c2c',dx0,dy,bx-dx0+6,2);px(x,'#4a3040',dx0,dy,bx-dx0+6,1);for(let i=dx0+2;i<bx+4;i+=9){px(x,'#141024',i,dy+2,2,7);x.globalAlpha=0.35;px(x,'#141024',i,dy+9,2,6);x.globalAlpha=1}
 // fisher sitting on the end of the dock
 const fx=dx0+5,bob=Math.sin(T*1.6)*0.8;px(x,D,fx,dy-7,4,7);px(x,D,fx-1,dy-1,3,1);px(x,D,fx-2,dy,1,4);px(x,D,fx-1,dy,1,3);px(x,'#2a1c2c',fx,dy-10,4,3);px(x,D,fx-1,dy-11,6,1);px(x,D,fx+1,dy-13,3,2);px(x,'#e8905a',fx,dy-10,1,3);
 const tipx=fx-17,tipy=dy-17+Math.sin(T*1.6)*0.5;x.strokeStyle='#0e0a1a';x.lineWidth=1;x.beginPath();x.moveTo(fx+0.5,dy-4.5);x.lineTo(tipx+0.5,tipy+0.5);x.stroke();const bbx=tipx-3,bby=dy+7+bob;x.strokeStyle='rgba(255,230,200,0.45)';x.beginPath();x.moveTo(tipx+0.5,tipy+0.5);x.lineTo(bbx+0.5,bby);x.stroke();
 px(x,'#ff5a4a',bbx,bby-1,2,1);px(x,'#fff4e0',bbx,bby,2,1);for(let k=0;k<3;k++){const rp=((T*0.5+k/3)%1),rw=3+rp*16;x.globalAlpha=(1-rp)*0.5;px(x,'#ffe0c0',bbx+1-rw/2,bby+1+rp*3,rw,1)}x.globalAlpha=1;
 // ---- left bank: big oak and reeds ----
 const lw=Math.round(W*0.27)+px2;for(let i=-10;i<lw;i++){const u=i/lw,top=Math.round(146+u*u*20+Math.sin(u*7)*1.5);px(x,D,i,top,1,H-top);px(x,'#2a3040',i,top,1,1)}
 x.drawImage(TB.oakA,Math.round(W*0.085)-75+px2,150-168);
 for(let k=0;k<16;k++){const rx=lw-34+k*3+hsh(k,1)*2,ry=160+hsh(k,2)*5,rh=7+hsh(k,3)*9,sw=Math.sin(T*1.4+k*0.6)*2.2;x.strokeStyle=k%3?'#1a1630':'#2a2440';x.beginPath();x.moveTo(rx+0.5,ry);x.lineTo(rx+0.5+sw,ry-rh);x.stroke();if(k%2)px(x,'#3a2430',rx+sw-0.5,ry-rh-2,2,3)}
 // foreground grass along the bottom, swaying
 const fo=Math.round(mx*11);for(let i=-12;i<W+12;i+=2){const hgt=3+hsh(i,5)*7,sw=Math.sin(T*1.8+i*0.15)*1.6;x.strokeStyle='#0c0a18';x.beginPath();x.moveTo(i+fo+0.5,H);x.lineTo(i+fo+0.5+sw,H-hgt);x.stroke()}px(x,'#0c0a18',0,H-2,W,2);
 // birds in a loose V, fireflies and drifting leaves
 if(!TB.flock&&Math.random()<dt*0.05)TB.flock={x:-20,y:22+Math.random()*30};if(TB.flock){const f=TB.flock;f.x+=dt*13;for(let k=0;k<7;k++){const o=Math.abs(k-3),bxp=f.x-o*5,byp=f.y+o*3*(k<3?-1:1)*0.6+o*1.5,up=Math.sin(T*8+k)>0;px(x,'#1c1430',bxp,byp,1,1);px(x,'#1c1430',bxp-1,byp+(up?-1:0),1,1);px(x,'#1c1430',bxp+1,byp+(up?-1:0),1,1)}if(f.x>W+40)TB.flock=null}
 TB.fx=TB.fx||[];if(Math.random()<dt*5)TB.fx.push(Math.random()<0.65?{k:'ff',x:Math.random()<0.5?Math.random()*W*0.3:W*(0.7+Math.random()*0.3),y:H*0.6+Math.random()*H*0.38,a:Math.random()*6,l:4+Math.random()*4}:{k:'lf',x:Math.random()*W*1.2,y:-4,vx:-6-Math.random()*8,vy:9+Math.random()*7,l:14,c:Math.random()<0.5?'#ffb050':'#e0703a'});
 for(let i=TB.fx.length-1;i>=0;i--){const f=TB.fx[i];f.l-=dt;if(f.k==='ff'){f.a+=dt;f.x+=Math.sin(f.a*1.3)*dt*6;f.y+=Math.cos(f.a)*dt*4;const al=Math.max(0,Math.min(1,f.l))*(0.5+0.5*Math.sin(f.a*4));x.globalAlpha=al*0.25;px(x,'#e8ff8a',f.x-1,f.y-1,3,3);x.globalAlpha=al;px(x,'#f4ffb0',f.x,f.y,1,1);x.globalAlpha=1}else{f.x+=(f.vx+Math.sin(T*2+i)*6)*dt;f.y+=f.vy*dt;px(x,f.c,f.x,f.y,1,1)}if(f.l<=0||f.y>H)TB.fx.splice(i,1)}}
addEventListener('mousemove',e=>{TB.tmx=e.clientX/innerWidth*2-1});
