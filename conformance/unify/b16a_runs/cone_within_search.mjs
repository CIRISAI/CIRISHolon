#!/usr/bin/env node
// cone_within_search.mjs -- blind random search for counterexamples to `cone_within`.
//
// Usage: node cone_within_search.mjs --seed <n> [--draws <n>] [--plant none|halved|nocyc|c2one] [--show <n>]
//
// Node, no dependencies, no network. Floats screen every draw; every flagged entry (an entry of D - c^2 I
// above coneBound * (1 - 1e-9)) is decided in exact BigInt arithmetic, and only exact confirmations count.
//
// Exact representation of a draw. c^2 = ZB/ZE = P/Q. Every entry of D and the ratio x/t are integers over one
// common denominator L (a multiple of Q), so c^2 = C/L with C = P*L/Q. t = tn/td and ZE = zn/zd are drawn
// rationals, x = (x/t)*t and ZB = (P/Q)*ZE. eps is computed exactly from x, t, ZE, ZB as given.
//
// The least bounds (all exact):
//   eps = |x ZE - ZB t| / (ZB t)
//   da  = |D00 - x/t|
//   ds  = max_{i,j} |Dij - Dji|
//   dc  = max_{i,j} |D(i+1)(j+1) - Dij|        (indices mod 3)
//   dr  = sqrt(a^2 + b^2),  a = D01 + D10,  b = D02 + D20
//
// Why dr is that (worked out here, and re-checked numerically and exactly by the self-check at start-up).
// With P = diag(-1,1,1): quad(D, Pk) - quad(D, k) = sum_ij (p_i p_j - 1) k_i D_ij k_j. The factor
// p_i p_j - 1 is -2 when exactly one of i, j is 0 and 0 otherwise, so the difference is
//   g(k) = -2 k0 (a k1 + b k2).
// Cauchy-Schwarz: |a k1 + b k2| <= r |(k1,k2)| with r = sqrt(a^2+b^2); AM-GM: 2|k0||(k1,k2)| <= |k|^2. So
// |g(k)| <= r |k|^2, i.e. r satisfies refl. Equality at k0 = 1, (k1, k2) = (a, b)/r (|k|^2 = 2, g = -2r),
// so no smaller bound works (for r = 0, g = 0 identically). Hence the least refl bound is exactly r.
// r is in general irrational; the exact confirmation uses the rational upper bound
//   r_up = (isqrt(S * 4^K) + [S*4^K not a square]) / (2^K L),   S = (L a)^2 + (L b)^2 (an integer), K = 64,
// which is >= r because isqrt(N) + 1 > sqrt(N). coneBound is non-decreasing in dr, so an entry exceeding
// coneBound evaluated at r_up exceeds coneBound at r: every confirmation is a true violation. (An exact
// squared test, without r_up, is also run; any draw it calls a violation that r_up missed is counted as
// "missed_by_upper" and printed if nonzero.)

'use strict';

// ---------------------------------------------------------------- arguments
const argv = process.argv.slice(2);
let SEED = null, DRAWS = 1000000, PLANT = 'none', SHOW = 20;
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (a === '--seed') SEED = argv[++i];
  else if (a === '--draws') DRAWS = parseInt(argv[++i], 10);
  else if (a === '--plant') PLANT = argv[++i];
  else if (a === '--show') SHOW = parseInt(argv[++i], 10);
  else { console.error('unknown argument ' + a); process.exit(2); }
}
if (SEED === null || !/^\d+$/.test(SEED)) { console.error('usage: node cone_within_search.mjs --seed <n> [--draws <n>] [--plant none|halved|nocyc|c2one] [--show <n>]'); process.exit(2); }
if (!['none', 'halved', 'nocyc', 'c2one'].includes(PLANT)) { console.error('bad --plant'); process.exit(2); }
if (!(DRAWS > 0)) { console.error('bad --draws'); process.exit(2); }
const HALVED = PLANT === 'halved', NOCYC = PLANT === 'nocyc', C2ONE = PLANT === 'c2one';

