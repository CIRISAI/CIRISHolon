// RCA-GAUGE-CONE-1 host. Stake: ../RCA_GAUGE_CONE1_STAKE.md, definitions: ../RCA_GAUGE_CONE1_AMENDMENT1.md.
// Referee algebra (6 x 6, double precision) and the kernel kernel_relational_simd.wasm for G-GC0.
// Historical replay only. The six-component field failed the physical gates.
// Places amendment (SPEC_READER_AMEND1.md item 2.2, commit baa0639e): copy of legacy.mjs whose encounter after hop h reads bit h + 1 of the mask,
// the pulse after h + 1 sub-steps in the mask's own count (Lean's strata). PAIR_B: ENC after the shift of 0-based hops 1, 2, 6, 7, 11, 12.
// PAIR_A: after hops 0, 3, 5, 8, 10, 13. Kernel: engine/kernel/kernel_relational_simd.wasm as rebuilt by the amendment (c6195249...).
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
    if ((mask >> (h + 1)) & 1) s = mul(ENC, s);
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
const inBasis = (Zl, M, Zr) => mul(dag(Zl), mul(M, Zr));

// second-order sea sum for one k given first-order matrices in eigenbases.
// a[m][n] = <m,k'|V1|n,k>, b[n][m] = <n,k|V1'|m,k'>; lam, lamp eigenvalues at k, k'.
function pairSum(b, a, B, Bp) {
  let sr = 0, si = 0;
  for (let n = 0; n < 6; n++) {
    if (!(B.om[n] < 0)) continue;
    const lnr = B.lr[n], lni = B.li[n];
    for (let m = 0; m < 6; m++) {
      const [br, bi] = elt(b, n, m), [ar, ai] = elt(a, m, n);
      const wr = br * ar - bi * ai, wi = br * ai + bi * ar;
      const lmr = Bp.lr[m], lmi = Bp.li[m];
      let dr, di, f;
      if (Bp.om[m] < 0) { // sea-sea: -i W / (2 ln lm)
        dr = 2 * (lnr * lmr - lni * lmi); di = 2 * (lnr * lmi + lni * lmr); f = -1;
      } else { // i W / (ln (ln - lm))
        const er = lnr - lmr, ei = lni - lmi; dr = lnr * er - lni * ei; di = lnr * ei + lni * er; f = 1;
      }
      const den = dr * dr + di * di, tr = (wr * dr + wi * di) / den, ti = (wi * dr - wr * di) / den;
      sr += f * -ti; si += f * tr; // times i
    }
  }
  return [sr, si];
}
function diagSum(V2, B) { // sum_F i <n|V2|n> / ln
  const M = inBasis(B.Z, V2, B.Z); let sr = 0, si = 0;
  for (let n = 0; n < 6; n++) {
    if (!(B.om[n] < 0)) continue;
    const [vr, vi] = elt(M, n, n), lr = B.lr[n], li = B.li[n];
    const tr = vr * lr + vi * li, ti = vi * lr - vr * li; // / ln (|ln| = 1)
    sr += -ti; si += tr;
  }
  return [sr, si];
}
const AHOPS = a => HOPS.map((h, i) => [i, h[0], h[1]]).filter(h => h[1] === a);

