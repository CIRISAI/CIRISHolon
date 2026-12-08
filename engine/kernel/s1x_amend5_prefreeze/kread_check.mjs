// Review of SPEC_S1X amendment 5 (draft): sxr_kread's arithmetic against Block::read, off every ONE-READ-1 staked point.
// A Node stand-in, not the kernel: f64 arithmetic as Rust's (no FMA in JS), Math.cos/sin/exp as stand-ins for libm, l1_sincos
// and $a_exp. The walk is a random SU(2) per momentum (the block walk's structure, not V-C's B_q). L in {4, 8, 9, 16}; h in
// {3, 5}/512; axes (2,2,1)/3, (0.6, 0, 0.8), (1,1,1)/sqrt3; sigma2 from V-C place 1, d = +1 (sigma = 9b + 0.5 mod L). No L = 12.
const TWO_PI = 2.0 * Math.PI;
const U = 2 ** -53;

// ---------------- deterministic generator
let seed = 0x5358_2026n;
function rnd() { seed = (seed * 6364136223846793005n + 1442695040888963407n) & 0xffffffffffffffffn; return Number(seed >> 11n) / 2 ** 53; }

// ---------------- bits
const f64 = new Float64Array(1), u64 = new BigUint64Array(f64.buffer);
const bits = (x) => { f64[0] = x; return u64[0]; };
function nextUlp(x, k) { f64[0] = x; u64[0] = BigInt.asUintN(64, u64[0] + BigInt(k)); return f64[0]; }

// ---------------- complex matrices: Float64Array(2 n n), row-major, (re, im)
const zeros = (n) => new Float64Array(2 * n * n);
function cmulRe(ar, ai, br, bi) { return ar * br - ai * bi; }
function cmulIm(ar, ai, br, bi) { return ar * bi + ai * br; }
// CMat::mul: i, then k, then j; skip a left factor equal to [0, 0] (true for +0 and -0); sums from +0
function mul(X, Y, n, opt = {}) {
  const R = zeros(n);
  for (let i = 0; i < n; i++) {
    for (let kk = 0; kk < n; kk++) {
      const k = opt.falling ? n - 1 - kk : kk;
      const xr = X[2 * (i * n + k)], xi = X[2 * (i * n + k) + 1];
      if (!opt.noskip && xr === 0 && xi === 0) continue;
      for (let j = 0; j < n; j++) {
        const yr = Y[2 * (k * n + j)], yi = Y[2 * (k * n + j) + 1];
        const p = 2 * (i * n + j);
        R[p] = R[p] + cmulRe(xr, xi, yr, yi);
        R[p + 1] = R[p + 1] + cmulIm(xr, xi, yr, yi);
      }
    }
  }
  return R;
}
function dag(X, n) {
  const R = zeros(n);
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { R[2 * (j * n + i)] = X[2 * (i * n + j)]; R[2 * (j * n + i) + 1] = -X[2 * (i * n + j) + 1]; }
  return R;
}
function add(X, Y) { const R = new Float64Array(X.length); for (let i = 0; i < X.length; i++) R[i] = X[i] + Y[i]; return R; }
function scale(X, sr, si) { // cmul(x, s) entrywise, s = [sr, si]
  const R = new Float64Array(X.length);
  for (let i = 0; i < X.length; i += 2) { R[i] = cmulRe(X[i], X[i + 1], sr, si); R[i + 1] = cmulIm(X[i], X[i + 1], sr, si); }
  return R;
}
function identity(n) { const R = zeros(n); for (let i = 0; i < n; i++) R[2 * (i * n + i)] = 1.0; return R; }

