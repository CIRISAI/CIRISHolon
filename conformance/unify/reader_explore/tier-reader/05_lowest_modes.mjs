// The lowest untwisted modes of the kernel's boxes: tier defect and discarded fraction, free walk, plane-wave algebra
// (equal to the lattice measurement to 5.3e-15, out_02A.txt), with one lattice confirmation on the kernel at L = 18 and 24.
import * as R from './fdref.mjs';
const K = await R.loadKernel();
const qmul = (a, b) => [a[0] * b[0] - a[1] * b[1] - a[2] * b[2] - a[3] * b[3], a[0] * b[1] + a[1] * b[0] - (a[2] * b[3] - a[3] * b[2]), a[0] * b[2] + a[2] * b[0] - (a[3] * b[1] - a[1] * b[3]), a[0] * b[3] + a[3] * b[0] - (a[1] * b[2] - a[2] * b[1])];
const qprod = (k, list) => { let U = [1, 0, 0, 0]; for (const [a, w] of list) { const q = [Math.cos(w * k[a]), 0, 0, 0]; q[1 + a] = -Math.sin(w * k[a]); U = qmul(q, U); } return U; };
const qd = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2], a[3] - b[3]);
function planeWave(L, kappa) { const f = new Float64Array(12 * L ** 3); const rnd = R.rng(11), chi = []; for (let i = 0; i < 12; i++) chi.push(rnd() - 0.5);
  for (let z = 0; z < L; z++) for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) { const ph = kappa[0] * x + kappa[1] * y + kappa[2] * z, c = Math.cos(ph), s = Math.sin(ph), i = x + L * (y + L * z);
    for (let m = 0; m < 6; m++) { f[12 * i + 2 * m] = chi[2 * m] * c - chi[2 * m + 1] * s; f[12 * i + 2 * m + 1] = chi[2 * m] * s + chi[2 * m + 1] * c; } }
  return R.normalize(f); }
const rows = [];
for (const L of [18, 24]) for (const n of [[1, 0, 0], [1, 1, 0], [1, 1, 1], [2, 1, 0]]) {
  const k = n.map((x) => 2 * Math.PI * x / L), r = Math.hypot(...k), K3 = k.map((x) => 3 * x);
  const alg = [0, 1, 2].map((c) => qd(qprod(k, R.HOPS), qprod(K3, R.HOPS.slice(5 * c, 5 * c + 5))));
  const keep = k.reduce((p, x) => p * ((1 + 2 * Math.cos(x)) / 3) ** 2, 1);
  const psi = planeWave(L, k); K.init(L, { schedule: 1, theta: 0 }); const U = K.beat(psi, 1);
  const a0 = R.reduce27(psi, L).a, a1 = R.reduce27(U, L).a, P = R.makeParams({ schedule: 1, theta: 0 });
  const lat = R.dist(a1, R.frame(a0, L / 3, 0, P)) / Math.sqrt(R.norm2(a0));
  rows.push({ L, mode: n.join(','), 'r = |kappa|': r.toFixed(4), 'discarded fraction': (1 - keep).toFixed(4), 'defect vs F0': alg[0].toFixed(4), 'vs F1': alg[1].toFixed(4), 'vs F2': alg[2].toFixed(4), 'lattice (kernel) vs F0': lat.toFixed(4), '27.19 r^3': (27.19 * r ** 3).toFixed(4) });
}
console.table(rows);
console.log('The largest possible value of the defect per unit retained norm is 2 (two unit vectors opposed).');
