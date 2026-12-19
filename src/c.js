// ================= RENDERER =================
const cv=$('c');
const renderer=new THREE.WebGLRenderer({canvas:cv,antialias:false,powerPreference:'high-performance'});
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene();
const camera=new THREE.PerspectiveCamera(72,innerWidth/innerHeight,0.15,1700);camera.rotation.order='YXZ';scene.add(camera);
scene.fog=new THREE.Fog(0xbfe3ff,60,1100);scene.background=new THREE.Color(0x0d0a14);
const hemi=new THREE.HemisphereLight(0xdff2ff,0x55603f,0.6);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xfff0d0,0.9);scene.add(sun);scene.add(sun.target);
sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);{const s=sun.shadow.camera;s.left=-72;s.right=72;s.top=72;s.bottom=-72;s.near=1;s.far=420}sun.shadow.bias=-0.0006;sun.shadow.normalBias=0.05;
let shadowsOn=true;
const amb=new THREE.AmbientLight(0x8070a0,0.12);scene.add(amb);
const bounce=new THREE.DirectionalLight(0x88aa66,0);bounce.target=sun.target;scene.add(bounce);
const caveLight=new THREE.PointLight(0xffc888,0,40,1.4);scene.add(caveLight);
const fireLight=new THREE.PointLight(0xff9a3a,0,30,1.6);scene.add(fireLight);
const world=new THREE.Group();scene.add(world);
const caveG=new THREE.Group();caveG.visible=false;scene.add(caveG);
let pixelScale=0.5;
function resize(){renderer.setPixelRatio(pixelScale);renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()}
addEventListener('resize',resize);resize();

const nx=g=>g.index?g.toNonIndexed():g;
const G={box:nx(new THREE.BoxGeometry(1,1,1)),cyl5:nx(new THREE.CylinderGeometry(1,1,1,5)),cyl6:nx(new THREE.CylinderGeometry(1,1,1,6)),cyl8:nx(new THREE.CylinderGeometry(1,1,1,8)),cone4:nx(new THREE.ConeGeometry(1,1,4)),cone5:nx(new THREE.ConeGeometry(1,1,5)),cone6:nx(new THREE.ConeGeometry(1,1,6)),ico:nx(new THREE.IcosahedronGeometry(1,0)),dode:nx(new THREE.DodecahedronGeometry(1,0))};
const _m=new THREE.Matrix4(),_q=new THREE.Quaternion(),_e=new THREE.Euler(),_v=new THREE.Vector3(),_s=new THREE.Vector3(),_c=new THREE.Color(),_w=new THREE.Color();
function part(g,x,y,z,sx,sy,sz,c,ry=0,rx=0,rz=0){_e.set(rx,ry,rz);const q=new THREE.Quaternion().setFromEuler(_e);return{g,m:new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),q,new THREE.Vector3(sx,sy,sz)),c:c==null?null:new THREE.Color(c)}}
function merge(parts,withColor=true){let n=0;for(const p of parts)n+=p.g.attributes.position.count;const pos=new Float32Array(n*3),col=new Float32Array(n*3);let o=0;
 for(const p of parts){const a=p.g.attributes.position;const c=withColor&&p.c?p.c:_w.set(0xffffff);for(let i=0;i<a.count;i++){_v.fromBufferAttribute(a,i).applyMatrix4(p.m);pos[o*3]=_v.x;pos[o*3+1]=_v.y;pos[o*3+2]=_v.z;col[o*3]=c.r;col[o*3+1]=c.g;col[o*3+2]=c.b;o++}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('color',new THREE.BufferAttribute(col,3));g.computeVertexNormals();g.computeBoundingSphere();return g}
// baked ambient occlusion: darken vertices near the bottom of a shape (contact shadow / sky occlusion)
function aoY(g,y0,y1,min){const p=g.attributes.position,c=g.attributes.color;for(let i=0;i<p.count;i++){const f=min+(1-min)*smooth(y0,y1,p.getY(i));c.setXYZ(i,c.getX(i)*f,c.getY(i)*f,c.getZ(i)*f)}c.needsUpdate=true;return g}
const MV=new THREE.MeshLambertMaterial({vertexColors:true});
const MI=new THREE.MeshLambertMaterial({vertexColors:true});
// ---- built things: flat colours get a pixel-art surface (grain, board seams, speckle) worked out from where each pixel is in the
// world, and at night they are lit by the nearest lanterns, torches and fires ----
const NLAMP=12,lampU={uL:{value:Array.from({length:NLAMP},()=>new THREE.Vector4(0,-999,0,0))},uNight:{value:0},uIn:{value:null},uInOn:{value:0},uP:null};
const MP=new THREE.MeshLambertMaterial({vertexColors:true});
MP.onBeforeCompile=sh=>{sh.uniforms.uL=lampU.uL;sh.uniforms.uNight=lampU.uNight;sh.uniforms.uIn=lampU.uIn;sh.uniforms.uInOn=lampU.uInOn;
 sh.vertexShader='varying vec3 vWP;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vWP=(modelMatrix*vec4(position,1.0)).xyz;');
 sh.fragmentShader='varying vec3 vWP;\nuniform vec4 uL['+NLAMP+'];\nuniform float uNight;\nuniform sampler2D uIn;\nuniform float uInOn;\nfloat ph(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}\n'+sh.fragmentShader
 .replace('#include <color_fragment>',`#include <color_fragment>
 float glowK=0.0;vec3 fnW=normalize(cross(dFdx(vWP),dFdy(vWP)));float inK=0.0;
 // indoors or out: a map of the house floor plans says which, so rooms can be lit as rooms
 if(uInOn>0.5){vec2 mu=(vWP.xz+fnW.xz*0.15+64.0)/128.0;if(mu.x>0.0&&mu.x<1.0&&mu.y>0.0&&mu.y<1.0){vec4 mk=texture2D(uIn,mu);float two=step(0.5,mk.b);
   inK=max(step(0.5,mk.r)*step(0.96,vWP.y)*step(vWP.y,mix(3.52,99.0,two)+step(fnW.y,0.15)*99.0),step(0.5,mk.g)*step(3.56,vWP.y));
   if(vWP.y>mix(3.64,6.24,two)&&fnW.y>0.15)inK=0.0;}}
 {vec3 b0=diffuseColor.rgb;glowK=step(0.55,b0.r)*step(abs(b0.g/b0.r-0.824),0.03)*step(abs(b0.b/b0.r-0.478),0.03);
  vec3 fn=fnW;vec3 an=abs(fn);vec3 q=floor(vWP*14.0+0.01);vec2 uv=an.y>0.6?q.xz:(an.x>an.z?q.zy:q.xy);
  float fade=1.0-smoothstep(16.0,42.0,distance(cameraPosition,vWP));
  float n=ph(uv)*0.12+ph(floor(uv/3.0))*0.08+ph(floor(uv/vec2(9.0,2.0)))*0.06;
  // board seams: long lines every few pixels with staggered end joints; on flat tops they run along one axis
  float row=floor(uv.y/4.0);float seam=an.y>0.6?step(mod(uv.x,5.0),0.5):step(mod(uv.y,4.0),0.5);float joint=an.y>0.6?step(mod(uv.y+floor(uv.x/5.0)*5.0,17.0),0.5):step(mod(uv.x+row*7.0,19.0),0.5);
  float knot=step(0.985,ph(floor(uv/2.0)+3.7));
  float m=(0.87+n)*(1.0-seam*0.2)*(1.0-joint*0.14)*(1.0-knot*0.16);
  diffuseColor.rgb*=mix(1.0,mix(m,1.0,glowK),fade);}`)
 .replace('#include <dithering_fragment>',`{vec3 La=vec3(0.0);float fill=0.0;
  // lanterns outside burn from dusk; torches and fires indoors always light their room
  if(max(uNight,inK)>0.01){for(int i=0;i<${NLAMP};i++){float r=abs(uL[i].w);if(r<0.01)continue;float on=uL[i].w<0.0?uNight:max(uNight,inK*0.85);vec3 dv=uL[i].xyz-vWP;float d=length(dv);float a=d/r;
    float att=(1.35+0.55*inK)/(1.0+3.2*a*a)*(1.0-smoothstep(1.4,2.9,a));float ndl=clamp(dot(fnW,dv)/max(d,0.001)*0.8+0.34,0.0,1.0);La+=vec3(1.0,0.6,0.27)*att*ndl*on;fill+=att*on;}}
  vec3 base=gl_FragColor.rgb*(1.0-inK*0.2*(1.0-uNight))+diffuseColor.rgb*vec3(0.17,0.145,0.115)*inK*(1.0-uNight);
  gl_FragColor.rgb=base+diffuseColor.rgb*La*1.25+La*0.055+glowK*uNight*vec3(1.0,0.72,0.36)*0.85;}
 #include <dithering_fragment>`)};
MP.customProgramCacheKey=()=>'pieces-pixel';
const windU={uTime:{value:0},uWind:{value:0.4}};
function windMat(base,amp,key){const m=new THREE.MeshLambertMaterial({vertexColors:true});
 m.onBeforeCompile=sh=>{sh.uniforms.uTime=windU.uTime;sh.uniforms.uWind=windU.uWind;
  sh.vertexShader='uniform float uTime;\nuniform float uWind;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n#ifdef USE_INSTANCING\nvec3 ip=vec3(instanceMatrix[3][0],instanceMatrix[3][1],instanceMatrix[3][2]);\n#else\nvec3 ip=vec3(0.0);\n#endif\nfloat sw=max(position.y-'+base.toFixed(2)+',0.0)*'+amp.toFixed(3)+';\ntransformed.x+=sin(uTime*1.6+ip.x*0.37+ip.z*0.21)*sw*uWind;\ntransformed.z+=cos(uTime*1.25+ip.z*0.33+ip.x*0.17)*sw*0.8*uWind;')};
 m.customProgramCacheKey=()=>key;return m}
