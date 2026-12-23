// k3_record: the record's uniform-mode loss (conformance/unify/rca_gauge_cone1/uniform.out, N=2, L=12)
// reproduced on kernel_contact_simd.wasm relative mode: K=0, kappa=0, lane 00, even class.
import {readFileSync} from 'node:fs';
const ROOT=new URL('../../../../', import.meta.url).pathname;
const {instance:{exports:w}}=await WebAssembly.instantiate(readFileSync(ROOT+'engine/kernel/kernel_contact_simd.wasm'));
for(const L of [6,12,24]){
  const M=L/2,V=M**3; w.pair_init(L,1,Math.PI/24,-1/3);
  const view=()=>new Float64Array(w.memory.buffer,w.pair_ptr(),8*L**3);
  const x=view(); x.fill(0);
  for(let c=0;c<M;c++) for(let b=0;b<M;b++) for(let a=0;a<M;a++) x[8*((2*a)+L*(2*b)+L*L*(2*c))]=1/Math.sqrt(V);
  const loss=()=>{ const y=view(); const s=new Float64Array(8);
    for(let c=0;c<M;c++) for(let b=0;b<M;b++) for(let a=0;a<M;a++){ const o=8*((2*a)+L*(2*b)+L*L*(2*c)); for(let l=0;l<8;l++) s[l]+=y[o+l]; }
    let p=0; for(let l=0;l<8;l++) p+=s[l]*s[l]/V; return 1-p; };
  const outs=[]; for(let t=1;t<=6;t++){ w.pair_beat(0); outs.push(loss()); }
  console.log(`L=${L} cells=${V} K=0 kappa=0 lane 00: loss after 1..6 beats`,outs.join(' '),' x cells:',outs.map(o=>(o*V).toFixed(5)).join(' '));
}
console.log('record uniform.out N=2 L=12: beat 0.00011753790909307948 two 0.0002851335857718684');
