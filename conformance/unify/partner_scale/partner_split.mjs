// PARTNER-SCALE, the split spectrum (campaigns 88, 136): the overall scale M that the measured alpha_em fixes when the
// partners sit at the finite boundary's own masses in place of HALF-1's one common scale. Arithmetic, one loop,
// committed before it is run.
//
// Method: TRIPLET1_STAKE.md's species thresholds (line 27): each species s enters as a one-loop offset
// delta_i = (1/2 pi) Db_{i,s} ln(m_s / m_S) in 1/alpha_i, Db_s of MSSM minus SM, summing to (5/2, 25/6, 4); gluino at
// M_3(Q), wino at |M_2(Q)|, higgsino at |mu|, heavy Higgs doublet at m_A, sfermions at their soft masses at Q
// (families 1 and 2 with no Yukawa); bino no weight. Taken relative to HALF-1's common m_S = 796.62127327 GeV
// (READ.txt, line M), where sin^2 theta_W = 0.23196154277 and alpha_s = 0.11739215696 with alpha_em measured.
// Below a species' mass its share of the MSSM coefficient is absent, so relative to the common scale
// 1/alpha_i(M_Z) moves by -(1/2 pi) sum_s Db_{i,s} ln(m_s / m_S). alpha_em measured fixes
// sum_s (Db_2 + (5/3) Db_1)_s ln(m_s / m_S) = 0 (1/alpha_em = 1/alpha_2 + (5/3)/alpha_1). Solved for M by bisection,
// each M a full one-loop run of the boundary (A = -M, m_16^2 = s M^2, m_10^2 = (1 - 2 s) M^2, g^2 = 1/2,
// y = 1/sqrt 3 at M* = 1.3529e16 GeV) to Q = sqrt(m_Q3 m_U3), iterated.
// Then: sin^2 theta_W = (1/alpha_2)/(1/alpha_em), alpha_s; the physical stops, stau and bino; x = |X_t| /
// sqrt(m_t1 m_t2 + m_t^2) and Eq. (9) at ms = sqrt(m_t1 m_t2) (HIGGS-1's tan beta, M_t, alpha_s(M_Z) held).
// usage: node partner_split.mjs

const MSTAR = 1.3529e16, MS0 = 796.62127327235203, SW0 = 0.23196154277428394, AS0 = 0.11739215696134919;
const AEM_INV = 127.951, TB = 49.290225931, MT_POLE = 171.70211681, A3MZ = 0.11746063585;
const MZ = 91.1876, V = 174.1, NF = 5, MTAU = 1.77686, SW2 = 0.23122;
const B = [33 / 5, 1, -3];
const K = 1 / (16 * Math.PI * Math.PI);

