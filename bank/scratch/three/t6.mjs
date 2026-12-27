// does the pass remember, and does the body keep its shape? A walk at KELVIN on the frame's cluster; at marks the
// place is read again by a fresh instance, and the body's three lines are measured.
//   node t6.mjs ICE.json N KELVIN STEPS [HOLD_A] [SEED]
import { readFileSync } from 'node:fs';
import * as T from './lib.mjs';
import * as C from './core.mjs';
const [F, N_, K_, S_, H_ = '1.0', SEED = '11'] = process.argv.slice(2), n = Number(N_), kT = C.GAS * Number(K_), STEPS = Number(S_), HOLD = Number(H_);
const ice = JSON.parse(readFileSync(F, 'utf8')), mod = T.moduleOf(), m = T.lone(mod), e = T.cluster(m, n + 1), r = new Float64Array(9 * (n + 1));
ice.waters.slice(0, n + 1).forEach((w, j) => r.set(w, 9 * j));
const fresh = (r) => { const mm = T.lone(mod), ee = T.cluster(mm, n + 1); return ee(r); };
const { c: c0, a: a0 } = T.rigidOf(m.body, ice.waters[0]), rnd = C.draws(Number(SEED));
const asLaid = e(r); T.put(m.body, c0, a0, r, 0); const v0 = e(r);
console.log(`n ${n}: the frame's cluster as laid ${asLaid.toFixed(3)}, with the middle water made the law's body ${v0.toFixed(3)} kJ/mol; fresh ${fresh(r).toFixed(3)}`);
const cosOf = (a) => (a[0] * a0[0] + a[1] * a0[1] + a[2] * a0[2] + a[3] * a0[3] + a[4] * a0[4] + a[5] * a0[5] + a[6] * a0[6] + a[7] * a0[7] + a[8] * a0[8] - 1) / 2;
const line = (i, j) => Math.hypot(r[3 * i] - r[3 * j], r[3 * i + 1] - r[3 * j + 1], r[3 * i + 2] - r[3 * j + 2]);
let c = c0.slice(), a = a0.slice(), v = v0, took = 0, sum = 0, cnt = 0, low = v0, hi = v0, worst = 0, maxAng = 0, maxOff = 0;
const hist = new Array(18).fill(0);
for (let s = 0; s < STEPS; s++) {
  const cn = c.map((x) => x + 0.07 * (2 * rnd.u() - 1));
  if (Math.hypot(...cn.map((x, k) => x - c0[k])) <= HOLD) {
    const an = C.spun(a, [0, 1, 2].map(() => 0.09 * (2 * rnd.u() - 1)));
    T.put(m.body, cn, an, r, 0); const vn = e(r);
    if (vn <= v || rnd.u() < Math.exp(-(vn - v) / kT)) { c = cn; a = an; v = vn; took++; }
  }
  if (s % 10 === 0) { sum += v; cnt++; if (v < low) low = v; if (v > hi) hi = v; const ang = Math.acos(Math.max(-1, Math.min(1, cosOf(a)))) * 180 / Math.PI; hist[Math.min(17, Math.floor(ang / 10))]++; if (ang > maxAng) maxAng = ang; maxOff = Math.max(maxOff, Math.hypot(...c.map((x, k) => x - c0[k]))); }
  if (s % 5000 === 4999) { T.put(m.body, c, a, r, 0); const f = fresh(r), again = e(r); worst = Math.max(worst, Math.abs(f - v), Math.abs(again - v)); if (Math.abs(f - v) > 1e-6) console.log(`  step ${s}: the walk holds ${v.toFixed(6)}, a fresh instance reads ${f.toFixed(6)}, the same again ${again.toFixed(6)}; body's lines ${line(0, 1).toFixed(6)} ${line(0, 2).toFixed(6)} ${line(1, 2).toFixed(6)}`); }
  if (v < v0 - 300) { console.log(`  fell at step ${s}: ${v.toFixed(1)}`); break; }
}
T.put(m.body, c, a, r, 0);
console.log(`n ${n}, ${K_} K, hold ${HOLD} A, ${STEPS} steps: took ${(took / STEPS).toFixed(2)}, mean ${(sum / cnt - v0).toFixed(2)}, lowest ${(low - v0).toFixed(2)}, highest ${(hi - v0).toFixed(2)} from the start; widest turn ${maxAng.toFixed(0)} deg, farthest ${maxOff.toFixed(2)} A; the walk's energy against a fresh instance within ${worst.toExponential(1)}; body's lines ${line(0, 1).toFixed(6)} ${line(0, 2).toFixed(6)} ${line(1, 2).toFixed(6)}; turn's angle by tens ${hist.join(' ')}`);
