// The trial's near fourth: with no term the shipped law by bits; with terms, the energy against a sum over threes of
// partners made here from the gathered numbers, and the pushes against the slope.
import { readFileSync } from 'node:fs';
const T = '/tmp/claude-0/s/584917408965/scratchpad/wt/tip/engine/kernel', K0 = '/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/fourth/kernel';
const S = await import(`${T}/scripts5s.mjs`), G = await import(`${T}/scripts5g.mjs`), U = await import(`${T}/scripts5u.mjs`);
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
// scripts5s.mjs's own, not exported there
function felt([x, y, z], F, v, w = 1.0) {
  const e = F.map((f) => [dot(f, x), dot(f, y), dot(f, z)]), two = (c) => (e[1][c] + e[2][c]) - (2.0 * e[0][c]);
  const put = (k, at, ...n) => n.forEach((t, i) => { v[k][at + i] += w * t; });
  put(0, 19, e[0][2], two(2), e[1][0] - e[2][0]); put(1, 12, e[0][0], two(0), e[1][2] - e[2][2]);
  put(2, 8, e[0][1], two(1)); put(3, 3, e[1][1] - e[2][1]);
  return v;
}
const F4 = 0x86C0000, KJ = 2625.499639479163, B0 = 0.529177210903;
const d = JSON.parse(readFileSync(`${T}/s4s_runs/frames_liq300q.json`, 'utf8'));
const old = new WebAssembly.Module(readFileSync(`${T}/kernel_s5a.wasm`)), mod = new WebAssembly.Module(readFileSync(process.argv[2]));
const lay = (m, terms) => { m.d.setInt32(F4, terms.length, true); terms.forEach(([g, ...k], i) => { m.d.setFloat64(F4 + 32 + (32 * i), g, true); k.forEach((q, j) => m.d.setInt32(F4 + 40 + (32 * i) + (4 * j), 16 * q, true)); }); };
const slab = (w, terms, r = null) => {
  const m = S.fresh(w), { X } = m; X.m_boot(); X.k_reset(); m.d ??= new DataView(X.memory.buffer);
  if (X.s_law(7, 0, X.s_hash()) !== 0) throw new Error(`s_law ${X.s_reason()}`);
  G.column(m, d.n / 120, d.kelvin, { side: d.side, head: 60.0 }); G.lay(m, S.R5, r ?? Float64Array.from(d.frames[0].r));
  if (terms) lay(m, terms);
  G.need(X.o_beat(0.0025, 1, 1) === 0, 'o_beat', m); return m;
};
const F = (m) => G.nine(m, G.F5), E = (m) => m.X.m_e_pot(), most = (a, b) => a.reduce((s, x, i) => Math.max(s, Math.abs(x - b[i])), 0);
const a = slab(old, null), b = slab(mod, []);
console.log(`no term: the potential ${Object.is(E(a), E(b)) ? 'by bits' : 'APART'}, the pushes ${most(F(a), F(b)) === 0 ? 'by bits' : 'APART'}`);
// a term of each sort: given and taken weights, lines, odd numbers, the oxygens' line
const terms = [[400.0, 0, 3, 3], [250.0, 3, 5, 9], [-300.0, 0, 28, 28], [150.0, 31, 31, 0], [-120.0, 48, 48, 3], [90.0, 63, 63, 9], [60.0, 10, 34, 34], [900.0, 19, 3, 3], [-700.0, 40, 28, 3], [500.0, 57, 48, 9], [400.0, 67, 63, 5]].slice(0, process.argv.includes('--field') ? 11 : 7);
const small = 1e-7; terms.forEach((t) => { t[0] *= small; });
const m = slab(mod, terms), { X } = m;
// the same sum here, over the box's nearest images, from the double's own gathering
const law = S.lawOf(m), r = Array.from(d.frames[0].r, (x) => x / B0);
console.log(`the terms add ${((E(m) - E(a)) / d.n).toFixed(5)} kJ/mol a molecule`);
const r0 = G.nine(m, G.R5), f0 = F(m), h = 1e-4, pass = () => { G.need(X.o_beat(0.0025, 1, 1) === 0, 'o_beat', m); return X.m_e_pot(); };
const w = [15.9949146196, 1.00782503223, 1.00782503223], W = w[0] + w[1] + w[2];
const cross = (a, b) => [0, 1, 2].map((i) => (a[(i + 1) % 3] * b[(i + 2) % 3]) - (a[(i + 2) % 3] * b[(i + 1) % 3])), at = (r, q) => [0, 1, 2].map((s) => [0, 1, 2].map((x) => r[(9 * q) + (3 * s) + x]));
const slope = (place) => { const [u, v] = [-h, h].map((s) => { const r = Float64Array.from(r0); place(r, s); G.lay(m, G.R5, r); return pass(); }); return (u - v) / (2 * h); };
const g0 = F(a); let worst = 0, top = 0, part = 0;
for (const q of [0, 57, 333, 412]) {
  const p = at(r0, q), o = [0, 1, 2].map((x) => p.reduce((s, y, i) => s + (w[i] * y[x]), 0) / W), arms = p.map((y) => y.map((v, x) => v - o[x])), f = at(f0, q), g = at(g0, q);
  const push = [0, 1, 2].map((x) => f[0][x] + f[1][x] + f[2][x]), was = [0, 1, 2].map((x) => g[0][x] + g[1][x] + g[2][x]), mom = arms.map((v, s) => cross(v, f[s])).reduce((u, v) => u.map((x, i) => x + v[i]));
  for (let x = 0; x < 3; x++) {
    const e = [0, 1, 2].map((y) => (y === x ? 1 : 0)), go = slope((r, s) => { for (let k = 0; k < 3; k++) r[(9 * q) + (3 * k) + x] += s; });
    const turn = slope((r, s) => arms.forEach((v, k) => { const kd = cross(e, v), on = dot(e, v); for (let y = 0; y < 3; y++) r[(9 * q) + (3 * k) + y] = o[y] + (v[y] * Math.cos(s)) + (kd[y] * Math.sin(s)) + (e[y] * on * (1 - Math.cos(s))); }));
    worst = Math.max(worst, Math.abs(go - push[x]), Math.abs(turn - mom[x])); top = Math.max(top, Math.abs(push[x]), Math.abs(mom[x])); part = Math.max(part, Math.abs(push[x] - was[x]));
  }
}
console.log(`with them a push or a moment stands ${(worst / top).toExponential(1)} of the largest (${top.toFixed(0)}) from the slope; the terms' own push is up to ${part.toFixed(1)}`);
// lone waters: a fourth of three waters is nothing. Four waters of the slab far from the rest, by the pass itself

