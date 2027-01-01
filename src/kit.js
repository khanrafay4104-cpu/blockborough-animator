import * as THREE from 'three'; import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
export {THREE};
let sd=7;export const rnd=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
export const cv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c};
const hex=c=>new THREE.Color(c);export const shade=(c,k)=>{const x=hex(c);k<0?x.lerp(hex('#000'),-k):x.lerp(hex('#fff'),k);return'#'+x.getHexString()};
const grain=cv(256,256,(g)=>{const d=g.createImageData(256,256);for(let i=0;i<d.data.length;i+=4){const v=rnd()*255;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=26}g.putImageData(d,0,0)});
export const tex=(w,h,f,rx,ry,gr=1)=>{const c=cv(w,h,(g)=>{f(g,w,h);if(gr){g.globalAlpha=gr;g.globalCompositeOperation='overlay';for(let x=0;x<w;x+=256)for(let y=0;y<h;y+=256)g.drawImage(grain,x,y)}});const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;t.wrapS=t.wrapT=THREE.RepeatWrapping;if(rx)t.repeat.set(rx,ry);return t};
const mc={};export const mat=(c,r=.7)=>mc[c+r]??=new THREE.MeshStandardMaterial({color:c,roughness:r});
export const tm=(t,r=.8)=>new THREE.MeshStandardMaterial({map:t,roughness:r});
export const mesh=(g,m,x=0,y=0,z=0,p,sh=1)=>{const o=new THREE.Mesh(g,typeof m=='string'?mat(m):m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=!!sh;p&&p.add(o);return o};
const gc={};export const box=(w,h,d,m,x,y,z,p,r=.05)=>{r=Math.min(r,w/2.1,h/2.1,d/2.1);const k=[w,h,d,r].join();return mesh(gc[k]??=r>.004?new RoundedBoxGeometry(w,h,d,2,r):new THREE.BoxGeometry(w,h,d),m,x,y,z,p)};
export const cyl=(a,b,h,m,x,y,z,p,s=24)=>mesh(new THREE.CylinderGeometry(a,b,h,s),m,x,y,z,p);
export const sph=(r,m,x,y,z,p)=>mesh(new THREE.SphereGeometry(r,24,18),m,x,y,z,p);
// ---------- clothes: every body block is one box with a painted texture, like classic blocky avatars
const folds=(g,w,h,c,n=7)=>{for(let i=0;i<n;i++){const x=rnd()*w,y=rnd()*h,l=w*(.2+rnd()*.35),a=rnd()*1.2-.6;g.strokeStyle=rnd()<.5?'rgba(0,0,0,.10)':'rgba(255,255,255,.08)';g.lineWidth=w*.035;g.lineCap='round';g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+l*.5,y+a*l*.8,x+l,y+a*l);g.stroke()}};
const ao=(g,w,h,t=.18,b=.28)=>{let q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,`rgba(0,0,20,${t})`);q.addColorStop(.14,'rgba(0,0,20,0)');q.addColorStop(.8,'rgba(0,0,20,0)');q.addColorStop(1,`rgba(0,0,20,${b})`);g.fillStyle=q;g.fillRect(0,0,w,h);q=g.createLinearGradient(0,0,w,0);q.addColorStop(0,'rgba(0,0,20,.16)');q.addColorStop(.12,'rgba(0,0,20,0)');q.addColorStop(.88,'rgba(0,0,20,0)');q.addColorStop(1,'rgba(0,0,20,.16)');g.fillStyle=q;g.fillRect(0,0,w,h)};
const rib=(g,x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h);g.fillStyle='rgba(0,0,0,.2)';for(let i=x;i<x+w;i+=9)g.fillRect(i,y,3,h)};
const stitch=(g,pts,c='rgba(255,235,190,.75)')=>{g.strokeStyle=c;g.lineWidth=2.5;g.setLineDash([7,5]);g.beginPath();pts.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.stroke();g.setLineDash([])};
const pattern=(g,w,h,o)=>{g.fillStyle=o.c;g.fillRect(0,0,w,h);if(o.t=='stripe'){g.fillStyle=o.c2;for(let y=20;y<h;y+=56)g.fillRect(0,y,w,26)}
 if(o.t=='plaid'){g.fillStyle='rgba(0,0,0,.25)';for(let i=0;i<w;i+=64){g.fillRect(i,0,26,h);}for(let i=0;i<h;i+=64)g.fillRect(0,i,w,26);g.strokeStyle='rgba(255,240,200,.55)';g.lineWidth=3;for(let i=45;i<w;i+=64){g.beginPath();g.moveTo(i,0);g.lineTo(i,h);g.stroke()}for(let i=45;i<h;i+=64){g.beginPath();g.moveTo(0,i);g.lineTo(w,i);g.stroke()}}
 if(o.t=='knit'){g.strokeStyle='rgba(0,0,0,.16)';g.lineWidth=3;for(let y=0;y<h;y+=12)for(let x=0;x<w;x+=16){g.beginPath();g.moveTo(x,y);g.lineTo(x+8,y+8);g.lineTo(x+16,y);g.stroke()}}
 folds(g,w,h,o.c)};
