'use strict';
// ================= CORE =================
const $=id=>document.getElementById(id);
const TAU=Math.PI*2,clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t;
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
function RNG(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const R=RNG(20261214);
const rr=(a,b)=>a+(b-a)*R(),ri=(a,b)=>Math.floor(a+(b-a+1)*R()),pick=a=>a[Math.floor(R()*a.length)];
const PM=new Uint8Array(512);{const p=[];for(let i=0;i<256;i++)p.push(i);for(let i=255;i>0;i--){const j=Math.floor(R()*(i+1)),t=p[i];p[i]=p[j];p[j]=t}for(let i=0;i<512;i++)PM[i]=p[i&255]}
const hs=(x,z)=>PM[PM[x&255]+(z&255)]/255;
function noise(x,z){const xi=Math.floor(x),zi=Math.floor(z),xf=x-xi,zf=z-zi,u=xf*xf*(3-2*xf),v=zf*zf*(3-2*zf);const a=hs(xi,zi),b=hs(xi+1,zi),c=hs(xi,zi+1),d=hs(xi+1,zi+1);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v}
function hash3(x,z,s){let h=Math.imul((x|0)^0x27d4eb2d,374761393)^Math.imul(((z|0)+(s|0)*668265263)|0,1274126177);h=Math.imul(h^h>>>13,1103515245);return((h^h>>>16)>>>0)/4294967296}

// time: 10 min day + 10 min night, 1.5 h seasons
const DAYLEN=1200,HALFDAY=600,SEASONLEN=5400;
let totalT=30,SEASON=0,timeScale=1,inCave=false,running=false,paused=false;
const cyc=()=>totalT%DAYLEN;
const isNight=()=>cyc()>=HALFDAY;
const seasonOf=t=>Math.floor(t/SEASONLEN)%4;
const SEAS=['Spring','Summer','Autumn','Winter'];
function hourNow(){const c=cyc();return(c<HALFDAY?6+c/HALFDAY*12:18+(c-HALFDAY)/HALFDAY*12)%24}
function clockStr(){const h=hourNow(),hh=Math.floor(h),mm=Math.floor((h-hh)*60);return String(hh).padStart(2,'0')+':'+String(mm-mm%10).padStart(2,'0')}

// ================= WORLD GRID =================
const HALF=800,GS=2,GN=801,CS=50,CN=32,CC=25;
const H=new Float32Array(GN*GN),WT=new Uint8Array(GN*GN),OCC=new Uint8Array(GN*GN);
const FARM=new Map(); // cell key -> plot
const TOCC=new Uint8Array(GN*GN);let H0=null,WT0=null;
const WS=new Float32Array(GN*GN),FLOW=new Int32Array(GN*GN).fill(-1);// water surface height per vertex, river flow sample index
function tOcc(t,d){const k=cellK(t.x,t.z);TOCC[k]=Math.max(0,TOCC[k]+d)}
function getH(x,z){let fx=(x+HALF)/GS,fz=(z+HALF)/GS;fx=clamp(fx,0,GN-1.001);fz=clamp(fz,0,GN-1.001);const i=fx|0,j=fz|0,u=fx-i,v=fz-j,k=j*GN+i;const a=H[k],b=H[k+1],c=H[k+GN],d=H[k+GN+1];return u+v<1?a+(b-a)*u+(c-a)*v:d+(c-d)*(1-u)+(b-d)*(1-v)}
const cellK=(x,z)=>clamp(Math.floor((z+HALF)/GS),0,GN-2)*GN+clamp(Math.floor((x+HALF)/GS),0,GN-2);
const vK=(x,z)=>clamp(Math.round((z+HALF)/GS),0,GN-1)*GN+clamp(Math.round((x+HALF)/GS),0,GN-1);
const cellX=k=>-HALF+(k%GN)*GS+1,cellZ=k=>-HALF+Math.floor(k/GN)*GS+1;
function wsAt(x,z){const k=cellK(x,z);return Math.max(WS[k],WS[k+1],WS[k+GN],WS[k+GN+1])}
function waterType(x,z){const k=cellK(x,z),ws=Math.max(WS[k],WS[k+1],WS[k+GN],WS[k+GN+1]);if(getH(x,z)>=ws-0.05)return 0;return WT[k]||WT[k+1]||WT[k+GN]||WT[k+GN+1]}
function flowAt(x,z){const f=FLOW[vK(x,z)];if(f<0)return null;const rv=rivers[f>>16],i=Math.min(f&0xffff,rv.P.length-2),a=rv.P[i],c=rv.P[i+1],dx=c[0]-a[0],dz=c[1]-a[1],L=Math.hypot(dx,dz)||1,slope=Math.max(0,rv.S[i]-rv.S[i+1])/L;return{x:dx/L,z:dz/L,sp:1.1+Math.min(6,slope*14)}}
function forestD(x,z){return smooth(0.30,0.6,noise(x/110+7,z/110+3)*0.75+noise(x/33,z/33+9)*0.25)}
// would walking from (x,z) in direction (dx,dz) mean climbing ground too steep to walk? Steeper than about 45 degrees and more than a
// big step high; short banks and ledges can still be stepped up, and going downhill is never blocked
function tooSteep(x,z,dx,dz){const h0=getH(x,z);return getH(x+dx*0.7,z+dz*0.7)-h0>0.7&&getH(x+dx*1.5,z+dz*1.5)-h0>1.25}
function slopeAt(x,z){return Math.abs(getH(x+1,z)-getH(x-1,z))+Math.abs(getH(x,z+1)-getH(x,z-1))}

// ridged noise: sharp crests and soft valleys, like eroded mountain ridges
const ridged=(x,z)=>{const n=1-Math.abs(noise(x,z)*2-1);return n*n};
const massifs=[],ravines=[];
function baseH(x,z){
 // warp the coordinates a little so hills and shorelines don't line up on a grid
 const wx=x+(noise(x/95+11,z/95-7)-0.5)*46,wz=z+(noise(x/95-23,z/95+31)-0.5)*46,r=Math.hypot(x,z),inner=smooth(70,170,r);
 let h=3+(noise(wx/70,wz/70)-0.5)*3+(noise(wx/23+50,wz/23)-0.5)*1.2;
 // rolling hills across the whole map, gentler near the starting lake
 h+=((noise(wx/130+300,wz/130)-0.42)*9+(noise(wx/48-80,wz/48+15)-0.5)*3)*(0.35+0.65*inner);
 const hl=noise(wx/170+100,wz/170-40);if(hl>0.54)h+=(hl-0.54)*(hl-0.54)*260*(0.3+0.7*inner);
 // inland mountain ranges
 for(const m of massifs){const dx=x-m.x,dz=z-m.z;const bnd=m.r*m.e*1.25+4;if(Math.abs(dx)>bnd||Math.abs(dz)>bnd)continue;
  const ca=Math.cos(m.a),sa=Math.sin(m.a),u=(dx*ca+dz*sa)/m.e,v=-dx*sa+dz*ca,d=Math.hypot(u,v)/(m.r*(0.82+0.36*noise(x/40+m.s,z/40)));if(d>=1)continue;
  const f=(1-d*d)*(1-d*d),pk=Math.pow(1-d,1.7),cr=0.55*ridged(wx/48+m.s,wz/48)+0.3*ridged(wx/19,wz/19+m.s)+0.15*noise(wx/7,wz/7);h+=m.h*(pk*(0.55+0.75*cr)+f*0.22)}
 return h}
// ---- the world is one island in an open sea: the coastline wanders in and out, the land runs down to a beach and then to the sea bed ----
const ISL=325,SEA=new Uint8Array(GN*GN);
function coastR(x,z){const a=Math.atan2(z,x),ca=Math.cos(a),sa=Math.sin(a);return ISL+(noise(ca*1.5+7.3,sa*1.5-2.1)-0.5)*90+(noise(ca*4+31,sa*4+12)-0.5)*36+(noise(x/38+5,z/38-9)-0.5)*18}
function islandH(x,z,h){const e=Math.hypot(x,z)-coastR(x,z);if(e<-52)return h;const beach=0.95+(noise(x/14,z/14)-0.5)*0.5;if(e<-6){const t=smooth(-52,-6,e);return lerp(h,beach,t*t*(0.55+0.45*t))}
 const d=e+6;return beach-d*0.15-smooth(8,90,d)*8-smooth(90,400,d)*6}
// ravines: deep, steep-walled chasms with a rocky floor; cross them by building a bridge
// highland plateaus: wide flat-topped rises with cliff edges, a couple of ramps up, and a long view from the rim
const plateaus=[];
// The rim wanders in and out (buttresses and coves). In the height map the edge is a sheer drop; the rock face you
// see is a separate, finely detailed wall built along it (buildCliffs). Ramps stay as smooth slopes you can walk up.
function platEdge(P,x,z){const dx=x-P.x,dz=z-P.z,d=Math.hypot(dx,dz)+(noise(x/30+P.s,z/30-P.s)-0.5)*26+(noise(x/9+P.s,z/9)-0.5)*7;return lakeRad(P,x,z)-d}
function platRamp(P,x,z){const a=Math.atan2(z-P.z,x-P.x);let ramp=0;for(const ra of P.ramps){const da=Math.abs(Math.atan2(Math.sin(a-ra),Math.cos(a-ra)));ramp=Math.max(ramp,smooth(0.34,0.08,da))}return ramp}
// the rock shelf at the top of a cliff: the wall you see stands a little outside the sheer drop in the height map, so the
// player is held up on the shelf until they step off the visible edge
function cliffShelf(x,z,y){for(const P of plateaus){if(Math.abs(x-P.x)>P.r*1.7||Math.abs(z-P.z)>P.r*1.7)continue;const e=platEdge(P,x,z);if(e>3.5||e<-3.6)continue;if(platRamp(P,x,z)>0.07)continue;const top=P.top+(noise(x/45+P.s,z/45)-0.5)*3.5+(noise(x/12,z/12+P.s)-0.5)*0.8;if(y>=top-0.9)return top}return-1e9}
function platMask(P,x,z){const dx=x-P.x,dz=z-P.z,B=P.r*1.6;if(Math.abs(dx)>B||Math.abs(dz)>B)return 0;const e=platEdge(P,x,z);if(e<=-12)return 0;const ramp=platRamp(P,x,z);
 if(e<=0){const q=1+e/12;return 0.07*q*q*(1-ramp)}const rw=lerp(2.2,38,ramp);return lerp(0.07*(1-ramp),1,smooth(0,1,clamp(e/rw,0,1)))}
function plateauLift(x,z,h){for(const P of plateaus){const m=platMask(P,x,z);if(m<=0)continue;const top=P.top+(noise(x/45+P.s,z/45)-0.5)*3.5+(noise(x/12,z/12+P.s)-0.5)*0.8;h=lerp(h,top+Math.max(0,h-top)*0.3,m)}return h}
function ravineCut(x,z,h){for(const rv of ravines){if(x<rv.bb[0]||x>rv.bb[2]||z<rv.bb[1]||z>rv.bb[3])continue;const q=riverNear(rv,x,z),s=(q.i+q.t)/(rv.P.length-1),w=rv.w*(0.85+0.3*noise(s*9+rv.id*7,1.7)),d=q.d;
  if(d>w+45)continue;const tp=smooth(0,0.16,s)*smooth(1,0.84,s),dep=rv.dep*tp;
  // the land around a ravine rises into an upland so the chasm floor stays dry and above lake level
  const lift=Math.max(0,1.4-(h-dep))*(1-smooth(w+4,w+45,d));h+=lift;if(d>w+5)continue;
  if(d<w){const wall=1-smooth(w*0.45,w,d+(noise(x/3.5,z/3.5)-0.5)*1.6);h=h-dep*wall-0.6*tp+(noise(x/6,z/6)-0.5)*1.4*wall*tp}else h+=0.5*tp*(1-(d-w)/5)}return h}

const lakes=[],rivers=[],falls=[],caves=[];
function segDist(pts,x,z){let best=1e9;for(let i=0;i<pts.length-1;i++){const ax=pts[i][0],az=pts[i][1],dx=pts[i+1][0]-ax,dz=pts[i+1][1]-az,l2=dx*dx+dz*dz;const t=clamp(((x-ax)*dx+(z-az)*dz)/l2,0,1);const ex=ax+dx*t-x,ez=az+dz*t-z,d=ex*ex+ez*ez;if(d<best)best=d}return Math.sqrt(best)}
// lakes get an irregular outline: a few lobes plus noise around the edge, so no two are round
function mkLake(o){o.s=R()*50;o.hm=[[2,rr(0.06,0.17),R()*TAU],[3,rr(0.05,0.13),R()*TAU],[4,rr(0.02,0.07),R()*TAU],[6,rr(0.01,0.04),R()*TAU]];return o}
function lakeRad(l,x,z){const a=Math.atan2(z-l.z,x-l.x);let f=1;for(const[h,amp,ph]of l.hm)f+=amp*Math.sin(h*a+ph);f+=0.26*(noise(Math.cos(a)*1.6+l.s,Math.sin(a)*1.6-l.s)-0.5)+0.08*(noise(Math.cos(a)*5+l.s,Math.sin(a)*5)-0.5);return l.r*clamp(f,0.6,1.42)}
const lakeIn=(l,x,z)=>Math.hypot(x-l.x,z-l.z)<lakeRad(l,x,z);
const inlet={a:0};
function genLayout(){
 // the big lake in the middle of the island, home of the fishing village; its outline is kept fairly round
 {const l=mkLake({x:0,z:0,r:50,lv:0});for(const q of l.hm)q[1]*=0.45;lakes.push(l)}
 let tries=0;while(lakes.length<5&&tries<800){tries++;const a=R()*TAU,d=rr(135,185),x=Math.cos(a)*d,z=Math.sin(a)*d,r=rr(14,22);if(lakes.every(l=>Math.hypot(l.x-x,l.z-z)>l.r+r+62))lakes.push(mkLake({x,z,r,lv:0}))}
 // a winding inlet joins the centre lake to the sea: a chain of small overlapping basins that wanders out to the coast, taking the
 // heading that stays furthest from the other lakes, and widening as it nears the sea
 {let ba=0,bd=-1;for(let i=0;i<48;i++){const a=i/48*TAU;if(Math.sin(a)>0.35)continue;let d=1e9;for(const l of lakes.slice(1)){const t=clamp(l.x*Math.cos(a)+l.z*Math.sin(a),0,400),px=Math.cos(a)*t,pz=Math.sin(a)*t;d=Math.min(d,Math.hypot(l.x-px,l.z-pz)-l.r)}if(d>bd){bd=d;ba=a}}
  const ca=Math.cos(ba),sa=Math.sin(ba),ph=R()*TAU;inlet.a=ba;for(let d=44;d<430;d+=8){const w=Math.sin(d/41+ph)*17*smooth(44,90,d)+Math.sin(d/17+ph*2)*5,x=ca*d-sa*w,z=sa*d+ca*w;if(Math.hypot(x,z)>coastR(x,z)+26)break;lakes.push(mkLake({x,z,r:lerp(8.5,13,smooth(120,330,d)),lv:0,chan:true}))}}
 let mt=0;while(massifs.length<4&&mt<800){mt++;const a=R()*TAU,d=rr(110,205),x=Math.cos(a)*d,z=Math.sin(a)*d,rad=rr(40,70);
  if(lakes.some(l=>Math.hypot(l.x-x,l.z-z)<l.r+rad+30))continue;if(massifs.some(m=>Math.hypot(m.x-x,m.z-z)<m.r+rad*0.6))continue;massifs.push({x,z,r:rad,h:rr(16,30),a:R()*Math.PI,e:rr(1.1,1.8),s:R()*100})}
 const nr=3,a0=R()*TAU,main=lakes.filter(l=>!l.chan);
 for(let k=0;k<nr;k++){let a=a0+k/nr*TAU+rr(-0.25,0.25),sx=0,sz=0;// each river rises inland, well clear of the lakes, and runs down to the nearest one
  for(let t=0;t<40;t++){sx=Math.cos(a)*188;sz=Math.sin(a)*188;if(main.every(l=>Math.hypot(l.x-sx,l.z-sz)>l.r+95))break;a+=0.31}
  let best=main[0],bd=1e9;for(const l of main){const d=Math.hypot(l.x-sx,l.z-sz);if(d<bd){bd=d;best=l}}
  // the river wanders downhill toward its lake: heading drifts with two layers of noise (long bends and small wiggles)
  const pts=[],ph=R()*100;let x=sx,z=sz,hd=Math.atan2(best.z-sz,best.x-sx),s=0;
  for(let it=0;it<500;it++){pts.push([x,z]);const tx=best.x-x,tz=best.z-z,dl=Math.hypot(tx,tz);if(dl<best.r*0.45)break;
   const want=Math.atan2(tz,tx),mean=clamp((noise(s/95+ph,k*7.3)-0.5)*3.6+(noise(s/30+ph,3.1+k)-0.5)*1.2,-1.25,1.25)*Math.min(1,dl/90);
   const dA=Math.atan2(Math.sin(want+mean-hd),Math.cos(want+mean-hd));hd+=clamp(dA,-0.2,0.2);x+=Math.cos(hd)*6;z+=Math.sin(hd)*6;s+=6}
  // dense samples every ~3 m, with a water surface that only ever flows downhill
  const P=[];for(let i=0;i<pts.length-1;i++){const a1=pts[i],b1=pts[i+1],sl=Math.hypot(b1[0]-a1[0],b1[1]-a1[1]),st=Math.max(1,Math.ceil(sl/3));for(let s=0;s<st;s++)P.push([lerp(a1[0],b1[0],s/st),lerp(a1[1],b1[1],s/st)])}P.push(pts[pts.length-1]);
  const S=new Float32Array(P.length),W=new Float32Array(P.length),w=rr(3.5,5);let prev=1e9,iEdge=P.length-1;
  for(let i=0;i<P.length;i++){const inL=lakeIn(best,P[i][0],P[i][1]);if(inL&&iEdge===P.length-1)iEdge=i;const g=inL?0:baseH(P[i][0],P[i][1])-1.3;S[i]=Math.max(0,Math.min(prev,g));prev=S[i];W[i]=lerp(1.8,w,smooth(0,0.35,i/P.length))*(0.72+0.56*noise(i/28+k*3.7,8.1))}
  const n70=Math.max(0,iEdge-23),s70=S[n70];for(let i=n70;i<P.length;i++){const de=Math.max(0,(iEdge-i)*3);S[i]=Math.min(S[i],s70*de/70)}
  let bb=[1e9,1e9,-1e9,-1e9];for(const p of P){bb[0]=Math.min(bb[0],p[0]-w-14);bb[1]=Math.min(bb[1],p[1]-w-14);bb[2]=Math.max(bb[2],p[0]+w+14);bb[3]=Math.max(bb[3],p[1]+w+14)}
  const rv={pts,P,S,W,w,bb,lake:lakes.indexOf(best),iEdge,id:k};rivers.push(rv);
  lakes.push(mkLake({x:sx,z:sz,r:7,pool:true,lv:S[0]}));
  for(let i=0;i<P.length-3;i++){if(S[i]-S[i+3]>2.2){falls.push({x:P[i+2][0],z:P[i+2][1],top:S[i],bot:S[i+3],rv:k,i:i+2,a:Math.atan2(P[i+3][1]-P[i][1],P[i+3][0]-P[i][0])});i+=6}}
 }
 let pt=0;while(plateaus.length<2&&pt<4000){pt++;const a=R()*TAU,d=rr(85,170),x=Math.cos(a)*d,z=Math.sin(a)*d,rad=pt>2500?rr(34,44):rr(42,58);
  if(Math.hypot(x,z)<rad+50)continue;if(z>0&&Math.abs(x)<rad+34)continue;/* keep the pier's landing on the south shore open */if(lakes.some(l=>Math.hypot(l.x-x,l.z-z)<l.r+rad+(pt>1200?14:34)))continue;if(plateaus.some(p=>Math.hypot(p.x-x,p.z-z)<p.r+rad+40))continue;if(pt<1800&&massifs.some(m=>Math.hypot(m.x-x,m.z-z)<m.r*0.6+rad))continue;
  let ok=true;for(const rv of rivers){if(riverNear(rv,x,z).d<rad+(pt>1200?9:24)){ok=false;break}}if(!ok)continue;
  const bh=Math.min(baseH(x,z),9);const P=mkLake({x,z,r:rad,lv:0});P.top=bh+rr(11,15);P.ramps=[R()*TAU];P.ramps.push(P.ramps[0]+rr(2,4.2));plateaus.push(P)}
 for(let k=0;k<6;k++){const a=(k+0.5)/6*TAU+a0+rr(-0.15,0.15);caves.push({a,id:k,x:0,z:0,rocks:null,t:-1e9})}
 let rt=0;while(ravines.length<2&&rt<600){rt++;let x=0,z=0;{const a=R()*TAU,d=rr(95,200);x=Math.cos(a)*d;z=Math.sin(a)*d}
  let hd=R()*TAU;const len=rr(70,130),P=[];let ok=true;
  for(let s=0;s<=len;s+=3){P.push([x,z]);hd+=(noise(s/60+rt,4.4)-0.5)*0.22;x+=Math.cos(hd)*3;z+=Math.sin(hd)*3;
   if(Math.hypot(x,z)<75||Math.hypot(x,z)>215||lakes.some(l=>Math.hypot(l.x-x,l.z-z)<l.r+50)||plateaus.some(p=>Math.hypot(p.x-x,p.z-z)<p.r+40)){ok=false;break}}
  if(!ok)continue;for(const rv of rivers){for(let i=0;i<P.length&&ok;i+=3)if(riverNear(rv,P[i][0],P[i][1]).d<rv.w+55)ok=false}if(!ok)continue;
  if(ravines.some(o=>P.some((p,i)=>i%4===0&&riverNear(o,p[0],p[1]).d<60)))continue;
  const w=rr(6,9);let bb=[1e9,1e9,-1e9,-1e9];for(const p of P){bb[0]=Math.min(bb[0],p[0]-w-48);bb[1]=Math.min(bb[1],p[1]-w-48);bb[2]=Math.max(bb[2],p[0]+w+48);bb[3]=Math.max(bb[3],p[1]+w+48)}
  ravines.push({P,w,dep:rr(10,15),bb,id:ravines.length})}
}
function riverNear(rv,x,z){let bd=1e18,bi=0,bt=0;const P=rv.P;for(let i=0;i<P.length-1;i++){const ax=P[i][0],az=P[i][1],dx=P[i+1][0]-ax,dz=P[i+1][1]-az,l2=dx*dx+dz*dz||1;const t=clamp(((x-ax)*dx+(z-az)*dz)/l2,0,1);const ex=ax+dx*t-x,ez=az+dz*t-z,d=ex*ex+ez*ez;if(d<bd){bd=d;bi=i;bt=t}}return{d:Math.sqrt(bd),i:bi,t:bt}}
function genRows(j0,j1){
 for(let j=j0;j<j1;j++){const z=-HALF+j*GS;for(let i=0;i<GN;i++){const x=-HALF+i*GS;let h=islandH(x,z,ravineCut(x,z,plateauLift(x,z,baseH(x,z)))),wt=0,ws=0,fl=-1;
  for(const l of lakes){const dx=x-l.x,dz=z-l.z,B=l.r*1.45+13;if(Math.abs(dx)>B||Math.abs(dz)>B)continue;const d=Math.hypot(dx,dz),rA=lakeRad(l,x,z),lv=l.lv;
   if(d<rA){const nd=d/rA,bed=lv-0.6-3.4*(1-nd*nd)*(0.8+0.4*noise(x/18+l.s,z/18));if(bed<h)h=bed;wt=1;ws=lv}else if(d<rA+12)h=Math.min(h,lerp(lv+0.5,h,smooth(0,1,(d-rA)/12)))}
  for(const rv of rivers){if(x<rv.bb[0]||x>rv.bb[2]||z<rv.bb[1]||z>rv.bb[3])continue;const q=riverNear(rv,x,z),s=lerp(rv.S[q.i],rv.S[q.i+1],q.t),w=lerp(rv.W[q.i],rv.W[q.i+1],q.t)*(0.86+0.28*noise(x/13+rv.id*5,z/13)),d=q.d;
   if(d<w){const bed=s-0.5-1.7*(1-(d/w)**2);h=Math.min(h,bed);if(!wt){wt=2;ws=s;fl=(rv.id<<16)|q.i}}else if(d<w+10){// banks: always a lip above the water, cut down from higher ground or built up as a levee where the land falls away
    const t=(d-w)/10,bank=s+0.65+(noise(x/5,z/5)-0.5)*0.3;// never inside a lake or the sea: a river mouth must stay open water
    if(h>bank)h=lerp(bank,h,smooth(0.05,1,t));else if(!wt&&h>-0.05)h=lerp(bank,h,smooth(0.42,1,t))}}
  const k=j*GN+i;if(!wt&&h<-0.05&&Math.hypot(x,z)>coastR(x,z)-9){wt=1;ws=0;SEA[k]=1}H[k]=h;WT[k]=wt;WS[k]=ws;FLOW[k]=fl}}
}

// ---- water has no global level: it only stands where it was generated (lakes, rivers, pools) or where it can actually flow to ----
// level of the still water (lake, pool, flooded dig, slack river mouth) touching the grid cell around (x,z), or -1e9 if that cell is dry
function stillLv(k){const t=WT[k];if(t===1)return WS[k];if(t===2){const rv=rivers[FLOW[k]>>16];if(rv&&rv.lake>=0&&lakes[rv.lake]&&WS[k]-lakes[rv.lake].lv<0.5)return lakes[rv.lake].lv}return -1e9}
function stillAt(x,z){const k=cellK(x,z);return Math.max(stillLv(k),stillLv(k+1),stillLv(k+GN),stillLv(k+GN+1))}
// after the ground changes, let neighbouring water run into any newly lowered ground it can reach. The water keeps the level of its source.
// A breach that would drain downhill without ever being contained (more than `cap` grid points) is left dry.
const _fq=new Int32Array(4096),_fs=new Float32Array(4096);
function floodFrom(seeds){let any=false;const cap=1400,N4=[1,-1,GN,-GN];
 for(const k0 of seeds){if(WT[k0]||k0<GN||k0>=GN*(GN-1))continue;let src=-1e9;for(const d of N4){const n=k0+d;if(WT[n]&&WS[n]>src&&H[n]<WS[n]-0.05)src=WS[n]}
  if(src<-1e8||H[k0]>=src-0.05)continue;
  let qn=0,qi=0,ok=true;const seen=new Set([k0]);_fq[qn++]=k0;
  while(qi<qn){const k=_fq[qi++];for(const d of N4){const n=k+d;if(n<GN||n>=GN*(GN-1)||seen.has(n)||WT[n]||H[n]>=src-0.05)continue;if(qn>=cap){ok=false;break}seen.add(n);_fq[qn++]=n}if(!ok)break}
  if(!ok)continue;for(let i=0;i<qn;i++){WT[_fq[i]]=1;WS[_fq[i]]=src}any=true}
 return any}

// ================= CHUNKS & NATURE =================
const chunks=[];
function chunkAt(x,z){const cx=clamp(Math.floor((x+HALF)/CS),0,CN-1),cz=clamp(Math.floor((z+HALF)/CS),0,CN-1);return chunks[cz*CN+cx]}
function chunksNear(x,z,r){const out=[];const a=clamp(Math.floor((x-r+HALF)/CS),0,CN-1),b=clamp(Math.floor((x+r+HALF)/CS),0,CN-1),c=clamp(Math.floor((z-r+HALF)/CS),0,CN-1),d=clamp(Math.floor((z+r+HALF)/CS),0,CN-1);for(let cz=c;cz<=d;cz++)for(let cx=a;cx<=b;cx++)out.push(chunks[cz*CN+cx]);return out}
// ---- biomes: 0 woodland, 1 swamp, 2 meadow (tall blue-green groves), 3 highland, 4 dry heath ----
const BIO=new Uint8Array(GN*GN),DWN=201,DWC=8,DW=new Float32Array(DWN*DWN),DWL=new Float32Array(DWN*DWN);
// BW[b] holds how strongly each biome applies at every point (0-255). Biomes fade into each other over about 60 m,
// and everything that depends on biome (ground colour, trees, plants) is mixed by these weights, so there are no hard edges.
const BW=[0,1,2,3,4].map(()=>new Uint8Array(GN*GN));
function bioPick(k,q){let a=0;q*=255;for(let b=0;b<5;b++){a+=BW[b][k];if(q<a)return b}return BIO[k]}
const BIOME=['Woodland','Swamp','Meadow','Highland','Dry heath'];
const biomeAt=(x,z)=>BIO[vK(x,z)];
function dwAt(x,z){const i=clamp(Math.round((x+HALF)/DWC),0,DWN-1),j=clamp(Math.round((z+HALF)/DWC),0,DWN-1);return j*DWN+i}
function finishWorld(){
 // distance from every point to the nearest water, and that water's level
 DW.fill(1e9);for(let j=0;j<DWN;j++)for(let i=0;i<DWN;i++){const x=-HALF+i*DWC,z=-HALF+j*DWC,k=vK(x,z);if(WT[k]&&!SEA[k]){DW[j*DWN+i]=0;DWL[j*DWN+i]=WS[k]}}
 const relax=(i,j,di,dj,c)=>{const ii=i+di,jj=j+dj;if(ii<0||jj<0||ii>=DWN||jj>=DWN)return;const a=j*DWN+i,b=jj*DWN+ii;if(DW[b]+c<DW[a]){DW[a]=DW[b]+c;DWL[a]=DWL[b]}};
 for(let p=0;p<2;p++){for(let j=0;j<DWN;j++)for(let i=0;i<DWN;i++){relax(i,j,-1,0,DWC);relax(i,j,0,-1,DWC);relax(i,j,-1,-1,DWC*1.414);relax(i,j,1,-1,DWC*1.414)}
  for(let j=DWN-1;j>=0;j--)for(let i=DWN-1;i>=0;i--){relax(i,j,1,0,DWC);relax(i,j,0,1,DWC);relax(i,j,1,1,DWC*1.414);relax(i,j,-1,1,DWC*1.414)}}
 for(let j=0;j<GN;j++){const z=-HALF+j*GS;for(let i=0;i<GN;i++){const x=-HALF+i*GS,k=j*GN+i,r=Math.hypot(x,z);let b=0;
  let pm=0;for(const P of plateaus)pm=Math.max(pm,platMask(P,x,z));
  if(pm>0.8)b=3;else if(!SEA[k]){const q=dwAt(x,z),dist=DW[q],rel=H[k]-DWL[q],n2=noise(x/90+5,z/90+60);
   if(r>75&&dist<44+n2*34&&rel<3.4&&noise(x/120+40,z/120-17)>0.42)b=1;
   else if(r>95&&dist>70+n2*30&&pm<0.05&&noise(x/140-70,z/140+22)>0.42)b=4;
   else if(r>70&&noise(x/125+90,z/125+13)>0.64)b=2}
  BIO[k]=b}}
 {const tmp=new Float32Array(GN*GN),src=new Float32Array(GN*GN),RAD=9;const blur=()=>{// box blur, run twice for a soft falloff
   for(let j=0;j<GN;j++){let s=0;const o=j*GN;for(let i=-RAD;i<=RAD;i++)s+=src[o+clamp(i,0,GN-1)];for(let i=0;i<GN;i++){tmp[o+i]=s;s+=src[o+Math.min(GN-1,i+RAD+1)]-src[o+Math.max(0,i-RAD)]}}
   for(let i=0;i<GN;i++){let s=0;for(let j=-RAD;j<=RAD;j++)s+=tmp[clamp(j,0,GN-1)*GN+i];for(let j=0;j<GN;j++){src[j*GN+i]=s;s+=tmp[Math.min(GN-1,j+RAD+1)*GN+i]-tmp[Math.max(0,j-RAD)*GN+i]}}
   const n=(2*RAD+1)*(2*RAD+1);for(let k=0;k<src.length;k++)src[k]/=n};
  for(let b=0;b<5;b++){for(let k=0;k<src.length;k++)src[k]=BIO[k]===b?1:0;blur();blur();const W=BW[b];for(let k=0;k<src.length;k++)W[k]=Math.round(src[k]*255)}}
 // swamps sit low and flat, with shallow pools between the hummocks
 for(let j=1;j<GN-1;j++){const z=-HALF+j*GS;for(let i=1;i<GN-1;i++){const k=j*GN+i;const sw=BW[1][k]/255;if(sw<0.03||WT[k])continue;const x=-HALF+i*GS,q=dwAt(x,z),lv=DWL[q],rel=H[k]-lv;if(rel>5||rel<0)continue;const fl=sw*(1-smooth(3.5,5,rel));
   H[k]=lerp(H[k],lv+0.45+(rel-0.45)*0.35+(noise(x/6,z/6)-0.5)*0.5,fl);const pn=noise(x/11+3,z/11-8);if(pn<0.36&&sw>0.8&&rel<3.4&&OCC[k]===0){H[k]=lv-0.3-(0.36-pn)*1.6;WT[k]=1;WS[k]=lv}}}
 containWater();computeShore();
 // which grid points are on top of a highland (1) or on one of its ramps (2): the ground mesh leaves out the stretched triangles that
 // span a cliff edge, because the modelled rock wall stands there instead
 for(const P of plateaus){const R=P.r*1.95;for(let j=Math.max(0,Math.floor((P.z-R+HALF)/GS));j<=Math.min(GN-1,Math.ceil((P.z+R+HALF)/GS));j++)for(let i=Math.max(0,Math.floor((P.x-R+HALF)/GS));i<=Math.min(GN-1,Math.ceil((P.x+R+HALF)/GS));i++){const x=-HALF+i*GS,z=-HALF+j*GS,k=j*GN+i;
   const pe=platEdge(P,x,z);if(pe>-8&&pe<1.6&&platRamp(P,x,z)<=0.05)PLB[k]=1;if(platRamp(P,x,z)>0.05)PLIN[k]=2;else if(pe>0){if(PLIN[k]!==2)PLIN[k]=1}
   // just outside the edge the height map is still climbing toward the top; the ground mesh shows those points at foot level instead
   else if(pe>-3.4&&!PLIN[k]){const d=Math.hypot(x-P.x,z-P.z)||1,f=getH(x+(x-P.x)/d*3.8,z+(z-P.z)/d*3.8);if(f<H[k]-0.3)PLF.set(k,f)}}}
 for(const ch of chunks)chunkBounds(ch)}
// how much each grid point counts as shore (0-255): full at and under the water, fading out over the next ten metres or so and with height
// above the waterline. SHR marks shore that belongs to a river rather than a lake. Recomputed when digging floods new ground.
const SH=new Uint8Array(GN*GN),SHR=new Uint8Array(GN*GN);const PATHG=new Uint8Array(GN*GN);const PLIN=new Uint8Array(GN*GN),PLF=new Map(),PLB=new Uint8Array(GN*GN);// PLB: the strip a cliff wall stands on, kept clear of trees, rocks and plants
function computeShore(){SH.fill(0);SHR.fill(0);const dist=new Uint8Array(GN*GN).fill(255),lv=new Float32Array(GN*GN);let q=[];
 for(let k=0;k<GN*GN;k++)if(WT[k]&&H[k]<WS[k]-0.05){dist[k]=0;lv[k]=WS[k];SHR[k]=WT[k]===2&&stillLv(k)<-1e8?1:0;q.push(k)}
 for(let d=1;d<=6;d++){const nq=[];for(const k of q){const i=k%GN,j=(k/GN)|0;for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){const a=i+di,c=j+dj;if(a<0||c<0||a>=GN||c>=GN)continue;const n=c*GN+a;if(dist[n]===255){dist[n]=d;lv[n]=lv[k];SHR[n]=SHR[k];nq.push(n)}}}q=nq}
 for(let k=0;k<GN*GN;k++){const d=dist[k];if(d===255)continue;if(d===0){SH[k]=255;continue}const x=-HALF+(k%GN)*GS,z=-HALF+((k/GN)|0)*GS;
  const f=(1-smooth(1.6,5.6,d+(noise(x/9+7,z/9+3)-0.5)*2.6))*(1-smooth(1.4,3.2,H[k]-lv[k]));SH[k]=Math.round(clamp(f,0,1)*255)}}
