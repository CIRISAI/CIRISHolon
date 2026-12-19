// A9b-1 ENCOUNTER-1: the primary instrument (conformance/unify/A9B_ENCOUNTER1_STAKE.md, frozen at 0b819434; the text is
// draft 4). Written from the stake's sections 2, 5, 6, 7 and 8 and EncounterDraft.lean's definitions.
//
// What it computes, on the box Z_3^3 with the fifteen hops of OrderBlind.subs:
//   lone leg  : 54 starts x (KEPT, FRESH, FRAME) at theta = pi/60 and at theta = 0, on 108 amplitudes (walker, spin,
//               reader bit); KF, KM, IKF, IKM. Doubles (N1-N4) and residues at the two primes, both embeddings, on
//               the full space; the size of every lone row also exact in Q(zeta_120) (BigInt), by the plane wave's
//               momentum block (a plane wave at k stays one under every hop and read, so R = |k><k| (x) r and
//               HS2(R - R') = HS2(r - r') exactly); the exact value reduced at g must equal the full-space residue.
//   pair leg  : 17 inputs x maps RULE FREE CROSS FRAME END SEQ PE SWAP BLIND, C-WHEN's CROSS0 FRAME0 END0 SEQ0 PE0, and
//               the plants P-RR and P-WHEN, on 11,664 amplitudes; one double pass and four residue passes (two
//               primes x zeta -> g, zeta -> g^-1). J1, J2, D.
//   gates     : G4 (instrument side against the referee's printed w), G6, G7, G8, with their plants. G1-G3 are the
//               Lean leg (print_axioms.sh, run_gates.sh); G5 is compare.mjs.
// Usage: node encounter1.mjs --all [--reverse] [--out <dir>]
//   --reverse: inputs, alternatives and lone starts in reversed order, every pairwise sum right to left (run 2).
// Writes <dir>/rows.csv (the sheet's 607 rows, %.17e), <dir>/cert.csv (every quantity: double, residue at p1, p2),
// <dir>/exact_lone.csv (the exact lone sizes), <dir>/header.txt, and gate logs <dir>/g4.txt g6.txt g7.txt g8.txt.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ARGS = process.argv.slice(2);
const REVERSE = ARGS.includes('--reverse');
const OUT = (() => { const i = ARGS.indexOf('--out'); return i >= 0 ? ARGS[i + 1] : path.join(HERE, REVERSE ? 'run2' : 'run1'); })();
if (!ARGS.includes('--all')) { console.error('usage: node encounter1.mjs --all [--reverse] [--out dir]'); process.exit(2); }
fs.mkdirSync(OUT, { recursive: true });

const U = 2 ** -53;
const EPS_L = 20000 * U, EPS_P = 90000 * U, EPS_G4 = 2000 * U;
const T0 = Date.now();
const LOG = [];
function log(s) { LOG.push(s); console.log(s); }
const el = () => ((Date.now() - T0) / 1000).toFixed(1) + 's';

// ---------------------------------------------------------------- primes, roots (section 6) ----------------------
function isPrime(n) { if (n < 2) return false; for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return true; }
function factors(n) { const f = []; for (let d = 2; d * d <= n; d++) { if (n % d === 0) { f.push(d); while (n % d === 0) n /= d; } } if (n > 1) f.push(n); return f; }
function powmod(b, e, p) { let r = 1n, B = BigInt(b) % BigInt(p), E = BigInt(e); const P = BigInt(p); while (E > 0n) { if (E & 1n) r = r * B % P; B = B * B % P; E >>= 1n; } return Number(r); }
const PRIMES = [];
for (let n = 2 ** 25 + 1; PRIMES.length < 2; n++) if (n % 120 === 1 && isPrime(n)) PRIMES.push(n);
const ROOTS = PRIMES.map(p => { const fs_ = factors(p - 1); let h = 2; while (fs_.some(q => powmod(h, (p - 1) / q, p) === 1)) h++; return { p, h, g: powmod(h, (p - 1) / 120, p) }; });

// ---------------------------------------------------------------- rings --------------------------------------------
// Fp ring at zeta -> z = g^e. Elements are numbers in [0, p).
function fpRing(p, g, e) {
  const z = e === 1 ? g : powmod(g, p - 2, p);
  const mul = (a, b) => (a * b) % p, add = (a, b) => (a + b) % p, sub = (a, b) => (a - b + p) % p, neg = a => (p - a) % p;
  const pw = n => powmod(z, ((n % 120) + 120) % 120, p);
  const inv = a => powmod(a, p - 2, p);
  const i = pw(30), half = inv(2);
  const sqrt3 = add(pw(10), pw(-10)), sqrt2 = add(pw(15), pw(-15));
  const R = {
    kind: 'fp', p, e, z, zero: 0, one: 1, mul, add, sub, neg, fromInt: n => ((n % p) + p) % p,
    i, half, isqrt3: mul(sqrt3, inv(3)), isqrt2: mul(sqrt2, half), isqrt27: mul(sqrt3, inv(9)),
    z3: m => pw(40 * (((m % 3) + 3) % 3)),
    cos: j => j === 0 ? 1 : mul(add(pw(j), pw(-j)), half),
    sin: j => j === 0 ? 0 : mul(sub(pw(j), pw(-j)), inv(mul(2, i))),
    isZero: a => a === 0, eq: (a, b) => a === b,
  };
  R.checks = { i2: mul(i, i) === p - 1, s3: mul(sqrt3, sqrt3) === 3, s2: mul(sqrt2, sqrt2) === 2,
    z3: mul(R.z3(1), mul(R.z3(1), R.z3(1))) === 1 && R.z3(1) !== 1,
    cs: [1, 5, 15].every(j => add(mul(R.cos(j), R.cos(j)), mul(R.sin(j), R.sin(j))) === 1), z120: pw(60) === p - 1 };
  return R;
}
// Complex double ring (N4: zeta_3 from the integer m; cos, sin only at j pi/60 for j in {0,1,5,15}).
const S3 = Math.sqrt(3);
const F64 = {
  kind: 'f64', zero: { re: 0, im: 0 }, one: { re: 1, im: 0 },
  mul: (a, b) => ({ re: a.re * b.re - a.im * b.im, im: a.re * b.im + a.im * b.re }),
  add: (a, b) => ({ re: a.re + b.re, im: a.im + b.im }), sub: (a, b) => ({ re: a.re - b.re, im: a.im - b.im }),
  neg: a => ({ re: -a.re, im: -a.im }), conj: a => ({ re: a.re, im: -a.im }), fromInt: n => ({ re: n, im: 0 }),
  i: { re: 0, im: 1 }, half: { re: 0.5, im: 0 }, isqrt3: { re: 1 / S3, im: 0 }, isqrt2: { re: 1 / Math.sqrt(2), im: 0 },
  isqrt27: { re: 1 / Math.sqrt(27), im: 0 },
  z3: m => { m = ((m % 3) + 3) % 3; return m === 0 ? { re: 1, im: 0 } : m === 1 ? { re: -0.5, im: S3 / 2 } : { re: -0.5, im: -S3 / 2 }; },
  cos: j => { if (![0, 1, 5, 15].includes(j)) throw new Error('N4'); return { re: j === 0 ? 1 : Math.cos(j * (Math.PI / 60)), im: 0 }; },
  sin: j => { if (![0, 1, 5, 15].includes(j)) throw new Error('N4'); return { re: j === 0 ? 0 : Math.sin(j * (Math.PI / 60)), im: 0 }; },
  isZero: a => a.re === 0 && a.im === 0,
};

// Exact ring Q(zeta_120): {c: BigInt[32], d: BigInt}, value (sum c_j zeta^j) / d, reduced mod Phi_120.
function polyDiv(a, b) { // integer polynomials, b monic; returns quotient (coefficient arrays, low first)
  a = a.slice(); const q = new Array(Math.max(0, a.length - b.length + 1)).fill(0n);
  for (let k = a.length - b.length; k >= 0; k--) { const c = a[k + b.length - 1]; q[k] = c; for (let j = 0; j < b.length; j++) a[k + j] -= c * b[j]; }
  return q;
}
function cyclo(n) { // Phi_n by division of x^n - 1 by Phi_d, d | n, d < n
  let a = new Array(n + 1).fill(0n); a[0] = -1n; a[n] = 1n;
  for (let d = 1; d < n; d++) if (n % d === 0) a = polyDiv(a, cyclo(d));
  return a;
}
const PHI = cyclo(120); // length 33, monic
const DEG = PHI.length - 1; // 32
const POW = []; // POW[n] = x^n mod Phi_120 as BigInt[32], n in 0..239
{ let cur = new Array(DEG).fill(0n); cur[0] = 1n; for (let n = 0; n < 240; n++) { POW.push(cur.slice()); const nx = new Array(DEG).fill(0n); const top = cur[DEG - 1]; for (let j = DEG - 1; j > 0; j--) nx[j] = cur[j - 1]; nx[0] = 0n; for (let j = 0; j < DEG; j++) nx[j] -= top * PHI[j]; cur = nx; } }
const bgcd = (a, b) => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) [a, b] = [b, a % b]; return a; };
function qnorm(x) { let g = x.d; for (const c of x.c) { if (g === 1n) break; g = bgcd(g, c); } if (x.d < 0n) g = -g; if (g !== 1n && g !== 0n) return { c: x.c.map(c => c / g), d: x.d / g }; return x; }
function qmono(n, coef = 1n, d = 1n) { n = ((n % 120) + 120) % 120; return qnorm({ c: POW[n].map(c => c * coef), d }); }
const QX = {
  kind: 'q', zero: { c: new Array(DEG).fill(0n), d: 1n }, one: qmono(0),
  add: (a, b) => qnorm({ c: a.c.map((c, j) => c * b.d + b.c[j] * a.d), d: a.d * b.d }),
  sub: (a, b) => qnorm({ c: a.c.map((c, j) => c * b.d - b.c[j] * a.d), d: a.d * b.d }),
  neg: a => ({ c: a.c.map(c => -c), d: a.d }),
  mul: (a, b) => {
    const t = new Array(2 * DEG - 1).fill(0n);
    for (let i = 0; i < DEG; i++) { const ai = a.c[i]; if (ai === 0n) continue; for (let j = 0; j < DEG; j++) if (b.c[j] !== 0n) t[i + j] += ai * b.c[j]; }
    const r = t.slice(0, DEG); for (let n = DEG; n < t.length; n++) if (t[n] !== 0n) for (let j = 0; j < DEG; j++) r[j] += t[n] * POW[n][j];
    return qnorm({ c: r, d: a.d * b.d });
  },
  conj: a => { const r = new Array(DEG).fill(0n); for (let j = 0; j < DEG; j++) if (a.c[j] !== 0n) { const pj = POW[(120 - j) % 120]; for (let k = 0; k < DEG; k++) r[k] += a.c[j] * pj[k]; } return qnorm({ c: r, d: a.d }); },
  fromInt: n => qmono(0, BigInt(n)),
  isZero: a => a.c.every(c => c === 0n),
};
QX.i = qmono(30); QX.half = qmono(0, 1n, 2n);
{ const s3 = QX.add(qmono(10), qmono(-10)), s2 = QX.add(qmono(15), qmono(-15));
  QX.isqrt3 = QX.mul(s3, qmono(0, 1n, 3n)); QX.isqrt2 = QX.mul(s2, QX.half); QX.isqrt27 = QX.mul(s3, qmono(0, 1n, 9n)); }
