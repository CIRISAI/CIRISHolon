// One walk Theorem 4.5 on the kernel's own hop (nw_shift of kernel_walkers_simd.wasm, N=1, full coordinates):
// (1) the local law rho_after(x) - rho_before(x) = -(J_a(x) - J_a(x - e_a)) with
//     J_a(x) = sum_{k<n} ( |U_a psi(x - k e_a)|^2 - |D_a psi(x + (k+1) e_a)|^2 );
// (2) the transverse mode of that link current equals n times the spin current mode:
//     sum_x cos(q x_t) J_a(x) = n sum_x cos(q x_t) psi^dag sigma_a psi (x),  t != a.
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const path=new URL('../../../../engine/kernel/kernel_walkers_simd.wasm', import.meta.url).pathname;
const bin=readFileSync(path);
console.log('sha256',createHash('sha256').update(bin).digest('hex'));
const L=6,V=L**3,bytes=32,size=bytes*V,start=Math.ceil((0xe00000+4*V)/64)*64,pages=Math.ceil((start+2*size)/65536);
const memory=new WebAssembly.Memory({initial:pages,maximum:pages,shared:true});
const w=new WebAssembly.Instance(new WebAssembly.Module(bin),{env:{memory}}).exports;
let seed=7; const rand=()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
const idx=(x,y,z)=>((x%L+L)%L)+L*(((y%L+L)%L)+L*((z%L+L)%L));
const e=[[1,0,0],[0,1,0],[0,0,1]];
// |U_a psi|^2 - style projections in the sigma_z lane basis (lane 0 = up).
function ud(f,site,a){ const r0=f[4*site],i0=f[4*site+1],r1=f[4*site+2],i1=f[4*site+3];
  if(a===2) return [r0*r0+i0*i0, r1*r1+i1*i1];
  if(a===0) return [((r0+r1)**2+(i0+i1)**2)/2, ((r0-r1)**2+(i0-i1)**2)/2];
  return [((r0+i1)**2+(i0-r1)**2)/2, ((r0-i1)**2+(i0+r1)**2)/2]; }   // sigma_y=+1: (psi0 - i psi1)/sqrt2
let worstLaw=0, worstMode=0, worstTot=0;
for(const a of [0,1,2]) for(const n of [1,2]) {
  const src=new Float64Array(memory.buffer,start,4*V), dst=new Float64Array(memory.buffer,start+size,4*V);
  let nrm=0; for(let i=0;i<4*V;i++){ src[i]=rand()-0.5; nrm+=src[i]**2; } for(let i=0;i<4*V;i++) src[i]/=Math.sqrt(nrm);
  const before=src.slice();
  w.nw_shift(start,start+size,0,V,L**a,L,a,n,n,0,bytes,16,0,0);
  const J=new Float64Array(V);
  for(let z=0;z<L;z++) for(let y=0;y<L;y++) for(let x=0;x<L;x++){ let j=0;
    for(let k=0;k<n;k++){ j+=ud(before,idx(x-k*e[a][0],y-k*e[a][1],z-k*e[a][2]),a)[0]-ud(before,idx(x+(k+1)*e[a][0],y+(k+1)*e[a][1],z+(k+1)*e[a][2]),a)[1]; }
    J[idx(x,y,z)]=j; }
  let tot=0;
  for(let z=0;z<L;z++) for(let y=0;y<L;y++) for(let x=0;x<L;x++){ const s=idx(x,y,z), sm=idx(x-e[a][0],y-e[a][1],z-e[a][2]);
    const rb=before[4*s]**2+before[4*s+1]**2+before[4*s+2]**2+before[4*s+3]**2, ra=dst[4*s]**2+dst[4*s+1]**2+dst[4*s+2]**2+dst[4*s+3]**2;
    worstLaw=Math.max(worstLaw,Math.abs(ra-rb+J[s]-J[sm])); tot+=ra-rb; }
  worstTot=Math.max(worstTot,Math.abs(tot));
  for(const t of [0,1,2]) { if(t===a) continue; for(const m of [1,2]) { let link=0, spin=0;
    for(let z=0;z<L;z++) for(let y=0;y<L;y++) for(let x=0;x<L;x++){ const s=idx(x,y,z), c=Math.cos(2*Math.PI*m*[x,y,z][t]/L), [u,d]=ud(before,s,a);
      link+=c*J[s]; spin+=c*n*(u-d); }
    worstMode=Math.max(worstMode,Math.abs(link-spin));
    if(m===1) console.log(`a=${a} n=${n} t=${t} m=1  link-current mode ${link.toFixed(15)}  n x spin-current mode ${spin.toFixed(15)}`); } }
}
console.log('worst |local law residual| over 3 axes x 2 weights, L=6 random field:',worstLaw.toExponential(2));
console.log('worst |sum_x (rho_after-rho_before)|:',worstTot.toExponential(2));
console.log('worst |link-current mode - n x spin-current mode| (transverse, m=1,2):',worstMode.toExponential(2));
