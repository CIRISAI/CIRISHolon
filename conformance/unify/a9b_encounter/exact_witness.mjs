// A9b-1 ENCOUNTER-1: the exact recomputation at the PAIR-JOINT witnesses (conformance/unify/A9B_ENCOUNTER1_STAKE.md,
// frozen at 0b819434, section 6 "Sizes": "at the PAIR-JOINT witnesses (the input of largest double for J1 and for J2
// under RULE) the state and the quantity are recomputed exactly in Q(zeta_120) and printed exactly"). It gates
// nothing; the first pass (GATES.md) disclosed it as owed before the read. Written 2026-12-19 by the forward study of
// A9b (CIRISHolon forward study, Claude Fable 5.2); not reviewed.
//
// The definitions (rings, Q(zeta_120), the box, the operators, the starts, the maps) are copied verbatim from the
// primary instrument encounter1.mjs; every block between a BEGIN/END verbatim marker is checked at run time to equal
// the named lines of encounter1.mjs, and the run stops if one differs.
//
// Method. Every operator of RULE (hops, the meeting at a shared site, the reads) commutes with the joint translation
// of both walkers, and a pair of plane waves at k1, k2 is an eigenvector of it, so the state keeps
// Phi(x1, a1; x2, a2) = zeta_3^{K.x2} Phi(x1 - x2, a1; 0, a2), K = k1 + k2. The exact beat is therefore carried on the
// slice x2 = 0 (432 amplitudes): each operator's own rows (the same row functions the instrument compiles) are
// applied at the slice's rows, an amplitude off the slice read through the relation above. The relation is not
// assumed in the result: the exact final state is expanded to all 11,664 amplitudes and each is reduced at
// zeta -> g at both primes and compared with the instrument's own residue pass (its compiled operators on the whole
// space); one differing entry stops the run. J1 and J2 are then formed exactly (J1 = <Phi|Phi>^2 - 2 <Phi|rho_1 (x)
// rho_2|Phi> + tr rho_1^2 tr rho_2^2, the marginals from Psi as N3 says, using that rho_1, rho_2 are translation
// invariant on their own walker), reduced at g at both primes and compared with run1/cert.csv's residues, and their
// 21-digit values compared with the instrument's doubles within eps_P.
// Usage: node exact_witness.mjs   (writes exact_witness.csv beside it; the log goes to stdout)
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const REVERSE = false; // read by the verbatim pairwise-sum helpers; this script sums exactly and uses none of them
// BEGIN verbatim encounter1.mjs lines 31-32
const U = 2 ** -53;
const EPS_L = 20000 * U, EPS_P = 90000 * U, EPS_G4 = 2000 * U;
// END verbatim
// BEGIN verbatim encounter1.mjs lines 38-237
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
// END verbatim
// BEGIN verbatim encounter1.mjs lines 251-326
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

// END verbatim
// ---------------------------------------------------------------- this script ----------------------------------------
const T0 = Date.now();
const el = () => ((Date.now() - T0) / 1000).toFixed(1) + 's';
const LOGL = []; const log = s => { LOGL.push(s); console.log(s); };
const sha = f => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
{ // the verbatim check
  const me = fs.readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n');
  const src = fs.readFileSync(path.join(HERE, 'encounter1.mjs'), 'utf8').split('\n');
  let blocks = 0, lines = 0;
  for (let i = 0; i < me.length; i++) { const m = /^\/\/ BEGIN verbatim encounter1\.mjs lines (\d+)-(\d+)$/.exec(me[i]); if (!m) continue;
    const a = +m[1], b = +m[2]; const j = me.indexOf('// END verbatim', i); const body = me.slice(i + 1, j);
    const want = src.slice(a - 1, b); if (body.length !== want.length || body.some((l, q) => l !== want[q])) { console.log(`verbatim block ${a}-${b} differs from encounter1.mjs: stop`); process.exit(1); }
    blocks++; lines += body.length; }
  log(`A9b-1 ENCOUNTER-1 exact_witness.mjs sha256 ${sha(fileURLToPath(import.meta.url))}`);
  log(`encounter1.mjs sha256 ${sha(path.join(HERE, 'encounter1.mjs'))}; ${blocks} verbatim blocks (${lines} lines) equal to its named lines`);
  log(`run1/cert.csv sha256 ${sha(path.join(HERE, 'run1', 'cert.csv'))}; node ${process.version} ${process.platform} ${process.arch}`);
  log(ROOTS.map((r, k) => `prime ${k + 1}: p = ${r.p}, g = ${r.g}`).join('; '));
  if (!FPR.every(R => Object.values(R.checks).every(Boolean))) { log('RING CHECK FAILED'); process.exit(1); }
}
const CERT = new Map(fs.readFileSync(path.join(HERE, 'run1', 'cert.csv'), 'utf8').trim().split('\n').slice(1).map(l => { const p = l.split(','); const r2 = +p.pop(), r1 = +p.pop(), d = +p.pop(); return [p.join(','), { d, r: [r1, r2] }]; }));
const argmax = J => { let best = -1, bi = -1; for (let i = 0; i < 17; i++) { const d = CERT.get(`pair,${i},RULE,${J}`).d; if (d > best) { best = d; bi = i; } } return bi; };
const W1 = argmax('J1'), W2 = argmax('J2');
log(`witnesses (run1/cert.csv, largest double under RULE): J1 at input ${W1} (${CERT.get(`pair,${W1},RULE,J1`).d.toExponential(17)}), J2 at input ${W2} (${CERT.get(`pair,${W2},RULE,J2`).d.toExponential(17)})`);