// uniform A on axis a at k: returns K00 pieces and Z_E(Omega) terms
function uniformAt(k, a, Omegas, opts = {}) {
  const C = chain(k), B = bands(C.U), hops = AHOPS(a), S = SIG[a];
  const V1 = mat(6), V2 = mat(6);
  let w2 = 0;
  const SP = hops.map(([h]) => mul(S, C.P[h]));
  hops.forEach(([h, , w], t) => { axpy(V1, mul(C.Q[h], SP[t]), 0, w); w2 += w * w; });
  axpy(V2, C.U, -w2 / 2, 0);
  for (let t = 0; t < hops.length; t++) for (let u = t + 1; u < hops.length; u++) {
    const [h, , w] = hops[t], [hp, , wp] = hops[u];
    const mid = mul(C.P[hp], dag(C.P[h]));
    axpy(V2, mul(C.Q[hp], mul(S, mul(mid, SP[t]))), -w * wp, 0);
  }
  const v = inBasis(B.Z, V1, B.Z);
  const [dr] = diagSum(V2, B), [pr] = pairSum(v, v, B, B);
  const ZE = Omegas.map(() => 0);
  for (let n = 0; n < 6; n++) if (B.om[n] < 0) for (let m = 0; m < 6; m++) if (!(B.om[m] < 0)) {
    const [vr, vi] = elt(v, m, n), D = B.om[m] - B.om[n];
    const l2 = (B.lr[m] - B.lr[n]) ** 2 + (B.li[m] - B.li[n]) ** 2;
    const h2 = (vr * vr + vi * vi) * D * D / l2;
    Omegas.forEach((Om, i) => { ZE[i] += 2 * h2 / (D * (D * D - Om * Om)); });
  }
  let seaE = 0; for (let n = 0; n < 6; n++) if (B.om[n] < 0) seaE += B.om[n];
  return { dia: 2 * dr, para: 2 * pr, ZE, B, seaE };
}
// a cos(q r_b) on axis-a hops at k: returns 4 E_2 contribution (real part) and its dia part
function staticAt(k, a, b, q, C, B, flip = -1) {
  const hops = AHOPS(a), S = SIG[a];
  const sgn = hops.map((_, t) => (t === flip ? -1 : 1));
  const SP = hops.map(([h]) => mul(S, C.P[h]));
  const V2 = mat(6); let w2 = 0; hops.forEach(([, , w]) => { w2 += w * w; });
  axpy(V2, C.U, -w2 / 4, 0);
  let pr = 0;
  for (const s of [1, -1]) {
    const kp = k.slice(); kp[b] += s * q;
    const Cp = chain(kp), Bp = bands(Cp.U);
    const up = mat(6), dn = mat(6);
    hops.forEach(([h, , w], t) => {
      axpy(up, mul(Cp.Q[h], SP[t]), 0, sgn[t] * w / 2);
      axpy(dn, mul(C.Q[h], mul(S, Cp.P[h])), 0, sgn[t] * w / 2);
    });
    pr += pairSum(inBasis(B.Z, dn, Bp.Z), inBasis(Bp.Z, up, B.Z), B, Bp)[0];
    for (let t = 0; t < hops.length; t++) for (let u = t + 1; u < hops.length; u++) {
      const [h, , w] = hops[t], [hp, , wp] = hops[u];
      const mid = mul(Cp.P[hp], dag(Cp.P[h]));
      axpy(V2, mul(C.Q[hp], mul(S, mul(mid, SP[t]))), -sgn[t] * sgn[u] * w * wp / 4, 0);
    }
  }
  const [dr] = diagSum(V2, B);
  return { K: 4 * (dr + pr), dia: 4 * dr };
}

function* grid(L) {
  const kap = 2 * Math.PI / L;
  for (let x = 0; x < L; x++) for (let y = 0; y < L; y++) for (let z = 0; z < L; z++) yield [kap * x, kap * y, kap * z];
}
const lowestPos = k => { const B = bands(chain(k).U); let m = Infinity; for (const o of B.om) if (o > 0 && o < m) m = o; return m; };
const fmt = (x, d = 10) => (typeof x === "number" ? x.toExponential(d) : String(x));
const log = (...a) => console.log(...a);

// ---------- G-GC0: kernel against U(k) ----------
async function gateKernel() {
  const bytes = readFileSync(join(HERE, "../../../engine/kernel/kernel_relational_simd.wasm"));
  const { instance } = await WebAssembly.instantiate(bytes, {});
  const K = instance.exports;
  let worst = 0, plant = Infinity;
  for (const L of [6, 12, 18, 24]) {
    for (const [n, tw] of [[[1, 0, 0], [0, 0, 0]], [[1, 2, L - 1], [0, 0, 0]], [[0, 1, 1], [0.3, -0.7, 1.1]], [[2, 0, 3], [1.9, 0.4, -2.2]]]) {
      if (K.fd_init(L, 1, THETA, QW, MIX) !== 0) throw new Error("fd_init");
      if (K.fd_set_twist(tw[0], tw[1], tw[2]) !== 0) throw new Error("twist");
      const k = [0, 1, 2].map(a => (2 * Math.PI * n[a] + tw[a]) / L);
      const phi = [[0.31, -0.2], [0.11, 0.47], [-0.38, 0.05], [0.26, 0.29], [-0.14, -0.33], [0.42, -0.09]];
      for (let x = 0; x < L; x++) for (let y = 0; y < L; y++) for (let z = 0; z < L; z++) {
        const ph = k[0] * x + k[1] * y + k[2] * z, c = Math.cos(ph), s = Math.sin(ph);
        for (let i = 0; i < 6; i++) K.fd_set_cell(x, y, z, (i / 3) | 0, i % 3, phi[i][0] * c - phi[i][1] * s, phi[i][0] * s + phi[i][1] * c);
      }
      K.fd_beat(1);
      for (const [name, mask] of [["B", MASK.B], ["A", MASK.A]]) {
        const U = chain(k, mask).U; let d = 0;
        const out = phi.map((_, i) => { let r = 0, m = 0; for (let j = 0; j < 6; j++) { r += U.re[i * 6 + j] * phi[j][0] - U.im[i * 6 + j] * phi[j][1]; m += U.re[i * 6 + j] * phi[j][1] + U.im[i * 6 + j] * phi[j][0]; } return [r, m]; });
        for (let x = 0; x < L; x++) for (let y = 0; y < L; y++) for (let z = 0; z < L; z++) {
          const ph = k[0] * x + k[1] * y + k[2] * z, c = Math.cos(ph), s = Math.sin(ph);
          for (let i = 0; i < 6; i++) d = Math.max(d, Math.hypot(K.fd_get_re(x, y, z, (i / 3) | 0, i % 3) - (out[i][0] * c - out[i][1] * s), K.fd_get_im(x, y, z, (i / 3) | 0, i % 3) - (out[i][0] * s + out[i][1] * c)));
        }
        if (name === "B") worst = Math.max(worst, d); else plant = Math.min(plant, d);
        log(`G-GC0 L=${L} n=${n} twist=${tw} referee=PAIR_${name} maxdiff=${fmt(d, 3)}`);
      }
    }
  }
  log(`G-GC0 worst=${fmt(worst, 3)} bar=1e-13 ${worst < 1e-13 ? "GREEN" : "RED"}`);
  log(`P-GC0 least=${fmt(plant, 3)} bar>1e-2 ${plant > 1e-2 ? "CONVICTED" : "NOT CONVICTED"}`);
  return worst < 1e-13 && plant > 1e-2;
}