// ---------------------------------------------------------------- seeded generator (xoshiro128**, splitmix32 init)
function makeRng(seedStr) {
  const big = BigInt(seedStr);
  let s = Number(big & 0xffffffffn) >>> 0;
  let s2 = Number((big >> 32n) & 0xffffffffn) >>> 0;
  function sm() {
    s = (s + 0x9e3779b9) >>> 0;
    let z = (s ^ s2) >>> 0;
    z = Math.imul(z ^ (z >>> 16), 0x85ebca6b) >>> 0;
    z = Math.imul(z ^ (z >>> 13), 0xc2b2ae35) >>> 0;
    return (z ^ (z >>> 16)) >>> 0;
  }
  let a = sm(), b = sm(), c = sm(), d = sm();
  if ((a | b | c | d) === 0) a = 1;
  const rotl = (x, k) => ((x << k) | (x >>> (32 - k))) >>> 0;
  function next() {
    const r = Math.imul(rotl(Math.imul(b, 5) >>> 0, 7), 9) >>> 0;
    const t = (b << 9) >>> 0;
    c = (c ^ a) >>> 0; d = (d ^ b) >>> 0; b = (b ^ c) >>> 0; a = (a ^ d) >>> 0;
    c = (c ^ t) >>> 0; d = rotl(d, 11);
    return r;
  }
  function float() { return ((next() >>> 5) * 67108864 + (next() >>> 6)) / 9007199254740992; }
  function int(lo, hi) { return lo + Math.floor(float() * (hi - lo + 1)); } // inclusive
  return { float, int };
}
const rng = makeRng(SEED);

// ---------------------------------------------------------------- exact helpers
const babs = (x) => (x < 0n ? -x : x);
function bgcd(a, b) { a = babs(a); b = babs(b); while (b) { [a, b] = [b, a % b]; } return a; }
function isqrt(n) { // floor(sqrt(n)), n >= 0n
  if (n < 2n) return n;
  // Newton from above: start at 2^ceil(bits/2) >= sqrt(n); the iterates decrease to floor(sqrt(n))
  let x = 1n << BigInt(Math.ceil(n.toString(2).length / 2));
  for (;;) { const y = (x + n / x) >> 1n; if (y >= x) break; x = y; }
  while (x * x > n) x--;
  while ((x + 1n) * (x + 1n) <= n) x++;
  return x;
}
function fr(n, d) { // reduced string of n/d
  n = BigInt(n); d = BigInt(d);
  if (d < 0n) { n = -n; d = -d; }
  const g = bgcd(n, d) || 1n;
  n /= g; d /= g;
  return d === 1n ? n.toString() : n + '/' + d;
}
const K = 64n, TWO_K = 1n << K;

// ---------------------------------------------------------------- draws
const R = 1 << 20;           // resolution of u, v, w and of F1 entries (relative to c^2)
const IDX = (i, j) => 3 * i + j;

function drawC2() {
  if (C2ONE) return [4, 1];  // plant c2one: ZB/ZE fixed at 4 for every draw of the run
  const r = rng.float();
  if (r < 0.05) return [1, 4];   // 1/4
  if (r < 0.10) return [4, 1];   // 4
  const Q = rng.int(1, 64);
  return [rng.int(Math.ceil(Q / 4), 4 * Q), Q];
}
// a size u = c^2 * n / R with n in [-2R, 2R]: ends of the range and both signs drawn on purpose
function drawN() {
  const r = rng.float();
  if (r < 0.05) return 2 * R;
  if (r < 0.10) return -2 * R;
  if (r < 0.125) return 1;
  if (r < 0.15) return -1;
  return rng.int(-2 * R, 2 * R);
}

