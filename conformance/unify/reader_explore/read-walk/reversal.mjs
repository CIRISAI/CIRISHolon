// reversal.mjs -- light and matter: how often the walker turns around, against the read's strength, and the
// compounded leak K_lambda(k) of Theorem 2.24.  Written from Defs 1.7-1.11, Lemma 2.8, Theorem 2.24.
//
// The branch of the walker is the read's eigenvalue: A = n.sigma = +1 or -1, n = (1,1,1)/sqrt 3. At k -> 0 the branch
// A = +1 moves along +n at one cell a frame. "Turned around" = found on the other branch.
//   R_end(k)   = <-n| Phi_k(|+n><+n|) |-n> : the chance the walker started on +n is on -n after one beat (reader traced).
//   L_lam(k)   = 1 - S_lam(k), S_lam the weight of "no read found it turned" when each read of strength lam is taken as:
//                with chance lam a whole (projective) read of the branch, with chance 1 - lam nothing. lam = 1 - cos 2 theta.
//   K_lam(k)   = 1 - prod_s (1 - lam p_s(k)), p_s = (2/3) sin^2(n_s k_a / 2)   (Theorem 2.24).
import { HOPS, R3, SCHED, schedule, beatSuper, applySuper } from './rw_lib.mjs';

// 2x2 complex as [[re,im] x4] row-major
const mul = (a, b) => [0, 1, 2, 3].map((i) => { const r = i >> 1, c = i & 1; const x = [0, 0]; for (let m = 0; m < 2; m++) { const p = a[2 * r + m], q = b[2 * m + c]; x[0] += p[0] * q[0] - p[1] * q[1]; x[1] += p[0] * q[1] + p[1] * q[0]; } return x; });
const dag = (a) => [[a[0][0], -a[0][1]], [a[2][0], -a[2][1]], [a[1][0], -a[1][1]], [a[3][0], -a[3][1]]];
const lin = (x, a, y, b) => a.map((z, i) => [x * z[0] + y * b[i][0], x * z[1] + y * b[i][1]]);
const I2 = [[1, 0], [0, 0], [0, 0], [1, 0]];
const Aop = [[R3, 0], [R3, -R3], [R3, R3], [-R3, 0]];
const Pp = lin(0.5, I2, 0.5, Aop), Pm = lin(0.5, I2, -0.5, Aop);
const hopU = (a, phi) => { const c = Math.cos(phi), s = Math.sin(phi); return a === 0 ? [[c, 0], [0, -s], [0, -s], [c, 0]] : a === 1 ? [[c, 0], [-s, 0], [s, 0], [c, 0]] : [[c, -s], [0, 0], [0, 0], [c, s]]; };
const rotA = (ang) => { const c = Math.cos(ang), s = Math.sin(ang); return Aop.map((z, i) => [c * I2[i][0] + s * z[1], -s * z[0] + c * I2[i][1]]); }; // exp(-i ang A)
const tr = (a) => [a[0][0] + a[3][0], a[0][1] + a[3][1]];
const quat = (W) => { // W = w0 - i v.sigma  -> [w0, vx, vy, vz]
  const w0 = (W[0][0] + W[3][0]) / 2, vz = -(W[0][1] - W[3][1]) / 2;       // W00 = w0 - i vz
  const vx = -(W[1][1] + W[2][1]) / 2, vy = -(W[1][0] - W[2][0]) / 2;     // W01 = -i vx - vy
  return [w0, vx, vy, vz];
};
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const nv = [R3, R3, R3];

function branchW(k, eps, thetas) { // W_eps = prod_s exp(-i eps theta_s A) U_s(k), later steps on the left
  let W = I2;
  HOPS.forEach(([a, n], s) => { W = mul(hopU(a, n * k[a] / 2), W); if (thetas[s] !== 0) W = mul(rotA(eps * thetas[s]), W); });
  return W;
}
const flipW = (W) => { const v = quat(W).slice(1); const c = cross(nv, v); return c[0] * c[0] + c[1] * c[1] + c[2] * c[2]; }; // |<-n|W|+n>|^2 = |n x v|^2
const each = (v) => new Array(15).fill(v);
const frameTh = (v) => each(0).map((_, i) => (i % 5 === 4 ? v : 0));

