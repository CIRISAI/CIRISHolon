// A9b-2 ENCOUNTER-2: the primary instrument (conformance/unify/A9B_ENCOUNTER2_STAKE.md, frozen at 5d22fcac). Written from
// the stake's sections 2, 5, 6, 7 and 8. The rings (F_p at two primes, binary64, Q(zeta_120)) and the sums are
// A9b-1's, from conformance/unify/a9b_encounter/encounter1.mjs.
//
// What it computes: three walkers, each with its own kept reader bit, on the box Z_3^3, through the fifteen hops of
// OrderBlind.subs, on relative places r1 = x1 - x3, r2 = x2 - x3 (729 places x 64 spins and bits = 46,656 amplitudes),
// at one total box momentum K. Twenty inputs, eleven maps, the plant maps. Five passes: doubles (N1-N4) and residues at
// two primes, each at zeta -> g and at zeta -> g^-1 (the conjugate).
//   Phi(x1, x2, x3) = 27^(-1/2) zeta_3^(K . x3) phi(r1, r2); phi has norm one.
// Usage: node encounter2.mjs --all [--reverse] [--sector 1] [--out <dir>]
//   --reverse  : inputs and maps in reversed order, every pairwise sum right to left (run 2).
//   --sector 1 : the second sector of the stake's section 9, total momentum (1,0,0).
// Writes <dir>/rows.csv (the sheet's 940 rows, %.17e), <dir>/cert.csv (each row: double, residue at p1, at p2),
// <dir>/controls.csv, the gate logs <dir>/g4.txt g6.txt g7.txt g8.txt g9.txt, and <dir>/gates.txt (one line a gate).
// The log prints gate outcomes, controls and counts. It prints no value that a rule reads.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { U, EPS3, EPSP, EPSTIE, WALKERS, PAIRS, INPUTS, RULES, controls, CONTROL_NAMES, members, pairEqual, rule, verdict, emptyIsRed, parseCert, cls } from './rules.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ARGS = process.argv.slice(2);
const REVERSE = ARGS.includes('--reverse');
const SECTOR = ARGS.includes('--sector') ? Number(ARGS[ARGS.indexOf('--sector') + 1]) : 0;
const OUT = ARGS.includes('--out') ? ARGS[ARGS.indexOf('--out') + 1] : path.join(HERE, (SECTOR ? 'sector1_' : '') + (REVERSE ? 'run2' : 'run1'));
if (!ARGS.includes('--all') || ![0, 1].includes(SECTOR)) { console.error('usage: node encounter2.mjs --all [--reverse] [--sector 1] [--out dir]'); process.exit(2); }
fs.mkdirSync(OUT, { recursive: true });
const T0 = Date.now(), LOG = [];
const log = (s) => { LOG.push(s); console.log(s); };
const el = () => ((Date.now() - T0) / 1000).toFixed(1) + ' s';
// x_(m+1) = (1103515245 x_m + 12345) mod 2^31 in whole numbers (the product leaves a double's 53 bits), from x_1 on
function lcg(x0) { let x = BigInt(x0); return () => { x = (1103515245n * x + 12345n) % 2147483648n; return Number(x); }; }

// ================================================================ rings (A9b-1's) =====================================
function isPrime(n) { if (n < 2) return false; for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return true; }
function factors(n) { const f = []; for (let d = 2; d * d <= n; d++) { if (n % d === 0) { f.push(d); while (n % d === 0) n /= d; } } if (n > 1) f.push(n); return f; }
function powmod(b, e, p) { let r = 1n, B = BigInt(b) % BigInt(p), E = BigInt(e); const P = BigInt(p); while (E > 0n) { if (E & 1n) r = r * B % P; B = B * B % P; E >>= 1n; } return Number(r); }
const PRIMES = [];
for (let n = 2 ** 25 + 1; PRIMES.length < 2; n++) if (n % 120 === 1 && isPrime(n)) PRIMES.push(n);
const ROOTS = PRIMES.map((p) => { const fs_ = factors(p - 1); let h = 2; while (fs_.some((q) => powmod(h, (p - 1) / q, p) === 1)) h++; return { p, h, g: powmod(h, (p - 1) / 120, p) }; });

function fpRing(p, g, e) { // zeta -> z = g^e; elements are numbers in [0, p)
  const z = e === 1 ? g : powmod(g, p - 2, p);
  const mul = (a, b) => (a * b) % p, add = (a, b) => (a + b) % p, sub = (a, b) => (a - b + p) % p, neg = (a) => (p - a) % p;
  const pw = (n) => powmod(z, ((n % 120) + 120) % 120, p), inv = (a) => powmod(a, p - 2, p);
  const i = pw(30), half = inv(2), sqrt3 = add(pw(10), pw(-10)), sqrt2 = add(pw(15), pw(-15));
  const R = { kind: 'fp', p, e, z, zero: 0, one: 1, mul, add, sub, neg, i, half, isqrt3: mul(sqrt3, inv(3)), isqrt2: mul(sqrt2, half), inv27: inv(27),
    z3: (m) => pw(40 * (((m % 3) + 3) % 3)), cos: (j) => (j === 0 ? 1 : mul(add(pw(j), pw(-j)), half)), sin: (j) => (j === 0 ? 0 : mul(sub(pw(j), pw(-j)), inv(mul(2, i)))) };
  R.checks = { i2: mul(i, i) === p - 1, s3: mul(sqrt3, sqrt3) === 3, s2: mul(sqrt2, sqrt2) === 2, z3: mul(R.z3(1), mul(R.z3(1), R.z3(1))) === 1 && R.z3(1) !== 1,
    cs: [1, 2].every((j) => add(mul(R.cos(j), R.cos(j)), mul(R.sin(j), R.sin(j))) === 1), z120: pw(60) === p - 1, i27: mul(R.inv27, 27) === 1 };
  return R;
}
const S3 = Math.sqrt(3);
// N4: zeta_3 from the integer m; cos, sin called at pi/60 and 0. j = 2 is reached by two plants (P-TIE, P-SET2) alone.
const f64Ring = (cosUp = 0) => ({
  kind: 'f64', zero: { re: 0, im: 0 }, one: { re: 1, im: 0 },
  mul: (a, b) => ({ re: a.re * b.re - a.im * b.im, im: a.re * b.im + a.im * b.re }),
  add: (a, b) => ({ re: a.re + b.re, im: a.im + b.im }), sub: (a, b) => ({ re: a.re - b.re, im: a.im - b.im }), neg: (a) => ({ re: -a.re, im: -a.im }),
  i: { re: 0, im: 1 }, half: { re: 0.5, im: 0 }, isqrt3: { re: 1 / S3, im: 0 }, isqrt2: { re: 1 / Math.sqrt(2), im: 0 }, inv27: { re: 1 / 27, im: 0 },
  z3: (m) => { m = ((m % 3) + 3) % 3; return m === 0 ? { re: 1, im: 0 } : m === 1 ? { re: -0.5, im: S3 / 2 } : { re: -0.5, im: -S3 / 2 }; },
  cos: (j) => { if (![0, 1, 2].includes(j)) throw new Error('N4'); return { re: j === 0 ? 1 : Math.cos(j * (Math.PI / 60)) + cosUp, im: 0 }; },
  sin: (j) => { if (![0, 1, 2].includes(j)) throw new Error('N4'); return { re: j === 0 ? 0 : Math.sin(j * (Math.PI / 60)), im: 0 }; },
});
const F64 = f64Ring();

// Q(zeta_120): { c: BigInt[32], d: BigInt }, value (sum c_j zeta^j) / d, reduced mod Phi_120.
function polyDiv(a, b) { a = a.slice(); const q = new Array(Math.max(0, a.length - b.length + 1)).fill(0n); for (let k = a.length - b.length; k >= 0; k--) { const c = a[k + b.length - 1]; q[k] = c; for (let j = 0; j < b.length; j++) a[k + j] -= c * b[j]; } return q; }
function cyclo(n) { let a = new Array(n + 1).fill(0n); a[0] = -1n; a[n] = 1n; for (let d = 1; d < n; d++) if (n % d === 0) a = polyDiv(a, cyclo(d)); return a; }
const PHI = cyclo(120), DEG = PHI.length - 1, POW = [];
{ let cur = new Array(DEG).fill(0n); cur[0] = 1n; for (let n = 0; n < 240; n++) { POW.push(cur.slice()); const nx = new Array(DEG).fill(0n), top = cur[DEG - 1]; for (let j = DEG - 1; j > 0; j--) nx[j] = cur[j - 1]; for (let j = 0; j < DEG; j++) nx[j] -= top * PHI[j]; cur = nx; } }
const bgcd = (a, b) => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) [a, b] = [b, a % b]; return a; };
function qnorm(x) { let g = x.d; for (const c of x.c) { if (g === 1n) break; g = bgcd(g, c); } if (x.d < 0n) g = -g; return g !== 1n && g !== 0n ? { c: x.c.map((c) => c / g), d: x.d / g } : x; }
function qmono(n, coef = 1n, d = 1n) { n = ((n % 120) + 120) % 120; return qnorm({ c: POW[n].map((c) => c * coef), d }); }
const QX = { kind: 'q', zero: { c: new Array(DEG).fill(0n), d: 1n }, one: qmono(0),
  add: (a, b) => qnorm({ c: a.c.map((c, j) => c * b.d + b.c[j] * a.d), d: a.d * b.d }), sub: (a, b) => qnorm({ c: a.c.map((c, j) => c * b.d - b.c[j] * a.d), d: a.d * b.d }), neg: (a) => ({ c: a.c.map((c) => -c), d: a.d }),
  mul: (a, b) => { const t = new Array(2 * DEG - 1).fill(0n); for (let i = 0; i < DEG; i++) { const ai = a.c[i]; if (ai === 0n) continue; for (let j = 0; j < DEG; j++) if (b.c[j] !== 0n) t[i + j] += ai * b.c[j]; }
    const r = t.slice(0, DEG); for (let n = DEG; n < t.length; n++) if (t[n] !== 0n) for (let j = 0; j < DEG; j++) r[j] += t[n] * POW[n][j]; return qnorm({ c: r, d: a.d * b.d }); } };
