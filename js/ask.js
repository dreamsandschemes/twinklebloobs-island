// Every link that leaves the site stops here first: a quick "ask a grown-up" step.
const NAMES={'youtube.com':'YouTube','tiktok.com':'TikTok','instagram.com':'Instagram','facebook.com':'Facebook','x.com':'X','roblox.com':'Roblox'};
const css=document.createElement('style');css.textContent=`
#ask{border:0;border-radius:32px;background:#fff8ec;color:#3a2440;width:min(400px,calc(100vw - 28px));max-height:calc(100vh - 20px);padding:24px;text-align:center;font:500 18px/1.4 Fredoka,"Arial Rounded MT Bold",system-ui,sans-serif}
#ask::backdrop{background:#3a2440b0}#ask h2{margin:0 0 6px;font-size:27px;line-height:1.1}#ask p{margin:0 0 18px}
#ask div{display:grid;gap:10px}#ask button,#ask a{display:grid;place-items:center;height:52px;border:0;border-radius:99px;font:600 18px/1 Fredoka,"Arial Rounded MT Bold",sans-serif;color:#3a2440;text-decoration:none;cursor:pointer;background:#f0e2cb}#ask button{background:#ffd628;box-shadow:0 4px 0 #d99a00}
#ask :focus-visible{outline:3px solid #1677a8;outline-offset:3px}
@media(max-height:480px){#ask{width:min(560px,calc(100vw - 28px));padding:18px}#ask div{grid-template-columns:1fr 1fr}#ask p{margin-bottom:14px}}`;document.head.append(css);
const box=document.createElement('dialog');box.id='ask';box.setAttribute('aria-labelledby','askh');
box.innerHTML='<h2 id="askh">Ask a grown-up first</h2><p></p><div><button type="button">Stay here</button><a target="_blank" rel="noopener"></a></div>';document.body.append(box);
const [line,stay,go]=[box.querySelector('p'),box.querySelector('button'),box.querySelector('a')];
stay.onclick=()=>box.close();go.addEventListener('click',()=>box.close());// tapping outside closes it, except for the tail end of the tap that opened it
let since=0;box.addEventListener('click',e=>{if(e.target===box&&performance.now()-since>450)box.close();});
// a button that appears right under the finger must not take that same tap
box.addEventListener('click',e=>{if(performance.now()-since<450&&e.detail){e.preventDefault();e.stopImmediatePropagation();}},true);
box.addEventListener('keydown',e=>e.stopPropagation());
export const asking=()=>box.open;
export function ask(url){const host=new URL(url,location.href).hostname.replace(/^www\./,''),name=NAMES[host]||host;
  if(!box.showModal){window.open(url,'_blank','noopener');return;}
  line.textContent=`This opens ${name}, which is outside our island.`;go.href=url;go.textContent=`Open ${name}`;if(!box.open){since=performance.now();box.showModal();}stay.focus();}
document.addEventListener('click',e=>{const a=e.target.closest?.('a[href^="http"]');if(!a||a===go||new URL(a.href).host===location.host||!box.showModal)return;e.preventDefault();ask(a.href);});
