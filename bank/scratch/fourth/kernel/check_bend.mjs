// A water's bendings changed by numbers it gathers: with none the trial's two rounds by bits, with some the bending's
// energy against a double (the gate's own with a strength a water) and the pushes against the slope.
import { readFileSync } from 'node:fs';
const T = '/tmp/claude-0/s/584917408965/scratchpad/wt/tip/engine/kernel', K0 = '/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/fourth/kernel';
const S = await import(`${T}/scripts5s.mjs`), G = await import(`${T}/scripts5g.mjs`), U = await import(`${K0}/double_bend.mjs`);
const WU5 = 0x68F0000, BT5 = 0x86C2000, KJ = 2625.499639479163, B0 = 0.529177210903, d = JSON.parse(readFileSync(`${T}/s4s_runs/frames_liq300q.json`, 'utf8'));
const mod = new WebAssembly.Module(readFileSync(process.argv[2])), ship = new WebAssembly.Module(readFileSync(`${T}/kernel_s5a.wasm`));
const lay = (m, K, b) => { m.d.setInt32(WU5 + 256, K, true); for (let k = 0; k <= K; k++) m.d.setFloat64(WU5 + 264 + (8 * k), 1.0, true); m.d.setInt32(BT5, b.length, true); b.forEach(([k, ...c], i) => { m.d.setInt32(BT5 + 32 + (32 * i), 16 * k, true); c.forEach((x, e) => m.d.setFloat64(BT5 + 40 + (32 * i) + (8 * e), x, true)); }); };
const slab = (w, mask, K, b) => { const m = S.fresh(w), { X } = m; X.m_boot(); X.k_reset(); m.d ??= new DataView(X.memory.buffer); if (X.s_law(7, mask, X.s_hash()) !== 0) throw new Error('s_law'); G.column(m, d.n / 120, d.kelvin, { side: d.side, head: 60.0 }); G.lay(m, S.R5, Float64Array.from(d.frames[0].r)); if (b) lay(m, K, b); G.need(X.o_beat(0.0025, 1, 1) === 0, 'o_beat', m); return m; };
const F = (m) => G.nine(m, G.F5), r = Array.from(d.frames[0].r, (x) => x / B0), most = (a, b) => a.reduce((s, x, i) => Math.max(s, Math.abs(x - b[i])), 0);
const a = slab(ship, 0), z = slab(mod, 0, 0, []), z2 = slab(mod, 0, 2, []);
console.log(`no number: K = 0 ${Object.is(a.X.m_e_pot(), z.X.m_e_pot()) && most(F(a), F(z)) === 0 ? 'by bits the shipped module' : 'APART'}; K = 2 apart by ${(z2.X.m_e_pot() - a.X.m_e_pot()).toExponential(1)} and ${most(F(a), F(z2)).toExponential(1)}`);
for (const [K, b] of [[2, [[0, -0.02, 0.01, -0.03], [3, -0.01, -0.02, 0.01]]], [3, [[0, -0.02, 0.01, -0.03], [3, -0.01, -0.02, 0.01], [28, 0.02, 0.0, 0.0]]]]) {
  const m = slab(mod, 4096, K, b), law = S.lawOf(m), of = S.around(law, r, { side: d.side / B0, cloud: 18.0 }).of, flat = (v) => v.flatMap((k) => Array.from(k));
  const each = of.map((l) => [0, 1, 2].map((e) => law.head.bend[e] * (1 + b.reduce((s, [k, ...c]) => s + (c[e] * l.reduce((t, p) => t + flat(p.v)[k], 0)), 0))));
  const at = { side: d.side / B0, cloud: 18.0, rounds: K }, j = U.answerOf({ ...law, C: null }, r, { ...at, each }).bend, was = U.answerOf({ ...law, C: null }, r, at).bend, mean = [0, 1, 2].map((e) => each.reduce((s, x) => s + x[e], 0) / each.length);
  console.log(`${K} rounds, ${b.length} numbers, no waves: the pass ${m.X.u_energy(1).toFixed(9)} hartree, the double ${j.toFixed(9)}, apart ${(m.X.u_energy(1) - j).toExponential(1)}; the change ${(j - was).toFixed(6)}; bendings in the mean ${mean.map((x) => x.toFixed(3)).join(' ')}`);
  const q = slab(mod, 0, K, b), { X } = q, r0 = G.nine(q, G.R5), f0 = F(q), h = 1e-4, pass = () => { G.need(X.o_beat(0.0025, 1, 1) === 0, 'o_beat', q); return X.m_e_pot(); }, g0 = F(slab(mod, 0, K, []));
  let worst = 0, top = 0, part = 0; const w = [15.9949146196, 1.00782503223, 1.00782503223], W = w[0] + w[1] + w[2];
  const st = (r, i) => [0, 1, 2].map((s) => [0, 1, 2].map((x) => r[(9 * i) + (3 * s) + x])), cross = (a, b) => [0, 1, 2].map((i) => (a[(i + 1) % 3] * b[(i + 2) % 3]) - (a[(i + 2) % 3] * b[(i + 1) % 3])), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const slope = (place) => { const [u, v] = [-h, h].map((s) => { const r = Float64Array.from(r0); place(r, s); G.lay(q, G.R5, r); return pass(); }); return (u - v) / (2 * h); };
  for (const i of [0, 57, 333, 412]) { const p = st(r0, i), o = [0, 1, 2].map((x) => p.reduce((s, y, k) => s + (w[k] * y[x]), 0) / W), arms = p.map((y) => y.map((v, x) => v - o[x])), f = st(f0, i), g = st(g0, i);
    const push = [0, 1, 2].map((x) => f[0][x] + f[1][x] + f[2][x]), mom = arms.map((v, s) => cross(v, f[s])).reduce((u, v) => u.map((x, k) => x + v[k]));
    for (let x = 0; x < 3; x++) { const e = [0, 1, 2].map((y) => (y === x ? 1 : 0)), go = slope((r, s) => { for (let k = 0; k < 3; k++) r[(9 * i) + (3 * k) + x] += s; });
      const turn = slope((r, s) => arms.forEach((v, k) => { const kd = cross(e, v), on = dot(e, v); for (let y = 0; y < 3; y++) r[(9 * i) + (3 * k) + y] = o[y] + (v[y] * Math.cos(s)) + (kd[y] * Math.sin(s)) + (e[y] * on * (1 - Math.cos(s))); }));
      worst = Math.max(worst, Math.abs(go - push[x]), Math.abs(turn - mom[x])); top = Math.max(top, Math.abs(push[x]), Math.abs(mom[x])); part = Math.max(part, Math.abs(push[x] - (g[0][x] + g[1][x] + g[2][x]))); } }
  console.log(`  a push or a moment stands ${(worst / top).toExponential(1)} of the largest (${top.toFixed(0)}) from the slope; the change's own push is up to ${part.toFixed(1)}`);
}
