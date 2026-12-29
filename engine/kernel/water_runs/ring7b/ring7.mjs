// A ring of copies of pressed water under the kernel's final law, between its two walls: ice VII or its melt. What the nuclei's
// own width adds to a phase's free energy is the integral over the masses: with every mass over u (u from 0, the classical
// walk, to 1, the true masses), G(1) - G(0) = integral of (K(u) - 3 kT)/u du, K the ring's kinetic energy a molecule.
// usage: node ring7.mjs NAME KIND KELVIN GPA PS a na nz seed --u 0.7887 --copies 8 [--settle ps] [--still ps] [--out DIR] [--test]
// KIND: vii (the crystal), liquid (the crystal molten at 1,500 K, then settled), front (its upper half molten; --gamma: the ring's bath, 1/ps). --settle: ps of the classical walk before the ring,
// --still: ps of the ring before it is read. The walls are steered so that each presses with GPA in the mean of the copies.
import { drawn, places, laid, energy, W, G, S, GPA, R, KW, FLOOR, CEIL } from './lib7.mjs';
import { appendFileSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const HERE = dirname(fileURLToPath(import.meta.url));
const KERNEL = process.env.KERNEL_DIR || new URL('./kernel/', import.meta.url).pathname;
const { ringOf, lawOf } = await import(pathToFileURL(join(KERNEL, 'ring5i.mjs')).href), { F5 } = await import(pathToFileURL(join(KERNEL, 'scripts5s.mjs')).href);
const v = process.argv.slice(2), flag = (n, or) => (v.includes(n) ? v[v.indexOf(n) + 1] : or);
const [name, kind] = v, [T, want, ps, a, na, nz, seed] = v.slice(2, 9).map(Number), side = na * a, area = side * side;
const u = Number(flag('--u', 1)), P = Number(flag('--copies', 8)), settle = Number(flag('--settle', kind === 'liquid' ? 5 : 2)), still = Number(flag('--still', 3)), out = flag('--out', 'ring'), test = v.includes('--test'), gamma = Number(flag('--gamma', 2));
const MASS = [15.9994, 1.00794, 1.00794], TOT = 18.01528, TAU = 0.005;
mkdirSync(out, { recursive: true });
const m = laid(places(drawn(na, nz, seed), a), side, [-0.5, (nz - 0.5) * a + 0.5]), { X, d } = m, n = X.m_n(), n9 = 9 * n;
const wallsOf = (q) => [q.d.getFloat64(FLOOR, true), q.d.getFloat64(CEIL, true)], setWalls = (q, [lo, hi]) => { q.d.setFloat64(FLOOR, lo, true); q.d.setFloat64(CEIL, hi, true); };
const zOf = (f) => Array.from({ length: n }, (_, q) => (MASS[0] * f[9 * q + 2] + MASS[1] * (f[9 * q + 5] + f[9 * q + 8])) / TOT);
const pushes = (z, [lo, hi]) => { let p = 0, q = 0; for (const x of z) { if (x < lo) p += KW * (lo - x); if (x > hi) q += KW * (x - hi); } return [p, q].map((x) => (x / area) * GPA); };
const middle = (z) => { const s = [...z].sort((x, y) => x - y), lo = s[Math.floor(n * 0.02)], hi = s[Math.ceil(n * 0.98) - 1], mid = 0.5 * (lo + hi), w = 0.25 * (hi - lo), k = z.filter((x) => Math.abs(x - mid) < w).length; return (k * W) / (2 * w * area); };
const stiff = kind === 'liquid' ? 3 + 6 * want : 22 + 4 * want;
// the walls' move: a tenth of what their push misses, over the slab's stiffness (press7.mjs); `by` is a share of it
const steer = (p, w, by = 0.1) => { const [lo, hi] = w, h = hi - lo, miss = 0.5 * (p[0] + p[1]) - want, most = kind === 'liquid' ? 0.15 : 0.05, x = Math.max(-most, Math.min(most, (by / stiff) * miss * h)); return [lo - 0.5 * x, hi + 0.5 * x]; };
const cpu = () => { const q = process.cpuUsage(); return (q.user + q.system) / 1e6; }, file = join(out, `${name}.txt`);
writeFileSync(file, `${name}: ${kind}, ${n} waters, ${T} K, ${want} GPa, a ${a}, ${na} x ${na} x ${nz}, seed ${seed}, a ring of ${P} copies, masses over ${u}, settled ${settle} ps as one copy and ${still} ps as a ring\n`);
const say = (s) => appendFileSync(file, `${s}\n`);
// ---- one copy, to the place and the heat (as press7.mjs)
const beat = (t, k, th, dt) => { S.need(X.o_beat(dt, 1, 1) === 0, 'o_beat', m); X.m_set_bath(1, k, th); X.k_hold(0); S.need(X.k_steps(Math.max(1, Math.round(t / dt))) === 0, 'k_steps', m); };
const run = (t, k, th, dt) => { for (let i = 0; i < Math.round(t / 0.025); i++) { beat(0.025, k, th, dt); const w = wallsOf(m); setWalls(m, steer(pushes(zOf(S.nine(m, S.R5)), w), w)); } };
if (!test) {
  for (const [k, t] of [[50, 0.1], [150, 0.1], [Math.min(300, T), 0.2], ...(T > 300 ? [[T, 0.2]] : [])]) run(t, k, 0.05, 0.001);
  if (kind === 'liquid') { run(0.8, 1500, 0.05, 0.001); run(0.3, Math.max(T, 800), 0.05, 0.0025); }
  if (kind === 'front') { // the lower waters are set back to their places after each 10 fs (press7.mjs)
    const at = S.nine(m, S.R5), z0 = zOf(at), s = [...z0].sort((x, y) => x - y), cut = s[Math.floor(n / 2)], low = z0.map((z) => z < cut);
    for (let i = 0; i < 100; i++) { beat(0.01, 1500, 0.05, 0.001); const p = S.nine(m, S.R5), w = S.nine(m, S.V5); low.forEach((is, q) => { if (is) { p.set(at.subarray(9 * q, 9 * q + 9), 9 * q); w.fill(0, 9 * q, 9 * q + 9); } }); S.lay(m, S.R5, p); S.lay(m, S.V5, w); if (i % 3 === 0) { const e = wallsOf(m); setWalls(m, steer(pushes(zOf(p), e), e)); } }
    G.passAt(m);
  }
  run(settle, T, 0.05, 0.0025);
} else run(1.0, T, 0.05, 0.001);
say(`one copy settled: ${energy(m).toFixed(3)} kJ/mol, middle ${middle(zOf(S.nine(m, S.R5))).toFixed(4)} g/cm3, ${cpu().toFixed(0)} s`);
// ---- the ring
const ring = ringOf(join(KERNEL, 'kernel_s5i.wasm')), I = ring.X, law = lawOf(m), start = Float64Array.from(S.nine(m, S.R5)); let walls = wallsOf(m);
law[0] /= u; law[1] /= u;
if (I.i_law(...law) !== 0) throw new Error(`i_law refuses, code ${I.i_why()}`);
const opened = (gamma, s) => { if (I.i_open(P, n, T, TAU, 8, gamma, s) !== 0) throw new Error(`i_open refuses, code ${I.i_why()}`); I.i_hold(0); };
opened(test ? 2 : 10, seed);
const copies = [m, ...Array.from({ length: P - 1 }, () => laid(start, side, walls))];
const Rs = copies.map((_, s) => ring.f64(I.i_r(s), n9)), Fs = copies.map((_, s) => ring.f64(I.i_f(s), n9)), E = ring.f64(I.i_e(), P);
Rs.forEach((r) => r.set(start));
const pass = () => copies.forEach((q, s) => { new Float64Array(q.u8.buffer, S.R5, n9).set(Rs[s]); setWalls(q, walls); G.passAt(q); Fs[s].set(new Float64Array(q.u8.buffer, F5, n9)); E[s] = q.X.m_e_pot(); });
pass();
if (test) { // the module's force beside its energy: one nucleus and one wall moved
  const q = copies[1], at = Float64Array.from(Rs[1]), e = (r, w) => { new Float64Array(q.u8.buffer, S.R5, n9).set(r); setWalls(q, w); G.passAt(q); return q.X.m_e_pot(); }, h = 1e-4;
  // a whole water moved, and a whole water turned about its centre: the law's forces are those of rigid waters
  for (const i of [0, 20, n - 3, n - 40]) for (const k of [0, 2]) {
    const o = 9 * i, f = Fs[1], c = [0, 1, 2].map((x) => (MASS[0] * at[o + x] + MASS[1] * (at[o + 3 + x] + at[o + 6 + x])) / TOT), [x, y] = [(k + 1) % 3, (k + 2) % 3];
    const moved = (t) => { const r = at.slice(); for (let q = 0; q < 9; q += 3) r[o + q + k] += t; return r; }, turned = (t) => { const r = at.slice(); for (let q = 0; q < 9; q += 3) { const [p, w] = [at[o + q + x] - c[x], at[o + q + y] - c[y]]; r[o + q + x] = c[x] + p * Math.cos(t) - w * Math.sin(t); r[o + q + y] = c[y] + p * Math.sin(t) + w * Math.cos(t); } return r; };
    const pull = f[o + k] + f[o + 3 + k] + f[o + 6 + k]; let twist = 0; for (let q = 0; q < 9; q += 3) twist += (at[o + q + x] - c[x]) * f[o + q + y] - (at[o + q + y] - c[y]) * f[o + q + x];
    console.log(`water ${i}, way ${k}: pull ${pull.toFixed(4)}, by the energy ${(-(e(moved(h), walls) - e(moved(-h), walls)) / (2 * h)).toFixed(4)} kJ/mol/A; twist ${twist.toFixed(4)}, by the energy ${(-(e(turned(h), walls) - e(turned(-h), walls)) / (2 * h)).toFixed(4)} kJ/mol`);
  }
  console.log('walls', pushes(zOf(at), walls), 'by the energy', [0, 1].map((k) => { const s = [-h, h].map((x) => { const w = walls.slice(); w[k] += x; return e(at, w); }); return ((k ? -1 : 1) * (s[1] - s[0]) / (2 * h) / area) * GPA; }));
}
// the kinetic energy a molecule by the middle of the ring (kernel_s5i's own reading, briefs/RING.md B7), molecule by molecule
const unit = (x) => { const l = Math.hypot(x[0], x[1], x[2]); return [x[0] / l, x[1] / l, x[2] / l]; }, cross = (x, y) => [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]], dot = (x, y) => x[0] * y[0] + x[1] * y[1] + x[2] * y[2];
function motion() { // each molecule's K and the mean height of its centre
  const K = new Float64Array(n), Z = new Float64Array(n), cc = I.i_const(4);
  for (let i = 0; i < n; i++) {
    const o = 9 * i, C = [], A = [], rm = [0, 0, 0], xs = [0, 0, 0], zs = [0, 0, 0];
    for (let s = 0; s < P; s++) { const r = Rs[s], c = [0, 1, 2].map((k) => (MASS[0] * r[o + k] + MASS[1] * (r[o + 3 + k] + r[o + 6 + k])) / TOT), x = unit([0, 1, 2].map((k) => r[o + 3 + k] - r[o + 6 + k])), z = unit([0, 1, 2].map((k) => 0.5 * (r[o + 3 + k] + r[o + 6 + k]) - r[o + k])); C.push(c); A.push([x, cross(z, x), z]); for (let k = 0; k < 3; k++) { rm[k] += c[k] / P; xs[k] += x[k]; zs[k] += z[k]; } }
    const xb = unit(xs), zp = dot(zs, xb), zb = unit(zs.map((w, k) => w - zp * xb[k])), yb = cross(zb, xb); let ac = 0, at = 0;
    for (let s = 0; s < P; s++) { const r = Rs[s], f = Fs[s], c = C[s], [x, y, z] = A[s], q = [cross(xb, x), cross(yb, y), cross(zb, z)], w = [0, 1, 2].map((k) => 0.5 * (q[0][k] + q[1][k] + q[2][k])), ww = dot(w, w), th = 1 + ww / 6 + (3 * ww * ww) / 40;
      const ft = [0, 1, 2].map((k) => f[o + k] + f[o + 3 + k] + f[o + 6 + k]), tau = [0, 0, 0]; for (let k = 0; k < 9; k += 3) { const t = cross([r[o + k] - c[0], r[o + k + 1] - c[1], r[o + k + 2] - c[2]], [f[o + k], f[o + k + 1], f[o + k + 2]]); tau[0] += t[0]; tau[1] += t[1]; tau[2] += t[2]; }
      ac += ft[0] * (c[0] - rm[0]) + ft[1] * (c[1] - rm[1]) + ft[2] * (c[2] - rm[2]); at += dot(tau, w) * th; }
    K[i] = 3 * R * T - (ac + at) / (2 * P) + cc; Z[i] = rm[2];
  }
  return { K, Z };
}
const half = ({ K, Z }) => { const s = Float64Array.from(Z).sort(), lo = s[Math.floor(n / 4)], hi = s[Math.floor((3 * n) / 4)]; let q = 0, c = 0; for (let i = 0; i < n; i++) if (Z[i] >= lo && Z[i] < hi) { q += K[i]; c++; } return q / c; };
const mean = (x) => x.reduce((p, q) => p + q, 0) / x.length, step = () => { I.i_move(); pass(); };
const look = () => { const z = Rs.map(zOf), p = z.map((x) => pushes(x, walls)); return { z, p: [mean(p.map((x) => x[0])), mean(p.map((x) => x[1]))] }; };
if (test) { for (let q = 0; q < 20; q++) step(); const k = motion(); console.log(`K by the module ${I.i_read(1).toFixed(6)}, molecule by molecule ${mean(Array.from(k.K)).toFixed(6)}, the middle half ${half(k).toFixed(4)}, 3 kT ${(3 * R * T).toFixed(4)}; potential ${I.i_read(0).toFixed(3)}; speeds ${I.i_read(8).toFixed(1)} K; ${cpu().toFixed(0)} s; memory ${(process.memoryUsage().rss / 1e9).toFixed(2)} GB`); process.exit(0); }
const beatRing = (t, by) => { const N = Math.round(t / 0.025); for (let i = 0; i < N; i++) { for (let q = 0; q < 5; q++) step(); walls = steer(look().p, walls, by); } };
beatRing(still / 2, 0.1);
{ const at = Rs.map((r) => Float64Array.from(r)); opened(gamma, seed + 1000); Rs.forEach((r, s) => r.set(at[s])); pass(); beatRing(still / 2, 0.05); }
// the crystal's order in the middle half: two waves of its planes in the sides' plane, a water
const order = () => mean(Rs.map((f) => { const z = zOf(f), s = [...z].sort((x, y) => x - y), lo = s[Math.floor(n / 4)], hi = s[Math.floor((3 * n) / 4)], g = (2 * Math.PI) / a, b = [0, 0, 0, 0]; let c = 0; for (let q = 0; q < n; q++) if (z[q] >= lo && z[q] < hi) { const x = g * (f[9 * q] + f[9 * q + 1]), y = g * (f[9 * q] - f[9 * q + 1]); b[0] += Math.cos(x); b[1] += Math.sin(x); b[2] += Math.cos(y); b[3] += Math.sin(y); c++; } return (0.5 * (Math.hypot(b[0], b[1]) + Math.hypot(b[2], b[3]))) / c; }));
// a front's order in ten bins of the height (press7.mjs), by the centres of the rings
const byHeight = () => { const f = new Float64Array(n9); for (const r of Rs) for (let q = 0; q < n9; q++) f[q] += r[q] / P;
  const z = zOf(f), lo = Math.min(...z), hi = Math.max(...z) + 1e-9, B = 10, c = Array.from({ length: B }, () => [0, 0, 0, 0, 0]), g = (2 * Math.PI) / a;
  for (let q = 0; q < n; q++) { const b = c[Math.floor((B * (z[q] - lo)) / (hi - lo))], x = g * (f[9 * q] + f[9 * q + 1]), y = g * (f[9 * q] - f[9 * q + 1]); b[0] += Math.cos(x); b[1] += Math.sin(x); b[2] += Math.cos(y); b[3] += Math.sin(y); b[4]++; }
  return c.map(([p, q, s, t, k]) => (k ? (0.5 * (Math.hypot(p, q) + Math.hypot(s, t))) / k : 0)); };
