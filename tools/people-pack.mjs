// Simplifica las mallas de tools/people.py y las empaqueta: assets/folk/<id>.bin + <id>.webp
import fs from 'fs';import path from 'path';import {pathToFileURL} from 'url';
const MO=process.env.MESHOPT||'meshoptimizer';const {MeshoptSimplifier:S,MeshoptEncoder:E}=await import(MO.startsWith('/')?pathToFileURL(MO+'/index.js').href:MO);await S.ready;
const[,,dir,out,...ids]=process.argv;fs.mkdirSync(out,{recursive:true});
for(const id of ids){const m=JSON.parse(fs.readFileSync(`${dir}/${id}.meta`)),b=fs.readFileSync(`${dir}/${id}.raw`),ab=b.buffer.slice(b.byteOffset,b.byteOffset+b.length),N=m.n;let o=0;const g=(C,k)=>{const a=new C(ab.slice(o,o+N*k*C.BYTES_PER_ELEMENT));o+=N*k*C.BYTES_PER_ELEMENT;return a};
 const P=g(Float32Array,3),NR=g(Float32Array,3),UV=g(Float32Array,2),BI=g(Uint8Array,4),BW=g(Uint8Array,4),MO_=g(Int8Array,9),MT=g(Uint8Array,1),IX=new Uint32Array(ab.slice(o,o+m.f*12));
 // por material: cara y ojos conservan más detalle
 const head=new Uint8Array(N);for(let i=0;i<N;i++)head[i]=(BI[i*4]===4||BI[i*4]===3||BI[i*4]===5||BI[i*4]===6)&&MT[i]===0?1:0;
 const grp=[[],[],[],[],[],[]];for(let t=0;t<IX.length;t+=3){const v=IX[t];const k=MT[v]===0?(head[v]?0:5):MT[v];grp[k].push(IX[t],IX[t+1],IX[t+2])}
 const att=new Float32Array(N*5);for(let i=0;i<N;i++){att.set([NR[i*3],NR[i*3+1],NR[i*3+2],UV[i*2],UV[i*2+1]],i*5)}
 const lod=(tg,err)=>{let r=[];for(let k=0;k<6;k++){const G=new Uint32Array(grp[k]);if(!G.length)continue;const T=Math.min(G.length,tg[k]*3);if(!T)continue;let[q]=S.simplifyWithAttributes(G,P,3,att,5,[.35,.35,.35,1.2,1.2],null,T,err,[]);if(q.length>T*1.35){const[z]=S.simplifySloppy?S.simplifySloppy(q,P,3,null,T,.03):[q];if(k===2&&z.length)q=z}r.push(...q)}return new Uint32Array(r)};
 const big=id==='mano'?new Uint32Array(IX):lod([4200,5200,3400,420,520,1700],.05),sm=lod([420,1100,420,60,0,330],.4);
 const all=new Uint32Array(big.length+sm.length);all.set(big);all.set(sm,big.length);
 const map=new Int32Array(N).fill(-1);let n=0;for(const i of all)if(map[i]<0)map[i]=n++;const inv=new Uint32Array(n);map.forEach((v,i)=>{if(v>=0)inv[v]=i});
 const J=m.bones.flat();const hd=Buffer.from(JSON.stringify({n,i0:big.length,i1:sm.length,ms:+m.ms.toFixed(5),lo:m.lo.map(v=>+v.toFixed(4)),hi:m.hi.map(v=>+v.toFixed(4)),j:J,par:m.par}));
 const pq=new Uint16Array(n*4),nq=new Int8Array(n*4),uq=new Uint16Array(n*2),bi=new Uint8Array(n*4),bw=new Uint8Array(n*4),m0=new Int8Array(n*4),m1=new Int8Array(n*4),m2=new Int8Array(n*4);
 for(let v=0;v<n;v++){const i=inv[v];for(let c=0;c<3;c++){pq[v*4+c]=Math.round((P[i*3+c]-m.lo[c])/(m.hi[c]-m.lo[c])*65535);nq[v*4+c]=Math.round(NR[i*3+c]*127);m0[v*4+c]=MO_[i*9+c];m1[v*4+c]=MO_[i*9+3+c];m2[v*4+c]=MO_[i*9+6+c]}pq[v*4+3]=MT[i];uq[v*2]=Math.round(UV[i*2]*65535);uq[v*2+1]=Math.round(UV[i*2+1]*65535);for(let c=0;c<4;c++){bi[v*4+c]=BI[i*4+c];bw[v*4+c]=BW[i*4+c]}}
 const ix=new Uint16Array(all.length);if(n>65535)throw id;all.forEach((v,k)=>ix[k]=map[v]);const pad=Buffer.alloc((4-(hd.length%4))%4,32);const len=Buffer.alloc(4);len.writeUInt32LE(hd.length+pad.length);
 fs.writeFileSync(`${out}/${id}.bin`,Buffer.concat([len,hd,pad,...[pq,nq,uq,bi,bw,m0,m1,m2,ix].map(a=>Buffer.from(a.buffer))]));console.log(id,'verts',n,'tris',big.length/3,sm.length/3,fs.statSync(`${out}/${id}.bin`).size>>10,'KB')}
