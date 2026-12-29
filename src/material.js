import * as T from 'three';
import {LSCALE} from './bake.js';
export const U={tA:{value:null},tN:{value:null},time:{value:0},sunDir:{value:new T.Vector3(-.80,.30,.52).normalize()},sunCol:{value:new T.Color(5.2,2.75,1.35)},skyUp:{value:new T.Color(.27,.36,.62)},skyDn:{value:new T.Color(.20,.14,.13)},shM:{value:new T.Matrix4()},shT:{value:null},shPx:{value:1/2048},
 wPos:{value:new T.Vector3()},wCol:{value:new T.Color(0,0,0)},fPos:{value:new T.Vector3()},fCol:{value:new T.Color(0,0,0)},fogC:{value:new T.Color(.33,.34,.46)},fogS:{value:new T.Color(.95,.55,.34)},fogD:{value:.0021},wet:{value:0},gain:{value:1}};
export const HQ={on:false};export const envs={};// nombre→cubetexture
const VS=`
in vec4 color;
#ifdef BAKED
in vec4 aLight,aDir;
#endif
#ifdef SKIN
in float aBone;uniform mat4 bones[NB];
#endif
uniform float time;
#ifdef DYN
uniform vec3 pRgb,pDir;
#endif
out vec3 vW,vN,vL,vD,vT;out vec3 vUv3;out vec4 vC;out float vAo;
void main(){
 vec3 p=position,n=normal;mat4 M=modelMatrix;
#ifdef SKIN
 mat4 b=bones[int(aBone+.5)];p=(b*vec4(p,1.)).xyz;n=mat3(b)*n;
#endif
#ifdef USE_INSTANCING
 M=M*instanceMatrix;
#endif
 vec4 w=M*vec4(p,1.);
#ifdef SWAY
 float k=SWAY*max(0.,p.y);float ph=dot(w.xz,vec2(.7,.9));w.xz+=k*vec2(sin(time*1.3+ph)+.5*sin(time*3.1+ph*2.3),cos(time*1.1+ph))*.6;
#endif
 vW=w.xyz;vN=normalize(mat3(M)*n);vec3 ln=normalize(n);vec3 t=abs(ln.y)>.75?vec3(1.,0.,0.):normalize(vec3(ln.z,0.,-ln.x)+1e-5);vT=mat3(M)*t;
 vUv3=uv3_;
#ifdef MODEL
 vC=vec4(1.,1.,1.,0.);
#else
 vC=color;
#endif
#ifdef USE_INSTANCING_COLOR
 vC.rgb*=instanceColor;
#endif
#ifdef BAKED
 vL=aLight.rgb*aLight.rgb*LS;vD=aDir.xyz;vAo=aLight.a;
#else
 #ifdef DYN
 vL=pRgb;vD=pDir;
 #else
 vL=vec3(.05);vD=vec3(0.,.1,0.);
 #endif
 vAo=1.;
#endif
 gl_Position=projectionMatrix*viewMatrix*w;
}`.replace('uv3_','uv');
const FVS=`
in vec4 aP,aN,aBI,aBW,m0,m1,m2;in vec2 aU;uniform mat4 bones[25];uniform vec3 pLo,pSp,face;uniform float ms;uniform vec3 pRgb,pDir;
out vec3 vW,vN,vL,vD,vT;out vec3 vUv3;out vec4 vC;out float vAo;
void main(){float mt=floor(aP.w*65535.+.5);vec3 p=pLo+aP.xyz*pSp+(m0.xyz*face.x+m1.xyz*face.y+m2.xyz*face.z)*ms;
 mat4 b=bones[int(aBI.x+.5)]*aBW.x+bones[int(aBI.y+.5)]*aBW.y+bones[int(aBI.z+.5)]*aBW.z+bones[int(aBI.w+.5)]*aBW.w;
 vec4 w=modelMatrix*(b*vec4(p,1.));vW=w.xyz;vN=normalize(mat3(modelMatrix)*(mat3(b)*aN.xyz));vT=vec3(1.,0.,0.);vUv3=vec3(aU,mt);vC=vec4(1.,1.,1.,0.);vL=pRgb;vD=pDir;vAo=mix(.6,1.,smoothstep(0.,1.1,p.y))*(mt>3.5?.45:1.);gl_Position=projectionMatrix*viewMatrix*w;}`;