const MF=windMat(1.2,0.045,'wind-crown'),MG=windMat(0,0.28,'wind-grass');
const NOISE='float hh(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}\nfloat vn(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.0-2.0*f);return mix(mix(hh(i),hh(i+vec2(1.0,0.0)),u.x),mix(hh(i+vec2(0.0,1.0)),hh(i+vec2(1.0,1.0)),u.x),u.y);}\n';
const detU={uP:{value:new THREE.Vector3()},uR:{value:70}};
// moving caustic light pattern (the familiar warped-sine one), tiles every few metres
const CAUS='float caus(vec2 p,float t){vec2 q=mod(p*6.2831853,6.2831853)-250.0;vec2 i=q;float c=1.0;const float inten=0.005;for(int n=0;n<4;n++){float tt=t*(1.0-3.5/float(n+1));i=q+vec2(cos(tt-i.x)+sin(tt+i.y),sin(tt-i.y)+cos(tt+i.x));c+=1.0/length(vec2(q.x/(sin(i.x+tt)/inten),q.y/(cos(i.y+tt)/inten)));}c/=4.0;c=1.17-pow(c,1.4);return pow(abs(c),8.0);}\n';
// ground detail: per-pixel colour variation, grass blades, pebbles and bump lighting, only within uR metres of the player
const MT=new THREE.MeshPhongMaterial({vertexColors:true,specular:0x000000,shininess:2});
MT.onBeforeCompile=sh=>{sh.uniforms.uP=detU.uP;sh.uniforms.uR=detU.uR;sh.uniforms.uWD={value:wtA.t};sh.uniforms.uWL={value:wtA.l};sh.uniforms.uWO=waterU.uO;sh.uniforms.uTime=wShare.uTime;sh.uniforms.uRain=wet.rain;sh.uniforms.uCaus=wet.caus;
 sh.vertexShader='varying vec3 vWP;\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvWP=(modelMatrix*vec4(transformed,1.0)).xyz;');
 sh.fragmentShader='uniform vec3 uP;\nuniform float uR;\nuniform sampler2D uWD;\nuniform sampler2D uWL;\nuniform vec2 uWO;\nuniform float uTime;\nuniform float uRain;\nuniform float uCaus;\nvarying vec3 vWP;\n'+CAUS+NOISE+'vec2 h2(vec2 p){return vec2(hh(p),hh(p+17.3));}\nfloat dots(vec2 p,float sc,float rad,float dens){vec2 c=floor(p*sc);vec2 f=fract(p*sc);if(hh(c+3.1)>dens)return 0.0;vec2 o=0.25+0.5*h2(c);return 1.0-smoothstep(rad*0.75,rad,length(f-o));}\n'+sh.fragmentShader
 .replace('#include <color_fragment>',`#include <color_fragment>
 float dfade=1.0-smoothstep(uR*0.55,uR,distance(vWP.xz,uP.xz));
 if(dfade>0.0){vec2 w2=vWP.xz;vec3 c=diffuseColor.rgb;
  float grass=clamp((c.g-max(c.r,c.b))*7.0,0.0,1.0);float snowy=step(0.8,min(c.r,min(c.g,c.b)));float dirt=(1.0-grass)*(1.0-snowy);
  float n1=vn(w2*0.32);float band=smoothstep(0.38,0.42,n1)*0.5+smoothstep(0.62,0.66,n1)*0.5;
  c*=mix(0.96,1.04,band*dfade+(1.0-dfade)*0.5);
  float clump=smoothstep(0.6,0.64,vn(w2*0.75+5.0));c=mix(c,c*vec3(1.08,1.1,0.94),grass*clump*0.6*dfade);
  float shade=smoothstep(0.62,0.66,vn(w2*0.55+11.0));c=mix(c,c*vec3(0.86,0.93,0.84),grass*shade*(1.0-clump)*0.6*dfade);
  float fl=dots(w2,0.55,0.11,0.1);vec3 fc=hh(floor(w2*1.1)+9.0)>0.5?vec3(1.0,0.96,0.85):vec3(1.0,0.82,0.35);c=mix(c,fc,fl*grass*dfade);c=mix(c,vec3(0.95,0.55,0.75),dots(w2+40.0,0.45,0.1,0.06)*grass*dfade);
  float pb=dots(w2,0.9,0.16,0.14);c=mix(c,c*0.82,pb*dirt*dfade);c=mix(c,c*1.15,dots(w2+0.03,0.9,0.1,0.14)*dirt*dfade);
  float bl=smoothstep(0.6,0.64,vn(w2*0.4+3.0));c=mix(c,c*1.05,bl*dirt*0.6*dfade);
  float ss=smoothstep(0.6,0.65,vn(w2*0.3+23.0));c=mix(c,c*vec3(0.93,0.96,1.02),ss*snowy*0.6*dfade);
  diffuseColor.rgb=c;}`)
 .replace('#include <lights_phong_fragment>',`// wet ground: darker and glossy in a band along every waterline and everywhere under water, and all over while it rains;
 // under water in sunlight the bed also gets moving caustic light
 float wetV=uRain*0.5;
 {vec2 wuv=(vWP.xz-uWO)/${WSZ}.0+0.5+0.5/${DTN}.0;
  if(wuv.x>0.01&&wuv.x<0.99&&wuv.y>0.01&&wuv.y<0.99){vec4 wd=texture2D(uWD,wuv);
   if(wd.b>0.02){vec4 lq=texture2D(uWL,wuv);float lvl=(floor(lq.r*255.0+0.5)*256.0+floor(lq.g*255.0+0.5))/65535.0*128.0-8.0;float below=lvl-vWP.y;
    wetV=max(wetV,(1.0-smoothstep(0.1,0.4+0.05*sin(uTime*1.3+vWP.x*0.7+vWP.z*0.5),-below))*smoothstep(0.04,0.5,wd.b));
    if(below>0.0&&wd.g>0.15&&uCaus>0.01){float ca=caus(vWP.xz*0.55+vec2(vWP.y*0.2),uTime*0.9);diffuseColor.rgb+=(diffuseColor.rgb*1.3+0.12)*ca*uCaus*smoothstep(0.0,0.3,below)*(1.0-smoothstep(2.6,4.6,below));}}}}
 diffuseColor.rgb*=mix(1.0,0.58,wetV);
 #include <lights_phong_fragment>
 material.specularColor=mix(material.specularColor,vec3(0.1),wetV);material.specularShininess=mix(material.specularShininess,48.0,wetV);`)
 .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
 {float df=1.0-smoothstep(uR*0.4,uR*0.85,distance(vWP.xz,uP.xz));if(df>0.0){vec2 q=vWP.xz*0.6;float e=0.08;float b0=vn(q),bx=vn(q+vec2(e,0.0)),bz=vn(q+vec2(0.0,e));vec3 g=vec3(-(bx-b0)/e,0.0,-(bz-b0)/e)*0.08*df;normal=normalize(normal+(viewMatrix*vec4(g,0.0)).xyz);}}`)};
MT.customProgramCacheKey=()=>'terrain-detail';
const matCache=new Map();
function matC(c){let m=matCache.get(c);if(!m){m=new THREE.MeshLambertMaterial({color:c});matCache.set(c,m)}return m}
function setM(x,y,z,sx,sy,sz,ry,rx){_e.set(rx||0,ry,0);_q.setFromEuler(_e);_m.compose(_v.set(x,y,z),_q,_s.set(sx,sy,sz))}

// ---- nature geometry (tinted per instance) ----
// ---- trees are grown, not assembled: a tapering trunk that bends a little, root flares, branches that start inside the
// trunk and curve outward, and foliage placed on the branch tips so everything is joined. Each kind has several shapes.
const UPV=new THREE.Vector3(0,1,0);G.tapA=nx(new THREE.CylinderGeometry(0.8,1,1,6,1,true));G.tapB=nx(new THREE.CylinderGeometry(0.55,1,1,5,1,true));
function seg(a,b,r,g){const A=new THREE.Vector3(a[0],a[1],a[2]),d=new THREE.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]),L=d.length();d.normalize();const q=new THREE.Quaternion().setFromUnitVectors(UPV,d);return{g:g||G.tapA,m:new THREE.Matrix4().compose(A.addScaledVector(d,L/2),q,new THREE.Vector3(r,L,r)),c:null}}
const NV=3;
function growTree(seed,P){const r=RNG(seed),rf=(a,b)=>a+r()*(b-a),sk=[],cr=[];const n=P.segs||5,H=P.h*rf(0.94,1.06),pts=[[0,-0.35,0]];let x=0,z=0;const bend=P.bend==null?0.13:P.bend,la=rf(0,TAU),lean=(P.lean||0)*rf(0.7,1.2);
 for(let i=1;i<=n;i++){x+=rf(-bend,bend)+Math.cos(la)*lean*H/n*(i/n*1.6);z+=rf(-bend,bend)+Math.sin(la)*lean*H/n*(i/n*1.6);pts.push([x,H*i/n,z])}
 const tipR=P.tip||0.4,rad=f=>P.r*(1-f*(1-tipR));
 for(let i=0;i<n;i++){const a=pts[i],b=pts[i+1];sk.push(seg(a,[b[0],b[1]+0.04,b[2]],rad(i/n)*(i===0?1.3:1),G.tapA))}
 const nr=P.roots==null?3:P.roots;for(let i=0;i<nr;i++){const a=i/nr*TAU+rf(0,1.2),l=P.r*rf(1.7,2.4);sk.push(seg([Math.cos(a)*P.r*0.3,0.6,Math.sin(a)*P.r*0.3],[Math.cos(a)*l,-0.3,Math.sin(a)*l],P.r*0.55,G.tapB))}
 const at=f=>{const u=clamp(f,0,0.999)*n,i=Math.floor(u),t=u-i,a=pts[i],b=pts[i+1];return[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)]};
 const tips=[];let az=rf(0,TAU);
 for(let i=0;i<P.nb;i++){const f=clamp(P.b0+(P.b1-P.b0)*(P.nb>1?i/(P.nb-1):0.5)+rf(-0.05,0.05),0.12,0.97),o=at(f);az+=2.4+rf(-0.6,0.6);const el=P.up+rf(-0.22,0.22),L=P.bl*(1-0.35*(f-P.b0)/(P.b1-P.b0+0.01))*rf(0.78,1.18),br=rad(f)*0.6;
  const dx=Math.cos(az)*Math.cos(el),dy=Math.sin(el),dz=Math.sin(az)*Math.cos(el),m=[o[0]+dx*L*0.55,o[1]+dy*L*0.55,o[2]+dz*L*0.55],e=[m[0]+dx*L*0.45+rf(-0.12,0.12),m[1]+(dy+(P.curl||0))*L*0.45,m[2]+dz*L*0.45+rf(-0.12,0.12)];
  sk.push(seg(o,m,br,G.tapB),seg(m,e,br*0.55,G.tapB));
  if(P.twig&&r()<0.7){const ta=az+rf(0.7,1.2)*(r()<0.5?-1:1),tl=L*0.5,t2=[m[0]+Math.cos(ta)*tl*0.8,m[1]+tl*0.55,m[2]+Math.sin(ta)*tl*0.8];sk.push(seg(m,t2,br*0.5,G.tapB));tips.push([t2,0.72])}
  tips.push([e,1])}
 // the crown is built twice from the same main shapes: a detailed one for up close and a plain one for further away
 const cl=[];P.crown(cl,tips,pts[n],at,RNG2(seed+4001),P,false,null);P.crown(cr,tips,pts[n],at,RNG2(seed+4001),P,true,RNG2(seed+9007));
 const mkc=(cr,k)=>{const g=merge(cr.map(q=>{const p=q[10];return p?part(q[0],p[0]+(q[1]-p[0])*k,p[1]+(q[2]-p[1])*k,p[2]+(q[3]-p[2])*k,q[4]*k,q[5]*k,q[6]*k,q[9]==null?null:q[9],q[7]||0,q[8]||0):part(q[0],q[1],q[2],q[3],q[4]*k,q[5]*k,q[6]*k,q[9]==null?null:q[9],q[7]||0,q[8]||0)}));g.computeBoundingBox();const bb=g.boundingBox;return aoY(g,bb.min.y,lerp(bb.min.y,bb.max.y,0.8),0.52)};
 const skg=merge(sk);return[aoY(skg,0,1.4,0.72),mkc(cr,1),mkc(cr,0.62),mkc(cl,1),mkc(cl,0.62)]}
// foliage styles: each adds [geometry, x,y,z, sx,sy,sz, ry, rx, shade] entries centred on branch tips.
// Up close (hi) every bough is a cluster of uneven leaf clumps in slightly different shades, so crowns read as layered leaves instead of smooth balls.
const RNG2=s=>{const r=RNG(s);return(a,b)=>a+r()*(b-a)};
const lumpG=sd=>{const g=new THREE.IcosahedronGeometry(1,0),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=0.76+0.48*hash3(Math.round(x*40)+Math.round(y*40)*7,Math.round(z*40)+sd*31,3);p.setXYZ(i,x*k,y*k*0.9,z*k)}return nx(g)};
G.lump=[lumpG(1),lumpG(7),lumpG(13),lumpG(22)];
const lshade=(v,warm)=>new THREE.Color(v,v,v*(warm?0.8:1)),lg=rf=>G.lump[Math.floor(rf(0,3.99))];
// satellite clumps around a main one
function clumps(cr,rx,x,y,z,s,cy,n){for(let j=0;j<n;j++){const a=rx(0,TAU),up=rx(-0.3,0.55),d=s*rx(0.5,0.78),q=s*rx(0.42,0.62);cr.push([lg(rx),x+Math.cos(a)*d,y+up*s*cy*0.8,z+Math.sin(a)*d,q,q*cy*rx(0.8,1.05),q,rx(0,6),0,lshade(0.8+0.2*smooth(-0.3,0.55,up)+rx(-0.05,0.04),rx(0,1)<0.3),[x,y,z]])}}
const CR={blob:(cr,tips,top,at,rf,P,hi,rx)=>{const S=P.cs,cy=P.cy||0.8;
  for(const[t,w]of tips){const sx=S*w*rf(0.85,1.15),sy=S*w*cy*rf(0.85,1.1),sz=S*w*rf(0.85,1.15);cr.push([lg(rf),t[0],t[1]+S*0.15,t[2],sx,sy,sz,rf(0,6),0,lshade(0.92)]);if(hi)clumps(cr,rx,t[0],t[1]+S*0.15,t[2],S*w,cy,3)}
  cr.push([lg(rf),top[0],top[1]+S*0.25,top[2],S*1.1,S*cy*1.05,S*1.1,rf(0,6),0,lshade(1)]);if(hi)clumps(cr,rx,top[0],top[1]+S*0.25,top[2],S*1.05,cy,4);
  const m=at(0.8);cr.push([lg(rf),m[0]+rf(-0.3,0.3),m[1],m[2]+rf(-0.3,0.3),S*1.15,S*0.8,S*1.15,rf(0,6),0,lshade(0.84)])},
 cone:(cr,tips,top,at,rf,P,hi,rx)=>{const k=P.tiers,span=top[1]*(1-P.c0)+P.over,hh=span/k*1.9;
  for(let i=0;i<k;i++){const f=P.c0+(1-P.c0)*i/k,o=at(f),y=top[1]*P.c0+span*(i+0.5)/k,R=P.cs*(1-i/k*0.68)*rf(0.9,1.1),x=o[0]+(i===k-1?top[0]-o[0]:0),z=o[2]+(i===k-1?top[2]-o[2]:0);
   cr.push([G.cone6,x,y,z,R,hh,R,rf(0,6),0,lshade(i%2?0.9:1)]);
   // drooping bough tips around the rim of each tier break up the straight cone edge
   if(hi){const nb=i===k-1?0:Math.max(4,Math.round(R*3.2)),a0=rx(0,TAU);for(let j=0;j<nb;j++){const a=a0+j/nb*TAU+rx(-0.25,0.25),d=R*rx(0.5,0.68),q=R*rx(0.3,0.42);cr.push([G.cone5,x+Math.cos(a)*d,y-hh*rx(0.3,0.42),z+Math.sin(a)*d,q,hh*rx(0.42,0.6),q,rx(0,6),0,lshade(rx(0.78,0.98),rx(0,1)<0.2),[x,y,z]])}}}
  for(const[t]of tips)cr.push([G.cone5,t[0],t[1],t[2],P.cs*0.42,P.cs*0.5,P.cs*0.42,rf(0,6),0,lshade(0.88)])},
 willow:(cr,tips,top,at,rf,P,hi,rx)=>{const S=P.cs;cr.push([lg(rf),top[0],top[1]+0.2,top[2],S*1.5,S*0.55,S*1.5,rf(0,6),0,lshade(1)]);if(hi)clumps(cr,rx,top[0],top[1]+0.2,top[2],S*1.3,0.5,4);
  for(const[t,w]of tips){cr.push([lg(rf),t[0],t[1]+0.15,t[2],S*w*1.05,S*w*0.5,S*w*1.05,rf(0,6),0,lshade(0.92)]);
   // hanging strands start inside the leaf clump above them (and stay hooked to it when the crown thins in fall)
   for(let j=0;j<3;j++){const a=rf(0,TAU),d=S*w*rf(0.15,0.55),l=rf(0.9,2.1);cr.push([G.box,t[0]+Math.cos(a)*d,t[1]-l/2+0.22,t[2]+Math.sin(a)*d,0.09,l,0.09,a,0,lshade(0.86),[t[0],t[1]+0.22,t[2]]])}
   if(hi){clumps(cr,rx,t[0],t[1]+0.15,t[2],S*w*0.9,0.5,2);for(let j=0;j<4;j++){const a=rx(0,TAU),d=S*w*rx(0.15,0.6),l=rx(0.7,2.4);cr.push([G.box,t[0]+Math.cos(a)*d,t[1]-l/2+0.22,t[2]+Math.sin(a)*d,0.07,l,0.11,a,0,lshade(rx(0.74,0.96),rx(0,1)<0.3),[t[0],t[1]+0.22,t[2]]])}}}},
 flat:(cr,tips,top,at,rf,P,hi,rx)=>{const S=P.cs;for(const[t,w]of tips){cr.push([G.cyl8,t[0],t[1]+0.12,t[2],S*w*rf(0.9,1.2),S*0.2,S*w*rf(0.9,1.2),rf(0,6),0,lshade(0.92)]);
   if(hi)for(let j=0;j<3;j++){const a=rx(0,TAU),d=S*w*rx(0.6,1),q=S*w*rx(0.4,0.6);cr.push([lg(rx),t[0]+Math.cos(a)*d,t[1]+0.12+rx(-0.1,0.22),t[2]+Math.sin(a)*d,q,S*0.2,q,rx(0,6),0,lshade(rx(0.8,1),rx(0,1)<0.3),[t[0],t[1]+0.12,t[2]]])}}
  cr.push([G.cyl8,top[0],top[1]+0.3,top[2],S*1.1,S*0.22,S*1.1,0,0,lshade(1)]);if(hi)clumps(cr,rx,top[0],top[1]+0.34,top[2],S*0.9,0.25,4)}};
const TREEDEF=[{h:3.5,r:0.3,nb:5,b0:0.45,b1:0.95,up:0.5,bl:1.8,curl:0.35,twig:1,crown:CR.blob,cs:1.2},
 {h:5.8,r:0.27,bend:0.05,nb:2,b0:0.22,b1:0.36,up:0.1,bl:0.8,roots:3,crown:CR.cone,cs:2.1,c0:0.3,tiers:4,over:1.5},
 {h:5.2,r:0.17,tip:0.5,bend:0.16,nb:5,b0:0.5,b1:0.96,up:0.95,bl:1.25,curl:0.2,roots:2,crown:CR.blob,cs:0.82,cy:1.25},
 {h:3.3,r:0.42,nb:6,b0:0.42,b1:0.96,up:0.38,bl:2.3,curl:0.4,twig:1,roots:4,crown:CR.blob,cs:1.45},
 {h:4.2,r:0.34,nb:5,b0:0.6,b1:0.97,up:0.15,bl:2,curl:0.1,roots:6,crown:CR.willow,cs:1.25},
 {h:8.2,r:0.22,bend:0.07,tip:0.45,nb:2,b0:0.42,b1:0.52,up:0.3,bl:0.7,roots:3,crown:CR.cone,cs:1.75,c0:0.56,tiers:4,over:2.2},
 {h:2.7,r:0.23,lean:0.4,bend:0.1,nb:2,b0:0.45,b1:0.7,up:0.2,bl:0.9,roots:3,crown:CR.cone,cs:1.35,c0:0.5,tiers:3,over:0.9},
 {h:2.3,r:0.2,bend:0.18,nb:4,b0:0.72,b1:0.98,up:0.6,bl:1.9,curl:-0.25,twig:1,roots:2,crown:CR.flat,cs:1.25},
 // 8 maple (woodland) · 9 cypress, 10 mossy snag (swamp) · 11 bluewood, 12 spire (meadow) · 13 juniper, 14 larch (highland) · 15 thorn (heath)
 {h:4.2,r:0.3,nb:6,b0:0.4,b1:0.95,up:0.62,bl:1.7,curl:0.3,twig:1,crown:CR.blob,cs:1.3,cy:0.95},
 {h:7,r:0.42,tip:0.3,bend:0.05,nb:3,b0:0.35,b1:0.6,up:0.25,bl:0.9,roots:7,crown:CR.cone,cs:1.5,c0:0.36,tiers:5,over:1.2},
 {h:4.6,r:0.24,tip:0.3,bend:0.22,nb:6,b0:0.35,b1:0.95,up:0.55,bl:1.5,curl:0.3,twig:1,roots:5,crown:CR.blob,cs:0.5,cy:0.7},
 {h:5.4,r:0.4,nb:7,b0:0.45,b1:0.97,up:0.45,bl:2.5,curl:0.35,twig:1,roots:4,crown:CR.blob,cs:1.55,cy:0.75},
 {h:10.5,r:0.2,bend:0.05,tip:0.4,nb:2,b0:0.3,b1:0.4,up:0.3,bl:0.6,roots:3,crown:CR.cone,cs:1.15,c0:0.3,tiers:6,over:2.4},
 {h:2.2,r:0.3,lean:0.25,bend:0.2,nb:5,b0:0.3,b1:0.95,up:0.5,bl:1.3,curl:0.2,twig:1,roots:4,crown:CR.blob,cs:0.85,cy:0.9},
 {h:6.2,r:0.22,bend:0.06,nb:3,b0:0.3,b1:0.5,up:0.15,bl:0.9,roots:3,crown:CR.cone,cs:1.6,c0:0.34,tiers:5,over:1.4},
 {h:2.6,r:0.22,bend:0.22,lean:0.2,nb:6,b0:0.4,b1:0.97,up:0.4,bl:1.7,curl:0.15,twig:1,roots:3,crown:CR.blob,cs:0.7,cy:0.6}];
// each kind also comes in three builds: regular, broad and low, tall and slim
const VMOD=[{},{h:0.88,bl:1.22,cs:1.12},{h:1.12,bl:0.86,cs:0.9,nb:1}];
const BCOL=[0,1,2,3,4,5,6,7,0,5,2,3,5,0,1,0];
const TG=TREEDEF.map((P,ty)=>{const v=[];for(let i=0;i<NV;i++){const m=VMOD[i%3];v.push(growTree(ty*97+i*13+5,Object.assign({},P,{h:P.h*(m.h||1),bl:P.bl*(m.bl||1),cs:P.cs*(m.cs||1),nb:P.nb+(m.nb||0)})))}return v});
// which shape a tree uses and how tall it stands: neighbours differ by a couple of feet, not wildly
const treeVar=t=>Math.floor(hash3(t.x*5,t.z*5,3)*NV)%NV,treeTall=t=>0.92+hash3(t.x*9,t.z*9,5)*0.16;
const bareG=merge([0,1,2,3,4,5].map(i=>part(G.box,Math.cos(i*1.05)*0.7,2.9+(i%2)*0.6,Math.sin(i*1.05)*0.7,0.09,1.7,0.09,null,-i*1.05,0,0.75)).concat([part(G.box,0,3.6,0,0.12,1.6,0.12)]));
const stumpG=merge([part(G.cyl6,0,0.25,0,0.34,0.5,0.34),part(G.cyl6,0,0.51,0,0.28,0.03,0.28,0xd9b98a)]);
const rockG=merge([part(G.dode,0,0.35,0,1,0.75,0.9),part(G.dode,0.55,0.15,0.4,0.45,0.35,0.4,null,0.6)]);
const tuftG=merge([0,1,2,3,4].map(i=>part(G.cone4,Math.cos(i*1.3)*0.12,0.28,Math.sin(i*1.3)*0.12,0.1,0.55+(i%3)*0.12,0.1,null,i,Math.cos(i*1.3)*0.35,Math.sin(i*1.3)*0.35)));
const bushG=aoY(merge([part(G.ico,0,0.55,0,0.9,0.7,0.9),part(G.ico,0.55,0.4,0.3,0.6,0.5,0.6),part(G.ico,-0.5,0.45,-0.25,0.65,0.55,0.65)]),0,1.1,0.6);
const berryG=merge([[0.5,0.8,0.4],[-0.4,0.9,0.3],[0.1,1.05,-0.4],[0.7,0.5,-0.3],[-0.6,0.6,-0.5]].map(p=>part(G.ico,p[0],p[1],p[2],0.1,0.1,0.1)));
const fernG=merge([0,1,2,3,4,5].map(i=>part(G.cone4,Math.cos(i*1.05)*0.35,0.25,Math.sin(i*1.05)*0.35,0.14,0.9,0.05,null,-i*1.05+Math.PI/2,0,1.1)));
const flowerG=merge([part(G.cyl5,0,0.2,0,0.025,0.4,0.025,0x4f9a3a),part(G.ico,0,0.45,0,0.12,0.1,0.12)]);
const mushG=merge([part(G.cyl6,0,0.12,0,0.06,0.24,0.06,0xf2ead8),part(G.cone6,0,0.3,0,0.2,0.16,0.2)]);
const logG=merge([part(G.cyl6,0,0.32,0,0.32,3.2,0.32,null,0,0,Math.PI/2),part(G.cyl6,1.62,0.32,0,0.27,0.04,0.27,0xd9b98a,0,0,Math.PI/2),part(G.box,0.6,0.5,0.25,0.12,0.5,0.12,null,0,0.6)]);
// rock outcrops that jut from cliff faces: slabs, blocks and wedges
const cragG=aoY(merge([part(G.dode,0,0.5,0,1.5,1.1,1.2,null,0.3),part(G.box,0.9,0.9,0.2,1.6,0.7,1.3,null,0.5,0.15,0.2),part(G.box,-0.8,0.25,0.5,1.3,0.9,1,null,-0.4,-0.1,0.1),part(G.dode,0.2,1.3,-0.5,0.9,0.7,0.8,null,1)]),-0.3,1.4,0.55);
const pebbleG=merge([part(G.dode,0,0.05,0,0.22,0.14,0.18)]);
const reedG=merge([0,1,2,3,4].map(i=>part(G.cyl5,Math.cos(i*1.3)*0.25,0.75,Math.sin(i*1.3)*0.25,0.035,1.5+(i%2)*0.4,0.035,null,0,Math.cos(i)*0.12,Math.sin(i)*0.12)).concat([part(G.cyl5,0.25,1.55,0,0.07,0.3,0.07,0x6b4423),part(G.cyl5,-0.2,1.7,0.1,0.07,0.3,0.07,0x6b4423)]));
const lilyG=merge([part(G.cyl8,0,0,0,0.55,0.03,0.55)]);
const lilyFlowerG=merge([part(G.cone5,0,0.1,0,0.14,0.16,0.14)]);
const stalkG=merge([part(G.cone4,0,0.5,0,0.28,1,0.28)]);
const fruitG=merge([part(G.ico,0,0.3,0,0.42,0.34,0.42)]);
const postG=merge([part(G.box,0,0.55,0,0.16,1.1,0.16,0x7a5532),part(G.box,0,1.12,0,0.2,0.06,0.2,0x6b4a2e)]);
const railG=merge([part(G.box,0,0.45,0,2,0.09,0.07,0x8b6a42),part(G.box,0,0.85,0,2,0.09,0.07,0x8b6a42)]);
const gateFrameG=merge([part(G.box,-1,0.65,0,0.2,1.3,0.2,0x6b4a2e),part(G.box,1,0.65,0,0.2,1.3,0.2,0x6b4a2e),part(G.box,-1.5,0.45,0,1,0.09,0.07,0x8b6a42),part(G.box,-1.5,0.85,0,1,0.09,0.07,0x8b6a42),part(G.box,1.5,0.45,0,1,0.09,0.07,0x8b6a42),part(G.box,1.5,0.85,0,1,0.09,0.07,0x8b6a42)]);
const gatePanelG=merge([0,1,2,3,4].map(i=>part(G.box,0.18+i*0.36,0.6,0,0.3,0.95,0.06,0xa07a4a)).concat([part(G.box,0.9,0.35,0.04,1.8,0.1,0.05,0x7a5532),part(G.box,0.9,0.88,0.04,1.8,0.1,0.05,0x7a5532),part(G.box,0.9,0.6,0.06,1.9,0.09,0.04,0x7a5532,0,0,0.3)]));
const ROCKC={stone:0x8d9096,copper:0xc27a4e,tin:0xb9c3cc,iron:0x9a6450,coal:0x34343a,gold:0xe9c34a,gems:0x9b6bff};
const TRUNKC=[0x6b4a2e,0x5e3f26,0xe8e4da,0x5a3a24,0x4a4034,0x5a4a44,0x4a3a2c,0x8a7458,0x6a4630,0x6a5040,0x8a8478,0x4a4450,0x5a4c48,0x7a6450,0x5a4030,0x7a6a58];
// ground and grass colours per biome: [spring/summer, fall]
const BGRASS=[null,[[0x55683a,0x4c5e34,0x627442],[0x6a6234,0x5e5630,0x766c3c]],[[0x3fae8a,0x35a07e,0x4cba96],[0x7aa26a,0x6c965e,0x88ae76]],[[0x869664,0x7a8a5a,0x92a270],[0x968e62,0x8a8258,0xa29a6e]],[[0xc2b06a,0xb49e58,0xcfbc78],[0xc4a660,0xb69650,0xd0b470]]];
const GRASS=[[0x7fd255,0x68c24a,0x8fdc66],[0x5db83c,0x4ea736,0x6cc248],[0xb9a446,0xa48c3a,0xc49a4a],[0xe6edf2,0xd5dee5,0xf2f6f8]];
const EVERG=[0,1,0,0,0,1,1,0,0,0,0,1,1,1,0,0],deciduous=t=>!EVERG[t.t];
// how full a tree's leaves are, 0 to 1: they thin out through fall, are gone in winter and come back by early to mid spring
const seasonFrac=()=>(totalT%SEASONLEN)/SEASONLEN;
function leafAmt(t){if(!deciduous(t))return 1;const S=SEASON,f=seasonFrac(),h=hash3(t.x*3,t.z*3,11);
 if(S===1)return 1;if(S===2){const f0=0.2+h*0.35;return 1-0.86*smooth(f0,f0+0.4,f)}if(S===3)return 0.14*(1-smooth(0,0.22,f));return smooth(-0.22+h*0.2,0.2+h*0.25,f)}
function crownCol(t){const h=hash3(t.x*10,t.z*10,7),S=SEASON;let c;
 if(t.t===0)c=S===0?(h<0.15?0xf3a9cc:h<0.6?0x8fdc5a:0xa6e86a):S===1?(h<0.5?0x4fae3a:0x5cbf43):S===2?[0xe0702c,0xf0a03a,0xc8402a,0xe8c040][Math.floor(h*4)]:0xe8f0f6;
 else if(t.t===1)c=S===3?(h<0.5?0x8fb3a2:0xa3c4b5):S===2?0x3a7344:(h<0.5?0x2f7a40:0x3b8a4a);
 else if(t.t===2)c=S===0?0xb9ec6e:S===1?0x7ccf4a:S===2?0xf2c840:0xdfe8ee;
 else if(t.t===3)c=S===0?(h<0.3?0xffc0d8:0x8fd45a):S===1?0x4c9e3a:S===2?[0xd8402a,0xe85a2a,0xf08a2a][Math.floor(h*3)]:0xdfe8ee;
 else if(t.t===4)c=S===2?(h<0.5?0x8a7a34:0x6a6a30):S===3?0xcfd8d0:(h<0.5?0x4a6a3a:0x567a40);
 else if(t.t===5)c=S===3?(h<0.5?0x7ab8b4:0x8ec8c2):(h<0.4?0x2a8f8c:h<0.75?0x34a39a:0x2f86a0);
 else if(t.t===6)c=S===3?0x8aa69a:(h<0.5?0x2e5a3c:0x38684a);
 else if(t.t===8)c=S===0?(h<0.5?0x9be060:0xb4e870):S===1?(h<0.5?0x58b840:0x4aa838):S===2?[0xd8281e,0xe84a20,0xf07a22,0xc02030][Math.floor(h*4)]:0xe8f0f6;
 else if(t.t===9)c=S===0?0x6fae5a:S===1?(h<0.5?0x3f7a44:0x4a8650):S===2?(h<0.5?0xb8622e:0xa8542a):0xc8ccc0;
 else if(t.t===10)c=S===0?0x9ab86a:S===1?(h<0.5?0x7a8a5a:0x8a9662):S===2?0x9a8a48:0xcfd4c8;
 else if(t.t===11)c=S===3?0x86bcc0:(h<0.4?0x2f9a8a:h<0.75?0x38a8a0:0x3090a8);
 else if(t.t===12)c=S===3?0x9ad0cc:(h<0.5?0x46b8a8:0x52c4b0);
 else if(t.t===13)c=S===3?0x7a968e:(h<0.5?0x2a5a48:0x346a52);
 else if(t.t===14)c=S===0?0x9ad66a:S===1?(h<0.5?0x6ab04a:0x78bc52):S===2?(h<0.5?0xe8b830:0xd8a020):0xd8dcd0;
 else if(t.t===15)c=S===0?0x9aa860:S===1?(h<0.5?0x7a8a4a:0x8a9650):S===2?0xb09040:0xd8dcd0;
 else c=S===0?0xa8b84a:S===1?0x8a9a3a:S===2?0xc8a040:0xd8dcd0;
 _c.setHex(c).multiplyScalar(0.9+h*0.2);if(S===2&&deciduous(t))_c.lerp(_gc2.setHex(0x8a5a2a),(1-leafAmt(t))*0.5);return _c}

// ---- terrain ----
const _gc=new THREE.Color(),_gc2=new THREE.Color(),_gc3=new THREE.Color();
function groundCol(x,z,h,dh,k,st,s){const sl=dh/(GS*st),S=SEASON,ws=WS[k];let c;
 if(st===1&&FARM.has(k)){const p=FARM.get(k);c=_gc.setHex(p.crop?0x553420:0x6e4529);if(S===3)c.lerp(_gc2.setHex(0xe6ecf0),0.55)}
 else if(st===1&&OCC[k]===2)c=_gc.setHex(0x8d8a84);
 else if(st===1&&OCC[k]===3)c=_gc.setHex(S===3?0xd8d2c8:0xb39066);
 else if(st===1&&OCC[k]===6)c=_gc.setHex(S===3?0xe0e6ea:0x7a9a48);
 else if((h>80&&sl<1.3)||(S===3&&sl<1.25))c=_gc.setHex(0xf2f6f8).multiplyScalar(0.94+noise(x/9,z/9)*0.08);
 else if(sl>1.05||(h>36&&BIO[k]!==3)){c=_gc.setHex(0x7d838c).lerp(_gc2.setHex(0x978e7f),0.5+0.5*Math.sin(h*0.55));if(BW[3][k]>20){const band=Math.sin(h*1.9+noise(x/9,z/9)*3);c.lerp(_gc2.setHex(band>0.3?0xa89a80:band<-0.4?0x6a6660:0x8a8478),0.6).multiplyScalar(0.9+0.2*noise(x/3,z/3))}if(sl<1.4&&h<60)c.lerp(_gc2.setHex(S===2?0x9a8a4a:0x6f8a4a),0.35)}
 else{const g=GRASS[S],f=forestD(x,z),n1=noise(x/14,z/14),n2=noise(x/4.5+30,z/4.5);c=_gc.setHex(n1>0.55?g[0]:n1<0.4?g[2]:g[1]);
  if(st>1&&f>0.5&&S!==3)c.setHex(S===2?0xb0652e:S===0?0x4a9440:0x3f8a3a);else if(f>0.45&&S!==3){c.multiplyScalar(0.78+0.1*n2);c.lerp(_gc2.setHex(S===2?0x8a5a2a:0x5a6a30),0.2*f)}else c.multiplyScalar(0.92+0.12*n2);
  // blend in the other biomes by how strongly each applies here, so colours drift from one to the next
  if(S!==3&&BW[0][k]<250){let wr=c.r*BW[0][k],wg=c.g*BW[0][k],wb=c.b*BW[0][k],wt=BW[0][k];for(let b=1;b<5;b++){const w=BW[b][k];if(!w)continue;const P=BGRASS[b][S===2?1:0],q=_gc2.setHex(n1>0.55?P[0]:n1<0.4?P[2]:P[1]);
    if(b===1)q.lerp(_gc3.setHex(0x4a3c28),smooth(0.5,0.75,n2)*0.7);else if(b===3)q.lerp(_gc3.setHex(0x8c8a82),smooth(0.6,0.72,noise(x/7,z/7))*0.8);else if(b===4)q.lerp(_gc3.setHex(0xa08456),smooth(0.55,0.75,n2)*0.6);const m=0.9+0.14*n2;wr+=q.r*m*w;wg+=q.g*m*w;wb+=q.b*m*w;wt+=w}
   if(wt>0)c.setRGB(wr/wt,wg/wt,wb/wt)}}
 // shore: ground at, under or near water is sand, gravel, or the two blended in patches (rivers lean to gravel, lakes to sand)
 const sh=SH[k];if(sh>0&&!(st===1&&(FARM.has(k)||OCC[k]===2||OCC[k]===3))){const g=noise(x/6+40,z/6-17),mg=clamp((g-0.4)*3.4+(SHR[k]?0.38:-0.12),0,1);
  const q=_gc2.setHex(S===3?0xd9dee2:0xc8b47c).multiplyScalar(0.9+0.2*noise(x/3+9,z/3+2));q.lerp(_gc3.setHex(S===3?0xb4bcc2:0x8f8a80).multiplyScalar(0.8+0.4*hash3(k,7,2)),mg);
  if(BW[1][k]>120)q.lerp(_gc3.setHex(0x6a5c44),0.35);
  if(WT[k]&&h<ws-0.05)q.multiplyScalar(clamp(1+(h-ws)*0.14,0.5,1));c.lerp(q,sh/255)}
 // worn paths: packed sand and gravel, strongest down the middle
 {const pg=PATHG[k];if(pg>0&&!(WT[k]&&h<ws-0.05)){const g=noise(x/4+13,z/4-8),q=_gc2.setHex(S===3?0xd4d8dc:0xc2ac78).multiplyScalar(0.88+0.2*noise(x/2.5+3,z/2.5+5));q.lerp(_gc3.setHex(S===3?0xb0b8be:0x938c80),clamp((g-0.45)*3,0,1));c.lerp(q,Math.min(1,pg/150)*(S===3?0.55:0.95))}}
 return c.multiplyScalar(0.94+0.12*hash3(k,s,3))}
function terrAO(k,h){let n=0;const i=k%GN,j=(k/GN)|0;for(let dj=-2;dj<=2;dj++)for(let di=-2;di<=2;di++){const ii=i+di,jj=j+dj;if(ii<0||jj<0||ii>=GN||jj>=GN)continue;n+=TOCC[jj*GN+ii]?(Math.abs(di)+Math.abs(dj)<=1?1.5:0.6):0}
 let a=1-0.3*Math.min(1,n*0.35);const i3=clamp(i,3,GN-4),j3=clamp(j,3,GN-4),avg=(H[j3*GN+i3-3]+H[j3*GN+i3+3]+H[(j3-3)*GN+i3]+H[(j3+3)*GN+i3])*0.25;a*=1-clamp((avg-h)*0.06,-0.06,0.16);
 if(OCC[k]===1)a*=0.78;return a}
const _wc=new THREE.Color();
function terrainGeo(ch,st){const i0=ch.cx*CC,j0=ch.cz*CC,n=CC/st,pos=new Float32Array(n*n*18+n*144),col=new Float32Array(n*n*18+n*144);let o=0;
 const put=(x,y,z,c)=>{pos[o]=x;pos[o+1]=y;pos[o+2]=z;col[o]=c.r;col[o+1]=c.g;col[o+2]=c.b;o+=3};
 const far=st>1;_wc.setHex(SEASON===3?0x86b8d6:0x3f8fc6);
 // far chunks draw lakes and rivers as a flat water surface baked into the terrain (no separate water plane = no flicker)
 const hv=k=>{const h=H[k];if(!far&&PLF.size){const f=PLF.get(k);if(f!==undefined)return f}return far&&WT[k]&&h<WS[k]-0.05?WS[k]-0.35:h},wet=k=>far&&WT[k]&&H[k]<WS[k]-0.05;
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){const ia=i0+i*st,ja=j0+j*st,ib=ia+st,jb=ja+st,xa=-HALF+ia*GS,xb=-HALF+ib*GS,za=-HALF+ja*GS,zb=-HALF+jb*GS;
  const ka=ja*GN+ia,kb=ja*GN+ib,kc=jb*GN+ia,kd=jb*GN+ib,ha=hv(ka),hb=hv(kb),hc=hv(kc),hd=hv(kd),k=ka;
  const ao=st===1?terrAO(k,(ha+hb+hc+hd)*0.25):1;
  // a triangle that runs from the top of a highland cliff to its foot is not drawn: the rock wall covers that gap
  const cut=(p,q,r,h1,h2,h3)=>!far&&PLIN[p]!==2&&PLIN[q]!==2&&PLIN[r]!==2&&(PLIN[p]+PLIN[q]+PLIN[r])%3!==0&&Math.max(h1,h2,h3)-Math.min(h1,h2,h3)>3.4;
  let c;if(!cut(ka,kb,kc,ha,hb,hc)){c=(far&&wet(ka)+wet(kb)+wet(kc)>=2)?_wc:groundCol(xa+GS*st/3,za+GS*st/3,(ha+hb+hc)/3,Math.max(ha,hb,hc)-Math.min(ha,hb,hc),k,st,0).multiplyScalar(ao);put(xa,ha,za,c);put(xa,hc,zb,c);put(xb,hb,za,c)}
  if(!cut(kb,kc,kd,hb,hc,hd)){c=(far&&wet(kb)+wet(kc)+wet(kd)>=2)?_wc:groundCol(xb-GS*st/3,zb-GS*st/3,(hb+hc+hd)/3,Math.max(hb,hc,hd)-Math.min(hb,hc,hd),k,st,1).multiplyScalar(ao);put(xb,hb,za,c);put(xa,hc,zb,c);put(xb,hd,zb,c)}}
 // skirts hang below every chunk edge so the seam between detail levels never shows a crack
 const sk=far?14:6;_gc2.setHex(0x5e5446);
 const quad=(x1,y1,z1,x2,y2,z2)=>{put(x1,y1,z1,_gc2);put(x1,y1-sk,z1,_gc2);put(x2,y2,z2,_gc2);put(x2,y2,z2,_gc2);put(x1,y1-sk,z1,_gc2);put(x2,y2-sk,z2,_gc2);
  put(x1,y1,z1,_gc2);put(x2,y2,z2,_gc2);put(x1,y1-sk,z1,_gc2);put(x2,y2,z2,_gc2);put(x2,y2-sk,z2,_gc2);put(x1,y1-sk,z1,_gc2)};
 for(let t=0;t<n;t++){for(const[jj,ii0,ii1]of[[j0,i0+t*st,i0+(t+1)*st],[j0+CC,i0+t*st,i0+(t+1)*st]])quad(-HALF+ii0*GS,hv(jj*GN+ii0),-HALF+jj*GS,-HALF+ii1*GS,hv(jj*GN+ii1),-HALF+jj*GS);
  for(const[ii,jj0,jj1]of[[i0,j0+t*st,j0+(t+1)*st],[i0+CC,j0+t*st,j0+(t+1)*st]])quad(-HALF+ii*GS,hv(jj0*GN+ii),-HALF+jj0*GS,-HALF+ii*GS,hv(jj1*GN+ii),-HALF+jj1*GS)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos.subarray(0,o),3));g.setAttribute('color',new THREE.BufferAttribute(col.subarray(0,o),3));g.computeVertexNormals();g.computeBoundingSphere();return g}
// ---- buildings ----
const WALLC=[0x8b5a2b,0x9aa0a6,0xa9a196,0xd8cdb8,0xe9e4d8,0xd2d6dc],ROOFC=[0xd9b35a,0x8a4b2a,0xa0522d,0x7a3a2a,0x4a5568,0x3b3f58];
const BRAD={shop:2.9,bridge:2,dock:1.5,house:3.3,market:2.9,hall:5,tower:2,keep:7.5,fire:1.4,stand:1.9};
const bgeoCache=new Map(),wgeoCache=new Map();
const winMat=new THREE.MeshBasicMaterial({color:0x40505a});
function bGeo(type,tier,stage){const key=type+'|'+tier+'|'+stage;let g=bgeoCache.get(key);if(g)return g;const p=[];const t=Math.min(tier,5),wc=WALLC[t],rc=ROOFC[t];
 const fnd=t===0?0x6b4a2e:0x77726a,trim=t===0?0x5e3f26:0x4a3a2e;
 const scaffold=(W,Hh)=>{for(const[sx,sz]of[[-1,-1],[1,-1],[-1,1],[1,1]])p.push(part(G.box,sx*W/2,Hh/2,sz*W/2,0.18,Hh+0.6,0.18,0xc79a5a));p.push(part(G.box,0,Hh*0.6,W/2,W,0.12,0.12,0xc79a5a),part(G.box,0,Hh*0.6,-W/2,W,0.12,0.12,0xc79a5a),part(G.box,W*0.3,0.5,W/2+0.6,0.8,0.5,0.6,0x9a6b3c),part(G.box,-W*0.3,0.35,W/2+0.5,0.6,0.4,0.6,0x8d9096))};
 const roof=(W,D,y,h,col)=>{p.push(part(G.cone4,0,y+h/2,0,W*0.82,h,D*0.82,col,Math.PI/4),part(G.box,0,y+0.05,0,W+0.5,0.12,D+0.5,trim))};
 if(type==='house'){const W=t>=4?5:4.4,Hh=t>=4?4.6:2.8;p.push(part(G.box,0,0.1,0,W+0.6,0.6,W+0.6,fnd));
  if(stage<4){const f=(stage+1)/4;p.push(part(G.box,0,0.25+Hh*f/2,0,W,Hh*f,W,wc));scaffold(W,Hh)}
  else{p.push(part(G.box,0,0.25+Hh/2,0,W,Hh,W,wc),part(G.box,0,1.15,W/2+0.03,1,1.8,0.1,0x4a2f1a),part(G.box,0,0.25,W/2+0.55,1.4,0.18,0.6,fnd),part(G.box,0.32,1.1,W/2+0.09,0.08,0.08,0.06,0xe9c34a));
   for(const s of[-1,1])p.push(part(G.box,s*(W/2+0.06),1.5,0,0.06,0.95,1.05,trim),part(G.box,s*(W/2+0.2),1.0,0,0.3,0.18,1.0,0x7a5230),part(G.box,s*(W/2+0.28),1.13,-0.25,0.16,0.14,0.16,0xf06fb0),part(G.box,s*(W/2+0.28),1.13,0.25,0.16,0.14,0.16,0xf4e04a));
   for(const[sx,sz]of[[-1,-1],[1,-1],[-1,1],[1,1]])p.push(part(G.box,sx*W/2,0.25+Hh/2,sz*W/2,0.22,Hh,0.22,t===0?0x6e4522:trim));
   if(t>=4)p.push(part(G.box,0,2.75,0,W+0.08,0.16,W+0.08,trim),part(G.box,W*0.25,3.4,W/2+0.04,1,0.9,0.06,trim),part(G.box,-W*0.25,3.4,W/2+0.04,1,0.9,0.06,trim));
   if(t===0)for(let y=0.6;y<Hh;y+=0.55)p.push(part(G.box,0,y,W/2+0.02,W,0.08,0.06,0x6e4522),part(G.box,0,y,-W/2-0.02,W,0.08,0.06,0x6e4522));
   roof(W,W,0.25+Hh,2.3,rc);if(t>=1)p.push(part(G.box,W*0.25,Hh+1.6,-W*0.2,0.6,1.9,0.6,0x77726a),part(G.box,W*0.25,Hh+2.6,-W*0.2,0.72,0.12,0.72,0x5d5a55))}}
 else if(type==='market'){p.push(part(G.box,0,0.5,0.9,4,1,1.3,0x8b5a2b),part(G.box,0,1.05,0.9,4.1,0.1,1.4,0xa8743f));
  for(const[sx,sz]of[[-1,-1],[1,-1],[-1,1],[1,1]])p.push(part(G.cyl5,sx*2,1.4,sz*1.3,0.1,2.8,0.1,0x6b4a2e));
  for(let i=0;i<6;i++)p.push(part(G.box,-2.15+i*0.86+0.43,2.75,0.1,0.86,0.12,3.2,i%2?0xf2f2f4:0x9b6bff,0,0.18));
  const cr=[0xf08a2a,0x5cbf43,0xd83a3a,0xe8c040];for(let i=0;i<4;i++){p.push(part(G.box,-1.5+i,1.25,0.9,0.7,0.3,0.6,0x7a5230),part(G.ico,-1.5+i,1.45,0.9,0.28,0.14,0.22,cr[i]))}
  p.push(part(G.box,1.6,0.4,-0.6,0.8,0.8,0.8,0x8b5a2b),part(G.box,0.7,0.35,-0.9,0.7,0.7,0.7,0x7a5230),part(G.cyl6,-1.6,0.45,-0.7,0.4,0.9,0.4,0x6b4a2e))}
 else if(type==='stand'){p.push(part(G.box,0,0.5,0.6,3,1,1.1,0x9a6b3c),part(G.box,0,1.05,0.6,3.1,0.1,1.2,0xb07a44));
  for(const sx of[-1.45,1.45])for(const sz of[-0.4,0.9])p.push(part(G.cyl5,sx,1.35,sz,0.08,2.7,0.08,0x6b4a2e));
  for(let i=0;i<5;i++)p.push(part(G.box,-1.5+i*0.75+0.375,2.62,0.25,0.75,0.1,2,i%2?0x9b6bff:0xf2f2f4,0,0.2));
  p.push(part(G.box,0,3.1,-0.4,1.8,0.6,0.08,0x2a2a33),part(G.box,0,3.1,-0.36,1.5,0.35,0.06,0xa77bff),part(G.cyl6,1.2,0.35,-0.3,0.35,0.7,0.35,0x8a6a3a),part(G.cyl6,1.2,0.68,-0.3,0.3,0.05,0.3,0x5aa0d8));
  for(let i=0;i<3;i++){p.push(part(G.box,-0.9+i*0.9,1.2,0.6,0.7,0.25,0.6,0x6b4a2e),part(G.box,-0.9+i*0.9,1.36,0.6,0.5,0.1,0.18,0x5aa0d8),part(G.cone4,-0.6+i*0.9,1.36,0.6,0.08,0.14,0.08,0x5aa0d8,0,0,Math.PI/2))}}
 else if(type==='hall'){const Hh=4;p.push(part(G.box,0,0.1,0,8.4,0.6,7,fnd));
  if(stage<4){const f=(stage+1)/4;p.push(part(G.box,0,0.25+Hh*f/2,0,7.6,Hh*f,6.2,wc));scaffold(7.6,Hh)}
  else{p.push(part(G.box,0,0.25+Hh/2,0,7.6,Hh,6.2,wc),part(G.box,0,1.4,3.12,1.8,2.4,0.1,0x4a2f1a),part(G.box,0,0.3,3.8,3,0.3,1.4,fnd));
   for(const[sx,sz]of[[-1,-1],[1,-1],[-1,1],[1,1]])p.push(part(G.box,sx*3.8,0.25+Hh/2,sz*3.1,0.3,Hh,0.3,trim));
   for(const s of[-1,1])p.push(part(G.cyl6,s*1.3,1.5,3.6,0.18,2.6,0.18,0xe8e4da));
   roof(7.6,6.2,0.25+Hh,2.8,rc);p.push(part(G.cyl5,3.4,4.5,3.2,0.08,9,0.08,0xdddddd),part(G.box,4.25,8.3,3.2,1.6,1,0.05,0x9b6bff),part(G.box,0,Hh+1.2,3.15,1.2,1.2,0.1,0xe9c34a))}}
 else if(type==='tower'){if(stage<4){scaffold(2.6,5)}else{const lc=t>=1?0x8d9096:0x6b4a2e;for(const[sx,sz]of[[-1,-1],[1,-1],[-1,1],[1,1]])p.push(part(G.box,sx*1.2,3,sz*1.2,0.3,6,0.3,lc));
  p.push(part(G.box,0,2.2,0,2.6,0.12,0.12,lc,0,0,0.9),part(G.box,0,2.2,0,0.12,0.12,2.6,lc,0,0.9),part(G.box,0,6,0,3.2,0.3,3.2,0x7a5230));for(const s of[-1,1])p.push(part(G.box,s*1.55,6.5,0,0.12,0.7,3.2,0x6b4a2e),part(G.box,0,6.5,s*1.55,3.2,0.7,0.12,0x6b4a2e));p.push(part(G.cone4,0,8,0,2.4,1.8,2.4,rc,Math.PI/4),part(G.box,0,6.8,0,0.3,0.4,0.3,0xffb14a))}}
 else if(type==='keep'){if(stage<4){p.push(part(G.box,0,0.3,0,14,0.6,14,0x77726a));scaffold(11,7*(stage+1)/4)}else{p.push(part(G.box,0,3.5,0,11,7,11,0xb9bcc0),part(G.box,0,1.6,5.52,2.4,3.2,0.1,0x2a2a30));
  for(const[sx,sz]of[[-1,-1],[1,-1],[-1,1],[1,1]])p.push(part(G.cyl8,sx*5.5,5,sz*5.5,1.7,10,1.7,0xa9adb2),part(G.cone6,sx*5.5,11.4,sz*5.5,2.2,3,2.2,0x3b3f58));
  for(let i=-2;i<=2;i++)for(const s of[-1,1])p.push(part(G.box,i*2.2,7.4,s*5.5,0.9,0.8,0.5,0xb9bcc0),part(G.box,s*5.5,7.4,i*2.2,0.5,0.8,0.9,0xb9bcc0));p.push(part(G.cyl5,0,10,0,0.1,6,0.1,0xdddddd),part(G.box,1,12.3,0,2,1.2,0.05,0x9b6bff))}}
 else if(type==='fire'){for(let i=0;i<8;i++){const a=i/8*TAU;p.push(part(G.dode,Math.cos(a)*1,0.15,Math.sin(a)*1,0.32,0.26,0.32,0x8d9096,a))}p.push(part(G.box,0,0.18,0,1.4,0.22,0.24,0x5e3f26,0.5),part(G.box,0,0.24,0,1.4,0.22,0.24,0x5e3f26,-0.6),part(G.box,0,0.3,0,1.3,0.2,0.22,0x4e3320,1.6));
  for(let i=0;i<4;i++){const a=i/4*TAU+0.4;p.push(part(G.box,Math.cos(a)*2.6,0.35,Math.sin(a)*2.6,1.4,0.35,0.4,0x7a5230,-a+Math.PI/2))}}
 g=aoY(merge(p),0.1,1.6,type==='fire'?1:0.72);bgeoCache.set(key,g);return g}
function winGeo(type,tier){const key=type+tier;let g=wgeoCache.get(key);if(g)return g;const p=[],t=Math.min(tier,5);
 if(type==='house'){const W=t>=4?5:4.4;for(const s of[-1,1])p.push(part(G.box,s*(W/2+0.04),1.5,0,0.04,0.75,0.85));if(t>=4)p.push(part(G.box,W*0.25,3.4,W/2+0.06,0.8,0.7,0.04),part(G.box,-W*0.25,3.4,W/2+0.06,0.8,0.7,0.04))}
 else if(type==='hall')for(const s of[-2.4,2.4])p.push(part(G.box,s,2.2,3.14,1,1,0.04));
 g=p.length?merge(p,false):null;wgeoCache.set(key,g);return g}
// fire: several tongues of flame that lick, sway and flicker on their own rhythm, white-yellow at the base through orange to red tips
const flameU={uT:{value:0}};
const flameMat=new THREE.ShaderMaterial({uniforms:flameU,transparent:true,depthWrite:false,side:THREE.DoubleSide,
 vertexShader:`uniform float uT;attribute float aS;varying float vH;varying float vF;
