// ww_estimator.mjs -- WATER-WALK-1's estimator (WATER_WALK1_PREREG.md section 5, "The estimator and the runs"): the
// one-beat transfer H(k) column by column from the starts' Fourier amplitudes after one beat, divided by a, by
// compensated sums; its eigenvalues by Hessenberg reduction and shifted QR; per beat, a rate per |k|^2 is
// -ln|lambda| / |k|^2 and a speed |arg lambda| / |k|, cells a beat. Node only; the wave tables are ww_lib's correctly
// rounded ones, and Math.log, Math.atan2, Math.hypot and Math.sqrt are this Mac's (the reads are printed at 17 digits
// and graded against margins of 1e-8 and wider, far above their last bits).
import { waves, DIRS } from './ww_lib.mjs';

// ------------------------------------------------------------------------------------------- compensated dot products
// TwoSum (Knuth) and TwoProduct (Dekker, no fused multiply-add): the error-free transformations of Ogita, Rump and
// Oishi's Dot2, so a dot product is as if computed in twice the working precision, then rounded.
const SPLIT = 134217729; // 2^27 + 1
function twoSum(a, b) { const s = a + b; const z = s - a; return [s, (a - (s - z)) + (b - z)]; }
function split(a) { const c = SPLIT * a; const h = c - (c - a); return [h, a - h]; }
function twoProd(a, b) {
  const p = a * b;
  const [ah, al] = split(a), [bh, bl] = split(b);
  return [p, al * bl - (((p - ah * bh) - al * bh) - ah * bl)];
}
export function dot2(x, y) {
  let s = 0, c = 0;
  for (let i = 0; i < x.length; i++) {
    const [p, pe] = twoProd(x[i], y[i]);
    const [t, te] = twoSum(s, p);
    s = t; c += pe + te;
  }
  return s + c;
}

/**
 * The Fourier amplitude (1/N) sum_x v_m(x) exp(-i k . x) of each component m of a state (rho taken as rho - 1, exact
 * near 1), k = n (2 pi/L) d on the box. Returns [[re, im], ...] per component.
 */
export function project(state, nv, box, L, dir, n) {
  const [nx, ny, nz] = box;
  const N = nx * ny * nz;
  const d = DIRS[dir];
  const { c, s } = waves(L);
  const cs = new Float64Array(N), sn = new Float64Array(N);
  let i = 0;
  for (let z = 0; z < nz; z++) for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++, i++) {
    const p = (((n * (d[0] * x + d[1] * y + d[2] * z)) % L) + L) % L;
    cs[i] = c[p]; sn[i] = -s[p];
  }
  const out = [];
  const v = new Float64Array(N);
  for (let m = 0; m < nv; m++) {
    for (let j = 0; j < N; j++) v[j] = m === 0 ? state[j * nv] - 1 : state[j * nv + m];
    out.push([dot2(v, cs) / N, dot2(v, sn) / N]);
  }
  return out;
}

// ------------------------------------------------------------------------------------------- complex arithmetic
const cadd = (a, b) => [a[0] + b[0], a[1] + b[1]];
const csub = (a, b) => [a[0] - b[0], a[1] - b[1]];
const cmul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
const cconj = (a) => [a[0], -a[1]];
const cabs = (a) => Math.hypot(a[0], a[1]);
const cdiv = (a, b) => { const d = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; };
const csqrt = (a) => { const r = cabs(a); const re = Math.sqrt((r + a[0]) / 2); const im = Math.sqrt(Math.max(0, (r - a[0]) / 2)); return [re, a[1] < 0 ? -im : im]; };

