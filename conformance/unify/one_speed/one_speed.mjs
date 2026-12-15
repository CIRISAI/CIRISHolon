// ONE-SPEED host: checks the forms of FORMS.md (committed alone, 4c09770e) at points off HAND-6's and
// PARTNER-SPEED-1's staked points.
//   F1  the carrier's quadratic law: W + W^dag = 2 S 1, W^2 = 2 S W - 1, S = s cos m (4 by 4, every strength)
//   F2  the supercharge: W Q = Q B, R W = B R, R Q = alpha + beta B, Q R = alpha + beta U (2 by 2), P^2 = 1 - S^2
//   F3  the tails of the origin's forms: c_E, c_B (word), c_E^sel, c_B^sel (two selectrons); the ratios
// Plants (each must be convicted): P-F1 the mirror block V = U (not U^dag); P-F2 Q with (W + 2S) in place of (W - 2S);
// P-F3 the selectrons' electric form with the factor 1/2 on the pair sum.
// usage: node one_speed.mjs
const PI = Math.PI;
// ---------- complex n x n matrices, entries [re, im], row-major arrays of length n*n
const C = (re, im = 0) => [re, im];
const cmul = (x, y) => [x[0] * y[0] - x[1] * y[1], x[0] * y[1] + x[1] * y[0]];
const cadd = (x, y) => [x[0] + y[0], x[1] + y[1]];
const csub = (x, y) => [x[0] - y[0], x[1] - y[1]];
const cabs = (x) => Math.hypot(x[0], x[1]);
const cconj = (x) => [x[0], -x[1]];
function mat(n, f) { const A = []; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) A.push(f(i, j)); A.n = n; return A; }
const eye = (n) => mat(n, (i, j) => C(i === j ? 1 : 0));
function mm(A, B) { const n = A.n; return mat(n, (i, j) => { let s = C(0); for (let k = 0; k < n; k++) s = cadd(s, cmul(A[i * n + k], B[k * n + j])); return s; }); }
const madd = (A, B) => mat(A.n, (i, j) => cadd(A[i * A.n + j], B[i * A.n + j]));
const msub = (A, B) => mat(A.n, (i, j) => csub(A[i * A.n + j], B[i * A.n + j]));
const msc = (z, A) => mat(A.n, (i, j) => cmul(z, A[i * A.n + j]));
const dag = (A) => mat(A.n, (i, j) => cconj(A[j * A.n + i]));
const mnorm = (A) => Math.max(...A.map(cabs));
function mv(A, x) { const n = A.n; const y = []; for (let i = 0; i < n; i++) { let s = C(0); for (let k = 0; k < n; k++) s = cadd(s, cmul(A[i * n + k], x[k])); y.push(s); } return y; }
const vadd = (x, y) => x.map((v, i) => cadd(v, y[i]));
const vsc = (z, x) => x.map((v) => cmul(z, v));
const dot = (eta, x) => eta.reduce((s, e, i) => cadd(s, cmul(e, x[i])), C(0)); // eta . x, no conjugation
const vnorm = (x) => Math.max(...x.map(cabs));
// ---------- the beat (HAND-1's beat_list) and the compounded keep at strength lambda (CompoundKeep)
const LIST = [];
for (const o of [[2, 0, 1], [1, 2, 0], [0, 1, 2]]) for (const [a, al] of [[o[0], 0.5], [o[1], 0.5], [o[2], 1.0], [o[1], 0.5], [o[0], 0.5]]) LIST.push([a, al]);
function stepM(a, x) { // cos x - i sin x sigma_a
  const c = Math.cos(x), s = Math.sin(x);
  if (a === 0) return Object.assign([C(c), C(0, -s), C(0, -s), C(c)], { n: 2 });
  if (a === 1) return Object.assign([C(c), C(-s), C(s), C(c)], { n: 2 });
  return Object.assign([C(c, -s), C(0), C(0), C(c, s)], { n: 2 });
}
function beat(k) { let R = eye(2); for (const [a, al] of LIST) R = mm(R, stepM(a, al * k[a])); return R; }
function keep(k, lam) { let P = 1; for (const [a, al] of LIST) P *= 1 - lam * (1 - Math.cos(2 * al * k[a])) / 3; return 1 - P; }
// the four-band carrier: W = E diag(U, V) E, E = cos th - i sin th tau_x (blocks: index 0,1 the thing, 2,3 its mirror)
function carrier(U, V, th) {
  const E = mat(4, (i, j) => (i === j ? C(Math.cos(th)) : ((i ^ 2) === j ? C(0, -Math.sin(th)) : C(0))));
  const D = mat(4, (i, j) => ((i < 2 && j < 2) ? U[i * 2 + j] : ((i >= 2 && j >= 2) ? V[(i - 2) * 2 + (j - 2)] : C(0))));
  return mm(mm(E, D), E);
}
// ---------- a fixed LCG (seed 20261215)
let seed = 20261215n;
function rnd() { seed = (seed * 6364136223846793005n + 1442695040888963407n) & ((1n << 64n) - 1n); return Number(seed >> 11n) / 2 ** 53; }
const rvec = (n) => Array.from({ length: n }, () => C(2 * rnd() - 1, 2 * rnd() - 1));