void main(){vec3 p=position;float h=clamp(p.y/1.2,0.0,1.0);float ph=modelMatrix[3].x*1.7+modelMatrix[3].z*2.3+aS*2.4;float t=uT;
 float fl=0.82+0.18*sin(t*11.0+ph)+0.1*sin(t*23.0+ph*1.7);p.y*=fl*(1.0+0.14*sin(t*6.3+aS*5.0+ph));
 float sw=h*h;p.x+=(sin(t*7.0+h*6.0+ph)*0.16+sin(t*13.0+h*11.0+ph*2.0)*0.07)*sw;p.z+=(cos(t*8.3+h*5.0+ph*1.3)*0.16+sin(t*17.0+h*9.0+ph)*0.06)*sw;
 p.xz*=1.0-0.25*h*(0.5+0.5*sin(t*9.0+ph));vH=h;vF=fl;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.0);}`,
 fragmentShader:`varying float vH;varying float vF;
void main(){vec3 c=mix(vec3(1.0,0.96,0.7),vec3(1.0,0.66,0.16),smoothstep(0.0,0.4,vH));c=mix(c,vec3(0.95,0.28,0.06),smoothstep(0.45,0.95,vH));float a=(1.0-smoothstep(0.62,1.0,vH))*0.95;gl_FragColor=vec4(c*(0.9+0.2*vF),a);}`});
const flameG=(()=>{const gs=[],S=[];for(const[x,z,r,h,s]of[[0,0,0.42,1.2,0],[0.16,0.1,0.26,0.85,1],[-0.14,-0.08,0.24,0.95,2],[0.02,-0.17,0.2,0.7,3],[-0.06,0.15,0.18,0.62,4],[0,0,0.2,0.75,5]]){const g=new THREE.ConeGeometry(r,h,7,6,true).toNonIndexed();g.translate(x,h/2,z);gs.push(g);S.push(s)}
 let n=0;for(const g of gs)n+=g.attributes.position.count;const pos=new Float32Array(n*3),as=new Float32Array(n);let o=0;gs.forEach((g,i)=>{pos.set(g.attributes.position.array,o*3);as.fill(S[i],o,o+g.attributes.position.count);o+=g.attributes.position.count});
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('aS',new THREE.BufferAttribute(as,1));return g})();
const xGeoCache=new Map();function xGeo(b,stage){const key=b.type+'|'+(b.kind||'')+'|'+(b.len||0)+'|'+stage;let g=xGeoCache.get(key);if(!g){g=b.type==='shop'?shopGeo(b.kind,stage):b.type==='bridge'?bridgeGeo(b.len,stage,b.kind==='rav'):dockGeo(b.len,stage);xGeoCache.set(key,g)}return g}
function buildingObj(b){const stage=b.prog>=1?4:Math.min(3,Math.floor(b.prog*4));const X=b.type==='shop'||b.type==='bridge'||b.type==='dock';const m=new THREE.Mesh(X?xGeo(b,stage):bGeo(b.type,b.tier,stage),MV);if(X){m.position.set(b.x,b.type==='shop'?b.y-0.05:b.y,b.z);m.rotation.y=b.ry;m.castShadow=true;m.receiveShadow=true;return m}m.position.set(b.x,b.y-0.05,b.z);m.rotation.y=b.ry;m.castShadow=true;m.receiveShadow=true;
 if(b.type==='fire'){const f=new THREE.Mesh(flameG,flameMat);f.name='flame';m.add(f)}
 if(stage===4){const wg=winGeo(b.type,b.tier);if(wg)m.add(new THREE.Mesh(wg,winMat))}return m}

// ---- chunk build / unload ----
function crops3(ch,stalks,fruits){for(const k of ch.farms){const pl=FARM.get(k);if(!pl||!pl.crop)continue;const C=CROPS[pl.crop],x=cellX(k),z=cellZ(k),y=getH(x,z),g=pl.g,ripe=g>=1;
 const sc=0.25+0.85*Math.min(g,1);const col=ripe?C.ripe:C.col;
 if(pl.crop==='wheat'){for(const[a,b]of[[-0.45,-0.45],[0.45,-0.4],[-0.4,0.45],[0.4,0.45],[0,0]])stalks.push([x+a,y,z+b,0.55*sc,1.35*sc,col])}
 else{stalks.push([x-0.35,y,z,0.9*sc,0.7*sc,col],[x+0.4,y,z+0.2,0.8*sc,0.6*sc,col],[x,y,z-0.45,0.7*sc,0.55*sc,col]);if(C.fruit&&g>0.55){const fs=pl.crop==='pumpkin'?1.6*g:0.6;fruits.push([x,y,z-0.3,fs,fs,C.fruit])}}}}
function instMesh(geo,list,fn,mat){const m=new THREE.InstancedMesh(geo,mat||MI,list.length);m.frustumCulled=false;m.receiveShadow=true;list.forEach((o,i)=>{fn(o,i,m)});m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true;return m}
// ---- foliage ----
// Every chunk has a fixed set of candidate spots. Each spot decides what grows there from its biome, and is far more likely to
// be used when it is close to a tree, so undergrowth is thick around trunks and thins out into the open between them.
// Each plant keeps its spot number, so ones the player breaks stay gone until the next season.
// per biome: [kind, share of spots, chance in the open, extra chance beside a tree]
const DECB=[[['tuft',.36,.3,.55],['fern',.16,.02,.95],['tall',.1,.18,.5],['flower',.1,.3,.2],['bush',.1,.2,.55],['mush',.08,0,.8],['log',.03,.25,.5],['pebble',.07,.45,0]],
 [['reed',.3,.5,.3],['fern',.2,.15,.75],['mush',.14,.15,.75],['tall',.16,.4,.3],['log',.06,.45,.3],['bush',.08,.15,.5],['tuft',.06,.4,.3]],
 [['fern',.28,.15,.85],['tall',.24,.4,.55],['flower',.15,.45,.35],['bush',.12,.15,.75],['mush',.08,.05,.85],['tuft',.11,.45,.3],['log',.02,.3,.5]],
 [['tuft',.34,.4,.3],['flower',.24,.45,.2],['pebble',.24,.7,0],['bush',.1,.12,.5],['tall',.06,.2,.3],['log',.02,.3,.4]],
 [['tall',.3,.45,.25],['bush',.2,.28,.45],['pebble',.2,.5,0],['tuft',.2,.4,.2],['log',.04,.3,.3],['flower',.06,.3,.2]]];
const DECC={tuft:[null,[0x6a7a3c,0x5c6c34,0x78884a],[0x45b090,0x3aa282,0x55c0a0],[0xa4b27e,0x94a270,0xb0bc8a],[0xcdb86c,0xbea85c,0xd8c47c]],
 fern:[0x3c7a34,0x3a6a34,0x2f8a72,0x5a7a4a,0x8a8a44],bush:[[0x3f8a3a,0x4f9a40],[0x3a5a32,0x46683a],[0x2f8a7a,0x3a9a88],[0x4a6a4a,0x567858],[0x9a8a4a,0xa89a58]],
 flower:[[0xf06fb0,0xf4e04a,0xffffff,0xa77bff,0xff8a5a],[0xf4f0d0,0xc8e06a,0xffffff,0xd0a0ff,0xf4f0d0],[0x6ab8ff,0x9a8aff,0xffffff,0x5ae0e0,0xc0a0ff],[0xb070d0,0xc88ae0,0xf0e8ff,0xa060c0,0xe0a0d0],[0xf4c84a,0xf0a03a,0xf4e8a0,0xe07a3a,0xf4c84a]],
 mush:[[0xd83a3a,0xc8a070],[0x7ae0b0,0x8a6a9a],[0x6ab0e8,0xe8e0f0],[0xc8a070,0xc8a070],[0xc8a070,0xb08a5a]],reed:[0x5f9a3a,0x58803a,0x5f9a3a,0x5f9a3a,0x5f9a3a]};
function decorFor(ch){const rnd=RNG(ch.id*31+7),S=SEASON,D={tuft:[],flower:[],bush:[],berry:[],fern:[],mush:[],log:[],pebble:[],reed:[],lily:[],lilyF:[],crag:[]},cut=ch.cut;
 const free=(x,z)=>{const k=cellK(x,z);return!(OCC[k]||FARM.has(k)||TOCC[k]>1)};const tr=ch.trees.filter(t=>t.alive||t.stump>0);
 for(let i=0;i<560;i++){const x=ch.x0+rnd()*CS,z=ch.z0+rnd()*CS,ra=rnd(),rb=rnd(),rc=rnd();if(cut&&cut.has(i))continue;const h=getH(x,z),ws=wsAt(x,z),rel=h-ws,b=bioPick(vK(x,z),(ra*7919+rb*104729)%1);
  if(rel<0.9&&(rel<0.4||waterType(x,z)||b!==1)){if(SEA[vK(x,z)]||(ws<0.01&&Math.hypot(x,z)>coastR(x,z)-16))continue;if(rel>-0.35&&rel<0.7&&ra<(b===1?0.7:0.35)&&free(x,z))D.reed.push([x,Math.max(h,ws-0.3),z,ra,i,DECC.reed[b]]);else if(rel<-0.3&&rel>-2.4&&ra<(b===1?0.4:0.2)&&waterType(x,z)===1)D.lily.push([x,ws+0.07,z,ra,i]);continue}
  if((h>34&&b!==3)||!free(x,z)||PLB[vK(x,z)]||PATHG[vK(x,z)]>70)continue;const sl=slopeAt(x,z);if(sl>2.2){if(ra<0.2)D.pebble.push([x,h,z,ra,i]);continue}
  let dn=9;for(const t of tr){const dx=t.x-x,dz=t.z-z;if(dx>4||dx<-4||dz>4||dz<-4)continue;const d=Math.hypot(dx,dz);if(d<dn)dn=d}const prox=dn<0.7?0:Math.exp(-(dn-0.7)/1.9);
  let kind=null,acc=0;for(const e of DECB[b]){acc+=e[1];if(rb<acc){if(rc<e[2]+e[3]*prox)kind=e[0];break}}if(!kind)continue;
  if(S===3&&(kind==='tuft'||kind==='tall'||kind==='fern'||kind==='flower'))continue;
  if(kind==='tuft'){const g=b?DECC.tuft[b]:GRASS[S];D.tuft.push([x,h,z,ra,i,(S===2&&b?BGRASS[b][1]:g)[Math.floor(ra*3)],0.7+ra*0.9])}
  else if(kind==='tall'){const g=b?DECC.tuft[b]:GRASS[S];D.tuft.push([x,h,z,ra,i,(S===2&&b?BGRASS[b][1]:g)[Math.floor(ra*3)],1.7+ra*0.9,1])}
  else if(kind==='flower'){if(S===0||(S===1&&ra<0.7)||(S===2&&ra<0.2))D.flower.push([x,h,z,ra,i,DECC.flower[b][Math.floor(ra*5)]])}
  else if(kind==='bush'){D.bush.push([x,h,z,ra,i,S===3?0xc8d4cf:S===2&&b!==2?(ra<0.5?0xb0652e:0x8a7a2e):DECC.bush[b][ra<0.5?0:1]]);if(S===1&&ra<0.5&&b!==4)D.berry.push([x,h,z,ra,i])}
  else if(kind==='fern')D.fern.push([x,h,z,ra,i,S===2&&b!==2?0xa06a2a:DECC.fern[b]]);
  else if(kind==='mush'){if(b||S===2||ra<0.3)D.mush.push([x,h,z,ra,i,DECC.mush[b][ra<0.5?0:1]])}
  else if(kind==='log')D.log.push([x,h,z,ra,i]);
  else if(kind==='reed')D.reed.push([x,h,z,ra,i,S===3?0xb8b0a0:DECC.reed[b]]);
  else D.pebble.push([x,h,z,ra,i])}
 for(const o of D.lily)if(o[3]<0.35)D.lilyF.push(o);return D}
function buildNear(ch){const grp=new THREE.Group();grp.userData.gates=[];const tm=new THREE.Mesh(terrainGeo(ch,1),MT);tm.userData.own=1;tm.receiveShadow=true;grp.add(tm);
 const hiC=(ch._d||0)<CROWN_R;ch._hi=hiC;const L=[],stumps=[];for(const t of ch.trees){if(t.alive){t.lf=leafAmt(t);const key=t.t*NV+treeVar(t);(L[key]=L[key]||[]).push(t)}else if(t.stump>0)stumps.push(t)}
 const tpos=(t,i,m)=>{const s=t.s*(0.25+0.75*t.g);setM(t.x,getH(t.x,t.z)-0.1,t.z,s,s*treeTall(t),s,t.ry);m.setMatrixAt(i,_m)};
 for(let key=0;key<L.length;key++){const l=L[key];if(!l)continue;const ty=Math.floor(key/NV),V=TG[ty][key%NV];
  grp.add(instMesh(V[0],l,(t,i,m)=>{tpos(t,i,m);m.setColorAt(i,_c.setHex(TRUNKC[ty]).multiplyScalar(0.9+hash3(t.x,t.z,9)*0.2))}));
  // full canopy, then a thinner one as the leaves drop, then bare branches
  const full=l.filter(t=>t.lf>0.6),thin=l.filter(t=>t.lf<=0.6&&t.lf>0.14);
  // each canopy exists twice: detailed leaf clusters for nearby chunks and a plain one further out (switched by distance in updateChunks)
  for(const d of[0,2]){const cm=(g,l)=>{const im=instMesh(g,l,(t,i,m)=>{tpos(t,i,m);m.setColorAt(i,crownCol(t))},MF);im.userData.cr=d?2:1;im.visible=!d===hiC;grp.add(im)};
   if(full.length)cm(V[1+d],full);if(thin.length)cm(V[2+d],thin)}}
 if(stumps.length)grp.add(instMesh(stumpG,stumps,(t,i,m)=>{setM(t.x,getH(t.x,t.z)-0.1,t.z,t.s,t.s,t.s,t.ry);m.setMatrixAt(i,_m);m.setColorAt(i,_c.setHex(0x7a5532))}));
 const rk=ch.rocks.filter(r=>r.alive);if(rk.length)grp.add(instMesh(rockG,rk,(r,i,m)=>{setM(r.x,getH(r.x,r.z)-0.2,r.z,r.s,r.s,r.s,r.ry);m.setMatrixAt(i,_m);m.setColorAt(i,_c.setHex(ROCKC[r.kind]).multiplyScalar(0.92+hash3(r.x*7,r.z*7,2)*0.16))}));
 const D=decorFor(ch),S=SEASON,gc=GRASS[S];ch.decor=D;
 const add=(geo,list,fn,mat)=>{if(list.length)grp.add(instMesh(geo,list,fn,mat))};
 add(tuftG,D.tuft,(o,i,m)=>{const s=o[6];setM(o[0],o[1]-0.05,o[2],o[7]?s*0.75:s,s,o[7]?s*0.75:s,o[3]*6);m.setMatrixAt(i,_m);m.setColorAt(i,_c.setHex(o[5]).multiplyScalar(0.85+o[3]*0.3))},MG);
 add(flowerG,D.flower,(o,i,m)=>{setM(o[0],o[1],o[2],1,1,1,0);m.setMatrixAt(i,_m);m.setColorAt(i,_c.setHex(o[5]))},MG);
 add(bushG,D.bush,(o,i,m)=>{const s=0.7+o[3]*0.7;setM(o[0],o[1]-0.1,o[2],s,s,s,o[3]*6);m.setMatrixAt(i,_m);m.setColorAt(i,_c.setHex(o[5]))});
 add(berryG,D.berry,(o,i,m)=>{const s=0.7+o[3]*0.7;setM(o[0],o[1]-0.1,o[2],s,s,s,o[3]*6);m.setMatrixAt(i,_m);m.setColorAt(i,_c.setHex(o[3]<0.25?0xd83a3a:0x5a6ad8))});
 add(fernG,D.fern,(o,i,m)=>{const s=0.8+o[3]*0.6;setM(o[0],o[1],o[2],s,s,s,o[3]*6);m.setMatrixAt(i,_m);m.setColorAt(i,_c.setHex(o[5]))},MG);
 add(mushG,D.mush,(o,i,m)=>{const s=0.8+o[3]*1.2;setM(o[0],o[1],o[2],s,s,s,0);m.setMatrixAt(i,_m);m.setColorAt(i,_c.setHex(o[5]))});
 add(logG,D.log,(o,i,m)=>{setM(o[0],o[1]-0.12,o[2],1,1,1,o[3]*6);m.setMatrixAt(i,_m);m.setColorAt(i,_c.setHex(S===3?0x9a9088:0x6b4a2e))});
 add(pebbleG,D.pebble,(o,i,m)=>{const s=0.8+o[3]*1.6;setM(o[0],o[1],o[2],s,s,s,o[3]*6);m.setMatrixAt(i,_m);m.setColorAt(i,_c.setHex(0x8d9096).multiplyScalar(0.8+o[3]*0.3))});
 add(cragG,D.crag,(o,i,m)=>{const s=1+o[5]*1.6;setM(o[0],o[1]-0.5*s,o[2],s*(0.8+o[3]*0.6),s*(0.7+o[5]*0.7),s,o[3]*12);m.setMatrixAt(i,_m);const band=Math.sin(o[1]*1.9);m.setColorAt(i,_c.setHex(band>0.3?0xa89a80:band<-0.4?0x6e6a64:0x8a8478).multiplyScalar(0.85+o[5]*0.3))});
 add(reedG,D.reed,(o,i,m)=>{const s=0.8+o[3]*0.5;setM(o[0],o[1],o[2],s,s,s,o[3]*6);m.setMatrixAt(i,_m);m.setColorAt(i,_c.setHex(S===2?0xb09a4a:o[5]))},MG);
 if(S!==3){add(lilyG,D.lily,(o,i,m)=>{const s=0.7+o[3]*0.8;setM(o[0],o[1],o[2],s,1,s,o[3]*6);m.setMatrixAt(i,_m);m.setColorAt(i,_c.setHex(0x4f9a3a))});add(lilyFlowerG,D.lilyF,(o,i,m)=>{setM(o[0]+0.1,o[1],o[2],1,1,1,0);m.setMatrixAt(i,_m);m.setColorAt(i,_c.setHex(0xf3a9cc))})}
 const st=[],fr=[];crops3(ch,st,fr);
 add(stalkG,st,(o,i,m)=>{setM(o[0],o[1]-0.05,o[2],o[3],o[4],o[3],i);m.setMatrixAt(i,_m);m.setColorAt(i,_c.setHex(o[5]))},MG);
 add(fruitG,fr,(o,i,m)=>{setM(o[0],o[1]-0.1,o[2],o[3],o[4],o[3],i);m.setMatrixAt(i,_m);m.setColorAt(i,_c.setHex(o[5]))});
 // fences and gates
 const posts=[],rails=[];const fb=k=>{const f=FENCE.get(k);return f&&f.built&&!f.gate};
 for(const k of ch.fences){const f=FENCE.get(k);if(!f||!f.built)continue;const x=cellX(k),z=cellZ(k),y=getH(x,z);
  if(f.gate){const alongX=FENCE.has(k-1)||FENCE.has(k+1);const g=new THREE.Mesh(gateFrameG,MV);g.position.set(x,y-0.05,z);g.rotation.y=alongX?0:Math.PI/2;g.castShadow=true;
   const piv=new THREE.Group();piv.position.set(-0.9,0,0);const pn=new THREE.Mesh(gatePanelG,MV);pn.castShadow=true;piv.add(pn);g.add(piv);grp.add(g);grp.userData.gates.push({piv,x,z,o:0});continue}
  posts.push([x,y,z]);if(fb(k+1))rails.push([x+1,(y+getH(x+2,z))/2,z,0]);if(fb(k+GN))rails.push([x,(y+getH(x,z+2))/2,z+1,Math.PI/2])}
 add(postG,posts,(o,i,m)=>{setM(o[0],o[1]-0.05,o[2],1,1,1,0);m.setMatrixAt(i,_m);m.setColorAt(i,_c.setHex(SEASON===3?0xd8d8d8:0xffffff))});
 add(railG,rails,(o,i,m)=>{setM(o[0],o[1]-0.05,o[2],1,1,1,o[3]);m.setMatrixAt(i,_m);m.setColorAt(i,_c.setHex(0xffffff))});
 for(const b of ch.builds)grp.add(buildingObj(b));
 // the village's fixed pieces are welded into one mesh per chunk (hundreds of separate objects would be slow); doors and anything the player built stay separate
 {const st=[];for(const p of ch.pieces||[]){if(p.d&&p.d.vil&&!PIECES[p.t].door)st.push(p);else grp.add(pieceObj(p))}if(st.length)villageBatch(ch,st,grp)}
 ch._sh=null;world.add(grp);ch.near=grp}
const _niGeo={};
function villageBatch(ch,st,grp){if(!ch._vb||ch._vbn!==st.length){let n=0;const gs=st.map(p=>{let g=_niGeo[p.t];if(!g){g=pieceGeo(p.t);if(g.index)g=g.toNonIndexed();if(!g.attributes.normal)g.computeVertexNormals();_niGeo[p.t]=g}n+=g.attributes.position.count;return g});
  const pos=new Float32Array(n*3),nor=new Float32Array(n*3),col=new Float32Array(n*3);let o=0;
  st.forEach((p,i)=>{const g=gs[i],P=g.attributes.position.array,N=g.attributes.normal.array,C=g.attributes.color.array,cs=Math.cos(p.ry),sn=Math.sin(p.ry),m=P.length;
   const tn=p.d&&p.d.tint,tr=tn?tn[0]:1,tg=tn?tn[1]:1,tb=tn?tn[2]:1;
   for(let k=0;k<m;k+=3){const x=P[k],y=P[k+1],z=P[k+2];pos[o+k]=p.x+x*cs+z*sn;pos[o+k+1]=p.y+y;pos[o+k+2]=p.z-x*sn+z*cs;const a=N[k],b=N[k+2];nor[o+k]=a*cs+b*sn;nor[o+k+1]=N[k+1];nor[o+k+2]=-a*sn+b*cs;col[o+k]=Math.min(1,C[k]*tr);col[o+k+1]=Math.min(1,C[k+1]*tg);col[o+k+2]=Math.min(1,C[k+2]*tb)}o+=m});
  const bg=new THREE.BufferGeometry();bg.setAttribute('position',new THREE.BufferAttribute(pos,3));bg.setAttribute('normal',new THREE.BufferAttribute(nor,3));bg.setAttribute('color',new THREE.BufferAttribute(col,3));bg.computeBoundingSphere();if(ch._vb)ch._vb.dispose();ch._vb=bg;ch._vbn=st.length}
 const m=new THREE.Mesh(ch._vb,MP);m.castShadow=true;m.receiveShadow=true;m.userData.keepGeo=true;grp.add(m);
 for(const p of st){const P=PIECES[p.t];if(P.flame){const f=new THREE.Mesh(flameG,flameMat);const cs=Math.cos(p.ry),sn=Math.sin(p.ry);f.position.set(p.x+P.flame[0]*cs+P.flame[2]*sn,p.y+P.flame[1],p.z-P.flame[0]*sn+P.flame[2]*cs);f.scale.setScalar(P.flame[3]);grp.add(f)}}}
// ---- distant trees: flat cut-outs that always turn to face you, so far forests cost almost nothing to draw ----
const BSZ=[[5.4,6.2],[4.6,8.6],[3.2,7.2],[6.6,6.2],[6.4,6],[4,11.4],[3.6,4.4],[5.8,3.9],[5.6,7],[4,9.6],[3.6,6.4],[7.6,8],[3,13.4],[3.6,3.8],[4.2,8.6],[4.6,4.2]];
const billTex=(()=>{const CW=64,CH=128,cv2=document.createElement('canvas');cv2.width=CW*8;cv2.height=CH*2;const x=cv2.getContext('2d');
 const blob=(cx,cy,rx,ry)=>{const g=x.createLinearGradient(0,cy-ry,0,cy+ry);g.addColorStop(0,'#ffffff');g.addColorStop(0.5,'#f0f0f0');g.addColorStop(1,'#b4b4b4');x.fillStyle=g;x.beginPath();x.ellipse(cx,cy,rx,ry,0,0,7);x.fill()};
 const tri=(cx,y0,y1,w)=>{const g=x.createLinearGradient(0,y0,0,y1);g.addColorStop(0,'#ffffff');g.addColorStop(1,'#b0b0b0');x.fillStyle=g;x.beginPath();x.moveTo(cx,y0);x.lineTo(cx+w,y1);x.lineTo(cx-w,y1);x.fill()};
 const trunk=(cx,y0,w,lean)=>{x.fillStyle='#8a7a6a';x.beginPath();x.moveTo(cx-w,CH);x.lineTo(cx+w,CH);x.lineTo(cx+w*0.5+(lean||0),y0);x.lineTo(cx-w*0.5+(lean||0),y0);x.fill()};
 const twig=(x0,y0,x1,y1,w)=>{x.strokeStyle='#8a8078';x.lineWidth=w;x.lineCap='round';x.beginPath();x.moveTo(x0,y0);x.lineTo(x1,y1);x.stroke()};
 for(let t=0;t<8;t++){x.save();x.translate(t*CW,0);const c=CW/2;
  if(t===0){trunk(c,60,5);blob(c,44,26,22);blob(c-14,58,16,13);blob(c+15,56,16,13);blob(c,24,16,14)}
  else if(t===1){trunk(c,90,4);tri(c,4,50,15);tri(c,30,80,22);tri(c,58,108,28)}
  else if(t===2){trunk(c,50,3);blob(c,34,15,24);blob(c-8,58,10,12);blob(c+9,52,10,12)}
  else if(t===3){trunk(c,70,7);blob(c,46,30,24);blob(c-18,62,14,12);blob(c+18,60,14,12)}
  else if(t===4){trunk(c,60,7);blob(c,44,30,13);blob(c-14,56,16,9);blob(c+14,56,16,9);x.fillStyle='#9a9a9a';for(let i=0;i<8;i++)x.fillRect(6+i*7,52+(i%3)*4,2,22+(i%2)*10)}
  else if(t===5){trunk(c,60,3);tri(c,2,40,10);tri(c,22,64,14);tri(c,44,86,17)}
  else if(t===6){trunk(c,84,5,10);tri(c+12,38,74,14);tri(c+10,62,104,20)}
  else{trunk(c,64,4);twig(c,84,c-16,56,3);twig(c,84,c+16,56,3);blob(c,52,30,9);blob(c+6,42,18,7)}
  x.restore();
  // bare winter shape on the second row
  x.save();x.translate(t*CW,CH);const tall=t===2?44:t===7?70:56;x.fillStyle='#b0a8a0';x.beginPath();x.moveTo(c-5,CH);x.lineTo(c+5,CH);x.lineTo(c+2,tall);x.lineTo(c-2,tall);x.fill();
  for(let i=0;i<7;i++){const y=CH-22-i*(CH-tall-10)/7,s=i%2?1:-1,l=22-i*2;twig(c,y,c+s*l,y-l*0.8,3-i*0.25);twig(c+s*l*0.6,y-l*0.48,c+s*l*0.5,y-l*1.1,1.5)}twig(c,tall+4,c,tall-18,2);x.restore()}
 const tex=new THREE.CanvasTexture(cv2);tex.magFilter=THREE.NearestFilter;tex.minFilter=THREE.LinearFilter;tex.generateMipmaps=false;return tex})();
const billMat=new THREE.MeshBasicMaterial({map:billTex,vertexColors:true,alphaTest:0.3,side:THREE.DoubleSide});
billMat.onBeforeCompile=sh=>{sh.vertexShader='attribute vec2 aO;\n'+sh.vertexShader.replace('#include <begin_vertex>','vec3 toCam=cameraPosition-(modelMatrix*vec4(position,1.0)).xyz;vec3 rgt=normalize(vec3(toCam.z,0.0,-toCam.x)+vec3(1e-5,0.0,0.0));vec3 transformed=position+rgt*aO.x+vec3(0.0,aO.y,0.0);')};
billMat.customProgramCacheKey=()=>'tree-bill';
// ---- cliff faces ----
// A sheer rock wall wraps each highland, modelled on jointed grey stone: the face is split into upright pillars of uneven
// width, each standing a little proud of or behind its neighbours with dark crevices between them, broken by a step or two
// where a block has sheared away, under a sharp-edged slab of bare rock on top that gives way to grass.
const cliffMat=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide,emissive:0x141618});let cliffMeshes=[];const cliffCols=[];
// the rock face is solid: you cannot walk into the pillars that stand out from a cliff
function cliffPush(x,z,y){for(const C of cliffCols){const P=C.P,dx=x-P.x,dz=z-P.z;if(Math.abs(dx)>P.r*2.1||Math.abs(dz)>P.r*2.1)continue;let near=false;for(const cv of caves)if(Math.abs(cv.x-x)<6&&Math.abs(cv.z-z)<6){near=true;break}if(near)continue;
  const N=C.cols.length,i0=Math.round(((Math.atan2(dz,dx)+TAU)%TAU)/TAU*N);for(let q=-4;q<=4;q++){const c=C.cols[((i0+q)%N+N)%N];if(c.k<0.06||y>c.yT-1.4)continue;const rx=x-c.x,rz=z-c.z,d=rx*c.nx+rz*c.nz,t=Math.abs(rz*c.nx-rx*c.nz);if(t<1&&d<c.foot+0.45&&d>-5){const m=c.foot+0.45-d;x+=c.nx*m;z+=c.nz*m}}}return[x,z]}
function buildCliffs(){for(const m of cliffMeshes){world.remove(m);m.geometry.dispose()}cliffMeshes=[];cliffCols.length=0;const S=SEASON,NR=14;
 const grass=new THREE.Color(S===3?0xeef2f4:S===2?BGRASS[3][1][1]:BGRASS[3][0][1]),slab=new THREE.Color(S===3?0xc4c8cc:0x5e615c),cc=new THREE.Color(),stain=new THREE.Color(0xa8998a);
 for(const P of plateaus){const N=Math.ceil(TAU*P.r/1.1),cols=[],rnd=RNG(Math.floor(P.s*1000)+3);let arc=0,px=null,pz=null;
  for(let i=0;i<N;i++){const a=i/N*TAU,ca=Math.cos(a),sa=Math.sin(a);let lo=P.r*0.3,hi=P.r*1.9;for(let k=0;k<22;k++){const mid=(lo+hi)/2;if(platEdge(P,P.x+ca*mid,P.z+sa*mid)>0)lo=mid;else hi=mid}
   const x=P.x+ca*lo,z=P.z+sa*lo;if(px!=null)arc+=Math.hypot(x-px,z-pz);px=x;pz=z;const yT=getH(P.x+ca*(lo-3.2),P.z+sa*(lo-3.2)),yF=Math.min(getH(P.x+ca*(lo+1.5),P.z+sa*(lo+1.5)),getH(P.x+ca*(lo+4),P.z+sa*(lo+4)))-1.2;
   const k=(1-smooth(0.08,0.5,platRamp(P,x,z)))*smooth(2.5,5,yT-yF);cols.push({x,z,ca,sa,yT,yF,k,s:arc})}
  for(let i=0;i<N;i++){const a=cols[(i+N-2)%N],b=cols[(i+2)%N],tx=b.x-a.x,tz=b.z-a.z,l=Math.hypot(tx,tz)||1;let nx=tz/l,nz=-tx/l;if(nx*cols[i].ca+nz*cols[i].sa<0){nx=-nx;nz=-nz}cols[i].nx=nx;cols[i].nz=nz}
  // pillars: runs of 1-4 columns that share an offset, with one or two steps where the upper part sits back
  for(let i=0;i<N;){const w=rnd()<0.22?1:2+Math.floor(rnd()*5.5),pil={w,off:rnd()*1.7,tilt:(rnd()-0.5)*1.6,bul:rnd()<0.5?rnd()*1.1:0,b0:0.1+rnd()*0.22,s0:(rnd()-0.55)*1.6,b1:0.36+rnd()*0.26,s1:rnd()<0.65?0.35+rnd()*1.2:-rnd()*0.9,b2:0.7+rnd()*0.22,s2:rnd()<0.5?0.3+rnd()*0.9:-rnd()*0.4,tone:0.86+rnd()*0.3,drop:rnd()<0.3?rnd()*0.16:0};for(let j=0;j<w&&i<N;j++,i++){cols[i].p=pil;cols[i].u=w>1?j/(w-1)-0.5:0}}
  const pos=[],col=[];const vert=(c,j,edge)=>{const p=c.p;
   if(j>NR){let x=c.x-c.nx*4.4,z=c.z-c.nz*4.4,y=getH(x,z)-0.12;// where the outline bends sharply that point can fall off the plateau: fold the lip away there
    if(y<c.yT-1.3){x=c.x-c.nx*1.5;z=c.z-c.nz*1.5;y=Math.max(getH(x,z),c.yT-0.4)}const g=groundCol(x,z,getH(x,z),0,vK(x,z),1,0);return[x,y,z,g.r,g.g,g.b]}
   const f=j/NR,top=c.yT+0.12-(c.yT-c.yF)*p.drop,y=lerp(c.yF,top,f);
   const off=(0.35+p.off+(c.u||0)*p.tilt-(f>p.b0?p.s0:0)-(f>p.b1?p.s1:0)-(f>p.b2?p.s2:0)+Math.sin(f*Math.PI)*p.bul+(1-f)*(1-f)*1.1+(noise(c.s/20,P.s)-0.35)*2.4+(hash3(Math.floor(c.s/1.1),Math.floor(y/1.7),P.s)-0.5)*0.6)*c.k+2.6-(edge?0.7*c.k:0);
   const v=noise(c.s/0.9,y/9),warm=smooth(0.55,0.8,noise(c.s/7+P.s,y/5));{const band=hash3(Math.floor(y/1.25+noise(c.s/14,P.s)*1.5),7,P.s);cc.setHex(0x9c9fa1).lerp(stain,warm*0.5+band*0.25).multiplyScalar(p.tone*(0.86+0.24*v)*(0.84+0.16*f)*(0.88+0.2*band)*(j<2?0.82:1)*(edge?0.64:1));if(j>=NR-2&&S!==3)cc.lerp(grass,j===NR?0.3:0.18*hash3(Math.floor(c.s/2.2),3,P.s));if(j===NR)cc.lerp(slab,0.45)}
   const mo=Math.max(j<3?3.1:j<5?2.7:2.3,off);return[c.x+c.nx*mo,y,c.z+c.nz*mo,cc.r,cc.g,cc.b]};
  let TX=1,TZ=0;const tri=(a,b,d)=>{const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=d[0]-a[0],vy=d[1]-a[1],vz=d[2]-a[2];let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;const side=Math.abs(nx*TX+nz*TZ),up=Math.abs(ny),sh=up>0.75?1:clamp(1.1-side*0.7+(nx*TX+nz*TZ)*0.16-(ny<-0.2?0.2:0),0.45,1.18);for(const v of[a,b,d]){pos.push(v[0],v[1],v[2]);col.push(v[3]*sh,v[4]*sh,v[5]*sh)}};
  const quad=(p,q,r,s)=>{tri(p,q,r);tri(p,r,s)};
  for(let i=0;i<N;i++){const c0=cols[i],c1=cols[(i+1)%N];if(c0.k<0.06&&c1.k<0.06)continue;const crev=c0.p!==c1.p;TX=c1.x-c0.x;TZ=c1.z-c0.z;{const l=Math.hypot(TX,TZ)||1;TX/=l;TZ/=l}// a dark recessed seam where two pillars meet
   const strip=(A,eA,B,eB)=>{let p0=vert(A,0,eA),p1=vert(B,0,eB);for(let j=1;j<=NR+1;j++){const q0=vert(A,j,eA),q1=vert(B,j,eB);if(j===NR+1){const sl0=q0.slice(),sl1=q1.slice();// bare rock slab on top, then grass
      for(const[v,cl]of[[sl0,A],[sl1,B]]){const x=cl.x-cl.nx*1.5,z=cl.z-cl.nz*1.5;v[0]=x;v[2]=z;v[1]=Math.max(getH(x,z)+0.22,p0[1]-0.05);v[3]=slab.r*(0.9+0.2*noise(x/2,z/2));v[4]=slab.g*(0.9+0.2*noise(x/2,z/2));v[5]=slab.b*(0.9+0.2*noise(x/2,z/2))}quad(p0,p1,sl1,sl0);quad(sl0,sl1,q1,q0)}else quad(p0,p1,q1,q0);p0=q0;p1=q1}};
   if(crev){const mid={x:(c0.x+c1.x)/2,z:(c0.z+c1.z)/2,nx:c0.nx,nz:c0.nz,yT:(c0.yT+c1.yT)/2,yF:(c0.yF+c1.yF)/2,k:Math.min(c0.k,c1.k),s:(c0.s+c1.s)/2,p:c0.p.off<c1.p.off?c0.p:c1.p};strip(c0,false,mid,true);strip(mid,true,c1,false)}else strip(c0,false,c1,false)}
  for(const c of cols){let ft=0;for(let j=0;j<=NR;j++){const v=vert(c,j,false);if(v[1]>c.yF+4.2)break;ft=Math.max(ft,(v[0]-c.x)*c.nx+(v[2]-c.z)*c.nz)}c.foot=ft}
  for(let i=0;i<N;i++){const a=cols[(i+N-1)%N],b=cols[(i+1)%N];cols[i].foot2=Math.max(cols[i].foot,a.foot,b.foot)}for(const c of cols)c.foot=c.foot2;cliffCols.push({P,cols});
  if(!pos.length)continue;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.computeVertexNormals();g.computeBoundingSphere();
  const m=new THREE.Mesh(g,cliffMat);m.castShadow=true;world.add(m);cliffMeshes.push(m)}}
function billTrees(ch){const l=ch.trees.filter(t=>t.alive&&t.g>0.3);if(!l.length)return null;const n=l.length,pos=new Float32Array(n*12),off=new Float32Array(n*8),uv=new Float32Array(n*8),col=new Float32Array(n*12),idx=[];
 l.forEach((t,i)=>{const lf=leafAmt(t),bare=lf<=0.14,s=t.s*(0.25+0.75*t.g),w=BSZ[t.t][0]*s*(bare||lf>0.6?1:0.85)/2,h=BSZ[t.t][1]*s*treeTall(t),y=getH(t.x,t.z)-0.2,u0=BCOL[t.t]/8,u1=u0+1/8,v0=bare?0:0.5,v1=v0+0.5;
  const c=bare?_c.setHex(TRUNKC[t.t]):crownCol(t);const fl=hash3(t.x,t.z,4)<0.5;
  for(let k=0;k<4;k++){pos.set([t.x,y,t.z],i*12+k*3);col.set([c.r,c.g,c.b],i*12+k*3)}
  off.set([-w,0,w,0,w,h,-w,h],i*8);uv.set(fl?[u1,v0,u0,v0,u0,v1,u1,v1]:[u0,v0,u1,v0,u1,v1,u0,v1],i*8);idx.push(i*4,i*4+1,i*4+2,i*4,i*4+2,i*4+3)});
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('aO',new THREE.BufferAttribute(off,2));g.setAttribute('uv',new THREE.BufferAttribute(uv,2));g.setAttribute('color',new THREE.BufferAttribute(col,3));g.setIndex(idx);
 const m=new THREE.Mesh(g,billMat);m.frustumCulled=false;m.userData.own=1;return m}
function buildFar(ch){const m=new THREE.Mesh(terrainGeo(ch,5),MV);m.userData.own=1;const bt=billTrees(ch);if(bt)m.add(bt);for(const p of ch.pieces||[]){const o=pieceObj(p);o.castShadow=false;m.add(o)}for(const b of ch.builds)if(b.type==='bridge'&&b.prog>=1)m.add(buildingObj(b));world.add(m);ch.far=m}
function disposeObj(o){o.traverse(c=>{if(c.isInstancedMesh)c.dispose();else if(c.userData.own)c.geometry.dispose()});world.remove(o)}
function unload(ch){if(ch.near){disposeObj(ch.near);ch.near=null}if(ch.far){disposeObj(ch.far);ch.far=null}ch.lod=0}
function dirtyAt(x,z,r){for(const ch of chunksNear(x,z,r))ch.dirty=true}
const frustum=new THREE.Frustum(),pmat=new THREE.Matrix4(),cbox=new THREE.Box3();
let NEAR_R=240;const FAR_R=1300,CROWN_R=100;
function updateChunks(px,pz,budget){camera.updateMatrixWorld();pmat.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);frustum.setFromProjectionMatrix(pmat);
 const want=[];
 for(const ch of chunks){let lod=0;
  if(!inCave){cbox.min.set(ch.x0,ch.minY,ch.z0);cbox.max.set(ch.x0+CS,ch.maxY,ch.z0+CS);
   if(frustum.intersectsBox(cbox)){const d=Math.hypot(clamp(px,ch.x0,ch.x0+CS)-px,clamp(pz,ch.z0,ch.z0+CS)-pz);lod=d<NEAR_R?1:d<FAR_R?2:0;ch._d=d}}
  if(lod===0){if(ch.lod)unload(ch);continue}// outside the camera view: unload immediately
  if(ch.lod!==lod||ch.dirty)want.push([ch,lod]);
  if(ch.near&&ch.lod===1){const hi=ch._d<CROWN_R;if(ch._hi!==hi){ch._hi=hi;for(const o of ch.near.children)if(o.userData.cr)o.visible=(o.userData.cr===1)===hi}}
  if(ch.near){const ws=shadowsOn&&ch._d<95;if(ch._sh!==ws){ch._sh=ws;ch.near.traverse(o=>{if(o.isMesh&&!o.userData.own)o.castShadow=ws})}}}
 want.sort((a,b)=>(a[1]-b[1])||(a[0]._d-b[0]._d));
 for(const[ch,lod]of want){if(budget<=0)break;unload(ch);if(lod===1){buildNear(ch);budget-=1}else{buildFar(ch);budget-=0.2}ch.lod=lod;ch.dirty=false}}

// ---- water ----
const waterMat=new THREE.MeshLambertMaterial({color:0x3e9fd6,transparent:true,opacity:0.8});
const water=new THREE.Mesh(new THREE.CircleGeometry(290,48),waterMat);// (no global water plane any more: water is drawn only where it really stands, at its own level)
let waterDirty=true;// near lakes only; far lakes are baked into far terrain
const WSZ=192,WSEG=128,DTN=128;
// ================= WATER =================
// Still water (lakes, pools, flooded digs) is two grids that follow the player and read three things from small textures built
// from the world: where water stands, its surface level, and how deep it is. Rivers are ribbons. Both use the same shading:
//  - colour from depth (clear in the shallows, absorbing red first, scattering to deep blue)
//  - Gerstner-style waves: the mesh rolls with the long ones, shorter ripples are in the per-pixel normal
//  - refraction: the scene behind the water is rendered first and sampled with a wobble that grows with depth
//  - fuzzy reflection: the world mirrored in the water plane, rendered small and blurred
const DTN2=256,WSZ2=1280;
const waveGeo=new THREE.PlaneGeometry(WSZ,WSZ,WSEG,WSEG);waveGeo.rotateX(-Math.PI/2);
const mkWTex=n=>{const dd=new Uint8Array(n*n*4),t=new THREE.DataTexture(dd,n,n,THREE.RGBAFormat);t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearFilter;
 const ld=new Uint8Array(n*n*4),l=new THREE.DataTexture(ld,n,n,THREE.RGBAFormat);return{n,dd,t,ld,l,lv:new Float32Array(n*n),tmp:new Float32Array(n*n),px:new Uint8Array(n*n),near:null}};
const wtA=mkWTex(DTN),wtB=mkWTex(DTN2);
const wShare={uTime:{value:0},uAmp:{value:1},uRes:{value:new THREE.Vector2(1,1)},tRefr:{value:null},tRefl:{value:null},uRefrOn:{value:0},uReflOn:{value:0},uReflMat:{value:new THREE.Matrix4()},
 uDeep:{value:new THREE.Color(0x2f7fb8)},uShal:{value:new THREE.Color(0x5fc8c0)},uIce:{value:0},uSunDir:{value:new THREE.Vector3(0,1,0)},uSunCol:{value:new THREE.Color(1,1,1)},uSkyCol:{value:new THREE.Color(0xbfe3ff)},uP:detU.uP};
const mkWU=(T,sz,hole,geo)=>Object.assign({},THREE.UniformsUtils.clone(THREE.UniformsLib.fog),wShare,{uDepth:{value:T.t},uLvl:{value:T.l},uO:{value:new THREE.Vector2()},uSz:{value:sz},uTN:{value:T.n},uHole:{value:hole},uHO:{value:new THREE.Vector2()},uGeo:{value:geo}});
const waterU=mkWU(wtA,WSZ,0,1),waterU2=mkWU(wtB,WSZ2,WSZ/2-0.2,0);
const W_WAVES=`
#define GW(dx,dz,wl,a,sp) {float k=6.2832/wl;float f=k*(dx*p.x+dz*p.y)-sp*sqrt(9.8*k)*t;g+=vec2(dx,dz)*(cos(f)*k*a);}
vec3 waveN(vec2 p,float t,float amp,float fine,float dist){vec2 g=vec2(0.0);
 GW(0.80,0.60,7.0,0.045,0.55) GW(-0.35,0.94,4.3,0.030,0.6) g*=1.0-0.75*smoothstep(90.0,260.0,dist);
 {vec2 g0=g;g=vec2(0.0);GW(0.96,-0.28,2.6,0.018,0.7) GW(-0.70,-0.71,1.7,0.012,0.8) g=g0+g*(1.0-smoothstep(22.0,70.0,dist));}
 if(fine>0.01){vec2 g0=g;g=vec2(0.0);GW(0.30,0.95,0.9,0.0065,1.0) GW(-0.90,0.40,0.6,0.0042,1.1) GW(0.60,-0.80,0.42,0.003,1.2) g=g0+g*fine;}
 return normalize(vec3(-g.x*amp,1.0,-g.y*amp));}
