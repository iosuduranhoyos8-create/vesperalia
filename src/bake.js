// Horneado de iluminación por vértice: luces direccionales por vértice con sombras en vóxeles, AO y rebote aproximado.
import {clamp} from './util.js';
const RAYS=[];for(let i=0;i<12;i++){const a=i*2.399,y=1-(i+.5)/12*.95,r=Math.sqrt(1-y*y);RAYS.push([Math.cos(a)*r,y,Math.sin(a)*r])}
export const LSCALE=5;
export class Vox{constructor(g,cell,extra=[]){let a=[1e9,1e9,1e9],b=[-1e9,-1e9,-1e9];const p=g.p;for(let i=0;i<p.length;i++){const k=i%3;if(p[i]<a[k])a[k]=p[i];if(p[i]>b[k])b[k]=p[i]}
  this.a=a.map(x=>x-cell);let dim=b.map((x,k)=>Math.ceil((x-this.a[k])/cell)+2);while(dim[0]*dim[1]*dim[2]>6e6){cell*=1.3;dim=b.map((x,k)=>Math.ceil((x-this.a[k])/cell)+2)}
  this.c=cell;[this.X,this.Y,this.Z]=dim;this.d=new Uint8Array(this.X*this.Y*this.Z);for(const e of extra)for(let t=0;t<e.i.length;t+=3){const a=e.i[t]*3,b=e.i[t+1]*3,c=e.i[t+2]*3,q=e.p;this.put(q[a],q[a+1],q[a+2]);this.put((q[a]+q[b]+q[c])/3,(q[a+1]+q[b+1]+q[c+1])/3,(q[a+2]+q[b+2]+q[c+2])/3)}const I=g.i;
  for(let t=0;t<I.length;t+=3){const A=I[t]*3,B=I[t+1]*3,C=I[t+2]*3;if(g.c[I[t]*4+3]>0)continue;const e1=[p[B]-p[A],p[B+1]-p[A+1],p[B+2]-p[A+2]],e2=[p[C]-p[A],p[C+1]-p[A+1],p[C+2]-p[A+2]];
   const n1=Math.ceil(Math.hypot(...e1)/cell*1.4)+1,n2=Math.ceil(Math.hypot(...e2)/cell*1.4)+1;if(n1*n2>40000)continue;
   for(let i=0;i<=n1;i++)for(let j=0;j<=n2;j++){const u=i/n1,v=j/n2;if(u+v>1.001)break;this.set(p[A]+e1[0]*u+e2[0]*v,p[A+1]+e1[1]*u+e2[1]*v,p[A+2]+e1[2]*u+e2[2]*v)}}}
 set(x,y,z){const i=(x-this.a[0])/this.c|0,j=(y-this.a[1])/this.c|0,k=(z-this.a[2])/this.c|0;this.d[(k*this.Y+j)*this.X+i]=1}
 put(x,y,z){const i=(x-this.a[0])/this.c|0,j=(y-this.a[1])/this.c|0,k=(z-this.a[2])/this.c|0;if(i>=0&&j>=0&&k>=0&&i<this.X&&j<this.Y&&k<this.Z)this.d[(k*this.Y+j)*this.X+i]=1}
 get(x,y,z){const i=(x-this.a[0])/this.c,j=(y-this.a[1])/this.c,k=(z-this.a[2])/this.c;if(i<0||j<0||k<0||i>=this.X||j>=this.Y||k>=this.Z)return 0;return this.d[((k|0)*this.Y+(j|0))*this.X+(i|0)]}
}
export function bake(g,lights,o={}){
 const V=new Vox(g,o.cell||.35,o.extra);const r=lit(V,g.p,g.n,lights,o.amb);r.vox=V;return r}
