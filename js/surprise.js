// The weekly surprise: a giggling present hides somewhere new every Monday (New York time). Find it and keep the hat inside.
// Eight weeks are loaded and then it starts over, so nobody has to look after it. Week 1 is Monday, December 28, 2026.
import * as T from 'three';
import {std,add,H} from './world.js';
export function weekOf(now=Date.now()){const p={};for(const q of new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',year:'numeric',month:'numeric',day:'numeric'}).formatToParts(now))p[q.type]=+q.value;return Math.floor((Date.UTC(p.year,p.month-1,p.day)/864e5+3)/7);}
const FIRST=weekOf(Date.parse('2026-12-28T12:00:00-05:00'));
// hats are built around a head opening of radius .1, with y=0 at the brim
const m=(c,o)=>std(c,{roughness:.6,side:T.DoubleSide,...o}),cyl=(a,b,h,n=28,open=false)=>new T.CylinderGeometry(a,b,h,n,1,open),ball=(r,...q)=>new T.SphereGeometry(r,22,14,...q);
export const HATS={
  party:['Party hat',g=>{const c=new T.ConeGeometry(.095,.25,28);add(g,c,m('#1677a8'),0,.11,0);for(const[y,r,k]of[[.05,.083,'#ffd628'],[.12,.056,'#ff5fa2']])add(g,new T.TorusGeometry(r,.011,8,28),m(k),0,y,0,{rx:Math.PI/2});add(g,new T.TorusGeometry(.097,.014,8,28),m('#ffffff'),0,-.01,0,{rx:Math.PI/2});add(g,ball(.036),m('#ff5fa2'),0,.245,0);}],
  tophat:['Top hat',g=>{const k=m('#2b2140',{roughness:.45});add(g,cyl(.175,.175,.016,36),k);add(g,cyl(.112,.1,.2),k,0,.1,0);add(g,cyl(.107,.105,.045,28,true),m('#e0218a'),0,.036,0).scale.setScalar(1.03);}],
  propeller:['Propeller cap',g=>{const C=['#ff4f73','#ffd628','#2fa7c4','#7bc84a'];for(let i=0;i<8;i++)add(g,new T.SphereGeometry(.108,8,12,i*Math.PI/4,Math.PI/4,0,Math.PI/2),m(C[i%4]));add(g,new T.CylinderGeometry(.1,.1,.012,24,1,false,-Math.PI/2,Math.PI),m('#ff4f73'),0,.004,.062).scale.set(.95,1,1);add(g,cyl(.007,.007,.05,8),m('#3a2440'),0,.125,0);const p=new T.Group();p.position.y=.152;g.add(p);for(const s of[-1,1])add(p,new T.CapsuleGeometry(.018,.075,6,12),m(s>0?'#ffd628':'#ff4f73'),s*.052,0,0,{rz:Math.PI/2}).scale.z=.3;g.userData.spin=p;}],
  chef:['Chef hat',g=>{const w=m('#fffaf0',{roughness:.9});add(g,cyl(.104,.1,.11),w,0,.05,0);for(let i=0;i<6;i++)add(g,ball(.062),w,Math.cos(i*1.047)*.068,.145,Math.sin(i*1.047)*.068);add(g,ball(.08),w,0,.175,0);}],
  cowboy:['Cowboy hat',g=>{const k=m('#a8693d',{roughness:.8}),b=cyl(.215,.215,.014,40),p=b.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i);p.setY(i,p.getY(i)+x*x*1.9);}b.computeVertexNormals();add(g,b,k);add(g,cyl(.078,.102,.13),k,0,.065,0);add(g,ball(.079),k,0,.128,0).scale.y=.35;add(g,cyl(.1,.104,.026,28,true),m('#5a2f18'),0,.02,0).scale.setScalar(1.02);add(g,new T.CylinderGeometry(.022,.022,.012,5),m('#ffd628',{metalness:.6,roughness:.3}),0,.024,.108,{rx:Math.PI/2});}],
  flowers:['Flower crown',g=>{add(g,new T.TorusGeometry(.1,.014,8,32),m('#4f9a3a'),0,.005,0,{rx:Math.PI/2});const C=['#ff7bb0','#ffd628','#ffffff','#8d5cc9','#ff8a4a','#4bb3c4'];for(let i=0;i<9;i++){const f=new T.Group(),a=i/9*6.283;f.position.set(Math.cos(a)*.106,.016,Math.sin(a)*.106);f.rotation.set(0,-a+Math.PI/2,0);g.add(f);for(let k=0;k<5;k++)add(f,ball(.0185),m(C[i%6]),Math.cos(k*1.257)*.024,Math.sin(k*1.257)*.024+.004,.004).scale.z=.55;add(f,ball(.014),m(i%6===1?'#a8693d':'#ffd628'),0,.004,.012);}}],
  captain:['Captain hat',g=>{const w=m('#fffaf0'),n=m('#20386b');add(g,cyl(.106,.1,.055),n,0,.024,0);add(g,cyl(.15,.108,.045),w,0,.074,0);add(g,ball(.15,0,Math.PI*2,0,Math.PI/2),w,0,.096,0).scale.y=.2;add(g,new T.CylinderGeometry(.1,.1,.012,24,1,false,-Math.PI/2,Math.PI),m('#1b1a26',{roughness:.2}),0,.008,.045,{rx:.16});const y=m('#ffc21a',{metalness:.7,roughness:.25});add(g,new T.TorusGeometry(.017,.005,8,18),y,0,.052,.112);add(g,cyl(.005,.005,.04,8),y,0,.034,.112);}],
  wizard:['Wizard hat',g=>{const k=m('#5b36a8',{roughness:.7}),y=m('#ffd628',{emissive:'#ffb014',emissiveIntensity:.35});add(g,cyl(.2,.2,.014,40),k);const c=new T.ConeGeometry(.104,.3,28,8),p=c.attributes.position;for(let i=0;i<p.count;i++){const t=(p.getY(i)+.15)/.3;p.setX(i,p.getX(i)+t*t*.055);}c.computeVertexNormals();add(g,c,k,0,.15,0);add(g,cyl(.1,.106,.026,28,true),y,0,.018,0);for(const[x,h,z]of[[.03,.09,.075],[-.035,.075,.074],[.018,.17,.052]])add(g,new T.OctahedronGeometry(.013),y,x,h,z);}]
};
// where it hides, and what the sign says about it
const WEEKS=[
  ['party',2.4,-8.7,'It hid behind something very big, very fuzzy and very easy to read.'],
  ['tophat',16.6,-12.4,'It hid somewhere that smells like clean socks. Look around the back.'],
  ['flowers',2.5,-23.9,'It hid high up, right behind some very nice pictures.'],
  ['cowboy',-19.2,7.2,'It hid behind a very loud lemon. He has not noticed.'],
  ['chef',-16.4,-15,'It hid behind something that goes boom, boom, boom.'],
  ['propeller',18.9,7.6,'It hid backstage. The band thinks it is a drum.'],
  ['captain',22,10.6,'It hid by the water, where the rafts wait.'],
  ['wizard',-7.6,20.3,'It hid behind a tree near the pier. It is trying not to giggle.']];
