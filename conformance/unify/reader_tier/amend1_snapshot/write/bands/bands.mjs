// RCA-GAUGE-CONE-1 host. Stake: ../RCA_GAUGE_CONE1_STAKE.md, definitions: ../RCA_GAUGE_CONE1_AMENDMENT1.md.
// Referee algebra (6 x 6, double precision) and the kernel kernel_relational_simd.wasm for G-GC0.
// Historical replay only. The six-component field failed the physical gates.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const HERE = dirname(fileURLToPath(import.meta.url));
const THETA = Math.PI / 24, QW = -1 / 3, MIX = 0.25;
const MASK = { A: 0x4a52, B: 0x318c };

// ---------- complex matrices ----------
const mat = n => ({ n, re: new Float64Array(n * n), im: new Float64Array(n * n) });
const eye = n => { const A = mat(n); for (let i = 0; i < n; i++) A.re[i * n + i] = 1; return A; };
const copy = A => ({ n: A.n, re: A.re.slice(), im: A.im.slice() });
function mul(A, B) {
  const n = A.n, C = mat(n);
  for (let i = 0; i < n; i++) for (let k = 0; k < n; k++) {
    const ar = A.re[i * n + k], ai = A.im[i * n + k];
    if (ar === 0 && ai === 0) continue;
    for (let j = 0; j < n; j++) {
      const br = B.re[k * n + j], bi = B.im[k * n + j];
      C.re[i * n + j] += ar * br - ai * bi; C.im[i * n + j] += ar * bi + ai * br;
    }
  }
  return C;
}
function dag(A) {
  const n = A.n, C = mat(n);
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { C.re[i * n + j] = A.re[j * n + i]; C.im[i * n + j] = -A.im[j * n + i]; }
  return C;
}
function axpy(C, A, sr, si) { // C += (sr + i si) A
  for (let t = 0; t < A.re.length; t++) { C.re[t] += sr * A.re[t] - si * A.im[t]; C.im[t] += sr * A.im[t] + si * A.re[t]; }
}

