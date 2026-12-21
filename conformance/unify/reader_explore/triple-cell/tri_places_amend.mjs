// Copy of tri.mjs for SPEC_READER amendment 1 (engine/kernel/SPEC_READER_AMEND1.md, item 3.3): the pin is the rebuilt
// kernel_walkers_simd.wasm 40908bcd..., and a schedule's pulse after hop h reads rs_hit(., h + 1), the pulse after h + 1
// sub-steps in the mask's own count (Lean's places). An optional hitFn(step, inv) replaces the schedule, for plants only;
// kernelTables:true writes the contact tables as walkers.mjs writes them (one q), for G-TC1 byte comparisons.
// Scratch host for kernel_walkers_simd.wasm (committed binary, read-only, digest checked).
// Same stage order as engine/kernel/walkers.mjs; host-side additions only:
//   * per-pair q (custom collision tables written in the layout prepare() writes),
//   * the pulse schedule (PAIR_A = rs_hit(0,h), PAIR_B = rs_hit(1,h), STEP = every hop),
//   * a per-walker uniform link angle per axis (nw_shift's angle argument),
//   * hop-level stepping with a callback after every single-walker shift.
// No jets. Nothing in the repository is written.
import {Worker, parentPort, workerData} from 'node:worker_threads';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';

export const KERNEL=new URL('../../../../engine/kernel/kernel_walkers_simd.wasm', import.meta.url).pathname;
const DIGEST='40908bcdb86fd179636f23b6d7d721f62f225104c64c478dae768202aecb63a8';
const control=0xa00000, scratch=control+4096, tables=control+16384, groups=0xe00000, page=65536;

function run(w,mem,id,workers,count,commands) {
  const sync=new Int32Array(mem.buffer,control,2);
  const first=Math.floor(id*count/workers), last=Math.floor((id+1)*count/workers);
  for(const [op,src,...args] of commands) {
    if(op==='shift') { const [dst,...params]=args; w.nw_shift(src,dst,first,last,...params); }
    else w.nw_collide(src,first,last,...args,scratch+1024*id);
    if(workers===1) continue;
    const generation=Atomics.load(sync,1);
    if(Atomics.add(sync,0,1)===workers-1) { Atomics.store(sync,0,0); Atomics.add(sync,1,1); Atomics.notify(sync,1); }
    else while(Atomics.load(sync,1)===generation) Atomics.wait(sync,1,generation);
  }
}
if(workerData?.kind==='tri-walkers') {
  const {module,memory,id,workers,count}=workerData;
  const w=new WebAssembly.Instance(module,{env:{memory}}).exports;
  parentPort.on('message',commands=>{ run(w,memory,id,workers,count,commands); parentPort.postMessage('done'); });
  parentPort.postMessage('ready');
}

