import fs from 'node:fs';
const path = process.argv[2];
const lines = fs.readFileSync(path, 'utf8').split('\n').filter(l => l.trim() && !l.startsWith('#'));
const hdr = lines[0].trim().split(/\s+/).map(Number);
const [side, floor, ceil, n] = hdr;
const MASS = [15.9994, 1.008, 1.008], mt = (15.9994 + 1.008) + 1.008, KB = 0.0083144626, ACC = 100.0;
let P = [0, 0, 0], ke = 0, zs = [], bsum = 0, ox = [];
for (let m = 0; m < n; m++) {
  const t = lines[1 + m].trim().split(/\s+/).map(Number);
  const r = [t.slice(0, 3), t.slice(3, 6), t.slice(6, 9)], cv = t.slice(9, 12), om = t.slice(12, 15);
  const c = [0, 0, 0];
  for (let k = 0; k < 3; k++) for (let d = 0; d < 3; d++) c[d] += MASS[k] * r[k][d] / mt;
  zs.push(c[2]); ox.push(r[0][2]);
  for (let k = 0; k < 3; k++) {
    const dd = [r[k][0] - c[0], r[k][1] - c[1], r[k][2] - c[2]];
    const x = [om[1] * dd[2] - om[2] * dd[1], om[2] * dd[0] - om[0] * dd[2], om[0] * dd[1] - om[1] * dd[0]];
    const v = [cv[0] + x[0], cv[1] + x[1], cv[2] + x[2]];
    for (let d = 0; d < 3; d++) P[d] += MASS[k] * v[d];
    ke += 0.5 * MASS[k] * (v[0] * v[0] + v[1] * v[1] + v[2] * v[2]) / ACC;
    bsum += MASS[k] * (Math.abs(r[k][0]) + Math.abs(r[k][1]) + Math.abs(r[k][2]));
  }
}
const M = n * mt, V = P.map(p => p / M);
const Kcom = (P[0] ** 2 + P[1] ** 2 + P[2] ** 2) / (2 * M * ACC), Kz = P[2] ** 2 / (2 * M * ACC);
const T = 2 * ke / (KB * 6 * n), Tin = 2 * (ke - Kcom) / (KB * (6 * n - 3));
const top = Math.max(...ox);
const band = ox.filter(z => z < top - 4 && z > top - 9).length;
const rho = band * mt * 1.66053906660e-27 / (side * side * 5 * 1e-30);
console.log({ side, floor, ceil, n, P, V, ke, T, Kcom, Kz, Tin, zmax: Math.max(...zs), zmin: Math.min(...zs), tCeil: (ceil - Math.max(...zs)) / V[2], stepCeil: (ceil - Math.max(...zs)) / V[2] / 0.0025, bsum, bound2500: 2 * 2 ** -52 * 2500 * bsum / 0.0025, band, rho });