{
  const law0 = S.lawOf(m), side = 29.5, at0 = Array.from(d.frames[0].r).slice(0, 9);
  // 120 waters on a grid with no partner under 10 bohr, and the first few of the drawn four brought together
  const raw = JSON.parse(readFileSync(`${K0}/four.json`, 'utf8')), { arm, sin, cos } = law0.head;
  // the four on the head's own arms, by its digits
  const four = [0, 1, 2, 3].flatMap((q) => { const { at, axes: [x, y, z] } = S.waterOf(law0.head, raw.map((t) => t / B0), 9 * q), un = (t) => { const l = Math.hypot(...t); return t.map((c) => c / l); }, X1 = un(x), Z1 = un(z); return [at[0], ...[1, -1].map((e) => at[0].map((o, c) => o + (arm * ((cos * Z1[c]) + (e * sin * X1[c])))))].flat().map((t) => t * B0); });
  // layers of nine 7 A apart, the four's own layer empty but for them: no water of the grid under 14 bohr of the four
  const spot = (i) => [((i % 3) - 1) * 9.8, ((Math.floor(i / 3) % 3) - 1) * 9.8, (Math.floor(i / 9) - 7) * 5.6 + (i >= 63 ? 14.0 : 0.0) - (i < 63 ? 9.0 : 0.0)];
  const cell = (n) => { const r = new Float64Array(9 * 120); for (let i = 0; i < 120; i++) { const g = i < n ? null : spot(i); for (let a = 0; a < 9; a++) r[(9 * i) + a] = g ? (at0[a] - at0[a % 3]) + g[a % 3] : (four[(9 * i) + a] - four[a % 3]) + [0, 0, -1.0][a % 3]; }
    return r; };
  const one = (n, t) => { const q = S.fresh(mod), { X: Y } = q; Y.m_boot(); Y.k_reset(); q.d ??= new DataView(Y.memory.buffer); Y.s_law(7, 0, Y.s_hash()); G.column(q, 1, 300.0, { side, head: 60.0 }); G.lay(q, S.R5, cell(n)); lay(q, t); G.need(Y.o_beat(0.0025, 1, 1) === 0, 'o_beat', q); return Y.m_e_pot(); };
  for (const n of [2, 3, 4]) {
    const c = four.slice(0, 9 * n).map((x) => x / B0), { of, w: all } = S.around(law0, c, { every: true }); let e = 0;
    of.forEach((l, i) => l.forEach(({ f, v }) => felt(all[i].axes, f, v)));
    const flat = (p) => p.v.flatMap((k) => Array.from(k));
    for (const list of of) { const v = list.map(flat); for (const [g, a, b, z] of terms) for (let i = 0; i < v.length; i++) for (let j = 0; j < v.length; j++) for (let k = 0; k < v.length; k++) if (i !== j && j !== k && i !== k) e += g * 1e4 * v[i][a] * v[j][b] * v[k][z]; }
    const t4 = terms.map(([g, ...k]) => [g * 1e4, ...k]);
    console.log(`${n} waters met, the rest apart: the terms by the pass ${(one(n, t4) - one(n, [])).toFixed(9)} kJ/mol, by a sum over distinct threes of partners here ${(KJ * e).toFixed(9)}`);
  }
}

