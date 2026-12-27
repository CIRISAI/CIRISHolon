// the turn of a side in other arithmetic: each molecule's sites are its middle's, carried by the width times three
// draws along the box and turned about its centre by the vector of three widths times three draws on its own axes:
// x along the two hydrogens, z from the oxygen to their middle, y = z cross x
import { readFileSync } from 'node:fs';
const K = '/tmp/claude-0/s/584917408965/scratchpad/wt/b_kept/engine/kernel/';
const [G, U, S, SU] = await Promise.all(['grow5s.mjs', 'grow5u.mjs', 'scripts5g.mjs', 'scripts5u.mjs'].map((f) => import(K + f)));
const mod = new WebAssembly.Module(readFileSync(K + 'kernel_s5g.wasm')), map = SU.readMaps(K + 'map5g.json');
const W = [0.000908, 0.02083, 0.00776, 0.01161], w = W.map(Math.sqrt);
const m = U.start(mod, 6, 0, map), { X } = m;
G.column(m, 1, 22.0, G.rise(22.0));
const n = X.m_n();
S.need(X.o_beat(0.005, 1, 1) === 0, 'o_beat', m);
X.m_set_bath(1, 240, G.TAU); X.k_hold(1);
S.spread(m, { kind: Number(process.argv[2] ?? 1), seed: 31, widths: W, kelvin: 240, hold: 1, every: 0, mode: 1 });
S.need(X.k_steps(7) === 0, 'k_steps', m);
const r = S.nine(m, S.R5), step = Number(X.m_steps()), MASS = [16, 1, 1];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a) => { const s = Math.hypot(...a); return a.map((x) => x / s); };
let worst = 0, worstSwap = 0;
for (const sg of [1, -1]) {
  S.need(X.g_side(sg, 1.0) === n, 'g_side', m);
  const side = S.region(m, S.SIDE, 9);
  for (let q = 0; q < n; q++) {
    const p = [0, 1, 2].map((a) => [0, 1, 2].map((k) => r[9 * q + 3 * a + k]));
    const c = [0, 1, 2].map((k) => (16 * p[0][k] + p[1][k] + p[2][k]) / 18);
    const ex = unit(p[1].map((v, k) => v - p[2][k])), ez = unit(p[1].map((v, k) => 0.5 * (v + p[2][k]) - p[0][k])), ey = cross(ez, ex);
    const d = Array.from({ length: 6 }, (_, j) => X.g_draw(step, q, j));
    for (const [tag, order] of [['own', [1, 2, 3]], ['swapped', [1, 3, 2]]]) {
      const u = [0, 1, 2].map((k) => sg * w[order[k]] * d[3 + k]);
      const al = [0, 1, 2].map((k) => ex[k] * u[0] + ey[k] * u[1] + ez[k] * u[2]), th = Math.hypot(...al), ax = al.map((x) => x / (th || 1));
      let miss = 0;
      for (let a = 0; a < 3; a++) {
        const v = p[a].map((x, k) => x - c[k]), cr = cross(ax, v), dot = ax[0] * v[0] + ax[1] * v[1] + ax[2] * v[2];
        const t = v.map((x, k) => x * Math.cos(th) + cr[k] * Math.sin(th) + ax[k] * dot * (1 - Math.cos(th)));
        for (let k = 0; k < 3; k++) miss = Math.max(miss, Math.abs(side[9 * q + 3 * a + k] - (c[k] + sg * w[0] * d[k] + t[k])));
      }
      if (tag === 'own') worst = Math.max(worst, miss); else worstSwap = Math.max(worstSwap, miss);
    }
  }
}
console.log(`step ${step}, ${n} molecules: a side's sites stand ${worst.toExponential(2)} angstrom from the turn in other arithmetic; with y and z's widths changed over ${worstSwap.toExponential(2)}`);
