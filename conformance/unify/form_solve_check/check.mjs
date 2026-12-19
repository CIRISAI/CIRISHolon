// FORM-SOLVE-CHECK: per cell, the polished form's levels against the record's rows. usage: node check.mjs <record dir> <polished dir> <L> <tag>...
// prints per cell: the largest relative move of each level (by rank), levels not converged (residual over 2 b_P), the largest residual,
// the largest step count, and the keys and residuals of every level not converged.
import { readFileSync } from 'node:fs';
const dv = new DataView(new ArrayBuffer(8)); const fx = (w) => { dv.setBigUint64(0, BigInt('0x' + w)); return dv.getFloat64(0); };
const [REC, POL, LS, ...tags] = process.argv.slice(2); const L = Number(LS), BAR = 2 * (16 * L * 2 ** -52 + 2 * 216 * 2 ** -52 * 1e-3 * 30);
const rows = (p) => new Map(readFileSync(p, 'utf8').trim().split('\n').map((l) => { const w = l.split(' '); return [w[0], w]; }));
for (const t of tags) { const R = rows(`${REC}/${t}.flev`), P = rows(`${POL}/${t}.flev`); const mv = [0, 0, 0, 0, 0, 0]; let nc = 0, worst = 0, smax = 0; const bad = [];
  for (const [key, w] of P) { const r0 = R.get(key).slice(1, 7).map(fx), r1 = w.slice(1, 7).map(fx);
    for (let k = 0; k < 6; k++) { mv[k] = Math.max(mv[k], Math.abs(r1[k] - r0[k]) / Math.abs(r1[k])); const res = fx(w[50 + 15 * k + 12]), st = Number(w[50 + 15 * k + 13]); worst = Math.max(worst, res); smax = Math.max(smax, st); if (!(res <= BAR)) { nc++; bad.push(`${key}:${k + 1}:${res.toExponential(2)}`); } } }
  console.log(`cell L${L} ${t}: move by level ${mv.map((x) => x.toExponential(2)).join(' ')}; not converged ${nc} of ${6 * P.size}; largest residual ${worst.toExponential(2)}; most steps ${smax}${bad.length ? `; not converged: ${bad.join(' ')}` : ''}`); }
