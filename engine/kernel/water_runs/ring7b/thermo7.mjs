// At what heat a walk draws its places: for each kind of motion (travel, the three turnings) the mean square of a water's whole push or
// moment over the mean spring it stands in. Where the places are drawn by exp(-U/kT), U the potential the walk is meant to follow
// (the middle's own, or its mean over the spread's draws), <G^2> = kT <spring> for each motion.
// The mean push over the draws is read free of the draws' own scatter: products of two draws, never a draw with itself. The spring is
// read by moving every water a little at once, up or down by a coin, and back (the trace of the second slopes by coins).
// --mode plain walks as the classical fronts do: the module's own step and one rescaling bath for every motion.
// usage: node thermo7.mjs NAME KIND KELVIN GPA PS a na nz seed [--mode spread|bare|heard|plain] [--tau fs] [--bath 10,40] [--widths own|w0,w1,w2,w3]
//        [--settle ps] [--from FILE.json] [--draws 4] [--each ps] [--out DIR]
import { appendFileSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { drawn, places, laid, energy, rng, W, G, S, GPA, R, KW, FLOOR, CEIL } from './lib7e.mjs';
const E5 = await import((process.env.KERNEL_DIR || new URL('./kernel/', import.meta.url).pathname) + 'kept5e.mjs');
const v = process.argv.slice(2), flag = (n, or) => (v.includes(n) ? v[v.indexOf(n) + 1] : or);
const [name, kind] = v, [kelvin, want, ps, a, na, nz, seed] = v.slice(2, 9).map(Number), side = na * a, area = side * side;
const mode = flag('--mode', 'spread'), tau = Number(flag('--tau', 5)) / 1000, settle = Number(flag('--settle', 1.5)), D = mode === 'spread' ? Number(flag('--draws', 4)) : 1, each = Number(flag('--each', 0.1)), out = flag('--out', 'thermo'), from = flag('--from', '');
const bath = flag('--bath', '10,40').split(',').map(Number), wide = mode === 'bare' ? [0, 0, 0, 0] : flag('--widths', 'own') === 'own' ? 'own' : flag('--widths').split(',').map(Number);
mkdirSync(out, { recursive: true });
const MASS = [15.9994, 1.00794, 1.00794], TOT = 18.01528, KB = 0.0083144626;
let r0 = places(drawn(na, nz, seed), a), gap0 = [-0.5, (nz - 0.5) * a + 0.5];
if (from) { const j = JSON.parse(readFileSync(from, 'utf8')); r0 = Float64Array.from(j.r); gap0 = j.walls; }
const m = laid(r0, side, gap0), { X, d, u8 } = m, n = X.m_n(), n9 = 9 * n;
const zOf = (f) => Array.from({ length: n }, (_, q) => (MASS[0] * f[9 * q + 2] + MASS[1] * (f[9 * q + 5] + f[9 * q + 8])) / TOT);
const walls = () => [d.getFloat64(FLOOR, true), d.getFloat64(CEIL, true)], pushes = (z) => { const [lo, hi] = walls(); let p = 0, q = 0; for (const x of z) { if (x < lo) p += KW * (lo - x); if (x > hi) q += KW * (x - hi); } return [p, q].map((x) => (x / area) * GPA); };
const pressed = (z) => { const [lo, hi] = walls(); let e = 0; for (const x of z) { if (x < lo) e += 0.5 * KW * (lo - x) ** 2; if (x > hi) e += 0.5 * KW * (x - hi) ** 2; } return e / n; };
let spreadOn = false;
const beat = (t, k, th, dt = tau) => { if (!spreadOn) { S.need(X.o_beat(dt, 1, 1) === 0, 'o_beat', m); X.m_set_bath(1, k, th); X.k_hold(0); } S.need(X.k_steps(Math.max(1, Math.round(t / dt))) === 0, 'k_steps', m); };
const stiff = kind === 'liquid' ? 3 + 6 * want : 22 + 4 * want, most = kind === 'liquid' ? 0.15 : 0.05, steer = (p) => { const [lo, hi] = walls(), h = hi - lo, miss = 0.5 * (p[0] + p[1]) - want, by = Math.max(-most, Math.min(most, (0.1 / stiff) * miss * h)); d.setFloat64(CEIL, hi + 0.5 * by, true); d.setFloat64(FLOOR, lo - 0.5 * by, true); };
const run = (t, k, th, dt) => { for (let i = 0; i < Math.round(t / 0.025); i++) { beat(0.025, k, th, dt); steer(pushes(zOf(S.nine(m, S.R5)))); } };
if (!from) { for (const [k, t] of [[50, 0.1], [150, 0.1], [300, 0.2], [kelvin, 0.2]]) run(t, k, 0.05, 0.001); if (kind === 'liquid') { run(0.8, 1500, 0.05, 0.001); run(0.3, Math.max(kelvin, 800), 0.05, 0.0025); } }
run(0.5, kelvin, 0.05, 0.0025);
S.need(X.o_beat(tau, 1, 1) === 0, 'o_beat', m); X.m_set_bath(1, kelvin, 0.05); X.k_hold(0);
if (mode !== 'plain') { S.spread(m, { kind: 1, seed, widths: wide, kelvin, keep: 200, hold: 1, every: 20, mode: mode === 'heard' ? 2 : 1, bath }); spreadOn = true; } run(settle, kelvin, 0.05);
// ---- a look
const cross = (x, y) => [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]], dot = (x, y) => x[0] * y[0] + x[1] * y[1] + x[2] * y[2], unit = (x) => { const l = Math.hypot(...x); return x.map((q) => q / l); };
const frame = (r, o) => { const A = [0, 1, 2].map((k) => r[o + 3 + k] - r[o + k]), B = [0, 1, 2].map((k) => r[o + 6 + k] - r[o + k]), z = unit(A.map((x, k) => x + B[k])), x = unit(A.map((q, k) => q - B[k])), y = cross(z, x), c = [0, 1, 2].map((k) => (MASS[0] * r[o + k] + MASS[1] * (r[o + 3 + k] + r[o + 6 + k])) / TOT); return { x, y, z, c }; };
const F5 = S.F5 ?? (await import((process.env.KERNEL_DIR || new URL('./kernel/', import.meta.url).pathname) + 'scripts5s.mjs')).F5;
// the six pushes of each water: travel along the box's axes, the moments about its own axes
const push = (r) => { const f = new Float64Array(u8.buffer, F5, n9), g = new Float64Array(6 * n); for (let i = 0; i < n; i++) { const o = 9 * i, w = frame(r, o), N = [0, 0, 0]; for (let s = 0; s < 9; s += 3) { const q = cross([r[o + s] - w.c[0], r[o + s + 1] - w.c[1], r[o + s + 2] - w.c[2]], [f[o + s], f[o + s + 1], f[o + s + 2]]); for (let k = 0; k < 3; k++) { g[6 * i + k] += f[o + s + k]; N[k] += q[k]; } } g[6 * i + 3] = dot(N, w.x); g[6 * i + 4] = dot(N, w.y); g[6 * i + 5] = dot(N, w.z); } return g; };
const moved = (r, coin, e) => { const p = r.slice(); for (let i = 0; i < n; i++) { const o = 9 * i, w = frame(r, o), t = [0, 1, 2].map((k) => e * (coin[6 * i + 3] * w.x[k] + coin[6 * i + 4] * w.y[k] + coin[6 * i + 5] * w.z[k])), th = Math.hypot(...t), ax = t.map((q) => q / th), cs = Math.cos(th), sn = Math.sin(th); for (let s = 0; s < 9; s += 3) { const q = [0, 1, 2].map((k) => r[o + s + k] - w.c[k]), y = cross(ax, q), h = dot(ax, q) * (1 - cs); for (let k = 0; k < 3; k++) p[o + s + k] = w.c[k] + e * coin[6 * i + k] + q[k] * cs + y[k] * sn + ax[k] * h; } } return p; };
const base = X.g_base(), coins = rng(1000 + seed), KINDS = [[0, 1, 2], [3], [4], [5]];
const keepers = [[0, 1024], [base, 0x10000], [base + S.OWN, 64 * n], [S.R5, 72 * n], [S.V5, 72 * n], [F5, 72 * n]];
let word = 1000000007n * 20n + 3n;
const at = (r, step) => { S.lay(m, S.R5, r); d.setBigInt64(672, step, true); S.need(X.o_beat(tau, 1, 1) === 0, 'o_beat', m); return push(r); };
function look() {
  const kept = keepers.map(([o, l]) => u8.slice(o, o + l)), r = Float64Array.from(S.nine(m, S.R5)), steps = d.getBigInt64(672, true), g = []; let vs = 0;
  for (let q = 0; q < D; q++) { word += 20n; g.push(at(r, word)); vs += X.m_e_pot() / n / D; }
  const coin = Float64Array.from({ length: 6 * n }, () => (coins() < 0.5 ? -1 : 1)), e = 0.01; word += 20n; const up = at(moved(r, coin, e), word), down = at(moved(r, coin, -e), word);
  const row = KINDS.map((ks) => { let sq = 0, own = 0, k2 = 0; for (let i = 0; i < n; i++) for (const k of ks) { const j = 6 * i + k; let s = 0, o = 0; for (const x of g) { s += x[j]; o += x[j] ** 2; } sq += D > 1 ? (s * s - o) / (D * (D - 1)) : o; own += o / D; k2 -= (coin[j] * (up[j] - down[j])) / (2 * e); } const N = n * ks.length; return [sq / N, k2 / N, own / N]; });
  keepers.forEach(([o], i) => u8.set(kept[i], o)); S.need(X.o_beat(tau, 1, 1) === 0, 'o_beat', m); keepers.forEach(([o], i) => u8.set(kept[i], o)); if (d.getBigInt64(672, true) !== steps) throw new Error('the steps');
  return { row, vs: vs - pressed(zOf(r)) };
}
const file = `${out}/${name}.txt`, cpu = () => { const q = process.cpuUsage(); return (q.user + q.system) / 1e6; };
writeFileSync(file, `${name}: ${kind}, ${n} waters, ${kelvin} K, ${want} GPa, a ${a}, seed ${seed}, ${1000 * tau} fs, ${mode}, baths ${bath}, widths ${wide}, ${D} draws a look\n`);
const looks = [], inertia = [TOT, ...S.READ.moments.map((k) => X.g_read(k))], rate = [bath[0], bath[1], bath[1], bath[1]];
const say = (list, t) => { // the heats of the places, and what the draws' own scatter should add to a bath's heat at its rate
  const M = KINDS.map((_, k) => [0, 1, 2].map((q) => list.reduce((s, x) => s + x.row[k][q], 0) / list.length)), T = M.map(([s, k]) => s / k / KB);
  const err = KINDS.map((_, k) => { const B = Math.min(8, list.length), t = Array.from({ length: B }, (_, b) => { const c = list.filter((_, i) => Math.floor((i * B) / list.length) === b); return c.reduce((s, x) => s + x.row[k][0], 0) / c.reduce((s, x) => s + x.row[k][1], 0) / KB; }), mean = t.reduce((x, y) => x + y, 0) / B; return Math.sqrt(t.reduce((s, x) => s + (x - mean) ** 2, 0) / (B * (B - 1))); });
  const add = M.map(([s, , o], k) => (tau * (o - s) * 100) / (2 * inertia[k] * rate[k] * KB));   // K: the draws' heat over the bath's rate; 1 kJ/mol = 100 amu A^2/ps^2
  const q = looks.length ? list.reduce((s, x) => s + x.vs, 0) / list.length : NaN;
  appendFileSync(file, `${t}  places at ${T.map((x, k) => `${x.toFixed(1)} +- ${err[k].toFixed(1)}`).join('  ')} K  springs ${M.map((x) => x[1].toFixed(0)).join(' ')}  draws add ${add.map((x) => x.toFixed(1)).join(' ')} K  U ${q.toFixed(3)} kJ/mol  shifts ${S.READ.shifts.map((k) => X.g_read(k).toFixed(1)).join(' ')}  ${cpu().toFixed(0)} s\n`);
};
for (let i = 1; i <= Math.round(ps / each); i++) { run(each, kelvin, 0.05); looks.push(look()); if (i % Math.round(1 / each) === 0) say(looks.slice(-Math.round(1 / each)), `${(i * each).toFixed(1).padStart(5)} ps`); }
say(looks, '  all');
writeFileSync(`${out}/${name}.json`, JSON.stringify({ name, kind, kelvin, want, a, na, nz, n, seed, tau, mode, bath, wide, D, inertia, looks }));
appendFileSync(file, 'ended\n');