QX.z3 = m => qmono(40 * (((m % 3) + 3) % 3));
QX.cos = j => j === 0 ? QX.one : QX.mul(QX.add(qmono(j), qmono(-j)), QX.half);
QX.sin = j => j === 0 ? QX.zero : QX.mul(QX.sub(qmono(j), qmono(-j)), QX.mul(QX.half, qmono(-30)));
function qResidue(x, p, g) { // the ring map zeta -> g on an exact element
  const P = BigInt(p); let s = 0n, gp = 1n; const G = BigInt(g);
  for (let j = 0; j < DEG; j++) { s = (s + ((x.c[j] % P) + P) % P * gp) % P; gp = gp * G % P; }
  const dinv = BigInt(powmod(Number(((x.d % P) + P) % P), p - 2, p));
  if (((x.d % P) + P) % P === 0n) throw new Error('denominator not invertible');
  return Number(s * dinv % P);
}
// High-precision value of an exact element (real part), formatted to 21 significant digits.
const SC = 10n ** 110n;
function bigAtanInv(n) { const N = BigInt(n); let term = SC / N, s = term, k = 1n, sign = -1n; const N2 = N * N; while (term !== 0n) { term = term / N2; const t = term / (2n * k + 1n); s += sign * t; sign = -sign; k++; } return s; }
const BPI = 16n * bigAtanInv(5) - 4n * bigAtanInv(239);
function bigCosSin(num, den) { // angle = pi * num / den
  const x = BPI * BigInt(num) / BigInt(den); let c = 0n, s = 0n, term = SC, k = 0n;
  while (term !== 0n) { if (k % 4n === 0n) c += term; else if (k % 4n === 1n) s += term; else if (k % 4n === 2n) c -= term; else s -= term; k++; term = term * x / SC / k; }
  return [c, s];
}
const ZC = []; for (let j = 0; j < DEG; j++) ZC.push(bigCosSin(j, 60));
function qValue(x) { let re = 0n, im = 0n; for (let j = 0; j < DEG; j++) { re += x.c[j] * ZC[j][0]; im += x.c[j] * ZC[j][1]; } return { re, im, d: x.d }; }
function fmtRat(num, den, digits = 21) {
  if (num === 0n) return '0';
  let neg = (num < 0n) !== (den < 0n); num = num < 0n ? -num : num; den = den < 0n ? -den : den;
  let e = num.toString().length - den.toString().length; let scaled;
  for (;;) { scaled = e >= 0 ? num * 10n ** BigInt(digits - 1) / (den * 10n ** BigInt(e)) : num * 10n ** BigInt(digits - 1 - e) / den; const L = scaled.toString().length; if (L === digits) break; e += L > digits ? 1 : -1; }
  const s = scaled.toString(); return (neg ? '-' : '') + s[0] + '.' + s.slice(1) + 'e' + (e >= 0 ? '+' : '') + e;
}
const qString = x => x.c.map(c => c.toString()).join(' ') + ' / ' + x.d.toString();

// ---------------------------------------------------------------- the box, the beat --------------------------------
const HOPS = [[0, 1], [1, 1], [2, 2], [1, 1], [0, 1], [1, 1], [2, 1], [0, 2], [2, 1], [1, 1], [2, 1], [0, 1], [1, 2], [0, 1], [2, 1]];
const SITES = 27, LRN = 108, PN = LRN * LRN;
const sx = s => [(s / 9) | 0, ((s / 3) | 0) % 3, s % 3];
const sOf = x => ((x[0] % 3 + 3) % 3) * 9 + ((x[1] % 3 + 3) % 3) * 3 + ((x[2] % 3 + 3) % 3);
const li = (site, spin, bit) => (site * 2 + spin) * 2 + bit;
const lDec = i => [i >> 2, (i >> 1) & 1, i & 1];
function sigma(R, a, s, t) {
  if (a === 0) return s !== t ? R.one : R.zero;
  if (a === 1) return s === t ? R.zero : (s === 0 ? R.neg(R.i) : R.i);
  return s !== t ? R.zero : (s === 0 ? R.one : R.neg(R.one));
}
function Amat(R) { const m = [[0, 0], [0, 0]]; for (let s = 0; s < 2; s++) for (let t = 0; t < 2; t++) m[s][t] = R.mul(R.isqrt3, R.add(R.add(sigma(R, 0, s, t), sigma(R, 1, s, t)), sigma(R, 2, s, t))); return m; }
const proj = (R, a, beta, s, t) => R.mul(R.half, R.add(s === t ? R.one : R.zero, beta === 1 ? sigma(R, a, s, t) : R.neg(sigma(R, a, s, t))));

// Lone LR operators as row lists: rows[i] = [[col, element], ...] (at most four entries a row, N2).
function loneHop(R, a, w, dir = 1) {
  const rows = [];
  for (let i = 0; i < LRN; i++) { const [site, s, b] = lDec(i); const x = sx(site); const r = [];
    for (const beta of [1, -1]) { const d = beta * w * dir; const y = x.slice(); y[a] -= d; for (let t = 0; t < 2; t++) r.push([li(sOf(y), t, b), proj(R, a, beta, s, t)]); }
    rows.push(r); }
  return rows;
}
function loneHopBlind(R, a, w) { const rows = []; for (let i = 0; i < LRN; i++) { const [site, s, b] = lDec(i); const y = sx(site); y[a] -= w; rows.push([[li(sOf(y), s, b), R.one]]); } return rows; }
function loneRead(R, j) { const A = Amat(R); const c = R.cos(j), mis = R.neg(R.mul(R.i, R.sin(j))); const rows = [];
  for (let i = 0; i < LRN; i++) { const [site, s, b] = lDec(i); rows.push([[i, c], [li(site, 0, 1 - b), R.mul(mis, A[s][0])], [li(site, 1, 1 - b), R.mul(mis, A[s][1])]]); }
  return rows; }
function loneTurn(R, j, mask) { // exp(-i j pi/60 A) on the spin at the sites of mask (all when mask is null)
  const A = Amat(R); const c = R.cos(j), mis = R.neg(R.mul(R.i, R.sin(j))); const rows = [];
  for (let i = 0; i < LRN; i++) { const [site, s, b] = lDec(i);
    if (mask && !mask[site]) { rows.push([[i, R.one]]); continue; }
    rows.push([0, 1].map(t => [li(site, t, b), R.add(s === t ? c : R.zero, R.mul(mis, A[s][t]))])); }
  return rows; }

// Compiled operators on a flat vector of length N, four slots a row.
function compile(R, rows, N) {
  const col = new Int32Array(N * 4); let cf, cr, ci;
  if (R.kind === 'fp') cf = new Float64Array(N * 4); else { cr = new Float64Array(N * 4); ci = new Float64Array(N * 4); }
  for (let i = 0; i < N; i++) { const r = rows(i); if (r.length > 4) throw new Error('row > 4 (N2)');
    for (let k = 0; k < 4; k++) { const e = k < r.length ? r[k] : [i, R.zero]; col[4 * i + k] = e[0];
      if (R.kind === 'fp') cf[4 * i + k] = e[1]; else { cr[4 * i + k] = e[1].re; ci[4 * i + k] = e[1].im; } } }
  return { col, cf, cr, ci, N, kind: R.kind, p: R.p };
}
function apply(op, x) {
  const { col, N } = op;
  if (op.kind === 'fp') { const c = op.cf, p = op.p, y = new Float64Array(N);
    for (let i = 0, k = 0; i < N; i++, k += 4) y[i] = (c[k] * x[col[k]] + c[k + 1] * x[col[k + 1]] + c[k + 2] * x[col[k + 2]] + c[k + 3] * x[col[k + 3]]) % p;
    return y; }
  const cr = op.cr, ci = op.ci, xr = x.re, xi = x.im, yr = new Float64Array(N), yi = new Float64Array(N);
  for (let i = 0, k = 0; i < N; i++, k += 4) { let sr = 0, si = 0;
    for (let m = k; m < k + 4; m++) { const a = cr[m], b = ci[m], j = col[m], u = xr[j], v = xi[j]; sr += a * u - b * v; si += a * v + b * u; }
    yr[i] = sr; yi[i] = si; }
  return { re: yr, im: yi };
}
// Pair operators (Phi[i1 * 108 + i2]).
const L1 = (lone) => (i) => { const i1 = (i / LRN) | 0, i2 = i % LRN; return lone[i1].map(([k, c]) => [k * LRN + i2, c]); };
const L2 = (lone) => (i) => { const i1 = (i / LRN) | 0, i2 = i % LRN; return lone[i2].map(([k, c]) => [i1 * LRN + k, c]); };
function pairMeet(R, j, cond) { // exp(-i j pi/60 A (x) A) where cond(x1, x2, ...) holds, the identity elsewhere
  const A = Amat(R); const c = R.cos(j), mis = R.neg(R.mul(R.i, R.sin(j)));
  return (i) => { const i1 = (i / LRN) | 0, i2 = i % LRN; const [x1, s1, b1] = lDec(i1), [x2, s2, b2] = lDec(i2);
    if (!cond(x1, x2)) return [[i, R.one]];
    const r = []; for (let t1 = 0; t1 < 2; t1++) for (let t2 = 0; t2 < 2; t2++) r.push([li(x1, t1, b1) * LRN + li(x2, t2, b2), R.add(s1 === t1 && s2 === t2 ? c : R.zero, R.mul(mis, R.mul(A[s1][t1], A[s2][t2])))]);
    return r; };
}
const condEq = (x1, x2) => x1 === x2;
const condLine = a => (x1, x2) => { const u = sx(x1), v = sx(x2); for (let b = 0; b < 3; b++) if (b !== a && u[b] !== v[b]) return false; return true; };
function pairSwap(R) { return (i) => { const i1 = (i / LRN) | 0, i2 = i % LRN; const [x1, s1, b1] = lDec(i1), [x2, s2, b2] = lDec(i2);
  if (x1 !== x2) return [[i, R.one]]; return [[li(x1, s2, b1) * LRN + li(x2, s1, b2), R.one]]; }; }
