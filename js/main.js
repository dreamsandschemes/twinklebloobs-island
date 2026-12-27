import * as T from 'three';
import {time,setShells,fuzzLevel} from './fur.js';
import {Bloob,loadCast,heightOf} from './bloob.js';
import {buildWorld,H,PLACES,SPAWN,SEA,shore,ISLE,isleShore,colliders,numberTex,FONT} from './world.js';
import {buildIsle,steer,onIsle,DECK} from './isle.js';
import {word} from './words.js';
import {loadBand,play as perform} from './band.js';
import * as A from './audio.js';
import {ask,asking as asks} from './ask.js';
import {surprise,buildHat,buildBox,HATS} from './surprise.js';
import {news,EYE_JAM,EYE_JAM_FROM} from './news.js';
const {clamp,damp,lerp,smoothstep}=T.MathUtils,$=id=>document.getElementById(id),asking=()=>asks()||$('shot').open;
const CALM=matchMedia('(prefers-reduced-motion: reduce)').matches,TOUCH=matchMedia('(pointer: coarse)').matches,SLIM=matchMedia('(max-width:699px),(max-height:479px)');
const NAMES=['Cubbo','Bawknana','Terry','Shelly','Big Zest','Pip','Goldie','Blu','Tang','Mo'];
const INFO={
  Cubbo:['The fuzzy yellow square. Friend to everybody.','#f5b81f',330],Bawknana:['Half chicken, half banana, all chaos.','#d62f41',620],Terry:['A towel. He is fine. Do not ask.','#d98872',120],
  Shelly:['An egg on a calm journey. Still not hatched.','#e07a92',430],'Big Zest':['Lemon. Coach. Loudest guy on the island.','#e0a800',165],
  Pip:['Plays the drums, mostly on purpose.','#c0177e',560],Goldie:['Trumpet, three eyes, big feelings.','#c98d1c',500],Blu:['Violin. Quiet until the solo.','#2d5f8d',380],Tang:['Guitar. Will not turn it down.','#e8622a',470],Mo:['Smallest Peeper. Biggest piano.','#7a4596',640],
  'Tiny Terry':['A very small towel. He has a hideout.','#b84c63',700]};
// what you get, then where it is
const LINK={gym:['Get coached by Big Zest','on Facebook','https://www.facebook.com/share/19MWwPf2at/'],dance:['Watch Bawknana lose it','on TikTok','https://www.tiktok.com/@twinklebloobs'],wash:["Read Terry's dry jokes",'on X','https://x.com/twinklebloobs'],jam:['Watch the Peepers save the day','on YouTube','https://www.youtube.com/watch?v=cigV__gvt0M'],nest:["See what Shelly's hiding",'on Instagram','https://www.instagram.com/twinklebloobs'],sweep:['See how the real game works','on YouTube','https://www.youtube.com/watch?v=DgFsmyJ0teY'],isle:['Watch my samurai movie','on TikTok','https://www.tiktok.com/@twinklebloobs/video/7722392813895306509']};
// every bloob has one trick: press Jump again in the air (some work best if you keep holding it)
const TRICK={Cubbo:['flip','Jump twice to flip'],Bawknana:['flutter','Jump twice and hold to flutter'],Terry:['glide','Jump twice and hold to glide'],Shelly:['dash','Jump twice to roll'],'Big Zest':['pound','Jump twice to slam the ground'],
  Pip:['drum','Jump twice to cartwheel'],Goldie:['toot','Jump twice to toot sky-high'],Blu:['twirl','Jump twice and hold to twirl'],Tang:['dash','Jump twice to power roll'],Mo:['steps','Jump up to five times, up the piano']};
const NEWS=news();LINK.news=NEWS.link;PLACES.news.who=NEWS.who;const GIFT=surprise();
// said once you finish a stop
const FIN={gym:'THAT is a champion bounce! I yell like this on Facebook too. Come get coached. HUT HUT!',dance:'BAWK! You can really move! My videos are even louder than this floor!',wash:'You are very clean now. I write jokes about it. They are dry.',jam:'That was all five of us! We made a movie too. There are helmets!',nest:'You climbed all this way, so here is a secret. I am hiding something in this shell. I have said too much.',sweep:'You made it to the flag! The real game has way more booms. I can show you how it works.'};
const LINES={
  gym:['ALRIGHT TEAM! See that lemon? Jump on it. That is the whole workout.','HUT HUT! Every bounce goes higher than the last. Squeeze the day!','I counted your bounces. I lost count. DO THEM AGAIN!'],
  dance:['BAWK! The floor is ON! Stand still and your feet will do the rest!','I have been dancing since Tuesday. What day is it? Do not tell me!','Bawk bawk BAWK! That means your moves are good. Probably.'],
  wash:['That is the big washer. You can walk in. I will not stop you.','You will come out fluffier. I have been through it. Many times. I am a towel.','People ask if I enjoy the spin cycle. I am a towel. I did my best.'],
  jam:['Five eyes, five pads! Step on one and a Peeper joins the song.','See a pad that blinks? That Peeper is still waiting for you.','Get all five of us playing! Eye jam, you jam, we all jam.'],
  nest:['Oh, you found my nest. Sit a while. The view is very pink today.','I hung up some pictures. I hung them without arms. Do not think about it.','Everyone asks when I will hatch. I am busy.'],
  sweep:['Hi friend! Some of these tiles go boom. The number says how many booms are touching it.','Go slow and read the numbers. The flag is at the far end!','If you get launched, that is okay! Everybody gets launched.'],
  news:[NEWS.lines[0],'Psst! A new surprise is hiding on the island. '+GIFT.hint,...NEWS.lines.slice(1)],
  isle:['You found my hideout! I lived in that egg for a week. Do not tell my dad.','My dad thinks I am at karate. I am at egg.','I was in a samurai movie. They called me Mini Towel. I am not mini. I am tiny.']};
// what Shelly tells you, one after another, while you sit with her
const KIND=['You can be small and still do big things. I am an egg. I would know.','It is okay to go slow. I have been hatching for years.','You are doing great. I watched the whole thing from up here.','If today was hard, you can try again tomorrow. Tomorrow is brand new.','Being brave means you felt scared and did it anyway.','I have no arms, so this is a hug with my eyes. Did you feel it?','You do not have to be loud to matter. I am very quiet.','Mistakes mean you are learning. I have rolled out of this nest twice.','Somebody is happy today just because you are here. It is me.','There is only one you in the whole world. That makes you very rare.','Be nice to yourself. You are good company.','Resting counts as doing something. Look how well we are doing it.'];
const SELF={gym:'This is your gym! The lemon is all yours. Jump on it.',dance:'Your dance floor, your rules. Stand still and let it happen.',wash:'Your washer. You know how this goes. Walk in.',nest:'Home at last. Your nest is just how you left it.',sweep:'Your pier! Numbers tell you how many booms are touching that tile.'};
// the first hello points at the next thing to do, and the camera already faces it
const HELLO={Cubbo:{gym:'Hi friend! Follow the arrows to Big Zest. He has a giant lemon!',jam:'Welcome back! Follow the arrows to the Peepers. Their band needs you!',sign:'Welcome back! Run around and touch everything.'},
  Terry:{gym:'Follow the arrows. There is a lemon. You will bounce. I am a towel.',jam:'You came back. The Peepers are that way. They are loud.',sign:'You came back. Go wherever you like. I am a towel.'}};
const goal=()=>!save.done.gym?'gym':!save.done.jam?'jam':'sign',greeter=()=>save.who==='Cubbo'?'Terry':'Cubbo',whoOf=k=>k==='sign'?greeter():PLACES[k].who;
const DAD='Dad?! How did you find me? I can explain the egg.';
// white text only where it is easy to read on the colour behind it
const inkOn=h=>{const c=new T.Color(h),l=.2126*c.r+.7152*c.g+.0722*c.b;return 1.05/(l+.05)>=4.3?'#fff':'#241030';};
const TASKS=[['sprinkles','Find all 30 sprinkles'],['gym','Bounce sky-high at Big Zest\'s gym'],['wash','Take a spin in Terry\'s washer'],['jam','Get all five Peepers playing'],['dance','Dance with Bawknana'],['nest','Climb up to Shelly\'s nest'],['sweep','Reach the flag on the Jump-Sweeper pier']];
let save={who:'Cubbo',got:[],done:{},mute:false,secret:false,moon:false,party:false};
try{Object.assign(save,JSON.parse(localStorage.getItem('twinklebloobs-island')||'{}'));}catch{}
if(!NAMES.includes(save.who))save.who='Cubbo';
{const q=new URLSearchParams(location.search).get('play'),n=NAMES.find(n=>n.toLowerCase()===q?.toLowerCase());if(n)save.who=n;}
const store=()=>{try{localStorage.setItem('twinklebloobs-island',JSON.stringify(save));}catch{}};

let renderer;
try{renderer=new T.WebGLRenderer({canvas:$('view'),antialias:true,powerPreference:'high-performance'});}
catch(e){document.body.classList.add('flat');throw e;}
renderer.toneMapping=T.NeutralToneMapping;renderer.toneMappingExposure=1.02;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;
const scene=new T.Scene(),cam=new T.PerspectiveCamera(46,1,.1,260);scene.fog=new T.Fog('#ffcf9f',38,125);
const hemi=new T.HemisphereLight('#dff1ff','#c98a68',1.15);scene.add(hemi);
const sun=new T.DirectionalLight('#fff0dc',1.9);sun.castShadow=true;sun.shadow.mapSize.setScalar(TOUCH?1024:2048);sun.shadow.bias=-.0006;sun.shadow.normalBias=.05;
Object.assign(sun.shadow.camera,{left:-13,right:13,top:13,bottom:-13,near:1,far:60});scene.add(sun,sun.target);
{ // little photo studio, only seen as reflections in eyes and shiny things
  const e=new T.Scene();e.background=new T.Color('#8a7a6c');const p=(w,h,x,y,z,c,i)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);e.add(m);};
  p(3.2,3.2,4,5,6,'#fff4e4',9);p(5,2,-7,3,2,'#bfe3ff',2);p(9,9,0,9,0,'#cfe9ff',1.3);p(20,20,0,-6,0,'#8fae5a',.5);
  const g=new T.PMREMGenerator(renderer);scene.environment=g.fromScene(e,.015).texture;scene.environmentIntensity=.55;}

// ---------- state
let W,cast={},P,state='load',mode='walk',selected=save.who,place=null,shown=null,lineNo={},level=0,partyT=0,puffT=0,danceT=0,raft=null,boardT=0,paddle=0,eggT=0,stage=null,greet=false,mini=false,cardT=0,stillT=0,hold=0,I,tiny,bounce=0,washT=0,stepN=0;
const pos=new T.Vector3(SPAWN[0],1,SPAWN[1]),vel=new T.Vector3(),safe=new T.Vector3(SPAWN[0],1,SPAWN[1]);let grounded=true,coyote=0,buffer=0,face=Math.PI,yaw=0,pitch=.27,lastDrag=-9;
const keys={},joy={id:null,x:0,y:0,ox:0,oy:0};let camD=TOUCH?6.6:6.2;
const spr=[];let sprMesh;const M4=new T.Matrix4(),Qt=new T.Quaternion(),E3=new T.Euler(),V=new T.Vector3(),V2=new T.Vector3(),ONE=new T.Vector3(1,1,1);
const HOME={Cubbo:[2.1,20.6],'Big Zest':[-16.3,3.0],Bawknana:[-14,-10.6],Terry:[12.0,-6.3],Shelly:[0,-20]};

