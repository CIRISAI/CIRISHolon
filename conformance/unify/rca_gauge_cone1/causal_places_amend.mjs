// SPEC_READER Amendment 1 (baa0639e), item 2.2: on Lean's places the first
// PAIR_B pulse comes after X1 Y1, the backward support at one beat is
// 6 x 6 x 7 at fixed parity, and the least even box is 12t+2 = 14.
// causal.mjs reweights from sides 12 and 14 and asserts on both; side 12 is
// now below the support. This copy reweights from sides 12, 14 and 16,
// prints all three, and asserts only on the sides >= 12t+2 (14 and 16).
// The population rows below run unchanged through the amended engine host.
import assert from 'node:assert/strict';
import {cluster,linked,sample} from '../../../engine/kernel/clusters.mjs';

const distance=(x,y)=>Math.max(...x.map((v,i)=>Math.abs(v-y[i])));
const boxes=new Map();
for(const L of [12,14,16]) {
  const small=[];
  for(let N=1;N<=3;N++) small.push((await sample({N,L,workers:4}))[0]);
  boxes.set(L,small);
}
for(const L of [18,24]) for(let N=2;N<=3;N++) {
  const [direct]=await sample({N,L,workers:4,memoryMiB:2560});
  for(const [side,small] of boxes) {
  const rows=linked(small.slice(0,N),N,1,1e-10,(side/L)**3);
  const error=distance(direct,rows.at(-1).estimate), plant=distance(direct,small[N-1]);
  const gated=side>=14;
  console.log(JSON.stringify({L,N,side,gated,error,plant}));
  if(!gated) continue;
  assert(error<1e-10 && plant>1e-10);
  for(const row of rows) for(let i=0;i<9;i++) {
    const sum=rows.slice(0,row.order).reduce((s,r)=>s+r.increment[i],0);
    assert(Math.abs(direct[i]-sum)<=row.bound[i]+1e-10);
  }
  }
}
for(const L of [6,12,18,24]) {
  const N=L**3/72, start=performance.now();
  const {kernelL,p,peakKernelMiB,runs}=await cluster({L,populations:[N],workers:4});
  const {tail,bound,ok}=runs[0].series[0].orders.at(-1);
  console.log(JSON.stringify({L,N,kernelL,p,peakKernelMiB,ms:performance.now()-start,
    tail,maxBound:Math.max(...bound),ok}));
}
