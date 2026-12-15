// Diagnostic at zero source. Keep both spins in the uniform spatial mode.
import assert from 'node:assert/strict';
import {walkers} from '../../../engine/kernel/walkers.mjs';

function depletion(N,V,p) {
  const delta=2*p*(Math.cos(Math.PI/72)-1)/V;
  return -(1-1/V)*Math.expm1((N-1)*Math.log1p(delta));
}
for(const [N,L] of [[2,12],[3,12],[4,6]]) {
  const V=(L/2)**3, d=2**(N+1);
  const w=await walkers({L,N,relative:true,evenSector:true,workers:4});
  try {
    function init() {
      const x=w.state;
      x.fill(0);
      for(let i=0;i<x.length;i+=d) x[i]=V**(-(N-1)/2);
    }
    function loss() {
      const x=w.state;
      let p=0;
      for(let i=0;i<x.length;i+=V*d) for(let j=0;j<d;j++) {
        let s=0;
        for(let k=i+j;k<i+V*d;k+=d) s+=x[k];
        p+=s*s/V;
      }
      return 1-p;
    }
    init(); await w.collide();
    const pulse=loss(), exact=depletion(N,V,1);
    assert(Math.abs(pulse-exact)<1e-10);
    init(); await w.beat();
    const beat=loss();
    await w.beat();
    console.log(JSON.stringify({N,L,pulse,exact,beat,two:loss()}));
  } finally { await w.close(); }
}
for(const L of [6,12,18,24]) {
  const N=L**3/72, loss=depletion(N,L**3/8,1/8);
  console.log(JSON.stringify({L,N,firstPulseLoss:loss,expectedOutside:N*loss}));
}