// state: g1 g2 g3 yt yb ytau M1 M2 M3 At Ab Atau mHu2 mHd2 mQ3 mU3 mD3 mL3 mE3 mQ1 mU1 mD1 mL1 mE1
function deriv(s) {
  const [g1, g2, g3, yt, yb, yl, M1, M2, M3, At, Ab, Al, mHu, mHd, mQ, mU, mD, mL, mE] = s;
  const G1 = g1 * g1, G2 = g2 * g2, G3 = g3 * g3, T = yt * yt, Bb = yb * yb, L = yl * yl;
  const Xt = mHu + mQ + mU + At * At, Xb = mHd + mQ + mD + Ab * Ab, Xl = mHd + mL + mE + Al * Al;
  const g1M = G1 * M1 * M1, g2M = G2 * M2 * M2, g3M = G3 * M3 * M3;
  return [
    K * B[0] * G1 * g1, K * B[1] * G2 * g2, K * B[2] * G3 * g3,
    K * yt * (6 * T + Bb - 16 / 3 * G3 - 3 * G2 - 13 / 15 * G1),
    K * yb * (6 * Bb + T + L - 16 / 3 * G3 - 3 * G2 - 7 / 15 * G1),
    K * yl * (4 * L + 3 * Bb - 3 * G2 - 9 / 5 * G1),
    K * 2 * B[0] * G1 * M1, K * 2 * B[1] * G2 * M2, K * 2 * B[2] * G3 * M3,
    K * (12 * T * At + 2 * Bb * Ab + 32 / 3 * G3 * M3 + 6 * G2 * M2 + 26 / 15 * G1 * M1),
    K * (12 * Bb * Ab + 2 * T * At + 2 * L * Al + 32 / 3 * G3 * M3 + 6 * G2 * M2 + 14 / 15 * G1 * M1),
    K * (8 * L * Al + 6 * Bb * Ab + 6 * G2 * M2 + 18 / 5 * G1 * M1),
    K * (6 * T * Xt - 6 * g2M - 6 / 5 * g1M),
    K * (6 * Bb * Xb + 2 * L * Xl - 6 * g2M - 6 / 5 * g1M),
    K * (T * Xt + Bb * Xb - 32 / 3 * g3M - 6 * g2M - 2 / 15 * g1M),
    K * (2 * T * Xt - 32 / 3 * g3M - 32 / 15 * g1M),
    K * (2 * Bb * Xb - 32 / 3 * g3M - 8 / 15 * g1M),
    K * (L * Xl - 6 * g2M - 6 / 5 * g1M),
    K * (2 * L * Xl - 24 / 5 * g1M),
    K * (-32 / 3 * g3M - 6 * g2M - 2 / 15 * g1M),
    K * (-32 / 3 * g3M - 32 / 15 * g1M),
    K * (-32 / 3 * g3M - 8 / 15 * g1M),
    K * (-6 * g2M - 6 / 5 * g1M),
    K * (-24 / 5 * g1M),
  ];
}
function rk4(s, t0, t1, n) {
  const h = (t1 - t0) / n;
  for (let i = 0; i < n; i++) {
    const k1 = deriv(s), k2 = deriv(s.map((v, j) => v + h / 2 * k1[j]));
    const k3 = deriv(s.map((v, j) => v + h / 2 * k2[j])), k4 = deriv(s.map((v, j) => v + h * k3[j]));
    s = s.map((v, j) => v + h / 6 * (k1[j] + 2 * k2[j] + 2 * k3[j] + k4[j]));
  }
  return s;
}
function boundary(s, M) {
  const g = Math.SQRT1_2, y = 1 / Math.sqrt(3), m16 = s * M * M, m10 = (1 - 2 * s) * M * M;
  return [g, g, g, y, y, y, M, M, M, -M, -M, -M, m10, m10, m16, m16, m16, m16, m16, m16, m16, m16, m16, m16];
}
function eq9(ms, tb, Mt, a3mz, x) {
  const b3 = 11 - 2 * NF / 3;
  const a3 = a3mz / (1 + b3 / (4 * Math.PI) * a3mz * Math.log(Mt * Mt / (MZ * MZ)));
  const mt = Mt / (1 + 4 / (3 * Math.PI) * a3);
  const t = Math.log((ms * ms + mt * mt) / (Mt * Mt));
  const x2 = x * x, X = 2 * x2 * (1 - x2 / 12);
  const c2b = (1 - tb * tb) / (1 + tb * tb), r = mt * mt / (V * V), k2 = 1.5 * r - 32 * Math.PI * a3;
  return { mh2: MZ * MZ * c2b * c2b * (1 - 3 / (8 * Math.PI * Math.PI) * r * t)
    + 3 / (4 * Math.PI * Math.PI) * mt ** 4 / (V * V) * (X / 2 + t + k2 / (16 * Math.PI * Math.PI) * (X * t + t * t)), mt };
}
function eig2(a, b, c) { const m = (a + c) / 2, d = Math.sqrt(((a - c) / 2) ** 2 + b * b); return [m - d, m + d]; }

const MT_RUN = eq9(800, TB, MT_POLE, A3MZ, 0).mt;
const C2B = (1 - TB * TB) / (1 + TB * TB);

