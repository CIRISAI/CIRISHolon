// Reads the logs of the two read runs (read_runs.sh 1 and 2) of conformance/unify/A5_OMITTED_BOUND_STAKE.md (frozen
// d8136186) under amendments 1 (203a88c2) and 2 (ad4f6462), and prints, from the logged numbers alone, each gate's
// state, the quantities rules CLOSED, ENUM, LOOSE and DSTAR read, and the agreement of run 1 and run 2 (the stake's
// underived 1e-12 relative). It computes no physics: every number comes from the logs it names.
// Run from the repository root: node conformance/unify/a5_runs/read_answers.mjs
import {readFileSync} from 'node:fs';
const dir=new URL('./logs/',import.meta.url);
const out=x=>console.log(JSON.stringify(x));
const lines=f=>readFileSync(new URL(f,dir),'utf8').split('\n').filter(l=>l.startsWith('{')).map(l=>JSON.parse(l));
const lean=f=>readFileSync(new URL(f,dir),'utf8');

function runOf(k) {
  const g=lines(`run${k}_a5_gates.log`), n=lines(`run${k}_gnorm.log`), h=lines(`run${k}_a5_heldout.log`), p=lines(`run${k}_a4a_profile.log`);
  const G0text=lean(`run${k}_G0.log`);
  const sections=G0text.split('## ').slice(1);
  const ex=s=>Number((s.match(/exit=(\d+)/)||[])[1]);
  const names=['row_col_norm','dominate','product_mono','return_bound_mono','nine_from_one','first_trial_le'];
  const axiomsOk=names.every(nm=>sections[0].includes(`'CIRISHolon.A5OmittedBound.${nm}' depends on axioms: [propext, Classical.choice, Quot.sound]`));
  const G0={main:ex(sections[0]),twin:ex(sections[1]),plant:ex(sections[2]),axiomsOk,
    plantAt:/RowColHalved\.lean:16:60: error: unsolved goals/.test(sections[2])};
  G0.green=G0.main===0&&G0.axiomsOk&&G0.twin===0; G0.plantConvicted=G0.plant!==0&&G0.plantAt;
  const find=(arr,pred)=>arr.find(pred);
  const copy=find(g,x=>x.gate==='G-COPY'&&'pairs' in x);
  const enumC=Object.fromEntries(g.filter(x=>x.gate==='G-ENUM'&&x.candidate&&!x.reportedNotGated).map(x=>[x.candidate,x]));
  const enumP=find(g,x=>x.gate==='G-ENUM'&&x.plants);
  const cost=find(g,x=>x.gate==='G-COST');
  const set19=find(g,x=>x.gate==='G-SET19');
  const gnorm=find(n,x=>x.gate==='G-NORM'&&x.plant);
  const held=find(h,x=>x.gate==='G-HELD');
  const joint=find(h,x=>x.gate==='G-JOINT');
  const kplant=find(h,x=>x.columnKPlant)?.columnKPlant;
  const colK=h.filter(x=>x.columnK);
  const repro=find(p,x=>x.gate==='G-REPRO'&&'numbers' in x);
  const copyA4a=find(p,x=>x.gate==='G-COPY-A4A');
  const gates={
    G0:{green:G0.green,plant:G0.plantConvicted},
    'G-REPRO':{green:repro.green,plant:repro.plant.convicted},
    'G-COPY':{green:copy.green,plant:copy.plant.convicted},
    'G-COPY-A4A':{green:copyA4a.green,plant:null},
    'G-NORM':{green:gnorm.green,plant:gnorm.plant.convicted},
    'G-ENUM':{green:enumP.plants.every(x=>x.convicted),plant:enumP.plants.every(x=>x.convicted)},
    'G-SET19':{green:set19.green,plant:set19.plants.every(x=>x.convicted)},
    'G-HELD':{green:held.green,plant:held.plant.convicted},
    'G-COST':{green:cost.green,plant:cost.plant.convicted},
    'G-JOINT':{green:joint.green,plant:joint.plant.convicted},
  };
  const records=h.filter(x=>x.record).map(x=>x.record);
  const dstar=p.filter(x=>x.rule==='DSTAR');
  const rows=p.filter(x=>'d' in x&&'c' in x&&!x.report);
  return {G0,gates,copy,enumC,enumP,cost,set19,gnorm,held,joint,kplant,colK,records,dstar,rows,repro,copyA4a};
}
const r1=runOf(1), r2=runOf(2);

// ---- gates, both runs
for(const [k,r] of [[1,r1],[2,r2]]) out({run:k,gates:r.gates,allGreen:Object.values(r.gates).every(x=>x.green),
  everyPlantConvicted:Object.values(r.gates).filter(x=>x.plant!==null).every(x=>x.plant)});

// ---- LEAN (stake rule LEAN): both runs
for(const [k,r] of [[1,r1],[2,r2]]) out({run:k,rule:'LEAN',exit:r.G0.main,sixNamesOnStandardAxioms:r.G0.axiomsOk});