function pairRR(R) { const c = R.cos(15), mis = R.neg(R.mul(R.i, R.sin(15)));
  return (i) => { const i1 = (i / LRN) | 0, i2 = i % LRN; const [x1, s1, b1] = lDec(i1), [x2, s2, b2] = lDec(i2);
    return [[i, c], [li(x1, s1, 1 - b1) * LRN + li(x2, s2, 1 - b2), mis]]; }; }

// ---------------------------------------------------------------- pairwise sums (N1) ------------------------------
// Recursive halving; a leaf of at most four terms summed in order (left to right, or right to left under --reverse).
function psumArr(a, lo = 0, hi = a.length) {
  const n = hi - lo; if (n <= 4) { let s = 0; if (!REVERSE) for (let k = lo; k < hi; k++) s += a[k]; else for (let k = hi - 1; k >= lo; k--) s += a[k]; return s; }
  const mid = lo + (n >> 1); return REVERSE ? psumArr(a, mid, hi) + psumArr(a, lo, mid) : psumArr(a, lo, mid) + psumArr(a, mid, hi);
}
// Generic pairwise sum of term(k) for k in [lo, hi): used by the big HS2 sums.
function psumF(term, lo, hi) {
  const n = hi - lo; if (n <= 4) { let s = 0; if (!REVERSE) for (let k = lo; k < hi; k++) s += term(k); else for (let k = hi - 1; k >= lo; k--) s += term(k); return s; }
  const mid = lo + (n >> 1); return REVERSE ? psumF(term, mid, hi) + psumF(term, lo, mid) : psumF(term, lo, mid) + psumF(term, mid, hi);
}

// ---------------------------------------------------------------- rings in use -------------------------------------
const FPR = [];
for (const r of ROOTS) for (const e of [1, -1]) FPR.push(fpRing(r.p, r.g, e));
const RINGS = [F64, ...FPR]; // index 0 doubles; 1,2 prime 1 at g, g^-1; 3,4 prime 2 at g, g^-1
const partner = ri => (ri === 0 ? 0 : (ri % 2 === 1 ? ri + 1 : ri - 1));

// ---------------------------------------------------------------- header -------------------------------------------
const selfSha = crypto.createHash('sha256').update(fs.readFileSync(fileURLToPath(import.meta.url))).digest('hex');
const header = [
  `A9b-1 ENCOUNTER-1 primary instrument encounter1.mjs sha256 ${selfSha}`,
  `node ${process.version} ${process.platform} ${process.arch}; order ${REVERSE ? 'REVERSED (run 2)' : 'staked (run 1)'}`,
  ...ROOTS.map((r, k) => `prime ${k + 1}: p = ${r.p}, least primitive root h = ${r.h}, g = h^((p-1)/120) = ${r.g}`),
  `ring checks (i^2=-1, sqrt3^2=3, sqrt2^2=2, zeta3^3=1, cos^2+sin^2=1 at j=1,5,15, zeta^60=-1): ` + FPR.map(R => `p${R.p} e${R.e}: ${Object.values(R.checks).every(Boolean) ? 'ok' : 'FAIL ' + JSON.stringify(R.checks)}`).join('; '),
  `Phi_120 degree ${DEG}; eps_L = ${EPS_L.toExponential(5)}, eps_P = ${EPS_P.toExponential(5)}, eps_G4 = ${EPS_G4.toExponential(5)}`,
];
header.forEach(log);
if (!FPR.every(R => Object.values(R.checks).every(Boolean))) { log('RING CHECK FAILED'); process.exit(1); }

// ---------------------------------------------------------------- starts -------------------------------------------
const SPINORS = { upZ: R => [R.one, R.zero], dnZ: R => [R.zero, R.one], upX: R => [R.isqrt2, R.isqrt2], upY: R => [R.isqrt2, R.mul(R.i, R.isqrt2)] };
function planeWave(R, k, sp) { // Mode -> element, (site, spin)
  const chi = SPINORS[sp](R); const v = [];
  for (let s = 0; s < SITES; s++) { const x = sx(s); const m = (k[0] * x[0] + k[1] * x[1] + k[2] * x[2]) % 3; const ph = R.mul(R.isqrt27, R.z3(m)); v.push([R.mul(ph, chi[0]), R.mul(ph, chi[1])]); }
  return v;
}
const KS = []; for (let n = 0; n < 27; n++) KS.push([(n / 9) | 0, ((n / 3) | 0) % 3, n % 3]);
const LONE_STARTS = []; for (const k of KS) for (const s of [0, 1]) LONE_STARTS.push({ k, s, name: `${k.join('')},${s}` });
const E = [1, 0, 0], Z = [0, 0, 0];
const PAIR_INPUTS = [];
for (const k1 of [Z, E]) for (const s1 of ['upZ', 'dnZ']) for (const k2 of [Z, E]) for (const s2 of ['upZ', 'dnZ']) PAIR_INPUTS.push([k1, s1, k2, s2]);
PAIR_INPUTS.push([[1, 1, 2], 'upX', [1, 2, 2], 'upY']);

function loneVec(R, k, sp) { const pw = planeWave(R, k, sp);
  if (R.kind === 'fp') { const v = new Float64Array(LRN); for (let s = 0; s < SITES; s++) for (let t = 0; t < 2; t++) v[li(s, t, 0)] = pw[s][t]; return v; }
  const v = { re: new Float64Array(LRN), im: new Float64Array(LRN) }; for (let s = 0; s < SITES; s++) for (let t = 0; t < 2; t++) { v.re[li(s, t, 0)] = pw[s][t].re; v.im[li(s, t, 0)] = pw[s][t].im; } return v; }
function pairStart(R, inp) {
  const a = loneVec(R, inp[0], inp[1]), b = loneVec(R, inp[2], inp[3]);
  if (R.kind === 'fp') { const v = new Float64Array(PN), p = R.p; for (let i = 0; i < LRN; i++) if (a[i]) for (let j = 0; j < LRN; j++) v[i * LRN + j] = (a[i] * b[j]) % p; return v; }
  const v = { re: new Float64Array(PN), im: new Float64Array(PN) };
  for (let i = 0; i < LRN; i++) for (let j = 0; j < LRN; j++) { v.re[i * LRN + j] = a.re[i] * b.re[j] - a.im[i] * b.im[j]; v.im[i * LRN + j] = a.re[i] * b.im[j] + a.im[i] * b.re[j]; }
  return v;
}

// ---------------------------------------------------------------- operator caches ----------------------------------
const loneCache = new Map(), pairCache = new Map();
function lop(ri, key) { const k = ri + '|' + key; if (loneCache.has(k)) return loneCache.get(k); const R = RINGS[ri]; const [t, ...a] = key.split(':');
  let rows; if (t === 'hop') rows = loneHop(R, +a[0], +a[1], a[2] ? +a[2] : 1); else if (t === 'blind') rows = loneHopBlind(R, +a[0], +a[1]); else if (t === 'read') rows = loneRead(R, +a[0]); else if (t === 'turn') rows = loneTurn(R, +a[0], null); else throw new Error(key);
  const o = { rows, op: compile(R, i => rows[i], LRN) }; loneCache.set(k, o); return o; }
function pop(ri, key) { const k = ri + '|' + key; if (pairCache.has(k)) return pairCache.get(k); const R = RINGS[ri]; const [t, ...a] = key.split(':'); let fn;
  if (t === 'L1' || t === 'L2') { const lk = a.join(':'); const rows = lop(ri, lk).rows; fn = t === 'L1' ? L1(rows) : L2(rows); }
  else if (t === 'meet') fn = pairMeet(R, +a[0], condEq);
  else if (t === 'cross') fn = pairMeet(R, +a[1], condLine(+a[0]));
  else if (t === 'swap') fn = pairSwap(R);
  else if (t === 'rr') fn = pairRR(R);
  else throw new Error(key);
  const o = compile(R, fn, PN); o.fn = fn; pairCache.set(k, o); return o; }

