// k3b: out-scattering of a walker at a FIXED momentum k1 by one partner whose momentum runs over
// the whole grid of the box (k2 = k1 - 2 kappa, all M^3 kappa), spins maximally mixed (4 lane states).
// kernel_contact_simd.wasm relative mode, theta=pi/24, q=-1/3. usage: node k3b_fixedk.mjs L tmax
import {readFileSync} from 'node:fs';
const ROOT=new URL('../../../../', import.meta.url).pathname;
const {instance:{exports:w}}=await WebAssembly.instantiate(readFileSync(ROOT+'engine/kernel/kernel_contact_simd.wasm'));
const L=+process.argv[2]||12, tmax=+process.argv[3]||1, M=L/2, V=M**3;
const view=()=>new Float64Array(w.memory.buffer,w.pair_ptr(),8*L**3);
const list=[[0,0,0],[Math.PI/2,0,0],[Math.PI,0,0],[Math.PI/2,Math.PI/2,0],[Math.PI/2,Math.PI/2,Math.PI/2],[1,0.7,0.4],[2,1,0.5],[3,2,1],[0.3,0.3,0.3],[Math.PI,Math.PI,Math.PI]];
for(const p of list){            // p per cell, k1 = p/2 per site
  const k1=p.map(x=>x/2); const sum=new Float64Array(tmax+1); let lo=1e9,hi=-1e9;
  for(let j=0;j<V;j++){
    const jj=[j%M,Math.floor(j/M)%M,Math.floor(j/(M*M))], kap=jj.map(v=>2*Math.PI*v/L), K=k1.map((v,a)=>2*(v-kap[a]));
    let perK=0;
    for(let lane=0;lane<4;lane++){
      w.pair_init(L,1,Math.PI/24,-1/3); K.forEach((v,a)=>w.pair_momentum(a,v));
      const x=view(); const d=1/Math.sqrt(V);
      for(let c=0;c<M;c++) for(let b=0;b<M;b++) for(let a=0;a<M;a++){ const ph=2*(kap[0]*a+kap[1]*b+kap[2]*c), o=8*((2*a)+L*(2*b)+L*L*(2*c)); x[o+2*lane]=Math.cos(ph)*d; x[o+2*lane+1]=Math.sin(ph)*d; }
      for(let t=1;t<=tmax;t++){ w.pair_beat(0); const y=view(); const s=new Float64Array(8);
        for(let c=0;c<M;c++) for(let b=0;b<M;b++) for(let a=0;a<M;a++){ const ph=2*(kap[0]*a+kap[1]*b+kap[2]*c), cs=Math.cos(ph), sn=Math.sin(ph), o=8*((2*a)+L*(2*b)+L*L*(2*c));
          for(let l=0;l<4;l++){ s[2*l]+=cs*y[o+2*l]+sn*y[o+2*l+1]; s[2*l+1]+=cs*y[o+2*l+1]-sn*y[o+2*l]; } }
        let pst=0; for(let l=0;l<8;l++) pst+=s[l]*s[l]/V; sum[t]+=(1-pst)*V/4; if(t===1) perK+=(1-pst)*V/4; }
    }
    lo=Math.min(lo,perK); hi=Math.max(hi,perK);
  }
  console.log(`L=${L} cells=${V} p=(${p.map(x=>x.toFixed(4))}) per cell: out x cells after 1..${tmax} beats:`,Array.from(sum.slice(1),x=>(x/V).toFixed(5)).join(' '),` one-beat range over partners [${lo.toFixed(5)}, ${hi.toFixed(5)}]`);
}
