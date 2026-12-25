// The island: shape, plush grass, sign, and the toys at each stop.
import * as T from 'three';
import {island} from './pack.js';
import {furMaterial,furGeometry,setShells,plush,fuzzyMesh,time,fuzzLevel} from './fur.js';
const {smoothstep,clamp}=T.MathUtils;
export const SEA=-1.15,SPAWN=[0,7.5];
export const PLACES={
  sign:{x:0,z:-7,r:7.5,y:.5,name:'The big sign'},
  gym:{x:-14.5,z:4.5,r:4.6,y:.35,name:"Big Zest's gym",who:'Big Zest'},
  dance:{x:-14,z:-9.5,r:4.8,y:.8,name:"Bawknana's dance floor",who:'Bawknana'},
  wash:{x:14.5,z:-8.5,r:4.8,y:.8,name:"Terry's laundromat",who:'Terry'},
  jam:{x:14.2,z:5.2,r:5,y:.35,name:'The Eye Jam stage',who:'Pip'},
  nest:{x:0,z:-20,r:3.4,y:4.3,name:"Shelly's nest",who:'Shelly'},
  sweep:{x:0,z:21,r:3,y:.1,name:'The Jump-Sweeper pier',who:'Cubbo'},
  isle:{x:-58,z:44,r:7.5,y:1,name:'The Lost Isle',who:'Tiny Terry'},
  news:{x:-5.4,z:10.9,r:.9,y:.4,name:'New this week'},
};
export const PATHS=[[0,8,-14.5,4.5],[0,8,14.2,5.2],[0,8,0,23.5],[-14.5,4.5,-14,-9.5],[14.2,5.2,14.5,-8.5],[-14,-9.5,-7.5,-17],[-7.5,-17,-2,-17],[14.5,-8.5,7.5,-17],[7.5,-17,2,-17]];
export const shore=a=>25.2+1.3*Math.sin(3*a+1)+.8*Math.sin(5*a+.4)+(Math.abs(Math.atan2(Math.sin(a-Math.PI/2),Math.cos(a-Math.PI/2)))<.12?0:0);
// The secret island, far out in the lemonade
export const ISLE={x:-58,z:44};
export const isleShore=a=>8.7+.7*Math.sin(3*a)+.4*Math.sin(5*a+2);
export function H(x,z){
  const ix=x-ISLE.x,iz=z-ISLE.z,id=Math.hypot(ix,iz);
  if(id<17){const R=isleShore(Math.atan2(iz,ix));return .8+.55*(1-smoothstep(id,1,6.5))+.07*Math.sin(x*.9)*Math.cos(z*.8)-smoothstep(id,R-1.8,R+2.6)*4.3;}
  let h=.35+.28*Math.sin(x*.21+1)*Math.cos(z*.19)+.16*Math.sin(x*.47)*Math.sin(z*.41+2);
  for(const k in PLACES){if(k==='isle'||k==='news')continue;const p=PLACES[k],d=Math.hypot(x-p.x,z-p.z);if(k==='nest')h=T.MathUtils.lerp(h,p.y,1-smoothstep(d,2.6,8.2));else h=T.MathUtils.lerp(h,p.y,1-smoothstep(d,p.r,p.r+2.6));}
  const r=Math.hypot(x,z),R=shore(Math.atan2(z,x));
  return h-smoothstep(r,R-1.8,R+2.6)*4;
}
export const std=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.75,envMapIntensity:.5,...o});
export const colliders=[];   // {x,z,hw,hd,rot,y0,y1} boxes or {x,z,r,y0,y1} posts
const box=(x,z,hw,hd,y0,y1,rot=0)=>colliders.push({x,z,hw,hd,y0,y1,c:Math.cos(rot),s:Math.sin(rot)});
const post=(x,z,r,y0,y1)=>colliders.push({x,z,r,y0,y1});
export const FONT='Fredoka, "Arial Rounded MT Bold", sans-serif';
export function canvasTex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t;}
let rs=7;const rnd=()=>{rs=(rs*16807)%2147483647;return rs/2147483647;};
export const add=(p,g,m,x=0,y=0,z=0,o={})=>{const q=new T.Mesh(g,m);q.position.set(x,y,z);q.castShadow=o.cast??true;q.receiveShadow=true;if(o.rx)q.rotation.x=o.rx;if(o.ry)q.rotation.y=o.ry;if(o.rz)q.rotation.z=o.rz;p.add(q);return q;};
export const rbox=(w,h,d,r=.12)=>new T.RoundedBoxGeometry(w,h,d,4,Math.min(r,w/2.01,h/2.01,d/2.01));

