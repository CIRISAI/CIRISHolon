// k1: drive kernel_contact_simd.wasm with an own host; reproduce numbers of its record
// (conformance/unify/rca_gauge_cone1/contact.out, RCA_CONTACT_TIER_RESULTS.md).
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const ROOT=new URL('../../../../', import.meta.url).pathname;
const bytes=readFileSync(ROOT+'engine/kernel/kernel_contact_simd.wasm');
console.log('sha256',createHash('sha256').update(bytes).digest('hex'),'bytes',bytes.length);
const {instance:{exports:w}}=await WebAssembly.instantiate(bytes);
const theta=Math.PI/24,q=-1/3;
const view=()=>new Float64Array(w.memory.buffer,w.pair_ptr(),8*w.pair_count());
const norm=x=>x.reduce((s,v)=>s+v*v,0);
// (a) C.7: L=4 full, product state at coincidence, one beat, largest 2x2 spin minor
function minorRun(t){
  if(w.pair_init(4,0,t,q)!==0) throw new Error('init');
  const x=view(); x[2]=1;            // tuple 0 (both walkers at site 0), lane 01, real part
  if(w.pair_beat(0)!==0) throw new Error('beat');
  const y=view(); let best=0;
  for(let i=0;i<y.length;i+=8){
    const r=y[i]*y[i+6]-y[i+1]*y[i+7]-(y[i+2]*y[i+4]-y[i+3]*y[i+5]);
    const s=y[i]*y[i+7]+y[i+1]*y[i+6]-(y[i+2]*y[i+5]+y[i+3]*y[i+4]);
    best=Math.max(best,Math.hypot(r,s));
  }
  return best;
}
console.log('L=4 full, product at coincidence, one beat: largest spin minor, contact on ',minorRun(theta),' record 0.021807283568078147');
console.log('same, theta=0 (free)                                                       ',minorRun(0),' record 0');
// (b) relative sector: inverse and norm drift at K=(4pi/L,0,-4pi/L), record's seed
function seed(n){const x=Float64Array.from({length:n},(_,i)=>Math.sin(i*i*0.71+0.1));const d=Math.sqrt(norm(x));return x.map(v=>v/d);}
const rec={6:[6.973502068242161e-17,2.4424906541753444e-15],12:[3.4564120394242746e-17,7.438494264988549e-15],18:[2.7013827810780094e-17,8.881784197001252e-16],24:[1.1309013456949501e-17,9.769962616701378e-15]};
for(const L of [6,12,18,24]){
  w.pair_init(L,1,theta,q); const x=seed(8*L**3); view().set(x);
  [4*Math.PI/L,0,-4*Math.PI/L].forEach((v,a)=>w.pair_momentum(a,v));
  w.pair_beat(0); const y=view().slice(); w.pair_beat(1); const z=view();
  let d=0; for(let i=0;i<x.length;i+=2) d=Math.max(d,Math.hypot(x[i]-z[i],x[i+1]-z[i+1]));
  console.log(`relative L=${L}: inverse ${d} (record ${rec[L][0]}); norm drift ${Math.abs(norm(y)-norm(x))} (record ${rec[L][1]})`);
}
// (c) omit contact at L=3 full with the record's links and seed
function full3(t,link){
  w.pair_init(3,0,t,q); view().set(seed(8*3**6));
  for(let j=0;j<2;j++) for(let i=0;i<27;i++) for(let a=0;a<4;a++) w.pair_link(j,i,a,link(j,i,a));
  w.pair_beat(0); return view().slice();
}
const links=(j,i,a)=>0.17*Math.sin(1+7*j+2*i+3*a);
const A=full3(theta,links),B=full3(0,links),C=full3(theta,()=>0);
const diff=(x,y)=>{let d=0;for(let i=0;i<x.length;i+=2)d=Math.max(d,Math.hypot(x[i]-y[i],x[i+1]-y[i+1]));return d;};
console.log('L=3 full: omit contact',diff(A,B),'(record 0.00501485329794265); omit links',diff(A,C),'(record 0.03932012491277671)');
