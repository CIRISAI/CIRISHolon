// Review of SPEC_WC amendment 1, WA4: the beat map's columns formed in the kernel's vector order (mask {0}, no pump), M - I in
// f64, ONE-READ-1's slowest_rate (double-double, mul_add replaced by an exact Dekker product) and NODES-READ-1's closed form
// gamma(). Script axes and widths only (7, 22, 37, 52, 67, 83, 89.5 deg; h = 3/512, 5/512, delta = 1.5 h): none on the grid.
// Math.sin/cos/exp stand in for l1_sincos and $a_exp; the point is the size of the rounding, not the bits.
const PI = Math.PI;
const SUBS = [[0, 1], [1, 1], [2, 2], [1, 1], [0, 1], [1, 1], [2, 1], [0, 2], [2, 1], [1, 1], [2, 1], [0, 1], [1, 2], [0, 1], [2, 1]];
const gvec = (k) => SUBS.map(([a, c]) => 1.0 - Math.cos(c * k[a]));
// quaternions, held_reads order
const mul = (a, b) => { const v1 = [a[1], a[2], a[3]], v2 = [b[1], b[2], b[3]];
  const dot = v1[0] * v2[0] + v1[1] * v2[1] + v1[2] * v2[2];
  const cr = [v1[1] * v2[2] - v1[2] * v2[1], v1[2] * v2[0] - v1[0] * v2[2], v1[0] * v2[1] - v1[1] * v2[0]];
  return [a[0] * b[0] - dot, a[0] * v2[0] + b[0] * v1[0] + cr[0], a[0] * v2[1] + b[0] * v1[1] + cr[1], a[0] * v2[2] + b[0] * v1[2] + cr[2]]; };
const rot = (a, th) => { const q = [Math.cos(th), 0, 0, 0]; q[a + 1] = Math.sin(th); return q; };
const frame = (o, k) => { const A = rot(o[0], k[o[0]] / 2), B = rot(o[1], k[o[1]] / 2), C = rot(o[2], k[o[2]]); return mul(A, mul(B, mul(C, mul(B, A)))); };
const beatP = (k) => mul(frame([2, 0, 1], k), mul(frame([1, 2, 0], k), frame([0, 1, 2], k)));
const det3 = (a) => a[0][0] * (a[1][1] * a[2][2] - a[1][2] * a[2][1]) - a[0][1] * (a[1][0] * a[2][2] - a[1][2] * a[2][0]) + a[0][2] * (a[1][0] * a[2][1] - a[1][1] * a[2][0]);
const inv3 = (a) => { const d = det3(a); const c = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const r0 = (j + 1) % 3, r1 = (j + 2) % 3, c0 = (i + 1) % 3, c1 = (i + 2) % 3;
    c[i][j] = (a[r0][c0] * a[r1][c1] - a[r0][c1] * a[r1][c0]) / d; } return c; };
const printed = [[0,0,0],[0,0,1.666667],[0,1.666667,0],[1.666667,0,0],[0.333333,0,0],[0,0,0.333333],[0,0.333333,0],[0.212071,1.787929,0.212071],[0.212071,0.212071,1.787929],[1.787929,0.212071,0.212071],[1.787929,1.787929,1.787929],[0,1.333333,0],[0,0,1.333333],[0,0.666667,0],[0,0,0.666667],[0.666667,0,0],[1.333333,0,0],[0,0,1],[0,1,0],[1,0,0],[0,1,1],[1,0,1],[1,1,0],[1.5,0.5,1.5],[0.5,0.5,0.5],[0.5,1.5,0.5],[0.5,1.5,1.5],[0.5,0.5,1.5],[1.5,0.5,0.5],[1.5,1.5,0.5],[1.5,1.5,1.5],[0.787929,1.212071,0.787929],[0.787929,0.787929,1.212071],[1.212071,0.787929,0.787929],[1.212071,1.212071,1.212071],[1,1,1]];
const vOf = (k) => { const u = beatP(k); return [u[1], u[2], u[3]]; };
const nodes = printed.map((p) => { let k = p.map((x) => x * PI);
  for (let it = 0; it < 60; it++) { const v = vOf(k); if (Math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]) < 1e-15) break;
    const hh = 1e-7; const J = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
    for (let a = 0; a < 3; a++) { const kp = k.slice(), km = k.slice(); kp[a] += hh; km[a] -= hh; const vp = vOf(kp), vm = vOf(km);
      for (let i = 0; i < 3; i++) J[i][a] = (vp[i] - vm[i]) / (2 * hh); }
    if (Math.abs(det3(J)) < 1e-14) break; const Ji = inv3(J);
    const dk = [0, 1, 2].map((i) => Ji[i][0] * v[0] + Ji[i][1] * v[1] + Ji[i][2] * v[2]); k = k.map((x, a) => x - dk[a]); }
  return k; });