function spectrum(s, M) {
  let Q = 2 * M, e;
  for (let it = 0; it < 6; it++) {
    e = rk4(boundary(s, M), Math.log(MSTAR), Math.log(Q), 3000);
    Q = Math.sqrt(Math.sqrt(Math.max(e[14], 1) * Math.max(e[15], 1)));
  }
  const [, , , , , , M1, M2, M3, At, , Al, mHu, mHd, mQ3, mU3, mD3, mL3, mE3, mQ1, mU1, mD1, mL1, mE1] = e;
  const tb2 = TB * TB;
  const mu2 = (mHd - mHu * tb2) / (tb2 - 1) - MZ * MZ / 2;
  const mu = Math.sqrt(Math.max(mu2, 0));
  const mA2 = mHu + mHd + 2 * mu2;
  const Xt = At - mu / TB;
  const dL = (0.5 - 2 / 3 * SW2) * MZ * MZ * C2B, dR = 2 / 3 * SW2 * MZ * MZ * C2B;
  const st = eig2(mQ3 + MT_RUN ** 2 + dL, MT_RUN * Xt, mU3 + MT_RUN ** 2 + dR).map(Math.sqrt);
  const dLt = (-0.5 + SW2) * MZ * MZ * C2B, dRt = -SW2 * MZ * MZ * C2B;
  const sta2 = eig2(mL3 + MTAU ** 2 + dLt, MTAU * (Al - mu * TB), mE3 + MTAU ** 2 + dRt);
  const species = [ // [mass, Db1, Db2, Db3]
    [Math.abs(M3), 0, 0, 2], [Math.abs(M2), 0, 4 / 3, 0], [mu, 2 / 5, 2 / 3, 0], [Math.sqrt(Math.max(mA2, 1)), 1 / 10, 1 / 6, 0]];
  const fam = (q, u, d, l, ee) => { species.push([Math.sqrt(q), 1 / 30, 1 / 2, 1 / 3], [Math.sqrt(u), 4 / 15, 0, 1 / 6],
    [Math.sqrt(d), 1 / 15, 0, 1 / 6], [Math.sqrt(l), 1 / 10, 1 / 6, 0], [Math.sqrt(ee), 1 / 5, 0, 0]); };
  fam(mQ1, mU1, mD1, mL1, mE1); fam(mQ1, mU1, mD1, mL1, mE1); fam(mQ3, mU3, mD3, mL3, mE3);
  let S1 = 0, S2 = 0, S3 = 0;
  for (const [m, b1, b2, b3] of species) { const l = Math.log(m / MS0); S1 += b1 * l; S2 += b2 * l; S3 += b3 * l; }
  return { Q, M1, M2, M3, mu, mu2, mA2, Xt, st, sta2, mQ1, S1, S2, S3, cond: S2 + 5 / 3 * S1 };
}

function solve(s) {
  let lo = 100, hi = 5000;
  for (let i = 0; i < 80; i++) { const m = Math.sqrt(lo * hi); if (spectrum(s, m).cond < 0) lo = m; else hi = m; }
  const M = Math.sqrt(lo * hi), r = spectrum(s, M);
  const inv2 = SW0 * AEM_INV - r.S2 / (2 * Math.PI), inv3 = 1 / AS0 - r.S3 / (2 * Math.PI);
  const ms = Math.sqrt(r.st[0] * r.st[1]);
  const x = Math.abs(r.Xt) / Math.sqrt(ms * ms + MT_RUN * MT_RUN);
  const mh = Math.sqrt(eq9(ms, TB, MT_POLE, A3MZ, Math.min(x, Math.sqrt(6))).mh2);
  return { s, M, r, sw: inv2 / AEM_INV, as: 1 / inv3, ms, x, mh };
}

console.log(`PARTNER-SPLIT: alpha_em fixes M with the partners at the finite boundary's masses; one loop; HALF-1 base m_S = ${MS0}`);
console.log('s | M (GeV) | Q | gluino M3(Q) | stop1 | stop2 | bino M1(Q) | stau1 | wino M2 | mu | m_A | squark1 soft | X_t/M_SUSY | m_h Eq.9 | sin2 theta_W | alpha_s | cond');
for (const s of [0, 1 / 3, 0.5]) {
  const o = solve(s), r = o.r;
  console.log([s.toFixed(4), o.M.toFixed(2), r.Q.toFixed(2), Math.abs(r.M3).toFixed(2), r.st[0].toFixed(2), r.st[1].toFixed(2),
    Math.abs(r.M1).toFixed(2), r.sta2[0] > 0 ? Math.sqrt(r.sta2[0]).toFixed(2) : `tachyon (${r.sta2[0].toExponential(3)})`,
    Math.abs(r.M2).toFixed(2), r.mu2 > 0 ? r.mu.toFixed(2) : 'none', r.mA2 > 0 ? Math.sqrt(r.mA2).toFixed(2) : `tachyon (${r.mA2.toExponential(3)})`,
    Math.sqrt(r.mQ1).toFixed(2), o.x.toFixed(6), o.mh.toFixed(4), o.sw.toFixed(6), o.as.toFixed(6), r.cond.toExponential(2)].join(' | '));
  console.log(`  against measured: sin2 ${((o.sw / 0.23122 - 1) * 100).toFixed(3)} %, alpha_s ${((o.as / 0.1179 - 1) * 100).toFixed(3)} %; HALF-1's common scale gave +0.321 %, -0.431 %`);
}
console.log('DONE');
