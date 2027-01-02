// Where the tau's turning stands in the frame: a walk with its bath beside it, made exactly, against three one-number walks.
// Two directions, the tau and the other; one heavy state feeds and washes l1. The bath is a line of two-state pieces. A piece is fresh in
// the frame it is first met, goes a part `phi` of its own way round, is met once more in the next frame, and is gone. The act: when the
// thing is the tau, the piece is turned by a_k about its first axis, a_k^2 = kappa h_k; when it is not, the piece is left alone.
// Matter: travel, then act. Antimatter: act, then travel. Strength of an act: its frame's. Out: n_M (matter's count - antimatter's).
// Beside it, the same walk with the thing alone and one complex number c_k a frame, the mean of what two meetings do to a piece:
//   ACT     c_k whole, where the act stands;   TRAVEL  |c_k| where the act stands, its angle in the travel;   FADE  |c_k| alone.
// Usage: node check.mjs            (about ten seconds)
const K = 1.2, KAPPA = 0.3, Z0 = 0.05, Z1 = 25;
const bess = (nu, z) => { let s = 0; const d = 1 / 64; for (let i = 0; i <= 640; i++) { const t = i * d; s += (i ? 1 : 0.5) * Math.exp(-z * (Math.cosh(t) - 1)) * Math.cosh(nu * t); } return s * d; };   // times exp(z)
const grid = (nM) => {                       // one frame: f the washing of l1's count, s what the decays put there, h the width
  const N = Math.floor(nM * (Z1 * Z1 - Z0 * Z0) / 2), g = []; let nu = 0, za = Z0, Na = za * za * bess(2, za) * Math.exp(-za) / 2;
  for (let k = 0; k < N; k++) {
    const zb = Math.sqrt(Z0 * Z0 + 2 * (k + 1) / nM), h = zb - za, z = (za + zb) / 2, k1 = bess(1, z), k2 = bess(2, z);
    const D = K * z * k1 / k2, W = K / 4 * z ** 3 * k1 * Math.exp(-z), Nb = zb * zb * bess(2, zb) * Math.exp(-zb) / 2, e = Math.exp(-D * h), now = (nu - (Nb - Na) / 2) * e - (Nb - Na) / 2;
    g.push({ h, f: Math.exp(-W * h), g: Math.exp(-W * h / 2), s: D * h * (nu + now) / 2 * 0.5 * (1 + Math.exp(-W * h)) }); nu = now; za = zb; Na = Nb;
  }
  return g;
};
// complex square matrices, row by row, re and im side by side
const mul = (A, B, n) => { const C = new Float64Array(2 * n * n); for (let i = 0; i < n; i++) for (let k = 0; k < n; k++) { const a = A[2 * (i * n + k)], b = A[2 * (i * n + k) + 1]; if (a || b) for (let j = 0; j < n; j++) { const c = B[2 * (k * n + j)], d = B[2 * (k * n + j) + 1]; C[2 * (i * n + j)] += a * c - b * d; C[2 * (i * n + j) + 1] += a * d + b * c; } } return C; };
const dag = (A, n) => { const C = new Float64Array(2 * n * n); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { C[2 * (j * n + i)] = A[2 * (i * n + j)]; C[2 * (j * n + i) + 1] = -A[2 * (i * n + j) + 1]; } return C; };
const turn = (A, X, n) => mul(mul(A, X, n), dag(A, n), n);
const both = (nM, p, phi) => {
  const G = grid(nM), c = Math.sqrt(p), s = Math.sqrt(1 - p), tau = [c, s], oth = [s, -c];
  const way = [Math.cos(phi / 2), -Math.sin(phi / 2), Math.cos(phi / 2), Math.sin(phi / 2)];        // the piece's own way: diag(e^-i phi/2, e^i phi/2)
  const ix = (l, q) => 2 * l + q;
  const travel = (r, f) => { const o = new Float64Array(32);
    for (let l = 0; l < 2; l++) for (let q = 0; q < 2; q++) for (let m = 0; m < 2; m++) for (let u = 0; u < 2; u++) { const w = l + m === 0 ? f.f : l + m === 1 ? f.g : 1, i = 2 * (4 * ix(l, q) + ix(m, u));
      let x = r[i] * w, y = r[i + 1] * w; if (l + m + q + u === 0) x += f.s;
      const a = way[2 * q], b = way[2 * q + 1], d = way[2 * u], e = -way[2 * u + 1], re = a * d - b * e, im = a * e + b * d; o[i] = x * re - y * im; o[i + 1] = x * im + y * re; }
    return o; };
  const act = (r, a) => { const A = new Float64Array(32), V = [Math.cos(a), 0, 0, -Math.sin(a), 0, -Math.sin(a), Math.cos(a), 0];      // cos a - i sin a (first axis)
    for (let l = 0; l < 2; l++) for (let m = 0; m < 2; m++) for (let q = 0; q < 2; q++) for (let u = 0; u < 2; u++) { const i = 2 * (4 * ix(l, q) + ix(m, u)), P = tau[l] * tau[m], Q = oth[l] * oth[m]; A[i] = P * V[2 * (2 * q + u)] + (q === u ? Q : 0); A[i + 1] = P * V[2 * (2 * q + u) + 1]; }
    let x = turn(A, r, 4); const own = new Float64Array(8);                                       // last frame's piece: met again, then gone
    for (let l = 0; l < 2; l++) for (let m = 0; m < 2; m++) for (let q = 0; q < 2; q++) { const i = 2 * (4 * ix(l, q) + ix(m, q)); own[2 * (2 * l + m)] += x[i]; own[2 * (2 * l + m) + 1] += x[i + 1]; }
    x = new Float64Array(32); for (let l = 0; l < 2; l++) for (let m = 0; m < 2; m++) { const i = 2 * (4 * ix(l, 0) + ix(m, 0)); x[i] = own[2 * (2 * l + m)]; x[i + 1] = own[2 * (2 * l + m) + 1]; }
    return turn(A, x, 4); };                                                                      // a fresh piece, met for the first time
  let m = new Float64Array(32), b = new Float64Array(32); for (const f of G) { const a = Math.sqrt(KAPPA * f.h); m = act(travel(m, f), a); b = travel(act(b, a), f); }
  const count = (r) => r[0] + r[10] + r[20] + r[30], out = [nM * (count(m) - count(b))];
  // the thing alone
  const U = [c, 0, s, 0, s, 0, -c, 0];                                                            // rows: the tau, the other
  const read = (x, cr, ci) => { const y = turn(U, x, 2); const a = y[2] * cr - y[3] * ci, d = y[2] * ci + y[3] * cr; y[2] = a; y[3] = d; y[4] = a; y[5] = -d; return turn(dag(U, 2), y, 2); };
  const go = (x, f) => { const y = x.slice(); y[0] = x[0] * f.f + f.s; for (const i of [2, 3, 4, 5]) y[i] *= f.g; return y; };
  for (const kind of ['ACT', 'TRAVEL', 'FADE']) { let x = new Float64Array(8), y = new Float64Array(8);
    for (const f of G) { const a = Math.sqrt(KAPPA * f.h), C = Math.cos(a) ** 2, S = Math.sin(a) ** 2, cr = C - S * Math.cos(phi), ci = S * Math.sin(phi), M = Math.hypot(cr, ci);
      if (kind === 'ACT') { x = read(go(x, f), cr, ci); y = go(read(y, cr, ci), f); }
      else if (kind === 'FADE') { x = read(go(x, f), M, 0); y = go(read(y, M, 0), f); }
      else { x = read(read(go(x, f), cr / M, ci / M), M, 0); y = read(go(read(y, M, 0), f), cr / M, ci / M); } }
    out.push(nM * (x[0] + x[6] - y[0] - y[6])); }
  return out;
};
let bad = 0; const e = (x) => x.toExponential(5).padStart(13);
for (const [p, phi, nm] of [[0.5, Math.PI / 2, 'half the tau on l1, a quarter of the way'], [1 / 3, Math.PI / 2, 'a third, a quarter of the way'], [1 / 3, 1, 'a third, one radian'], [0.5, 0, 'half, the piece stands still (no turning)']]) {
  console.log(`\n${nm}\n  n_M   the walk with its bath   ACT           TRAVEL        FADE`); const R = [];
  for (const nM of [32, 64, 128]) { const r = both(nM, p, phi); R.push(r); console.log(`  ${String(nM).padStart(3)}   ${e(r[0]).padEnd(22)}  ${r.slice(1).map(e).join(' ')}`); }
  const L = R[2].map((v, i) => 2 * v - R[1][i]), M = R[1].map((v, i) => 2 * v - R[0][i]), err = Math.max(...L.map((v, i) => Math.abs(v - M[i])));
  const d = L.slice(1).map((v) => Math.abs(v - L[0])), ok = d[0] <= 4 * err && (phi === 0 ? d[1] <= 4 * err && d[2] <= 4 * err : d[1] > 20 * err && d[2] > 20 * err); if (!ok) bad++;
  console.log(`  limit ${e(L[0]).padEnd(22)}  ${L.slice(1).map(e).join(' ')}   the limit's own error ${err.toExponential(1)}; away from the walk by ${d.map((x) => x.toExponential(1)).join(', ')}: ${ok ? (phi === 0 ? 'all three are the walk' : 'ACT is the walk, TRAVEL and FADE are not') : 'RED'}`);
}
console.log(bad ? `\nRED: ${bad}` : '\nGREEN: what the act makes stands where the act stands'); process.exit(bad ? 1 : 0);
