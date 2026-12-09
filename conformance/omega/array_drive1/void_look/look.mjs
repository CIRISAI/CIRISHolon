// A look at the four void P0 trials, on the research lead's request (2026-12-07). Not a read of any staked line.
import fs from 'fs';
const home=process.env.HOME+'/.local/share/holon/array_drive1/p0/';
function load(dir){const b=fs.readFileSync(dir+'/slot0_try0.adg');const nb=Number(b.readBigUInt64LE(4)),k=Number(b.readBigUInt64LE(12));
  const sms=[];for(let i=0;i<k;i++)sms.push(Number(b.readBigUInt64LE(20+8*i)));let o=20+8*k;const rows={};
  for(const s of sms){const r=new Float64Array(nb);let last=0;for(let i=0;i<nb;i++){const v=b.readUInt16LE(o+2*i);if(v>0)last=v;r[i]=last;}rows[s]=r;o+=2*nb;}
  const g=JSON.parse(fs.readFileSync(dir+'/slot0_try0.grid.json'));return {nb,sms,rows,on:g.onset_bin,off:g.off_bin};}
const mean=(a,i,j)=>{let s=0;for(let x=i;x<j;x++)s+=a[x];return s/(j-i)};
const sd=(a,i,j)=>{const m=mean(a,i,j);let s=0;for(let x=i;x<j;x++)s+=(a[x]-m)**2;return Math.sqrt(s/(j-i))};
function spearman(x,y){const rk=v=>{const o=v.map((e,i)=>[e,i]).sort((a,b)=>a[0]-b[0]);const r=new Array(v.length);for(let i=0;i<o.length;i++)r[o[i][1]]=i;return r};
  const a=rk(x),b=rk(y),n=x.length;let d=0;for(let i=0;i<n;i++)d+=(a[i]-b[i])**2;return 1-6*d/(n*(n*n-1));}
function line(r,i0,n,f){ // complex amplitude at f Hz over n bins of 100 us, Hann window
  let re=0,im=0,m=0;for(let i=0;i<n;i++)m+=r[i0+i];m/=n;for(let i=0;i<n;i++){const w=0.5-0.5*Math.cos(2*Math.PI*i/(n-1));const ph=2*Math.PI*f*i*1e-4;re+=w*(r[i0+i]-m)*Math.cos(ph);im-=w*(r[i0+i]-m)*Math.sin(ph);}return [2*re/(n/2),2*im/(n/2)];}
for(const a of [1,2,3,4]){const T=load(home+'block01_a'+a);const sens=T.sms.filter(s=>s>3);
  console.log(`\n== attempt ${a}: ${T.nb} bins of 100 us, pulse on bins ${T.on} to ${T.off}, ${sens.length} sensors`);
  // 1. the step: each sensor's mean during the 100 ms pulse against its mean and scatter in the 500 ms before
  const A=[],Z=[],t50=[],idx=[];
  for(const s of sens){const r=T.rows[s];const b0=mean(r,T.on-5000,T.on),sg=sd(r,T.on-5000,T.on),p=mean(r,T.on+100,T.off);const amp=p-b0;A.push(amp/b0);Z.push(amp/(sg/Math.sqrt(900/10)));
    // onset: first bin after pulse start where a 1 ms running mean passes half the step
    let t=NaN;if(Math.abs(amp)>3*sg/Math.sqrt(90)){for(let i=T.on-50;i<T.off;i++){const m=mean(r,i,i+10);if((amp>0&&m>b0+amp/2)||(amp<0&&m<b0+amp/2)){t=(i-T.on)*0.1;break}}}
    t50.push(t);idx.push(s);}
  const srt=[...A].sort((x,y)=>x-y);const def=t50.map((t,i)=>[idx[i],t]).filter(e=>!isNaN(e[1]));
  console.log(`step during the pulse, relative to baseline: median ${(srt[36]*100).toFixed(3)} %, range ${(srt[0]*100).toFixed(3)} to ${(srt[71]*100).toFixed(3)} %; sensors with a step over 3 standard errors: ${def.length} of ${sens.length}`);
  if(def.length>=8){const ts=def.map(e=>e[1]).sort((x,y)=>x-y);console.log(`half-step times after the pulse starts (ms): median ${ts[ts.length>>1].toFixed(2)}, 10th to 90th percentile ${ts[Math.floor(ts.length*0.1)].toFixed(2)} to ${ts[Math.floor(ts.length*0.9)].toFixed(2)}; rank correlation with SM number ${spearman(def.map(e=>e[0]),def.map(e=>e[1])).toFixed(3)}`);
    // shuffle null for the rank correlation
    let c=0;const x=def.map(e=>e[0]),y=def.map(e=>e[1]);const obs=Math.abs(spearman(x,y));let seed=12345;const rnd=()=>{seed=(seed*1103515245+12345)%2147483648;return seed/2147483648};
    for(let k=0;k<1000;k++){const p=[...x];for(let i=p.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[p[i],p[j]]=[p[j],p[i]];}if(Math.abs(spearman(p,y))>=obs)c++;}
    console.log(`  position shuffles (1000) with a rank correlation at least as large: ${c}`);}
  // 2. the spectrum before the pulse (2.0 s): mean line amplitude over sensors, 1 to 500 Hz in 0.5 Hz steps; the strongest lines
  const n=20000,i0=T.on-n;const fs_=[];for(let f=1;f<=500;f+=0.5)fs_.push(f);
  const amp=fs_.map(f=>{let s=0;for(const sm of sens){const [re,im]=line(T.rows[sm],i0,n,f);s+=Math.hypot(re,im);}return s/sens.length});
  const med=[...amp].sort((x,y)=>x-y)[amp.length>>1];
  const peaks=fs_.map((f,i)=>[f,amp[i]]).filter((e,i)=>i>0&&i<amp.length-1&&e[1]>amp[i-1]&&e[1]>=amp[i+1]).sort((x,y)=>y[1]-x[1]).slice(0,8);
  console.log('strongest lines before the pulse (Hz: amplitude over the median line): '+peaks.map(e=>`${e[0]}: ${(e[1]/med).toFixed(1)}`).join(', '));
  // 3. the phase of the three strongest lines across SMs: spread, and rank correlation with SM number
  for(const [f] of peaks.slice(0,3)){const ph=sens.map(sm=>{const [re,im]=line(T.rows[sm],i0,n,f);return Math.atan2(im,re)});
    let C=0,Sn=0;for(const p of ph){C+=Math.cos(p);Sn+=Math.sin(p);}const R=Math.hypot(C,Sn)/ph.length;const m=Math.atan2(Sn,C);const dev=ph.map(p=>Math.atan2(Math.sin(p-m),Math.cos(p-m)));
    console.log(`  ${f} Hz: phase coherence across sensors ${R.toFixed(3)} (1 = one phase everywhere); phase against SM number, rank correlation ${spearman(sens,dev).toFixed(3)}; spread ${(Math.sqrt(dev.reduce((s,d)=>s+d*d,0)/dev.length)/(2*Math.PI*f)*1e3).toFixed(3)} ms`);}
}
