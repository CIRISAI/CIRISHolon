// A crystal of the kernel's own water between its two walls: ice VI or ice VII, spread or classical, the walls steered to a
// push or held where they stand. The final law, on trial in scratch.
// usage: node ice.mjs NAME KIND KELVIN GPA PS a c na nz stacks seed [--settle ps] [--tau fs] [--mode spread|classical]
//   (heard: the classical walk, which hears what the spread would add)
//   [--hold LO,HI] [--from FILE.json] [--every ps] [--out DIR]
// A row: the walls' push, the sides' push, the density by the stretch of the crystal's heights (its inner three fifths), the
// gap between the walls, the place's energy, the motion's K, the whole energy E = V + 3RT + K, the temperature, the mean
// square of the inner waters' distance from their places, and the mean cosine of a water's own axis with the laid one.
import { drawn, places, laid, relay, energy, W, G, S, GPA, R, KW, FLOOR, CEIL } from './lib7e.mjs';
import { appendFileSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const E5 = await import(new URL('./kernel/kept5e.mjs', import.meta.url).href);
const v = process.argv.slice(2), flag = (n, or) => (v.includes(n) ? v[v.indexOf(n) + 1] : or);
const [name, kind] = v, [kelvin, want, ps, a, c, na, nz, stacks, seed] = v.slice(2, 11).map(Number), side = na * a;
const mode = flag('--mode', 'spread'), tau = Number(flag('--tau', mode === 'spread' ? 5 : 2.5)) / 1000, every = Number(flag('--every', 1));
const settle = Number(flag('--settle', 1.5)), out = flag('--out', 'ices'), hold = flag('--hold', null), from = flag('--from', null);
mkdirSync(out, { recursive: true });
let r0;
if (kind === 'vii' || kind === 'liquid') r0 = places(drawn(na, nz, seed), a, stacks);
else throw new Error('vii or liquid');
if (kind === 'vii' && Math.abs(c - a) > 1e-9) for (let q = 0; q < r0.length / 9; q++) { const z = r0[9 * q + 2], u = z * (c / a - 1); for (const k of [2, 5, 8]) r0[9 * q + k] += u; }
const MASS = [15.9994, 1.00794, 1.00794], TOT = 18.01528, n = r0.length / 9, area = side * side;
const com = (f, k) => Array.from({ length: n }, (_, q) => (MASS[0] * f[9 * q + k] + MASS[1] * (f[9 * q + 3 + k] + f[9 * q + 6 + k])) / TOT);
const lay = [0, 1, 2].map((k) => com(r0, k)), zlo = Math.min(...lay[2]), zhi = Math.max(...lay[2]), per = (nz * stacks * c * area) / n;
const inner = lay[2].map((z) => z > zlo + 0.2 * (zhi - zlo) && z < zhi - 0.2 * (zhi - zlo)), axis = (f, q) => { const x = [0, 1, 2].map((k) => 0.5 * (f[9 * q + 3 + k] + f[9 * q + 6 + k]) - f[9 * q + k]), l = Math.hypot(...x); return x.map((y) => y / l); };
const axes = Array.from({ length: n }, (_, q) => axis(r0, q));
let start = r0, gap0 = [zlo - 0.5, zhi + 0.5];
if (from) { const j = JSON.parse(readFileSync(from, 'utf8')); start = Float64Array.from(j.r); gap0 = j.walls; if (j.n !== n || Math.abs(j.side - side) > 1e-9) throw new Error('not the same crystal'); }
if (hold) gap0 = hold.split(',').map(Number);
const m = laid(start, side, gap0), { X, d } = m; if (X.m_n() !== n) throw new Error('the count');
const walls = () => [d.getFloat64(FLOOR, true), d.getFloat64(CEIL, true)];
const pushes = (z) => { const [lo, hi] = walls(); let p = 0, q = 0; for (const x of z) { if (x < lo) p += KW * (lo - x); if (x > hi) q += KW * (x - hi); } return [p, q].map((x) => (x / area) * GPA); };
const pressed = (z) => { const [lo, hi] = walls(); let e = 0; for (const x of z) { if (x < lo) e += 0.5 * KW * (lo - x) ** 2; if (x > hi) e += 0.5 * KW * (x - hi) ** 2; } return e / n; };
const STRAIN = 0.002, twins = new Map(); let spreadOn = false;
const sideOf = (rho) => {
  const e = [-STRAIN, STRAIN].map((s) => {
    if (!twins.has(s)) twins.set(s, laid(S.nine(m, S.R5), side * (1 + s), walls())); const t = twins.get(s);
    if (spreadOn) return [1, -1].map((sg) => { S.need(X.g_side(sg, 1 + s) === n, 'g_side', m); const b = X.g_base() + S.SIDE; relay(t, new Float64Array(m.u8.slice(b, b + 72 * n).buffer), walls()); return t.X.m_e_pot() / n; }).reduce((x, y) => 0.5 * (x + y));
    const p = S.nine(m, S.R5), q = p.slice(); for (let w = 0; w < n; w++) for (let k = 0; k < 2; k++) { const mid = (MASS[0] * p[9 * w + k] + MASS[1] * (p[9 * w + 3 + k] + p[9 * w + 6 + k])) / TOT; for (let j = 0; j < 3; j++) q[9 * w + 3 * j + k] += s * mid; }
    relay(t, q, walls()); return t.X.m_e_pot() / n; });
  return ((2 * R * kelvin - (e[1] - e[0]) / (2 * STRAIN)) / (2 * (W / rho))) * GPA;
};
// the stretch of the heights over the laid ones, and the waters' distance from their places, by the inner waters
const looks = (f) => { const p = [0, 1, 2].map((k) => com(f, k)); let k = 0, zm = 0, lm = 0; for (let q = 0; q < n; q++) if (inner[q]) { k++; zm += p[2][q]; lm += lay[2][q]; } zm /= k; lm /= k;
  let u = 0, w = 0; for (let q = 0; q < n; q++) if (inner[q]) { u += (lay[2][q] - lm) * (p[2][q] - zm); w += (lay[2][q] - lm) ** 2; } const st = u / w;
  const wrap = (x) => x - side * Math.round(x / side); let dx = 0, dy = 0; for (let q = 0; q < n; q++) if (inner[q]) { dx += wrap(p[0][q] - lay[0][q]); dy += wrap(p[1][q] - lay[1][q]); } dx /= k; dy /= k;
  let far = 0, turn = 0; for (let q = 0; q < n; q++) if (inner[q]) { far += wrap(p[0][q] - lay[0][q] - dx) ** 2 + wrap(p[1][q] - lay[1][q] - dy) ** 2 + (p[2][q] - zm - st * (lay[2][q] - lm)) ** 2; const x = axis(f, q); turn += x[0] * axes[q][0] + x[1] * axes[q][1] + x[2] * axes[q][2]; }
  return [W / (per * st), far / k, turn / k]; };
const file = `${out}/${name}.txt`, cpu = () => { const q = process.cpuUsage(); return (q.user + q.system) / 1e6; };
writeFileSync(file, `${name}: ${kind}, ${n} waters, ${kelvin} K, ${want} GPa, a ${a} c ${c}, ${na} x ${na} x ${nz} x ${stacks}, seed ${seed}, ${1000 * tau} fs, ${mode}, settled ${settle} ps${hold ? ', walls held' : ''}\n`);
const beat = (t, k, th, dt = tau) => { if (!spreadOn) { S.need(X.o_beat(dt, 1, 1) === 0, 'o_beat', m); X.m_set_bath(1, k, th); X.k_hold(0); } S.need(X.k_steps(Math.max(1, Math.round(t / dt))) === 0, 'k_steps', m); };
const stiff = kind === 'liquid' ? 3 + 6 * want : 22 + 4 * want, steer = (p) => { if (hold) return; const [lo, hi] = walls(), h = hi - lo, miss = 0.5 * (p[0] + p[1]) - want, by = Math.max(-(kind === 'liquid' ? 0.15 : 0.05), Math.min(kind === 'liquid' ? 0.15 : 0.05, (0.1 / stiff) * miss * h)); d.setFloat64(CEIL, hi + 0.5 * by, true); d.setFloat64(FLOOR, lo - 0.5 * by, true); };
const run = (t, k, th, dt) => { for (let i = 0; i < Math.round(t / 0.025); i++) { beat(0.025, k, th, dt); steer(pushes(com(S.nine(m, S.R5), 2))); } };
if (!from) for (const [k, t] of [[Math.min(50, kelvin), 0.1], ...(kelvin > 150 ? [[150, 0.1]] : []), [Math.min(300, kelvin), 0.2], ...(kelvin > 300 ? [[kelvin, 0.2]] : [])]) run(t, k, 0.05, 0.001);
if (kind === 'liquid') { run(0.8, 1500, 0.05, 0.001); run(0.3, Math.max(kelvin, 800), 0.05, 0.0025); }
const BATH = flag('--bath', '10,40').split(',').map(Number);
const wide = flag('--widths', 'own') === 'own' ? 'own' : flag('--widths').split(',').map(Number);
const early = mode === 'spread' ? Math.min(0.5, settle) : settle; run(early, kelvin, 0.05, 0.0025);
if (mode === 'spread') { S.need(X.o_beat(tau, 1, 1) === 0, 'o_beat', m); X.m_set_bath(1, kelvin, 0.05); X.k_hold(0);
  S.spread(m, { kind: 1, seed, widths: wide, kelvin, keep: 200, hold: 1, every: 20, mode: 1, bath: BATH }); spreadOn = true; run(settle - early, kelvin, 0.05); }
if (mode === 'heard') { S.need(X.o_beat(tau, 1, 1) === 0, 'o_beat', m); X.m_set_bath(1, kelvin, 0.05); X.k_hold(0); S.spread(m, { kind: 1, seed, widths: wide, kelvin, keep: 200, hold: 1, every: 20, mode: 2, bath: BATH }); run(0.5, kelvin, 0.05); }
const sums = mode !== 'classical';
const rows = [], body = sums ? E5.bodyOf(X) : null;
for (let q = 1; q <= Math.round(ps / every); q++) {
  const at = [], sides = [], N = Math.round(every / 0.025), was = sums ? E5.mark(X) : null;
  for (let i = 1; i <= N; i++) { beat(0.025, kelvin, 0.05); const f = S.nine(m, S.R5), z = com(f, 2), p = pushes(z), [lo, hi] = walls(), [rho, far, turn] = looks(f); if (i % 2 === 0) at.push([0.5 * (p[0] + p[1]), rho, hi - lo, energy(m) - pressed(z), pressed(z), X.m_temp(), far, turn]); if (i % 10 === 0) sides.push(sideOf(rho)); steer(p); }
  const av = at[0].map((_, k) => at.reduce((s, x) => s + x[k], 0) / at.length), sd = sides.reduce((s, x) => s + x, 0) / sides.length;
  const b = sums ? E5.between(was, E5.mark(X), n) : null, K = b && spreadOn ? b.K : 0, phi = b ? E5.phi(b, body, kelvin) : 0, gap = b ? b.gap : NaN, whole = av[3] + av[4] + 3 * R * kelvin + K;
  const shifts = sums ? S.READ.shifts.map((k) => X.g_read(k)) : [];
  rows.push([q * every, av[0], sd, av[1], av[2], av[3], av[4], K, whole, av[5], av[6], av[7], gap, phi, ...(b ? [...b.k, ...b.a, ...b.heats, ...shifts] : [])]);
  appendFileSync(file, `${(q * every).toFixed(1).padStart(6)} ps  walls ${av[0].toFixed(3)} sides ${sd.toFixed(3)} GPa  ${av[1].toFixed(4)} g/cm3  gap ${av[2].toFixed(3)} A  V ${av[3].toFixed(3)} wall ${av[4].toFixed(3)} K ${K.toFixed(3)} E ${whole.toFixed(3)} kJ/mol  ${av[5].toFixed(1)} K  far ${av[6].toFixed(4)} A2 turn ${av[7].toFixed(3)}  Vs-V ${gap.toFixed(3)} phi ${phi.toFixed(3)}  springs ${b ? b.k.map((x) => x.toFixed(0)).join(' ') : ''}  widths ${b ? b.a.map((x) => x.toExponential(4)).join(' ') : ''}  heats ${b ? b.heats.map((x) => x.toFixed(1)).join(' ') : ''}  shifts ${shifts.map((x) => x.toFixed(1)).join(' ')}  ${cpu().toFixed(0)} s\n`);
}
writeFileSync(`${out}/${name}.json`, JSON.stringify({ name, kind, kelvin, want, a, c, na, nz, stacks, n, seed, tau, mode, settle, side, walls: walls(), rows, r: Array.from(S.nine(m, S.R5), (x) => Math.round(x * 1e6) / 1e6) }));
appendFileSync(file, 'ended\n');
