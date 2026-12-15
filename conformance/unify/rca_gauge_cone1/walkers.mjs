import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {layout,walkers} from '../../../engine/kernel/walkers.mjs';
import {cartesian} from '../../../engine/kernel/collective_spin.mjs';

const {instance:{exports:pair}}=await WebAssembly.instantiate(
  readFileSync(new URL('../../../engine/kernel/kernel_contact_simd.wasm',import.meta.url)));
assert.throws(()=>layout(6,24),RangeError);
assert.throws(()=>layout(7,2),RangeError);
assert.throws(()=>layout(3,3,true),RangeError);
await assert.rejects(walkers({N:3,L:3,workers:5}),RangeError);
function error(x,y) {
  assert.equal(x.length,y.length);
  let d=0;
  for(let i=0;i<x.length;i+=2) d=Math.max(d,Math.hypot(x[i]-y[i],x[i+1]-y[i+1]));
  return d;
}
function norm(x) {
  let sum=0,c=0;
  for(const v of x) { const a=v*v-c, b=sum+a; c=(b-sum)-a; sum=b; }
  return sum;
}
function seed(x) {
  let s=73;
  for(let i=0;i<x.length;i++) { s=(Math.imul(1664525,s)+1013904223)>>>0; x[i]=s/2**32-0.5; }
  const d=Math.sqrt(norm(x));
  for(let i=0;i<x.length;i++) x[i]/=d;
}
const small=await walkers({N:3,L:3,workers:2});
try {
  const exp=cartesian(3,-1/3);
  let worst=0, plant=0;
  for(let j=0;j<8;j++) {
    const x=small.state.subarray(0,16);
    x.fill(0); x[2*j]=1;
    const v=Array.from({length:8},(_,i)=>[Number(i===j),0]);
    const ref=exp(v).flat();
    plant=Math.max(plant,error(x,ref));
    await small.collide();
    worst=Math.max(worst,error(x,ref));
  }
  assert(worst<1e-13 && plant>1e-13);
  console.log({triple_error:worst,missing_contact:plant});
} finally { await small.close(); }

// Lift each even-coordinate tuple to the physical box and compare every
// output, including the excluded positions, with a full three-walker beat.
const compressed=await walkers({N:3,L:4,workers:4,evenSector:true});
try {
  const full=await walkers({N:3,L:4,workers:4});
  try {
    function lift(x,y) {
      y.fill(0);
      for(let i=0;i<512;i++) {
        let site=0;
        for(let j=0;j<9;j++) site+=2*((i>>j)&1)*4**j;
        y.set(x.subarray(16*i,16*i+16),16*site);
      }
    }
    seed(compressed.state); lift(compressed.state,full.state);
    await compressed.beat(); await full.beat();
    const y=new Float64Array(full.state.length); lift(compressed.state,y);
    const d=error(full.state,y); console.log({even_sector_error:d}); assert(d<1e-13);
  } finally { await full.close(); }
} finally { await compressed.close(); }

for(const [N,L,evenSector=false] of [[2,3],[3,3],[4,2],[5,2],[3,6,true],[6,4,true]]) {
  const {size}=layout(N,L,evenSector);
  const input=new Float64Array(size/8); seed(input);
  let expected;
  for(const workers of [1,2,4]) {
    const kernel=await walkers({N,L,workers,evenSector});
    try {
      kernel.state.set(input);
      await kernel.beat();
      if(workers===1) {
        expected=kernel.state.slice();
        if(N===2) {
          assert.equal(pair.pair_init(L,0,Math.PI/24,-1/3),0);
          new Float64Array(pair.memory.buffer,pair.pair_ptr(),input.length).set(input);
          assert.equal(pair.pair_beat(0),0);
          const d=error(expected,new Float64Array(pair.memory.buffer,pair.pair_ptr(),input.length));
          console.log({pair_error:d}); assert(d<1e-13);
        }
      } else {
        const x=kernel.state;
        assert(Buffer.from(expected.buffer).equals(Buffer.from(x.buffer,x.byteOffset,x.byteLength)));
      }
      const drift=Math.abs(norm(kernel.state)-1);
      await kernel.beat(true);
      const reversal=error(kernel.state,input);
      assert(drift<1e-11 && reversal<1e-13);
      const row={N,L,evenSector,workers,drift,reversal};
      if(process.argv.includes('--bench') && (N===3||N===5)) {
        const times=[];
        for(let r=0;r<5;r++) {
          const t=performance.now();
          await kernel.beat(); await kernel.beat(true);
          times.push((performance.now()-t)/2);
        }
        row.median_ms=times.sort((a,b)=>a-b)[2];
      }
      console.log(JSON.stringify(row));
    } finally { await kernel.close(); }
  }
}
console.log('N-walker checks passed');