// ---------------- phi
const C1 = 4.16666666666666019037e-02;
function sincosStandIn(x, plantC1) {
  const nq = Math.round(x * (2 / Math.PI));
  const y = x - nq * (Math.PI / 2);
  const ks = Math.sin(y);
  let kc = Math.cos(y);
  if (plantC1) { const z = y * y; kc += 1e-12 * C1 * z * z; }
  const q = ((nq % 4) + 4) % 4;
  return [[ks, kc], [kc, -ks], [-ks, -kc], [-kc, ks]][q];
}
function phiPlatform(L, sigma2) {
  const sf = Math.sqrt(1.0 / (2.0 * L)); const sigma = sigma2 / 2.0; const out = [];
  for (let m = 0; m < 2 * L; m++) { const q = 2.0 * Math.PI * m / L; const x = -q * sigma; out.push([Math.cos(x) * sf, Math.sin(x) * sf]); }
  return out;
}
function phiKernel(L, sigma2, plantC1 = false) {
  const sf = Math.sqrt(1.0 / (2.0 * L)); const out = []; const twoL = 2 * L;
  for (let m = 0; m < twoL; m++) {
    let r = (m * sigma2) % twoL; if (r < 0) r += twoL;
    const x = -((TWO_PI * r) / twoL);
    const [s, c] = sincosStandIn(x, plantC1);
    out.push([c * sf, s * sf]);
  }
  return out;
}
function pauliDot(a) { return [[a[2], 0.0], [a[0], -a[1]], [a[0], a[1]], [-a[2], 0.0]]; } // (s,t) = 2s + t

// ---------------- the Kraus route (draft section 1)
function buildA(PHI, axis) {
  const nq = PHI.length, n = 2 * nq, A = zeros(n), v = pauliDot(axis);
  for (let i = 0; i < nq; i++) for (let j = 0; j < nq; j++) {
    const pr = cmulRe(PHI[i][0], PHI[i][1], PHI[j][0], -PHI[j][1]), pi = cmulIm(PHI[i][0], PHI[i][1], PHI[j][0], -PHI[j][1]);
    for (let s = 0; s < 2; s++) for (let t = 0; t < 2; t++) {
      const [v0, v1] = v[2 * s + t]; const p = 2 * ((2 * i + s) * n + 2 * j + t);
      A[p] = pr * v0 - pi * v1; A[p + 1] = pr * v1 + pi * v0;
    }
  }
  return A;
}
function weights(h, expf) { const e = 2.0 * expf(-h) - 1.0; return [1.0 - Math.sqrt((1.0 + e) / 2.0), Math.sqrt((1.0 - e) / 2.0), e]; }
function kreadK(PHI, axis, c0, s1, opt = {}) {
  const n = 2 * PHI.length; const A = buildA(PHI, axis);
  const A2 = mul(A, A, n, { falling: opt.fallingA2 });
  const K0 = add(identity(n), scale(A2, opt.plusC0 ? c0 : -c0, 0.0));
  const K1 = scale(A, s1, 0.0);
  return { A, A2, K0, K1, n };
}
function kread(rho, K, opt = {}) {
  const n = K.n;
  const Y = mul(mul(K.K0, rho, n, { noskip: opt.noskip }), dag(K.K0, n), n, { noskip: opt.noskip });
  const rhoZ = opt.yOverRho ? Y : rho;
  const Z = mul(mul(K.K1, rhoZ, n, { noskip: opt.noskip }), opt.noDagK1 ? K.K1 : dag(K.K1, n), n, { noskip: opt.noskip });
  return add(Y, Z);
}

