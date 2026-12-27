// the heat along the height of the slab: the published ice, CELLS cells of 120 at 22.0 angstrom, 240 K; the
// molecules in six layers by their height, each layer's heat of travel and of the turnings.
// usage: node t23.mjs MODE(spread|plain) [cells] [tau fs] [settle ps] [read ps]
import { readFileSync } from 'node:fs';
const K = '/tmp/claude-0/s/584917408965/scratchpad/wt/b_kept/engine/kernel/';
const [G, U, S, SU] = await Promise.all(['grow5s.mjs', 'grow5u.mjs', 'scripts5g.mjs', 'scripts5u.mjs'].map((f) => import(K + f)));
const mod = new WebAssembly.Module(readFileSync(K + 'kernel_s5g.wasm')), map = SU.readMaps(K + 'map5g.json');
const mode = process.argv[2] ?? 'spread', cells = Number(process.argv[3] ?? 3), tau = Number(process.argv[4] ?? 5) / 1000;
const settle = Number(process.argv[5] ?? 2), PS = Number(process.argv[6] ?? 4);
const W = [0.000908, 0.02083, 0.00776, 0.01161], T = 240, L = 22.0, KB = 0.0083144626, ACCEL = 100.0, LAYERS = 6;
const m = U.start(mod, 6, 0, map), { X } = m;
G.column(m, cells, L, G.rise(L));
const n = X.m_n();
const bathed = (t, time, { tau: step, m: beat, j }) => { S.need(X.o_beat(step, beat, j) === 0, 'o_beat', m); X.m_set_bath(1, t, G.TAU); X.k_hold(1); S.need(X.k_steps(beat * Math.max(1, Math.round(time / (beat * step)))) === 0, 'k_steps', m); };
bathed(T, 1.0, G.HOT);
S.need(X.o_beat(tau, 1, 1) === 0, 'o_beat', m);
X.m_set_bath(1, T, G.TAU); X.k_hold(1);
if (mode === 'spread') S.spread(m, { kind: 1, seed: 1001, widths: W, kelvin: T, hold: 1, every: 0, mode: 1 });
S.need(X.k_steps(Math.round(settle / tau)) === 0, 'k_steps', m);
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a) => { const s = Math.hypot(...a); return a.map((x) => x / s); };
const sums = Array.from({ length: LAYERS }, () => [0, 0, 0, 0, 0]), MS = [16, 1, 1];
const every = Math.round(0.05 / tau), N = Math.round(PS / (every * tau));
for (let q = 0; q < N; q++) {
  S.need(X.k_steps(every) === 0, 'k_steps', m);
  const r = S.nine(m, S.R5), v = S.nine(m, S.V5);
  const order = Array.from({ length: n }, (_, i) => i).sort((a, b) => r[9 * a + 2] - r[9 * b + 2]);
  order.forEach((i, rank) => {
    const lay = Math.min(LAYERS - 1, Math.floor((rank * LAYERS) / n));
    const p = [0, 1, 2].map((a) => [0, 1, 2].map((k) => r[9 * i + 3 * a + k])), u = [0, 1, 2].map((a) => [0, 1, 2].map((k) => v[9 * i + 3 * a + k]));
    const c = [0, 1, 2].map((k) => (16 * p[0][k] + p[1][k] + p[2][k]) / 18), V = [0, 1, 2].map((k) => (16 * u[0][k] + u[1][k] + u[2][k]) / 18);
    const ex = unit(p[1].map((x, k) => x - p[2][k])), ez = unit(p[1].map((x, k) => 0.5 * (x + p[2][k]) - p[0][k])), ey = cross(ez, ex);
    const Lv = [0, 0, 0], I = [0, 0, 0];
    for (let a = 0; a < 3; a++) {
      const d = p[a].map((x, k) => x - c[k]), w = u[a].map((x, k) => x - V[k]), t = cross(d, w);
      for (let k = 0; k < 3; k++) Lv[k] += MS[a] * t[k];
      [ex, ey, ez].forEach((e, k) => { const along = d[0] * e[0] + d[1] * e[1] + d[2] * e[2]; I[k] += MS[a] * (d[0] ** 2 + d[1] ** 2 + d[2] ** 2 - along ** 2); });
    }
    sums[lay][0] += 18 * (V[0] ** 2 + V[1] ** 2 + V[2] ** 2) / (3 * KB * ACCEL);
    [ex, ey, ez].forEach((e, k) => { const om = (Lv[0] * e[0] + Lv[1] * e[1] + Lv[2] * e[2]) / I[k]; sums[lay][1 + k] += I[k] * om ** 2 / (KB * ACCEL); });
    sums[lay][4] += 1;
  });
}
console.log(`${mode}, ${cells} cells (${n} molecules), ${(1000 * tau).toFixed(1)} fs, ${PS} ps past ${settle}: the layers' heats from the lowest, K`);
console.log('  travel   ', sums.map((s) => (s[0] / s[4]).toFixed(1)).join('  '));
for (let k = 0; k < 3; k++) console.log(`  turning ${'xyz'[k]}`, sums.map((s) => (s[1 + k] / s[4]).toFixed(1)).join('  '));
console.log('  all six  ', sums.map((s) => ((3 * s[0] + s[1] + s[2] + s[3]) / (6 * s[4])).toFixed(1)).join('  '));
