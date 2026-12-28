import * as T from 'three';
import {L,Geo} from './geo.js';import {W,chunk,solid,floor,vol,portal} from './registry.js';import * as F from './furn.js';import {M,light,WARM,COOL,VIO,FIRE} from './furn.js';import {TAU,PI,rng,clamp} from './util.js';
const R=rng(4242);const O22=PI/8;
export const octPts=(cx,cz,ap)=>{const r=ap/Math.cos(O22),p=[];for(let k=0;k<8;k++){const a=PI/2+O22-k*PI/4;p.push([cx+Math.cos(a)*r,cz+Math.sin(a)*r])}return p};// k=0 lado sur; k=1 SE; 2 E; 3 NE; 4 N; 5 NO; 6 O; 7 SO
const rectPts=(x0,x1,z0,z1)=>[[x0,z1],[x1,z1],[x1,z0],[x0,z0]];// sur, este, norte, oeste
export const inPoly=(p,x,z)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>z)!==(p[j][1]>z)&&x<(p[j][0]-p[i][0])*(z-p[i][1])/(p[j][1]-p[i][1])+p[i][0])c=!c;return c};
const GLS=(e=1.6,c='#ffffff')=>({m:L.glass,c,e,s:.6});
// habitación: paredes con vanos, zócalo, cornisa y colisión. ops[k]: vanos medidos desde el CENTRO de la pared
export function shell(ch,pts,y,h,ops,o={}){const G=ch.G,w=o.wall||{m:L.stone};pts.forEach((A,k)=>{const B=pts[(k+1)%pts.length],len=Math.hypot(B[0]-A[0],B[1]-A[1]);const ol=(ops[k]||[]).map(p=>({...p,x:len/2+p.x}));
  G.wall(A,B,y,h,ol,w,o.depth===undefined?.5:o.depth,o.jamb);
  const doors=ol.filter(p=>!p.fill).sort((a,b)=>a.x-b.x);let c=0;const dx=(B[0]-A[0])/len,dz=(B[1]-A[1])/len;const P=t=>[A[0]+dx*t,A[1]+dz*t];const seg=(a,b)=>{if(b-a<.05)return;const m=P((a+b)/2),rot=Math.atan2(-dz,dx);solid(null,m[0]+dz*.25*1,m[1]-dx*.25*1*1,(b-a)/2,.25,y-.2,y+h,rot);if(o.base!==false){G.strip(P(a),P(b),y,.32,.07,o.baseM||{m:L.stone,c:'#c8c4bc'});if(o.wains){G.strip(P(a),P(b),y+.32,o.wains,.04,o.wainsM||M.wood);G.strip(P(a),P(b),y+.32+o.wains,.08,.08,M.dark);const n=Math.max(1,Math.round((b-a)/1.1));for(let i=0;i<=n;i++){const q=P(a+(b-a)*i/n);G.push(q[0]+dz*.05,y+.32,q[1]-dx*.05,Math.atan2(-dz,dx)+PI).box(0,o.wains/2,0,.09,o.wains,.05,M.dark,'xXZ').pop()}}}};
  // el interior queda en up×dir = (dz,-dx) → el sólido va hacia fuera
  const seg2=(a,b)=>{if(b-a<.05)return;const m=P((a+b)/2),rot=Math.atan2(-dz,dx);solid(null,m[0]-dz*.25,m[1]+dx*.25,(b-a)/2,.25,y-.2,y+h,rot)};
  const both=(a,b)=>{const n=W.solids.length;seg(a,b);const s=W.solids[n];if(s){s.on=false}seg2(a,b)};
  for(const d of doors){both(c,d.x-d.w/2);c=d.x+d.w/2;const m=P(d.x),rot=Math.atan2(-dz,dx);solid(null,m[0]-dz*.25,m[1]+dx*.25,d.w/2,.25,y+(d.y||0)+d.h*.93,y+h,rot);if(d.y>0)solid(null,m[0]-dz*.25,m[1]+dx*.25,d.w/2,.25,y-.2,y+d.y-.05,rot)}both(c,len);
  if(o.corn!==false){G.strip(A,B,y+h-.34,.12,.12,o.cornM||{m:L.stone,s:.7});G.strip(A,B,y+h-.22,.22,.24,o.cornM||{m:L.stone,s:.7})}})}
function flat(G,x0,x1,z0,z1,y,o){G.grid([x0,y,z1],[x1-x0,0,0],[0,0,z0-z1],o)}
function ceil(G,x0,x1,z0,z1,y,o){G.grid([x0,y,z0],[x1-x0,0,0],[0,0,z1-z0],o)}
function vault(G,x0,x1,z0,z1,y,rise,o,n=14,axis='z'){for(let k=0;k<n;k++)for(const s of[0,1]){const f=t=>[-Math.cos(PI*t),Math.sin(PI*t)*rise],a=f(k/n),b=f((k+1)/n);const g={m:L.plaster,c:'#c8b9a4'};let P;if(axis==='z'){const c=(x0+x1)/2,h=(x1-x0)/2,z=s?z1-.01:z0+.01;P=q=>[c+q[0]*h,y+q[1],z]}else{const c=(z0+z1)/2,h=(z1-z0)/2,x=s?x1-.01:x0+.01;P=q=>[x,y+q[1],c+q[0]*h]}const O=P([0,0]);if((s===1)===(axis==='z'))G.quad(O,P(a),P(b),P(b),g,2);else G.quad(O,P(b),P(a),P(a),g,2)}for(let k=0;k<n;k++){const f=t=>{const a=PI*t;return[-Math.cos(a),Math.sin(a)]};const[p,q]=f(k/n),[r,s]=f((k+1)/n);if(axis==='z'){const c=(x0+x1)/2,h=(x1-x0)/2;G.quad([c+p*h,y+q*rise,z0],[c+r*h,y+s*rise,z0],[c+r*h,y+s*rise,z1],[c+p*h,y+q*rise,z1],o)}else{const c=(z0+z1)/2,h=(z1-z0)/2;G.quad([x1,y+q*rise,c+p*h],[x1,y+s*rise,c+r*h],[x0,y+s*rise,c+r*h],[x0,y+q*rise,c+p*h],o)}}}
function rib(G,c,h,z,y,rise,w,d,o,axis='z',n=14){for(let k=0;k<n;k++){const f=(t,q)=>{const a=PI*t;return[-Math.cos(a)*(h-q),Math.sin(a)*(rise-q)]};const[p,q]=f(k/n,d),[r,s]=f((k+1)/n,d),[p2,q2]=f(k/n,0),[r2,s2]=f((k+1)/n,0);const P=(a,b,e)=>axis==='z'?[c+a,y+b,z+e]:[z-e,y+b,c+a];G.quad(P(p,q,-w/2),P(r,s,-w/2),P(r,s,w/2),P(p,q,w/2),o,2);G.quad(P(p,q,w/2),P(r,s,w/2),P(r2,s2,w/2),P(p2,q2,w/2),o,2);G.quad(P(r,s,-w/2),P(p,q,-w/2),P(p2,q2,-w/2),P(r2,s2,-w/2),o,2)}}
const arch=(x,w,h,o={})=>({x,w,h,arch:true,trim:M.brass,...o});
const win=(x,w,h,y,e=1.5)=>({x,y,w,h,arch:true,trim:{m:L.stone,s:.8},fill:GLS(e),fd:.55});
function winLight(ch,x,y,z,nx,nz,i=5,c=[.95,.62,.42],w=1.8,h=5){light(ch,x+nx*1.1,y,z+nz*1.1,c,i*.62,15,0);W.shafts.push({room:ch.room,x,y,z,nx,nz,w,h,c:c.map(q=>q*.062)})}
export function mural(room,x,y,z,ry,w,h,k){W.murals.push({room,x,y,z,ry,w,h,k})}

