// Every sound here is made live in the browser, apart from the Twinklebloobs jingle.
let ac,master,music,sfx,muted=false,noiseBuf,jingleBuf;
export const jam={on:{Pip:false,Goldie:false,Blu:false,Tang:false,Mo:false},pulse:{}};
export const mode={cur:'island'};                 // island | stage | dance | party
let step=0,next=0;export const beat={bpm:104,start:0};
const mtof=m=>440*2**((m-69)/12);
// iPhones silence web sound while the ring switch is off. Asking to play like a video does gets past that;
// older ones need a silent clip running beside it. Muted, we step aside so other apps can keep playing.
let hush;function session(){const s=navigator.audioSession;if(s){try{s.type=muted?'ambient':'playback';}catch{}return;}
  if(!/iP(hone|ad|od)/.test(navigator.userAgent)&&!(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1))return;
  if(!hush){const n=4000,b=new Uint8Array(44+n).fill(128),v=new DataView(b.buffer),w=(o,s)=>{for(let i=0;i<s.length;i++)b[o+i]=s.charCodeAt(i);};w(0,'RIFF');v.setUint32(4,36+n,true);w(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,8000,true);v.setUint32(28,8000,true);v.setUint16(32,1,true);v.setUint16(34,8,true);w(36,'data');v.setUint32(40,n,true);
    hush=new Audio(URL.createObjectURL(new Blob([b],{type:'audio/wav'})));hush.loop=true;hush.setAttribute('playsinline','');}
  if(muted)hush.pause();else hush.play().catch(()=>{});}
// An iPhone can cut a page's sound for good when you follow a link or take a call, even while it still says "running".
// So after any trip away, the first tap builds a new sound engine instead of trusting the old one.
let stale=false,seenA=-1,seenT=0;
const wake=()=>{if(!ac||document.hidden)return;const n=performance.now();
  if(ac.state==='running'&&n-seenT>400){if(ac.currentTime===seenA)stale=true;seenA=ac.currentTime;seenT=n;}
  if(stale)rebuild();else if(ac.state!=='running'){session();ac.resume().catch(()=>{});}};
for(const t of['touchend','pointerup','click','keydown'])addEventListener(t,wake,{capture:true,passive:true});
function rebuild(){const old=ac;ac=null;stale=false;seenA=-1;old.onstatechange=null;old.close().catch(()=>{});if(hush){hush.pause();hush=null;}if(navigator.audioSession)try{navigator.audioSession.type='auto';}catch{}startAudio();}
export function startAudio(){
  session();if(ac){if(stale)rebuild();else ac.resume().catch(()=>{});return;}
  ac=new(window.AudioContext||window.webkitAudioContext)();
  const me=ac;ac.onstatechange=()=>{if(me===ac&&me.state==='interrupted')stale=true;};ac.resume().catch(()=>{});
  const comp=ac.createDynamicsCompressor();master=ac.createGain();master.gain.value=muted?0:.8;master.connect(comp);comp.connect(ac.destination);
  music=ac.createGain();music.gain.value=.5;music.connect(master);sfx=ac.createGain();sfx.gain.value=.75;sfx.connect(master);
  noiseBuf=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  next=ac.currentTime+.1;beat.start=next;step=0;
  setTimeout(loadVoices,1500);if(!jingleBuf)fetch('./art/jingle.mp3').then(r=>r.arrayBuffer()).then(b=>ac.decodeAudioData(b)).then(b=>jingleBuf=b).catch(()=>{});
}
export function setMuted(m){muted=m;if(ac)session();if(ac)master.gain.setTargetAtTime(m?0:.8,ac.currentTime,.03);}
export const pause=()=>{if(ac)stale=true;hush?.pause();ac?.suspend().catch(()=>{});},resume=()=>{if(!ac)return;session();ac.resume().catch(()=>{});};
// the beat everyone dances to: it follows the music, and keeps its own time whenever the sound isn't running
let ph=0,lastT=0,lastA=-1,still=9;
export function beatPhase(){const n=performance.now()/1000,dt=Math.min(.1,n-lastT),a=ac?.state==='running'?ac.currentTime:lastA;lastT=n;
  if(a!==lastA){lastA=a;still=0;}else still+=dt;
  if(still<.25)ph=Math.max(0,a-beat.start)*beat.bpm/60;else ph+=dt*beat.bpm/60;return ph;}
