// Imagen final en pantalla plana: HDR con MSAA, oclusión de contacto, resplandor, rayos de sol y etalonaje. En VR no se usa.
import * as T from 'three';import {U} from './material.js';import {W} from './registry.js';
const VS='out vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
const sm=(fs,un)=>new T.ShaderMaterial({glslVersion:T.GLSL3,uniforms:un,vertexShader:VS,fragmentShader:'precision highp float;in vec2 u;out vec4 o;\n'+fs,depthTest:false,depthWrite:false,toneMapped:false});
const tri=new T.BufferGeometry();tri.setAttribute('position',new T.BufferAttribute(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3));tri.setAttribute('uv',new T.BufferAttribute(new Float32Array([0,0,2,0,0,2]),2));
const cam=new T.OrthographicCamera(-1,1,1,-1,0,1),quad=new T.Mesh(tri);quad.frustumCulled=false;const sc=new T.Scene();sc.add(quad);
const v=x=>({value:x});
const DEP='uniform sampler2D dT;uniform vec2 nf;float lin(float d){return nf.x*nf.y/(nf.y-d*(nf.y-nf.x));}';
const ao=sm(`${DEP}uniform vec2 px,pr;uniform float rad;
vec3 P(vec2 q){return vec3((q*2.-1.)*pr,-1.)*lin(texture(dT,q).r);}
void main(){float d=texture(dT,u).r;if(d>=.99999){o=vec4(1.);return;}vec3 p=P(u);
 vec3 r=P(u+vec2(px.x,0.))-p,l=p-P(u-vec2(px.x,0.)),t=P(u+vec2(0.,px.y))-p,b=p-P(u-vec2(0.,px.y));
 vec3 n=normalize(cross(abs(r.z)<abs(l.z)?r:l,abs(t.z)<abs(b.z)?t:b));
 float g=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));float R=min(rad/(-p.z*pr.y)*.5,.12),s=0.;float ar=pr.y/pr.x;
 for(int i=0;i<NS;i++){float k=(float(i)+.5+g*.8)/float(NS);float a=g*6.2832+float(i)*2.39996;vec3 q=P(u+vec2(cos(a)*ar,sin(a))*R*k)-p;float l2=dot(q,q);s+=max(0.,dot(q,n)-.012+p.z*.0016)/(l2+.012)*max(0.,1.-l2/(rad*rad));}
 float f=max(0.,1.-s*rad*1.15/float(NS));o=vec4(mix(1.,f*f,exp(p.z*.022)),0.,0.,1.);}`,{dT:v(null),nf:v(new T.Vector2()),px:v(new T.Vector2()),pr:v(new T.Vector2()),rad:v(.6)});ao.defines={NS:10};
