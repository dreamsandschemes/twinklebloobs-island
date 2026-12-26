// Opens island.pack: all the bloobs and letters in one small file (made by build-tools/pack.mjs).
// Triangles are rebuilt by growing each shape edge by edge, and every value is stored as its distance from a good guess.
export const inflate=async(buf)=>{if('DecompressionStream' in window)return new Uint8Array(await new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
  return(await import('../vendor/gunzip.js')).gunzipSync(buf);};
export const FIELDS=[[['pos',2,3],['nor',1,3],['col',1,3],['fx',1,4],['comb',1,3],['ji',1,4],['jw',1,4]],[['pos',2,3],['col',1,3]],[['pos',2,3],['nor',1,3]]];
// a smooth normal per vertex, from the triangles around it
export function normals(ix,P,nv,s){const N=new Float64Array(nv*3);for(let t=0;t<ix.length;t+=3){const a=ix[t]*3,b=ix[t+1]*3,c=ix[t+2]*3,ux=(P[b]-P[a])*s[0],uy=(P[b+1]-P[a+1])*s[1],uz=(P[b+2]-P[a+2])*s[2],vx=(P[c]-P[a])*s[0],vy=(P[c+1]-P[a+1])*s[1],vz=(P[c+2]-P[a+2])*s[2],x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;for(const i of[a,b,c]){N[i]+=x;N[i+1]+=y;N[i+2]+=z;}}
  const O=new Int8Array(nv*3);for(let i=0;i<nv*3;i+=3){const l=Math.sqrt(N[i]*N[i]+N[i+1]*N[i+1]+N[i+2]*N[i+2])||1;for(let k=0;k<3;k++)O[i+k]=Math.round(N[i+k]/l*127);}return O;}
export function decode(u){
  const hl=new DataView(u.buffer,u.byteOffset).getUint32(0,true),h=JSON.parse(new TextDecoder().decode(u.subarray(4,4+hl))),S={};let o=4+hl;for(const[k,n]of h.streams){S[k]={u:u.subarray(o,o+n),i:0};o+=n;}
  const out=new ArrayBuffer(h.size),op=S.op,far=S.far;
  for(const[kind,nt,nv,s,ia,...at]of h.jobs){
    const ix=new Uint16Array(out,ia,nt*3),A=new Uint16Array(nv),B=new Uint16Array(nv),C=new Uint16Array(nv),nx=new Int32Array(nv).fill(-1),pv=new Int32Array(nv).fill(-1),open=new Map(),stack=[];
    let hw=0,t=0;const ref=()=>{const c=far.u[far.i++]|far.u[far.i++]<<8;if(!c){A[hw]=B[hw]=C[hw]=hw?hw-1:0;return hw++;}return hw-c;};
    const edge=(a,b,c)=>{const k=a*65536+b;if(open.has(k))open.delete(k);else{open.set(b*65536+a,c);stack.push(b*65536+a);nx[b]=a;pv[a]=b;}};
    const tri=(a,b,c)=>{ix[t++]=a;ix[t++]=b;ix[t++]=c;edge(a,b,c);edge(b,c,a);edge(c,a,b);};
    while(t<nt*3){
      if(!stack.length){const a=ref(),b=ref(),c=ref();tri(a,b,c);continue;}
      const k=stack.pop(),opp=open.get(k);if(opp===undefined)continue;const x=k/65536|0,y=k%65536,q=op.u[op.i++];let c;
      if(!q){open.delete(k);continue;}if(q===1){c=hw++;A[c]=x;B[c]=y;C[c]=opp;}else c=q===2?nx[y]:q===3?pv[x]:ref();
      tri(x,y,c);}
    while(hw<nv){A[hw]=B[hw]=C[hw]=hw?hw-1:0;hw++;}
    FIELDS[kind].forEach(([key,w,n],f)=>{const V=w===2?new Uint16Array(out,at[f],nv*n):new Uint8Array(out,at[f],nv*n),m=w===2?65535:255;
      const G=key==='nor'&&normals(ix,kind===2?new Int16Array(out,at[0],nv*3):new Uint16Array(out,at[0],nv*3),nv,s);
      for(let c=0;c<n;c++){const hi=w===2&&S[key+c+'h'],lo=S[key+c];for(let v=0,i=c;v<nv;v++,i+=n){let d=lo.u[lo.i++];if(hi)d|=hi.u[hi.i++]<<8;d=(d>>>1)^-(d&1);
        V[i]=((G?G[i]:!v?0:key==='pos'?V[A[v]*n+c]+V[B[v]*n+c]-V[C[v]*n+c]:V[A[v]*n+c])+d)&m;}}});}
  return{cast:h.cast,letters:h.letters,bin:out};}
let P;export const island=(onProgress)=>P??=(async()=>{const r=await fetch('./island.pack');if(!r.ok)throw Error('island.pack '+r.status);const parts=[],total=+r.headers.get('content-length')||8e5;let got=0;
  if(r.body){const rd=r.body.getReader();for(;;){const{done,value}=await rd.read();if(done)break;parts.push(value);got+=value.length;onProgress?.(Math.min(1,got/total));}}else parts.push(await r.arrayBuffer());
  return decode(await inflate(new Uint8Array(await new Blob(parts).arrayBuffer())));})();