function buildSprinkles(){
  const L=[],g=(x,z,y=.75)=>L.push([x,H(x,z)+y,z]);
  g(-4.5,6.9);g(-7.4,5.9);g(-10.3,5.1);g(4.5,7.1);g(7.4,6.4);g(9.4,5.9);g(0,12);g(0,14.8);g(0,17.6);
  for(const y of[4.2,6.2,8.4])L.push([W.padAt.x,PLACES.gym.y+y,W.padAt.z]);
  g(-14.3,-2);g(-14.2,-4.6);g(14.3,-1);g(14.4,-3.4);g(-17.9,-6.2);g(17.6,-5.4);
  g(-6.4,-17);g(-4.6,-17.6);g(6.4,-17);g(4.6,-17.6);g(0,-23.3);
  g(-3.4,-3.6);g(3.4,-3.6);g(0,-9.6);
  L.push([-2.25,1.0,29.5],[2.25,1.0,32.8]);g(21.8,1.2);g(-21.8,1.4);
  const cols=['#e84a8a','#2fa7c4','#ffd22e','#f2703a','#ffffff'];sprMesh=new T.InstancedMesh(new T.CapsuleGeometry(.135,.37,6,14),new T.MeshStandardMaterial({roughness:.25,envMapIntensity:.9}),L.length);sprMesh.castShadow=true;
  L.forEach((p,i)=>{spr.push({p:new T.Vector3(...p),got:save.got.includes(i),s:1});sprMesh.setColorAt(i,new T.Color(cols[i%5]));});scene.add(sprMesh);sprMesh.frustumCulled=false;
  // a soft glow marks the ones you can collect
  const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),gr=x.createRadialGradient(32,32,4,32,32,32);gr.addColorStop(0,'rgba(255,252,225,.95)');gr.addColorStop(.45,'rgba(255,240,170,.5)');gr.addColorStop(1,'rgba(255,236,150,0)');x.fillStyle=gr;x.fillRect(0,0,64,64);
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(new Float32Array(L.length*3),3));glow=new T.Points(geo,new T.PointsMaterial({map:new T.CanvasTexture(c),size:1.7,transparent:true,depthWrite:false,fog:false}));glow.frustumCulled=false;scene.add(glow);}
let glow;
// confetti: jimmies that burst, float and fade
const CN=TOUCH?220:360,conf=[];let confMesh,ci=0;
function burst(x,y,z,n=24,pw=5,cols=['#e84a8a','#2fa7c4','#ffd22e','#f2703a','#ffffff','#8d5cc9'],s=1){for(let k=0;k<n;k++){const c=conf[ci],a=Math.random()*6.28,u=Math.random();c.p.set(x,y,z);c.v.set(Math.cos(a)*pw*u*.8,pw*(.5+Math.random()*.8),Math.sin(a)*pw*u*.8);c.t=1.2+Math.random()*.9;c.s=s*(.6+Math.random()*.7);c.r=Math.random()*6;confMesh.setColorAt(ci,TC.set(cols[(Math.random()*cols.length)|0]));ci=(ci+1)%CN;}confMesh.instanceColor.needsUpdate=true;}
const TC=new T.Color();

// ---------- talking
function say(k,force,fin){const pl=PLACES[k];if(!pl)return;let L=LINK[k];const kind=k==='nest'&&mode==='sit'&&!fin&&kindT>=0;if(kind){k='nest';lineNo.nest=-1;}
  const lines=kind?[KIND[kindN++%KIND.length]]:k==='sign'?[HELLO[greeter()][goal()]]:k==='news'&&save.found===GIFT.week?[NEWS.lines[0],`You found this week's surprise! Something new hides on Monday.`,...NEWS.lines.slice(1)]:save.done[k]&&FIN[k]?[...LINES[k],FIN[k]]:LINES[k],who=whoOf(k);
  const i=lineNo[k]=fin?lines.length-1:force?((lineNo[k]??-1)+1)%lines.length:Math.min(lineNo[k]??0,lines.length-1);const mine=who===save.who||k==='news';
  if(k==='news'&&save.news!==NEWS.id){save.news=NEWS.id;store();}
  // the stage points to Eye Jam once it is out, and to the movie when the band talks about it
  if(k==='jam'&&!stage&&Date.now()>EYE_JAM_FROM&&lines[i]!==FIN.jam)L=EYE_JAM;
  $('who').textContent=$('peek').firstElementChild.textContent=mine?pl.name:k==='jam'?'The Peepers':who;$('line').textContent=k==='isle'&&save.who==='Terry'&&i===0?DAD:mine&&i===0&&SELF[k]&&!kind?SELF[k]:lines[i];
  const c=INFO[who][1];$('bubble').style.setProperty('--c',c);$('bubble').style.setProperty('--on',inkOn(c));const a=$('go');a.hidden=!L||kind;if(L){a.firstElementChild.textContent=L[0];a.lastElementChild.textContent=L[1];a.href=L[2];}
  a.classList.toggle('win',!!fin);$('more').hidden=!!stage||!kind&&lines.length<2;
  // until this week's present is found, the sign's button says that a hint is behind it
  const hint=k==='news'&&save.found!==GIFT.week&&i===0;$('more').textContent=hint?'Hint':'Tell me more';$('more').classList.toggle('hint',hint);
  shown=k;cardT=stillT=0;hold=fin||stage?5:2.2;small(false);$('bubble').hidden=false;$('bubble').classList.remove('pop');void $('bubble').offsetWidth;$('bubble').classList.add('pop');
  const sp=speaker(k);if(sp){sp.talk=1.3;sp.squash(1.5);}if(!A.voice(who,'hello',40))A.S.talk(INFO[who][2]);}
// on phones the card is a strip up top, and it folds into a name button while you run
const small=v=>{mini=v;$('bubble').classList.toggle('mini',v);};
function fold(dt){if(!shown||!SLIM.matches){if(mini)small(false);return;}cardT+=dt;const tiles=shown==='sweep'&&!stage&&pos.z>25.4,going=Math.hypot(vel.x,vel.z)>.7||mode!=='walk'&&mode!=='sit';stillT=going||!grounded?0:stillT+dt;
  if(!mini&&(tiles?cardT>.1&&hold<5:going&&cardT>hold))small(true);else if(mini&&!tiles&&stillT>1.2){small(false);cardT=0;hold=.6;}}
// once a stop is finished, its bloob invites you to their page
const invite=k=>{if(FIN[k])setTimeout(()=>{if(state==='play'&&place===k&&!stage)say(k,true,true);},k==='nest'?6500:1500);};
const speaker=k=>{const n=k==='jam'?(save.who==='Blu'?'Mo':'Blu'):whoOf(k);return n&&n!==save.who&&k!=='news'?cast[n]:null;};
let toastT;function toast(t){const e=$('toast');e.textContent=t;e.hidden=false;e.classList.remove('pop');void e.offsetWidth;e.classList.add('pop');clearTimeout(toastT);toastT=setTimeout(()=>e.hidden=true,3200);}
function hud(){const n=save.got.length,d=count();const sl=SLIM.matches?'/':' of ';$('nspr').textContent=n+sl+30;$('nstar').textContent=d+sl+7;
  $('tasks').innerHTML='';for(const[k,t]of TASKS){const li=document.createElement('li');li.textContent=t+(k==='sprinkles'&&n<30?` (${n} so far)`:'');li.className=save.done[k]?'ok':'';$('tasks').append(li);}}
const count=()=>TASKS.filter(t=>save.done[t[0]]).length;
function done(k){if(save.done[k])return;A.voice(save.who,'happy',3);save.done[k]=true;store();hud();const t=TASKS.find(t=>t[0]===k);const all=TASKS.every(t=>save.done[t[0]]);
  A.S.star();burst(pos.x,pos.y+1.4,pos.z,60,7);
  toast('Done: '+t[1]);invite(k);if(due())partyAt=time.value+(k==='nest'?9.5:k==='sprinkles'?2.5:4.5);}
// the party waits until you want it: at three goals, and again for the crown at seven
const due=()=>count()>=3&&!save.party||count()===7&&!save.crowned;let partyAt=0,partyOn=false;
function partyUI(){const v=due()&&state==='play'&&!stage&&(mode==='walk'||mode==='sit')&&time.value>partyAt;if(v===partyOn)return;partyOn=v;$('party').hidden=!v;if(v){$('party').textContent=count()===7?'Get your crown!':'Party time!';A.S.ding();}}
const STAND=[['Big Zest','gym',-66],['Bawknana','dance',-41],['Pip','jam',-11],['Cubbo','sweep',19],['Terry','wash',43],['Shelly','nest',67]];
// upright: three rows of two, the tall bloobs at the back
const TALL={gym:[2,-1],dance:[2,1],wash:[1,-1],nest:[1,1],jam:[0,-1],sweep:[0,1]},ROWS=[{z:4.1,x:1.7,w:2.35},{z:-.1,x:2.1,w:2.8},{z:-4.6,x:2.6,w:3.3}];
const BIG={gym:'Facebook',dance:'TikTok',jam:'YouTube',sweep:'Jump-Sweeper',wash:'X',nest:'Instagram'};
function party(){save.party=true;if(count()===7){save.crowned=true;save.hat='crown';}store();lids(()=>{raft=null;greet=false;I.resetRafts();hideBubble();put(...SPAWN);yaw=0;pitch=.2;camD=8;face=Math.PI;snap=true;stage=true;partyT=60;
  const at=(deg,r)=>[Math.sin(deg*Math.PI/180)*r,7.5-Math.cos(deg*Math.PI/180)*r],tall=innerWidth<innerHeight,low=innerHeight<480;if(tall){pitch=.82;camD=8.8;}else if(low){pitch=.34;camD=10;}
  const stand=(n,x,z)=>{if(n===save.who)return;const c=cast[n];c.position.set(x,H(x,z),z);c.homeR=c.rotation.y=Math.atan2(-x,7.5-z);c.homeY=c.position.y;c.wave=2;};
  // upright phones get two rows of three, so every sign fits on the screen
  I.placeSigns(STAND.map(([n,k,d],i)=>{const jam=k==='jam',[row,col]=TALL[k],R=ROWS[row],[x,z]=tall?[col*R.x,R.z]:at(d,7),put=(q,o,f)=>stand(q,...(tall?[x+o*.5,z+f]:at(d+o*6.5,jam?6.6:6.3)));
    if(jam)['Pip','Goldie','Blu','Tang','Mo'].forEach((q,i)=>put(q,i-2,.5));else put(n,low&&k==='gym'?-3.4:0,.75);return{k,x,z,h:tall?(jam?.72:cast[n].tall)+.14+R.w*.17:jam?2.0:low&&k==='gym'?2.2:cast[n].tall+.95,big:BIG[k],small:tall?'':LINK[k][0],color:INFO[jam?'Blu':n][1],ink:inkOn(INFO[jam?'Blu':n][1]),wide:tall?R.w:jam?2.8:2.2};}));
  A.S.jingle();wear();burst(0,3,3,120,9);word('BLOOB PARTY!','boing');toast(count()===7?'All seven! The crown is yours. Tap a sign!':'Every sign is a door. Tap one!');});}
function endParty(){stage=null;camD=TOUCH?6.6:6.2;I.clearSigns();hideBubble();place=null;homes();}
// what the bloob wears: the crown from all seven goals, or a hat from a weekly surprise
let hat=null;const owned=()=>[...(TASKS.every(t=>save.done[t[0]])?['crown']:[]),...(save.hats||[])];
function buildCrown(){const g=new T.Group(),m=new T.MeshStandardMaterial({color:'#ffc21a',metalness:.9,roughness:.22,envMapIntensity:1.6});g.add(new T.Mesh(new T.CylinderGeometry(.105,.095,.05,24,1,true),m));m.side=T.DoubleSide;
  for(let i=0;i<7;i++){const a=i/7*6.283,c=new T.Mesh(new T.ConeGeometry(.032,.08,10),m);c.position.set(Math.cos(a)*.1,.06,Math.sin(a)*.1);const b=new T.Mesh(new T.SphereGeometry(.014,10,8),new T.MeshStandardMaterial({color:['#e84a8a','#2fa7c4'][i%2],roughness:.15}));b.position.set(Math.cos(a)*.1,.105,Math.sin(a)*.1);g.add(c,b);}return g;}