QX.i = qmono(30); QX.half = qmono(0, 1n, 2n); QX.inv27 = qmono(0, 1n, 27n);
QX.isqrt3 = QX.mul(QX.add(qmono(10), qmono(-10)), qmono(0, 1n, 3n)); QX.isqrt2 = QX.mul(QX.add(qmono(15), qmono(-15)), QX.half);
QX.z3 = (m) => qmono(40 * (((m % 3) + 3) % 3)); QX.cos = (j) => (j === 0 ? QX.one : QX.mul(QX.add(qmono(j), qmono(-j)), QX.half)); QX.sin = (j) => (j === 0 ? QX.zero : QX.mul(QX.sub(qmono(j), qmono(-j)), QX.mul(QX.half, qmono(-30))));
function qResidue(x, p, g) { const P = BigInt(p), G = BigInt(g); let s = 0n, gp = 1n; for (let j = 0; j < DEG; j++) { s = (s + (((x.c[j] % P) + P) % P) * gp) % P; gp = gp * G % P; } const d = ((x.d % P) + P) % P; if (d === 0n) throw new Error('denominator not invertible'); return Number(s * BigInt(powmod(Number(d), p - 2, p)) % P); }
const SC = 10n ** 110n; // 110 decimal digits held, the stake's 100 and ten of guard
function bigAtanInv(n) { const N_ = BigInt(n); let term = SC / N_, s = term, k = 1n, sign = -1n; const N2 = N_ * N_; while (term !== 0n) { term /= N2; s += sign * (term / (2n * k + 1n)); sign = -sign; k++; } return s; }
const BPI = 16n * bigAtanInv(5) - 4n * bigAtanInv(239);
function bigCosSin(num, den) { const x = BPI * BigInt(num) / BigInt(den); let c = 0n, s = 0n, term = SC, k = 0n; while (term !== 0n) { if (k % 4n === 0n) c += term; else if (k % 4n === 1n) s += term; else if (k % 4n === 2n) c -= term; else s -= term; k++; term = term * x / SC / k; } return [c, s]; }
const ZC = []; for (let j = 0; j < DEG; j++) ZC.push(bigCosSin(j, 60));
function qValue(x) { let re = 0n, im = 0n; for (let j = 0; j < DEG; j++) { re += x.c[j] * ZC[j][0]; im += x.c[j] * ZC[j][1]; } return { re: re / x.d, im: im / x.d }; } // times SC
function dblScaled(v) { // the double v times SC, exact to one unit
  if (v === 0) return 0n; const b = new DataView(new ArrayBuffer(8)); b.setFloat64(0, v); const bits = b.getBigUint64(0); const sgn = bits >> 63n ? -1n : 1n; const ex = Number((bits >> 52n) & 2047n); let m = bits & ((1n << 52n) - 1n);
  if (ex === 0) throw new Error('subnormal entry'); m |= 1n << 52n; const e = ex - 1075; return sgn * (e >= 0 ? m * SC * (1n << BigInt(e)) : m * SC / (1n << BigInt(-e))); }

const FPR = []; for (const r of ROOTS) for (const e of [1, -1]) FPR.push(fpRing(r.p, r.g, e));
const RINGS = [F64, ...FPR]; // 0 doubles; 1, 2 prime 1 at g, g^-1; 3, 4 prime 2 at g, g^-1
const LEGS = ['f64', 'p1', 'p2'], LEG_RINGS = { f64: [0], p1: [1, 2], p2: [3, 4] };

// ================================================================ the box ==============================================
const HOPS = [[0, 1], [1, 1], [2, 2], [1, 1], [0, 1], [1, 1], [2, 1], [0, 2], [2, 1], [1, 1], [2, 1], [0, 1], [1, 2], [0, 1], [2, 1]];
const PL = 729, IN = 64, N = PL * IN;
const site = (s) => [(s / 9) | 0, ((s / 3) | 0) % 3, s % 3], sOf = (x) => (((x[0] % 3) + 3) % 3) * 9 + (((x[1] % 3) + 3) % 3) * 3 + (((x[2] % 3) + 3) % 3);
const MV = [0, 1, 2].map((a) => [0, 1, 2].map((d) => [...Array(27).keys()].map((s) => { const x = site(s); x[a] += d; return sOf(x); })));
const mv = (s, a, d) => MV[a][((d % 3) + 3) % 3][s];
const SADD = []; for (let s = 0; s < 27; s++) for (let t = 0; t < 27; t++) { const u = site(s), v = site(t); SADD.push(sOf([u[0] + v[0], u[1] + v[1], u[2] + v[2]])); }
const SNEG = [...Array(27).keys()].map((s) => { const x = site(s); return sOf([-x[0], -x[1], -x[2]]); });
const sadd = (s, t) => SADD[27 * s + t], ssub = (s, t) => SADD[27 * s + SNEG[t]];
// c = (s1 b1 s2 b2 s3 b3), six bits; walker w's spin bit SB[w], reader bit RB[w], its two bits QS[w].
const SB = [0, 5, 3, 1], RB = [0, 4, 2, 0], QS = [0, 4, 2, 0];

const E = [1, 0, 0], E2 = [2, 0, 0], Z = [0, 0, 0];
const madd = (a, b) => a.map((v, k) => (v + b[k]) % 3);
const BASE = [];
for (const k1 of [Z, E]) for (const s1 of ['+z', '-z']) for (const k2 of [Z, E]) for (const s2 of ['+z', '-z']) BASE.push([k1, s1, k2, s2, madd(k1, k2).map((v) => (3 - v) % 3), '+z']);
BASE.push([[1, 1, 2], '+x', [1, 2, 2], '+y', [1, 0, 2], '-z'], [Z, '+z', Z, '+z', Z, '-z'], [E, '+x', E, '+y', E, '-z'], [[1, 1, 1], '+z', [1, 1, 1], '+z', [1, 1, 1], '+z']);
const IN20 = BASE.map(([k1, s1, k2, s2, k3, s3]) => ({ k: [k1, k2, SECTOR ? madd(k3, E) : k3], s: [s1, s2, s3] }));
const K = madd(madd(IN20[0].k[0], IN20[0].k[1]), IN20[0].k[2]);
for (const q of IN20) if (madd(madd(q.k[0], q.k[1]), q.k[2]).join() !== K.join()) throw new Error('inputs of two total momenta');
if (K.join() !== (SECTOR ? '1,0,0' : '0,0,0')) throw new Error('total momentum');
const listText = IN20.map((q, n) => [n, q.k[0].join(''), q.s[0], q.k[1].join(''), q.s[1], q.k[2].join(''), q.s[2]].join(',')).join('\n') + '\n';
const ALIKE = []; // [input, tau]: two walkers that start with the same k and the same spinor
const ALIKE_STAKE = SECTOR ? { 12: [0, 5, 10, 15, 17, 19], 13: [2, 3], 23: [8, 12] } : { 12: [0, 5, 10, 15, 17, 19], 13: [0, 1, 10, 11, 19], 23: [0, 4, 10, 14, 19] };
IN20.forEach((q, n) => { for (const t of PAIRS) { const [i, j] = [t[0] - 1, t[1] - 1]; if (q.k[i].join() === q.k[j].join() && q.s[i] === q.s[j]) ALIKE.push([n, t]); } });
for (const t of PAIRS) if (ALIKE.filter((a) => a[1] === t).map((a) => a[0]).join() !== ALIKE_STAKE[t].join()) throw new Error('alike walkers are not the stake\'s list: ' + t);

// ================================================================ operators as rows ====================================
function sigma(R, a, s, t) { if (a === 0) return s !== t ? R.one : R.zero; if (a === 1) return s === t ? R.zero : s === 0 ? R.neg(R.i) : R.i; return s !== t ? R.zero : s === 0 ? R.one : R.neg(R.one); }
function Amat(R, line) { return [0, 1].map((s) => [0, 1].map((t) => { const v = R.mul(R.isqrt3, R.add(R.add(sigma(R, 0, s, t), sigma(R, 1, s, t)), sigma(R, 2, s, t))); return line === '-' ? R.neg(v) : v; })); }
const proj = (R, a, beta, s, t) => R.mul(R.half, R.add(s === t ? R.one : R.zero, beta === 1 ? sigma(R, a, s, t) : R.neg(sigma(R, a, s, t))));
const COND = { // where a factor acts, on relative places
  eq: { 12: (r1, r2) => r1 === r2, 13: (r1) => r1 === 0, 23: (r1, r2) => r2 === 0 },
  x: { 12: (r1, r2) => r1 === r2 && r1 !== 0, 13: (r1, r2) => r1 === 0 && r2 !== 0, 23: (r1, r2) => r2 === 0 && r1 !== 0 },
  line: { 12: (r1, r2) => { const u = site(r1), v = site(r2); return [0, 1, 2].filter((b) => u[b] !== v[b]).length <= 1; } }, // P-CROSS3
};
const two = (r1, r2) => (r1 === r2) + (r1 === 0) + (r2 === 0) === 1, all3 = (r1, r2) => r1 === 0 && r2 === 0;

