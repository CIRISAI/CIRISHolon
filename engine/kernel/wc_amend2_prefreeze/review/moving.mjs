// Moving mode, kind 1 against kind 0 (no WB3 row in the draft): HALF16 (b = 0), one read at p, T = 256, s = 1, off-grid axes 22 and 67
// (the draft's moving script) plus off-grid axes 11.3, 41.7, 79.9. Also: the host writing beat t+1's matrix for beat t (schedule off by one).
import {bloch,axis,readVec,readBloch} from './bloch_port.mjs'; import {gvec} from './wb3.mjs';
const u=2**-53,E=32*u,T=256,tf=256;
const ks=[];for(let m3=0;m3<16;m3++)for(let m2=0;m2<16;m2++)for(let m1=0;m1<16;m1++)ks.push([m1,m2,m3].map(m=>2*Math.PI*(m+0.5)/16));
const states=ks.filter((_,i)=>i%16===0); const G=states.map(gvec);
const ht=t=>t>=T?0.0:(2.0/tf)*(1.5-t/tf);
function run(d,p,mode){const n=axis(d);let F=states.map(()=>[n[0],0.0,n[2]]);let worst=0,worstFrac=0;
 for(let t=0;t<T;t++){const xt=t/tf;const dl=(2.0/tf)*(1.0+xt);const e=Math.exp(-ht(t));
  const B=mode==='k1'?bloch(n,e):mode==='k1late'?bloch(n,Math.exp(-ht(t+1))):null;
  F=F.map((f,i)=>{const g=G[i];const pre=[0.0];for(let s=0;s<15;s++)pre.push(pre[s]+dl*g[s]);
   const before=p>=15?pre[15]:pre[p]+0.0*(dl*g[p]);const after=pre[15]-before;
   let [f0,f1,f2]=f;let c=Math.cos(before),s=Math.sin(before);let x=f0,y=f1;f0=c*x-s*y;f1=s*x+c*y;
   [f0,f1,f2]=mode==='k0'?readVec([f0,f1,f2],n,e):readBloch(B,[f0,f1,f2]);
   c=Math.cos(after);s=Math.sin(after);x=f0;y=f1;f0=c*x-s*y;f1=s*x+c*y;return [f0,f1,f2];});}
 return F;}
for(const d of [22,67,11.3,41.7,79.9])for(const p of [0,5,10,15]){const a=run(d,p,'k0'),b=run(d,p,'k1'),c=run(d,p,'k1late');
 let m=0,ml=0;for(let i=0;i<a.length;i++)for(let q=0;q<3;q++){m=Math.max(m,Math.abs(a[i][q]-b[i][q]));ml=Math.max(ml,Math.abs(a[i][q]-c[i][q]));}
 const bar=Math.sqrt(3)*E*T; console.log(`d=${d} p=${p}: |k1-k0| ${(m/u).toFixed(1)}u = ${(m/bar).toExponential(2)} of sqrt3 E T; host one beat late: ${ml.toExponential(3)} = ${(ml/bar).toExponential(2)} of the bar`);}