// ---- small complex matrices (re, im as Float64Array of d*d) ----
function cmul(d,ar,ai,br,bi) {
  const cr=new Float64Array(d*d), ci=new Float64Array(d*d);
  for(let i=0;i<d;i++) for(let k=0;k<d;k++) { const xr=ar[i*d+k], xi=ai[i*d+k]; if(xr===0&&xi===0) continue;
    for(let j=0;j<d;j++) { const yr=br[k*d+j], yi=bi[k*d+j]; cr[i*d+j]+=xr*yr-xi*yi; ci[i*d+j]+=xr*yi+xi*yr; } }
  return [cr,ci];
}
// G = sum over pairs of sub-bits (i<i') of P_singlet + q(w_i,w_i') A(x)A, A=(X+Y+Z)/sqrt3, bit value 0 = up.
export function generator(n,walkerOf,qpair,extra=null) {
  const d=2**n, gr=new Float64Array(d*d), gi=new Float64Array(d*d);
  const Ar=[[1,1],[1,-1]], Ai=[[0,-1],[1,0]]; // A*sqrt3: [[1,1-i],[1+i,-1]], indexed [row][col]
  for(let i=0;i<n;i++) for(let j=i+1;j<n;j++) {
    const q=qpair(walkerOf[i],walkerOf[j]);
    for(let x=0;x<d;x++) {
      const a=(x>>i)&1, b=(x>>j)&1;
      if(a!==b) { gr[x*d+x]+=0.5; gr[(x^(1<<i)^(1<<j))*d+x]-=0.5; }
      for(let u=0;u<2;u++) for(let v=0;v<2;v++) {
        const y=(x&~((1<<i)|(1<<j)))|(u<<i)|(v<<j);
        const pr=Ar[u][a]*Ar[v][b]-Ai[u][a]*Ai[v][b], pi=Ar[u][a]*Ai[v][b]+Ai[u][a]*Ar[v][b];
        gr[y*d+x]+=q/3*pr; gi[y*d+x]+=q/3*pi;
      }
    }
  }
  if(extra) extra(n,walkerOf,gr,gi);
  return [gr,gi];
}
export function expm(d,gr,gi,theta) { // exp(-i theta G), Taylor
  let tr=new Float64Array(d*d), ti=new Float64Array(d*d); for(let i=0;i<d;i++) tr[i*d+i]=1;
  const sr=tr.slice(), si=ti.slice();
  const hr=new Float64Array(d*d), hi=new Float64Array(d*d); // -i theta G
  for(let p=0;p<d*d;p++) { hr[p]=theta*gi[p]; hi[p]=-theta*gr[p]; }
  for(let r=1;r<=60;r++) { [tr,ti]=cmul(d,hr,hi,tr,ti); for(let p=0;p<d*d;p++) { tr[p]/=r; ti[p]/=r; sr[p]+=tr[p]; si[p]+=ti[p]; } }
  return [sr,si];
}
function writeTables(memory,N,V,count,theta,qpair,extra) {
  const words=new Uint32Array(memory.buffer), coeff=new Float64Array(memory.buffer), lanes=2**N;
  let p=tables+512;
  for(let mask=1;mask<lanes;mask++) {
    const bits=[]; for(let i=0;i<N;i++) if(mask&(1<<i)) bits.push(i);
    const n=bits.length; if(n<2) continue;
    const d=2**n, walkerOf=bits.map(b=>N-1-b);
    const [gr,gi]=generator(n,walkerOf,qpair,extra), [mr,mi]=expm(d,gr,gi,theta);
    const deposit=Array.from({length:d},(_,x)=>bits.reduce((y,b,i)=>y|(((x>>i)&1)<<b),0));
    for(let inv=0;inv<=1;inv++) {
      if(p+16+32*d*lanes>groups) throw new RangeError('collision table overflow');
      words[(tables+256*inv)/4+mask]=p; words[p/4]=32*d; p+=16;
      for(let lane=0;lane<lanes;lane++) {
        const i=deposit.indexOf(lane&mask);
        for(let j=0;j<d;j++,p+=32) {
          words[p/4]=16*((lane&~mask)|deposit[j]);
          const k=inv?j*d+i:i*d+j;
          coeff[p/8+2]=mr[k]; coeff[p/8+3]=inv?-mi[k]:mi[k];
        }
      }
    }
  }
  const pos=new Uint32Array(N);
  for(let i=0;i<count;i++) {
    let x=i, packed=0, seen=0;
    for(let j=0;j<N;j++) { pos[j]=x%V; x=Math.floor(x/V); }
    for(let j=0;j<N;j++) {
      if(seen&(1<<j)) continue;
      let mask=0;
      for(let k=j;k<N;k++) if(pos[j]===pos[k]) { mask|=1<<(N-1-k); seen|=1<<k; }
      if(mask&(mask-1)) packed=(packed<<8)|mask;
    }
    words[groups/4+i]=packed;
  }
}
// ---- walkers.mjs's own tables (block and prepare copied from engine/kernel/walkers.mjs d3b29aa5, lines 55-114),
// used when host({kernelTables:true}) so that the hop-by-hop path writes the bytes walkers.mjs writes (TRIPLE-CELL-1 G-TC1).
import {basis} from '../../../../engine/kernel/collective_spin.mjs';
// Cartesian blocks once, using WASM for the collective eigenphases.
function block(w,memory,n,theta,q) {
  const d=2**n, matrix=new Float64Array(2*d*d);
  const z=new Float64Array(memory.buffer,w.local_ptr(),2);
  for(const {j,m,v} of basis(n)) {
    z.set([1,0]);
    if(w.local_contact(n,j,m,theta,q,1)) throw new RangeError('unsupported contact angle');
    for(let i=0;i<d;i++) for(let k=0;k<d;k++) {
      const [a,b]=v[i], [c,e]=v[k];
      const r=a*c+b*e, s=b*c-a*e, p=2*(i*d+k);
      matrix[p]+=z[0]*r-z[1]*s;
      matrix[p+1]+=z[0]*s+z[1]*r;
    }
  }
  return matrix;
}