export function buildInterior(){
 // ───────── ROTONDA
 {const ch=chunk('rot',{label:'La Rotonda del Astrolabio',amb:[.075,.072,.095],snd:'big',box:[[-13,0,-13],[13,18,13]]}),G=ch.G;vol('rot',-14,14,-1,26,-14,14,(x,z)=>Math.hypot(x,z)<14.4&&Math.max(Math.abs(x),Math.abs(z),(Math.abs(x)+Math.abs(z))*.7071)<13.3);const P=octPts(0,0,13);
  const lo={},hi={};for(let k=0;k<8;k++){if(k%2===0){lo[k]=[arch(0,4,4.3)];hi[k]=[win(-3.1,1.9,6,1.2),win(0,2.6,7,1),win(3.1,1.9,6,1.2)]}else{hi[k]=[arch(0,2.2,3.2)];lo[k]=[{...arch(0,3.4,4.2),fill:{m:L.stone,c:'#b9b2a6'},fd:.98}]}}
  shell(ch,P,0,6,lo,{corn:false});for(const s of W.solids);shell(ch,P,6,10,hi,{base:false});
  // suelo con compases concéntricos
  G.disc(0,0,0,14.1,48,{m:L.tile,sub:1.1});for(const[r,w]of[[3.1,.16],[6.2,.12],[9.4,.2]])G.disc(0,.004,0,r+w,64,M.brass,false,r);floor(-14,14,-14,14,0,'tile');
  // balcón
  const S={m:L.stone,s:.8};G.disc(0,6,0,14,48,{m:L.tile,c:'#e8dccb',sub:1.2},false,9.8);G.disc(0,5.6,0,14,48,{m:L.plaster,sub:1.4},true,9.8);G.lathe([[9.8,5.6],[9.7,5.7],[9.7,5.9],[9.8,6]],48,S,0,TAU,true);G.torus(0,5.62,0,9.95,.12,64,6,M.brass);floor(-14,14,-14,14,6,'tile',(x,z)=>Math.hypot(x,z)>9.75?6:null);
  for(let k=0;k<72;k++){const a=k/72*TAU,d=Math.abs(((a-PI/4)%(PI/2)+PI/2)%(PI/2));const gap=Math.min(d,PI/2-d)<.17;if(gap)continue;const c=Math.cos(a),s=Math.sin(a);G.push(c*10,6,s*10,-a).lathe([[.05,0],[.09,.12],[.04,.3],[.09,.55],[.05,.85]],8,k%2?S:M.brass).pop();solid(null,c*10,s*10,.12,.46,6,7,-a)}
  for(let k=0;k<4;k++){const a=k*PI/2+PI/4+.17;G.torus(0,6.92,0,10,.075,26,7,M.wood,a,a+PI/2-.34);for(const q of[a,a+PI/2-.34])G.push(Math.cos(q)*10,6,Math.sin(q)*10).lathe([[.14,0],[.14,.95],[.17,1],[.1,1.1],[.13,1.2],[0,1.32]],10,M.brass).pop()}
  // columnas y cúpula
  for(let k=0;k<8;k++){const a=O22+k*PI/4,r=13.3;F.column(G,Math.cos(a)*r*.985,0,Math.sin(a)*r*.985,.42,5.6);F.column(G,Math.cos(a)*r,6,Math.sin(a)*r,.34,10);
   const pts=[];for(let i=0;i<=12;i++){const t=i/12*1.32;pts.push([Math.cos(a)*Math.cos(t)*13.6,16+Math.sin(t)*9.6,Math.sin(a)*Math.cos(t)*13.6])}G.tube(pts,.2,6,M.brass)}
  const dome=[];for(let i=0;i<=14;i++){const t=i/14*1.32;dome.push([Math.cos(t)*14.1,16+Math.sin(t)*10])}G.lathe(dome,48,{m:L.plaster,c:'#5a7fa8',sub:1.4},0,TAU,true);G.torus(0,16.1,0,13.4,.3,64,8,M.brass);G.disc(0,25.7,0,3.7,32,{m:L.glass,c:'#ffd9a0',e:2.4,s:.6},true);G.torus(0,25.5,0,3.5,.25,40,8,M.brass);
  for(let i=0;i<150;i++){const a=R()*TAU,t=.12+R()*1.1,r=13.8;const p=[Math.cos(a)*Math.cos(t)*r,16+Math.sin(t)*9.75,Math.sin(a)*Math.cos(t)*r];G.sph(...p,.035+R()*.05,{m:L.glow,c:'#ffe7b0',e:3},5,4)}
  light(ch,0,21,0,[1,.78,.5],26,30,0);light(ch,0,11,0,[1,.72,.38],16,20,0);
  for(let k=0;k<8;k++){const a=O22+k*PI/4;F.sconce(ch,Math.cos(a)*12.72,2.9,Math.sin(a)*12.72,-a-PI/2,WARM,2.8);F.globe(ch,Math.cos(a)*12,9.2,Math.sin(a)*12,.18,2.4,WARM,9,6.6)}
  for(let k=0;k<4;k++){const a=PI/4+k*PI/2,c=Math.cos(a),s=Math.sin(a);F.statue(G,c*12.3,0,s*12.3,-a-PI/2,1.45,k%3);light(ch,c*11,3.6,s*11,COOL,1.6,6,0)}
  for(let k=0;k<4;k++){const a=k*PI/2;for(const q of[-1,1])F.plant(G,Math.cos(a+q*.28)*12,0,Math.sin(a+q*.28)*12,1.7,k)}
  for(const[a,c]of[[PI/2-.0,'#33506b']])for(const q of[0,1,2,3])F.banner(G,Math.cos(a+q*PI/2)*12.7,5.55,Math.sin(a+q*PI/2)*12.7,-(a+q*PI/2)-PI/2,1.5,.9,c,0);
  // peana central
  G.lathe([[2.1,0],[2.1,.14],[1.9,.18],[1.9,.3]],40,{m:L.stone,s:.7});G.disc(0,.3,0,1.9,36,{m:L.brass,s:.6});solid(null,0,0,1.2,1.2,0,.3);floor(-2.1,2.1,-2.1,2.1,.3,'metal',(x,z)=>Math.hypot(x,z)<2?.3:null);
  // tres braseros de las órdenes
  [['#c4512a',1,0],['#2d7f96',2,TAU/3],['#8268b8',3,TAU*2/3]].forEach(([c,k,a],i)=>{const x=Math.sin(a)*7.6,z=-Math.cos(a)*7.6;G.push(x,0,z);G.lathe([[.42,0],[.42,.1],[.16,.2],[.12,.75],[.34,.95],[.42,1.1],[.38,1.1],[.3,1]],20,M.brass);G.disc(0,1.02,0,.32,16,{m:L.glow,c,e:3});F.emblem(G,0,.55,.2,.15,k);G.pop();solid(null,x,z,.35,.35,0,1.1);light(ch,x,1.5,z,k===1?FIRE:k===2?COOL:VIO,2.6,6,.9);W.spawns['order'+k]=[x,1.1,z]});
 }
 // ───────── VESTÍBULO
 {const ch=chunk('ves',{label:'Vestíbulo de las Mareas',box:[[-6,0,13.5],[6,7,27]]}),G=ch.G;vol('ves',-6.5,6.5,-1,9,13.2,27.6);
  shell(ch,rectPts(-6,6,13.5,27),0,5.4,[[arch(0,4,4.6)],[win(-3.6,1.5,3,1.4),win(3.6,1.5,3,1.4)],[arch(0,4,4.3)],[win(-3.6,1.5,3,1.4),win(3.6,1.5,3,1.4)]],{wall:{m:L.stone},wains:.95});
  flat(G,-6,6,13,27.5,0,{m:L.tile});floor(-6.5,6.5,13,27.8,0,'tile');vault(G,-6,6,13.5,27,5.4,2.4,{m:L.plaster,c:'#c9d6df'});for(const z of[13.7,17,20.25,23.5,26.8])rib(G,0,6,z,5.4,2.4,.4,.22,{m:L.stone,s:.7});
  F.rug(G,0,20.2,2.8,12,'#274b63','#1c3346');F.chandelier(ch,0,4.9,20.2,1.2,8,2.5);
  for(const s of[-1,1]){for(const z of[15.2,20.2,25.3])F.sconce(ch,s*5.93,2.7,z,-s*PI/2);F.bench(G,s*5.3,20.2,2.4,PI/2,M.dark);F.statue(G,s*4.7,0,14.8,-s*.5,1.1,s>0?1:0);F.plant(G,s*5,0,25.8,1.6,1);F.plant(G,s*5.2,0,17.8,1.2,0);winLight(ch,s*5.9,2.9,16.65,-s,0,2.5);winLight(ch,s*5.9,2.9,23.85,-s,0,2.5);
   G.push(s*5.7,0,22.3,-s*PI/2);for(let k=0;k<4;k++){G.cyl(-.8+k*.5,1.55,.08,.02,.02,.16,6,M.brass);G.push(-.8+k*.5,1.52,.16);G.quad([-.18,-1,0],[.18,-1,.02],[.1,0,0],[-.1,0,0],{m:L.fabric,c:['#394f7a','#5a3b60','#9a5a34','#2f6a63'][k]});G.pop()}G.pop()}
  portal('rot','ves',0,2,13.3);}
 // ───────── REFECTORIO DEL ÁRBOL DE LUZ
 {const ch=chunk('ref',{label:'Refectorio del Árbol de Luz',amb:[.07,.08,.115],snd:'big',box:[[-12,0,-56],[12,16,-21]]}),G=ch.G;W.rooms.ref.label='Refectorio del Árbol de Luz';vol('ref',-12.6,12.6,-1,22,-56.6,-20.8);vol('ref',-2.6,2.6,-1,8,-21,-13.2);
  shell(ch,rectPts(-2.4,2.4,-20.6,-13.5),0,4.6,[[{x:0,w:4,h:4.3,arch:true}],[],[arch(0,3.6,4.1)],[]],{depth:.2,wains:.9});flat(G,-2.4,2.4,-21.2,-13,0,{m:L.tile});vault(G,-2.4,2.4,-20.6,-13.5,4.6,.9,{m:L.plaster,c:'#c9d6df'},8);F.sconce(ch,-2.35,2.4,-17,PI/2);F.sconce(ch,2.35,2.4,-17,-PI/2);
  const xs=[-13,-6.5,0,6.5,13];shell(ch,rectPts(-12,12,-56,-21),0,8.4,[[arch(0,3.6,4.1)],xs.map(x=>win(x,2.6,5.4,1.7,1.3)),[{x:-7.4,w:2.6,h:5.4,y:1.7,arch:true,trim:{m:L.stone},fill:GLS(1.3)},{x:7.4,w:2.6,h:5.4,y:1.7,arch:true,trim:{m:L.stone},fill:GLS(1.3)},{x:0,w:7,h:6.6,y:1.5,arch:true,trim:M.brass,fill:GLS(1.8,'#e8f4ff')}],xs.map(x=>win(x,2.6,5.4,1.7,1.3))],{wains:1.1,wainsM:M.wood});
  flat(G,-12,12,-56,-21,0,{m:L.tile,c:'#eadfce'});floor(-12.5,12.5,-56.5,-13,0,'tile');
  // bóveda de cristal: costillas de cobre; el cielo encantado se dibuja aparte
  for(let k=0;k<=8;k++)rib(G,0,12,-55.8+k*4.35,8.4,8.2,.34,.34,k%2?M.brass:M.pat,'z',20);for(let i=1;i<8;i++){const a=PI*i/8;G.push(-Math.cos(a)*11.8,8.4+Math.sin(a)*8,-38.5,0,0,0).box(0,0,0,.14,.14,35,M.brass).pop()}
  G.push(0,8.4,-20.98);for(let k=0;k<16;k++){const a=PI*k/16,b=PI*(k+1)/16;for(const[z,s]of[[0,-1],[-35.04,1]]){const p=[-Math.cos(a)*12,Math.sin(a)*8.2,z],q=[-Math.cos(b)*12,Math.sin(b)*8.2,z],o=[0,0,z];s>0?G.quad(o,q,p,p,{m:L.stone}):G.quad(o,p,q,q,{m:L.stone})}}G.pop();
  // árbol de luz: tronco de vidrio y bronce con hojas luminosas
  const cz=-38.5;G.push(0,0,cz);G.lathe([[2.3,0],[2.3,.45],[2.1,.5],[2,.42]],40,{m:L.stone,s:.7});G.disc(0,.4,0,2.05,32,{m:L.glow,c:'#5fd0c8',e:.9});G.lathe([[1,.4],[.55,.9],[.38,2],[.42,3.2]],14,M.brass);solid(G,0,0,1.7,1.7,0,.5);solid(G,0,0,.5,.5,0,5);
  for(let k=0;k<11;k++){const a=k/11*TAU+R()*.3,l=2.6+R()*2.2,h=5+R()*2.6;const c=Math.cos(a),s=Math.sin(a);G.tube([[c*.2,2.8,s*.2],[c*l*.35,3.9,s*l*.35],[c*l*.75,h-.5,s*l*.75],[c*l,h,s*l]],[.2,.13,.07,.03],7,M.brass);for(let j=0;j<26;j++){const f=.45+R()*.6,sp=.95;const x=c*l*f+(R()-.5)*sp*2,y=3.4+(h-3.4)*f+(R()-.4)*sp*1.3,z=s*l*f+(R()-.5)*sp*2;G.push(x,y,z,R()*6,R()-.5,R()-.5);const q=.13+R()*.1;const o={m:L.glow,c:R()<.75?'#ffd692':'#8fe9dc',e:1.7+R()*1.6};G.quad([-q,0,0],[0,0,q*.5],[q,0,0],[0,.02,-q*.5],o,9);G.quad([q,0,0],[0,0,q*.5],[-q,0,0],[0,.02,-q*.5],o,9);G.pop()}}G.pop();
  light(ch,0,6.2,cz,[1,.74,.4],30,26,5,.10);for(const[x,z]of[[3,2],[-3,2],[3,-2],[-3,-2]])light(ch,x,4.6,cz+z,[1,.74,.42],7,15,0);
  // mesas largas curvas en torno al árbol
  const arcs=[[5.2,[-1.15,1.15]],[5.2,[PI-1.15,PI+1.15]],[8.8,[-1.1,1.1]],[8.8,[PI-1.1,PI+1.1]]];let sd=0;for(const[r,[a0,a1]]of arcs){const n=Math.round((a1-a0)*r/1.05);for(let k=0;k<n;k++){const a=a0+(a1-a0)*(k+.5)/n,w=(a1-a0)/n*r;const c=Math.cos(a),s=Math.sin(a);G.push(c*r,0,cz+s*r,-a-PI/2);const wo=w*(r+.5)/r/2,wi=w*(r-.5)/r/2;
     G.quad([-wi,.8,.5],[wi,.8,.5],[wo,.8,-.5],[-wo,.8,-.5],M.wood);G.quad([-wi,.72,.5],[wi,.72,.5],[wi,.8,.5],[-wi,.8,.5],M.dark);G.quad([wo,.72,-.5],[-wo,.72,-.5],[-wo,.8,-.5],[wo,.8,-.5],M.dark);G.grid([-wi*1.02,.804,.17],[wi*2.04,0,0],[0,0,-.34],{m:L.fabric,c:'#2c5a6b'});if(k%3===1)G.lathe([[.3,0],[.12,.12],[.09,.4],[.24,.72]],12,M.brass);
     solid(G,0,0,w/2+.02,.5,.66,.8);solid(G,0,0,w/2,.2,0,.66);
     for(const q of[-1,1]){G.push(0,0,q*.92);G.bev(0,.45,0,w*(r-q*.92)/r+.01,.06,.32,M.wood);G.bev(0,.21,0,.08,.42,.26,M.dark);solid(G,0,0,w/2,.16,0,.48);G.pop();if((k*3+q)%4)F.plates(G,0,q*.33,.8,q>0?0:PI)}
     sd++;if(sd%2)F.food(G,.05,0,.805,sd>>1);else if(sd%4===0){G.lathe([[.09,.8],[.03,.84],[.03,1.05],[.08,1.08]],12,M.brass);F.globe(ch,0,1.18,0,.11,1.5,WARM,5.5)}G.pop()}}
  // estrado
  G.box(0,.2,-53.4,18,.4,4.4,{m:L.stone},'ZxXY');G.box(0,.1,-50.95,18,.2,.5,{m:L.stone},'ZxXY');G.grid([-8.7,.406,-51.4],[17.4,0,0],[0,0,-4],{m:L.fabric,c:'#27475f'});floor(-9,9,-55.8,-51.2,.4,'carpet');floor(-9,9,-51.2,-50.7,.2,'stone');
  G.push(0,.4,0);F.table(G,0,-52.8,11,1.05,.82,M.dark);for(let k=-4;k<=4;k++){F.armchair(G,k*1.2,-54.3,0,k?'#2f5d6b':'#7d3550',k?.9:1.15,.95);F.plates(G,k*1.2,-53.02,.82,PI);if(k%2)F.food(G,k*1.2,-52.6,.825,k+5)}for(const x of[-3,0,3]){G.push(x,.82,-52.7).lathe([[.1,0],[.03,.05],[.03,.3],[.08,.34]],12,M.brass).pop();F.globe(ch,x,1.25,-52.7,.11,1.6,WARM,6)}G.pop();
  for(const z of xs){for(const s of[-1,1]){winLight(ch,s*11.9,4.4,-38.5+z,-s,0,4,[.95,.6,.42],2.4,6);if(z<13)F.sconce(ch,s*11.93,2.9,-35.2+z,-s*PI/2);F.column(G,s*11.75,0,-35.25+z,.28,8.1,{m:L.stone,s:.8});if(z>-13)F.banner(G,s*11.62,7.2,-35.2+z-6.5*0,-s*PI/2,1.1,2.3,['#8a3d28','#256a80','#5f4a94','#8a6a2c'][(z+13)/6.5|0],[1,2,3,0][(z+13)/6.5|0])}}
  winLight(ch,0,5,-55.8,0,1,8,[.62,.76,1],6,8);F.fireplace(ch,-9,-21.05,PI,'#d8d0c8',8);F.fireplace(ch,9,-21.05,PI,'#d8d0c8',8);for(const s of[-1,1]){F.barrel(G,s*11.3,0,-22);F.plant(G,s*11,0,-55,2,0);F.statue(G,s*10.6,0,-50,-s*.6,1.2,s>0?1:2)}
  portal('rot','ref',0,2,-13.3);W.spawns.tree=[0,6,cz];}
 // ───────── BIBLIOTECA
 {const ch=chunk('lib',{label:'Biblioteca de los Ecos',amb:[.12,.105,.11],snd:'mid',box:[[-52,0,-9],[-21,14,9]]}),G=ch.G;vol('lib',-52.4,-20.6,-1,18,-9.6,9.6);vol('lib',-21,-13.2,-1,8,-2.6,2.6);
  shell(ch,rectPts(-20.6,-13.5,-2.4,2.4),0,4.6,[[],[{x:0,w:4,h:4.3,arch:true}],[],[arch(0,3,3.8)]],{depth:.2,wains:.9});flat(G,-21.2,-13,-2.4,2.4,0,{m:L.wood});vault(G,-20.6,-13.5,-2.4,2.4,4.6,.9,{m:L.plaster,c:'#c9d6df'},8,'x');F.sconce(ch,-17,2.4,-2.35,0);F.sconce(ch,-17,2.4,2.35,PI);
  shell(ch,rectPts(-52,-21,-9,9),0,13,[[win(-9,2.2,4.6,7.2),win(0,2.2,4.6,7.2),win(9,2.2,4.6,7.2)],[arch(0,3,3.8),{...win(0,3.4,4.6,7.2)}].slice(0,1),[win(-9,2.2,4.6,7.2),win(0,2.2,4.6,7.2),win(9,2.2,4.6,7.2)],[{x:0,w:2.2,h:3}]],{wall:{m:L.plaster,c:'#b8a58c'},baseM:M.dark});
  flat(G,-52,-21,-9,9,0,{m:L.wood,ru:1});floor(-52.5,-13,-9.5,9.5,0,'wood');vault(G,-52,-21,-9,9,13,3.4,{m:L.wood,c:'#d8b89a',ru:0},16,'x');for(let k=0;k<=6;k++)rib(G,0,9,-51.8+k*5.1,13,3.4,.4,.3,M.dark,'x',16);
  // estanterías de suelo a techo, dos alturas con galería
  for(const s of[-1,1]){for(let k=0;k<10;k++){const x=-50.4+k*3.06;const w=2.95;F.shelf(G,x,s*8.78,w,5.3,s>0?PI:0,{mix:k%3===1,top:false});const winAt=Math.abs(x+36.5)<1.5||Math.abs(x+45.5)<1.5||Math.abs(x+27.5)<1.5;F.shelf(G,x,s*8.78,w,winAt?1.4:5.8,s>0?PI:0,{y:5.72,top:false});if(k%2)F.sconce(ch,x-1.5,3,s*8.52,s>0?PI:0,WARM,1.9)}
   G.box(-36.5,5.62,s*7.8,31,.2,2.4,M.dark);for(let k=0;k<11;k++)G.push(-51.3+k*3.05,5.0,s*7.9).box(0,.3,0,.16,.5,1.9,M.dark).pop();floor(-52,-21,s>0?6.6:-9,s>0?9:-6.6,5.72,'wood');
   for(let k=0;k<62;k++){const x=-51.6+k*.5;if(s<0&&x>-25.2&&x<-23.6)continue;if(s>0&&x>-25.2&&x<-23.6)continue;G.push(x,5.72,s*6.72).lathe([[.025,0],[.05,.2],[.02,.5],[.03,.9]],6,k%4?M.brass:M.dark).pop()}for(const[a,b]of[[-52,-25.3],[-23.4,-21]]){G.box((a+b)/2,6.66,s*6.72,b-a,.08,.12,M.wood);solid(null,(a+b)/2,s*6.72,(b-a)/2,.06,5.72,6.7)}
   // escalera a la galería
   const n=16;for(let i=0;i<n;i++){const z=s*(1.9+4.7*(i+.5)/n);}for(let i=0;i<n;i++){const x=-24.4,h=5.72*(i+1)/n;const z=s*(6.65-(n-i-.5)*.31);G.box(x,h-.06,z,1.5,.08,.36,M.wood);G.box(x,h-.22,z+(-s)*.15,1.42,.26,.03,M.dark)}for(const q of[-1,1])G.quad([-24.4+q*.76,-.2,s*1.6],[-24.4+q*.76,.25,s*1.6],[-24.4+q*.76,5.7,s*6.65],[-24.4+q*.76,5.2,s*6.65],M.dark),G.quad([-24.4+q*.76,5.2,s*6.65],[-24.4+q*.76,5.7,s*6.65],[-24.4+q*.76,.25,s*1.6],[-24.4+q*.76,-.2,s*1.6],M.dark),G.tube([[-24.4+q*.74,.95,s*1.6],[-24.4+q*.74,6.6,s*6.65]],.035,6,M.brass);
   floor(-25.2,-23.6,Math.min(s*1.6,s*6.7),Math.max(s*1.6,s*6.7),0,'wood',(x,z)=>5.72*clamp((Math.abs(z)-1.65)/4.95))}
  // islas de lectura
  for(let k=0;k<4;k++){const x=-47+k*5.6;F.table(G,x,0,3.6,1.4,.78,M.wood);for(const s of[-1,1]){F.chair(G,x-.9,s*1.15,s>0?PI:0,'#2f5d6b');F.chair(G,x+.9,s*1.15,s>0?PI:0,'#2f5d6b')}G.push(x,.78,0);G.lathe([[.12,0],[.03,.03],[.03,.36]],12,M.brass);G.lathe([[.24,.3],[.12,.46],[.05,.5]],16,{m:L.glow,c:'#4fb8a0',e:1.1});G.lathe([[.05,.49],[.11,.455],[.23,.3]],16,{m:L.glow,c:'#ffd9a0',e:3},0,TAU,true);G.pop();light(ch,x,1.05,0,WARM,2.2,6,.6);for(let j=0;j<5;j++){G.push(x-1.4+j*.62+R()*.1,.78,(R()-.5)*.8,R()*6);const n=1+(R()*4|0);for(let i=0;i<n;i++)G.push(0,i*.05,0,R()*.6).bev(0,.025,0,.2,.045,.27,{m:L.leather,c:['#7c2f2a','#294d5a','#5c4a2a','#5a3355'][R()*4|0]},.008).pop();G.pop()}F.rug(G,x,0,4.6,3.6,'#5c2b33','#2c3b4d')}
  for(const x of[-49.4,-42,-34.6]){for(const s of[-1,1]){F.shelf(G,x+1.2,s*4.6,2.6,2.7,s>0?PI:0,{d:.34});F.shelf(G,x+1.2,s*4.95,2.6,2.7,s>0?0:PI,{d:.34,mix:1})}}
  for(let k=0;k<3;k++)F.chandelier(ch,-47+k*9.8,8.4,0,1.7,10,7,WARM,5.5);
  for(const s of[-1,1])for(const x of[-45.5,-36.5,-27.5])winLight(ch,x,9.5,s*8.9,0,-s,5,[.95,.62,.42],2,6);
  // escaleras de mano, globo celeste, atril
  for(const[x,s]of[[-41,-1],[-31,1]]){G.push(x,0,s*7.9,0,s*.16);for(const q of[-.24,.24])G.box(q,2.6,0,.05,5.4,.07,M.wood);for(let i=0;i<17;i++)G.push(-.24,.2+i*.3,0,0,0,-PI/2).cyl(0,0,0,.018,.018,.48,6,M.wood,0).pop();G.pop()}
  G.push(-29.5,0,-3.9);G.lathe([[.5,0],[.5,.06],[.1,.14],[.08,.7]],20,M.dark);G.push(0,1.3,0,0,.4);G.sph(0,0,0,.55,{m:L.patina,c:'#7fa8c8',s:.6},24,16);G.torus(0,0,0,.64,.03,40,6,M.brass);G.push(0,0,0,0,PI/2).torus(0,0,0,.62,.02,40,6,M.brass).pop();G.pop();solid(G,0,0,.55,.55,0,1.8);G.pop();
  F.armchair(G,-29.6,4,PI-.5,'#7a3f35');F.armchair(G,-31.6,4.4,PI+.5,'#7a3f35');F.telescope(G,-22.4,0,-6.8,1);F.plant(G,-22,0,4,1.6);
  // mostrador del bibliotecario
  F.table(G,-25,-3.3,2.4,.9,1,M.dark,PI/2);G.push(-25,1,-3.6);F.globe(ch,0,.24,0,.13,1.8,WARM,6);G.pop();
  // cuatro lámparas constelación (acertijo)
  [['llave',-50.3,-6.2],['pez',-50.3,6.2],['torre',-51.2,-3.2],['luna',-51.2,3.2]].forEach(([n,x,z])=>{G.push(x,0,z,PI/2);G.lathe([[.3,0],[.3,.08],[.09,.16],[.07,1.1],[.2,1.25],[.22,1.32]],16,M.brass);G.pop();solid(null,x,z,.2,.2,0,1.3);W.spawns['lamp_'+n]=[x,1.5,z]});
  portal('rot','lib',-13.3,2,0);
  // sala secreta
  const s=chunk('sec',{label:'Cámara del Primer Director',box:[[-61,0,-4.5],[-52.6,5,4.5]]}),H=s.G;vol('sec',-61.5,-52.45,-1,7,-5,5);shell(s,rectPts(-61,-52.6,-4.5,4.5),0,4,[[],[{x:0,w:2.2,h:3}],[],[win(0,2,2.2,1.2,2.2)]],{wall:{m:L.crypt,c:'#cfd4e6'},depth:.3});flat(H,-61,-52,-4.5,4.5,0,{m:L.tile,c:'#b8c8d8'});floor(-61.3,-52,-4.8,4.8,0,'tile');vault(H,-61,-52.6,-4.5,4.5,4,1.4,{m:L.plaster,c:'#4a6a90'},10,'x');
  F.rugRound(H,-57,0,2.2,'#2c4a6a','#1b2c44');F.shelf(H,-55.6,-4.25,3.6,3,0,{mix:1});F.shelf(H,-55.6,4.25,3.6,3,PI,{mix:1});F.table(H,-59.6,2.6,1.9,.9,.8,M.dark,.4);F.armchair(H,-59.2,-2.8,1,'#4a3a6a');F.globe(s,-57,3.2,0,.26,6,COOL,11,2.1);F.globe(s,-59.7,1.02,2.6,.12,2,WARM,6);F.telescope(H,-54.2,0,2.6,2,.9);F.statue(H,-60.3,0,-1.9,1.2,.8,2);for(let i=0;i<60;i++){const a=R()*TAU;H.sph(-61+8.4*R(),4+1.36*Math.sin(Math.acos(clamp(Math.cos(a),-.95,.95))),Math.cos(a)*4.3,.03,{m:L.glow,c:'#cfe8ff',e:3},4,3)}winLight(s,-60.9,2.3,0,1,0,3,[.6,.75,1]);W.spawns.secChest=[-58.4,0,0,PI/2];}
 // ───────── GALERÍA DE LOS MURALES VIVOS
 {const ch=chunk('gal',{label:'Galería de los Murales Vivos',box:[[13.5,0,-3],[41,6,3]],snd:'hall'}),G=ch.G;vol('gal',13.2,41.2,-1,8,-3.3,3.3);
  shell(ch,rectPts(13.5,41,-3,3),0,4.6,[[arch(2.75,1.8,2.9)],[arch(0,2.4,3.4)],[arch(-2.75,1.8,2.9)],[arch(0,4,4.3)]],{wains:.95});flat(G,13,41.5,-3,3,0,{m:L.tile,c:'#e6ddd0'});floor(13,41.6,-3.2,3.2,0,'tile');vault(G,13.5,41,-3,3,4.6,1.5,{m:L.plaster,c:'#c9d6df'},10,'x');for(let k=0;k<=6;k++)rib(G,0,3,13.7+k*4.52,4.6,1.5,.34,.18,{m:L.stone,s:.7},'x',10);
  F.rug(G,27.2,0,25,2.4,'#6a2f3c','#3d2030');let q=0;for(const s of[-1,1])for(const x of[16,20,25,35,38.6]){const w=x===25?2.6:2.2;mural('gal',x,2.55,s*2.93,s>0?PI:0,w,1.7,q++);G.push(x,2.55,s*2.95,s>0?PI:0);for(const a of[-1,1]){G.bev(a*(w/2+.07),0,.05,.14,1.98,.1,M.brass,.03);G.bev(0,a*.92,.05,w+.28,.14,.1,M.brass,.03)}G.pop();light(ch,x,3.4,s*2.1,WARM,.9,4.5,0)}
  for(let k=0;k<6;k++){const x=15.9+k*4.52;F.globe(ch,x,4.25,0,.2,3.6,WARM,10,1.8)}
  for(const[x,s]of[[18,-1],[22.6,1],[27.7,-1],[27.7,1],[33,-1],[33,1],[36.9,-1]]){if(R()<.5)F.bench(G,x,s*2.6,1.3,0,M.dark);else{G.push(x,0,s*2.62);G.lathe([[.24,0],[.24,.1],[.16,.2],[.16,.85],[.25,.95],[.25,1]],14,{m:L.stone,s:.8});solid(G,0,0,.24,.24,0,1);G.pop();F.jars(G,x-.15,x+.2,1,s*2.62,2.2)}}
  F.statue(G,40,0,-2.3,-.8,1,1);F.statue(G,40,0,2.3,-2.3,1,0);portal('rot','gal',13.3,2,0);}
 // ───────── AULA DE ALQUIMIA
 {const ch=chunk('alq',{label:'Aula de Alquimia',amb:[.05,.065,.065],box:[[21,0,-15.4],[39,5,-3.6]]}),G=ch.G;vol('alq',20.5,39.5,-1,7,-16,-3.32);shell(ch,rectPts(21,39,-15.4,-3.6),0,4.8,[[arch(0,1.8,2.9)],[],[win(-6,2,2.8,1.5),win(0,2,2.8,1.5),win(6,2,2.8,1.5)],[]],{wall:{m:L.stone,c:'#cfd4cc'},wains:.8,wainsM:M.dark});flat(G,21,39,-15.4,-3,0,{m:L.cobble,c:'#d8d8d0',s:1.4});floor(20.7,39.3,-15.8,-3,0,'stone');ceil(G,21,39,-15.4,-3.6,4.8,{m:L.wood,c:'#a88a78'});for(let k=0;k<7;k++)G.box(22.2+k*2.6,4.6,-9.5,.28,.4,11.8,M.dark,'xXy');
  for(const s of[0,1])for(let k=0;k<3;k++){const x=25+k*4.6,z=-11.6+s*3.9;if(k===1&&s===1)continue;F.table(G,x,z,2.6,1.1,.9,M.dark);G.push(x-.7,.9,z);G.lathe([[.14,0],[.2,.06],[.2,.16],[.15,.21],[.17,.23]],14,M.iron);G.disc(0,.19,0,.15,12,{m:L.glow,c:['#59c98a','#c95fb0','#5aa8e0'][k],e:1.6});G.pop();light(ch,x-.7,1.3,z,[[.3,1,.5],[1,.35,.85],[.3,.65,1]][k],1,4,.5,.5);F.jars(G,x-.2,x+1.1,.9,z-.3,1.3);G.push(x+.6,.9,z+.2);G.lathe([[.09,0],[.11,.05],[.08,.1]],12,{m:L.stone});G.push(.03,.05,0,0,0,-.5).cyl(0,0,0,.02,.012,.16,6,M.stone).pop();G.pop();F.bench(G,x,z+1,1.8,0,M.dark)}
  // gran caldero del profesor
  G.push(29.6,0,-7.2);G.lathe([[.5,.28],[.75,.45],[.85,.8],[.78,1.05],[.86,1.12],[.8,1.12],[.72,1.02]],28,M.iron);for(let i=0;i<3;i++){const a=i/3*TAU+.5;G.tube([[Math.cos(a)*.6,.4,Math.sin(a)*.6],[Math.cos(a)*.8,0,Math.sin(a)*.8]],.05,6,M.iron)}for(let i=0;i<7;i++)G.push(Math.cos(i)*.25,.08,Math.sin(i)*.25,i,PI/2).cyl(0,-.3,0,.05,.05,.6,6,{m:L.bark}).pop();G.disc(0,.1,0,.4,12,{m:L.glow,c:'#ff6a20',e:2});for(let k=0;k<8;k++){const a=k/8*TAU;solid(G,Math.cos(a)*.74,Math.sin(a)*.74,.1,.32,0,1.12,-a)}solid(G,0,0,.6,.6,0,.7);G.pop();light(ch,29.6,1.7,-7.2,[.4,1,.75],4,8,1.3,.4);light(ch,29.6,.3,-7.2,FIRE,2,5,0);W.spawns.cauldron=[29.6,1,-7.2];W.fires.push({p:[29.6,.05,-7.2],room:'alq',s:.7});
  for(const z of[-13.6,-10.6,-7.6]){F.shelf(G,21.25,z,2.8,3.4,PI/2,{mix:1});F.shelf(G,38.75,z,2.8,3.4,-PI/2,{mix:1})}F.table(G,34.4,-5,2.4,.8,.92,M.wood);F.jars(G,33.4,34.2,.92,-5.2,1.2);W.spawns.ingr=[34.4,.95,-4.9];
  for(const x of[24,29.9,36])F.globe(ch,x,3.7,-10,.17,3.6,WARM,10,1);for(const x of[24,30,36])winLight(ch,x,3,-15.3,0,1,3.5,[.7,.7,.85],1.8,4);F.barrel(G,38.3,0,-4.6);F.barrel(G,37.6,0,-4.4,.8);F.plant(G,21.8,0,-4.7,1.5);for(let i=0;i<14;i++){const x=22.5+i*1.15;G.push(x,4.35,-14.4,R()*6);for(let k=0;k<5;k++)G.card(0,-.25,0,.18,.6,k*1.2,.2,{m:L.fabric,c:['#5a7a3a','#7a5a7a','#8a7a3a'][i%3]});G.pop()}
  // pizarra
  G.push(38.93,2.2,-4.8,-PI/2);G.pop();portal('gal','alq',30,1.5,-3.3);}
 // ───────── AULA DE RESONANCIA
 {const ch=chunk('res',{label:'Aula de Resonancia',box:[[20,0,3.6],[40,6,17]]}),G=ch.G;vol('res',19.5,40.5,-1,8,3.32,17.5);shell(ch,rectPts(20,40,3.6,17),0,5.6,[[win(-6.4,2.2,3.4,1.5),win(0,2.2,3.4,1.5),win(6.4,2.2,3.4,1.5)],[],[arch(0,1.8,2.9)],[win(0,2.6,3.4,1.5)]],{wall:{m:L.plaster,c:'#c8b9a4'},wains:1});flat(G,20,40,3,17,0,{m:L.wood});floor(19.7,40.3,3,17.3,0,'wood');ceil(G,20,40,3.6,17,5.6,{m:L.plaster,c:'#9db4c4'});for(let k=0;k<5;k++)G.box(22+k*4,5.45,10.3,.3,.3,13.4,M.dark,'xXy');
  F.rugRound(G,32,10.4,4.4,'#2e5566','#1d3543');G.torus(32,.03,10.4,3.6,.03,48,4,M.brass);
  for(let r=0;r<2;r++)for(let k=0;k<3;k++){const x=22.4+r*2.5,z=6.7+k*3.7;F.table(G,x,z,2.2,.7,.76,M.wood,PI/2);F.chair(G,x-.75,z-.5,PI/2,'#7a4a2e');F.chair(G,x-.75,z+.5,PI/2,'#7a4a2e');G.push(x,.76,z+.4,R());G.bev(0,.02,0,.22,.04,.3,{m:L.leather,c:'#294d5a'},.008);G.pop();G.push(x+.1,.76,z-.5,.3);G.grid([-.12,.004,.16],[.24,0,0],[0,0,-.32],{m:L.paper});G.pop();G.push(x-.15,.76,z-.75).lathe([[.03,0],[.035,.05],[.02,.06]],8,{m:L.skin,c:'#23303a'}).pop()}
  // mesa del profesor, campanas, diapasones y encerado
  F.table(G,37.8,13.4,2.2,.9,.8,M.dark,PI/2);G.push(39.9,2.3,8,-PI/2);G.bev(0,0,.05,4.4,1.9,.08,M.wood,.03);G.grid([-2.05,-.82,.095],[4.1,0,0],[0,1.64,0],{m:L.skin,c:'#22383c'});for(let i=0;i<7;i++){const pts=[];for(let k=0;k<10;k++)pts.push([-1.7+i*.55+k*.03,.4*Math.sin(k*.7+i)*(.5+i*.08)+(i%2?.2:-.25),.1]);G.tube(pts,.008,3,{m:L.glow,c:'#dfeee8',e:.5})}G.pop();
  G.push(38.9,0,4.9);G.box(0,2,0,1.6,.1,.1,M.wood);for(const a of[-.8,.8])G.box(a,1,0,.08,2,.1,M.wood);for(let i=0;i<5;i++)G.push(-.6+i*.3,1.55,0,0,0,0,1-i*.11).lathe([[.12,0],[.09,.1],[.07,.24],[0,.3]],12,M.brass).pop();G.pop();
  for(let i=0;i<4;i++){G.push(20.4,0,6.2+i*.9*0+i*2.6,PI/2);if(i!==1&&i!==2){G.lathe([[.22,0],[.05,.1],[.04,.8]],10,M.dark);for(const a of[-.09,.09])G.box(a,1.2,0,.035,.8,.05,M.brass);G.box(0,.82,0,.22,.05,.05,M.brass)}G.pop()}
  for(const[x,z]of[[24,7],[24,13.6],[32,7],[32,13.6],[37.5,10.4]])F.globe(ch,x,4.3,z,.2,4,WARM,11,1.2);for(const x of[23.6,30,36.4])winLight(ch,x,3.2,16.9,0,-1,5,[1,.62,.38],2,5);winLight(ch,20.1,3.2,10.3,1,0,4,[1,.62,.38],2.4,5);F.shelf(G,37.2,3.85,1.6,3,0,{mix:1});F.shelf(G,25.8,3.85,2.6,3,0,{mix:1});F.plant(G,20.8,0,4.4,1.7,1);F.banner(G,34.2,4.9,3.7,0,1.2,2.2,'#2f5d6b',0);
  portal('gal','res',30,1.5,3.3);}
 // ───────── DESCENSO Y CRIPTA
 {const st=chunk('stc',{label:'Descenso a la Cripta',amb:[.04,.05,.07],box:[[41.5,-6,-2.5],[53,4,2.5]],snd:'hall'}),G=st.G;vol('stc',41.2,53.2,-7,5,-2.9,2.9);const w={m:L.crypt,c:'#cdd0d8'};shell(st,rectPts(41.5,53,-2.4,2.4),-6,10,[[],[{x:0,w:2.6,h:3.4,arch:true,trim:M.iron}],[],[{x:0,y:6,w:2.4,h:3.4,arch:true}]],{wall:w,base:false,depth:.25});for(const s of W.solids);
  const n=30;for(let i=0;i<n;i++){const x=43+8*(i+.5)/n,y=-6*(i+1)/n;G.grid([x-.5*8/n,y,2.4],[8/n,0,0],[0,0,-4.8],{...w,c:'#e6e6ea'},2.4);G.grid([x-.5*8/n,y+6/n,-2.4],[0,0,4.8],[0,-6/n,0],w,2.4);if(i%1===0);}
  flat(G,41,43,-2.4,2.4,0,w);flat(G,51,53.5,-2.4,2.4,-6,w);floor(41.3,53.4,-2.6,2.6,0,'stone',(x)=>x<43?0:x>51?-6:-6*(x-43)/8);ceil(G,41.5,53,-2.4,2.4,4,w);for(const[x,y]of[[43,2.2],[46.5,-.3],[50,-2.9]]){F.sconce(st,x,y,-2.38,0,COOL,2.8);F.sconce(st,x,y,2.38,PI,COOL,2.8)}for(const x of[44.5,48.2,51.8])G.box(x,3.4,0,.4,1.2,4.8,w,'xXy');
  W.solids.push();portal('gal','stc',41.2,1.6,0);
  const ch=chunk('cry',{label:'La Cripta Sumergida',amb:[.035,.05,.065],box:[[53.5,-6,-10],[78,0,10]],snd:'cave'}),H=ch.G;vol('cry',53.2,80,-8,1,-10.6,10.6);const c={m:L.crypt};
  shell(ch,rectPts(53.5,67,-10,10),-6,5,[[],[{x:0,w:2.6,h:3.2,arch:true,trim:M.brass}],[],[{x:0,w:2.6,h:3.4,arch:true,trim:M.iron}]],{wall:c,depth:.4,corn:false});shell(ch,rectPts(67.8,79,-7,7),-6,5,[[],[],[],[{x:0,w:2.6,h:3.2,arch:true}]],{wall:{m:L.crypt,c:'#d8d2ea'},depth:.4});
  for(const[a,b,d,e]of[[53,55,-10,10],[55,65.4,-10,-1.4],[55,65.4,1.4,10],[65.4,68,-10,10],[55,65.4,-1.4,1.4]])flat(H,a,b,d,e,-6,{m:L.cobble,c:'#aab4c0'});flat(H,67.4,79,-7,7,-6,{m:L.tile,c:'#8fa8bc'});floor(53,67.6,-10.3,10.3,-6,'stone');floor(67.4,79.4,-7.3,7.3,-6,'tile');
  ceil(H,53.5,67,-10,10,-1,c);ceil(H,67.8,79,-7,7,-1,{m:L.plaster,c:'#3a5a7a'});for(const x of[57.2,63.4])for(const z of[-6,-2.6,2.6,6]){F.column(H,x,-6,z,.42,5,{m:L.crypt,c:'#e0e0e8'},{m:L.stone,s:.8},12)}for(const x of[57.2,63.4])rib(H,0,2.6,x,-3.4,2.3,.5,.3,{m:L.crypt},'x',10);
  // estanques luminosos
  for(const z of[-8,8]){H.torus(60.3,-5.95,z,1.5,.14,32,6,{m:L.stone});H.disc(60.3,-5.93,z,1.5,30,{m:L.glow,c:'#1f8f92',e:.9});light(ch,60.3,-5,z,COOL,5,10,2.4,.18);solid(null,60.3,z,1.2,1.2,-6,-5.8)}
  for(const[x,z,r]of[[53.6,-5,PI/2],[53.6,5,PI/2],[66.9,-5,-PI/2],[66.9,5,-PI/2]])F.sconce(ch,x,-3.4,z,r,COOL,2.6);
  for(const[x,z]of[[55,-9],[55.8,-9.2],[55.2,-8.2]])F.barrel(H,x,-6,z);F.crate(H,55,-6,8.8,.9,.2);F.crate(H,56.1,-6,9.1,.7,.6);F.crate(H,55.1,-5.1,8.8,.6,.8);for(let i=0;i<26;i++){const x=54+R()*12.5,z=(R()<.5?-1:1)*(3+R()*6.6);H.push(x,-6,z,R()*6).bev(0,.08,0,.2+R()*.3,.16,.2+R()*.2,c,.04).pop()}
  for(let i=0;i<7;i++){const x=54.2+R()*12,z=(i%2?-9.6:9.6);const h=.5+R();for(let k=0;k<4;k++)H.push(x+(R()-.5)*.5,-6,z+(R()-.5)*.3,0,(R()-.5)*.7,(R()-.5)*.7).cyl(0,0,0,.09,.0,h*(.5+R()*.6),6,{m:L.glow,c:'#62c8d8',e:1.1},0).pop();light(ch,x,-5.2,z*.95,COOL,1.4,5,1.1,.2)}
  // placa de presión y cámara de la nota
  H.box(66,-5.97,-6.5,1.3,.08,1.3,M.brass);W.spawns.plate=[66,-5.93,-6.5];W.spawns.cryChest=[76.5,-6,0,-PI/2];F.rugRound(H,75.5,0,2.6,'#3d2c5a','#1f1a38',-5.985);for(const z of[-5.5,5.5]){F.statue(H,72,-6,z,z>0?PI:0,1.35,1);F.globe(ch,75.5,-2.6,z*.6,.22,4.5,VIO,11,1.6)}F.globe(ch,70.5,-2.6,0,.22,4,VIO,10,1.6);
  portal('stc','cry',53.2,-4.5,0);}
 // ───────── TORRES: SALAS DE LAS ÓRDENES + OBSERVATORIO
 const TW=[['tSE',PI/4,'Sala de la Orden de la Brasa',1],['tNE',-PI/4,'Sala de la Orden de la Marea',2],['tSW',PI*3/4,'Sala de la Orden de la Bruma',3],['tNW',-PI*3/4,'Observatorio Mayor',0]];
 for(const[id,a,label,k]of TW){const d=20.4,cx=Math.cos(a)*d,cz=Math.sin(a)*d,ch=chunk(id,{label,box:[[cx-6.5,6,cz-6.5],[cx+6.5,14,cz+6.5]],amb:[.075,.07,.085]}),G=ch.G;const P=octPts(cx,cz,6.5);vol(id,cx-7.2,cx+7.2,5,20,cz-7.2,cz+7.2,(x,z)=>Math.hypot(x,z)>13.25&&Math.hypot(x-cx,z-cz)<7.4);const ang=q=>PI/2-q*PI/4;let di=0;for(let q=0;q<8;q++){const v=Math.cos(ang(q)-a-PI);if(v>.99)di=q}
  const ops={};for(let q=0;q<8;q++)ops[q]=q===di?[arch(0,2.2,3.2)]:(q-di+8)%2===0&&!(k&&(q-di+8)%8===4)?[win(0,2,3.4,1.4,1.5)]:[];shell(ch,P,6,5.4,ops,{wall:{m:L.plaster,c:['#8fa0b8','#c99b7c','#8fb6b8','#b3a8c4'][k]},wains:1.1,wainsM:k===1?M.red:M.wood});
  G.disc(cx,6,cz,7.05,32,{m:k===0?L.tile:L.wood,sub:1.2,c:k===0?'#c0d0e0':'#f4e2cf'});floor(cx-7,cx+7,cz-7,cz+7,6,'wood',(x,z)=>Math.hypot(x,z)>13&&Math.hypot(x-cx,z-cz)<7.1?6:null);
  const dm=[];for(let i=0;i<=8;i++){const t=i/8*PI/2;dm.push([Math.cos(t)*7.05,11.4+Math.sin(t)*4.2])}G.push(cx,0,cz).lathe(dm,32,{m:L.plaster,c:['#24395c','#8f4a30','#22596a','#54407e'][k]},0,TAU,true).pop();for(let q=0;q<8;q++){const t0=PI/8+q*PI/4,pts=[];for(let i=0;i<=8;i++){const t=i/8*1.5;pts.push([cx+Math.cos(t0)*Math.cos(t)*6.85,11.4+Math.sin(t)*4.05,cz+Math.sin(t0)*Math.cos(t)*6.85])}G.tube(pts,.1,6,M.brass)}
  // marco local: +z apunta hacia la puerta
  const ry=Math.atan2(-Math.cos(a),-Math.sin(a));G.push(cx,6,cz,ry);const col=['#2c4a6a','#8f3f26','#1f6a7e','#5a4590'][k],c2=['#1b2c44','#4a231a','#173f50','#352a5c'][k];
  if(k){F.rugRound(G,0,0,3.7,col,c2);F.fireplace(ch,0,-6.45,0,'#e8dcd0',9);F.armchair(G,-1.9,-2.7,.5,col);F.armchair(G,1.9,-2.7,-.5,col);F.armchair(G,-3,.4,PI/2,col,1,2);F.table(G,0,-1,1.2,.8,.45,M.dark);F.plates(G,.2,-1,.45,0);F.food(G,-.25,-1,.45,k);for(const s of[-1,1]){F.shelf(G,s*5.4,-3.6+.6,2.2,3.2,-s*PI/2,{mix:1});G.push(s*4.62,0,-4.62,-s*PI/4);F.banner(G,0,4.6,.0,0,1.3,2.4,col,k);G.pop()}F.table(G,3.6,2.4,1.6,.8,.76,M.wood,-.8);F.chair(G,3,3.1,2.5,col);F.bed(G,-4.6,3.4,PI*.75,col);F.plant(G,1.9,0,5.4,1.4,k);F.plant(G,-1.9,0,5.4,1.4,k);
   if(k===2){G.push(5.6,0,.2,-PI/2);G.box(0,.4,0,2.4,.8,.7,M.dark);G.grid([-1.15,.8,.32],[2.3,0,0],[0,1.4,0],{m:L.glow,c:'#1f7f95',e:.9});G.bev(0,2.25,0,2.4,.12,.7,M.brass);for(let i=0;i<9;i++)G.sph(-1+R()*2,1+R()*1.1,.34,.05,{m:L.glow,c:['#ffb070','#a0ffe0'][i%2],e:3},6,4,1.8,1,.5);solid(G,0,0,1.2,.4,0,2.2);G.pop();light(ch,4.7,1.5,.2,COOL,5,8,0)}
   if(k===1){G.push(5.4,0,.2,-PI/2);G.box(0,.4,0,1.6,.8,.8,{m:L.stone});G.bev(0,.95,0,.9,.22,.35,M.iron);G.cyl(0,.8,0,.12,.18,.1,8,M.iron);G.disc(-.55,.81,0,.18,10,{m:L.glow,c:'#ff5a1a',e:3});solid(G,0,0,.8,.4,0,.9);G.pop();light(ch,5,1.4,.2,FIRE,3,7,0)}
   if(k===3)for(let i=0;i<7;i++){F.plant(G,5.2-Math.abs(i-3)*.12,0,-1.2+i*.45,.7+R()*.6,i)}
   F.chandelier(ch,0,3.6,0,1.3,7,5.6,WARM,3)}
  else{ // observatorio
   G.disc(0,.006,0,4.6,40,{m:L.fabric,c:'#1c2f4e'});for(const r of[1.6,3,4.4])G.torus(0,.02,0,r,.03,48,4,M.brass);for(let i=0;i<40;i++){const b=R()*TAU,r=1+R()*3.4;G.sph(Math.cos(b)*r,.02,Math.sin(b)*r,.035,{m:L.glow,c:'#ffe7b0',e:3},5,3)}F.telescope(G,0,0,-3.6,PI/2,2);for(const s of[-1,1]){F.shelf(G,s*4.75,-4.25,2.4,3,-s*PI/4,{mix:1});F.table(G,s*4.9,.2,1.8,.9,.8,M.dark,PI/2);G.push(s*4.9,.8,.2,.4);G.grid([-.3,.005,.4],[.6,0,0],[0,0,-.8],{m:L.paper});G.pop()}[-1,0,1].forEach((s,i)=>{G.push(s*1.7,0,1.3-Math.abs(s)*.5);G.lathe([[.28,0],[.28,.1],[.12,.2],[.1,.85],[.22,1],[.24,1.05]],18,M.brass);solid(G,0,0,.2,.2,0,1.05);const e=G.M.elements;W.spawns['ped'+i]=[e[12],e[13]+1.12,e[14]];G.pop()});F.globe(ch,0,3.6,0,.28,7,COOL,13,5);F.globe(ch,-3.4,3,3.2,.16,2.6,WARM,8,4);F.globe(ch,3.4,3,3.2,.16,2.6,WARM,8,4);F.plant(G,2,0,5.3,1.5);F.plant(G,-2,0,5.3,1.5)}
  for(const s of[-1,1])F.sconce(ch,s*3.2*1,2.6,5.65-.0,PI+s*.0,WARM,1.6);G.pop();
  for(let q=0;q<8;q++)if(q!==di&&ops[q].length){const b=ang(q),x=Math.cos(b),z=Math.sin(b);winLight(ch,cx+x*6.4,9.2,cz+z*6.4,-x,-z,2.4,[1,.64,.42],1.8,4)}
  W.spawns['door_'+id]=[Math.cos(a)*13.25,6,Math.sin(a)*13.25,a];portal('rot',id,Math.cos(a)*13.3,7.5,Math.sin(a)*13.3)}
}