function wear(){hat?.removeFromParent();hat=null;const have=owned(),id=save.hat===undefined||save.hat&&!have.includes(save.hat)?(have.includes('crown')?'crown':have.at(-1)||''):save.hat;hatUI(id);if(!id||!P)return;
  const g=id==='crown'?buildCrown():buildHat(id),n=save.who,hb=P.topBone,d=P.d,h=d.bones.find(b=>b.n===hb.name).h,zz={Bawknana:.8,Cubbo:.965,Shelly:.985,'Big Zest':.99}[n]||.99;const s={'Big Zest':1.5,Terry:1.1,Cubbo:1.15,Bawknana:.62,Shelly:1.05}[n]||.72;g.scale.setScalar(s);g.position.set(-h[0],d.h*zz-h[2],h[1]);if(d.bones.some(b=>b.n==='Antenna.L'))g.position.y=d.h*.86-h[2];
  if(n==='Bawknana'&&id!=='crown'){g.scale.setScalar(.85);g.position.y=d.h*.93-h[2];g.position.z+=.035;g.rotation.z=-.12;} // perched on top of the comb
  hb.add(g);hat=g;}
function hatUI(now){const have=owned(),l=$('hats');$('hatbox').hidden=!have.length;l.replaceChildren();for(const id of have.length?['',...have]:[]){const b=document.createElement('button');b.textContent=id===''?'No hat':id==='crown'?'Crown':HATS[id][0];b.setAttribute('aria-pressed',id===now);b.onclick=()=>{save.hat=id;store();wear();[...l.children].find(q=>q.getAttribute('aria-pressed')==='true')?.focus();};l.append(b);}}

// ---------- title and picking
function lineup(){if(spot().tall){[['Big Zest',-2.35,13],['Shelly',2.4,13],['Terry',-1.3,11.6],['Bawknana',1.35,11.6],['Cubbo',0,10.4],['Pip',-1.95,15.6],['Goldie',1.95,15.6],['Blu',-1.1,15],['Tang',1.1,15],['Mo',0,13.4]].forEach(([n,x,z])=>cast[n].position.set(x,0,z));}else{const front=['Pip','Goldie','Blu','Tang','Mo'],back=['Terry','Bawknana','Big Zest','Shelly','Cubbo'];
  front.forEach((n,i)=>cast[n].position.set((i-2)*1.02,0,-3.0));back.forEach((n,i)=>cast[n].position.set([-3.3,-1.75,0,1.95,3.45][i],0,-4.45));}
  for(const n of NAMES){const c=cast[n];c.position.y=H(c.position.x,c.position.z);c.rotation.y=0;c.dance=0;c.sit=0;c.flying=false;c.setPuff(1);}}
function spot(){const a=innerWidth/innerHeight;if(innerHeight<480)return{cam:[0,2.9,9.6],look:[0,.7,-7],z:1.9};return a<.85?{cam:[0,3.4,25.5],look:[0,-1.75,3],z:18.4,tall:true}:{cam:[0,2.9,clamp(9.4*1.6/a,8.6,17)],look:[0,1.75,-7],z:clamp(9.4*1.6/a,8.6,17)-6.4};}
function pick(n){const prev=selected;selected=n;$('bname').textContent=n;$('btag').textContent=INFO[n][0];$('btrick').textContent=TRICK[n][1];$('title').style.setProperty('--c',INFO[n][1]);$('title').style.setProperty('--on',inkOn(INFO[n][1]));
  lineup();const c=cast[n],s=spot();c.position.set(0,H(0,s.z),s.z);c.squash(3.2);c.wave=1.6;if(prev!==n){if(!A.voice(n,'hello',0))A.S.talk(INFO[n][2],4);A.S.jump(1.2);}}
function home(n){const c=cast[n];c.setPuff(1);if(n===save.who)return;const j=W.jam.find(j=>j.n===n);if(j){c.position.set(j.sx,j.sy,j.sz);c.rotation.y=j.ry;}
  else{const[x,z]=HOME[n];c.position.set(x,n==='Shelly'?PLACES.nest.y+.4:n==='Bawknana'?PLACES.dance.y+.14:H(x,z),z);c.rotation.y={Cubbo:Math.PI+.35,'Big Zest':.9,Bawknana:.55,Terry:-.7,Shelly:0}[n];}c.homeY=c.position.y;c.homeR=c.rotation.y;}
const homes=()=>NAMES.forEach(home);
// start facing the next goal, with a friend by the path to say where it is
function arrive(){put(...SPAWN);const g=goal(),p=PLACES[g];yaw=Math.atan2(-(p.x-pos.x),-(p.z-pos.z));face=yaw+Math.PI;pitch=.27;P.rotation.y=face;homes();
  const c=cast[greeter()],dx=-Math.sin(yaw),dz=-Math.cos(yaw),x=pos.x+dx*2.7-dz*-1.15,z=pos.z+dz*2.7+dx*-1.15;c.position.set(x,H(x,z),z);c.homeY=c.position.y;c.homeR=c.rotation.y=Math.atan2(pos.x-x,pos.z-z);c.wave=2.4;greet=true;place=null;hideBubble();snap=true;}
const lids=async fn=>{const b=$('lids');if(CALM){fn();return;}b.className='shut';await new Promise(r=>setTimeout(r,330));fn();await new Promise(r=>setTimeout(r,120));b.className='';};
function begin(){A.startAudio();A.setMuted(save.mute);save.who=selected;store();lids(()=>{P=cast[save.who];state='play';mode='walk';raft=null;stage=null;I.clearSigns();I.resetRafts();document.body.className='play';arrive();wear();hud();setTimeout(()=>{if(state==='play'&&greet){toast(TOUCH?follows()?'Drag anywhere to run. The camera follows you!':'Drag on the left to run, on the right to look.':'Run with WASD or the arrow keys. Space jumps.');const w=save.who;setTimeout(()=>{if(state==='play'&&save.who===w&&!stage&&$('toast').hidden)toast(TRICK[w][1]+'!');},9000);}},700);snap=true;});}
let snap=true;
function put(x,z){raft=null;if(mode==='sit')up2(false);pos.set(x,H(x,z),z);vel.set(0,0,0);safe.copy(pos);mode='walk';}
// ---------- a seat in the nest, next to Shelly
let kindT=-1,kindN=(Math.random()*12)|0,sitT=0,sitFrom=new T.Vector3(),sitFree=false,sitShown=false;const seat=new T.Vector3();
const nearNest=()=>Math.hypot(pos.x-PLACES.nest.x,pos.z-PLACES.nest.z);
function sitUI(){const v=state==='play'&&!stage&&(mode==='sit'||mode==='walk'&&nearNest()<8),b=$('sit'),t=mode==='sit'?'Stand up':'Sit';if(v!==sitShown){sitShown=v;b.hidden=!v;}if(b.firstElementChild.textContent!==t)b.firstElementChild.textContent=t;}
function sitDown(){if(mode!=='walk'||stage||nearNest()>8)return;const p=PLACES.nest,me=save.who==='Shelly';mode='sit';kindT=-1;sitT=0;sitFree=false;sitFrom.copy(pos);seat.set(p.x+(me?0:.6),p.y+(me?.5:.54),p.z+.22);vel.set(0,0,0);buffer=0;grounded=true;P.squash(4);A.S.jump(1.1);}
// ---------- tricks
let trick=null,spent=0;
function doTrick(){const[k]=TRICK[save.who];if(trick&&k!=='steps'||spent>=(k==='steps'?4:1))return false;spent++;const n=spent-1;trick={k,t:0,n};bounce=0;P.squash(3);A.S.trick(k,n);burst(pos.x,pos.y+.2,pos.z,8,2.4,['#ffffff',INFO[save.who][1]]);
  if(k==='flip')vel.y=8;else if(k==='toot')vel.y=10.5;else if(k==='steps')vel.y=5.2+n*.3;else if(k==='drum'){vel.y=6;}else if(k==='pound')vel.y=Math.max(vel.y,3);else if(k==='dash')vel.y=3.2;else vel.y=Math.max(vel.y,2.4);return true;}
// runs while you are in the air; returns how the bloob should turn
function trickTick(dt){const q=trick;if(!q){P.flip=damp(P.flip,0,14,dt);P.twirl=damp(P.twirl,0,14,dt);return;}q.t+=dt;const held=keys.Space,T2=Math.PI*2,go=(s,v)=>{vel.x=Math.sin(face)*v;vel.z=Math.cos(face)*v;};
  if(q.k==='flip')P.flip=T2*smoothstep(q.t,0,.5);else if(q.k==='toot')P.twirl=T2*smoothstep(q.t,0,.6);else if(q.k==='steps')P.squash(0);
  else if(q.k==='drum'){if(q.t<.45)go(0,8.5);P.flip=T2*smoothstep(q.t,0,.45);P.wave=.1;}
  else if(q.k==='dash'){if(q.t<.75){go(0,10.5);P.flip=T2*2*smoothstep(q.t,0,.8);}}
  else if(q.k==='flutter'){if(held&&q.t<1.25)vel.y=damp(vel.y,2.6+Math.sin(q.t*26)*1.6,16,dt);}
  else if(q.k==='glide'){P.flip=damp(P.flip,held?1.15:0,8,dt);if(held)vel.y=Math.max(vel.y,-1.7);}
  else if(q.k==='twirl'){if(held){P.twirl+=dt*9;vel.y=Math.max(vel.y,-1.9);}}
  else if(q.k==='pound'){P.flip=T2*smoothstep(q.t,0,.28);if(q.t>.28)vel.y=-20;}}
function trickEnd(){if(!trick)return false;const k=trick.k;trick=null;P.flip=P.twirl=0;if(k==='pound'){shakeT=.22;A.S.boing();burst(pos.x,pos.y+.1,pos.z,40,6,['#ffd628','#fff6cf','#cfe9a8']);P.squash(-7);for(const n of NAMES)if(n!==save.who&&cast[n].position.distanceTo(pos)<5)cast[n].squash(5);return true;}return false;}
function up2(hop=true){mode='walk';P.sit=0;home('Shelly');if(hop){pos.y+=.1;vel.set(Math.sin(face)*3.2,5.5,Math.cos(face)*3.2);grounded=false;mode='fling';P.squash(4);A.S.jump(1);}}
function sitting(dt,mag){sitT+=dt;const k=Math.min(1,sitT/.65),was=P.sit;pos.lerpVectors(sitFrom,seat,k);pos.y+=Math.sin(k*Math.PI)*1.5;P.sit=smoothstep(k,.55,1);
  if(k<1)face+=Math.atan2(Math.sin(Math.atan2(seat.x-sitFrom.x,seat.z-sitFrom.z)-face),Math.cos(Math.atan2(seat.x-sitFrom.x,seat.z-sitFrom.z)-face))*(1-Math.exp(-13*dt))*(k<.5?1:0);
  if(k>.5){face=damp(Math.atan2(Math.sin(face),Math.cos(face)),0,9,dt);if(save.who!=='Shelly'){const s=cast.Shelly;s.position.x=damp(s.position.x,PLACES.nest.x-.52,9,dt);}}
  if(k===1&&was<1){const first=!save.done.nest;P.squash(-4);A.S.land();cast.Shelly.squash(3);done('nest');kindT=first?0:6;}
  if(k===1&&kindT>=0&&!stage&&(kindT+=dt)>8.5){kindT=0;say('nest',true);}
  if(!drag&&time.value-lastDrag>1.6&&sitT<4){yaw+=Math.atan2(Math.sin(.32-yaw),Math.cos(.32-yaw))*(1-Math.exp(-3*dt));pitch=damp(pitch,.2,3,dt);}
  P.position.copy(pos);P.rotation.set(0,face,0);P.flying=k<1;P.spd=0;P.dance=damp(P.dance,partyT>0?1:0,8,dt);if(time.value%6<2.5)P.lookAtPoint(V.copy(cam.position));else if(save.who!=='Shelly')P.lookAtPoint(V.copy(cast.Shelly.position).setY(pos.y+.7));else P.lookT.set(0,0);
  if(mag<.08)sitFree=true;if(k===1&&(sitFree&&mag>.3||buffer>0)){if(mag>.3)face=yaw+Math.atan2(joyDir.x,joyDir.y);buffer=0;up2();}else buffer-=dt;}