// ---------------- Block::read channel A (moving_read.rs, the instrument's order), on the same Float64Array layout
function m2mul(a, b) { // a, b: [[re,im] x4], (i,j) = 2i + j; r = a[i][0] b[0][j] + a[i][1] b[1][j]
  const r = [];
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
    const x = [cmulRe(...a[2 * i], ...b[j]), cmulIm(...a[2 * i], ...b[j])];
    const y = [cmulRe(...a[2 * i + 1], ...b[2 + j]), cmulIm(...a[2 * i + 1], ...b[2 + j])];
    r.push([x[0] + y[0], x[1] + y[1]]);
  }
  return r;
}
function blockRead(rho0, PHI, axis, tp) {
  const rho = Float64Array.from(rho0); const nq = PHI.length, n = 2 * nq; const sn = pauliDot(axis);
  const c = 1.0 - Math.sqrt(1.0 - tp);
  const a = new Float64Array(2 * 2 * n), bm = new Float64Array(2 * n * 2);
  for (let i = 0; i < nq; i++) { const pr = PHI[i][0], pi = -PHI[i][1];
    for (let s = 0; s < 2; s++) for (let col = 0; col < n; col++) { const q = 2 * ((2 * i + s) * n + col); const p = 2 * (s * n + col);
      a[p] += cmulRe(pr, pi, rho[q], rho[q + 1]); a[p + 1] += cmulIm(pr, pi, rho[q], rho[q + 1]); } }
  for (let row = 0; row < n; row++) for (let j = 0; j < nq; j++) for (let s = 0; s < 2; s++) { const q = 2 * (row * n + 2 * j + s); const p = 2 * (row * 2 + s);
    bm[p] += cmulRe(rho[q], rho[q + 1], PHI[j][0], PHI[j][1]); bm[p + 1] += cmulIm(rho[q], rho[q + 1], PHI[j][0], PHI[j][1]); }
  const m = [];
  for (let s = 0; s < 2; s++) for (let t = 0; t < 2; t++) { let ar = 0, ai = 0;
    for (let j = 0; j < nq; j++) { const p = 2 * (s * n + 2 * j + t); ar += cmulRe(a[p], a[p + 1], PHI[j][0], PHI[j][1]); ai += cmulIm(a[p], a[p + 1], PHI[j][0], PHI[j][1]); }
    m.push([ar, ai]); }
  const sms = m2mul(m2mul(sn, m), sn);
  const cc = c * c;
  const core = m.map((x, k) => { const u1 = [cmulRe(x[0], x[1], cc, 0.0), cmulIm(x[0], x[1], cc, 0.0)]; const y = sms[k]; const u2 = [cmulRe(y[0], y[1], tp, 0.0), cmulIm(y[0], y[1], tp, 0.0)]; return [u1[0] + u2[0], u1[1] + u2[1]]; });
  for (let i = 0; i < nq; i++) for (let s = 0; s < 2; s++) { const r = 2 * i + s;
    for (let j = 0; j < nq; j++) for (let t = 0; t < 2; t++) { const col = 2 * j + t;
      const pa = 2 * (s * n + col); const prr = cmulRe(PHI[i][0], PHI[i][1], a[pa], a[pa + 1]), pri = cmulIm(PHI[i][0], PHI[i][1], a[pa], a[pa + 1]);
      const pb = 2 * (r * 2 + t); const rpr = cmulRe(bm[pb], bm[pb + 1], PHI[j][0], -PHI[j][1]), rpi = cmulIm(bm[pb], bm[pb + 1], PHI[j][0], -PHI[j][1]);
      const k = core[2 * s + t]; const qr = cmulRe(PHI[i][0], PHI[i][1], k[0], k[1]), qi = cmulIm(PHI[i][0], PHI[i][1], k[0], k[1]);
      const er = cmulRe(qr, qi, PHI[j][0], -PHI[j][1]), ei = cmulIm(qr, qi, PHI[j][0], -PHI[j][1]);
      const q = 2 * (r * n + col);
      rho[q] = (rho[q] - (prr + rpr) * c) + er; rho[q + 1] = (rho[q + 1] - (pri + rpi) * c) + ei; } }
  return rho;
}

