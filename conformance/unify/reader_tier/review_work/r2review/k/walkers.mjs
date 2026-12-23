// Exact labelled spin-1/2 walkers, one shared tensor and a persistent CPU pool.
import {Worker, parentPort, workerData} from 'node:worker_threads';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {basis} from './collective_spin.mjs';

const control=0xa00000, scratch=control+4096, tables=control+16384, groups=0xe00000;
const page=65536;

// A generation counter prevents missed wakeups when a worker reaches the
// next phase before the previous phase's waiters have resumed.
function run(w,mem,id,workers,count,commands) {
  const sync=new Int32Array(mem.buffer,control,2);
  const first=Math.floor(id*count/workers), last=Math.floor((id+1)*count/workers);
  for(const [op,src,size,fields,...args] of commands) {
    if(op==='shift') {
      const [dst,weight,profile,...params]=args;
      for(let f=0;f<fields;f++) w.nw_shift(src+f*size,dst+f*size,first,last,...params);
      // The derivative update is tuple-local, so it needs no extra barrier.
      if(fields===3 && weight) {
        const apply=(i,end,t)=>w.nw_jet(dst,i,end,size,params[6],params[2],t,params[7]);
        if(!profile) apply(first,last,weight);
        else for(let i=first;i<last;) {
          const block=Math.floor(i/profile.stride), end=Math.min(last,(block+1)*profile.stride);
          apply(i,end,weight*profile.values[block%profile.values.length]);
          i=end;
        }
      }
    } else {
      for(let f=0;f<fields;f++) w.nw_collide(src+f*size,first,last,...args,scratch+1024*id);
    }
    if(workers===1) continue;
    const generation=Atomics.load(sync,1);
    if(Atomics.add(sync,0,1)===workers-1) {
      Atomics.store(sync,0,0);
      Atomics.add(sync,1,1);
      Atomics.notify(sync,1);
    } else {
      while(Atomics.load(sync,1)===generation) Atomics.wait(sync,1,generation);
    }
  }
}

if(workerData?.kind==='contact-walkers') {
  const {module,memory,id,workers,count}=workerData;
  const w=new WebAssembly.Instance(module,{env:{memory}}).exports;
  parentPort.on('message',commands=>{
    run(w,memory,id,workers,count,commands);
    parentPort.postMessage('done');
  });
  parentPort.postMessage('ready');
}

// Coupled-spin projectors are independent of spectators. Compile the small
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