function prepareKernel(w,memory,N,V,count,theta,q) {
  const words=new Uint32Array(memory.buffer), coeff=new Float64Array(memory.buffer);
  const lanes=2**N;
  let p=tables+512;
  const matrices=new Map();
  for(let mask=1;mask<lanes;mask++) {
    const bits=[];
    for(let i=0;i<N;i++) if(mask&(1<<i)) bits.push(i);
    const n=bits.length;
    if(n<2) continue;
    if(!matrices.has(n)) matrices.set(n,block(w,memory,n,theta,q));
    const M=matrices.get(n), d=2**n;
    const deposit=Array.from({length:d},(_,x)=>bits.reduce((y,b,i)=>y|(((x>>i)&1)<<b),0));
    for(let inv=0;inv<=1;inv++) {
      if(p+16+32*d*lanes>groups) throw new RangeError('collision table overflow');
      words[(tables+256*inv)/4+mask]=p;
      words[p/4]=32*d; p+=16;
      for(let lane=0;lane<lanes;lane++) {
        const i=deposit.indexOf(lane&mask);
        for(let j=0;j<d;j++,p+=32) {
          words[p/4]=16*((lane&~mask)|deposit[j]);
          const k=2*(inv?j*d+i:i*d+j);
          coeff[p/8+2]=M[k]; coeff[p/8+3]=inv?-M[k+1]:M[k+1];
        }
      }
    }
  }
  // Precompute the disjoint masks once, not on every contact pulse.
  const pos=new Uint32Array(N);
  for(let i=0;i<count;i++) {
    let x=i, packed=0, seen=0;
    for(let j=0;j<N;j++) { pos[j]=x%V; x=Math.floor(x/V); }
    for(let j=0;j<N;j++) {
      if(seen&(1<<j)) continue;
      let mask=0;
      for(let k=j;k<N;k++) if(pos[j]===pos[k]) {
        mask|=1<<(N-1-k); seen|=1<<k;
      }
      if(mask&(mask-1)) packed=(packed<<8)|mask;
    }
    words[groups/4+i]=packed;
  }
}

