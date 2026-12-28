// The trial's rounds against the shipped module by bits (K = 0), against its two rounds (K = 2), against the gate's
// own double (scripts5u.mjs answerOf, its `rounds`), and the pushes against the slope of the potential.
import { readFileSync } from 'node:fs';
const T = '/tmp/claude-0/s/584917408965/scratchpad/wt/tip/engine/kernel', K0 = '/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/fourth/kernel';
const S = await import(`${T}/scripts5s.mjs`), G = await import(`${T}/scripts5g.mjs`), U = await import(`${T}/scripts5u.mjs`);
const WU5 = 0x68F0000, KJ = 2625.499639479163, B0 = 0.529177210903;
const d = JSON.parse(readFileSync(`${T}/s4s_runs/frames_liq300q.json`, 'utf8'));
const old = new WebAssembly.Module(readFileSync(`${T}/kernel_s5a.wasm`)), mod = new WebAssembly.Module(readFileSync(process.argv[2] ?? `${K0}/rounds.wasm`));
const words = (m, c) => { m.d.setInt32(WU5 + 256, c ? c.length - 1 : 0, true); (c ?? []).forEach((x, k) => m.d.setFloat64(WU5 + 264 + (8 * k), x, true)); };
const slab = (w, c, mask = 0, f = 0) => {
  const m = S.fresh(w), { X } = m; X.m_boot(); X.k_reset();
  if (X.s_law(7, mask, X.s_hash()) !== 0) throw new Error(`s_law ${X.s_reason()}`);
  m.d ??= new DataView(X.memory.buffer);
  G.column(m, d.n / 120, d.kelvin, { side: d.side, head: 60.0 });
  G.lay(m, S.R5, Float64Array.from(d.frames[f].r));
  if (c) words(m, c);
  G.need(X.o_beat(0.0025, 1, 1) === 0, 'o_beat', m);
  return m;
};
const most = (a, b) => a.reduce((s, x, i) => Math.max(s, Math.abs(x - b[i])), 0), big = (a) => a.reduce((s, x) => Math.max(s, Math.abs(x)), 0);
const F = (m) => G.nine(m, G.F5), E = (m) => m.X.m_e_pot();
const a = slab(old, null), b = slab(mod, null), two = slab(mod, [1, 1, 1]);
console.log(`K = 0: the potential ${Object.is(E(a), E(b)) ? 'by bits' : 'APART'}, the pushes ${most(F(a), F(b)) === 0 ? 'by bits' : 'APART'}`);
console.log(`K = 2 at weights of 1: the potential apart by ${(E(two) - E(a)).toExponential(1)} of ${E(a).toFixed(3)} kJ/mol, the pushes by ${most(F(two), F(a)).toExponential(1)} of ${big(F(a)).toFixed(0)}`);
for (const c of [null, [1, 1, 1, 1], [1, 1, 1, 1, 1], [1, 1, 1, 1, 1, 1, 1], [1, 0.9, 0.7, 0.4]]) {
  const m = slab(mod, c), { X } = m, r0 = G.nine(m, G.R5), f0 = F(m), h = 1e-4;
  const pass = () => { G.need(X.o_beat(0.0025, 1, 1) === 0, 'o_beat', m); return X.m_e_pot(); };
  let worst = 0, top = 0;
  // the gate's own way (gate5a.mjs W1): a molecule's travel and its turning about its centre, for a rigid water
  const w = [15.9949146196, 1.00782503223, 1.00782503223], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [0, 1, 2].map((i) => (a[(i + 1) % 3] * b[(i + 2) % 3]) - (a[(i + 2) % 3] * b[(i + 1) % 3]));
  const at = (r, q) => [0, 1, 2].map((s) => [0, 1, 2].map((x) => r[(9 * q) + (3 * s) + x])), W = w[0] + w[1] + w[2];
  const slope = (place) => { const [u, v] = [-h, h].map((s) => { const r = Float64Array.from(r0); place(r, s); G.lay(m, G.R5, r); return pass(); }); return (u - v) / (2 * h); };
  for (const q of [0, 57, 333]) {
    const p = at(r0, q), o = [0, 1, 2].map((x) => p.reduce((s, y, i) => s + (w[i] * y[x]), 0) / W), arms = p.map((y) => y.map((v, x) => v - o[x])), f = at(f0, q);
    const push = [0, 1, 2].map((x) => f[0][x] + f[1][x] + f[2][x]), mom = arms.map((v, s) => cross(v, f[s])).reduce((u, v) => u.map((x, i) => x + v[i]));
    for (let x = 0; x < 3; x++) {
      const e = [0, 1, 2].map((y) => (y === x ? 1 : 0));
      const go = slope((r, s) => { for (let k = 0; k < 3; k++) r[(9 * q) + (3 * k) + x] += s; });
      const turn = slope((r, s) => arms.forEach((v, k) => { const kd = cross(e, v), on = dot(e, v); for (let y = 0; y < 3; y++) r[(9 * q) + (3 * k) + y] = o[y] + (v[y] * Math.cos(s)) + (kd[y] * Math.sin(s)) + (e[y] * on * (1 - Math.cos(s))); }));
      worst = Math.max(worst, Math.abs(go - push[x]), Math.abs(turn - mom[x])); top = Math.max(top, Math.abs(push[x]), Math.abs(mom[x]));
    }
  }
  console.log(`weights ${c ?? 'none, the shipped two rounds'}: the bending ${(KJ * X.u_energy(1) / d.n).toFixed(5)} kJ/mol a molecule (two rounds ${(KJ * a.X.u_energy(1) / d.n).toFixed(5)}); a push or a moment stands ${(worst / top).toExponential(1)} of the largest (${top.toFixed(0)}) from the slope`);
}
if (process.argv.includes('--double')) {
  const law = S.lawOf(slab(old, null)), r = Array.from(Float64Array.from(d.frames[0].r), (x) => x / B0);
  for (const n of [2, 3, 6]) {
    const c = Array(n + 1).fill(1), m = slab(mod, c, 4096), j = U.answerOf({ ...law, C: null }, r, { side: d.side / B0, cloud: 18.0, rounds: n });
    console.log(`${n} rounds with no waves: the pass ${m.X.u_energy(1).toFixed(12)} hartree, the double ${j.bend.toFixed(12)}, apart ${(m.X.u_energy(1) - j.bend).toExponential(1)}`);
  }
}