// exact operator rows (the instrument's row functions in the ring QX), keyed as pop's keys; RULE's keys only
const qLone = new Map();
function qlop(key) { if (qLone.has(key)) return qLone.get(key); const [t, ...a] = key.split(':'); let rows;
  if (t === 'hop') rows = loneHop(QX, +a[0], +a[1], a[2] ? +a[2] : 1); else if (t === 'read') rows = loneRead(QX, +a[0]); else throw new Error('not a RULE key: ' + key);
  qLone.set(key, rows); return rows; }
const qPair = new Map();
function qpop(key) { if (qPair.has(key)) return qPair.get(key); const [t, ...a] = key.split(':'); let fn;
  if (t === 'L1' || t === 'L2') { const rows = qlop(a.join(':')); fn = t === 'L1' ? L1(rows) : L2(rows); }
  else if (t === 'meet') fn = pairMeet(QX, +a[0], condEq);
  else throw new Error('not a RULE key: ' + key);
  const slice = []; for (let i1 = 0; i1 < LRN; i1++) for (let a2 = 0; a2 < 4; a2++) slice.push(fn(i1 * LRN + a2).filter(([, c]) => !QX.isZero(c)));
  qPair.set(key, slice); return slice; }
const Z3Q = [0, 1, 2].map(m => QX.z3(m));
function full(phi, K, k) { // Phi_k from the slice
  const j1 = (k / LRN) | 0, j2 = k % LRN; const [x1, s1, b1] = lDec(j1), [x2, s2, b2] = lDec(j2);
  const u = sx(x1), v = sx(x2); const r = sOf([u[0] - v[0], u[1] - v[1], u[2] - v[2]]);
  const m = (((K[0] * v[0] + K[1] * v[1] + K[2] * v[2]) % 3) + 3) % 3;
  const e = phi[li(r, s1, b1) * 4 + s2 * 2 + b2]; return m === 0 || QX.isZero(e) ? e : QX.mul(Z3Q[m], e);
}
function exactBeat(inp) {
  const K = [0, 1, 2].map(q => inp[0][q] + inp[2][q]);
  const pw1 = planeWave(QX, inp[0], inp[1]), pw2 = planeWave(QX, inp[2], inp[3]);
  let phi = new Array(LRN * 4).fill(QX.zero);
  for (let x1 = 0; x1 < SITES; x1++) for (let s1 = 0; s1 < 2; s1++) for (let s2 = 0; s2 < 2; s2++) phi[li(x1, s1, 0) * 4 + s2 * 2] = QX.mul(pw1[x1][s1], pw2[0][s2]);
  const keys = mapOps('RULE');
  for (const key of keys) { const rows = qpop(key); const nx = new Array(LRN * 4);
    for (let q = 0; q < rows.length; q++) { let y = QX.zero; for (const [k, c] of rows[q]) { const x = full(phi, K, k); if (!QX.isZero(x)) y = QX.add(y, QX.mul(c, x)); } nx[q] = y; }
    phi = nx; }
  const Phi = new Array(PN); for (let k = 0; k < PN; k++) Phi[k] = full(phi, K, k);
  return { Phi, K, nops: keys.length };
}
function checkState(Phi, inp) { // against the instrument's compiled residue passes on the whole space (zeta -> g, both primes)
  let same = 0, n = 0;
  for (const ri of [1, 3]) { const R = RINGS[ri]; let v = pairStart(R, inp); for (const key of mapOps('RULE')) v = apply(pop(ri, key), v);
    for (let k = 0; k < PN; k++) { n++; if (qResidue(Phi[k], R.p, ROOTS[(ri - 1) / 2].g) === v[k]) same++; } }
  return { same, n };
}
function exactJ(Phi, wantJ1) {
  const Pc = Phi.map(x => QX.conj(x));
  const at = (x, s, b) => li(x, s, b);
  let nrm = QX.zero; for (let k = 0; k < PN; k++) nrm = QX.add(nrm, QX.mul(Phi[k], Pc[k]));
  const out = { nrm };
  // J2: rho_R[b1b2][c1c2] = sum_{m1,m2} Phi((m1,b1),(m2,b2)) conj Phi((m1,c1),(m2,c2))
  const rR = new Array(16);
  for (let b1 = 0; b1 < 2; b1++) for (let b2 = 0; b2 < 2; b2++) for (let c1 = 0; c1 < 2; c1++) for (let c2 = 0; c2 < 2; c2++) { let s = QX.zero;
    for (let m1 = 0; m1 < 54; m1++) for (let m2 = 0; m2 < 54; m2++) { const x = Phi[(m1 * 2 + b1) * LRN + m2 * 2 + b2]; if (QX.isZero(x)) continue; const y = Pc[(m1 * 2 + c1) * LRN + m2 * 2 + c2]; if (!QX.isZero(y)) s = QX.add(s, QX.mul(x, y)); }
    rR[(b1 * 2 + b2) * 4 + c1 * 2 + c2] = s; }
  const m1 = [], m2 = []; for (let b = 0; b < 2; b++) for (let c = 0; c < 2; c++) { m1.push(QX.add(rR[(b * 2) * 4 + c * 2], rR[(b * 2 + 1) * 4 + c * 2 + 1])); m2.push(QX.add(rR[b * 4 + c], rR[(2 + b) * 4 + 2 + c])); }
  let j2 = QX.zero;
  for (let b1 = 0; b1 < 2; b1++) for (let b2 = 0; b2 < 2; b2++) for (let c1 = 0; c1 < 2; c1++) for (let c2 = 0; c2 < 2; c2++) {
    const X = QX.sub(rR[(b1 * 2 + b2) * 4 + c1 * 2 + c2], QX.mul(m1[b1 * 2 + c1], m2[b2 * 2 + c2])); j2 = QX.add(j2, QX.mul(X, QX.conj(X))); }
  out.J2 = j2;
  if (!wantJ1) return out;
  // rho_1 rows at site 0 (a in 0..3): rho1[a][c] = sum_b Phi[a][b] conj Phi[c][b]; rho_1((x,.),(x',.)) = rho_1((0,.),(x'-x,.))
  const r1 = [], r2 = [];
  for (let a = 0; a < 4; a++) { const row = new Array(LRN); for (let c = 0; c < LRN; c++) { let s = QX.zero; for (let b = 0; b < LRN; b++) { const x = Phi[a * LRN + b], y = Pc[c * LRN + b]; if (!QX.isZero(x) && !QX.isZero(y)) s = QX.add(s, QX.mul(x, y)); } row[c] = s; } r1.push(row); }
  for (let b = 0; b < 4; b++) { const row = new Array(LRN); for (let d = 0; d < LRN; d++) { let s = QX.zero; for (let a = 0; a < LRN; a++) { const x = Phi[a * LRN + b], y = Pc[a * LRN + d]; if (!QX.isZero(x) && !QX.isZero(y)) s = QX.add(s, QX.mul(x, y)); } row[d] = s; } r2.push(row); }
  log(`[${el()}]   marginal rows at site 0 formed`);
  const circ = (rows) => (i, c) => { const [x, s, b] = lDec(i), [y, t, e] = lDec(c); const u = sx(x), v = sx(y); return rows[s * 2 + b][li(sOf([v[0] - u[0], v[1] - u[1], v[2] - u[2]]), t, e)]; };
  const R1 = circ(r1), R2 = circ(r2);
  // the circulant reading checked where it is free to check: rho_1 at rows of site 1 formed directly for one row
  { let bad = 0; for (const i of [li(1, 0, 0), li(13, 1, 1)]) for (let c = 0; c < LRN; c++) { let s = QX.zero; for (let b = 0; b < LRN; b++) s = QX.add(s, QX.mul(Phi[i * LRN + b], Pc[c * LRN + b])); if (!QX.isZero(QX.sub(s, R1(i, c)))) bad++; }
    for (const i of [li(5, 1, 0), li(26, 0, 1)]) for (let d = 0; d < LRN; d++) { let s = QX.zero; for (let a = 0; a < LRN; a++) s = QX.add(s, QX.mul(Phi[a * LRN + i], Pc[a * LRN + d])); if (!QX.isZero(QX.sub(s, R2(i, d)))) bad++; }
    log(`[${el()}]   circulant marginals: 4 rows formed directly (rho_1 rows at sites 1, 13; rho_2 rows at sites 5, 26), entries differing: ${bad}`); if (bad) { log('circulant reading fails: stop'); process.exit(1); } }
  let t1 = QX.zero, t2 = QX.zero;
  for (let a = 0; a < 4; a++) for (let c = 0; c < LRN; c++) { t1 = QX.add(t1, QX.mul(R1(a, c), R1(c, a))); t2 = QX.add(t2, QX.mul(R2(a, c), R2(c, a))); }
  t1 = QX.mul(t1, QX.fromInt(27)); t2 = QX.mul(t2, QX.fromInt(27));
  // C = <Phi| rho_1 (x) rho_2 |Phi> = 27 sum_{a, b at site 0} conj Phi(a,b) Y(a,b), Y = rho_1 Psi rho_2^T
  const Wm = new Array(LRN * 4); // W[c][b] = sum_d rho_2(b,d) Phi(c,d), b at site 0
  for (let c = 0; c < LRN; c++) for (let b = 0; b < 4; b++) { let s = QX.zero; for (let d = 0; d < LRN; d++) { const x = Phi[c * LRN + d]; if (!QX.isZero(x)) s = QX.add(s, QX.mul(R2(b, d), x)); } Wm[c * 4 + b] = s; }
  let C = QX.zero;
  for (let a = 0; a < LRN; a++) for (let b = 0; b < 4; b++) { let y = QX.zero; for (let c = 0; c < LRN; c++) y = QX.add(y, QX.mul(R1(a, c), Wm[c * 4 + b])); const z = Pc[a * LRN + b]; if (!QX.isZero(z)) C = QX.add(C, QX.mul(z, y)); }
  C = QX.mul(C, QX.fromInt(27));
  out.J1 = QX.add(QX.sub(QX.mul(nrm, nrm), QX.mul(QX.fromInt(2), C)), QX.mul(t1, t2));
  out.parts = { C, t1, t2 };
  return out;
}

