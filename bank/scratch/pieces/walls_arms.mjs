// The walls' test for the arms' words, in the densest set, where the walls stand nearest the middle half.
// A piece a molecule of the inner 150 waters of the middle half (by the oxygens' heights), less a molecule of the outer 150.
// Bar, written before the run: the words of pairs (P1), the words of triples (W3 + O), the answer to every pair pull at once (P1 + W3 + R3)
//   and the pair pulls together (W3 + R3) each read zero within 2 of their errors (six boxes, six frames a box, errors over the boxes).
// Planted fault: the 150 waters at the walls in the outer window's stead, on one frame a box; a piece then stands over 5 errors from zero.
import * as L from './lib.mjs';
import { machine, scene, words } from './hear_arms.mjs';
const KJ = 2625.4996394799, M = machine(), t0 = L.cpu(), NAMES = ['words of pairs (P1)', 'words of triples (W3 + O)', 'answer to every pair pull at once', 'pair pulls together (W3 + R3)'];
const split = (f, list, inner) => { const sc = scene(f, list), per = []; words(M, sc, 0, per); const a = [0, 0, 0, 0], b = [0, 0, 0, 0]; let na = 0, nb = 0; per.forEach((p, k) => { const v = [p[0], p[1] + p[3], p[0] + p[1] + p[2], p[1] + p[2]], t = inner.has(sc.mid[k]) ? a : b; v.forEach((x, c) => { t[c] += x; }); if (t === a) na++; else nb++; }); return a.map((x, c) => KJ * ((x / na) - (b[c] / nb))); };
const boxes = L.boxes().filter((b) => b.set === 'hi'), real = [], fault = [];
for (const b of boxes) {
  const fs = L.framesOf(b), qs = fs.length > 20 ? [3, 9, 16, 23, 30, 36] : [1, 4, 8, 11, 15, 18], rows = [];
  for (const q of qs) {
    const f = fs[q], N = f.r.length / 9, rank = Array.from({ length: N }, (_, i) => i).sort((x, y) => f.r[(9 * x) + 2] - f.r[(9 * y) + 2]), e = N / 8, inner = new Set(rank.slice(3 * e, 5 * e));
    rows.push(split(f, null, inner));
    if (q === qs[2]) fault.push(split(f, [...rank.slice(3 * e, 5 * e), ...rank.slice(0, e), ...rank.slice(7 * e)].sort((x, y) => x - y), inner));
  }
  real.push([0, 1, 2, 3].map((c) => L.mean(rows.map((r) => r[c]))));
}
let pass = true, caught = false; const lines = [];
NAMES.forEach((nm, c) => { const v = real.map((r) => r[c]), m = L.mean(v), e = L.sem(v), fv = fault.map((r) => r[c]), fm = L.mean(fv), fe = L.sem(fv); if (!(Math.abs(m / e) < 2)) pass = false; if (Math.abs(fm / fe) > 5) caught = true; lines.push(`     ${nm}: ${m.toFixed(4)} ± ${e.toFixed(4)} kJ/mol (${Math.abs(m / e).toFixed(1)} errors); planted fault ${fm.toFixed(4)} ± ${fe.toFixed(4)} (${Math.abs(fm / fe).toFixed(1)} errors)`); });
console.log(`${pass ? 'ok  ' : 'MISS'} the walls' test for the arms, the densest set: ${boxes.length} boxes, six frames a box, the inner 150 less the outer 150 of the middle half`);
console.log(lines.join('\n'));
console.log(`${caught ? 'ok  ' : 'MISS'} the planted fault (the 150 at the walls for the outer 150, one frame a box)${caught ? ' caught' : ' NOT caught'}; ${(L.cpu() - t0).toFixed(0)} s of a processor`);
