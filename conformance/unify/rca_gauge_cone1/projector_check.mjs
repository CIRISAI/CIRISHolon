import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {project,overlap} from './projectors.mjs';

const {instance:{exports:w}}=await WebAssembly.instantiate(
  readFileSync(new URL('../../../engine/kernel/kernel_contact_simd.wasm',import.meta.url)));
const L=2, theta=Math.PI/24, K=[0,0,0];
const probes=Array.from({length:4},(_,i)=>{
  const v=new Float64Array(8*L**3); v[2*i]=1; return v;
});
const error=(x,y)=>Math.max(...x.map((v,i)=>Math.max(...v.map((a,j)=>Math.abs(a-y[i][j])))));
const sectors=[];
for(const q of [1/3,-1/3]) for(const sign of [1,-1]) {
  const angle=-6*theta*q*sign, center=[Math.cos(angle),Math.sin(angle)];
  const contour={L,K,theta,q,center,radius:0.08,nodes:32};
  const P=project(w,contour,probes);
  const convergence=error(P,project(w,{...contour,nodes:16},probes));
  const idempotence=error(P,project(w,contour,P));
  let trace=0, hermitian=0, residual=0;
  for(let i=0;i<4;i++) {
    trace+=P[i][2*i];
    for(let j=0;j<4;j++) hermitian=Math.max(hermitian,
      Math.hypot(P[i][2*j]-P[j][2*i],P[i][2*j+1]+P[j][2*i+1]));
    const v=new Float64Array(w.memory.buffer,w.pair_ptr(),P[i].length);
    v.set(P[i]); assert.equal(w.pair_beat(0),0);
    for(let k=0;k<v.length;k+=2) residual=Math.max(residual,Math.hypot(
      v[k]-center[0]*P[i][k]+center[1]*P[i][k+1],v[k+1]-center[1]*P[i][k]-center[0]*P[i][k+1]));
  }
  console.log(JSON.stringify({q,sign,trace,hermitian,idempotence,convergence,residual}));
  assert(Math.max(Math.abs(trace-(sign===1?2:1)),hermitian,idempotence,convergence,residual)<1e-7);
  sectors.push(P);
}
const tracked=overlap(sectors[0],sectors[2]), swapped=overlap(sectors[0],sectors[3]);
console.log({tracked,swapped});
assert(Math.abs(tracked-1)<1e-7 && Math.abs(swapped)<1e-7);
