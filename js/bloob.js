// Loads the real Twinklebloobs models and moves their bones.
import * as T from 'three';
import {island} from './pack.js';
// Not used any more. It stays, with the four .json model files, for phones that still hold the older world.js.
export const unpack=t=>Uint8Array.from(atob(JSON.parse(t).b64),c=>c.charCodeAt(0)).buffer;
import {furMaterial,furGeometry,setShells} from './fur.js';
export const SCALE=1.9;             // model metres -> world units (Cubbo is about 1 tall)
let DATA,BIN,threadTex;const eyeGeo=new Map();
const ab=(ref,C)=>new C(BIN,ref[0],ref[1]);
const s2l=c=>c<=.04045?c/12.92:((c+.055)/1.055)**2.4;
const LUT=Float32Array.from({length:256},(_,i)=>s2l(i/255));
export async function loadCast(onProgress){
  const P=await island(onProgress);DATA=P.cast;BIN=P.bin;
  const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');
  x.fillStyle='#000';x.fillRect(0,0,512,512);
  for(let i=0;i<620;i++){const a=Math.random()*6.28,px=Math.random()*512,py=Math.random()*512,l=60+Math.random()*90,b=(Math.random()-.5)*60;
    x.strokeStyle=`rgba(255,255,255,${.35+Math.random()*.65})`;x.lineWidth=.8+Math.random()*1.1;
    for(const ox of[-512,0,512])for(const oy of[-512,0,512]){x.beginPath();x.moveTo(px+ox,py+oy);x.quadraticCurveTo(px+ox+Math.cos(a)*l/2-Math.sin(a)*b,py+oy+Math.sin(a)*l/2+Math.cos(a)*b,px+ox+Math.cos(a)*l,py+oy+Math.sin(a)*l);x.stroke();}}
  threadTex=new T.CanvasTexture(c);threadTex.wrapS=threadTex.wrapT=T.RepeatWrapping;threadTex.anisotropy=4;
}
function bodyMaterial(kindShell){
  const m=new T.MeshStandardMaterial({vertexColors:true,envMapIntensity:.55});
  m.onBeforeCompile=s=>{
    s.uniforms.uThread={value:threadTex};
    s.vertexShader='attribute vec2 rk;varying vec2 vRK;varying vec3 vR;varying vec3 vRN;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvRK=rk;vR=position;vRN=normal;');
    s.fragmentShader='uniform sampler2D uThread;varying vec2 vRK;varying vec3 vR;varying vec3 vRN;\n'+s.fragmentShader
      .replace('#include <roughnessmap_fragment>','float roughnessFactor=vRK.x;')
      .replace('#include <metalnessmap_fragment>','float metalnessFactor=step(.8,vRK.y)*.85;')
      .replace('#include <color_fragment>','#include <color_fragment>'+(kindShell?`
if(abs(vRK.y-.5)<.2){vec3 w=pow(abs(normalize(vRN)),vec3(3.));w/=w.x+w.y+w.z;vec3 q=vR*3.2;
float t=texture2D(uThread,q.zy).r*w.x+texture2D(uThread,q.xz).r*w.y+texture2D(uThread,q.xy).r*w.z;
diffuseColor.rgb=mix(diffuseColor.rgb*.86,vec3(.93,.72,.55),t*.8);}`:''));
  };
  m.customProgramCacheKey=()=>'body'+kindShell;return m;
}
const corneaGeo=new T.SphereGeometry(1.02,28,18);
const corneaMat=new T.MeshStandardMaterial({color:0,roughness:.06,metalness:0,envMapIntensity:2.6,transparent:true,blending:T.AdditiveBlending,depthWrite:false});
const eyeMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.45,envMapIntensity:.5});
const geoCache={};
function geometry(name){
  if(geoCache[name])return geoCache[name];
  const d=DATA[name],n=d.nv,q=ab(d.pos,Uint16Array),nn=ab(d.nor,Int8Array),cc=ab(d.col,Uint8Array),fx=ab(d.fx,Uint8Array),cb=ab(d.comb,Int8Array);
  const dye=DYE[name],P=new Float32Array(n*3),N=new Float32Array(n*3),C=new Float32Array(n*3),K=new Float32Array(n*3),F=new Float32Array(n),R=new Float32Array(n*2);
  for(let i=0;i<n;i++){const a=i*3;
    const X=d.mn[0]+q[a]/65535*d.s[0],Y=d.mn[1]+q[a+1]/65535*d.s[1],Z=d.mn[2]+q[a+2]/65535*d.s[2];
    P[a]=X;P[a+1]=Z;P[a+2]=-Y;N[a]=nn[a]/127;N[a+1]=nn[a+2]/127;N[a+2]=-nn[a+1]/127;K[a]=cb[a]/127;K[a+1]=cb[a+2]/127;K[a+2]=-cb[a+1]/127;
    const ao=(.4+.6*Math.min(1,fx[i*4+1]/235))*(GAIN[name]||1);
    if(dye){const D2=((cc[a]-dye[0][0])**2+(cc[a+1]-dye[0][1])**2+(cc[a+2]-dye[0][2])**2)/2600,w=Math.exp(-D2);for(let k=0;k<3;k++)C[a+k]=LUT[cc[a+k]]*ao*(1+w*(LUT[dye[1][k]]/LUT[dye[0][k]]-1));}
    else{C[a]=LUT[cc[a]]*ao;C[a+1]=LUT[cc[a+1]]*ao;C[a+2]=LUT[cc[a+2]]*ao;}
    F[i]=fx[i*4]/255;R[i*2]=fx[i*4+2]/255;R[i*2+1]=fx[i*4+3]/255;}
  const g=new T.BufferGeometry(),A=(k,v,s)=>g.setAttribute(k,new T.BufferAttribute(v,s));
  A('position',P,3);A('normal',N,3);A('color',C,3);A('comb',K,3);A('furL',F,1);A('rk',R,2);
  A('skinIndex',ab(d.ji,Uint8Array),4);g.setAttribute('skinWeight',new T.BufferAttribute(ab(d.jw,Uint8Array),4,true));
  g.setIndex(new T.BufferAttribute(ab(d.idx,Uint16Array),1));
  return geoCache[name]={g,fur:furGeometry(g)};
}
// strands per metre of model
const DENS={Terry:150,Cubbo:130,Bawknana:105},PLUSH={Pip:1,Goldie:1,Blu:1,Tang:1,Mo:1};
const GAIN={'Big Zest':1.6,Shelly:1.75,Bawknana:1.35};
// fur colours read darker and richer on the real plush than their raw hair colour: [from, to]
const DYE={Cubbo:[[248,205,91],[228,150,26]],Pip:[[162,34,90],[166,18,90]],Goldie:[[205,151,47],[190,122,20]],Blu:[[70,85,105],[34,66,108]],Tang:[[207,100,25],[216,76,16]],Mo:[[137,96,121],[106,54,116]],Terry:[[216,167,145],[208,126,108]]};
const V=new T.Vector3(),Q=new T.Quaternion();
// how loose arms hang: upper arm out and forward, forearm out and forward (per unit down), swing and extra elbow bend in radians
const ARM={'Big Zest':[.27,-.08,.02,.24,.44,.72],Terry:[.20,-.08,.02,.24,.50,.85],Cubbo:[.44,-.06,.12,.30,.52,.85]},PEEP=[.46,-.06,.12,.28,.55,.85];
const aim=(v,x,z,swing,side)=>{v.set(x,-1,z).normalize();const c=Math.cos(swing),s=Math.sin(swing),y=v.y*c+v.z*s;v.z=v.z*c-v.y*s;const C=Math.cos(side),S=Math.sin(side);v.y=v.x*S+y*C;v.x=v.x*C-y*S;return v;};
export class Bloob extends T.Group{
  constructor(name){
    super();this.name=name;const d=this.d=DATA[name];this.tall=d.h*SCALE;
    const {g,fur}=geometry(name);
    this.inner=new T.Group();this.inner.scale.setScalar(SCALE);this.add(this.inner);
    this.b={};this.rest={};const bones=d.bones.map(o=>{const b=new T.Bone();b.name=o.n;this.b[o.n]=b;return b;});
    d.bones.forEach((o,i)=>{const h=o.h,p=o.p<0?[0,0,0]:d.bones[o.p].h;bones[i].position.set(h[0]-p[0],h[2]-p[2],-(h[1]-p[1]));(o.p<0?this.inner:bones[o.p]).add(bones[i]);this.rest[o.n]=bones[i].position.clone();});
    this.updateMatrixWorld(true);
    const inv=bones.map(b=>new T.Matrix4().copy(b.matrixWorld).invert().multiply(this.inner.matrixWorld));
    const sk=new T.Skeleton(bones,inv);
    this.body=new T.SkinnedMesh(g,bodyMaterial(name==='Shelly'));this.body.castShadow=this.body.receiveShadow=true;
    this.fur=new T.SkinnedMesh(fur,furMaterial({density:DENS[name]||95,len:d.fur*(PLUSH[name]?1.35:name==='Terry'?1.3:1.1),rim:name==='Bawknana'?.15:.4,root:name==='Bawknana'?.72:.5,wind:.1}));
    this.fur.receiveShadow=true;
    for(const m of[this.body,this.fur]){m.frustumCulled=false;m.bindMode='attached';this.inner.add(m);m.bind(sk,new T.Matrix4());}
    this.eyes=d.eyes.map(e=>{
      let eg=eyeGeo.get(e);
      if(!eg){eg=new T.BufferGeometry();const p=ab(e.pos,Int16Array),c=ab(e.col,Uint8Array),P=new Float32Array(p.length),C=new Float32Array(c.length);
        for(let i=0;i<p.length;i++){P[i]=p[i]/32767*1.1;C[i]=LUT[c[i]];}
        eg.setAttribute('position',new T.BufferAttribute(P,3));eg.setAttribute('color',new T.BufferAttribute(C,3));eg.setIndex(new T.BufferAttribute(ab(e.idx,Uint16Array),1));eg.computeVertexNormals();eyeGeo.set(e,eg);}
      const m=e.m,M=new T.Matrix4().set(...m);                 // socket in Blender axes
      const Z=new T.Matrix4().set(1,0,0,0, 0,0,1,0, 0,-1,0,0, 0,0,0,1);M.premultiply(Z);
      const s=new T.Group(),h=d.bones[e.b].h;M.decompose(s.position,s.quaternion,s.scale);
      s.position.sub(V.set(h[0],h[2],-h[1]));bones[e.b].add(s);
      const ball=new T.Mesh(eg,eyeMat);s.add(ball);
      const cor=new T.Mesh(corneaGeo,corneaMat);s.add(cor);
      s.baseY=s.scale.clone();
      return{s,ball,small:e.small};
    });
    this.ph=0;this.t=Math.random()*20;this.blink=2+Math.random()*3;this.amp=0;this.sq=0;this.sqv=0;this.look=new T.Vector2();this.lookT=new T.Vector2();
    this.dance=0;this.talk=0;this.yaw=0;this.air=0;this.beat=0;this.wave=0;this.shells=0;this.flip=this.twirl=0;this.sit=0;this.seatH=d.bones.find(b=>b.n==='Thigh.L').h[2]*SCALE*.82;
    this.waving=0;this.arms=name==='Bawknana'?[]:[['L',1],['R',-1]].filter(([k])=>this.b['Arm upper.'+k]).map(([k,sg])=>{const F=this.b['Forearm.'+k]||this.b['Arm lower.'+k],H=this.b['Hand.'+k];return{sg,U:this.b['Arm upper.'+k],F,H,G:ARM[name]||PEEP,u0:this.rest[F.name].clone().normalize(),f0:this.rest[H.name].clone().normalize(),u1:new T.Vector3(),f1:new T.Vector3()};});
    if(name==='Big Zest')for(const[k,z]of[['L',-1],['R',1]])for(const f of['Index','Middle','Ring','Pinky','Little'])for(const j of['',' mid',' tip'])this.r(f+j+'.'+k,0,0,z*.24); // loose fingers
    this.isFuzzy=!['Big Zest','Shelly'].includes(name);
    this.traverse(o=>{o.matrixAutoUpdate=true;});
  }
  r(n,x=0,y=0,z=0){const b=this.b[n];if(b)b.rotation.set(x,y,z);}
  squash(v){this.sqv+=v;}
  lod(dist,max){let n=dist<7?max:dist<14?max*.65:dist<26?max*.4:4;n=Math.round(n);if(n!==this.shells){this.shells=n;setShells(this.fur,n);}}
  setPuff(p){this.fur.material.userData.u.uPuff.value=p;}
  lookAtPoint(p){ // world point -> eye direction
    this.updateWorldMatrix(true,false);V.copy(p);this.worldToLocal(V);V.y-=this.tall*.7;const l=Math.hypot(V.x,V.z);
    if(V.z<-.2*l){this.lookT.set(0,0);return;}
    this.lookT.set(T.MathUtils.clamp(Math.atan2(V.x,Math.max(V.z,.01)),-.55,.55),T.MathUtils.clamp(Math.atan2(V.y,l),-.4,.4));
  }
  animate(dt,speed=0){
    this.t+=dt;const t=this.t,n=this.name,a=this.amp=T.MathUtils.damp(this.amp,Math.min(1,speed/4),10,dt);
    this.ph+=dt*(n==='Big Zest'?8.5:n==='Terry'?11:13)*(speed>.1?Math.max(.55,Math.min(1.25,speed/5)):0);
    const s=Math.sin(this.ph),c=Math.cos(this.ph),D=this.dance,bt=this.beat*Math.PI*2,air=this.air=T.MathUtils.damp(this.air,this.flying?1:0,12,dt);
    const g=1-air;
    // springy squash and stretch
    this.sqv+=(-this.sq*190-this.sqv*13)*dt;this.sq+=this.sqv*dt;this.sq=T.MathUtils.clamp(this.sq,-.4,.45);
    const breathe=Math.sin(t*2.1)*.012,sy=1+this.sq+breathe+D*Math.abs(Math.sin(bt/2))*.09;
    this.inner.scale.set(SCALE/Math.sqrt(sy),SCALE*sy,SCALE/Math.sqrt(sy));const mid=this.tall*.5,fc=Math.cos(this.flip),fs=Math.sin(this.flip);this.inner.rotation.set(this.flip,this.twirl,0);this.inner.position.set(0,D*Math.abs(Math.sin(bt/2))*.13-this.sit*this.seatH+mid*(1-fc),-mid*fs);
    // legs
    const big=n==='Big Zest'?.75:n==='Terry'?.8:1,dl=D*Math.sin(bt/2);
    for(const[k,q]of[['L',s],['R',-s]]){const up=Math.max(0,k==='L'?c:-c);
      this.r('Thigh.'+k,-q*.85*a*big*g-air*.7*(k==='L'?1:-.5)-Math.max(0,k==='L'?dl:-dl)*.55,0,0);
      this.r('Shin.'+k,up*1.0*a*g+air*.8+Math.max(0,k==='L'?dl:-dl)*.8,0,0);
      this.r('Foot bone.'+k,-up*.3*a*g+air*.3,0,0);}
    if(this.sit>.001)for(const k of['L','R']){const u=this.sit;this.r('Thigh.'+k,-1.35*u,0,0);this.r('Shin.'+k,.95*u+.12*u*Math.sin(t*2.6+(k==='L'?0:2)),0,0);this.r('Foot bone.'+k,.25*u,0,0);}
    // hips, body
    const hips=this.b.Hips||this.b.Body,rh=this.rest[hips.name];
    hips.position.set(rh.x+D*Math.sin(bt/2)*.02,rh.y+(Math.abs(c)*.028*a*g*(n==='Big Zest'?1.3:1)),rh.z);
    const roll=s*(n==='Shelly'?.13:n==='Big Zest'?.05:.11)*a*g+D*Math.sin(bt/2)*.17,lean=.13*a*g-air*.12+D*.06*Math.sin(bt);
    hips.rotation.set(lean,-s*.1*a*g+D*.35*Math.sin(bt/4),roll);
    // arms: they hang, swing against the legs and bend at the elbow; the elbow follows a moment after the shoulder
    const fl=Math.sin(t*22)*air,wv=this.wave=Math.max(0,this.wave-dt),up=this.waving=T.MathUtils.damp(this.waving,wv?1:0,wv?16:9,dt),wag=.32*Math.sin(t*13);
    if(n==='Bawknana')for(const[k,sg]of[['L',1],['R',-1]]){this.r('Wing.'+k,0,0,sg*(air*(1.0+.7*fl)+D*(.8+.6*Math.sin(bt))+(wv&&k==='R'?1.1+.4*Math.sin(t*16):0)+a*g*.25*Math.abs(s)));this.r('Wing tip.'+k,0,0,sg*(air*.4*fl+D*.3));}
    else for(const m of this.arms){const sg=m.sg,G=m.G,ph=this.ph+(sg>0?Math.PI:0),q=Math.sin(ph),late=Math.max(0,.5+.5*Math.sin(ph-.45)),br=Math.sin(t*2.1-.5*sg);
      const w=sg<0?up:0,k=a*g*(1-w),dn=Math.sin(bt/2*sg+(sg>0?0:1));
      const swing=k*G[4]*(q>0?q:q*.8)+.03*br+.12*k,bend=k*(.16+G[5]*Math.pow(late,1.3))+.05+.04*br+D*.35;
      const out=air*(1.25+.25*fl)+D*(1.05+.4*dn)+w*1.55+.03*k+.012*br,fold=air*(.1+.15*fl)+D*(1.0-.5*dn)+w*(1.15+wag);
      aim(m.u1,sg*G[0],G[1],swing,sg*out);aim(m.f1,sg*G[2],G[3],swing+bend,sg*(out+fold));
      m.U.quaternion.setFromUnitVectors(m.u0,m.u1);m.F.quaternion.copy(m.U.quaternion).invert().multiply(Q.setFromUnitVectors(m.f0,m.f1));
      if(m.H)m.H.rotation.set(.10*k*Math.cos(ph-.8),0,0);}
    // springy extras
    const w=Math.sin(t*3.1)*.06+s*.22*a+this.sq*1.2;
    this.r('Antenna.L',-lean*1.5+w*.5,0,-.05-w);this.r('Antenna.R',-lean*1.5+w*.5,0,.05-w);this.r('Antenna tip.L',w,0,-w);this.r('Antenna tip.R',w,0,-w);
    if(n==='Bawknana'){const pk=a*Math.sin(this.ph*2)*.16*g+D*Math.sin(bt)*.32,tw=Math.sin(t*.9)>.55?.35*Math.sin(t*7):0;
      this.r('Neck 1',pk+air*.1,0,0);this.r('Neck 2',-pk*.4,tw*.4,0);this.r('Head',-pk*.7,tw,D*.25*Math.sin(bt/2));this.r('Comb',this.sq*1.5+w,0,w);this.r('Wattles',-w*2,0,w);this.r('Tail feathers',w*1.5,0,0);}
    else if(n==='Big Zest'){this.r('Head',-lean*.6,D*.2*Math.sin(bt/2),-roll*.9+D*.14*Math.sin(bt/2));this.r('Chest',0,s*.09*a*g,0);}
    else if(n==='Terry'){this.r('Spine 1',lean*.3,0,D*.12*Math.sin(bt/2));this.r('Spine 2',.03*Math.sin(t*1.3),0,D*.12*Math.sin(bt/2+.6));this.r('Head',lean*.4,0,D*.14*Math.sin(bt/2+1.2));}
    // mouth
    this.talk=Math.max(0,this.talk-dt);const mo=(this.talk?.5+.5*Math.sin(t*19):0)+air*.6+D*.35;
    this.r('Jaw',mo*.28);this.r('Beak lower',mo*.5);if(n==='Terry'||n==='Big Zest'){const m=this.b.Mouth;if(m)m.position.y=this.rest.Mouth.y-mo*(n==='Terry'?.012:0);}
    // eyes
    this.look.x=T.MathUtils.damp(this.look.x,this.lookT.x,9,dt);this.look.y=T.MathUtils.damp(this.look.y,this.lookT.y,9,dt);
    const drift=Math.sin(t*.7)>.8?.2:0;
    this.blink-=dt;if(this.blink<-.13)this.blink=1.5+Math.random()*4;
    const bl=this.blink<0&&this.isFuzzy&&n!=='Terry'?Math.max(.12,Math.abs(this.blink+.065)/.065):1;
    for(const e of this.eyes){const k=e.small?1.25:1;e.ball.rotation.set(0,0,0);
      // socket space: x right, y into the head (Blender axes), z up
      Q.setFromAxisAngle(V.set(0,0,1),(this.look.x+drift)*k);e.ball.quaternion.copy(Q);Q.setFromAxisAngle(V.set(1,0,0),-this.look.y*k);e.ball.quaternion.multiply(Q);
      e.s.scale.set(e.s.baseY.x,e.s.baseY.y,e.s.baseY.z*bl);}
  }
  get topBone(){return this.b.Head||this.b.Body;}
}
export const heightOf=n=>DATA[n].h*SCALE;
export const bonePos=(n,b)=>DATA[n].bones.find(x=>x.n===b).h;