// ---- CLOSED: derived in COUNTS.md (K1, K2; K3 not derived) and passing G-NORM (b), G-ENUM, G-HELD, G-COST and
// G-SET19 (amendment 2 item 2), each gate's plant convicted.
function closedOf(r) {
  const pass={};
  for(const c of ['K1','K2']) {
    const e=r.enumC[c], s=r.set19.candidates.find(x=>x.candidate===c);
    const costOk=c==='K2'?r.cost.K2equal&&r.cost.K2stored===0:r.cost.K1ok;
    pass[c]={GNORMb:r.gnorm.b[c],GENUM:e.belowH.length===0&&e.belowLamLo.length===0&&e.sumsNotBounded.length===0,
      GHELD:r.held.green,GCOST:costOk,GSET19:s.passes};
    pass[c].passes=Object.values(pass[c]).every(Boolean);
  }
  return pass;
}
const c1=closedOf(r1), c2=closedOf(r2);
out({rule:'CLOSED',run1:c1,run2:c2,K3:'not derived (COUNTS.md)'});

// ---- ENUM on K2 (the candidate CLOSED admits when K2 passes)
for(const [k,r] of [[1,r1],[2,r2]]) { const e=r.enumC.K2; out({run:k,rule:'ENUM',candidate:'K2',pairs:e.pairs,comparedToH:e.comparedToH,
  belowLamLo:e.belowLamLo.length,belowH:e.belowH.length,minHhatMinusH:e.minHhatMinusH}); }

// ---- LOOSE: column E (as run) count, max, median, min ratio for components and joint; column K per amendment 2
function stat(xs) {
  const inf=xs.filter(x=>x.informative), rt=inf.map(x=>x.bound/x.delta).sort((a,b)=>a-b);
  const med=rt.length%2?rt[(rt.length-1)/2]:(rt[rt.length/2-1]+rt[rt.length/2])/2;
  return {informative:inf.length,violations:inf.filter(x=>x.bound<x.delta-1e-9).length,max:rt.at(-1),median:med,min:rt[0]};
}
for(const [k,r] of [[1,r1],[2,r2]]) {
  const boxes=[...new Set(r.records.map(x=>`${x.N}/${x.L}`))];
  out({run:k,rule:'LOOSE',column:'E',boxesAdmitted:boxes,records:r.records.length,
    components:stat(r.records.flatMap(x=>x.components)),joint:stat(r.records.flatMap(x=>x.joint)),
    columnKPlant:r.kplant.map(x=>({box:x.box,read:x.columnKReadOnThisBox})),columnK:r.colK.map(x=>({cand:x.columnK,boxesRead:x.boxesRead,atCap:x.atCap}))});
}

// ---- DSTAR per L
for(const [k,r] of [[1,r1],[2,r2]]) for(const d of r.dstar) {
  const rowsL=r.rows.filter(x=>x.L===d.L);
  const below19=rowsL.filter(x=>x.d<19);
  const minR2=Math.min(...below19.map(x=>x.r2));
  out({run:k,rule:'DSTAR',L:d.L,N:d.N,dstar:d.dstar,depthsRun:rowsL.length,anyBelow19Meets:below19.some(x=>x.meets),
    smallestR2Below19:minR2,atDepth:below19.find(x=>x.r2===minR2).d,r2AtD19:rowsL.find(x=>x.d===19)?.r2,
    sources:[...new Set(rowsL.flatMap(x=>Object.values(x.sources).flat()))]});
}

// ---- run 1 against run 2: bounds to 1e-12 relative (stake section 10)
const rel=(a,b)=>a===b?0:Math.abs(a-b)/Math.max(Math.abs(a),Math.abs(b));
let worst={rel:0};
const cmp=(what,a,b)=>{ const x=rel(a,b); if(x>worst.rel) worst={rel:x,what,run1:a,run2:b}; };
for(const x of r1.rows) { const y=r2.rows.find(z=>z.L===x.L&&z.d===x.d); cmp(`profile c L=${x.L} d=${x.d}`,x.c,y.c); }
for(const x of r1.records) { const y=r2.records.find(z=>z.N===x.N&&z.L===x.L&&z.depth===x.depth);
  cmp(`held-out c N=${x.N} L=${x.L} d=${x.depth}`,x.c,y.c);
  x.components.forEach((u,j)=>cmp(`held-out delta N=${x.N} L=${x.L} d=${x.depth} comp ${j}`,u.delta,y.components[j].delta)); }
for(const c of ['K1','K2']) {
  cmp(`G-ENUM min hhat-h ${c}`,r1.enumC[c].minHhatMinusH,r2.enumC[c].minHhatMinusH);
  r1.set19.candidates.find(x=>x.candidate===c).cases.forEach((u,i)=>{ const v=r2.set19.candidates.find(x=>x.candidate===c).cases[i];
    cmp(`G-SET19 ${c} j=${u.j} hhat`,u.hhat,v.hhat); cmp(`G-SET19 ${c} j=${u.j} C`,u.C,v.C); });
}
out({agreement:'run 1 against run 2, largest relative difference over profile c, held-out c and deltas, G-ENUM gaps, G-SET19 hhat and C',
  ...worst,within1e12:worst.rel<=1e-12});