// stageRows(R, key) -> a function i -> [[col, element], ...], at most four entries a row (N2). Every element is formed once
// and shared, so gate G8 can compare the legs entry by entry.
function stageRows(R, key) {
  const [t, ...a] = key.split(':');
  const mul = R.mul, mis = (j, sgn = 1) => { const v = mul(R.i, R.sin(j)); return sgn === 1 ? R.neg(v) : v; };
  const dec = (i) => [i >> 6, i & 63, ((i >> 6) / 27) | 0, (i >> 6) % 27];
  if (t === 'h') { // h:<walker>:<axis>:<weight>[:nonuni|:wrong]
    const w = +a[0], ax = +a[1], wt = +a[2], plant = a[3] || ''; const sb = SB[w], e = {};
    for (const beta of [1, -1]) { const ph = w === 3 && K[ax] !== 0 ? R.z3(-beta * wt * K[ax]) : null; e[beta] = [0, 1].map((s) => [0, 1].map((u) => { const v = proj(R, ax, beta, s, u); return ph ? mul(ph, v) : v; })); }
    return (i) => { const [, c, r1, r2] = dec(i); const s = (c >> sb) & 1, c0 = c & ~(1 << sb), out = [];
      for (const beta of [1, -1]) { const d = beta * wt; let q1 = r1, q2 = r2;
        if (w === 1) q1 = mv(r1, ax, -d); else if (w === 2) q2 = mv(r2, ax, -d); else { const g = plant === 'wrong' ? -d : d; q1 = mv(r1, ax, g); q2 = mv(r2, ax, g); }
        if (plant === 'nonuni' && beta === -1) { const x = site(r1); x[ax] = Math.min(x[ax] + 1, 2); q1 = sOf(x); }
        for (const u of [0, 1]) out.push([((q1 * 27 + q2) << 6) | c0 | (u << sb), e[beta][s][u]]); }
      return out; };
  }
  if (t === 'r') { // r:<walker>:<line>   exp(-i theta (+-A) (x) sigma_x)
    const w = +a[0], A = Amat(R, a[1]), c = R.cos(1), m = mis(1), sb = SB[w], rb = RB[w], e = A.map((r) => r.map((v) => mul(m, v)));
    return (i) => { const s = (i >> sb) & 1, j = (i ^ (1 << rb)) & ~(1 << sb); return [[i, c], [j, e[s][0]], [j | (1 << sb), e[s][1]]]; };
  }
  if (t === 'f') { // f:<pair>:<j>:<where>:<line>   exp(-i j (pi/60) (+-A) (x) (+-A))
    const ij = a[0], j = +a[1], on = COND[a[2]][ij], A = Amat(R, a[3]), c = R.cos(j), m = mis(j), si = SB[+ij[0]], sj = SB[+ij[1]], e = [];
    for (let s = 0; s < 2; s++) for (let u = 0; u < 2; u++) for (let v = 0; v < 2; v++) for (let x = 0; x < 2; x++) { const q = mul(m, mul(A[s][v], A[u][x])); e[(s << 3) | (u << 2) | (v << 1) | x] = s === v && u === x ? R.add(c, q) : q; }
    return (i) => { const [, , r1, r2] = dec(i); if (!on(r1, r2)) return [[i, R.one]]; const s = (i >> si) & 1, u = (i >> sj) & 1, b = i & ~(1 << si) & ~(1 << sj), out = [];
      for (let v = 0; v < 2; v++) for (let x = 0; x < 2; x++) out.push([b | (v << si) | (x << sj), e[(s << 3) | (u << 2) | (v << 1) | x]]); return out; };
  }
  if (t === 'g1') { const A = Amat(R, a[0]), on = a[1] === 'two' ? (r1, r2) => two(r1, r2) || all3(r1, r2) : all3, sb = SB[3]; // the set's factor, stage 1: +-A on walker 3's spin
    return (i) => { const [, , r1, r2] = dec(i); if (!on(r1, r2)) return [[i, R.one]]; const s = (i >> sb) & 1, b = i & ~(1 << sb); return [[b, A[s][0]], [b | (1 << sb), A[s][1]]]; }; }
  if (t === 'g2') { const A = Amat(R, a[0]), on = a[1] === 'two' ? (r1, r2) => two(r1, r2) || all3(r1, r2) : all3, si = SB[1], sj = SB[2], e = []; // stage 2: (+-A) (x) (+-A) on walkers 1 and 2
    for (let s = 0; s < 2; s++) for (let u = 0; u < 2; u++) for (let v = 0; v < 2; v++) for (let x = 0; x < 2; x++) e[(s << 3) | (u << 2) | (v << 1) | x] = mul(A[s][v], A[u][x]);
    return (i) => { const [, , r1, r2] = dec(i); if (!on(r1, r2)) return [[i, R.one]]; const s = (i >> si) & 1, u = (i >> sj) & 1, b = i & ~(1 << si) & ~(1 << sj), out = [];
      for (let v = 0; v < 2; v++) for (let x = 0; x < 2; x++) out.push([b | (v << si) | (x << sj), e[(s << 3) | (u << 2) | (v << 1) | x]]); return out; }; }
  if (t === 'g3') { const j = Math.abs(+a[0]), sgn = Math.sign(+a[0]), on = a[1] === 'two' ? (r1, r2) => two(r1, r2) || all3(r1, r2) : all3, c = R.cos(j), m = mis(j, sgn); // stage 3, the sum: [cos kappa, -i sin kappa] on (v, u)
    return (i) => { const [, , r1, r2] = dec(i); return on(r1, r2) ? [[i, c], [N + i, m]] : [[i, R.one]]; }; }
  if (t === 'swap12') return (i) => { const [, , r1, r2] = dec(i); if (r1 !== r2) return [[i, R.one]]; const s = (i >> 5) & 1, u = (i >> 3) & 1; return [[(i & ~0b101000) | (u << 5) | (s << 3), R.one]]; }; // P-SWAP3
  throw new Error('no operator ' + key);
}
// The set's factor g:<+-j>:<line>[:two] is three maps: g1, g2, then the sum g3 (section 6).
const stagesOf = (key) => { const [t, ...a] = key.split(':'); return t === 'g' ? [`g1:${a[1]}${a[2] ? ':' + a[2] : ''}`, `g2:${a[1]}${a[2] ? ':' + a[2] : ''}`, `g3:${a[0]}${a[2] ? ':' + a[2] : ''}`] : [key]; };

function compile(R, rows) {
  const col = new Int32Array(4 * N), fp = R.kind === 'fp'; const cf = fp ? new Float64Array(4 * N) : null, cr = fp ? null : new Float64Array(4 * N), ci = fp ? null : new Float64Array(4 * N);
  for (let i = 0; i < N; i++) { const r = rows(i); if (r.length > 4) throw new Error('row > 4 (N2)');
    for (let k = 0; k < 4; k++) { const has = k < r.length; col[4 * i + k] = has ? r[k][0] : i; if (has) { if (fp) cf[4 * i + k] = r[k][1]; else { cr[4 * i + k] = r[k][1].re; ci[4 * i + k] = r[k][1].im; } } } }
  return { col, cf, cr, ci };
}
const CACHE = new Map();
function op(ri, stage) { const k = ri + '|' + stage; let o = CACHE.get(k); if (!o) { o = compile(RINGS[ri], stageRows(RINGS[ri], stage)); CACHE.set(k, o); } return o; }

// s mod p for an integer 0 <= s < 2^53, by a floor and one correction; checked against % at start-up.
const red = (s, p, q) => { const r = s - Math.floor(s * q) * p; return r < 0 ? r + p : r >= p ? r - p : r; };
function applyStage(ri, stage, x) {
  const R = RINGS[ri], o = op(ri, stage), col = o.col, sum = stage.startsWith('g3');
  const v = sum ? x.v : x, u = sum ? x.u : null; // g3 reads the vector before the first of the three, and the result of the second
  if (R.kind === 'fp') { const c = o.cf, p = R.p, q = 1 / p, y = new Float64Array(N);
    if (sum) { for (let i = 0, k = 0; i < N; i++, k += 4) y[i] = red(c[k] * v[i] + c[k + 1] * u[i], p, q); return y; }
    for (let i = 0, k = 0; i < N; i++, k += 4) { const s = c[k] * v[col[k]] + c[k + 1] * v[col[k + 1]] + c[k + 2] * v[col[k + 2]] + c[k + 3] * v[col[k + 3]]; const r = s - Math.floor(s * q) * p; y[i] = r < 0 ? r + p : r >= p ? r - p : r; }
    return y; }
  const cr = o.cr, ci = o.ci, yr = new Float64Array(N), yi = new Float64Array(N), vr = v.re, vi = v.im;
  if (sum) { const ur = u.re, ui = u.im; for (let i = 0, k = 0; i < N; i++, k += 4) { yr[i] = cr[k] * vr[i] - ci[k] * vi[i] + (cr[k + 1] * ur[i] - ci[k + 1] * ui[i]); yi[i] = cr[k] * vi[i] + ci[k] * vr[i] + (cr[k + 1] * ui[i] + ci[k + 1] * ur[i]); } return { re: yr, im: yi }; }
  for (let i = 0, k = 0; i < N; i++, k += 4) { let sr = 0, si = 0; for (let m = k; m < k + 4; m++) { const a = cr[m], b = ci[m], j = col[m], g = vr[j], h = vi[j]; sr += a * g - b * h; si += a * h + b * g; } yr[i] = sr; yi[i] = si; }
  return { re: yr, im: yi };
}
const ODD = new Uint8Array(64); for (let c = 0; c < 64; c++) ODD[c] = ((c >> 4) ^ (c >> 2) ^ c) & 1;
function applyOp(ri, key, x) {
  if (key === 'sign') { const R = RINGS[ri]; if (R.kind === 'fp') { const p = R.p, y = new Float64Array(N); for (let i = 0; i < N; i++) y[i] = ODD[i & 63] && x[i] !== 0 ? p - x[i] : x[i]; return y; } const y = { re: new Float64Array(N), im: new Float64Array(N) }; for (let i = 0; i < N; i++) { const s = ODD[i & 63] ? -1 : 1; y.re[i] = s * x.re[i]; y.im[i] = s * x.im[i]; } return y; }
  const st = stagesOf(key); if (st.length === 1) return applyStage(ri, st[0], x);
  const u = applyStage(ri, st[1], applyStage(ri, st[0], x)); return applyStage(ri, st[2], { v: x, u });
}

// ================================================================ the maps ==============================================
const reads = (l) => ['r:1:' + l, 'r:2:' + l, 'r:3:' + l];
const F = (where, l, j = 1, order = ['12', '13', '23']) => order.map((ij) => `f:${ij}:${j}:${where}:${l}`);
const MEET = { PAIR: F('eq', '+'), SET: [...F('x', '+'), 'g:1:+'], SETM: [...F('x', '+'), 'g:-1:+'], FREE: F('eq', '+', 0), TWO12: F('eq', '+', 1, ['12']), TWO13: F('eq', '+', 1, ['13']), TWO23: F('eq', '+', 1, ['23']),
  ORDB: F('eq', '+', 1, ['23', '13', '12']), ORDC: F('eq', '+', 1, ['13', '23', '12']), REVP: F('eq', '-'), REVS: [...F('x', '-'), 'g:1:-'],
  // the plants' maps
  PSWAP3: [...F('eq', '+', 0), 'swap12'], PTWO: F('eq', '+', 1, ['12', '13']), PTIE: F('eq', '+', 2, ['12']) };
const MAPS = ['PAIR', 'SET', 'SETM', 'FREE', 'TWO12', 'TWO13', 'TWO23', 'ORDB', 'ORDC', 'REVP', 'REVS']; // the block's line `maps`
const PLANT_MAPS = ['PSWAP3', 'PTWO', 'PTIE', 'PORDER'];
function mapOps(name) { // the beat, in application order; REVP and REVS end with the bits' signs turned
  const l = name.startsWith('REV') ? '-' : '+', seq = [];
  for (const [a, w] of HOPS) { const h = [1, 2, 3].map((i) => `h:${i}:${a}:${w}`);
    if (name === 'PORDER') seq.push(h[0], h[1], 'f:23:1:eq:+', h[2], 'f:13:1:eq:+', 'f:12:1:eq:+', ...reads('+'));
    else seq.push(...h, ...MEET[name], ...reads(l)); }
  return seq;
}
const KEYS = [...new Set(MAPS.flatMap(mapOps))]; // the operators the maps use: 42 (gate G8)
function beat(ri, x, ops) { for (const k of ops) x = applyOp(ri, k, x); return x; }