const STRENGTHS = [0.31, 0.67, 0.88, 1.13];
const NPTS = 250;
function f1f2(plant = {}) {
  let r = { f1sum: 0, f1sq: 0, f2WQ: 0, f2RW: 0, f2RQ: 0, f2QR: 0, f2P: 0, f2WQ4: 0, f2RW4: 0, f2RQ4: 0, f2P4: 0, s2: 0 };
  for (const lam of STRENGTHS) for (let p = 0; p < NPTS; p++) {
    const k = [0, 1, 2].map(() => PI * (2 * rnd() - 1));
    const U = beat(k);
    const s = 0.5 * (U[0][0] + U[3][0]);
    const m = keep(k, lam); // the read's mass at this strength: theta = m / 2 (PartnerTrace.partner_degenerate)
    const W = carrier(U, plant.f1 ? U : dag(U), m / 2);
    const S = s * Math.cos(m);
    r.s2 = Math.max(r.s2, mnorm(msub(mm(U, dag(U)), eye(2))));
    r.f1sum = Math.max(r.f1sum, mnorm(msub(madd(W, dag(W)), msc(C(2 * S), eye(4)))));
    r.f1sq = Math.max(r.f1sq, mnorm(madd(msub(mm(W, W), msc(C(2 * S), W)), eye(4))));
    // F2 on a 2 by 2 block (m = 0: S = s, X = U) and on the carrier (X = W, S = s cos m)
    for (const [X, SS, n] of [[U, s, 2], [W, S, 4]]) {
      const B = Object.assign([C(2 * SS), C(-1), C(1), C(0)], { n: 2 });
      const shift = plant.f2 ? +2 * SS : -2 * SS;
      const Xm = madd(X, msc(C(shift), eye(n))); // X - 2S (plant: X + 2S)
      const chi = rvec(n), eta = rvec(n);
      const Q = (a, b) => vadd(vsc(a, chi), vsc(b, mv(Xm, chi)));
      const R = (psi) => [dot(eta, psi), dot(eta, mv(msub(msc(C(2 * SS), eye(n)), X), psi))];
      const a = C(2 * rnd() - 1, 2 * rnd() - 1), b = C(2 * rnd() - 1, 2 * rnd() - 1);
      // W Q (a, b) - Q (B (a, b))
      const Bab = [cadd(cmul(C(2 * SS), a), cmul(C(-1), b)), a];
      const eWQ = vnorm(vadd(mv(X, Q(a, b)), vsc(C(-1), Q(Bab[0], Bab[1]))));
      const psi = rvec(n);
      const RW = R(mv(X, psi)), Rp = R(psi);
      const BR = [csub(cmul(C(2 * SS), Rp[0]), Rp[1]), Rp[0]];
      const eRW = Math.max(cabs(csub(RW[0], BR[0])), cabs(csub(RW[1], BR[1])));
      const beta = dot(eta, mv(msub(msc(C(2 * SS), eye(n)), X), chi));
      const alpha = csub(dot(eta, chi), cmul(C(2 * SS), beta));
      const RQ = R(Q(a, b));
      const want = [cadd(cmul(alpha, a), cmul(beta, Bab[0])), cadd(cmul(alpha, b), cmul(beta, Bab[1]))];
      const eRQ = Math.max(cabs(csub(RQ[0], want[0])), cabs(csub(RQ[1], want[1])));
      const P = msc(C(0, 1), msub(msc(C(SS), eye(n)), X));
      const PB = msc(C(0, 1), msub(msc(C(SS), eye(2)), B));
      const eP = Math.max(mnorm(msub(mm(P, P), msc(C(1 - SS * SS), eye(n)))), mnorm(msub(mm(PB, PB), msc(C(1 - SS * SS), eye(2)))));
      if (n === 2) {
        // Q R psi - (alpha + beta U) psi
        const Rq = R(psi); const QR = Q(Rq[0], Rq[1]);
        const eQR = vnorm(vadd(QR, vsc(C(-1), vadd(vsc(alpha, psi), vsc(beta, mv(X, psi))))));
        r.f2WQ = Math.max(r.f2WQ, eWQ); r.f2RW = Math.max(r.f2RW, eRW); r.f2RQ = Math.max(r.f2RQ, eRQ);
        r.f2QR = Math.max(r.f2QR, eQR); r.f2P = Math.max(r.f2P, eP);
      } else {
        r.f2WQ4 = Math.max(r.f2WQ4, eWQ); r.f2RW4 = Math.max(r.f2RW4, eRW); r.f2RQ4 = Math.max(r.f2RQ4, eRQ);
        r.f2P4 = Math.max(r.f2P4, eP);
      }
    }
  }
  return r;
}
// ---------- F3: the tails of the origin's forms
const norm3 = (u) => Math.hypot(u[0], u[1], u[2]);
const add3 = (u, e, sg) => [u[0] + sg * e[0], u[1] + sg * e[1], u[2] + sg * e[2]];
const EA = [1, 0, 0], EJ = [0, 1, 0]; // a = x, j = y
function phiE(u) { const nu = norm3(u); let s = 0; for (const sg of [1, -1]) { const w = add3(u, EA, sg), nw = norm3(w); const c = (u[0] * w[0] + u[1] * w[1] + u[2] * w[2]) / (nu * nw); s += (1 - c) / (2 * (nu + nw)); } return s; }
function phiB(u) { const nu = norm3(u); const ua = u[0] / nu; let s = 0; for (const sg of [1, -1]) { const w = add3(u, EJ, sg), nw = norm3(w); const wa = w[0] / nw; const c = (u[0] * w[0] + u[1] * w[1] + u[2] * w[2]) / (nu * nw); s += ((1 - 2 * ua * wa + c) / 2) / (nu + nw); } return -(s - (1 - ua * ua) / nu); }
function phiEsel(u, half = false) { const nu = norm3(u); let s = 0; for (const sg of [1, -1]) { const nw = norm3(add3(u, EA, sg)); s += 1 / (nu + nw); } return 1 / nu - (half ? 0.5 : 1) * s; }
function phiBsel(u) { const nu = norm3(u); const ua = u[0] / nu; let s = 0; for (const sg of [1, -1]) { const nw = norm3(add3(u, EJ, sg)); s += u[0] * u[0] / (nu * nw * (nu + nw)); } return ua * ua / nu - s; }
function gaussLegendre(n) {
  const x = [], w = [];
  for (let i = 1; i <= n; i++) {
    let z = Math.cos(PI * (i - 0.25) / (n + 0.5)), pp = 0;
    for (let it = 0; it < 100; it++) { let p1 = 1, p2 = 0; for (let j = 1; j <= n; j++) { const p3 = p2; p2 = p1; p1 = ((2 * j - 1) * z * p2 - (j - 1) * p3) / j; } pp = n * (z * p1 - p2) / (z * z - 1); const dz = p1 / pp; z -= dz; if (Math.abs(dz) < 1e-16) break; }
    x.push(z); w.push(2 / ((1 - z * z) * pp * pp));
  }
  return [x, w];
}
const [GX, GW] = gaussLegendre(96);
const NPHI = 192;
function sphereMean(f, r) { let s = 0; for (let i = 0; i < GX.length; i++) { const ct = GX[i], st = Math.sqrt(1 - ct * ct); for (let j = 0; j < NPHI; j++) { const ph = 2 * PI * (j + 0.5) / NPHI; s += GW[i] * f([r * st * Math.cos(ph), r * st * Math.sin(ph), r * ct]); } } return s / (2 * NPHI); }
function tail(f) {
  const R = [25, 50, 100, 200]; const v = R.map((r) => r ** 3 * sphereMean(f, r));
  // Richardson against 1/r^2: v(r) = c + d / r^2 + ...
  const r1 = v.slice(1).map((x, i) => (4 * x - v[i]) / 3);
  const r2 = r1.slice(1).map((x, i) => (16 * x - r1[i]) / 15);
  return { raw: v, rich: r2[r2.length - 1], step: Math.abs(r2[1] - r2[0]) };
}