// ---------------------------------------------------------------- the pair maps (section 8 words) ------------------
// Each map: list over hops t = 0..14 of op keys in application order (the first applied first).
function mapOps(name) {
  const seq = [];
  if (name === 'PRR') seq.push(['rr']);
  for (let t = 0; t < 15; t++) {
    const [a, w] = HOPS[t]; const hop = [`L1:hop:${a}:${w}`, `L2:hop:${a}:${w}`], reads = ['L1:read:1', 'L2:read:1'];
    const blind = [`L1:blind:${a}:${w}`, `L2:blind:${a}:${w}`];
    let ops;
    switch (name) {
      case 'RULE': ops = [...hop, 'meet:1', ...reads]; break;
      case 'FREE': ops = [...hop, 'meet:0', ...reads]; break;
      case 'CROSS': ops = [...hop, `cross:${a}:1`, ...reads]; break;
      case 'FRAME': ops = [...hop, ...(t % 5 === 4 ? ['meet:5'] : []), ...reads]; break;
      case 'END': ops = [...hop, ...(t === 14 ? ['meet:15'] : []), ...reads]; break;
      case 'SEQ': ops = [hop[0], 'meet:1', hop[1], 'meet:1', ...reads]; break;
      case 'PE': ops = [...hop, 'L1:turn:1', 'L2:turn:1', ...reads]; break;
      case 'SWAP': ops = [...hop, 'swap', ...reads]; break;
      case 'BLIND': ops = [...blind, 'meet:1', ...reads]; break;
      case 'CROSS0': ops = [...hop, `cross:${a}:0`, ...reads]; break;
      case 'FRAME0': ops = [...hop, ...(t % 5 === 4 ? ['meet:0'] : []), ...reads]; break;
      case 'END0': ops = [...hop, ...(t === 14 ? ['meet:0'] : []), ...reads]; break;
      case 'SEQ0': ops = [hop[0], 'meet:0', hop[1], 'meet:0', ...reads]; break;
      case 'PE0': ops = [...hop, 'L1:turn:0', 'L2:turn:0', ...reads]; break;
      case 'PRR': ops = [...blind, 'meet:1', ...reads]; break;     // P-RR: BLIND with the readers turned before hop 1
      case 'PWHEN': ops = [...hop, ...(t === 14 ? ['meet:15'] : []), ...reads]; break; // P-WHEN: END at kappa = 0 taken as the literal pi/4
      default: throw new Error(name);
    }
    seq.push(ops);
  }
  return seq.flat();
}
const SHEET_MAPS = ['RULE', 'FREE', 'CROSS', 'FRAME', 'END', 'SEQ', 'PE', 'SWAP', 'BLIND'];
const WHEN_X = ['CROSS', 'FRAME', 'END', 'SEQ', 'PE'];
const ALL_MAPS = [...SHEET_MAPS, 'CROSS0', 'FRAME0', 'END0', 'SEQ0', 'PE0', 'PRR', 'PWHEN'];
const OPCOUNT = Object.fromEntries(ALL_MAPS.map(m => [m, mapOps(m).length]));

// ---------------------------------------------------------------- PE's support (section 5) --------------------------
// Walker j's free lone wave (alone, kappa = 0, its reads at theta) after each hop; a site is in the support when some
// amplitude there has a nonzero residue at either prime. On the seventeen plane-wave inputs every site is expected in
// it; the instrument checks that and uses the full turn, or stops (a masked turn would be compiled per input).
function supportCheck() {
  let full = 0, total = 0;
  for (const inp of PAIR_INPUTS) for (const wk of [0, 1]) {
    const k = wk === 0 ? inp[0] : inp[2], sp = wk === 0 ? inp[1] : inp[3];
    const vs = [1, 3].map(ri => loneVec(RINGS[ri], k, sp));
    for (let t = 0; t < 15; t++) { const [a, w] = HOPS[t];
      for (let q = 0; q < 2; q++) vs[q] = apply(lop([1, 3][q], `hop:${a}:${w}`).op, vs[q]);
      for (let s = 0; s < SITES; s++) { total++; let nz = false; for (const v of vs) for (let m = 0; m < 4; m++) if (v[s * 4 + m] !== 0) nz = true; if (nz) full++; }
      for (let q = 0; q < 2; q++) vs[q] = apply(lop([1, 3][q], 'read:1').op, vs[q]); }
  }
  return { full, total };
}

// ---------------------------------------------------------------- quantities ----------------------------------------
// Residues: given passes at g (+) and g^-1 (-) of a quantity's ingredients, HS2 = sum X+_ij X-_ij (mod p), by exact
// ring identities (no rounding in F_p). Doubles: direct pairwise sums (N1, N3).
function rho1fp(Pp, Pm, p) { // rho1(+)[a][c] = sum_b Psi+[a][b] Psi-[c][b]
  const r = new Float64Array(LRN * LRN);
  for (let a = 0; a < LRN; a++) for (let c = 0; c < LRN; c++) { let s = 0; for (let b = 0; b < LRN; b++) s = (s + Pp[a * LRN + b] * Pm[c * LRN + b]) % p; r[a * LRN + c] = s; }
  return r;
}
function rho2fp(Pp, Pm, p) { // rho2(+)[b][d] = sum_a Psi+[a][b] Psi-[a][d]
  const r = new Float64Array(LRN * LRN);
  for (let b = 0; b < LRN; b++) for (let d = 0; d < LRN; d++) { let s = 0; for (let a = 0; a < LRN; a++) s = (s + Pp[a * LRN + b] * Pm[a * LRN + d]) % p; r[b * LRN + d] = s; }
  return r;
}
function J1fp(Pp, Pm, p) {
  const r1p = rho1fp(Pp, Pm, p), r1m = rho1fp(Pm, Pp, p), r2p = rho2fp(Pp, Pm, p), r2m = rho2fp(Pm, Pp, p);
  let n = 0; for (let i = 0; i < PN; i++) n = (n + Pp[i] * Pm[i]) % p;
  const t1 = (n * n) % p;
  const cross = (P, r1, r2) => { // sum_ab P[a][b] (r1 Q r2^T)[a][b], Q the other pass
    const Q = P === Pp ? Pm : Pp; const M = new Float64Array(PN); // M = Q r2^T : M[c][b] = sum_d Q[c][d] r2[b][d]
    for (let c = 0; c < LRN; c++) for (let b = 0; b < LRN; b++) { let s = 0; for (let d = 0; d < LRN; d++) s = (s + Q[c * LRN + d] * r2[b * LRN + d]) % p; M[c * LRN + b] = s; }
    let tot = 0; for (let a = 0; a < LRN; a++) for (let b = 0; b < LRN; b++) { let s = 0; for (let c = 0; c < LRN; c++) s = (s + r1[a * LRN + c] * M[c * LRN + b]) % p; tot = (tot + P[a * LRN + b] * s) % p; }
    return tot; };
  const t2 = cross(Pp, r1m, r2m), t3 = cross(Pm, r1p, r2p);
  let a1 = 0, a2 = 0; for (let i = 0; i < LRN * LRN; i++) { a1 = (a1 + r1p[i] * r1m[i]) % p; a2 = (a2 + r2p[i] * r2m[i]) % p; }
  const t4 = (a1 * a2) % p;
  return ((t1 - t2 - t3 + t4) % p + 2 * p) % p;
}
function readersFp(Pp, Pm, p) { // rho_R(+)[b1b2][c1c2] = sum_{m1,m2} Phi+(m1,b1,m2,b2) Phi-(m1,c1,m2,c2)
  const r = new Float64Array(16);
  for (let b1 = 0; b1 < 2; b1++) for (let b2 = 0; b2 < 2; b2++) for (let c1 = 0; c1 < 2; c1++) for (let c2 = 0; c2 < 2; c2++) { let s = 0;
    for (let m1 = 0; m1 < 54; m1++) for (let m2 = 0; m2 < 54; m2++) s = (s + Pp[(m1 * 2 + b1) * LRN + m2 * 2 + b2] * Pm[(m1 * 2 + c1) * LRN + m2 * 2 + c2]) % p;
    r[(b1 * 2 + b2) * 4 + c1 * 2 + c2] = s; }
  return r;
}
function J2Xfp(r, p) { // X = rho_R - rho_R1 (x) rho_R2, as 16 entries
  const r1 = [], r2 = [];
  for (let b = 0; b < 2; b++) for (let c = 0; c < 2; c++) { r1.push((r[(b * 2) * 4 + c * 2] + r[(b * 2 + 1) * 4 + c * 2 + 1]) % p); r2.push((r[b * 4 + c] + r[(2 + b) * 4 + 2 + c]) % p); }
  const X = new Float64Array(16);
  for (let b1 = 0; b1 < 2; b1++) for (let b2 = 0; b2 < 2; b2++) for (let c1 = 0; c1 < 2; c1++) for (let c2 = 0; c2 < 2; c2++)
    X[(b1 * 2 + b2) * 4 + c1 * 2 + c2] = (r[(b1 * 2 + b2) * 4 + c1 * 2 + c2] - (r1[b1 * 2 + c1] * r2[b2 * 2 + c2]) % p + p) % p;
  return X;
}
function J2fp(Pp, Pm, p) { const Xp = J2Xfp(readersFp(Pp, Pm, p), p), Xm = J2Xfp(readersFp(Pm, Pp, p), p); let s = 0; for (let i = 0; i < 16; i++) s = (s + Xp[i] * Xm[i]) % p; return s; }
function Dfp(Ap, Am, Bp, Bm, p) { // HS2(|A><A| - |B><B|) = (A.A')^2 + (B.B')^2 - (A.B')(B.A') - (B.A')(A.B')... exactly:
  // sum_ij (A+_i A-_j - B+_i B-_j)(A-_i A+_j - B-_i B+_j) = (AA)^2 + (BB)^2 - 2 (A+.B-)(A-.B+)
  let aa = 0, bb = 0, x = 0, y = 0; for (let i = 0; i < PN; i++) { aa = (aa + Ap[i] * Am[i]) % p; bb = (bb + Bp[i] * Bm[i]) % p; x = (x + Ap[i] * Bm[i]) % p; y = (y + Am[i] * Bp[i]) % p; }
  return ((aa * aa) % p + (bb * bb) % p - (2 * ((x * y) % p)) % p + 2 * p) % p;
}
// Doubles.
function rhoMarg(Ph) { // rho1 = Psi Psi^dag, rho2 = Psi^T conj(Psi), entries by pairwise sums of 108 (N3)
  const { re, im } = Ph; const r1r = new Float64Array(LRN * LRN), r1i = new Float64Array(LRN * LRN), r2r = new Float64Array(LRN * LRN), r2i = new Float64Array(LRN * LRN);
  const tr = new Float64Array(LRN), ti = new Float64Array(LRN);
  for (let a = 0; a < LRN; a++) for (let c = 0; c < LRN; c++) { for (let b = 0; b < LRN; b++) { const x = a * LRN + b, y = c * LRN + b; tr[b] = re[x] * re[y] + im[x] * im[y]; ti[b] = im[x] * re[y] - re[x] * im[y]; } r1r[a * LRN + c] = psumArr(tr); r1i[a * LRN + c] = psumArr(ti); }
  for (let b = 0; b < LRN; b++) for (let d = 0; d < LRN; d++) { for (let a = 0; a < LRN; a++) { const x = a * LRN + b, y = a * LRN + d; tr[a] = re[x] * re[y] + im[x] * im[y]; ti[a] = im[x] * re[y] - re[x] * im[y]; } r2r[b * LRN + d] = psumArr(tr); r2i[b * LRN + d] = psumArr(ti); }
  return { r1r, r1i, r2r, r2i };
}
function J1f64(Ph) {
  const { re, im } = Ph; const { r1r, r1i, r2r, r2i } = rhoMarg(Ph);
  const term = (t) => { const i = (t / PN) | 0, j = t - i * PN; const a = (i / LRN) | 0, b = i - a * LRN, c = (j / LRN) | 0, d = j - c * LRN;
    const pr = re[i] * re[j] + im[i] * im[j], pi = im[i] * re[j] - re[i] * im[j];
    const ar = r1r[a * LRN + c], ai = r1i[a * LRN + c], br = r2r[b * LRN + d], bi = r2i[b * LRN + d];
    const xr = pr - (ar * br - ai * bi), xi = pi - (ar * bi + ai * br); return xr * xr + xi * xi; };
  return psumF(term, 0, PN * PN);
}
function J2f64(Ph) {
  const { re, im } = Ph; const rr = new Float64Array(16), ri = new Float64Array(16); const tr = new Float64Array(2916), ti = new Float64Array(2916);
  for (let b1 = 0; b1 < 2; b1++) for (let b2 = 0; b2 < 2; b2++) for (let c1 = 0; c1 < 2; c1++) for (let c2 = 0; c2 < 2; c2++) {
    let n = 0; for (let m1 = 0; m1 < 54; m1++) for (let m2 = 0; m2 < 54; m2++) { const x = (m1 * 2 + b1) * LRN + m2 * 2 + b2, y = (m1 * 2 + c1) * LRN + m2 * 2 + c2; tr[n] = re[x] * re[y] + im[x] * im[y]; ti[n] = im[x] * re[y] - re[x] * im[y]; n++; }
    const k = (b1 * 2 + b2) * 4 + c1 * 2 + c2; rr[k] = psumArr(tr); ri[k] = psumArr(ti); }
  const m1r = [], m1i = [], m2r = [], m2i = [];
  for (let b = 0; b < 2; b++) for (let c = 0; c < 2; c++) {
    m1r.push(rr[(b * 2) * 4 + c * 2] + rr[(b * 2 + 1) * 4 + c * 2 + 1]); m1i.push(ri[(b * 2) * 4 + c * 2] + ri[(b * 2 + 1) * 4 + c * 2 + 1]);
    m2r.push(rr[b * 4 + c] + rr[(2 + b) * 4 + 2 + c]); m2i.push(ri[b * 4 + c] + ri[(2 + b) * 4 + 2 + c]); }
  const t = new Float64Array(16);
  for (let b1 = 0; b1 < 2; b1++) for (let b2 = 0; b2 < 2; b2++) for (let c1 = 0; c1 < 2; c1++) for (let c2 = 0; c2 < 2; c2++) {
    const k = (b1 * 2 + b2) * 4 + c1 * 2 + c2, u = b1 * 2 + c1, v = b2 * 2 + c2;
    const xr = rr[k] - (m1r[u] * m2r[v] - m1i[u] * m2i[v]), xi = ri[k] - (m1r[u] * m2i[v] + m1i[u] * m2r[v]); t[k] = xr * xr + xi * xi; }
  return psumArr(t);
}
function Df64(A, B) {
  const ar = A.re, ai = A.im, br = B.re, bi = B.im;
  const term = (t) => { const i = (t / PN) | 0, j = t - i * PN;
    const xr = (ar[i] * ar[j] + ai[i] * ai[j]) - (br[i] * br[j] + bi[i] * bi[j]);
    const xi = (ai[i] * ar[j] - ar[i] * ai[j]) - (bi[i] * br[j] - br[i] * bi[j]); return xr * xr + xi * xi; };
  return psumF(term, 0, PN * PN);
}

