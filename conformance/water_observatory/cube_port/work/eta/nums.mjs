// S5A-SHEAR-1 draft 1: every derived number of the stake, from the record's constants. Arithmetic only, no carrier run.
import fs from 'fs';
const erf = x => { // Abramowitz-Stegun 7.1.26 is too coarse; use a series/continued fraction to 1e-15
  const t = Math.abs(x); let s;
  if (t < 3) { let sum = 0, term = t, n = 0; while (Math.abs(term) > 1e-17 * Math.abs(sum) || n < 5) { sum += term / (2 * n + 1); n++; term *= -t * t / n; if (n > 200) break; } s = 2 / Math.sqrt(Math.PI) * sum; }
  else { // erfc continued fraction
    let f = 0; for (let k = 60; k >= 1; k--) f = k / 2 / (t + f); s = 1 - Math.exp(-t * t) / Math.sqrt(Math.PI) / (t + f); }
  return x < 0 ? -s : s; };
const L = 18.630983, KB = 0.0083144626, ACCEL = 100.0, MASS = [15.9994, 1.008, 1.008];
const mt = (15.9994 + 1.008) + 1.008, T = 300.0, tc = 2.5, dt = 0.010;
const k1 = 2 * Math.PI / L, k2 = 2 * k1;
const s2 = KB * T * ACCEL / mt, vth = Math.sqrt(s2);
const lg = Math.log10, l2 = Math.log2;
console.log({ k1, k2, k1sq: k1 * k1, k2sq: k2 * k2, mt, s2, vth, kv1: k1 * vth, kv2: k2 * vth });
const nuFree = k => vth / (k * Math.sqrt(Math.PI / 2));
const a1 = k1 * vth * tc / Math.SQRT2, a2 = k2 * vth * tc / Math.SQRT2;
const f1 = nuFree(k1) / erf(a1), f2 = nuFree(k2) / erf(a2);
console.log('FREE nu k1 untrunc', nuFree(k1), 'erf', erf(a1), 'trunc', f1, '| 2k1', nuFree(k2), erf(a2), f2, '| r', f1 / f2, 'log2', l2(f1 / f2), 'log10 f1', lg(f1));
const trE = (nu, k) => nu / (1 - Math.exp(-nu * k * k * tc));
const mlo = trE(14, k1), mhi = trE(58, k1), wat = 100.3;
console.log('MODEL lo read', mlo, lg(mlo), ' hi', mhi, lg(mhi), ' WATER', wat, lg(wat));
const e1 = (lg(f1) + lg(mlo)) / 2, e2 = (lg(mhi) + lg(wat)) / 2;
console.log('ETA edge1', e1, 10 ** e1, 'dist', lg(mlo) - e1, ' edge2', e2, 10 ** e2, 'dist', lg(wat) - e2);
// SLOPE cells
const G = nu => nu * k1 * k1;
const visc = (1 - Math.exp(-4 * G(14) * tc)) / (1 - Math.exp(-G(14) * tc));
const kinE = 2 * (1 - Math.exp(-2 * G(14) * tc)) / (1 - Math.exp(-G(14) * tc));
console.log('VISCOUS max r', visc, l2(visc), ' KINETIC exp max r', kinE, l2(kinE));
// record carries
const vs128 = [1.8, 1.4, 1.5, 1.7, 1.8, 1.9].map(x => x * 1e-4), vs432 = [5.0, 4.4, 5.8].map(x => x * 1e-4);
const mean = a => a.reduce((s, x) => s + x, 0) / a.length;
const e128 = mean(vs128), e432 = mean(vs432), r3 = 4.4e-4, ts = mean([3.9e-4, 3.5e-4]);
const ka = 0.27, kb = 0.40, nu = eta => eta / 1000 / 1e-8;
const pw = (ea, eb) => { const p = Math.log(eb / ea) / Math.log(kb / ka); return { p, nu1: nu(ea * Math.exp(p * Math.log(k1 / ka))), r: 2 ** (-p) }; };
const lor = (ea, eb) => { const R = ea / eb; // (1+a kb^2)/(1+a ka^2) = R
  const al = (R - 1) / (kb * kb - R * ka * ka); if (!(al >= 0) || !isFinite(al)) return null;
  return { alpha: al, nu1: nu(ea * (1 + al * ka * ka) / (1 + al * k1 * k1)), r: (1 + al * k2 * k2) / (1 + al * k1 * k1) }; };
const P = { A: [e432, e128], B: [r3, e128], C: [e432, ts], D: [r3, ts] };
console.log('means', { e128, e432, ts, ratioA: e432 / e128, ratioB: r3 / e128, ratioC: e432 / ts, ratioD: r3 / ts, lorMax: (kb / ka) ** 2 });
for (const [n, [a, b]] of Object.entries(P)) { const x = pw(a, b), y = lor(a, b);
  console.log(n, 'power p', x.p.toFixed(4), 'nu(k1)', x.nu1.toFixed(3), 'r', x.r.toFixed(4), 'log2', l2(x.r).toFixed(4), '| lorentz', y ? `alpha ${y.alpha.toFixed(3)} nu(k1) ${y.nu1.toFixed(3)} r ${y.r.toFixed(4)} log2 ${l2(y.r).toFixed(4)}` : 'none'); }
