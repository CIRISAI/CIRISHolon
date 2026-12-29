// A walk of the kernel's own water pressed between its two walls: ice VII, the liquid, or the two side by side. The final law.
// usage: node press7.mjs NAME KIND KELVIN GPA PS a na nz seed [--settle ps] [--tau fs] [--mode spread|classical|bare] [--bath 10,40] [--every ps] [--out DIR]
// KIND: vii (the crystal), liquid (the crystal molten at 1,500 K, then settled), front (its upper half molten)
// The walls are steered so that each presses with GPA. A row: time, the walls' push, the sides' push, the density in the
// middle, by the crystal's layers, the height between the walls, the energy, the temperature, the order by height.
import { drawn, places, laid, relay, energy, W, G, S, GPA, R, KW, FLOOR, CEIL } from './lib7.mjs';
import { appendFileSync, writeFileSync, mkdirSync } from 'node:fs';
const v = process.argv.slice(2), flag = (n, or) => (v.includes(n) ? v[v.indexOf(n) + 1] : or);
const [name, kind] = v, [kelvin, want, ps, a, na, nz, seed] = v.slice(2, 9).map(Number), side = na * a;
const tau = Number(flag('--tau', 5)) / 1000, every = Number(flag('--every', 1)), mode = flag('--mode', 'spread'), settle = Number(flag('--settle', kind === 'liquid' ? 3 : 1)), out = flag('--out', 'grid');
mkdirSync(out, { recursive: true });
const cell = drawn(na, nz, seed), r = places(cell, a), top = (nz - 0.5) * a, m = laid(r, side, [-0.5, top + 0.5]), { X, d } = m, n = X.m_n(), area = side * side, MASS = [15.9994, 1.00794, 1.00794], TOT = 18.01528;
const zOf = (f) => Array.from({ length: n }, (_, q) => (MASS[0] * f[9 * q + 2] + MASS[1] * (f[9 * q + 5] + f[9 * q + 8])) / TOT);
const walls = () => [d.getFloat64(FLOOR, true), d.getFloat64(CEIL, true)];
const pushes = (z) => { const [lo, hi] = walls(); let p = 0, q = 0; for (const x of z) { if (x < lo) p += KW * (lo - x); if (x > hi) q += KW * (x - hi); } return [p, q].map((x) => (x / area) * GPA); };
// the sides' push: two thirds of the travel's heat less the energy's slope by a stretch of the sides, the heights and the spreads held
const STRAIN = 0.002, twins = new Map(); let spreadOn = false;
const sideOf = (rho) => {
  const e = [-STRAIN, STRAIN].map((s) => {
    if (!twins.has(s)) twins.set(s, laid(S.nine(m, S.R5), side * (1 + s), walls())); const t = twins.get(s);
    if (spreadOn) return [1, -1].map((sg) => { S.need(X.g_side(sg, 1 + s) === n, 'g_side', m); const b = X.g_base() + S.SIDE; relay(t, new Float64Array(m.u8.slice(b, b + 72 * n).buffer), walls()); return t.X.m_e_pot() / n; }).reduce((x, y) => 0.5 * (x + y));
    const p = S.nine(m, S.R5), q = p.slice(); for (let w = 0; w < n; w++) for (let c = 0; c < 2; c++) { const mid = (MASS[0] * p[9 * w + c] + MASS[1] * (p[9 * w + 3 + c] + p[9 * w + 6 + c])) / TOT; for (let k = 0; k < 3; k++) q[9 * w + 3 * k + c] += s * mid; }
    relay(t, q, walls()); return t.X.m_e_pot() / n; });
  return ((2 * R * kelvin - (e[1] - e[0]) / (2 * STRAIN)) / (2 * (W / rho))) * GPA;
};
const order = (f) => { const z = zOf(f), lo = Math.min(...z), hi = Math.max(...z) + 1e-9, B = 10, c = Array.from({ length: B }, () => [0, 0, 0, 0, 0]);
  const g = (2 * Math.PI) / a; for (let q = 0; q < n; q++) { const b = c[Math.floor((B * (z[q] - lo)) / (hi - lo))], x = g * (f[9 * q] + f[9 * q + 1]), y = g * (f[9 * q] - f[9 * q + 1]); b[0] += Math.cos(x); b[1] += Math.sin(x); b[2] += Math.cos(y); b[3] += Math.sin(y); b[4]++; }
  return c.map(([p, q, s, t, k]) => (k ? (0.5 * (Math.hypot(p, q) + Math.hypot(s, t))) / k : 0)); };
