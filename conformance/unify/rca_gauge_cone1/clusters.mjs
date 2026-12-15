// Run from any directory. All conformance checks precede the optional profile.
import assert from 'node:assert/strict';
import {cluster,firstContact,linked,sample,track} from '../../../engine/kernel/clusters.mjs';
import {walkers,layout} from '../../../engine/kernel/walkers.mjs';

const distance=(a,b)=>Math.max(...a.map((v,i)=>Math.abs(v-b[i])));
function gate(name,err,bar) {
  console.log(`${name} ${err}`);
  assert(Number.isFinite(err)&&err<bar,name);
}
assert.throws(()=>layout(3,24,true,{relative:true,jet:true}),RangeError);
assert.throws(()=>linked([[0,0,NaN]],1,1,1e-6));
assert.equal(track([0,0,0]),null);
const up=track([0,0,0.8]);
assert.equal(track([1,0,0],up),null);
assert.equal(track([0,0,-0.5],up).eigenvalue,0.25);
assert.equal(track([0,0,0.01],null,0.01),null);

// Compare arbitrary translation-invariant amplitudes, not just spin traces.
const cfg={N:3,L:4,evenSector:true,axis:1,source:0.013,jet:true};
const rel=await walkers({...cfg,relative:true,workers:2});
try {
  const absolute=await walkers(cfg);
  try {
    const x=rel.state;
    for(let i=0;i<x.length;i++) x[i]=Math.cos(i*1.7);
    const norm=Math.sqrt(x.reduce((s,v)=>s+v*v,0));
    for(let i=0;i<x.length;i++) x[i]/=norm;
    // S=2: coordinate-wise subtraction modulo S is xor.
    function lift(v) {
      const y=new Float64Array(v.length*8);
      for(let k=0;k<8;k++) for(let i=0;i<64;i++) {
        const src=(i^k^(k<<3))*16;
        for(let j=0;j<16;j++) y[(k*64+i)*16+j]=v[src+j]/Math.sqrt(8);
      }
      return y;
    }
    absolute.state.set(lift(x));
    const start=x.slice();
    await absolute.beat(); await rel.beat();
    for(const key of ['state','tangent','hessian'])
      gate(`lift ${key}`,distance(absolute[key],lift(rel[key])),1e-13);
    await rel.beat(true);
    gate('inverse state',distance(rel.state,start),1e-13);
    gate('inverse Hessian',distance(rel.hessian,new Float64Array(x.length)),1e-11);
  } finally { await absolute.close(); }
} finally { await rel.close(); }

for(const axis of [0,1,2]) {
  const spec={N:3,L:6,axis};
  const [r]=await sample(spec);
  const step=async h=>{
    const at=async source=>(await sample({...spec,jet:false,source}))[0];
    const p=await at(h),m=await at(-h);
    return [...p.map((v,i)=>(v-m[i])/(2*h)),...p.map((v,i)=>(v+m[i]-2*r[i])/(h*h))];
  };
  const a=await step(0.001), b=await step(0.002);
  gate(`Richardson axis=${axis}`,distance(r.slice(3),a.map((v,i)=>(4*v-b[i])/3)),1e-6);
}
// With one free spin, dropping 2 Re <psi'|Z|psi'> loses -72.
const [free]=await sample({N:1,L:6,axis:0});
gate('free spin',distance(free,[0,0,1,0,12,0,0,0,-144]),1e-11);
const probe=await walkers({N:1,L:6,relative:true,jet:true});
try {
  probe.state[0]=1; await probe.beat();
  const dropped=2*probe.hessian[0];
  console.log('dropped tangent product error',Math.abs(dropped-free[8]));
  assert(Math.abs(dropped-free[8])>1e-6);
} finally { await probe.close(); }

for(const [N,L] of [[2,4],[3,4],[4,2],[5,2]]) {
  const [direct]=await sample({N,L,jet:false,firstOnly:true,relative:false,evenSector:false});
  gate(`first contact N=${N}`,distance(firstContact(N,L),direct),1e-11);
}
const nullRun=await cluster({L:4,populations:[4],order:4,theta:0});
for(const row of nullRun.runs[0].series[0].orders.slice(1))
  gate(`free connected order=${row.order}`,Math.max(...row.connected.map(Math.abs)),1e-11);

// Independent of *both* reductions: the full box includes all eight parity
// classes in superposition. Do not use the linked result to initialize it.
const full=await sample({N:3,L:4,relative:false,evenSector:false,workers:4,beats:2});
const exact=await cluster({L:4,populations:[3],order:3,beats:2});
for(const {beat,orders} of exact.runs[0].series) {
  const reference=full[beat-1];
  gate(`full box t=${beat}`,distance(reference,orders.at(-1).estimate),1e-11);
  const sum=Array(9).fill(0);
  for(const row of orders) for(let i=0;i<9;i++) {
    sum[i]+=row.increment[i];
    assert(Math.abs(sum[i]-reference[i])<=row.bound[i]+1e-11);
  }
  assert.equal(orders[1].estimate,null);
  console.log(`held-out t=${beat} order2_error=${Math.max(...orders[2].increment.map(Math.abs))}`);
}
console.log('cluster checks passed');

if(process.argv.includes('--bench')) {
  for(const L of [6,12,18,24]) {
    const order=3;
    const N=L**3/72, start=performance.now();
    // Historical parity-only benchmark. The causal replay is in causal.mjs.
    const result=await cluster({L,order,populations:[N],workers:4,memoryMiB:2560,causal:false});
    const last=result.runs[0].series[0].orders.at(-1);
    console.log(JSON.stringify({L,N,order,peakKernelMiB:result.peakKernelMiB,
      ms:performance.now()-start,firstPulse:firstContact(N,L),tail:last.tail,maxBound:Math.max(...last.bound),
      status:last.ok?'WITHIN-TRUNCATION-BUDGET':'NOT-READ',response:last.estimate}));
  }
}