export function layout(N,L,evenSector,relative,memoryMiB) {
  const side=evenSector?L/2:L, V=side**3, count=V**(N-(relative?1:0)), bytes=16*2**N;
  const start=Math.ceil((groups+4*count)/64)*64, size=bytes*count, pages=Math.ceil((start+2*size)/page);
  if(pages>memoryMiB*16) throw new RangeError(`tensor exceeds ${memoryMiB} MiB: N=${N} L=${L} needs ${(pages/16).toFixed(0)} MiB`);
  return {side,V,count,bytes,start,size,pages};
}
function wait(worker) {
  return new Promise((resolve,reject)=>{
    const cleanup=()=>{ worker.off('message',ok); worker.off('error',bad); };
    const ok=()=>{ cleanup(); resolve(); }, bad=e=>{ cleanup(); reject(e); };
    worker.once('message',ok); worker.once('error',bad);
  });
}
// schedule: 'A' | 'B' | 'S' (every hop) | '0' (none)
export async function host({N,L,workers=1,theta=Math.PI/24,qpair=()=>-1/3,extra=null,schedule='B',evenSector=false,
    relative=false,memoryMiB=1024,links=null,hitFn=null,kernelTables=false}) {
  const {side,V,count,bytes,start,size,pages}=layout(N,L,evenSector,relative,memoryMiB);
  const binary=readFileSync(KERNEL);
  if(createHash('sha256').update(binary).digest('hex')!==DIGEST) throw new Error('walker kernel digest mismatch');
  const module=new WebAssembly.Module(binary);
  const memory=new WebAssembly.Memory({initial:pages,maximum:pages,shared:true});
  const w=new WebAssembly.Instance(module,{env:{memory}}).exports;
  const contact=theta!==0 && N>1 && schedule!=='0';
  if(contact) { if(kernelTables) prepareKernel(w,memory,N,V,count,theta,qpair(0,1)); else writeTables(memory,N,V,count,theta,qpair,extra); }
  const pool=[]; let src=start, dst=start+size;
  if(workers>1) {
    for(let id=0;id<workers;id++) pool.push(new Worker(new URL(import.meta.url),{workerData:{kind:'tri-walkers',module,memory,id,workers,count}}));
    await Promise.all(pool.map(wait));
  }
  const exec=async plan=>{
    if(workers===1) run(w,memory,0,1,count,plan);
    else await Promise.all(pool.map(worker=>{ const done=wait(worker); worker.postMessage(plan); return done; }));
  };
  const hits=(h,inv=false)=>hitFn?hitFn(h,inv,w):schedule==='S'?1:schedule==='A'?w.rs_hit(0,h+1):schedule==='B'?w.rs_hit(1,h+1):0;
  const view=p=>new Float64Array(memory.buffer,p,size/8);
  // onShift(step, walker, before, after) is called after each single-walker shift (single worker use).
  async function beat(inv=false,onShift=null,onHop=null) {
    const parity=[0,0,0];
    for(let h=0;h<15;h++) {
      const step=inv?14-h:h, f=Math.floor(step/5), r=step%5, a=(f+Math.min(r,4-r))%3, weight=r===2?2:1;
      const lo=evenSector?(weight===2?1:parity[a]):weight, hi=evenSector?(weight===2?1:1-parity[a]):weight;
      parity[a]^=weight%2;
      const hit=contact&&hits(step,inv);
      let plan=[];
      if(inv&&hit) plan.push(['collide',src,bytes,groups,tables+256]);
      for(let t=0;t<N;t++) {
        const j=inv?N-1-t:t, anchor=relative&&j===N-1;
        const angle=links?(inv?-weight:weight)*links[j][a]:0;
        plan.push(['shift',src,dst,(anchor?1:V**j)*side**a,side,a,lo,hi,inv?1:0,bytes,16<<(N-1-j),anchor?N:0,angle]);
        [src,dst]=[dst,src];
        if(onShift) { await exec(plan); plan=[]; onShift(step,j,view(dst),view(src),a,weight); }
      }
      if(!inv&&hit) plan.push(['collide',src,bytes,groups,tables]);
      if(plan.length) await exec(plan);
      if(onHop) onHop(step,view(src),a,weight,hit);
    }
  }
  async function collide(inv=false) { if(contact) await exec([['collide',src,bytes,groups,tables+(inv?256:0)]]); }
  return {get state() { return view(src); }, beat, collide, side, V, count, lanes:2**N, memory,
    close:()=>Promise.all(pool.map(x=>x.terminate()))};
}