const joyDir={x:0,y:0};
// ---------- the camera
// It rides behind you by itself, so little kids only need the arrows: left and right turn you, down turns you round.
// On the pier it looks straight along the tiles and you step any way you like. "Free look" in the menu brings back dragging.
const follows=()=>save.look!=='free'&&!stage,wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),heading={x:0,z:0};let round=null;
function steerBehind(dt,ix,iz,mag){
  const pier=mode==='walk'&&pos.z>W.sweep.z0-1.5&&Math.abs(pos.x)<4,a=Math.atan2(ix,-iz),fwd=yaw+Math.PI;
  if(mag>.08){pitch=damp(pitch,.27,2,dt);if(pier)yaw+=wrap(Math.PI-yaw)*(1-Math.exp(-4*dt));}
  if(mag<=.08||pier){round=null;const s=Math.sin(yaw),c=Math.cos(yaw);heading.x=ix*c+iz*s;heading.z=-ix*s+iz*c;return;}
  if(round!==null&&Math.abs(a)<2.1)round=null;else if(round===null&&Math.abs(a)>2.4)round=fwd+Math.PI;
  let h,k=mag;if(round!==null){h=round;yaw+=wrap(round-Math.PI-yaw)*(1-Math.exp(-5*dt));}
  else{const t=Math.sin(a);yaw-=t*mag*1.8*dt;h=yaw+Math.PI-a*.5;k*=1-.4*Math.abs(t);}
  heading.x=Math.sin(h)*k;heading.z=Math.cos(h)*k;}
const lookUI=()=>{const f=save.look==='free';$('look').textContent='Camera: '+(f?'free look':'follows you');$('look').setAttribute('aria-pressed',f);};
function hideBubble(){$('bubble').hidden=true;shown=null;}
function travel(k){closePanel();const p=PLACES[k];lids(()=>{if(greet){greet=false;home(greeter());}if(stage){partyT=0;endParty();}I.resetRafts();const d={isle:onIsle(6,.6),sweep:[0,19.2],nest:[0,-16.9],sign:innerWidth<innerHeight?[0,12.6]:SPAWN,gym:[-10.6,5],dance:[-10,-7.8],wash:[11.2,-4.6],jam:[10.4,7.2],news:[-3.4,10.4]}[k];hideBubble();put(...d);yaw=k==='nest'?0:Math.atan2(-(p.x-d[0]),-(p.z-d[1]));if(k==='isle'){const r=I.rafts[0],[x,z]=onIsle(isleShore(Math.atan2(-ISLE.z,-ISLE.x))+1.5,.3);r.x=x;r.z=z;}if(k==='sign')yaw=0;face=yaw+Math.PI;snap=true;place=null;});}
// while the menu is open, everything behind it is out of reach for keyboards and screen readers
const shutOut=v=>{for(const e of document.body.children)if(e.id!=='panel'&&e.tagName!=='DIALOG'&&e.tagName!=='SCRIPT')e.inert=v;};
let panelFrom;function openPanel(){panelFrom=document.activeElement;sure(false);$('panel').hidden=false;shutOut(true);$('close').focus();}
function closePanel(){$('panel').hidden=true;shutOut(false);panelFrom?.focus?.();}

// ---------- input
addEventListener('keydown',e=>{if(e.code==='Escape'&&!$('panel').hidden){closePanel();return;}
  if(!$('panel').hidden||asking())return;
  if(state==='title'){if(e.code==='ArrowLeft')shift(-1);else if(e.code==='ArrowRight')shift(1);else if(e.code==='Enter'&&e.target===document.body)begin();return;}
  if(state!=='play')return;if(/^(Arrow|Space)/.test(e.code)&&!/^(BUTTON|A)$/.test(e.target.tagName))e.preventDefault();
  if(e.code==='Space'&&/^(BUTTON|A)$/.test(e.target.tagName))return;
  keys[e.code]=1;if(e.code==='Space'&&!e.repeat)buffer=.14;if(e.code==='KeyE'&&!e.repeat)$('sit').click();if(e.code==='KeyP'&&!e.repeat)$('cam').click();});
addEventListener('keyup',e=>keys[e.code]=0);addEventListener('blur',()=>{for(const k in keys)keys[k]=0;});
const view=$('view');let drag=null,toldLook=false;
view.addEventListener('pointerdown',e=>{document.activeElement?.blur?.();if(state==='title'){tapPick(e);return;}if(state!=='play')return;view.setPointerCapture(e.pointerId);
  if(e.pointerType!=='mouse'&&(e.clientX<innerWidth*.45||follows())&&joy.id===null){joy.id=e.pointerId;joy.ox=e.clientX;joy.oy=e.clientY;joy.x=joy.y=0;const s=$('stick');s.style.left=e.clientX+'px';s.style.top=e.clientY+'px';s.classList.add('on');}
  else if(!drag)drag={id:e.pointerId,x:e.clientX,y:e.clientY};tap={x:e.clientX,y:e.clientY,t:e.timeStamp};});let tap=null;const ray=new T.Raycaster(),nd2=new T.Vector2();
const signAt=e=>{if(!stage)return null;ray.setFromCamera(nd2.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),cam);const h=ray.intersectObjects(I.signs.map(s=>s.face))[0];return h&&I.signs.find(s=>s.face===h.object);};
view.addEventListener('pointermove',e=>{if(e.pointerId===joy.id){let x=e.clientX-joy.ox,y=e.clientY-joy.oy;const l=Math.hypot(x,y),m=52;if(l>m){x*=m/l;y*=m/l;}joy.x=x/m;joy.y=y/m;$('knob').style.transform=`translate(${x}px,${y}px)`;}
  else if(drag&&e.pointerId===drag.id&&follows()){if(!toldLook&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>90){toldLook=true;toast('Grown-ups: you can turn on free look in the menu.');}}
  else if(drag&&e.pointerId===drag.id){const k=e.pointerType==='mouse'?.0052:.0075;yaw-=(e.clientX-drag.x)*k;pitch=clamp(pitch+(e.clientY-drag.y)*k*.7,-.12,1.15);drag.x=e.clientX;drag.y=e.clientY;lastDrag=time.value;}});
const up=e=>{if(e.pointerId===joy.id){joy.id=null;joy.x=joy.y=0;$('stick').classList.remove('on');$('stick').style.left=$('stick').style.top='';$('knob').style.transform='';}if(drag&&e.pointerId===drag.id)drag=null;};
view.addEventListener('pointerup',e=>{up(e);if(stage&&tap&&e.timeStamp-tap.t<400&&Math.hypot(e.clientX-tap.x,e.clientY-tap.y)<12){const s=signAt(e);if(s)ask(LINK[s.k][2]);}tap=null;});
view.addEventListener('mousemove',e=>{if(stage)view.style.cursor=signAt(e)?'pointer':'';else if(view.style.cursor)view.style.cursor='';});view.addEventListener('pointercancel',up);
view.addEventListener('wheel',e=>{e.preventDefault();camD=clamp(camD*(1+e.deltaY*.001),3.4,11);},{passive:false});view.addEventListener('contextmenu',e=>e.preventDefault());
$('jump').addEventListener('pointerdown',e=>{e.preventDefault();buffer=.14;keys.Space=1;});for(const t of['pointerup','pointercancel','pointerleave'])$('jump').addEventListener(t,()=>keys.Space=0);
$('sit').onclick=()=>{if(state==='play')mode==='sit'?up2():sitDown();};
const shift=d=>pick(NAMES[(NAMES.indexOf(selected)+d+NAMES.length)%NAMES.length]);
$('prev').onclick=()=>{A.startAudio();shift(-1);};$('next').onclick=()=>{A.startAudio();shift(1);};$('play').onclick=begin;
$('more').onclick=()=>{if(shown){if(mode==='sit'&&kindT>=0)kindT=0;say(shown,true);hold=4;}};$('peek').onclick=()=>{small(false);cardT=0;hold=4;};$('hudbtn').onclick=$('menu').onclick=()=>{moonUI();lookUI();openPanel();};$('close').onclick=closePanel;$('panel').addEventListener('pointerdown',e=>{if(e.target===$('panel'))closePanel();});
const muteUI=()=>{$('mute').setAttribute('aria-pressed',save.mute);$('mute').setAttribute('aria-label',save.mute?'Turn sound on':'Turn sound off');};
$('mute').onclick=()=>{save.mute=!save.mute;A.startAudio();A.setMuted(save.mute);muteUI();store();};
$('swap').onclick=()=>{closePanel();lids(()=>{hideBubble();if(stage)endParty();raft=null;I.resetRafts();state='title';slide=0;shift3();A.mode.cur='island';document.body.className='title';partyT=0;pick(save.who);snap=true;});};
$('look').onclick=()=>{save.look=save.look==='free'?'follow':'free';store();lookUI();};$('moon').onclick=()=>{save.moon=!save.moon;store();moonUI();};$('encore').onclick=()=>{closePanel();party();};
const sure=v=>{$('sure').hidden=!v;$('again').hidden=v;};$('again').onclick=()=>{sure(true);$('keep').focus();$('sure').scrollIntoView({block:'nearest'});};$('keep').onclick=()=>{sure(false);$('again').focus();};
$('party').onclick=()=>{if(state==='play'&&!stage)party();};
$('wipe').onclick=()=>{if(stage)endParty();save.got=[];save.done={};save.party=save.crowned=false;spr.forEach(s=>{s.got=false;s.s=1;});store();hud();wear();partyT=0;resetSweep();closePanel();toast('Fresh start. The sprinkles are back!');};
document.addEventListener('visibilitychange',()=>{document.hidden?A.pause():state!=='load'&&A.resume();});
function tapPick(e){let b=null,bd=1e9;for(const n of NAMES){if(n===selected)continue;const c=cast[n];V.copy(c.position);V.y+=c.tall*.5;V.project(cam);const x=(V.x+1)/2*innerWidth,y=(1-V.y)/2*innerHeight,d=Math.hypot(x-e.clientX,y-e.clientY);if(d<bd){bd=d;b=n;}}
  A.startAudio();if(b&&bd<60)pick(b);else cast[selected].squash(4);}

// ---------- jump-sweeper
const numT=[];function resetSweep(){const S=W.sweep;for(;;){S.tiles.forEach(t=>{t.mine=false;t.open=false;t.m.material.map=null;t.m.material.color.copy(t.base);t.m.material.needsUpdate=true;t.m.position.y=S.y-.17;});
  let k=0;while(k<10){const t=S.tiles[(Math.random()*S.tiles.length)|0];if(t.r>0&&!t.mine){t.mine=true;k++;}}
  const seen=new Set(),q=S.tiles.filter(t=>t.r===0);q.forEach(t=>seen.add(t));let ok=false;while(q.length){const t=q.pop();if(t.r===S.rows-1)ok=true;for(const u of S.tiles)if(!seen.has(u)&&!u.mine&&Math.abs(u.r-t.r)+Math.abs(u.c-t.c)===1){seen.add(u);q.push(u);}}
  S.tiles.forEach(t=>t.n=S.tiles.filter(u=>u.mine&&u!==t&&Math.abs(u.r-t.r)<2&&Math.abs(u.c-t.c)<2).length);if(ok)break;}S.won=false;}
