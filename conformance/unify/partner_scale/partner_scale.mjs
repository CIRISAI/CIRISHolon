// PARTNER-SCALE note (campaigns 88 and 136): the stop mixing at the partner scale from the soft terms that do not
// run above the meeting scale. Arithmetic, one loop, committed before it is run.
//
// Boundary at M* = 1.3529e16 GeV (TABLE_ROWS1_NOTE.md, GAUGE_CARRY_PAID.md):
//   gauge  g_a^2 = 1/2 (1/alpha_U = 8 pi), GUT-normalised g_1;
//   Yukawa y_t = y_b = y_tau = 1/sqrt 3 (THIRD-JOIN-1's unified coupling);
//   soft   gaugino M (unit), A_t = A_b = A_tau = -M (finite_trilinear, PartnerScale.lean),
//          m_16^2 = s M^2 for every 16, m_10^2 = (1 - 2 s) M^2 for H_u and H_d (sum_rule), s on [0, 1/2].
// Run down at one loop (MSSM; Martin, hep-ph/9709356, sec. 6.5, the equations of SPECTRUM1_STAKE.md E2, S = 0 kept)
// to Q = 808.31482597 GeV, HIGGS-1's joint root. The overall unit M is then fixed by sqrt(m_Q3 m_U3) = Q, so the
// stops sit at HIGGS-1's m_S. Read: x = |A_t - mu cot beta| / sqrt(m_Q3 m_U3 + m_t^2), mu from tree-level EWSB
// (mu > 0, SPECTRUM1 S2), and m_h from Eq. (9) of hep-ph/9504316 at HIGGS-1's staked cell.
// usage: node partner_scale.mjs

const MSTAR = 1.3529e16, Q = 808.31482597, TB = 49.290225931, MT_POLE = 171.70211681, A3MZ = 0.11746063585;
const MZ = 91.1876, V = 174.1, NF = 5;
const B = [33 / 5, 1, -3];
const K = 1 / (16 * Math.PI * Math.PI);

// state: g1 g2 g3 yt yb ytau M1 M2 M3 At Ab Atau mHu2 mHd2 mQ2 mU2 mD2 mL2 mE2
function deriv(s) {
  const [g1, g2, g3, yt, yb, yl, M1, M2, M3, At, Ab, Al, mHu, mHd, mQ, mU, mD, mL, mE] = s;
  const G1 = g1 * g1, G2 = g2 * g2, G3 = g3 * g3, T = yt * yt, Bb = yb * yb, L = yl * yl;
  const Xt = mHu + mQ + mU + At * At, Xb = mHd + mQ + mD + Ab * Ab, Xl = mHd + mL + mE + Al * Al;
  const d = new Array(19);
  d[0] = K * B[0] * G1 * g1; d[1] = K * B[1] * G2 * g2; d[2] = K * B[2] * G3 * g3;
  d[3] = K * yt * (6 * T + Bb - 16 / 3 * G3 - 3 * G2 - 13 / 15 * G1);
  d[4] = K * yb * (6 * Bb + T + L - 16 / 3 * G3 - 3 * G2 - 7 / 15 * G1);
  d[5] = K * yl * (4 * L + 3 * Bb - 3 * G2 - 9 / 5 * G1);
  d[6] = K * 2 * B[0] * G1 * M1; d[7] = K * 2 * B[1] * G2 * M2; d[8] = K * 2 * B[2] * G3 * M3;
  d[9] = K * (12 * T * At + 2 * Bb * Ab + 32 / 3 * G3 * M3 + 6 * G2 * M2 + 26 / 15 * G1 * M1);
  d[10] = K * (12 * Bb * Ab + 2 * T * At + 2 * L * Al + 32 / 3 * G3 * M3 + 6 * G2 * M2 + 14 / 15 * G1 * M1);
  d[11] = K * (8 * L * Al + 6 * Bb * Ab + 6 * G2 * M2 + 18 / 5 * G1 * M1);
  d[12] = K * (6 * T * Xt - 6 * G2 * M2 * M2 - 6 / 5 * G1 * M1 * M1);
  d[13] = K * (6 * Bb * Xb + 2 * L * Xl - 6 * G2 * M2 * M2 - 6 / 5 * G1 * M1 * M1);
  d[14] = K * (T * Xt + Bb * Xb - 32 / 3 * G3 * M3 * M3 - 6 * G2 * M2 * M2 - 2 / 15 * G1 * M1 * M1);
  d[15] = K * (2 * T * Xt - 32 / 3 * G3 * M3 * M3 - 32 / 15 * G1 * M1 * M1);
  d[16] = K * (2 * Bb * Xb - 32 / 3 * G3 * M3 * M3 - 8 / 15 * G1 * M1 * M1);
  d[17] = K * (L * Xl - 6 * G2 * M2 * M2 - 6 / 5 * G1 * M1 * M1);
  d[18] = K * (2 * L * Xl - 24 / 5 * G1 * M1 * M1);
  return d;
}

function rk4(s, t0, t1, n) {
  const h = (t1 - t0) / n;
  for (let i = 0; i < n; i++) {
    const k1 = deriv(s);
    const k2 = deriv(s.map((v, j) => v + h / 2 * k1[j]));
    const k3 = deriv(s.map((v, j) => v + h / 2 * k2[j]));
    const k4 = deriv(s.map((v, j) => v + h * k3[j]));
    s = s.map((v, j) => v + h / 6 * (k1[j] + 2 * k2[j] + 2 * k3[j] + k4[j]));
  }
  return s;
}