`;
const W_SHADE=`uniform float uTime;uniform float uAmp;uniform float uRefrOn;uniform float uReflOn;uniform vec2 uRes;uniform sampler2D tRefr;uniform sampler2D tRefl;
uniform vec3 uDeep;uniform vec3 uShal;uniform vec3 uSunDir;uniform vec3 uSunCol;uniform vec3 uSkyCol;uniform vec3 uP;
`+NOISE+W_WAVES+`
vec4 shadeWater(vec3 wp,vec3 N,float depth,vec4 rc,float foam){
 vec3 V=normalize(cameraPosition-wp);float nv=max(dot(N,V),0.0);float fres=0.04+0.96*pow(1.0-nv,3.2);float dist=distance(cameraPosition,wp);
 float lit=clamp(dot(uShal,vec3(0.4,0.5,0.4))*1.7,0.18,1.0);
 // depth colour: light is absorbed along its path through the water, red first, and the rest scatters to the body colour
 float vd=depth/max(V.y,0.32);vec3 tr=exp(-vd*vec3(1.15,0.44,0.32));float sc=1.0-exp(-vd*0.5);
 vec3 body=mix(uShal,uDeep,smoothstep(0.0,3.0,depth));
 // refraction: what is behind the surface, bent by the ripples, more the deeper the water
 vec2 suv=gl_FragCoord.xy/uRes;vec2 off=N.xz*0.022*clamp(depth*1.4,0.0,1.0)/(1.0+dist*0.035);
 vec3 bed=texture2D(tRefr,clamp(suv+off,0.002,0.998)).rgb;
 vec3 under=mix(body,mix(bed*tr,body,sc),uRefrOn);
 // fuzzy reflection: the mirrored world, pushed around by the ripples and blurred over five taps
 vec2 ruv=rc.xy/max(rc.w,0.001)+N.xz*0.05;vec2 bl=vec2(0.007,0.011)*(0.6+min(dist*0.02,1.0));
 vec3 rf=texture2D(tRefl,clamp(ruv,0.003,0.997)).rgb*0.28+(texture2D(tRefl,clamp(ruv+bl,0.003,0.997)).rgb+texture2D(tRefl,clamp(ruv-bl,0.003,0.997)).rgb+texture2D(tRefl,clamp(ruv+vec2(bl.x,-bl.y),0.003,0.997)).rgb+texture2D(tRefl,clamp(ruv+vec2(-bl.x,bl.y),0.003,0.997)).rgb)*0.18;
 rf=mix(uSkyCol,rf,uReflOn);
 vec3 Hh=normalize(V+uSunDir);float nh=max(dot(N,Hh),0.0);float sp=pow(nh,260.0)*1.5+pow(nh,36.0)*0.07;
 vec3 col=mix(under,rf,clamp(fres,0.0,1.0)*0.86)+uSunCol*sp;
 col=mix(col,vec3(0.95,0.98,1.0)*lit,foam);
 float a=max(mix(mix(0.5,0.96,sc),1.0,uRefrOn),foam);return vec4(col,a);}
