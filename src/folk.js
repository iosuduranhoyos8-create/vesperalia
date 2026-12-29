// Personas: mallas con esqueleto y gestos faciales (datos CC0 de MakeHuman preparados en tools/).
import * as T from 'three';import {folkMat} from './material.js';import {clamp,PI} from './util.js';
const cache={};let maxT=2048;export const setFolkTex=n=>maxT=n;
async function get(u){const r=await fetch(u);if(!r.ok)throw new Error(u);return r}
export function loadFolk(id){return cache[id]||(cache[id]=(async()=>{const[b,bm]=await Promise.all([get(`assets/folk/${id}.bin`).then(r=>r.arrayBuffer()),get(`assets/folk/${id}.webp`).then(r=>r.blob())]);
 const hl=new DataView(b).getUint32(0,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,hl)));let o=4+hl;const N=h.n,at=(C,k)=>{const a=new C(b,o,N*k);o+=N*k*C.BYTES_PER_ELEMENT;return a};
 const g=new T.BufferGeometry(),A=(n,a,k,z=true)=>g.setAttribute(n,new T.BufferAttribute(a,k,z));A('aP',at(Uint16Array,4),4);A('aN',at(Int8Array,4),4);A('aU',at(Uint16Array,2),2);A('aBI',at(Uint8Array,4),4,false);A('aBW',at(Uint8Array,4),4);A('m0',at(Int8Array,4),4);A('m1',at(Int8Array,4),4);A('m2',at(Int8Array,4),4);g.setIndex(new T.BufferAttribute(new Uint16Array(b,o,h.i0+h.i1),1));
 const H=h.hi[1];g.boundingSphere=new T.Sphere(new T.Vector3(0,H/2,0),H*.72);g.boundingBox=new T.Box3(new T.Vector3(...h.lo),new T.Vector3(...h.hi));
 let im=await createImageBitmap(bm,{imageOrientation:'flipY',premultiplyAlpha:'none'});if(im.width>maxT)im=await createImageBitmap(im,{resizeWidth:maxT,resizeHeight:maxT,resizeQuality:'high',premultiplyAlpha:'none'});
 const t=new T.Texture(im);t.flipY=false;t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.needsUpdate=true;
 return{g,t,h}})())}
export function folkMesh(d,sun,env){const g=new T.BufferGeometry();for(const k in d.g.attributes)g.setAttribute(k,d.g.attributes[k]);g.setIndex(d.g.index);g.boundingSphere=d.g.boundingSphere;const m=new T.Mesh(g,folkMat({sun,env,map:d.t,lo:d.h.lo,hi:d.h.hi,ms:d.h.ms}));m.userData.h=d.h;return m}
const a=new T.Matrix4(),e=new T.Euler();
// pose: rot[b]=[x,y,z] respecto a la postura de reposo
export function poseFolk(m,rot,root){const h=m.userData.h,B=m.material.uniforms.bones.value,J=h.j;for(let i=0;i<25;i++){const r=rot[i],p=h.par[i],x=J[i*3],y=J[i*3+1],z=J[i*3+2],M=B[i];if(r){e.set(r[0],r[1],r[2],'YXZ');a.makeRotationFromEuler(e);const q=a.elements;q[12]=x-(q[0]*x+q[4]*y+q[8]*z);q[13]=y-(q[1]*x+q[5]*y+q[9]*z);q[14]=z-(q[2]*x+q[6]*y+q[10]*z)}else a.identity();if(i===0){a.elements[12]+=root[0];a.elements[13]+=root[1];a.elements[14]+=root[2]}p<0?M.copy(a):M.multiplyMatrices(B[p],a)}}
export const BN={pelvis:0,spine:1,chest:2,neck:3,head:4,eyeL:5,eyeR:6,clavL:7,armL:8,foreL:9,handL:10,fingL:11,thumbL:12,clavR:13,armR:14,foreR:15,handR:16,fingR:17,thumbR:18,thighL:19,shinL:20,footL:21,thighR:22,shinR:23,footR:24};