// water must always sit in a basin: any dry ground touching water is lifted to just above that water's level, so a lake, pool or
// river can never have lower dry land right beside it (which showed as sheets of water hanging in the air or lying on slopes)
function containWater(){const up=new Float32Array(GN*GN).fill(-1e9),OFF=[0,0.4,0.32,-0.45,-1.4];
 for(let j=5;j<GN-5;j++)for(let i=5;i<GN-5;i++){const k=j*GN+i,t=WT[k];if(!t||H[k]>=WS[k]-0.05)continue;const sl=stillLv(k),R=t===1?4:1;
  for(let dj=-4;dj<=4;dj++)for(let di=-4;di<=4;di++){const n=k+dj*GN+di;if(WT[n])continue;const ring=Math.max(Math.abs(di),Math.abs(dj));
   let L=-1e9;if(ring<=R)L=WS[k];if(sl>-1e8&&ring<=4)L=Math.max(L,sl);if(L<-1e8)continue;
   // rings 1-2 stand above the water; rings 3-4 only make sure the outside of that bank slopes away instead of dropping like a wall
   const need=L+OFF[ring]+hash3(n%GN,(n/GN)|0,5)*0.14;if(need>up[n])up[n]=need}}
 for(let k=0;k<up.length;k++)if(up[k]>H[k])H[k]=up[k]}