function sweep(){const S=W.sweep;if(!grounded)return;const c=Math.floor(pos.x/S.tw+2.5),r=Math.floor((pos.z-S.z0)/S.tw);
  if(!S.won&&Math.hypot(pos.x-S.end.x,pos.z-S.end.z)<1.6&&pos.y<.6){S.won=true;S.tiles.forEach(t=>{if(t.mine)t.m.material.color.set('#e84a8a');});done('sweep');A.S.star();burst(S.end.x,3,S.end.z,50,6);return;}
  if(c<0||c>=S.cols||r<0||r>=S.rows||pos.y>.6)return;const t=S.tiles[r*S.cols+c];if(S.won)return;
  if(t.mine){t.open=true;t.m.material.color.set('#e84a8a');A.S.boom();burst(t.x,.5,t.z,70,9,['#e84a8a','#ffd22e','#f2703a','#3a2440'],1.3);const v=13.2,T_=2*v/22;vel.set((0-pos.x)/T_,v,(24.2-pos.z)/T_);mode='fling';grounded=false;P.squash(7);shakeT=.45;A.voice(save.who,'oops',2);word('BOOM!','burst');}
  else if(!t.open){t.open=true;t.m.material.map=numT[t.n]??=numberTex(t.n);t.m.material.color.set('#fff');t.m.material.needsUpdate=true;t.m.position.y=W.sweep.y-.2;A.S.safe(t.n);}}
let shakeT=0;

// ---------- walking on things
const R=.34;
function floorAt(x,z,y){let f=H(x,z);for(const c of colliders){if(c.y1>y+.42||c.y1<=f)continue;if(c.r!==undefined?Math.hypot(x-c.x,z-c.z)<c.r+.08:inBox(c,x,z,.08))f=c.y1;}return f;}
function inBox(c,x,z,m){const dx=x-c.x,dz=z-c.z,lx=dx*c.c-dz*c.s,lz=dx*c.s+dz*c.c;return Math.abs(lx)<c.hw+m&&Math.abs(lz)<c.hd+m;}
function pushOut(){for(const c of colliders){if(pos.y>=c.y1-.42||pos.y+P.tall*.8<c.y0)continue;const dx=pos.x-c.x,dz=pos.z-c.z;
  if(c.r!==undefined){const d=Math.hypot(dx,dz)||.01,m=c.r+R;if(d<m){pos.x=c.x+dx/d*m;pos.z=c.z+dz/d*m;}}
  else{let lx=dx*c.c-dz*c.s,lz=dx*c.s+dz*c.c;const ox=c.hw+R-Math.abs(lx),oz=c.hd+R-Math.abs(lz);if(ox>0&&oz>0){if(ox<oz)lx+=Math.sign(lx)*ox;else lz+=Math.sign(lz)*oz;pos.x=c.x+lx*c.c+lz*c.s;pos.z=c.z-lx*c.s+lz*c.c;}}}
  for(const n of NAMES){if(n===save.who)continue;const c=cast[n],dx=pos.x-c.position.x,dz=pos.z-c.position.z,d=Math.hypot(dx,dz)||.01,m=R+(n==='Big Zest'?.5:.32);if(d<m&&Math.abs(pos.y-c.position.y)<1.4){pos.x=c.position.x+dx/d*m;pos.z=c.position.z+dz/d*m;if(c.sqT!==1){c.squash(2.5);c.sqT=1;const j=W.jam.find(q=>q.n===n);if(j&&!stage&&place==='jam'&&!A.jam.on[n])jamPad(j,true);setTimeout(()=>c.sqT=0,600);}}}}
// a pad, or a bump into the Peeper itself, starts the instrument
function jamPad(j,on){const was=A.jam.on[j.n];A.jam.on[j.n]=on;j.mesh.position.y=j.y-.12;A.S.safe(A.jam.on[j.n]?5:0);cast[j.n].squash(4);if(A.jam.on[j.n])burst(j.sx,j.sy+1,j.sz,10,3);const left=W.jam.filter(q=>!A.jam.on[q.n]);if(!left.length)done('jam');else if(!save.done.jam&&!was)toast(`${5-left.length} of 5 are playing! Still to go: ${left.map(q=>q.ins).join(', ')}.`);}
function player(dt){
  let ix=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)+joy.x,iz=(keys.KeyS||keys.ArrowDown?1:0)-(keys.KeyW||keys.ArrowUp?1:0)+joy.y;if(!$('panel').hidden)ix=iz=0;
  const il=Math.hypot(ix,iz);if(il>1){ix/=il;iz/=il;}const mag=Math.min(1,il);
  if(mode==='wash'){washT+=dt;const w=W.washAt;W.bigDrum.rotation.z-=dt*(3+washT*7);pos.set(w.x,w.y-.45,w.z);P.position.copy(pos);P.position.y+=Math.sin(washT*17)*.05;P.rotation.set(0,Math.atan2(w.fx-w.x,w.fz-w.z),washT*washT*4.2);
    if(Math.random()<dt*28)burst(w.fx+(Math.random()-.5),w.y,w.fz,1,2.6,['#ffffff','#cdf3ff','#ffd9ec'],1.5);
    if(washT>2.7){mode='fling';const dx=w.fx-w.x,dz=w.fz-w.z,l=Math.hypot(dx,dz);pos.set(w.fx+dx/l*.4,w.y,w.fz+dz/l*.4);vel.set(dx/l*6.5,8.5,dz/l*6.5);face=Math.atan2(dx,dz);P.rotation.set(0,face,0);puffT=25;P.squash(6);A.S.ding();burst(pos.x,pos.y+.6,pos.z,46,6,['#ffffff','#cdf3ff','#ffd9ec'],1.4);done('wash');toast('Squeaky clean and extra fluffy!');}return;}
  if(mode==='sink'){pos.y=Math.max(pos.y-dt*1.6,SEA-2.5);P.position.copy(pos);P.rotation.z+=dt*1.5;P.spd=0;return;}
  if(mode==='sit'){joyDir.x=ix;joyDir.y=iz;sitting(dt,mag);return;}
  if(eggT>0)eggT-=dt;
  const auto=follows(),top=save.who==='Big Zest'?6:5.4;let wx,wz;if(auto){steerBehind(dt,ix,iz,mag);wx=heading.x;wz=heading.z;}else{const sy=Math.sin(yaw),cy=Math.cos(yaw);wx=ix*cy+iz*sy;wz=-ix*sy+iz*cy;}
  if(mode==='sail'){sail(dt,wx,wz,mag);if(!auto&&mag>.1&&time.value-lastDrag>1.6&&!drag)yaw+=-ix*dt*.8*(iz>.3?.4:1);return;}
  if(mode==='walk')for(const r of I.rafts)if(!r.wait&&Math.hypot(pos.x-r.x,pos.z-r.z)<1.95){raft=r;mode='sail';boardT=0;r.sx=pos.x;r.sy=pos.y;r.sz=pos.z;r.vx=r.vz=0;hideBubble();A.S.jump(1.1);if(!save.sailed){save.sailed=true;store();toast(TOUCH?'All aboard! Drag to steer.':'All aboard! Steer the same way you run.');}return;}
  if(mode!=='fling'){const k=grounded?13:5;vel.x=damp(vel.x,wx*top,k,dt);vel.z=damp(vel.z,wz*top,k,dt);}
  if(mag>.08)face+=Math.atan2(Math.sin(Math.atan2(wx,wz)-face),Math.cos(Math.atan2(wx,wz)-face))*(1-Math.exp(-13*dt));
  buffer-=dt;coyote=grounded?.1:coyote-dt;
  if(buffer>0&&coyote>0&&mode==='walk'){vel.y=8.7;grounded=false;coyote=buffer=0;P.squash(3);A.S.jump(INFO[save.who][2]/380);}
  if(buffer>0&&!grounded&&coyote<=-.02&&mode==='walk'&&doTrick())buffer=0;
  trickTick(dt);if(grounded||mode!=='walk'){if(trick)trickEnd();spent=0;}
  if(!grounded){vel.y-=(vel.y>0&&!keys.Space&&mode==='walk'&&!bounce?34:22)*(save.moon&&mode==='walk'&&!bounce?.38:1)*dt;vel.y=Math.max(vel.y,-20);}
  const px=pos.x,pz=pos.z;pos.x+=vel.x*dt;pos.z+=vel.z*dt;if(mode!=='fling')pushOut();
  let f=floorAt(pos.x,pos.z,pos.y);
  if(grounded){if(f<pos.y-.45){grounded=false;vel.y=0;}else pos.y=f;}
  else{pos.y+=vel.y*dt;if(pos.y<=f&&vel.y<=0){const hit=-vel.y;pos.y=f;spent=0;trickEnd();const pd=W.padAt;
      if(Math.hypot(pos.x-pd.x,pos.z-pd.z)<pd.r+.1&&pos.y<pd.y+.2){bounce=Math.min(bounce+1,5);vel.y=11+bounce*2;W.padV=-9;P.squash(9);mode='walk';A.S.boing();burst(pos.x,pos.y,pos.z,14,4,['#ffd628','#fff6cf']);const z=cast['Big Zest'];z.squash(3);z.wave=1;z.talk=.6;if(bounce===3){A.S.whistle();word('BOING!','boing');}if(bounce>=3)done('gym');}
      else{grounded=true;mode='walk';bounce=0;vel.y=0;if(hit>4){P.squash(-hit*.55);A.S.land();if(hit>9)burst(pos.x,pos.y+.1,pos.z,10,2.5,['#ffffff','#cfe9a8']);}}}}
  // standing on the lemon launches you
  if(grounded&&Math.hypot(pos.x-W.padAt.x,pos.z-W.padAt.z)<W.padAt.r&&pos.y<W.padAt.y+.2){grounded=false;vel.y=11;bounce=1;W.padV=-7;P.squash(7);A.S.boing();}
  const rr=Math.hypot(pos.x,pos.z);if(grounded&&rr<shore(Math.atan2(pos.z,pos.x))-2.5)safe.copy(pos);else if(grounded&&pos.z>22&&Math.abs(pos.x)<3)safe.set(0,.25,24);else if(grounded&&Math.hypot(pos.x-ISLE.x,pos.z-ISLE.z)<6)safe.copy(pos);
  egg();
  if(pos.y<SEA-.1&&f<SEA){if(mode!=='sink'){mode='sink';A.S.splash();A.voice(save.who,'oops',2);burst(pos.x,SEA+.2,pos.z,60,7,['#ff8f98','#ffd5cf','#ffffff'],1.2);word('SPLASH!','drip');toast('That is pink lemonade.');const s=safe.clone();setTimeout(()=>lids(()=>{pos.copy(s);pos.y+=.1;vel.set(0,0,0);mode='walk';grounded=false;snap=true;}),350);}return;}
  // the big washer swallows you
  const w=W.washAt;if(mode==='walk'&&Math.hypot(pos.x-w.fx,pos.z-w.fz)<.75&&(wx*(w.x-w.fx)+wz*(w.z-w.fz))>.1){mode='wash';washT=0;vel.set(0,0,0);A.S.wash();return;}
  sweep();
  // dance floor
  const df=W.danceAt,on=Math.abs(pos.x-df.x)<df.h&&Math.abs(pos.z-df.z)<df.h&&grounded,still=mag<.08;
  P.dance=damp(P.dance,(on||partyT>0)&&still&&grounded?1:0,8,dt);if(on){danceT+=dt;if(danceT>5)done('dance');}
  for(const j of W.jam){const inn=grounded&&Math.hypot(pos.x-j.x,pos.z-j.z)<.66;if(inn&&!j.in)jamPad(j,!A.jam.on[j.n]||!save.done.jam);j.in=inn;} // until the star is earned, a pad stays on once you have stepped on it
  // sprinkles
  spr.forEach((s,i)=>{if(!s.got&&V.copy(pos).setY(pos.y+P.tall*.45).distanceTo(s.p)<.95){s.got=true;save.got.push(i);store();hud();A.S.collect(save.got.length);if(save.got.length===20)toast('Only 10 left! Follow the pink arrow to the next one.');burst(s.p.x,s.p.y,s.p.z,9,3);P.lookAtPoint(s.p);$('hudbtn').classList.remove('hit');void $('hudbtn').offsetWidth;$('hudbtn').classList.add('hit');if(save.got.length===30)done('sprinkles');}});
  if(Math.hypot(pos.x-PLACES.nest.x,pos.z-PLACES.nest.z)<3&&grounded)done('nest');
  const sp=Math.hypot(pos.x-px,pos.z-pz)/dt;stepN+=sp*dt;if(grounded&&stepN>1.15){stepN=0;A.S.step((Math.random()*9)|0);}
  P.position.copy(pos);P.rotation.set(0,face,0);P.flying=!grounded;P.spd=grounded?sp:0;
  if(sp<.3&&time.value%7<2.4&&grounded){V.copy(cam.position);P.lookAtPoint(V);}else P.lookT.set(0,0);
  if(!auto&&mag>.1&&time.value-lastDrag>1.6&&!drag){const back=-ix;yaw+=back*dt*1.05*(iz>.3?.4:1);} // camera eases round behind you
}
// ---------- sailing
function sail(dt,wx,wz,mag){const r=raft;boardT+=dt;const top=save.moon?10:8.2,k=1-Math.exp(-1.7*dt);r.vx+=(wx*top-r.vx)*k;r.vz+=(wz*top-r.vz)*k;
  const want=buffer>0;let hit=steer(r,dt,W.lemons);const sp=Math.hypot(r.vx,r.vz);
  if(sp>.7){const h=Math.atan2(r.vx,r.vz);r.h+=Math.atan2(Math.sin(h-r.h),Math.cos(h-r.h))*(1-Math.exp(-3.2*dt));}
  const b=Math.min(1,boardT/.4),y=DECK+Math.sin(r.t*1.7)*.05;pos.set(lerp(r.sx,r.x,b),lerp(r.sy,y,b)+Math.sin(b*Math.PI)*.9,lerp(r.sz,r.z,b));if(b<1)r.sq=0;else if(!r.sq){r.sq=1;P.squash(-3);A.S.land();}
  face+=Math.atan2(Math.sin(r.h-face),Math.cos(r.h-face))*(1-Math.exp(-7*dt));vel.set(r.vx,0,r.vz);grounded=true;
  if(buffer>0&&b===1){buffer=0;P.squash(5);A.S.jump(1.2);}buffer-=dt;
  paddle+=sp*dt;if(paddle>1.5){paddle=0;A.S.paddle();burst(r.x-r.vx/sp*1.5,SEA+.1,r.z-r.vz/sp*1.5,3,1.8,['#ffd5cf','#ffffff','#ffb3b3'],1);}
  P.position.copy(pos);P.rotation.set(0,face,0);P.flying=b<1;P.spd=0;P.dance=damp(P.dance,partyT>0?1:0,8,dt);P.lookT.set(0,0);
  // the Lost Isle takes you from any side: a brush along its shore, or a jump close to it, is enough
  const ex=r.x-ISLE.x,ez=r.z-ISLE.z,ed=Math.hypot(ex,ez),eR=isleShore(Math.atan2(ez,ex));if(want&&(!hit||hit.name!=='isle')&&ed<eR+4)hit={name:'isle',nx:ex/ed,nz:ez/ed,cx:ISLE.x,cz:ISLE.z,R:eR};
  if(hit&&boardT>.9){if(hit.name==='lemon'){A.S.boing();P.squash(4);}
    else if(hit.name==='edge')toast('Nothing but lemonade out here. Turn around!');
    else if(wx*hit.nx+wz*hit.nz<(hit.name==='isle'?-.05:-.25)||want&&hit.name==='isle'){ // nose on the sand: hop off
      const R=hit.R-3,tx=hit.cx+hit.nx*R,tz=hit.cz+hit.nz*R,T_=.62,y1=H(tx,tz);raft=null;r.vx=r.vz=0;r.wait=1.2;mode='fling';grounded=false;vel.set((tx-pos.x)/T_,(y1-pos.y)/T_+11*T_,(tz-pos.z)/T_);P.squash(5);A.S.jump(1);
      if(hit.name==='isle'&&!save.secret&&!I.told){I.told=true;setTimeout(()=>{if(!I.open)toast('That egg just moved. Give it a bump.');},2600);}}}
}
// ---------- the weekly surprise
let box=null,giggle=2,openT=-1,guest=0;const gspot={x:GIFT.x,z:GIFT.z,y:0};
function buildGift(){box=buildBox();gspot.y=H(GIFT.x,GIFT.z);box.position.set(GIFT.x,gspot.y,GIFT.z);scene.add(box);box.visible=save.found!==GIFT.week;}
function giftTick(dt,t){if(guest>0&&(guest-=dt)<=0){burst(tiny.position.x,tiny.position.y+.5,tiny.position.z,40,5);tiny.hop=null;tiny.position.set(I.tiny.x,I.tiny.y,I.tiny.z);}
  if(hat?.userData.spin)hat.userData.spin.rotation.y+=dt*(4+(P.spd||0)*3);
  if(!box.visible)return;const{b,lid}=box.userData,d=Math.hypot(pos.x-GIFT.x,pos.z-GIFT.z);
  if(openT>=0){openT+=dt;lid.position.y=.6+openT*3.4-openT*openT*3;lid.rotation.x-=dt*6;const k=1-smoothstep(openT,.7,1.2);b.scale.setScalar(Math.max(k,.001));if(openT>1.2){box.visible=false;openT=-1;}return;}
  // it cannot stop giggling when you are close
  giggle-=dt*(d<8?1:0);const w=Math.max(0,1-Math.abs(giggle)*2.2)*(CALM?.3:1);b.rotation.z=Math.sin(t*34)*.09*w;b.position.y=Math.abs(Math.sin(t*17))*.1*w;box.rotation.y=damp(box.rotation.y,Math.atan2(cam.position.x-GIFT.x,cam.position.z-GIFT.z),2,dt);
  if(giggle<-.45){giggle=2.4+Math.random()*1.6;}else if(giggle<0&&giggle+dt>=0)A.S.talk(900,5);
  if(d<1.15&&Math.abs(pos.y-gspot.y)<1.6&&mode==='walk'){openT=0;save.found=GIFT.week;save.hats=[...new Set([...(save.hats||[]),GIFT.hat])];save.hat=GIFT.hat;store();wear();word('SURPRISE!','boing');A.S.star();P.squash(6);P.wave=2;burst(GIFT.x,gspot.y+.8,GIFT.z,110,8);
    toast(`You got the ${GIFT.name.toLowerCase()}! Swap hats in the menu.`);
    if(save.secret){const a=Math.atan2(pos.x-GIFT.x,pos.z-GIFT.z)+1.5;gspot.tx=GIFT.x+Math.sin(a)*1.3;gspot.tz=GIFT.z+Math.cos(a)*1.3;gspot.ty=H(gspot.tx,gspot.tz);guest=14;tiny.hop={t:0,x:GIFT.x,z:GIFT.z,y:gspot.y+.4};}}}