/** Householder reduction of a complex matrix to upper Hessenberg form (similar, unitary). */
function hessenberg(A) {
  const n = A.length;
  const H = A.map((r) => r.map((z) => [z[0], z[1]]));
  for (let k = 0; k < n - 2; k++) {
    const x = []; for (let i = k + 1; i < n; i++) x.push(H[i][k]);
    const alpha = Math.sqrt(x.reduce((s, z) => s + z[0] * z[0] + z[1] * z[1], 0));
    if (alpha === 0) continue;
    const a0 = cabs(x[0]);
    const ph = a0 === 0 ? [1, 0] : [x[0][0] / a0, x[0][1] / a0];
    const v = x.map((z) => [z[0], z[1]]);
    v[0] = cadd(v[0], [ph[0] * alpha, ph[1] * alpha]);
    const vn = Math.sqrt(v.reduce((s, z) => s + z[0] * z[0] + z[1] * z[1], 0));
    if (vn === 0) continue;
    for (const z of v) { z[0] /= vn; z[1] /= vn; }
    // H = (I - 2 v v*) H (I - 2 v v*), on rows and columns k+1..n-1
    for (let j = 0; j < n; j++) {
      let t = [0, 0]; for (let i = 0; i < v.length; i++) t = cadd(t, cmul(cconj(v[i]), H[k + 1 + i][j]));
      for (let i = 0; i < v.length; i++) H[k + 1 + i][j] = csub(H[k + 1 + i][j], cmul([2 * v[i][0], 2 * v[i][1]], t));
    }
    for (let i = 0; i < n; i++) {
      let t = [0, 0]; for (let j = 0; j < v.length; j++) t = cadd(t, cmul(H[i][k + 1 + j], v[j]));
      for (let j = 0; j < v.length; j++) H[i][k + 1 + j] = csub(H[i][k + 1 + j], cmul(t, [2 * v[j][0], -2 * v[j][1]]));
    }
  }
  return H;
}

/** Eigenvalues of a small complex matrix: Hessenberg reduction, then shifted QR (Wilkinson's shift, Givens rotations)
 *  with deflation. Degenerate pairs stay together; nothing is solved from a characteristic polynomial. */
export function eig(A) {
  const H = hessenberg(A);
  const n = H.length;
  const ev = [];
  let hi = n - 1, iter = 0;
  const eps = 2 ** -52;
  while (hi >= 0) {
    if (hi === 0) { ev.push(H[0][0]); hi--; continue; }
    // deflate where a subdiagonal is negligible: below one unit of its diagonal neighbours, or, after 30 steps without
    // progress (a cluster of nearly equal eigenvalues stalls the shifted step), below 1e-12 of them
    let l = hi;
    const tol = iter > 30 ? 1e-12 : eps;
    while (l > 0) {
      const sub = cabs(H[l][l - 1]);
      if (sub <= tol * (cabs(H[l][l]) + cabs(H[l - 1][l - 1]))) { H[l][l - 1] = [0, 0]; break; }
      l--;
    }
    if (l === hi) { ev.push(H[hi][hi]); hi--; iter = 0; continue; }
    // an active block of two: its eigenvalues in closed form, (a + d)/2 +- sqrt(((a - d)/2)^2 + b c). A degenerate pair
    // split by rounding leaves the shifted step without progress there, so the block is solved and deflated whole.
    if (l === hi - 1) {
      const a2 = H[l][l], b2 = H[l][hi], c2 = H[hi][l], d2 = H[hi][hi];
      const m = [(a2[0] + d2[0]) / 2, (a2[1] + d2[1]) / 2], p = [(a2[0] - d2[0]) / 2, (a2[1] - d2[1]) / 2];
      const r = csqrt(cadd(cmul(p, p), cmul(b2, c2)));
      ev.push(cadd(m, r), csub(m, r));
      hi -= 2; iter = 0; continue;
    }
    if (++iter > 200) throw new Error('QR did not converge');
    // Wilkinson's shift from the trailing 2x2 of the active block l..hi
    const a = H[hi - 1][hi - 1], b = H[hi - 1][hi], c = H[hi][hi - 1], d = H[hi][hi];
    const tr = cadd(a, d), det = csub(cmul(a, d), cmul(b, c));
    const disc = csqrt(csub(cmul(tr, tr), [4 * det[0], 4 * det[1]]));
    const m1 = [(tr[0] + disc[0]) / 2, (tr[1] + disc[1]) / 2], m2 = [(tr[0] - disc[0]) / 2, (tr[1] - disc[1]) / 2];
    let mu = cabs(csub(m1, d)) < cabs(csub(m2, d)) ? m1 : m2;
    if (iter % 11 === 10) mu = cadd(mu, [cabs(H[hi][hi - 1]), 0]); // an exceptional shift now and then
    // one QR step on H[l..hi] - mu I by Givens rotations
    for (let i = l; i <= hi; i++) H[i][i] = csub(H[i][i], mu);
    const rots = [];
    for (let k = l; k < hi; k++) {
      const x = H[k][k], y = H[k + 1][k];
      const r = Math.hypot(cabs(x), cabs(y));
      const cc = r === 0 ? [1, 0] : [x[0] / r, x[1] / r], ss = r === 0 ? [0, 0] : [y[0] / r, y[1] / r];
      // G = [[conj(cc), conj(ss)], [-ss, cc]] applied to rows k, k+1
      for (let j = k; j < n; j++) {
        const u = H[k][j], w = H[k + 1][j];
        H[k][j] = cadd(cmul(cconj(cc), u), cmul(cconj(ss), w));
        H[k + 1][j] = csub(cmul(cc, w), cmul(ss, u));
      }
      rots.push([cc, ss]);
    }
    for (let k = l; k < hi; k++) {
      const [cc, ss] = rots[k - l];
      // columns k, k+1 times G^*
      for (let i = 0; i <= Math.min(hi, k + 2); i++) {
        const u = H[i][k], w = H[i][k + 1];
        H[i][k] = cadd(cmul(u, cc), cmul(w, ss));
        H[i][k + 1] = csub(cmul(w, cconj(cc)), cmul(u, cconj(ss)));
      }
    }
    for (let i = l; i <= hi; i++) H[i][i] = cadd(H[i][i], mu);
  }
  return ev;
}

