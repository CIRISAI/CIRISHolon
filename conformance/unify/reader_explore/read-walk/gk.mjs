// gk.mjs -- the long-time diffusion constant of the mode channel, mode by mode (Green-Kubo on the beat's map).
// usage: node gk.mjs <N> [case,...] [gamma]
// For rho0 = 1/2 (the channel is unital: an even mixture of the two reader branches' unitaries) and the beat's map
// S_q = S0 + q S1 + q^2 S2 / 2 along a direction u:
//   d<x_u^2>/dbeat (t -> infinity) = -tr S2(1/2) - 2 sum_{m>=0} tr S1 S0^m S1 (1/2)
//                                  = -M2[0][0] - 2 sum_ij M1[0][i] ((1 - T)^-1)_ij M1[j][0]
// with M[mu][nu] = (1/2) tr(sigma_mu S(sigma_nu)) and T the 3x3 block of M0 (the beat's map on the spin's Bloch vector).
// Also reports the gap of T: the smallest singular value of 1 - T over the grid, and where it is.
import { SCHED, beatSuper } from './rw_lib.mjs';
const N = Number(process.argv[2] ?? 8);
const which = (process.argv[3] ?? 'bit').split(',');
const gamma = process.argv[4] === 'gamma';
const offs = process.env.OFF ? process.env.OFF.split(',').map(Number) : null; // grid offsets per axis in units of the spacing (a twist of the box)
const h = 1e-3;
// vec(sigma_mu), row-major (re, im)
const PV = [
  [1, 0, 0, 0, 0, 0, 1, 0], [0, 0, 1, 0, 1, 0, 0, 0], [0, 0, 0, -1, 0, 1, 0, 0], [1, 0, 0, 0, 0, 0, -1, 0],
];
function pauli(S, M) { // M[mu][nu] complex, 4x4, (re, im)
  for (let mu = 0; mu < 4; mu++) for (let nu = 0; nu < 4; nu++) {
    let xr = 0, xi = 0;
    for (let i = 0; i < 4; i++) {
      // (S vec(sigma_nu))_i
      let yr = 0, yi = 0;
      for (let j = 0; j < 4; j++) { const p = 2 * (4 * i + j); const vr = PV[nu][2 * j], vi = PV[nu][2 * j + 1]; yr += S[p] * vr - S[p + 1] * vi; yi += S[p] * vi + S[p + 1] * vr; }
      const cr = PV[mu][2 * i], ci = -PV[mu][2 * i + 1]; // conj
      xr += cr * yr - ci * yi; xi += cr * yi + ci * yr;
    }
    M[2 * (4 * mu + nu)] = xr / 2; M[2 * (4 * mu + nu) + 1] = xi / 2;
  }
}
function inv3(a) { // real 3x3 inverse, returns {inv, det}
  const [a0, a1, a2, a3, a4, a5, a6, a7, a8] = a;
  const c0 = a4 * a8 - a5 * a7, c1 = a5 * a6 - a3 * a8, c2 = a3 * a7 - a4 * a6;
  const det = a0 * c0 + a1 * c1 + a2 * c2;
  return { det, inv: [c0 / det, (a2 * a7 - a1 * a8) / det, (a1 * a5 - a2 * a4) / det, c1 / det, (a0 * a8 - a2 * a6) / det, (a2 * a3 - a0 * a5) / det, c2 / det, (a1 * a6 - a0 * a7) / det, (a0 * a4 - a1 * a3) / det] };
}
function sminSym(B) { // smallest eigenvalue of the symmetric 3x3 B = (1-T)^T (1-T), by the trigonometric formula
  const [a, d, e, , b, f, , , c] = B; // a d e / d b f / e f c
  const p1 = d * d + e * e + f * f, q = (a + b + c) / 3;
  if (p1 < 1e-300) return Math.min(a, b, c);
  const p2 = (a - q) ** 2 + (b - q) ** 2 + (c - q) ** 2 + 2 * p1, p = Math.sqrt(p2 / 6);
  const b11 = (a - q) / p, b22 = (b - q) / p, b33 = (c - q) / p, b12 = d / p, b13 = e / p, b23 = f / p;
  let r = (b11 * (b22 * b33 - b23 * b23) - b12 * (b12 * b33 - b23 * b13) + b13 * (b12 * b23 - b22 * b13)) / 2;
  r = Math.max(-1, Math.min(1, r));
  const phi = Math.acos(r) / 3;
  return q + 2 * p * Math.cos(phi + 2 * Math.PI / 3);
}
const dirs = [[1, 0, 0], [0, 1, 0], [0, 0, 1], [1, 1, 0], [0, 1, 1], [1, 0, 1]];
console.log(`# Green-Kubo on the beat's map; grid N=${N} per 2pi per axis (${offs ? 'offsets ' + offs.join(' ') : gamma ? 'gamma-centred, origin left out' : 'midpoint'}); h=${h}`);
for (const name of which) {
  const sch = SCHED[name]();
  const t0 = Date.now();
  const S0 = new Float64Array(32), Sp = new Float64Array(32), Sm = new Float64Array(32);
  const M0 = new Float64Array(32), M1 = new Float64Array(32), M2 = new Float64Array(32), D1 = new Float64Array(32), D2 = new Float64Array(32);
  const sum = new Float64Array(6), sumLocal = new Float64Array(6); let maxDrift = 0, smin = Infinity, sminK = null, maxD = 0, maxDK = null, cnt = 0;
  // histogram of the gap sigma_min(1 - T)
  const edges = [1e-4, 1e-3, 1e-2, 1e-1, 1], hist = new Array(edges.length + 1).fill(0);
  const kp = [0, 0, 0], km = [0, 0, 0], k = [0, 0, 0];
  const off = gamma ? 0 : 0.5; const o = offs ?? [off, off, off];
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) for (let l = 0; l < N; l++) {
    k[0] = (i + o[0]) / N * 2 * Math.PI - Math.PI; k[1] = (j + o[1]) / N * 2 * Math.PI - Math.PI; k[2] = (l + o[2]) / N * 2 * Math.PI - Math.PI;
    if (gamma && Math.abs(k[0]) < 1e-12 && Math.abs(k[1]) < 1e-12 && Math.abs(k[2]) < 1e-12) continue;
    cnt++;
    beatSuper(k, k, sch, S0); pauli(S0, M0);
    const A = [0, 1, 2].flatMap((r) => [0, 1, 2].map((c) => (r === c ? 1 : 0) - M0[2 * (4 * (r + 1) + (c + 1))]));
    const { inv } = inv3(A);
    const B = [0, 0, 0, 0, 0, 0, 0, 0, 0];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) { let s = 0; for (let m = 0; m < 3; m++) s += A[3 * m + r] * A[3 * m + c]; B[3 * r + c] = s; }
    const sm = Math.sqrt(Math.max(0, sminSym(B)));
    if (sm < smin) { smin = sm; sminK = k.slice(); }
    let hb = 0; while (hb < edges.length && sm >= edges[hb]) hb++; hist[hb]++;
    let dk = 0;
    for (let d = 0; d < 6; d++) {
      const u = dirs[d];
      for (let a = 0; a < 3; a++) { kp[a] = k[a] + h * u[a] / 2; km[a] = k[a] - h * u[a] / 2; }
      beatSuper(kp, km, sch, Sp); beatSuper(km, kp, sch, Sm);
      for (let m = 0; m < 32; m++) { D1[m] = (Sp[m] - Sm[m]) / (2 * h); D2[m] = (Sp[m] + Sm[m] - 2 * S0[m]) / (h * h); }
      pauli(D1, M1); pauli(D2, M2);
      const drift = Math.hypot(M1[0], M1[1]); if (drift > maxDrift) maxDrift = drift;
      // x = inv b, b_j = M1[j][0]; gk = -2 sum_i M1[0][i] x_i   (complex)
      let gr = 0, gi = 0;
      for (let ii = 0; ii < 3; ii++) {
        let xr = 0, xi = 0;
        for (let jj = 0; jj < 3; jj++) { xr += inv[3 * ii + jj] * M1[2 * (4 * (jj + 1))]; xi += inv[3 * ii + jj] * M1[2 * (4 * (jj + 1)) + 1]; }
        const ar = M1[2 * (ii + 1)], ai = M1[2 * (ii + 1) + 1];
        gr += ar * xr - ai * xi; gi += ar * xi + ai * xr;
      }
      const local = -M2[0], slope = local - 2 * gr;
      sum[d] += slope; sumLocal[d] += local;
      if (d < 3) dk += slope / 3;
    }
    if (dk > maxD) { maxD = dk; maxDK = k.slice(); }
  }
  const s = Array.from(sum, (v) => v / cnt), sl = Array.from(sumLocal, (v) => v / cnt);
  const Dxx = s[0] / 6, Dyy = s[1] / 6, Dzz = s[2] / 6;
  const Dxy = (s[3] - s[0] - s[1]) / 12, Dyz = (s[4] - s[1] - s[2]) / 12, Dzx = (s[5] - s[2] - s[0]) / 12;
  console.log(`\n## ${name}: ${sch.name}   [${((Date.now() - t0) / 1000).toFixed(1)} s, ${cnt} modes]`);
  console.log(`D_xx D_yy D_zz = ${Dxx.toFixed(6)} ${Dyy.toFixed(6)} ${Dzz.toFixed(6)} cells^2/frame; mean ${((Dxx + Dyy + Dzz) / 3).toFixed(6)}; D_xy D_yz D_zx = ${Dxy.toFixed(6)} ${Dyz.toFixed(6)} ${Dzx.toFixed(6)}`);
  console.log(`one-beat part (no memory between beats) mean ${((sl[0] + sl[1] + sl[2]) / 18).toFixed(6)}; largest single-mode D ${(maxD / 6).toExponential(3)} at k=(${maxDK.map((v) => v.toFixed(4)).join(', ')}); max |drift| ${maxDrift.toExponential(2)}`);
  console.log(`gap of the beat's Bloch map: min sigma_min(1-T) = ${smin.toExponential(3)} at k=(${sminK.map((v) => v.toFixed(4)).join(', ')}); modes with gap < 1e-4, 1e-3, 1e-2, 1e-1, 1, >=1: ${hist.join(', ')}`);
}
