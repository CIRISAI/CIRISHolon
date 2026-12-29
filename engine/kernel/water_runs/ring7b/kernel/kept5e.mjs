// The kept sheet's arithmetic on the spread walk's sums (briefs/KEPT.md, B7): the motion that the widths hold, the
// mean springs and widths, the count's own part of the free energy, the term of a host's widths and the test that the
// widths stand still. One file for the hosts, the gate and the planted faults. It calls g_read and nothing else of
// the kernel, and no number of it is read from water.
//
// The sums, a kind each (travel, then the turnings about the molecule's own x, y, z), over the passes that took them:
//   S1 of w^2 num = w dV_s/dw, kJ/mol;  S2 of num, kJ/mol/angstrom^2 or /rad^2;  S3 of den, the draws' squares;
//   S4 of w^2, angstrom^2 or rad^2;  and the count of the passes.
export const KB = 0.0083144626, ACCEL = 100.0;
// the ways a kind moves: travel along three axes, a turning about one
export const WAYS = [3, 1, 1, 1];
// g_read by its names (scripts5e.mjs, READ)
export const READ = { looks: 0, gap: 1, heats: [9, 10, 11, 12], count: 13, action: 18, moments: [19, 20, 21], mass: 22,
  first: 30, passes: 46 };

// ---- marks --------------------------------------------------------------------------------------------------------
// what the page holds now: the sixteen sums, their passes, the looks, the gap's sum, the four heats' sums and count
export const mark = (X) => ({ s: Array.from({ length: 16 }, (_, i) => X.g_read(READ.first + i)),
  n: X.g_read(READ.passes), looks: X.g_read(READ.looks), gap: X.g_read(READ.gap),
  heats: READ.heats.map((k) => X.g_read(k)), hn: X.g_read(READ.count) });
// the masses of the four kinds, amu and amu angstrom^2, and the unit of action, kJ/mol ps
export const bodyOf = (X) => ({ mass: [X.g_read(READ.mass), ...READ.moments.map((k) => X.g_read(k))],
  hbar: X.g_read(READ.action) });

// ---- the motion's part --------------------------------------------------------------------------------------------
// K of the scene between two marks, kJ/mol: half the kinds' sum of w dV_s/dw, a pass. 0.0 where no pass stands
export function motion(a, b) {
  const n = b.n - a.n;
  if (!(n > 0)) return 0.0;
  let sum = 0.0;
  for (let q = 0; q < 4; q++) sum += b.s[q] - a.s[q];
  return sum / (2.0 * n);
}

// ---- a spring and its width ---------------------------------------------------------------------------------------
// f = hbar omega / 2kT of a spring k on a mass or a moment
export const fOf = (k, mass, kelvin, hbar) => (hbar * Math.sqrt((ACCEL * k) / mass)) / (2.0 * KB * kelvin);
// ln(sinh f / f), and f coth f - 1
export const lnSinh = (f) => (f < 1e-4 ? (f * f) / 6.0 : f + Math.log((1.0 - Math.exp(-2.0 * f)) / (2.0 * f)));
export const held = (f) => (f < 1e-4 ? (f * f) / 3.0 : (f / Math.tanh(f)) - 1.0);
// the square of a spring's width, the free one where the spring is not over 0 (g_wide's closed form)
export function wideOf(k, mass, kelvin, hbar) {
  const kt = KB * kelvin, free = (hbar * hbar * ACCEL) / (12.0 * mass * kt);
  if (!(k > 0.0)) return free;
  const f = fOf(k, mass, kelvin, hbar);
  return f < 1e-4 ? free : (kt / k) * held(f);
}
// the spring whose width's square is a; 0.0 where a is at or over the free one
export function springOf(a, mass, kelvin, hbar) {
  if (!(a > 0.0) || a >= wideOf(0.0, mass, kelvin, hbar)) return 0.0;
  let [lo, hi] = [1e-12, 1e12];
  for (let i = 0; i < 200; i++) { const k = Math.sqrt(lo * hi); if (wideOf(k, mass, kelvin, hbar) > a) lo = k; else hi = k; }
  return Math.sqrt(lo * hi);
}
// T d(a)/dT + a = d(T a)/dT of a spring's width at a held spring
export function slopeOf(k, mass, kelvin, hbar) {
  const e = 1e-4 * kelvin, at = (t) => t * wideOf(k, mass, t, hbar);
  return (at(kelvin + e) - at(kelvin - e)) / (2.0 * e);
}

// ---- a read -------------------------------------------------------------------------------------------------------
// between two marks, for N molecules: the passes, K a molecule, each kind's mean spring and mean square of width,
// the four mean heats, and the mean of V_s - V a molecule over the looks
export function between(a, b, N) {
  const n = b.n - a.n, d = (i) => b.s[i] - a.s[i], q4 = [0, 1, 2, 3];
  return { n, K: motion(a, b) / N,
    k: q4.map((q) => (d(8 + q) > 0.0 ? d(4 + q) / d(8 + q) : 0.0)),
    a: q4.map((q) => (n > 0 ? d(12 + q) / (N * n) : 0.0)),
    num: q4.map((q) => (n > 0 ? d(4 + q) / n : 0.0)), den: q4.map((q) => (n > 0 ? d(8 + q) / n : 0.0)),
    heats: q4.map((q) => (b.hn > a.hn ? (b.heats[q] - a.heats[q]) / (b.hn - a.hn) : NaN)),
    looks: b.looks - a.looks, gap: b.looks > a.looks ? (b.gap - a.gap) / ((b.looks - a.looks) * N) : NaN };
}
// the count's own part of the free energy a molecule, kJ/mol, by the kinds' means: kT ln(sinh f / f) less half of
// k a, a way; nothing for a kind whose spring is not over 0
export function phi(r, { mass, hbar }, kelvin) {
  let sum = 0.0;
  for (let q = 0; q < 4; q++) {
    if (!(r.k[q] > 0.0)) continue;
    const f = fOf(r.k[q], mass[q], kelvin, hbar);
    sum += WAYS[q] * ((KB * kelvin * lnSinh(f)) - (0.5 * r.k[q] * r.a[q]));
  }
  return sum;
}
// the widths stand still: each kind's mean spring over the spring whose width at kelvin is the kind's mean width;
// NaN for a kind at the free width
export function still(r, { mass, hbar }, kelvin) {
  return r.k.map((k, q) => { const of = springOf(r.a[q], mass[q], kelvin, hbar); return of > 0.0 ? k / of : NaN; });
}
// where the widths are a host's, of the springs `host`: the term that the energy a molecule loses,
// sum of M_q d(T a_q)/dT, with M_q = (sum of num - k' sum of den) / 2 a pass, a molecule
export function hostTerm(r, host, { mass, hbar }, kelvin, N) {
  let sum = 0.0;
  for (let q = 0; q < 4; q++) {
    if (!(host[q] > 0.0)) continue;
    const M = 0.5 * (r.num[q] - (host[q] * r.den[q]));
    sum += (M / N) * slopeOf(host[q], mass[q], kelvin, hbar);
  }
  return sum;
}
// the energy a molecule with its motion, kJ/mol: the classical walk's two, K, and under a host's springs its term
export function energy(eClassical, r, host = null, body = null, kelvin = 0.0, N = 1) {
  const e = eClassical + r.K;
  return host ? e - hostTerm(r, host, body, kelvin, N) : e;
}
// the free energy a molecule that the spread adds, kJ/mol: half the sum of the gap's two ends, and the count's part
export const freeAdded = (gapClassical, gapSpread, phiOwn) => (0.5 * (gapClassical + gapSpread)) + phiOwn;
