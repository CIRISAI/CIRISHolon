// ONE-SPEED host 2: the forms of FORMS.md F6 (committed alone, 3b3a3a1d).
//   (1) line D's free part on the first-order carrier: the zero of d_tot = a_w + (3/2) L + c in (0.794481, 1]
//   (2) stationary points in (0.794481, 1] of the record's strength-dependent quantities, against 0.946455
// Inputs from the record: HAND-6's ladder d = delta_gamma - delta_f (HAND6_RESULTS.md), w = -10.0388 and
// lambda_c = 0.794481 (HAND6_STAKE.md section 5). No number of PARTNER-SPEED-1's runs.
// usage: node one_speed_hold.mjs
const PI = Math.PI;
const LC = 0.794481, W = -10.0388, LSTAR = 0.946455;
const L = (x) => (W / (24 * PI * PI)) * Math.log(1 / (x - LC));
const LAD = [[0.82, -8.0331e-2], [0.86, -3.6086e-2], [0.90, -1.5309e-2], [0.95, 1.1683e-3], [1.0, 1.27773e-2]];
const A = LAD.map(([x, d]) => [x, d - L(x)]); // a_w at the ladder
function aw(x) { // linear in x between ladder points, held flat outside [0.82, 1]
  if (x <= A[0][0]) return A[0][1];
  for (let i = 0; i + 1 < A.length; i++) if (x <= A[i + 1][0]) { const t = (x - A[i][0]) / (A[i + 1][0] - A[i][0]); return A[i][1] + t * (A[i + 1][1] - A[i][1]); }
  return A[A.length - 1][1];
}
function zero(f, lo, hi) { // first sign change from below on a fine scan, then bisection
  let px = lo, pf = f(lo);
  for (let i = 1; i <= 20000; i++) { const x = lo + (hi - lo) * i / 20000, fx = f(x); if (pf < 0 && fx >= 0) { let a = px, b = x; for (let k = 0; k < 80; k++) { const m = 0.5 * (a + b); if (f(m) < 0) a = m; else b = m; } return 0.5 * (a + b); } px = x; pf = fx; }
  return null;
}
console.log('ONE-SPEED host 2 (forms 3b3a3a1d)');
console.log('(1) a_w at the ladder:', A.map(([x, a]) => `${x}: ${a.toFixed(7)}`).join('  '));
const zw = zero((x) => aw(x) + L(x), 0.8, 1.0);
console.log('    words-only zero (a_w joined linearly, the log exact):', zw.toFixed(6), ' HAND-6 linear in d:', LSTAR);
const cstar = -(LAD[4][1] + L(1) / 2);
console.log('    L(1) =', L(1).toFixed(7), '  partners\' log part at 1, L(1)/2 =', (L(1) / 2).toFixed(7));
console.log('    threshold: d_tot(1) > 0 exactly when c(1) > c* =', cstar.toFixed(7));
const z0 = zero((x) => aw(x) + 1.5 * L(x), 0.795, 1.0);
console.log('    c = 0 (the partners\' log part alone): zero in the window?', z0 === null ? 'NO (d_tot < 0 throughout)' : z0.toFixed(6));
console.log('    d_tot at the ladder with c = 0:', LAD.map(([x]) => `${x}: ${(aw(x) + 1.5 * L(x)).toFixed(6)}`).join('  '));
const cs = [0.0208, 0.022, 0.025, 0.03, 0.04, 0.05, 0.06, 0.08, 0.10];
console.log('    lambda_z(c), c constant over the window:', cs.map((c) => { const z = zero((x) => aw(x) + 1.5 * L(x) + c, 0.795, 1.0); return `c=${c}: ${z === null ? 'none' : z.toFixed(5)}`; }).join('  '));
const cw = zero((c) => { const z = zero((x) => aw(x) + 1.5 * L(x) + c, 0.795, 1.0); return z === null ? -1 : (LSTAR - z); }, 0.0208, 0.3);
console.log('    the c that returns the zero to 0.946455:', cw === null ? 'none' : cw.toFixed(6), ' (the words\' log part at 0.946455, -L/2 there:', (-L(LSTAR) / 2).toFixed(6), ')');
// ---------- (2) stationary points
const LIST = [];
for (const o of [[2, 0, 1], [1, 2, 0], [0, 1, 2]]) for (const [a, al] of [[o[0], 0.5], [o[1], 0.5], [o[2], 1.0], [o[1], 0.5], [o[0], 0.5]]) LIST.push([a, al]);
const leaks = (k) => LIST.map(([a, al]) => (1 - Math.cos(2 * al * k[a])) / 3);
const Kb = (lam, k) => 1 - leaks(k).reduce((P, p) => P * (1 - lam * p), 1);
const dKb = (lam, k) => { const p = leaks(k); let s = 0; for (let i = 0; i < p.length; i++) { let P = p[i]; for (let j = 0; j < p.length; j++) if (j !== i) P *= 1 - lam * p[j]; s += P; } return s; };
const th = Math.asin((Math.sqrt(5) - 1) / 2);
const NODES = [[0, 0, 0]];
for (let a = 0; a < 3; a++) for (const n of [1, 2, 4, 5]) { const k = [0, 0, 0]; k[a] = n * PI / 3; NODES.push(k); }
for (let m = 1; m < 8; m++) NODES.push([0, 1, 2].map((b) => ((m >> b) & 1) ? PI : 0));
for (let m = 0; m < 8; m++) NODES.push([0, 1, 2].map((b) => ((m >> b) & 1) ? -PI / 2 : PI / 2));
for (const e of [[1, 1, -1], [1, -1, 1], [-1, 1, 1], [-1, -1, -1]]) { NODES.push(e.map((s) => s * th)); NODES.push(e.map((s) => s * (PI - th))); }
console.log('(2) nodes:', NODES.length);
const lams = Array.from({ length: 2001 }, (_, i) => LC + (1 - LC) * i / 2000).slice(1);
let minD = Infinity;
for (const k of NODES) for (const l of lams) if (k.some((x) => x !== 0)) minD = Math.min(minD, dKb(l, k));
console.log('    K_b at the 35 nodes off the origin: least dK_b/dlambda over the window', minD.toFixed(6), '(> 0: no stationary point)');
const N = 48; let minZ = Infinity, meanDer = []; const g = Array.from({ length: N }, (_, j) => -PI + (j + 0.5) * 2 * PI / N);
for (const l of [0.80, 0.85, 0.90, LSTAR, 1.0]) { let s = 0; for (const x of g) for (const y of g) for (const z of g) { const d = dKb(l, [x, y, z]); s += d; minZ = Math.min(minZ, d); } meanDer.push(`${l}: ${(s / N ** 3).toFixed(6)}`); }
console.log('    zone grid 48^3: least dK_b/dlambda', minZ.toExponential(3), '; zone mean of dK_b/dlambda at', meanDer.join('  '));
const G3 = NODES.map((k) => leaks(k).reduce((s, p) => s + p, 0));
const stat = [];
NODES.forEach((k, i) => { if (G3[i] === 0) return; for (let j = 0; j < 10; j++) { const l = (j + 0.5) * PI / G3[i]; if (l > LC && l <= 1) stat.push([l, G3[i], k.map((x) => (x / PI).toFixed(3)).join(',')]); } });
const uniq = [...new Map(stat.map((s) => [s[0].toFixed(9), s])).values()].sort((a, b) => a[0] - b[0]);
console.log('    G/3 at the node orbits:', [...new Set(G3.map((x) => x.toFixed(6)))].join(', '));
console.log('    first-order half-gap maxima in the window (lambda, G/3, node/pi):', uniq.map((s) => `${s[0].toFixed(6)} (${s[1].toFixed(4)}; ${s[2]})`).join('  ') || 'none');
const gap = (l) => Math.min(...G3.filter((x) => x > 0).map((x) => { const m = l * x; return Math.abs(m - PI * Math.round(m / PI)); }));
let maxima = [];
for (let i = 1; i + 1 < lams.length; i++) { const a = gap(lams[i - 1]), b = gap(lams[i]), c = gap(lams[i + 1]); if (b > a && b >= c) maxima.push([lams[i], b]); }
console.log('    the carrier\'s least node half-gap: maxima in the window', maxima.map(([l, v]) => `${l.toFixed(5)} (gap ${v.toFixed(5)})`).join('  ') || 'none', '; at 0.946455:', gap(LSTAR).toFixed(5));
const near = [...uniq.map((s) => s[0]), ...maxima.map((m) => m[0])].map((l) => Math.abs(l - LSTAR));
console.log('    nearest stationary point to 0.946455: distance', near.length ? Math.min(...near).toExponential(3) : 'none', '; match bar 1e-3:', near.some((d) => d < 1e-3) ? 'MATCH' : 'NO MATCH');