export async function buildWorld(scene,{touch}){
  const W={spin:[],grass:null,furs:[],eyes:[]};
  // ---------- sky and pink lemonade sea
  const sky=new T.Mesh(new T.SphereGeometry(170,32,20),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{uParty:{value:0},uT:time},
    vertexShader:'varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec3 v;uniform float uParty,uT;void main(){float h=v.y;vec3 a=vec3(1.,.80,.60),b=vec3(.42,.72,.86),c=vec3(.13,.42,.68);
vec3 d=mix(a,b,smoothstep(-.02,.3,h));d=mix(d,c,smoothstep(.25,.95,h));vec3 n=mix(vec3(.75,.22,.5),vec3(.13,.07,.32),smoothstep(-.02,.5,h));
gl_FragColor=vec4(pow(mix(d,n,uParty),vec3(1.)),1.);
#include <colorspace_fragment>
}`}));scene.add(sky);W.sky=sky;
  const seaM=new T.ShaderMaterial({uniforms:{uT:time,uParty:{value:0}},vertexShader:'varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
    fragmentShader:`varying vec3 w;uniform float uT,uParty;
float sh(float a){return 25.2+1.3*sin(3.*a+1.)+.8*sin(5.*a+.4);}
float si(vec2 p){float a=atan(p.y,p.x);return length(p)-(8.7+.7*sin(3.*a)+.4*sin(5.*a+2.));}
void main(){float r=length(w.xz),a=atan(w.z,w.x);float d=min(r-sh(a)-.55,si(w.xz-vec2(-58.,44.))-.35);
float wob=sin(w.x*.8+uT*.7)*.22+sin(w.z*.9-uT*.6)*.22+sin((w.x+w.z)*2.1+uT)*.07;d+=wob;
vec3 deep=vec3(.93,.32,.40),shal=vec3(1.,.56,.56),col=mix(shal,deep,smoothstep(0.,13.,d));
float ring=smoothstep(.09,.0,abs(fract(d*.42-uT*.09)-.5)-.03)*smoothstep(7.,.5,d);
col=mix(col,vec3(1.,.86,.80),ring*.55);col=mix(col,vec3(1.,.95,.9),1.-smoothstep(.15,.5,d));
float gl=sin(w.x*1.1+uT*.9+sin(w.z*.7))*sin(w.z*1.3-uT*.7+sin(w.x*.6));col+=smoothstep(.86,1.,gl)*.16*smoothstep(60.,8.,d);
col=mix(col,vec3(1.,.80,.60),smoothstep(45.,120.,r));col=mix(col,col*vec3(.55,.3,.75),uParty*.8);
gl_FragColor=vec4(col,1.);
#include <colorspace_fragment>
}`});
  const sea=new T.Mesh(new T.CircleGeometry(168,64),seaM);sea.rotation.x=-Math.PI/2;sea.position.y=SEA;scene.add(sea);W.sea=sea;
  // floating lemon slices
  const lemon=canvasTex(256,256,(x)=>{x.fillStyle='#ffd628';x.beginPath();x.arc(128,128,127,0,7);x.fill();x.fillStyle='#fff6cf';x.beginPath();x.arc(128,128,112,0,7);x.fill();
    for(let i=0;i<9;i++){x.save();x.translate(128,128);x.rotate(i*Math.PI*2/9);x.fillStyle='#ffe04d';x.beginPath();x.moveTo(0,-12);x.quadraticCurveTo(44,-96,0,-101);x.quadraticCurveTo(-44,-96,0,-12);x.fill();x.restore();}});
  const rind=std('#ffce1f'),slice=new T.CylinderGeometry(1,1,.22,36);W.lemons=[];W.lemonM=[rind,new T.MeshStandardMaterial({map:lemon,roughness:.5})];
  for(const[x,z,s,a]of[[-31,9,2.4,.12],[33,-4,3,.1],[-25,-24,3.4,.14],[19,31,1.9,.1],[38,18,2.2,.12],[-15,34,2.7,.1],[9,-36,2.6,.1],[-44,-8,3.6,.1]]){
    const m=add(scene,slice,[rind,new T.MeshStandardMaterial({map:lemon,roughness:.5}),rind],x,SEA+.05,z,{cast:false});m.scale.set(s,1.4,s);m.rotation.set(a,rnd()*6,a*.6);W.lemons.push(m);}
  // ---------- ground: a painted map holds colour (rgb) and grass length (a)
  const GS=62,N=1024,px=v=>(v/GS+.5)*N;
  const mapC=document.createElement('canvas'),lenC=document.createElement('canvas');mapC.width=mapC.height=lenC.width=lenC.height=N;
  const g=mapC.getContext('2d'),l=lenC.getContext('2d');
  g.fillStyle='#5a9a34';g.fillRect(0,0,N,N);l.fillStyle='#fff';l.fillRect(0,0,N,N);
  for(let i=0;i<520;i++){g.fillStyle=['#6aa838','#4d8a35','#78b23e','#468a42','#8ab53f'][i%5]+'40';g.beginPath();g.ellipse(rnd()*N,rnd()*N,20+rnd()*50,14+rnd()*34,rnd()*3,0,7);g.fill();}
  // flower fluff
  for(let i=0;i<900;i++){const x=rnd()*N,y=rnd()*N;g.fillStyle=['#ffe27a','#ff9ac0','#fff4e0','#ffb26b','#b58be0'][i%5];g.beginPath();g.arc(x,y,2.2+rnd()*2.4,0,7);g.fill();}
  for(const[c,col,w]of[[l,'#777',66],[l,'#000',54]]){c.strokeStyle=col;c.lineWidth=w*N/1024*.92;c.lineCap='round';for(const[a,b,d,e]of PATHS){c.beginPath();c.moveTo(px(a),px(b));c.lineTo(px(d),px(e));c.stroke();}}
  g.lineCap='round';for(const[col,w]of[['#d9b98a',58],['#f0d9ae',46]]){g.strokeStyle=col;g.lineWidth=w;for(const[a,b,d,e]of PATHS){g.beginPath();g.moveTo(px(a),px(b));g.lineTo(px(d),px(e));g.stroke();}}
  const disc=(p,r,col,len='#000')=>{g.fillStyle=col;g.beginPath();g.arc(px(p.x),px(p.z),r/GS*N,0,7);g.fill();l.fillStyle=len;l.beginPath();l.arc(px(p.x),px(p.z),r/GS*N,0,7);l.fill();};
  disc({x:0,z:8},3.1,'#d9b98a');disc({x:0,z:8},2.8,'#f0d9ae');
  disc(PLACES.gym,4.3,'#c96a3a');disc(PLACES.gym,3.9,'#de7f45');
  disc(PLACES.jam,4.6,'#8a4f96');disc(PLACES.jam,4.2,'#a565ad');
  disc(PLACES.wash,4.5,'#2a7c93');disc(PLACES.wash,4.1,'#3796ab');
  disc(PLACES.dance,4.5,'#a72b63');disc(PLACES.dance,4.1,'#c23a76');
  disc(PLACES.nest,2.7,'#f3cfc4','#666');
  { // sandy rim
    g.beginPath();l.beginPath();for(let i=0;i<=200;i++){const a=i/200*Math.PI*2,R=shore(a)-.5;for(const c of[g,l])c[i?'lineTo':'moveTo'](px(Math.cos(a)*R),px(Math.sin(a)*R));}
    g.strokeStyle='#f3d9a8';g.lineWidth=42;g.stroke();l.strokeStyle='#000';l.lineWidth=36;l.stroke();
    g.globalCompositeOperation='source-over';}
  const cm=new T.CanvasTexture(mapC);cm.colorSpace=T.SRGBColorSpace;cm.anisotropy=8;cm.flipY=false;
  const mow=new T.CanvasTexture(lenC);mow.flipY=false;
  const seg=touch?86:120,geo=new T.PlaneGeometry(GS,GS,seg,seg);geo.rotateX(-Math.PI/2);
  const P=geo.attributes.position,uv=geo.attributes.uv,cnt=P.count,fl=new Float32Array(cnt);
  for(let i=0;i<cnt;i++){const x=P.getX(i),z=P.getZ(i);P.setY(i,H(x,z));uv.setXY(i,x/GS+.5,z/GS+.5);
    const r=Math.hypot(x,z),R=shore(Math.atan2(z,x));fl[i]=r>R-.6?0:.75+.25*rnd();}
  geo.computeVertexNormals();
  geo.setAttribute('furL',new T.BufferAttribute(fl,1));geo.setAttribute('comb',new T.BufferAttribute(Float32Array.from({length:cnt*3},(_,i)=>i%3===1?0:(rnd()-.5)*.9),3));
  const ground=new T.Mesh(geo,new T.MeshLambertMaterial({map:cm,color:'#dfe3d6'}));ground.receiveShadow=true;scene.add(ground);
  const grass=new T.Mesh(furGeometry(geo),furMaterial({density:17,len:.21,map:cm,mow,rim:.16,root:.6,wind:.5}));grass.receiveShadow=true;scene.add(grass);W.grass=grass;setShells(grass,touch?8:13);
  // ---------- the fuzzy sign
  const {letters:LD,bin:LB}=await island();
  const sign=[],pink='#e0218a',blue='#1677a8',pur='#6a2fa5',S=PLACES.sign;
  const row=W.row=(txt,cols,sc,y,out=sign,S=PLACES.sign)=>{const gap=.05,w=[...txt].reduce((a,c)=>a+LD[c].w+gap,-gap);let x=-w/2;const at=[];
    [...txt].forEach((c,i)=>{const d=LD[c],q=new Int16Array(LB,...d.pos),n=new Int8Array(LB,...d.nor),G=new T.BufferGeometry();
      const pos=Float32Array.from(q,v=>v/20000*sc),nor=Float32Array.from(n,v=>v/127);G.setAttribute('position',new T.BufferAttribute(pos,3));G.setAttribute('normal',new T.BufferAttribute(nor,3));G.setIndex([...new Uint16Array(LB,...d.idx)]);
      const tilt=((i*37)%5-2)*.025,cx=(x+d.w/2)*sc;let fl=d.holes&&Float32Array.from({length:q.length/3},(_,v)=>{let k=1;for(const[hx,hy,hw,hh]of d.holes){const e=Math.max(Math.abs(q[v*3]/20000-hx)-hw,Math.abs(q[v*3+1]/20000-hy)-hh);k=Math.min(k,clamp(.3+e/.05*.7,.3,1));}return k;});
      // short fur around the big eyes, so no strands poke through them
      if(c==='O'&&out===sign)fl=Float32Array.from({length:q.length/3},(_,v)=>q[v*3+2]<=0?1:clamp(.08+(Math.hypot(q[v*3]/20000,q[v*3+1]/20000-d.h/2)-.185)/.07,.08,1));
      G.rotateZ(tilt);G.translate(S.x+cx,y,S.z);const pg=plush(G,cols[i%cols.length],1);if(fl)pg.setAttribute('furL',new T.BufferAttribute(fl,1));out.push(pg);
      at.push({c,x:S.x+cx,y:y+d.h/2*sc,w:d.w*sc,h:d.h*sc,col:cols[i%cols.length]});x+=d.w+gap;});return at;};
  const y0=S.y+.22,sc2=3.7,sc1=3.35,top=row('TWINKLE',[pink,blue,pur,pink,blue,pur,pink],sc1,y0+2.55),bot=row('BLOOBS',[blue,pink,'#d9839b','#f0ab22',pur,blue],sc2,y0);
  const signM=fuzzyMesh(sign,{density:15,len:.2,rim:.45,root:.42,wind:.12});scene.add(signM);W.furs.push(signM.fur);
  const hw=t=>(t.at(-1).x+t.at(-1).w/2-t[0].x+t[0].w/2)/2;
  box(0,S.z,hw(bot),.55,S.y-1,y0+2.5);box(0,S.z,hw(top),.5,y0+2.4,y0+4.75);W.signTop=y0+4.75;W.signO=bot.filter(b=>b.c==='O');
  // beads on the letters, like the real sign
  const beads=new T.InstancedMesh(new T.SphereGeometry(1,14,10),new T.MeshStandardMaterial({roughness:.12,envMapIntensity:1.3}),150),M=new T.Matrix4();let bi=0;const bc=['#4aa3e8','#ffc93c','#ff7bb8','#8a5be0','#ffffff','#2f6fd0'];
  // where a straight look at the sign first meets a letter: its height, or null if it misses or lands on a steep part
  const faces=sign.map(g=>{const p=g.attributes.position.array,ix=g.index.array,f=[];for(let i=0;i<ix.length;i+=3){const a=ix[i]*3,b=ix[i+1]*3,c=ix[i+2]*3;if((p[b]-p[a])*(p[c+1]-p[a+1])-(p[c]-p[a])*(p[b+1]-p[a+1])>0)f.push(a,b,c);}g.computeBoundingBox();return{p,f,box:g.boundingBox};});
  const front=(x,y)=>{let z=null,flat=0;for(const{p,f,box:q}of faces){if(x<q.min.x||x>q.max.x||y<q.min.y||y>q.max.y)continue;for(let i=0;i<f.length;i+=3){const a=f[i],b=f[i+1],c=f[i+2],ax=p[a]-x,ay=p[a+1]-y,bx=p[b]-x,by=p[b+1]-y,cx=p[c]-x,cy=p[c+1]-y,u=bx*cy-by*cx,v=cx*ay-cy*ax,w=ax*by-ay*bx;if(u<0||v<0||w<0)continue;
      const h=(u*p[a+2]+v*p[b+2]+w*p[c+2])/(u+v+w);if(z!==null&&h<=z)continue;z=h;const e=p[b+2]-p[a+2],g=p[c+2]-p[a+2],nx=(by-ay)*g-e*(cy-ay),ny=e*(cx-ax)-(bx-ax)*g,nz=(bx-ax)*(cy-ay)-(cx-ax)*(by-ay);flat=nz/Math.sqrt(nx*nx+ny*ny+nz*nz);}}return flat>.75?z:null;};
  for(const b of[...top,...bot]){if(b.c==='O')continue;for(let k=0,t=0;k<11&&t<60;t++){const x=b.x+(rnd()-.5)*b.w,y=b.y+(rnd()-.5)*b.h,z=front(x,y);
      if(z!==null){const s=.05+rnd()*.07;M.makeScale(s,s,s).setPosition(x,y,z+.1);beads.setMatrixAt(bi,M);beads.setColorAt(bi++,new T.Color(bc[(rnd()*6)|0]));k++;}}}
  beads.count=bi;scene.add(beads);
  // ---------- pompom trees and bushes
  const fluff=[],trunk=std('#a8693d');
  const pom=(x,y,z,r,c)=>{const G=new T.IcosahedronGeometry(r,3);const p=G.attributes.position;for(let i=0;i<p.count;i++){}G.translate(x,y,z);fluff.push(plush(T.mergeGeometries([G]),c,1));};
  const treeC=['#f26aa5','#ffb52e','#4bb3c4','#8d5cc9','#ff7d4a','#f7c948'];
  const spots=[[-6.8,3.2],[6.8,2.6],[-9.5,-2.6],[9.6,-2.4],[-19.5,-2.5],[20,-1.8],[-8.8,12.8],[9.2,12.6],[-17.5,12],[18,12.5],[-5.6,18.6],[5.9,18.4],[-20,-9.5],[20.6,-9],[-10.5,-15],[11,-14.6],[-6.6,-21.5],[6.8,-21.3],[-13.2,-18.4],[14.2,-17.4],[-21.5,5.5],[21.6,5.2]];
  spots.forEach(([x,z],i)=>{const y=H(x,z),h=1.2+((i*53)%10)/9,c=treeC[i%6];if(i%4===3){for(let k=0;k<3;k++)pom(x+(k-1)*.6,y+.25+.16*(k===1),z+(k%2)*.4,.42+.14*(k===1),treeC[(i+k)%6]);post(x,z,.75,y-1,y+.7);return;}
    add(scene,new T.CylinderGeometry(.11,.17,h+.5,10),trunk,x,y+h/2-.1,z);const r=.8+((i*31)%7)/16;pom(x,y+h+r*.55,z,r,c);if(i%3===0){pom(x+r*.75,y+h+.1,z+.25,r*.5,c);pom(x-r*.5,y+h+r*1.35,z,r*.45,treeC[(i+2)%6]);}
    post(x,z,.24,y-1,y+h);colliders.push({x,z,r:r*.8,y0:y+h,y1:y+h+r*1.35});});
  const trees=fuzzyMesh(fluff,{near:5.2,density:11,len:.24,rim:.4,root:.42,wind:.25});scene.add(trees);W.furs.push(trees.fur);
  // cotton clouds
  const cl=[];for(let i=0;i<9;i++){const a=i*.7+.3,R=62+rnd()*26,cx=Math.cos(a)*R,cz=Math.sin(a)*R,cy=15+rnd()*16;for(let k=0;k<4;k++){const G=T.mergeGeometries([new T.IcosahedronGeometry(3.4+rnd()*2.6,3)]);G.scale(1.25,.8,1);G.translate(cx+(k-1.5)*4.3,cy+(k%2)*1.8,cz+rnd()*3);cl.push(plush(G,'#fff3e4',1));}}
  const clouds=fuzzyMesh(cl,{density:2.6,len:1.1,rim:.12,root:.93,wind:.1},false);clouds.traverse(o=>{if(o.material){o.material.fog=false;o.receiveShadow=false;}});setShells(clouds.fur,7);scene.add(clouds);W.clouds=clouds;
  // ---------- hanging name signs
  const label=(txt,x,y,z,bg,fg='#fff',sc=1)=>{const t=canvasTex(640,150,(c,w,h)=>{let s=74;c.font=`700 ${s}px ${FONT}`;while(c.measureText(txt).width>w-90)c.font=`700 ${--s}px ${FONT}`;const tw=c.measureText(txt).width+76;c.fillStyle=bg;c.beginPath();c.roundRect((w-tw)/2,12,tw,h-24,60);c.fill();c.fillStyle=fg;c.textAlign='center';c.textBaseline='middle';c.fillText(txt,w/2,h/2+5);});
    const sp=new T.Sprite(new T.SpriteMaterial({map:t,depthWrite:false,fog:false,toneMapped:false}));sp.scale.set(4.3*sc,1.01*sc,1);sp.position.set(x,y,z);scene.add(sp);W.labels.push(sp);sp.userData.k=Object.keys(PLACES).find(k=>k!=='sign'&&Math.hypot(PLACES[k].x-x,PLACES[k].z-z)<5);return sp;};
  W.labels=[];
  // ---------- Big Zest's gym: the squeeze pad
  {const p=PLACES.gym,G=new T.Group();G.position.set(p.x,p.y,p.z);scene.add(G);const iron=std('#3d4148',{roughness:.35,metalness:.5}),yel=std('#ffd628',{roughness:.45});
   add(G,new T.TorusGeometry(1.45,.2,14,48),std('#ffd628',{roughness:.4}),.4,.32,.6,{rx:Math.PI/2});
   const padT=canvasTex(512,512,(x)=>{x.fillStyle='#ffd628';x.fillRect(0,0,512,512);x.fillStyle='#fff6cf';x.beginPath();x.arc(256,256,236,0,7);x.fill();for(let i=0;i<10;i++){x.save();x.translate(256,256);x.rotate(i*Math.PI/5);x.fillStyle=i%2?'#ffd93f':'#ffe474';x.beginPath();x.moveTo(0,-30);x.quadraticCurveTo(82,-200,0,-214);x.quadraticCurveTo(-82,-200,0,-30);x.fill();x.restore();}});
   W.pad=add(G,new T.CylinderGeometry(1.4,1.4,.1,48),[yel,new T.MeshStandardMaterial({map:padT,roughness:.6}),yel],.4,.33,.6);W.padAt={x:p.x+.4,z:p.z+.6,r:1.4,y:p.y+.38};
   for(const a of[0,1.57,3.14,4.71])add(G,new T.CylinderGeometry(.08,.08,.34,8),iron,.4+Math.cos(a+.7)*1.45,.15,.6+Math.sin(a+.7)*1.45);
   colliders.push({x:W.padAt.x,z:W.padAt.z,r:1.6,y0:p.y-1,y1:p.y+.38});
   const bar=new T.Group();bar.position.set(-2.4,.0,1.9);bar.rotation.y=.9;G.add(bar);add(bar,new T.CylinderGeometry(.05,.05,2.6,10),std('#c9ced6',{metalness:.8,roughness:.25}),0,.55,0,{rz:Math.PI/2});
   for(const s of[-1,1])for(const[o,r,c]of[[.85,.55,'#e23a4b'],[1.05,.45,'#2b6cb8'],[1.2,.32,'#ffd628']])add(bar,new T.CylinderGeometry(r,r,.16,28),std(c,{roughness:.5}),s*o,.55,0,{rz:Math.PI/2});
   post(p.x-2.4,p.z+1.9,.8,p.y-1,p.y+1);
   for(let i=0;i<3;i++){const d=new T.Group();d.position.set(2.9-.1*i,.2,-1.6+i*.75);d.rotation.y=.2*i;G.add(d);add(d,new T.CylinderGeometry(.06,.06,.6,8),iron,0,0,0,{rz:Math.PI/2});for(const s of[-1,1])add(d,new T.SphereGeometry(.2+.03*i,16,12),std(['#e23a4b','#8d5cc9','#2b9c8f'][i],{roughness:.4}),s*.33,0,0);}
   label("Big Zest's gym",p.x,p.y+4.6,p.z-1,'#cf5220');}
  // ---------- Terry's laundromat
  {const p=PLACES.wash,G=new T.Group();G.position.set(p.x,p.y,p.z);G.rotation.y=-.5;scene.add(G);const wh=std('#f3efe6',{roughness:.35}),chrome=std('#cfd4da',{metalness:.85,roughness:.2,envMapIntensity:1.2}),dark=std('#241b3a',{roughness:.6,side:T.DoubleSide});
   const loc=(x,z)=>{const c=Math.cos(-.5),s=Math.sin(-.5);return[p.x+x*c+z*s,p.z-x*s+z*c];};
   const washer=(x,z,s,ry=0)=>{const m=new T.Group();m.position.set(x,0,z);m.scale.setScalar(s);m.rotation.y=ry;G.add(m);
     // front has a real round hole
     const sh=new T.Shape();const w=1.15,h=2.5,r=.2;sh.moveTo(-w+r,0);sh.lineTo(w-r,0);sh.quadraticCurveTo(w,0,w,r);sh.lineTo(w,h-r);sh.quadraticCurveTo(w,h,w-r,h);sh.lineTo(-w+r,h);sh.quadraticCurveTo(-w,h,-w,h-r);sh.lineTo(-w,r);sh.quadraticCurveTo(-w,0,-w+r,0);
     const ho=new T.Path();ho.absarc(0,1.08,.8,0,Math.PI*2,true);sh.holes.push(ho);
     add(m,new T.ExtrudeGeometry(sh,{depth:1.6,bevelEnabled:true,bevelSize:.05,bevelThickness:.05,bevelSegments:3,curveSegments:28}),wh,0,.05,-.8);
     const drum=new T.Group();drum.position.set(0,1.13,0);m.add(drum);add(drum,new T.CylinderGeometry(.79,.79,1.5,32,1,true),dark,0,0,0,{rx:Math.PI/2,cast:false});
     add(drum,new T.CircleGeometry(.79,32),new T.MeshStandardMaterial({map:swirl,roughness:.6}),0,0,-.7,{cast:false});
     for(let i=0;i<3;i++)add(drum,rbox(.16,.16,1.3,.06),chrome,Math.cos(i*2.09)*.7,Math.sin(i*2.09)*.7,0,{rz:i*2.09});
     add(m,new T.TorusGeometry(.84,.1,14,44),chrome,0,1.13,.86);
     add(m,rbox(1.9,.36,.06,.05),std('#38c0c9',{roughness:.4}),0,2.24,.86);
     for(const[o,c]of[[-.7,'#ff4f93'],[-.42,'#ffd628']])add(m,new T.CylinderGeometry(.1,.1,.1,20),std(c,{roughness:.3}),o,2.24,.92,{rx:Math.PI/2});
     W.spin.push(drum);return{m,drum};};
   const swirl=canvasTex(256,256,x=>{x.fillStyle='#2e2350';x.fillRect(0,0,256,256);x.lineCap='round';for(let k=0;k<3;k++){x.strokeStyle=['#ff6fb0','#58d3e6','#ffd84d'][k];x.lineWidth=13;x.beginPath();for(let t=0;t<9;t+=.1){const a=t+k*2.09,r=6+t*13;x[t?'lineTo':'moveTo'](128+Math.cos(a)*r,128+Math.sin(a)*r);}x.stroke();}});
   const big=washer(0,-1.5,1.28);W.bigDrum=big.drum;{const[a,b]=loc(0,-1.5),[c,d]=loc(0,.2);W.washAt={x:a,z:b,fx:c,fz:d,y:p.y+1.45};box(a,b,1.55,1.05,p.y-1,p.y+3.35,-.5);}
   washer(-2.7,-1.7,.8,.25);washer(2.7,-1.7,.8,-.25);for(const x of[-2.7,2.7]){const[a,b]=loc(x,-1.7);box(a,b,.98,.7,p.y-1,p.y+2.1,-.5);}
   const neon=canvasTex(1024,220,(x,w,h)=>{x.fillStyle='#1d1536';x.beginPath();x.roundRect(6,6,w-12,h-12,46);x.fill();x.font=`700 118px ${FONT}`;x.textAlign='center';x.textBaseline='middle';for(const[b,c]of[[46,'#ff3fa0'],[18,'#ff6fc0'],[0,'#ffe4f4']]){x.shadowBlur=b;x.shadowColor='#ff3fa0';x.fillStyle=c;x.fillText('DRY CLEAN ONLY',w/2,h/2+8);}});
   const nm=new T.MeshBasicMaterial({map:neon,toneMapped:false,transparent:true});const ns=add(G,new T.PlaneGeometry(5.6,1.2),nm,0,4.15,-.8,{cast:false});add(G,rbox(5.7,1.28,.12,.1),std('#1d1536'),0,4.15,-.9);for(const x of[-2.2,2.2])add(G,new T.CylinderGeometry(.06,.06,4,8),chrome,x,2,-1.2);
   // laundry basket
   add(G,new T.CylinderGeometry(.6,.48,.62,24,1,true),std('#38c0c9',{side:T.DoubleSide}),2.6,.32,1.7);for(let i=0;i<5;i++)add(G,new T.SphereGeometry(.24,12,10),std(['#ffd628','#ff7bb8','#fff','#8d5cc9','#ff8a4a'][i],{roughness:1}),2.6+Math.cos(i*1.3)*.24,.6+.06*(i%2),1.7+Math.sin(i*1.3)*.24);{const[a,b]=loc(2.6,1.7);post(a,b,.6,p.y-1,p.y+.65);}
   label("Terry's laundromat",p.x,p.y+5.7,p.z-1,'#1b7f95');}
  // ---------- Eye Jam stage: step on a pad, that Peeper joins in
  {const p=PLACES.jam;W.jam=[];const names=[['Pip','Drums','#c0177e'],['Tang','Guitar','#e8622a'],['Mo','Piano','#7a4596'],['Blu','Violin','#28537f'],['Goldie','Trumpet','#cf9320']];
   const a0=-Math.PI/2;names.forEach(([n,ins,c],i)=>{const a=a0+(i-2)*.52-.0,rx=Math.cos(a+Math.PI/2+Math.PI/2);
     const ang=(i-2)*.64+.45,px_=p.x+Math.sin(ang)*3.8,pz_=p.z-Math.cos(ang)*3.8,qx=p.x+Math.sin(ang)*2.3,qz=p.z-Math.cos(ang)*2.3;
     add(scene,new T.CylinderGeometry(.72,.8,.34,32),std('#f0d9ae'),px_,p.y+.1,pz_);colliders.push({x:px_,z:pz_,r:.74,y0:p.y-1,y1:p.y+.27});
     const t=canvasTex(256,256,x=>{x.fillStyle=c;x.fillRect(0,0,256,256);x.strokeStyle='#fff';x.lineWidth=9;x.beginPath();x.arc(128,128,112,0,7);x.stroke();x.fillStyle='#fff';x.font=`700 54px ${FONT}`;x.textAlign='center';x.textBaseline='middle';x.fillText(ins,128,132);});
     const top=new T.MeshStandardMaterial({map:t,roughness:.5,emissive:new T.Color('#fff'),emissiveMap:t,emissiveIntensity:0});
     const m=add(scene,new T.CylinderGeometry(.58,.62,.14,36),[std(c),top,std(c)],qx,p.y+.08,qz);m.rotation.y=Math.PI/2-0;
     W.jam.push({n,ins,x:qx,z:qz,y:p.y+.15,mesh:m,top,sx:px_,sz:pz_,sy:p.y+.27,ry:Math.atan2(p.x-px_,p.z-pz_)});});
   label('Eye Jam',p.x+1.2,p.y+3.4,p.z-2.6,'#8a3f97');}
  // ---------- dance floor
  {const p=PLACES.dance;W.tiles=[];const n=6,s=.92;for(let i=0;i<n;i++)for(let j=0;j<n;j++){const m=add(scene,rbox(s*.95,.16,s*.95,.05),new T.MeshStandardMaterial({color:'#2b1430',roughness:.25,emissive:'#ff3f8f',emissiveIntensity:.3}),p.x+(i-2.5)*s,p.y+.06,p.z+(j-2.5)*s,{cast:false});W.tiles.push(m);m.userData={i,j};}
   W.danceAt={x:p.x,z:p.z,h:n*s/2};box(p.x,p.z,n*s/2,n*s/2,p.y-1,p.y+.14);
   const pole=std('#e0218a',{roughness:.3});for(const[sx,sz]of[[-1,-1],[1,-1],[-1,1],[1,1]]){add(scene,new T.CylinderGeometry(.09,.09,4.4,10),pole,p.x+sx*3.15,p.y+2.2,p.z+sz*3.15);post(p.x+sx*3.15,p.z+sz*3.15,.15,0,6);}
   for(const s of[-1,1]){add(scene,rbox(6.5,.14,.14,.05),pole,p.x,p.y+4.4,p.z+s*3.15);add(scene,rbox(.14,.14,6.5,.05),pole,p.x+s*3.15,p.y+4.4,p.z);}
   for(const a of[1,-1])add(scene,rbox(8.9,.08,.08,.03),pole,p.x,p.y+4.4,p.z,{ry:a*Math.PI/4});
   const ball=add(scene,new T.IcosahedronGeometry(.62,3),new T.MeshStandardMaterial({color:'#fff',metalness:1,roughness:.08,flatShading:true,envMapIntensity:2.2}),p.x,p.y+3.55,p.z);W.ball=ball;
   const spk=std('#1f1a2b',{roughness:.5});for(const s of[-1,1]){const x=p.x+s*2.2,z=p.z-3.9;add(scene,rbox(1,1.8,.8,.1),spk,x,p.y+.9,z);W.cones??=[];for(const[y,r]of[[.55,.34],[1.28,.22]])W.cones.push(add(scene,new T.SphereGeometry(r,24,10,0,7,0,1.1),std('#ff7bb8',{roughness:.5}),x,p.y+y,z+.32,{rx:Math.PI/2}));box(x,z,.55,.45,p.y-1,p.y+1.8);}
   label("Bawknana's dance floor",p.x,p.y+5.5,p.z,'#c01f6d');}
  // ---------- Shelly's nest and gallery
  {const p=PLACES.nest,tw=new T.InstancedMesh(new T.CylinderGeometry(.045,.06,1.5,6),std('#b07a48'),170),q=new T.Quaternion(),e=new T.Euler();tw.castShadow=tw.receiveShadow=true;
   for(let i=0;i<170;i++){const a=rnd()*6.283,l=rnd(),r=1.12+l*.36+rnd()*.14;e.set(Math.PI/2+(rnd()-.5)*.5,0,-a+(rnd()-.5)*.7,'YXZ');q.setFromEuler(new T.Euler(Math.PI/2+(rnd()-.5)*.35,-a+(rnd()-.5)*.6,0,'YXZ'));M.compose(new T.Vector3(p.x+Math.cos(a)*r,p.y+.08+l*.42,p.z+Math.sin(a)*r),q,new T.Vector3(1,1,1));tw.setMatrixAt(i,M);tw.setColorAt(i,new T.Color(['#c08a55','#9c673a','#d9a76c','#f29ab4'][(rnd()*3.3)|0]));}
   scene.add(tw);const cush=fuzzyMesh([plush(T.mergeGeometries([new T.SphereGeometry(1.15,24,12).scale(1,.32,1).translate(p.x,p.y+.1,p.z)]),'#f7b7c6',1)],{density:14,len:.14,root:.6});scene.add(cush);W.furs.push(cush.fur);
   colliders.push({x:p.x,z:p.z,r:1.0,y0:p.y-1,y1:p.y+.42});
   const tl=new T.TextureLoader(),fr=std('#fff4e0',{roughness:.6}),wood=std('#a8693d');
   ['team_group_hug','team_calm_square','team_gaming_room'].forEach((f,i)=>{const a=-Math.PI/2+(i-1)*.72,x=p.x+Math.cos(a)*3,z=p.z+Math.sin(a)*3,y=H(x,z),e=new T.Group();e.position.set(x,y,z);e.rotation.y=-a-Math.PI/2+Math.PI*0;e.rotation.y=Math.atan2(p.x-x,p.z-z);scene.add(e);
     const t=tl.load(`./art/${f}.jpg`);t.colorSpace=T.SRGBColorSpace;add(e,rbox(1.5,1.5,.1,.05),fr,0,1.5,0);add(e,new T.PlaneGeometry(1.3,1.3),new T.MeshBasicMaterial({map:t}),0,1.5,.056,{cast:false});for(const s of[-1,1])add(e,new T.CylinderGeometry(.05,.05,1.9,8),wood,s*.5,.7,-.12,{rz:-s*.12});post(x,z,.6,y-1,y+2.2);});
   label("Shelly's nest",p.x,p.y+3.9,p.z,'#c04f70');}
  // ---------- Jump-Sweeper pier
  {const tw=1.12,cols=5,rows=8,z0=26.6,y=.25;W.sweep={tw,cols,rows,z0,y,tiles:[]};const plank=std('#c98d55'),pileM=std('#8c5a34');
   for(let i=0;i<8;i++)add(scene,rbox(2.6,.16,.46,.05),plank,0,.17,22.6+i*.47,{ry:(rnd()-.5)*.05});box(0,24.3,1.3,1.95,-2,.25);
   // The number is laid flat from above, so it never wraps onto the sides of a tile.
   const tile=rbox(tw*.93,.34,tw*.93,.1),tp=tile.attributes.position,tu=tile.attributes.uv;for(let i=0;i<tp.count;i++)tu.setXY(i,tp.getX(i)/(tw*.93)+.5,.5-tp.getZ(i)/(tw*.93));
   for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){const x=(c-2)*tw,z=z0+r*tw+tw/2,m=add(scene,tile,std((r+c)%2?'#ffd43a':'#ffe58a',{roughness:.55}),x,y-.17,z);W.sweep.tiles.push({r,c,x,z,m,base:m.material.color.clone(),open:false,mine:false,n:0});}
   box(0,z0+rows*tw/2,cols*tw/2,rows*tw/2,-2,y);
   for(const s of[-1,1])for(let r=0;r<=rows;r+=2)add(scene,new T.CylinderGeometry(.13,.13,2.4,10),pileM,s*(cols*tw/2+.06),-.55,z0+r*tw);
   const ez=z0+rows*tw+1.25;add(scene,new T.CylinderGeometry(1.7,1.8,.4,40),std('#f0d9ae'),0,.05,ez);colliders.push({x:0,z:ez,r:1.72,y0:-2,y1:.25});W.sweep.end={x:0,z:ez};
   add(scene,new T.CylinderGeometry(.06,.06,3.2,10),std('#fff'),0,1.8,ez+.7);post(0,ez+.7,.12,0,3.4);
   const ft=canvasTex(256,160,x=>{for(let i=0;i<8;i++)for(let j=0;j<5;j++){x.fillStyle=(i+j)%2?'#e0218a':'#fff';x.fillRect(i*32,j*32,32,32);}});W.flag=add(scene,new T.PlaneGeometry(1.5,.94,14,4),new T.MeshStandardMaterial({map:ft,side:T.DoubleSide}),.78,2.85,ez+.7);
   label('Jump-Sweeper',0,3.4,23.4,'#ffd22e','#3a2440');}
  return W;
}
// Turned half around so the numbers read upright walking out from the island.
export function numberTex(n){return canvasTex(128,128,x=>{x.translate(128,128);x.rotate(Math.PI);x.fillStyle='#fff6dc';x.fillRect(0,0,128,128);if(n){x.fillStyle=['','#2b7de0','#2f9e44','#e23a4b','#7a3fc0','#c2410c'][Math.min(n,5)];x.font=`700 92px ${FONT}`;x.textAlign='center';x.textBaseline='middle';x.fillText(n,64,70);}});}