function keptLeak(k, thetas) { return 0.5 * (flipW(branchW(k, 1, thetas)) + flipW(branchW(k, -1, thetas))); }
function keptLeakForm(k, thetas) { // Lemma 2.8: |x|^2 - (n.x)^2, x the vector part of X = P^-1 W (the hops, axes turned by the reads before them)
  const tot = thetas.reduce((a, b) => a + b, 0); let s = 0;
  for (const eps of [1, -1]) { const X = mul(rotA(-eps * tot), branchW(k, eps, thetas)); const x = quat(X).slice(1); const d = x[0] * nv[0] + x[1] * nv[1] + x[2] * nv[2]; s += 0.5 * (x[0] * x[0] + x[1] * x[1] + x[2] * x[2] - d * d); }
  return s;
}
function freshEnd(k, theta) { // R_end for a fresh reader of angle theta after every step: rho -> c^2 U rho U^+ + s^2 A U rho U^+ A
  let rho = Pp; const c2 = Math.cos(theta) ** 2, s2 = Math.sin(theta) ** 2;
  for (const [a, n] of HOPS) { const U = hopU(a, n * k[a] / 2); const x = mul(mul(U, rho), dag(U)); rho = lin(c2, x, s2, mul(mul(Aop, x), Aop)); }
  return tr(mul(Pm, rho))[0];
}
function noFlip(k, lam) { // S_lam: rho -> (1 - lam) U rho U^+ + lam P+ U rho U^+ P+
  let rho = Pp;
  for (const [a, n] of HOPS) { const U = hopU(a, n * k[a] / 2); const x = mul(mul(U, rho), dag(U)); rho = lin(1 - lam, x, lam, mul(mul(Pp, x), Pp)); }
  return tr(rho)[0];
}
const Klam = (k, lam) => 1 - HOPS.reduce((p, [a, n]) => p * (1 - lam * (2 / 3) * Math.sin(n * k[a] / 2) ** 2), 1);

const N = Number(process.argv[2] ?? 24);
const grid = []; for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) for (let l = 0; l < N; l++) grid.push([(i + 0.5) / N * 2 * Math.PI - Math.PI, (j + 0.5) / N * 2 * Math.PI - Math.PI, (l + 0.5) / N * 2 * Math.PI - Math.PI]);
const avg = (f) => grid.reduce((s, k) => s + f(k), 0) / grid.length;
const maxAbs = (f) => grid.reduce((m, k) => Math.max(m, Math.abs(f(k))), 0);

console.log(`# zone averages on the midpoint grid N=${N} per 2pi per axis (${grid.length} modes); one beat; walker started on the branch A=+1`);
console.log('\n1. fresh reader after every step, strength lam = 1 - cos 2 theta');
console.log('theta        lam        <R_end>    <L_lam>    <K_lam>    max|L-K|   <L>/<K>   <sum_s lam p_s>');
for (const [lab, th] of [['pi/240', Math.PI / 240], ['pi/120', Math.PI / 120], ['pi/60', Math.PI / 60], ['pi/24', Math.PI / 24], ['pi/12', Math.PI / 12], ['pi/8', Math.PI / 8], ['pi/6', Math.PI / 6], ['pi/5', Math.PI / 5], ['pi/4', Math.PI / 4]]) {
  const lam = 1 - Math.cos(2 * th);
  const R = avg((k) => freshEnd(k, th)), L = avg((k) => 1 - noFlip(k, lam)), K = avg((k) => Klam(k, lam)), d = maxAbs((k) => 1 - noFlip(k, lam) - Klam(k, lam));
  const first = avg((k) => HOPS.reduce((s, [a, n]) => s + lam * (2 / 3) * Math.sin(n * k[a] / 2) ** 2, 0));
  console.log(`${lab.padEnd(8)} ${lam.toFixed(6).padStart(9)}  ${R.toFixed(6)}   ${L.toFixed(6)}   ${K.toFixed(6)}   ${d.toExponential(2)}   ${(L / K).toFixed(4)}   ${first.toFixed(6)}`);
}
console.log(`no read (theta = 0): <R_end> = ${avg((k) => flipW(branchW(k, 1, each(0)))).toFixed(6)} (the free beat turns the spin; nothing is recorded)`);

