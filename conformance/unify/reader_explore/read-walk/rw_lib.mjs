// rw_lib.mjs -- one walker's spin at momentum k under the paper's read, written from
// papers/one_walk/one_walk.tex Definitions 1.3, 1.5, 1.7, 1.8, 1.10, 1.11 (not from the lead's probe).
//
// Units. k is in radians per cell. A step of n half-cells along axis a is exp(-i (n k_a / 2) sigma_a)
// (the forward part, sigma_a = +1, moves +n half-cells). Positions come out in cells.
// The read is exp(-i theta (A (x) sigma_x)) on (spin, reader); the reader starts in |0>.
// Index of the joint state: 2 * spin + reader.
//
// The mode channel. With the reader traced out, one segment between two traces has Kraus operators
// K_r(k) = <r| W(k) |0>, and rho_q(k) = rho(k + q/2, k - q/2) evolves as
//   rho_q(k) -> sum_r K_r(k + q/2) rho_q(k) K_r(k - q/2)^dagger .
// n_q(t) = average over k of trace rho_q(k, t) = sum_x P(x, t) exp(-i q x):
//   <x_a> = -Im n(h e_a) / h ,  <x_a^2> = 2 (1 - Re n(h e_a)) / h^2   (to second order in h).

export const HOPS = [[0,1],[1,1],[2,2],[1,1],[0,1],[1,1],[2,1],[0,2],[2,1],[1,1],[2,1],[0,1],[1,2],[0,1],[2,1]];
export const R3 = 1 / Math.sqrt(3);

// 2x2 complex matrices are Float64Array(8), row-major, (re, im) pairs.
export function spinOp(n) { // n . sigma
  return Float64Array.of(n[2], 0, n[0], -n[1], n[0], n[1], -n[2], 0);
}
export const A_COLOUR = spinOp([R3, R3, R3]);

function hopMat(u, a, phi) { // exp(-i phi sigma_a)
  const c = Math.cos(phi), s = Math.sin(phi);
  if (a === 0) { u[0] = c; u[1] = 0; u[2] = 0; u[3] = -s; u[4] = 0; u[5] = -s; u[6] = c; u[7] = 0; }
  else if (a === 1) { u[0] = c; u[1] = 0; u[2] = -s; u[3] = 0; u[4] = s; u[5] = 0; u[6] = c; u[7] = 0; }
  else { u[0] = c; u[1] = -s; u[2] = 0; u[3] = 0; u[4] = 0; u[5] = 0; u[6] = c; u[7] = s; }
}

// M is the 4x2 complex matrix W[:, (spin', reader 0)], Float64Array(16): entry (row, col) at 2 * (2 * row + col).
function mInit(M) { M.fill(0); M[0] = 1; /* row (0,0), col 0 */ M[2 * (2 * 2 + 1)] = 1; /* row (1,0), col 1 */ }
const tmpU = new Float64Array(8);
function mHop(M, a, phi) { // (u (x) 1) M
  hopMat(tmpU, a, phi);
  const u = tmpU;
  for (let r = 0; r < 2; r++) for (let c = 0; c < 2; c++) {
    const i0 = 2 * (2 * r + c), i1 = 2 * (2 * (2 + r) + c);
    const ar = M[i0], ai = M[i0 + 1], br = M[i1], bi = M[i1 + 1];
    M[i0] = u[0] * ar - u[1] * ai + u[2] * br - u[3] * bi;
    M[i0 + 1] = u[0] * ai + u[1] * ar + u[2] * bi + u[3] * br;
    M[i1] = u[4] * ar - u[5] * ai + u[6] * br - u[7] * bi;
    M[i1 + 1] = u[4] * ai + u[5] * ar + u[6] * bi + u[7] * br;
  }
}
const tmpM = new Float64Array(16);
function mRead(M, theta, A) { // exp(-i theta A (x) sigma_x) M = cos M - i sin (A (x) sx) M
  if (theta === 0) return;
  const ct = Math.cos(theta), st = Math.sin(theta);
  tmpM.set(M);
  for (let s = 0; s < 2; s++) for (let r = 0; r < 2; r++) for (let c = 0; c < 2; c++) {
    // (A (x) sx) M at row (s, r): sum_s' A[s][s'] M[(s', 1 - r)]
    let xr = 0, xi = 0;
    for (let sp = 0; sp < 2; sp++) {
      const ar = A[2 * (2 * s + sp)], ai = A[2 * (2 * s + sp) + 1];
      const j = 2 * (2 * (2 * sp + (1 - r)) + c);
      xr += ar * tmpM[j] - ai * tmpM[j + 1];
      xi += ar * tmpM[j + 1] + ai * tmpM[j];
    }
    const i = 2 * (2 * (2 * s + r) + c);
    // -i st (xr + i xi) = st xi - i st xr
    M[i] = ct * tmpM[i] + st * xi;
    M[i + 1] = ct * tmpM[i + 1] - st * xr;
  }
}

