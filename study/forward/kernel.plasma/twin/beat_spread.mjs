#!/usr/bin/env node
// The beat's coarse spread rate, converged: the zone's mean of (d omega_P / d k_a)^2 / 9 for the three-frame operator
// P(k) = F(3,1,2) F(2,3,1) F(1,2,3) of engine/kernel/SPEC_S1P.md 30, each frame a unit quaternion. The two bands
// touch at 36 points of the zone, where the integrand is bounded and depends on the direction; a plain midpoint grid
// converges erratically there. Each touching point is integrated in spherical coordinates inside a smooth cutoff and
// the smooth remainder on the grid. VAR=f0 runs the same code on one frame repeated, where the answer has a closed
// form (spread_closed_form.mjs): that run is the method's check. VAR=beatphi1 is the beat in a quarter turn a
// half-cell plaquette. Written in a cloud session of this study on 2026-12-29 and run again here; REFERENCE.md has
// both sets of numbers.
//   VAR=f0 N=256 node beat_spread.mjs ; VAR=beat N=256 node beat_spread.mjs ; VAR=beat N=512 node beat_spread.mjs
const T0 = Date.now(), PI = Math.PI, TAU = 2 * PI; const VAR = process.env.VAR || 'beat', N = +(process.env.N || 128);
const R = +(process.env.R || 0.5), R1 = +(process.env.R1 || 0.15), NR = +(process.env.NR || 64), NT = +(process.env.NT || 64);
const ORD = [[0, 1, 2], [1, 2, 0], [2, 0, 1]]; const sh = VAR === 'beatphi1', nf = VAR === 'f0' ? 1 : 3;
const qmul = (A, B) => [A[0] * B[0] - A[1] * B[1] - A[2] * B[2] - A[3] * B[3], A[0] * B[1] + B[0] * A[1] + A[2] * B[3] - A[3] * B[2], A[0] * B[2] + B[0] * A[2] + A[3] * B[1] - A[1] * B[3], A[0] * B[3] + B[0] * A[3] + A[1] * B[2] - A[2] * B[1]];
const qs = (A, B) => A[0] * B[0] - A[1] * B[1] - A[2] * B[2] - A[3] * B[3];
function qf(f, c, s, d) { // frame quaternion, or derivative wrt k_d when d>=0
  const [o, m, i] = ORD[f]; let co = c[o], so = s[o], cm = c[m], sm = s[m], ci = c[i], si = s[i];
  if (d === o) { const t = co; co = -so; so = t; } else if (d === m) { const t = cm; cm = -sm; sm = t; } else if (d === i) { const t = ci; ci = -si; si = t; }
  const q = [co * cm * ci, 0, 0, 0]; q[1 + o] = so * cm * ci; q[1 + m] = (d === o) ? 0 : sm * ci; q[1 + i] = (d === o || d === m) ? 0 : si; return q; }
function QV(k) { const c = k.map(Math.cos), s = k.map(Math.sin); return QVcs(c, s); }
function QVcs(c, s) { // returns {Q, v2[3]} ; v2 = (d cos Omega/dk_a)^2 / sin^2 Omega / nf^2
  if (nf === 1) { const Q = qf(0, c, s, -1); const den = Q[1] * Q[1] + Q[2] * Q[2] + Q[3] * Q[3]; return { Q, den, v2: [0, 1, 2].map(d => qf(0, c, s, d)[0] ** 2 / den) }; }
  const c0 = sh ? [c[0], -c[1], c[2]] : c, s0 = sh ? [s[0], -s[1], s[2]] : s;
  const F0 = qf(0, c0, s0, -1), F1 = qf(1, c, s, -1), F2 = qf(2, c, s, -1); const G10 = qmul(F1, F0), G02 = qmul(F0, F2), G21 = qmul(F2, F1); const Q = qmul(F2, G10);
  const den = Q[1] * Q[1] + Q[2] * Q[2] + Q[3] * Q[3];
  return { Q, den, v2: [0, 1, 2].map(d => { const dc = qs(qf(2, c, s, d), G10) + qs(qf(1, c, s, d), G02) + qs(qf(0, c0, s0, d), G21); return dc * dc / den / 9; }) }; }
// ---- find all cone points: zeros of vec(Q)
const vecQ = k => QV(k).Q.slice(1);
function newton(k) { for (let it = 0; it < 60; it++) { const f = vecQ(k); const J = []; const h = 1e-6; for (let d = 0; d < 3; d++) { const kp = k.slice(), km = k.slice(); kp[d] += h; km[d] -= h; const fp = vecQ(kp), fm = vecQ(km); J.push([0, 1, 2].map(i => (fp[i] - fm[i]) / (2 * h))); }
    // J[d][i] = df_i/dk_d ; solve sum_d J[d][i] x_d = -f_i
    const A = [0, 1, 2].map(i => [J[0][i], J[1][i], J[2][i], -f[i]]);
    for (let p = 0; p < 3; p++) { let b = p; for (let r = p + 1; r < 3; r++) if (Math.abs(A[r][p]) > Math.abs(A[b][p])) b = r; [A[p], A[b]] = [A[b], A[p]]; if (Math.abs(A[p][p]) < 1e-14) return null; for (let r = 0; r < 3; r++) if (r !== p) { const m = A[r][p] / A[p][p]; for (let q = p; q < 4; q++) A[r][q] -= m * A[p][q]; } }
    const x = [0, 1, 2].map(i => A[i][3] / A[i][i]); const n = Math.hypot(...x); if (n > 0.3) return null; k = k.map((v, i) => v + x[i]); if (n < 1e-15) break; }
  const f = vecQ(k); return Math.hypot(...f) < 1e-13 ? k : null; }