// ---------------- a stand-in walk: a random SU(2) per momentum, applied as Block::walk does
function su2(w, x, y, z) { return [[w, -z], [-y, -x], [y, -x], [w, z]]; }
function randomWalk(nq) { const B = []; for (let i = 0; i < nq; i++) { let q = [rnd() - .5, rnd() - .5, rnd() - .5, rnd() - .5]; const nn = Math.hypot(...q); q = q.map((v) => v / nn); B.push(su2(...q)); } return B; }
function m2dag(a) { return [[a[0][0], -a[0][1]], [a[2][0], -a[2][1]], [a[1][0], -a[1][1]], [a[3][0], -a[3][1]]]; }
function walk(rho, B) { const nq = B.length, n = 2 * nq;
  for (let i = 0; i < nq; i++) for (let j = 0; j < nq; j++) { const bj = m2dag(B[j]); const blk = [];
    for (let s = 0; s < 2; s++) for (let t = 0; t < 2; t++) { const q = 2 * ((2 * i + s) * n + 2 * j + t); blk.push([rho[q], rho[q + 1]]); }
    const r = m2mul(m2mul(B[i], blk), bj);
    for (let s = 0; s < 2; s++) for (let t = 0; t < 2; t++) { const q = 2 * ((2 * i + s) * n + 2 * j + t); rho[q] = r[2 * s + t][0]; rho[q + 1] = r[2 * s + t][1]; } } }
function pureVec(psi) { const n = psi.length, R = zeros(n); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const p = 2 * (i * n + j); R[p] = cmulRe(psi[i][0], psi[i][1], psi[j][0], -psi[j][1]); R[p + 1] = cmulIm(psi[i][0], psi[i][1], psi[j][0], -psi[j][1]); } return R; }
function fid(rho, psi) { const n = psi.length; let ar = 0, ai = 0;
  for (let i = 0; i < n; i++) { if (psi[i][0] === 0 && psi[i][1] === 0) continue; let rr = 0, ri = 0;
    for (let j = 0; j < n; j++) { const p = 2 * (i * n + j); rr += cmulRe(rho[p], rho[p + 1], psi[j][0], psi[j][1]); ri += cmulIm(rho[p], rho[p + 1], psi[j][0], psi[j][1]); }
    ar += cmulRe(psi[i][0], -psi[i][1], rr, ri); ai += cmulIm(psi[i][0], -psi[i][1], rr, ri); }
  return ar; }
function randState(L, kind) { // kind 0: one momentum (block_vec); 1: three momenta 2L/3 apart (class-like; needs 3 | L) or three drawn momenta
  const nq = 2 * L, psi = Array.from({ length: 2 * nq }, () => [0, 0]);
  let u = [[rnd() - .5, rnd() - .5], [rnd() - .5, rnd() - .5]]; const nu = Math.hypot(u[0][0], u[0][1], u[1][0], u[1][1]); u = u.map((c) => [c[0] / nu, c[1] / nu]);
  const qs = kind === 0 ? [Math.floor(rnd() * nq)] : (L % 3 === 0 ? [0, 1, 2].map((r) => (r * (2 * L / 3) + Math.floor(rnd() * nq)) % nq) : [0, 1, 2].map(() => Math.floor(rnd() * nq)));
  const lc = Math.floor(rnd() * 3);
  qs.forEach((qi, r) => { const ph = [Math.cos(-2 * Math.PI / 3 * lc * r), Math.sin(-2 * Math.PI / 3 * lc * r)];
    for (let s = 0; s < 2; s++) { psi[2 * qi + s][0] += cmulRe(ph[0], ph[1], ...u[s]); psi[2 * qi + s][1] += cmulIm(ph[0], ph[1], ...u[s]); } });
  let nn = 0; for (const c of psi) nn += c[0] * c[0] + c[1] * c[1]; nn = Math.sqrt(nn);
  return psi.map((c) => [c[0] / nn, c[1] / nn]);
}
const maxAbsDiff = (X, Y) => { let m = 0; for (let i = 0; i < X.length; i++) m = Math.max(m, Math.abs(X[i] - Y[i])); return m; };
const bitDiffs = (X, Y) => { let c = 0; for (let i = 0; i < X.length; i++) if (bits(X[i]) !== bits(Y[i])) c++; return c; };
const valDiffs = (X, Y) => { let c = 0; for (let i = 0; i < X.length; i++) if (X[i] !== Y[i]) c++; return c; };
const frob = (X) => { let s = 0; for (const x of X) s += x * x; return Math.sqrt(s); };
const kexp = (x) => nextUlp(Math.exp(x), (Number(bits(x) % 3n)) - 1); // a kernel-mode exp stand-in: within one ulp of the platform's