const rowsOut = []; let allOk = true;
for (const ii of [...new Set([W1, W2])]) {
  const inp = PAIR_INPUTS[ii];
  log(`[${el()}] input ${ii} (${JSON.stringify(inp)}): exact beat on the slice x2 = 0`);
  const { Phi, nops } = exactBeat(inp);
  let maxBits = 0; for (const x of Phi) maxBits = Math.max(maxBits, x.d.toString(2).length);
  log(`[${el()}]   ${nops} operators applied; largest denominator of an amplitude ${maxBits} bits`);
  const cs = checkState(Phi, inp);
  log(`[${el()}]   exact state vs the instrument's whole-space residue passes (zeta -> g, both primes): ${cs.same} of ${cs.n} amplitudes agree`);
  if (cs.same !== cs.n) { allOk = false; log('state differs: stop'); break; }
  const J = exactJ(Phi, ii === W1);
  log(`[${el()}]   <Phi|Phi> = 1 exactly: ${QX.isZero(QX.sub(J.nrm, QX.one)) ? 'yes' : 'NO'}`); if (!QX.isZero(QX.sub(J.nrm, QX.one))) allOk = false;
  for (const Jn of ['J1', 'J2']) { if (!J[Jn]) continue; const x = J[Jn]; const name = `pair,${ii},RULE,${Jn}`; const c = CERT.get(name);
    const real = QX.isZero(QX.sub(x, QX.conj(x)));
    const res = [0, 1].map(q => qResidue(x, ROOTS[q].p, ROOTS[q].g)); const resOk = res[0] === c.r[0] && res[1] === c.r[1];
    const v = qValue(x); const s21 = fmtRat(v.re, v.d * SC, 21); const diff = Math.abs(Number(s21) - c.d); const dOk = diff <= EPS_P;
    const witness = (Jn === 'J1' && ii === W1) || (Jn === 'J2' && ii === W2);
    log(`[${el()}]   ${name}${witness ? ' (WITNESS)' : ''}: exact ${s21}; instrument double ${c.d.toExponential(17)}; |exact - double| ${diff.toExponential(3)} (eps_P ${EPS_P.toExponential(3)}): ${dOk ? 'within' : 'OUTSIDE'}; residues at g ${res.join(', ')} vs cert ${c.r.join(', ')}: ${resOk ? 'equal' : 'DIFFER'}; exact value real: ${real ? 'yes' : 'NO'}; denominator ${x.d.toString(2).length} bits`);
    if (!(dOk && resOk && real)) allOk = false;
    rowsOut.push([name, witness ? 'witness' : 'also', s21, c.d.toExponential(17), res.join(' '), qString(x)]); }
}
fs.writeFileSync(path.join(HERE, 'exact_witness.csv'), 'row,role,exact_value_21_digits,instrument_double,exact_residues_at_g_p1_p2,exact_in_Q(zeta_120): 32 coefficients over zeta^0..zeta^31 / denominator\n' + rowsOut.map(r => r.join(',')).join('\n') + '\n');
log(`[${el()}] exact recomputation at the PAIR-JOINT witnesses: ${allOk ? 'every check holds' : 'A CHECK FAILED'}`);
process.exit(allOk ? 0 : 1);
