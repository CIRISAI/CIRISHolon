// The walls' test. A piece a molecule of the inner 150 waters of the middle half (by the oxygens' heights), less a molecule of the outer 150.
// Bar, written before the run: for W15's pairs the difference at 1.0119 g/cm3 and its slope in ln rho are each zero within 2 of their errors.
// Planted fault: the 150 waters at the walls in the outer window's stead; the difference is then over 5 errors from zero.
//   node walls.mjs          hears W15's pairs on every kept frame (heard/walls.jsonl) and reads the test; the arms' own lines come from hear_arms.mjs
import { readFileSync } from 'node:fs';
import * as L from './lib.mjs';
import { readPieces, pm, RHO0 } from './read.mjs';
const rule = JSON.parse(readFileSync(`${L.HERE}w15rule.json`, 'utf8')).rule, NAME = "walls' test: W15's pairs, the inner 150 less the outer 150", FAULT = "walls' test, the planted fault: W15's pairs, the inner 150 less the 150 at the walls";
const t0 = L.cpu(); L.begin('walls'); let n = 0;
for (const b of L.boxes()) L.framesOf(b).forEach((f, q) => {
  const N = f.r.length / 9, rank = Array.from({ length: N }, (_, i) => i).sort((a, c) => f.r[(9 * a) + 2] - f.r[(9 * c) + 2]), e = N / 8;
  const win = { inner: rank.slice(3 * e, 5 * e), outer: [...rank.slice(2 * e, 3 * e), ...rank.slice(5 * e, 6 * e)], edge: [...rank.slice(0, e), ...rank.slice(7 * e)] }, u = {};
  for (const [w, list] of Object.entries(win)) {
    let t = 0;
    for (const i of list) { const A = L.bodyOf(f, i); for (const { j, d, r } of L.nearOf(f, i, 9.0)) { const Bw = L.bodyOf(f, j); for (const k of [1, 2]) t += rule[0] * (Math.exp(-3 * (Math.hypot(d[0] + Bw[k][0], d[1] + Bw[k][1], d[2] + Bw[k][2]) - 2)) + Math.exp(-3 * (Math.hypot(A[k][0] - d[0], A[k][1] - d[1], A[k][2] - d[2]) - 2))); t += rule[1] * Math.exp(-3 * (r - 3)); } }
    u[w] = (0.5 * t) / list.length;
  }
  L.hear('walls', { box: b.name, q, mid: 150, u: { [NAME]: u.inner - u.outer, [FAULT]: u.inner - u.edge, "W15's pairs, the inner 150": u.inner } }); n++;
});
const { out } = readPieces([L.heardFile('walls')]), a = out[NAME], f = out[FAULT], z = (x, e) => Math.abs(x / e);
const pass = z(a.u, a.eu) < 2 && z(a.slope, a.eslope) < 2, caught = z(f.u, f.eu) > 5;
console.log(`${n} frames, ${(L.cpu() - t0).toFixed(0)} s of a processor`);
console.log(`${pass ? 'ok  ' : 'MISS'} the walls' test, W15's pairs: the inner 150 less the outer 150 at ${RHO0} g/cm3 ${pm(a.u, a.eu, 4)} kJ/mol (${z(a.u, a.eu).toFixed(1)} errors); its slope ${pm(a.slope, a.eslope, 3)} kJ/mol a ln rho (${z(a.slope, a.eslope).toFixed(1)} errors), ${pm(a.push / 2, a.epush / 2, 2)} MPa on the middle half's push kept`);
console.log(`     by set: ${a.sets.map((s) => `${s.set} ${pm(s.u, s.eu, 4)}`).join(', ')} kJ/mol`);
console.log(`${caught ? 'ok  ' : 'MISS'} the planted fault (the 150 at the walls for the outer 150): ${pm(f.u, f.eu, 4)} kJ/mol (${z(f.u, f.eu).toFixed(1)} errors)${caught ? ', caught' : ', NOT caught'}`);