function torso(o,f){return tex(256,256,(g,w,h)=>{pattern(g,w,h,o);const F=f=='f';
 if(o.t=='hoodie'){rib(g,0,h-24,w,24,shade(o.c,-.18));if(F){g.strokeStyle='rgba(0,0,0,.35)';g.lineWidth=4;g.beginPath();g.moveTo(66,232);g.lineTo(66,196);g.lineTo(92,148);g.lineTo(164,148);g.lineTo(190,196);g.lineTo(190,232);g.stroke();g.fillStyle='rgba(0,0,0,.08)';g.fill();g.fillStyle=shade(o.c,-.25);g.beginPath();g.ellipse(128,-6,70,34,0,0,7);g.fill();for(const x of[104,152]){g.fillStyle='rgba(0,0,0,.25)';g.fillRect(x+3,20,9,74);g.fillStyle='#f3ead9';g.fillRect(x,18,9,72);g.fillStyle='#8b8078';g.fillRect(x-1,84,11,12)}}}
 if(F&&(o.t=='stripe'||o.t=='knit'||o.t=='tee')){g.strokeStyle=shade(o.c,-.3);g.lineWidth=9;g.beginPath();g.ellipse(128,-14,62,38,0,0,7);g.stroke()}
 if(o.t=='tee'&&F&&o.c2){g.fillStyle=o.c2;g.beginPath();for(let i=0;i<10;i++){const r=i%2?20:46,a=i*Math.PI/5-Math.PI/2;g.lineTo(128+r*Math.cos(a),124+r*Math.sin(a))}g.fill()}
 if(o.t=='plaid'&&F){g.fillStyle='rgba(0,0,0,.3)';g.fillRect(118,0,3,h);g.fillStyle='#f5e9cf';for(let y=30;y<h;y+=48){g.beginPath();g.arc(130,y,6,0,7);g.fill()}g.fillStyle=shade(o.c,-.3);g.beginPath();g.moveTo(70,0);g.lineTo(128,40);g.lineTo(186,0);g.fill()}
 if(o.t=='apron'){if(F){g.fillStyle='#fbf6ea';g.fillRect(44,44,168,212);g.fillRect(66,0,18,50);g.fillRect(172,0,18,50);g.strokeStyle='rgba(120,90,60,.4)';g.lineWidth=3;g.strokeRect(78,138,100,66);stitch(g,[[52,250],[52,52],[204,52],[204,250]],'rgba(160,120,80,.6)')}else{g.fillStyle='#fbf6ea';g.fillRect(0,150,w,22)}}
 if(o.t=='suit'&&F){g.fillStyle='#fff';g.beginPath();g.moveTo(76,0);g.lineTo(180,0);g.lineTo(128,150);g.fill();g.fillStyle=o.c2||'#b3202c';g.beginPath();g.moveTo(116,2);g.lineTo(140,2);g.lineTo(134,24);g.lineTo(146,104);g.lineTo(128,130);g.lineTo(110,104);g.lineTo(122,24);g.fill();g.strokeStyle='rgba(0,0,0,.45)';g.lineWidth=5;g.beginPath();g.moveTo(72,0);g.lineTo(128,154);g.lineTo(184,0);g.moveTo(128,154);g.lineTo(128,h);g.stroke();g.fillStyle='#e8c75a';for(const y of[180,214]){g.beginPath();g.arc(144,y,7,0,7);g.fill()}
  if(o.sash){g.save();g.translate(128,128);g.rotate(.72);g.fillStyle='#d9a520';g.fillRect(-190,-26,380,52);g.fillStyle='#fff3c4';g.fillRect(-190,-22,380,5);g.fillRect(-190,17,380,5);g.fillStyle='#5b2c06';g.font='700 38px Fred';g.textAlign='center';g.textBaseline='middle';g.fillText('MAYOR',0,2);g.restore()}}
 if(o.t=='uniform'&&F){g.fillStyle=shade(o.c,-.25);g.beginPath();g.moveTo(60,0);g.lineTo(128,64);g.lineTo(196,0);g.lineTo(168,0);g.lineTo(128,36);g.lineTo(88,0);g.fill();g.fillStyle='rgba(0,0,0,.25)';g.fillRect(127,50,3,h);g.fillStyle='#fff';for(let y=80;y<h-20;y+=44){g.beginPath();g.arc(138,y,6,0,7);g.fill()}g.fillStyle='#fdfdfd';g.fillRect(160,84,68,34);g.fillStyle='#d2432f';g.fillRect(160,84,68,12);g.fillStyle='#333';g.font='700 19px Fred';g.fillText('MOM',173,113);g.strokeStyle='rgba(0,0,0,.25)';g.lineWidth=3;g.strokeRect(34,86,62,54)}
 if(o.t!='hoodie'&&o.t!='apron'){g.fillStyle='#33261c';g.fillRect(0,h-18,w,18);if(F){g.fillStyle='#d8b35a';g.fillRect(112,h-19,32,18)}}
 ao(g,w,h)})}
