// FIRST-FILL-RATE: the walk's own write of the heaviest state at the first frame, against FIRST-FILL-1's line G.
// Arithmetic only, on the record's equation (walk.rs `source`; FIRST_FILL1_STAKE.md section 2):
//   dx/dz = -(D + D_X) x + (1/2) z^2 K1(z),  D = K z K1/K2,  N_eq = z^2 K2 / 2,  x = N - N_eq.
// The empty start and the filled start differ by Delta = x_filled - x_empty, which obeys the homogeneous equation;
// the sectors' source is g = D x, so the excess moves by eps * integral of D * Delta * S(z) dz (linear in Delta).
// The coefficient is read off FIRST-FILL-1's own points (READ1.txt, the cell) and applied to the walk's write.
// Usage: node fill_rate.mjs  (no arguments; every input is a record number written below with its source)

// ---- the record (READ1.txt line 2 and the cell's row; FIRST_HEAT3_CELL_RESULTS.md) ----
const a = 1.1100728148769303;          // the cell, 4 sqrt(ln 2)/3 Planck lengths (ClosedGroup.cell_of_sixteen)
const K = 2.8641865924810377;          // the washout at the cell's fixed point
const zF = 0.010443364214395068;       // z_first = sqrt(2a/n'), the end of frame 1
const zS = 0.01044463;                 // the start on the record's grid (index 40)
const nP = 20356.383029616172;         // n', Planck times per Hubble time at T = M
const d = 8.92e-3;                     // the record's d (CELL_WIDTH1; FIRST_HEAT2_AMEND1)
const etaObs = 6.1e-10;                // measured baryon-to-photon ratio (FIRST_HEAT1_STAKE.md line 114)
const A2 = 1.2540075e-3;               // the filled start, D alone (READ1.txt "A2 (filled, D alone)")
// line G at the cell (READ1.txt): G, A_X, A2_X, R_fill, tol_R
const lineG = [
  [0.25, 7.1838519e-4, 7.4385958e-4, 0.96575377, 2.9986e-3],
  [0.5, 7.1251501e-4, 7.1849398e-4, 0.99167846, 2.0665e-3],
  [1, 7.0395740e-4, 7.0517749e-4, 0.99826982, 4.8854e-4],
  [2, 6.9804948e-4, 6.9835509e-4, 0.99956238, 1.2373e-4],
  [4, 6.9480276e-4, 6.9490213e-4, 0.99985700, 4.0431e-5],
  [8, 6.9312594e-4, 6.9316512e-4, 0.99994348, 3.6764e-5],
  [16, 6.9227665e-4, 6.9229398e-4, 0.99997498, 4.1422e-5],
];

// ---- Bessel K0, K1 (Abramowitz and Stegun 9.8.5 to 9.8.8), K2 by recurrence ----
function I0(x) { const t = x / 3.75, t2 = t * t;
  return 1 + t2 * (3.5156229 + t2 * (3.0899424 + t2 * (1.2067492 + t2 * (0.2659732 + t2 * (0.0360768 + t2 * 0.0045813))))); }
function I1(x) { const t = x / 3.75, t2 = t * t;
  return x * (0.5 + t2 * (0.87890594 + t2 * (0.51498869 + t2 * (0.15084934 + t2 * (0.02658733 + t2 * (0.00301532 + t2 * 0.00032411)))))); }
function K0(x) { if (x <= 2) { const y = x * x / 4;
    return -Math.log(x / 2) * I0(x) + (-0.57721566 + y * (0.42278420 + y * (0.23069756 + y * (0.03488590 + y * (0.00262698 + y * (0.00010750 + y * 0.0000074)))))); }
  const y = 2 / x; return Math.exp(-x) / Math.sqrt(x) * (1.25331414 + y * (-0.07832358 + y * (0.02189568 + y * (-0.01062446 + y * (0.00587872 + y * (-0.00251540 + y * 0.00053208)))))); }
function K1(x) { if (x <= 2) { const y = x * x / 4;
    return Math.log(x / 2) * I1(x) + (1 / x) * (1 + y * (0.15443144 + y * (-0.67278579 + y * (-0.18156897 + y * (-0.01919402 + y * (-0.00110404 + y * -0.00004686)))))); }
  const y = 2 / x; return Math.exp(-x) / Math.sqrt(x) * (1.25331414 + y * (0.23498619 + y * (-0.03655620 + y * (0.01504268 + y * (-0.00780353 + y * (0.00325614 + y * -0.00068245)))))); }