// ---------------------------------------------------------------- lone leg -----------------------------------------
// Full space, every ring. kept / frame: a 108-vector; fresh: a 108 x 108 matrix (the reader attached at 0 after
// every hop), the hop and the read applied as sparse maps on both sides (N2), the bit traced.
function loneKeptVec(ri, k, s, j, frame, dropHop = -1) {
  let v = loneVec(RINGS[ri], k, s === 0 ? 'upZ' : 'dnZ');
  for (let t = 0; t < 15; t++) { if (t === dropHop) continue; const [a, w] = HOPS[t]; v = apply(lop(ri, `hop:${a}:${w}`).op, v);
    if (!frame) v = apply(lop(ri, `read:${j}`).op, v); else if (t % 5 === 4) v = apply(lop(ri, `read:${5 * j}`).op, v); }
  return v;
}
function matLeft(ri, rows, M) { // rows applied on the left of a 108 x 108 matrix M (flat), ring ri
  const R = RINGS[ri];
  if (R.kind === 'fp') { const p = R.p, out = new Float64Array(LRN * LRN); for (let i = 0; i < LRN; i++) { const r = rows[i]; for (let c = 0; c < LRN; c++) { let s = 0; for (const [k, e] of r) s += e * M[k * LRN + c]; out[i * LRN + c] = s % p; } } return out; }
  const out = { re: new Float64Array(LRN * LRN), im: new Float64Array(LRN * LRN) };
  for (let i = 0; i < LRN; i++) { const r = rows[i]; for (let c = 0; c < LRN; c++) { let sr = 0, si = 0; for (const [k, e] of r) { const u = M.re[k * LRN + c], v = M.im[k * LRN + c]; sr += e.re * u - e.im * v; si += e.re * v + e.im * u; } out.re[i * LRN + c] = sr; out.im[i * LRN + c] = si; } }
  return out;
}
function matRightDag(ri, rowsConj, M) { // M U^dag: (M U^dag)[r][n] = sum_k M[r][k] conj(U[n][k]); rowsConj = U in the partner ring
  const R = RINGS[ri];
  if (R.kind === 'fp') { const p = R.p, out = new Float64Array(LRN * LRN); for (let n = 0; n < LRN; n++) { const r = rowsConj[n]; for (let q = 0; q < LRN; q++) { let s = 0; for (const [k, e] of r) s += M[q * LRN + k] * e; out[q * LRN + n] = s % p; } } return out; }
  const out = { re: new Float64Array(LRN * LRN), im: new Float64Array(LRN * LRN) };
  for (let n = 0; n < LRN; n++) { const r = rowsConj[n]; for (let q = 0; q < LRN; q++) { let sr = 0, si = 0; for (const [k, e] of r) { const u = M.re[q * LRN + k], v = M.im[q * LRN + k]; sr += u * e.re + v * e.im; si += v * e.re - u * e.im; } out.re[q * LRN + n] = sr; out.im[q * LRN + n] = si; } }
  return out;
}
function loneFreshMat(ri, k, s, j, dropHop = -1) { // returns R (54 x 54) in ring ri
  const R = RINGS[ri], fp = R.kind === 'fp', p = R.p, pr = partner(ri);
  const v0 = loneVec(R, k, s === 0 ? 'upZ' : 'dnZ'), w0 = loneVec(RINGS[pr], k, s === 0 ? 'upZ' : 'dnZ');
  let rho = fp ? new Float64Array(54 * 54) : { re: new Float64Array(54 * 54), im: new Float64Array(54 * 54) };
  for (let m = 0; m < 54; m++) for (let n = 0; n < 54; n++) { const a = 2 * m * 1, b = 2 * n; // LR index of (m, bit 0) is 2m
    if (fp) rho[m * 54 + n] = (v0[a] * w0[b]) % p; else { rho.re[m * 54 + n] = v0.re[a] * v0.re[b] + v0.im[a] * v0.im[b]; rho.im[m * 54 + n] = v0.im[a] * v0.re[b] - v0.re[a] * v0.im[b]; } }
  for (let t = 0; t < 15; t++) { if (t === dropHop) continue; const [a, w] = HOPS[t];
    let M = fp ? new Float64Array(LRN * LRN) : { re: new Float64Array(LRN * LRN), im: new Float64Array(LRN * LRN) };
    for (let m = 0; m < 54; m++) for (let n = 0; n < 54; n++) { if (fp) M[(2 * m) * LRN + 2 * n] = rho[m * 54 + n]; else { M.re[(2 * m) * LRN + 2 * n] = rho.re[m * 54 + n]; M.im[(2 * m) * LRN + 2 * n] = rho.im[m * 54 + n]; } }
    for (const key of [`hop:${a}:${w}`, `read:${j}`]) { M = matLeft(ri, lop(ri, key).rows, M); M = matRightDag(ri, lop(pr, key).rows, M); }
    rho = fp ? new Float64Array(54 * 54) : { re: new Float64Array(54 * 54), im: new Float64Array(54 * 54) };
    for (let m = 0; m < 54; m++) for (let n = 0; n < 54; n++) { const x0 = (2 * m) * LRN + 2 * n, x1 = (2 * m + 1) * LRN + 2 * n + 1;
      if (fp) rho[m * 54 + n] = (M[x0] + M[x1]) % p; else { rho.re[m * 54 + n] = M.re[x0] + M.re[x1]; rho.im[m * 54 + n] = M.im[x0] + M.im[x1]; } } }
  return rho;
}
function keptRfromVec(ri, v, w) { // R[m][n] = sum_b v(m,b) conj v(n,b); w the partner-ring vector (fp) or null
  const R = RINGS[ri];
  if (R.kind === 'fp') { const p = R.p, r = new Float64Array(54 * 54); for (let m = 0; m < 54; m++) for (let n = 0; n < 54; n++) r[m * 54 + n] = (v[2 * m] * w[2 * n] + v[2 * m + 1] * w[2 * n + 1]) % p; return r; }
  const r = { re: new Float64Array(54 * 54), im: new Float64Array(54 * 54) };
  for (let m = 0; m < 54; m++) for (let n = 0; n < 54; n++) { let sr = 0, si = 0; for (const b of [0, 1]) { const x = 2 * m + b, y = 2 * n + b; sr += v.re[x] * v.re[y] + v.im[x] * v.im[y]; si += v.im[x] * v.re[y] - v.re[x] * v.im[y]; } r.re[m * 54 + n] = sr; r.im[m * 54 + n] = si; }
  return r;
}
function hs2DiffF64(A, B) { const t = new Float64Array(2916); for (let i = 0; i < 2916; i++) { const xr = A.re[i] - B.re[i], xi = A.im[i] - B.im[i]; t[i] = xr * xr + xi * xi; } return psumArr(t); }
function hs2DiffFp(Ap, Bp, Am, Bm, p) { let s = 0; for (let i = 0; i < 2916; i++) s = (s + ((Ap[i] - Bp[i] + p) % p) * ((Am[i] - Bm[i] + p) % p)) % p; return s; }

