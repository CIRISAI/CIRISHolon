// Ice VI in a box whose sides stand turned to the cell's: the side is p cells along one axis and q along the other, so p^2 + q^2 cells
// fill the square and the crystal is whole across it. Else as lib6.mjs's crystal: ten waters a cell, hydrogens by the ice rules, no dipole.
import { rng, OH, HALF } from './lib7.mjs';
export { SITES } from './lib6.mjs';
// the box of the turn [p, q]: its side, the cells in it, a place in cells brought into the box, a wave (h, k) of the cell in the box
export function boxOf([p, q], a) {
  const L = Math.hypot(p, q), co = p / L, si = q / L, side = a * L, cells = [], put = (x, y) => [x * co + y * si, -x * si + y * co].map((v) => { const w = v * a; return w - side * Math.floor(w / side + 1e-9); });
  const seen = new Set(); for (let j = -q; j <= p + q; j++) for (let i = -q; i <= p + q; i++) { const u = (i * p + j * q) / (L * L), v = (-i * q + j * p) / (L * L); if (u > -1e-9 && u < 1 - 1e-9 && v > -1e-9 && v < 1 - 1e-9) { cells.push([i, j]); seen.add(`${u.toFixed(6)} ${v.toFixed(6)}`); } }
  if (cells.length !== p * p + q * q || seen.size !== cells.length) throw new Error(`the turn ${p}, ${q} gives ${cells.length} cells`);
  return { side, cells, put, wave: ([h, k]) => [(2 * Math.PI / a) * (h * co + k * si), (2 * Math.PI / a) * (-h * si + k * co)] };
}
export function turned(sites, a, c, turn, nz, seed, reach = 3.2) {
  const u = rng(seed), P = [], { side, cells, put } = boxOf(turn, a), box = [side, side, nz * c];
  for (let k = 0; k < nz; k++) for (const s of [...sites].sort((x, y) => x[2] - y[2])) for (const [i, j] of cells) { const [x, y] = put(i + s[0], j + s[1]); P.push([x, y, (k + s[2]) * c]); }
  const n = P.length, sep = (p, q) => q.map((x, y) => { const d = x - p[y]; return d - box[y] * Math.round(d / box[y]); }), E = [], of = Array.from({ length: n }, () => []);
  for (let i = 0; i < n; i++) { const near = []; for (let j = 0; j < n; j++) if (j !== i) { const d = sep(P[i], P[j]), l = Math.hypot(...d); if (l < reach) near.push([l, j, d]); } near.sort((x, y) => x[0] - y[0]); if (near.length < 4) throw new Error(`water ${i} has ${near.length} neighbours`);
    for (const [l, j, d] of near.slice(0, 4)) if (i < j) { of[i].push(E.length); of[j].push(E.length); E.push({ p: i, q: j, d, l }); } }
  const four = of.every((x) => x.length === 4); if (!four) throw new Error('a water with other than four bonds');
  // dir[e] = 1: p gives its hydrogen to q
  const m = E.length, dir = new Uint8Array(m).map(() => (u() < 0.5 ? 1 : 0)), out = new Int32Array(n), bad = (x) => Math.abs(x - 2);
  E.forEach((e, k) => { out[dir[k] ? e.p : e.q]++; }); let left = out.reduce((s, x) => s + bad(x), 0);
  while (left > 0) { const k = Math.floor(u() * m), e = E[k], [g, r] = dir[k] ? [e.p, e.q] : [e.q, e.p], d = bad(out[g] - 1) + bad(out[r] + 1) - bad(out[g]) - bad(out[r]); if (d <= 0) { out[g]--; out[r]++; dir[k] ^= 1; left += d; } }
  // the dipole as the sum of the bonds' unit ways; loops turned while it does not grow
  const way = E.map((e) => e.d.map((x) => x / e.l)), dip = () => { const s = [0, 0, 0]; E.forEach((_, k) => { for (let x = 0; x < 3; x++) s[x] += (dir[k] ? 1 : -1) * way[k][x]; }); return s; }, size = (v) => v[0] ** 2 + v[1] ** 2 + v[2] ** 2;
  let M = dip(), tries = 0;
  while ((size(M) > 1e-3 * n || tries < 30 * n) && tries < 3000 * n) { tries++;
    const seen = new Map(), path = []; let v = Math.floor(u() * n);
    while (!seen.has(v)) { seen.set(v, path.length); const gives = of[v].filter((k) => (E[k].p === v) === !!dir[k]), k = gives[Math.floor(u() * gives.length)]; path.push(k); v = E[k].p === v ? E[k].q : E[k].p; }
    const loop = path.slice(seen.get(v)), d = [0, 0, 0]; for (const k of loop) for (let x = 0; x < 3; x++) d[x] -= 2 * (dir[k] ? 1 : -1) * way[k][x];
    const next = M.map((x, i) => x + d[i]); if (size(next) <= size(M) + 1e-12) { for (const k of loop) dir[k] ^= 1; M = next; } }
  const r = new Float64Array(9 * n), unit = (x) => { const l = Math.hypot(...x); return x.map((y) => y / l); };
  for (let w = 0; w < n; w++) { const g = of[w].filter((k) => (E[k].p === w) === !!dir[k]).map((k) => way[k].map((x) => (E[k].p === w ? x : -x))), [p, q] = g, up = unit(p.map((x, y) => x + q[y])), over = unit(p.map((x, y) => x - q[y])); r.set(P[w], 9 * w);
    [1, -1].forEach((sg, h) => P[w].forEach((x, y) => { r[9 * w + 3 + 3 * h + y] = x + OH * (Math.cos(HALF) * up[y] + sg * Math.sin(HALF) * over[y]); })); }
  return { r, n, dipole: M, bonds: E.map((e) => e.l), of, E, box };
}