const ANTISYM = [], SYMOFF = [];
for (let p = -1; p <= 1; p++) for (let q = -1; q <= 1; q++) for (let r = -1; r <= 1; r++) {
  const N = new Array(9).fill(0); N[IDX(0, 1)] = p; N[IDX(1, 0)] = -p; N[IDX(0, 2)] = q; N[IDX(2, 0)] = -q; N[IDX(1, 2)] = r; N[IDX(2, 1)] = -r;
  ANTISYM.push(N);
  const M = new Array(9).fill(0); M[IDX(0, 1)] = p; M[IDX(1, 0)] = p; M[IDX(0, 2)] = q; M[IDX(2, 0)] = q; M[IDX(1, 2)] = r; M[IDX(2, 1)] = r;
  SYMOFF.push(M);
}

// A deviation member (dd: deviation of D from c^2 I, in units of 1/L; dm: deviation of x/t from c^2) for
// family k in 2..6, given P (u = c^2 n / R = P n / L, since L = Q R).
function member(k, P, idx) {
  const dd = new Array(9).fill(0); let dm = 0; let tag;
  const u = P * drawN();
  if (k === 2) {
    for (let i = 0; i < 3; i++) dd[IDX(i, i)] = u;
    if (idx % 2 === 0) { dm = u; tag = 'aI,x/t=a'; } else { dm = 0; tag = 'aI,x/t=c2'; }
  } else if (k === 3) {
    const i = rng.int(0, 2); dd[IDX(i, i)] = u; tag = 'diag' + i;
  } else if (k === 4) {
    const j = rng.int(0, 26); const N = ANTISYM[j]; for (let e = 0; e < 9; e++) dd[e] = u * N[e]; tag = 'antisym' + j;
  } else if (k === 5) {
    const j = rng.int(0, 26); const M = SYMOFF[j]; for (let e = 0; e < 9; e++) dd[e] = u * M[e]; tag = 'symoff' + j;
  } else {
    const i = rng.int(0, 2), j = rng.int(0, 2); dd[IDX(i, j)] = u; tag = 'E' + i + j;
  }
  return { dd, dm, tag };
}

// returns { P, Q, L, C, d[9], m, tn, td, zn, zd, tag } with D = d/L, x/t = m/L
function draw(fam, idx) {
  const [P, Q] = drawC2();
  let L = Q * R, C = P * R;
  const d = new Array(9).fill(0); let m; let tag = '';
  if (fam === 1 || fam === 8) {
    for (let e = 0; e < 9; e++) {
      const r = rng.float();
      d[e] = P * (r < 0.03 ? 2 * R : r < 0.06 ? -2 * R : rng.int(-2 * R, 2 * R));
    }
    m = P * (rng.float() < 0.05 ? 4 * R : rng.int(1, 4 * R));
    if (fam === 8) { L *= 1e6; C *= 1e6; tag = 'F1*1e-6'; } // D and x/t scaled by 1e-6, c^2 kept
  } else {
    let dd, dm;
    if (fam === 7) {
      const k1 = rng.int(2, 6), k2 = rng.int(2, 6);
      const a = member(k1, P, rng.int(0, 1)), b = member(k2, P, rng.int(0, 1));
      dd = a.dd.map((v, e) => v + b.dd[e]); dm = a.dm + b.dm; tag = 'F' + k1 + ':' + a.tag + ' + F' + k2 + ':' + b.tag;
    } else {
      const a = member(fam, P, idx); dd = a.dd; dm = a.dm; tag = a.tag;
    }
    for (let e = 0; e < 9; e++) d[e] = dd[e] + (e % 4 === 0 ? C : 0);
    m = C + dm;
  }
  const tn = rng.int(1, 1000000), td = rng.int(1, 1000);
  const zn = rng.int(1, 1000000), zd = rng.int(1, 1000);
  return { P, Q, L, C, d, m, tn, td, zn, zd, tag };
}

