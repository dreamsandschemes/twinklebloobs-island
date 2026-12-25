// The far side of the lemonade: rafts, the Lost Isle and its egg, candy trails, and the party signs.
import * as T from 'three';
import {plush,fuzzyMesh,furMaterial,furGeometry,setShells} from './fur.js';
import {H,ISLE,isleShore,shore,SEA,PLACES,PATHS,colliders,canvasTex,FONT,std,add,rbox} from './world.js';
const {smoothstep,damp,clamp}=T.MathUtils;
export const DECK=SEA+.44;
const RY=Math.atan2(-ISLE.x,-ISLE.z),U=[Math.sin(RY),Math.cos(RY)],R_=[Math.cos(RY),-Math.sin(RY)];
// a = steps toward the big island, b = steps sideways
export const onIsle=(a,b)=>[ISLE.x+U[0]*a+R_[0]*b,ISLE.z+U[1]*a+R_[1]*b];

// Carved wooden sign: dark lip above each letter, light lip below
export function carved(lines,w=512,h=256){return canvasTex(w,h,x=>{x.fillStyle='#a8693d';x.fillRect(0,0,w,h);
  for(let i=0;i<26;i++){x.strokeStyle=i%2?'#8f5530':'#b97a4a';x.globalAlpha=.4;x.lineWidth=1.5+i%3;x.beginPath();const y=i*h/25;x.moveTo(0,y);x.bezierCurveTo(w*.3,y+9*Math.sin(i),w*.6,y-9*Math.cos(i*2),w,y+4);x.stroke();}x.globalAlpha=1;
  x.textAlign='center';x.textBaseline='middle';for(const[t,s,y]of lines){x.font=`700 ${s}px ${FONT}`;for(const[o,c]of[[-s*.045,'#4d2a14'],[s*.045,'#dba56e'],[0,'#fff1c9']]){x.fillStyle=c;x.fillText(t,w/2,y*h+o);}}});}

