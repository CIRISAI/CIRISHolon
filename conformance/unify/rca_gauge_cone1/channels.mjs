import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {addition,current} from '../../../engine/kernel/channels.mjs';

const {instance:{exports:w}}=await WebAssembly.instantiate(
  readFileSync(new URL('../../../engine/kernel/kernel_contact_simd.wasm',import.meta.url)));
const L=4,V=L**3,N=2,k=2*Math.PI/L;
const view=()=>new Float64Array(w.memory.buffer,w.pair_ptr(),8*V*V);
function pair(link,phase=false,axis=0) {
  assert.equal(w.pair_init(L,0,Math.PI/24,-1/3),0);
  for(let j=0;j<2;j++) for(let i=0;i<V;i++) assert.equal(w.pair_link(j,i,axis,link(j,i)),0);
  for(let i=0;i<V*V;i++) {
    const a=phase?chi(i%V)+chi(Math.floor(i/V)):0;
    view()[8*i]=Math.cos(a)/V; view()[8*i+1]=Math.sin(a)/V;
  }
  assert.equal(w.pair_beat(0),0);
  return view().slice();
}
const chi=i=>0.3*Math.cos(k*(i%L));
const u=pair(()=>0);
for(const drop of [false,true]) {
  const v=pair((j,i)=>drop&&j===0&&i===0?0:chi(i+1)-chi(i),true);
  let error=0;
  for(let i=0;i<V*V;i++) {
    const a=chi(i%V)+chi(Math.floor(i/V));
    for(let b=8*i;b<8*i+8;b+=2) error=Math.max(error,Math.hypot(
      v[b]-Math.cos(a)*u[b]+Math.sin(a)*u[b+1],v[b+1]-Math.sin(a)*u[b]-Math.cos(a)*u[b+1]));
  }
  console.log({drop,error}); assert(drop?error>1e-10:error<1e-10);
}
// cos(pi y/2) is integral; two labels travel at most 12 x-links.
// 25 equally spaced samples therefore recover both derivatives exactly.
async function check(axis,transverse) {
const ref=[0,0,0,0];
for(let j=0;j<25;j++) {
  const s=2*Math.PI*j/25, v=pair((_,i)=>s*[1,0,-1,0][Math.floor(i/L**transverse)%L],false,axis);
  let a=0,b=0;
  for(let i=0;i<u.length;i+=2) {
    a+=u[i]*v[i]+u[i+1]*v[i+1]; b+=u[i]*v[i+1]-u[i+1]*v[i];
  }
  for(let m=-12;m<=12;m++) {
    const re=(a*Math.cos(m*s)+b*Math.sin(m*s))/25, im=(b*Math.cos(m*s)-a*Math.sin(m*s))/25;
    ref[0]-=m*im; ref[1]+=m*re; ref[2]-=m*m*re; ref[3]-=m*m*im;
  }
}
const [r]=await current({N,L,axis,transverse,workers:2});
const error=Math.max(...[...r.first,...r.second].map((x,i)=>Math.abs(x-ref[i])));
console.log({axis,transverse,r,error});
assert(error<1e-10 && Math.abs(r.normHessian)<1e-10 && Math.abs(2*r.second[0])>1e-10);
}
for(let a=0;a<3;a++) await check(a,(a+1)%3);
// Nonintegral twist distinguishes the sign of the imaginary part.
const twist=0.17, free=await addition({N,L,k:twist,beats:2,theta:0});
for(const [i,[a,b]] of free.entries()) {
  const angle=-6*twist*(i+1), err=Math.hypot(a-Math.cos(angle),b-Math.sin(angle));
  console.log({freeError:err}); assert(err<1e-10);
}
for(const momentum of [0,k]) console.log({momentum,addition:await addition({N,L,k:momentum,beats:2})});