`;
const W_VS=`uniform float uTime;uniform float uAmp;uniform float uGeo;uniform sampler2D uLvl;uniform sampler2D uDepth;uniform vec2 uO;uniform float uSz;uniform float uTN;uniform mat4 uReflMat;
varying vec3 vWP;varying vec2 vFl;varying vec4 vRC;
#include <fog_pars_vertex>
#define GV(dx,dz,wl,a,sp) {float k=6.2832/wl;float f=k*(dx*p.x+dz*p.y)-sp*sqrt(9.8*k)*uTime;d.xz+=vec2(dx,dz)*(0.55*a*cos(f));d.y+=a*sin(f);}
void main(){vec3 wp=(modelMatrix*vec4(position,1.0)).xyz;vFl=wp.xz;vec2 uv=(wp.xz-uO)/uSz+0.5+0.5/uTN;
 vec4 lq=texture2D(uLvl,uv);wp.y+=(floor(lq.r*255.0+0.5)*256.0+floor(lq.g*255.0+0.5))/65535.0*128.0-8.0;
 vRC=uReflMat*vec4(wp,1.0);
 float dep=max(0.0,4.0-texture2D(uDepth,uv).r*5.0);
 // the sea: low rollers travel in toward the beach and the waterline runs a little way up the sand and back
 if(lq.b>0.5){float nzs=sin(wp.x*0.11)*sin(wp.z*0.09)*3.0;float ph=dep*5.5+uTime*1.1+nzs;wp.y+=pow(max(0.0,sin(ph)),2.0)*0.075*smoothstep(2.2,0.35,dep)*smoothstep(0.0,0.25,dep)+0.06*sin(uTime*0.9+nzs)*smoothstep(1.2,0.0,dep);}
 float att=uGeo*uAmp*smoothstep(0.2,1.1,dep)*(1.0-smoothstep(76.0,94.0,max(abs(wp.x-uO.x),abs(wp.z-uO.y))));
 if(att>0.001){vec2 p=wp.xz;vec3 d=vec3(0.0);GV(0.80,0.60,7.0,0.045,0.55) GV(-0.35,0.94,4.3,0.030,0.6) wp+=d*att;}
 vWP=wp;vec4 mvPosition=viewMatrix*vec4(wp,1.0);gl_Position=projectionMatrix*mvPosition;
 #include <fog_vertex>
}`;
const W_FS=`uniform float uIce;uniform sampler2D uDepth;uniform sampler2D uLvl;uniform vec2 uO;uniform float uSz;uniform float uTN;uniform float uHole;uniform vec2 uHO;
varying vec3 vWP;varying vec2 vFl;varying vec4 vRC;
#include <fog_pars_fragment>
`+W_SHADE+`
void main(){vec2 duv=(vFl-uO)/uSz+0.5+0.5/uTN;vec4 dq=texture2D(uDepth,duv);if(dq.g<0.5)discard;
 if(max(abs(vFl.x-uHO.x),abs(vFl.y-uHO.y))<uHole)discard;
 float depth=max(0.0,4.0-dq.r*5.0);float dfw=1.0-smoothstep(55.0,92.0,distance(vWP.xz,uP.xz));
 vec3 N=waveN(vFl,uTime,uAmp*(0.35+0.65*smoothstep(0.0,0.7,depth)),dfw,distance(cameraPosition,vWP));
 // a soft broken line of foam where the water meets the shore, and a lapping ring just off it
 float fn=vn(vFl*1.6+vec2(uTime*0.22,-uTime*0.17));float edge=(1.0-smoothstep(0.02,0.13,depth+(fn-0.5)*0.07))*(0.45+0.55*fn);
 float ringPos=0.34+0.1*sin(uTime*1.3+fn*3.0);float ring=(1.0-smoothstep(0.02,0.06,abs(depth-ringPos)))*smoothstep(0.38,0.62,fn);
 float foam=clamp(edge*0.75+ring*0.4,0.0,1.0)*dfw;
 // surf: each roller grows a foam crest as it reaches the shallows and spills onto the beach
 if(texture2D(uLvl,duv).b>0.5){float nzs=sin(vFl.x*0.11)*sin(vFl.y*0.09)*3.0;float ph=depth*5.5+uTime*1.1+nzs;float crest=pow(max(0.0,sin(ph)),7.0);
  float surf=crest*smoothstep(1.7,0.2,depth)*(0.5+0.5*vn(vFl*0.9+vec2(uTime*0.3,0.0)))+(1.0-smoothstep(0.0,0.22,depth))*(0.35+0.3*sin(uTime*0.9+nzs));
  foam=clamp(foam+surf*(1.0-smoothstep(120.0,260.0,distance(vWP.xz,uP.xz))),0.0,1.0);}
 // winter: still water freezes over in the shallows, a ragged shelf of ice round the edge of every lake and pond
 float iceK=0.0;if(uIce>0.01&&texture2D(uLvl,duv).b<0.5){float ragged=(vn(vFl*0.32)-0.5)*0.5+(vn(vFl*1.7)-0.5)*0.14;iceK=uIce*(1.0-smoothstep(1.4,1.7,depth+ragged*1.6+(1.0-uIce)*1.2));}
 N=normalize(mix(N,vec3(0.0,1.0,0.0),iceK));
 gl_FragColor=shadeWater(vWP,N,depth,vRC,foam*(1.0-iceK));
 if(iceK>0.0){float cr=1.0-smoothstep(0.0,0.035,abs(vn(vFl*0.9)-0.5))*1.0;float cr2=1.0-smoothstep(0.0,0.02,abs(vn(vFl*2.3+7.0)-0.5));float fr=vn(vFl*4.0);
  vec3 ice=mix(vec3(0.74,0.86,0.93),vec3(0.95,0.98,1.0),smoothstep(0.5,0.0,depth)*0.6+fr*0.3)+vec3(0.1)*cr*0.5+vec3(0.07)*cr2;
  vec3 lit=uSkyCol*0.5+uSunCol*(0.25+0.45*max(uSunDir.y,0.0));ice*=clamp(lit,0.12,1.15);
  gl_FragColor.rgb=mix(gl_FragColor.rgb,mix(ice,gl_FragColor.rgb,0.08),iceK);gl_FragColor.a=mix(gl_FragColor.a,0.97,iceK);}
 #include <fog_fragment>
}`;
const mkWaveMat=U=>new THREE.ShaderMaterial({uniforms:U,vertexShader:W_VS,fragmentShader:W_FS,fog:true,transparent:true});
const WLAYER=2;
const waves=new THREE.Mesh(waveGeo,mkWaveMat(waterU));waves.frustumCulled=false;waves.renderOrder=1;waves.layers.set(WLAYER);world.add(waves);
const waveGeo2=new THREE.PlaneGeometry(WSZ2,WSZ2,128,128);waveGeo2.rotateX(-Math.PI/2);
// beyond the edge of the map the sea simply carries on to the horizon
const seaRing=new THREE.Mesh(new THREE.RingGeometry(770,9000,48,1).rotateX(-Math.PI/2),new THREE.MeshLambertMaterial({color:0x3f8fc6}));seaRing.position.y=-0.45;world.add(seaRing);
const waves2=new THREE.Mesh(waveGeo2,mkWaveMat(waterU2));waves2.frustumCulled=false;waves2.renderOrder=1;waves2.layers.set(WLAYER);world.add(waves2);
// rivers: same shading, depth from the ribbon's cross-section, streaks and foam that run with the current
const riverU=Object.assign({},THREE.UniformsUtils.clone(THREE.UniformsLib.fog),wShare,{tStk:{value:null}});
const riverMat=new THREE.ShaderMaterial({uniforms:riverU,fog:true,transparent:true,depthWrite:false,side:THREE.DoubleSide,
 vertexShader:`attribute float aA;attribute float aF;attribute float aD;uniform mat4 uReflMat;varying float vA;varying float vF;varying float vD;varying vec2 vUv;varying vec3 vWP;varying vec4 vRC;