const resid = Math.max(...nodes.map((k) => { const v = vOf(k); return Math.hypot(...v); }));
// the kernel's stationary beat, mask {0}: rotate by delta*seg0 (seg0 = cum(0) = 0.0 + 0.0 g0), read, rotate by delta*seg1, pump a = 0
function kernelBeat(f, g, n, delta, h) {
  let cum0 = 0.0 + 0.0 * g[0]; let cum15 = 0.0; for (let s = 0; s < 15; s++) cum15 += g[s];
  const seg0 = cum0 - 0.0, seg1 = cum15 - cum0; const e = Math.exp(-h);
  let [f0, f1, f2] = f;
  for (const [si, seg] of [[0, seg0], [1, seg1]]) {
    const th = delta * seg; const c = Math.cos(th), s = Math.sin(th);
    const x = f0, y = f1; f0 = c * x - s * y; f1 = s * x + c * y;
    if (si === 1) break;
    const d = (f0 * n[0] + f1 * 0.0) + f2 * n[2];
    f0 = n[0] * d + e * (f0 - n[0] * d); f1 = 0.0 * d + e * (f1 - 0.0 * d); f2 = n[2] * d + e * (f2 - n[2] * d);
  }
  f0 = f0 + 0.0 * (n[0] - f0); f1 = f1 + 0.0 * (0.0 - f1); f2 = f2 + 0.0 * (n[2] - f2);
  return [f0, f1, f2];
}
// exact products (Dekker) for the double-double mul_add
const split = (a) => { const c = 134217729 * a; const hi = c - (c - a); return [hi, a - hi]; };
const twoProdErr = (a, b, p) => { const [ah, al] = split(a), [bh, bl] = split(b); return ((ah * bh - p) + ah * bl + al * bh) + al * bl; };
const ts = (a, b) => { const s = a + b, bb = s - a; return [s, (a - (s - bb)) + (b - bb)]; };
const add = (a, b) => { const [s, e0] = ts(a[0], b[0]); const e = e0 + a[1] + b[1]; const hi = s + e; return [hi, e - (hi - s)]; };
const neg = (a) => [-a[0], -a[1]];
const dmul = (a, b) => { const p = a[0] * b[0]; const e = twoProdErr(a[0], b[0], p) + a[0] * b[1] + a[1] * b[0]; const hi = p + e; return [hi, e - (hi - p)]; };
const dsqrt = (a) => { if (a[0] <= 0) return [0, 0]; const x = Math.sqrt(a[0]); const r = add(a, neg(dmul([x, 0], [x, 0]))); return add([x, 0], [r[0] / (2 * x), 0]); };
function slowestRate(d) {
  const e = (i, j) => [d[i][j], 0]; const minor = (a, dd, b, c) => add(dmul(a, dd), neg(dmul(b, c)));
  const c2 = add(add(e(0, 0), e(1, 1)), e(2, 2));
  const c1 = add(add(minor(e(0, 0), e(1, 1), e(0, 1), e(1, 0)), minor(e(0, 0), e(2, 2), e(0, 2), e(2, 0))), minor(e(1, 1), e(2, 2), e(1, 2), e(2, 1)));
  const c0 = add(add(dmul(e(0, 0), minor(e(1, 1), e(2, 2), e(1, 2), e(2, 1))), neg(dmul(e(0, 1), minor(e(1, 0), e(2, 2), e(1, 2), e(2, 0))))), dmul(e(0, 2), minor(e(1, 0), e(2, 1), e(1, 1), e(2, 0))));
  const p = (x) => add(dmul(add(dmul(add(x, neg(c2)), x), c1), x), neg(c0));
  let lo = [-2.5, 0], hi = [1e-300, 0]; const sgn = (v) => v[0] > 0 || (v[0] === 0 && v[1] > 0); const slo = sgn(p(lo));
  for (let i = 0; i < 200; i++) { const s = add(lo, hi); const mid = [0.5 * s[0], 0.5 * s[1]]; if (sgn(p(mid)) === slo) lo = mid; else hi = mid; }
  const s2 = add(lo, hi); const r = [0.5 * s2[0], 0.5 * s2[1]];
  const ssum = add(c2, neg(r)); const pr = add(c1, neg(dmul(r, ssum))); const disc = add(dmul(ssum, ssum), neg(dmul([4, 0], pr)));
  const rr = (mu) => -2 * Math.log1p(mu[0] + mu[1]); const rates = [rr(r)];
  if (disc[0] < 0) { const x = add(ssum, pr); rates.push(-Math.log1p(x[0] + x[1])); }
  else { const sq = dsqrt(disc); const a = add(ssum, sq), b = add(ssum, neg(sq)); rates.push(rr([0.5 * a[0], 0.5 * a[1]])); rates.push(rr([0.5 * b[0], 0.5 * b[1]])); }
  return Math.min(...rates);
}
function gammaCF(phi, h, s) { // NODES-READ-1's closed form
  const eps = Math.exp(-h), beta = -Math.expm1(-h), sig = 2 * Math.sin(phi / 2) ** 2;
  const p0 = beta * (1 + eps) * s * sig, a2 = 2 * beta + sig * (2 * eps + beta * s), d1 = beta * beta + sig * (2 * eps + (2 + eps) * beta * s), e1 = 1 + 2 * eps - sig * (2 * eps + beta * s);
  const g = (u) => ((u - a2) * u + d1) * u - p0; let u1 = 0;
  if (p0 !== 0) { let lo = 0, hi = 1e-3 * p0 / d1, gd = 0; while (g(hi) < 0 && gd < 20000) { lo = hi; hi *= 1.01; gd++; }
    for (let i = 0; i < 200; i++) { const m = 0.5 * (lo + hi); if (g(m) < 0) lo = m; else hi = m; } u1 = 0.5 * (lo + hi); }
  const lam = 1 - u1, greal = -2 * Math.log1p(-u1), b = lam - e1, c0 = eps * eps / lam, disc = b * b - 4 * c0;
  const gpair = disc < 0 ? 2 * h + Math.log1p(-u1) : -2 * Math.log(0.5 * (Math.abs(b) + Math.sqrt(disc)));
  return Math.min(greal, gpair);
}
const dirs = [[1, 0, 0], [1 / Math.sqrt(2), 1 / Math.sqrt(2), 0], [1 / Math.sqrt(3), 1 / Math.sqrt(3), 1 / Math.sqrt(3)]];
const approach = []; for (const e of dirs) for (const q of [0.05, 0.1, 0.2]) approach.push(e.map((x) => x * q));
const states = nodes.concat(approach);
const Gs = nodes.map((k) => gvec(k).reduce((a, b) => a + b, 0.0));
console.log(`nodes refined: largest |v| ${resid.toExponential(2)}; G of the six smallest turning nodes minus 3.5:`,
  Gs.map((g, i) => [g, i]).filter(([g]) => g > 1e-9).sort((a, b) => a[0] - b[0]).slice(0, 6).map(([g]) => (g - 3.5).toExponential(2)).join(' '));