function prepare(w,memory,N,V,count,theta,q) {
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

export function layout(N,L,evenSector=false,{relative=false,jet=false,memoryMiB=1024}={}) {
  if(!Number.isInteger(N)||N<1||N>6||!Number.isInteger(L)||L<2) throw new RangeError('require 1..6 walkers and integer L >= 2');
  if(evenSector && L%2) throw new RangeError('even sector requires even L');
  const side=evenSector?L/2:L;
  // In the translation-invariant sector store x_j - x_last and keep
  // the last walker at the origin for the collision table.
  if(L>65535) throw new RangeError('unsupported lattice side');
  const V=side**3, count=V**(N-(relative?1:0)), bytes=16*2**N, fields=jet?3:1;
  const start=Math.ceil((groups+4*count)/64)*64, size=bytes*count;
  const pages=Math.ceil((start+2*size*fields)/page);
  if(!Number.isInteger(memoryMiB)||memoryMiB<1||memoryMiB>3072) throw new RangeError('memory budget must be 1..3072 MiB');
  if(!Number.isSafeInteger(pages)||pages>memoryMiB*16) throw new RangeError(`exact tensor exceeds ${memoryMiB} MiB: N=${N}, L=${L}`);
  return {side,V,count,bytes,start,size,pages,fields};
}

function wait(worker) {
  return new Promise((resolve,reject)=>{
    const cleanup=()=>{ worker.off('message',ok); worker.off('error',bad); worker.off('exit',exit); };
    const ok=()=>{ cleanup(); resolve(); };
    const bad=e=>{ cleanup(); reject(e); };
    const exit=code=>bad(new Error(`walker worker exited: ${code}`));
    worker.once('message',ok); worker.once('error',bad); worker.once('exit',exit);
  });
}

export async function walkers({N,L,workers=1,theta=Math.PI/24,q=-1/3,evenSector=false,
    relative=false,jet=false,axis=0,source=0,memoryMiB=1024,transverse=null}) {
  const {side,V,count,bytes,start,size,pages,fields}=layout(N,L,evenSector,{relative,jet,memoryMiB});
  if(transverse!==null && (!jet||relative||evenSector||source!==0||
      ![0,1,2].includes(transverse)||axis===transverse))
    throw new RangeError('collective transverse jet requires full coordinates and zero source');
  const wave=transverse===null?null:Array.from({length:L},(_,i)=>Math.cos(2*Math.PI*i/L));
  if(!Number.isInteger(axis)||axis<0||axis>2||!Number.isFinite(source)||Math.abs(source)>524288)
    throw new RangeError('invalid tagged source');
  if(!Number.isInteger(workers)||workers<1||workers>4) throw new RangeError('workers must be 1..4');
  if(!Number.isFinite(q)||!Number.isFinite(theta)) throw new RangeError('nonfinite contact');
  const binary=readFileSync(new URL('./kernel_walkers_simd.wasm',import.meta.url));
  if(createHash('sha256').update(binary).digest('hex')!=='474fa987e25e1bdf9dc4681726a558501db76f5f5ab8bd3e8732deedd6841583') throw new Error('walker kernel digest mismatch');
  const module=new WebAssembly.Module(binary);
  const memory=new WebAssembly.Memory({initial:pages,maximum:pages,shared:true});
  const w=new WebAssembly.Instance(module,{env:{memory}}).exports;
  if(theta!==0) prepare(w,memory,N,V,count,theta,q);
  const pool=[];
  let src=start, dst=start+size*fields, busy=false, closed=false;
  async function close() {
    closed=true;
    await Promise.all(pool.map(worker=>worker.terminate()));
  }
  try {
    if(workers>1) for(let id=0;id<workers;id++) {
      pool.push(new Worker(new URL(import.meta.url),{workerData:{kind:'contact-walkers',module,memory,id,workers,count}}));
    }
    await Promise.all(pool.map(wait));
  } catch(e) { await close(); throw e; }
  async function execute(contactOnly,inv) {
    if(closed||busy) throw new Error('walker pool is closed or busy');
    busy=true;
    try {
      const plan=[], parity=[0,0,0];
      const collide=()=>{ if(theta!==0 && N>1) plan.push(['collide',src,size,fields,bytes,groups,tables+(inv?256:0)]); };
      if(contactOnly) collide();
      else for(let h=0;h<15;h++) {
        const step=inv?14-h:h, f=Math.floor(step/5), r=step%5;
        const a=(f+Math.min(r,4-r))%3;
        // x=2u+p. At weight one, both sources have parity p, so the
        // lower and upper offsets in u are p and 1-p. A beat resets p.
        const weight=r===2?2:1;
        const lo=evenSector?(weight===2?1:parity[a]):weight;
        const hi=evenSector?(weight===2?1:1-parity[a]):weight;
        parity[a]^=weight%2;
        const hit=w.rs_hit(+(process.env.PAIR??1),step);
        if(inv&&hit) collide();
        for(let t=0;t<N;t++) {
          const j=inv?N-1-t:t;
          const anchor=relative && j===N-1;
          const tag=(wave||j===0) && a===axis ? (inv?-weight:weight) : 0;
          // Transverse links are constant along the hop, including weight two.
          const profile=wave && tag ? {stride:V**j*side**transverse,values:wave} : null;
          plan.push(['shift',src,size,fields,dst,tag,profile,(anchor?1:V**j)*side**a,side,a,lo,hi,
            inv?1:0,bytes,16<<(N-1-j),anchor?N:0,tag*source]);
          [src,dst]=[dst,src];
        }
        if(!inv&&hit) collide();
      }
      if(workers===1) run(w,memory,0,1,count,plan);
      else await Promise.all(pool.map(worker=>{ const done=wait(worker); worker.postMessage(plan); return done; }));
    } catch(e) { await close(); throw e; }
    finally { busy=false; }
  }
  function field(i) {
    if(closed||busy) throw new Error('walker pool is closed or busy');
    if(i>=fields) throw new Error('enable jet to access derivatives');
    return new Float64Array(memory.buffer,src+i*size,size/8);
  }
  return {
    get state() { return field(0); },
    get tangent() { return field(1); },
    get hessian() { return field(2); },
    beat:(inverse=false)=>execute(false,inverse),
    collide:(inverse=false)=>execute(true,inverse),
    close,
  };
}
