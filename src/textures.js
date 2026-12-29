// Texturas PBR procedurales generadas en GPU: albedo+rugosidad y normal+cavidad+metal, 20 capas.
import * as T from 'three';
const N=32;
const FS=`precision highp float;varying vec2 vUv;uniform float K,S;uniform int pass;
float h1(vec2 p){p=mod(p,512.);vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 h2(vec2 p){return vec2(h1(p),h1(p+71.3));}
float vn(vec2 p,float w){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return mix(mix(h1(mod(i,w)),h1(mod(i+vec2(1,0),w)),f.x),mix(h1(mod(i+vec2(0,1),w)),h1(mod(i+vec2(1,1),w)),f.x),f.y);}
float fb(vec2 u,float w){float a=.5,s=0.;for(int i=0;i<6;i++){s+=a*vn(u*w+float(i)*0.,w);w*=2.;a*=.5;}return s;}
vec3 vor(vec2 u,float w){vec2 p=u*w,i=floor(p),f=p-i;float a=9.,b=9.,id=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),c=mod(i+g,w);vec2 r=g+.15+.7*h2(c+3.)-f;float d=dot(r,r);if(d<a){b=a;a=d;id=h1(c+9.);}else if(d<b)b=d;}return vec3(sqrt(a),sqrt(b),id);}
// bloques: devuelve altura borde, id
vec3 brick(vec2 u,float nx,float ny,float gap,float var){float r=floor(u.y*ny);float off=mod(r,2.)*.5+var*(h1(vec2(r,5.))-.5);float x=u.x*nx+off;float c=mod(floor(x),nx);vec2 f=vec2(fract(x)/nx,fract(u.y*ny)/ny);vec2 e=min(f,vec2(1./nx,1./ny)-f);return vec3(smoothstep(0.,gap,min(e.x,e.y)),h1(vec2(c,r)+20.),min(e.x,e.y));}
// alb, h, rough, metal
void mat_(vec2 u,out vec3 a,out float h,out float r,out float m){a=vec3(.6);h=.5;r=.7;m=0.;float n=fb(u,4.),f=fb(u+.37,16.),g=fb(u+.11,48.);
if(K<.5){vec3 b=brick(u,3.,5.,.014,.3);float w=fb(u+b.y,8.);h=b.x*.7+w*.22*b.x+g*.12;a=mix(vec3(.80,.74,.64),vec3(.69,.66,.62),b.y);a*=.72+.42*w+.16*(g-.5);a=mix(vec3(.40,.37,.33)*(.7+.5*f),a,b.x);a=mix(a,a*vec3(.72,.76,.66),smoothstep(.52,.75,n));r=.78-.12*b.x+.1*f;}
else if(K<1.5){float pl=floor(u.x*6.);float x=fract(u.x*6.);float e=min(x,1.-x);float o=h1(vec2(pl,2.));float gr=fb(vec2(u.x*3.+o,u.y*.25+o),32.);float ring=sin((u.x*40.+fb(vec2(u.x,u.y*.5)+o,6.)*9.)*6.283)*.5+.5;h=smoothstep(0.,.05,e)*.75+gr*.22;a=mix(vec3(.31,.205,.13),vec3(.53,.375,.24),gr*.75+ring*.3);a*=.75+.45*o;a*=mix(.3,1.,smoothstep(0.,.06,e));r=.42+.3*gr;}
else if(K<2.5){vec2 q=fract(u*2.)-.5;vec2 aq=abs(q);float d=max(aq.x,aq.y);float s8=min(max(aq.x,aq.y),(aq.x+aq.y)*.7071);float ang=atan(q.y,q.x);float star=length(q)*(1.+.28*cos(ang*8.));float line=min(abs(star-.30),min(abs(star-.44),abs(d-.495)));float ve=fb(u*1.+.2,6.);float v=pow(1.-abs(ve*2.-1.),6.);vec3 cr=mix(vec3(.80,.76,.68),vec3(.62,.58,.53),v),bl=mix(vec3(.09,.17,.24),vec3(.24,.36,.42),v),tr=mix(vec3(.44,.25,.17),vec3(.62,.42,.30),v);a=star<.30?bl:star<.44?cr:tr;if(d>.44&&star>.44)a=bl;float ln=smoothstep(.004,.010,line);a=mix(vec3(.72,.55,.26),a,ln);m=1.-ln;h=.6+.12*ln;r=mix(.32,.16+.16*f,ln);float gj=smoothstep(.0,.006,min(min(fract(u.x),1.-fract(u.x)),min(fract(u.y),1.-fract(u.y))));a*=mix(.5,1.,gj);h*=gj;}
else if(K<3.5){h=.5+.25*n+.2*f+.1*g;a=vec3(.74,.68,.58)*(.82+.3*n);r=.85;float cr=vor(u+.06*fb(u,8.),5.).y-vor(u+.06*fb(u,8.),5.).x;a*=mix(.86,1.,smoothstep(0.,.03,cr));}
else if(K<4.5){float ro=floor(u.y*8.);vec2 q=vec2(u.x*8.+mod(ro,2.)*.5,u.y*8.);vec2 fq=fract(q);float o=h1(mod(floor(q),8.));float c=length(vec2(fq.x-.5,(1.-fq.y)*.9-.1));float ed=1.-smoothstep(.42,.58,c)*step(fq.y,.55);float w=fb(u,5.);h=ed*.4+(1.-fq.y)*.45+.1*f;a=mix(vec3(.20,.46,.42),vec3(.42,.62,.54),w*1.2*o+.2*f);a=mix(a,vec3(.34,.27,.19),.45*smoothstep(.6,.85,fb(u+.5,6.)+.2*o-.05));a*=.55+.45*ed;r=.55+.2*f;m=.35;}
else if(K<5.5){float sc=fb(vec2(u.x*.5,u.y*8.),16.);h=.5+.08*f;a=mix(vec3(.80,.60,.28),vec3(.62,.42,.18),n);a=mix(a,vec3(.25,.17,.09),smoothstep(.6,.85,f)*.7);r=.26+.25*n+.12*sc;m=1.;}
else if(K<6.5){vec3 v=vor(u,40.);h=.5+.35*smoothstep(0.,.3,v.y-v.x)+.1*n;a=vec3(.72)*(.75+.4*n)*(.8+.2*smoothstep(0.,.3,v.y-v.x));r=.5+.15*f;}
else if(K<7.5){vec3 v=vor(u,7.);float e=v.y-v.x;h=smoothstep(0.,.35,e)*.8+.12*f;a=mix(vec3(.46,.42,.38),vec3(.62,.57,.50),v.z)*(.75+.4*f);a=mix(vec3(.20,.18,.14)*(.7+.6*g),a,smoothstep(.04,.2,e));r=.6+.25*(1.-smoothstep(0.,.3,e));}
else if(K<8.5){float bl=fb(vec2(u.x*4.,u.y),32.);h=.3*n+.4*g+.3*bl;a=mix(vec3(.17,.25,.11),vec3(.36,.42,.18),bl*.6+n*.5)*(.55+.8*g);r=.9;}
else if(K<9.5){float s=fb(vec2(u.x+.1*n,u.y*3.),4.);vec3 v=vor(u+.08*n,6.);h=.5*s+.3*smoothstep(0.,.3,v.y-v.x)+.25*f;a=mix(vec3(.40,.38,.37),vec3(.60,.55,.49),s)*(.6+.6*f);a=mix(a,vec3(.26,.32,.16),smoothstep(.55,.7,n)*.7);r=.85;}
else if(K<10.5){float s=fb(vec2(u.x*4.,u.y),8.);float rr=abs(sin((u.x*8.+s*2.2)*6.283));h=rr*.6+.3*f;a=mix(vec3(.14,.10,.08),vec3(.40,.31,.24),rr*.7+f*.4);a=mix(a,vec3(.24,.31,.14),smoothstep(.55,.7,n)*.6);r=.9;}
else if(K<11.5){a=vec3(.30,.42,.16);h=.0;r=0.;for(int i=0;i<120;i++){float fi=float(i);vec2 c=.5+.40*(h2(vec2(fi,4.))*2.-1.)*vec2(1.,1.);if(length(c-.5)>.42)continue;float an=h1(vec2(fi,8.))*6.283;vec2 q=u-c;q=mat2(cos(an),sin(an),-sin(an),cos(an))*q;float L=.052;float w=.021*(1.-pow(abs(q.x/L),2.));if(abs(q.x)<L&&abs(q.y)<w){r=1.;float ve=smoothstep(.0,.004,abs(q.y));a=mix(vec3(.42,.52,.22),mix(vec3(.16,.27,.09),vec3(.40,.50,.18),h1(vec2(fi,1.))),ve)*(.7+.5*h1(vec2(fi,6.)));h=.4+.5*(1.-abs(q.y)/w);}}}
else if(K<12.5){vec2 q=u*96.;float wv=.5+.5*sin(q.x*6.283)*sin(q.y*6.283);h=.4+.3*wv+.15*f;vec2 p=abs(fract(u*4.)-.5);float mo=smoothstep(.02,.0,abs(p.x+p.y-.36))+smoothstep(.02,.0,abs(length(p)-.16));a=vec3(.72)*(.7+.3*wv)*(.85+.3*n);a=mix(a,a*1.35,clamp(mo,0.,1.));r=.92;}
else if(K<13.5){float ro=floor(u.y*10.);float x=u.x*8.+mod(ro,2.)*.5+.2*h1(vec2(ro,1.));float o=h1(vec2(mod(floor(x),8.),ro));float e=min(fract(x),1.-fract(x));float y=fract(u.y*10.);h=(1.-y)*.6*smoothstep(0.,.06,e)+.15*o+.15*f;a=mix(vec3(.26,.27,.33),vec3(.42,.38,.40),o)*(.6+.6*f)*smoothstep(-.05,.08,e);a*=.6+.4*smoothstep(1.,.85,y);r=.6+.2*f;}
else if(K<14.5){vec3 v=vor(u,14.);h=.5+.2*v.x+.1*f;a=vec3(.20,.20,.22)*(.7+.6*n);a=mix(a,vec3(.33,.19,.11),smoothstep(.6,.8,f)*.6);r=.5+.2*n;m=.8;}
else if(K<15.5){h=.5+.05*g;a=vec3(.93)*(.93+.1*f);r=.55;}
else if(K<16.5){h=.5;a=vec3(.95);r=.4;}
else if(K<17.5){vec2 q=u*vec2(4.,4.);vec2 i=floor(q),f2=fract(q)-.5;float d=abs(f2.x)+abs(f2.y);float dd=min(abs(d-.5),abs(length(f2)-.22));float ld=smoothstep(.02,.045,dd);float id=length(f2)<.22?h1(i+3.):h1(mod(floor(q+vec2(f2.x>0.?.5:0.,f2.y>0.?.5:0.)),4.)+31.)+.0;vec3 c=length(f2)<.22?mix(vec3(1.,.70,.28),vec3(1.,.45,.25),h1(i+4.)):d<.5?mix(vec3(.18,.50,.62),vec3(.35,.72,.66),h1(i+5.)):mix(vec3(.93,.84,.62),vec3(.62,.72,.80),id);a=c*(.7+.5*fb(u,12.))*mix(.05,1.,ld);h=.4+.3*(1.-ld)+.1*n;r=mix(.6,.12,ld);}
else if(K<18.5){float li=fract(u.y*16.);float tx=step(.55,fract(u.y*16.))*step(.35,vn(vec2(u.x*64.,floor(u.y*16.)*3.),256.))*step(.08,fract(u.x*2.))*step(fract(u.x*2.),.92);h=.5+.1*f;a=vec3(.88,.80,.64)*(.8+.3*n);a=mix(a,vec3(.30,.20,.14),tx*.65);r=.9;}
else{vec3 b=brick(u,2.,4.,.03,.5);float w=fb(u+b.y,8.);h=b.x*.7+w*.3+g*.1;a=mix(vec3(.30,.32,.36),vec3(.40,.38,.40),b.y)*(.55+.7*w);a=mix(vec3(.10,.11,.12),a,b.x);a=mix(a,vec3(.16,.26,.20),smoothstep(.5,.68,n)*.7);r=.55+.3*f;}
}
void main(){vec2 u=vUv;vec3 a;float h,r,m;mat_(u,a,h,r,m);if(pass==0){gl_FragColor=vec4(clamp(a,0.,1.),r);return;}
float e=1./S;vec3 q;float x,y,z,w;float hx,hy;mat_(fract(u+vec2(e,0.)),q,hx,y,z);mat_(fract(u+vec2(0.,e)),q,hy,y,z);float k=K>10.5&&K<11.5?1.5:K>14.5&&K<16.5?1.:4.5;vec3 n=normalize(vec3((h-hx)*k*S/512.*1.8,(h-hy)*k*S/512.*1.8,1.));gl_FragColor=vec4(n.xy*.5+.5,clamp(.35+h,0.,1.),m);}`;
// Capas fotográficas (Poly Haven, CC0): a=color, n=normal+oclusión, r=rugosidad+metal
export const PHOTO=[0,1,2,3,4,5,7,8,9,10,11,13,14,19,20,21,22,23,24,25,26,27,28,29,30,31];
async function px(u,S){const b=await(await fetch(u)).blob();const im=await createImageBitmap(b,{premultiplyAlpha:'none',colorSpaceConversion:'none',resizeWidth:S,resizeHeight:S,resizeQuality:'high'});const c=new OffscreenCanvas(S,S),x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0);im.close();return x.getImageData(0,0,S,S).data}
async function photo(k,p,S){const[c,r]=await Promise.all([px(`assets/tex/${k}${p?'n':'a'}.webp`,S),px(`assets/tex/${k}r.webp`,S)]);const o=p?1:0;for(let i=0;i<c.length;i+=4)c[i+3]=r[i+o];return c}
export async function makeTextures(r,SA=512,SN=512,web=true,step=()=>{}){
 const cam=new T.OrthographicCamera(-1,1,1,-1,0,1),sc=new T.Scene();
 const mt=new T.ShaderMaterial({uniforms:{K:{value:0},S:{value:SA},pass:{value:0}},vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:FS,depthTest:false,toneMapped:false});
 sc.add(new T.Mesh(new T.PlaneGeometry(2,2),mt));const out=[];
 for(let p=0;p<2;p++){const S=p?SN:SA,rt=new T.WebGLRenderTarget(S,S,{depthBuffer:false});mt.uniforms.S.value=S;const data=new Uint8Array(S*S*4*N);const ph=web?await Promise.all(PHOTO.map(k=>photo(k,p,S).then(d=>{data.set(d,k*S*S*4);return k}).catch(()=>-1))):[];await step(p);for(let k=0;k<N;k++){if(ph.includes(k))continue;mt.uniforms.K.value=k;mt.uniforms.pass.value=p;r.setRenderTarget(rt);r.render(sc,cam);r.readRenderTargetPixels(rt,0,0,S,S,data.subarray(k*S*S*4,(k+1)*S*S*4))}rt.dispose();
  const t=new T.DataArrayTexture(data,S,S,N);t.format=T.RGBAFormat;t.type=T.UnsignedByteType;t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.anisotropy=p?4:8;t.needsUpdate=true;t.onUpdate=()=>{t.image.data=null;t.onUpdate=null};out.push(t);r.initTexture(t)}
 r.setRenderTarget(null);return out}