const TREEB=[[[0,.26],[1,.46],[2,.64],[3,.82],[8,1]],[[4,.46],[9,.76],[10,.88],[2,.95],[0,1]],[[5,.48],[12,.68],[11,.92],[2,.97],[3,1]],[[6,.44],[14,.7],[13,.9],[1,1]],[[7,.44],[15,.76],[0,.88],[6,1]]];
function treeFor(b,h,r){if(b===0&&h>20)return 1;const q=R();for(const[t,c]of TREEB[b])if(q<c)return t;return 0}
function newTree(x,z,t,s,g){return{x,z,t,s,g,hp:5,alive:true,stump:0,res:0,ry:R()*TAU}}
function newRock(x,z,kind,s){return{x,z,kind,s,hp:kind==='stone'?4:6,alive:true,res:0,ry:R()*TAU,dead:0}}
function rockKind(x,z){const r=Math.hypot(x,z),bi=biomeAt(x,z);if(bi===3){const q=R();return q<0.4?'stone':q<0.6?'iron':q<0.78?'coal':q<0.92?'tin':'copper'}if(bi===4){const q=R();return q<0.5?'stone':q<0.85?'copper':q<0.95?'tin':'gold'}if(bi===1)return R()<0.85?'stone':'coal';if(r<460)return R()<0.07?'copper':'stone';const q=R();return q<0.4?'stone':q<0.58?'copper':q<0.72?'tin':q<0.86?'iron':q<0.96?'coal':'gold'}
function treeBlocked(x,z){const k=cellK(x,z);return OCC[k]||FARM.has(k)}
function canTree(x,z,strict){if(PLB[vK(x,z)])return false;const h=getH(x,z);if(h<wsAt(x,z)+0.75||h>72)return false;if(slopeAt(x,z)>(strict?2.6:3.4))return false;if(treeBlocked(x,z))return false;
 if(strict){for(const ch of chunksNear(x,z,3))for(const t of ch.trees)if((t.alive||t.stump>0)&&Math.abs(t.x-x)<2.6&&Math.abs(t.z-z)<2.6)return false}return true}
