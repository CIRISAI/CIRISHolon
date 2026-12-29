// Ice VII under the kernel's final law, on trial. A crystal of na x na x nz cubic cells of side a, two waters a
// cell, its hydrogens drawn by the ice rules with no net dipole, laid in the box of k_column between the kernel's own two walls.
import { readFileSync } from 'node:fs';
const K = process.env.KERNEL_DIR || new URL('./kernel/', import.meta.url).pathname;
export const G = await import(K + 'grow5s.mjs'), S = await import(K + 'scripts5g.mjs');
export const mod = new WebAssembly.Module(readFileSync(K + 'kernel_s5a.wasm'));
export const R = 0.0083144626, GPA = 1.66053906717, W = 18.015 * 1.66053907;   // W: g/cm3 of a water in an angstrom^3
export const N5 = 640, SIDE5 = 648, FLOOR = 656, CEIL = 664, KW = 300.0, WALL = 31850688 + 2 * 64 + 16, OH = 0.9665126781437391, HALF = (103.93659596153364 / 2) * Math.PI / 180;
export const rng = (seed) => { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
// the four bonds of a corner: the centre's cell less the corner's, and the direction in halves of a
const BOND = [[[0, 0, 0], [1, 1, 1]], [[0, -1, -1], [1, -1, -1]], [[-1, 0, -1], [-1, 1, -1]], [[-1, -1, 0], [-1, -1, 1]]];
// the hydrogens' draw: dir[4 c + b] is 1 where corner c gives its hydrogen on bond b, else the centre gives it
export function drawn(na, nz, seed) {
  const u = rng(seed), nc = na * na * nz, id = (i, j, k) => (((k + nz) % nz) * na + ((j + na) % na)) * na + ((i + na) % na);
  const at = (c) => [c % na, Math.floor(c / na) % na, Math.floor(c / (na * na))];
  const to = new Int32Array(4 * nc), back = Array.from({ length: nc }, () => []);
  for (let c = 0; c < nc; c++) for (let b = 0; b < 4; b++) { const [i, j, k] = at(c), t = BOND[b][0], q = id(i + t[0], j + t[1], k + t[2]); to[4 * c + b] = q; back[q].push(4 * c + b); }
  const dir = new Uint8Array(4 * nc).map(() => (u() < 0.5 ? 1 : 0)), out = new Int32Array(2 * nc);
  for (let e = 0; e < 4 * nc; e++) { if (dir[e]) out[e >> 2]++; else out[nc + to[e]]++; }
  // turn bonds that do not raise the count of waters with other than two hydrogens
  const bad = (x) => Math.abs(x - 2);
  let left = out.reduce((s, x) => s + bad(x), 0);
  while (left > 0) {
    const e = Math.floor(u() * 4 * nc), p = e >> 2, q = nc + to[e], [g, r] = dir[e] ? [p, q] : [q, p];
    const d = bad(out[g] - 1) + bad(out[r] + 1) - bad(out[g]) - bad(out[r]);
    if (d <= 0) { out[g]--; out[r]++; dir[e] ^= 1; left += d; }
  }
  // loops along the hydrogens' directions: a loop turned keeps the rule; those that go round the box change the dipole
  const dip = () => { const m = [0, 0, 0]; for (let e = 0; e < 4 * nc; e++) for (let x = 0; x < 3; x++) m[x] += (dir[e] ? 1 : -1) * BOND[e & 3][1][x]; return m; };
  const size = (m) => m[0] * m[0] + m[1] * m[1] + m[2] * m[2];
  let m = dip(), tries = 0;
  while ((size(m) > 0 || tries < 60 * nc) && tries < 4000 * nc) {
    tries++;
    const seen = new Map(), path = []; let v = Math.floor(u() * 2 * nc);
    while (!seen.has(v)) {
      seen.set(v, path.length);
      const gives = (v < nc ? [0, 1, 2, 3].map((b) => 4 * v + b).filter((e) => dir[e]) : back[v - nc].filter((e) => !dir[e]));
      const e = gives[u() < 0.5 ? 0 : 1]; path.push(e); v = v < nc ? nc + to[e] : e >> 2;
    }
    const loop = path.slice(seen.get(v)), d = [0, 0, 0];
    for (const e of loop) for (let x = 0; x < 3; x++) d[x] -= 2 * (dir[e] ? 1 : -1) * BOND[e & 3][1][x];
    const next = m.map((x, i) => x + d[i]);
    if (size(next) <= size(m)) { for (const e of loop) dir[e] ^= 1; m = next; }
  }
  return { na, nz, dir, to, back, dipole: m };
}
// the waters' nine coordinates. stacks: how many times the drawn cell stands on itself
export function places(cell, a, stacks = 1) {
  const { na, nz, dir, back } = cell, nc = na * na * nz, n = 2 * nc * stacks, r = new Float64Array(9 * n);
  let w = 0;
  const unit = (v) => { const l = Math.hypot(...v); return v.map((x) => x / l); };
  for (let s = 0; s < stacks; s++) for (let k = 0; k < nz; k++) for (const half of [0, 1]) for (let j = 0; j < na; j++) for (let i = 0; i < na; i++) {
    const c = (k * na + j) * na + i, o = [i, j, k + s * nz].map((x) => (x + 0.5 * half) * a);
    const e = half ? back[c].filter((q) => !dir[q]) : [0, 1, 2, 3].map((b) => 4 * c + b).filter((q) => dir[q]);
    const [p, q] = e.map((x) => unit(BOND[x & 3][1].map((y) => (half ? -y : y))));
    const up = unit(p.map((x, y) => x + q[y])), over = unit(p.map((x, y) => x - q[y]));
    r.set(o, 9 * w);
    [1, -1].forEach((sg, h) => o.forEach((x, y) => { r[9 * w + 3 + 3 * h + y] = x + OH * (Math.cos(HALF) * up[y] + sg * Math.sin(HALF) * over[y]); }));
    w++;
  }
  return r;
}
// an instance with the waters r in a box of a side, between two walls
export function laid(r, side, walls = null) {
  const m = G.start(mod, 7), { X, d } = m, n = r.length / 9;
  G.column(m, Math.ceil(n / 120), side, 10.0);
  d.setInt32(N5, n, true);
  if (d.getFloat64(WALL, true) !== 40) throw new Error('the WALL row is not where it was'); d.setFloat64(WALL, KW, true);   // the walls stiffer than the kernel's 40
  relay(m, r, walls);
  return m;
}
export function relay(m, r, walls = null) {
  const { X, d } = m, n = r.length / 9;
  S.lay(m, S.R5, r); S.lay(m, S.V5, new Float64Array(9 * n));
  if (walls) { d.setFloat64(FLOOR, walls[0], true); d.setFloat64(CEIL, walls[1], true); }
  G.passAt(m);
  return m;
}
export const energy = (m) => m.X.m_e_pot() / m.X.m_n();