export function surprise(now){const w=weekOf(now),[hat,x,z,hint]=WEEKS[((w-FIRST)%8+8)%8];return{week:w,hat,x,z,hint,name:HATS[hat][0]};}
export const buildHat=id=>{const g=new T.Group();HATS[id][1](g);g.traverse(o=>{if(o.isMesh)o.receiveShadow=false;});return g;};
export function buildBox(){const g=new T.Group(),b=new T.Group(),lid=new T.Group();g.add(b);b.add(lid);const p=std('#e0218a',{roughness:.5}),y=std('#ffd628',{roughness:.4});
  add(b,new T.RoundedBoxGeometry(.72,.56,.72,4,.07),p,0,.3,0);for(const r of[0,Math.PI/2])add(b,new T.BoxGeometry(.14,.565,.735),y,0,.3,0,{ry:r});
  lid.position.y=.6;add(lid,new T.RoundedBoxGeometry(.82,.17,.82,4,.06),p);for(const r of[0,Math.PI/2])add(lid,new T.BoxGeometry(.15,.178,.835),y,0,0,0,{ry:r});
  for(const s of[-1,1])add(lid,new T.TorusGeometry(.13,.045,10,22),y,s*.13,.15,0,{rz:s*.5}).scale.y=.75;add(lid,new T.SphereGeometry(.07,14,10),y,0,.12,0);
  const eye=std('#ffffff',{roughness:.2}),dark=std('#241030',{roughness:.2});for(const s of[-1,1]){add(b,new T.SphereGeometry(.095,18,14),eye,s*.16,.36,.35).scale.z=.5;add(b,new T.SphereGeometry(.05,14,10),dark,s*.16,.36,.392).scale.z=.4;}
  g.userData={b,lid};return g;}