// ---------- the egg: three good bumps
function egg(){if(I.open||eggT>0)return;const e=I.egg,d=Math.hypot(pos.x-e.x,pos.z-e.z);if(d>e.r+R+.16||pos.y>e.y+1.9)return;
  eggT=.7;I.hits++;I.wob=1;A.S.crack(I.hits);const dx=(pos.x-e.x)/d,dz=(pos.z-e.z)/d;vel.set(dx*6,5,dz*6);grounded=false;mode='fling';P.squash(4);burst(e.x,e.y+1.9,e.z,14,4);
  if(I.hits<3){toast(I.hits===1?'It wobbled! Bump it again.':'One more!');return;}
  eggT=2.1;I.crack();save.secret=true;store();word('CRACK!','crack');burst(e.x,e.y+2,e.z,120,9);shakeT=.25;A.S.star();
  tiny.position.set(e.x,e.y+.5,e.z);tiny.hop={t:0,x:e.x,z:e.z,y:e.y+.5};tiny.visible=true;
  setTimeout(()=>{moonUI();toast('Secret found: moon jumps!');save.moon=true;store();moonUI();},5200);}
const moonUI=()=>{const b=$('moon');b.hidden=!save.secret;b.textContent='Moon jumps: '+(save.moon?'on':'off');b.setAttribute('aria-pressed',save.moon);const q=$('stops').querySelector('[data-k=isle]');if(q)q.textContent=save.secret?PLACES.isle.name:'???';$('encore').hidden=count()<3;};
function tinyTick(dt,t){if(!tiny.visible||!I.group.visible&&guest<=0)return;const h=tiny.hop,q=guest>0?{x:gspot.tx,y:gspot.ty,z:gspot.tz}:I.tiny;if(h){h.t+=dt;const k=Math.min(1,h.t/.8);tiny.position.set(lerp(h.x,q.x,k),lerp(h.y,q.y,k)+Math.sin(k*Math.PI)*2.4,lerp(h.z,q.z,k));tiny.flying=k<1;if(k===1){tiny.hop=null;tiny.squash(-4);tiny.wave=2;A.S.land();}}
  const a=Math.atan2(pos.x-tiny.position.x,pos.z-tiny.position.z);tiny.rotation.y+=Math.atan2(Math.sin(a-tiny.rotation.y),Math.cos(a-tiny.rotation.y))*(1-Math.exp(-5*dt));V.copy(pos);V.y+=P.tall*.7;tiny.lookAtPoint(V);tiny.beat=A.beatPhase();tiny.dance=damp(tiny.dance,partyT>0?1:0,5,dt);tiny.animate(dt,0);tiny.lod(cam.position.distanceTo(tiny.position),14);}
// ---------- frame
let gone=null;
let fpsT=0,fpsN=0,fpsW=0,good=0,need=2;
// ---------- a friendly arrow to the sprinkles you still need
let pointer,pk=0,px=0;function buildPointer(){const s=new T.Shape();[[0,.42],[.4,0],[.15,0],[.15,-.36],[-.15,-.36],[-.15,0],[-.4,0]].forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));
  pointer=new T.Mesh(new T.ExtrudeGeometry(s,{depth:.07,bevelEnabled:true,bevelSize:.05,bevelThickness:.04,bevelSegments:3}).rotateX(Math.PI/2),new T.MeshStandardMaterial({color:'#ff4fa0',emissive:'#e0218a',emissiveIntensity:.45,roughness:.35}));pointer.visible=false;pointer.rotation.order='YXZ';scene.add(pointer);}
function pointTick(dt,t){const n=save.got.length,on=n>=20&&n<30&&state==='play'&&!stage&&mode==='walk'&&place!=='isle'&&pos.x>-40;pk=damp(pk,on?1:0,8,dt);pointer.visible=pk>.02;if(!pointer.visible)return;
  let b=null,bd=1e9;for(const s of spr)if(!s.got){const d=s.p.distanceTo(pos);if(d<bd){bd=d;b=s;}}if(!b)return;const dx=b.p.x-pos.x,dz=b.p.z-pos.z,h=Math.hypot(dx,dz),up=h<1.6&&b.p.y-pos.y>1.6,a=Math.atan2(dx,dz);px+=Math.atan2(Math.sin(a-px),Math.cos(a-px))*(1-Math.exp(-9*dt));
  const bob=Math.sin(t*6)*.07;if(up)pointer.position.set(pos.x,pos.y+P.tall+.75+bob,pos.z);else pointer.position.set(pos.x+Math.sin(px)*(1.15+bob),pos.y+.55,pos.z+Math.cos(px)*(1.15+bob));pointer.rotation.set(up?-Math.PI/2:-.25,up?yaw:px,0);pointer.scale.setScalar(pk*.95);}
