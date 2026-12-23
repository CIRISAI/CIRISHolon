// Scratch: the bucketed search against the search over every element, by bits (the element and the fourteen numbers).
//   node t_exh.mjs <sheet.json> [reads = 60000]
import { readFileSync } from 'node:fs';
import { makeSheet, exhaustive, G } from './phases_model.mjs';
const S = JSON.parse(readFileSync(process.argv[2] || 'sheet5.json', 'utf8')), n = +(process.argv[3] || 60000);
const A = makeSheet(S).M, B = makeSheet(S).M, { NV, NU, NP, EN, ne } = A;
let seed = 12345; const rnd = () => { seed = (Math.imul(seed, 1103515245) + 12345) >>> 0; return seed / 4294967296; };
const fb = new Float64Array(1), ub = new BigUint64Array(fb.buffer), bits = (x) => { fb[0] = x; return ub[0]; };
let diff = 0, reads = 0, hit = 0, firstBad = '';
const cmp = (grid, x, y, tag) => {
  const a = grid === 0 ? A.vu(x, y, -1) : A.ph(x, y, -1), b = exhaustive(B, grid, x, y, -1); reads++; if (a >= 0) hit++;
  let same = a === b; if (same) for (let i = 0; i < 14; i++) if (bits(A.OUT[i]) !== bits(B.OUT[i])) { same = false; break; }
  if (!same) { diff++; if (!firstBad) firstBad = `${tag} grid ${grid} x ${x} y ${y}: ${a} against ${b}`; }
};
// (1) points inside elements and on their edges and corners, some pushed out by small shares of the element's size
const push = [0, 0, 1e-16, 1e-15, 1e-13, 1e-11, 0.9e-9, 1.1e-9, 1e-7];
for (let i = 0; i < n; i++) {
  const e = Math.floor(rnd() * ne), k = EN[4 * e + 3] < 0 ? 3 : 4, w = [rnd(), rnd(), rnd(), rnd()].slice(0, k);
  const mode = i % 4; if (mode === 1) w[Math.floor(rnd() * k)] = 0; if (mode === 2) { w.fill(0); w[Math.floor(rnd() * k)] = 1; } if (mode === 3) { w[Math.floor(rnd() * k)] = -push[Math.floor(rnd() * push.length)]; }
  const sum = w.reduce((p, q) => p + q, 0); let v = 0, u = 0, p = 0;
  for (let j = 0; j < k; j++) { const nd = EN[4 * e + j]; v += w[j] / sum * NV[nd]; u += w[j] / sum * NU[nd]; p += w[j] / sum * NP[nd]; }
  cmp(0, v, u, 'element ' + e); cmp(1, p, u + p * v, 'element ' + e);
}
// (2) points on the buckets' own lines: the raw coordinate at each line, with a random other coordinate
const inv = (f, lo, hi, target) => { for (let i = 0; i < 200; i++) { const m = 0.5 * (lo + hi); if (f(m) < target) lo = m; else hi = m; } return [lo, hi]; };
for (let b = 1; b < G; b++) {
  const tx = b / (G * 0.999999);
  const [v0, v1] = inv((v) => A.xv(v), A.vmin, A.vmax, tx), [u0, u1] = inv((u) => A.yu(u), A.umin, A.umax, tx), [p0, p1] = inv((p) => A.xp(p), A.pmin, A.pmax, tx), [h0, h1] = inv((h) => A.yh(h), A.hmin, A.hmax, tx);
  for (let i = 0; i < 40; i++) { const u = A.umin + rnd() * (A.umax - A.umin), v = A.vmin * Math.pow(A.vmax / A.vmin, rnd()), h = A.hmin + rnd() * (A.hmax - A.hmin), p = A.pmin * Math.pow(A.pmax / A.pmin, rnd());
    cmp(0, v0, u, 'line'); cmp(0, v1, u, 'line'); cmp(0, v, u0, 'line'); cmp(0, v, u1, 'line'); cmp(1, p0, h, 'line'); cmp(1, p1, h, 'line'); cmp(1, p, h0, 'line'); cmp(1, p, h1, 'line'); }
}
// (3) anywhere in the bounds
for (let i = 0; i < n / 4; i++) { cmp(0, A.vmin * Math.pow(A.vmax / A.vmin, rnd()), A.umin + rnd() * (A.umax - A.umin), 'anywhere'); cmp(1, A.pmin * Math.pow(A.pmax / A.pmin, rnd()), A.hmin + rnd() * (A.hmax - A.hmin), 'anywhere'); }
console.log(`${reads} reads, ${hit} on the sheet: the bucketed search and the search over every element differ at ${diff}${firstBad ? ' (first: ' + firstBad + ')' : ''}`);
console.log(`the bucketed search: answered at the second width ${A.nPass2}, off the sheet after both ${A.nMiss}; elements tried a searched read ${(A.nTests / A.nSearch).toFixed(1)}`);
