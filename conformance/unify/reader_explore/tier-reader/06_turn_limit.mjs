// Plane-wave algebra only (equal to the lattice to 5.3e-15 where both were run): the small-r limit of the three-beat defects.
import { HOPS } from './fdref.mjs';
const qmul = (a, b) => [a[0] * b[0] - a[1] * b[1] - a[2] * b[2] - a[3] * b[3], a[0] * b[1] + a[1] * b[0] - (a[2] * b[3] - a[3] * b[2]), a[0] * b[2] + a[2] * b[0] - (a[3] * b[1] - a[1] * b[3]), a[0] * b[3] + a[3] * b[0] - (a[1] * b[2] - a[2] * b[1])];
const qprod = (k, list) => { let U = [1, 0, 0, 0]; for (const [a, w] of list) { const q = [Math.cos(w * k[a]), 0, 0, 0]; q[1 + a] = -Math.sin(w * k[a]); U = qmul(q, U); } return U; };
const qd = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2], a[3] - b[3]);
const FR = (c) => HOPS.slice(5 * c, 5 * c + 5);
const DIRS = { '(1,1,0)/r2': [Math.SQRT1_2, Math.SQRT1_2, 0], '(1,1,1)/r3': [1, 1, 1].map((x) => x / Math.sqrt(3)), '(2,1,-1)/r6': [2, 1, -1].map((x) => x / Math.sqrt(6)), '(0.36,0.48,0.8)': [0.36, 0.48, 0.8] };
for (const [name, n] of Object.entries(DIRS)) {
  const rows = [];
  for (const r of [0.0125, 0.00625, 0.003125, 0.0015625, 0.00078125]) {
    const k = n.map((x) => r * x), K3 = k.map((x) => 3 * x), ub = qprod(k, HOPS), u3 = qmul(ub, qmul(ub, ub));
    const cont = (() => { const a = 6 * r; return qd(ub, [Math.cos(a), -Math.sin(a) * n[0], -Math.sin(a) * n[1], -Math.sin(a) * n[2]]); })();
    const seq = (s) => { let U = [1, 0, 0, 0]; for (const c of s) U = qmul(qprod(K3, FR(c)), U); return qd(u3, U) / r ** 3; };
    rows.push({ r, '1 beat vs F0': (qd(ub, qprod(K3, FR(0))) / r ** 3).toFixed(3), 'F1': (qd(ub, qprod(K3, FR(1))) / r ** 3).toFixed(3), 'F2': (qd(ub, qprod(K3, FR(2))) / r ** 3).toFixed(3), '3 beats vs 012': seq([0, 1, 2]).toFixed(3), '210': seq([2, 1, 0]).toFixed(3), '000': seq([0, 0, 0]).toFixed(3), '111': seq([1, 1, 1]).toFixed(3), '222': seq([2, 2, 2]).toFixed(3), 'beat vs continuum /r^3': (cont / r ** 3).toFixed(4), 'ratio 012/continuum': (seq([0, 1, 2]) * r ** 3 / cont).toFixed(3) });
  }
  console.log(name); console.table(rows);
}