// Shifted QR for a normal matrix. Returns eigenvalues and orthonormal eigenvectors (columns of Z).
function eigNormal(U0) {
  const n = U0.n, A = copy(U0), Z = eye(n);
  let m = n, iter = 0;
  const cs = new Float64Array(n * n), sr = new Float64Array(n * n), si = new Float64Array(n * n);
  while (m > 1) {
    let off = 0;
    for (let j = 0; j < m - 1; j++) off += A.re[(m - 1) * n + j] ** 2 + A.im[(m - 1) * n + j] ** 2;
    if (off < 1e-30) { m--; iter = 0; continue; }
    if (++iter > 500) throw new Error("eigNormal: no convergence");
    // Wilkinson shift
    const a = [A.re[(m - 2) * n + m - 2], A.im[(m - 2) * n + m - 2]], b = [A.re[(m - 2) * n + m - 1], A.im[(m - 2) * n + m - 1]];
    const c = [A.re[(m - 1) * n + m - 2], A.im[(m - 1) * n + m - 2]], d = [A.re[(m - 1) * n + m - 1], A.im[(m - 1) * n + m - 1]];
    const hr = (a[0] - d[0]) / 2, hi = (a[1] - d[1]) / 2;
    let dr = hr * hr - hi * hi + b[0] * c[0] - b[1] * c[1], di = 2 * hr * hi + b[0] * c[1] + b[1] * c[0];
    const mag = Math.hypot(dr, di); let qr = Math.sqrt((mag + dr) / 2), qi = Math.sqrt(Math.max(0, (mag - dr) / 2)); if (di < 0) qi = -qi;
    const mr = (a[0] + d[0]) / 2, mi = (a[1] + d[1]) / 2;
    const e1 = [mr + qr, mi + qi], e2 = [mr - qr, mi - qi];
    let mu = Math.hypot(e1[0] - d[0], e1[1] - d[1]) < Math.hypot(e2[0] - d[0], e2[1] - d[1]) ? e1 : e2;
    if (iter % 37 === 0) mu = [mu[0] + 0.3 * Math.cos(iter), mu[1] + 0.3 * Math.sin(iter)];
    for (let i = 0; i < m; i++) { A.re[i * n + i] -= mu[0]; A.im[i * n + i] -= mu[1]; }
    // Givens QR on the active block: zero A[i][j], i > j, by rotating rows j, i
    let nr = 0;
    for (let j = 0; j < m - 1; j++) for (let i = j + 1; i < m; i++) {
      const xr = A.re[j * n + j], xi = A.im[j * n + j], yr = A.re[i * n + j], yi = A.im[i * n + j];
      const ny = Math.hypot(yr, yi);
      if (ny === 0) { cs[nr] = 1; sr[nr] = 0; si[nr] = 0; nr++; continue; }
      const nx = Math.hypot(xr, xi), r = Math.hypot(nx, ny);
      // G = [[c, s], [-conj(s), c]], c real
      let cc, sR, sI;
      if (nx === 0) { cc = 0; sR = yr / ny; sI = -yi / ny; }
      else { cc = nx / r; const pr = xr / nx, pi = xi / nx; sR = (pr * yr + pi * yi) / r; sI = (pi * yr - pr * yi) / r; }
      cs[nr] = cc; sr[nr] = sR; si[nr] = sI; nr++;
      for (let k = j; k < m; k++) {
        const ur = A.re[j * n + k], ui = A.im[j * n + k], vr = A.re[i * n + k], vi = A.im[i * n + k];
        A.re[j * n + k] = cc * ur + sR * vr - sI * vi; A.im[j * n + k] = cc * ui + sR * vi + sI * vr;
        A.re[i * n + k] = -(sR * ur + sI * ui) + cc * vr; A.im[i * n + k] = -(sR * ui - sI * ur) + cc * vi;
      }
    }
    // A = R G^dagger..., Z = Z G^dagger...
    nr = 0;
    for (let j = 0; j < m - 1; j++) for (let i = j + 1; i < m; i++) {
      const cc = cs[nr], sR = sr[nr], sI = si[nr]; nr++;
      if (cc === 1 && sR === 0 && sI === 0) continue;
      for (const [M, rows] of [[A, m], [Z, n]]) for (let k = 0; k < rows; k++) {
        const ur = M.re[k * n + j], ui = M.im[k * n + j], vr = M.re[k * n + i], vi = M.im[k * n + i];
        // col_j' = c col_j + conj(s) col_i ; col_i' = -s col_j + c col_i
        M.re[k * n + j] = cc * ur + sR * vr + sI * vi; M.im[k * n + j] = cc * ui + sR * vi - sI * vr;
        M.re[k * n + i] = -(sR * ur - sI * ui) + cc * vr; M.im[k * n + i] = -(sR * ui + sI * ur) + cc * vi;
      }
    }
    for (let i = 0; i < m; i++) { A.re[i * n + i] += mu[0]; A.im[i * n + i] += mu[1]; }
  }
  // Rayleigh values and residual
  const UZ = mul(U0, Z), lr = new Float64Array(n), li = new Float64Array(n);
  let res = 0;
  for (let c = 0; c < n; c++) {
    let pr = 0, pi = 0;
    for (let k = 0; k < n; k++) { pr += Z.re[k * n + c] * UZ.re[k * n + c] + Z.im[k * n + c] * UZ.im[k * n + c]; pi += Z.re[k * n + c] * UZ.im[k * n + c] - Z.im[k * n + c] * UZ.re[k * n + c]; }
    lr[c] = pr; li[c] = pi;
    for (let k = 0; k < n; k++) res = Math.max(res, Math.hypot(UZ.re[k * n + c] - (pr * Z.re[k * n + c] - pi * Z.im[k * n + c]), UZ.im[k * n + c] - (pr * Z.im[k * n + c] + pi * Z.re[k * n + c])));
  }
  if (res > 1e-11) throw new Error("eigNormal residual " + res);
  return { lr, li, Z, res };
}

