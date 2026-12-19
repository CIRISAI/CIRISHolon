// A4a profile of conformance/unify/A5_OMITTED_BOUND_STAKE.md (frozen d8136186), part B, with gate G-REPRO
// and its plant. Run from the repository root: node conformance/unify/a5_runs/a4a_profile.mjs
//   --gates-only        run G-REPRO and its plant only (no profile past depth 1: no read is taken)
//   --candidate K2|K1   the candidate CLOSED admitted (required for the profile)
//   --reverse           sum samples in reverse order (run 2 of the stake)
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {pairReturn} from '../../../engine/kernel/collective.mjs';
import {pairSizes} from '../../../engine/kernel/pair_depth.mjs';
import {K1,K2,walkLayers} from './a5_counts.mjs';

const out=x=>console.log(JSON.stringify(x));
const args=process.argv.slice(2);
const gatesOnly=args.includes('--gates-only'), reverse=args.includes('--reverse');
const candidate=args.includes('--candidate')?args[args.indexOf('--candidate')+1]:null;
const beats=1, theta=Math.PI/24, q=-1/3, side=12, S=6, V=216, limit=20, m=12*beats;
const kernel=createHash('sha256').update(readFileSync(new URL('../../../engine/kernel/kernel_collective_simd.wasm',import.meta.url))).digest('hex');
out({instrument:'a4a_profile.mjs',started:new Date().toISOString(),node:process.version,kernel,
  regime:{theta:'pi/24',Q:q,density:'1/72',beats,side,S,V,limit},gatesOnly,candidate,reverse});

// log-domain depth product, capped at 2 (stake section 6). h: array of h_0..h_d.
function logBase(h,T) {
  const d=h.length-1;
  let lg=(2*d+2)*Math.log(2*T);
  for(const x of h) lg+=2*Math.log(x);
  for(let k=2;k<=2*d+2;k++) lg-=Math.log(k);
  return lg;
}
const capped=lg=>Math.min(2,Math.exp(lg));
// The binomial weights of collective_boxes.mjs:47-69 for one target.
function weights(L,N) {
  const p=(side/L)**3/8, prob=[];
  let pr=(1-p)**(N-1), tail=0;
  for(let i=0;i<N;i++) {
    if(i<Math.min(limit,N)) prob.push(pr); else tail+=pr;
    pr*=p/(1-p)*(N-1-i)/(i+1);
  }
  return {prob,tail};
}
const targets=[12,18,24].map(L=>({L,N:L**3/72}));

// ---- Samples at depth 1 from the kernel: i = 1..20 walkers (n = i-1 spectators), side 12.
const T=6*beats*Math.abs(theta);
const samples=[];
for(let i=1;i<=limit;i++) {
  const row=pairReturn({L:side,N:i,depth:1,axis:0,beats,theta,q});
  // the record's trunc: the kernel's bound minus its own returnBound (collective.mjs:321-323)
  let rb=1;
  for(const [j,h] of row.norms.entries()) rb*=(2*T*h)**2/((2*j+1)*(2*j+2));
  const error=row.norms.length<=1?0:Math.min(2,rb);
  samples.push({i,n:i-1,norms:row.norms,trunc:row.bound[0]-error,kernelBase:row.bound[0]});
}

// ---- G-REPRO: depth-1 row from enumerated h_0, h_1 and the record's trunc, against pair_return.out:19-21.
const recLines=readFileSync(new URL('../rca_gauge_cone1/pair_return.out',import.meta.url),'utf8').trim().split('\n');
const record=recLines.slice(18,21).map(s=>JSON.parse(s));
function profileDepth1(Tuse) {
  return targets.map(({L,N})=>{
    const {prob,tail}=weights(L,N);
    let c=0;
    const idx=[...prob.keys()];
    if(reverse) idx.reverse();
    for(const k of idx) {
      const s=samples[k];
      const b=s.norms.length<=1?0:capped(logBase(s.norms.slice(0,2),Tuse));
      c+=prob[k]*(b+s.trunc);
    }
    c+=tail;
    return {L,N,c,components:Array.from({length:9},(_,j)=>c*m**Math.floor(j/3)),tail};
  });
}
function compare(rows) {
  let maxDiff=0;
  for(const [k,r] of rows.entries()) {
    if(record[k].L!==r.L) throw new Error('record order');
    for(let j=0;j<9;j++) maxDiff=Math.max(maxDiff,Math.abs(r.components[j]-record[k].bound[j]));
  }
  return maxDiff;
}
const repro=profileDepth1(T), reproDiff=compare(repro);
const plant=profileDepth1(6*beats*Math.PI/12), plantDiff=compare(plant);
for(const r of repro) out({gate:'G-REPRO',L:r.L,N:r.N,c:r.c,tail:r.tail,components:r.components});
out({gate:'G-REPRO',numbers:27,maxAbsDiff:reproDiff,green:reproDiff<=1e-9,
  plant:{what:'T = 6 beats theta with theta = pi/12',maxAbsDiff:plantDiff,convicted:!(plantDiff<=1e-9)},
  truncMaxSubstitutionAllowance:1.2e-17*144});