// Exact lone leg by the momentum block: state chi on (spin, bit), 4 entries; r 2 x 2.
function blockHop(R, k, a, w, dir = 1) { const m = [[R.zero, R.zero], [R.zero, R.zero]];
  for (const beta of [1, -1]) { const ph = R.z3(-k[a] * beta * w * dir); for (let s = 0; s < 2; s++) for (let t = 0; t < 2; t++) m[s][t] = R.add(m[s][t], R.mul(ph, proj(R, a, beta, s, t))); }
  return m; }
function blockApplySpin(R, m, chi) { const o = [R.zero, R.zero, R.zero, R.zero]; for (let s = 0; s < 2; s++) for (let b = 0; b < 2; b++) for (let t = 0; t < 2; t++) o[s * 2 + b] = R.add(o[s * 2 + b], R.mul(m[s][t], chi[t * 2 + b])); return o; }
function blockRead(R, j, chi) { const A = Amat(R), c = R.cos(j), mis = R.neg(R.mul(R.i, R.sin(j))); const o = [];
  for (let s = 0; s < 2; s++) for (let b = 0; b < 2; b++) { let x = R.mul(c, chi[s * 2 + b]); for (let t = 0; t < 2; t++) x = R.add(x, R.mul(R.mul(mis, A[s][t]), chi[t * 2 + 1 - b])); o.push(x); }
  return o; }
function blockKept(R, k, s, j, frame) { let chi = s === 0 ? [R.one, R.zero, R.zero, R.zero] : [R.zero, R.zero, R.one, R.zero];
  for (let t = 0; t < 15; t++) { const [a, w] = HOPS[t]; chi = blockApplySpin(R, blockHop(R, k, a, w), chi); if (!frame) chi = blockRead(R, j, chi); else if (t % 5 === 4) chi = blockRead(R, 5 * j, chi); }
  const r = [[R.zero, R.zero], [R.zero, R.zero]]; for (let a = 0; a < 2; a++) for (let c = 0; c < 2; c++) for (let b = 0; b < 2; b++) r[a][c] = R.add(r[a][c], R.mul(chi[a * 2 + b], R.conj(chi[c * 2 + b])));
  return r; }
function blockFresh(R, k, s, j) { // r -> trace_b [ Read H (r (x) |0><0|) H^dag Read^dag ], applied as maps on the 4 x 4 matrix
  let r = s === 0 ? [[R.one, R.zero], [R.zero, R.zero]] : [[R.zero, R.zero], [R.zero, R.one]];
  for (let t = 0; t < 15; t++) { const [a, w] = HOPS[t];
    let M = []; for (let x = 0; x < 4; x++) { M.push([]); for (let y = 0; y < 4; y++) M[x].push((x & 1) === 0 && (y & 1) === 0 ? r[x >> 1][y >> 1] : R.zero); }
    const left = (f) => { const cols = []; for (let y = 0; y < 4; y++) cols.push(f([0, 1, 2, 3].map(x => M[x][y]))); M = [0, 1, 2, 3].map(x => cols.map(c => c[x])); };
    const right = (f) => { M = M.map(row => f(row.map(e => R.conj(e))).map(e => R.conj(e))); }; // M U^dag = (U M^dag)^dag row-wise
    const H = blockHop(R, k, a, w);
    left(c => blockApplySpin(R, H, c)); right(c => blockApplySpin(R, H, c));
    left(c => blockRead(R, j, c)); right(c => blockRead(R, j, c));
    r = [[R.add(M[0][0], M[1][1]), R.add(M[0][2], M[1][3])], [R.add(M[2][0], M[3][1]), R.add(M[2][2], M[3][3])]]; }
  return r; }
function blockHS2(R, A, B) { let s = R.zero; for (let a = 0; a < 2; a++) for (let c = 0; c < 2; c++) { const d = R.sub(A[a][c], B[a][c]); s = R.add(s, R.mul(d, R.conj(d))); } return s; }

// ---------------------------------------------------------------- run: lone ------------------------------------------
const cert = []; // [name, double, res1, res2]
const rows = new Map(); // sheet rows: key -> value
log(`[${el()}] lone leg: 54 starts x (KEPT, FRESH, FRAME) x theta in {pi/60, 0}`);
const loneOrder = REVERSE ? LONE_STARTS.slice().reverse() : LONE_STARTS;
const exactRows = [];
let exactChecks = 0, exactFail = 0, exactVsDouble = 0, exactVsDoubleFail = 0;
const loneRes = new Map();
for (const st of loneOrder) {
  for (const [j, QF, QM] of [[1, 'KF', 'KM'], [0, 'IKF', 'IKM']]) {
    // doubles
    const vk = loneKeptVec(0, st.k, st.s, j, false), vf = loneKeptVec(0, st.k, st.s, j, true);
    const Rk = keptRfromVec(0, vk), Rfr = keptRfromVec(0, vf), Rfresh = loneFreshMat(0, st.k, st.s, j);
    const dF = hs2DiffF64(Rk, Rfresh), dM = hs2DiffF64(Rk, Rfr);
    // residues
    const res = { F: [], M: [] };
    for (const [rp, rm] of [[1, 2], [3, 4]]) { const p = RINGS[rp].p;
      const kp = loneKeptVec(rp, st.k, st.s, j, false), km = loneKeptVec(rm, st.k, st.s, j, false);
      const fp_ = loneKeptVec(rp, st.k, st.s, j, true), fm = loneKeptVec(rm, st.k, st.s, j, true);
      const Rkp = keptRfromVec(rp, kp, km), Rkm = keptRfromVec(rm, km, kp), Rfp = keptRfromVec(rp, fp_, fm), Rfm = keptRfromVec(rm, fm, fp_);
      const Sp = loneFreshMat(rp, st.k, st.s, j), Sm = loneFreshMat(rm, st.k, st.s, j);
      res.F.push(hs2DiffFp(Rkp, Sp, Rkm, Sm, p)); res.M.push(hs2DiffFp(Rkp, Rfp, Rkm, Rfm, p)); }
    // exact (block)
    const bk = blockKept(QX, st.k, st.s, j, false), bfr = blockKept(QX, st.k, st.s, j, true), bfs = blockFresh(QX, st.k, st.s, j);
    const xF = blockHS2(QX, bk, bfs), xM = blockHS2(QX, bk, bfr);
    for (const [Q, d, r, x] of [[QF, dF, res.F, xF], [QM, dM, res.M, xM]]) {
      const name = `lone,${st.name},${Q}`; rows.set(name, d); cert.push([name, d, r[0], r[1]]); loneRes.set(name, r);
      for (let q = 0; q < 2; q++) { exactChecks++; if (qResidue(x, ROOTS[q].p, ROOTS[q].g) !== r[q]) exactFail++; }
      if (!QX.isZero(QX.sub(x, QX.conj(x)))) exactFail++;
      const v = qValue(x); const xv = Number(fmtRat(v.re, v.d * SC, 21)); exactVsDouble++; if (!(Math.abs(xv - d) <= (Q.startsWith('I') ? EPS_L : EPS_L))) exactVsDoubleFail++;
      exactRows.push([name, fmtRat(v.re, v.d * SC, 21), d.toExponential(17), qString(x)]);
    }
  }
}
log(`[${el()}] lone: exact block vs full-space residues: ${exactChecks - exactFail} of ${exactChecks} agree (and every exact HS2 real); exact value vs double within eps_L: ${exactVsDouble - exactVsDoubleFail} of ${exactVsDouble}`);

// P-DROP (G6): the fresh path at theta = 0 with hop 8 left out, row lone,100,0,IKF.
const pdrop = (() => { const k = [1, 0, 0], s = 0;
  const d = hs2DiffF64(keptRfromVec(0, loneKeptVec(0, k, s, 0, false)), loneFreshMat(0, k, s, 0, 7));
  const r = [[1, 2], [3, 4]].map(([rp, rm]) => { const p = RINGS[rp].p; const kp = loneKeptVec(rp, k, s, 0, false), km = loneKeptVec(rm, k, s, 0, false);
    return hs2DiffFp(keptRfromVec(rp, kp, km), loneFreshMat(rp, k, s, 0, 7), keptRfromVec(rm, km, kp), loneFreshMat(rm, k, s, 0, 7), p); });
  return { d, r }; })();