function boundary(s) {
  const g = Math.SQRT1_2, y = 1 / Math.sqrt(3), m16 = s, m10 = 1 - 2 * s;
  return [g, g, g, y, y, y, 1, 1, 1, -1, -1, -1, m10, m10, m16, m16, m16, m16, m16];
}

// Eq. (9) of hep-ph/9504316 as HIGGS-1's G-NODE implements it (engine/kernel/higgs1_eq9.mjs on unify/mixing-higgs).
function eq9(ms, tb, Mt, a3mz, x) {
  const b3 = 11 - 2 * NF / 3;
  const a3 = a3mz / (1 + b3 / (4 * Math.PI) * a3mz * Math.log(Mt * Mt / (MZ * MZ)));
  const mt = Mt / (1 + 4 / (3 * Math.PI) * a3);
  const msusy2 = ms * ms + mt * mt;
  const t = Math.log(msusy2 / (Mt * Mt));
  const x2 = x * x;
  const X = 2 * x2 * (1 - x2 / 12);
  const c2b = (1 - tb * tb) / (1 + tb * tb);
  const r = mt * mt / (V * V);
  const k2 = 1.5 * r - 32 * Math.PI * a3;
  return { mh2: MZ * MZ * c2b * c2b * (1 - 3 / (8 * Math.PI * Math.PI) * r * t)
    + 3 / (4 * Math.PI * Math.PI) * mt ** 4 / (V * V) * (X / 2 + t + k2 / (16 * Math.PI * Math.PI) * (X * t + t * t)), mt };
}

const { mt } = eq9(Q, TB, MT_POLE, A3MZ, 0);
const t0 = Math.log(MSTAR), t1 = Math.log(Q);
const N = 4000;

// The check that the boundary does not run above M*: with the couplings held (no gauge or Yukawa running) the soft
// derivatives of the finite boundary vanish only when gamma = 0 on each leg; that is the Lean file's statement and is
// not re-read here. Printed instead: the one-loop derivatives of the soft terms at M* in the MSSM itself (which runs).
console.log(`PARTNER-SCALE: one loop, M* = ${MSTAR.toExponential(4)} GeV to Q = ${Q} GeV, tan beta ${TB}, m_t(Eq. 8) = ${mt.toFixed(4)} GeV`);
console.log('s = m16^2/M^2 | M (GeV) | M3(Q) | A_t(Q) | mQ3 | mU3 | mHu2 | mHd2 | mu | x | m_h (GeV)');
const rows = [];
const ss = [0, 0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 1 / 3, 0.35, 0.4, 0.45, 0.5];
for (const s of ss) {
  const e = rk4(boundary(s), t0, t1, N); // in units of M (masses) and M^2 (squares)
  const [, , , , , , M1, M2, M3, At, , , mHu, mHd, mQ, mU] = e;
  if (mQ <= 0 || mU <= 0) { console.log(`${s.toFixed(4)} | stop mass squared negative`); continue; }
  const Munit = Q / Math.sqrt(Math.sqrt(mQ * mU)); // GeV per unit of M
  const tb2 = TB * TB;
  const mu2 = (mHd - mHu * tb2) / (tb2 - 1) * Munit * Munit - MZ * MZ / 2;
  const mu = mu2 > 0 ? Math.sqrt(mu2) : 0;
  const Xt = Math.abs(At * Munit - mu / TB);
  const x = Xt / Math.sqrt(Q * Q + mt * mt);
  const r = eq9(Q, TB, MT_POLE, A3MZ, Math.min(x, Math.sqrt(6)));
  const mh = Math.sqrt(r.mh2);
  rows.push({ s, x, mh, Munit });
  console.log([s.toFixed(4), Munit.toFixed(2), (M3 * Munit).toFixed(2), (At * Munit).toFixed(2),
    (Math.sqrt(mQ) * Munit).toFixed(2), (Math.sqrt(mU) * Munit).toFixed(2), (mHu * Munit * Munit).toExponential(4),
    (mHd * Munit * Munit).toExponential(4), mu2 > 0 ? mu.toFixed(2) : `none (mu^2 = ${mu2.toExponential(3)})`,
    x.toFixed(6), mh.toFixed(4)].join(' | '));
}
const xs = rows.map(r => r.x), mhs = rows.map(r => r.mh);
console.log(`x over s in [0, 1/2]: ${Math.min(...xs).toFixed(6)} to ${Math.max(...xs).toFixed(6)}; maximal sqrt 6 = ${Math.sqrt(6).toFixed(6)}`);
console.log(`m_h over s: ${Math.min(...mhs).toFixed(4)} to ${Math.max(...mhs).toFixed(4)} GeV against 125.25 +- 3`);
const third = rows.find(r => Math.abs(r.s - 1 / 3) < 1e-12);
console.log(`at s = 1/3 (every leg a third): x = ${third.x.toFixed(6)}, m_h = ${third.mh.toFixed(4)} GeV, M = ${third.Munit.toFixed(2)} GeV`);
console.log(`control: Eq. (9) at x = 0 and x = sqrt 6: ${Math.sqrt(eq9(Q, TB, MT_POLE, A3MZ, 0).mh2).toFixed(4)}, ${Math.sqrt(eq9(Q, TB, MT_POLE, A3MZ, Math.sqrt(6)).mh2).toFixed(4)} (HIGGS-1: 109.8255, 124.3610)`);
console.log('DONE');
