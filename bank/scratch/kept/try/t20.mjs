// the shape of the heats: the fourth moment of each kind's velocity over three times its second moment's square,
// 1 for a Maxwell's; a cell of 120 molecules of the published ice at 22.0 angstrom, 240 K.
// usage: node t20.mjs MODE(spread|plain) [tau fs] [ps] [kind]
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
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a) => { const s = Math.hypot(...a); return a.map((x) => x / s); };
const m2 = [0, 0, 0, 0], m4 = [0, 0, 0, 0], cnt = [0, 0, 0, 0], MS = [16, 1, 1];
const every = Math.round(0.05 / tau), N = Math.round(PS / (every * tau));
// per molecule mean kinetic energies in time, to see whether some molecules stay hotter
const own = Array.from({ length: n }, () => [0, 0, 0, 0]);
for (let q = 0; q < N; q++) {
  S.need(X.k_steps(every) === 0, 'k_steps', m);
  const r = S.nine(m, S.R5), v = S.nine(m, S.V5);
  for (let i = 0; i < n; i++) {
    const p = [0, 1, 2].map((a) => [0, 1, 2].map((k) => r[9 * i + 3 * a + k])), u = [0, 1, 2].map((a) => [0, 1, 2].map((k) => v[9 * i + 3 * a + k]));
    const c = [0, 1, 2].map((k) => (16 * p[0][k] + p[1][k] + p[2][k]) / 18), V = [0, 1, 2].map((k) => (16 * u[0][k] + u[1][k] + u[2][k]) / 18);
    const ex = unit(p[1].map((x, k) => x - p[2][k])), ez = unit(p[1].map((x, k) => 0.5 * (x + p[2][k]) - p[0][k])), ey = cross(ez, ex);
    const Lv = [0, 0, 0], I = [0, 0, 0];
    for (let a = 0; a < 3; a++) {
      const d = p[a].map((x, k) => x - c[k]), w = u[a].map((x, k) => x - V[k]), t = cross(d, w);
      for (let k = 0; k < 3; k++) Lv[k] += MS[a] * t[k];
      [ex, ey, ez].forEach((e, k) => { const along = d[0] * e[0] + d[1] * e[1] + d[2] * e[2]; I[k] += MS[a] * (d[0] ** 2 + d[1] ** 2 + d[2] ** 2 - along ** 2); });
    }
    for (let k = 0; k < 3; k++) { m2[0] += V[k] ** 2; m4[0] += V[k] ** 4; cnt[0]++; own[i][0] += 18 * V[k] ** 2 / 3; }
    [ex, ey, ez].forEach((e, k) => { const om = (Lv[0] * e[0] + Lv[1] * e[1] + Lv[2] * e[2]) / I[k]; m2[1 + k] += om ** 2; m4[1 + k] += om ** 4; cnt[1 + k]++; own[i][1 + k] += I[k] * om ** 2; });
  }
}
const shape = m2.map((s, k) => (m4[k] / cnt[k]) / (3 * (s / cnt[k]) ** 2));
const spreadOf = (k) => { const t = own.map((o) => o[k] / (N * KB * ACCEL)), av = t.reduce((a, b) => a + b, 0) / n; return [av, Math.sqrt(t.reduce((a, b) => a + (b - av) ** 2, 0) / n)]; };
console.log(`${mode}, ${(1000 * tau).toFixed(1)} fs, ${PS} ps: the fourth moments over a Maxwell's: travel ${shape[0].toFixed(3)}, turnings ${shape.slice(1).map((x) => x.toFixed(3)).join(' ')} (${cnt[0]} and ${cnt[1]} readings)`);
console.log(`   the molecules' own mean heats: ${[0, 1, 2, 3].map((k) => { const [a, s] = spreadOf(k); return `${a.toFixed(1)} K, spread ${s.toFixed(1)}`; }).join('; ')}`);