console.log('ONE-SPEED host (forms 4c09770e). Strengths', STRENGTHS.join(', '), '; points per strength', NPTS, '; LCG seed 20261215');
const r = f1f2();
console.log('F1  carrier unitary check |U U^dag - 1|        ', r.s2.toExponential(2));
console.log('F1  |W + W^dag - 2 S 1|  (4 by 4)               ', r.f1sum.toExponential(2));
console.log('F1  |W^2 - 2 S W + 1|    (4 by 4)               ', r.f1sq.toExponential(2));
console.log('F2  2 by 2: |W Q - Q B|, |R W - B R|, |R Q - (alpha + beta B)|, |Q R - (alpha + beta U)|, |P^2 - (1 - S^2)|');
console.log('    ', [r.f2WQ, r.f2RW, r.f2RQ, r.f2QR, r.f2P].map((x) => x.toExponential(2)).join('  '));
console.log('F2  4 by 4: |W Q - Q B|, |R W - B R|, |R Q - (alpha + beta B)|, |P^2 - (1 - S^2)|');
console.log('    ', [r.f2WQ4, r.f2RW4, r.f2RQ4, r.f2P4].map((x) => x.toExponential(2)).join('  '));
const p1 = f1f2({ f1: true }), p2 = f1f2({ f2: true });
console.log('P-F1 (mirror V = U): |W + W^dag - 2 S 1| =', p1.f1sum.toExponential(2), '|W^2 - 2SW + 1| =', p1.f1sq.toExponential(2), p1.f1sum > 1e-3 ? 'CONVICTED' : 'NOT CONVICTED');
console.log('P-F2 (Q with X + 2S): |W Q - Q B| =', p2.f2WQ.toExponential(2), '(2x2)', p2.f2WQ4.toExponential(2), '(4x4)', p2.f2WQ > 1e-3 && p2.f2WQ4 > 1e-3 ? 'CONVICTED' : 'NOT CONVICTED');
const tE = tail(phiE), tB = tail(phiB), tEs = tail((u) => phiEsel(u)), tBs = tail(phiBsel), tEp = tail((u) => phiEsel(u, true));
const fmt = (t) => `raw ${t.raw.map((x) => x.toFixed(10)).join(' ')}  extrapolated ${t.rich.toFixed(12)}  (last step ${t.step.toExponential(1)})`;
console.log('F3  c_E      word      ', fmt(tE));
console.log('F3  c_B      word      ', fmt(tB));
console.log('F3  c_E^sel  selectrons', fmt(tEs));
console.log('F3  c_B^sel  selectrons', fmt(tBs));
console.log('F3  ratios: c_E^sel / c_E =', (tEs.rich / tE.rich).toFixed(10), '  c_B^sel / c_B =', (tBs.rich / tB.rich).toFixed(10), '  c_E - c_B =', (tE.rich - tB.rich).toExponential(2), '  c_E^sel - c_B^sel =', (tEs.rich - tBs.rich).toExponential(2));
console.log('F3  as multiples of 1/(4 pi): c_E', (tE.rich * 4 * PI).toFixed(8), ' c_E^sel', (tEs.rich * 4 * PI).toFixed(8));
console.log('P-F3 (pair sum halved in Phi_E^sel): tail', tEp.rich.toExponential(3), ' ratio', (tEp.rich / tE.rich).toExponential(3), Math.abs(tEp.rich / tE.rich - 0.5) > 1e-3 ? 'CONVICTED' : 'NOT CONVICTED');
// ---------- F5 (forms 12724b43): the selectrons' origin speed integrand against the word's, one shift e3, polarisation e1
const E3 = [0, 0, 1];
function f5(u, plant = false) {
  const A = norm3(u); let wE = 0, wB = 0, sE = 0, sB = 0;
  for (const sg of [1, -1]) {
    const w = add3(u, E3, sg), B = norm3(w);
    const p = (u[0] * w[0] + u[1] * w[1] + u[2] * w[2]) / (A * B);
    wE += (1 - p) / (2 * (A + B));
    wB += ((1 - 2 * (u[0] / A) * (w[0] / B) + p) / 2) / (A + B);
    sE += 1 / (A + B);
    sB += u[0] * u[0] / (A * B * (A + B));
  }
  const PhiE = wE, PhiB = -(wB - (1 - (u[0] / A) ** 2) / A);
  const PhiEs = 1 / A - (plant ? 0.5 : 1) * sE, PhiBs = (u[0] / A) ** 2 / A - sB;
  return { res: (PhiEs - PhiBs) + (PhiE - PhiB), scale: Math.abs(PhiE - PhiB) };
}
let f5max = 0, f5rel = 0, f5plant = 0;
for (let i = 0; i < 100000; i++) {
  const v = [0, 1, 2].map(() => 2 * rnd() - 1); const nv = norm3(v);
  const r = i % 2 === 0 ? 4 * rnd() : 50; const u = v.map((x) => x / nv * r);
  const a = f5(u); f5max = Math.max(f5max, Math.abs(a.res)); f5rel = Math.max(f5rel, Math.abs(a.res) / Math.max(a.scale, 1e-300));
  f5plant = Math.max(f5plant, Math.abs(f5(u, true).res));
}
console.log('F5  |(Phi_E^sel - Phi_B^sel) + (Phi_E - Phi_B)| over 1e5 points: max', f5max.toExponential(2), ' relative', f5rel.toExponential(2));
console.log('P-F5 (selectrons\' pair sum halved): max residual', f5plant.toExponential(2), f5plant > 1e-3 ? 'CONVICTED' : 'NOT CONVICTED');