// ================================================================================================================
const out = [];
const P = (...a) => { const s = a.join(' '); out.push(s); console.log(s); };

// A. kraus's weights against the instrument's c and sqrt(2p), in bits, over h in (0, ln 2]
{
  let dc = 0, ds = 0, N = 1000000;
  for (let t = 0; t < N; t++) { const h = Math.LN2 * (t + 1) / N * (t % 2 ? rnd() : 1);
    const [c0, s1] = weights(h, Math.exp); const x = Math.exp(-h); const tp = 1.0 - x;
    if (bits(c0) !== bits(1.0 - Math.sqrt(1.0 - tp))) dc++; if (bits(s1) !== bits(Math.sqrt(tp))) ds++; }
  P(`A. weights: over ${N} h in (0, ln 2], c0 != the instrument's c in ${dc}; s1 != sqrt(2p) in ${ds}`);
  // XK-P4's planted c0 "1.0 - sqrt(1.0 - (1.0 - exp(-h)))"
  let dp = 0; for (let t = 0; t < N; t++) { const h = Math.LN2 * rnd(); const [c0] = weights(h, Math.exp); if (bits(c0) !== bits(1.0 - Math.sqrt(1.0 - (1.0 - Math.exp(-h))))) dp++; }
  P(`   XK-P4's planted c0 differs from kraus's in ${dp} of ${N}`);
  for (const h of [3 / 512, 5 / 512]) { const [c0, s1] = weights(h, Math.exp); const r = (1 - c0) ** 2 + s1 * s1 - 1; P(`   h = ${h}: c0 = ${c0}, s1 = ${s1}, (1 - c0)^2 + s1^2 - 1 = ${r.toExponential(3)} (${(r / U).toFixed(2)} u)`); }
  let worst = 0; for (let t = 0; t < N; t++) { const h = Math.LN2 * rnd(); const [c0, s1] = weights(h, Math.exp); worst = Math.max(worst, Math.abs((1 - c0) * (1 - c0) + s1 * s1 - 1)); }
  P(`   largest |(1 - c0)^2 + s1^2 - 1| over ${N} h: ${(worst / U).toFixed(2)} u`);
}

// B. Hermiticity of A, A2, K0, K1 in value
{
  let nA = 0, nK0 = 0, nK1 = 0, nb = 0, cases = 0;
  for (const L of [4, 8, 9, 16]) for (const axis of [[2 / 3, 2 / 3, 1 / 3], [0.6, 0.0, 0.8], [1 / Math.sqrt(3), 1 / Math.sqrt(3), 1 / Math.sqrt(3)]]) for (let r = 0; r < 4; r++) {
    const sigma2 = (18 * r + 1) % (2 * L); for (const PHI of [phiPlatform(L, sigma2), phiKernel(L, sigma2)]) {
      const [c0, s1] = weights(3 / 512, Math.exp); const K = kreadK(PHI, axis, c0, s1); const n = K.n;
      nA += valDiffs(K.A, dag(K.A, n)); nK0 += valDiffs(K.K0, dag(K.K0, n)); nK1 += valDiffs(K.K1, dag(K.K1, n)); nb += bitDiffs(K.K1, dag(K.K1, n)); cases++; } }
  P(`B. ${cases} (L, axis, sigma2, mode) cases: entries where X != X^dag in value: A ${nA}, K0 ${nK0}, K1 ${nK1}; K1 vs K1^dag in bits (signed zeros) ${nb}`);
}