console.log('flat Gamma 3.18/ps at k1: nu', 3.18 / (k1 * k1));
// STEEP read with truncation, each pairing at its own rent
for (const n of ['A', 'B']) { const [a, b] = P[n]; const x = pw(a, b); const g1 = G(x.nu1), g2 = 4 * g1 / x.r;
  const rr = x.r * (1 - Math.exp(-g2 * tc)) / (1 - Math.exp(-g1 * tc)); console.log('STEEP', n, 'G1', g1, 'G2', g2, 'r read', rr, 'log2', l2(rr)); }
// TIP3P literature
console.log('TIP3P 0.321 mPa s at rho 1000: nu', nu(0.321e-3), 'log10', lg(nu(0.321e-3)));
// G-W1 plant
console.log('G-W1 plant: dt/tau (300/301.4 - 1) =', (0.0025 / 0.5) * (300 / 301.4 - 1));
// G-W2 plant and bsum bound part from SCENE1
const lines = fs.readFileSync(process.argv[2], 'utf8').split('\n').filter(l => l && !l.startsWith('#'));
let bsum = 0, Px = 0, Py = 0, Pz = 0, ctop = -1e9, cbot = 1e9;
for (let m = 0; m < 144; m++) { const x = lines[1 + m].trim().split(/\s+/).map(Number);
  for (let k = 0; k < 3; k++) bsum += MASS[k] * ((Math.abs(x[3 * k]) + Math.abs(x[3 * k + 1])) + Math.abs(x[3 * k + 2]));
  Px += mt * x[9]; Py += mt * x[10]; Pz += mt * x[11];
  const cz = (MASS[0] * x[2] + MASS[1] * x[5] + MASS[2] * x[8]) / mt; ctop = Math.max(ctop, cz); cbot = Math.min(cbot, cz); }
const Mtot = 144 * mt, u = 2 ** -52;
console.log('bsum_step', bsum, 'per step bound part', (2 * u) * (bsum / 0.0025), 'over 2500 steps', 2500 * (2 * u) * (bsum / 0.0025));
console.log('P', Px, Py, Pz, 'M', Mtot, 'Vz', Pz / Mtot, 'top', ctop, 'to ceiling ps', (12.0 - ctop) / (Pz / Mtot), 'steps', (12.0 - ctop) / (Pz / Mtot) / 0.0025, 'bottom', cbot, 'gap to floor', cbot + 10.815491);
console.log('KE_com z (kJ/mol)', Pz * Pz / (2 * Mtot) / ACCEL, ' total KE at 300 K (kJ/mol)', 3 * 144 * KB * 300, ' in-plane COM KE', (Px * Px + Py * Py) / (2 * Mtot) / ACCEL, 'U', Px / Mtot, Py / Mtot);
console.log('G-W2 plant dP', 0.01 * mt);
// G-W3 plant (a)
console.log('G-W3a: lambda 1.01 -> lambda^2-1 =', 1.01 ** 2 - 1);
// G-W3 (b) plant: 40 cycles, T0 330, start 301.4 at R0, stretch 1 ps, tau_eff = 0.5 * ratio
for (const ratio of [1, 3.3, 10]) { const te = 0.5 * ratio, f = Math.exp(-1 / te); let Tn = 301.4, s = Tn; for (let n = 1; n < 40; n++) { Tn = 330 - (330 - Tn) * f; s += Tn; } console.log('G-W3b ratio', ratio, 'mean T over 40 segments', s / 40); }
// G-W4 sigma and plant
const Ttot = 800 * 6.25;
const sgG = k => Math.sqrt(2 / Ttot * Math.sqrt(Math.PI) / (k * vth)) / 2, sgE = g => Math.sqrt(2 / (g * Ttot)) / 2;
console.log('G-W4 sigma pooled FREE k1', sgG(k1), '4sigma', 4 * sgG(k1), ' FREE 2k1', sgG(k2), ' exp nu14 k1', sgE(G(14)));
const N = 144; for (const vd of [1.0]) { const num = 2 * s2 * (N - 1) + vd * vd * N * N / 4, den = 2 * s2 * (N - 1) + vd * vd * N / 2; console.log('G-W4 plant vd', vd, 'R_eq', num / den); }
// G-W7 planted reads
for (const n of [14, 30, 58]) console.log('G-W7 nu', n, 'k1 read', trE(n, k1), '2k1 read (viscous)', trE(n, k2), 'r', trE(n, k1) / trE(n, k2));
// cost and frames
const steps = 800 * 2500 + 799 * 400; console.log('steps', steps, 's at 0.5 ms', steps * 0.5e-3, 'at 1.26 ms', steps * 1.26e-3, 'frames', 800 * 626, 'bytes', 800 * 626 * 144 * 6 * 8);
console.log('areal mass amu/A2', 144 * mt / (L * L), ' amu/A3 -> kg/m3', 1.66053906660e-27 / 1e-30);
console.log('free 1/(k v) k1 ps', 1 / (k1 * vth), ' Gaussian at tc: exp(-a^2)', Math.exp(-a1 * a1));
console.log('sd_ln MC S=800 max k1 0.0220 -> log10', 0.0220 / Math.LN10, '3x', 3 * 0.0220 / Math.LN10);
console.log('SLOPE sd log2 worst', Math.hypot(0.0220, 0.0250) / Math.LN2, '3x', 3 * Math.hypot(0.0220, 0.0250) / Math.LN2);
console.log('G-W6 eps: terms per lag', 4 * 800 * 626, ' n u', 4 * 800 * 626 * 2 ** -53, ' x 7.5', 7.5 * 4 * 800 * 626 * 2 ** -53);