// ---------------------------------------------------------------- run: pair ------------------------------------------
const sup = supportCheck();
log(`[${el()}] PE support: ${sup.full} of ${sup.total} (site, hop, walker, input) in the other walker's free support`);
if (sup.full !== sup.total) { log('PE support not full: a masked turn is needed and is not written; stop'); process.exit(1); }
log(`[${el()}] pair leg: 17 inputs x ${ALL_MAPS.length} maps x 5 passes; operators a beat: ${JSON.stringify(OPCOUNT)}`);
const pairOrder = REVERSE ? PAIR_INPUTS.map((x, i) => i).reverse() : PAIR_INPUTS.map((x, i) => i);
const mapOrder = REVERSE ? ALL_MAPS.slice().reverse() : ALL_MAPS;
const pairQ = new Map(); // name -> {d, r:[r1, r2]}
function beat(ri, inp, mapName) { let v = pairStart(RINGS[ri], inp); for (const key of mapOps(mapName)) v = apply(pop(ri, key), v); return v; }
for (const ii of pairOrder) {
  const inp = PAIR_INPUTS[ii]; const st = {};
  for (const m of mapOrder) st[m] = [0, 1, 2, 3, 4].map(ri => beat(ri, inp, m));
  const put = (name, d, r) => { pairQ.set(name, { d, r }); cert.push([name, d, r[0], r[1]]); };
  for (const m of (REVERSE ? SHEET_MAPS.slice().reverse() : SHEET_MAPS)) {
    const s = st[m];
    const j1 = J1f64(s[0]), j2 = J2f64(s[0]);
    const r1 = [J1fp(s[1], s[2], RINGS[1].p), J1fp(s[3], s[4], RINGS[3].p)], r2 = [J2fp(s[1], s[2], RINGS[1].p), J2fp(s[3], s[4], RINGS[3].p)];
    rows.set(`pair,${ii},${m},J1`, j1); rows.set(`pair,${ii},${m},J2`, j2); put(`pair,${ii},${m},J1`, j1, r1); put(`pair,${ii},${m},J2`, j2, r2);
  }
  const D = (A, B) => ({ d: Df64(A[0], B[0]), r: [Dfp(A[1], A[2], B[1], B[2], RINGS[1].p), Dfp(A[3], A[4], B[3], B[4], RINGS[3].p)] });
  for (const X of (REVERSE ? WHEN_X.slice().reverse() : WHEN_X)) { const q = D(st.RULE, st[X]); rows.set(`when,${ii},${X}`, q.d); put(`when,${ii},${X}`, q.d, q.r); }
  for (const X of WHEN_X) { const q = D(st.FREE, st[X + '0']); put(`cwhen,${ii},${X}`, q.d, q.r); }
  { const q = D(st.FREE, st.PWHEN); put(`plant,PWHEN,${ii},END`, q.d, q.r); }
  { const s = st.PRR; put(`plant,PRR,${ii},J2`, J2f64(s[0]), [J2fp(s[1], s[2], RINGS[1].p), J2fp(s[3], s[4], RINGS[3].p)]); }
  log(`[${el()}] input ${ii} done`);
}

// ---------------------------------------------------------------- outputs ---------------------------------------------
const fmt = x => x.toExponential(17);
const sheetOrder = [];
for (const st of LONE_STARTS) for (const Q of ['KF', 'KM', 'IKF', 'IKM']) sheetOrder.push(`lone,${st.name},${Q}`);
for (let i = 0; i < 17; i++) for (const m of SHEET_MAPS) for (const J of ['J1', 'J2']) sheetOrder.push(`pair,${i},${m},${J}`);
for (let i = 0; i < 17; i++) for (const X of WHEN_X) sheetOrder.push(`when,${i},${X}`);
fs.writeFileSync(path.join(OUT, 'rows.csv'), sheetOrder.map(k => `${k},${fmt(rows.get(k))}`).join('\n') + '\n');
const certMap = new Map(cert.map(c => [c[0], c]));
const certNames = [...sheetOrder, ...[...certMap.keys()].filter(k => !k.startsWith('lone,') && !k.startsWith('pair,') && !k.startsWith('when,')).sort()];
fs.writeFileSync(path.join(OUT, 'cert.csv'), 'name,double,residue_p1,residue_p2\n' + certNames.map(k => { const c = certMap.get(k); return `${k},${fmt(c[1])},${c[2]},${c[3]}`; }).join('\n') + '\n');
fs.writeFileSync(path.join(OUT, 'exact_lone.csv'), 'row,exact_value_21_digits,double,exact_in_Q(zeta_120): 32 coefficients over zeta^0..zeta^31 / denominator\n' +
  exactRows.sort((a, b) => sheetOrder.indexOf(a[0]) - sheetOrder.indexOf(b[0])).map(r => r.join(',')).join('\n') + '\n');

// ---------------------------------------------------------------- G6 controls and their plants ---------------------
const g6 = [];
const NZ = r => r[0] !== 0 || r[1] !== 0;
const ctl = { 'C-FREE': [], 'C-PRODUCT-ENCOUNTER': [], 'C-COMMUTE': [], 'C-INERT': [], 'C-WHEN': [] };
for (let i = 0; i < 17; i++) { for (const J of ['J1', 'J2']) ctl['C-FREE'].push(`pair,${i},FREE,${J}`); ctl['C-PRODUCT-ENCOUNTER'].push(`pair,${i},PE,J1`); ctl['C-COMMUTE'].push(`pair,${i},BLIND,J2`); for (const X of WHEN_X) ctl['C-WHEN'].push(`cwhen,${i},${X}`); }
for (const st of LONE_STARTS) for (const Q of ['IKF', 'IKM']) ctl['C-INERT'].push(`lone,${st.name},${Q}`);
const want = { 'C-FREE': 34, 'C-PRODUCT-ENCOUNTER': 17, 'C-COMMUTE': 17, 'C-INERT': 108, 'C-WHEN': 85 };
let g6count = 0, g6countOk = true;
g6.push('G6 CONTROLS (stake section 7): counts, and the four plants; whether each control holds is read by the rules, not here.');
for (const [c, names] of Object.entries(ctl)) { const n = names.filter(k => certMap.has(k)).length; g6count += n; if (n !== want[c]) g6countOk = false; g6.push(`  ${c}: ${n} values evaluated (named ${want[c]})`); }
g6.push(`  total ${g6count} (named 261): ${g6count === 261 && g6countOk ? 'count right' : 'COUNT WRONG'}`);
const eps = k => (k.startsWith('lone') ? EPS_L : EPS_P);
const fails = (k) => { const c = certMap.get(k); return NZ([c[2], c[3]]) || !(c[1] < eps(k)); };
// P-SWAP: J1 of SWAP NONZERO (residue) at some input.
const pswap = []; for (let i = 0; i < 17; i++) { const c = certMap.get(`pair,${i},SWAP,J1`); if (NZ([c[2], c[3]])) pswap.push(i); }
const pswapOk = pswap.length > 0;
g6.push(`  P-SWAP (J1 path of C-FREE and C-PRODUCT-ENCOUNTER: SWAP in place of the meeting at kappa = 0): J1 nonzero at a prime on inputs [${pswap.join(',')}]; ${pswapOk ? 'CONVICTED (C-FREE fails on the plant)' : 'NOT CONVICTED'}`);
// P-RR: C-COMMUTE evaluated on P-RR's J2; named input 0, bound >= 1/36.
const prr0 = certMap.get('plant,PRR,0,J2'); const prrFail = []; for (let i = 0; i < 17; i++) if (fails(`plant,PRR,${i},J2`)) prrFail.push(i);
const prrOk = fails('plant,PRR,0,J2');
g6.push(`  P-RR (C-COMMUTE: BLIND with exp(-i (pi/4) sx (x) sx) on the readers before hop 1): input 0 J2 = ${fmt(prr0[1])} (paper bound >= 1/36 = ${(1 / 36).toExponential(5)}), residues ${prr0[2]}, ${prr0[3]}; C-COMMUTE fails on the plant at inputs [${prrFail.join(',')}]; ${prrOk ? 'CONVICTED' : 'NOT CONVICTED'}`);
// P-DROP
const pdropOk = NZ(pdrop.r) || !(pdrop.d < EPS_L);
g6.push(`  P-DROP (C-INERT: the fresh path at theta = 0 with hop 8 left out): row lone,100,0,IKF = ${fmt(pdrop.d)} (paper 3/2), residues ${pdrop.r[0]}, ${pdrop.r[1]}; ${pdropOk ? 'CONVICTED' : 'NOT CONVICTED'}`);
// P-WHEN
const pwFail = [], pwMin = []; for (let i = 0; i < 17; i++) { const k = `plant,PWHEN,${i},END`; if (fails(k)) pwFail.push(i); pwMin.push(certMap.get(k)[1]); }
const pwOk = pwFail.length > 0;
g6.push(`  P-WHEN (C-WHEN: END at kappa = 0 as the literal exp(-i (pi/4) A (x) A)): D_END min over inputs ${fmt(Math.min(...pwMin))} (paper bound > 0.04 on every input), C-WHEN fails on the plant at inputs [${pwFail.join(',')}]; ${pwOk ? 'CONVICTED' : 'NOT CONVICTED'}`);
const g6green = g6count === 261 && g6countOk && pswapOk && prrOk && pdropOk && pwOk;
g6.push(`G6 ${g6green ? 'GREEN' : 'RED'} (count ${g6count}; plants convicted ${[pswapOk, prrOk, pdropOk, pwOk].filter(Boolean).length} of 4)`);
fs.writeFileSync(path.join(OUT, 'g6.txt'), [...header, ...g6].join('\n') + '\n'); g6.forEach(s => log(s));