// C. plants on the kread script's shape: 16 periods of kread then walk, RHO compared at periods 1, 2, 16
function runScript(L, axis, h, kind, opt, mode = 'platform', plantC1 = false, route = 'kread') {
  seed = BigInt(0x5358_2026 + 1009 * L + 7 * kind + Math.round(h * 512)); const B = randomWalk(2 * L); const psi = randState(L, kind);
  let rho = pureVec(psi); const snaps = {}; const fids = [];
  for (let b = 0; b < 16; b++) { const sigma2 = (18 * b + 1) % (2 * L);
    const PHI = mode === 'platform' ? phiPlatform(L, sigma2) : phiKernel(L, sigma2, plantC1);
    const ex = mode === 'platform' ? Math.exp : kexp;
    if (route === 'kread') { const [c0, s1] = weights(h, ex); rho = kread(rho, kreadK(PHI, axis, c0, s1, opt), opt); }
    else rho = blockRead(rho, PHI, axis, 1.0 - ex(-h));
    walk(rho, B); fids.push(fid(rho, psi)); if (b === 0 || b === 1 || b === 15) snaps[b + 1] = Float64Array.from(rho); }
  return { snaps, fids };
}
const AXES = { '(2,2,1)/3': [2 / 3, 2 / 3, 1 / 3], '(0.6,0,0.8)': [0.6, 0.0, 0.8], '(1,1,1)/sqrt3': [1 / Math.sqrt(3), 1 / Math.sqrt(3), 1 / Math.sqrt(3)] };
{
  const plants = { 'XK-P1 +c0': { plusC0: true }, 'XK-P2 K1 for K1^dag': { noDagK1: true }, 'XK-P3 skip dropped': { noskip: true }, 'XK-P6 A.mul(A) k falling': { fallingA2: true }, 'XK-P8 Y over RHO first': { yOverRho: true } };
  for (const [name, opt] of Object.entries(plants)) {
    let tot = 0, ent = 0, recs = 0, hit = 0;
    for (const L of [4, 8, 9, 16]) for (const [an, axis] of Object.entries(AXES)) for (const h of [3 / 512, 5 / 512]) for (const kind of [0, 1]) {
      const clean = runScript(L, axis, h, kind, {}); const pl = runScript(L, axis, h, kind, opt);
      let any = false; for (const t of [1, 2, 16]) { const d = bitDiffs(clean.snaps[t], pl.snaps[t]); tot += d; ent += clean.snaps[t].length; if (d) any = true; }
      recs++; if (any) hit++; }
    P(`C. ${name}: RHO parts differing in bits at periods 1, 2, 16: ${tot} of ${ent}; records with any difference ${hit} of ${recs}`);
  }
  // A2 itself under falling k
  let d = 0, e = 0; for (const L of [4, 8, 16]) { const PHI = phiPlatform(L, 3); const K = kreadK(PHI, AXES['(2,2,1)/3'], 0.01, 0.1); const K2 = kreadK(PHI, AXES['(2,2,1)/3'], 0.01, 0.1, { fallingA2: true }); d += bitDiffs(K.A2, K2.A2); e += K.A2.length; }
  P(`   XK-P6: A2 parts differing in bits ${d} of ${e} (L = 4, 8, 16, one sigma2)`);
}

// D. XK3: kernel mode against platform mode, kread, 16 periods; and XK-P5 (C1 moved 1e-12 relative, kernel mode only)
{
  for (const route of ['kread', 'read']) for (const plant of [false, true]) {
    let worst = 0, worstF = 0, worstL = 0;
    for (const L of [4, 8, 9, 16]) for (const [an, axis] of Object.entries(AXES)) for (const h of [3 / 512, 5 / 512]) for (const kind of [0, 1]) {
      const p = runScript(L, axis, h, kind, {}, 'platform', false, route); const k = runScript(L, axis, h, kind, {}, 'kernel', plant, route);
      for (const t of [1, 2, 16]) { const r = maxAbsDiff(p.snaps[t], k.snaps[t]) / (1.4e-14 * t); if (r > worst) { worst = r; worstL = L; } }
      p.fids.forEach((f, i) => { worstF = Math.max(worstF, Math.abs(f - k.fids[i]) / (1.4e-14 * (i + 1))); });
    }
    P(`D. XK3 ${route}${plant ? ' with XK-P5 (C1 moved)' : ''}: largest ratio to 1.4e-14 T on RHO parts ${worst.toExponential(3)} (L = ${worstL}); on fidelities ${worstF.toExponential(3)}`);
  }
}

