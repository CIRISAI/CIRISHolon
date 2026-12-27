// B0b: the free ring's own widths. A free ring's turning about each of the body's three axes, and its place along a
// line, spread about the ring's mean by hbar²/(12 I kT) (1 - 1/P²) (and M for I) where the turnings are small enough to
// add. Read at a hot temperature for that reason. B0's rotor does not see the turning about the body's z; this does.
//   node ringwidth.mjs KELVIN P DRAWS SEED OUT.json [plant]
import { writeFileSync } from 'node:fs';
import * as C from './core.mjs';
const [T_, P_, N_, SEED_, OUT, PLANT = ''] = process.argv.slice(2), TK = Number(T_), P = Number(P_), N = Number(N_), kT = C.GAS * TK, rnd = C.draws(Number(SEED_));
const body = C.bodyOf({ x: 0.7612930263722678, zo: -0.06664149509903294, zh: 0.5288244443211291 }), pool = C.turnRings(P, kT, 1, body, rnd, { plant: PLANT || null, sweeps: 8 }), place = C.placeRings(P, kT, C.M, rnd), d = new Float64Array(3 * P);
const acc = [0, 0, 0, 0], per = Array.from({ length: 16 }, () => [0, 0, 0, 0, 0]); let worstSquare = 0, worstMean = 0;
for (let i = 0; i < N; i++) {
  const sh = pool.draw(), b = per[Math.floor(16 * i / N)], m = [0, 0, 0];
  for (let s = 0; s < P; s++) {
    const M = (k, j) => sh[9 * s + 3 * k + j], v = [(M(1, 2) - M(2, 1)) / 2, (M(2, 0) - M(0, 2)) / 2, (M(0, 1) - M(1, 0)) / 2], sn = Math.hypot(...v), cs = (M(0, 0) + M(1, 1) + M(2, 2) - 1) / 2, th = Math.atan2(sn, cs), f = sn > 1e-12 ? th / sn : 1;
    for (let k = 0; k < 3; k++) { const ph = v[k] * f; acc[k] += ph * ph; b[k] += ph * ph; m[k] += ph; }
    // each copy's axes square and right-handed
    for (let k = 0; k < 3; k++) for (let l = k; l < 3; l++) worstSquare = Math.max(worstSquare, Math.abs(M(k, 0) * M(l, 0) + M(k, 1) * M(l, 1) + M(k, 2) * M(l, 2) - (k === l ? 1 : 0)));
  }
  worstMean = Math.max(worstMean, ...m.map((x) => Math.abs(x) / P));
  place(d); let s2 = 0; for (let s = 0; s < 3 * P; s++) s2 += d[s] * d[s]; acc[3] += s2 / 3; b[3] += s2 / 3; b[4]++;
}
const want = [...body.I.map((I) => (C.HB * C.HB / (12 * I * kT)) * (1 - 1 / (P * P))), (100 * C.HB * C.HB / (12 * C.M * kT)) * (1 - 1 / (P * P))];
const ratio = acc.map((x, k) => x / (N * P) / want[k]), err = [0, 1, 2, 3].map((k) => { const r = per.map((b) => b[k] / (b[4] * P) / want[k]), mn = r.reduce((x, y) => x + y, 0) / 16; return Math.sqrt(r.reduce((x, y) => x + (y - mn) ** 2, 0) / (16 * 15)); });
const out = { T: TK, P, draws: N, plant: PLANT, want, ratio, err, worstSquare, worstMean, rate: pool.rate() };
writeFileSync(OUT, `${JSON.stringify(out)}\n`);
console.log(`${TK} K, ring of ${P}, ${N} rings${PLANT ? `, PLANT ${PLANT}` : ''}: width² over the free top's own, about x ${ratio[0].toFixed(4)} ± ${err[0].toFixed(4)}, y ${ratio[1].toFixed(4)} ± ${err[1].toFixed(4)}, z ${ratio[2].toFixed(4)} ± ${err[2].toFixed(4)}; place ${ratio[3].toFixed(4)} ± ${err[3].toFixed(4)}; axes square within ${worstSquare.toExponential(1)}; the ring's mean turning off its frame by at most ${worstMean.toExponential(1)} rad`);