const SPINOR = { '+z': (R) => [R.one, R.zero], '-z': (R) => [R.zero, R.one], '+x': (R) => [R.isqrt2, R.isqrt2], '+y': (R) => [R.isqrt2, R.mul(R.i, R.isqrt2)] };
function start(ri, q) { // phi(r1, r2) = (1/27) zeta_3^(k1.r1 + k2.r2) chi1 chi2 chi3, every bit 0
  const R = RINGS[ri], chi = q.s.map((s) => SPINOR[s](R)), fp = R.kind === 'fp', y = fp ? new Float64Array(N) : { re: new Float64Array(N), im: new Float64Array(N) };
  const dot = (k, s) => { const x = site(s); return k[0] * x[0] + k[1] * x[1] + k[2] * x[2]; };
  for (let r1 = 0; r1 < 27; r1++) for (let r2 = 0; r2 < 27; r2++) { const ph = R.mul(R.inv27, R.z3((dot(q.k[0], r1) + dot(q.k[1], r2)) % 3));
    for (let s = 0; s < 8; s++) { const v = R.mul(R.mul(ph, chi[0][s >> 2]), R.mul(chi[1][(s >> 1) & 1], chi[2][s & 1])); const i = ((r1 * 27 + r2) << 6) | ((s >> 2) << 5) | (((s >> 1) & 1) << 3) | ((s & 1) << 1); if (fp) y[i] = v; else { y.re[i] = v.re; y.im[i] = v.im; } } }
  return y;
}
// (tau Phi)(m1, m2, m3) = Phi(m_a, m_b, m_c) for the list [a, b, c], on relative places at total momentum K.
function permute(ri, x, [a, b, c]) {
  const R = RINGS[ri], fp = R.kind === 'fp', y = fp ? new Float64Array(N) : { re: new Float64Array(N), im: new Float64Array(N) };
  const sh = QS, cmap = new Int32Array(64); for (let i = 0; i < 64; i++) { const q = [0, (i >> sh[1]) & 3, (i >> sh[2]) & 3, (i >> sh[3]) & 3]; cmap[i] = (q[a] << 4) | (q[b] << 2) | q[c]; }
  for (let r1 = 0; r1 < 27; r1++) for (let r2 = 0; r2 < 27; r2++) { const at = [0, r1, r2, 0], xc = site(at[c]), m = (K[0] * xc[0] + K[1] * xc[1] + K[2] * xc[2]) % 3, from = (ssub(at[a], at[c]) * 27 + ssub(at[b], at[c])) << 6, to = (r1 * 27 + r2) << 6, ph = R.z3(m);
    for (let i = 0; i < 64; i++) { const s = from | cmap[i]; if (fp) y[to | i] = m === 0 ? x[s] : (ph * x[s]) % R.p; else if (m === 0) { y.re[to | i] = x.re[s]; y.im[to | i] = x.im[s]; } else { y.re[to | i] = ph.re * x.re[s] - ph.im * x.im[s]; y.im[to | i] = ph.re * x.im[s] + ph.im * x.re[s]; } } }
  return y;
}
const TAU = { 12: [2, 1, 3], 13: [3, 2, 1], 23: [1, 3, 2], 123: [2, 3, 1] };

// ================================================================ sums, and the quantities, one code for the three legs ==
// A state of a leg: doubles { re, im }; residues { g, c }, the values at zeta -> g and the conjugates (the pass at g^-1).
function psum(a, lo, hi) { // N1: recursive halving, a leaf of at most four terms in order (right to left under --reverse)
  const n = hi - lo; if (n <= 4) { let s = 0; if (!REVERSE) for (let k = lo; k < hi; k++) s += a[k]; else for (let k = hi - 1; k >= lo; k--) s += a[k]; return s; }
  const mid = lo + (n >> 1); return REVERSE ? psum(a, mid, hi) + psum(a, lo, mid) : psum(a, lo, mid) + psum(a, mid, hi);
}
const legP = { p1: PRIMES[0], p2: PRIMES[1] };
function dotp(a, b, p, q) { let s = 0; const n = a.length; let k = 0; for (; k + 3 < n; k += 4) s = red(s + a[k] * b[k] + a[k + 1] * b[k + 1] + a[k + 2] * b[k + 2] + a[k + 3] * b[k + 3], p, q); for (; k < n; k++) s = red(s + a[k] * b[k], p, q); return s; }
const WR = new Float64Array(N), WI = new Float64Array(N);
function ip(leg, X, Y) { // <X|Y>
  if (leg === 'f64') { for (let k = 0; k < N; k++) { WR[k] = X.re[k] * Y.re[k] + X.im[k] * Y.im[k]; WI[k] = X.re[k] * Y.im[k] - X.im[k] * Y.re[k]; } return { re: psum(WR, 0, N), im: psum(WI, 0, N) }; }
  const p = legP[leg], q = 1 / p; return { g: dotp(X.c, Y.g, p, q), c: dotp(X.g, Y.c, p, q) };
}
const num = { // real scalars of a leg
  f64: { sub: (a, b) => a - b, add: (a, b) => a + b, mul: (a, b) => a * b, int: (n) => n, inv27: (a) => a / 27, abs2: (z) => z.re * z.re + z.im * z.im },
};
for (const leg of ['p1', 'p2']) { const p = legP[leg], i27 = powmod(27, p - 2, p); num[leg] = { sub: (a, b) => (a - b + p) % p, add: (a, b) => (a + b) % p, mul: (a, b) => (a * b) % p, int: (n) => ((n % p) + p) % p, inv27: (a) => (a * i27) % p, abs2: (z) => (z.g * z.c) % p }; }
function Dq(leg, X, Y) { const o = num[leg], a = o.abs2(ip(leg, X, X)), b = o.abs2(ip(leg, Y, Y)), c = o.abs2(ip(leg, X, Y)); return o.sub(o.add(a, b), o.mul(o.int(2), c)); }

// C_w^{XY}(d; q, q') = sum of X(.. q ..) conj Y(shifted by d .. q' ..): walker w's 108 x 108 matrix M_XY up to one phase
// a d and the factor 1/27. Walker 1: r1 -> r1 + d; walker 2: r2 -> r2 + d; walker 3: both.
const PSH = [null, 1, 2, 3].map((w) => w && [...Array(27).keys()].map((d) => { const m = new Int32Array(PL); for (let r1 = 0; r1 < 27; r1++) for (let r2 = 0; r2 < 27; r2++) m[r1 * 27 + r2] = (w === 2 ? r1 : sadd(r1, d)) * 27 + (w === 1 ? r2 : sadd(r2, d)); return m; }));
const OFF = [null, 1, 2, 3].map((w) => w && Int32Array.from([...Array(64).keys()].filter((c) => ((c >> QS[w]) & 3) === 0)));
const BR = new Float64Array(PL * 16), BI = new Float64Array(PL * 16);
function corr(leg, w, X, Y) {
  const st = 1 << QS[w], off = OFF[w], n = 27 * 16;
  if (leg === 'f64') { const re = new Float64Array(n), im = new Float64Array(n), xr = X.re, xi = X.im, yr = Y.re, yi = Y.im;
    for (let d = 0; d < 27; d++) { const m = PSH[w][d]; for (let q = 0; q < 4; q++) for (let r = 0; r < 4; r++) { let k = 0;
      for (let pl = 0; pl < PL; pl++) { const a0 = (pl << 6) + q * st, b0 = (m[pl] << 6) + r * st; for (let o = 0; o < 16; o++, k++) { const a = a0 + off[o], b = b0 + off[o]; BR[k] = xr[a] * yr[b] + xi[a] * yi[b]; BI[k] = xi[a] * yr[b] - xr[a] * yi[b]; } }
      re[(d << 4) | (q << 2) | r] = psum(BR, 0, k); im[(d << 4) | (q << 2) | r] = psum(BI, 0, k); } }
    return { re, im }; }
  const p = legP[leg], iq = 1 / p; const half = (x, y) => { const out = new Float64Array(n);
    for (let d = 0; d < 27; d++) { const m = PSH[w][d]; for (let q = 0; q < 4; q++) for (let r = 0; r < 4; r++) { let s = 0;
      for (let pl = 0; pl < PL; pl++) { const a0 = (pl << 6) + q * st, b0 = (m[pl] << 6) + r * st;
        for (let o = 0; o < 16; o += 4) { const t = s + x[a0 + off[o]] * y[b0 + off[o]] + x[a0 + off[o + 1]] * y[b0 + off[o + 1]] + x[a0 + off[o + 2]] * y[b0 + off[o + 2]] + x[a0 + off[o + 3]] * y[b0 + off[o + 3]]; const z = t - Math.floor(t * iq) * p; s = z < 0 ? z + p : z >= p ? z - p : z; } }
      out[(d << 4) | (q << 2) | r] = s; } }
    return out; };
  return { g: half(X.g, Y.c), c: half(X.c, Y.g) };
}
function hs2(leg, M) { // sum |M_ab|^2
  if (leg === 'f64') { const n = M.re.length, a = new Float64Array(n); for (let k = 0; k < n; k++) a[k] = M.re[k] * M.re[k] + M.im[k] * M.im[k]; return psum(a, 0, n); }
  const p = legP[leg]; return dotp(M.g, M.c, p, 1 / p);
}
function msub(leg, A, B) { const d = (a, b, p) => { const o = new Float64Array(a.length); for (let k = 0; k < o.length; k++) o[k] = p ? (a[k] - b[k] + p) % p : a[k] - b[k]; return o; }; const p = legP[leg]; return leg === 'f64' ? { re: d(A.re, B.re), im: d(A.im, B.im) } : { g: d(A.g, B.g, p), c: d(A.c, B.c, p) }; }
// The reader bits' record: rho_R (8 x 8), index b = (b1 b2 b3); the marginals keep the bits named.
const BITC = [...Array(8).keys()].map((b) => ((b >> 2) << 4) | (((b >> 1) & 1) << 2) | (b & 1)), SPINC = [...Array(8).keys()].map((s) => ((s >> 2) << 5) | (((s >> 1) & 1) << 3) | ((s & 1) << 1));
function rhoR(leg, X) {
  const n = PL * 8, take = (x, b) => { const o = new Float64Array(n); let k = 0; for (let pl = 0; pl < PL; pl++) for (let s = 0; s < 8; s++) o[k++] = x[(pl << 6) | SPINC[s] | BITC[b]]; return o; };
  if (leg === 'f64') { const r = [], i = []; for (let b = 0; b < 8; b++) { r.push(take(X.re, b)); i.push(take(X.im, b)); } const re = new Float64Array(64), im = new Float64Array(64), a = new Float64Array(n), c = new Float64Array(n);
    for (let b = 0; b < 8; b++) for (let d = 0; d < 8; d++) { for (let k = 0; k < n; k++) { a[k] = r[b][k] * r[d][k] + i[b][k] * i[d][k]; c[k] = i[b][k] * r[d][k] - r[b][k] * i[d][k]; } re[8 * b + d] = psum(a, 0, n); im[8 * b + d] = psum(c, 0, n); }
    return { re, im }; }
  const p = legP[leg], q = 1 / p, G = [], C = []; for (let b = 0; b < 8; b++) { G.push(take(X.g, b)); C.push(take(X.c, b)); } const g = new Float64Array(64), c = new Float64Array(64);
  for (let b = 0; b < 8; b++) for (let d = 0; d < 8; d++) { g[8 * b + d] = dotp(G[b], C[d], p, q); c[8 * b + d] = dotp(C[b], G[d], p, q); }
  return { g, c };
}
const fields = (leg) => (leg === 'f64' ? ['re', 'im'] : ['g', 'c']);
function trace1(leg, M, bits, cut) { // trace out bit `cut` (position from the left, 0-based) of a matrix on `bits` bits
  const n = 1 << bits, h = n >> 1, sh = bits - 1 - cut, p = legP[leg], out = {}; const ins = (v, b) => ((v >> sh) << (sh + 1)) | (b << sh) | (v & ((1 << sh) - 1));
  for (const f of fields(leg)) { const o = new Float64Array(h * h); for (let a = 0; a < h; a++) for (let b = 0; b < h; b++) { const s = M[f][ins(a, 0) * n + ins(b, 0)] + M[f][ins(a, 1) * n + ins(b, 1)]; o[a * h + b] = p ? s % p : s; } out[f] = o; }
  return out;
}
function cmul(leg, A, i, B, j) { if (leg === 'f64') return [A.re[i] * B.re[j] - A.im[i] * B.im[j], A.re[i] * B.im[j] + A.im[i] * B.re[j]]; const p = legP[leg]; return [(A.g[i] * B.g[j]) % p, (A.c[i] * B.c[j]) % p]; }
function pairBits(leg, A, B) { // A (x) B on two bits, both 2 x 2
  const [f, h] = fields(leg), o = { [f]: new Float64Array(16), [h]: new Float64Array(16) }; for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) { const [u, v] = cmul(leg, A, (a >> 1) * 2 + (b >> 1), B, (a & 1) * 2 + (b & 1)); o[f][4 * a + b] = u; o[h][4 * a + b] = v; } return o; }
