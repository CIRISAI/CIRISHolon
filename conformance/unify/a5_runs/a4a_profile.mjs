// A4a profile of conformance/unify/A5_OMITTED_BOUND_STAKE.md (frozen d8136186), part B, with gate G-REPRO
// and its plant. Run from the repository root: node conformance/unify/a5_runs/a4a_profile.mjs
//   --gates-only        run G-REPRO and its plant only (no profile past depth 1: no read is taken)
//   --candidate K2|K1   the candidate CLOSED admitted (required for the profile)
//   --reverse           sum samples in reverse order (run 2 of the stake)
//   --passing K1,K2     the candidates that pass every gate (amendment 2 item 4: the per-j minimum over them is
//                       reported beside DSTAR, "tighter, not staked"; it answers nothing)
// Amendment 2 (ad4f6462) item 3: G-COPY at the A4a samples (the copy's h_j against pairBasis(n, 6, j).norms bit
// for bit at every step the profile uses; EXACT 26 compared at n = 7..19), and the label: an h_j is 'enum' only
// where so compared, 'copy, unverified' where pairBasis refuses its preflight.
// Amendment 3 (conformance/unify/A5_OMITTED_BOUND_AMEND3.md): a sample of n spectators is complete (base 0) at every
// depth d >= n (stake lines 47, 70-71, 302; collective.mjs:322 with pair_depth.mjs:111), not only where the copy's
// guard let walkLayers reach d = n; gate G-COMPLETE with its plant (the unfixed hFor); and
//   --table FILE        write the gate table of G-SECOND (every d = 1..19, the format of a5_runs/PROFILE_SPEC.md)
//                       to FILE, and the same table from the unfixed hFor to FILE.unfixed.jsonl (G-SECOND's plant)
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {pairReturn} from '../../../engine/kernel/collective.mjs';
import {pairSizes,pairBasis} from '../../../engine/kernel/pair_depth.mjs';
import {K1,K2,walkLayers} from './a5_counts.mjs';

const out=x=>console.log(JSON.stringify(x));
const args=process.argv.slice(2);
const gatesOnly=args.includes('--gates-only'), reverse=args.includes('--reverse');
const candidate=args.includes('--candidate')?args[args.indexOf('--candidate')+1]:null;
const tableFile=args.includes('--table')?args[args.indexOf('--table')+1]:null;
const beats=1, theta=Math.PI/24, q=-1/3, side=12, S=6, V=216, limit=20, m=12*beats;
const kernel=createHash('sha256').update(readFileSync(new URL('../../../engine/kernel/kernel_collective_simd.wasm',import.meta.url))).digest('hex');
out({instrument:'a4a_profile.mjs',started:new Date().toISOString(),node:process.version,kernel,
  regime:{theta:'pi/24',Q:q,density:'1/72',beats,side,S,V,limit},gatesOnly,candidate,reverse,table:tableFile});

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

// ---- G-COPY at the A4a samples (amendment 2 item 3).
const enumH=samples.map(s=>walkLayers(s.n,S,q));
const verified=new Set();
{
  let steps=0, compared=0, compared7=0, refused=[], differ=[];
  for(const [k,s] of samples.entries()) {
    const e=enumH[k];
    if(!e.norms.length) continue;
    steps+=e.norms.length;
    let ref=null;
    try { ref=pairBasis(s.n,S,e.norms.length-1,q).norms; } catch(err) { if(!(err instanceof RangeError)) throw err; }
    for(const [j,h] of e.norms.entries()) {
      // a refusal at the deepest depth: try each depth alone
      let r=ref&&j<ref.length?ref[j]:null;
      if(r===null) { try { const nm=pairBasis(s.n,S,j,q).norms; r=j<nm.length?nm[j]:null; } catch(err) { if(!(err instanceof RangeError)) throw err; } }
      if(r===null) { refused.push({n:s.n,j}); continue; }
      compared++; if(s.n>=7) compared7++;
      if(Object.is(r,h)) verified.add(`${s.n}/${j}`); else differ.push({n:s.n,j,copy:h,pairBasis:r});
    }
  }
  out({gate:'G-COPY-A4A',steps,compared,comparedAtN7to19:compared7,refusedByPairBasisPreflight:refused,differ,
    green:differ.length===0&&compared7===26,note:'EXACT 26 compared at n = 7..19, every pair equal (amendment 2 item 3)'});
}
if(gatesOnly&&!candidate) { out({read:'not taken (--gates-only)',gComplete:'not run (needs --candidate)',finished:new Date().toISOString()}); process.exit(0); }