const K2 = (x) => K0(x) + 2 * K1(x) / x;
const D = (z) => K * z * K1(z) / K2(z);
const Neq = (z) => z * z * K2(z) / 2;

// ---- grid in z from zS to ZMAX, fine (the deficits die by z ~ 0.2 for G >= 1/4) ----
const ZMAX = 1.0, NSTEP = 2_000_000;
const hz = (ZMAX - zS) / NSTEP;
const nOf = (z) => (z / zF) ** 2;     // H0's frame: z(n) = z_first sqrt(n)

// integral of D * Delta, with Delta' = -(D + rate(z)) Delta outside the write and Delta = deficit(z) inside it
function deficitIntegral(rateX, deficitInWrite, zWhole) {
  // deficitInWrite(z): x_ref - x_walk while the write runs (z < zWhole); afterwards Delta decays under D + rateX
  let I = 0, Delta = deficitInWrite ? deficitInWrite(zS) : Neq(zS), xref = 0, handover = 0;
  let prevF = D(zS) * Delta;
  for (let i = 1; i <= NSTEP; i++) {
    const z0 = zS + (i - 1) * hz, z1 = z0 + hz, zm = z0 + hz / 2;
    // x_ref: the filled start under D alone (its own small departure from N_eq), needed for the walk's handover
    const src = 0.5 * zm * zm * K1(zm), dm = D(zm);
    xref = xref * Math.exp(-dm * hz) + src * (1 - Math.exp(-dm * hz)) / dm;
    if (deficitInWrite && z1 < zWhole) {
      Delta = deficitInWrite(z1);
    } else if (deficitInWrite && z0 < zWhole) {
      // at the write's end x_walk = 0 and x_ref is the filled run's own small excess over N_eq: a persisting offset
      // in the start, of the kind the record calibrates by its two filled starts (Z0 and z_s), not by line G
      handover = xref; Delta = 0;
    } else if (!deficitInWrite) {
      Delta = Delta * Math.exp(-(dm + rateX(zm)) * hz);
    }
    const f = D(z1) * Delta;
    I += 0.5 * (prevF + f) * hz;
    prevF = f;
  }
  return deficitInWrite ? [I, handover] : I;
}

const out = [];
const p = (s) => { out.push(s); console.log(s); };
p(`FIRST-FILL-RATE arithmetic. Cell a ${a}, K ${K}, z_first ${zF}, z_s ${zS}, n' ${nP}`);
p(`expansion per frame at frame n: H * (a t_P) = 1/(2n); at frame 1: 0.5`);
p(`check: T_1 = M_Pl/sqrt(2 h a) with h = 1.66 sqrt(228.75): ${(1.220890e19 / Math.sqrt(2 * 1.66 * Math.sqrt(228.75) * a)).toExponential(5)} GeV (READ1: 1.635277591e18)`);

// ---- line G: the deficit integral and the coefficient c(G) = (A2_X - A_X) / I_G ----
p(`\nline G: G, I_G (exact D), dA = A2_X - A_X, c = dA / I_G, small-z form 2(2/G^3+2/G^2+1/G) * K zF^3 / 4`);
const cs = [];
for (const [G, AX, A2X] of lineG) {
  const I = deficitIntegral(() => G / zF, null, 0);
  const dA = A2X - AX;
  const small = 2 * (2 / G ** 3 + 2 / G ** 2 + 1 / G) * K * zF ** 3 / 4;
  cs.push([G, dA / I]);
  p(`  G ${G}: I_G ${I.toExponential(5)}  dA ${dA.toExponential(5)}  c ${(dA / I).toExponential(5)}  small-z I ${small.toExponential(5)}`);
}
const cMax = Math.max(...cs.filter(([G]) => G >= 1).map(([, c]) => c));
const cMin = Math.min(...cs.filter(([G]) => G >= 1).map(([, c]) => c));
p(`  c over G = 1 to 16: ${cMin.toExponential(5)} to ${cMax.toExponential(5)} (spread ${(cMax / cMin - 1).toExponential(2)})`);

