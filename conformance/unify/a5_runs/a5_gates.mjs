// A5 gates G-COPY, G-ENUM, G-COST and G-SET19 (amendment 2, ad4f6462) of conformance/unify/A5_OMITTED_BOUND_STAKE.md (frozen d8136186),
// each with its planted fault. Run from the repository root: node conformance/unify/a5_runs/a5_gates.mjs
// Optional: --dump <file> writes G-COPY's per-orbit row and column sums on N <= 4, L in {4, 6}
// for gate G-NORM (the second instrument compares by equality).
// Optional: --reverse (run 2 of the stake): boxes in reverse order, the rows G-ENUM reads in reverse order, and
// each layer's orbits handed to K1 in reverse order. The copy's own link sums are not reversed (G-COPY compares
// them bit for bit with pairBasis, which sums in forward order).
// Count functions: conformance/unify/a5_runs/COUNTS.md (K1, K2; K3 not derived).
import {writeFileSync} from 'node:fs';
import {pairBasis,pairSizes} from '../../../engine/kernel/pair_depth.mjs';

const out=x=>console.log(JSON.stringify(x));

import {Q,nextLayer,walk,minusOf,sums,K1,K2} from './a5_counts.mjs';

const args=process.argv.slice(2);
const reverse=args.includes('--reverse');
const started=new Date().toISOString();
out({instrument:'a5_gates.mjs',started,node:process.version,stake:'conformance/unify/A5_OMITTED_BOUND_STAKE.md@d8136186',reverse});

// ---- G-COPY: the copy reproduces pairBasis norms bit for bit and pairSizes orbit counts on every box of 5.1.
const boxes=[];
for(let N=2;N<=7;N++) for(const S of [2,3,4,6]) boxes.push({N,L:2*S,n:N-1,S});
let copyPairs=0, copyFail=[], enumRows=[], dumps=[];
for(const b of (reverse?boxes.slice().reverse():boxes)) {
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
  // amendment 2 item 3: the compared count EXACT 54 and the one named pair exactly N=7 L=4 j=4.
  exact54:compared===54&&refused.length===1&&refused[0].N===7&&refused[0].L===4&&refused[0].j===4,
  green:copyFail.length===0&&compared===copyPairs&&compared===enumerable-refused.length
    &&compared===54&&refused.length===1&&refused[0].N===7&&refused[0].L===4&&refused[0].j===4,
  plant:{what:'pair-edge weight |Q|/2, N=3 L=12 j=0',plantH:plantStep.norm,copyH:realStep.norm,pairBasisH:pairBasis(2,6,0,Q).norms[0],convicted:copyPlantConvicted}});
const dumpAt=args.indexOf('--dump');
if(dumpAt>=0) { writeFileSync(args[dumpAt+1],JSON.stringify(dumps)); out({wrote:args[dumpAt+1],records:dumps.length}); }

// ---- G-ENUM: every candidate's hhat_j >= h_j - 1e-9 and >= lam_lo_j - 1e-9 on every (box, j) of 5.1,
// and R_hat >= every row sum, C_hat >= every column sum of the copy's links.
const tol=1e-9;
const cands={K1:(r)=>K1(r.n,r.S,r.j,reverse?r.layer.slice().reverse():r.layer),K2:(r)=>K2(r.n,r.S,r.j)};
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
// ---- G-SET19 (amendment 2 item 2): n = 19, S = 6 (V = 216), j = 0 and 1. The copy lists layers 0, 1, 2
// (equal to pairSizes(20, 12, 2) or red); h_0, h_1 bit for bit with pairBasis(19, 6, 1).norms or red;
// for each candidate (i) R >= max row - 1e-9, (ii) C >= max col - 1e-9, (iii) hhat >= h - 1e-9,
// (iv) hhat >= lam_lo - 1e-9. Plants PL1 (g with n set to 1, U_j unchanged) and PL2 (g without its
// pair term), each convicted when (i) or (ii) fails on at least one of the 2 cases, or the gate is red.
{
  const n=19,S=6;
  const {levels,steps}=walk(n,S,Q,1,1);
  const orbits=levels.map(l=>l.length), ps=pairSizes(20,12,2).map(s=>s.orbits);
  const orbitsOk=steps.length===2&&ps.length===orbits.length&&ps.every((v,i)=>v===orbits[i]);
  let refNorms=null, refErr=null;
  try { refNorms=pairBasis(n,S,1,Q).norms; } catch(e) { refErr=String(e.message); }
  const cases=steps.map(st=>{ const s=sums(st); return {j:st.j,h:st.norm,lamLo:s.lamLo,maxRow:s.maxRow,maxCol:s.maxCol,layer:levels[st.j],
    pairBasisH:refNorms&&st.j<refNorms.length?refNorms[st.j]:null}; });
  const normsOk=refNorms!==null&&cases.length===2&&cases.every(c=>c.pairBasisH!==null&&Object.is(c.h,c.pairBasisH));
  const check=(c,v)=>({i:v.R>=c.maxRow-tol,ii:v.C>=c.maxCol-tol,iii:v.hhat>=c.h-tol,iv:v.hhat>=c.lamLo-tol});
  const plantRows=[['PL1 lone pair (g with n set to 1)',{one:true}],['PL2 no pair term',{noPair:true}]].map(([what,variant])=>{
    const per=cases.map(c=>{ const v=K2(n,S,c.j,variant); const k=check(c,v); return {j:c.j,R:v.R,C:v.C,maxRow:c.maxRow,maxCol:c.maxCol,rowFails:!k.i,colFails:!k.ii}; });
    return {plant:what,cases:per,convicted:per.some(x=>x.rowFails||x.colFails)};
  });
  const candRows=[['K1',c=>K1(n,S,c.j,c.layer)],['K2',c=>K2(n,S,c.j)]].map(([name,f])=>{
    const per=cases.map(c=>{ const v=f(c); return {j:c.j,R:v.R,C:v.C,hhat:v.hhat,...check(c,v)}; });
    return {candidate:name,cases:per,passes:per.every(x=>x.i&&x.ii&&x.iii&&x.iv)};
  });
  // Reported beside, not gated: K1's and K2's own variants (COUNTS.md section 4; for K1 they act on the row only).
  const beside=[];
  for(const [name,f] of [['K1',(c,v)=>K1(n,S,c.j,c.layer,v)],['K2',(c,v)=>K2(n,S,c.j,v)]])
    for(const [vname,variant] of [['n=1',{one:true}],['no pair term',{noPair:true}]])
      beside.push({candidate:name,variant:vname,cases:cases.map(c=>{ const v=f(c,variant); const k=check(c,v); return {j:c.j,R:v.R,C:v.C,...k}; })});
  const plantsOk=plantRows.every(p=>p.convicted);
  out({gate:'G-SET19',box:{n,S,V:216},orbits,pairSizes:ps,orbitsOk,pairBasisNorms:refNorms,pairBasisError:refErr,normsBitForBit:normsOk,
    cases:cases.map(({layer,...c})=>c),plants:plantRows,candidates:candRows,reportedNotGated:beside,
    green:orbitsOk&&normsOk&&plantsOk,
    note:'green/red reads orbit counts, the two bit-for-bit norms and the conviction of PL1 and PL2; a candidate failing (i)-(iv) fails G-SET19 as a named gate (CLOSED reads it; not read here)'});
}
out({finished:new Date().toISOString()});