// E. kread against Block::read (the instrument's order), one application on drawn pure and mixed states, and over 16 periods
{
  for (const L of [4, 8, 9, 16]) { let w1 = 0, wT = 0, wF = 0; const n = 4 * L;
    for (const [an, axis] of Object.entries(AXES)) for (const h of [3 / 512, 5 / 512]) for (const kind of [0, 1]) {
      const a = runScript(L, axis, h, kind, {}, 'platform', false, 'kread'); const b = runScript(L, axis, h, kind, {}, 'platform', false, 'read');
      w1 = Math.max(w1, maxAbsDiff(a.snaps[1], b.snaps[1])); wT = Math.max(wT, maxAbsDiff(a.snaps[16], b.snaps[16]) / 16);
      a.fids.forEach((f, i) => { wF = Math.max(wF, Math.abs(f - b.fids[i]) / (i + 1)); }); }
    // random mixed states, one application, no walk
    let wm = 0; for (let t = 0; t < 20; t++) { const G = zeros(n); for (let i = 0; i < G.length; i++) G[i] = rnd() - 0.5; let R = mul(G, dag(G, n), n); let tr = 0; for (let i = 0; i < n; i++) tr += R[2 * (i * n + i)]; R = scale(R, 1 / tr, 0);
      const sigma2 = Math.floor(rnd() * 4 * L) - 2 * L; const PHI = phiPlatform(L, sigma2); const h = [3 / 512, 5 / 512][t % 2]; const [c0, s1] = weights(h, Math.exp);
      const x = kread(R, kreadK(PHI, AXES['(2,2,1)/3'], c0, s1)); const y = blockRead(R, PHI, AXES['(2,2,1)/3'], 1.0 - Math.exp(-h)); wm = Math.max(wm, maxAbsDiff(x, y) / Math.max(...R.map(Math.abs))); }
    const c0 = weights(5 / 512, Math.exp)[0], s1 = weights(5 / 512, Math.exp)[1];
    const bound = 2 * Math.SQRT2 * (n + 2) * (1 + 6 * c0 + 4 * s1 * s1) + 4;
    P(`E. L = ${L} (n = ${n}): |kread - Block::read| one application, pure ${(w1 / U).toFixed(2)} u, mixed (relative to max|rho|) ${(wm / U).toFixed(2)} u; per period over 16: ${(wT / U).toFixed(2)} u; fidelity per period ${(wF / U).toFixed(2)} u; derived one-application bound ${bound.toFixed(1)} u = ${(bound * U).toExponential(2)}; G0 (iii)'s 1e-15 = ${(1e-15 / U).toFixed(2)} u`);
  }
}

// F. the plane at d = +1 in floats: is 2 sigma an integer? (Plane::sigma's own arithmetic, front sums for V-C and the frame list)
{
  const vc = [1, 1, 2, 1, 1, 1, 1, 2, 1, 1, 1, 1, 2, 1, 1].map((s) => 3 * s); const frame = [1, 1, 2, 1, 1];
  const fp = (subs) => subs.reduce((a, s) => a + s / 2.0, 0); const fpart = (subs, j) => subs.slice(0, j).reduce((a, s) => a + s / 2.0, 0);
  for (const [name, subs] of [['V-C', vc], ['frame', frame]]) for (const place of [0, 1, 2]) for (const L of [4, 8, 16]) {
    let bad = 0, first = null; for (let b = 0; b < 16; b++) { const s = fp(subs) * b + fpart(subs, place); let sg = (0.0 + 1.0 / 3.0 * s) % L; if (sg < 0) sg += L;
      if (2 * sg !== Math.round(2 * sg)) { bad++; if (first === null) first = `b = ${b}: 2 sigma = ${2 * sg}`; } }
    P(`F. ${name} place ${place}, d = +1, L = ${L}: 2 sigma not an integer at ${bad} of 16 periods${first ? ' (first ' + first + ')' : ''}`);
  }
}
import { writeFileSync } from 'node:fs';
writeFileSync(new URL('./kread_check.txt', import.meta.url), out.join('\n') + '\n');