function tone(f,t,d,{type='sine',v=.2,to,out=sfx,a=.005,lp,vib}={}){
  const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0008,t+d);
  let n=o;if(lp){const q=ac.createBiquadFilter();q.type='lowpass';q.frequency.setValueAtTime(lp,t);q.frequency.exponentialRampToValueAtTime(Math.max(200,lp*.3),t+d);n.connect(q);n=q;}
  if(vib){const l=ac.createOscillator(),lg=ac.createGain();l.frequency.value=5.5;lg.gain.value=f*vib;l.connect(lg);lg.connect(o.frequency);l.start(t);l.stop(t+d);}
  n.connect(g);g.connect(out);o.start(t);o.stop(t+d+.02);
}
function noise(t,d,{v=.2,f=2000,to,q=1,type='bandpass',out=sfx}={}){
  const s=ac.createBufferSource(),g=ac.createGain(),b=ac.createBiquadFilter();s.buffer=noiseBuf;s.loop=true;b.type=type;b.Q.value=q;b.frequency.setValueAtTime(f,t);if(to)b.frequency.exponentialRampToValueAtTime(to,t+d);
  g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0008,t+d);s.connect(b);b.connect(g);g.connect(out);s.start(t,Math.random()*.5);s.stop(t+d+.02);
}
const kick=(t,v=.5)=>tone(120,t,.22,{to:42,v,out:music});
const PEN=[60,62,64,67,69,72,74,76,79];
const INST={
  Pip(s,t){if(s%8===0||s===6)kick(t,.55);if(s%8===4)noise(t,.14,{v:.28,f:1900,q:.7,out:music});if(s%2===0)noise(t,.04,{v:.1,f:8000,type:'highpass',out:music});},
  Tang(s,t){const r=[48,48,53,55][s>>3];if(s%4===0||s%8===3)for(const i of[0,7,12,16])tone(mtof(r+i),t+i*.0018,.34,{type:'triangle',v:.075,lp:2600,out:music});if(s%8===0)tone(mtof(r-12),t,.45,{type:'triangle',v:.22,out:music});},
  Mo(s,t){const m=[[72,76,79,76,72,76,79,84],[72,76,79,76,72,79,76,72],[77,81,84,81,77,81,84,81],[79,83,86,83,79,83,79,74]][s>>3];if(s%2===0||s%8===7){const f=mtof(m[s%8]);tone(f,t,.5,{v:.12,out:music});tone(f*2,t,.25,{v:.035,out:music});}},
  Blu(s,t){const m=[64,,,,67,,,,69,,,,67,,64,,65,,,,69,,,,67,,,,62,,,,][s];if(m)tone(mtof(m+12),t,.62,{type:'sawtooth',v:.055,a:.09,lp:2400,vib:.006,out:music});},
  Goldie(s,t){const m=[,,,,,,67,,72,,72,,76,,,,,,,,,,69,,74,,71,,67,,,,][s];if(m){tone(mtof(m),t,.24,{type:'sawtooth',v:.1,a:.02,lp:3200,out:music});tone(mtof(m),t,.24,{type:'square',v:.03,a:.02,lp:1800,out:music});}}
};
function tick(){ // called from the game loop; schedules a little ahead
  if(!ac||ac.state!=='running')return;const sp=60/beat.bpm/4*2; // eighth notes
  if(next<ac.currentTime-.3){const k=Math.ceil((ac.currentTime-next)/sp);next+=k*sp;step+=k;}
  while(next<ac.currentTime+.14){const s=step%32,t=next,m=mode.cur;
    if(m==='stage'||m==='party')for(const k in INST)if(jam.on[k]||m==='party'){INST[k](s,t);}
    if(m==='dance'){ // Bawknana's floor: four on the floor, cluck on top
      if(s%2===0)kick(t,.6);else noise(t,.05,{v:.12,f:7500,type:'highpass',out:music});
      if(s%4===2)noise(t,.12,{v:.24,f:1700,q:.7,out:music});
      const r=[45,45,41,43][s>>3];if(s%2)tone(mtof(r),t,.2,{type:'sawtooth',v:.16,lp:900,out:music});
      const l=[69,,72,,76,,,74,,72,,69,,67,69,,65,,69,,72,,,71,,67,,71,74,,71,,][s];if(l)tone(mtof(l),t,.16,{type:'square',v:.055,lp:3000,out:music});
      if(s===30){tone(700,t,.07,{type:'sawtooth',v:.07,to:1200,out:music});tone(900,t+.09,.12,{type:'sawtooth',v:.08,to:500,out:music});}
    }
    if(m==='island'){ // slow music-box pattern
      const r=[0,-3,-7,-5][s>>3];if([0,3,6].includes(s%8)){const f=mtof(72+r+[0,7,4][[0,3,6].indexOf(s%8)]);tone(f,t,1.1,{v:.055,out:music});tone(f*3,t,.2,{v:.008,out:music});}
      if(s%8===0)tone(mtof(48+r),t,1.4,{type:'triangle',v:.08,out:music});
      if(s===20||s===29)tone(mtof(PEN[(step*7)%9]+12),t,.9,{v:.03,out:music});
    }
    step++;next+=sp;}
}
export {tick};
// The bloobs' own voices, when there are any: voices/list.json names the clips, such as "bawknana_hello".
// They load after the island is open, and until one is ready (or if it is missing) the bloob beeps instead.
const clips={},said={};let asked=false;function loadVoices(){if(asked)return;asked=true;fetch('./voices/list.json').then(r=>r.ok?r.json():[]).then(async l=>{for(const n of l){try{const b=await(await fetch(`./voices/${n}.mp3`)).arrayBuffer();clips[n]=await ac.decodeAudioData(b);}catch{}}}).catch(()=>{});}
let speaking=null;export function voice(who,kind,rest=0){const n=who.toLowerCase().replace(/[^a-z]/g,'')+'_'+kind,b=clips[n],t=performance.now()/1000;if(!b||!now()||t-(said[n]??-99)<rest)return false;if(rest)said[n]=t;try{speaking?.stop();}catch{}
  const s=ac.createBufferSource(),g=ac.createGain();s.buffer=b;g.gain.value=1.15;s.connect(g);g.connect(master);s.start();speaking=s;
  music.gain.setTargetAtTime(.2,ac.currentTime,.05);music.gain.setTargetAtTime(.5,ac.currentTime+b.duration,.25);return true;}