const middle = (z) => { const s = [...z].sort((x, y) => x - y), lo = s[Math.floor(n * 0.02)], hi = s[Math.ceil(n * 0.98) - 1], mid = 0.5 * (lo + hi), w = 0.25 * (hi - lo), k = z.filter((x) => Math.abs(x - mid) < w).length; return (k * W) / (2 * w * area); };
const layers = (f) => { const z = zOf(f), per = na * na, L = n / per, h = Array.from({ length: L }, (_, l) => { let s = 0; for (let q = 0; q < per; q++) s += z[l * per + q]; return s / per; }), lo = Math.ceil(L * 0.2), hi = L - lo, k = hi - lo, xm = (lo + hi - 1) / 2, hm = h.slice(lo, hi).reduce((x, y) => x + y, 0) / k; let u = 0, w = 0; for (let l = lo; l < hi; l++) { u += (l - xm) * (h[l] - hm); w += (l - xm) ** 2; } return (per * W) / (area * (u / w)); };
const file = `${out}/${name}.txt`, cpu = () => { const q = process.cpuUsage(); return (q.user + q.system) / 1e6; };
writeFileSync(file, `${name}: ${kind}, ${n} waters, ${kelvin} K, ${want} GPa, a ${a}, ${na} x ${na} x ${nz}, seed ${seed}, ${1000 * tau} fs, ${mode}, settled ${settle} ps\n`);
const beat = (t, k, th, dt = tau) => { if (!spreadOn) { S.need(X.o_beat(dt, 1, 1) === 0, 'o_beat', m); X.m_set_bath(1, k, th); X.k_hold(0); } S.need(X.k_steps(Math.max(1, Math.round(t / dt))) === 0, 'k_steps', m); };
// the walls steered every 25 fs: the gap gives a tenth of what its push misses, by a stiffness of the water at that push
const stiff = kind === 'liquid' ? 3 + 6 * want : 22 + 4 * want, steer = (p) => { const [lo, hi] = walls(), h = hi - lo, miss = 0.5 * (p[0] + p[1]) - want, most = kind === 'liquid' ? 0.15 : 0.05, by = Math.max(-most, Math.min(most, (0.1 / stiff) * miss * h)); d.setFloat64(CEIL, hi + 0.5 * by, true); d.setFloat64(FLOOR, lo - 0.5 * by, true); };
const run = (t, k, th, dt) => { for (let i = 0; i < Math.round(t / 0.025); i++) { beat(0.025, k, th, dt); steer(pushes(zOf(S.nine(m, S.R5)))); } };
for (const [k, t] of [[50, 0.1], [150, 0.1], [Math.min(300, kelvin), 0.2], ...(kelvin > 300 ? [[kelvin, 0.2]] : [])]) run(t, k, 0.05, 0.001);
if (kind === 'liquid') { run(0.8, 1500, 0.05, 0.001); run(0.3, Math.max(kelvin, 800), 0.05, 0.0025); run(settle, kelvin, 0.05, 0.0025); }
else if (kind === 'front') { // the upper half molten: the lower waters are set back to their places after each 10 fs
  const at = S.nine(m, S.R5), z0 = zOf(at), s = [...z0].sort((x, y) => x - y), cut = s[Math.floor(n / 2)], low = z0.map((z) => z < cut);
  for (let i = 0; i < 100; i++) { beat(0.01, 1500, 0.05, 0.001); const p = S.nine(m, S.R5), u = S.nine(m, S.V5); low.forEach((is, q) => { if (is) { p.set(at.subarray(9 * q, 9 * q + 9), 9 * q); u.fill(0, 9 * q, 9 * q + 9); } }); S.lay(m, S.R5, p); S.lay(m, S.V5, u); if (i % 3 === 0) steer(pushes(zOf(p))); }
  G.passAt(m); run(settle, kelvin, 0.05, 0.0025);
} else run(settle, kelvin, 0.05, 0.0025);
if (mode === 'spread' || mode === 'bare') { // bare: the spread walk's own step and baths with every width zero, the classical walk by the same road
  S.need(X.o_beat(tau, 1, 1) === 0, 'o_beat', m); X.m_set_bath(1, kelvin, 0.05); X.k_hold(0);
  S.spread(m, { kind: 1, seed, widths: mode === 'bare' ? [0, 0, 0, 0] : 'own', kelvin, keep: 200, hold: 1, every: 20, mode: 1, bath: flag('--bath', '10,40').split(',').map(Number) }); spreadOn = true;
}
// each water's own kinetic heat in ten bins of the height, travel and turning apart, summed over the looks
const HB = 10, hot = Array.from({ length: HB }, () => [0, 0, 0]);
const heatsBy = (f, w) => { const z = zOf(f), lo = Math.min(...z), hi = Math.max(...z) + 1e-9; for (let q = 0; q < n; q++) { const o = 9 * q, c = [0, 1, 2].map((k) => (MASS[0] * w[o + k] + MASS[1] * (w[o + 3 + k] + w[o + 6 + k])) / TOT); let all = 0; for (let k = 0; k < 9; k++) all += MASS[Math.floor(k / 3)] * w[o + k] ** 2; const tr = TOT * (c[0] ** 2 + c[1] ** 2 + c[2] ** 2), b = hot[Math.floor((HB * (z[q] - lo)) / (hi - lo))]; b[0] += tr / (300 * R); b[1] += (all - tr) / (300 * R); b[2]++; } };
const rows = [];
for (let q = 1; q <= Math.round(ps / every); q++) {
  const at = [], sides = [], N = Math.round(every / 0.025);
  for (let i = 1; i <= N; i++) { beat(0.025, kelvin, 0.05); const f = S.nine(m, S.R5), z = zOf(f), p = pushes(z), [lo, hi] = walls(); if (i % 2 === 0) heatsBy(f, S.nine(m, S.V5)); if (i % 2 === 0) at.push([0.5 * (p[0] + p[1]), middle(z), layers(f), hi - lo, energy(m), X.m_temp()]); if (kind !== 'front' && i % 10 === 0) sides.push(sideOf(middle(z))); steer(p); }
  const av = at[0].map((_, c) => at.reduce((s, x) => s + x[c], 0) / at.length), sd = sides.length ? sides.reduce((s, x) => s + x, 0) / sides.length : NaN, o = order(S.nine(m, S.R5));
  const h = hot.map(([x, y, k]) => [x / k, y / k]); hot.forEach((b) => b.fill(0));
  const shifts = spreadOn ? S.READ.shifts.map((k) => X.g_read(k)) : [];   // how far each bath's own temperature stands from the walk's
  rows.push([q * every, av[0], sd, ...av.slice(1), o, h, shifts]);
  appendFileSync(file, `${(q * every).toFixed(1).padStart(6)} ps  walls ${av[0].toFixed(3)} sides ${sd.toFixed(3)} GPa  middle ${av[1].toFixed(4)} layers ${av[2].toFixed(4)} g/cm3  height ${av[3].toFixed(3)} A  ${av[4].toFixed(3)} kJ/mol  ${av[5].toFixed(1)} K  order ${o.map((x) => x.toFixed(2)).join(' ')}  heats ${h.map((x) => `${x[0].toFixed(0)}/${x[1].toFixed(0)}`).join(' ')}  shifts ${shifts.map((x) => x.toFixed(0)).join(' ')}  ${cpu().toFixed(0)} s\n`);
}
writeFileSync(`${out}/${name}.json`, JSON.stringify({ name, kind, kelvin, want, a, na, nz, n, seed, tau, mode, settle, side, walls: walls(), rows, r: Array.from(S.nine(m, S.R5), (x) => Math.round(x * 1e6) / 1e6) }));
appendFileSync(file, 'ended\n');