const FS=`
precision highp float;precision highp sampler2DArray;precision highp sampler2DShadow;
in vec3 vW,vN,vL,vD,vT;in vec3 vUv3;in vec4 vC;in float vAo;
uniform sampler2DArray tA,tN;uniform samplerCube tE;uniform vec3 sunDir,sunCol,skyUp,skyDn,wPos,wCol,fPos,fCol,fogC,fogS;uniform float fogD,time,envI,wet,gain;
#ifdef BOX
uniform vec3 bMin,bMax;
#endif
#ifdef SUN
uniform mat4 shM;uniform highp sampler2DShadow shT;uniform float shPx;
float shadow(vec3 w,float nl){vec4 q=shM*vec4(w,1.);vec3 c=q.xyz*.5+.5;c.z-=.0006+.0012*(1.-nl);if(c.x<.01||c.y<.01||c.x>.99||c.y>.99||c.z>1.)return 1.;float r=0.;r+=texture(shT,c+vec3(-.6,-.4,0.)*shPx);r+=texture(shT,c+vec3(.6,-.6,0.)*shPx);r+=texture(shT,c+vec3(-.5,.7,0.)*shPx);r+=texture(shT,c+vec3(.5,.5,0.)*shPx);
#ifdef HQSH
for(int i=0;i<8;i++){float a=float(i)*2.39996+fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2832;r+=texture(shT,c+vec3(cos(a),sin(a),0.)*sqrt((float(i)+.6)/8.)*2.6*shPx);}return r/12.;
#endif
return r*.25;}
#endif
#ifdef MODEL
uniform sampler2D tC,tM;
#endif
#ifdef FOLK
uniform sampler2D tC;uniform vec4 glv;
#endif
out vec4 fragC;
#define gl_FragColor fragC
void main(){
 vec3 gN=normalize(vN);
#ifdef FOLK
 vec4 tx=texture(tC,vUv3.xy);float mt=vUv3.z,cv=1.;if(mt>.5&&mt<2.5){cv=tx.a*(1.+.05*length(cameraPosition-vW));if(cv<.3)discard;}else if(mt>2.5&&mt<3.5&&tx.a<.6)discard;
 if(!gl_FrontFacing)gN=-gN;vec3 N=gN,al3=tx.rgb;float me=0.,cav=1.,sk=mt<.5?1.:0.;float lu=dot(al3,vec3(.3,.6,.1));if(glv.a>0.){al3=mix(al3,glv.rgb*(.55+lu*.9),glv.a);sk*=1.-glv.a;}
 vec2 dl2=vec2(dFdx(lu),dFdy(lu));vec3 px=dFdx(vW),py=dFdy(vW);if(mt<2.5){vec3 r1=cross(py,gN),r2=cross(gN,px);float dt_=dot(px,r1);N=normalize(abs(dt_)*gN-sign(dt_)*(dl2.x*r1+dl2.y*r2)*(mt<.5?.004:mt<1.5?.010:.006));}
 float ro=mt<.5?.47:mt<1.5?.82:mt<2.5?.5:mt<3.5?.2:.3;
#elif defined(MODEL)
 vec4 tx=texture(tC,vUv3.xy);vec3 al3=tx.rgb,q4=texture(tM,vUv3.xy).rgb;float ro=clamp(q4.b,.08,1.),me=1.-tx.a,cav=1.;vec3 N;{vec3 px=dFdx(vW),py=dFdy(vW);vec2 ux=dFdx(vUv3.xy),uy=dFdy(vUv3.xy);vec3 a=cross(py,gN),b=cross(gN,px);vec3 T_=a*ux.x+b*uy.x,B_=a*ux.y+b*uy.y;float iv=inversesqrt(max(max(dot(T_,T_),dot(B_,B_)),1e-20));vec2 nx=q4.xy*2.-1.;N=normalize(T_*iv*nx.x+B_*iv*nx.y+gN*sqrt(max(.05,1.-dot(nx,nx))));}
#elif defined(CUT)
 vec4 al=texture(tA,vUv3);float cv=al.a*(1.+.012*min(60.,length(cameraPosition-vW)));if(cv<.35)discard;float ro=.8,me=0.;vec3 al3=al.rgb*al.rgb*vC.rgb;vec3 N=gN;float cav=1.;
#else
 #ifdef TERR
 vec2 q=vW.xz*.25;vec4 a0=texture(tA,vec3(q,8.))*vec4(.80,1.04,.66,1.),a1=texture(tA,vec3(q*1.6,7.)),a2=texture(tA,vec3(vW.xz*.12+vW.y*.09,9.));
 vec4 n0=texture(tN,vec3(q,8.)),n1=texture(tN,vec3(q*1.6,7.)),n2=texture(tN,vec3(vW.xz*.12+vW.y*.09,9.));
 vec3 wt=vec3(1.-min(1.,vC.r+vC.g),vC.r,vC.g)*(vec3(n0.b,n1.b*1.2,n2.b)+.05);wt=pow(wt,vec3(5.));wt/=wt.x+wt.y+wt.z+1e-5;
 vec4 al=a0*wt.x+a1*wt.y+a2*wt.z,nm=n0*wt.x+n1*wt.y+n2*wt.z;{float lf=clamp(vC.a*8.,0.,1.)*(1.-min(1.,wt.y));vec4 a3=texture(tA,vec3(q*1.1,30.)),n3=texture(tN,vec3(q*1.1,30.));lf=smoothstep(.25,.75,lf*.75+n3.b*lf*.6-.3*(1.-lf)*n0.b);al=mix(al,a3,lf);nm=mix(nm,n3,lf);}float mac=.7+.6*vC.b;vec3 al3=al.rgb*al.rgb*mac*vec3(.9+.3*vC.b,1.,.9);
 #else
 vec4 al=texture(tA,vUv3),nm=texture(tN,vUv3);vec3 al3=al.rgb*al.rgb*vC.rgb*vC.rgb;
 #endif
 float ro=al.a,me=nm.a,cav=nm.b;vec2 nx=nm.xy*2.-1.;vec3 T3=normalize(vT-gN*dot(vT,gN)),B3=cross(gN,T3);
 #ifdef SMOOTHN
 nx*=.35;
 #endif
 vec3 N=normalize(T3*nx.x+B3*nx.y+gN*max(.2,sqrt(max(0.,1.-dot(nx,nx)))));
 #ifdef SUN
 float w_=wet*smoothstep(.3,.9,gN.y);ro=mix(ro,.12,w_*.8);al3*=1.-.45*w_;
 #endif
#endif
 vec3 V=normalize(cameraPosition-vW);float nv=max(.05,dot(N,V));vec3 F0=mix(vec3(.045),al3,me),dif=al3*(1.-me);float ao=vAo*mix(1.,cav,.6);
 float a2_=max(.004,ro*ro*ro*ro);
 vec3 D=vD;float dl=length(D);D/=max(dl,1e-3);float gd=max(0.,dot(gN,D)),nd=max(0.,dot(N,D));
#ifdef DYN
 // luz ambiente con forma: clara hacia la fuente, oscura en la cara contraria
 float sd=dot(N,D);float dirf=mix(1.,.30+1.55*pow(clamp(sd*.5+.5,0.,1.),1.6),min(1.,dl*1.25+.25))*mix(.62,1.08,N.y*.5+.5)*mix(1.,cav,.5);
 #ifdef FOLK
 float eye_=step(2.5,mt)*step(mt,3.5);dif*=1.-.12*eye_;dirf*=.80*mix(.66,1.06,smoothstep(-.7,.6,N.y));dirf*=mix(1.,.55+.6*pow(nv,.6),.6);
 #endif
 vec3 c=dif*vL*dirf*vAo;
 #ifdef FOLK
 c+=sk*dif*vL*vec3(.34,.07,.03)*(1.-abs(sd))*dl;
 #endif
#else
 float dirf=mix(1.,clamp((nd+.25)/(gd+.25),0.,2.),dl);vec3 c=dif*vL*dirf;
#endif
#ifdef FOLK
 float ll0=dot(vL,vec3(.33));
#endif
#define SPEC(Lv,Lc) {vec3 H=normalize(V+Lv);float nh=max(0.,dot(N,H)),d=nh*nh*(a2_-1.)+1.;float vh=max(0.,dot(V,H));c+=Lc*(F0+(1.-F0)*pow(1.-vh,5.))*min(12.,a2_/(d*d)*.25/max(.1,mix(.4,1.,ro)));}
 {vec3 lc=vL*dl*.8;
#ifdef FOLK
 lc*=1.-.45*eye_;
#endif
 SPEC(D,lc)}
#ifdef SUN
 {float nl=dot(N,sunDir),g=max(0.,dot(gN,sunDir));
 #ifdef CUT
 float tr=(.45+.55*abs(nl))*mix(1.,.55,smoothstep(35.,140.,length(cameraPosition-vW)));float s=shadow(vW+sunDir*.4,.5);c+=dif*sunCol*tr*s*vC.r*.9;
 #else
 if(g>0.){float s=shadow(vW+gN*.12,g);vec3 lc=sunCol*max(0.,nl)*s;c+=dif*lc;
 #ifdef FOLK
 c+=sk*dif*sunCol*s*vec3(.22,.05,.02)*pow(1.-g,2.);
 #endif
 SPEC(sunDir,lc)}
 #endif
 float h=gN.y*.5+.5;c+=dif*mix(skyDn,skyUp,h)*ao;}
#endif
 {vec3 l=wPos-vW;float d2=dot(l,l);l*=inversesqrt(d2+1e-4);vec3 lc=wCol/(d2+3.2)*max(0.,dot(N,l)*.85+.15);c+=dif*lc;SPEC(l,lc)}
 {vec3 l=fPos-vW;float d2=dot(l,l);l*=inversesqrt(d2+1e-4);c+=dif*fCol/(d2+.4)*max(0.,dot(N,l)*.8+.2);}
 {vec3 R=reflect(-V,N);
#ifdef BOX
 vec3 f1=(bMax-vW)/R,f2=(bMin-vW)/R,fm=max(f1,f2);float t=min(min(fm.x,fm.y),fm.z);R=vW+R*max(t,0.)-(bMin+bMax)*.5;
#endif
#ifndef CUT
 vec3 F=F0+(max(vec3(1.-ro),F0)-F0)*pow(1.-nv,5.);vec3 e=textureLod(tE,R,ro*6.5).rgb;
#ifdef FOLK
 e*=min(1.,.25+ll0*1.2)*(1.-.45*eye_);
#endif
float ll=dot(vL,vec3(.33));c+=e*F*ao*envI;
#endif
 }
#ifdef TERR
#else
 float em=vC.a*8.*.55;
 #ifdef FLICK
 em*=.9+.1*sin(time*3.+vW.x);
 #endif
 c+=al3*em*(gl_FrontFacing?1.:1.);
#endif
 float dist=length(cameraPosition-vW);
#ifdef SUN
 float hf=exp(-max(0.,vW.y+4.)*.02);float fg=1.-exp(-dist*fogD*(.35+.9*hf));float sg=pow(max(0.,dot(-V,sunDir)),5.);c=mix(c,mix(fogC,fogS,sg*.8+.12),fg);
#else
 c=mix(c,vL*.10+vec3(.02,.022,.035),1.-exp(-dist*.006));
#endif
 fragC=vec4(c*gain,1.);
#ifdef FOLK
 if(mt>.5&&mt<2.5)fragC.a=clamp((cv-.42)/max(fwidth(cv),1e-3)+.5,0.,1.);
#elif defined(CUT)
 fragC.a=clamp((cv-.35)/max(fwidth(cv),1e-3)+.5,0.,1.);
#endif
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;
export function mat({baked=0,dyn=0,skin=0,sun=0,cut=0,terr=0,sway=0,box=null,env='out',envI=1,flick=0,smoothN=0,map=null,nmap=null}={}){
 const d={LS:LSCALE.toFixed(1)};if(baked)d.BAKED=1;if(dyn)d.DYN=1;if(skin){d.SKIN=1;d.NB=skin}if(sun)d.SUN=1;if(cut)d.CUT=1;if(terr)d.TERR=1;if(sway)d.SWAY=sway.toFixed(4);if(box)d.BOX=1;if(flick)d.FLICK=1;if(smoothN)d.SMOOTHN=1;
 if(map)d.MODEL=1;const u={};for(const k in U)u[k]=U[k];if(map){u.tC={value:map};u.tM={value:nmap}}u.tE={value:envs[env]||null};u.envI={value:envI};if(box){u.bMin={value:new T.Vector3(...box[0])};u.bMax={value:new T.Vector3(...box[1])}}
 if(dyn){u.pRgb={value:new T.Color(.3,.3,.3)};u.pDir={value:new T.Vector3(0,.5,0)}}if(skin)u.bones={value:Array.from({length:skin},()=>new T.Matrix4())};
 const m=new T.ShaderMaterial({glslVersion:T.GLSL3,defines:HQ.on?{...d,HQSH:1}:d,uniforms:u,vertexShader:VS.replace('in vec4 color;','in vec4 color;').replace('vUv3=uv;','vUv3=uvw;').replace('uniform float time;','in vec3 uvw;uniform float time;'),fragmentShader:FS,side:cut?T.DoubleSide:T.FrontSide});m.alphaToCoverage=!!cut;m.envName=env;return m}
export function folkMat({sun=0,env='out',map,lo,hi,ms}){const d={LS:LSCALE.toFixed(1),DYN:1,FOLK:1};if(sun)d.SUN=1;const u={};for(const k in U)u[k]=U[k];Object.assign(u,{tE:{value:envs[env]||null},envI:{value:.6},pRgb:{value:new T.Color(.3,.3,.3)},pDir:{value:new T.Vector3(0,.5,0)},tC:{value:map},pLo:{value:new T.Vector3(...lo)},pSp:{value:new T.Vector3(hi[0]-lo[0],hi[1]-lo[1],hi[2]-lo[2])},ms:{value:ms},glv:{value:new T.Vector4(0,0,0,0)},face:{value:new T.Vector3()},bones:{value:Array.from({length:25},()=>new T.Matrix4())}});
 const m=new T.ShaderMaterial({glslVersion:T.GLSL3,defines:HQ.on?{...d,HQSH:1}:d,uniforms:u,vertexShader:FVS,fragmentShader:FS,side:T.DoubleSide});m.alphaToCoverage=true;return m}
// luces halo: quads instanciados que miran a cámara
export function glowMesh(list,tex){const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3));g.setIndex([0,1,2,0,2,3]);const a=new Float32Array(list.length*4),b=new Float32Array(list.length*3);list.forEach((l,i)=>{a.set([l.x,l.y,l.z,l.s],i*4);b.set(l.c,i*3)});g.setAttribute('iP',new T.InstancedBufferAttribute(a,4));g.setAttribute('iC',new T.InstancedBufferAttribute(b,3));g.instanceCount=list.length;
 const m=new T.Mesh(g,glowMat);m.frustumCulled=false;m.renderOrder=5;return m}
export const glowMat=new T.ShaderMaterial({uniforms:{time:U.time},vertexShader:`attribute vec4 iP;attribute vec3 iC;varying vec2 q;varying vec3 vc;uniform float time;void main(){q=position.xy;float f=.86+.14*sin(time*7.+iP.x*13.+iP.z*7.)*sin(time*4.3+iP.x*5.);vc=iC*f;vec4 v=viewMatrix*modelMatrix*vec4(iP.xyz,1.);float d=-v.z;vc*=smoothstep(.15,1.2,d)*exp(-d*.012);v.xyz+=normalize(-v.xyz)*.12;v.xy+=q*iP.w*(1.+d*.012);gl_Position=projectionMatrix*v;}`,fragmentShader:`varying vec2 q;varying vec3 vc;void main(){float r=dot(q,q);if(r>1.)discard;float a=exp(-r*5.)*.55+exp(-r*42.)*1.2;a*=1.-r;gl_FragColor=vec4(vc*a,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`,transparent:true,depthWrite:false,blending:T.AdditiveBlending});
// haces volumétricos
export const shaftMat=new T.ShaderMaterial({uniforms:{time:U.time},vertexShader:`attribute vec3 col;varying vec2 u;varying vec3 w,c;varying float d;void main(){u=uv;c=col;w=position;vec4 v=modelViewMatrix*vec4(position,1.);d=-v.z;gl_Position=projectionMatrix*v;}`,fragmentShader:`varying vec2 u;varying vec3 w,c;varying float d;uniform float time;float h(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}float n(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
void main(){float e=smoothstep(0.,.35,u.x)*smoothstep(1.,.65,u.x)*smoothstep(0.,.12,u.y)*pow(1.-u.y,1.3);float k=.45+.8*n(w*.9+vec3(time*.08,-time*.05,0.));gl_FragColor=vec4(c*e*k*smoothstep(.4,3.,d),1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`,transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide});