function arm(o,skin){return tex(128,256,(g,w,h)=>{const L=o.short?96:206;pattern(g,w,h,o);if(o.t=='apron'){g.fillStyle=shade(o.c,.1);g.fillRect(0,0,w,L)}g.fillStyle=skin;g.fillRect(0,L,w,h);
 if(o.t=='hoodie'||o.t=='knit')rib(g,0,L-20,w,20,shade(o.c,-.18));else{g.fillStyle='rgba(0,0,0,.22)';g.fillRect(0,L-5,w,5)}if(o.t=='suit'){g.fillStyle='#fff';g.fillRect(0,L-10,w,10)}
 g.fillStyle='rgba(60,20,0,.22)';g.fillRect(0,L,w,7);ao(g,w,h,.12,.2)})}
function leg(o,skin){return tex(128,256,(g,w,h)=>{const L=o.short?118:214;if(o.short){g.fillStyle=skin;g.fillRect(0,0,w,h);g.fillStyle='#fff';g.fillRect(0,186,w,30);g.fillStyle='#c33';g.fillRect(0,192,w,5)}
 g.fillStyle=o.c;g.fillRect(0,0,w,L);g.save();g.beginPath();g.rect(0,0,w,L);g.clip();folds(g,w,L,o.c,8);if(o.t=='jeans'){g.globalAlpha=.10;g.fillStyle='#fff';for(let i=0;i<w;i+=5)g.fillRect(i,0,2,L);g.globalAlpha=.16;g.beginPath();g.ellipse(64,120,34,56,0,0,7);g.fill();g.globalAlpha=1;stitch(g,[[8,0],[8,L]]);g.strokeStyle='rgba(0,0,0,.35)';g.lineWidth=3;g.beginPath();g.moveTo(20,0);g.quadraticCurveTo(28,46,w,44);g.stroke();stitch(g,[[26,4],[36,36],[w,36]])}g.restore();g.fillStyle='rgba(0,0,0,.25)';g.fillRect(0,L-4,w,5);
 const s=o.shoe||'#e8e8ea';g.fillStyle=s;g.fillRect(0,214,w,30);g.fillStyle='#fff';g.fillRect(0,238,w,18);g.fillStyle='rgba(0,0,0,.35)';g.fillRect(0,236,w,3);g.fillStyle='rgba(0,0,0,.2)';g.fillRect(0,249,w,7);
 if(s!='#26262b'){g.strokeStyle='#fff';g.lineWidth=4;for(const y of[219,227]){g.beginPath();g.moveTo(44,y);g.lineTo(84,y+5);g.stroke()}}ao(g,w,h,.1,.05)})}
