// s7_search.mjs -- scratch read 7: the insertion's search. Variants of the fixed search on the record's nine
// distinct columns, four insertions each: the energy each brings, the grid points that pass, and the number
// of molecule pairs tested (the search's work, counted, not timed).
import { fresh, begin, genColumns, genRow, f64 } from './lib.mjs';
import { field } from './draw.mjs';
const s = begin(fresh()), F = field(s), G = genColumns(s), E = s.E, side = s.side;
const rr = (x) => { const t = Math.trunc(x), fr = x - t; return Math.abs(fr) >= 0.5 ? t + Math.sign(x) : t; };
const cols = [0, 1, 2, 9, 10, 11, 18, 19, 20];
// the record's rows by column, and the rows of the 25 columns within two of a column on each axis
const colOfRow = new Int32Array(1296); for (let c = 0; c < 81; c++) for (let k = 0; k < G.count[c]; k++) colOfRow[G.first[c] + k] = c;
const near = (c) => { const out = []; const cx = c % 9, cy = Math.floor(c / 9); for (let q = 0; q < 1296; q++) { const x = colOfRow[q] % 9, y = Math.floor(colOfRow[q] / 9); const dx = Math.min((x - cx + 9) % 9, (cx - x + 9) % 9), dy = Math.min((y - cy + 9) % 9, (cy - y + 9) % 9); if (dx <= 2 && dy <= 2) out.push(q); } return out; };
const recOrient = (c, K) => { const out = []; for (let k = 0; k < K; k++) { const r = genRow(s, (G.first[c] + k) % 1296).r; out.push([[r[3] - r[0], r[4] - r[1], r[5] - r[2]], [r[6] - r[0], r[7] - r[1], r[8] - r[2]]]); } return out; };
function search(c, count, v) {
  const rowsN = v.near ? near(c) : Array.from({ length: 1296 }, (_, q) => q);
  const orient = v.orient === 'rec' ? recOrient(c, v.K) : F.orient.slice(0, v.K);
  const ix = c % 9, iy = Math.floor(c / 9), extra = [], es = [];
  let tests = 0, passed = 0;
  const zs = []; for (let j = 0; ; j++) { const z = s.floor + (j + 0.5) * (E / 8.0); if (z > s.ceil) break; zs.push(z); }
  for (let t = 0; t < count; t++) {
    let best = null;
    for (let i = 1; i <= 6; i++) for (let jy = 1; jy <= 6; jy++) for (const z of zs) {
      const p = [(ix + (i + 0.5) / 8.0) * E, (iy + (jy + 0.5) / 8.0) * E, z];
      let d2 = Infinity;
      for (const q of rowsN) { let dx = p[0] - F.R[9 * q], dy = p[1] - F.R[9 * q + 1]; const dz = p[2] - F.R[9 * q + 2]; dx -= side * rr(dx / side); dy -= side * rr(dy / side); const x = dx * dx + dy * dy + dz * dz; if (x < d2) d2 = x; }
      for (const b of extra) { const dx = p[0] - b[0], dy = p[1] - b[1], dz = p[2] - b[2]; const x = dx * dx + dy * dy + dz * dz; if (x < d2) d2 = x; }
      tests += rowsN.length;
      if (d2 < v.lo * v.lo || d2 >= v.hi * v.hi) continue;
      passed++;
      for (const [h1, h2] of orient) {
        const a = [p[0], p[1], p[2], p[0] + h1[0], p[1] + h1[1], p[2] + h1[2], p[0] + h2[0], p[1] + h2[1], p[2] + h2[2]];
        let e = 0.0; for (const q of rowsN) e += F.pair(a, F.R, 9 * q); for (const b of extra) e += F.pair(a, b, 0);
        tests += rowsN.length;
        if (best === null || e < best.e) best = { e, a };
      }
    }
    if (best === null) return { es, tests, passed, none: true };
    extra.push(best.a); es.push(best.e);
  }
  return { es, tests, passed };
}
const V = [
  ['every row, 64 orientations of the generator, 2.5 A clear', { near: false, orient: 'gen', K: 64, lo: 2.5, hi: 1e9 }],
  ['25 columns, 64 of the generator, nearest oxygen from 2.5 to 3.5 A', { near: true, orient: 'gen', K: 64, lo: 2.5, hi: 3.5 }],
  ['25 columns, 64 poses of the record, 2.5 to 3.5 A', { near: true, orient: 'rec', K: 64, lo: 2.5, hi: 3.5 }],
  ['25 columns, 32 poses of the record, 2.5 to 3.5 A', { near: true, orient: 'rec', K: 32, lo: 2.5, hi: 3.5 }],
  ['25 columns, 16 poses of the record, 2.5 to 3.5 A', { near: true, orient: 'rec', K: 16, lo: 2.5, hi: 3.5 }],
  ['25 columns, 64 poses of the record, 2.6 to 3.2 A', { near: true, orient: 'rec', K: 64, lo: 2.6, hi: 3.2 }],
];
const only = process.env.ONLY ? process.env.ONLY.split(',').map(Number) : V.map((_, i) => i);
for (const i of only) {
  const [name, v] = V[i];
  const all = [[], [], [], []]; let tests = 0, passed = 0, none = 0;
  for (const c of cols) { const r = search(c, 4, v); r.es.forEach((e, t) => all[t].push(e)); tests += r.tests; passed += r.passed; if (r.none) none++; }
  const st = (a) => a.length ? `${(a.reduce((x, y) => x + y, 0) / a.length).toFixed(1)} (${Math.min(...a).toFixed(1)} to ${Math.max(...a).toFixed(1)})` : 'none';
  console.log(`${name}: energy of insertion 1: ${st(all[0])}; 2: ${st(all[1])}; 3: ${st(all[2])}; 4: ${st(all[3])} kJ/mol; grid points passing a search ${(passed / 36).toFixed(1)}; molecule pairs tested a search ${(tests / 36).toFixed(0)}${none ? `; ${none} columns with no site` : ''}`);
}
process.exit(0);
