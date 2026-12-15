import assert from 'node:assert/strict';
import {collective,crossingBound,transverseReturn,addedReturn} from '../../../engine/kernel/collective.mjs';
import {addition,current} from '../../../engine/kernel/channels.mjs';
import {boxes} from '../../../engine/kernel/collective_boxes.mjs';
import {sample} from '../../../engine/kernel/clusters.mjs';

const distance=(x,y)=>Math.max(...x.map((v,i)=>Math.abs(v-y[i])));
assert.throws(()=>collective({N:192,L:24,rank:191}),RangeError);
for(const [N,L,beats,axis] of [[1,6,2,0],[2,12,2,2],[3,6,2,1],[4,4,1,0],[5,4,1,1],[6,4,1,2]]) {
  const cfg={N,L,beats,axis,source:0.013};
  const reference=(await sample(cfg)).at(-1);
  const exact=collective({...cfg,rank:N-1});
  const error=distance(exact.values,reference), drift=Math.abs(exact.mass.reduce((x,y)=>x+y,0)-1);
  console.log(JSON.stringify({N,L,beats,axis,error,drift,dim:exact.dim,mass:exact.mass}));
  assert(error<1e-9 && drift<1e-11);
  if(N===3) {
    const plant=distance(reference,collective({...cfg,rank:2,omitExchange:true}).values);
    console.log({missingExchange:plant}); assert(plant>1e-9);
  }
  for(let rank=0;rank<Math.min(3,N-1);rank++) {
    const y=collective({...cfg,rank}),delta=distance(reference,y.values);
    for(let i=0;i<9;i++) assert(Math.abs(y.values[i]-reference[i])<=y.bound[i]+1e-9);
    if(!rank) assert(delta>1e-9,'zero leakage plant');
    console.log(JSON.stringify({N,rank,delta,maxBound:y.bound[8]}));
  }
}
for(const axis of [0,1,2]) {
  const cfg={N:2,L:4,axis,transverse:(axis+1)%3,beats:2,k:0.17};
  const r=transverseReturn(cfg), ref=(await current(cfg)).at(-1);
  const linkError=distance(r.second,ref.second);
  const additionError=distance(addedReturn(cfg),(await addition(cfg)).at(-1));
  console.log(JSON.stringify({axis,linkError,additionError,normHessian:r.normHessian}));
  assert(Math.max(linkError,additionError,Math.abs(r.normHessian))<1e-9);
}
const small={targets:[{N:3,L:6}],rank:2};
const one=await boxes(small);
assert.deepEqual(await boxes({...small,workers:3}),one);
assert(one[0].ok);
const free=await boxes({targets:[{N:24,L:12}],rank:0,theta:0});
assert(free[0].ok && distance(free[0].estimate,[0,0,1,0,12,0,0,0,-144])<1e-9);
console.log('collective gates passed');
if(process.argv.includes('--bench')) {
  const cfg={L:12,N:3,rank:2};
  const ref=(await sample(cfg))[0];
  const full=collective(cfg), err=distance(full.values,ref);
  assert(err<1e-9);
  console.log(JSON.stringify({...cfg,dim:full.dim,MiB:full.MiB,err,mass:full.mass}));
  console.log(JSON.stringify(one[0]));
  const targets=[12,18,24].map(L=>({L,N:L**3/72}));
  for(const rank of [0,1]) {
    const start=performance.now();
    const rows=await boxes({targets,rank,workers:4});
    for(const row of rows) console.log(JSON.stringify(row));
    console.log(JSON.stringify({rank,workers:4,totalMs:performance.now()-start}));
  }
  // Analytic resource forecast only. No response is inferred at these ranks.
  for(const rank of [2,4,6,7,8]) {
    let prob=(63/64)**191,sum=0;
    for(let i=0;i<192;i++) {
      sum+=prob*(i>=20?1:crossingBound(i,216,rank,-1/3,Math.PI/4));
      prob*=(191-i)/((i+1)*63);
    }
    console.log(JSON.stringify({forecastRank:rank,L:24,hessianBudget:144*sum}));
  }
  // Fixed two-label background link probe, not the fixed-density sweep.
  for(const L of [6,12,18,24]) {
    const result=transverseReturn({N:2,L});
    assert(Math.abs(result.normHessian)<1e-9);
    console.log(JSON.stringify({linkLabels:2,L,...result}));
  }
}
