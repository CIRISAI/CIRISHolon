// The arms answering all neighbours at once, read: four/A.npy and four/B.npy as lines a frame in heard/four.jsonl.   node four_read.mjs NAME...
// A water has three lines, the spreads -0.004, 0, +0.004 along z: [frame, water, spread, one, two, full, plain, two within 7.4 A].
// The pieces a frame: full - one - two (what four waters and more add), plain - one - (two of the pair pulls alone is not kept), full, one, two.
// The spread is along one axis, so the reader's slope of a spread of all three is three times it.
import { readFileSync } from 'node:fs';
import * as L from './lib.mjs';
function npy(file) { const b = readFileSync(file), n = b.readUInt16LE(8), head = b.subarray(10, 10 + n).toString('latin1'), shape = /\((\d+), (\d+)\)/.exec(head).slice(1).map(Number); return { shape, x: new Float64Array(b.buffer.slice(b.byteOffset + 10 + n, b.byteOffset + 10 + n + (8 * shape[0] * shape[1]))) }; }
L.begin('four'); let waters = 0; const all = [], boxFrames = {}, where = [];   // where: [set, inner or outer by height, the piece] a water
for (const name of process.argv.slice(2)) {
  const { shape, x } = npy(`${L.HERE}four/${name}.npy`), frames = JSON.parse(readFileSync(`${L.HERE}four/${name}.json`, 'utf8')), by = frames.map(() => []);
  const step = name.endsWith('0') ? 1 : 3;   // a name that ends in 0 holds the places as they stand alone
  for (let i = 0; i < shape[0]; i += step) { const row = (q) => Array.from(x.subarray(8 * (i + q), 8 * (i + q + 1))); by[row(0)[0]].push(step === 3 ? [row(0), row(1), row(2)] : [null, row(0), null]); }
  frames.forEach(([box, q], fi) => {
    if (!by[fi].length) return;
    const piece = (f) => ({ u: L.mean(by[fi].map((w) => f(w[1]))), s: by[fi][0][0] ? 3 * L.mean(by[fi].map((w) => (f(w[2]) - f(w[0])) / (2 * L.DS))) : undefined }), P = { 'arms, all at once past the words of pairs and triples (four waters and more)': (r) => r[5] - r[3] - r[4], 'arms, every pair pull and own pull at once (full)': (r) => r[5], 'arms, each neighbour alone (one)': (r) => r[3], 'arms, two neighbours and their own pull together (two)': (r) => r[4], 'arms, every pair pull at once (plain)': (r) => r[6] };
    const u = {}, s = {}; for (const [k, f] of Object.entries(P)) { const v = piece(f); u[k] = v.u; s[k] = v.s; }
    const f = (boxFrames[box] ??= L.framesOf(`${L.FRAMES}box_${box}.json`))[q], N = f.r.length / 9, rank = new Map(Array.from({ length: N }, (_, i) => i).sort((a, c) => f.r[(9 * a) + 2] - f.r[(9 * c) + 2]).map((i, k) => [i, k]));
    for (const w of by[fi]) { const k = rank.get(w[1][1]); where.push([box.split('_')[0], k >= (3 * N) / 8 && k < (5 * N) / 8 ? 'inner' : 'outer', w[1][5] - w[1][3] - w[1][4]]); }
    L.hear('four', { box, q, waters: by[fi].length, u, s }); waters += by[fi].length; for (const w of by[fi]) all.push([w[1][5] - w[1][3] - w[1][4], w[0] ? ((w[2][5] - w[2][3] - w[2][4]) - (w[0][5] - w[0][3] - w[0][4])) / (2 * L.DS) : NaN]);
  });
}
const sd = (v) => Math.sqrt(v.reduce((t, a) => t + ((a - L.mean(v)) ** 2), 0) / (v.length - 1)), e = all.map((a) => a[0]), p = all.filter((a) => Number.isFinite(a[1])).map((a) => -56.17 * a[1]);
console.log(`${waters} waters; four waters and more: ${L.mean(e).toFixed(4)} ± ${(sd(e) / Math.sqrt(e.length)).toFixed(4)} kJ/mol a molecule (a water's own scatter ${sd(e).toFixed(3)}); at still places ${L.mean(p).toFixed(1)} ± ${(sd(p) / Math.sqrt(p.length)).toFixed(1)} MPa at 1.0119 g/cm3 on ${p.length} of them (waters taken as apart)`);
// the walls' reading: four waters and more, a water of the inner 150 by height and a water of the outer 150 of the middle half, by set
for (const set of L.SETS) { const v = (w) => where.filter((x) => x[0] === set && x[1] === w).map((x) => x[2]), a = v('inner'), b = v('outer'); if (a.length > 1 && b.length > 1) console.log(`  ${set}: the inner 150 ${L.mean(a).toFixed(4)} ± ${L.sem(a).toFixed(4)} (${a.length} waters), the outer 150 ${L.mean(b).toFixed(4)} ± ${L.sem(b).toFixed(4)} (${b.length}); inner less outer ${(L.mean(a) - L.mean(b)).toFixed(4)} ± ${Math.hypot(L.sem(a), L.sem(b)).toFixed(4)} kJ/mol`); else if (a.length > 1) console.log(`  ${set}: the inner 150 ${L.mean(a).toFixed(4)} ± ${L.sem(a).toFixed(4)} (${a.length} waters)`); }
{ const a = where.filter((x) => x[1] === 'inner').map((x) => x[2]), b = where.filter((x) => x[1] === 'outer').map((x) => x[2]); if (a.length > 1 && b.length > 1) console.log(`  all sets: inner less outer ${(L.mean(a) - L.mean(b)).toFixed(4)} ± ${Math.hypot(L.sem(a), L.sem(b)).toFixed(4)} kJ/mol (${a.length} and ${b.length} waters)`); }