const rows = [];
for (let q = 1; q <= Math.round(ps); q++) {
  const at = [];
  for (let i = 1; i <= 20; i++) { beatRing(0.05, 0.05); const k = motion(), { z, p } = look(); at.push([half(k), mean(Array.from(k.K)), I.i_read(0), mean(z.map(middle)), p[0], p[1], I.i_read(8), Math.sqrt(I.i_read(7)), walls[1] - walls[0], order()]); }
  const av = at[0].map((_, c) => mean(at.map((x) => x[c])));
  if (kind === 'front') { const o = byHeight(); rows.push([q, 0.5 * (av[4] + av[5]), null, av[3], null, av[8], av[2], av[6], o, av[1]]);
    say(`${q.toFixed(1).padStart(6)} ps  walls ${(0.5 * (av[4] + av[5])).toFixed(3)} sides 0.000 GPa  middle ${av[3].toFixed(4)} layers 0.0000 g/cm3  height ${av[8].toFixed(3)} A  ${av[2].toFixed(3)} kJ/mol  ${av[6].toFixed(1)} K  order ${o.map((x) => x.toFixed(2)).join(' ')}  K ${av[1].toFixed(3)}  ${cpu().toFixed(0)} s`);
    writeFileSync(join(out, `${name}.json`), JSON.stringify({ name, kind, kelvin: T, want, a, na, nz, n, seed, u, P, gamma, settle, still, side, walls, mode: 'ring', rows, done: q === Math.round(ps), ...(q === Math.round(ps) ? { r: Array.from(Rs[0], (x) => Math.round(x * 1e5) / 1e5) } : {}) })); continue; }
  rows.push([q, ...av]);
  say(`${String(q).padStart(3)} ps  K middle ${av[0].toFixed(3)} all ${av[1].toFixed(3)} (3 kT ${(3 * R * T).toFixed(3)})  U ${av[2].toFixed(3)} kJ/mol  middle ${av[3].toFixed(4)} g/cm3  walls ${av[4].toFixed(3)} ${av[5].toFixed(3)} GPa  ${av[6].toFixed(1)} K  H's spread ${av[7].toFixed(4)} A  height ${av[8].toFixed(3)} A  order ${av[9].toFixed(3)}  ${cpu().toFixed(0)} s`);
  writeFileSync(join(out, `${name}.json`), JSON.stringify({ name, kind, kelvin: T, want, a, na, nz, n, seed, u, P, settle, still, side, walls, kT3: 3 * R * T, cc: I.i_const(4), hbar: I.i_const(0), rows, done: q === Math.round(ps) }));
}
say('ended');