export function lit(V,P,N,lights,amb=[.05,.05,.07]){const n=P.length/3,c=V.c,rgb=new Uint8Array(n*4),dir=new Int8Array(n*4);
 for(let i=0;i<n;i++){const x=P[i*3],y=P[i*3+1],z=P[i*3+2],nx=N[i*3],ny=N[i*3+1],nz=N[i*3+2];const ox=x+nx*c*1.8,oy=y+ny*c*1.8,oz=z+nz*c*1.8;
  // base ortonormal
  let tx,ty,tz;if(Math.abs(ny)>.9){tx=1;ty=0;tz=0}else{tx=nz;ty=0;tz=-nx}const q=Math.hypot(tx,ty,tz);tx/=q;tz/=q;const d0=tx*nx+tz*nz;tx-=nx*d0;ty-=ny*d0;tz-=nz*d0;const bx=ny*tz-nz*ty,by=nz*tx-nx*tz,bz=nx*ty-ny*tx;
  let ao=0,wt=0;for(const r of RAYS){const dx=tx*r[0]+nx*r[1]+bx*r[2],dy=ty*r[0]+ny*r[1]+by*r[2],dz=tz*r[0]+nz*r[1]+bz*r[2];let v=1;for(let s=1;s<=7;s++){const f=s*c;if(V.get(ox+dx*f,oy+dy*f,oz+dz*f)){v=(s-1)/8;break}}ao+=v*r[1];wt+=r[1]}ao=clamp(ao/wt*1.12);
  let R=amb[0]*ao,G=amb[1]*ao,B=amb[2]*ao,Dx=0,Dy=.02,Dz=0;
  for(const l of lights){const lx=l.x-x,ly=l.y-y,lz=l.z-z,d2=lx*lx+ly*ly+lz*lz,rad=l.r;if(d2>rad*rad)continue;const d=Math.sqrt(d2)||.01,nl=(nx*lx+ny*ly+nz*lz)/d;const win=(1-(d/rad)**4)**2;let I=l.i*win/(d2+1.1);const ind=I*.16*ao;let k=ind;
   if(nl>-.15){let vis=1;const ux=l.x-ox,uy=l.y-oy,uz=l.z-oz,ud=Math.hypot(ux,uy,uz),m=ud-.55;for(let s=c*.8;s<m;s+=c){const f=s/ud;if(V.get(ox+ux*f,oy+uy*f,oz+uz*f)){vis=0;break}}k+=I*Math.max(0,nl*.87+.13)*vis}
   R+=l.c[0]*k;G+=l.c[1]*k;B+=l.c[2]*k;Dx+=lx/d*k;Dy+=ly/d*k;Dz+=lz/d*k}
  const e=v=>Math.min(255,Math.sqrt(Math.min(1,v/LSCALE))*255);rgb[i*4]=e(R);rgb[i*4+1]=e(G);rgb[i*4+2]=e(B);rgb[i*4+3]=ao*255;const L=Math.hypot(Dx,Dy,Dz)||1;const m=Math.max(R,G,B);const w=Math.min(1,L/Math.max(1e-3,m));dir[i*4]=Dx/L*127*w;dir[i*4+1]=Dy/L*127*w;dir[i*4+2]=Dz/L*127*w}
 return{rgb,dir}}
// sonda para objetos dinámicos
export function probe(lights,x,y,z,amb,out){let R=amb[0],G=amb[1],B=amb[2],X=0,Y=.02,Z=0;for(const l of lights){const a=l.x-x,b=l.y-y,c=l.z-z,d2=a*a+b*b+c*c;if(d2>l.r*l.r)continue;const d=Math.sqrt(d2)||.01,k=l.i*(1-(d/l.r)**4)**2/(d2+.8)*.75;R+=l.c[0]*k;G+=l.c[1]*k;B+=l.c[2]*k;X+=a/d*k;Y+=b/d*k;Z+=c/d*k}const m=Math.max(R,G,B,1e-3),L=Math.hypot(X,Y,Z)||1,w=Math.min(1,L/m);out.rgb.set(R,G,B);out.dir.set(X/L*w,Y/L*w,Z/L*w)}