#include <fog_pars_vertex>
void main(){vA=aA;vF=aF;vD=aD;vUv=uv;vec4 w=modelMatrix*vec4(position,1.0);vWP=w.xyz;vRC=uReflMat*w;vec4 mvPosition=viewMatrix*w;gl_Position=projectionMatrix*mvPosition;
 #include <fog_vertex>
}`,
 fragmentShader:`uniform sampler2D tStk;varying float vA;varying float vF;varying float vD;varying vec2 vUv;varying vec3 vWP;varying vec4 vRC;
#include <fog_pars_fragment>
`+W_SHADE+`
void main(){float dfw=1.0-smoothstep(55.0,92.0,distance(vWP.xz,uP.xz));
 vec3 N=waveN(vWP.xz*1.6,uTime*1.8,(1.1+vF*2.2)*uAmp,dfw,distance(cameraPosition,vWP)*1.6);
 float stk=smoothstep(0.95,1.0,texture2D(tStk,vec2(vUv.x,vUv.y-uTime*0.16)).r)*smoothstep(2.5,9.0,distance(cameraPosition,vWP));float fn=vn(vec2(vUv.x*3.0,vUv.y*5.0-uTime*1.4));
 float foam=clamp(stk*(0.22+vF*0.5)+vF*smoothstep(0.35,0.8,fn)*0.75+(1.0-smoothstep(0.0,0.12,vD))*(0.25+0.4*fn),0.0,1.0);
 vec4 c=shadeWater(vWP,N,vD,vRC,foam);c.a*=vA;gl_FragColor=c;
 #include <fog_fragment>
}`});
// what the water meshes (and the ground shader) know about the world: where still water stands, its level, how deep it is and how close it is
function fillWTex(T,ox,oz,sz){const n=T.n,st=sz/n,lv=T.lv,px=T.px;let nd=1e9,nl=null;
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){const x=ox-sz/2+i*st,z=oz-sz/2+j*st,q=j*n+i,v=stillAt(x,z);lv[q]=v;
  if(v>-1e8){px[q]=255;const d=(x-ox)*(x-ox)+(z-oz)*(z-oz);if(d<nd){nd=d;nl=v}}else px[q]=0}
 T.near=nl==null?null:{lv:nl,d:Math.sqrt(nd)};
 // spread each level a few texels past the shore so the surface stays flat right up to its edge; remember how far each texel is from water
 let a=lv,b=T.tmp;for(let p=0;p<3;p++){for(let j=0;j<n;j++)for(let i=0;i<n;i++){const q=j*n+i;let v=a[q];if(v<-1e8){if(i>0)v=Math.max(v,a[q-1]);if(i<n-1)v=Math.max(v,a[q+1]);if(j>0)v=Math.max(v,a[q-n]);if(j<n-1)v=Math.max(v,a[q+n]);if(v>-1e8)px[q]=p===0?190:p===1?120:55}b[q]=v}const t=a;a=b;b=t}
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){const q=j*n+i,o=q*4,l=a[q]>-1e8?a[q]:0,x=ox-sz/2+i*st,z=oz-sz/2+j*st;
  T.dd[o]=Math.round(clamp((getH(x,z)-l+4)/5,0,1)*255);T.dd[o+1]=px[q]===255?255:0;T.dd[o+2]=px[q];T.dd[o+3]=255;
  const e=Math.round(clamp((l+8)/128,0,1)*65535);T.ld[o]=e>>8;T.ld[o+1]=e&255;T.ld[o+2]=px[q]&&SEA[vK(x,z)]?255:0;T.ld[o+3]=255}
 T.t.needsUpdate=true;T.l.needsUpdate=true}
let wOX=NaN,wOZ=NaN,wOX2=NaN,wOZ2=NaN,wetT=0,rvNear=null;const wet={lvl:null,caus:{value:0},rain:{value:0}};
function updateWater(t,px,pz,amp){const ox=Math.round(px/6)*6,oz=Math.round(pz/6)*6,ox2=Math.round(px/20)*20,oz2=Math.round(pz/20)*20;
 if(waterDirty){wOX=wOX2=NaN;waterDirty=false}
 if(ox!==wOX||oz!==wOZ){wOX=ox;wOZ=oz;fillWTex(wtA,ox,oz,WSZ);rvNear=null;let bd=1e9;for(let dz=-32;dz<=32;dz+=4)for(let dx=-32;dx<=32;dx+=4){const q=vK(px+dx,pz+dz);if(WT[q]===2&&stillLv(q)<-1e8){const d=Math.hypot(dx,dz);if(d<bd){bd=d;rvNear={lv:WS[q],d}}}}}
 if(ox2!==wOX2||oz2!==wOZ2){wOX2=ox2;wOZ2=oz2;fillWTex(wtB,ox2,oz2,WSZ2)}
 waves.position.set(ox,0,oz);waves2.position.set(ox2,0,oz2);waterU.uO.value.set(ox,oz);waterU2.uO.value.set(ox2,oz2);waterU2.uHO.value.set(ox,oz);wShare.uTime.value=t;wShare.uAmp.value=amp;
 // the mirror plane for reflections is the nearest water: still water if there is any around, otherwise the river beside the player
 const cand=wtA.near||wtB.near;let lv=cand?cand.lv:null;if(rvNear&&(!cand||rvNear.d<cand.d-2))lv=rvNear.lv;
 wet.lvl=lv;seaRing.material.color.setHex(SEASON===3?0x86b8d6:0x3f8fc6);
 _sv.copy(sun.position).sub(sun.target.position).normalize();wShare.uSunDir.value.copy(_sv);const W=weather.cur;
 wShare.uSunCol.value.copy(sun.color).multiplyScalar(sun.intensity*(1-W.cloud*0.85));wShare.uSkyCol.value.copy(scene.fog.color);
 // ground wetness from rain builds over about a minute and dries slowly; caustics need direct sun
 wetT=clamp(wetT+((W.rain>0.15?1:0)-wetT)*0.004,0,1);wet.rain.value=wetT;
 wet.caus.value=clamp(_sv.y*2.5,0,1)*clamp(sun.intensity*1.2,0,1)*(1-W.cloud*0.8)}

// ---- night lights and lake mist ----
// every lantern, torch and fire is a light source after dark: the nearest dozen light the boards and walls around them (in the piece
// shader above) and each wears a soft halo, which the water then reflects
const lampList=[];let lampDirty=true,nightK=0;
const haloTex=(()=>{const c2=document.createElement('canvas');c2.width=c2.height=128;const x=c2.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,244,210,1)');g.addColorStop(0.1,'rgba(255,214,140,0.85)');g.addColorStop(0.28,'rgba(255,160,70,0.42)');g.addColorStop(0.6,'rgba(255,130,50,0.12)');g.addColorStop(1,'rgba(255,120,40,0)');x.fillStyle=g;x.fillRect(0,0,128,128);
 x.globalCompositeOperation='lighter';for(const[w,h]of[[112,2],[2,112]]){const l=x.createLinearGradient(64-w/2,64-h/2,64+w/2,64+h/2);l.addColorStop(0,'rgba(255,190,110,0)');l.addColorStop(0.5,'rgba(255,220,160,0.5)');l.addColorStop(1,'rgba(255,190,110,0)');x.fillStyle=l;x.fillRect(64-w/2,64-h/2,w,h)}return new THREE.CanvasTexture(c2)})();
const halos=[];for(let i=0;i<NLAMP+8;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:haloTex,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,fog:true}));s.visible=false;s.renderOrder=8;scene.add(s);halos.push(s)}
const mistTex=(()=>{const c2=document.createElement('canvas');c2.width=128;c2.height=32;const x=c2.getContext('2d');for(let i=0;i<26;i++){const px=12+((i*37)%104),py=10+((i*13)%12),r=8+((i*7)%9),g=x.createRadialGradient(px,py,0,px,py,r);g.addColorStop(0,'rgba(255,255,255,0.16)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,32)}return new THREE.CanvasTexture(c2)})();
const mists=[];for(let i=0;i<22;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:mistTex,transparent:true,opacity:0,depthWrite:false,fog:true}));const a=i*2.4,r=8+((i*17)%46);s.userData={a,r,y:0.7+((i*5)%7)*0.22,sp:0.012+((i*3)%5)*0.004,w:16+((i*7)%14)};s.scale.set(s.userData.w,1.25,1);s.visible=false;s.renderOrder=7;scene.add(s);mists.push(s)}
// chimney smoke: soft puffs that rise, spread and drift with the wind
const smokeSrc=[],smokeTex=(()=>{const c2=document.createElement('canvas');c2.width=c2.height=32;const x=c2.getContext('2d'),g=x.createRadialGradient(16,16,0,16,16,16);g.addColorStop(0,'rgba(235,235,240,0.7)');g.addColorStop(0.6,'rgba(220,220,228,0.25)');g.addColorStop(1,'rgba(220,220,228,0)');x.fillStyle=g;x.fillRect(0,0,32,32);return new THREE.CanvasTexture(c2)})();
const smokes=[];for(let i=0;i<40;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:smokeTex,transparent:true,opacity:0,depthWrite:false,fog:true}));s.visible=false;s.userData={ph:i/40,j:(i*7)%13};scene.add(s);smokes.push(s)}
function updSmoke(dt){const n=smokeSrc.length,W=weather.cur,wx=Math.cos(1.1)*(0.4+W.wind*1.6),wz=Math.sin(1.1)*(0.4+W.wind*1.6);for(let i=0;i<smokes.length;i++){const s=smokes[i],u=s.userData;if(!n||inCave){s.visible=false;continue}const src=smokeSrc[i%n];if((src.x-player.x)*(src.x-player.x)+(src.z-player.z)*(src.z-player.z)>160*160){s.visible=false;continue}
  const life=(totalT*0.16+u.ph*Math.ceil(smokes.length/n))%1,h=life*5.5;s.visible=true;s.position.set(src.x+wx*h*life*1.6+Math.sin(u.j+totalT*0.7)*0.15*h,src.y+h,src.z+wz*h*life*1.6+Math.cos(u.j*2+totalT*0.6)*0.15*h);const sc=0.5+life*2.2;s.scale.set(sc,sc,1);s.material.opacity=Math.min(1,life*6)*(1-life)*0.55*(0.6+0.4*(1-nightK))}}
function indoorMap(){const N=512,d=new Uint8Array(N*N*4),P=villagePlan();for(const h of P.houses){const two=vTwo(h);for(let i=0;i<h.w;i++)for(let j=two?-1:0;j<h.d;j++){const c=h.cell(i,j),x0=Math.round((c[0]-1+64)*4),z0=Math.round((c[1]-1+64)*4);for(let z=z0;z<z0+8;z++)for(let x=x0;x<x0+8;x++){if(x<0||z<0||x>=N||z>=N)continue;const k=(z*N+x)*4;if(j>=0)d[k]=255;if(two){d[k+1]=255;d[k+2]=255}d[k+3]=255}}}
 const t=new THREE.DataTexture(d,N,N,THREE.RGBAFormat);t.magFilter=t.minFilter=THREE.NearestFilter;t.needsUpdate=true;lampU.uIn.value=t;lampU.uInOn.value=1}
const iceAmt=()=>inCave||SEASON!==3?0:smooth(0,0.12,seasonFrac())*(1-smooth(0.9,1,seasonFrac()));
// thick enough to stand on: frozen shallows of still water
function iceAt(x,z){if(SEASON!==3||iceAmt()<0.6)return false;const k=vK(x,z);if(WT[k]!==1||SEA[k])return false;const d=WS[k]-getH(x,z);return d>0.03&&d<1.45}
function updLights(dt){wShare.uIce.value=iceAmt();if(!lampU.uIn.value&&villages.length)indoorMap();flameU.uT.value=totalT;updSmoke(dt);const sunY=wShare.uSunDir.value.y,W=weather.cur,target=inCave?0:clamp(Math.max(isNight()?1:0,1-smooth(-0.02,0.2,sunY),W.dark*0.7),0,1);nightK+=(target-nightK)*Math.min(1,dt*0.8);lampU.uNight.value=nightK;
 if(lampDirty){lampDirty=false;lampList.length=0;smokeSrc.length=0;for(const ch of chunks)for(const p of ch.pieces||[]){const P=PIECES[p.t];if(p.t==='chimney')smokeSrc.push({x:p.x,y:p.y+2.1,z:p.z});if(!P.flame||!(p.t==='torch'||p.t==='lamp'||p.t==='brazier'||(p.d&&p.d.fuel>0)))continue;const cs=Math.cos(p.ry),sn=Math.sin(p.ry);lampList.push({x:p.x+P.flame[0]*cs+P.flame[2]*sn,y:p.y+P.flame[1]+0.15,z:p.z-P.flame[0]*sn+P.flame[2]*cs,r:p.t==='brazier'?4.4:p.t==='lamp'?3.2:p.t==='torch'?4.6:3.4,post:p.t==='lamp',d:0})}}
 const px=player.x,pz=player.z;for(const l of lampList)l.d=(l.x-px)*(l.x-px)+(l.z-pz)*(l.z-pz);lampList.sort((a,b)=>a.d-b.d);
 for(let i=0;i<NLAMP;i++){const l=lampList[i],u=lampU.uL.value[i];if(l&&l.d<70*70)u.set(l.x,l.y,l.z,(l.post?-1:1)*l.r*(0.95+0.05*Math.sin(totalT*9+i*2.1)+0.03*Math.sin(totalT*23+i)));else u.set(0,-999,0,0)}
 for(let i=0;i<halos.length;i++){const l=lampList[i],s=halos[i];const k=l?(l.post?nightK:Math.max(nightK,0.5)):0;if(!l||k<0.03||l.d>120*120){s.visible=false;continue}s.visible=true;s.position.set(l.x,l.y,l.z);const sc=(l.post?2.7:2.2)*(1+0.06*Math.sin(totalT*7+i)+0.03*Math.sin(totalT*19+i*3));s.scale.set(sc,sc,1);s.material.opacity=k}
 // mist lies on the lake at night and thickest around dawn, and thins in rain and wind
 const c=cyc(),dawn=Math.max(0,1-Math.abs(c-10)/150,1-Math.abs(c-DAYLEN+10)/150),mk=inCave?0:clamp(nightK*0.45+dawn*0.9,0,1)*(1-W.rain*0.7)*(1-clamp(W.wind||0,0,1)*0.4)*(SEASON===3?1.15:1);
 for(const s of mists){const u=s.userData;if(mk<0.02){s.visible=false;continue}u.a+=u.sp*dt;s.visible=true;s.position.set(Math.cos(u.a)*u.r,0.2+(u.y%0.1)+Math.sin(totalT*0.2+u.r)*0.03,Math.sin(u.a)*u.r*0.9);s.material.opacity=mk*0.6}}
// ---- sky ----
// per biome: [fog colour, how strongly it tints the air, view distance multiplier, where the fog starts (m)]
// woodland clear · swamp thick murky green · meadow soft teal haze · highland thin cold air · heath warm dust
const BIOFOG=[[0xbfe3ff,0,1,55],[0x7f9c74,0.85,0.2,4],[0x9fdcd6,0.6,0.42,18],[0xcfdcec,0.3,1.2,90],[0xe6c890,0.65,0.48,22]],bioFog={w:[1,0,0,0,0]};
const skyU={top:{value:new THREE.Color()},hor:{value:new THREE.Color()},sunDir:{value:new THREE.Vector3(0,1,0)},sunCol:{value:new THREE.Color()},glow:{value:1}};
const skyDome=new THREE.Mesh(new THREE.SphereGeometry(1250,24,14),new THREE.ShaderMaterial({uniforms:skyU,side:THREE.BackSide,depthWrite:false,
 vertexShader:'varying vec3 vP;void main(){vP=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
 fragmentShader:'uniform vec3 top;uniform vec3 hor;uniform vec3 sunDir;uniform vec3 sunCol;uniform float glow;varying vec3 vP;void main(){float h=clamp(vP.y,0.0,1.0);vec3 c=mix(hor,top,pow(h,0.55));if(vP.y<0.0)c=hor*0.9;float s=max(dot(vP,normalize(sunDir)),0.0);c+=sunCol*(pow(s,4.0)*0.05+pow(s,80.0)*0.07+pow(s,9000.0)*0.35)*glow;vec2 sh2=normalize(sunDir.xz+vec2(1e-4));vec2 vh=normalize(vP.xz+vec2(1e-4));float az=max(dot(sh2,vh),0.0);float low=1.0-clamp(sunDir.y*2.8,0.0,1.0);c+=sunCol*pow(1.0-h,5.0)*(0.25+pow(az,2.0))*low*0.55*glow;gl_FragColor=vec4(c,1.0);}'}));
skyDome.renderOrder=-10;skyDome.frustumCulled=false;scene.add(skyDome);
const sunTex=(()=>{const N=256,cv2=document.createElement('canvas');cv2.width=cv2.height=N;const x=cv2.getContext('2d'),img=x.createImageData(N,N);
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const dx=(i+0.5)/N-0.5,dy=(j+0.5)/N-0.5,r=Math.hypot(dx,dy)*2,a=Math.atan2(dy,dx);const R0=0.11;let I,cr,cg,cb;
  if(r<R0){const mu=Math.sqrt(1-(r/R0)**2),e=Math.pow(1-mu,1.6);I=1;cr=255;cg=252-62*e;cb=238-150*e}else{const rays=1+0.25*Math.pow(Math.abs(Math.cos(a*6)),20)+0.12*Math.pow(Math.abs(Math.cos(a*11+0.5)),30);I=(Math.exp(-(r-R0)*40)*0.7+Math.exp(-(r-R0)*11)*0.12)*rays*smooth(1,0.6,r);cr=255*I;cg=(150+75*I)*I;cb=(60+70*I)*I}
  const o=(j*N+i)*4;img.data[o]=clamp(cr,0,255);img.data[o+1]=clamp(cg,0,255);img.data[o+2]=clamp(cb,0,255);img.data[o+3]=255}
 x.putImageData(img,0,0);return new THREE.CanvasTexture(cv2)})();
const SUN_SCALE=100;// a test: the sun at a hundred times its size. Set back to 1 for the normal sun.
const sunM=new THREE.Sprite(new THREE.SpriteMaterial({map:sunTex,color:0xffffff,blending:THREE.AdditiveBlending,depthWrite:false,fog:false,transparent:true}));sunM.scale.set(205*SUN_SCALE,205*SUN_SCALE,1);sunM.frustumCulled=false;scene.add(sunM);
const moonM=new THREE.Mesh(new THREE.IcosahedronGeometry(16,1),new THREE.MeshBasicMaterial({color:0xe8ecff,fog:false}));scene.add(moonM);
// ---- realistic night sky: stars, Milky Way and the Andromeda galaxy ----
const skyNight={uTime:{value:0},uPR:{value:pixelScale},uN:{value:0}};
const starGroup=new THREE.Group();starGroup.frustumCulled=false;scene.add(starGroup);
const GAL_Q=new THREE.Quaternion().setFromEuler(new THREE.Euler(0.55,0.2,0.35));
const POLE=new THREE.Vector3(0,0.8,0.6).normalize();
let stars;{const N=16000,pos=new Float32Array(N*3),col=new Float32Array(N*3),sz=new Float32Array(N),ph=new Float32Array(N),rnd=RNG(777),v=new THREE.Vector3(),cc=new THREE.Color();
 for(let i=0;i<N;i++){const band=i<7000;if(band){const lon=rnd()*TAU,lat=(rnd()+rnd()+rnd()-1.5)*0.11;v.set(Math.cos(lat)*Math.cos(lon),Math.sin(lat),Math.cos(lat)*Math.sin(lon)).applyQuaternion(GAL_Q)}
  else{const u=rnd()*2-1,a=rnd()*TAU,r=Math.sqrt(1-u*u);v.set(r*Math.cos(a),u,r*Math.sin(a))}v.multiplyScalar(1000);pos[i*3]=v.x;pos[i*3+1]=v.y;pos[i*3+2]=v.z;
  const m=Math.pow(rnd(),band?10:6),bright=rnd()<0.0035;sz[i]=0.7+m*4.5+(bright?3.5:0);
  const t=rnd();cc.setHex(t<0.08?0x9bb0ff:t<0.25?0xcad7ff:t<0.55?0xf8f7ff:t<0.78?0xfff4e8:t<0.93?0xffd2a1:0xffad6f);const b=(band?0.25:0.35)+m*0.9+(bright?0.6:0);
  col[i*3]=cc.r*b;col[i*3+1]=cc.g*b;col[i*3+2]=cc.b*b;ph[i]=rnd()*TAU}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('scol',new THREE.BufferAttribute(col,3));g.setAttribute('size',new THREE.BufferAttribute(sz,1));g.setAttribute('phase',new THREE.BufferAttribute(ph,1));
 const mat=new THREE.ShaderMaterial({uniforms:skyNight,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
  vertexShader:'attribute float size;attribute float phase;attribute vec3 scol;uniform float uTime;uniform float uPR;uniform float uN;varying vec3 vC;varying float vS;\nvoid main(){vec4 mv=modelViewMatrix*vec4(position,1.0);gl_Position=projectionMatrix*mv;vec3 wd=normalize((modelMatrix*vec4(position,0.0)).xyz);float alt=wd.y;\nfloat tw=1.0+(0.4*(1.0-clamp(alt*2.5,0.0,1.0))+0.1)*sin(uTime*(2.0+phase*1.7)+phase*7.0);\nvC=scol*tw*uN*smoothstep(-0.02,0.12,alt)*mix(0.55,1.0,clamp(alt*3.0,0.0,1.0));vS=size;gl_PointSize=max(1.0,size*uPR*2.0);}',
  fragmentShader:'varying vec3 vC;varying float vS;\nvoid main(){vec2 d=gl_PointCoord-0.5;float r=length(d);float a=exp(-r*r*70.0)+exp(-r*r*14.0)*0.3;if(vS>5.0)a+=(exp(-abs(d.x)*70.0)+exp(-abs(d.y)*70.0))*exp(-r*6.0)*0.6;if(a<0.01)discard;gl_FragColor=vec4(vC*a,1.0);}'});
 stars=new THREE.Points(g,mat);stars.frustumCulled=false;starGroup.add(stars)}
// Milky Way glow with dust lanes
{const W=1024,Hh=512,cv2=document.createElement('canvas');cv2.width=W;cv2.height=Hh;const x=cv2.getContext('2d'),img=x.createImageData(W,Hh);
 for(let j=0;j<Hh;j++){const lat=(j/Hh-0.5)*Math.PI;if(Math.abs(lat)>0.6)continue;for(let i=0;i<W;i++){const lon=i/W*TAU,dl=lon-Math.PI;
  const f=noise(lon*5,lat*22)*0.5+noise(lon*14+3,lat*55)*0.3+noise(lon*40,lat*130)*0.2;
  let I=Math.exp(-((lat/0.16)**2))*(0.45+0.75*f)*(1+1.8*Math.exp(-(dl*dl)/0.35-(lat*lat)/0.03));
  const lane=Math.exp(-(((lat-0.025*Math.sin(lon*3)-0.012)/0.028)**2))*(0.5+0.6*noise(lon*9,lat*40+7));I*=1-clamp(lane,0,0.85);I=clamp(I,0,1.6);
  const o=(j*W+i)*4,warm=Math.exp(-(dl*dl)/0.5);img.data[o]=clamp((150+70*warm)*I,0,255);img.data[o+1]=clamp((160+45*warm)*I,0,255);img.data[o+2]=clamp((200-30*warm)*I,0,255);img.data[o+3]=255}}
 x.putImageData(img,0,0);const tex=new THREE.CanvasTexture(cv2);
 const mw=new THREE.Mesh(new THREE.SphereGeometry(1150,64,32),new THREE.MeshBasicMaterial({map:tex,side:THREE.BackSide,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false,opacity:0}));mw.quaternion.copy(GAL_Q);mw.frustumCulled=false;mw.name='milkyway';starGroup.add(mw)}
// Andromeda galaxy (M31) with its companions M32 and M110
{const W=512,Hh=256,cv2=document.createElement('canvas');cv2.width=W;cv2.height=Hh;const x=cv2.getContext('2d'),img=x.createImageData(W,Hh);
 for(let j=0;j<Hh;j++)for(let i=0;i<W;i++){const px=(i/W-0.5)*2,py=(j/Hh-0.5)*2*(Hh/W),yy=py/0.3,r=Math.hypot(px,yy),th=Math.atan2(yy,px);
  const arms=0.55+0.45*Math.sin(2*th-Math.log(r+0.02)*5.5);
  let I=Math.exp(-r*16)*1.4+Math.exp(-r*r*22)*0.7+Math.exp(-r*3.4)*0.55*(0.65+0.35*arms)*(0.8+0.4*noise(px*30,yy*30));
  const dust=Math.exp(-(((r-0.42)/0.035)**2))+Math.exp(-(((r-0.62)/0.03)**2))*0.8;I*=1-clamp(dust*(py>0?0.75:0.25)*(0.6+0.4*noise(px*20+5,yy*20)),0,0.85);
  I*=smooth(1.0,0.72,r);I+=Math.exp(-(((px-0.13)/0.035)**2+((py-0.09)/0.035)**2))*0.6+Math.exp(-(((px+0.22)/0.07)**2+((py+0.17)/0.035)**2))*0.25;
  if(hash3(i,j,11)>0.996)I+=0.6;const warm=Math.exp(-r*5),o=(j*W+i)*4;
  img.data[o]=clamp((190+65*warm)*I,0,255);img.data[o+1]=clamp((200+40*warm)*I,0,255);img.data[o+2]=clamp((255-50*warm)*I,0,255);img.data[o+3]=255}
 x.putImageData(img,0,0);const tex=new THREE.CanvasTexture(cv2);
 const m31=new THREE.Mesh(new THREE.PlaneGeometry(110,55),new THREE.MeshBasicMaterial({map:tex,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false,opacity:0}));
 const dA=new THREE.Vector3(0.35,0.8,0.5).normalize();m31.position.copy(dA).multiplyScalar(1000);m31.lookAt(0,0,0);m31.rotateZ(0.65);m31.frustumCulled=false;m31.name='m31';starGroup.add(m31)}
const _sq=new THREE.Quaternion();
function updateNightSky(dt,cp,nf){skyNight.uTime.value+=dt;skyNight.uN.value=nf;skyNight.uPR.value=pixelScale;starGroup.visible=nf>0.005;if(!starGroup.visible)return;
 starGroup.position.copy(cp);starGroup.quaternion.setFromAxisAngle(POLE,(totalT%DAYLEN)/DAYLEN*TAU);
 starGroup.getObjectByName('milkyway').material.opacity=nf*0.6;starGroup.getObjectByName('m31').material.opacity=nf*0.95}
const cloudG=merge([part(G.ico,0,0,0,10,5,8),part(G.ico,9,-1,2,8,4.2,6.5),part(G.ico,-9,-1,-1,7.5,4.5,6.5),part(G.ico,3,3.2,-2,6.5,4,5.5),part(G.ico,-3,2.4,3,6,3.6,5),part(G.ico,14,-2,-2,5,3,4)]);
const cloudMat=new THREE.MeshLambertMaterial({vertexColors:true,emissive:0x5a5a5a});
const NCL=190,clouds=new THREE.InstancedMesh(cloudG,cloudMat,NCL);clouds.frustumCulled=false;scene.add(clouds);
// each cloud has its own cover threshold: fair-weather puffs first, then bigger, lower, flatter storm clouds until the sky is full
const cloudD=[];for(let i=0;i<NCL;i++){const f=i/NCL;cloudD.push({x:rr(-800,800),z:rr(-800,800),y:rr(150,230)-f*45,s:lerp(rr(0.8,1.9),rr(2.2,3.6),f),ry:R()*TAU,th:f*0.92,p:0,flat:lerp(1,0.6,f)})}
// precipitation & ambient particles
const NR=2600,rainPos=new Float32Array(NR*6);for(let i=0;i<NR;i++){rainPos[i*6]=rr(-35,35);rainPos[i*6+1]=rr(0,30);rainPos[i*6+2]=rr(-35,35)}
const rainGeo=new THREE.BufferGeometry();rainGeo.setAttribute('position',new THREE.BufferAttribute(rainPos,3));
const rainMat=new THREE.LineBasicMaterial({color:0xb8cde4,transparent:true,opacity:0.5});const rain=new THREE.LineSegments(rainGeo,rainMat);rain.frustumCulled=false;scene.add(rain);
const NSN=3000,snowPos=new Float32Array(NSN*3);for(let i=0;i<NSN;i++){snowPos[i*3]=rr(-40,40);snowPos[i*3+1]=rr(0,30);snowPos[i*3+2]=rr(-40,40)}
const snowGeo=new THREE.BufferGeometry();snowGeo.setAttribute('position',new THREE.BufferAttribute(snowPos,3));const snowMat=new THREE.PointsMaterial({color:0xffffff,size:2.5,sizeAttenuation:false,transparent:true,opacity:0.95});
const snow=new THREE.Points(snowGeo,snowMat);snow.frustumCulled=false;scene.add(snow);
const NFF=140,ffPos=new Float32Array(NFF*3),ffVel=new Float32Array(NFF*3);const ffGeo=new THREE.BufferGeometry();ffGeo.setAttribute('position',new THREE.BufferAttribute(ffPos,3));
const ffMat=new THREE.PointsMaterial({color:0xd8ff7a,size:3,sizeAttenuation:false,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false});const fireflies=new THREE.Points(ffGeo,ffMat);fireflies.frustumCulled=false;scene.add(fireflies);
const NLF=160,lfPos=new Float32Array(NLF*3);const lfGeo=new THREE.BufferGeometry();lfGeo.setAttribute('position',new THREE.BufferAttribute(lfPos,3));
const lfMat=new THREE.PointsMaterial({color:0xe8822a,size:3,sizeAttenuation:false,transparent:true,opacity:0});const leaves=new THREE.Points(lfGeo,lfMat);leaves.frustumCulled=false;scene.add(leaves);
let ambInit=false,flash=0;
function seedAmbient(cp){for(let i=0;i<NFF;i++){const x=cp.x+rr(-30,30),z=cp.z+rr(-30,30);ffPos[i*3]=x;ffPos[i*3+2]=z;ffPos[i*3+1]=getH(x,z)+rr(0.4,2.5)}for(let i=0;i<NLF;i++){lfPos[i*3]=cp.x+rr(-30,30);lfPos[i*3+1]=cp.y+rr(-2,14);lfPos[i*3+2]=cp.z+rr(-30,30)}ambInit=true}
const C3=h=>new THREE.Color(h);
const SKYC={dayTop:C3(0x3f86de),dayHor:C3(0xc4e4ff),duskTop:C3(0x48609e),duskHor:C3(0xffa066),nightTop:C3(0x04060f),nightHor:C3(0x17213b),ovTop:C3(0x7d8794),ovHor:C3(0xaeb6bf),ovNTop:C3(0x07090d),ovNHor:C3(0x1b1f26),fog:C3(0xa9b2bb)};
const _t1=new THREE.Color(),_t2=new THREE.Color(),_cp=new THREE.Vector3();
function updateSky(dt){const c=cyc(),day=c<HALFDAY,p=day?c/HALFDAY:(c-HALFDAY)/HALFDAY,dl=day?clamp(Math.sin(Math.PI*p)*3.2,0,1):0,W=weather.cur;
 const duskF=day?clamp(1-Math.abs(dl-0.3)/0.5,0,1)*(dl<0.95?1:0):0;
 const ang=Math.PI*p,dir=_v.set(Math.cos(ang),Math.sin(ang)*0.95,0.3).normalize();
 camera.getWorldPosition(_cp);const cp=_cp;
 const inside=inCave;skyDome.visible=sunM.visible=moonM.visible=clouds.visible=!inside;if(inside)starGroup.visible=false;
 if(inside){rain.visible=snow.visible=fireflies.visible=leaves.visible=false;sun.castShadow=false;sun.intensity=0;return}
 skyDome.position.copy(cp);
 // colours
 const top=skyU.top.value,hor=skyU.hor.value,cl=W.cloud;
 top.copy(SKYC.nightTop).lerp(SKYC.dayTop,dl).lerp(SKYC.duskTop,duskF*0.6);hor.copy(SKYC.nightHor).lerp(SKYC.dayHor,dl).lerp(SKYC.duskHor,duskF*0.75);
 _t1.copy(SKYC.ovNTop).lerp(SKYC.ovTop,dl);_t2.copy(SKYC.ovNHor).lerp(SKYC.ovHor,dl);top.lerp(_t1,cl*0.85);hor.lerp(_t2,cl*0.8);
 if(SEASON===3){top.lerp(_t1.setHex(0x9fb2c4),0.15*dl);hor.lerp(_t1.setHex(0xdfe7ee),0.2*dl)}
 top.multiplyScalar(1-W.dark*0.45);hor.multiplyScalar(1-W.dark*0.4);
 if(W.fog>0.05)hor.lerp(_t1.copy(SKYC.fog).multiplyScalar(0.25+0.75*dl),W.fog*0.7);
 if(flash>0){flash-=dt;top.lerp(_t1.setHex(0xe8eeff),0.7);hor.lerp(_t1,0.7)}
 skyU.sunDir.value.copy(dir);skyU.sunCol.value.setHex(day?0xffd9a0:0x8090b0).multiplyScalar(day?1:0.35);skyU.glow.value=(1-cl*0.85)*(day?1:0.5);
 // biome atmosphere: every biome has its own fog colour and thickness, and the air shifts gradually as you walk from one into the next
 {const k=vK(player.x,player.z);let s=0;for(let b=0;b<5;b++)s+=BW[b][k];if(s>0)for(let b=0;b<5;b++)bioFog.w[b]+=(BW[b][k]/s-bioFog.w[b])*Math.min(1,dt*0.6)}
 let bS=0,bF=0,bN=0;_t2.setRGB(0,0,0);for(let b=0;b<5;b++){const w=bioFog.w[b],F=BIOFOG[b];bS+=w*F[1];bF+=w*F[2];bN+=w*F[3];_t1.setHex(F[0]);_t2.r+=_t1.r*w*F[1];_t2.g+=_t1.g*w*F[1];_t2.b+=_t1.b*w*F[1]}
 if(bS>0.001){_t2.multiplyScalar((0.16+0.84*dl)*(1-W.dark*0.4)/bS);hor.lerp(_t2,bS*(1-W.fog*0.6))}
 scene.fog.color.copy(hor);
 let far=day?1100:620;far*=bF;far*=1-0.5*Math.max(W.rain,W.snow);far=lerp(far,75,Math.pow(W.fog,0.8));scene.fog.far=far;scene.fog.near=lerp(bN,1,W.fog);
 // lights
 // the sun and moon sit behind every mountain (just inside the far plane) so terrain always hides them
 if(day){sunM.position.copy(cp).addScaledVector(dir,1650);moonM.position.set(0,-3000,0)}else{moonM.position.copy(cp).addScaledVector(dir,1650);sunM.position.set(0,-3000,0)}
 sun.position.copy(cp).addScaledVector(dir,160);sun.target.position.copy(cp);sun.castShadow=shadowsOn&&(day?dl>0.05:true);
 const el=day?dir.y:0,warmF=1-smooth(0.02,0.45,el);
 sun.color.setHex(day?0xfff4e6:0x9fb4ff);if(day)sun.color.lerp(_t1.setHex(0xff7a3a),warmF*0.85);
 sun.intensity=(day?0.15+1.2*dl:0.3)*(1-cl*0.55)*(1-W.dark*0.3)+(flash>0?1.5:0);
 // fake global illumination: sky fill from the sky's own colour, warm/green bounce light from the ground below
 hemi.intensity=(0.27+0.36*dl+cl*0.2*dl)*(1-W.dark*0.35)+(flash>0?1:0);hemi.color.copy(top).lerp(hor,0.5).lerp(_t1.setHex(0xffffff),0.3);
 const gb=SEASON===3?0xd8e2ea:SEASON===2?0xb08848:0x6f9a48;hemi.groundColor.setHex(gb).multiplyScalar(0.55+0.45*dl).lerp(sun.color,0.25*dl);
 bounce.position.copy(cp).addScaledVector(dir,-60);bounce.position.y=cp.y-70;bounce.color.setHex(gb).multiply(sun.color);
 {const lv=day?0.42+0.72*dl:0.22;billMat.color.setRGB(lv,lv,lv).multiply(_t1.copy(sun.color).lerp(_gc3.setRGB(1,1,1),0.5)).multiplyScalar(1-cl*0.25)}
 bounce.intensity=day?(0.16*dl+0.04)*(1-cl*0.5)*(SEASON===3?1.4:1):0.04;
 amb.intensity=0.05+(1-dl)*0.12;
 updateNightSky(dt,cp,clamp(1-dl*1.4,0,1)*(1-cl*0.92)*(1-W.fog*0.9));
 sunM.material.color.setHex(0xffffff).lerp(_t1.setHex(0xff8a4a),warmF*0.9).multiplyScalar(1-cl*0.75);{const s=205*SUN_SCALE*(1+0.2*warmF)*(1+Math.sin(totalT*3.1)*0.012+Math.sin(totalT*7.3)*0.006);sunM.scale.set(s,s,1);sunM.material.rotation+=dt*0.02}
 waterMat.color.setHex(!day?0x1c3f66:SEASON===3?0x7ab2d6:0x3e9fd6).lerp(_t1.setHex(0x5f7a8a),cl*0.4);waterU.uDeep.value.copy(waterMat.color).multiplyScalar(0.8);waterU.uShal.value.setHex(SEASON===3?0xa8e2ea:0x6ad8d0).multiplyScalar(day?0.25+0.75*dl:0.22).lerp(_t1.setHex(0x6f8a90),cl*0.3);
 winMat.color.setHex(0x3a4650).lerp(_t1.setHex(0xffc86a),clamp((1-dl)*1.3+W.dark,0,1));
 // clouds
 const ncl=NCL;clouds.count=NCL;const cov=clamp(0.12+cl*0.95,0,1);cloudMat.color.setHex(0xffffff).lerp(_t1.setHex(0x5e6670),W.dark*1.4).multiplyScalar(0.35+0.65*dl);cloudMat.emissive.setHex(0x5a5a5a).multiplyScalar(0.3+0.7*dl);
 for(let i=0;i<ncl;i++){const d=cloudD[i];const want=smooth(d.th,d.th+0.08,cov);d.p+=(want-d.p)*Math.min(1,dt*0.025);d.x+=dt*(3+W.wind*10);if(d.x-cp.x>800)d.x-=1600;if(d.x-cp.x<-800)d.x+=1600;if(d.z-cp.z>800)d.z-=1600;if(d.z-cp.z<-800)d.z+=1600;const g=d.p<0.01?0.0001:d.s*(0.25+0.75*d.p);setM(d.x,d.y-cl*30,d.z,g*(1+cl*0.5),g*(1+cl*0.25)*d.flat,g*(1+cl*0.5),d.ry);clouds.setMatrixAt(i,_m)}clouds.instanceMatrix.needsUpdate=true;
 // precipitation
 if(!ambInit)seedAmbient(cp);
 const rn=W.rain;rain.visible=rn>0.02;if(rain.visible){rain.position.set(cp.x,cp.y-12,cp.z);rainMat.opacity=0.25+rn*0.35;const n=Math.floor(NR*rn),wx=W.wind*6;
  for(let i=0;i<n;i++){const o=i*6;rainPos[o+1]-=dt*(24+rn*10);rainPos[o]+=wx*dt;if(rainPos[o+1]<0){rainPos[o+1]+=30;rainPos[o]=rr(-35,35);rainPos[o+2]=rr(-35,35)}if(rainPos[o]>35)rainPos[o]-=70;rainPos[o+3]=rainPos[o]-wx*0.05;rainPos[o+4]=rainPos[o+1]+0.9+rn*0.4;rainPos[o+5]=rainPos[o+2]}
  rainGeo.setDrawRange(0,n*2);rainGeo.attributes.position.needsUpdate=true}
 const sn=W.snow;snow.visible=sn>0.02;if(snow.visible){snow.position.set(cp.x,cp.y-10,cp.z);const n=Math.floor(NSN*sn),wx=W.wind*(sn>0.8?9:2);
  for(let i=0;i<n;i++){snowPos[i*3+1]-=dt*(2.2+sn*1.5);snowPos[i*3]+=(Math.sin(totalT*0.7+i)*0.4+wx)*dt;if(snowPos[i*3+1]<0)snowPos[i*3+1]+=30;if(snowPos[i*3]>40)snowPos[i*3]-=80;if(snowPos[i*3]<-40)snowPos[i*3]+=80}
  snowGeo.setDrawRange(0,n);snowGeo.attributes.position.needsUpdate=true}
 const ffOn=!day&&(SEASON===0||SEASON===1)&&rn<0.2;ffMat.opacity=lerp(ffMat.opacity,ffOn?0.95:0,Math.min(1,dt*0.5));fireflies.visible=ffMat.opacity>0.02;
 if(fireflies.visible){for(let i=0;i<NFF;i++){const o=i*3;ffVel[o]+=rr(-1,1)*dt;ffVel[o+1]+=rr(-1,1)*dt;ffVel[o+2]+=rr(-1,1)*dt;ffPos[o]+=ffVel[o]*dt;ffPos[o+1]+=ffVel[o+1]*dt*0.5;ffPos[o+2]+=ffVel[o+2]*dt;ffVel[o]*=0.98;ffVel[o+1]*=0.98;ffVel[o+2]*=0.98;
   if(Math.abs(ffPos[o]-cp.x)>32||Math.abs(ffPos[o+2]-cp.z)>32){ffPos[o]=cp.x+rr(-30,30);ffPos[o+2]=cp.z+rr(-30,30);ffPos[o+1]=getH(ffPos[o],ffPos[o+2])+rr(0.4,2.5)}}ffMat.size=2+Math.sin(totalT*3)*1;ffGeo.attributes.position.needsUpdate=true}
 const lfOn=day&&SEASON===2&&rn<0.5;lfMat.opacity=lerp(lfMat.opacity,lfOn?0.9:0,Math.min(1,dt*0.5));leaves.visible=lfMat.opacity>0.02;
 if(leaves.visible){for(let i=0;i<NLF;i++){const o=i*3;lfPos[o+1]-=dt*1.1;lfPos[o]+=(Math.sin(totalT*1.3+i)*0.8+W.wind*2)*dt;lfPos[o+2]+=Math.cos(totalT+i*0.7)*0.5*dt;if(lfPos[o+1]<cp.y-3||Math.abs(lfPos[o]-cp.x)>32){lfPos[o]=cp.x+rr(-30,30);lfPos[o+1]=cp.y+rr(6,14);lfPos[o+2]=cp.z+rr(-30,30)}}lfGeo.attributes.position.needsUpdate=true}
 // lightning
 if(W.thunder>0.5&&R()<dt*0.07){flash=0.18;setTimeout(()=>sfx('thunder'),rr(300,1800))}}

// ---- waterfalls & cave entrances ----
// ---- flowing rivers: a ribbon of water that follows each river's downhill surface ----
let fallTex=null;const riverMeshes=[];
function buildFalls(){const cvs=document.createElement('canvas');cvs.width=32;cvs.height=128;const x=cvs.getContext('2d');x.fillStyle='#d8eefa';x.fillRect(0,0,32,128);
 for(let i=0;i<70;i++){const px=Math.floor(hash3(i,1,9)*32),py=Math.floor(hash3(i,2,9)*128),len=4+Math.floor(hash3(i,3,9)*18);x.fillStyle=hash3(i,4,9)>0.5?'#ffffff':'#a9d3ee';x.fillRect(px,py,1+Math.floor(hash3(i,5,9)*2),len)}
 fallTex=new THREE.CanvasTexture(cvs);fallTex.wrapS=fallTex.wrapT=THREE.RepeatWrapping;fallTex.magFilter=THREE.NearestFilter;fallTex.minFilter=THREE.NearestFilter;
 riverU.tStk.value=fallTex;const mat=riverMat;
 const shal=new THREE.Color(0x5fc8c0),mid=new THREE.Color(0x4aa6c8),deep=new THREE.Color(0x2f7fb8),foam=new THREE.Color(0xf4fbff),cc=new THREE.Color();
 for(const rv of rivers){const P=rv.P,S=rv.S,ie=rv.iEdge,end=Math.min(P.length-1,ie+12),pos=[],uv=[],col=[],al=[],fo=[],dp=[],idx=[];let vacc=0;
  for(let i=0;i<=end;i++){const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz)||1,px=-dz/L,pz=dx/L;
   const flare=1+1.6*smooth(ie-14,ie+8,i),w=(rv.W[i]*1.35+1)*flare,y=S[i]+0.05,fade=1-smooth(ie-5,end,i);
   // each side of the ribbon stops just inside its own bank instead of using one fixed width
   const fit=sd=>{for(let d=0.6;d<w;d+=0.4)if(getH(P[i][0]+px*d*sd,P[i][1]+pz*d*sd)>y+0.02)return d+0.7;return w},wS=[fit(-1),0,fit(1)];
   if(i>0){const q=P[i-1];vacc+=Math.hypot(P[i][0]-q[0],P[i][1]-q[1],S[i]-S[i-1])}
   const st=clamp((S[Math.max(0,i-2)]-S[Math.min(end,i+2)])/5,0,1);
   for(const sd of[-1,0,1]){cc.copy(sd?shal:mid);if(!sd)cc.lerp(deep,0.35*smooth(0,0.3,i/P.length));cc.lerp(foam,Math.min(1,st*1.4));
    const ws=wS[sd+1];pos.push(P[i][0]+px*ws*sd,y,P[i][1]+pz*ws*sd);uv.push(sd*ws/2.5,vacc/6);col.push(cc.r,cc.g,cc.b);al.push(fade*(sd?0.9:1));fo.push(Math.min(1,st*1.4));dp.push(sd?0.03:0.9+0.5*Math.min(1,rv.W[i]/5))}}
  for(let i=0;i<end;i++){const a=i*3;idx.push(a,a+3,a+1,a+1,a+3,a+4,a+1,a+4,a+2,a+2,a+4,a+5)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setAttribute('aA',new THREE.Float32BufferAttribute(al,1));g.setAttribute('aF',new THREE.Float32BufferAttribute(fo,1));g.setAttribute('aD',new THREE.Float32BufferAttribute(dp,1));g.setIndex(idx);g.computeVertexNormals();g.computeBoundingSphere();
  const m=new THREE.Mesh(g,mat);m.renderOrder=2;m.layers.set(WLAYER);world.add(m);riverMeshes.push(m)}
 const fm=new THREE.MeshBasicMaterial({color:0xf4fbff});
 for(const f of falls){const foamM=new THREE.Mesh(merge([part(G.ico,0,0,0,1.6,0.45,1.6),part(G.ico,1.3,0,0.7,1,0.35,1),part(G.ico,-1.1,0,-0.6,1.1,0.35,1.1)],false),fm);
  const rv=rivers[f.rv],j=Math.min(rv.P.length-1,f.i+3);foamM.position.set(rv.P[j][0],rv.S[j]+0.1,rv.P[j][1]);f.fx=rv.P[j][0];f.fz=rv.P[j][1];f.fy=rv.S[j];world.add(foamM);f.foam=foamM}}
function buildCaveEntrances(){const geo=merge([part(G.box,0,1.6,0,3.2,3.6,3,0x0a0a0d),part(G.dode,-2.2,1.2,1.2,1.3,2,1.3,0x6d6a66),part(G.dode,2.2,1.3,1.2,1.3,2.2,1.3,0x6d6a66),part(G.dode,0,3.8,1.2,2.6,1,1.4,0x77736d),part(G.box,-1.5,0.4,1.7,0.18,1.2,0.18,0x6b4a2e),part(G.box,1.5,0.4,1.7,0.18,1.2,0.18,0x6b4a2e),part(G.box,0,1.05,1.7,3.2,0.18,0.18,0x6b4a2e)]);
 const torch=merge([part(G.box,0,0,0,0.1,0.6,0.1,0x6b4a2e)]),fl=new THREE.MeshBasicMaterial({color:0xffb14a});
 // cave mouths open in the rock walls of the highlands: find stretches of real cliff (no ramp, a good drop, dry ground at the foot) and spread the caves along them
 const spots=[];for(const P of plateaus)for(let i=0;i<72;i++){const a=i/72*TAU,ca=Math.cos(a),sa=Math.sin(a);let lo=P.r*0.3,hi=P.r*1.9;for(let k=0;k<22;k++){const mid=(lo+hi)/2;if(platEdge(P,P.x+ca*mid,P.z+sa*mid)>0)lo=mid;else hi=mid}
   const ex=P.x+ca*lo,ez=P.z+sa*lo,fx=P.x+ca*(lo+9),fz=P.z+sa*(lo+9);if(platRamp(P,ex,ez)>0.04||waterType(fx,fz)||getH(P.x+ca*(lo-4),P.z+sa*(lo-4))-getH(fx,fz)<6||slopeAt(fx,fz)>1.6)continue;spots.push({x:P.x+ca*(lo+5.2),z:P.z+sa*(lo+5.2),a:Math.atan2(-sa,-ca)})}
 const used=[];
 for(const c of caves){let best=null,bd=-1;for(const s of spots){let d=1e9;for(const u of used)d=Math.min(d,Math.hypot(u.x-s.x,u.z-s.z));if(d>bd){bd=d;best=s}}
  if(!best||bd<14){c.x=c.z=9999;c.y=0;c.none=true;continue}used.push(best);c.x=best.x;c.z=best.z;c.a=best.a;c.y=getH(c.x-Math.cos(c.a)*3,c.z-Math.sin(c.a)*3);
  const m=new THREE.Mesh(geo,MV);m.position.set(c.x,c.y-0.6,c.z);m.rotation.y=Math.atan2(-Math.cos(c.a),-Math.sin(c.a));m.castShadow=true;world.add(m);
  for(const s of[-1,1]){const t=new THREE.Mesh(torch,MV);t.position.set(s*2,2,2);m.add(t);const f=new THREE.Mesh(flameG,fl);f.scale.setScalar(0.35);f.position.set(s*2,2.25,2);m.add(f)}
  flattenAt(c.x-Math.cos(c.a)*3,c.z-Math.sin(c.a)*3,3);clearTrees(c.x-Math.cos(c.a)*5,c.z-Math.sin(c.a)*5,7)}}

// ================= POST-PROCESSING: ambient occlusion, bloom, colour grading =================
const POST_VS='varying vec2 vUv;void main(){vUv=position.xy*0.5+0.5;gl_Position=vec4(position.xy,0.0,1.0);}';
const POST_AO='uniform sampler2D tDepth;uniform vec2 uRes;uniform float cN;uniform float cF;uniform float uScale;varying vec2 vUv;\nfloat lin(vec2 uv){float z=texture2D(tDepth,uv).x*2.0-1.0;return 2.0*cN*cF/(cF+cN-z*(cF-cN));}\nfloat rnd(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}\nvoid main(){float d=lin(vUv);if(d>500.0){gl_FragColor=vec4(1.0);return;}float a=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(0.06711056,0.00583715))))*6.2831;float occ=0.0;float rad=clamp(uScale/d,1.5,48.0);\nfor(int i=0;i<12;i++){float fi=float(i);float ang=a+fi*2.39996;float r=rad*(0.2+0.8*fract(fi*0.618+0.3));vec2 off=vec2(cos(ang),sin(ang))*r/uRes;float s=lin(clamp(vUv+off,0.001,0.999));float diff=d-s;occ+=smoothstep(0.03+d*0.002,0.35+d*0.004,diff)*(1.0-smoothstep(1.2+d*0.01,2.6+d*0.02,diff));}\nfloat ao=1.0-occ/12.0*1.15;ao=mix(ao,1.0,smoothstep(60.0,140.0,d));gl_FragColor=vec4(vec3(clamp(ao,0.0,1.0)),1.0);}';
const POST_BRIGHT='uniform sampler2D tCol;varying vec2 vUv;void main(){vec3 c=texture2D(tCol,vUv).rgb;float l=dot(c,vec3(0.2126,0.7152,0.0722));gl_FragColor=vec4(c*smoothstep(0.9,1.0,l)*step(0.0,max(c.r,max(c.g,c.b))-0.93),1.0);}';
const POST_BLUR='uniform sampler2D tCol;uniform vec2 uDir;varying vec2 vUv;void main(){vec3 c=texture2D(tCol,vUv).rgb*0.227;c+=(texture2D(tCol,vUv+uDir*1.385).rgb+texture2D(tCol,vUv-uDir*1.385).rgb)*0.316;c+=(texture2D(tCol,vUv+uDir*3.231).rgb+texture2D(tCol,vUv-uDir*3.231).rgb)*0.07;gl_FragColor=vec4(c,1.0);}';
const POST_COMP='uniform sampler2D tCol;uniform sampler2D tAO;uniform sampler2D tDepth;uniform float cN;uniform float cF;uniform sampler2D tBloom;uniform vec2 uRes;uniform float uBloom;uniform sampler2D tRays;uniform vec3 uRayCol;uniform float uRay;uniform float uAO;uniform float uSat;uniform float uCon;uniform vec3 uTint;uniform vec3 uShadow;varying vec2 vUv;\nfloat lin(vec2 uv){float z=texture2D(tDepth,uv).x*2.0-1.0;return 2.0*cN*cF/(cF+cN-z*(cF-cN));}\nvoid main(){vec3 c=texture2D(tCol,vUv).rgb;float d0=lin(vUv);float ao=0.0,ws=0.0;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 o=vec2(float(x),float(y))/uRes;float w=exp(-abs(lin(vUv+o)-d0)/(0.02*d0+0.02));ao+=texture2D(tAO,vUv+o).r*w;ws+=w;}ao=ws>0.001?ao/ws:1.0;\nc*=mix(1.0,ao,uAO);c+=texture2D(tBloom,vUv).rgb*uBloom;c+=texture2D(tRays,vUv).r*uRayCol*uRay;float l=dot(c,vec3(0.2126,0.7152,0.0722));c=mix(vec3(l),c,uSat);c=(c-0.5)*uCon+0.5;c*=uTint;c=mix(c*uShadow,c,smoothstep(0.0,0.26,l));vec2 q=vUv-0.5;c*=1.0-dot(q,q)*0.5;gl_FragColor=vec4(clamp(c,0.0,1.0),1.0);}';
// light shafts ("god rays"): sky pixels near the sun are blurred outward from the sun's screen position, so trunks, leaves,
// grass and rocks in front of a low sun cut visible beams of light through the air
const POST_ROCC='uniform sampler2D tCol;uniform sampler2D tDepth;uniform vec2 uSun;uniform float uAsp;varying vec2 vUv;\nvoid main(){float z=texture2D(tDepth,vUv).x;float sky=step(0.99999,z);vec2 d=vUv-uSun;d.x*=uAsp;float r=length(d);vec3 c=texture2D(tCol,vUv).rgb;float l=dot(c,vec3(0.3,0.5,0.2));\nfloat v=sky*(exp(-r*9.0)*1.1+exp(-r*2.6)*0.14)*clamp(l*1.3,0.25,1.2);gl_FragColor=vec4(vec3(v),1.0);}';
const POST_RAYS='uniform sampler2D tCol;uniform vec2 uSun;uniform float uLen;varying vec2 vUv;\nvoid main(){vec2 dl=(vUv-uSun)*uLen/40.0;vec2 uv=vUv;float ill=1.0;vec3 s=vec3(0.0);float j=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);uv-=dl*j;\nfor(int i=0;i<40;i++){uv-=dl;s+=texture2D(tCol,clamp(uv,0.001,0.999)).rgb*ill;ill*=0.955;}gl_FragColor=vec4(s/18.0,1.0);}';
const post={on:true,rt:null,ao:null,b1:null,b2:null,r1:null,r2:null,rl:null,wc:null,w:0,h:0,rays:0};
const fsGeo=new THREE.BufferGeometry();fsGeo.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));
const fsCam=new THREE.OrthographicCamera(-1,1,1,-1,0,1),fsScene=new THREE.Scene(),fsMesh=new THREE.Mesh(fsGeo,MV);fsMesh.frustumCulled=false;fsScene.add(fsMesh);
const pm=(fs,u)=>new THREE.ShaderMaterial({uniforms:u,vertexShader:POST_VS,fragmentShader:fs,depthTest:false,depthWrite:false});
const aoMat=pm(POST_AO,{tDepth:{value:null},uRes:{value:new THREE.Vector2()},cN:{value:camera.near},cF:{value:camera.far},uScale:{value:100}});
const brightMat=pm(POST_BRIGHT,{tCol:{value:null}}),blurMat=pm(POST_BLUR,{tCol:{value:null},uDir:{value:new THREE.Vector2()}});
const compMat=pm(POST_COMP,{tCol:{value:null},tAO:{value:null},tBloom:{value:null},uRes:{value:new THREE.Vector2()},tDepth:{value:null},cN:{value:camera.near},cF:{value:camera.far},uBloom:{value:0.35},tRays:{value:null},uRayCol:{value:new THREE.Color(1,0.8,0.55)},uRay:{value:0},uAO:{value:0.55},uSat:{value:1.08},uCon:{value:1.06},uTint:{value:new THREE.Vector3(1,1,1)},uShadow:{value:new THREE.Vector3(0.92,0.96,1.05)}});
const roccMat=pm(POST_ROCC,{tCol:{value:null},tDepth:{value:null},uSun:{value:new THREE.Vector2()},uAsp:{value:1}}),raysMat=pm(POST_RAYS,{tCol:{value:null},uSun:{value:new THREE.Vector2()},uLen:{value:0.9}});
const _ds=new THREE.Vector2(),_sv=new THREE.Vector3(),_cf=new THREE.Vector3();
function postTargets(){renderer.getDrawingBufferSize(_ds);const w=Math.max(2,_ds.x|0),h=Math.max(2,_ds.y|0);if(w===post.w&&h===post.h&&post.rt)return;post.w=w;post.h=h;
 for(const k of['rt','ao','b1','b2','r1','r2','rl','wc'])if(post[k]){if(post[k].depthTexture)post[k].depthTexture.dispose();post[k].dispose()}
 const o={minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,format:THREE.RGBAFormat};
 post.rt=new THREE.WebGLRenderTarget(w,h,o);post.rt.depthTexture=new THREE.DepthTexture(w,h);post.rt.depthTexture.type=THREE.UnsignedIntType;
 post.ao=new THREE.WebGLRenderTarget(Math.max(1,w>>1),Math.max(1,h>>1),o);post.b1=new THREE.WebGLRenderTarget(Math.max(1,w>>2),Math.max(1,h>>2),o);post.b2=new THREE.WebGLRenderTarget(Math.max(1,w>>2),Math.max(1,h>>2),o);post.r1=new THREE.WebGLRenderTarget(Math.max(1,w>>2),Math.max(1,h>>2),o);post.r2=new THREE.WebGLRenderTarget(Math.max(1,w>>2),Math.max(1,h>>2),o);
 post.rl=new THREE.WebGLRenderTarget(Math.max(1,(w/3)|0),Math.max(1,(h/3)|0),o);post.wc=new THREE.WebGLRenderTarget(Math.max(1,w>>1),Math.max(1,h>>1),Object.assign({depthBuffer:false},o))}
function fsPass(mat,target){fsMesh.material=mat;renderer.setRenderTarget(target);renderer.render(fsScene,fsCam)}
function gradeFor(){const c=cyc(),day=c<HALFDAY,p=day?c/HALFDAY:0,dl=day?clamp(Math.sin(Math.PI*p)*3.2,0,1):0,W=weather.cur,u=compMat.uniforms;
 const warm=day?clamp(1-Math.abs(dl-0.3)/0.5,0,1)*(dl<0.95?1:0):0;
 if(inCave){u.uTint.value.set(1.02,0.98,1.04);u.uSat.value=1.05;u.uShadow.value.set(0.9,0.9,1.06);u.uBloom.value=0.5;u.uAO.value=0.7;return}
 u.uTint.value.set(1+0.06*warm-0.06*(1-dl),1-0.01*warm-0.03*(1-dl),1-0.08*warm+0.07*(1-dl));
 u.uSat.value=lerp(0.85,1.1,dl)*(1-W.cloud*0.12)*(1-W.fog*0.1);u.uCon.value=1.07-W.fog*0.08;u.uShadow.value.set(0.82,0.88,1.02+0.04*(1-dl));
 u.uBloom.value=0.3+0.2*(1-dl)+0.1*warm;u.uAO.value=0.55}
// the world mirrored in the water plane, drawn small: a virtual camera under the surface looking up, clipped at the waterline
const rflCam=new THREE.PerspectiveCamera(),_rp=new THREE.Vector3(),_rt=new THREE.Vector3(),_rq=new THREE.Vector4(),_rpl=new THREE.Plane(),_rcp=new THREE.Vector4(),_rm=new THREE.Matrix4();
function reflPass(){wShare.uReflOn.value=0;const lv=wet.lvl;if(lv==null||inCave)return;camera.updateMatrixWorld();camera.getWorldPosition(_rp);if(_rp.y<lv+0.08)return;
 _rm.extractRotation(camera.matrixWorld);_rt.set(0,0,-1).applyMatrix4(_rm).add(_rp);
 rflCam.position.set(_rp.x,2*lv-_rp.y,_rp.z);rflCam.up.set(0,1,0).applyMatrix4(_rm);rflCam.up.y*=-1;rflCam.lookAt(_rt.x,2*lv-_rt.y,_rt.z);
 rflCam.near=camera.near;rflCam.far=camera.far;rflCam.updateMatrixWorld();rflCam.matrixWorldInverse.copy(rflCam.matrixWorld).invert();rflCam.projectionMatrix.copy(camera.projectionMatrix);
 wShare.uReflMat.value.set(0.5,0,0,0.5,0,0.5,0,0.5,0,0,0.5,0.5,0,0,0,1).multiply(rflCam.projectionMatrix).multiply(rflCam.matrixWorldInverse);
 // oblique near plane so nothing below the waterline gets into the mirror image
 _rpl.set(_rt.set(0,1,0),-(lv+0.02)).applyMatrix4(rflCam.matrixWorldInverse);_rcp.set(_rpl.normal.x,_rpl.normal.y,_rpl.normal.z,_rpl.constant);const pe=rflCam.projectionMatrix.elements;
 _rq.set((Math.sign(_rcp.x)+pe[8])/pe[0],(Math.sign(_rcp.y)+pe[9])/pe[5],-1,(1+pe[10])/pe[14]);_rcp.multiplyScalar(2/_rcp.dot(_rq));pe[2]=_rcp.x;pe[6]=_rcp.y;pe[10]=_rcp.z+1;pe[14]=_rcp.w;
 rflCam.projectionMatrixInverse.copy(rflCam.projectionMatrix).invert();
 const sa=renderer.shadowMap.autoUpdate,vv=vm.visible;renderer.shadowMap.autoUpdate=false;vm.visible=false;
 renderer.setRenderTarget(post.rl);renderer.render(scene,rflCam);vm.visible=vv;renderer.shadowMap.autoUpdate=sa;wShare.tRefl.value=post.rl.texture;wShare.uReflOn.value=1}
const copyMat=pm('uniform sampler2D tCol;varying vec2 vUv;void main(){gl_FragColor=texture2D(tCol,vUv);}',{tCol:{value:null}});
function renderFrame(){if(!post.on){wShare.uRefrOn.value=0;wShare.uReflOn.value=0;camera.layers.enable(WLAYER);renderer.setRenderTarget(null);renderer.render(scene,camera);return}
 try{postTargets();wShare.uRes.value.set(post.w,post.h);reflPass();
  // 1. everything except water  2. keep a copy for the water to refract  3. water on top, reading that copy
  camera.layers.set(0);renderer.setRenderTarget(post.rt);renderer.render(scene,camera);const w=post.w,h=post.h;
  if(!inCave){copyMat.uniforms.tCol.value=post.rt.texture;fsPass(copyMat,post.wc);wShare.tRefr.value=post.wc.texture;wShare.uRefrOn.value=1;
   const sa=renderer.shadowMap.autoUpdate,ac=renderer.autoClear;renderer.shadowMap.autoUpdate=false;renderer.autoClear=false;camera.layers.set(WLAYER);const bg=scene.background;scene.background=null;
   renderer.setRenderTarget(post.rt);renderer.render(scene,camera);scene.background=bg;camera.layers.set(0);renderer.autoClear=ac;renderer.shadowMap.autoUpdate=sa}
  aoMat.uniforms.tDepth.value=post.rt.depthTexture;aoMat.uniforms.uRes.value.set(w>>1,h>>1);aoMat.uniforms.cF.value=camera.far;aoMat.uniforms.uScale.value=0.7*(h/4)/Math.tan(camera.fov*Math.PI/360);fsPass(aoMat,post.ao);
  brightMat.uniforms.tCol.value=post.rt.texture;fsPass(brightMat,post.b1);
  blurMat.uniforms.tCol.value=post.b1.texture;blurMat.uniforms.uDir.value.set(1/(w>>2),0);fsPass(blurMat,post.b2);
  blurMat.uniforms.tCol.value=post.b2.texture;blurMat.uniforms.uDir.value.set(0,1/(h>>2));fsPass(blurMat,post.b1);
  // light shafts: strongest at dawn and dusk when the sun is low and in view, faint at midday, none at night, in caves or under heavy cloud
  const sd=skyU.sunDir.value,W=weather.cur;let ray=0;
  if(!inCave&&sd.y>-0.06){camera.getWorldDirection(_cf);const face=_cf.dot(sd);camera.getWorldPosition(_sv);_sv.addScaledVector(sd,800).project(camera);
   const on=face>0.05&&Math.abs(_sv.x)<1.9&&Math.abs(_sv.y)<1.9;if(on){const low=smooth(0.5,0.06,sd.y)*smooth(-0.06,0.04,sd.y);ray=(0.18+0.82*low)*smooth(0.05,0.45,face)*(1-W.cloud*0.85)*(1-W.fog*0.7)*(1-Math.max(W.rain,W.snow)*0.6)*(1-smooth(1.0,1.9,Math.max(Math.abs(_sv.x),Math.abs(_sv.y))))}}
  post.rays=lerp(post.rays,ray,0.08);const u0=compMat.uniforms;u0.uRay.value=post.rays*1.15;
  if(post.rays>0.01){const su=_sv.x*0.5+0.5,sv=_sv.y*0.5+0.5;roccMat.uniforms.tCol.value=post.rt.texture;roccMat.uniforms.tDepth.value=post.rt.depthTexture;roccMat.uniforms.uSun.value.set(su,sv);roccMat.uniforms.uAsp.value=w/h;fsPass(roccMat,post.r1);
   raysMat.uniforms.tCol.value=post.r1.texture;raysMat.uniforms.uSun.value.set(su,sv);raysMat.uniforms.uLen.value=0.95;fsPass(raysMat,post.r2);
   raysMat.uniforms.tCol.value=post.r2.texture;raysMat.uniforms.uLen.value=0.35;fsPass(raysMat,post.r1);
   const low=smooth(0.45,0.05,sd.y);u0.uRayCol.value.setRGB(1,lerp(0.92,0.68,low),lerp(0.8,0.42,low))}
  u0.tRays.value=post.r1.texture;
  gradeFor();const u=compMat.uniforms;u.tCol.value=post.rt.texture;u.tDepth.value=post.rt.depthTexture;u.cF.value=camera.far;u.tAO.value=post.ao.texture;u.tBloom.value=post.b1.texture;u.uRes.value.set(w>>1,h>>1);fsPass(compMat,null);
  document.getElementById('vig2').style.display='none'}
 catch(err){console.warn('post-processing disabled',err);post.on=false;camera.layers.enable(WLAYER);wShare.uRefrOn.value=0;wShare.uReflOn.value=0;document.getElementById('vig2').style.display='';renderer.setRenderTarget(null);renderer.render(scene,camera)}}