// ---------- G-GC3: perturbation against the whole 6 Ly operator ----------
function gateWhole() {
  const Ly = 12, n = 6 * Ly, q = 2 * Math.PI / Ly, kx = 0.3, kz = 0.7;
  const full = a => {
    let acc = eye(n);
    for (let h = 0; h < 15; h++) {
      const [ax, w] = HOPS[h], M = mat(n);
      for (let y = 0; y < Ly; y++) {
        if (ax === 1) { // plus sigma_y part from y - w, minus from y + w
          for (const s of [1, -1]) {
            const src = ((y - s * w) % Ly + Ly) % Ly;
            for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) {
              const d = i === j ? 0.5 : 0;
              M.re[(y * 6 + i) * n + src * 6 + j] += d + s * SIG[1].re[i * 6 + j] / 2;
              M.im[(y * 6 + i) * n + src * 6 + j] += s * SIG[1].im[i * 6 + j] / 2;
            }
          }
        } else {
          const blk = hopMat(ax, w, ax === 0 ? kx - a * Math.cos(q * y) : kz);
          for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) { M.re[(y * 6 + i) * n + y * 6 + j] = blk.re[i * 6 + j]; M.im[(y * 6 + i) * n + y * 6 + j] = blk.im[i * 6 + j]; }
        }
      }
      let s = M;
      if ((MASK.B >> (h + 1)) & 1) {
        const Eb = mat(n);
        for (let y = 0; y < Ly; y++) for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) Eb.re[(y * 6 + i) * n + y * 6 + j] = ENC.re[i * 6 + j];
        s = mul(Eb, M);
      }
      acc = mul(s, acc);
    }
    const B = bands(acc); let e = 0, cnt = 0;
    for (const o of B.om) if (o < 0) { e += o; cnt++; }
    if (cnt !== n / 2) throw new Error("sea count " + cnt);
    return e;
  };
  const E0 = full(0), a1 = 3e-3;
  const D = a => (full(a) + full(-a) - 2 * E0) / (a * a);
  const whole = (4 * D(a1) - D(2 * a1)) / 3 / 2; // E_2
  let pt = 0, bad = 0;
  for (let j = 0; j < Ly; j++) {
    const k = [kx, q * j, kz], C = chain(k), B = bands(C.U);
    pt += staticAt(k, 0, 1, q, C, B).K / 4;
    bad += staticAt(k, 0, 1, q, C, B, 2).K / 4;
  }
  const d = Math.abs(pt - whole), dp = Math.abs(bad - whole);
  log(`G-GC3 whole E_2=${fmt(whole)} perturbative=${fmt(pt)} diff=${fmt(d, 3)} bar=1e-6 ${d < 1e-6 ? "GREEN" : "RED"}`);
  log(`P-GC3 wrong-sign hop E_2=${fmt(bad)} diff=${fmt(dp, 3)} bar>1e-3 ${dp > 1e-3 ? "CONVICTED" : "NOT CONVICTED"}`);
  return d < 1e-6 && dp > 1e-3;
}

