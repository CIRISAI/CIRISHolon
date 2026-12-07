// First look at the medium M (discovery, amendment 2's rule: counts as zero). Coupling between ossicles along the chain.
import fs from 'fs';
const dir=process.env.HOME+'/.local/share/holon/array_drive1/medium/first/';
function load(stem){const b=fs.readFileSync(dir+stem+'.amd');const n=b.readUInt32LE(4),nb=b.readUInt32LE(8),kb=b.readUInt32LE(12);
  const X=[],C=[];for(let s=0;s<n;s++){X.push(new Float32Array(b.buffer.slice(b.byteOffset+16+4*s*nb,b.byteOffset+16+4*(s+1)*nb)));}
  for(let s=0;s<n;s++){C.push(new Float32Array(b.buffer.slice(b.byteOffset+16+4*(n+s)*nb,b.byteOffset+16+4*(n+s+1)*nb)));}
  const m=JSON.parse(fs.readFileSync(dir+stem+'.json'));return {n,nb,kb,X,C,m};}
function corr(a,b,lag,i0,i1){let sa=0,sb=0,saa=0,sbb=0,sab=0,k=0;for(let i=i0;i<i1;i++){const j=i+lag;if(j<0||j>=b.length)continue;const x=a[i],y=b[j];sa+=x;sb+=y;saa+=x*x;sbb+=y*y;sab+=x*y;k++;}
  const ma=sa/k,mb=sb/k;return (sab/k-ma*mb)/Math.sqrt((saa/k-ma*ma)*(sbb/k-mb*mb)||1);}
for(const k of ['0','0.01','0.05','0.2']){const T=load('c0_k'+k);const ord=T.m.order;const xs=ord.map(s=>T.X[s]);
  const mean=a=>a.reduce((p,q)=>p+q,0)/a.length;
  let line=`kappa ${k}: |x| mean ${mean(xs.map(a=>mean(Array.from(a.slice(0,1000)).map(Math.abs)))).toFixed(2)};`;
  for(const d of [1,2,4,8]){const cs=[],lags=[];for(let p=2;p+d<38;p++){let best=-2,bl=0;for(let L=-20;L<=20;L++){const c=corr(xs[p],xs[p+d],L,100,T.kb-100);if(c>best){best=c;bl=L;}}cs.push(best);lags.push(bl);}
    cs.sort((a,b)=>a-b);lags.sort((a,b)=>a-b);line+=` sep ${d}: corr ${cs[cs.length>>1].toFixed(3)} lag ${lags[lags.length>>1]} ms;`;}
  // the kick: source ossicles at positions 0,1. Mean |x(p) - x(p, 100 ms before)| in 50 ms windows after the kick against before, per position
  const resp=[];for(let p=0;p<38;p+=4){const a=xs[p];let pre=0,post=0;for(let i=T.kb-500;i<T.kb;i++)pre+=Math.abs(a[i]-a[i-1]);for(let i=T.kb;i<T.kb+500;i++)post+=Math.abs(a[i]-a[i-1]);resp.push(`${p}:${(post/pre).toFixed(2)}`);}
  console.log(line);console.log('   activity after/before the kick by position:',resp.join(' '));}