const headGeo=new THREE.LatheGeometry((()=>{const p=[[0,0]],R=.64,H=1.24,b=.2;for(let i=0;i<=8;i++){const a=i/8*Math.PI/2;p.push([R-b+b*Math.sin(a),b-b*Math.cos(a)])}for(let i=0;i<=8;i++){const a=i/8*Math.PI/2;p.push([R-b+b*Math.cos(a),H-b+b*Math.sin(a)])}p.push([0,H]);return p.map(q=>new THREE.Vector2(...q))})(),40);
const faceGeo=new THREE.CylinderGeometry(.648,.648,1.0,24,1,true,-.88,1.76);
export function face(sk,o={}){const S=320,c=cv(S,S,()=>{}),t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;let last='';
 return{t,draw(e={}){const k=JSON.stringify(e);if(k==last)return;last=k;const g=c.getContext('2d');g.clearRect(0,0,S,S);g.lineCap=g.lineJoin='round';const I='#17130f',{eye:eye0='open',lx=0,ly=0,brow=0,by=0,m='smile',tear=0,st=0,sweat=0}=e,Y=138;
  for(const s of[-1,1]){const eye=eye0=='wink'?(s<0?'closed':'wide'):eye0,x=160+s*46;g.strokeStyle=g.fillStyle=I;g.lineWidth=7;
   if(eye=='open'||eye=='wide'||eye=='side'){const w=eye=='wide'?21:14,h=eye=='wide'?27:22;if(eye!='open'){g.fillStyle='#fff';g.beginPath();g.ellipse(x,Y,w+3,h+3,0,0,7);g.fill();g.lineWidth=4;g.stroke()}g.fillStyle=I;g.beginPath();const pw=eye=='wide'?8:eye=='side'?9:12,ph=eye=='wide'?10:eye=='side'?14:20;g.ellipse(x+lx*8,Y+ly*8,pw,ph,0,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(x+lx*8+4,Y+ly*8-ph*.4,eye=='open'?4.6:3,0,7);g.fill();
    if(o.lash){g.strokeStyle=I;g.lineWidth=5;g.beginPath();g.moveTo(x+s*10,Y-15);g.lineTo(x+s*23,Y-24);g.moveTo(x+s*13,Y-7);g.lineTo(x+s*26,Y-12);g.stroke()}}
   if(eye=='happy'){g.beginPath();g.arc(x,Y+8,17,Math.PI*1.12,Math.PI*1.88);g.stroke()}
   if(eye=='closed'){g.beginPath();g.arc(x,Y-8,17,.35,Math.PI-.35);g.stroke()}
   if(eye=='blank'){g.fillStyle='#fff';g.beginPath();g.ellipse(x,Y,20,26,0,0,7);g.fill();g.lineWidth=4;g.stroke()}
   if(eye=='squint'){g.beginPath();g.moveTo(x-s*12,Y);g.lineTo(x+s*13,Y-13);g.moveTo(x-s*12,Y);g.lineTo(x+s*13,Y+13);g.stroke()}
   if(o.brow!==0){g.strokeStyle=o.brow||I;g.lineWidth=8;g.beginPath();g.moveTo(x-s*17,Y-40-by-brow*11);g.lineTo(x+s*18,Y-41-by+brow*9);g.stroke()}
   if(tear){const ty=Y+24+tear*62;g.fillStyle='#7fd4ff';g.strokeStyle='#3d9fe0';g.lineWidth=2.5;g.beginPath();g.moveTo(x+s*7,ty-17);g.quadraticCurveTo(x+s*7+12,ty+2,x+s*7,ty+8);g.quadraticCurveTo(x+s*7-12,ty+2,x+s*7,ty-17);g.fill();g.stroke();g.strokeStyle='rgba(127,212,255,.55)';g.lineWidth=5;g.beginPath();g.moveTo(x+s*7,Y+22);g.lineTo(x+s*7,ty-14);g.stroke()}}
  const my=216;g.strokeStyle=g.fillStyle=I;g.lineWidth=7;g.beginPath();
  if(m=='smile'){g.arc(160,my-24,28,.45,Math.PI-.45);g.stroke()}if(m=='smirk'){g.moveTo(140,my);g.quadraticCurveTo(168,my+12,186,my-12);g.stroke()}
  if(m=='flat'){g.moveTo(144,my);g.lineTo(176,my);g.stroke()}if(m=='sad'){g.arc(160,my+22,24,Math.PI*1.2,Math.PI*1.8);g.stroke()}
  if(m=='wavy'){g.moveTo(130,my);for(let i=0;i<5;i++)g.quadraticCurveTo(136+i*12,my+(i%2?9:-9),142+i*12,my);g.stroke()}
  if(m=='o'){g.fillStyle='#5b1410';g.ellipse(160,my,13,17,0,0,7);g.fill();g.stroke()}
  if(m=='talk'){g.fillStyle='#5b1410';g.ellipse(160,my-2,17,11,0,0,7);g.fill();g.stroke()}
  if(m=='open'||m=='ah'){const h=m=='ah'?36:27;g.fillStyle='#5b1410';g.moveTo(128,my-14);g.lineTo(192,my-14);g.quadraticCurveTo(190,my+h,160,my+h);g.quadraticCurveTo(130,my+h,128,my-14);g.fill();g.stroke();g.save();g.clip();g.fillStyle='#fff';g.fillRect(120,my-18,80,13);g.fillStyle='#e8776d';g.beginPath();g.ellipse(160,my+h,22,13,0,0,7);g.fill();g.restore()}
  if(m=='grin'){g.fillStyle='#fff';g.moveTo(100,my-26);g.quadraticCurveTo(160,my+4,220,my-26);g.quadraticCurveTo(160,my+62,100,my-26);g.fill();g.stroke();g.lineWidth=3;for(let i=-3;i<4;i++){g.beginPath();g.moveTo(160+i*14,my-13);g.lineTo(160+i*13,my+17-Math.abs(i)*7);g.stroke()}}
  if(m=='chew'){g.ellipse(160,my,24,7,0,0,7);g.stroke()}
  if(st||o.stache){const n=st||1;g.strokeStyle=st?'#111':o.stache;g.lineWidth=st?9:15;g.beginPath();const q=x=>196-Math.sin(Math.abs(x)/62*Math.PI)*-10-(Math.abs(x)>44?(Math.abs(x)-44)*.9:0);const a=-62,b=-62+124*n;for(let x=a;x<=b;x+=2)x==a?g.moveTo(160+x,q(x)):g.lineTo(160+x,q(x));g.stroke();if(st>.98){for(const s of[-1,1]){g.lineWidth=5;g.beginPath();g.arc(160+s*62,173,8,0,5);g.stroke()}}}
  if(o.glass){g.strokeStyle='#2a2a33';g.lineWidth=6;for(const s of[-1,1]){g.beginPath();g.arc(160+s*46,Y,33,0,7);g.stroke()}g.beginPath();g.moveTo(147,Y);g.lineTo(173,Y);g.stroke()}
  if(sweat){g.fillStyle='#8ddcff';const yy=96+sweat*120;g.beginPath();g.moveTo(262,yy-24);g.quadraticCurveTo(279,yy+4,262,yy+10);g.quadraticCurveTo(245,yy+4,262,yy-24);g.fill();g.strokeStyle='#3d9fe0';g.lineWidth=2.5;g.stroke()}
  g.fillStyle='rgba(255,90,70,.13)';for(const s of[-1,1]){g.beginPath();g.ellipse(160+s*76,186,18,11,0,0,7);g.fill()}
  t.needsUpdate=true}}}
function hair(h,st,c){if(!st)return;const T=tex(256,128,(g,w,hh)=>{g.fillStyle=c;g.fillRect(0,0,w,hh);for(let i=0;i<150;i++){g.strokeStyle=rnd()<.5?shade(c,-.35):shade(c,.16);g.globalAlpha=.5;g.lineWidth=1.5+rnd()*2;const x=rnd()*w;g.beginPath();g.moveTo(x,0);g.quadraticCurveTo(x+rnd()*14-7,hh/2,x+rnd()*20-10,hh);g.stroke()}g.globalAlpha=1},2,1),m=tm(T,.62);m.side=2;
 const cone=(r,l,x,y,z,rx,rz,sx=1)=>{const o=mesh(new THREE.ConeGeometry(r,l,7),m,x,y,z,h);o.rotation.set(rx,0,rz);o.scale.x=sx;return o};
 const shell=(yb,front)=>{ // skull cap; the front opening keeps the face clear
  const pr=[[.72,yb],[.735,.95]];for(let i=0;i<=7;i++){const a=i/7*Math.PI/2;pr.push([.735*Math.cos(a)**.55,1.05+.37*Math.sin(a)])}const V=pr.map(p=>new THREE.Vector2(...p));mesh(new THREE.LatheGeometry(V,30,front,Math.PI*2-2*front),m,0,0,0,h);
  const top=[[.735,.98]];for(let i=0;i<=7;i++){const a=i/7*Math.PI/2;top.push([.735*Math.cos(a)**.55,1.05+.37*Math.sin(a)])}mesh(new THREE.LatheGeometry(top.map(p=>new THREE.Vector2(...p)),30),m,0,0,0,h)};
 const fringe=(n,l,w=.95)=>{for(let i=0;i<n;i++){const a=-w+2*w*i/(n-1);const l2=l*.7;const o=mesh(new THREE.ConeGeometry(.17,l2*(.8+.4*((i*7%5)/4)),6),m,Math.sin(a)*.69,1.03-l2*.28,Math.cos(a)*.69,h);o.rotation.set(Math.PI,-a,((i*3%4)-1.5)*.16);o.scale.z=.5}};
 if(st=='spiky'){shell(.35,1.02);fringe(8,.42);for(let r=0;r<3;r++)for(let i=0,n=[9,7,3][r];i<n;i++){const a=i/n*6.28+r*.5,R=[.5,.3,.08][r];cone(.17,.55+.16*((i*5+r)%3),Math.sin(a)*R,1.42+r*.08,Math.cos(a)*R,Math.cos(a)*(.95-r*.3),-Math.sin(a)*(.95-r*.3))}}
 if(st=='messy'){shell(.3,1.0);fringe(7,.5);for(let i=0;i<14;i++){const a=i*2.4,R=.62*Math.sqrt(i/14);const o=mesh(new THREE.SphereGeometry(.27,12,9),m,Math.sin(a)*R,1.36+.12*(1-R),Math.cos(a)*R,h);o.scale.set(1,.7,1.25);o.rotation.y=a}}
 if(st=='curly'){shell(.45,1.05);for(let i=0;i<46;i++){const y=1-i/46*.75,a=i*2.4,R=.78*Math.sqrt(1-Math.pow(Math.max(0,y-.35)/.75,2));const z=Math.cos(a)*R;if(z>.35&&y<.62)continue;mesh(new THREE.SphereGeometry(.2,10,8),m,Math.sin(a)*R,.62+y*.78,z,h)}}
 if(st=='bob'||st=='long'){shell(st=='bob'?-.05:.0,.98);fringe(6,.4,.9);for(const s of[-1,1]){const o=box(.22,st=='bob'?1.05:1.5,.5,m,s*.7,st=='bob'?.42:.25,.12,h,.1);o.rotation.z=s*.05}if(st=='long')box(1.2,1.7,.3,m,0,.15,-.66,h,.13)}
 if(st=='bun'){shell(.18,1.0);const p=mesh(new THREE.SphereGeometry(.4,16,12),m,0,1.5,-.45,h);p.scale.y=.85;for(const s of[-1,1]){const o=mesh(new THREE.SphereGeometry(.45,16,12,0,6.3,0,1.6),m,s*.3,.98,.42,h);o.scale.set(.95,.75,.62);o.rotation.z=-s*.55}for(const s of[-1,1]){const o=cone(.09,.7,s*.68,.6,.3,Math.PI,s*.08)}}
 if(st=='short'){shell(.5,1.0);fringe(9,.24)}if(st=='bald'){for(let i=-9;i<=9;i++){const a=Math.PI+i*.2;mesh(new THREE.SphereGeometry(.15,10,8),m,Math.sin(a)*.64,.62,Math.cos(a)*.64,h)}}}
const blobT=new THREE.CanvasTexture(cv(128,128,(g)=>{const q=g.createRadialGradient(64,64,6,64,64,62);q.addColorStop(0,'rgba(0,0,15,.5)');q.addColorStop(1,'rgba(0,0,15,0)');g.fillStyle=q;g.fillRect(0,0,128,128)}));
const bG=new THREE.BoxGeometry(1,1,1);
export function guy(o,p){const g=new THREE.Group(),b=new THREE.Group();g.add(b);p.add(g);const sk=o.skin,S=o.shirt,P=o.pants;
 const six=(s,t,bt)=>[s,s,t,bt,s,s];const tf=tm(torso(S,'f')),tb=tm(torso(S,'b')),cp=mat(S.c,.85);
 box(1.98,1.98,.98,[tb,tb,cp,cp,tf,tb],0,3,0,b,.05);
 const a=six(tm(arm(S,sk)),cp,mat(sk)),l=six(tm(leg(P,sk)),mat(P.c,.85),mat('#ddd'));
 const limb=(x,y,m)=>{const q=new THREE.Group();q.position.set(x,y,0);b.add(q);box(.97,1.98,.97,m,0,m==a?-.5:-1,0,q,.05);return q};
 const r={g,b,la:limb(-1.5,3.5,a),ra:limb(1.5,3.5,a),ll:limb(-.5,2,l),rl:limb(.5,2,l),h:new THREE.Group(),o};
 r.h.position.set(0,3.98,0);b.add(r.h);mesh(headGeo,mat(sk,.6),0,0,0,r.h);r.f=face(sk,o.face||{});const fm=mesh(faceGeo,new THREE.MeshStandardMaterial({map:r.f.t,transparent:true,roughness:.6}),0,.58,0,r.h);fm.castShadow=false;hair(r.h,o.hair,o.hc);
 if(S.t=='hoodie'){const t=mesh(new THREE.TorusGeometry(.66,.2,10,24),mat(S.c,.9),0,4.02,-.1,b);t.rotation.x=Math.PI/2-.12;t.scale.set(1.08,.82,1)}
 if(o.hat=='chef'){cyl(.7,.66,.42,'#fff',0,1.42,0,r.h);for(let i=0;i<7;i++){const q=i/7*6.28;sph(i==6?.5:.4,mat('#fff',.9),Math.sin(q)*.42,1.85,Math.cos(q)*.42,r.h)}sph(.55,mat('#fff',.9),0,2,0,r.h)}
 if(o.hat=='top'){cyl(1.02,1.02,.09,mat('#1d1b26',.5),0,1.22,0,r.h,36);cyl(.68,.64,1.1,mat('#1d1b26',.5),0,1.78,0,r.h,36);cyl(.665,.665,.2,'#c22c38',0,1.38,0,r.h,36)}
 if(o.hat=='cap'){mesh(new THREE.SphereGeometry(.74,24,12,0,6.3,0,1.57),mat(o.hatc),0,1.0,0,r.h).scale.y=.72;const v=cyl(.6,.6,.07,mat(o.hatc),0,1.03,.5,r.h);v.scale.set(.95,1,1.05)}
 const bl=mesh(new THREE.PlaneGeometry(3.6,2.8),new THREE.MeshBasicMaterial({map:blobT,transparent:true,depthWrite:false}),0,.03,0,g,0);bl.rotation.x=-Math.PI/2;r.blob=bl;g.scale.setScalar(o.s||1);r.f.draw();return r}
export const pose=(c,p={})=>{for(const k of['la','ra','ll','rl','h','b']){const v=p[k]||[0,0,0];c[k].rotation.set(v[0]||0,v[1]||0,v[2]||0)}c.b.position.y=p.y||0};
export const walk=(c,t,sp=8.5,A=.8,arms=1)=>{const a=Math.sin(t*sp)*A;c.ll.rotation.x=a;c.rl.rotation.x=-a;if(arms){c.la.rotation.x=-a*1.05;c.ra.rotation.x=a*1.05}c.b.position.y=Math.abs(Math.cos(t*sp))*.14*A-.04};
