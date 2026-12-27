// The moving water's rest among its n fixed neighbours (the rest nearest its place in the ice), its six springs there,
// and the count's word of those six alone (the word of a water that only rings about its rest). On trial.
//   node rest.mjs ICE.json OUT.json
import { readFileSync, writeFileSync } from 'node:fs';
import * as T from './lib.mjs';
import * as C from './core.mjs';
const [ICE, OUT] = process.argv.slice(2), ice = JSON.parse(readFileSync(ICE, 'utf8')), mod = T.moduleOf(), out = [];
for (const n of [1, 2, 3, 4]) {
  const law = T.among(mod, n + 1, ice.waters.slice(1, 1 + n)), body = C.bodyOf(law.m.body), { c: c0, a: a0 } = T.rigidOf(law.m.body, ice.waters[0]);
  let c = c0.slice(), a = a0.slice(); const g = new Float64Array(6), H = Array.from({ length: 6 }, () => new Float64Array(6)), one = [1, 1, 1, 1, 1, 1];
  let v = law.ev(c, a, g), rounds = 0;
  for (; rounds < 400; rounds++) {
    // a step down the slope, by the table where it holds, never longer than 0.05 A or rad
    C.tableOf((cc, aa, gg) => law.ev(cc, aa, gg), c, a, one, H); law.ev(c, a, g);
    // solve (H + mu) d = -g, mu raised until the step goes down
    let done = false;
    for (let mu = 0; mu < 1e7 && !done; mu = mu === 0 ? 1 : mu * 4) {
      const A = H.map((r, i) => Array.from(r, (x, j) => x + (i === j ? mu : 0))), b = Array.from(g, (x) => -x);
      for (let i = 0; i < 6; i++) { let p = i; for (let k = i + 1; k < 6; k++) if (Math.abs(A[k][i]) > Math.abs(A[p][i])) p = k; [A[i], A[p]] = [A[p], A[i]]; [b[i], b[p]] = [b[p], b[i]]; for (let k = i + 1; k < 6; k++) { const f = A[k][i] / A[i][i]; for (let j = i; j < 6; j++) A[k][j] -= f * A[i][j]; b[k] -= f * b[i]; } }
      const d = new Array(6); for (let i = 5; i >= 0; i--) { let s = b[i]; for (let j = i + 1; j < 6; j++) s -= A[i][j] * d[j]; d[i] = s / A[i][i]; }
      const big = Math.max(...d.map(Math.abs)); if (!(big < 0.05)) continue;
      const cn = c.map((x, k) => x + d[k]), an = C.spun(a, d.slice(3)), vn = law.ev(cn, an, null);
      if (vn < v - 1e-13 || big < 1e-9) { c = cn; a = an; v = Math.min(v, vn); done = true; }
    }
    law.ev(c, a, g);
    if (Math.max(...Array.from(g, Math.abs)) < 1e-7 || !done) break;
  }
  const l = C.springs(C.tableOf((cc, aa, gg) => law.ev(cc, aa, gg), c, a, body.u, H)), cm = l.map((x) => Math.sign(x) * Math.sqrt(Math.abs(x)) * 5.30884);
  // the same six by the pairs' tables alone, summed, at the same place; and each pair's own six
  const pr = T.among(mod, 2, [ice.waters[1]]), Hs = Array.from({ length: 6 }, () => new Float64Array(6)), each = [];
  for (let j = 1; j <= n; j++) { pr.set([ice.waters[j]]); const Hj = C.tableOf((cc, aa, gg) => pr.ev(cc, aa, gg), c, a, body.u); each.push(C.springs(Hj)); for (let p = 0; p < 6; p++) for (let q = 0; q < 6; q++) Hs[p][q] += Hj[p][q]; }
  const l2 = C.springs(Hs), cm2 = l2.map((x) => Math.sign(x) * Math.sqrt(Math.abs(x)) * 5.30884), wordOf = (list, K) => list.reduce((s, x) => s + C.GAS * K * C.weight(x, C.GAS * K), 0);
  const word = (K) => l.reduce((s, x) => s + C.GAS * K * C.weight(x, C.GAS * K), 0), en = (K) => l.reduce((s, x) => s + C.GAS * K * C.energyOf(x, C.GAS * K), 0);
  const row = { n, rest: v, at_ice: law.ev(c0, a0, null), moved: Math.hypot(...c.map((x, k) => x - c0[k])), turned_deg: Math.acos(Math.max(-1, Math.min(1, (a.reduce((s, x, k) => s + x * a0[k], 0) - 1) / 2))) * 180 / Math.PI, slope: Math.max(...Array.from(g, Math.abs)), rounds, springs_cm: cm, summed_springs_cm: cm2, summed_word240: wordOf(l2, 240), summed_word300: wordOf(l2, 300), pairs_word240: each.reduce((s, e) => s + wordOf(e, 240), 0), pairs_word300: each.reduce((s, e) => s + wordOf(e, 300), 0), word240: word(240), word300: word(300), energy240: en(240), energy300: en(300) };
  out.push(row);
  console.log(`n ${n}: at the rest, by the pairs' tables summed: springs ${cm2.map((x) => x.toFixed(0)).join(' ')} cm-1, word ${row.summed_word240.toFixed(3)} at 240 K and ${row.summed_word300.toFixed(3)} at 300 K; the sum of the pairs' own words ${row.pairs_word240.toFixed(3)} and ${row.pairs_word300.toFixed(3)} kJ/mol`);
  console.log(`n ${n}: rest ${v.toFixed(3)} kJ/mol (at the ice place ${row.at_ice.toFixed(3)}), ${row.moved.toFixed(3)} A and ${row.turned_deg.toFixed(1)} deg from the ice place, slope left ${row.slope.toExponential(1)}, ${rounds} rounds; springs ${cm.map((x) => x.toFixed(0)).join(' ')} cm-1; the word of a water that only rings there: ${row.word240.toFixed(3)} at 240 K, ${row.word300.toFixed(3)} at 300 K kJ/mol`);
}
writeFileSync(OUT, `${JSON.stringify(out)}\n`);
