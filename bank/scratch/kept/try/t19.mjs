// the heat of the long waves of travel beside the heat of all travel: a cell of 120 molecules of the published ice at
// 22.0 angstrom, 240 K. usage: node t19.mjs MODE(spread|plain) [tau fs] [ps] [kind]
import { readFileSync } from 'node:fs';
const K = '/tmp/claude-0/s/584917408965/scratchpad/wt/b_kept/engine/kernel/';
const [G, U, S, SU] = await Promise.all(['grow5s.mjs', 'grow5u.mjs', 'scripts5g.mjs', 'scripts5u.mjs'].map((f) => import(K + f)));
const mod = new WebAssembly.Module(readFileSync(K + 'kernel_s5g.wasm')), map = SU.readMaps(K + 'map5g.json');
const mode = process.argv[2] ?? 'spread', tau = Number(process.argv[3] ?? 5) / 1000, PS = Number(process.argv[4] ?? 30), kind = Number(process.argv[5] ?? 1);
const W = [0.000908, 0.02083, 0.00776, 0.01161], T = 240, L = 22.0, KB = 0.0083144626, ACCEL = 100.0;
const m = U.start(mod, 6, 0, map), { X } = m;
G.column(m, 1, L, G.rise(L));
const n = X.m_n();
S.need(X.o_beat(tau, 1, 1) === 0, 'o_beat', m);
X.m_set_bath(1, T, G.TAU); X.k_hold(1);
if (mode === 'spread') S.spread(m, { kind, seed: 77, widths: W, kelvin: T, hold: 0.25, every: 0, mode: 1 });
S.need(X.k_steps(Math.round(2 / tau)) === 0, 'k_steps', m);
const KS = [[1, 0], [0, 1], [1, 1], [1, -1], [2, 0], [0, 2], [2, 1], [1, 2], [2, 2], [3, 0], [0, 3], [4, 0], [0, 4], [6, 0], [0, 6], [8, 0], [0, 8]];
const sums = KS.map(() => 0); let all = 0, count = 0, turnAll = 0;
const every = Math.round(0.05 / tau), N = Math.round(PS / (every * tau));
for (let q = 0; q < N; q++) {
  S.need(X.k_steps(every) === 0, 'k_steps', m);
  const r = S.nine(m, S.R5), v = S.nine(m, S.V5);
  const c = new Float64Array(3 * n), V = new Float64Array(3 * n);
  for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) {
    c[3 * i + k] = (16 * r[9 * i + k] + r[9 * i + 3 + k] + r[9 * i + 6 + k]) / 18;
    V[3 * i + k] = (16 * v[9 * i + k] + v[9 * i + 3 + k] + v[9 * i + 6 + k]) / 18;
  }
  let s = 0; for (let i = 0; i < 3 * n; i++) s += V[i] * V[i];
  all += (18 * s) / (3 * n * KB * ACCEL);
  KS.forEach(([a, b], j) => {
    const re = [0, 0, 0], im = [0, 0, 0];
    for (let i = 0; i < n; i++) {
      const ph = (2 * Math.PI / L) * (a * c[3 * i] + b * c[3 * i + 1]), cs = Math.cos(ph), sn = Math.sin(ph);
      for (let k = 0; k < 3; k++) { re[k] += cs * V[3 * i + k]; im[k] += sn * V[3 * i + k]; }
    }
    sums[j] += (18 * (re[0] ** 2 + re[1] ** 2 + re[2] ** 2 + im[0] ** 2 + im[1] ** 2 + im[2] ** 2)) / (3 * n * KB * ACCEL);
  });
  count++;
}
const shell = (pick) => { const v = KS.map((k, j) => [k, sums[j] / count]).filter(([k]) => pick(Math.hypot(...k))).map(([, t]) => t); return v.reduce((a, b) => a + b, 0) / v.length; };
console.log(`${mode}, ${(1000 * tau).toFixed(1)} fs, ${PS} ps, ${n} molecules: travel's heat by all ${(all / count).toFixed(1)} K (m_temp ${X.m_temp().toFixed(1)}); by the waves of `
  + `1 to 1.5 turns a side ${shell((x) => x < 1.5).toFixed(0)} K, 2 to 3 ${shell((x) => x >= 1.5 && x < 3.5).toFixed(0)} K, 4 to 8 ${shell((x) => x >= 3.5).toFixed(0)} K`);
console.log(KS.map((k, j) => `${k.join(',')}:${(sums[j] / count).toFixed(0)}`).join('  '));