// A schedule: for each of the 15 steps s (0-based) a read of angle pre[s] before the hop, the hop, a read of angle
// post[s] after it, and trace[s] = 1 when the reader is traced out (and a new one taken) after the step.
// hops: the list of (axis, half-cells); A: the read's spin operator.
export function schedule({ pre, post, trace, hops = HOPS, A = A_COLOUR, name = '' }) {
  const n = hops.length;
  return { pre: pre ?? new Array(n).fill(0), post: post ?? new Array(n).fill(0), trace: trace ?? new Array(n).fill(0).map((_, i) => (i === n - 1 ? 1 : 0)), hops, A, name };
}

const Mp = new Float64Array(16), Mm = new Float64Array(16);
const Sseg = new Float64Array(32), Stmp = new Float64Array(32);
// The beat's map on vec(rho) = (rho00, rho01, rho10, rho11), as a 4x4 complex matrix S (Float64Array(32), row-major):
// S[(i,j),(a,b)] = sum_r K_r(kp)[i,a] conj(K_r(km)[j,b]), composed over the segments.
export function beatSuper(kp, km, sch, S) {
  S.fill(0); for (let i = 0; i < 4; i++) S[2 * (4 * i + i)] = 1;
  const n = sch.hops.length;
  mInit(Mp); mInit(Mm);
  for (let s = 0; s < n; s++) {
    const a = sch.hops[s][0], m = sch.hops[s][1];
    mRead(Mp, sch.pre[s], sch.A); mRead(Mm, sch.pre[s], sch.A);
    mHop(Mp, a, m * kp[a] / 2); mHop(Mm, a, m * km[a] / 2);
    mRead(Mp, sch.post[s], sch.A); mRead(Mm, sch.post[s], sch.A);
    if (sch.trace[s] || s === n - 1) { // the schedule's end always closes the segment (the reader is traced there)
      for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) for (let a2 = 0; a2 < 2; a2++) for (let b = 0; b < 2; b++) {
        let xr = 0, xi = 0;
        for (let r = 0; r < 2; r++) {
          const p = 2 * (2 * (2 * i + r) + a2), q = 2 * (2 * (2 * j + r) + b);
          // Mp[p] * conj(Mm[q])
          xr += Mp[p] * Mm[q] + Mp[p + 1] * Mm[q + 1];
          xi += Mp[p + 1] * Mm[q] - Mp[p] * Mm[q + 1];
        }
        const idx = 2 * (4 * (2 * i + j) + (2 * a2 + b));
        Sseg[idx] = xr; Sseg[idx + 1] = xi;
      }
      // S <- Sseg S
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
        let xr = 0, xi = 0;
        for (let l = 0; l < 4; l++) {
          const p = 2 * (4 * i + l), q = 2 * (4 * l + j);
          xr += Sseg[p] * S[q] - Sseg[p + 1] * S[q + 1];
          xi += Sseg[p] * S[q + 1] + Sseg[p + 1] * S[q];
        }
        Stmp[2 * (4 * i + j)] = xr; Stmp[2 * (4 * i + j) + 1] = xi;
      }
      S.set(Stmp);
      mInit(Mp); mInit(Mm);
    }
  }
  return S;
}