{ // the whole slab with no waves: the pass against the gate's double, its field and its gathered numbers
  const open = (t) => { const q = S.fresh(mod), { X: Y } = q; Y.m_boot(); Y.k_reset(); q.d ??= new DataView(Y.memory.buffer); Y.s_law(7, 4096, Y.s_hash()); G.column(q, d.n / 120, d.kelvin, { side: d.side, head: 60.0 }); G.lay(q, S.R5, Float64Array.from(d.frames[0].r)); lay(q, t); G.need(Y.o_beat(0.0025, 1, 1) === 0, 'o_beat', q); return Y.m_e_pot(); };
  const { w: all, F, of } = S.around(S.lawOf(m), r, { side: d.side / B0, cloud: 18.0 }), t4 = terms.map(([g, ...k]) => [g * 1e4, ...k]); let e = 0;
  const none = () => S.KINDS.map((n) => new Float64Array(n)), flat = (v) => v.flatMap((k) => Array.from(k));
  all.forEach((a, i) => { const sums = flat(felt(a.axes, F[i], none())), v = of[i].map(({ f, v, on }) => flat(felt(a.axes, f, v, on))); v.forEach((x) => x.forEach((y, k) => { if (![19, 20, 21, 40, 41, 42, 56, 57, 66].includes(k)) sums[k] += y; }));
    for (const [g, p, q, z] of t4) { let yz = 0, xz = 0, xy = 0, xyz = 0; for (const x of v) { yz += x[q] * x[z]; xz += x[p] * x[z]; xy += x[p] * x[q]; xyz += x[p] * x[q] * x[z]; } e += g * ((sums[p] * sums[q] * sums[z]) - (sums[p] * yz) - (sums[q] * xz) - (sums[z] * xy) + (2 * xyz)); } });
  console.log(`600 waters with no waves: the terms by the pass ${((open(t4) - open([])) / d.n).toFixed(9)} kJ/mol a molecule, by the double ${((KJ * e) / d.n).toFixed(9)}`);
}
