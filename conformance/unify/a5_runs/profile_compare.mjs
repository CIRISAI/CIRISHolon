// G-SECOND's comparator (conformance/unify/A5_OMITTED_BOUND_AMEND3.md section 4). Compares two tables in the format
// of a5_runs/PROFILE_SPEC.md section 7.
//   node conformance/unify/a5_runs/profile_compare.mjs FIRST.jsonl SECOND.jsonl [--plant UNFIXED.jsonl]
// The gate: FIRST (a4a_profile.mjs --table) against SECOND (the blind program) must agree. The plant: UNFIXED
// (FIRST.unfixed.jsonl) against SECOND must disagree. Agreement: key sets equal, EXACT 57 rows, 1140 samples, 190 h
// lines; every base zero in both or nonzero in both; every nonzero base, h, c, omitted, tail within 1e-12 relative
// (the stake's run-to-run bar, section 7, underived); every meets and every h source equal.
import {readFileSync} from 'node:fs';
const args=process.argv.slice(2);
const plantFile=args.includes('--plant')?args[args.indexOf('--plant')+1]:null;
const [firstFile,secondFile]=args.filter((a,i)=>a!=='--plant'&&args[i-1]!=='--plant');
const REL=1e-12, EXACT={row:57,sample:1140,h:190};
function load(f) {
  const m={row:new Map(),sample:new Map(),h:new Map()}, other=[];
  for(const line of readFileSync(f,'utf8').split('\n')) {
    if(!line.trim()) continue;
    const x=JSON.parse(line);
    if(x.kind==='row') m.row.set(`${x.L}/${x.d}`,x);
    else if(x.kind==='sample') m.sample.set(`${x.L}/${x.d}/${x.n}`,x);
    else if(x.kind==='h') m.h.set(`${x.n}/${x.j}`,x);
    else if(x.kind!=='meta'&&x.kind!=='end') other.push(x.kind);
  }
  return {m,other};
}
const rel=(a,b)=>a===b?0:Math.abs(a-b)/Math.max(Math.abs(a),Math.abs(b));
function compare(fa,fb) {
  const A=load(fa), B=load(fb), faults=[];
  let maxRel=0, compared=0;
  if(A.other.length||B.other.length) faults.push({unknownKinds:[...A.other,...B.other].slice(0,5)});
  for(const kind of ['row','sample','h']) {
    const a=A.m[kind], b=B.m[kind];
    if(a.size!==EXACT[kind]||b.size!==EXACT[kind]) faults.push({kind,count:[a.size,b.size],exact:EXACT[kind]});
    for(const k of a.keys()) if(!b.has(k)) faults.push({kind,missingInSecond:k});
    for(const k of b.keys()) if(!a.has(k)) faults.push({kind,missingInFirst:k});
    for(const [k,x] of a) {
      const y=b.get(k); if(!y) continue;
      compared++;
      const num=(field)=>{
        const u=x[field], v=y[field];
        if(typeof u!=='number'||typeof v!=='number'||!Number.isFinite(u)||!Number.isFinite(v)) { faults.push({kind,key:k,field,first:u,second:v,why:'not a finite number'}); return; }
        if((u===0)!==(v===0)) { faults.push({kind,key:k,field,first:u,second:v,why:'zero in one only'}); return; }
        const r=rel(u,v); maxRel=Math.max(maxRel,r);
        if(r>REL) faults.push({kind,key:k,field,first:u,second:v,rel:r});
      };
      if(kind==='row') { for(const f of ['c','omitted','tail']) num(f); if(x.meets!==y.meets) faults.push({kind,key:k,field:'meets',first:x.meets,second:y.meets}); }
      if(kind==='sample') num('base');
      if(kind==='h') { num('h'); if(x.source!==y.source) faults.push({kind,key:k,field:'source',first:x.source,second:y.source}); }
    }
  }
  return {first:fa,second:fb,compared,maxRel,faultCount:faults.length,faults:faults.slice(0,12),agree:faults.length===0};
}
const gate=compare(firstFile,secondFile);
const out={gate:'G-SECOND',rel:REL,exact:EXACT,...gate,green:gate.agree};
if(plantFile) {
  const p=compare(plantFile,secondFile);
  out.plant={what:'the unfixed table (a4a_profile.mjs before amendment 3) against the second program',...p,convicted:!p.agree};
  out.green=gate.agree&&!p.agree;
}
console.log(JSON.stringify(out));