export function applySuper(S, v, out) { // out = S v, v and out Float64Array(8)
  for (let i = 0; i < 4; i++) {
    let xr = 0, xi = 0;
    for (let j = 0; j < 4; j++) { const p = 2 * (4 * i + j); xr += S[p] * v[2 * j] - S[p + 1] * v[2 * j + 1]; xi += S[p] * v[2 * j + 1] + S[p + 1] * v[2 * j]; }
    out[2 * i] = xr; out[2 * i + 1] = xi;
  }
}

// The standard schedules.
const fill = (v) => new Array(15).fill(v);
const each5 = (v) => fill(0).map((_, i) => (i % 5 === 4 ? v : 0));
const last = fill(0).map((_, i) => (i === 14 ? 1 : 0));
export const SCHED = {
  free: () => schedule({ name: 'no read (free walk)' }),
  engine: () => schedule({ name: "engine's reader: kept across the beat, pi/60 after every step", post: fill(Math.PI / 60), trace: last }),
  fresh60: () => schedule({ name: 'fresh reader after every step, pi/60', post: fill(Math.PI / 60), trace: fill(1) }),
  kept12: () => schedule({ name: 'kept across the beat, pi/12 once a frame', post: each5(Math.PI / 12), trace: last }),
  fresh12: () => schedule({ name: 'fresh reader each frame, pi/12 once a frame', post: each5(Math.PI / 12), trace: each5(1) }),
  bit: () => schedule({ name: 'fresh whole bit (pi/4) after every step', post: fill(Math.PI / 4), trace: fill(1) }),
};

// Moments of one walker started at one cell with the spin state rho0 (vec, Float64Array(8)), on an N-point midpoint grid
// per 2 pi of each k_a (the channel has period 2 pi in each k_a: the four unit steps per axis give the sign twice).
// Returns per beat: norm, <x_a>, <x_a^2>, <x_a x_b>.
export function moments({ sch, N, T, h = 5e-4, rho0 = Float64Array.of(0.5, 0, 0, 0, 0, 0, 0.5, 0), gamma = false, offs = null }) {
  const qs = [[0, 0, 0], [h, 0, 0], [0, h, 0], [0, 0, h], [h, h, 0], [0, h, h], [h, 0, h]];
  const acc = qs.map(() => new Float64Array(2 * (T + 1)));
  const S = new Float64Array(32), v = new Float64Array(8), w = new Float64Array(8);
  const kp = [0, 0, 0], km = [0, 0, 0], k = [0, 0, 0];
  const off = gamma ? 0 : 0.5; const o = offs ?? [off, off, off];
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) for (let l = 0; l < N; l++) {
    k[0] = (i + o[0]) / N * 2 * Math.PI - Math.PI; k[1] = (j + o[1]) / N * 2 * Math.PI - Math.PI; k[2] = (l + o[2]) / N * 2 * Math.PI - Math.PI;
    for (let iq = 0; iq < qs.length; iq++) {
      const q = qs[iq];
      for (let a = 0; a < 3; a++) { kp[a] = k[a] + q[a] / 2; km[a] = k[a] - q[a] / 2; }
      beatSuper(kp, km, sch, S);
      v.set(rho0);
      const A = acc[iq];
      A[0] += v[0] + v[6]; A[1] += v[1] + v[7];
      for (let t = 1; t <= T; t++) { applySuper(S, v, w); v.set(w); A[2 * t] += v[0] + v[6]; A[2 * t + 1] += v[1] + v[7]; }
    }
  }
  const cnt = N * N * N, out = [];
  for (let t = 0; t <= T; t++) {
    const n0 = acc[0][2 * t] / cnt;
    const re = (iq) => acc[iq][2 * t] / cnt, im = (iq) => acc[iq][2 * t + 1] / cnt;
    const m1 = [1, 2, 3].map((iq) => -im(iq) / h);
    const m2 = [1, 2, 3].map((iq) => 2 * (n0 - re(iq)) / (h * h));
    const s2 = [4, 5, 6].map((iq) => 2 * (n0 - re(iq)) / (h * h)); // <(x_a + x_b)^2> for (xy), (yz), (zx)
    const cross = [(s2[0] - m2[0] - m2[1]) / 2, (s2[1] - m2[1] - m2[2]) / 2, (s2[2] - m2[2] - m2[0]) / 2];
    out.push({ t, norm: n0, m1, m2, cross });
  }
  return out;
}