/** |k| of the box wavevector n (2 pi/L) d. */
export const kmag = (L, dir, n) => (n * 2 * Math.PI / L) * Math.hypot(...DIRS[dir]);
export const rate = (lam, k) => -Math.log(cabs(lam)) / (k * k);
export const speed = (lam, k) => Math.abs(Math.atan2(lam[1], lam[0])) / k;

/**
 * H(k) from the one-beat states of the starts: `cols[c]` is the state after one beat from the start with the wave in
 * component `comps[c]` (component indices), amplitude a. H[m][c] = 2 amp_m / a (the factor 2 from the projection of
 * the cosine). `rows` are the components read.
 */
export function transfer(cols, comps, rows, nv, box, L, dir, n, a) {
  const H = rows.map(() => comps.map(() => [0, 0]));
  comps.forEach((_, c) => {
    const amp = project(cols[c], nv, box, L, dir, n);
    rows.forEach((m, r) => { H[r][c] = [2 * amp[m][0] / a, 2 * amp[m][1] / a]; });
  });
  return H;
}

/** The flow arms' 4 x 4 transfer split into the sound pair (the two of largest |arg|) and the two shear eigenvalues. */
export function flowModes(H, k) {
  const ev = eig(H).map((z) => ({ z, arg: Math.abs(Math.atan2(z[1], z[0])) }));
  ev.sort((p, q) => p.arg - q.arg);
  const shear = [rate(ev[0].z, k), rate(ev[1].z, k)].sort((p, q) => p - q);
  const sound = (speed(ev[2].z, k) + speed(ev[3].z, k)) / 2;
  return { ev: ev.map((e) => e.z), shear, sound, soundPair: [speed(ev[2].z, k), speed(ev[3].z, k)] };
}

/** CARRY's closed 2 x 2 sector (j, Pi): the shear eigenvalue is the one of larger modulus, the one that tends to 1 as
 *  k -> 0 (the conserved momentum's); the other tends to the keep. */
export function carryShear(H2, k) {
  const ev = eig(H2);
  ev.sort((p, q) => cabs(q) - cabs(p));
  return { ev, shear: rate(ev[0], k) };
}
