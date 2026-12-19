// A5 gates G-COPY, G-ENUM, G-COST of conformance/unify/A5_OMITTED_BOUND_STAKE.md (frozen d8136186),
// each with its planted fault. Run from the repository root: node conformance/unify/a5_runs/a5_gates.mjs
// Optional: --dump <file> writes G-COPY's per-orbit row and column sums on N <= 4, L in {4, 6}
// for gate G-NORM (the second instrument compares by equality).
// Count functions: conformance/unify/a5_runs/COUNTS.md (K1, K2; K3 not derived).
import {writeFileSync} from 'node:fs';
import {pairBasis,pairSizes} from '../../../engine/kernel/pair_depth.mjs';

const out=x=>console.log(JSON.stringify(x));

import {Q,nextLayer,walk,minusOf,sums,K1,K2} from './a5_counts.mjs';

const args=process.argv.slice(2);
const started=new Date().toISOString();
out({instrument:'a5_gates.mjs',started,node:process.version,stake:'conformance/unify/A5_OMITTED_BOUND_STAKE.md@d8136186'});

// ---- G-COPY: the copy reproduces pairBasis norms bit for bit and pairSizes orbit counts on every box of 5.1.
const boxes=[];
for(let N=2;N<=7;N++) for(const S of [2,3,4,6]) boxes.push({N,L:2*S,n:N-1,S});
let copyPairs=0, copyFail=[], enumRows=[], dumps=[];
for(const b of boxes) {
  const t0=performance.now();
  const {levels,steps}=walk(b.n,b.S,Q);
  // pairBasis norms at the deepest depth its preflight admits; compare the prefix.
  let ref=null, refDepth=-1;
  for(let d=steps.length-1;d>=0&&!ref;d--) {
    try { ref=pairBasis(b.n,b.S,d,Q).norms; refDepth=d; } catch(e) { if(!(e instanceof RangeError)) throw e; }
  }
  const sizes=pairSizes(b.N,b.L,levels.length-1).map(s=>s.orbits);
  const orbitsOk=sizes.length===levels.length&&sizes.every((v,i)=>v===levels[i].length);
  if(!orbitsOk) copyFail.push({...b,orbits:levels.map(l=>l.length),pairSizes:sizes});
  for(const st of steps) {
    const s=sums(st);
    const refNorm=ref&&st.j<ref.length?ref[st.j]:null;
    const same=refNorm===null?null:Object.is(refNorm,st.norm);
    if(same===false) copyFail.push({...b,j:st.j,copy:st.norm,pairBasis:refNorm});
    if(same) copyPairs++;
    enumRows.push({N:b.N,L:b.L,n:b.n,S:b.S,j:st.j,h:st.norm,pairBasisCompared:same!==null,
      lamLo:s.lamLo,maxRow:s.maxRow,maxCol:s.maxCol,front:st.front,next:st.next.length,layer:levels[st.j]});
    if(b.N<=4&&(b.L===4||b.L===6)) dumps.push({N:b.N,L:b.L,j:st.j,orbitsPerLayer:levels.map(l=>l.length),
      source:levels[st.j].map(p=>p.join(',')),dest:st.next.map(p=>p.join(',')),col:[...s.col],row:[...s.row]});
  }
  out({gate:'G-COPY',box:{N:b.N,L:b.L},steps:steps.length,pairBasisDepth:refDepth,orbits:levels.map(l=>l.length),orbitsOk,ms:Math.round(performance.now()-t0)});
}
const enumerable=enumRows.length, compared=enumRows.filter(r=>r.pairBasisCompared).length;
// Plant: pair weight |Q|/2 at N=3, L=12, j=0.
const plantStep=walk(2,6,Q,0.5,0).steps[0], realStep=walk(2,6,Q,1,0).steps[0];
const copyPlantConvicted=!Object.is(plantStep.norm,pairBasis(2,6,0,Q).norms[0]);
const refused=enumRows.filter(r=>!r.pairBasisCompared).map(r=>({N:r.N,L:r.L,j:r.j,reason:'pairBasis preflight refuses depth j (amendment 1)'}));
out({gate:'G-COPY',pairs:enumerable,comparedBitForBit:compared,equal:copyPairs,refusedByPairBasisPreflight:refused,failures:copyFail,
  green:copyFail.length===0&&compared===copyPairs&&compared===enumerable-refused.length,
  plant:{what:'pair-edge weight |Q|/2, N=3 L=12 j=0',plantH:plantStep.norm,copyH:realStep.norm,pairBasisH:pairBasis(2,6,0,Q).norms[0],convicted:copyPlantConvicted}});
const dumpAt=args.indexOf('--dump');
if(dumpAt>=0) { writeFileSync(args[dumpAt+1],JSON.stringify(dumps)); out({wrote:args[dumpAt+1],records:dumps.length}); }