// ---------------------------------------------------------------- G4 HOP-REF --------------------------------------------
const g4 = ['G4 HOP-REF (stake section 7): the instrument W_+-(k) against the referee kept9.rs w(-+1, p), p_a = k_a (4.0 PI / 3.0)'];
const refFile = path.join(HERE, 'logs', 'g4_referee.txt');
let g4green = false;
if (!fs.existsSync(refFile)) g4.push('  referee output missing: NOT RUNNABLE (red)');
else {
  const ref = new Map(); for (const line of fs.readFileSync(refFile, 'utf8').trim().split('\n')) { const f = line.split(','); ref.set(`${f[1]},${f[2]}`, f.slice(3).map(Number)); }
  // W_pm(k): 15 hops, each followed by exp(-+ i theta A) (branch sigma_x = +-), applied to the columns of 1 (30 applications).
  const Wq = (k, br, variant) => { const R = F64; const cols = [];
    let hops = HOPS.map(h => h.slice()); if (variant === 'P-WT') hops = hops.map(([a]) => [a, 1]); if (variant === 'P-ORD') hops = hops.slice().reverse();
    for (const c0 of [0, 1]) { let v = [c0 === 0 ? R.one : R.zero, c0 === 1 ? R.one : R.zero];
      const A = Amat(R), c = R.cos(1), mis = R.mul(R.fromInt(br === '+' ? -1 : 1), R.mul(R.i, R.sin(1)));
      for (const [a, w] of hops) { const H = blockHop(R, k, a, w, variant === 'P-DIR' ? -1 : 1);
        v = [R.add(R.mul(H[0][0], v[0]), R.mul(H[0][1], v[1])), R.add(R.mul(H[1][0], v[0]), R.mul(H[1][1], v[1]))];
        v = [R.add(R.mul(c, v[0]), R.add(R.mul(R.mul(mis, A[0][0]), v[0]), R.mul(R.mul(mis, A[0][1]), v[1]))), R.add(R.mul(c, v[1]), R.add(R.mul(R.mul(mis, A[1][0]), v[0]), R.mul(R.mul(mis, A[1][1]), v[1])))]; }
      cols.push(v); }
    const W = [[cols[0][0], cols[1][0]], [cols[0][1], cols[1][1]]];
    const tr = R.add(W[0][0], W[1][1]); const q = [{ re: tr.re / 2, im: tr.im / 2 }];
    for (let a = 0; a < 3; a++) { let t = R.zero; for (let s = 0; s < 2; s++) for (let u = 0; u < 2; u++) t = R.add(t, R.mul(sigma(R, a, s, u), W[u][s])); const it = R.mul(R.i, t); q.push({ re: it.re / 2, im: it.im / 2 }); }
    return q; };
  const cmp = (variant) => { let n = 0, ok = 0, maxd = 0, nim = 0, okim = 0, where = '';
    for (const k of KS) for (const br of ['+', '-']) { const q = Wq(k, br, variant), r = ref.get(`${k.join('')},${br === '+' ? -1 : 1}`);
      for (let c = 0; c < 4; c++) { n++; const d = Math.abs(q[c].re - r[c]); if (d > maxd) { maxd = d; where = `k=${k.join('')} branch ${br} component ${c}`; } if (d <= EPS_G4) ok++; nim++; if (Math.abs(q[c].im) <= EPS_G4) okim++; } }
    return { n, ok, maxd, nim, okim, where }; };
  const base = cmp(null);
  g4.push(`  comparisons: ${base.n} components (named 216), ${base.ok} within eps_G4 = ${EPS_G4.toExponential(4)}; max |difference| ${base.maxd.toExponential(4)} at ${base.where}; imaginary parts below eps_G4: ${base.okim} of ${base.nim}`);
  const pl = {}; for (const v of ['P-DIR', 'P-WT', 'P-ORD']) { const c = cmp(v); pl[v] = c.ok < c.n; g4.push(`  ${v}: ${c.n - c.ok} of ${c.n} components differ by more than eps_G4 (max ${c.maxd.toExponential(4)} at ${c.where}): ${pl[v] ? 'CONVICTED' : 'NOT CONVICTED (void, G4 red)'}`); }
  g4green = base.n === 216 && base.ok === 216 && base.okim === base.nim && Object.values(pl).every(Boolean);
  g4.push(`G4 ${g4green ? 'GREEN' : 'RED'}`);
}
fs.writeFileSync(path.join(OUT, 'g4.txt'), [...header, ...g4].join('\n') + '\n'); g4.forEach(s => log(s));

// ---------------------------------------------------------------- G7 OFFSITE -----------------------------------------------
// The meeting step (the hop's meeting, then the two reads) on every post-hop basis configuration of two walkers at
// distinct sites, at each of the fifteen hops, against the two reads alone; residues at both primes, both embeddings.
function transpose(op) { const N = op.N; const cnt = new Int32Array(N + 1); for (let m = 0; m < 4 * N; m++) cnt[op.col[m] + 1]++; for (let i = 0; i < N; i++) cnt[i + 1] += cnt[i];
  const row = new Int32Array(4 * N), val = new Float64Array(4 * N), pos = cnt.slice(); for (let i = 0; i < N; i++) for (let k = 0; k < 4; k++) { const m = 4 * i + k, j = op.col[m]; row[pos[j]] = i; val[pos[j]] = op.cf[m]; pos[j]++; }
  return { start: cnt, row, val, p: op.p }; }
function spApply(T, v) { const out = new Map(); for (const [j, x] of v) for (let m = T.start[j]; m < T.start[j + 1]; m++) { if (T.val[m] === 0) continue; const i = T.row[m]; out.set(i, ((out.get(i) || 0) + T.val[m] * x) % T.p); } for (const [i, x] of out) if (x === 0) out.delete(i); return out; }
function g7run(meetKey) {
  let comps = 0, bad = 0, firstBad = '';
  const T = {}; for (const ri of [1, 2, 3, 4]) { T[ri] = { r1: transpose(pop(ri, 'L1:read:1')), r2: transpose(pop(ri, 'L2:read:1')) }; }
  for (let t = 0; t < 15; t++) { const mk = meetKey(t); const TM = {}; for (const ri of [1, 2, 3, 4]) TM[ri] = transpose(pop(ri, mk));
    for (let q = 0; q < PN; q++) { const i1 = (q / LRN) | 0, i2 = q % LRN; if ((i1 >> 2) === (i2 >> 2)) continue; comps++; let diff = false;
      for (const ri of [1, 2, 3, 4]) { const e = new Map([[q, 1]]);
        const a = spApply(T[ri].r2, spApply(T[ri].r1, spApply(TM[ri], e))), b = spApply(T[ri].r2, spApply(T[ri].r1, e));
        if (a.size !== b.size) diff = true; else for (const [i, x] of a) if (b.get(i) !== x) { diff = true; break; } }
      if (diff) { bad++; if (!firstBad) { const [x1, s1, b1] = lDec(i1), [x2, s2, b2] = lDec(i2); firstBad = `hop ${t + 1} sites ${sx(x1).join('')} ${sx(x2).join('')} spins ${s1}${s2} bits ${b1}${b2}`; } } } }
  return { comps, bad, firstBad };
}
const g7 = ['G7 OFFSITE (stake section 7): the meeting step on post-hop configurations at distinct sites equals the two reads alone'];
const g7r = g7run(() => 'meet:1');
g7.push(`  comparisons ${g7r.comps} (named 168,480); differing (some residue of the difference nonzero) ${g7r.bad}`);
const g7p = g7run(t => `cross:${HOPS[t][0]}:1`);
g7.push(`  P-CROSS (meetCross in place of the meeting): ${g7p.bad} of ${g7p.comps} configurations differ; first at ${g7p.firstBad}: ${g7p.bad > 0 ? 'CONVICTED' : 'NOT CONVICTED'}`);
const g7green = g7r.comps === 168480 && g7r.bad === 0 && g7p.bad > 0;
g7.push(`G7 ${g7green ? 'GREEN' : 'RED'}`);
fs.writeFileSync(path.join(OUT, 'g7.txt'), [...header, ...g7].join('\n') + '\n'); g7.forEach(s => log(s));

// ---------------------------------------------------------------- G8 WORK (unitarity, counts) -------------------------
const g8 = ['G8 WORK (stake section 7): unitarity U U^dag = 1 by residues on the full pair space for the 20 operators; counts of every gate'];
const unitKeys = [...new Set(HOPS.map(([a, w]) => `L1:hop:${a}:${w}`))].concat(['L1:read:1', 'L1:read:5', 'meet:1', 'meet:5', 'meet:15', 'cross:0:1', 'cross:1:1', 'cross:2:1'], [...new Set(HOPS.map(([a, w]) => `L1:blind:${a}:${w}`))]);
let unitOk = 0, unitEntries = 0;
for (const key of unitKeys) { let ok = true;
  for (const [rp, rm] of [[1, 2], [2, 1], [3, 4], [4, 3]]) { const A = pop(rp, key), B = pop(rm, key), TB = transpose(B), p = A.p;
    for (let i = 0; i < PN; i++) { const acc = new Map();
      for (let k = 0; k < 4; k++) { const m = 4 * i + k, j = A.col[m], a = A.cf[m]; if (a === 0) continue; // (U U^dag)_{i r} = sum_j U+_ij U-_rj
        for (let n = TB.start[j]; n < TB.start[j + 1]; n++) { const r = TB.row[n]; acc.set(r, ((acc.get(r) || 0) + a * TB.val[n]) % p); } }
      unitEntries++; for (const [r, x] of acc) if (x !== (r === i ? 1 : 0)) ok = false; if ((acc.get(i) || 0) !== 1) ok = false; } }
  if (ok) unitOk++; g8.push(`  ${key}: ${ok ? 'unitary (every residue of U U^dag - 1 zero)' : 'NOT UNITARY'}`); }
g8.push(`  unitarity: ${unitOk} of ${unitKeys.length} operators (named 20); rows checked ${unitEntries}`);
const counts = { G4: 216, G6: g6count, G7: g7r.comps, G8: unitKeys.length, lone_rows: [...rows.keys()].filter(k => k.startsWith('lone')).length, pair_rows: [...rows.keys()].filter(k => k.startsWith('pair')).length, when_rows: [...rows.keys()].filter(k => k.startsWith('when')).length };
g8.push(`  counts: ${JSON.stringify(counts)} (named: G4 216, G6 261, G7 168480, G8 20; sheet rows 216 + 306 + 85 = 607)`);
const g8green = unitOk === 20 && unitKeys.length === 20 && counts.G6 === 261 && counts.G7 === 168480 && counts.lone_rows === 216 && counts.pair_rows === 306 && counts.when_rows === 85;
g8.push(`G8 (instrument part) ${g8green ? 'GREEN' : 'RED'} (the Lean gates' counts are in run_gates.sh's log)`);
fs.writeFileSync(path.join(OUT, 'g8.txt'), [...header, ...g8].join('\n') + '\n'); g8.forEach(s => log(s));

fs.writeFileSync(path.join(OUT, 'header.txt'), header.join('\n') + `\nelapsed ${el()}\n`);
fs.writeFileSync(path.join(OUT, 'run.log'), LOG.join('\n') + `\nelapsed ${el()}\n`);
log(`[${el()}] done`);
