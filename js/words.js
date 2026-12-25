// Big playful words. Each letter moves on its own, and the word acts out what it says.
const PAINT={drip:['#beecff','#288ce6'],boing:['#ffe860','#ffb014'],burst:['#ffd36b','#f0452f'],crack:['#ffffff','#ffc6dd']};
let t1,t2;
export function word(text,fx){const e=document.getElementById('word');clearTimeout(t1);clearTimeout(t2);document.body.classList.add('loud');
  e.replaceChildren();e.className=fx+(text.length>8?' long':'');const[a,b]=PAINT[fx];e.style.setProperty('--a',a);e.style.setProperty('--b',b);
  const n=text.length;[...text].forEach((c,i)=>{const s=document.createElement('s'),g=document.createElement('b');s.dataset.l=c;g.textContent=c;s.append(g);
    for(const[k,v]of Object.entries({'--i':i,'--k':(i-(n-1)/2)/((n-1)/2||1),'--z':i%2?1:-1,'--r':[-4,3,-2,4,-3][i%5]+'deg'}))s.style.setProperty(k,v);
    if(fx==='drip'&&c!=='!'&&i%2===0){const d=document.createElement('i');d.style.setProperty('--x',30+i*7%35+'%');d.style.setProperty('--d',i*.09+'s');s.append(d);}
    e.append(s);});
  t1=setTimeout(()=>{e.classList.add('out');document.body.classList.remove('loud');t2=setTimeout(()=>e.replaceChildren(),200);},1450+n*40);}