// ---------- the operator ----------
const HOPS = [[0, 1], [1, 1], [2, 2], [1, 1], [0, 1], [1, 1], [2, 1], [0, 2], [2, 1], [1, 1], [2, 1], [0, 1], [1, 2], [0, 1], [2, 1]];
function sigma(a) {
  const S = mat(6);
  for (let c = 0; c < 3; c++) {
    if (a === 0) { S.re[c * 6 + 3 + c] = 1; S.re[(3 + c) * 6 + c] = 1; }
    else if (a === 1) { S.im[c * 6 + 3 + c] = -1; S.im[(3 + c) * 6 + c] = 1; }
    else { S.re[c * 6 + c] = 1; S.re[(3 + c) * 6 + 3 + c] = -1; }
  }
  return S;
}
const SIG = [sigma(0), sigma(1), sigma(2)];
function encounter() {
  const layer = (alpha, cross) => {
    const M = mat(6), c = Math.cos(alpha), s = Math.sin(alpha);
    for (let k = 0; k < 3; k++) {
      const a = k, b = 3 + (cross ? (k + 1) % 3 : k);
      M.re[a * 6 + a] = c; M.re[a * 6 + b] = -s; M.re[b * 6 + a] = s; M.re[b * 6 + b] = c;
    }
    return M;
  };
  return mul(layer(THETA * MIX, 1), layer(THETA * QW, 0));
}
const ENC = encounter();
function hopMat(a, w, ka) {
  const M = mat(6), c = Math.cos(w * ka), s = Math.sin(w * ka);
  for (let i = 0; i < 6; i++) M.re[i * 6 + i] = c;
  axpy(M, SIG[a], 0, -s);
  return M;
}
// P[h] = step_{h-1} ... step_0 (before hop h), Q[h] = step_14 ... step_h; Q[h] P[h] = U.
// A sigma_a entered between them sits beside hop h's own travel, with which it commutes.
function chain(k, mask = MASK.B) {
  const P = [], Q = new Array(15), steps = [];
  let acc = eye(6);
  for (let h = 0; h < 15; h++) {
    const [a, w] = HOPS[h];
    let s = hopMat(a, w, k[a]);
    if ((mask >> h) & 1) s = mul(ENC, s);
    steps.push(s); P.push(acc); acc = mul(s, acc);
  }
  const U = acc;
  acc = eye(6);
  for (let h = 14; h >= 0; h--) { acc = mul(acc, steps[h]); Q[h] = acc; }
  return { P, Q, U };
}
function bands(U) {
  const e = eigNormal(U), n = U.n, om = new Float64Array(n);
  for (let i = 0; i < n; i++) om[i] = -Math.atan2(e.li[i], e.lr[i]);
  return { ...e, om };
}
const elt = (A, i, j) => [A.re[i * A.n + j], A.im[i * A.n + j]];
// scratch check: the band rows of RCA_GAUGE_CONE1_RESULTS.md section 2 at the old places (bit h after hop h)
// and at the amended places (bit h+1 after hop h), same referee algebra.
function chainAt(k, mask, shift) {
  let acc = eye(6);
  for (let h = 0; h < 15; h++) {
    const [a, w] = HOPS[h];
    let s = hopMat(a, w, k[a]);
    if ((mask >> (h + shift)) & 1) s = mul(ENC, s);
    acc = mul(s, acc);
  }
  return acc;
}
const rows = [["0", [0,0,0]], ["0.01 x", [0.01,0,0]], ["0.01 y", [0,0.01,0]], ["0.01 z", [0,0,0.01]], ["(pi/288) y", [0,Math.PI/288,0]]];
for (const [name, k] of rows) {
  const o = Array.from(bands(chainAt(k, MASK.B, 0)).om).sort((p,q)=>p-q);
  const n = Array.from(bands(chainAt(k, MASK.B, 1)).om).sort((p,q)=>p-q);
  const d = Math.max(...o.map((x,i)=>Math.abs(x-n[i])));
  console.log(name.padEnd(11), "old", o.map(x=>x.toFixed(6)).join(" "), "| amended", n.map(x=>x.toFixed(6)).join(" "), "| max diff", d.toExponential(3));
}
for (const [name, k] of rows) {
  const o = Array.from(bands(chainAt(k, MASK.B, 0)).om).sort((p,q)=>p-q);
  const n = Array.from(bands(chainAt(k, MASK.B, 1)).om).sort((p,q)=>p-q);
  console.log(name.padEnd(11), "middle pair old", o[2].toExponential(12), o[3].toExponential(12), "amended", n[2].toExponential(12), n[3].toExponential(12), "diff", Math.abs(o[3]-n[3]).toExponential(2));
}