const now=()=>ac&&ac.state==='running'?ac.currentTime:0;
export const S={
  step(i){const t=now();if(t)noise(t,.05,{v:.045,f:500+i%2*140,q:1.5});},
  jump(h=1){const t=now();if(t)tone(230*h,t,.2,{to:620*h,v:.13,type:'triangle'});},
  // one little sound per trick
  trick(k,n=0){const t=now();if(!t)return;if(k==='toot'){for(const[f,o]of[[392,0],[523,.09],[659,.18]])tone(f,t+o,.2,{type:'sawtooth',v:.11,lp:3000});}else if(k==='steps')tone(mtof(72+[0,4,7,12][n%4]),t,.4,{v:.18});else if(k==='pound')tone(700,t,.3,{to:160,v:.13,type:'triangle'});
    else if(k==='dash'){noise(t,.4,{v:.16,f:500,to:1700,q:.8});}else if(k==='glide')noise(t,.7,{v:.08,f:900,to:500,q:.6});else if(k==='flutter')for(let i=0;i<6;i++){noise(t+i*.07,.05,{v:.12,f:900,q:1});if(i%2)tone(700,t+i*.07,.06,{to:1100,v:.05,type:'sawtooth'});}else{tone(320,t,.32,{to:900,v:.14,type:'triangle'});if(k==='drum')for(let i=0;i<4;i++)noise(t+i*.06,.06,{v:.14,f:1900,q:.7});}},
  land(){const t=now();if(t){noise(t,.09,{v:.12,f:300,q:1});tone(150,t,.1,{to:80,v:.13});}},
  collect(i){const t=now();if(t){const m=PEN[i%9]+12;tone(mtof(m),t,.28,{v:.15});tone(mtof(m+12),t+.06,.32,{v:.1});}},
  boing(){const t=now();if(t){tone(140,t,.5,{to:880,v:.2,type:'triangle',vib:.05});tone(280,t,.4,{to:1500,v:.06});}},
  whistle(){const t=now();if(t)for(const o of[0,.16]){tone(2100,t+o,.12,{v:.07,vib:.05,type:'square',lp:5000});noise(t+o,.12,{v:.05,f:2300,q:8});}},
  splash(){const t=now();if(t){noise(t,.6,{v:.32,f:1400,to:300,q:.6});for(let i=0;i<6;i++)tone(300+Math.random()*500,t+.1+i*.06,.08,{to:900,v:.05});}},
  paddle(){const t=now();if(t){noise(t,.22,{v:.09,f:700,to:320,q:.8});tone(260+Math.random()*80,t+.05,.07,{to:420,v:.025});}},
  crack(i){const t=now();if(t){for(let k=0;k<3+i*2;k++)noise(t+k*.028+Math.random()*.02,.035,{v:.3,f:2400+Math.random()*2200,q:2});tone(190,t,.16,{to:90,v:.2,type:'triangle'});}},
  boom(){const t=now();if(t){noise(t,.7,{v:.5,f:900,to:60,type:'lowpass',q:.4});tone(110,t,.5,{to:30,v:.4});}},
  safe(n){const t=now();if(t)tone(mtof(67+n*2),t,.16,{v:.13,type:'triangle'});},
  wash(){const t=now();if(t)for(let i=0;i<13;i++){noise(t+i*.19,.2,{v:.12+.01*i,f:320+i*38,q:1.2});}},
  ding(){const t=now();if(t)for(const[i,m]of[84,88,91].entries())tone(mtof(m),t+i*.09,.7,{v:.12});},
  star(){const t=now();if(t)[72,76,79,84,88].forEach((m,i)=>{tone(mtof(m),t+i*.08,.5,{v:.13,type:'triangle'});});},
  jingle(){const t=now();if(t&&jingleBuf){const s=ac.createBufferSource();s.buffer=jingleBuf;s.connect(master);s.start(t);}},
  talk(p,n=7){const t=now();if(t)for(let i=0;i<n;i++){const f=p*(.85+Math.random()*.4);tone(f,t+i*.085,.075,{to:f*(Math.random()>.5?1.25:.8),v:.075,type:'square',lp:1500});}},
};