function chunkBounds(ch){let mn=1e9,mx=-1e9;for(let j=0;j<=CC;j+=5)for(let i=0;i<=CC;i+=5){const h=H[(ch.cz*CC+j)*GN+ch.cx*CC+i];if(h<mn)mn=h;if(h>mx)mx=h}ch.minY=Math.min(mn,-4)-3;ch.maxY=mx+24}
function initChunks(){
 for(let cz=0;cz<CN;cz++)for(let cx=0;cx<CN;cx++){const ch={cx,cz,id:cz*CN+cx,x0:-HALF+cx*CS,z0:-HALF+cz*CS,trees:[],rocks:[],builds:[],farms:new Set(),fences:new Set(),near:null,far:null,lod:0,dirty:false,minY:0,maxY:0,cap:0,mod:false};chunkBounds(ch);chunks.push(ch)}
}
// Trees grow in groves of different sizes with clearings between them, not on an even grid: two layers of noise make
// big and small patches, spots are jittered, and no two trunks stand closer than about 2 m.
const TREEP=[0,0.5,0.95,0.3,0.22];
function populate(ch){const sp=3.7;
 for(let gz=0;gz<CS-0.1;gz+=sp)for(let gx=0;gx<CS-0.1;gx+=sp){const x=ch.x0+gx+R()*sp,z=ch.z0+gz+R()*sp,fd=forestD(x,z),r=Math.hypot(x,z),k=vK(x,z);
  let p=BW[0][k]/255*(0.05+fd*0.82);for(let q=1;q<5;q++)p+=BW[q][k]/255*(TREEP[q]+(q>2?fd*0.1:0));if(H[k]<1.3)p*=0.25;
  const big=noise(x/46+11,z/46-4),small=noise(x/13-3,z/13+7),grove=smooth(0.3,0.62,big*0.62+small*0.38);p=Math.min(0.95,(p+0.12)*(0.42+1.5*grove)*0.72);
  // old-growth giants: all round the centre lake, and in a few groves elsewhere, the trees are far taller and broader
  const giant=smooth(165,78,r)*0.95+smooth(0.6,0.78,noise(x/75+50,z/75-20))*0.75,sc=rr(0.9,1.12)*(1+giant*rr(0.75,1.15)),sep=2.1*(0.75+0.55*sc);
  if(R()>p||!canTree(x,z,false))continue;let close=false;for(const o of ch.trees){const dx=o.x-x,dz=o.z-z,m=Math.max(sep,2.1*(0.75+0.55*o.s));if(dx*dx+dz*dz<m*m){close=true;break}}if(close)continue;
  const bi=bioPick(k,R()),h=getH(x,z),t=treeFor(bi,h,r);const tr=newTree(x,z,t,sc,1);ch.trees.push(tr);tOcc(tr,1)}
 ch.cap=Math.ceil(ch.trees.length*1.1)+2;
 const cb=biomeAt(ch.x0+25,ch.z0+25),far=Math.hypot(ch.x0+25,ch.z0+25)>170,nr=ri(0,2)+(far?2:0)+(cb===3?4:cb===4?2:0);
 for(let i=0;i<nr;i++){const x=ch.x0+R()*CS,z=ch.z0+R()*CS,h=getH(x,z);if(h<wsAt(x,z)+0.8||PLB[vK(x,z)])continue;ch.rocks.push(newRock(x,z,rockKind(x,z),rr(0.7,1.3)*(far?1.3:1)))}
}
