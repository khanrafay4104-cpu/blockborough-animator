import {THREE,guy,pose,walk,box,cyl,sph,mesh,mat,tm,tex,rnd} from './kit.js';
export * from './kit.js';

export const W=1080,H=1920,TM=window.TM,mk=TM.mk;const R=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});R.setSize(W,H,false);R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.toneMapping=THREE.NeutralToneMapping;R.toneMappingExposure=1.0;R.shadowMap.autoUpdate=false;
export const S=new THREE.Scene(),hemi=new THREE.HemisphereLight('#e8f3ff','#b99c7a',1.5),sun=new THREE.DirectionalLight('#ffedc9',3);S.add(hemi,sun,sun.target);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-15,right:15,top:17,bottom:-15,near:1,far:90});sun.shadow.normalBias=.04;sun.shadow.bias=-.0004;sun.shadow.radius=5;
const rim=new THREE.DirectionalLight('#bcdcff',.9);S.add(rim,rim.target);
await new FontFace('Fred','url(/fonts/fredoka.woff2)').load().then(f=>document.fonts.add(f));
export const A=new THREE.Group();S.add(A);export const C={};export const mkc=(n,o)=>C[n]=guy(o,A);export const P={};export const G=n=>{const g=new THREE.Group();A.add(g);P[n]=g;return g};export const SETS={};export const addSet=(n,g)=>{SETS[n]=g;return g};
const motes=(()=>{const n=160,a=new Float32Array(n*3);for(let i=0;i<n;i++){a[i*3]=(rnd()-.5)*18;a[i*3+1]=rnd()*9;a[i*3+2]=(rnd()-.5)*26}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(a,3));const t=new THREE.CanvasTexture((()=>{const c=document.createElement('canvas');c.width=c.height=32;const x=c.getContext('2d'),q=x.createRadialGradient(16,16,1,16,16,15);q.addColorStop(0,'#fff');q.addColorStop(1,'rgba(200,235,255,0)');x.fillStyle=q;x.fillRect(0,0,32,32);return c})());const m=new THREE.Points(g,new THREE.PointsMaterial({map:t,size:.2,transparent:true,depthWrite:false,opacity:.85}));S.add(m);return m})();
export const cam=new THREE.PerspectiveCamera(45,W/H,.1,320),out=document.createElement('canvas');out.width=W;out.height=H;const g=out.getContext('2d',{alpha:false});const sm=document.createElement('canvas');sm.width=W/4;sm.height=H/4;const sg=sm.getContext('2d');
export const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ez=x=>1-Math.pow(1-cl(x),3),io=x=>{x=cl(x);return x*x*(3-2*x)},mix=(a,b,k)=>a+(b-a)*k;
export const back=x=>{x=cl(x);const c=1.9;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
export let F={};export const L=(p,t,f=45,r=0)=>{cam.position.set(...p);cam.up.set(Math.sin(r),Math.cos(r),0);cam.lookAt(...t);cam.fov=f};
export const put=(n,x,z,ry=0,po={},fa={},y=0)=>{const c=C[n];c.g.visible=true;c.g.position.set(x,y,z);c.g.rotation.y=ry;pose(c,po);c.f.draw(fa);c.blob.visible=y<.2;return c};
export const prop=(n,x,y,z,r=[0,0,0],s=1)=>{const o=P[n];o.visible=true;o.position.set(x,y,z);o.rotation.set(...r);o.scale.setScalar(s);return o};
export const EY=[{},{m:'open',eye:'happy'},{m:'smile'},{m:'talk'},{m:'flat',brow:.5},{m:'open'},{eye:'happy'},{m:'smirk'}];
export const talk=(i,t)=>t>mk[i][0]&&t<mk[i][1]&&(t*8.5%1)<.55;export const say=(i,t,a='talk',b='smile')=>talk(i,t)?a:b;export const s=i=>mk[i][0]-.07;const v3=new THREE.Vector3();
export function run(SH,hl,def,opt={}){SH.forEach((a,i)=>a.push(i+1<SH.length?SH[i+1][0]:TM.T));
window.frame=t=>{const h=SH.findLast(a=>t>=a[0])||SH[0];F={set:def,sun:0};for(const n in C)C[n].g.visible=false;for(const n in P)P[n].visible=false;const u=t-h[0],k=cl(u/(h[2]-h[0]));h[1](u,k,t);
 for(const n in SETS)SETS[n].visible=n==F.set;opt.pre&&opt.pre(t,u,F);const X=F.inside?1:0;
 cam.updateProjectionMatrix();cam.updateMatrixWorld();const d=new THREE.Vector3();cam.getWorldDirection(d);const f=cam.position.clone().addScaledVector(d,11);f.y=0;if(F.bell)f.y=18;
 sun.target.position.copy(f);const so=X?[2.5,16,17]:F.sun==1?[-14,9,14]:[9,20,15];if(F.so)so.splice(0,3,...F.so);sun.position.copy(f).add(v3.set(...so));sun.color.set(F.sun?'#ffb070':X?'#fff0d6':'#fff1d2');sun.intensity=F.night?F.li||.9:F.sun==1?3.3:X?2.3:3.1;hemi.intensity=F.night?F.hi||.75:X?1.75:F.sun==1?1.25:1.55;if(F.night)sun.color.set('#9fc0ff');hemi.color.set(F.night?'#7f9bd8':F.sun==1?'#ffd9c2':'#e8f3ff');rim.target.position.copy(f);rim.position.copy(f).add(v3.set(-10,9,-14));rim.color.set(F.sun==1?'#ffc08a':'#cfe6ff');
 motes.visible=!!F.fz;motes.position.set(f.x,0,f.z);S.background=null;R.setClearColor('#bfe3fa',1);R.shadowMap.needsUpdate=true;
 const far=cam.far;R.render(S,cam);
 if(F.dof){sg.filter="none";sg.drawImage(R.domElement,0,0,W/4,H/4);sg.filter=`blur(${2.6*F.dof[1]}px)`;sg.drawImage(R.domElement,0,0,W/4,H/4);sg.filter='none';g.imageSmoothingQuality='high';g.drawImage(sm,0,0,W,H);R.setClearColor(0,0);cam.far=F.dof[0];cam.updateProjectionMatrix();const mv=motes.visible;motes.visible=false;R.render(S,cam);motes.visible=mv;cam.far=far;cam.updateProjectionMatrix();g.drawImage(R.domElement,0,0)}else g.drawImage(R.domElement,0,0);
 // soft bloom and grade
 sg.drawImage(out,0,0,W/4,H/4);sg.filter='blur(9px) brightness(.82) contrast(1.5)';sg.drawImage(out,0,0,W/4,H/4);sg.filter='none';g.globalCompositeOperation='screen';g.globalAlpha=.2;g.drawImage(sm,0,0,W,H);g.globalAlpha=1;
 if(F.fz){g.globalCompositeOperation='soft-light';g.fillStyle=F.warm?'rgba(255,190,120,.45)':F.sun?'rgba(255,170,90,.3)':'rgba(60,150,255,.34)';g.fillRect(0,0,W,H)}g.globalCompositeOperation='source-over';if(F.tint){g.fillStyle=F.tint;g.fillRect(0,0,W,H)}if(F.sepia){g.globalCompositeOperation='color';g.fillStyle='rgba(150,105,55,.8)';g.fillRect(0,0,W,H);g.globalCompositeOperation='source-over'}
 const q=g.createRadialGradient(W/2,H*.47,H*.3,W/2,H*.47,H*.68);q.addColorStop(0,'rgba(0,0,0,0)');q.addColorStop(1,`rgba(5,8,30,${F.vig?.6:.3})`);g.fillStyle=q;g.fillRect(0,0,W,H);
 if(F.sp)F.sp.forEach((p,i)=>{const a=cl((u-.12-i*.13)/.55);if(a<=0||a>=1)return;v3.set(...p).project(cam);const x=(v3.x+1)*W/2,y=(1-v3.y)*H/2,r=78*Math.sin(a*3.14);g.save();g.translate(x,y);g.rotate(a*1.2);g.fillStyle='#fff';g.shadowColor='#ffe680';g.shadowBlur=30;g.beginPath();for(let j=0;j<8;j++){const e=j%2?r*.2:r,b=j*Math.PI/4;g.lineTo(Math.cos(b)*e,Math.sin(b)*e)}g.fill();g.restore()});
 const lab=(s,x,y,z,c,sc=1,rot=0)=>{g.save();g.translate(x,y);g.rotate(rot);g.scale(sc,sc);g.font=`700 ${z}px Fred`;g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.strokeStyle='#0c0d14';g.lineWidth=z*.24;g.strokeText(s,0,z*.05);g.fillStyle=c;g.fillText(s,0,0);g.restore()};
 if(F.q)lab('?',W*.5,H*.2,240,'#ffd91f',F.q,Math.sin(t*6)*.12);
 if(F.heart>0){const y=H*.19-Math.sin(u*2)*10,z=back(F.heart)*(1+Math.sin(u*7)*.04)*1.5;g.save();g.translate(W/2,y);g.scale(z,z);g.fillStyle='#ff4d5e';g.strokeStyle='#0c0d14';g.lineWidth=9;g.lineJoin='round';g.beginPath();g.moveTo(0,48);g.bezierCurveTo(-88,-12,-46,-70,0,-28);g.bezierCurveTo(46,-70,88,-12,0,48);g.stroke();g.fill();g.restore()}
 if(F.over)F.over(g,lab,u,k,t);
 const Wd=TM.words,i=Wd.findIndex((w,j)=>t>=w[1]-.02&&t<(Wd[j+1]&&Wd[j+1][1]-w[2]<.12?Wd[j+1][1]-.02:w[2]+.12));if(i>=0&&!TM.nocap){const w=Wd[i],c=hl.has(w[0].toLowerCase())||w[3];lab(w[0],W/2,H*.7,104,c?'#ffe14a':'#fff',.86+.14*back((t-w[1]+.02)/.1))}
};
window.grab=(t,q=.93)=>{frame(t);return out.toDataURL('image/jpeg',q)};window.cuts=SH.map(a=>a[0]);window.ready=1;}