function cutProduct(leg, M2, M1, k) { // rho_RiRj (x) rho_Rk with each factor on its own bits, k the bit cut off (1, 2, 3)
  const [f, h] = fields(leg), o = { [f]: new Float64Array(64), [h]: new Float64Array(64) }, sh = 3 - k, rest = (b) => ((b >> (sh + 1)) << sh) | (b & ((1 << sh) - 1));
  for (let a = 0; a < 8; a++) for (let b = 0; b < 8; b++) { const [u, v] = cmul(leg, M2, rest(a) * 4 + rest(b), M1, ((a >> sh) & 1) * 2 + ((b >> sh) & 1)); o[f][8 * a + b] = u; o[h][8 * a + b] = v; } return o; }
function record(leg, X) { // the bits' state with its marginals
  const R = rhoR(leg, X), two_ = { 23: trace1(leg, R, 3, 0), 13: trace1(leg, R, 3, 1), 12: trace1(leg, R, 3, 2) }; return { R, two: two_, one: { 1: trace1(leg, two_[12], 2, 1), 2: trace1(leg, two_[12], 2, 0), 3: trace1(leg, two_[23], 2, 0) } }; }
const REST = { 1: '23', 2: '13', 3: '12' };
function Kq(leg, r) { return hs2(leg, msub(leg, r.R, cutProduct(leg, pairBits(leg, r.one[1], r.one[2]), r.one[3], 3))); }
function Bq(leg, r, k) { return hs2(leg, msub(leg, r.R, cutProduct(leg, r.two[REST[k]], r.one[k], k))); }
function J2q(leg, r) { return hs2(leg, msub(leg, r.two[12], pairBits(leg, r.one[1], r.one[2]))); }

// A state with what is formed from it once.
class St { constructor(leg, v) { this.leg = leg; this.v = v; this.C = {}; this.pure = {}; this.rec = null; }
  c(w) { return this.C[w] || (this.C[w] = corr(this.leg, w, this.v, this.v)); }
  h(w) { return this.pure[w] ?? (this.pure[w] = num[this.leg].inv27(hs2(this.leg, this.c(w)))); } // HS2(rho_w)
  r() { return this.rec || (this.rec = record(this.leg, this.v)); } }
const third = (ij) => 6 - ij[0] - ij[1];
function Wq(s, i) { const o = num[s.leg]; return o.sub(o.int(1), s.h(i)); }
function Sq(X, Y, i) { const o = num[X.leg]; return o.inv27(hs2(X.leg, msub(X.leg, X.c(i), Y.c(i)))); }
function Pq(X, Y, ij) { const o = num[X.leg], k = third(ij); return o.sub(o.add(X.h(k), Y.h(k)), o.mul(o.int(2), o.inv27(hs2(X.leg, corr(X.leg, k, X.v, Y.v))))); }

// The rows of a pair of maps at one input, under the names the rules read; the record's rows are the block's for (PAIR, SET).
function pairRows(put, n, x, y, X, Y, rec) {
  put(`D,${n},${x},${y}`, Dq(X.leg, X.v, Y.v));
  for (const i of WALKERS) put(`S,${n},${x},${y},${i}`, Sq(X, Y, i));
  for (const ij of PAIRS) put(`P,${n},${x},${y},${ij}`, Pq(X, Y, ij));
  if (!rec) return; const a = X.r(), b = Y.r(), leg = X.leg;
  for (const i of WALKERS) put(`R1,${n},${i}`, hs2(leg, msub(leg, a.one[i], b.one[i])));
  for (const ij of PAIRS) put(`R2,${n},${ij}`, hs2(leg, msub(leg, a.two[ij], b.two[ij])));
  put(`R3,${n}`, hs2(leg, msub(leg, a.R, b.R)));
}
function recordRows(put, n, x, X) { const r = X.r(); put(`K,${n},${x}`, Kq(X.leg, r)); for (const k of WALKERS) put(`B,${n},${x},${k}`, Bq(X.leg, r, k)); }

// ================================================================ the certificate =======================================
const store = () => { const m = new Map(); return { m, put: (leg) => (name, v) => { let q = m.get(name); if (!q) m.set(name, (q = {})); const f = leg === 'f64' ? 'd' : leg === 'p1' ? 'r1' : 'r2'; if (f in q) throw new Error('row twice: ' + name); q[f] = v; }, get: (name) => m.get(name) }; };
const legState = (leg, f) => { const v = LEG_RINGS[leg].map(f); return leg === 'f64' ? v[0] : { g: v[0], c: v[1] }; };
const OPS = Object.fromEntries([...MAPS, ...PLANT_MAPS].map((m) => [m, mapOps(m)]));

const sha = (f) => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const header = [
  `A9b-2 ENCOUNTER-2 primary instrument encounter2.mjs sha256 ${sha(fileURLToPath(import.meta.url))}; rules.mjs sha256 ${sha(path.join(HERE, 'rules.mjs'))}`,
  `node ${process.version} ${process.platform} ${process.arch}; order ${REVERSE ? 'REVERSED (run 2)' : 'staked (run 1)'}; total momentum (${K.join(',')})${SECTOR ? ' (the second sector)' : ''}`,
  ...ROOTS.map((r, k) => `prime ${k + 1}: p = ${r.p}, least primitive root h = ${r.h}, g = h^((p-1)/120) = ${r.g}`),
  'ring checks (i^2, sqrt3^2, sqrt2^2, zeta3^3, cos^2 + sin^2, zeta^60, 1/27): ' + FPR.map((R) => `p${R.p} e${R.e}: ${Object.values(R.checks).every(Boolean) ? 'ok' : 'FAIL ' + JSON.stringify(R.checks)}`).join('; '),
  `eps_3 = ${EPS3.toExponential(5)}, eps_P = ${EPSP.toExponential(5)}, the ties' bar = ${EPSTIE.toExponential(5)}`,
];
header.forEach(log);
if (!FPR.every((R) => Object.values(R.checks).every(Boolean))) { log('RING CHECK FAILED'); process.exit(1); }
{ let bad = 0; const next = lcg(20270101), rnd = () => next() / 2147483648; for (const p of PRIMES) for (let k = 0; k < 200000; k++) { const s = Math.floor(rnd() * 4 * p * p) + Math.floor(rnd() * p); if (red(s, p, 1 / p) !== s % p) bad++; for (const t of [Math.floor(rnd() * 4 * p) * p - 1, Math.floor(rnd() * 4 * p) * p]) if (t >= 0 && red(t, p, 1 / p) !== t % p) bad++; } log(`reduction by floor against the exact remainder: ${bad} differing`); if (bad) process.exit(1); }
if (KEYS.length !== 42) throw new Error('operators ' + KEYS.length);
if (process.version !== 'v22.24.0') log(`NOTE: the stake names Node v22.24.0; this is ${process.version}`);

const cert = store(), plant = store();
const order = (a) => (REVERSE ? a.slice().reverse() : a);
for (const n of order(INPUTS)) {
  for (const leg of LEGS) {
    const x0 = legState(leg, (ri) => start(ri, IN20[n])), s = {};
    for (const m of order([...MAPS, ...PLANT_MAPS])) { const body = OPS[m]; s[m] = new St(leg, legState(leg, (ri) => beat(ri, leg === 'f64' ? x0 : ri % 2 === 1 ? x0.g : x0.c, body))); }
    const turn = (st) => new St(leg, legState(leg, (ri) => applyOp(ri, 'sign', leg === 'f64' ? st.v : ri % 2 === 1 ? st.v.g : st.v.c)));
    const REVP = turn(s.REVP), REVS = turn(s.REVS), put = cert.put(leg), pp = plant.put(leg);
    pairRows(put, n, 'PAIR', 'SET', s.PAIR, s.SET, true); pairRows(put, n, 'SET', 'SETM', s.SET, s.SETM, false);
    recordRows(put, n, 'PAIR', s.PAIR); recordRows(put, n, 'SET', s.SET);
    for (const i of WALKERS) put(`W,${n},FREE,${i}`, Wq(s.FREE, i)); put(`K,${n},FREE`, Kq(leg, s.FREE.r()));
    put(`W,${n},TWO12,3`, Wq(s.TWO12, 3)); put(`W,${n},TWO13,2`, Wq(s.TWO13, 2)); put(`W,${n},TWO23,1`, Wq(s.TWO23, 1)); put(`J2,${n},TWO12`, J2q(leg, s.TWO12.r()));
    put(`D,${n},PAIR,ORDB`, Dq(leg, s.PAIR.v, s.ORDB.v)); put(`D,${n},PAIR,ORDC`, Dq(leg, s.PAIR.v, s.ORDC.v)); put(`D,${n},PAIR,REVP`, Dq(leg, s.PAIR.v, REVP.v)); put(`D,${n},SETM,REVS`, Dq(leg, s.SETM.v, REVS.v));
    for (const X of ['PAIR', 'SET']) for (const t of PAIRS) put(`T,${n},${X},${t}`, Dq(leg, s[X].v, legState(leg, (ri) => permute(ri, leg === 'f64' ? s[X].v : ri % 2 === 1 ? s[X].v.g : s[X].v.c, TAU[t]))));
    // the plants of G6, under the names of the rows they stand in for, and P-PAIREQ of G9
    for (const i of WALKERS) pp(`PSWAP3|W,${n},FREE,${i}`, Wq(s.PSWAP3, i)); pp(`PSWAP3|K,${n},FREE`, Kq(leg, s.PSWAP3.r()));
    pp(`PTWO|W,${n},TWO12,3`, Wq(s.PTWO, 3)); pp(`PTIE|J2,${n},TWO12`, J2q(leg, s.PTIE.r())); pp(`PORDER|D,${n},PAIR,ORDB`, Dq(leg, s.PAIR.v, s.PORDER.v));
    pp(`PREV|D,${n},PAIR,REVP`, Dq(leg, s.PAIR.v, s.REVP.v)); pp(`PREVS|D,${n},SETM,REVS`, Dq(leg, s.SETM.v, s.REVS.v));
    for (const ij of PAIRS) pp(`PPAIREQ|P,${n},PAIR,SET,${ij}`, Pq(s.PAIR, s.TWO12, ij));
  }
  log(`[${el()}] input ${n}: eleven maps, four plant maps, five passes`);
}

