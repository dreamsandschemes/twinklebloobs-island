// Fuzz! Draws hair as a stack of thin see-through layers ("shells") puffed out along the surface.
import * as T from 'three';
export const time={value:0};
export const fuzzLevel={shells:16};
const NOISE=`
vec3 h33(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
`;
// density = strands per unit, len = hair length multiplier
// near: parts closer than this to the camera melt away, so a treetop never fills the screen
const melt=n=>`{float nd=length(vViewPosition);if(nd<${n.toFixed(2)}&&fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))>smoothstep(${(n*.72).toFixed(2)},${n.toFixed(2)},nd))discard;}
`;
export function furMaterial({density=60,len=1,map=null,rim=.35,root=.5,wind=.12,mow=null,near=0}={}){
  const m=new T.MeshLambertMaterial({vertexColors:!map,map,alphaToCoverage:true});
  const u=m.userData.u={uDens:{value:density},uLen:{value:len},uN:{value:16},uPuff:{value:1},uTime:time,uWind:{value:wind}};
  m.onBeforeCompile=s=>{
    Object.assign(s.uniforms,u);if(mow)s.uniforms.uMow={value:mow};
    s.vertexShader=`attribute float shell;attribute float furL;attribute vec3 comb;
uniform float uLen,uN,uPuff,uTime,uWind;varying float vS;varying float vF;varying vec3 vR;
`+s.vertexShader.replace('#include <begin_vertex>',`
float sh=(shell+1.)/uN;float L=furL*uLen*uPuff;
vec3 dir=normalize(normal+comb*sh*.9+vec3(0.,-.22*sh,0.));
vec3 transformed=position+dir*L*sh;
transformed.xz+=vec2(sin(uTime*1.7+position.x*1.3+position.z),cos(uTime*1.3+position.z*1.1))*L*sh*sh*uWind;
vR=position;vS=sh;vF=furL;`);
    s.fragmentShader=`${mow?'uniform sampler2D uMow;':''}uniform float uDens;varying float vS;varying float vF;varying vec3 vR;${NOISE}
`+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
if(vF<.015)discard;${near?melt(near):''}
vec3 q=mat3(.36,.48,-.8,-.8,.6,0.,.48,.64,.6)*vR*uDens;q+=.55*sin(q.yzx*.83+vec3(0.,1.7,3.1));vec3 id=floor(q);vec3 r=h33(id+17.);
vec3 f=fract(q)-.5-(r-.5)*.45;
float px=length(fwidth(q));
float tall=.5+.5*r.x;${mow?'float mw=texture2D(uMow,vMapUv).r;if(mw<.06)discard;tall*=mw;':''}
float d=length(f)-(1.-vS/tall)*.78;
float a=smoothstep(px*.7+.02,-px*.4,d);
a=mix(a,clamp(1.25-vS*1.5,0.,1.),smoothstep(.55,1.5,px));
if(a<.08)discard;
diffuseColor.rgb*=mix(${root.toFixed(2)},1.16,vS)*(.84+.32*mix(r.y,.5,smoothstep(.6,1.6,px)));
diffuseColor.a=a;`).replace('#include <opaque_fragment>',`
outgoingLight+=diffuseColor.rgb*pow(1.-abs(dot(normalize(vNormal),normalize(vViewPosition))),2.2)*${rim.toFixed(2)};
#include <opaque_fragment>`);
  };
  m.customProgramCacheKey=()=>'fur'+rim+root+!!map+!!mow+near;
  return m;
}
// Shares a geometry's attributes and repeats it once per shell
export function furGeometry(g,max=24){
  const f=new T.InstancedBufferGeometry();
  for(const k in g.attributes)f.setAttribute(k,g.attributes[k]);
  const fl=g.attributes.furL,ix=g.index.array,keep=[];
  for(let i=0;i<ix.length;i+=3)if(fl.getX(ix[i])>.01||fl.getX(ix[i+1])>.01||fl.getX(ix[i+2])>.01)keep.push(ix[i],ix[i+1],ix[i+2]);
  f.setIndex(keep);
  f.setAttribute('shell',new T.InstancedBufferAttribute(Float32Array.from({length:max},(_,i)=>i),1));
  f.instanceCount=max;return f;
}
export function setShells(mesh,n){n=Math.max(4,Math.round(n));mesh.geometry.instanceCount=n;mesh.material.userData.u.uN.value=n;}
// Adds the attributes fur needs to any plain geometry, painted one colour
export function plush(g,color,fur=1){
  const n=g.attributes.position.count,c=new T.Color(color),col=new Float32Array(n*3),fl=new Float32Array(n).fill(fur);
  for(let i=0;i<n;i++)col.set([c.r,c.g,c.b],i*3);
  g.setAttribute('color',new T.BufferAttribute(col,3));g.setAttribute('furL',new T.BufferAttribute(fl,1));
  g.setAttribute('comb',new T.BufferAttribute(new Float32Array(n*3),3));
  g.deleteAttribute('uv');
  if(!g.index)g.setIndex([...Array(n).keys()]);
  return g;
}
export function fuzzyMesh(geos,opts,shadows=true){
  const g=T.mergeGeometries(geos),grp=new T.Group();
  const base=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true}));base.material.color.setScalar(opts.root??.6);
  if(opts.near){base.material.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+melt(opts.near));};base.material.customProgramCacheKey=()=>'melt'+opts.near;}
  base.castShadow=shadows;base.receiveShadow=true;
  const fur=new T.Mesh(furGeometry(g),furMaterial(opts));fur.receiveShadow=true;
  grp.add(base,fur);grp.fur=fur;setShells(fur,fuzzLevel.shells);return grp;
}