// ---- the walk's write: one frame writes a third; the first frame's record is whole at frame 9 (RipplesWrite) ----
// x_walk = (w - 1) N_eq while the write runs; Delta = x_ref - x_walk ~ (1 - w) N_eq
const profiles = [
  ['W9  tier-1 thirds, whole at frame 9, from the walk start (primary)', (n) => Math.min(1, Math.floor(n / 3 + 1e-12) / 3), 9],
  ['W9s tier-1 thirds, write starting at frame 1 (FIRST-FILL-1 empty at z_first), whole at frame 10', (n) => Math.min(1, Math.floor((n - 1) / 3 + 1e-12) / 3), 10],
  ['W9l tier-1 written linearly n/9, whole at frame 9', (n) => Math.min(1, n / 9), 9],
  ['W3  tier-0 thirds, whole at frame 3 (the heavy copy massive: EndToEnd.massive_writes_thirds)', (n) => Math.min(1, Math.floor(n + 1e-12) / 3), 3],
];
p(`\nthe walk's write: profile, I_w, I_w / I_G(1), dA_w = c I_w (c from min to max), R_w = 1 - dA_w / A2, eta_w`);
const IG1 = deficitIntegral(() => 1 / zF, null, 0);
// the record's start sensitivity: filled at Z0 = 0.01 and at z_s (FIRST_HEAT3_CELL_RESULTS.md): A(Z0), A(z_s)
const AZ0 = 1.2540024e-3, Azs = 1.2539937e-3, Z0 = 1e-2;
const sStart = ((AZ0 - Azs) / AZ0) / (Neq(Z0) - Neq(zS));
p(`  start sensitivity from the record: relative dA per unit of N offset ${sStart.toExponential(4)} (N_eq(Z0) - N_eq(z_s) = ${(Neq(Z0) - Neq(zS)).toExponential(4)})`);
const etaFilled = a * d * A2 / nP;
p(`  eta of the filled start at the cell's fixed point, a d A2 / n' = ${etaFilled.toExponential(5)} (the loop's own, measured ${etaObs})`);
for (const [name, w, nWhole] of profiles) {
  const zWhole = zF * Math.sqrt(nWhole);
  const [I, hand] = deficitIntegral((z) => 0, (z) => (1 - w(nOf(z))) * Neq(z), zWhole);
  const dRhand = sStart * hand;
  const Rlo = 1 - cMax * I / A2 - dRhand, Rhi = 1 - cMin * I / A2 - dRhand;
  p(`    write phase: 1 - R = ${(cMax * I / A2).toExponential(3)};  handover offset x_ref(z_whole) ${hand.toExponential(4)}, its share ${dRhand.toExponential(3)}`);
  p(`  ${name}`);
  p(`    z_whole ${zWhole.toExponential(5)}  I_w ${I.toExponential(5)}  I_w/I_G(1) ${(I / IG1).toFixed(5)}  R_w ${Rlo.toFixed(6)} to ${Rhi.toFixed(6)}  1-R_w <= ${(1 - Rlo).toExponential(3)}  eta_w ${(etaFilled * Rlo).toExponential(5)} to ${(etaFilled * Rhi).toExponential(5)}`);
  // the line-G point with the same deficit integral
  let lo = 0.25, hi = 64;
  for (let k = 0; k < 40; k++) { const mid = Math.sqrt(lo * hi); const Im = 2 * (2 / mid ** 3 + 2 / mid ** 2 + 1 / mid);
    const Iw = I / (K * zF ** 3 / 4); if (Im > Iw) lo = mid; else hi = mid; }
  p(`    the line-G point with the same small-z deficit: G_eq ${Math.sqrt(lo * hi).toFixed(4)}`);
}
p(`\nfill at frame n, walk W9 against line G at G* = 1 (1 - exp(-(sqrt n - 1))):`);
for (const n of [1, 2, 3, 4, 6, 9, 10, 16]) {
  p(`  n ${n}: z ${(zF * Math.sqrt(n)).toExponential(4)}  walk ${Math.min(1, Math.floor(n / 3 + 1e-12) / 3).toFixed(4)}  G*=1 ${(1 - Math.exp(-(Math.sqrt(n) - 1))).toFixed(4)}`);
}
