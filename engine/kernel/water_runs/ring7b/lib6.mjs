// Ice VI: ten waters in a tetragonal cell (P4_2/nmc, two networks through each other), its hydrogens drawn by the ice rules
// with no net dipole. y and z of the eight waters are the published ones to two figures; the walk moves them where they rest.
import { rng, OH, HALF } from './lib7.mjs';
const Y = 0.2755, Z = 0.377;
export const SITES = [[0, 0, 0], [0.5, 0.5, 0.5], [0, Y, Z], [0, -Y, Z], [0.5 - Y, 0.5, Z + 0.5], [0.5 + Y, 0.5, Z + 0.5], [0.5, 0.5 + Y, 0.5 - Z], [0.5, 0.5 - Y, 0.5 - Z], [Y, 0, -Z], [-Y, 0, -Z]].map((s) => s.map((x) => x - Math.floor(x)));
// any crystal: sites in a cell of sides [a, a, c], na x na x nz cells, periodic for the draw; the four nearest are the bonds
export function crystal(sites, a, c, na, nz, seed, reach = 3.2) {
  const u = rng(seed), P = [], box = [na * a, na * a, nz * c];
  for (let k = 0; k < nz; k++) for (const s of [...sites].sort((x, y) => x[2] - y[2])) for (let j = 0; j < na; j++) for (let i = 0; i < na; i++) P.push([(i + s[0]) * a, (j + s[1]) * a, (k + s[2]) * c]);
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
if (process.argv[1].endsWith('lib6.mjs')) { const x = crystal(SITES, 6.18, 5.70, 4, 4, 1), b = [...new Set(x.bonds.map((l) => l.toFixed(3)))].sort(); console.log(x.n, 'waters', b.join(' '), 'dipole', x.dipole.map((y) => y.toFixed(3)).join(' '));
  // the two networks: how many pieces the bonds leave
  const c = Array.from({ length: x.n }, (_, i) => i), f = (i) => (c[i] === i ? i : (c[i] = f(c[i]))); for (const e of x.E) c[f(e.p)] = f(e.q); console.log('networks', new Set(c.map((_, i) => f(i))).size, 'density', (18.015 * 1.66053907 * x.n / (x.box[0] * x.box[1] * x.box[2])).toFixed(4)); }