const approachG = approach.map((k) => gvec(k).reduce((a, b) => a + b, 0.0));
console.log(`approach states' G (smallest ${Math.min(...approachG).toExponential(3)}): any "smallest G among the others" read over all 44 non-origin states returns this, not 3.5`);
let worstNodeAbs = 0, worstNodeRel = 0, worstAppAbs = 0, worstAppRel = 0, worstOriginRate = 0, worstOriginFlav = 0, worstN4 = [Infinity, -Infinity], worstN5 = 0;
for (const d of [7.0, 22.0, 37.0, 52.0, 67.0, 83.0, 89.5]) for (const hn of [3, 5]) {
  const chi = d * PI / 180, n = [Math.sin(chi), 0.0, Math.cos(chi)], h = hn / 512, delta = 1.5 * h, s2 = Math.sin(chi) ** 2;
  const rates = states.map((k) => { const g = gvec(k); const cols = [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map((ej) => kernelBeat(ej, g, n, delta, h));
    const D = [0, 1, 2].map((i) => [0, 1, 2].map((j) => cols[j][i] - (i === j ? 1.0 : 0.0))); return slowestRate(D); });
  for (let i = 1; i < 36; i++) { const ex = gammaCF(delta * Gs[i], h, s2); worstNodeAbs = Math.max(worstNodeAbs, Math.abs(rates[i] - ex)); worstNodeRel = Math.max(worstNodeRel, Math.abs(rates[i] - ex) / ex); }
  approach.forEach((k, j) => { const ex = gammaCF(delta * approachG[j], h, s2); const r = rates[36 + j]; worstAppAbs = Math.max(worstAppAbs, Math.abs(r - ex)); worstAppRel = Math.max(worstAppRel, Math.abs(r - ex) / ex); });
  worstOriginRate = Math.max(worstOriginRate, Math.abs(rates[0]));
  let f = n.slice(); const g0 = gvec([0, 0, 0]); for (let b = 0; b < 1000; b++) f = kernelBeat(f, g0, n, delta, h);
  worstOriginFlav = Math.max(worstOriginFlav, ...f.map((x, q) => Math.abs(x - n[q])));
  for (let di = 0; di < 3; di++) { const r = rates[36 + 3 * di + 1] / rates[36 + 3 * di]; worstN4 = [Math.min(worstN4[0], r), Math.max(worstN4[1], r)]; }
  const q05 = [rates[36], rates[39], rates[42]]; const mean = (q05[0] + q05[1] + q05[2]) / 3; worstN5 = Math.max(worstN5, (Math.max(...q05) - Math.min(...q05)) / mean);
  console.log(`  chi ${d} h ${hn}/512: origin rate ${rates[0].toExponential(2)}; min node rate / mean q=0.05 rate ${(Math.min(...rates.slice(1, 36)) / mean).toFixed(1)}`);
}
console.log(`35 nodes: kernel-order rate against the closed form: worst ${worstNodeAbs.toExponential(2)} abs, ${worstNodeRel.toExponential(2)} rel`);
console.log(`approach: worst ${worstAppAbs.toExponential(2)} abs, ${worstAppRel.toExponential(2)} rel (u = 1.1e-16)`);
console.log(`origin: |rate| worst ${worstOriginRate.toExponential(2)} (draft bar 1e-15); FLAV after 1000 beats worst |f - n| ${worstOriginFlav.toExponential(2)} (bar 1e-14)`);
console.log(`N4 ratio range over script axes/widths [${worstN4[0].toFixed(3)}, ${worstN4[1].toFixed(3)}]; N5 spread worst ${worstN5.toExponential(2)}`);
// kernel-order M - I against the cancellation-free walk (G9's walk_delta form: D_R = beta (n n^T - I), beta = 1.0 - e, then
// the fifteen turns as I + D_s), both through slowest_rate. Bars: 16 u beta (ONE-READ-1 amendment 1's N4 floor) and a few u.
{
  const u = 2 ** -53; let worst = 0, worstOverU = 0, over16ub = 0, total = 0;
  const mm = (a, b) => [0, 1, 2].map((i) => [0, 1, 2].map((j) => a[i][0] * b[0][j] + a[i][1] * b[1][j] + a[i][2] * b[2][j]));
  for (const d of [7.0, 22.0, 37.0, 52.0, 67.0, 83.0, 89.5]) for (const hn of [3, 5]) {
    const chi = d * PI / 180, n = [Math.sin(chi), 0.0, Math.cos(chi)], h = hn / 512, delta = 1.5 * h, beta = 1.0 - Math.exp(-h);
    for (const k of states.slice(1)) {
      const g = gvec(k);
      let D = [0, 1, 2].map((i) => [0, 1, 2].map((j) => beta * (n[i] * n[j] - (i === j ? 1 : 0))));
      for (let s = 0; s < 15; s++) { const t = delta * g[s]; const c1 = -2 * Math.sin(t / 2) ** 2, sn = Math.sin(t);
        const ds = [[c1, -sn, 0], [sn, c1, 0], [0, 0, 0]]; const pr = mm(ds, D); D = D.map((r, i) => r.map((x, j) => ds[i][j] + x + pr[i][j])); }
      const walk = slowestRate(D);
      const cols = [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map((ej) => kernelBeat(ej, g, n, delta, h));
      const K = slowestRate([0, 1, 2].map((i) => [0, 1, 2].map((j) => cols[j][i] - (i === j ? 1.0 : 0.0))));
      const err = Math.abs(K - walk); worst = Math.max(worst, err); worstOverU = Math.max(worstOverU, err / u);
      if (err > 16 * u * beta && err > 1e-12 * walk) over16ub++; total++;
    }
  }
  console.log(`kernel-order rate against the cancellation-free walk, 44 states x 14 (axis, h): worst ${worst.toExponential(2)} abs = ${worstOverU.toFixed(2)} u; above max(1e-12 Gamma, 16 u beta) at ${over16ub} of ${total}`);
}
// kernel-order columns against held_reads::beat_matrix(g, [0.0], delta, h, None, n) (turn_matrix, read_matrix, mm in its order)
{
  const u = 2 ** -53; let worst = 0;
  const mm = (a, b) => [0, 1, 2].map((i) => [0, 1, 2].map((j) => a[i][0] * b[0][j] + a[i][1] * b[1][j] + a[i][2] * b[2][j]));
  const turn = (ang) => { const uu = [Math.sin(0), 0.0, Math.cos(0)], c = Math.cos(ang), s = Math.sin(ang);
    const cx = [[0, -uu[2], uu[1]], [uu[2], 0, -uu[0]], [-uu[1], uu[0], 0]];
    return [0, 1, 2].map((i) => [0, 1, 2].map((j) => (i === j ? c : 0.0) + s * cx[i][j] + (1.0 - c) * uu[i] * uu[j])); };
  const readM = (n, e) => [0, 1, 2].map((i) => [0, 1, 2].map((j) => (i === j ? e : 0.0) + (1.0 - e) * n[i] * n[j]));
  for (const d of [7.0, 22.0, 37.0, 52.0, 67.0, 83.0, 89.5]) for (const hn of [3, 5]) {
    const chi = d * PI / 180, n = [Math.sin(chi), 0.0, Math.cos(chi)], h = hn / 512, delta = 1.5 * h, e = Math.exp(-h), rd = readM(n, e);
    for (const k of states) {
      const g = gvec(k); let m = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
      // position 0.0: at s = 0, x = max(0, 0) = 0, th = delta g0 (0 - 0) = 0, turn then read; then the rest of each sub-step
      let cursor = 0; m = mm(turn(delta * g[0] * (0 - cursor)), m); m = mm(rd, m);
      for (let s = 0; s < 15; s++) { const cur = s === 0 ? 0 : s; m = mm(turn(delta * g[s] * ((s + 1) - cur)), m); }
      const cols = [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map((ej) => kernelBeat(ej, g, n, delta, h));
      for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) worst = Math.max(worst, Math.abs(cols[j][i] - m[i][j]));
    }
  }
  console.log(`kernel-order columns against beat_matrix's entries (45 states x 14): worst ${worst.toExponential(2)} = ${(worst / u).toFixed(1)} u`);
}
