// The lead's method test (2026-12-14, "sum the owed loops over return times"): can a partner loop be written as a sum
// over cells of products of lines? Test on tier PL's contact piece (-0.05693574 per e^2 at lambda = 1, PARTNER-READ-1),
// the equal-time (t = 0) term of the partner's loop, which by Parseval is a sum over cells x of the photino line's
// kernel times the word line's kernel.
//   contact = (1/N^3) sum_l c(l),  c(l) = -Z(l) (1 - a(-l).m(l))      (tier PL's integrand, F = -2 Z, w_p = (1 - a.m)/2)
//           = -mean(Z) + sum_i sum_x F_i(x) A_i(x),
//   F_i(x) = (1/N^3) sum_l Z(l) m_i(l) e^{i l x},  A_i(x) = (1/N^3) sum_l a_i(l) e^{i l x}   (a = v / sin Phi, the word's band axis)
// On a grid shifted half a step (no point at l = 0). Prints: the momentum sum; the full cell sum (the identity); the
// cell sum truncated at |x|_inf <= R; the word line's kernel |A(x)| along an axis, with its power-law slope; and the
// plant (Z dropped from F) to show the identity check convicts a wrong line.
// usage: node lines_in_cells.mjs [N]   (N even; default 48)

const N = Number(process.argv[2] ?? 48);
const PI = Math.PI;
const SUBS = [[0, 1], [1, 1], [2, 2], [1, 1], [0, 1], [1, 1], [2, 1], [0, 2], [2, 1], [1, 1], [2, 1], [0, 1], [1, 2], [0, 1], [2, 1]];
const lam = 1.0;
const grid = Array.from({ length: N }, (_, j) => -PI + (j + 0.5) * 2 * PI / N);

function kb(k) { let p = 1; for (const [a, w] of SUBS) p *= 1 - lam * (1 - Math.cos(w * k[a])) / 3; return 1 - p; }
function wordAxis(k) { // a = v / sin Phi on the carrier
  const [c0, c1, c2] = k.map(Math.cos), [s0, s1, s2] = k.map(Math.sin);
  const v = [s0 * c1 * c2, s1 * c2, s2], s = c0 * c1 * c2, K = kb(k), sk = Math.sin(K);
  const sp = Math.sqrt(s * s * sk * sk + v[0] ** 2 + v[1] ** 2 + v[2] ** 2);
  return sp > 1e-300 ? v.map((x) => x / sp) : [0, 0, 0];
}
function photino(l) { // axis m of W(-l), weight Z
  const h = l.map((x) => x / 2), [c0, c1, c2] = h.map(Math.cos), [s0, s1, s2] = h.map(Math.sin);
  const hv = [s0 * c1 * c2, s1 * c2, s2], hs = c0 * c1 * c2;
  const t = hv.map((x) => -2 * hs * x), n = Math.hypot(...t);
  return { m: n > 1e-300 ? t.map((x) => x / n) : [0, 0, 1], Z: Math.max(0, c0 * c1 * c2) };
}

// fields on the grid
const NN = N * N * N, idx = (i, j, k) => (i * N + j) * N + k;
const a = [new Float64Array(NN), new Float64Array(NN), new Float64Array(NN)];
const f = [new Float64Array(NN), new Float64Array(NN), new Float64Array(NN)];
const fPlant = [new Float64Array(NN), new Float64Array(NN), new Float64Array(NN)];
const Zg = new Float64Array(NN);
let cSum = 0;
for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) for (let k = 0; k < N; k++) {
  const l = [grid[i], grid[j], grid[k]], q = idx(i, j, k);
  const A = wordAxis(l), { m, Z } = photino(l), Am = wordAxis([-l[0], -l[1], -l[2]]);
  for (let d = 0; d < 3; d++) { a[d][q] = A[d]; f[d][q] = Z * m[d]; fPlant[d][q] = m[d]; }
  Zg[q] = Z;
  cSum += -Z * (1 - (Am[0] * m[0] + Am[1] * m[1] + Am[2] * m[2]));
}
const contactMomentum = cSum / NN;

