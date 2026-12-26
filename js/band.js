// The Peepers' instruments and how they play them, from Dreams' rigged models (band.pack, made by build-tools/band.py).
// It loads after the island is open, so it never holds up the start.
import * as T from 'three';
import {inflate} from './pack.js';
const LERP=(a,b,t)=>a+(b-a)*t,M=new T.Matrix4(),lin=c=>c<=.04045?c/12.92:((c+.055)/1.055)**2.4;
export async function loadBand(cast){
  const r=await fetch('./band.pack');if(!r.ok)return;const u=await inflate(new Uint8Array(await r.arrayBuffer())),n=new DataView(u.buffer,u.byteOffset).getUint32(0,true),H=JSON.parse(new TextDecoder().decode(u.subarray(4,4+n))),bin=u.slice(4+n).buffer;
  const mat=new T.MeshStandardMaterial({vertexColors:true,envMapIntensity:.9,side:T.DoubleSide});mat.color.setScalar(1.45);
  mat.onBeforeCompile=s=>{s.vertexShader='attribute vec2 rm;varying vec2 vRM;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvRM=rm;');
    s.fragmentShader='varying vec2 vRM;\n'+s.fragmentShader.replace('#include <roughnessmap_fragment>','float roughnessFactor=max(vRM.x,.12);').replace('#include <metalnessmap_fragment>','float metalnessFactor=vRM.y;');};
  for(const who in H){const c=cast[who],d=H[who],bones=[],props=[];
    for(const k in d.play){const t=d.play[k],v=new Float32Array(bin,...t.v);if(k[0]!=='#'){if(c.b[k])bones.push({b:c.b[k],v,k:t.k});continue;}
      const q=d.parts.find(p=>'#'+p.n===k),g=new T.BufferGeometry(),P=new Uint16Array(bin,...q.pos),A=(n,a,s,z)=>g.setAttribute(n,new T.BufferAttribute(a,s,z));
      A('position',Float32Array.from(P,(x,i)=>q.mn[i%3]+x/65535*q.s[i%3]),3);A('normal',new Int8Array(bin,...q.nor),3,true);A('color',Float32Array.from(new Uint8Array(bin,...q.col),x=>lin(x/255)),3);A('rm',new Uint8Array(bin,...q.fx),2,true);g.setIndex(new T.BufferAttribute(new Uint16Array(bin,...q.idx),1));
      const m=new T.Mesh(g,mat);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;m.matrixAutoUpdate=false;props.push({m,v,k:t.k});}
    const kit=new T.Group();kit.visible=false;for(const p of props)kit.add(p.m);c.inner.add(kit);c.band={kit,props,bones,w:0,on:false};}}
// one step of the loop: 48 frames of Dreams' animation, played over four beats
function at(o,phase,e){const f=phase*o.k,i=Math.floor(f)%o.k,a=i*12,b=(i+1)%o.k*12,t=f%1,v=o.v;for(let c=0;c<4;c++)for(let r=0;r<3;r++)e[c*4+r]=LERP(v[a+c*3+r],v[b+c*3+r],t);e[3]=e[7]=e[11]=0;e[15]=1;}
export function play(c,dt){const q=c.band;if(!q)return;const was=q.w;q.w=Math.min(1,Math.max(0,q.w+(q.on?dt*3.2:-dt*4)));if(!q.w){if(was){q.kit.visible=false;for(const o of q.bones)o.b.matrixAutoUpdate=true;}return;}
  const w=q.w*q.w*(3-2*q.w),ph=(c.beat/4%1+1)%1,E=M.elements;
  for(const o of q.bones){const b=o.b;b.matrixAutoUpdate=false;b.updateMatrix();at(o,o.k>1?ph:0,E);const e=b.matrix.elements;for(let i=0;i<16;i++)e[i]=LERP(e[i],E[i],w);b.matrixWorldNeedsUpdate=true;}
  // the instrument pops in with a little bounce
  const s=q.on?1+Math.sin(q.w*Math.PI)*.22-(1-w):w;q.kit.visible=true;q.kit.scale.setScalar(Math.max(s,.001));
  for(const o of q.props){at(o,o.k>1?ph:0,o.m.matrix.elements);o.m.matrixWorldNeedsUpdate=true;}}
