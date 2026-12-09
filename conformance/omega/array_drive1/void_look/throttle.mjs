// The thermal throttle as a natural drive: in the throttled trials, do all sensors follow the clock together, or in an order?
import fs from 'fs';import path from 'path';
const root=process.env.HOME+'/.local/share/holon/array_drive1/p0';
function load(dir,stem){const b=fs.readFileSync(path.join(dir,stem+'.adg'));const nb=Number(b.readBigUInt64LE(4)),k=Number(b.readBigUInt64LE(12));const sms=[];for(let i=0;i<k;i++)sms.push(Number(b.readBigUInt64LE(20+8*i)));let o=20+8*k;const rows={};
  for(const s of sms){const r=new Float64Array(nb);let last=0;for(let i=0;i<nb;i++){const v=b.readUInt16LE(o+2*i);if(v>0)last=v;r[i]=last;}rows[s]=r;o+=2*nb;}return {nb,sms,rows};}
function spearman(x,y){const rk=v=>{const o=v.map((e,i)=>[e,i]).sort((a,b)=>a[0]-b[0]);const r=new Array(v.length);for(let i=0;i<o.length;i++)r[o[i][1]]=i;return r};const a=rk(x),b=rk(y),n=x.length;let d=0;for(let i=0;i<n;i++)d+=(a[i]-b[i])**2;return 1-6*d/(n*(n*n-1));}
const rebin=(r,w)=>{const n=Math.floor(r.length/w),o=new Float64Array(n);for(let i=0;i<n;i++){let s=0;for(let j=0;j<w;j++)s+=r[i*w+j];o[i]=s/w;}return o};
const z=a=>{const m=a.reduce((x,y)=>x+y,0)/a.length;const s=Math.sqrt(a.reduce((x,y)=>x+(y-m)**2,0)/a.length)||1;return a.map(x=>(x-m)/s)};
for(const [d,stem] of [['block05_a1','slot2_try0'],['block09_a1','slot3_try0'],['block09_a1','slot4_try0'],['block09_a1','slot2_try1']]){
  const T=load(path.join(root,d),stem);const ss=T.sms.filter(s=>s>3);
  const W=10;const ser=ss.map(s=>z(Array.from(rebin(T.rows[s],W))));const n=ser[0].length;const cm=new Array(n).fill(0);for(const a of ser)for(let i=0;i<n;i++)cm[i]+=a[i]/ser.length;const cz=z(cm);
  // share of each sensor's 1 ms series that is the common mode, and its lag against the common mode (1 ms steps, +-20 ms)
  const r0=[],lag=[];for(const a of ser){let best=-2,bl=0;for(let L=-20;L<=20;L++){let c=0,m=0;for(let i=Math.max(0,-L);i<Math.min(n,n-L);i++){c+=a[i+L]*cz[i];m++;}c/=m;if(c>best){best=c;bl=L;}if(L===0)r0.push(c);}lag.push(bl);}
  const o=[...r0].sort((a,b)=>a-b);const lg=[...lag].sort((a,b)=>a-b);
  // strongest line of the common mode, 1 to 200 Hz
  let bf=0,ba=0;const amps=[];for(let f=1;f<=200;f+=0.5){let re=0,im=0;for(let i=0;i<n;i++){const ph=2*Math.PI*f*i*1e-3;re+=cz[i]*Math.cos(ph);im+=cz[i]*Math.sin(ph);}const a=Math.hypot(re,im)/n;amps.push(a);if(a>ba){ba=a;bf=f;}}
  const med=[...amps].sort((a,b)=>a-b)[amps.length>>1];
  console.log(`${d}/${stem}: correlation of each sensor with the all-sensor mean (1 ms bins): median ${o[o.length>>1].toFixed(3)}, lowest ${o[0].toFixed(3)}; best lag: median ${lg[lg.length>>1]} ms, range ${lg[0]} to ${lg[lg.length-1]} ms, rank correlation with SM number ${spearman(ss,lag).toFixed(3)}; strongest line of the common mode ${bf} Hz at ${(ba/med).toFixed(1)} times the median line`);}