// ---- G-ENUM: every candidate's hhat_j >= h_j - 1e-9 and >= lam_lo_j - 1e-9 on every (box, j) of 5.1,
// and R_hat >= every row sum, C_hat >= every column sum of the copy's links.
const tol=1e-9;
const cands={K1:(r)=>K1(r.n,r.S,r.j,r.layer),K2:(r)=>K2(r.n,r.S,r.j)};
const genum={};
for(const [name,f] of Object.entries(cands)) {
  let below=[],belowLam=[],sumFail=[],minGap=Infinity;
  for(const r of enumRows) {
    const c=f(r);
    // amendment 1: comparison (a) only where pairBasis gives h_j; (b) everywhere
    if(r.pairBasisCompared&&c.hhat<r.h-tol) below.push({N:r.N,L:r.L,j:r.j,hhat:c.hhat,h:r.h});
    if(c.hhat<r.lamLo-tol) belowLam.push({N:r.N,L:r.L,j:r.j,hhat:c.hhat,lamLo:r.lamLo});
    if(c.R<r.maxRow-tol||c.C<r.maxCol-tol) sumFail.push({N:r.N,L:r.L,j:r.j,R:c.R,maxRow:r.maxRow,C:c.C,maxCol:r.maxCol});
    if(r.pairBasisCompared) minGap=Math.min(minGap,c.hhat-r.h);
  }
  genum[name]={pairs:enumRows.length,comparedToH:enumRows.filter(r=>r.pairBasisCompared).length,belowH:below,belowLamLo:belowLam,sumsNotBounded:sumFail,minHhatMinusH:minGap};
  out({gate:'G-ENUM',candidate:name,...genum[name]});
}
// lam_lo <= h on every pair (a consistency of the copy; G-NORM (c) on its boxes).
const lamOverH=enumRows.filter(r=>r.lamLo>r.h+tol).map(r=>({N:r.N,L:r.L,j:r.j,lamLo:r.lamLo,h:r.h}));
out({check:'lam_lo <= h + 1e-9 on every pair',violations:lamOverH});
// Fixed planted under-bounds at N=3, L=12, j=0, where layer 0 is one orbit and h_0 is exact.
const h0=enumRows.find(r=>r.N===3&&r.L===12&&r.j===0).h;
const plants={P1:0.090512,P2:0.128003,P4:0.116989};
const plantRows=Object.entries(plants).map(([id,v])=>({id,value:v,h0,convicted:v<h0-tol}));
out({gate:'G-ENUM',plants:plantRows,h0});
// Candidate-formula variants (reported, not gated): n set to 1, pair term removed, times 1/2.
for(const name of ['K1','K2']) {
  const rows=[];
  for(const [vname,variant] of [['n=1',{one:true}],['no pair term',{noPair:true}],['P3 half',{}]]) {
    let convicted=0,looseness=[];
    for(const r of enumRows) {
      let c=name==='K2'?K2(r.n,r.S,r.j,variant):K1(r.n,r.S,r.j,r.layer,variant);
      let h=vname==='P3 half'?c.hhat/2:c.hhat;
      const ref=r.j===0?r.h:r.lamLo;
      if(h<ref-tol) convicted++;
    }
    rows.push({variant:vname,convictedOn:convicted,of:enumRows.length});
  }
  out({gate:'G-ENUM',reportedNotGated:'candidate-formula plants',candidate:name,rows});
}
const enumPlantsOk=plantRows.every(p=>p.convicted);
out({gate:'G-ENUM',instrumentGreen:enumPlantsOk,note:'the gate fails as an instrument if any of P1, P2, P4 passes; the per-candidate comparisons above are what rule ENUM reads (not read here)'});

// ---- G-COST.
{
  const n=19,S=6,V=216;
  const k2=[];
  for(let d=0;d<=8;d++) { const c={terms:0,stored:0}; K2(n,S,d,{},c); k2.push(c.terms); }
  const k2ok=k2.every(t=>t===k2[0]);
  // K1 at every buildable d at n=19, S=6 (layer d listed by the copy under the guard).
  const {levels}=walk(n,S,Q,1,1);
  const k1=[];
  for(let d=0;d<levels.length;d++) {
    const c={emit:0,stored:0};
    K1(n,S,d,levels[d],{},c);
    const cc=Math.min(2*d,n)+1, bar=levels[d].length*(V-1)*cc*(cc+3)/2;
    k1.push({d,orbits:levels[d].length,emit:c.emit,bar,withinBar:c.emit<=bar,stored:c.stored});
  }
  const k1ok=k1.every(r=>r.withinBar&&r.stored===0);
  // Plant: an evaluator that calls the copy's nextLayer for hhat_1 at N=20, L=12.
  const plant={emit:0,stored:0};
  {
    const minus=minusOf(S), seen=new Set(['']);
    const l1=nextLayer([[]],seen,n,S,Q,minus).next;
    nextLayer(l1,seen,n,S,Q,minus,1,plant);
  }
  out({gate:'G-COST',K2termsPerD:k2,K2equal:k2ok,K2stored:0,K1:k1,K1ok:k1ok,
    plant:{what:'evaluator calling the copy nextLayer for hhat_1 at N=20 L=12',emit:plant.emit,destinationsStored:plant.stored,convicted:plant.stored>0},
    green:k2ok&&k1ok});
}
out({finished:new Date().toISOString()});
