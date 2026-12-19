// Gate G-NORM of conformance/unify/A5_OMITTED_BOUND_STAKE.md (frozen d8136186), section 8, with its plant, read
// from the second instrument labelled_norm.mjs (written separately, commit 5e331cdf; not edited here).
// Run from the repository root, after a5_gates.mjs --dump <dump>:
//   node conformance/unify/a5_runs/a5_gnorm.mjs <dump>
// (a) labelled_norm.mjs --compare <dump>: per-orbit row and column sums equal G-COPY's to 1e-9 and orbit counts
//     per layer equal, on N <= 4, L in {4, 6} (every line GREEN).
// (b) each candidate's R_hat_j, C_hat_j at least the largest of the second instrument's row and column sums.
// (c) the second instrument's lam_lo_j <= h_j + 1e-9, h_j = pairBasis(n, S, j).norms[j].
// Plant: labelled_norm.mjs --plant --compare <dump> (one destination orbit removed at N=3 L=6 j=1); the gate
// fails if check (a) still passes at N = 3, L = 6, j = 1.
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {pairBasis} from '../../../engine/kernel/pair_depth.mjs';
import {Q,K1,K2} from './a5_counts.mjs';

const out=x=>console.log(JSON.stringify(x));
const dump=process.argv[2];
if(!dump) throw new Error('usage: a5_gnorm.mjs <dump from a5_gates.mjs --dump>');
const second=fileURLToPath(new URL('./labelled_norm.mjs',import.meta.url));
const tol=1e-9;
out({gate:'G-NORM',instrument:'a5_gnorm.mjs',second:'labelled_norm.mjs',started:new Date().toISOString(),node:process.version,dump});

function runSecond(extra) {
  try { return {code:0,text:execFileSync(process.execPath,[second,...extra],{encoding:'utf8',maxBuffer:1<<28})}; }
  catch(e) { if(typeof e.status==='number'&&e.stdout!==undefined) return {code:e.status,text:e.stdout}; throw e; }
}
const lineRe=/^(GREEN|RED  ) N=(\d+) L=(\d+) j=(\d+)(.*)$/;
const parseCompare=text=>text.trim().split('\n').map(l=>{ const m=l.match(lineRe); if(!m) throw new Error('unparsed line: '+l);
  return {green:m[1]==='GREEN',N:+m[2],L:+m[3],j:+m[4],why:m[5].trim()}; });

// (a)
const a=runSecond(['--compare',dump]), aLines=parseCompare(a.text);
for(const l of aLines) out({check:'a',...l});
const aGreen=a.code===0&&aLines.length===12&&aLines.every(l=>l.green);
out({check:'a',lines:aLines.length,green:aLines.filter(l=>l.green).length,exit:a.code,pass:aGreen});

// the second instrument's own records
const recs=runSecond([]).text.trim().split('\n').map(s=>JSON.parse(s));
const parse=name=>name===''?[]:name.split(',').map(Number);
// (b) and (c)
const cands={K1:(r)=>K1(r.N-1,r.L/2,r.j,r.source.map(parse)),K2:(r)=>K2(r.N-1,r.L/2,r.j)};
const bRows={};
for(const [name,f] of Object.entries(cands)) {
  const fails=[], rows=[];
  for(const r of recs) {
    const c=f(r), maxRow=Math.max(...r.row), maxCol=Math.max(...r.col);
    const ok=c.R>=maxRow-tol&&c.C>=maxCol-tol;
    rows.push({N:r.N,L:r.L,j:r.j,R:c.R,maxRow,C:c.C,maxCol,ok});
    if(!ok) fails.push({N:r.N,L:r.L,j:r.j});
  }
  bRows[name]={records:recs.length,fails,pass:fails.length===0&&recs.length===12};
  out({check:'b',candidate:name,rows,...bRows[name]});
}
const cRows=[];
for(const r of recs) {
  let h=null, err=null;
  try { const nm=pairBasis(r.N-1,r.L/2,r.j,Q).norms; h=r.j<nm.length?nm[r.j]:null; } catch(e) { if(!(e instanceof RangeError)) throw e; err=e.message; }
  cRows.push({N:r.N,L:r.L,j:r.j,lamLo:r.lam_lo_j,collatzHi:r.collatz_hi_j,h,pairBasisError:err,ok:h!==null&&r.lam_lo_j<=h+tol});
}
const cPass=cRows.length===12&&cRows.every(x=>x.ok);
out({check:'c',rows:cRows,compared:cRows.filter(x=>x.h!==null).length,pass:cPass});

// plant
const p=runSecond(['--plant','--compare',dump]), pLines=parseCompare(p.text);
const at=pLines.find(l=>l.N===3&&l.L===6&&l.j===1);
for(const l of pLines) out({check:'plant',...l});
const convicted=!!at&&!at.green;
out({gate:'G-NORM',plant:{what:'labelled_norm.mjs --plant: one destination orbit removed at N=3 L=6 j=1',lineAtN3L6j1:at,
  otherLinesGreen:pLines.filter(l=>l!==at&&l.green).length,convicted},
  a:aGreen,c:cPass,b:Object.fromEntries(Object.entries(bRows).map(([k,v])=>[k,v.pass])),
  green:aGreen&&cPass&&convicted,
  note:'green/red reads (a), (c) and the plant; (b) is per candidate (a candidate failing (b) fails G-NORM as a named gate, which CLOSED reads; not read here)'});
out({finished:new Date().toISOString()});
