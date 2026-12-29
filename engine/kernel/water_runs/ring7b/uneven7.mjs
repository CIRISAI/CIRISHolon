// core7.mjs with the held middle set off the box's middle: one ice between two melts of its own that are not alike, a thin and a thick
// one, so that one walk tells what a melt's thickness does to a face. All else is core7.mjs's, word for word:
// An ice with its own melt on both sides, pressed between the walk's two walls. In press7.mjs's and front6.mjs's fronts the crystal
// stands on a wall, and the wall takes order from it at every heat below the melting too, so the whole order falls where the front
// itself stands still. Here no crystal touches a wall and both of its faces are fronts. The final law, the spread walk.
// usage: node uneven7.mjs NAME vii|vi KELVIN GPA PS a c na nz seed [--keep share] [--at share] [--settle ps] [--tau fs] [--mode spread|bare] [--out DIR]
// --at is the place of the held part's middle as a share of the waters from below, 0.5 in core7.mjs. c is read for ice VI alone. The middle share of the waters, 0.42, is held while the rest is molten at 1,500 K for 1 ps.
// A row: the time, the walls' push, the density in the middle, the height, the energy, the heat, the order by ten slices of the height at
// the row's end as the fronts' hosts read it, and by 24 slices as the mean of the row's looks, 50 fs apart.
import { drawn, places, laid, energy, W, G, S, GPA, KW, FLOOR, CEIL } from './lib7.mjs';
import { crystal, SITES } from './lib6.mjs';
import { appendFileSync, writeFileSync, mkdirSync } from 'node:fs';
const v = process.argv.slice(2), flag = (n, or) => (v.includes(n) ? v[v.indexOf(n) + 1] : or);
const [name, ice] = v, [kelvin, want, ps, a, c, na, nz, seed] = v.slice(2, 10).map(Number), side = na * a, kind = 'core';
const tau = Number(flag('--tau', 5)) / 1000, mode = flag('--mode', 'spread'), settle = Number(flag('--settle', 1)), keep = Number(flag('--keep', 0.42)), mid0 = Number(flag('--at', 0.5)), out = flag('--out', 'core');
mkdirSync(out, { recursive: true });
const r0 = ice === 'vii' ? places(drawn(na, nz, seed), a) : crystal(SITES, a, c, na, nz, seed).r;
let zlo = Infinity, zhi = -Infinity; for (let i = 2; i < r0.length; i += 9) { zlo = Math.min(zlo, r0[i]); zhi = Math.max(zhi, r0[i]); }
const m = laid(r0, side, [zlo - 0.5, zhi + 0.5]), { X, d } = m, n = X.m_n(), area = side * side, MASS = [15.9994, 1.00794, 1.00794], TOT = 18.01528;
const zOf = (f) => Array.from({ length: n }, (_, q) => (MASS[0] * f[9 * q + 2] + MASS[1] * (f[9 * q + 5] + f[9 * q + 8])) / TOT);
const walls = () => [d.getFloat64(FLOOR, true), d.getFloat64(CEIL, true)];
const pushes = (z) => { const [lo, hi] = walls(); let p = 0, q = 0; for (const x of z) { if (x < lo) p += KW * (lo - x); if (x > hi) q += KW * (x - hi); } return [p, q].map((x) => (x / area) * GPA); };
// the order across the sides: ice VII by the waves (1,1) and (1,-1) of the cell's sides, ice VI by (2,2), (2,-2), (4,0) and (0,4)
const WAVES = ice === 'vii' ? [[1, 1], [1, -1]] : [[2, 2], [2, -2], [4, 0], [0, 4]], TURN = (2 * Math.PI) / a;
const order = (f, z, B) => { const lo = Math.min(...z), hi = Math.max(...z) + 1e-9, sum = Array.from({ length: B }, () => new Float64Array(2 * WAVES.length + 1));
  for (let q = 0; q < n; q++) { const b = sum[Math.floor((B * (z[q] - lo)) / (hi - lo))]; WAVES.forEach(([h, k], w) => { const x = TURN * (h * f[9 * q] + k * f[9 * q + 1]); b[2 * w] += Math.cos(x); b[2 * w + 1] += Math.sin(x); }); b[2 * WAVES.length]++; }
  return sum.map((b) => { const k = b[2 * WAVES.length]; return k ? WAVES.reduce((s, _, w) => s + Math.hypot(b[2 * w], b[2 * w + 1]), 0) / WAVES.length / k : 0; }); };