// ---- The profile past depth 1 (rule DSTAR). Needs the candidate CLOSED admitted.
if(!['K1','K2'].includes(candidate)) throw new Error('--candidate K1|K2 required for the profile');
const truncMax=Math.expm1(12*beats*1e-18);
// enumerated h_j per n by the copy (enumH above), labelled 'enum' only where G-COPY-A4A compared it equal
// unfixed=true is the instrument before amendment 3 (complete only where walkLayers set it): the plant of
// G-COMPLETE and G-SECOND, never used for a row of DSTAR.
function hFor(k,d,cand=candidate,minOver=null,unfixed=false) {
  const s=samples[k], e=enumH[k], hs=[], src=[];
  if(!unfixed&&d>=s.n) return {complete:true};
  for(let j=0;j<=d;j++) {
    if(j<e.norms.length) { hs.push(e.norms[j]); src.push(verified.has(`${s.n}/${j}`)?'enum':'copy, unverified'); continue; }
    if(e.complete&&j>=e.norms.length) return {complete:true};
    if(minOver) {
      const vals=minOver.map(c=>c==='K2'?K2(s.n,S,j).hhat:(j<e.levels.length?K1(s.n,S,j,e.levels[j]).hhat:Infinity));
      const v=Math.min(...vals);
      if(!Number.isFinite(v)) return {unevaluable:true,at:j};
      hs.push(v); src.push('min('+minOver.join(',')+')='+minOver[vals.indexOf(v)]); continue;
    }
    if(cand==='K2') { hs.push(K2(s.n,S,j).hhat); src.push('A5-K2'); continue; }
    if(j<e.levels.length) { hs.push(K1(s.n,S,j,e.levels[j]).hhat); src.push('A5-K1'); continue; }
    return {unevaluable:true,at:j};
  }
  return {hs,src};
}
const passing=args.includes('--passing')?args[args.indexOf('--passing')+1].split(','):null;
// One row at depth d: per-sample bases and c(d), summed in the order of the run.
function rowAt(L,N,d,minOver=null,unfixed=false) {
  const {prob,tail}=weights(L,N);
  let c=0, omitted=0, sources={}, unevaluable=null;
  const bases=new Array(prob.length).fill(null);
  const idx=[...prob.keys()];
  if(reverse) idx.reverse();
  for(const k of idx) {
    const r=hFor(k,d,candidate,minOver,unfixed);
    if(r.unevaluable) { unevaluable=r.at; break; }
    const b=r.complete?0:capped(logBase(r.hs,T));
    bases[k]=b;
    if(!r.complete) for(const [j,s] of r.src.entries()) sources[`h${j}`]=(sources[`h${j}`]??new Set()).add(s);
    c+=prob[k]*(b+(d===1?samples[k].trunc:truncMax));
    omitted+=prob[k]*b;
  }
  c+=tail;
  return {c,omitted,bases,tail,prob,sources,unevaluable};
}
// ---- G-COMPLETE (amendment 3 section 4): every sample n <= d has base exactly 0 at d = 1..19 (EXACT 627 checks
// over the three targets) and the omitted part of the d = 19 row is exactly 0; its plant is the unfixed hFor.
function completeCheck(unfixed) {
  let checks=0, failed=[], rows19=[];
  for(const {L,N} of targets) for(let d=1;d<=19;d++) {
    const r=rowAt(L,N,d,null,unfixed);
    for(const [k,b] of r.bases.entries()) if(samples[k].n<=d) { checks++; if(!Object.is(b,0)) failed.push({L,d,n:samples[k].n,base:b}); }
    if(d===19) rows19.push({L,omitted:r.omitted,zero:Object.is(r.omitted,0)});
  }
  return {checks,failedCount:failed.length,firstFailed:failed.slice(0,5),rows19,
    holds:checks===627&&failed.length===0&&rows19.every(x=>x.zero)};
}
{
  const g=completeCheck(false), pl=completeCheck(true);
  out({gate:'G-COMPLETE',candidate,checks:g.checks,exact:627,failedCount:g.failedCount,firstFailed:g.firstFailed,rows19:g.rows19,
    green:g.holds&&!pl.holds,
    plant:{what:'the unfixed hFor (complete only where walkLayers set it)',checks:pl.checks,failedCount:pl.failedCount,
      firstFailed:pl.firstFailed,rows19:pl.rows19,convicted:!pl.holds}});
}
if(gatesOnly) { out({read:'not taken (--gates-only)',finished:new Date().toISOString()}); process.exit(0); }
// ---- G-SECOND's table (amendment 3 section 4; format of a5_runs/PROFILE_SPEC.md section 7), every d = 1..19.
function writeTable(file,unfixed) {
  const lines=[{kind:'meta',instrument:'a4a_profile.mjs',node:process.version,started:new Date().toISOString(),unfixed,reverse,candidate}];
  for(const [k,s] of samples.entries()) {
    const e=enumH[k];
    for(let j=0;j<s.n&&j<=18;j++) {
      const enumd=j<e.norms.length;
      const h=enumd?e.norms[j]:(candidate==='K2'?K2(s.n,S,j).hhat:null);
      lines.push({kind:'h',n:s.n,j,h,source:enumd?(verified.has(`${s.n}/${j}`)?'enum':'copy, unverified'):candidate});
    }
  }
  const rows=[];
  for(const {L,N} of targets) for(let d=1;d<=19;d++) {
    const r=rowAt(L,N,d,null,unfixed);
    for(const [k,b] of r.bases.entries()) lines.push({kind:'sample',L,d,n:samples[k].n,base:b});
    rows.push({kind:'row',L,N,d,omitted:r.omitted,c:r.c,r2:r.c*m*m,meets:r.c*m*m<=1e-6,tail:r.tail});
  }
  lines.push(...rows,{kind:'end',finished:new Date().toISOString()});
  writeFileSync(file,lines.map(x=>JSON.stringify(x)).join('\n')+'\n');
  return lines.length;
}
if(tableFile) {
  const a=writeTable(tableFile,false), b=writeTable(tableFile.replace(/\.jsonl$/,'')+'.unfixed.jsonl',true);
  out({table:tableFile,lines:a,unfixedTable:tableFile.replace(/\.jsonl$/,'')+'.unfixed.jsonl',unfixedLines:b});
}
function profileOf(L,N,minOver,label) {
  const {prob,tail}=weights(L,N);
  let found=null,last=null;
  for(let d=1;d<=19;d++) {
    const {c,sources,unevaluable}=rowAt(L,N,d,minOver,false);
    if(unevaluable!==null) { out({...(label?{report:label}:{}),L,N,d,unevaluableAt:unevaluable}); break; }
    const row={...(label?{report:label}:{}),L,N,d,c,r2:c*m*m,meets:c*m*m<=1e-6,sources:Object.fromEntries(Object.entries(sources).map(([k,v])=>[k,[...v]]))};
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
  return {found,last,sizes};
}
for(const {L,N} of targets) {
  const {found,last,sizes}=profileOf(L,N,null,null);
  out({rule:'DSTAR',L,N,dstar:found?found.d:null,last,sizes});
  if(passing) {
    const t=profileOf(L,N,passing,'tighter, not staked');
    out({report:'tighter, not staked',answersNothing:true,L,N,minOver:passing,depth:t.found?t.found.d:null,last:t.last});
  }
}
out({finished:new Date().toISOString()});
