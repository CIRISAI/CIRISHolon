// A walk of core7.mjs taken further from its last places: fresh speeds, 0.3 ps that wake them, 0.3 ps of settling, then the spread begun
// anew with the seed 7 on, and rows as core7.mjs's. A core that has no crystal left is not walked: its order is under 1.5 at its end.
// usage: node on7.mjs NAME_on PS [--out DIR]     NAME.json is read from DIR
import { laid, energy, W, S, GPA, KW, FLOOR, CEIL } from './lib7.mjs';
import { appendFileSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
const v = process.argv.slice(2), flag = (n, or) => (v.includes(n) ? v[v.indexOf(n) + 1] : or), out = flag('--out', 'core');
const [name] = v, ps = Number(v[1]), from = name.replace(/_on$/, ''), at0 = `${out}/${from}.json`, file = `${out}/${name}.txt`;
if (from === name || !existsSync(at0)) throw new Error(`no first stage ${at0}`);
const J = JSON.parse(readFileSync(at0, 'utf8')), { ice, kelvin, want, a, c, na, nz, tau, mode, side } = J, seed = J.seed + 7, settle = 0.3;
const last = J.rows.at(-1)[9], has = (10 * last.reduce((s, x) => s + x, 0)) / last.length;
if (has < 1.5) { writeFileSync(file, `${name}: no crystal is left, order ${has.toFixed(2)}\nended\n`); process.exit(0); }
const m = laid(Float64Array.from(J.r), side, J.walls), { X, d } = m, n = X.m_n(), area = side * side, MASS = [15.9994, 1.00794, 1.00794], TOT = 18.01528;
const zOf = (f) => Array.from({ length: n }, (_, q) => (MASS[0] * f[9 * q + 2] + MASS[1] * (f[9 * q + 5] + f[9 * q + 8])) / TOT);
const walls = () => [d.getFloat64(FLOOR, true), d.getFloat64(CEIL, true)];
const pushes = (z) => { const [lo, hi] = walls(); let p = 0, q = 0; for (const x of z) { if (x < lo) p += KW * (lo - x); if (x > hi) q += KW * (x - hi); } return [p, q].map((x) => (x / area) * GPA); };
const WAVES = ice === 'vii' ? [[1, 1], [1, -1]] : [[2, 2], [2, -2], [4, 0], [0, 4]], TURN = (2 * Math.PI) / a;
const order = (f, z, B) => { const lo = Math.min(...z), hi = Math.max(...z) + 1e-9, sum = Array.from({ length: B }, () => new Float64Array(2 * WAVES.length + 1));
  for (let q = 0; q < n; q++) { const b = sum[Math.floor((B * (z[q] - lo)) / (hi - lo))]; WAVES.forEach(([h, k], w) => { const x = TURN * (h * f[9 * q] + k * f[9 * q + 1]); b[2 * w] += Math.cos(x); b[2 * w + 1] += Math.sin(x); }); b[2 * WAVES.length]++; }
  return sum.map((b) => { const k = b[2 * WAVES.length]; return k ? WAVES.reduce((s, _, w) => s + Math.hypot(b[2 * w], b[2 * w + 1]), 0) / WAVES.length / k : 0; }); };
const middle = (z) => { const s = [...z].sort((x, y) => x - y), lo = s[Math.floor(n * 0.02)], hi = s[Math.ceil(n * 0.98) - 1], mid = 0.5 * (lo + hi), w = 0.25 * (hi - lo), k = z.filter((x) => Math.abs(x - mid) < w).length; return (k * W) / (2 * w * area); };
const cpu = () => { const q = process.cpuUsage(); return (q.user + q.system) / 1e6; };
writeFileSync(file, `${name}: ${from} further, ${ice}, ${n} waters, ${kelvin} K, ${want} GPa, seed ${seed}, order ${has.toFixed(2)} at its beginning\n`);
let spreadOn = false;
const beat = (t, k, th, dt = tau) => { if (!spreadOn) { S.need(X.o_beat(dt, 1, 1) === 0, 'o_beat', m); X.m_set_bath(1, k, th); X.k_hold(0); } S.need(X.k_steps(Math.max(1, Math.round(t / dt))) === 0, 'k_steps', m); };
const touch = (z) => { const [lo, hi] = walls(); let k = 0; for (const x of z) if (x < lo || x > hi) k++; return Math.max(k, 6); };
const steer = (z) => { const [lo, hi] = walls(), p = pushes(z), miss = 0.5 * (p[0] + p[1]) - want, by = Math.max(-0.05, Math.min(0.05, (0.3 * miss * 4 * area) / (KW * GPA * touch(z)))); d.setFloat64(CEIL, hi + 0.5 * by, true); d.setFloat64(FLOOR, lo - 0.5 * by, true); };
const run = (t, k, th, dt) => { for (let i = 0; i < Math.round(t / 0.025); i++) { beat(0.025, k, th, dt); steer(zOf(S.nine(m, S.R5))); } };
run(0.3, kelvin, 0.02, 0.0025); run(settle, kelvin, 0.05, 0.0025);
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
writeFileSync(`${out}/${name}.json`, JSON.stringify({ name, kind: 'oncore', from, ice, kelvin, want, a, c, na, nz, n, seed, tau, mode, settle, side, walls: walls(), rows, r: Array.from(S.nine(m, S.R5), (x) => Math.round(x * 1e6) / 1e6) }));
appendFileSync(file, 'ended\n');
