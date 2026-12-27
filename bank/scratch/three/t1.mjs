// how fast a free ring of turns forgets: its spread from a ring of equal copies, and its memory at rest
import * as T from './lib.mjs';
import * as C from './core.mjs';
const body = C.bodyOf({ x: 0.7612930263722678, zo: -0.06664149509903294, zh: 0.5288244443211291 }), kT = C.GAS * 240;
for (const P of [16, 32, 64]) {
  const rnd = C.draws(5), t0 = T.cpu(), pool = C.turnRings(P, kT, 1, body, rnd, { held: 1, sweeps: 0 }), r = pool.ring0;
  // the spread: 1 - z(0).z(P/2), and 1 - x.x
  const spread = () => { let s = 0; for (let i = 0; i < P / 2; i++) s += 2 - (r[9 * i + 6] * r[9 * (i + P / 2) + 6] + r[9 * i + 7] * r[9 * (i + P / 2) + 7] + r[9 * i + 8] * r[9 * (i + P / 2) + 8]) - (r[9 * i] * r[9 * (i + P / 2)] + r[9 * i + 1] * r[9 * (i + P / 2) + 1] + r[9 * i + 2] * r[9 * (i + P / 2) + 2]); return s / (P / 2); };
  const n = 40000, v = new Float64Array(n); for (let k = 0; k < n; k++) { pool.sweepOne(); v[k] = spread(); }
  const mean = v.reduce((a, b) => a + b, 0) / n, va = v.reduce((a, b) => a + (b - mean) ** 2, 0) / n, ac = (lag) => { let s = 0; for (let k = 0; k + lag < n; k++) s += (v[k] - mean) * (v[k + lag] - mean); return s / ((n - lag) * va); };
  console.log(`P ${P}: took ${pool.rate().toFixed(3)}, spread ${mean.toFixed(5)}, memory at 1, 2, 4, 8, 16, 32 sweeps: ${[1, 2, 4, 8, 16, 32].map((l) => ac(l).toFixed(3)).join(' ')}; ${((T.cpu() - t0) / (n + 30 * P) * 1e6).toFixed(1)} us a sweep`);
}