// ---------- the volume table ----------
function volume(L, ward) {
  const V = L ** 3, Om = [0.001, 0.002], qs = [0.001, 0.002];
  const r = { L, K00: [0, 0, 0], dia: [0, 0, 0], ZE: [[0, 0], [0, 0], [0, 0]], Kq: [[0, 0], [0, 0], [0, 0]], wardMax: 0, gap0: Infinity, gapPi: Infinity };
  const seaAt = (k) => { const B = bands(chain(k).U); let e = 0; for (const o of B.om) if (o < 0) e += o; return e; };
  for (const k of grid(L)) {
    for (let a = 0; a < 3; a++) {
      const u = uniformAt(k, a, Om);
      r.K00[a] += (u.dia + u.para) / V; r.dia[a] += u.dia / V;
      r.ZE[a][0] += u.ZE[0] / V; r.ZE[a][1] += u.ZE[1] / V;
      if (a === 0) {
        for (const o of u.B.om) { r.gap0 = Math.min(r.gap0, Math.abs(o)); r.gapPi = Math.min(r.gapPi, Math.PI - Math.abs(o)); }
        let neg = 0; for (const o of u.B.om) if (o < 0) neg++;
        if (neg !== 3) throw new Error("sea count " + neg + " at " + k);
      }
      if (ward && a === 0) {
        const h = 1e-3, f = d => { const kk = k.slice(); kk[0] += d; return seaAt(kk); };
        const D = s => (f(s) + f(-s) - 2 * u.seaE) / (s * s);
        r.wardMax = Math.max(r.wardMax, Math.abs((4 * D(h) - D(2 * h)) / 3 - (u.dia + u.para)));
      }
      const C = chain(k), b = (a + 1) % 3;
      qs.forEach((q, i) => { r.Kq[a][i] += staticAt(k, a, b, q, C, u.B).K / V; });
    }
  }
  const kap = 2 * Math.PI / L, m = lowestPos([0, 0, 0]);
  r.m = m;
  r.c2axis = [0, 1, 2].map(a => { const k = [0, 0, 0]; k[a] = kap; return (lowestPos(k) ** 2 - m * m) / (kap * kap); });
  r.c2diag = (lowestPos([kap, kap, kap]) ** 2 - m * m) / (3 * kap * kap);
  r.ZB = r.Kq.map((kq, a) => kq.map((x, i) => (x - r.K00[a]) / (qs[i] * qs[i])));
  return r;
}

// ---------- the sea's census: where the gaps at 0 and pi close ----------
function census(N) {
  const srt = k => Array.from(bands(chain(k).U).om).sort((a, b) => a - b).map(x => x.toFixed(6)).join(" ");
  log("bands k=0        ", srt([0, 0, 0]));
  for (const t of [0.01, 0.05]) { log(`bands k=${t} x    `, srt([t, 0, 0])); log(`bands k=${t} y    `, srt([0, t, 0])); log(`bands k=${t} z    `, srt([0, 0, t])); }
  log("bands k_y=pi/288 ", srt([0, Math.PI / 288, 0]));
  const cnt = {}; let g0 = 9, gp = 9, at0, atp;
  for (let x = 0; x < N; x++) for (let y = 0; y < N; y++) for (let z = 0; z < N; z++) {
    const om = bands(chain([x, y, z].map(i => 2 * Math.PI * i / N)).U).om;
    const n = Array.from(om).filter(o => o < 0).length; cnt[n] = (cnt[n] || 0) + 1;
    for (const o of om) { if (Math.abs(o) < g0) { g0 = Math.abs(o); at0 = [x, y, z]; } if (Math.PI - Math.abs(o) < gp) { gp = Math.PI - Math.abs(o); atp = [x, y, z]; } }
  }
  log(`census ${N}^3: sea sizes ${JSON.stringify(cnt)}; least |omega| ${fmt(g0, 3)} at n=${at0}; least pi-|omega| ${fmt(gp, 3)} at n=${atp} (k = 2 pi n / ${N})`);
}

const mode = process.argv[2];
if (!["all", "gates", "census"].includes(mode)) throw new Error('legacy replay requires all, gates or census');
let ok = true;
if (mode === "census") { census(48); process.exit(0); }
{
  ok = await gateKernel();
  ok = gateWhole() && ok;
  log(`gates G-GC0, G-GC3 and their plants: ${ok ? "GREEN" : "RED"}`);
}
if (mode !== "gates") {
  if (!ok) { log("NOT-READ: a gate is red; no staked read taken."); process.exit(1); }
  for (const L of [6, 12, 18, 24]) {
    try {
      const t0 = Date.now(), r = volume(L, L <= 12);
      log(JSON.stringify(r));
      log(`# L=${L} ${(Date.now() - t0) / 1000}s`);
    } catch (e) { log(`# L=${L} NOT-READ: ${e.message}`); }
  }
}