// ---------------------------------------------------------------- evaluation of one draw
// Integer (units of 1/L) least bounds da, ds, dc; a, b for dr. Exact in doubles: all magnitudes < 2^53.
function intBounds(dr) {
  const d = dr.d;
  const da = Math.abs(d[0] - dr.m);
  let ds = 0, dc = 0;
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
    ds = Math.max(ds, Math.abs(d[IDX(i, j)] - d[IDX(j, i)]));
    dc = Math.max(dc, Math.abs(d[IDX((i + 1) % 3, (j + 1) % 3)] - d[IDX(i, j)]));
  }
  const a = d[IDX(0, 1)] + d[IDX(1, 0)], b = d[IDX(0, 2)] + d[IDX(2, 0)];
  return { da, ds, dc, a, b };
}

// exact cross quantities: eps = epsN/epsD, c2*eps = ceN/ceD (all positive denominators)
function exactCross(dr) {
  const P = BigInt(dr.P), Q = BigInt(dr.Q), L = BigInt(dr.L);
  const tn = BigInt(dr.tn), td = BigInt(dr.td), zn = BigInt(dr.zn), zd = BigInt(dr.zd);
  const xN = BigInt(dr.m) * tn, xD = L * td;          // x = (m/L)(tn/td)
  const zbN = P * zn, zbD = Q * zd;                   // ZB = (P/Q) ZE
  // x ZE - ZB t
  const n1 = xN * zn, d1 = xD * zd, n2 = zbN * tn, d2 = zbD * td;
  const diffN = babs(n1 * d2 - n2 * d1), diffD = d1 * d2;
  // eps = diff / (ZB t)
  const epsN = diffN * d2, epsD = diffD * n2;
  // c2 = ZB / ZE
  const c2N = zbN * zd, c2D = zbD * zn;
  return { epsN, epsD, ceN: epsN * c2N, ceD: epsD * c2D, xN, xD, zbN, zbD };
}

function floatCross(dr) {
  const t = dr.tn / dr.td, ZE = dr.zn / dr.zd, ZB = (dr.P / dr.Q) * ZE, x = (dr.m / dr.L) * t;
  const eps = Math.abs(x * ZE - ZB * t) / (ZB * t);
  return { eps, ce: (ZB / ZE) * eps };
}

