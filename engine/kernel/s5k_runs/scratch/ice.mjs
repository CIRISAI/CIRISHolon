// Scratch: put an ordinary-ice slab (the page's crystal builder: ideal lattice, ice rules) into the kernel's water
// arrays and run the kernel's own step on it. The host writes the header and the arrays; the build would do this in the
// kernel.
import { open, R5, V5, F5, MASS, MT, KB } from './klib.mjs';
import { crystal } from '../../../../docs/water-cube/cube-atoms.js';
export const SQ3 = Math.sqrt(3), CA = Math.sqrt(8 / 3);
// a: the lattice's a (A); reps: [nx, ny, nz] cells of a x sqrt(3)a x 1.633a (8 molecules a cell); square: fit x and y to
// one side; zc: the scale on c (1 = the ideal ratio)
export function iceSlab({ a, reps, seed = 1, zc = 1, zlo = -8, room = 25, square = true, column = false }) {
  const v = a * a * a * SQ3 * CA / 8, rho = 18.0154 / (0.602214076 * v) * 1000;
  const C = crystal('Ih', rho, seed, reps);
  // a column: the lattice's b along z (x along a, y along c): swap the second and third coordinates of every site
  if (column) { for (const m of C.mols) for (const p of m.x) { const t = p[1]; p[1] = p[2]; p[2] = t; } const t = C.box[1]; C.box[1] = C.box[2]; C.box[2] = t; }
  const S = open(6), { X, d } = S;
  const N = C.mols.length; if (N > 1296) throw new Error('too many molecules: ' + N);
  const bx = C.box[0], by = C.box[1], Lb = square ? 0.5 * (bx + by) : Math.max(bx, by), sx = square ? Lb / bx : 1, sy = square ? Lb / by : 1;
  let zmin = Infinity, zmax = -Infinity;
  const at = [];
  for (const m of C.mols) { const O = m.x[0], P = [O[0] * sx, O[1] * sy, O[2] * zc]; at.push([P, [P[0] + m.x[1][0] - O[0], P[1] + m.x[1][1] - O[1], P[2] + m.x[1][2] - O[2]], [P[0] + m.x[2][0] - O[0], P[1] + m.x[2][1] - O[1], P[2] + m.x[2][2] - O[2]]]); zmin = Math.min(zmin, P[2]); zmax = Math.max(zmax, P[2]); }
  const dz = zlo - zmin;
  d.setInt32(640, N, true); d.setFloat64(648, Lb, true); d.setFloat64(656, zlo - 3, true); d.setFloat64(664, zmax + dz + room, true);
  for (let m = 0; m < N; m++) for (let s = 0; s < 3; s++) for (let k = 0; k < 3; k++) {
    d.setFloat64(R5 + (3 * m + s) * 24 + 8 * k, at[m][s][k] + (k === 2 ? dz : 0), true);
    d.setFloat64(V5 + (3 * m + s) * 24 + 8 * k, 0, true); d.setFloat64(F5 + (3 * m + s) * 24 + 8 * k, 0, true);
  }
  S.n = N; S.L = Lb; S.C = C; S.sx = sx; S.sy = sy; S.thick = zmax - zmin;
  S.site0 = at.map((q) => [q[0][0], q[0][1], q[0][2] + dz]);
  return S;
}
// mean square distance of the oxygens from their lattice sites, the slab's own drift and its stretch along z taken off;
// order: |sum exp(i 4 pi x / a_x)| / n, 1 for the perfect lattice
export function fromSites(S) {
  const { n, L } = S; const dl = []; let sz = 0, szz = 0, sd = 0, szd = 0, cx = 0, cy = 0;
  for (let m = 0; m < n; m++) { let dx = S.pos(m, 0, 0) - S.site0[m][0], dy = S.pos(m, 0, 1) - S.site0[m][1]; const dzz = S.pos(m, 0, 2) - S.site0[m][2]; dx -= L * Math.round(dx / L); dy -= L * Math.round(dy / L); dl.push([dx, dy, dzz]); cx += dx; cy += dy; const z0 = S.site0[m][2]; sz += z0; szz += z0 * z0; sd += dzz; szd += z0 * dzz; }
  cx /= n; cy /= n; const c1 = (n * szd - sz * sd) / (n * szz - sz * sz), c0 = (sd - c1 * sz) / n; let q = 0, far = 0;
  for (let m = 0; m < n; m++) { const [dx, dy, dzz] = dl[m]; const r2 = (dx - cx) ** 2 + (dy - cy) ** 2 + (dzz - c0 - c1 * S.site0[m][2]) ** 2; q += r2; if (r2 > 2.25) far++; }
  const ax = L / S.C.reps[0]; let re = 0, im = 0; for (let m = 0; m < n; m++) { const ph = 4 * Math.PI * S.pos(m, 0, 0) / ax; re += Math.cos(ph); im += Math.sin(ph); }
  return { msd: q / n, far, stretch: c1, order: Math.hypot(re, im) / n };
}
