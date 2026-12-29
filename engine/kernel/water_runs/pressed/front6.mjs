// Ice VI beside its own melt, pressed between the two walls: which side grows tells on which side of the melting line the
// place lies. The final law, on trial.
// usage: node front6.mjs NAME KELVIN GPA PS a c na nz stacks seed [--settle ps] [--tau fs] [--mode spread|classical] [--every ps] [--out DIR]
//        node front6.mjs PS --on FILE.json [the same flags]     a finished walk taken further from its places, with fresh speeds
// The walls are steered as go_on.mjs steers them, and every look is read. A row is press7.mjs's: time, the walls' push, the
// sides' (none here), the density in the middle, by the crystal's layers (none here), the height between the walls, the
// energy, the temperature, the order by height: the mean of the four waves (2,2), (2,-2), (4,0) and (0,4) of the cell's sides.
import { laid, energy, W, G, S, GPA, KW, FLOOR, CEIL } from './lib7.mjs';
import { crystal, SITES } from './lib6.mjs';
import { appendFileSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const v = process.argv.slice(2), flag = (n, or) => (v.includes(n) ? v[v.indexOf(n) + 1] : or);
const ON = flag('--on', null), J = ON ? JSON.parse(readFileSync(ON)) : null;
const name = J ? J.name : v[0], kind = 'front6';
const [kelvin, want, ps, a, c, na, nz, stacks, seed] = J ? [J.kelvin, J.want, Number(v[0]), J.a, J.c, J.na, J.nz, J.stacks, J.seed + 7] : v.slice(1, 10).map(Number), side = na * a;
const tau = Number(flag('--tau', 5)) / 1000, every = Number(flag('--every', 1)), mode = flag('--mode', 'spread'), settle = Number(flag('--settle', 1)), out = flag('--out', 'grid');
mkdirSync(out, { recursive: true });
const fresh = () => {
  const x0 = crystal(SITES, a, c, na, nz, seed), r = new Float64Array(9 * x0.n * stacks); for (let s = 0; s < stacks; s++) for (let i = 0; i < 9 * x0.n; i++) r[9 * x0.n * s + i] = x0.r[i] + (i % 3 === 2 ? s * nz * c : 0);
  let zlo = Infinity, zhi = -Infinity; for (let i = 2; i < r.length; i += 9) { zlo = Math.min(zlo, r[i]); zhi = Math.max(zhi, r[i]); }
  return laid(r, side, [zlo - 0.5, zhi + 0.5]); };
const m = J ? laid(new Float64Array(J.r), side, J.walls) : fresh(), { X, d } = m, n = X.m_n(), area = side * side, MASS = [15.9994, 1.00794, 1.00794], TOT = 18.01528;
const zOf = (f) => Array.from({ length: n }, (_, q) => (MASS[0] * f[9 * q + 2] + MASS[1] * (f[9 * q + 5] + f[9 * q + 8])) / TOT);
const walls = () => [d.getFloat64(FLOOR, true), d.getFloat64(CEIL, true)];
const pushes = (z) => { const [lo, hi] = walls(); let p = 0, q = 0; for (const x of z) { if (x < lo) p += KW * (lo - x); if (x > hi) q += KW * (x - hi); } return [p, q].map((x) => (x / area) * GPA); };
let spreadOn = false;
const WAVES = [[2, 2], [2, -2], [4, 0], [0, 4]];
const order = (f) => { const z = zOf(f), lo = Math.min(...z), hi = Math.max(...z) + 1e-9, B = 10, sum = Array.from({ length: B }, () => new Float64Array(9)), g = (2 * Math.PI) / a;
  for (let q = 0; q < n; q++) { const b = sum[Math.floor((B * (z[q] - lo)) / (hi - lo))]; WAVES.forEach(([h, k], w) => { const x = g * (h * f[9 * q] + k * f[9 * q + 1]); b[2 * w] += Math.cos(x); b[2 * w + 1] += Math.sin(x); }); b[8]++; }
  return sum.map((b) => (b[8] ? WAVES.reduce((s, _, w) => s + Math.hypot(b[2 * w], b[2 * w + 1]), 0) / 4 / b[8] : 0)); };
const middle = (z) => { const s = [...z].sort((x, y) => x - y), lo = s[Math.floor(n * 0.02)], hi = s[Math.ceil(n * 0.98) - 1], mid = 0.5 * (lo + hi), w = 0.25 * (hi - lo), k = z.filter((x) => Math.abs(x - mid) < w).length; return (k * W) / (2 * w * area); };
const layers = () => NaN;
const file = `${out}/${name}.txt`, cpu = () => { const q = process.cpuUsage(); return (q.user + q.system) / 1e6; };
writeFileSync(file, `${name}: ${kind}, ${n} waters, ${kelvin} K, ${want} GPa, a ${a} c ${c}, ${na} x ${na} x ${nz} x ${stacks}, seed ${seed}, ${1000 * tau} fs, ${mode}, settled ${settle} ps\n`);
const beat = (t, k, th, dt = tau) => { if (!spreadOn) { S.need(X.o_beat(dt, 1, 1) === 0, 'o_beat', m); X.m_set_bath(1, k, th); X.k_hold(0); } S.need(X.k_steps(Math.max(1, Math.round(t / dt))) === 0, 'k_steps', m); };
// the walls steered every 25 fs: the gap gives a tenth of what its push misses, by a stiffness of the water at that push
const touch = (z) => { const [lo, hi] = walls(); let c = 0; for (const x of z) if (x < lo || x > hi) c++; return Math.max(c, 6); };
const steer = (p, z) => { const [lo, hi] = walls(), miss = 0.5 * (p[0] + p[1]) - want, by = Math.max(-0.05, Math.min(0.05, (0.3 * miss * 4 * area) / (KW * GPA * touch(z)))); d.setFloat64(CEIL, hi + 0.5 * by, true); d.setFloat64(FLOOR, lo - 0.5 * by, true); };
const run = (t, k, th, dt) => { for (let i = 0; i < Math.round(t / 0.025); i++) { beat(0.025, k, th, dt); const z = zOf(S.nine(m, S.R5)); steer(pushes(z), z); } };
if (J) { run(0.3, kelvin, 0.02, 0.0025); run(settle, kelvin, 0.05, 0.0025); }
else for (const [k, t] of [[50, 0.1], [150, 0.1], [Math.min(300, kelvin), 0.2], ...(kelvin > 300 ? [[kelvin, 0.2]] : [])]) run(t, k, 0.05, 0.001);
if (!J) { // the upper half molten: the lower waters are set back to their places after each 10 fs
  const at = S.nine(m, S.R5), z0 = zOf(at), s = [...z0].sort((x, y) => x - y), cut = s[Math.floor(n / 2)], low = z0.map((z) => z < cut);
  for (let i = 0; i < 100; i++) { beat(0.01, 1500, 0.05, 0.001); const p = S.nine(m, S.R5), u = S.nine(m, S.V5); low.forEach((is, q) => { if (is) { p.set(at.subarray(9 * q, 9 * q + 9), 9 * q); u.fill(0, 9 * q, 9 * q + 9); } }); S.lay(m, S.R5, p); S.lay(m, S.V5, u); if (i % 3 === 0) { const z = zOf(p); steer(pushes(z), z); } }
  G.passAt(m); run(settle, kelvin, 0.05, 0.0025);
}
if (mode === 'spread') {
  S.need(X.o_beat(tau, 1, 1) === 0, 'o_beat', m); X.m_set_bath(1, kelvin, 0.05); X.k_hold(0);
  S.spread(m, { kind: 1, seed, widths: 'own', kelvin, keep: 200, hold: 1, every: 20, mode: 1, bath: [10, 40] }); spreadOn = true;
}
const rows = [];
for (let q = 1; q <= Math.round(ps / every); q++) {
  const at = [], sides = [], N = Math.round(every / 0.025);
  for (let i = 1; i <= N; i++) { beat(0.025, kelvin, 0.05); const f = S.nine(m, S.R5), z = zOf(f), p = pushes(z), [lo, hi] = walls(); at.push([0.5 * (p[0] + p[1]), middle(z), layers(f), hi - lo, energy(m), X.m_temp()]);  steer(p, z); }
  const av = at[0].map((_, c) => at.reduce((s, x) => s + x[c], 0) / at.length), sd = sides.length ? sides.reduce((s, x) => s + x, 0) / sides.length : NaN, o = order(S.nine(m, S.R5));
  rows.push([q * every, av[0], sd, ...av.slice(1), o]);
  appendFileSync(file, `${(q * every).toFixed(1).padStart(6)} ps  walls ${av[0].toFixed(3)} sides ${sd.toFixed(3)} GPa  middle ${av[1].toFixed(4)} layers ${av[2].toFixed(4)} g/cm3  height ${av[3].toFixed(3)} A  ${av[4].toFixed(3)} kJ/mol  ${av[5].toFixed(1)} K  order ${o.map((x) => x.toFixed(2)).join(' ')}  ${cpu().toFixed(0)} s\n`);
}
writeFileSync(`${out}/${name}.json`, JSON.stringify({ name, kind, kelvin, want, a, c, na, nz, stacks, n, seed, tau, mode, settle, side, walls: walls(), rows, r: Array.from(S.nine(m, S.R5), (x) => Math.round(x * 1e6) / 1e6) }));
appendFileSync(file, 'ended\n');