// ---------------------------------------------------------------- self-check of the refl bound
function reflSelfCheck(n) {
  const r2 = makeRng('7' + SEED);
  let worst = 0;
  for (let s = 0; s < n; s++) {
    const d = []; for (let e = 0; e < 9; e++) d.push(r2.int(-1000000, 1000000));
    const a = d[1] + d[3], b = d[2] + d[6];
    // (1) exact identity g(k) = -2 k0 (a k1 + b k2) for random integer k, quad over all nine entries
    for (let rep = 0; rep < 4; rep++) {
      const k = [r2.int(-999, 999), r2.int(-999, 999), r2.int(-999, 999)].map(BigInt);
      const D = d.map(BigInt);
      const quad = (v) => { let q = 0n; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) q += v[i] * D[3 * i + j] * v[j]; return q; };
      const g = quad([-k[0], k[1], k[2]]) - quad(k);
      if (g !== -2n * k[0] * (BigInt(a) * k[1] + BigInt(b) * k[2])) throw new Error('refl identity failed');
    }
    // (2) numeric maximisation of |g(k)|/|k|^2: polarise g into its symmetric matrix from g alone, power iterate
    const gf = (k) => { let q1 = 0, q0 = 0; const kp = [-k[0], k[1], k[2]];
      for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { q1 += kp[i] * d[3 * i + j] * kp[j]; q0 += k[i] * d[3 * i + j] * k[j]; } return q1 - q0; };
    const E = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
    const A = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
      const sp = E[i].map((v, t) => v + E[j][t]);
      A[i][j] = i === j ? gf(E[i]) : (gf(sp) - gf(E[i]) - gf(E[j])) / 2;
    }
    let v = [r2.float() + 0.1, r2.float(), r2.float()];
    for (let it = 0; it < 500; it++) { // power iteration on A^2 (A has the pair +r, -r)
      const w = [0, 1, 2].map((i) => A[i][0] * v[0] + A[i][1] * v[1] + A[i][2] * v[2]);
      const w2 = [0, 1, 2].map((i) => A[i][0] * w[0] + A[i][1] * w[1] + A[i][2] * w[2]);
      const n2 = Math.hypot(...w2); if (n2 === 0) break;
      v = w2.map((x) => x / n2);
    }
    const Av = [0, 1, 2].map((i) => A[i][0] * v[0] + A[i][1] * v[1] + A[i][2] * v[2]);
    const rho = Math.hypot(...Av);
    let best = 0; // random search never beats rho
    for (let rep = 0; rep < 200; rep++) { const k = [r2.float() - 0.5, r2.float() - 0.5, r2.float() - 0.5]; best = Math.max(best, Math.abs(gf(k)) / (k[0] ** 2 + k[1] ** 2 + k[2] ** 2)); }
    const r = Math.hypot(a, b);
    if (Math.abs(rho - r) > 1e-9 * Math.max(1, r) || best > r * (1 + 1e-12)) throw new Error('refl numeric check failed');
    worst = Math.max(worst, Math.abs(rho - r) / Math.max(1, r));
    // (3) exact: at the integer witness k = (R0, a, b), R0 = isqrt(a^2+b^2), |g(k)|/|k|^2 does not exceed r
    //     (checked in squared form), and it equals r when a^2+b^2 is a square.
    const S = BigInt(a) * BigInt(a) + BigInt(b) * BigInt(b), R0 = isqrt(S);
    const gk = 2n * R0 * S, nk = R0 * R0 + S; // |g(R0,a,b)| and |k|^2
    // gk/nk <= r  <=>  gk^2 <= S nk^2   (AM-GM, exact check)
    if (gk * gk > S * nk * nk) throw new Error('refl witness exceeds r');
  }
  return worst;
}

// ---------------------------------------------------------------- main loop
const out = [];
out.push('cone_within_search seed=' + SEED + ' draws=' + DRAWS + ' plant=' + PLANT);
const worstRel = reflSelfCheck(300);
out.push('refl_selfcheck=ok n=300 (exact identity g(k)=-2k0(a k1+b k2); numeric max |g|/|k|^2 = sqrt(a^2+b^2), worst rel dev ' + worstRel.toExponential(2) + ')');
console.log(out.join('\n'));