const middle = (z) => { const s = [...z].sort((x, y) => x - y), lo = s[Math.floor(n * 0.02)], hi = s[Math.ceil(n * 0.98) - 1], mid = 0.5 * (lo + hi), w = 0.25 * (hi - lo), k = z.filter((x) => Math.abs(x - mid) < w).length; return (k * W) / (2 * w * area); };
const file = `${out}/${name}.txt`, cpu = () => { const q = process.cpuUsage(); return (q.user + q.system) / 1e6; };
writeFileSync(file, `${name}: ${ice} between its melt, ${n} waters, ${kelvin} K, ${want} GPa, a ${a} c ${c}, ${na} x ${na} x ${nz}, seed ${seed}, kept ${keep} at ${mid0}, ${1000 * tau} fs, ${mode}, settled ${settle} ps\n`);
let spreadOn = false;
const beat = (t, k, th, dt = tau) => { if (!spreadOn) { S.need(X.o_beat(dt, 1, 1) === 0, 'o_beat', m); X.m_set_bath(1, k, th); X.k_hold(0); } S.need(X.k_steps(Math.max(1, Math.round(t / dt))) === 0, 'k_steps', m); };
// the walls steered every 25 fs: three tenths of the move that the springs of the waters at the walls would undo the miss with
const touch = (z) => { const [lo, hi] = walls(); let k = 0; for (const x of z) if (x < lo || x > hi) k++; return Math.max(k, 6); };
const steer = (z) => { const [lo, hi] = walls(), p = pushes(z), miss = 0.5 * (p[0] + p[1]) - want, by = Math.max(-0.05, Math.min(0.05, (0.3 * miss * 4 * area) / (KW * GPA * touch(z)))); d.setFloat64(CEIL, hi + 0.5 * by, true); d.setFloat64(FLOOR, lo - 0.5 * by, true); };
const run = (t, k, th, dt) => { for (let i = 0; i < Math.round(t / 0.025); i++) { beat(0.025, k, th, dt); steer(zOf(S.nine(m, S.R5))); } };
for (const [k, t] of [[50, 0.1], [150, 0.1], [Math.min(300, kelvin), 0.2], ...(kelvin > 300 ? [[kelvin, 0.2]] : [])]) run(t, k, 0.05, 0.001);
{ // the two outer parts molten: the middle's waters are set back to their places after each 10 fs
  const at = S.nine(m, S.R5), z0 = zOf(at), s = [...z0].sort((x, y) => x - y), one = s[Math.round(n * (mid0 - (0.5 * keep)))], two = s[Math.round(n * (mid0 + (0.5 * keep)))], held = z0.map((z) => z >= one && z < two);
  for (let i = 0; i < 100; i++) { beat(0.01, 1500, 0.05, 0.001); const p = S.nine(m, S.R5), u = S.nine(m, S.V5); held.forEach((is, q) => { if (is) { p.set(at.subarray(9 * q, 9 * q + 9), 9 * q); u.fill(0, 9 * q, 9 * q + 9); } }); S.lay(m, S.R5, p); S.lay(m, S.V5, u); if (i % 3 === 0) steer(zOf(p)); }
  G.passAt(m); run(settle, kelvin, 0.05, 0.0025);
}
S.need(X.o_beat(tau, 1, 1) === 0, 'o_beat', m); X.m_set_bath(1, kelvin, 0.05); X.k_hold(0);
S.spread(m, { kind: 1, seed, widths: mode === 'bare' ? [0, 0, 0, 0] : 'own', kelvin, keep: 200, hold: 1, every: 20, mode: 1, bath: [10, 40] }); spreadOn = true;
const rows = [], FINE = 24;
for (let q = 1; q <= Math.round(ps); q++) {
  const at = [], fine = new Float64Array(FINE);
  for (let i = 1; i <= 40; i++) { beat(0.025, kelvin, 0.05); const f = S.nine(m, S.R5), z = zOf(f), p = pushes(z), [lo, hi] = walls(); at.push([0.5 * (p[0] + p[1]), middle(z), hi - lo, energy(m), X.m_temp()]); if (i % 2 === 0) order(f, z, FINE).forEach((x, b) => { fine[b] += x / 20; }); steer(z); }
  const av = at[0].map((_, k) => at.reduce((s, x) => s + x[k], 0) / at.length), f = S.nine(m, S.R5), o = order(f, zOf(f), 10);
  rows.push([q, av[0], null, av[1], null, av[2], av[3], av[4], o, Array.from(fine)]);
  appendFileSync(file, `${q.toFixed(1).padStart(6)} ps  walls ${av[0].toFixed(3)} GPa  middle ${av[1].toFixed(4)} g/cm3  height ${av[2].toFixed(3)} A  ${av[3].toFixed(3)} kJ/mol  ${av[4].toFixed(1)} K  order ${o.map((x) => x.toFixed(2)).join(' ')}  fine ${Array.from(fine, (x) => x.toFixed(3)).join(' ')}  ${cpu().toFixed(0)} s\n`);
}
writeFileSync(`${out}/${name}.json`, JSON.stringify({ name, kind, ice, kelvin, want, a, c, na, nz, n, seed, tau, mode, settle, keep, at: mid0, side, walls: walls(), rows, r: Array.from(S.nine(m, S.R5), (x) => Math.round(x * 1e6) / 1e6) }));
appendFileSync(file, 'ended\n');