// ---------- a picture to keep: made on this device, never uploaded
let shotFile=null,snapping=false;async function takePicture(){if(snapping||state!=='play')return;snapping=true;A.startAudio();if(mode==='walk'&&grounded&&!stage||stage)face=yaw;P.wave=1.6;P.squash(2);lastDrag=time.value+2;
  await new Promise(r=>setTimeout(r,520));A.S.safe(6);const c=document.createElement('canvas'),v=renderer.domElement;c.width=v.width;c.height=v.height;const x=c.getContext('2d'),lb=W.labels.map(l=>l.visible),pv=pointer.visible;
  W.labels.forEach(l=>l.visible=false);pointer.visible=false;cam.clearViewOffset();renderer.render(scene,cam);x.fillStyle='#ffcf9f';x.fillRect(0,0,c.width,c.height);x.drawImage(v,0,0);W.labels.forEach((l,i)=>l.visible=lb[i]);pointer.visible=pv;shift3();
  const w=c.width,h=c.height,z=Math.min(w*.085,h*.075);x.textAlign='center';x.textBaseline='alphabetic';x.font=`700 ${z}px ${FONT}`;x.lineJoin='round';x.lineWidth=z*.26;x.strokeStyle='#1e1210';x.strokeText('twinklebloobs.com',w/2,h-z*.75);const g=x.createLinearGradient(0,h-z*1.6,0,h-z*.6);g.addColorStop(0,'#ffe860');g.addColorStop(1,'#ffb014');x.fillStyle=g;x.fillText('twinklebloobs.com',w/2,h-z*.75);
  const b=await new Promise(r=>c.toBlob(r,'image/jpeg',.92));snapping=false;if(!b)return;shotFile=new File([b],'twinklebloobs.jpg',{type:'image/jpeg'});const i=$('shotimg');if(i.src)URL.revokeObjectURL(i.src);i.src=URL.createObjectURL(b);$('shot').showModal();$('save').focus();}
$('cam').onclick=takePicture;$('shotx').onclick=()=>$('shot').close();$('shot').addEventListener('keydown',e=>e.stopPropagation());
$('save').onclick=async()=>{if(TOUCH&&navigator.canShare?.({files:[shotFile]})){try{await navigator.share({files:[shotFile]});$('shot').close();}catch{}return;}const a=document.createElement('a');a.href=$('shotimg').src;a.download='twinklebloobs.jpg';a.click();$('shot').close();};
function resize(){const w=innerWidth,h=innerHeight;renderer.setPixelRatio(Math.min(devicePixelRatio,TOUCH?1.6:1.75)*[1,.82,.66][level]);renderer.setSize(w,h,false);cam.aspect=w/h;cam.fov=w<h?56:46;slide=0;cam.clearViewOffset();cam.updateProjectionMatrix();if(state==='title')pick(selected);snap=true;}
addEventListener('resize',resize);
// iPhones report the old size for a moment after turning or coming back from another app, and can leave the card unpainted
let rs;const fresh=()=>{clearTimeout(rs);rs=setTimeout(()=>{scrollTo(0,0);const c=renderer.domElement,r=renderer.getPixelRatio();if(Math.abs(c.width-innerWidth*r)>2||Math.abs(c.height-innerHeight*r)>2)resize();
  for(const id of['bubble','toast']){const b=$(id);if(!b.hidden){b.style.display='none';void b.offsetWidth;b.style.display='';}}},260);};
addEventListener('orientationchange',fresh);addEventListener('pageshow',fresh);addEventListener('focus',fresh);window.visualViewport?.addEventListener('resize',fresh);document.addEventListener('visibilitychange',()=>{if(!document.hidden)fresh();});
let slide=0;const shift3=()=>{const w=innerWidth,h=innerHeight;if(slide)cam.setViewOffset(w,h,0,-slide*h,w,h);else cam.clearViewOffset();};
const look=new T.Vector3(),cp=new T.Vector3();
export function frame(dt){
  time.value+=dt;const t=time.value,bp=A.beatPhase();A.tick();
  if(state==='title'){const s=spot();cp.set(s.cam[0]+Math.sin(t*.25)*.35*(CALM?0:1),s.cam[1],s.cam[2]);look.set(...s.look);cam.position.copy(cp);cam.lookAt(look);
    for(const n of NAMES){const c=cast[n];c.beat=bp;if(!c.gaze||t>c.gaze){c.gaze=t+1.5+Math.random()*3.5;const o=Math.random()<.45?cam.position:cast[NAMES[(Math.random()*10)|0]].position;if(o!==c.position){V2.copy(o);V2.y+=.7;c.lookAtPoint(V2);}if(Math.random()<.13)c.squash(4);}c.animate(dt,0);c.lod(cam.position.distanceTo(c.position),20);c.rotation.y=n===selected?Math.sin(t*.8)*.22:0;}
    sunAt(0,innerWidth<innerHeight?6:-1);}
  else{ // play
    if(state==='play')player(dt);partyT=Math.max(0,partyT-dt);puffT=Math.max(0,puffT-dt);P.setPuff(damp(P.fur.material.userData.u.uPuff.value,puffT>0?2.3:1,5,dt));
    P.beat=bp;P.animate(dt,mode==='walk'?P.spd||0:0);P.lod(3,TOUCH?14:20);
    let near=null,nd=1e9;for(const k in PLACES){const p=PLACES[k],d=Math.hypot(pos.x-p.x,pos.z-p.z);if(k!=='sign'&&d<p.r+1.6&&d<nd&&(k!=='isle'||I.open&&!tiny.hop&&eggT<=0)){nd=d;near=k;}}
    if(greet&&!stage){if(!near&&Math.hypot(pos.x-SPAWN[0],pos.z-SPAWN[1])<8)near='sign';else{greet=false;if(near||mode==='sail')home(greeter());else gone=greeter();}}
    if(gone&&near&&near!=='sign'){if(cast[gone]!==P)home(gone);gone=null;}
    if(mode==='sail')near=null;else if(pos.z>22&&Math.abs(pos.x)<6)near='sweep';
    if(stage){near=null;let b=3.1;for(const s of I.signs){const d=Math.hypot(pos.x-s.x,pos.z-s.z);if(d<b){b=d;near=s.k;}}if(partyT<=0&&Math.hypot(pos.x,pos.z-4)>13){endParty();near=null;}}
    if(near!==place){place=near;if(near){say(near,false,!!stage);}else hideBubble();if(near!=='sweep'&&W.sweep.won)resetSweep();}
    A.mode.cur=partyT>0?'party':place==='dance'?'dance':place==='jam'?'stage':'island';
    for(const n of NAMES){if(n===save.who)continue;const c=cast[n],d=c.position.distanceTo(pos);c.beat=bp;const jamming=W.jam.some(j=>j.n===n)&&A.jam.on[n]&&place==='jam';
      const want=partyT>0?1:n==='Bawknana'?(place==='dance'?1:.35):jamming&&!c.band?.75:0;c.dance=damp(c.dance,want,5,dt);
      if(d<7&&n!=='Bawknana'||n==='Bawknana'&&d<3){V.copy(pos);V.y+=P.tall*.7;c.lookAtPoint(V);const a=Math.atan2(pos.x-c.position.x,pos.z-c.position.z);const df=jamming&&c.band?(n==='Mo'?1.05:0):clamp(Math.atan2(Math.sin(a-c.homeR),Math.cos(a-c.homeR)),-1,1);c.rotation.y=damp(c.rotation.y,c.homeR+df,4,dt);
        if(!c.met){c.met=true;c.wave=1.8;}}else{c.lookT.set(Math.sin(t*.4+c.t)*.4,0);c.rotation.y=damp(c.rotation.y,c.homeR,2,dt);if(d>14)c.met=false;}
      if(d<34)c.animate(dt,0);c.lod(cam.position.distanceTo(c.position),TOUCH?12:18);}
    // camera
    const ph=stage&&innerWidth<innerHeight?Math.max(P.tall,1.4):P.tall,D=(camD+(ph-1)*1.1)*(innerWidth<innerHeight?1.18:1)*(mode==='sit'?1-.22*P.sit:1);look.x=snap?pos.x:damp(look.x,pos.x,14,dt);look.z=snap?pos.z:damp(look.z,pos.z,14,dt);const ly=pos.y+ph*.62+.35;look.y=snap?ly:damp(look.y,ly,grounded?9:6,dt);
    cp.set(look.x+Math.sin(yaw)*Math.cos(pitch)*D,look.y+Math.sin(pitch)*D+.35,look.z+Math.cos(yaw)*Math.cos(pitch)*D);
    // keep the sign and hills from blocking the view
    for(let k=1;k<=8;k++){const f=k/8;V.lerpVectors(look,cp,f);let hit=V.y<H(V.x,V.z)+.35;if(!hit)for(const c of colliders)if(c.hw>3&&V.y>c.y0&&V.y<c.y1+.2&&inBox(c,V.x,V.z,.35)){hit=true;break;}if(hit){const q=Math.max(.3,(k-1)/8);V.lerpVectors(look,cp,q);const gy=H(cp.x,cp.z)+.5;if(cp.y<gy&&q>.6)cp.y=gy;else cp.copy(V);break;}}
    cam.position.x=snap?cp.x:damp(cam.position.x,cp.x,16,dt);cam.position.y=snap?cp.y:damp(cam.position.y,cp.y,12,dt);cam.position.z=snap?cp.z:damp(cam.position.z,cp.z,16,dt);snap=false;
    shakeT=Math.max(0,shakeT-dt);if(shakeT&&!CALM){cam.position.x+=Math.sin(t*61)*shakeT*.3;cam.position.y+=Math.sin(t*53)*shakeT*.3;}
    cam.lookAt(look);sunAt(pos.x,pos.z);fold(dt);bubble();sitUI();partyUI();pointTick(dt,t);
    I.newsG.visible=!stage;I.newsDot.visible=save.news!==NEWS.id;I.newsDot.position.y=2.75+Math.abs(Math.sin(t*3))*.14*(CALM?0:1);
    // upright, the view slides down a little while a card is open, so it never covers a face
    const want=stage&&innerWidth<innerHeight?.24:mode==='sit'&&innerWidth<innerHeight?-.1:shown&&shown!=='sign'&&!mini&&SLIM.matches&&innerWidth<innerHeight?.12:0,was=slide;slide=Math.abs(want-slide)<.0005?want:damp(slide,want,5,dt);if(slide!==was)shift3();}
  if(state==='play'){giftTick(dt,t);tinyTick(dt,t);}I.trails(dt,t,save.done,pos,CALM);I.trail.visible=state!=='title';
  // a Peeper whose pad is on plays; if that Peeper is you, you play whenever you stand still on the stage
  for(const j of W.jam){const c=cast[j.n];if(c.band){c.band.on=state==='play'&&!stage&&place==='jam'&&A.jam.on[j.n]&&(j.n!==save.who||mode==='walk'&&grounded&&P.spd<.3);perform(c,dt);}}
  I.tick(dt,t,state==='title'?HOMEP:pos,cam.position,{bp,title:state==='title',land(){A.S.land();shakeT=.12;}});toys(dt,t,bp);
}
const HOMEP=new T.Vector3();
function sunAt(x,z){const s=26/1024;x=Math.round(x/s)*s;z=Math.round(z/s)*s;sun.target.position.set(x,0,z);sun.position.set(x+11,20,z+13);}
function bubble(){if(!shown)return;const b=$('bubble');if(SLIM.matches){b.style.transform='';b.classList.remove('tail');return;}const s=speaker(shown),p=PLACES[shown];const g=stage&&I.signs.find(q=>q.k===shown);if(g)V.set(g.x,H(g.x,g.z)+g.h+g.wide*.25+.15,g.z);else if(s)V.copy(s.position).setY(s.position.y+s.tall*s.scale.y+.35);else V.set(p.x,p.y+2.6,p.z);if(shown==='sweep'&&pos.z>26&&!stage)V.set(pos.x,pos.y+P.tall+1.6,pos.z);
  V2.copy(V).applyMatrix4(cam.matrixWorldInverse);V.project(cam);let x=(V.x+1)/2*innerWidth,y=(1-V.y)/2*innerHeight;if(V2.z>0){x=innerWidth/2;y=0;}
  const w=b.offsetWidth,h=b.offsetHeight,by=clamp(y-h-14,66,innerHeight*.52-h*.5),hi=shown==='sign'&&innerWidth>700,side=hi||by>y-h+10&&innerWidth>700;const bx=clamp(hi?(x<innerWidth/2?x-w-60:x+60):side?(x>innerWidth*.45?x-w-90:x+90):x-w/2,10,innerWidth-w-10);const cy=hi?innerHeight*.47:by;b.style.transform=`translate(${bx|0}px,${cy|0}px)`;b.style.setProperty('--t',clamp(x-bx,30,w-30)+'px');b.classList.toggle('tail',!hi&&Math.abs(by-(y-h-14))<6);}
