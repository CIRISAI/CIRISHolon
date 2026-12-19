// Held-out boxes of conformance/unify/A5_OMITTED_BOUND_STAKE.md (frozen d8136186), section 5.2: gates G-HELD
// and G-JOINT with their plants, and the comparisons rule LOOSE reads. Run from the repository root:
//   node conformance/unify/a5_runs/a5_heldout.mjs [--reverse] [--preflight-only]
import {readFileSync} from 'node:fs';
import {createHash,randomUUID} from 'node:crypto';
import {pairReturn} from '../../../engine/kernel/collective.mjs';
import {sample} from '../../../engine/kernel/clusters.mjs';
import {pairBasis} from '../../../engine/kernel/pair_depth.mjs';

const out=x=>console.log(JSON.stringify(x));
const args=process.argv.slice(2);
const reverse=args.includes('--reverse'), preflightOnly=args.includes('--preflight-only');
const beats=1, source=0.013, theta=Math.PI/24, q=-1/3, T=6*beats*Math.abs(theta), m=12*beats, tol=1e-9;
const kernel=createHash('sha256').update(readFileSync(new URL('../../../engine/kernel/kernel_collective_simd.wasm',import.meta.url))).digest('hex');
out({instrument:'a5_heldout.mjs',started:new Date().toISOString(),node:process.version,kernel,
  regime:{beats,source,theta:'pi/24',q,axis:'N mod 3'},reverse});

const seen=new Set(['1/6','2/6','3/6','4/4','5/4','6/4']); // pair_return.out:1-14
const candidates=[];
for(let N=3;N<=7;N++) for(const L of [4,6,8]) if(!seen.has(`${N}/${L}`)) candidates.push({N,L});
// Preflight: the complete-depth labelled basis must pass pairBasis's preflight (pair_depth.mjs:110).
const admitted=[];
for(const b of candidates) {
  try {
    const pb=pairBasis(b.N-1,b.L/2,b.N-1,q);
    const dim=2*pb.states.length;
    admitted.push({...b,dim});
    out({preflight:b,admitted:true,dim,levels:pb.levels});
  } catch(e) {
    if(!(e instanceof RangeError)) throw e;
    out({preflight:b,admitted:false,reason:e.message});
  }
}
if(preflightOnly) process.exit(0);
const distance=(x,y)=>x.map((v,i)=>Math.abs(v-y[i]));
const floor=r=>1e-9+1e-12*m**r;
function run(cfg) {
  const id=randomUUID(), y=pairReturn(cfg);
  return {id,y};
}
function uncappedError(norms,depth) {
  if(norms.length<=depth) return 0;
  let b=1;
  for(const [j,h] of norms.entries()) b*=(2*T*h)**2/((2*j+1)*(2*j+2));
  return b;
}
const order=reverse?admitted.slice().reverse():admitted;
const records=[];
let perDimSeconds=null;
for(const b of order) {
  const axis=b.N%3, cfg={N:b.N,L:b.L,axis,beats,source,theta,q};
  const depths=[];
  for(let d=1;d<=b.N-2;d++) depths.push(d);
  if(perDimSeconds!==null) {
    const estimate=perDimSeconds*b.dim*(depths.length+2);
    if(estimate>3600) { out({box:b,dropped:true,reason:'preflight estimate over one hour',estimateSeconds:estimate}); continue; }
  }
  const t0=performance.now();
  const ref=(await sample({N:b.N,L:b.L,axis,beats,source,theta,q})).at(-1);
  const full=run({...cfg,depth:b.N-1});
  const fullDelta=Math.max(...distance(full.y.values,ref));
  if(!(fullDelta<1e-9)) { out({box:b,used:false,reason:'complete-depth pairReturn disagrees with sample()',fullDelta}); continue; }
  for(const depth of (reverse?depths.slice().reverse():depths)) {
    const {id,y}=run({...cfg,depth});
    const delta=distance(y.values,ref);
    const errU=uncappedError(y.norms,depth), err=Math.min(2,errU);
    const trunc=y.bound[0]-err, c=err+trunc, cU=errU+trunc;
    const comps=delta.map((dv,j)=>{
      const r=Math.floor(j/3), bound=c*m**r, voidC=dv<floor(r);
      return {j,r,delta:dv,bound,void:voidC,informative:!voidC&&cU<2};
    });
    const joint=[0,1,2].map(r=>{
      const dv=Math.hypot(delta[3*r],delta[3*r+1],delta[3*r+2]), bound=c*m**r, voidC=dv<floor(r);
      return {r,delta:dv,bound,void:voidC,informative:!voidC&&cU<2};
    });
    const rec={N:b.N,L:b.L,axis,depth,dim:y.dim,runIds:[id],c,cUncapped:cU,trunc,fullDelta,components:comps,joint};
    records.push(rec);
    out({record:rec});
  }
  const sec=(performance.now()-t0)/1000;
  if(perDimSeconds===null) perDimSeconds=sec/(b.dim*(depths.length+2));
  out({box:b,seconds:sec});
}

// ---- G-HELD: bound >= |Delta| - 1e-9 on every informative comparison (component and joint).
const informative=records.flatMap(r=>[...r.components,...r.joint].filter(x=>x.informative).map(x=>({...x,N:r.N,L:r.L,depth:r.depth})));
const violations=informative.filter(x=>x.bound<x.delta-tol);
const ratios=informative.map(x=>x.bound/x.delta);
const minRatio=ratios.length?Math.min(...ratios):null;
// Plant: the bound scaled by |Delta_min| / (2 b_max) on the first held-out box.
let plant=null;
if(records.length) {
  const first=records.filter(r=>r.N===records[0].N&&r.L===records[0].L);
  const inf=first.flatMap(r=>[...r.components,...r.joint].filter(x=>x.informative));
  if(inf.length) {
    const dmin=Math.min(...inf.map(x=>x.delta)), bmax=Math.max(...inf.map(x=>x.bound)), s=dmin/(2*bmax);
    const pv=inf.filter(x=>x.bound*s<x.delta-tol).length;
    plant={box:{N:records[0].N,L:records[0].L},scale:s,informative:inf.length,violations:pv,convicted:pv>0};
  }
}
out({gate:'G-HELD',records:records.length,informative:informative.length,violations,minRatio,
  green:violations.length===0,plant});
// ---- G-JOINT: every held-out record has exactly one run identifier.
const multi=records.filter(r=>new Set(r.runIds).size!==1);
let jplant=null;
if(records.length) {
  // Plant: components 7-9 taken from a second run. The staked plant swaps the order of the two
  // branches in that second run; the kernel exposes no such switch, so the second run here is the
  // same call made again (the gate reads where the numbers came from, not their values).
  const r0=records[0], second=run({N:r0.N,L:r0.L,axis:r0.axis,beats,source,theta,q,depth:r0.depth});
  const planted={...r0,runIds:[r0.runIds[0],r0.runIds[0],r0.runIds[0],r0.runIds[0],r0.runIds[0],r0.runIds[0],second.id,second.id,second.id]};
  jplant={flagged:new Set(planted.runIds).size!==1,convicted:new Set(planted.runIds).size!==1};
}
out({gate:'G-JOINT',records:records.length,withMoreThanOneRunId:multi.length,green:records.length>0&&multi.length===0,plant:jplant});
out({finished:new Date().toISOString()});