const pts = []; { const M = 72; for (let a = 0; a < M; a++) for (let b = 0; b < M; b++) for (let c = 0; c < M; c++) { const k = [TAU * (a + 0.37) / M, TAU * (b + 0.37) / M, TAU * (c + 0.37) / M]; if (QV(k).den > 0.05) continue; const r = newton(k); if (!r) continue; const w = r.map(t => ((t % TAU) + TAU) % TAU).map(t => t > TAU - 1e-9 ? 0 : t);
  if (!pts.some(p => Math.hypot(...p.map((t, i) => { let d = Math.abs(t - w[i]); return Math.min(d, TAU - d); })) < 1e-7)) pts.push(w); } }
let minD = 9; for (let i = 0; i < pts.length; i++) for (let j = 0; j < i; j++) minD = Math.min(minD, Math.hypot(...pts[i].map((t, d) => { let x = Math.abs(t - pts[j][d]); return Math.min(x, TAU - x); })));
console.log(VAR, 'cone points found:', pts.length, ' min separation', minD.toFixed(6), ' irrational ones (k/pi):', pts.filter(p => p.some(t => Math.abs(t * 6 / PI - Math.round(t * 6 / PI)) > 1e-6)).map(p => p.map(t => (t / PI).toFixed(12)).join(',')).join(' | '));
if (minD < 2 * R) { console.log('R too large'); process.exit(1); }
const psi = t => t <= 0 ? 0 : t >= 1 ? 1 : 1 / (1 + Math.exp(1 / t - 1 / (1 - t))); const chi = r => r <= R1 ? 1 : r >= R ? 0 : psi((R - r) / (R - R1));
// ---- Gauss-Legendre
function gl(n) { const x = [], w = []; for (let i = 0; i < n; i++) { let z = Math.cos(PI * (i + 0.75) / (n + 0.5)), pp; for (let it = 0; it < 100; it++) { let p1 = 1, p2 = 0; for (let j = 0; j < n; j++) { const p3 = p2; p2 = p1; p1 = ((2 * j + 1) * z * p2 - j * p3) / (j + 1); } pp = n * (z * p1 - p2) / (z * z - 1); const dz = p1 / pp; z -= dz; if (Math.abs(dz) < 1e-16) break; } x.push(z); w.push(2 / ((1 - z * z) * pp * pp)); } return { x, w }; }
// ---- patches
const gr1 = gl(Math.ceil(NR / 3)), gr2 = gl(NR), gt = gl(NT), NP = 2 * NT; const rad = [];
gr1.x.forEach((x, i) => rad.push([R1 * (x + 1) / 2, gr1.w[i] * R1 / 2])); gr2.x.forEach((x, i) => rad.push([R1 + (R - R1) * (x + 1) / 2, gr2.w[i] * (R - R1) / 2]));
const patch = [0, 0, 0];
for (const p of pts) for (const [r, wr] of rad) { const cw = chi(r) * r * r * wr; for (let it = 0; it < NT; it++) { const ct = gt.x[it], st = Math.sqrt(1 - ct * ct), wt = gt.w[it] * TAU / NP; for (let ip = 0; ip < NP; ip++) { const ph = TAU * (ip + 0.5) / NP; const k = [p[0] + r * st * Math.cos(ph), p[1] + r * st * Math.sin(ph), p[2] + r * ct]; const v = QV(k).v2; for (let d = 0; d < 3; d++) patch[d] += cw * wt * v[d]; } } }
// ---- remainder on midpoint grid
const cs = new Float64Array(N), sn = new Float64Array(N), kk = new Float64Array(N); for (let j = 0; j < N; j++) { kk[j] = TAU * (j + 0.5) / N; cs[j] = Math.cos(kk[j]); sn[j] = Math.sin(kk[j]); }
const pd = (a, b) => { let d = Math.abs(a - b); return Math.min(d, TAU - d); }; const rem = [0, 0, 0]; const c = [0, 0, 0], s = [0, 0, 0];
for (let i0 = 0; i0 < N; i0++) { const l0 = pts.filter(p => pd(p[0], kk[i0]) < R); c[0] = cs[i0]; s[0] = sn[i0]; const part = [0, 0, 0];
  for (let i1 = 0; i1 < N; i1++) { const l1 = l0.filter(p => pd(p[0], kk[i0]) ** 2 + pd(p[1], kk[i1]) ** 2 < R * R); c[1] = cs[i1]; s[1] = sn[i1];
    for (let i2 = 0; i2 < N; i2++) { let w = 1; for (const p of l1) { const r2 = pd(p[0], kk[i0]) ** 2 + pd(p[1], kk[i1]) ** 2 + pd(p[2], kk[i2]) ** 2; if (r2 < R * R) w -= chi(Math.sqrt(r2)); } if (w <= 0) continue; c[2] = cs[i2]; s[2] = sn[i2]; const v = QVcs(c, s).v2; part[0] += w * v[0]; part[1] += w * v[1]; part[2] += w * v[2]; } }
  for (let d = 0; d < 3; d++) rem[d] += part[d]; }
const tot = [0, 1, 2].map(d => patch[d] / TAU ** 3 + rem[d] / N ** 3);
console.log('PATCH', VAR, 'N=' + N, 'R=' + R, 'R1=' + R1, 'NR=' + NR, 'NT=' + NT, 'V_a =', tot.map(x => x.toPrecision(15)).join(' '), ' (patch part', patch.map(x => (x / TAU ** 3).toPrecision(12)).join(' '), ')', ((Date.now() - T0) / 1000).toFixed(0) + 's');
