// The arms answering all neighbours at once, read: four/A.npy and four/B.npy as lines a frame in heard/four.jsonl.   node four_read.mjs NAME...
// A water has three lines, the spreads -0.004, 0, +0.004 along z: [frame, water, spread, one, two, full, plain, two within 7.4 A].
// The pieces a frame: full - one - two (what four waters and more add), plain - one - (two of the pair pulls alone is not kept), full, one, two.
// The spread is along one axis, so the reader's slope of a spread of all three is three times it.
import { readFileSync } from 'node:fs';
import * as L from './lib.mjs';
function npy(file) { const b = readFileSync(file), n = b.readUInt16LE(8), head = b.subarray(10, 10 + n).toString('latin1'), shape = /\((\d+), (\d+)\)/.exec(head).slice(1).map(Number); return { shape, x: new Float64Array(b.buffer.slice(b.byteOffset + 10 + n, b.byteOffset + 10 + n + (8 * shape[0] * shape[1]))) }; }
L.begin('four'); let waters = 0; const all = [];
for (const name of process.argv.slice(2)) {
  const { shape, x } = npy(`${L.HERE}four/${name}.npy`), frames = JSON.parse(readFileSync(`${L.HERE}four/${name}.json`, 'utf8')), by = frames.map(() => []);
  const step = name.endsWith('0') ? 1 : 3;   // a name that ends in 0 holds the places as they stand alone
  for (let i = 0; i < shape[0]; i += step) { const row = (q) => Array.from(x.subarray(8 * (i + q), 8 * (i + q + 1))); by[row(0)[0]].push(step === 3 ? [row(0), row(1), row(2)] : [null, row(0), null]); }
  frames.forEach(([box, q], fi) => {
    if (!by[fi].length) return;
    const piece = (f) => ({ u: L.mean(by[fi].map((w) => f(w[1]))), s: by[fi][0][0] ? 3 * L.mean(by[fi].map((w) => (f(w[2]) - f(w[0])) / (2 * L.DS))) : undefined }), P = { 'arms, all at once past the words of pairs and triples (four waters and more)': (r) => r[5] - r[3] - r[4], 'arms, every pair pull and own pull at once (full)': (r) => r[5], 'arms, each neighbour alone (one)': (r) => r[3], 'arms, two neighbours and their own pull together (two)': (r) => r[4], 'arms, every pair pull at once (plain)': (r) => r[6] };
    const u = {}, s = {}; for (const [k, f] of Object.entries(P)) { const v = piece(f); u[k] = v.u; s[k] = v.s; }
    L.hear('four', { box, q, waters: by[fi].length, u, s }); waters += by[fi].length; for (const w of by[fi]) all.push([w[1][5] - w[1][3] - w[1][4], w[0] ? ((w[2][5] - w[2][3] - w[2][4]) - (w[0][5] - w[0][3] - w[0][4])) / (2 * L.DS) : NaN]);
  });
}
const sd = (v) => Math.sqrt(v.reduce((t, a) => t + ((a - L.mean(v)) ** 2), 0) / (v.length - 1)), e = all.map((a) => a[0]), p = all.filter((a) => Number.isFinite(a[1])).map((a) => -56.17 * a[1]);
console.log(`${waters} waters; four waters and more: ${L.mean(e).toFixed(4)} ± ${(sd(e) / Math.sqrt(e.length)).toFixed(4)} kJ/mol a molecule (a water's own scatter ${sd(e).toFixed(3)}); at still places ${L.mean(p).toFixed(1)} ± ${(sd(p) / Math.sqrt(p.length)).toFixed(1)} MPa at 1.0119 g/cm3 on ${p.length} of them (waters taken as apart)`);