if(gatesOnly) { out({read:'not taken (--gates-only)',finished:new Date().toISOString()}); process.exit(0); }

// ---- The profile past depth 1 (rule DSTAR). Needs the candidate CLOSED admitted.
if(!['K1','K2'].includes(candidate)) throw new Error('--candidate K1|K2 required for the profile');
const truncMax=Math.expm1(12*beats*1e-18);
// enumerated h_j per n by the copy (bit for bit with pairBasis where compared, gate G-COPY), guard of :113
const enumH=samples.map(s=>walkLayers(s.n,S,q));
function hFor(k,d) {
  const s=samples[k], e=enumH[k], hs=[], src=[];
  for(let j=0;j<=d;j++) {
    if(j<e.norms.length) { hs.push(e.norms[j]); src.push('enum'); continue; }
    if(e.complete&&j>=e.norms.length) return {complete:true};
    if(candidate==='K2') { hs.push(K2(s.n,S,j).hhat); src.push('A5-K2'); continue; }
    if(j<e.levels.length) { hs.push(K1(s.n,S,j,e.levels[j]).hhat); src.push('A5-K1'); continue; }
    return {unevaluable:true,at:j};
  }
  return {hs,src};
}
let stop=null;
for(const {L,N} of targets) {
  const {prob,tail}=weights(L,N);
  let found=null,last=null;
  for(let d=1;d<=19;d++) {
    let c=0, sources={}, unevaluable=null;
    const idx=[...prob.keys()];
    if(reverse) idx.reverse();
    for(const k of idx) {
      const r=hFor(k,d);
      if(r.unevaluable) { unevaluable=r.at; break; }
      const b=r.complete?0:capped(logBase(r.hs,T));
      if(!r.complete) for(const [j,s] of r.src.entries()) sources[`h${j}`]=(sources[`h${j}`]??new Set()).add(s);
      c+=prob[k]*(b+(d===1?samples[k].trunc:truncMax));
    }
    if(unevaluable!==null) { out({L,N,d,unevaluableAt:unevaluable}); break; }
    c+=tail;
    const row={L,N,d,c,r2:c*m*m,meets:c*m*m<=1e-6,sources:Object.fromEntries(Object.entries(sources).map(([k,v])=>[k,[...v]]))};
    out(row); last=row;
    if(row.meets) { found=row; break; }
  }
  let sizes=null;
  if(found) {
    const d=found.d, n=19;
    try { sizes={exact:true,...pairSizes(20,side,d)[d]}; }
    catch(e) {
      if(!(e instanceof RangeError)) throw e;
      let orbits=0,dim=0,travel=0,stored=0;
      const lnC=(a,b)=>{ let s=0; for(let t=1;t<=b;t++) s+=Math.log(a-b+t)-Math.log(t); return s; };
      for(let l=d;l<=Math.min(2*d,n);l++) {
        const o=Math.exp(lnC(V-1+l-1,l)), block=2*(n-l+1)*2**l;
        orbits+=o; dim+=o*block; travel+=o*block*2**(l+1); stored+=o*block/(n-l+1)*2**(l+1);
      }
      sizes={exact:false,label:'upper count',orbits,dim,travelEdges:travel,storedEdges:stored};
    }
  }
  out({rule:'DSTAR',L,N,dstar:found?found.d:null,last,sizes});
}
out({finished:new Date().toISOString()});