// ================================================================ the gates =============================================
const GATES = {}; const gate = (name, v, lines, note = '') => { GATES[name] = v.green; lines.push(`${name} ${v.green ? 'GREEN' : 'RED'}: ${v.good} of ${v.n} (named ${v.want})${v.plantsOf ? `; plants convicted ${v.plants} of ${v.plantsOf}` : ''}${note}`); fs.writeFileSync(path.join(OUT, name.toLowerCase() + '.txt'), [...header, ...lines].join('\n') + '\n'); lines.forEach(log); };
const ties = new Map();
{ const c1 = parseCert(fs.readFileSync(path.join(HERE, '../a9b_encounter/run1/cert.csv'), 'utf8')); for (let n = 0; n <= 16; n++) ties.set(n, c1.get(`pair,${n},RULE,J2`)); if ([...ties.values()].some((t) => !t)) throw new Error('A9b-1 rows missing'); }

{ // G6: the controls are evaluated and counted; each plant is run at every input its control reads
  const L = [], want = SECTOR ? 257 : 269;
  const c = controls(cert.get, INPUTS, ties, ALIKE);
  L.push(`alike walkers, as the stake lists them: ${ALIKE.length} exchanges: ${PAIRS.map((t) => `${t} at ${ALIKE.filter((a) => a[1] === t).map((a) => a[0]).join(',')}`).join('; ')}`);
  for (const name of CONTROL_NAMES) { const v = c.vals.filter((q) => q.control === name), f = v.filter((q) => q.fail); L.push(`  ${name}: ${v.length} values, ${f.length ? 'FAILS at ' + f.length + ' (' + f.slice(0, 4).map((q) => q.name).join('; ') + ')' : 'holds'}; largest |double| ${Math.max(...v.map((q) => Math.abs(q.d))).toExponential(3)}`); }
  const over = (tag) => (name) => plant.get(`${tag}|${name}`) || cert.get(name);
  const P = [['P-SWAP3', 'C-FREE', 'PSWAP3', INPUTS], ['P-TWO', 'C-TWO', 'PTWO', INPUTS], ['P-TIE', 'C-TWO', 'PTIE', [...ties.keys()]], ['P-ORDER', 'C-ORDER', 'PORDER', INPUTS], ['P-REV', 'C-REVERSE', 'PREV', INPUTS], ['P-REVS', 'C-REVERSE', 'PREVS', INPUTS]];
  const plants = P.map(([name, control, tag, ins]) => { const at = ins.filter((n) => controls(over(tag), [n], ties, [], [control]).failing.length > 0); L.push(`  ${name} (${control}): run at ${ins.length} inputs, convicted at ${at.length}: ${at.join(',')}`); return { name, convicted: at.length > 0 }; });
  const al = controls(cert.get, [], ties, [[1, '12']], ['C-ALIKE']).failing.length; L.push(`  P-ALIKE (C-ALIKE): input 1, walkers 1 and 2, different spinors: ${al} of 2 values fail`); plants.push({ name: 'P-ALIKE', convicted: al > 0 });
  const items = c.vals.map((v) => ({ name: v.name, ok: true })); // a control that fails is read by the rules as CONTROL-BROKEN; G6 is red on a wrong count or an unconvicted plant
  plants.push({ name: 'P-EMPTY', convicted: emptyIsRed(want) });
  L.push(`  CONTROLS ${c.holds ? 'HOLD' : 'BROKEN'}: ${c.vals.length - c.failing.length} of ${c.vals.length}`);
  fs.writeFileSync(path.join(OUT, 'controls.csv'), 'control,name,double,residue_p1,residue_p2,bar,fail\n' + c.vals.map((v) => `${v.control},"${v.name}",${v.d.toExponential(17)},${v.r1},${v.r2},${v.bar.toExponential(5)},${v.fail ? 'FAIL' : 'ok'}`).join('\n') + '\n');
  gate('G6', verdict({ items, want, plants }), L);
}
{ // G4: the beat of the relabelled input is the relabelled state
  const L = [], items = [], bad123 = []; const wrong = (ops) => ops.map((k) => (k.startsWith('h:3:') ? k + ':wrong' : k));
  const relabel = (q, [a, b, c]) => { const o = { k: [], s: [] }; [a, b, c].forEach((slot, old) => { o.k[slot - 1] = q.k[old]; o.s[slot - 1] = q.s[old]; }); return o; }; // old walker 1 to slot a, 2 to b, 3 to c
  for (const n of [16, 18]) for (const X of ['PAIR', 'SET']) for (const t of ['12', '123']) for (const pl of [false, true]) {
    const ops = pl ? wrong(OPS[X]) : OPS[X], res = ['p1', 'p2'].map((leg) => { const a = legState(leg, (ri) => beat(ri, start(ri, relabel(IN20[n], TAU[t])), ops)), b = legState(leg, (ri) => permute(ri, beat(ri, start(ri, IN20[n]), ops), TAU[t])); return Dq(leg, a, b); });
    const ok = res.every((r) => r === 0); if (!pl) { items.push({ name: `${n} ${X} ${t}`, ok }); L.push(`  input ${n}, ${X}, relabelled by ${t === '12' ? '(1 2)' : '(1 2 3)'}: D ${ok ? 'zero at both primes' : 'NOT ZERO'}`); } else if (t === '123') bad123.push(!ok); else L.push(`  P-RELABEL, input ${n}, ${X}, (1 2): ${ok ? 'blind, as the stake says' : 'not zero'}`); }
  L.push(`  P-RELABEL at (1 2 3): fails in ${bad123.filter(Boolean).length} of ${bad123.length}`);
  gate('G4', verdict({ items, want: 8, plants: [{ name: 'P-RELABEL', convicted: bad123.length === 4 && bad123.every(Boolean) }, { name: 'P-EMPTY', convicted: emptyIsRed(8) }] }), L);
}
{ // G7: the meeting step at every basis state
  const L = []; const places = { apart: [], two: [], all: [] }; for (let r1 = 0; r1 < 27; r1++) for (let r2 = 0; r2 < 27; r2++) (all3(r1, r2) ? places.all : two(r1, r2) ? places.two : places.apart).push(r1 * 27 + r2);
  L.push(`  places: ${places.apart.length} apart, ${places.two.length} with two together, ${places.all.length} with all three`);
  // every entry of the meeting maps and the reads stays at its place, so one vector holds a basis state at each place
  let crossing = 0; const keys = [...new Set([...MEET.PAIR, ...MEET.SET, ...MEET.SETM, ...reads('+')])].flatMap(stagesOf).filter((k) => !k.startsWith('g3')); for (const k of keys) { const o = op(1, k); for (let j = 0; j < 4 * N; j++) if (o.cf[j] !== 0 && o.col[j] >> 6 !== j >> 8) crossing++; }
  L.push(`  entries that leave their place: ${crossing} (in ${keys.length} maps)`);
  const run = (pairMeet, setMeet, setmMeet) => { // returns the three lists of comparisons, each true when equal in all four passes
    const A = { a: new Uint8Array(2 * places.apart.length * 64).fill(1), b: new Uint8Array(2 * places.two.length * 64).fill(1), c: new Uint8Array(3 * 64).fill(1) };
    for (let ri = 1; ri <= 4; ri++) { const R = RINGS[ri], p = R.p, mm = (x, y) => (x * y) % p, one = 1, im = R.i, neg = (x) => (p - x) % p;
      // the matrices, entry by entry from A = [[1, 1 - i], [1 + i, -1]] / sqrt 3, apart from the code that applies the maps
      const A2 = [[one, (1 - im + p) % p], [(1 + im) % p, p - 1]].map((r) => r.map((v) => mm(v, R.isqrt3))), c = R.cos(1), s = R.sin(1), ms = neg(mm(im, s)), ps = mm(im, s);
      const sp = (v, w) => (v >> (3 - w)) & 1, del = (x, y) => (x === y ? 1 : 0);
      const pairM = (i, j) => { const k = 6 - i - j, M = []; for (let x = 0; x < 8; x++) for (let y = 0; y < 8; y++) M.push(sp(x, k) !== sp(y, k) ? 0 : (mm(c, del(x, y)) + mm(ms, mm(A2[sp(x, i)][sp(y, i)], A2[sp(x, j)][sp(y, j)]))) % p); return M; };
      const prod = (X, Y) => { const M = new Array(64).fill(0); for (let x = 0; x < 8; x++) for (let y = 0; y < 8; y++) for (let z = 0; z < 8; z++) M[8 * x + y] = (M[8 * x + y] + mm(X[8 * x + z], Y[8 * z + y])) % p; return M; };
      const setM = (m) => { const M = []; for (let x = 0; x < 8; x++) for (let y = 0; y < 8; y++) M.push((mm(c, del(x, y)) + mm(m, mm(A2[sp(x, 1)][sp(y, 1)], mm(A2[sp(x, 2)][sp(y, 2)], A2[sp(x, 3)][sp(y, 3)])))) % p); return M; };
      const M12 = pairM(1, 2), M13 = pairM(1, 3), M23 = pairM(2, 3), MP = prod(prod(M12, M13), M23), MS = setM(ms), MSM = setM(ps);
      const spins = (v) => ((v >> 5) & 1) * 4 + ((v >> 3) & 1) * 2 + ((v >> 1) & 1), bits = (v) => v & 0b010101;
      const same = (v, pl, M, c0) => { for (let q = 0; q < 64; q++) if (v[(pl << 6) | q] !== (bits(q) === bits(c0) ? M[8 * spins(q) + spins(c0)] : 0)) return 0; return 1; };
      for (let c0 = 0; c0 < 64; c0++) { const v = new Float64Array(N); for (let pl = 0; pl < PL; pl++) v[(pl << 6) | c0] = 1;
        const step = (ops) => { let y = v; for (const k of ops) y = applyOp(ri, k, y); return y; }, rd = (y) => { for (const k of reads('+')) y = applyOp(ri, k, y); return y; };
        const mp = step(pairMeet), ms_ = step(setMeet), mm_ = step(setmMeet), r0 = rd(v), rp = rd(mp), rs = rd(ms_);
        places.apart.forEach((pl, t) => { for (let q = pl << 6; q < (pl + 1) << 6; q++) { if (rp[q] !== r0[q]) A.a[(t << 6) | c0] = 0; if (rs[q] !== r0[q]) A.a[((t + places.apart.length) << 6) | c0] = 0; } });
        places.two.forEach((pl, t) => { const r1 = (pl / 27) | 0, r2 = pl % 27, M = r1 === r2 ? M12 : r1 === 0 ? M13 : M23; A.b[(t << 6) | c0] &= same(mp, pl, M, c0); A.b[((t + places.two.length) << 6) | c0] &= same(ms_, pl, M, c0); });
        A.c[c0] &= same(mp, 0, MP, c0); A.c[64 + c0] &= same(ms_, 0, MS, c0); A.c[128 + c0] &= same(mm_, 0, MSM, c0); } }
    return A; };
  const cnt = (u) => u.reduce((a, b) => a + b, 0), A = run(MEET.PAIR, MEET.SET, MEET.SETM);
  L.push(`  (a) all apart, the meeting step and the reads against the reads alone, PAIR and SET: ${cnt(A.a)} of ${A.a.length} equal`, `  (b) two together, PAIR's and SET's step against the one pair factor: ${cnt(A.b)} of ${A.b.length} equal`, `  (c) all three together, PAIR's, SET's and SETM's step against the 8 x 8 matrices: ${cnt(A.c)} of ${A.c.length} equal`);
  const c3 = run(['f:12:1:line:+', 'f:13:1:eq:+', 'f:23:1:eq:+'], MEET.SET, MEET.SETM), tr = run(MEET.PAIR, ['g:1:+:two'], MEET.SETM), s2 = run(MEET.PAIR, [...F('x', '+'), 'g:2:+'], MEET.SETM);
  const miss = { c3: c3.a.length - cnt(c3.a), tr: tr.b.length - cnt(tr.b), s2: s2.c.length - cnt(s2.c) };
  L.push(`  P-CROSS3: ${miss.c3} of (a) differ; P-TRIPLE: ${miss.tr} of (b) differ; P-SET2: ${miss.s2} of (c) differ`);
  const items = [A.a, A.b, A.c].flatMap((u) => Array.from(u, (ok) => ({ ok: ok === 1 && crossing === 0 })));
  gate('G7', verdict({ items, want: 93376, plants: [{ convicted: miss.c3 > 0 }, { convicted: miss.tr > 0 }, { convicted: miss.s2 > 0 }, { convicted: emptyIsRed(93376) }] }), L, `; counts ${A.a.length} + ${A.b.length} + ${A.c.length}`);
}
{ // G8 (a): unitarity by residues; (b): the legs, entry by entry, through the exact element of Q(zeta_120)
  const L = [];
  const rowsOf = (ri, key) => { const p = RINGS[ri].p, st = stagesOf(key), rows = (o) => (i) => { const r = []; for (let k = 4 * i; k < 4 * i + 4; k++) if (o.cf[k] !== 0) r.push([o.col[k], o.cf[k]]); return r; };
    if (st.length === 1) return rows(op(ri, st[0])); const [g1, g2, g3] = st.map((k) => op(ri, k)), a = rows(g1), b = rows(g2); // the set's factor as one matrix, from its three maps
    return (i) => { const m = new Map([[i, g3.cf[4 * i]]]); if (g3.cf[4 * i + 1] !== 0) for (const [j, u] of b(i)) for (const [k, v] of a(j)) m.set(k, ((m.get(k) || 0) + g3.cf[4 * i + 1] * ((u * v) % p)) % p); return [...m].filter((e) => e[1] !== 0); }; };
  const unitary = (key) => { let bad = 0; for (const [g, c] of [[1, 2], [3, 4]]) { const p = RINGS[g].p, U = rowsOf(g, key), V = rowsOf(c, key), T = Array.from({ length: N }, () => []); for (let j = 0; j < N; j++) for (const [k, v] of V(j)) T[k].push([j, v]);
      for (let i = 0; i < N; i++) { const acc = new Map(); for (const [k, u] of U(i)) for (const [j, v] of T[k]) acc.set(j, ((acc.get(j) || 0) + u * v) % p); let ok = acc.get(i) === 1; for (const [j, x] of acc) if (j !== i && x !== 0) ok = false; if (!ok) bad++; } } return bad; };
  const items = KEYS.map((key) => { const bad = unitary(key); if (bad) L.push(`  ${key}: ${bad} rows of U U^dagger differ from the identity`); return { name: key, ok: bad === 0 }; });
  const nonuni = unitary('h:1:0:1:nonuni'); L.push(`  (a) U U^dagger = 1 at both primes, every row, for ${items.filter((i) => i.ok).length} of ${items.length} operators; P-NONUNI: ${nonuni} rows differ`);
  const legs = (Rf, keys) => { let n = 0, bad = 0; const lim = (8n * SC / (1n << 53n)) ** 2n, wanted = [1, 2, 3, 4].map((ri) => [RINGS[ri].p, RINGS[ri].z]);
    for (const stage of keys.flatMap(stagesOf)) { const ex = stageRows(QX, stage), f = Rf === F64 ? op(0, stage) : compile(Rf, stageRows(Rf, stage)), o = [1, 2, 3, 4].map((ri) => op(ri, stage)), seen = new Map();
      for (let i = 0; i < N; i++) { const r = ex(i); for (let k = 0; k < 4; k++) { const at = 4 * i + k; if (k >= r.length) { if (f.cr[at] !== 0 || f.ci[at] !== 0 || o.some((q) => q.cf[at] !== 0)) bad++; continue; }
        const [col, e] = r[k]; let m = seen.get(e); if (!m) { const v = qValue(e), dr = dblScaled(f.cr[at]) - v.re, di = dblScaled(f.ci[at]) - v.im; m = { re: f.cr[at], im: f.ci[at], close: dr * dr + di * di <= lim, res: wanted.map(([p, z]) => qResidue(e, p, z)) }; seen.set(e, m); }
        n++; if (!(m.close && f.col[at] === col && f.cr[at] === m.re && f.ci[at] === m.im && o.every((q, t) => q.col[at] === col && q.cf[at] === m.res[t]))) bad++; } } }
    return { n, bad }; };
  const lg = legs(F64, KEYS), up = legs(f64Ring(32 * U), KEYS);
  L.push(`  (b) entries compared, the exact element against the float leg within 8 u and against the four residue passes: ${lg.n} (named ${42 * N} or more), ${lg.bad} differing; P-LEG: ${up.bad} differ`);
  items.push({ name: 'legs', ok: lg.bad === 0 && lg.n >= 42 * N });
  gate('G8', verdict({ items, want: 43, plants: [{ convicted: nonuni > 0 }, { convicted: up.bad > 0 }, { convicted: emptyIsRed(43) }] }), L, '; 42 operators and the tie of the legs');
}
{ // G9: the identity, and the rules' own code on synthetic states and certificates
  const L = [], items = [], plants = [];
  // (a) the pair identity on fixed integer vectors, 3 x 4 x 5
  { const n = 60, dim = [3, 4, 5], g = lcg(20270101), next = () => (Math.floor(g() / 65536) % 7) - 3; const vec = () => Array.from({ length: n }, () => { const re = next(); return [re, next()]; }); const X = vec(), Y = vec();
    const at = (a, b, c) => a * 20 + b * 5 + c, cj = ([a, b], [c, d]) => [a * c + b * d, b * c - a * d]; let plantOk = 0;
    for (const ij of PAIRS) { const k = third(ij), I = +ij[0], J = +ij[1], dk = dim[k - 1], dI = dim[I - 1], dJ = dim[J - 1], get = (V, a, b, c) => { const m = [0, 0, 0]; m[I - 1] = a; m[J - 1] = b; m[k - 1] = c; return V[at(...m)]; };
      let direct = 0; for (let a = 0; a < dI; a++) for (let b = 0; b < dJ; b++) for (let a2 = 0; a2 < dI; a2++) for (let b2 = 0; b2 < dJ; b2++) { let re = 0, im = 0; for (let c = 0; c < dk; c++) { const u = cj(get(X, a, b, c), get(X, a2, b2, c)), v = cj(get(Y, a, b, c), get(Y, a2, b2, c)); re += u[0] - v[0]; im += u[1] - v[1]; } direct += re * re + im * im; }
      const M = (V, W) => { let h = 0, tr = [0, 0]; for (let c = 0; c < dk; c++) for (let c2 = 0; c2 < dk; c2++) { let re = 0, im = 0; for (let a = 0; a < dI; a++) for (let b = 0; b < dJ; b++) { const u = cj(get(V, a, b, c), get(W, a, b, c2)); re += u[0]; im += u[1]; } h += re * re + im * im; if (c === c2) { tr[0] += re; tr[1] += im; } } return { h, t2: tr[0] ** 2 + tr[1] ** 2 }; };
      const xy = M(X, Y), idn = M(X, X).h + M(Y, Y).h - 2 * xy.h, pln = M(X, X).h + M(Y, Y).h - 2 * xy.t2; items.push({ name: `identity ${ij}`, ok: direct === idn }); if (pln !== direct && xy.h !== xy.t2) plantOk++; }
    L.push(`  (a) the pair identity on the fixed vectors: ${items.filter((i) => i.ok).length} of 3; P-IDENT differs for ${plantOk} of 3`); plants.push({ name: 'P-IDENT', convicted: plantOk === 3 }); }
  // (b) P-PAIREQ: a comparison that is not pair-equal is refused by the test the rule makes before it reads the three
  { const g = (name) => plant.get('PPAIREQ|' + name) || cert.get(name), P = members(g, INPUTS.flatMap((n) => PAIRS.map((ij) => `P,${n},PAIR,SET,${ij}`))), refused = !pairEqual(P); L.push(`  (b) P-PAIREQ, (PAIR, TWO12) through TRIPLE-SEEN's test of P: ${refused ? 'pair equality refused' : 'TAKEN AS PAIR-EQUAL'}`); plants.push({ name: 'P-PAIREQ', convicted: refused }); }
  // (c) synthetic states of the three bits on input 0's places and spins
  const env = { gates: true, controls: true }, ans = (name, want, got) => { const ok = got === want; items.push({ name, ok }); if (!ok) L.push(`  ${name}: gave ${got}, must give ${want}`); };
  const bitState = (leg, terms) => new St(leg, legState(leg, (ri) => { const R = RINGS[ri], x = start(ri, IN20[0]), fp = R.kind === 'fp', y = fp ? new Float64Array(N) : { re: new Float64Array(N), im: new Float64Array(N) }; for (const [b, sgn] of terms) { const a = terms.length === 1 ? R.one : sgn < 0 ? R.neg(R.isqrt2) : R.isqrt2; for (let i = 0; i < N; i++) { const t = i | BITC[b]; if (fp) { if (x[i] !== 0) y[t] = (y[t] + a * x[i]) % R.p; } else if (x.re[i] !== 0 || x.im[i] !== 0) { const v = R.mul(a, { re: x.re[i], im: x.im[i] }); y.re[t] += v.re; y.im[t] += v.im; } } } return y; }));
  const O = 0b000, CASES = [[[[O, 1]], [[0b100, 1]], 0], [[[O, 1], [0b110, 1]], [[O, 1], [0b110, -1]], 1], [[[O, 1], [0b111, 1]], [[O, 1], [0b111, -1]], 2], [[[O, 1]], [[O, 1]], 3]];
  const WORDS = { 'TRIPLE-SEEN': ['SEEN-BY-ONE', 'SEEN-BY-PAIRS', 'SEEN-BY-THE-THREE-ONLY', 'NOT-SEEN'], 'RECORD-SEEN': ['RECORD-DIFFERS-IN-ONE', 'RECORD-DIFFERS-IN-PAIRS', 'RECORD-DIFFERS-IN-THE-THREE-ONLY', 'RECORD-SAME'], 'SET-SIGN': ['SIGN-SEEN-BY-ONE', 'SIGN-SEEN-BY-PAIRS', 'SIGN-SEEN-BY-THE-THREE-ONLY', 'SIGN-NOT-SEEN'] };
  for (const [a, b, w] of CASES) { const t = store(); for (const leg of LEGS) { const X = bitState(leg, a), Y = bitState(leg, b); pairRows(t.put(leg), 0, 'PAIR', 'SET', X, Y, true); pairRows(t.put(leg), 0, 'SET', 'SETM', X, Y, false); }
    for (const r of Object.keys(WORDS)) ans(`(c) ${r} case ${w}`, WORDS[r][w], rule(r, t.get, [0], env).answer);
    if (w === 0) ans('(c) TRIPLE-DIFF first', 'READINGS-DIFFER', rule('TRIPLE-DIFF', t.get, [0], env).answer); if (w === 3) ans('(c) TRIPLE-DIFF last', 'READINGS-AGREE-ON-THIS-BOX', rule('TRIPLE-DIFF', t.get, [0], env).answer); }
  for (const [terms, want] of [[[[O, 1], [0b111, 1]], 'JOINED-ACROSS-EVERY-CUT'], [[[O, 1], [0b110, 1]], 'A-CUT-IS-A-PRODUCT'], [[[O, 1]], 'NOTHING-WRITTEN']]) { const t = store(); for (const leg of LEGS) { const X = bitState(leg, terms); recordRows(t.put(leg), 0, 'PAIR', X); recordRows(t.put(leg), 0, 'SET', X); } for (const X of ['PAIR', 'SET']) ans(`(c) READERS-THREE-${X} ${want}`, want, rule(`READERS-THREE-${X}`, t.get, [0], env).answer); }
  const cN = items.length - 3;
  // (d) synthetic certificates: every rule at its first substantive answer, then one thing altered
  { const nz = { d: 1e-3, r1: 5, r2: 7 }, zero = { d: 1e-15, r1: 0, r2: 0 }, base = new Map(); const put = (k, v) => base.set(k, v);
    for (const n of INPUTS) { for (const [X, Y] of [['PAIR', 'SET'], ['SET', 'SETM']]) { put(`D,${n},${X},${Y}`, nz); for (const i of WALKERS) put(`S,${n},${X},${Y},${i}`, nz); for (const ij of PAIRS) put(`P,${n},${X},${Y},${ij}`, nz); } for (const i of WALKERS) put(`R1,${n},${i}`, nz); for (const ij of PAIRS) put(`R2,${n},${ij}`, nz); put(`R3,${n}`, nz); for (const X of ['PAIR', 'SET']) { put(`K,${n},${X}`, nz); for (const k of WALKERS) put(`B,${n},${X},${k}`, nz); for (const t of PAIRS) put(`T,${n},${X},${t}`, zero); }
      for (const i of WALKERS) put(`W,${n},FREE,${i}`, zero); put(`K,${n},FREE`, zero); put(`W,${n},TWO12,3`, zero); put(`W,${n},TWO13,2`, zero); put(`W,${n},TWO23,1`, zero); put(`J2,${n},TWO12`, ties.get(n) || zero); for (const Y of ['ORDB', 'ORDC', 'REVP']) put(`D,${n},PAIR,${Y}`, zero); put(`D,${n},SETM,REVS`, zero); }
    const first = { 'TRIPLE-DIFF': 'READINGS-DIFFER', 'TRIPLE-SEEN': 'SEEN-BY-ONE', 'READERS-THREE-PAIR': 'JOINED-ACROSS-EVERY-CUT', 'READERS-THREE-SET': 'JOINED-ACROSS-EVERY-CUT', 'RECORD-SEEN': 'RECORD-DIFFERS-IN-ONE', 'SET-SIGN': 'SIGN-SEEN-BY-ONE' };
    const alter = (o) => (name) => (name in o ? o[name] : base.get(name)), evalRule = (r, get, gates) => rule(r, get, INPUTS, { gates, controls: controls(get, INPUTS, ties, ALIKE).holds }).answer;
    let baseOk = 0; for (const r of RULES) if (evalRule(r, alter({}), true) === first[r]) baseOk++; L.push(`  (d) the unaltered synthetic certificate gives each rule its first substantive answer: ${baseOk} of 6`); const dFrom = items.length;
    const un = { d: 1e-9, r1: 0, r2: 0 }, mem = { 'TRIPLE-DIFF': 'D,7,PAIR,SET', 'TRIPLE-SEEN': 'S,7,PAIR,SET,2', 'READERS-THREE-PAIR': 'B,7,PAIR,1', 'READERS-THREE-SET': 'K,7,SET', 'RECORD-SEEN': 'R2,7,13', 'SET-SIGN': 'P,7,SET,SETM,23' };
    for (const r of RULES) { ans(`(d) ${r} red gate`, 'NOT-READ', evalRule(r, alter({}), false)); ans(`(d) ${r} failed control`, 'CONTROL-BROKEN', evalRule(r, alter({ 'D,3,PAIR,ORDC': { d: 1e-15, r1: 0, r2: 1 } }), true)); ans(`(d) ${r} undecided member`, 'INSTRUMENT-COULD-NOT-ANSWER', evalRule(r, alter({ [mem[r]]: un }), true)); }
    const imp = { 'TRIPLE-SEEN': { 'P,4,PAIR,SET,12': zero }, 'READERS-THREE-PAIR': { 'K,4,PAIR': zero }, 'READERS-THREE-SET': { 'B,4,SET,1': zero, 'B,4,SET,3': zero }, 'RECORD-SEEN': { 'R2,4,23': zero }, 'SET-SIGN': { 'D,4,SET,SETM': zero } };
    for (const r of Object.keys(imp)) ans(`(d) ${r} impossible line`, 'INSTRUMENT-COULD-NOT-ANSWER', evalRule(r, alter(imp[r]), true));
    if (baseOk !== 6) for (const q of items.slice(dFrom)) q.ok = false; }
  L.push(`  (c) answers on synthetic states: ${items.slice(3, 3 + cN).filter((i) => i.ok).length} of ${cN} (named 20); (d) answers on synthetic certificates: ${items.slice(3 + cN).filter((i) => i.ok).length} of ${items.length - 3 - cN} (named 23)`);
  plants.push({ name: 'P-EMPTY', convicted: emptyIsRed(46) });
  gate('G9', verdict({ items, want: 46, plants }), L, '; 3 identities and 43 answers');
}

