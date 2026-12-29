// Estado compartido del mundo: colisiones, suelos, habitaciones, portales y objetos interactivos.
import * as T from 'three';
import {Geo} from './geo.js';
import {clamp} from './util.js';
export const W={scene:new T.Scene(),chunks:{},rooms:{},portals:[],doors:[],solids:[],floors:[],lights:[],glows:[],shafts:[],props:[],targets:[],npcs:[],creatures:[],uses:[],small:[],updaters:[],murals:[],spawns:{},grid:new Map(),flags:{},open:{out:1,mue:1,mar:1}};
export function chunk(name,o={}){const c={name,G:new Geo(),lights:[],glows:[],room:o.room||name,...o};W.chunks[name]=c;const r=W.rooms[c.room]||(W.rooms[c.room]={name:c.room,objs:[],vols:[],amb:o.amb||[.08,.08,.1],lights:[],label:o.label,snd:o.snd||'mid'});if(o.label)r.label=o.label;return c}
const _p=new T.Vector3();
// sólido orientado (en coordenadas locales de G si se da)
export function solid(G,x,z,hx,hz,y0,y1,rot=0,tag){let y=0;if(G){_p.set(x,0,z).applyMatrix4(G.M);const e=G.M.elements;rot+=Math.atan2(-e[2],e[0]);const s=Math.hypot(e[0],e[1],e[2]);x=_p.x;z=_p.z;y=_p.y;hx*=s;hz*=s;y0*=s;y1*=s}
 const s={x,z,hx,hz,y0:y0+y,y1:y1+y,c:Math.cos(rot),s:Math.sin(rot),rot,on:true,tag};W.solids.push(s);const R=Math.hypot(hx,hz);s.R=R;for(let i=Math.floor((x-R)/8);i<=Math.floor((x+R)/8);i++)for(let j=Math.floor((z-R)/8);j<=Math.floor((z+R)/8);j++){const k=i*4096+j;(W.grid.get(k)||W.grid.set(k,[]).get(k)).push(s)}return s}
const near=(x,z)=>W.grid.get(Math.floor(x/8)*4096+Math.floor(z/8))||[];
// empuja un círculo fuera de los sólidos
export function collide(p,r,y0,y1,skip){let hit=null;for(let it=0;it<2;it++)for(let gx=-1;gx<=1;gx+=2)for(let gz=-1;gz<=1;gz+=2){const a=near(p.x+gx*r,p.z+gz*r);for(const s of a){if(!s.on||s===skip||s.y1<=y0||s.y0>=y1)continue;const dx=p.x-s.x,dz=p.z-s.z;if(Math.abs(dx)>s.R+r||Math.abs(dz)>s.R+r)continue;const lx=dx*s.c-dz*s.s,lz=dx*s.s+dz*s.c;const cx=clamp(lx,-s.hx,s.hx),cz=clamp(lz,-s.hz,s.hz);let ex=lx-cx,ez=lz-cz;const d=Math.hypot(ex,ez);if(d>=r)continue;let nx,nz,m;if(d>1e-5){nx=ex/d;nz=ez/d;m=r-d}else{const a=s.hx-Math.abs(lx),b=s.hz-Math.abs(lz);if(a<b){nx=Math.sign(lx)||1;nz=0;m=a+r}else{nx=0;nz=Math.sign(lz)||1;m=b+r}}
  lx;p.x+=(nx*s.c+nz*s.s)*m;p.z+=(-nx*s.s+nz*s.c)*m;hit=s}}return hit}
// segmento libre de obstáculos (línea de visión / hechizos)
export function ray(a,d,max,step=.18){const p=new T.Vector3();for(let t=step;t<max;t+=step){p.copy(a).addScaledVector(d,t);for(const s of near(p.x,p.z)){if(!s.on||p.y<s.y0||p.y>s.y1)continue;const dx=p.x-s.x,dz=p.z-s.z,lx=dx*s.c-dz*s.s,lz=dx*s.s+dz*s.c;if(Math.abs(lx)<s.hx&&Math.abs(lz)<s.hz)return{t,p:p.clone(),s}}const f=floorAt(p.x,p.z,p.y+.3);if(p.y<f)return{t,p:p.clone(),s:null}}return null}
export let terrain=()=>0;export const setTerrain=f=>terrain=f;
// suelo más alto accesible desde la altura y
export function floorAt(x,z,y,items){let b=-1e3,surf='grass';const t=terrain(x,z);if(t!==null&&t<=y+.02){b=t;surf='grass'}
 for(const f of W.floors){if(x<f.x0||x>f.x1||z<f.z0||z>f.z1)continue;const h=f.h?f.h(x,z):f.y;if(h===null||h>y||h<=b)continue;b=h;surf=f.s||'stone'}
 if(items)for(const s of near(x,z)){if(!s.on||s.y1>y||s.y1<=b)continue;const dx=x-s.x,dz=z-s.z;if(Math.abs(dx*s.c-dz*s.s)<=s.hx&&Math.abs(dx*s.s+dz*s.c)<=s.hz)b=s.y1}
 floorAt.surf=surf;return b}
export function floor(x0,x1,z0,z1,y,s,h){const f={x0,x1,z0,z1,y,s,h};W.floors.push(f);return f}
export function vol(room,x0,x1,y0,y1,z0,z1,t){W.rooms[room].vols.push({x0,x1,y0,y1,z0,z1,t})}
export function roomAt(p){for(const n in W.rooms){if(n==='out')continue;for(const v of W.rooms[n].vols)if(p.x>=v.x0&&p.x<=v.x1&&p.y>=v.y0&&p.y<=v.y1&&p.z>=v.z0&&p.z<=v.z1&&(!v.t||v.t(p.x,p.z)))return n}return'out'}
export function portal(a,b,x,y,z,door){W.portals.push({a,b,p:new T.Vector3(x,y,z),door})}
export function visible(room){const seen=new Set([room]);let fr=[room];for(let d=0;d<3&&fr.length;d++){const nx=[];for(const r of fr)for(const p of W.portals){const o=p.a===r?p.b:p.b===r?p.a:null;if(!o||seen.has(o))continue;if(p.door&&!p.door.isOpen())continue;if(o==='out'&&d>1)continue;if(r==='out'&&p.p.distanceTo(W.eye)>45)continue;seen.add(o);nx.push(o)}fr=nx}return seen}
W.eye=new T.Vector3();