let S_TOTAL = 0, MISSED_TOTAL = 0;
const lines = [];
for (let fam = 1; fam <= 8; fam++) {
  let viol = 0, flagged = 0, missed = 0, maxRatio = 0, shown = 0;
  for (let idx = 0; idx < DRAWS; idx++) {
    const dr = draw(fam, idx);
    const { da, ds, dc, a, b } = intBounds(dr);
    const dcU = NOCYC ? 0 : dc;
    const fc = floatCross(dr);
    const L = dr.L;
    const b1 = (C2ONE ? fc.eps : fc.ce) * L + da + dcU;
    const b2 = (Math.hypot(a, b) + ds) / 2 + dcU;
    let B = Math.max(b1, b2); if (HALVED) B /= 2;
    const ent = new Array(9);
    let maxE = 0;
    for (let e = 0; e < 9; e++) { ent[e] = Math.abs(dr.d[e] - (e % 4 === 0 ? dr.C : 0)); if (ent[e] > maxE) maxE = ent[e]; }
    if (B > 0) { const rt = maxE / B; if (rt > maxRatio) maxRatio = rt; } else if (maxE > 0) maxRatio = Infinity;
    const thr = B * (1 - 1e-9);
    let cand = false;
    for (let e = 0; e < 9; e++) if (ent[e] > thr) { cand = true; break; }
    if (!cand) continue;
    flagged++;
    // ---- exact confirmation
    const ex = exactCross(dr);
    const LB = BigInt(L);
    const h = HALVED ? 2n : 1n;
    const tN = C2ONE ? ex.epsN : ex.ceN, tD = C2ONE ? ex.epsD : ex.ceD;
    const Sab = BigInt(a) * BigInt(a) + BigInt(b) * BigInt(b);
    const NS = Sab << (2n * K), rt0 = isqrt(NS);
    const U = rt0 + (rt0 * rt0 === NS ? 0n : 1n);    // 2^K L r_up
    const daB = BigInt(da), dsB = BigInt(ds), dcB = BigInt(dcU);
    let hit = -1;
    for (let e = 0; e < 9; e++) {
      if (!(ent[e] > thr)) continue;
      const Eh = h * BigInt(ent[e]);
      const v1 = (Eh - daB - dcB) * tD > tN * LB;                       // entry > c2*eps + da + dc
      const v2up = (Eh << (K + 1n)) > U + (dsB << K) + (dcB << (K + 1n)); // entry > (r_up + ds)/2 + dc
      const lhs = 2n * Eh - 2n * dcB - dsB;
      const v2ex = lhs > 0n && lhs * lhs > Sab;                         // exact, squared form
      if (v1 && v2ex && !v2up) missed++;
      if (v1 && v2up) { if (hit < 0) hit = e; }
    }
    if (hit < 0) continue;
    viol++;
    if (shown < SHOW) {
      shown++;
      const e = hit, i = Math.floor(e / 3), j = e % 3;
      const b1N = tN * LB + (daB + dcB) * tD, b1D = tD * LB;
      const b2N = U + (dsB << K) + (dcB << (K + 1n)), b2D = TWO_K * 2n * LB;
      let cbN, cbD; if (b1N * b2D >= b2N * b1D) { cbN = b1N; cbD = b1D; } else { cbN = b2N; cbD = b2D; }
      if (HALVED) cbD *= 2n;
      const Ds = dr.d.map((v) => fr(v, L));
      console.log('VIOLATION F' + fam + ' draw=' + idx + ' [' + dr.tag + '] c2=ZB/ZE=' + fr(dr.P, dr.Q) +
        ' ZE=' + fr(dr.zn, dr.zd) + ' ZB=' + fr(ex.zbN, ex.zbD) + ' t=' + fr(dr.tn, dr.td) + ' x=' + fr(ex.xN, ex.xD) +
        ' x/t=' + fr(dr.m, L) + ' D=[[' + Ds.slice(0, 3).join(', ') + '], [' + Ds.slice(3, 6).join(', ') + '], [' + Ds.slice(6).join(', ') + ']]' +
        ' eps=' + fr(ex.epsN, ex.epsD) + ' da=' + fr(da, L) + ' ds=' + fr(ds, L) + ' dc=' + fr(dc, L) +
        ' dr=sqrt(' + fr(Sab, BigInt(L) * BigInt(L)) + ') dr_up=' + fr(U, TWO_K * LB) +
        ' coneBound' + (PLANT === 'none' ? '' : '[' + PLANT + ']') + '<=' + fr(cbN, cbD) +
        ' entry(' + i + ',' + j + ')=' + fr(ent[e], L));
    }
  }
  S_TOTAL += viol; MISSED_TOTAL += missed;
  const mr = maxRatio === Infinity ? 'inf' : maxRatio.toPrecision(12);
  const line = 'F' + fam + ' draws=' + DRAWS + ' violations=' + viol + ' max_ratio=' + mr;
  console.log(line + '   (flagged=' + flagged + (viol > shown ? ', printed in full=' + shown : '') + ')');
  lines.push(line);
}
if (MISSED_TOTAL > 0) console.log('missed_by_upper=' + MISSED_TOTAL);
console.log('S=' + S_TOTAL);
console.log('seed=' + SEED);
if (PLANT !== 'none') console.log('plant=' + PLANT);
process.exit(0);