// ================================================================ the files =============================================
const e17 = (x) => { const m = x.toExponential(17).match(/^(.*)e([+-])(\d+)$/); return `${m[1]}e${m[2]}${m[3].padStart(2, '0')}`; };
const names = [...cert.m.keys()]; if (names.length !== 940) { log(`ROWS ${names.length}, named 940`); process.exit(1); }
for (const [k, q] of cert.m) if (!('d' in q && 'r1' in q && 'r2' in q)) throw new Error('row without its three values: ' + k);
fs.writeFileSync(path.join(OUT, 'rows.csv'), names.map((k) => `${k},${e17(cert.get(k).d)}`).join('\n') + '\n');
fs.writeFileSync(path.join(OUT, 'cert.csv'), 'name,double,residue_p1,residue_p2\n' + names.map((k) => { const q = cert.get(k); return `${k},${e17(q.d)},${q.r1},${q.r2}`; }).join('\n') + '\n');
fs.writeFileSync(path.join(OUT, 'plants.csv'), 'plant|row,double,residue_p1,residue_p2\n' + [...plant.m].map(([k, q]) => `${k},${e17(q.d)},${q.r1},${q.r2}`).join('\n') + '\n');
fs.writeFileSync(path.join(OUT, 'inputs.txt'), listText);
fs.writeFileSync(path.join(OUT, 'gates.txt'), ['G4', 'G6', 'G7', 'G8', 'G9'].map((g) => `${g} ${GATES[g] ? 'GREEN' : 'RED'}`).join('\n') + '\n');
const und = names.filter((k) => cls(cert.get(k)) === 'UNDECIDED').length;
log(`rows 940; undecided members ${und}; gates ${['G4', 'G6', 'G7', 'G8', 'G9'].map((g) => `${g} ${GATES[g] ? 'GREEN' : 'RED'}`).join(', ')} (G1 to G3: run_gates.sh; G5, G10: compare.mjs)`);
log(`elapsed ${el()}; peak memory ${(process.resourceUsage().maxRSS / 1024 / 1024).toFixed(2)} GB`);
fs.writeFileSync(path.join(OUT, 'run.log'), LOG.join('\n') + '\n');