export function buildIsle(scene,W,{touch}){
  const I={rafts:[],hits:0,open:false,topV:null};
  // ---------- rafts
  const log=std('#c08a55',{roughness:.8}),rope=std('#f6e3bd',{roughness:1}),pink=std('#e0218a',{roughness:.5}),[rind,slice]=W.lemonM;
  const wheelG=new T.CylinderGeometry(.62,.62,.16,28);
  const raft=(ang,col)=>{const g=new T.Group(),m=new T.Group(),r=shore(ang)+1.35;scene.add(g);g.add(m);
    for(let i=0;i<5;i++)add(m,new T.CylinderGeometry(.24,.24,2.9-.22*Math.abs(i-2),12),log,(i-2)*.45,.18,0,{rx:Math.PI/2});
    for(const z of[-.95,.95])add(m,rbox(2.3,.1,.16,.04),rope,0,.42,z);
    const wheels=[-1,1].map(s=>{const p=new T.Group();p.position.set(s*1.32,.3,-.35);m.add(p);add(p,wheelG,[rind,slice,slice],0,0,0,{rz:Math.PI/2});return p;});
    add(m,new T.CylinderGeometry(.035,.045,1.8,8),std('#fff'),-1.02,1.15,-1.2);
    const flag=add(m,new T.PlaneGeometry(.7,.4,8,2),new T.MeshStandardMaterial({color:col,emissive:col,emissiveIntensity:.35,side:T.DoubleSide,roughness:.7}),-1.37,1.83,-1.2);
    const home={x:Math.cos(ang)*r,z:Math.sin(ang)*r,h:Math.atan2(Math.cos(ang),Math.sin(ang))};
    // a sign on the sand beside each one
    const sr=shore(ang)-2.6,sa=ang+.13,sx=Math.cos(sa)*sr,sz=Math.sin(sa)*sr,sg=new T.Group();sg.position.set(sx,H(sx,sz),sz);sg.rotation.y=Math.atan2(-Math.cos(ang),-Math.sin(ang));scene.add(sg);
    const wood=std('#8c5a34'),face=new T.MeshStandardMaterial({map:carved([['RAFTS',150,.38],['Where to? Not telling.',42,.8]]),roughness:.8});
    for(const s of[-.7,.7])add(sg,new T.CylinderGeometry(.07,.08,1.5,8),wood,s,.6,-.06);add(sg,rbox(2.1,1.05,.14,.05),wood,0,1.3,0);add(sg,new T.PlaneGeometry(1.96,.92),face,0,1.3,.075,{cast:false});
    colliders.push({x:sx,z:sz,r:.7,y0:-2,y1:H(sx,sz)+1.8});
    const o={g,m,wheels,flag,home,x:home.x,z:home.z,h:home.h,vx:0,vz:0,wait:0,t:ang*3};I.rafts.push(o);return o;};
  I.angle=Math.atan2(ISLE.z,ISLE.x);raft(I.angle,'#ffd628');raft(.45,'#38c0c9');
  I.resetRafts=()=>I.rafts.forEach(r=>Object.assign(r,r.home,{vx:0,vz:0,wait:0}));

  // ---------- the isle itself, all sherbet colours
  const G=new T.Group();scene.add(G);I.group=G;
  const S=30,N=512,px=(v,c)=>((v-c)/S+.5)*N,mc=document.createElement('canvas'),lc=document.createElement('canvas');mc.width=mc.height=lc.width=lc.height=N;const g=mc.getContext('2d'),l=lc.getContext('2d');
  let sd=11;const rnd=()=>{sd=(sd*16807)%2147483647;return sd/2147483647;};
  g.fillStyle='#8f6cc4';g.fillRect(0,0,N,N);l.fillStyle='#fff';l.fillRect(0,0,N,N);
  for(let i=0;i<150;i++){g.fillStyle=['#a57fd6','#7a5bb8','#c08be0','#6f63c0'][i%4]+'50';g.beginPath();g.ellipse(rnd()*N,rnd()*N,18+rnd()*40,14+rnd()*24,rnd()*3,0,7);g.fill();}
  for(let i=0;i<260;i++){g.fillStyle=['#ffe27a','#ff9ac0','#fff4e0','#8fe3d6'][i%4];g.beginPath();g.arc(rnd()*N,rnd()*N,2+rnd()*2.4,0,7);g.fill();}
  const ring=(c,w,col)=>{c.beginPath();for(let i=0;i<=120;i++){const a=i/120*Math.PI*2,r=isleShore(a)-.4;c[i?'lineTo':'moveTo'](N/2+Math.cos(a)*r/S*N,N/2+Math.sin(a)*r/S*N);}c.strokeStyle=col;c.lineWidth=w;c.stroke();};
  ring(g,54,'#ffe6b8');ring(l,46,'#000');
  {const a=onIsle(9,.6),b=onIsle(1.2,-1.4);for(const[c,w,col]of[[g,30,'#ffe6b8'],[l,26,'#000']]){c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(px(a[0],ISLE.x),px(a[1],ISLE.z));c.lineTo(px(b[0],ISLE.x),px(b[1],ISLE.z));c.stroke();}}
  const cm=new T.CanvasTexture(mc),mow=new T.CanvasTexture(lc);cm.colorSpace=T.SRGBColorSpace;cm.anisotropy=8;cm.flipY=mow.flipY=false;
  const seg=touch?40:56,geo=new T.PlaneGeometry(S,S,seg,seg);geo.rotateX(-Math.PI/2);geo.translate(ISLE.x,0,ISLE.z);
  const P=geo.attributes.position,uv=geo.attributes.uv,n=P.count,fl=new Float32Array(n);
  for(let i=0;i<n;i++){const x=P.getX(i),z=P.getZ(i),dx=x-ISLE.x,dz=z-ISLE.z;P.setY(i,H(x,z));uv.setXY(i,dx/S+.5,dz/S+.5);fl[i]=Math.hypot(dx,dz)>isleShore(Math.atan2(dz,dx))-.6?0:.8+.2*rnd();}
  geo.computeVertexNormals();geo.setAttribute('furL',new T.BufferAttribute(fl,1));geo.setAttribute('comb',new T.BufferAttribute(Float32Array.from({length:n*3},(_,i)=>i%3===1?0:(rnd()-.5)*.9),3));
  const ground=new T.Mesh(geo,new T.MeshLambertMaterial({map:cm,color:'#e6dff0'}));ground.receiveShadow=true;G.add(ground);
  const grass=new T.Mesh(furGeometry(geo),furMaterial({density:17,len:.23,map:cm,mow,rim:.16,root:.6,wind:.5}));grass.receiveShadow=true;G.add(grass);setShells(grass,touch?7:11);I.grass=grass;
  // pompom trees and giant jelly beans
  const fluff=[],trunk=std('#d98aa8'),pom=(x,y,z,r,c)=>{const q=new T.IcosahedronGeometry(r,3);q.translate(x,y,z);fluff.push(plush(T.mergeGeometries([q]),c,1));};
  [[-1.5,6.6,1.9,'#8fe3d6'],[2.8,6.1,1.2,'#ff9ac0'],[-1,-7,2.1,'#ffb26b'],[3.6,-5.8,1.3,'#ffe27a'],[-4.6,-6,1.5,'#ff9ac0']].forEach(([a,b,h,c])=>{const[x,z]=onIsle(a,b),y=H(x,z);add(G,new T.CylinderGeometry(.11,.17,h+.5,10),trunk,x,y+h/2-.1,z);pom(x,y+h+.5,z,.95,c);pom(x+.6,y+h+.05,z+.3,.5,c);colliders.push({x,z,r:.24,y0:-2,y1:y+h},{x,z,r:.75,y0:y+h,y1:y+h+1.3});});
  const trees=fuzzyMesh(fluff,{density:11,len:.24,rim:.4,root:.42,wind:.25});G.add(trees);W.furs.push(trees.fur);
  [[4.6,3.4,.5,'#ff5fa2'],[1.0,5.2,.65,'#2fb8c4'],[5.2,-3.3,.45,'#ffc93c'],[-1.6,3.4,.42,'#8d5cc9']].forEach(([a,b,r,c],i)=>{const[x,z]=onIsle(a,b),y=H(x,z);add(G,new T.CapsuleGeometry(r,r*1.3,10,22),std(c,{roughness:.14,envMapIntensity:1.2}),x,y+r*.75,z,{rz:Math.PI/2-.12,ry:i*1.3});colliders.push({x,z,r:r*1.15,y0:-2,y1:y+r*1.65});});
  // ---------- the title: real fuzzy letters that climb out of the lemonade
  {const L=[],c=['#e0218a','#1677a8','#f0ab22','#6a2fa5'];W.row('LOST',c,2.75,2.2,L,{x:0,z:0});const bot=W.row('ISLE',[c[2],c[3],c[0],c[1]],2.75,0,L,{x:0,z:0});
   const m=fuzzyMesh(L,{density:15,len:.19,rim:.45,root:.42,wind:.12}),[x,z]=onIsle(-5.6,.9);m.position.set(x,-9,z);m.rotation.y=RY;G.add(m);W.furs.push(m.fur);I.title=m;I.titleY=H(x,z)+.05;I.up=0;
   const w=(bot.at(-1).x+bot.at(-1).w/2-bot[0].x+bot[0].w/2)/2;colliders.push({x,z,hw:w,hd:.45,y0:-2,y1:I.titleY+4.4,c:Math.cos(RY),s:Math.sin(RY)});}
  // ---------- the egg: two painted halves that share one zigzag edge
  {const[x,z]=onIsle(.4,-3),y=H(x,z);I.egg={x,z,y,r:1.12};colliders.push({x,z,r:1.12,y0:-2,y1:y+1.5});
   const paint=canvasTex(1024,1024,q=>{const B=['#ff7bb0','#fff1d6','#35bfc9','#ffd12e','#8d5cc9','#fff1d6','#ff7bb0'];B.forEach((c,i)=>{q.fillStyle=c;q.fillRect(0,i*147,1024,148);});
     q.lineWidth=22;q.lineJoin='round';for(const[r,c]of[[1,'#e0218a'],[5,'#1677a8']]){q.strokeStyle=c;q.beginPath();for(let i=0;i<=32;i++)q[i?'lineTo':'moveTo'](i*32,r*147+(i%2?38:108));q.stroke();}
     for(const[r,c]of[[2,'#fff1d6'],[4,'#ffd12e'],[3,'#e0218a']])for(let i=0;i<12;i++){q.fillStyle=c;q.beginPath();q.arc(i*85.33+42,r*147+74,30,0,7);q.fill();}});
   const half=top=>{const A=96,R=22,p=[],u=[],ix=[];for(let j=0;j<=R;j++)for(let i=0;i<=A;i++){const f=i/A,ph=f*Math.PI*2,zig=Math.abs((f*12)%1-.5)*2,rim=1.42+(zig-.5)*.26,th=top?rim*j/R:rim+(Math.PI-rim)*j/R,s=Math.sin(th),k=1+.1*Math.cos(th);p.push(Math.cos(ph)*s*1.16*(1.05-.1*Math.cos(th)),(1-Math.cos(Math.PI-th))*1.5*k*.98,Math.sin(ph)*s*1.16*(1.05-.1*Math.cos(th)));u.push(f,1-th/Math.PI);}
     for(let j=0;j<R;j++)for(let i=0;i<A;i++){const a=j*(A+1)+i,b=a+1,c=a+A+1,d=c+1;ix.push(a,b,c,b,d,c);}
     const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(p,3));q.setAttribute('uv',new T.Float32BufferAttribute(u,2));q.setIndex(ix);q.computeVertexNormals();return q;};
   const out=new T.MeshStandardMaterial({map:paint,roughness:.3,envMapIntensity:.8,side:T.DoubleSide}),e=new T.Group();e.position.set(x,y-.12,z);G.add(e);I.eggG=e;
   I.bot=add(e,half(false),out,0,0,0);I.top=add(e,half(true),out,0,0,0);
   // hay round the bottom
   const hay=new T.InstancedMesh(new T.CylinderGeometry(.04,.05,1.3,5),std('#f0c36a'),90),M=new T.Matrix4(),Q=new T.Quaternion();for(let i=0;i<90;i++){const a=rnd()*6.28,r=1.0+rnd()*.4;Q.setFromEuler(new T.Euler(Math.PI/2+(rnd()-.5)*.5,-a+(rnd()-.5)*.8,0,'YXZ'));M.compose(new T.Vector3(x+Math.cos(a)*r,y+.05+rnd()*.3,z+Math.sin(a)*r),Q,new T.Vector3(1,1,1));hay.setMatrixAt(i,M);}hay.castShadow=hay.receiveShadow=true;G.add(hay);
   I.restTop=()=>{I.top.position.set(2.1,.62,-.9);I.top.rotation.set(2.75,0,.35);};
   const[tx,tz]=onIsle(3.1,-1.9);I.tiny={x:tx,z:tz,y:H(tx,tz),ry:RY};}
  // ---------- a curtain of cloud that hides it all until you sail close
  I.curtain=[-1,1].map(s=>{const q=[];for(let i=0;i<4;i++){const[x,z]=onIsle(12.5-i*1.8,s*(1.2+i*4.2));for(let k=0;k<3;k++){const c=new T.IcosahedronGeometry(2.7+rnd()*1.3,3);c.scale(1.2,.85,1);c.translate(x+(rnd()-.5)*4,1.2+k*2.1,z+(rnd()-.5)*4);q.push(plush(T.mergeGeometries([c]),'#fff3e4',1));}}
    const m=fuzzyMesh(q,{density:2.8,len:.9,rim:.12,root:.93,wind:.1},false);m.traverse(o=>{if(o.material)o.receiveShadow=false;});setShells(m.fur,7);scene.add(m);m.userData.s=s;return m;});I.part=0;

  // ---------- candy trails: little jimmies on the paths that hop, one after another, toward the next stop
  const to=['gym','jam','sweep','dance','wash','nest','nest','nest','nest'],dots=[];
  PATHS.forEach(([a,b,c,d],i)=>{const len=Math.hypot(c-a,d-b),stop=['gym','jam','dance','wash'].includes(to[i])?PLACES[to[i]].r:i===2?1.5:0;for(let q=3.4;q<len-stop;q+=1.25){const k=q/len,x=a+(c-a)*k,z=b+(d-b)*k;dots.push({x,z,y:H(x,z)+.12,k:to[i],q,ry:Math.atan2(c-a,d-b),hop:0});}});
  const tm=new T.InstancedMesh(new T.CapsuleGeometry(.075,.2,5,10).rotateX(Math.PI/2),std('#ffffff',{roughness:.3}),dots.length),cols=['#e84a8a','#2fa7c4','#ffd22e','#f2703a','#8d5cc9'].map(c=>new T.Color(c));dots.forEach((_,i)=>tm.setColorAt(i,cols[i%5]));tm.frustumCulled=false;tm.castShadow=true;scene.add(tm);I.trail=tm;
  const M=new T.Matrix4(),Q=new T.Quaternion(),E=new T.Euler(),v=new T.Vector3(),sc=new T.Vector3();
  I.trails=(dt,t,done,pos,calm)=>{dots.forEach((d,i)=>{const off=done[d.k]||(d.k==='nest'&&!(done.dance||done.wash));d.s=damp(d.s??0,off?0:1,5,dt);const ph=(t*7-d.q)%16,wave=calm?0:ph>0&&ph<2.4?Math.sin(ph/2.4*Math.PI):0,nr=Math.hypot(pos.x-d.x,pos.z-d.z)<.6&&pos.y<d.y+1;d.hop=damp(d.hop,nr?1:0,nr?20:4,dt);
      E.set(-d.hop*2,d.ry,0,'YXZ');Q.setFromEuler(E);v.set(d.x,d.y+wave*.42+d.hop*.8,d.z);sc.setScalar(Math.max(d.s*(1+wave*.45),.0001));tm.setMatrixAt(i,M.compose(v,Q,sc));});tm.instanceMatrix.needsUpdate=true;};

  // ---------- the mailbox by the start
  {const p=PLACES.mail,y=H(p.x,p.z),g=new T.Group();g.position.set(p.x,y,p.z);g.rotation.y=Math.atan2(-p.x,8-p.z);scene.add(g);const pk=std('#e0218a',{roughness:.35});
   add(g,new T.CylinderGeometry(.08,.1,1.1,10),std('#fff4e0'),0,.5,0);const q=new T.Group();q.position.y=1.3;g.add(q);I.mail=q;
   add(q,rbox(.72,.36,1,.06),pk,0,-.12,0);add(q,new T.CylinderGeometry(.36,.36,1,28,1,false,Math.PI/2,Math.PI),pk,0,.05,0,{rx:Math.PI/2,rz:Math.PI});
   const face=canvasTex(256,256,x=>{x.fillStyle='#fff8ec';x.fillRect(0,0,256,256);x.strokeStyle='#e0218a';x.lineWidth=16;x.lineJoin='round';x.strokeRect(24,56,208,144);x.beginPath();x.moveTo(24,60);x.lineTo(128,146);x.lineTo(232,60);x.stroke();});
   add(q,rbox(.5,.36,.05,.02),new T.MeshStandardMaterial({map:face,roughness:.6}),0,.0,.52,{rz:-.06});
   const f=new T.Group();f.position.set(.39,.05,.1);q.add(f);I.mailFlag=f;add(f,rbox(.05,.5,.07,.02),std('#ffd22e'),0,.25,0);add(f,rbox(.05,.2,.3,.03),std('#ffd22e'),0,.42,.13);
   colliders.push({x:p.x,z:p.z,r:.45,y0:y-1,y1:y+1.6});}

  // ---------- party signs, one for each bloob's page
  I.signs=[];const sg=new T.Group();scene.add(sg);sg.visible=false;I.signG=sg;
  I.placeSigns=list=>{I.signs.forEach(s=>s.g.removeFromParent());I.signs=list.map(o=>{const g=new T.Group();g.position.set(o.x,H(o.x,o.z),o.z);g.rotation.y=Math.atan2(-o.x,7.5-o.z);sg.add(g);
      const t=canvasTex(640,320,q=>{q.fillStyle='#fff8ec';q.beginPath();q.roundRect(8,8,624,304,54);q.fill();q.fillStyle=o.color;q.beginPath();q.roundRect(26,26,588,268,40);q.fill();q.textAlign='center';q.textBaseline='middle';q.fillStyle=o.ink;let s=112;do q.font=`700 ${s}px ${FONT}`;while(q.measureText(o.big).width>540&&(s-=2));q.fillText(o.big,320,128);s=46;do q.font=`600 ${s}px ${FONT}`;while(q.measureText(o.small).width>548&&(s-=2));q.fillText(o.small,320,232);});
      const wide=o.wide||2.1,b=new T.Group();b.position.y=o.h;g.add(b);add(g,new T.CylinderGeometry(.055,.055,o.h,8),std('#fff'),0,o.h/2,-.06);
      const face=add(b,new T.PlaneGeometry(wide,wide/2),new T.MeshBasicMaterial({map:t,transparent:true,side:T.DoubleSide,toneMapped:false}),0,0,.03);
      return{...o,g,b,face};});sg.visible=true;};
  I.clearSigns=()=>{sg.visible=false;};

  // ---------- every frame
  I.tick=(dt,t,pos,cam,o)=>{
    I.rafts.forEach(r=>{r.t+=dt;r.wait=Math.max(0,r.wait-dt);const sp=Math.hypot(r.vx,r.vz);r.g.position.set(r.x,SEA,r.z);r.g.rotation.y=r.h;r.m.position.y=Math.sin(r.t*1.7)*.05;r.m.rotation.set(Math.sin(r.t*1.3)*.03-sp*.012,0,Math.sin(r.t*1.1)*.035);r.wheels.forEach(w=>w.rotation.x+=sp*dt*1.7);
      const p=r.flag.geometry.attributes.position;for(let i=0;i<p.count;i++){const x=.35-p.getX(i);p.setZ(i,Math.sin(x*8-t*6)*.14*x);}p.needsUpdate=true;});
    const d=Math.hypot(pos.x-ISLE.x,pos.z-ISLE.z);G.visible=Math.hypot(cam.x-ISLE.x,cam.z-ISLE.z)<62&&!o.title;
    I.part=damp(I.part,d<27?1:0,1.6,dt);I.curtain.forEach(m=>{const k=I.part*15*m.userData.s;m.position.set(R_[0]*k,Math.sin(t*.5+m.userData.s)*.25-I.part*1.5,R_[1]*k);});
    I.up=damp(I.up,d<17?1:0,2.4,dt);const u=I.up;I.title.position.y=I.titleY-5.2*(1-u)*(1-u*.2)+Math.sin(t*1.5)*.06*u;I.title.rotation.z=Math.sin(t*1.1)*.018*u+Math.sin(u*9)*.05*(1-u);I.title.visible=u>.02;
    if(I.topV){const v=I.topV;v.y-=16*dt;I.top.position.addScaledVector(v,dt);I.top.rotation.x+=dt*4.4;I.top.rotation.z+=dt*.5;if(I.top.position.y<.62&&v.y<0){I.topV=null;I.restTop();o.land?.();}}
    else if(!I.open){I.wob=(I.wob||0)*Math.exp(-3.2*dt);I.eggG.rotation.z=Math.sin(t*21)*I.wob*.16+(d<20?Math.max(0,Math.sin(t*1.3)-.8)*Math.sin(t*24)*.2:0);I.top.position.y=I.hits*.035;I.top.rotation.z=I.hits*.035;}
    {const k=Math.max(0,Math.sin(t*1.1)-.75)*4,c=o.calm?0:k;I.mail.rotation.z=Math.sin(t*22)*.05*c;I.mail.position.y=1.3+Math.abs(Math.sin(t*11))*.06*c;I.mailFlag.rotation.x=-.12*Math.sin(t*2);}
    I.signs.forEach((s,i)=>{s.b.rotation.z=Math.sin(o.bp*Math.PI+i)*.07;s.b.position.y=s.h+Math.abs(Math.sin(o.bp*Math.PI/2+i))*.09;});
  };
  I.crack=()=>{I.open=true;I.eggG.rotation.z=0;I.topV=new T.Vector3(1.55,7.2,-.7);};
  I.setOpen=()=>{I.open=true;I.eggG.rotation.z=0;I.restTop();};
  return I;
}
// Keeps a raft in the water. Returns the shore it is nudging, if any.
export function steer(r,dt,lemons){
  r.x+=r.vx*dt;r.z+=r.vz*dt;let hit=null;
  const edge=(cx,cz,R,name)=>{const dx=r.x-cx,dz=r.z-cz,d=Math.hypot(dx,dz)||1,m=R(Math.atan2(dz,dx))+1.3;if(d<m){const nx=dx/d,nz=dz/d,into=r.vx*nx+r.vz*nz;r.x=cx+nx*m;r.z=cz+nz*m;if(into<0){r.vx-=nx*into;r.vz-=nz*into;}hit={name,nx,nz,cx,cz,R:m-1.3,into};}};
  edge(0,0,shore,'home');edge(ISLE.x,ISLE.z,isleShore,'isle');
  // the pier
  if(Math.abs(r.x)<4.6&&r.z>20&&r.z<40.5){if(r.z>39){r.z=40.5;r.vz=Math.max(0,r.vz);}else{r.x=Math.sign(r.x)*4.6;r.vx=0;}}
  for(const l of lemons){const dx=r.x-l.position.x,dz=r.z-l.position.z,d=Math.hypot(dx,dz)||1,m=l.scale.x+1.15;if(d<m){const nx=dx/d,nz=dz/d,into=r.vx*nx+r.vz*nz;r.x=l.position.x+nx*m;r.z=l.position.z+nz*m;if(into<-1){r.vx-=nx*into*1.7;r.vz-=nz*into*1.7;hit??={name:'lemon'};}}}
  const o=Math.hypot(r.x,r.z);if(o>98){r.x*=98/o;r.z*=98/o;r.vx*=.5;r.vz*=.5;hit??={name:'edge'};}
  return hit;
}
