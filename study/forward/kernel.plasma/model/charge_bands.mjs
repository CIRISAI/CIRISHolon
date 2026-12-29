#!/usr/bin/env node
// The mean squared speed of the walk, frame 0 repeated, from its bands: with no field and in the flux q_flux(0, 1, phi)
// of engine/kernel/briefs/CHARGE.md (phi quarter turns a two-by-two plaquette of half-cells), for charges of n3 thirds.
// It is the estimate FQ3's sides come from. It reads no run of the walk.
//   U(k) on the cell of 8 by 2 half-cells and two spin components, 32 by 32; H = Re-part + c Im-part of U is
//   diagonalised by Jacobi; the speed is the part of i U^+ dU/dk_a inside each eigenphase; the start is one component
//   at one site. In cells^2 a frame^2.   node charge_bands.mjs [N]
const X = 8, Y = 2, D = 2 * X * Y, DD = D * D;
const P = (a, g) => [[[[.5, 0], [g / 2, 0]], [[g / 2, 0], [.5, 0]]], [[[.5, 0], [0, -g / 2]], [[0, g / 2], [.5, 0]]], [[[(1 + g) / 2, 0], [0, 0]], [[0, 0], [(1 - g) / 2, 0]]]][a];
const I4 = [[1, 0], [0, 1], [-1, 0], [0, -1]];
const zero = () => ({ r: new Float64Array(DD), i: new Float64Array(DD) });
function mul(A, B) { const C = zero(); for (let i = 0; i < D; i++) for (let k = 0; k < D; k++) { const ar = A.r[i * D + k], ai = A.i[i * D + k]; if (ar === 0 && ai === 0) continue; for (let j = 0; j < D; j++) { const br = B.r[k * D + j], bi = B.i[k * D + j]; C.r[i * D + j] += ar * br - ai * bi; C.i[i * D + j] += ar * bi + ai * br; } } return C; }
const add = (A, B) => { for (let i = 0; i < DD; i++) { A.r[i] += B.r[i]; A.i[i] += B.i[i]; } return A; };
function parts(phi, n3) {
  const K = (x, y) => (y % 2 === 0 ? phi * (x >> 1) : 0);
  return [[0, 1], [1, 1], [2, 2]].map(([a, n]) => ({ n, M: [1, -1].map((g) => {
    const m = zero(), pr = P(a, g); for (let x = 0; x < X; x++) for (let y = 0; y < Y; y++) {
      let sx = x, sy = y, ph = [1, 0]; if (a === 0) sx = (x - g + X) % X; if (a === 1) { sy = (y - g + Y) % Y; ph = I4[(g > 0 ? n3 * K(x, sy) : -n3 * K(x, y)) & 3]; }
      for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { const [u, v] = pr[i][j], at = (2 * (x + X * y) + i) * D + 2 * (sx + X * sy) + j; m.r[at] += ph[0] * u - ph[1] * v; m.i[at] += ph[0] * v + ph[1] * u; }
    } return m; }) }));
}
const step = ({ M, n }, k, der) => { const S = zero(); [1, -1].forEach((g, q) => { let c = Math.cos(k * n), s = -g * Math.sin(k * n); if (der) [c, s] = [g * n * s, -g * n * c]; for (let i = 0; i < DD; i++) { S.r[i] += c * M[q].r[i] - s * M[q].i[i]; S.i[i] += c * M[q].i[i] + s * M[q].r[i]; } }); return S; };
function jacobi(H) { // eigenvectors, as columns, of a Hermitian matrix
  const V = zero(); for (let i = 0; i < D; i++) V.r[i * D + i] = 1; const { r, i: m } = H;
  for (let sweep = 0; sweep < 40; sweep++) {
    let off = 0; for (let p = 0; p < D; p++) for (let q = p + 1; q < D; q++) off += r[p * D + q] ** 2 + m[p * D + q] ** 2; if (off < 1e-26) return V;
    for (let p = 0; p < D; p++) for (let q = p + 1; q < D; q++) {
      const hr = r[p * D + q], hi = m[p * D + q], h = Math.hypot(hr, hi); if (h < 1e-17) continue; const er = hr / h, ei = hi / h, th = (r[q * D + q] - r[p * D + p]) / (2 * h), t = (th >= 0 ? 1 : -1) / (Math.abs(th) + Math.hypot(th, 1)), c = 1 / Math.hypot(t, 1), s = t * c;
      const col = (A) => { for (let k = 0; k < D; k++) { const a = k * D + p, b = k * D + q, pr = A.r[a], pi = A.i[a], qr = A.r[b], qi = A.i[b], wr = qr * er + qi * ei, wi = qi * er - qr * ei; A.r[a] = c * pr - s * wr; A.i[a] = c * pi - s * wi; const vr = s * pr + c * wr, vi = s * pi + c * wi; A.r[b] = vr * er - vi * ei; A.i[b] = vr * ei + vi * er; } };
      col(H); col(V); for (let k = 0; k < D; k++) { const a = p * D + k, b = q * D + k, pr = r[a], pi = m[a], qr = r[b], qi = m[b], wr = qr * er - qi * ei, wi = qi * er + qr * ei; r[a] = c * pr - s * wr; m[a] = c * pi - s * wi; const vr = s * pr + c * wr, vi = s * pi + c * wi; r[b] = vr * er + vi * ei; m[b] = vi * er - vr * ei; }
    }
  } throw new Error('Jacobi did not end');
}
const dag = (A) => { const B = zero(); for (let i = 0; i < D; i++) for (let j = 0; j < D; j++) { B.r[j * D + i] = A.r[i * D + j]; B.i[j * D + i] = -A.i[i * D + j]; } return B; };
function V(phi, n3, N) {
  const pt = parts(phi, n3), nx = Math.max(2, N >> 2), tot = [0, 0, 0]; let bad = 0, order = [0, 1, 2, 1, 0];
  for (let a = 0; a < nx; a++) for (let b = 0; b < N; b++) for (let c = 0; c < N; c++) {
    const k = [(a + .37) / nx * 2 * Math.PI / X, (b + .37) / N * 2 * Math.PI / Y, (c + .37) / N * Math.PI], S = pt.map((p, i) => step(p, k[i], false)), dS = pt.map((p, i) => step(p, k[i], true));
    const U = order.map((o) => S[o]).reduce(mul), Ud = dag(U), H = zero(), g = .6180339; for (let i = 0; i < DD; i++) { H.r[i] = (U.r[i] + Ud.r[i]) / 2 + g * (U.i[i] - Ud.i[i]) / 2; H.i[i] = (U.i[i] + Ud.i[i]) / 2 - g * (U.r[i] - Ud.r[i]) / 2; }
    const W = jacobi(H), Wd = dag(W), T = mul(Wd, mul(U, W)); for (let i = 0; i < D; i++) for (let j = 0; j < D; j++) if (i !== j) bad = Math.max(bad, Math.hypot(T.r[i * D + j], T.i[i * D + j]));
    for (let x = 0; x < 3; x++) {
      let dU = zero(); order.forEach((o, q) => { if (o === x) dU = add(dU, order.map((v, w) => (w === q ? dS[v] : S[v])).reduce(mul)); });
      const G = mul(Wd, mul(mul(Ud, dU), W)); for (let i = 0; i < D; i++) { let re = 0, im = 0; for (let j = 0; j < D; j++) if (Math.hypot(T.r[i * D + i] - T.r[j * D + j], T.i[i * D + i] - T.i[j * D + j]) < 1e-6) { const cr = W.r[j], ci = -W.i[j], gr = G.r[i * D + j], gi = G.i[i * D + j]; re += gr * cr - gi * ci; im += gr * ci + gi * cr; } tot[x] += re * re + im * im; }
    }
  }
  return { v: tot.map((t) => (t / (nx * N * N) / 4).toFixed(6)).join(' '), bad };
}
const N = Number(process.argv[2] ?? 16);
for (const [phi, n3] of [[0, 3], [1, 3], [1, -3]]) { const o = V(phi, n3, N); console.log(`flux ${phi} quarter turns a cell, charge ${n3} thirds, grid ${Math.max(2, N >> 2)} by ${N} by ${N}: ${o.v}   largest off-diagonal of U in the eigenvectors ${o.bad.toExponential(1)}`); }