let padY=0;W=null;
function toys(dt,t,bp){
  const pt=partyT>0?1:0;for(const m of[W.sky,W.sea]){const u=m.material.uniforms.uParty;u.value=damp(u.value,pt,1.5,dt);}const pv=W.sky.material.uniforms.uParty.value;hemi.intensity=1.15-.5*pv;sun.intensity=1.9-1.1*pv;scene.fog.color.set('#ffcf9f').lerp(TC.set('#a04a86'),pv);
  if(pt){hemi.color.setHSL((bp*.125)%1,.8,.75);if(Math.random()<dt*22){const a=Math.random()*6.28,r=Math.random()*8;burst(pos.x+Math.cos(a)*r,pos.y+7,pos.z+Math.sin(a)*r,2,1.5);}}else hemi.color.set('#dff1ff');
  W.padV=((W.padV||0)-padY*260*dt)*Math.exp(-7*dt);padY+=W.padV*dt;W.pad.position.y=.33+clamp(padY,-.28,.3);
  W.spin.forEach((d,i)=>{if(d!==W.bigDrum||mode!=='wash')d.rotation.z-=dt*(1.1+i*.4);});
  const hot=place==='dance'||pt;for(const m of W.tiles){const{i,j}=m.userData,k=Math.floor(bp),v=((i*7+j*3+k*5)%6)/6;m.material.emissive.setHSL((v+.82)%1,.95,.5);let e=hot?.35+.75*Math.pow(1-(bp%1),1.5)*(((i+j+k)%2)?1:.25):.22;if(state==='play'&&Math.hypot(m.position.x-pos.x,m.position.z-pos.z)<.62&&grounded)e=1.7;m.material.emissiveIntensity=damp(m.material.emissiveIntensity,e,14,dt);}
  W.ball.rotation.y+=dt*(hot?1.4:.4);const pu=1+(hot?.16*(1-(bp%1)):0);W.cones.forEach(c=>c.scale.set(1,pu,1));
  for(const j of W.jam){j.mesh.position.y=damp(j.mesh.position.y,A.jam.on[j.n]?j.y-.1:j.y-.02,10,dt);j.top.emissiveIntensity=damp(j.top.emissiveIntensity,A.jam.on[j.n]?.55+.35*(1-(bp%1)):place==='jam'&&!save.done.jam?.12+.12*Math.sin(t*5):0,10,dt);}
  W.lemons.forEach((m,i)=>{m.position.y=SEA+.05+Math.sin(t*.8+i)*.09;m.rotation.y+=dt*.05;});
  {const p=W.flag.geometry.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i)+.75;p.setZ(i,Math.sin(x*4-t*5)*.12*x);}p.needsUpdate=true;}
  W.signEyes.forEach((e,i)=>{V.copy(state==='title'?cam.position:P.position);const dx=V.x-e.x,dy=V.y+.6-e.y,dz=Math.max(V.z-e.z,2);const yw=clamp(Math.atan2(dx,dz),-.5,.5),pi=clamp(Math.atan2(dy,Math.hypot(dx,dz)),-.45,.45);e.a=damp(e.a,yw,5,dt);e.b=damp(e.b,pi,5,dt);e.ball.rotation.set(0,0,0);Qt.setFromAxisAngle(V.set(0,0,1),e.a);e.ball.quaternion.copy(Qt);Qt.setFromAxisAngle(V.set(1,0,0),-e.b);e.ball.quaternion.multiply(Qt);const bl=(t+i*.07)%5.3<.16?.1:1;e.s.scale.set(e.k,e.k,e.k*bl);});
  W.labels.forEach(l=>{const d=l.position.distanceTo(cam.position);l.material.opacity=state==='title'||stage||l.userData.k===place?0:smoothstep(d,7,11)*(1-smoothstep(d,46,60));l.visible=l.material.opacity>.01;const s=clamp(d/17,1,2.1);l.scale.set(4.3*s,1.01*s,1);});
  spr.forEach((s,i)=>{s.s=damp(s.s,s.got?0:1,12,dt);E3.set(.5,t*1.6+i,.35);Qt.setFromEuler(E3);V.copy(s.p);V.y+=Math.sin(t*2+i)*.1;glow.geometry.attributes.position.setXYZ(i,V.x,s.got?-99:V.y,V.z);V2.setScalar(Math.max(s.s,.0001));sprMesh.setMatrixAt(i,M4.compose(V,Qt,V2));});sprMesh.instanceMatrix.needsUpdate=true;sprMesh.visible=glow.visible=state!=='title';glow.geometry.attributes.position.needsUpdate=true;glow.material.size=1.7+(CALM?0:Math.sin(t*2.6)*.2);
  conf.forEach((c,i)=>{if(c.t>0){c.t-=dt;c.v.y-=9*dt;c.v.multiplyScalar(Math.exp(-1.4*dt));c.p.addScaledVector(c.v,dt);c.r+=dt*7;}const k=c.t>0?c.s*Math.min(1,c.t*3):0;E3.set(c.r,c.r*.7,i);Qt.setFromEuler(E3);confMesh.setMatrixAt(i,M4.compose(c.p,Qt,V2.setScalar(Math.max(k,.0001))));});confMesh.instanceMatrix.needsUpdate=true;
}
let last=0;function loop(now){requestAnimationFrame(loop);const raw=(now-last)/1000;last=now;if(raw>.5)return;let dt=Math.min(raw,.05);
  if(window.__hold)return;const n=dt>.026?2:1;for(let i=0;i<n;i++)frame(dt/n);renderer.render(scene,cam);
  // Picture quality follows the real speed. 30 a second is fine (iPhones in Low Power Mode are held there); below 25 it steps down,
  // and after a steady stretch it steps back up, waiting longer each time a step up did not hold.
  fpsT+=raw;fpsN++;if(fpsT>2.5){const f=fpsN/fpsT;fpsT=fpsN=0;if(document.hidden||++fpsW<3)return;
    if(f<25){good=0;if(level<2){quality(level+1);need=Math.min(need*2,64);}}else if(level&&f>28&&++good>=need){good=0;quality(level-1);}}}
function quality(l){level=l;const g=[0,7,5][l],F=fuzzLevel.shells;setShells(W.grass,g||(TOUCH?8:13));setShells(I.grass,g||(TOUCH?7:11));W.furs.forEach(m=>setShells(m,[F,Math.min(F,9),6][l]));setShells(W.clouds.fur,l?4:7);resize();}

// a breath between the big building steps, so taps on the loading screen's Peepers are answered
const breathe=()=>new Promise(r=>setTimeout(r));
(async()=>{
  try{await document.fonts.load('700 40px Fredoka');}catch{}
  await loadCast(f=>{$('bar').style.width=(8+f*62)+'%';});
  if(TOUCH)fuzzLevel.shells=10;
  W=await buildWorld(scene,{touch:TOUCH});$('bar').style.width='84%';await breathe();
  for(const n of NAMES){cast[n]=new Bloob(n);scene.add(cast[n]);await breathe();}
  // the two O's in BLOOBS are eyes, and they watch you. They stand out far enough that no fur covers them when they look sideways
  const EYE_OUT=.42;  W.signEyes=W.signO.map((o,i)=>{const src=cast[i?'Tang':'Pip'].eyes[0],s=src.s.clone(true);scene.add(s);const k=.62,lid=new T.Mesh(new T.SphereGeometry(.6,24,16).scale(1,1,.62),new T.MeshLambertMaterial({color:o.col}));lid.position.set(o.x,o.y,PLACES.sign.z+.2);scene.add(lid);s.position.set(o.x,o.y,PLACES.sign.z+EYE_OUT);s.quaternion.setFromEuler(new T.Euler(-Math.PI/2,0,0));s.scale.setScalar(k);return{s,ball:s.children[0],x:o.x,y:o.y,z:PLACES.sign.z,k,a:0,b:0};});
  await breathe();I=W.isle=buildIsle(scene,W,{touch:TOUCH});tiny=cast['Tiny Terry']=new Bloob('Terry');tiny.scale.setScalar(.5);tiny.position.set(I.tiny.x,I.tiny.y,I.tiny.z);tiny.visible=!!save.secret;scene.add(tiny);if(save.secret)I.setOpen();
  await breathe();I.setNews(NEWS,INFO[NEWS.who][1],inkOn(INFO[NEWS.who][1]));buildPointer();
  await breathe();buildGift();buildSprinkles();confMesh=new T.InstancedMesh(new T.CapsuleGeometry(.045,.13,3,8),new T.MeshStandardMaterial({roughness:.35}),CN);confMesh.frustumCulled=false;for(let i=0;i<CN;i++){conf.push({p:new T.Vector3(),v:new T.Vector3(),t:0,s:1,r:0});confMesh.setColorAt(i,TC.set('#fff'));}scene.add(confMesh);
  resetSweep();P=cast[save.who];hud();muteUI();
  const list=$('stops');for(const k of['news','sign','gym','jam','sweep','dance','wash','nest','isle']){const li=document.createElement('li'),b=document.createElement('button');b.textContent=PLACES[k].name;b.dataset.k=k;b.onclick=()=>{if(k==='isle'&&!save.secret){closePanel();toast('Some places you have to sail to.');}else travel(k);};b.style.setProperty('--c',INFO[PLACES[k].who||'Cubbo'][1]);li.append(b);list.append(li);}moonUI();
  await breathe();state='title';resize();pick(selected);frame(.016);$('bar').style.width='92%';await breathe();
  await Promise.race([renderer.compileAsync(scene,cam).catch(()=>{}),new Promise(r=>setTimeout(r,4000))]);renderer.render(scene,cam);$('bar').style.width='100%';
  await window.peepers?.();
  document.body.className='title';document.documentElement.dataset.ready='1';setTimeout(()=>loadBand(cast).catch(()=>{}),1200);
  if(!window.__hold)requestAnimationFrame(t=>{last=t;loop(t);});
})().catch(e=>{console.error(e);document.body.className='flat';});
window.bloobs={frame,quality,get level(){return level;},render:()=>renderer.render(scene,cam),begin,pick,put,travel,pos,vel,keys,save,get W(){return W;},get P(){return P;},cast,cam,done,party,info:()=>renderer.info.render,setCam:(y,p,d)=>{yaw=y;pitch=p??pitch;camD=d??camD;snap=true;},get mode(){return mode;},get place(){return place;},get raft(){return raft;},get stage(){return stage;},GIFT,get box(){return box;},tiny:()=>tiny,wear,say,word};
