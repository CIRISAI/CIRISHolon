// Hints from the pilot data so far (research lead's request, 2026-12-07). A look, not a read.
import fs from 'fs';import path from 'path';
const root=process.env.HOME+'/.local/share/holon/array_drive1/p0';
function load(dir,stem){const b=fs.readFileSync(path.join(dir,stem+'.adg'));const nb=Number(b.readBigUInt64LE(4)),k=Number(b.readBigUInt64LE(12));
  const sms=[];for(let i=0;i<k;i++)sms.push(Number(b.readBigUInt64LE(20+8*i)));let o=20+8*k;const rows={};
  for(const s of sms){const r=new Float64Array(nb);let last=0;for(let i=0;i<nb;i++){const v=b.readUInt16LE(o+2*i);if(v>0)last=v;r[i]=last;}rows[s]=r;o+=2*nb;}
  const g=JSON.parse(fs.readFileSync(path.join(dir,stem+'.grid.json')));const j=JSON.parse(fs.readFileSync(path.join(dir,stem+'.json')));return {nb,sms,rows,on:g.onset_bin,off:g.off_bin,j};}
const mean=(a,i,j)=>{let s=0;for(let x=i;x<j;x++)s+=a[x];return s/(j-i)};
function spearman(x,y){const rk=v=>{const o=v.map((e,i)=>[e,i]).sort((a,b)=>a[0]-b[0]);const r=new Array(v.length);for(let i=0;i<o.length;i++)r[o[i][1]]=i;return r};const a=rk(x),b=rk(y),n=x.length;let d=0;for(let i=0;i<n;i++)d+=(a[i]-b[i])**2;return 1-6*d/(n*(n*n-1));}
const trials=[];for(const d of fs.readdirSync(root).sort())for(const f of fs.readdirSync(path.join(root,d)).filter(x=>/^slot\d+_try\d+\.adg$/.test(x)).sort())trials.push([path.join(root,d),f.replace('.adg',''),d]);
// A. the pulse-locked average over the kept, unvoided trials: each sensor's series relative to its own pre-pulse mean, aligned on the pulse start
const W0=3000,W1=4000;const acc={};let nk=0;
for(const [dir,stem,d] of trials){const T=load(dir,stem);if(T.j.void_clock||T.j.void_idle||T.on==null)continue;nk++;
  for(const s of T.sms.filter(s=>s>3)){const r=T.rows[s];const b0=mean(r,T.on-W0,T.on);(acc[s]??=new Float64Array(W0+W1));for(let i=-W0;i<W1;i++)acc[s][i+W0]+=r[T.on+i]/b0-1;}}
const sens=Object.keys(acc).map(Number).sort((a,b)=>a-b);for(const s of sens)for(let i=0;i<W0+W1;i++)acc[s][i]/=nk;
console.log(`A. pulse-locked average over ${nk} unvoided trials, ${sens.length} sensors (pulse is 1000 bins = 100 ms)`);
const seg=(s,a,b)=>mean(acc[s],W0+a,W0+b);
const during=sens.map(s=>seg(s,100,1000)),before=sens.map(s=>seg(s,-1000,-100)),after=sens.map(s=>seg(s,1100,2000));
const st=v=>{const o=[...v].sort((a,b)=>a-b);return `median ${(o[o.length>>1]*1e6).toFixed(1)} ppm, range ${(o[0]*1e6).toFixed(1)} to ${(o[o.length-1]*1e6).toFixed(1)} ppm`};
console.log('   mean shift during the pulse:',st(during)); console.log('   same-length window before the pulse:',st(before)); console.log('   after the pulse:',st(after));
const allm=(a,b)=>{let t=0;for(const s of sens)t+=seg(s,a,b);return t/sens.length};
console.log(`   all-sensor mean: before ${(allm(-1000,-100)*1e6).toFixed(2)} ppm, during ${(allm(100,1000)*1e6).toFixed(2)} ppm, after ${(allm(1100,2000)*1e6).toFixed(2)} ppm; scatter of 100 ms windows before the pulse: ${(()=>{const w=[];for(let a=-3000;a<-100;a+=100)w.push(allm(a,a+100));const m=w.reduce((x,y)=>x+y)/w.length;return (Math.sqrt(w.reduce((x,y)=>x+(y-m)**2,0)/w.length)*1e6).toFixed(2)})()} ppm`);
console.log(`   shift during the pulse against SM number: rank correlation ${spearman(sens,during).toFixed(3)}; even SMs ${(during.filter((_,i)=>sens[i]%2==0).reduce((a,b)=>a+b,0)/sens.filter(s=>s%2==0).length*1e6).toFixed(1)} ppm, odd SMs ${(during.filter((_,i)=>sens[i]%2==1).reduce((a,b)=>a+b,0)/sens.filter(s=>s%2==1).length*1e6).toFixed(1)} ppm; SMs 4-11 (next to the source) ${(during.slice(0,8).reduce((a,b)=>a+b,0)/8*1e6).toFixed(1)} ppm`);
// B. the throttle as a natural step: trials where the clock moved by more than 2 %; when does each sensor's series step, and is it ordered across SMs?
console.log('\nB. trials where the clock stepped (thermal throttle): when each sensor sees it');
for(const [dir,stem,d] of trials){const T=load(dir,stem);if(!(T.j.clock_worst_dev>0.02))continue;const ss=T.sms.filter(s=>s>3);
  const lo=ss.map(s=>mean(T.rows[s],0,2000)),hi=ss.map(s=>mean(T.rows[s],T.nb-2000,T.nb));const rel=ss.map((s,i)=>hi[i]/lo[i]-1);const mr=[...rel].sort((a,b)=>a-b)[rel.length>>1];
  if(Math.abs(mr)<0.01){console.log(`   ${d}/${stem}: clock dev ${(T.j.clock_worst_dev*100).toFixed(1)} %, start-to-end shift ${(mr*100).toFixed(2)} % (no single step inside the capture)`);continue;}
  const t=ss.map((s,i)=>{const r=T.rows[s],mid=(lo[i]+hi[i])/2;for(let b=0;b<T.nb-10;b++){const m=mean(r,b,b+10);if((hi[i]>lo[i]&&m>mid)||(hi[i]<lo[i]&&m<mid))return b*0.1;}return NaN});
  const ok=t.map((x,i)=>[ss[i],x]).filter(e=>!isNaN(e[1]));const ts=ok.map(e=>e[1]).sort((a,b)=>a-b);
  console.log(`   ${d}/${stem}: step of ${(mr*100).toFixed(2)} % at ${ts[ts.length>>1].toFixed(1)} ms into the capture; across ${ok.length} sensors the step time spans ${(ts[ts.length-1]-ts[0]).toFixed(1)} ms (10th to 90th pct ${(ts[Math.floor(ts.length*.9)]-ts[Math.floor(ts.length*.1)]).toFixed(1)} ms); rank correlation with SM number ${spearman(ok.map(e=>e[0]),ok.map(e=>e[1])).toFixed(3)}`);}
