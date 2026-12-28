// The dipoles' own radius (word @376): the pass against a double that takes it (double_rd.mjs, the gate's own with one
// radius more), the pushes against the slope, the forming against the double on pairs and triples.
import { readFileSync } from 'node:fs';
const T = '/tmp/claude-0/s/584917408965/scratchpad/wt/tip/engine/kernel', K0 = '/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/fourth/kernel';
const S = await import(`${T}/scripts5s.mjs`), G = await import(`${T}/scripts5g.mjs`), M = await import(`${T}/map5a.mjs`), U = await import(`${K0}/double_rd.mjs`);
const WU5 = 0x68F0000, KJ = 2625.499639479163, B0 = 0.529177210903, d = JSON.parse(readFileSync(`${T}/s4s_runs/frames_liq300q.json`, 'utf8'));
const mod = new WebAssembly.Module(readFileSync(process.argv[2]));
const lay = (m, { c, rd }) => { m.d.setInt32(WU5 + 256, c ? c.length - 1 : 0, true); (c ?? []).forEach((x, k) => m.d.setFloat64(WU5 + 264 + (8 * k), x, true)); m.d.setFloat64(WU5 + 376, rd, true); };
const bare = (words) => { const m = S.fresh(mod), { X } = m; X.m_boot(); X.k_reset(); m.d ??= new DataView(X.memory.buffer); return [m, words]; };
const slab = (words, mask) => { const [m] = bare(), { X } = m; if (X.s_law(7, mask, X.s_hash()) !== 0) throw new Error('s_law'); G.column(m, d.n / 120, d.kelvin, { side: d.side, head: 60.0 }); G.lay(m, S.R5, Float64Array.from(d.frames[0].r)); lay(m, words); G.need(X.o_beat(0.0025, 1, 1) === 0, 'o_beat', m); return m; };
const F = (m) => G.nine(m, G.F5), r = Array.from(d.frames[0].r, (x) => x / B0);
for (const words of [{ c: null, rd: 5.5 }, { c: [1, 1, 1, 1], rd: 5.5 }, { c: null, rd: 7.0 }, { c: null, rd: 3.0 }]) {
  const K = words.c ? words.c.length - 1 : 2, m = slab(words, 4096), law = { ...S.lawOf(m), C: null };
  const j = U.answerOf(law, r, { side: d.side / B0, cloud: 18.0, rounds: K, rd: words.rd }).bend, was = U.answerOf(law, r, { side: d.side / B0, cloud: 18.0, rounds: K }).bend;
  console.log(`dipoles' radius ${words.rd} bohr, ${K} rounds, no waves: the pass ${m.X.u_energy(1).toFixed(12)} hartree, the double ${j.toFixed(12)}, apart ${(m.X.u_energy(1) - j).toExponential(1)}; the radius moves it by ${(KJ * (j - was) / d.n).toFixed(4)} kJ/mol a molecule`);
  const q = slab(words, 0), { X } = q, r0 = G.nine(q, G.R5), f0 = F(q), h = 1e-4, pass = () => { G.need(X.o_beat(0.0025, 1, 1) === 0, 'o_beat', q); return X.m_e_pot(); };
  let worst = 0, top = 0; const w = [15.9949146196, 1.00782503223, 1.00782503223], W = w[0] + w[1] + w[2];
  const at = (r, i) => [0, 1, 2].map((s) => [0, 1, 2].map((x) => r[(9 * i) + (3 * s) + x])), cross = (a, b) => [0, 1, 2].map((i) => (a[(i + 1) % 3] * b[(i + 2) % 3]) - (a[(i + 2) % 3] * b[(i + 1) % 3])), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const slope = (place) => { const [u, v] = [-h, h].map((s) => { const r = Float64Array.from(r0); place(r, s); G.lay(q, G.R5, r); return pass(); }); return (u - v) / (2 * h); };
  for (const i of [0, 57, 333]) { const p = at(r0, i), o = [0, 1, 2].map((x) => p.reduce((s, y, k) => s + (w[k] * y[x]), 0) / W), arms = p.map((y) => y.map((v, x) => v - o[x])), f = at(f0, i);
    const push = [0, 1, 2].map((x) => f[0][x] + f[1][x] + f[2][x]), mom = arms.map((v, s) => cross(v, f[s])).reduce((u, v) => u.map((x, k) => x + v[k]));
    for (let x = 0; x < 3; x++) { const e = [0, 1, 2].map((y) => (y === x ? 1 : 0)), go = slope((r, s) => { for (let k = 0; k < 3; k++) r[(9 * i) + (3 * k) + x] += s; });
      const turn = slope((r, s) => arms.forEach((v, k) => { const kd = cross(e, v), on = dot(e, v); for (let y = 0; y < 3; y++) r[(9 * i) + (3 * k) + y] = o[y] + (v[y] * Math.cos(s)) + (kd[y] * Math.sin(s)) + (e[y] * on * (1 - Math.cos(s))); }));
      worst = Math.max(worst, Math.abs(go - push[x]), Math.abs(turn - mom[x])); top = Math.max(top, Math.abs(push[x]), Math.abs(mom[x])); } }
  // the forming: its reading with the radius less its reading without, against the double's
  const [a] = bare(), [b] = bare(), file = M.readRows(`${T}/map5a.json`), room = a.X.s_room(); lay(a, words); lay(b, { c: words.c, rd: 0 }); a.X.s_law(7, 0, a.X.s_hash()); b.X.s_law(7, 0, b.X.s_hash()); lay(a, words); lay(b, { c: words.c, rd: 0 });
  const put = (m, c) => { m.u8.fill(0, room, room + 256); Array.from(c).forEach((x, k) => m.d.setFloat64(room + (8 * k), x, true)); }, bent = (c, rd) => U.answerOf(law, Array.from(c), { rounds: K, rd }).bend; let off = [0, 0], size = [0, 0];
  for (let i = 5; i < 6000; i += 97) { const p = M.rowOf(file, 'pairs', i).c, t = M.rowOf(file, 'thirds', i).c; put(a, p); put(b, p);
    const w2 = bent(p, words.rd) - bent(p, 0); off[0] = Math.max(off[0], KJ * Math.abs(a.X.s_two(0) - b.X.s_two(0) - w2)); size[0] = Math.max(size[0], KJ * Math.abs(w2));
    put(a, t); put(b, t); const g = [0, 1, 2].map((q) => Array.from(t.slice(9 * q, (9 * q) + 9))), part = (rd) => bent(t, rd) - bent([...g[0], ...g[1]], rd) - bent([...g[0], ...g[2]], rd) - bent([...g[1], ...g[2]], rd), w3 = part(words.rd) - part(0); off[1] = Math.max(off[1], KJ * Math.abs(a.X.s_three(0) - b.X.s_three(0) - w3)); size[1] = Math.max(size[1], KJ * Math.abs(w3)); }
  console.log(`  a push or a moment stands ${(worst / top).toExponential(1)} of the largest from the slope; the forming against the double on 62 pairs | 62 triples: apart ${off.map((x) => x.toExponential(1)).join(' | ')} kJ/mol, their size ${size.map((x) => x.toFixed(3)).join(' | ')}`);
}
