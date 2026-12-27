// the law inside a hold on the place and the turning: a walk at KELVIN, with the pairs' sum and the rest beside it
//   node t4.mjs ICE.json N KELVIN STEPS THETA_DEG [HOLD_A]
import { readFileSync } from 'node:fs';
import * as T from './lib.mjs';
import * as C from './core.mjs';
const [F, N_, K_, S_, TH_, H_ = '1.0'] = process.argv.slice(2), n = Number(N_), kT = C.GAS * Number(K_), STEPS = Number(S_), cosT = Math.cos(Number(TH_) * Math.PI / 180), HOLD = Number(H_);
const ice = JSON.parse(readFileSync(F, 'utf8')), mod = T.moduleOf(), m = T.lone(mod), e = T.cluster(m, n + 1), r = new Float64Array(9 * (n + 1));
ice.waters.slice(0, n + 1).forEach((w, j) => r.set(w, 9 * j));
const m2 = T.lone(mod), e2 = T.cluster(m2, 2), r2 = new Float64Array(18);
const pairsOf = (r) => { let p = 0, hi = -1e9; r2.set(r.subarray(0, 9), 0); for (let j = 1; j <= n; j++) { r2.set(r.subarray(9 * j, 9 * j + 9), 9); const x = e2(r2); p += x; if (x > hi) hi = x; } return [p, hi]; };
const { c: c0, a: a0 } = T.rigidOf(m.body, ice.waters[0]), rnd = C.draws(11);
// the angle of the turn from a0 to a: cos = (trace - 1) / 2
const cosOf = (a) => (a[0] * a0[0] + a[1] * a0[1] + a[2] * a0[2] + a[3] * a0[3] + a[4] * a0[4] + a[5] * a0[5] + a[6] * a0[6] + a[7] * a0[7] + a[8] * a0[8] - 1) / 2;
let c = c0.slice(), a = a0.slice(), v = e(r); const v0 = v, [p0] = pairsOf(r), rest0 = v0 - p0; let low = v, took = 0, lowRest = 0, hiPair = -1e9, sumE = 0, cnt = 0, maxAng = 0, hist = new Array(12).fill(0), restAt = [];
for (let s = 0; s < STEPS; s++) {
  const cn = c.map((x) => x + 0.07 * (2 * rnd.u() - 1)); if (Math.hypot(...cn.map((x, k) => x - c0[k])) > HOLD) continue;
  const an = C.spun(a, [0, 1, 2].map(() => 0.09 * (2 * rnd.u() - 1))); if (cosOf(an) < cosT) continue;
  T.put(m.body, cn, an, r, 0); const vn = e(r);
  if (vn <= v || rnd.u() < Math.exp(-(vn - v) / kT)) { c = cn; a = an; v = vn; took++; }
  if (s % 20 === 0) { T.put(m.body, c, a, r, 0); const [p, hi] = pairsOf(r), rest = v - p - rest0; if (rest < lowRest) lowRest = rest; if (hi > hiPair) hiPair = hi; if (v < low) low = v; sumE += v; cnt++; const ang = Math.acos(Math.min(1, cosOf(a))) * 180 / Math.PI; if (ang > maxAng) maxAng = ang; hist[Math.min(11, Math.floor(ang / 10))]++; restAt.push([rest, p - p0, v - v0, ang, hi]); }
}
restAt.sort((x, y) => x[0] - y[0]);
console.log(`n ${n}, ${K_} K, hold ${HOLD} A and ${TH_} deg: start ${v0.toFixed(2)} (pairs with 0 ${p0.toFixed(2)}), took ${(took / STEPS).toFixed(2)}, mean ${(sumE / cnt).toFixed(2)}, lowest ${low.toFixed(2)}, the rest past the pairs fell at most ${lowRest.toFixed(1)} under the start's, the highest pair ${hiPair.toFixed(1)}; turn's angle by tens: ${hist.join(' ')}`);
console.log('  the five places where the rest is lowest [rest, pairs, law, each less the start; angle; highest pair]:', restAt.slice(0, 5).map((x) => x.map((y) => y.toFixed(1)).join(' ')).join(' | '));
restAt.sort((x, y) => y[4] - x[4]);
console.log('  the five places where a pair is highest [rest, pairs, law; angle; highest pair]:', restAt.slice(0, 5).map((x) => x.map((y) => y.toFixed(1)).join(' ')).join(' | '));
restAt.sort((x, y) => y[3] - x[3]);
console.log('  the five places most turned:', restAt.slice(0, 5).map((x) => x.map((y) => y.toFixed(1)).join(' ')).join(' | '));
