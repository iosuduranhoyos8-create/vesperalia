// Constructor de geometría: todo el juego se modela aquí con un único formato de vértice.
import * as T from 'three';
import {TAU,PI} from './util.js';
// Capas del texture array
export const L={stone:0,wood:1,tile:2,plaster:3,patina:4,brass:5,leather:6,cobble:7,grass:8,rock:9,bark:10,leaf:11,fabric:12,slate:13,iron:14,skin:15,glow:16,glass:17,paper:18,crypt:19,brick:20,floor:21,polish:22,planks:23,blade:24,bronze:25,sand:26,ash:27,ramp:28,shing:29,leaves:30,bal:31};
const col=new T.Color();
export const rgb=h=>{col.set(h);col.convertLinearToSRGB();return[col.r,col.g,col.b]};
const cache=new Map();const C=h=>{if(Array.isArray(h))return h;let c=cache.get(h);if(!c)cache.set(h,c=rgb(h));return c};
const _v=new T.Vector3(),_n=new T.Vector3();
export class Geo{
 constructor(){this.p=[];this.n=[];this.u=[];this.c=[];this.b=[];this.i=[];this.M=new T.Matrix4();this.st=[];this.bone=0;this.sub=1.6;this.nm=new T.Matrix3();this.boned=false}
 push(x=0,y=0,z=0,ry=0,rx=0,rz=0,s=1){this.st.push(this.M.clone());const m=new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz,'YXZ'));if(s!==1)m.scale(Array.isArray(s)?new T.Vector3(...s):new T.Vector3(s,s,s));m.setPosition(x,y,z);this.M.multiply(m);this.nm.getNormalMatrix(this.M);return this}
 pop(){this.M=this.st.pop();this.nm.getNormalMatrix(this.M);return this}
 at(x,y,z,ry,f,rx=0,rz=0,s=1){this.push(x,y,z,ry,rx,rz,s);f(this);return this.pop()}
 get count(){return this.p.length/3}
 // v: si no se dan u,v se proyectan en el mundo (tangente = up×n)
 v(x,y,z,nx,ny,nz,o,u,w){
  _v.set(x,y,z).applyMatrix4(this.M);_n.set(nx,ny,nz).applyMatrix3(this.nm).normalize();
  const s=(o.s||1)*.5;
  if(u===undefined){let tx,tz;if(Math.abs(_n.y)>.75){u=_v.x*s;w=_v.z*s}else{const l=Math.hypot(_n.x,_n.z)||1;tx=_n.z/l;tz=-_n.x/l;u=(_v.x*tx+_v.z*tz)*s;w=_v.y*s/Math.max(.5,l)}if(o.ru){const q=u;u=w;w=q}}
  else{u*=s;w*=s}
  const i=this.p.length/3;this.p.push(_v.x,_v.y,_v.z);this.n.push(_n.x,_n.y,_n.z);this.u.push(u,w,o.m);
  const c=C(o.c||'#ffffff');this.c.push(c[0],c[1],c[2],o.e||0);this.b.push(this.bone);return i}
 tri(a,b,c){this.i.push(a,b,c)}
 // rejilla: origen o, bordes a,b; normal = a×b
 grid(o,a,b,opt,sub=opt.sub||this.sub){
  const la=Math.hypot(...a),lb=Math.hypot(...b);if(la<1e-4||lb<1e-4)return;const nu=Math.max(1,Math.round(la/sub)),nv=Math.max(1,Math.round(lb/sub));
  let nx=a[1]*b[2]-a[2]*b[1],ny=a[2]*b[0]-a[0]*b[2],nz=a[0]*b[1]-a[1]*b[0];const l=Math.hypot(nx,ny,nz);nx/=l;ny/=l;nz/=l;
  const s=this.count;for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const u=i/nu,v=j/nv;const uv=opt.uv;this.v(o[0]+a[0]*u+b[0]*v,o[1]+a[1]*u+b[1]*v,o[2]+a[2]*u+b[2]*v,nx,ny,nz,opt,uv?(uv[0]+(uv[2]-uv[0])*u)*2:undefined,uv?(uv[1]+(uv[3]-uv[1])*v)*2:undefined)}
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const q=s+j*(nu+1)+i;this.i.push(q,q+1,q+nu+2,q,q+nu+2,q+nu+1)}}
 quad(a,b,c,d,opt,sub){ // esquinas CCW; admite trapecios
  const e1=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],e2=[d[0]-a[0],d[1]-a[1],d[2]-a[2]];let nx=e1[1]*e2[2]-e1[2]*e2[1],ny=e1[2]*e2[0]-e1[0]*e2[2],nz=e1[0]*e2[1]-e1[1]*e2[0];let l=Math.hypot(nx,ny,nz);
  if(l<1e-7){const f=[c[0]-a[0],c[1]-a[1],c[2]-a[2]];nx=e1[1]*f[2]-e1[2]*f[1];ny=e1[2]*f[0]-e1[0]*f[2];nz=e1[0]*f[1]-e1[1]*f[0];l=Math.hypot(nx,ny,nz)||1}
  nx/=l;ny/=l;nz/=l;sub=sub||opt.sub||this.sub;const D=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2]);
  const nu=Math.max(1,Math.round(Math.max(D(a,b),D(c,d))/sub)),nv=Math.max(1,Math.round(Math.max(D(a,d),D(b,c))/sub)),s=this.count;
  for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const u=i/nu,v=j/nv,k=(1-u)*(1-v),m=u*(1-v),n=u*v,o=(1-u)*v,q=opt.uv;this.v(a[0]*k+b[0]*m+c[0]*n+d[0]*o,a[1]*k+b[1]*m+c[1]*n+d[1]*o,a[2]*k+b[2]*m+c[2]*n+d[2]*o,nx,ny,nz,opt,q?(q[0]+(q[2]-q[0])*u)*2:undefined,q?(q[1]+(q[3]-q[1])*v)*2:undefined)}
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const q=s+j*(nu+1)+i;this.i.push(q,q+1,q+nu+2,q,q+nu+2,q+nu+1)}}
 // caja centrada; faces: subconjunto de 'xXyYzZ' (minúscula = lado negativo)
 box(x,y,z,w,h,d,o,faces='xXyYzZ'){const a=x-w/2,b=x+w/2,c=y-h/2,e=y+h/2,f=z-d/2,g=z+d/2;
  if(faces.includes('Z'))this.grid([a,c,g],[w,0,0],[0,h,0],o);if(faces.includes('z'))this.grid([b,c,f],[-w,0,0],[0,h,0],o);
  if(faces.includes('X'))this.grid([b,c,g],[0,0,-d],[0,h,0],o);if(faces.includes('x'))this.grid([a,c,f],[0,0,d],[0,h,0],o);
  if(faces.includes('Y'))this.grid([a,e,g],[w,0,0],[0,0,-d],o);if(faces.includes('y'))this.grid([a,c,f],[w,0,0],[0,0,d],o);return this}
 // caja con aristas biseladas (muebles)
 bev(x,y,z,w,h,d,o,r=.02){r=Math.min(r,w*.3,h*.3,d*.3);const X=w/2,Y=h/2,Z=d/2;this.push(x,y,z);
  this.grid([-X+r,-Y+r,Z],[w-2*r,0,0],[0,h-2*r,0],o);this.grid([X-r,-Y+r,-Z],[-w+2*r,0,0],[0,h-2*r,0],o);this.grid([X,-Y+r,Z-r],[0,0,-d+2*r],[0,h-2*r,0],o);this.grid([-X,-Y+r,-Z+r],[0,0,d-2*r],[0,h-2*r,0],o);this.grid([-X+r,Y,Z-r],[w-2*r,0,0],[0,0,-d+2*r],o);this.grid([-X+r,-Y,-Z+r],[w-2*r,0,0],[0,0,d-2*r],o);
  const q=(a,b,c,e)=>this.quad(a,b,c,e,o,9);
  for(const s of[1,-1]){q([-s*(X-r),Y-r,s*Z],[s*(X-r),Y-r,s*Z],[s*(X-r),Y,s*(Z-r)],[-s*(X-r),Y,s*(Z-r)]);q([s*(X-r),-Y+r,s*Z],[-s*(X-r),-Y+r,s*Z],[-s*(X-r),-Y,s*(Z-r)],[s*(X-r),-Y,s*(Z-r)]);
   q([s*X,Y-r,s*(Z-r)],[s*X,Y-r,-s*(Z-r)],[s*(X-r),Y,-s*(Z-r)],[s*(X-r),Y,s*(Z-r)]);q([s*X,-Y+r,-s*(Z-r)],[s*X,-Y+r,s*(Z-r)],[s*(X-r),-Y,s*(Z-r)],[s*(X-r),-Y,-s*(Z-r)]);
   q([s*(X-r),-Y+r,s*Z],[s*X,-Y+r,s*(Z-r)],[s*X,Y-r,s*(Z-r)],[s*(X-r),Y-r,s*Z]);q([s*X,-Y+r,-s*(Z-r)],[s*(X-r),-Y+r,-s*Z],[s*(X-r),Y-r,-s*Z],[s*X,Y-r,-s*(Z-r)])}
  return this.pop()}
 // torno: perfil [[r,y],...] de abajo arriba; normales suaves con quiebres automáticos
 lathe(prof,seg,o,a0=0,a1=TAU,inside=false){const n=prof.length,full=Math.abs(a1-a0-TAU)<1e-4;let len=0;const sgn=inside?-1:1;
  for(let k=0;k<n-1;k++){const[r0,y0]=prof[k],[r1,y1]=prof[k+1],dr=r1-r0,dy=y1-y0,l=Math.hypot(dr,dy);if(l<1e-6)continue;
   const nn=(i)=>{if(i<0||i>=n-1)return null;const d=[prof[i+1][0]-prof[i][0],prof[i+1][1]-prof[i][1]],q=Math.hypot(...d)||1;return[d[1]/q,-d[0]/q]};
   const me=nn(k),pv=nn(k-1),nx=nn(k+1);const av=(a,b)=>{if(!b||a[0]*b[0]+a[1]*b[1]<.6)return a;const x=a[0]+b[0],y=a[1]+b[1],q=Math.hypot(x,y);return[x/q,y/q]};const na=av(me,pv),nb=av(me,nx);
   const ref=Math.max(r0,r1),tiles=Math.max(1,Math.round(ref*(a1-a0)*(o.s||1)*.5))*2/(o.s||1),s=this.count;const div=Math.max(1,Math.round(l/(o.sub||this.sub)));
   for(let j=0;j<=div;j++){const t=j/div,r=r0+dr*t,y=y0+dy*t,N=[na[0]+(nb[0]-na[0])*t,na[1]+(nb[1]-na[1])*t];for(let i=0;i<=seg;i++){const f=i/seg,a=a0+(a1-a0)*f,c=Math.cos(a),z=Math.sin(a);this.v(r*c,y,r*z,N[0]*c*sgn,N[1]*sgn,N[0]*z*sgn,o,-f*tiles,len+l*t)}}
   for(let j=0;j<div;j++)for(let i=0;i<seg;i++){const q=s+j*(seg+1)+i,w=q+seg+1;if(inside)this.i.push(q,q+1,w+1,q,w+1,w);else this.i.push(q,w+1,q+1,q,w,w+1)}
   len+=l}return this}
 cyl(x,y,z,r0,r1,h,seg,o,caps=3){this.push(x,y,z);this.lathe([[r0,0],[r1,h]],seg,o);if(caps&2)this.disc(0,h,0,r1,seg,o);if(caps&1)this.disc(0,0,0,r0,seg,o,true);return this.pop()}
 disc(x,y,z,r,seg,o,down=false,r0=0,a0=0){const s=this.count,ny=down?-1:1;const rings=Math.max(1,Math.round((r-r0)/(o.sub||this.sub)));
  for(let j=0;j<=rings;j++)for(let i=0;i<=seg;i++){const a=a0+i/seg*TAU,q=r0+(r-r0)*j/rings;this.v(x+Math.cos(a)*q,y,z+Math.sin(a)*q,0,ny,0,o)}
  for(let j=0;j<rings;j++)for(let i=0;i<seg;i++){const q=s+j*(seg+1)+i,w=q+seg+1;if(!down)this.i.push(q,q+1,w+1,q,w+1,w);else this.i.push(q,w+1,q+1,q,w,w+1)}return this}
 sph(x,y,z,r,o,seg=12,rings=8,sx=1,sy=1,sz=1,a=0,b=PI){this.push(x,y,z,0,0,0,[r*sx,r*sy,r*sz]);const s=this.count;
  for(let j=0;j<=rings;j++){const p=PI-(a+(b-a)*(1-j/rings)),y=-Math.cos(PI-p),q=Math.sin(p);for(let i=0;i<=seg;i++){const t=i/seg*TAU;const X=q*Math.cos(t),Z=q*Math.sin(t);this.v(X,-y,Z,X,-y,Z,o,-i/seg*Math.max(1,Math.round(r*3))*2,j/rings*r*3)}}
  for(let j=0;j<rings;j++)for(let i=0;i<seg;i++){const q=s+j*(seg+1)+i,w=q+seg+1;this.i.push(q,w+1,q+1,q,w,w+1)}return this.pop()}
 torus(x,y,z,R,r,seg,ts,o,a0=0,a1=TAU){this.push(x,y,z);const s=this.count;for(let i=0;i<=seg;i++){const a=a0+(a1-a0)*i/seg,c=Math.cos(a),d=Math.sin(a);for(let j=0;j<=ts;j++){const b=j/ts*TAU,e=Math.cos(b),f=Math.sin(b);this.v(c*(R+r*e),r*f,d*(R+r*e),c*e,f,d*e,o,i/seg*R*6,j/ts*r*6)}}
  for(let i=0;i<seg;i++)for(let j=0;j<ts;j++){const q=s+i*(ts+1)+j,w=q+ts+1;this.i.push(q,q+1,w+1,q,w+1,w)}return this.pop()}
 // tubo entre puntos
 tube(pts,r,seg,o){const s=this.count,n=pts.length,V=(a)=>new T.Vector3(...a);let ref=new T.Vector3(.3,1,.2);let len=0;for(let k=0;k<n;k++){const p=V(pts[k]),d=V(pts[Math.min(n-1,k+1)]).sub(V(pts[Math.max(0,k-1)])).normalize();const a=new T.Vector3().crossVectors(ref,d);if(a.lengthSq()<.01)a.set(1,0,0).cross(d);a.normalize();const b=new T.Vector3().crossVectors(d,a);const R=Array.isArray(r)?r[k]:r;if(k)len+=p.distanceTo(V(pts[k-1]));
   for(let i=0;i<=seg;i++){const t=i/seg*TAU,c=Math.cos(t),e=Math.sin(t);const nx=a.x*c+b.x*e,ny=a.y*c+b.y*e,nz=a.z*c+b.z*e;this.v(p.x+nx*R,p.y+ny*R,p.z+nz*R,nx,ny,nz,o,i/seg*2,len)}}
  for(let k=0;k<n-1;k++)for(let i=0;i<seg;i++){const q=s+k*(seg+1)+i,w=q+seg+1;this.i.push(q,q+1,w+1,q,w+1,w)}return this}
 // muro A→B mirando a la izquierda (up×dir). openings: {x,w,y,h,arch,fill}
 wall(A,B,y0,h,ops,o,depth=.45,jo){const dx=B[0]-A[0],dz=B[1]-A[1],len=Math.hypot(dx,dz),ry=Math.atan2(-dz,dx);jo=jo||o;
  this.push(A[0],y0,A[1],ry+PI);// local: x hacia -dir, normal +z = up×dir
  const X=x=>-x;const F=(x0,x1,ya,yb)=>{if(x1-x0>1e-3&&yb-ya>1e-3)this.grid([X(x1),ya,0],[x1-x0,0,0],[0,yb-ya,0],o)};
  ops=[...(ops||[])].sort((a,b)=>a.x-b.x);let cur=0;
  for(const p of ops){const a=p.x-p.w/2,b=p.x+p.w/2,y=p.y||0;F(cur,a,0,h);cur=b;if(y>0)F(a,b,0,y);const n=p.arch?(p.n||10):Math.max(1,Math.round(p.w/this.sub));const R=p.w/2,sp=p.pt?p.h-p.w*.866:p.arch?p.h-R*(p.rise||1):p.h;const top=t=>p.pt?y+sp+p.w*Math.sqrt(Math.max(0,1-((1+Math.abs(2*t-1))/2)**2)):p.arch?y+sp+Math.sqrt(Math.max(0,1-(2*t-1)**2))*R*(p.rise||1):y+p.h;
   const tt=k=>p.arch?.5-.5*Math.cos(k/n*PI):k/n;
   for(let k=0;k<n;k++){const t0=tt(k),t1=tt(k+1),xa=a+p.w*t0,xb=a+p.w*t1,ya=top(t0),yb=top(t1);if(h-Math.max(ya,yb)>1e-3||1)this.quad([X(xb),yb,0],[X(xa),ya,0],[X(xa),h,0],[X(xb),h,0],o);
    if(depth)this.quad([X(xb),yb,-depth],[X(xa),ya,-depth],[X(xa),ya,0],[X(xb),yb,0],jo);
    if(p.fill){const u=p.fuv||1;this.quad([X(xb),y,-depth*(p.fd||.7)],[X(xa),y,-depth*(p.fd||.7)],[X(xa),ya,-depth*(p.fd||.7)],[X(xb),yb,-depth*(p.fd||.7)],p.fill,1)}}
   if(depth){this.grid([X(a),y,-depth],[0,0,depth],[0,sp,0],jo);this.grid([X(b),y,0],[0,0,-depth],[0,sp,0],jo);if(y>0)this.grid([X(b),y,0],[p.w,0,0],[0,0,-depth],jo)}
   if(p.trim){const t=p.trim,w=.16,q=.09;const pts=[];pts.push([X(a),y],[X(a),y+sp]);if(p.arch)for(let k=1;k<10;k++){const f=tt(k*n/10);pts.push([X(a+p.w*f),top(f)])}pts.push([X(b),y+sp],[X(b),y]);
    for(let k=0;k<pts.length-1;k++){const[P,Q]=[pts[k],pts[k+1]];const cx=X(p.x),cy=y+sp;const out=(r,j)=>{if(p.arch&&j>0&&j<pts.length-1||p.arch&&r[1]>=cy-1e-4){let ex=r[0]-cx,ey=r[1]-cy;const l=Math.hypot(ex,ey)||1;return[r[0]+ex/l*w,r[1]+ey/l*w]}return[r[0]+(r[0]>cx?w:-w),r[1]+(!p.arch&&j>0&&j<pts.length-1?w:0)]};const O=out(P,k),S=out(Q,k+1);
     this.quad([Q[0],Q[1],q],[P[0],P[1],q],[O[0],O[1],q],[S[0],S[1],q],t,1);this.quad([S[0],S[1],q],[O[0],O[1],q],[O[0],O[1],0],[S[0],S[1],0],t,1);this.quad([Q[0],Q[1],0],[P[0],P[1],0],[P[0],P[1],q],[Q[0],Q[1],q],t,1)}}
  }F(cur,len,0,h);return this.pop()}
 // moldura corrida: perfil extruido a lo largo de A→B, hacia el interior
 strip(A,B,y,h,d,o){const dx=B[0]-A[0],dz=B[1]-A[1],len=Math.hypot(dx,dz),ry=Math.atan2(-dz,dx);this.push(A[0],y,A[1],ry+PI);this.grid([-len,0,d],[len,0,0],[0,h,0],o,3);this.grid([-len,h,d],[len,0,0],[0,0,-d],o,3);this.grid([-len,0,0],[len,0,0],[0,0,d],o,3);return this.pop()}
 // paño de cruz con hojas (para follaje/hierba)
 card(x,y,z,w,h,ry,rx,o,n){this.push(x,y,z,ry,rx);const s=this.count;const f=(a,b,u,v)=>{const i=this.v(a,b,0,0,0,1,o,u*2,v*2);if(n){this.n[i*3]=n[0];this.n[i*3+1]=n[1];this.n[i*3+2]=n[2]}};const y0=o.base?0:-h/2;f(-w/2,y0,.01,.01);f(w/2,y0,.99,.01);f(w/2,y0+h,.99,.99);f(-w/2,y0+h,.01,.99);this.i.push(s,s+1,s+2,s,s+2,s+3);return this.pop()}
 build(light){const g=new T.BufferGeometry();const n=this.count;g.setAttribute('position',new T.BufferAttribute(new Float32Array(this.p),3));
  const N=new Int8Array(n*4);for(let i=0;i<n;i++){N[i*4]=this.n[i*3]*127;N[i*4+1]=this.n[i*3+1]*127;N[i*4+2]=this.n[i*3+2]*127;N[i*4+3]=this.b[i]}
  g.setAttribute('normal',new T.BufferAttribute(N,4,true));g.setAttribute('uvw',new T.BufferAttribute(new Float32Array(this.u),3));
  const c=new Uint8Array(n*4);for(let i=0;i<n*4;i++)c[i]=Math.max(0,Math.min(255,(i%4==3?this.c[i]/8:this.c[i])*255));g.setAttribute('color',new T.BufferAttribute(c,4,true));
  if(this.boned)g.setAttribute('aBone',new T.BufferAttribute(new Float32Array(this.b),1));
  if(light){g.setAttribute('aLight',new T.BufferAttribute(light.rgb,4,true));g.setAttribute('aDir',new T.BufferAttribute(light.dir,4,true))}
  g.setIndex(n>65535?new T.BufferAttribute(new Uint32Array(this.i),1):new T.BufferAttribute(new Uint16Array(this.i),1));g.computeBoundingSphere();g.computeBoundingBox();return g}
}
