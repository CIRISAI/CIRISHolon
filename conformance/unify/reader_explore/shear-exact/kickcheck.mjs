// The link pulse equals a local spin rotation: nw_shift with link angle phi on a hop along a
// equals exp(i phi sigma_a) applied to the free hop (kernel_walkers_simd.wasm, N=1, L=6, random field).
import {readFileSync} from 'node:fs';
const bin=readFileSync(new URL('../../../../engine/kernel/kernel_walkers_simd.wasm', import.meta.url).pathname);
const L=6,V=L**3,bytes=32,size=bytes*V,start=Math.ceil((0xe00000+4*V)/64)*64,pages=Math.ceil((start+2*size)/65536);
const memory=new WebAssembly.Memory({initial:pages,maximum:pages,shared:true});
const w=new WebAssembly.Instance(new WebAssembly.Module(bin),{env:{memory}}).exports;
let seed=9; const rand=()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
let worst=0;
for(const a of [0,1,2]) for(const n of [1,2]) for(const phi of [0.3,-1.1]) {
  const src=new Float64Array(memory.buffer,start,4*V), dst=new Float64Array(memory.buffer,start+size,4*V);
  for(let i=0;i<4*V;i++) src[i]=rand()-0.5;
  w.nw_shift(start,start+size,0,V,L**a,L,a,n,n,0,bytes,16,0,0); const free=dst.slice();
  w.nw_shift(start,start+size,0,V,L**a,L,a,n,n,0,bytes,16,0,phi);
  const c=Math.cos(phi), s=Math.sin(phi);
  for(let i=0;i<V;i++){ const r0=free[4*i],i0=free[4*i+1],r1=free[4*i+2],i1=free[4*i+3]; let o;
    // exp(i phi sigma_a) = cos phi + i sin phi sigma_a on (psi0, psi1)
    if(a===2) o=[c*r0-s*i0, c*i0+s*r0, c*r1+s*i1, c*i1-s*r1];
    else if(a===0) o=[c*r0-s*i1, c*i0+s*r1, c*r1-s*i0, c*i1+s*r0];
    else o=[c*r0+s*r1, c*i0+s*i1, c*r1-s*r0, c*i1-s*i0];
    for(let k=0;k<4;k++) worst=Math.max(worst,Math.abs(o[k]-dst[4*i+k])); }
}
console.log('worst |kernel hop with link phi - exp(i phi sigma_a) x free hop| over 3 axes, weights 1 and 2, phi in {0.3,-1.1}:',worst.toExponential(2));
