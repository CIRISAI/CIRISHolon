// Reduced replay of conformance/unify/rca_gauge_cone1/causal.mjs: workers 2, direct check at L=18 only (L=24 direct needs 2.3 GiB).
import {cluster,linked,sample} from '/home/user/cirisai/cirisholon/engine/kernel/clusters.mjs';
const distance=(x,y)=>Math.max(...x.map((v,i)=>Math.abs(v-y[i])));
const boxes=new Map();
let t=performance.now();
for(const L of [12,14]) { const small=[]; for(let N=1;N<=3;N++) small.push((await sample({N,L,workers:2}))[0]); boxes.set(L,small); }
console.log('small boxes ms',(performance.now()-t).toFixed(0));
for(const L of [18]) for(let N=2;N<=3;N++) {
  t=performance.now();
  const [direct]=await sample({N,L,workers:2,memoryMiB:1024});
  const ms=performance.now()-t;
  for(const [side,small] of boxes) {
    const rows=linked(small.slice(0,N),N,1,1e-10,(side/L)**3);
    console.log(JSON.stringify({L,N,side,error:distance(direct,rows.at(-1).estimate),plant:distance(direct,small[N-1]),directMs:+ms.toFixed(0)}));
  }
  if(N===3) console.log('direct L=18 N=3 one-beat 9 components',JSON.stringify(direct));
}
for(const L of [6,12,18,24]) {
  const N=L**3/72, start=performance.now();
  const {kernelL,p,peakKernelMiB,runs}=await cluster({L,populations:[N],workers:2});
  const {tail,bound,ok}=runs[0].series[0].orders.at(-1);
  console.log(JSON.stringify({L,N,kernelL,p,peakKernelMiB,ms:+(performance.now()-start).toFixed(1),tail,maxBound:Math.max(...bound),ok}));
}