const blur=sm(`${DEP}uniform sampler2D t;uniform vec2 px;void main(){float c=lin(texture(dT,u).r),s=0.,w=0.;for(int y=-2;y<2;y++)for(int x=-2;x<2;x++){vec2 q=u+(vec2(x,y)+.5)*px;float k=max(.001,1.-abs(lin(texture(dT,q).r)-c)/(.05*c+.04));s+=texture(t,q).r*k;w+=k;}o=vec4(s/w,0.,0.,1.);}`,{t:v(null),dT:ao.uniforms.dT,nf:ao.uniforms.nf,px:v(new T.Vector2())});
const pre=sm(`uniform sampler2D t;uniform vec2 px;vec3 g(vec2 q){vec3 c=texture(t,q).rgb;c=c.r>=0.&&c.g>=0.&&c.b>=0.?min(c,vec3(24.)):vec3(0.);return c/(1.+dot(c,vec3(.2,.6,.2))*.25);}
void main(){vec3 c=g(u)*2.+g(u+px*vec2(1.,1.))+g(u+px*vec2(-1.,1.))+g(u+px*vec2(1.,-1.))+g(u-px);c/=6.;float l=max(c.r,max(c.g,c.b));o=vec4(c*smoothstep(.75,2.3,l),1.);}`,{t:v(null),px:v(new T.Vector2())});
const down=sm('uniform sampler2D t;uniform vec2 px;void main(){o=(texture(t,u)*4.+texture(t,u+px)+texture(t,u-px)+texture(t,u+vec2(px.x,-px.y))+texture(t,u+vec2(-px.x,px.y)))/8.;}',{t:v(null),px:v(new T.Vector2())});
const up=sm('uniform sampler2D t;uniform vec2 px;void main(){o=(texture(t,u+vec2(-2.*px.x,0.))+texture(t,u+vec2(2.*px.x,0.))+texture(t,u+vec2(0.,2.*px.y))+texture(t,u-vec2(0.,2.*px.y))+2.*(texture(t,u+px)+texture(t,u-px)+texture(t,u+vec2(px.x,-px.y))+texture(t,u+vec2(-px.x,px.y))))/12.;}',{t:v(null),px:v(new T.Vector2())});up.blending=T.CustomBlending;up.blendSrc=T.OneFactor;up.blendDst=T.OneFactor;
const ray=sm(`uniform sampler2D t,dT;uniform vec2 sun;uniform float asp;void main(){vec2 d=(sun-u);float g=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));float s=0.;for(int i=0;i<24;i++){float k=(float(i)+g)/24.;vec2 q=u+d*k*.92;vec2 e=(q-sun)*vec2(asp,1.);float m=step(.99999,texture(dT,q).r)*exp(-dot(e,e)*7.);s+=m*(1.-k*.35);}o=vec4(vec3(s/24.),1.);}`,{t:v(null),dT:ao.uniforms.dT,sun:v(new T.Vector2()),asp:v(1)});
const fin=sm(`uniform sampler2D t,aT,bT,rT;uniform vec2 px;uniform float kA,kB,kS,time;uniform vec3 kR;
vec3 S(vec2 q){return max(texture(t,q).rgb,0.);}float Y(vec3 c){float l=dot(c,vec3(.25,.6,.15));return l/(1.+l);}
void main(){vec3 c=S(u);if(!(c.r+c.g+c.b>=0.))c=vec3(0.);
 if(kS>0.){float m=Y(c),a=(Y(S(u+vec2(px.x,0.)))+Y(S(u-vec2(px.x,0.)))+Y(S(u+vec2(0.,px.y)))+Y(S(u-vec2(0.,px.y))))*.25;c*=clamp(1.+kS*(m-a)/max(m,.06),.8,1.22);}
 if(kA>0.){float a=texture(aT,u).r,l=dot(c,vec3(.3,.6,.1));c*=mix(1.,a,kA*(1.-.55*smoothstep(.5,3.,l)))*mix(vec3(1.),vec3(1.03,1.,.97),1.-a);}
 if(kB>0.)c+=texture(bT,u).rgb*kB;if(kR.r>0.)c+=texture(rT,u).r*kR;
 vec2 q=u-.5;c*=1.-dot(q,q)*.42;float l=dot(c,vec3(.25,.65,.10));c=max(vec3(0.),mix(vec3(l),c,1.05));c*=1.+.10*smoothstep(0.,.5,l)-.05;
 o=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 o.rgb+=(fract(52.9829189*fract(dot(gl_FragCoord.xy+time*61.,vec2(.06711056,.00583715))))-.5)/200.;}`.replace(/#include <tonemapping_fragment>/,'#ifdef TONE_MAPPING\n o.rgb=toneMapping(o.rgb);\n#endif').replace(/#include <colorspace_fragment>/,'o=linearToOutputTexel(o);'),{t:v(null),aT:v(null),bT:v(null),rT:v(null),px:v(new T.Vector2()),kA:v(0),kB:v(0),kS:v(0),kR:v(new T.Vector3()),time:U.time});fin.toneMapped=true;
const MIP=5;let R=null,w=0,h=0,cfg=null,ok=true;const s=new T.Vector3(),z=new T.Vector2();
const rt=(w,h,o={})=>new T.WebGLRenderTarget(Math.max(1,w|0),Math.max(1,h|0),{type:T.HalfFloatType,depthBuffer:false,minFilter:T.LinearFilter,magFilter:T.LinearFilter,...o});
const free=()=>{if(R){for(const x of[R.main,R.a,R.b,R.ray,...R.m])x?.dispose();R.main.depthTexture?.dispose();R=null}};
const pass=(r,m,to)=>{quad.material=m;r.setRenderTarget(to);r.render(sc,cam)};
export const Post={on:()=>!!cfg&&ok,
 set(r,c){cfg=c;free();if(c){const g=r.getContext();ok=!!(g.getExtension('EXT_color_buffer_float')||g.getExtension('EXT_color_buffer_half_float'))}},
 render(r,scene,view){if(!cfg||!ok||r.xr.isPresenting){r.setRenderTarget(null);r.render(scene,view);return}
  r.getDrawingBufferSize(z);if(!R||w!==z.x||h!==z.y){free();w=z.x;h=z.y;const dt=new T.DepthTexture(w,h,T.UnsignedIntType);R={main:rt(w,h,{depthBuffer:true,depthTexture:dt,samples:cfg.msaa}),m:[]};if(cfg.ao){const k=cfg.aoS||2;R.a=rt(w/k,h/k,{type:T.UnsignedByteType});R.b=rt(w/k,h/k,{type:T.UnsignedByteType})}if(cfg.ray)R.ray=rt(w/4,h/4,{type:T.UnsignedByteType});for(let i=0;i<MIP;i++)R.m.push(rt(w>>i+1,h>>i+1))}
  r.setRenderTarget(R.main);r.clear();r.render(scene,view);const ac=r.autoClear;r.autoClear=false;
  const D=ao.uniforms;D.dT.value=R.main.depthTexture;D.nf.value.set(view.near,view.far);const e=view.projectionMatrix.elements;D.pr.value.set(1/e[0],1/e[5]);
  const F=fin.uniforms;F.t.value=R.main.texture;F.px.value.set(1/w,1/h);F.kS.value=cfg.sharp||0;F.kA.value=0;
  if(cfg.ao){D.px.value.set(1/R.a.width,1/R.a.height);pass(r,ao,R.a);blur.uniforms.t.value=R.a.texture;blur.uniforms.px.value.set(1/R.a.width,1/R.a.height);pass(r,blur,R.b);F.aT.value=R.b.texture;F.kA.value=cfg.ao}
  {const m=R.m;pre.uniforms.t.value=R.main.texture;pre.uniforms.px.value.set(1/w,1/h);pass(r,pre,m[0]);for(let i=1;i<MIP;i++){down.uniforms.t.value=m[i-1].texture;down.uniforms.px.value.set(.5/m[i].width,.5/m[i].height);pass(r,down,m[i])}for(let i=MIP-1;i>0;i--){up.uniforms.t.value=m[i].texture;up.uniforms.px.value.set(.5/m[i].width,.5/m[i].height);pass(r,up,m[i-1])}F.bT.value=m[0].texture;F.kB.value=cfg.bloom}
  F.kR.value.set(0,0,0);if(cfg.ray&&W.vis?.has('out')){s.copy(U.sunDir.value).multiplyScalar(300).add(view.getWorldPosition(new T.Vector3())).applyMatrix4(view.matrixWorldInverse);if(s.z<0){s.applyMatrix4(view.projectionMatrix);const a=Math.max(Math.abs(s.x),Math.abs(s.y)),k=Math.max(0,1-Math.max(0,a-1)/.7);if(k>0){ray.uniforms.sun.value.set(s.x*.5+.5,s.y*.5+.5);ray.uniforms.asp.value=w/h;pass(r,ray,R.ray);F.rT.value=R.ray.texture;const c=U.sunCol.value,g=cfg.ray*k*(1-.8*(W.rain||0));F.kR.value.set(c.r*g,c.g*g,c.b*g)}}}
  r.setRenderTarget(null);pass(r,fin,null);r.autoClear=ac}};
// niveles: bajo, medio, alto, ultra
export const LEVELS=t=>[{dpr:t?1.25:1,grass:t?20:26,lod:.75,post:null},{dpr:t?1.75:1.25,grass:t?30:38,lod:t?.9:1,post:{msaa:t?2:4,bloom:.16,ray:.08,sharp:.25}},{dpr:t?2:1.75,grass:t?40:52,lod:1.15,post:{msaa:4,ao:.85,bloom:.17,ray:.09,sharp:.35}},{dpr:t?2.5:2,grass:72,lod:1.7,post:{msaa:4,ao:.9,aoS:t?2:1.5,bloom:.18,ray:.10,sharp:.35}}];
export const NAMES=['Bajo','Medio','Alto','Ultra'];