// separable inverse DFT (1/N per axis), x in 0..N-1 (cell offsets, periodic), complex
const cosT = [], sinT = [];
for (let j = 0; j < N; j++) { cosT.push(new Float64Array(N)); sinT.push(new Float64Array(N)); for (let x = 0; x < N; x++) { cosT[j][x] = Math.cos(grid[j] * x); sinT[j][x] = Math.sin(grid[j] * x); } }
function idft3(re) {
  let R = Float64Array.from(re), I = new Float64Array(NN);
  for (let axis = 0; axis < 3; axis++) {
    const R2 = new Float64Array(NN), I2 = new Float64Array(NN);
    for (let u = 0; u < N; u++) for (let v = 0; v < N; v++) {
      for (let x = 0; x < N; x++) {
        let sr = 0, si = 0;
        for (let j = 0; j < N; j++) {
          const q = axis === 0 ? idx(j, u, v) : axis === 1 ? idx(u, j, v) : idx(u, v, j);
          const c = cosT[j][x], s = sinT[j][x];
          sr += R[q] * c - I[q] * s; si += R[q] * s + I[q] * c;
        }
        const o = axis === 0 ? idx(x, u, v) : axis === 1 ? idx(u, x, v) : idx(u, v, x);
        R2[o] = sr / N; I2[o] = si / N;
      }
    }
    R = R2; I = I2;
  }
  return { R, I };
}
const dist = (x) => Math.min(x, N - x); // torus distance of a cell offset

function cellSums(fs) {
  const F = fs.map(idft3), A = a.map(idft3);
  const meanZ = Zg.reduce((s, x) => s + x, 0) / NN;
  const Rs = [0, 1, 2, 3, 4, 6, 8, 12, 16, N / 2];
  const out = Rs.map(() => 0);
  for (let x = 0; x < N; x++) for (let y = 0; y < N; y++) for (let z = 0; z < N; z++) {
    const q = idx(x, y, z), r = Math.max(dist(x), dist(y), dist(z));
    let p = 0; for (let d = 0; d < 3; d++) p += F[d].R[q] * A[d].R[q] - F[d].I[q] * A[d].I[q];
    Rs.forEach((R, n) => { if (r <= R) out[n] += p; });
  }
  return { Rs, vals: out.map((s) => -meanZ + s), A };
}

console.log(`lines_in_cells: N = ${N}, lambda = ${lam}; tier PL's contact piece at lambda = 1: -0.05693574 (quadrature, 1e-6)`);
console.log(`momentum sum (the grid's midpoint rule): ${contactMomentum.toFixed(10)}`);
const r = cellSums(f);
r.Rs.forEach((R, n) => console.log(`  cells |x|_inf <= ${String(R).padStart(2)}: ${r.vals[n].toFixed(10)}  (minus the momentum sum ${(r.vals[n] - contactMomentum).toExponential(3)})`));
console.log(`identity gate (all cells against the momentum sum): ${Math.abs(r.vals[r.vals.length - 1] - contactMomentum).toExponential(3)}`);
console.log('the word line kernel |A(x e_0)| (sum over the three components):');
let prev = null;
for (const x of [1, 2, 4, 8, 12, 16].filter((x) => x < N / 2)) {
  const q = idx(x, 0, 0), m = Math.hypot(r.A[0].R[q], r.A[0].I[q], r.A[1].R[q], r.A[1].I[q], r.A[2].R[q], r.A[2].I[q]);
  console.log(`  x = ${x}: ${m.toExponential(4)}${prev ? `  slope ${(Math.log(m / prev.m) / Math.log(x / prev.x)).toFixed(3)}` : ''}`);
  prev = { x, m };
}
const p = cellSums(fPlant);
console.log(`plant (Z dropped from the photino line): all cells ${p.vals[p.vals.length - 1].toFixed(10)} against the momentum sum ${contactMomentum.toFixed(10)}: differs by ${Math.abs(p.vals[p.vals.length - 1] - contactMomentum).toExponential(3)}`);
console.log('DONE');
