// III-rate per mode: the two zero classes of MOVING-READ-1's read-a at L = 12 on several arithmetics (dumps from arith.sh).
import fs from 'node:fs';
const zero = 100 * 3.543173e-15;
const load = (f) => fs.readFileSync(f, 'utf8').trim().split('\n').map((l) => l.split(' ').map(Number));
// arguments: the per-mode dumps of the platform libm, the libm crate, wasm32-wasip1 and the correctly rounded sine
const [fn, fs2, fw, fc] = process.argv.slice(2);
const sets = { native: load(fn), soft: load(fs2), wasm: load(fw), ...(fc ? { crsin: load(fc) } : {}) };
const L = 12, key = (r) => r.slice(0, 3).map((k) => Math.round(k * L / (2 * Math.PI))).join(',');
const fail = {};
for (const [name, d] of Object.entries(sets)) {
  let nf = 0, byAbs = 0, byDiff = 0, mx = 0, mxd = 0; const fk = new Set(); const vals = [];
  for (const r of d) {
    const o = [r[4], r[5]]; const a = Math.max(Math.abs(o[0]), Math.abs(o[1])); const df = Math.abs(o[0] - o[1]);
    vals.push(a); mx = Math.max(mx, a); mxd = Math.max(mxd, df);
    const f1 = a > zero, f2 = df > zero;
    if (f1 || f2) { nf++; fk.add(key(r)); } if (f1) byAbs++; if (f2 && !f1) byDiff++;
  }
  vals.sort((x, y) => x - y);
  const q = (p) => vals[Math.floor(p * (vals.length - 1))];
  fail[name] = fk;
  console.log(`${name}: modes ${d.length}, failing ${nf} (by |Gamma| ${byAbs}, by the pair's difference only ${byDiff}); max |Gamma_other| ${mx.toExponential(3)}, max pair diff ${mxd.toExponential(3)}; quantiles of max|Gamma_other|: median ${q(0.5).toExponential(2)}, 90% ${q(0.9).toExponential(2)}, 99% ${q(0.99).toExponential(2)}`);
  // signs: are the two zero classes near-equal and same sign (structure) or independent?
  let same = 0, ratio = []; for (const r of d) { if (Math.sign(r[4]) === Math.sign(r[5])) same++; ratio.push(r[4] / r[3]); }
  console.log(`   the two zero classes share a sign on ${same} of ${d.length} modes; Gamma_main range ${Math.min(...d.map(r=>r[3])).toExponential(7)}..${Math.max(...d.map(r=>r[3])).toExponential(7)}`);
}
const inter = (a, b) => [...a].filter((x) => b.has(x)).length;
console.log(`failing modes shared: native & soft ${inter(fail.native, fail.soft)}, native & wasm ${inter(fail.native, fail.wasm)}, soft & wasm ${inter(fail.soft, fail.wasm)}`);
// per-mode spread across arithmetics: |native - soft| of each zero-class rate
const n = sets.native, s = sets.soft, w = sets.wasm;
let sp = [], corr = 0;
for (let i = 0; i < n.length; i++) for (const c of [4, 5]) sp.push(Math.abs(n[i][c] - s[i][c]));
sp.sort((a, b) => a - b);
console.log(`|native - soft| per zero-class rate: median ${sp[sp.length >> 1].toExponential(2)}, max ${sp[sp.length - 1].toExponential(2)}`);
let spm = []; for (let i = 0; i < n.length; i++) spm.push(Math.abs(n[i][3] - s[i][3]) / n[i][3]); spm.sort((a,b)=>a-b);
console.log(`relative |native - soft| on Gamma_main: max ${spm[spm.length-1].toExponential(2)}`);
// mean of zero class rates (bias?) 
const mean = (d, c) => d.reduce((a, r) => a + r[c], 0) / d.length;
for (const [name, d] of Object.entries(sets)) console.log(`${name}: mean of class-1 rate ${mean(d,4).toExponential(2)}, class-2 ${mean(d,5).toExponential(2)}; rms ${Math.sqrt(d.reduce((a,r)=>a+r[4]*r[4],0)/d.length).toExponential(2)}`);
// failing modes on native: list by |k| pattern
const byK = {}; for (const k of fail.native) { const v = k.split(',').map(Number).map((x) => Math.min(x, 12 - x)).sort((a, b) => a - b).join(','); byK[v] = (byK[v] || 0) + 1; }
console.log('native failing modes by |n| class (sorted min(n,L-n)):', JSON.stringify(byK));
const allK = {}; for (const r of n) { const v = key(r).split(',').map(Number).map((x) => Math.min(x, 12 - x)).sort((a, b) => a - b).join(','); allK[v] = (allK[v] || 0) + 1; }
console.log('all modes by the same class:', JSON.stringify(allK));
