import assert from 'node:assert/strict';
import {collective,pairReturn} from '../../../engine/kernel/collective.mjs';
import {boxes} from '../../../engine/kernel/collective_boxes.mjs';
import {sample} from '../../../engine/kernel/clusters.mjs';
import {pairSizes} from '../../../engine/kernel/pair_depth.mjs';

const distance=(x,y)=>Math.max(...x.map((v,i)=>Math.abs(v-y[i])));
const norm=y=>Math.abs(y.mass.reduce((a,b)=>a+b,0)-1);
assert.throws(()=>pairReturn({N:3,L:6,rank:2,depth:1}));
assert.throws(()=>pairReturn({N:192,L:24,depth:8}),RangeError);
let missingPair=0, missingSecond=0;
for(const [N,L,axis,beats] of [[1,6,0,1],[2,6,2,2],[3,6,1,2],[4,4,0,1],[5,4,1,1],[6,4,2,1]]) {
  const cfg={N,L,axis,beats,source:0.013};
  const ref=(await sample(cfg)).at(-1);
  const full=pairReturn({...cfg,depth:N-1});
  const V=(L/2)**3;
  let dim=2;
  for(let i=1;i<N;i++) dim=dim*(2*V+i-1)/i;
  assert.equal(full.dim,Math.round(dim));
  assert.equal(full.dim,pairSizes(N,L,N-1).reduce((s,r)=>s+r.dim,0));
  const error=distance(full.values,ref);
  assert(error<1e-9&&norm(full)<1e-11);
  console.log(JSON.stringify({N,L,axis,beats,error,dim,levels:full.levels,drift:norm(full)}));
  if(N<3) continue;
  const single=collective({...cfg,rank:1});
  let first;
  for(const depth of [1,2]) {
    const y=pairReturn({...cfg,depth});
    assert(norm(y)<1e-11);
    // Nonzero self-inverse group elements: 2^3-1 on even side, else none.
    const self=(L/2)%2===0?7:0;
    assert.equal(y.levels[1],V-1+(V-1+self)/2);
    if(depth===1) {
      const expected=2*N+4*(N-1)*(V-1)+2*(N-2)*(2*(V-1-self)+3*self);
      assert.equal(y.dim,expected);
      missingPair=Math.max(missingPair,distance(y.values,single.values));
      first=y.values;
    } else missingSecond=Math.max(missingSecond,distance(y.values,first));
    for(let j=0;j<9;j++) assert(Math.abs(y.values[j]-ref[j])<=y.bound[j]+1e-9);
    console.log(JSON.stringify({N,depth,dim:y.dim,delta:distance(y.values,ref),maxBound:y.bound[8]}));
  }
}
assert(missingPair>1e-9&&missingSecond>1e-9);
console.log(JSON.stringify({missingPair,missingSecond}));
const free=pairReturn({N:5,L:6,depth:1,theta:0});
assert(distance(free.values,[0,0,1,0,12,0,0,0,-144])<1e-9&&free.bound[8]===0);
const controls={targets:[{L:4,N:4}],depth:1};
assert.deepEqual(await boxes(controls),await boxes({...controls,workers:2}));
console.log('pair-return gates passed');
if(process.argv.includes('--bench')) {
  const cfg={N:3,L:12};
  const ref=(await sample(cfg))[0];
  const first=pairReturn({...cfg,depth:1}), second=pairReturn({...cfg,depth:2});
  const delta=distance(first.values,ref),error=distance(second.values,ref);
  console.log(JSON.stringify({...cfg,dim:first.dim,MiB:first.MiB,delta,error,levels:second.levels,norms:first.norms}));
  assert(error<1e-9&&delta<=first.bound[8]+1e-9);
  console.log(JSON.stringify((await boxes({targets:[{L:6,N:3}],depth:2}))[0]));
  const start=performance.now(),targets=[12,18,24].map(L=>({L,N:L**3/72}));
  for(const row of await boxes({targets,workers:4,depth:1})) console.log(JSON.stringify(row));
  console.log(JSON.stringify({workers:4,totalMs:performance.now()-start}));
  for(const N of [3,4,5,20]) console.log(JSON.stringify({N,L:12,layerSizes:pairSizes(N,12,2)}));
}