console.log('\n2. kept readers (one reader across the beat): R_end = the kept leak of Lemma 2.8');
for (const [lab, th] of [["engine's reader, pi/60 after every step", each(Math.PI / 60)], ['pi/12 once a frame', frameTh(Math.PI / 12)]]) {
  const R = avg((k) => keptLeak(k, th)), d = maxAbs((k) => keptLeak(k, th) - keptLeakForm(k, th));
  // cross-check against the mode channel of rw_lib.mjs
  const sch = lab.startsWith('engine') ? SCHED.engine() : SCHED.kept12(); const S = new Float64Array(32), v = new Float64Array(8), w = new Float64Array(8);
  const d2 = maxAbs((k) => { beatSuper(k, k, sch, S); for (let i = 0; i < 4; i++) { v[2 * i] = Pp[i][0]; v[2 * i + 1] = Pp[i][1]; } applySuper(S, v, w); let t = 0; for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) t += Pm[2 * i + j][0] * w[2 * (2 * j + i)] - Pm[2 * i + j][1] * w[2 * (2 * j + i) + 1]; return t - keptLeak(k, th); });
  console.log(`${lab}: <R_end> = ${R.toFixed(6)}; max |R_end - (|x|^2 - (n.x)^2)| = ${d.toExponential(2)}; max |R_end - mode channel| = ${d2.toExponential(2)}`);
}

console.log('\n3. light: the small-k law R_end(k) / |k|^2 at |k| = 0.01, along four directions');
const dirs = [['(1,1,1)/sqrt3', [R3, R3, R3]], ['(1,0,0)', [1, 0, 0]], ['(1,-1,0)/sqrt2', [Math.SQRT1_2, -Math.SQRT1_2, 0]], ['(1,1,-2)/sqrt6', [1 / Math.sqrt(6), 1 / Math.sqrt(6), -2 / Math.sqrt(6)]]];
const kk = 0.01;
console.log('direction          free        fresh pi/60  fresh pi/12  fresh pi/4   K_1/k^2     kept engine  kept pi/12 a frame');
for (const [lab, u] of dirs) {
  const k = u.map((v) => v * kk), q = kk * kk;
  console.log(`${lab.padEnd(16)} ${[flipW(branchW(k, 1, each(0))), freshEnd(k, Math.PI / 60), freshEnd(k, Math.PI / 12), freshEnd(k, Math.PI / 4), Klam(k, 1), keptLeak(k, each(Math.PI / 60)), keptLeak(k, frameTh(Math.PI / 12))].map((v) => (v / q).toFixed(6).padStart(11)).join('  ')}`);
}

console.log('\n4. the kept reader on the diagonal k = kappa (1,1,1): do the two reader branches W+ and W- share a turning axis?');
console.log('kappa      engine: sin(angle between axes)  leak        kept pi/12 a frame: sin(angle)  leak');
for (const kap of [0.05, 0.1963, 0.4909, 1.0, 1.3744, 2.0, 2.3562, 3.0]) {
  const k = [kap, kap, kap]; const out = [];
  for (const th of [each(Math.PI / 60), frameTh(Math.PI / 12)]) {
    const vp = quat(branchW(k, 1, th)).slice(1), vm = quat(branchW(k, -1, th)).slice(1); const c = cross(vp, vm);
    out.push((Math.hypot(...c) / (Math.hypot(...vp) * Math.hypot(...vm))).toExponential(3).padStart(12), keptLeak(k, th).toExponential(3).padStart(12));
  }
  console.log(`${kap.toFixed(4)}   ${out.join('   ')}`);
}
console.log('off the diagonal, k = 1.0 (1,1,1) + d (1,-1,0)/sqrt2: sin(angle between the branches\' axes), engine\'s reader');
for (const d of [0.0, 0.01, 0.02, 0.05, 0.1, 0.2]) { const k = [1 + d * Math.SQRT1_2, 1 - d * Math.SQRT1_2, 1]; const th = each(Math.PI / 60); const vp = quat(branchW(k, 1, th)).slice(1), vm = quat(branchW(k, -1, th)).slice(1); const c = cross(vp, vm); console.log(`  d = ${d.toFixed(2)}: ${(Math.hypot(...c) / (Math.hypot(...vp) * Math.hypot(...vm))).toExponential(3)}`); }
