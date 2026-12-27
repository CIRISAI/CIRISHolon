// LINE THREE, part 1, column (b3) (on trial): at each place of a file of one.mjs, the table of second slopes summed of
// the n pairs' tables and of the thirds of each triple (the moving water with two of its neighbours, the whole law on
// those three): H3 = sum_j H_j + sum_(j<k) (H_jk - H_j - H_k). Its six springs go to PREFIX_T<kelvin>.tri.bin, six a
// row; read1.mjs reads them as the kind "triples".
//   node triples1.mjs PREFIX_T<kelvin> [--plant notriple]
import { readFileSync, writeFileSync } from 'node:fs';
import * as T from './lib.mjs';
import * as C from './core.mjs';
const args = process.argv.slice(2), NAME = args[0], PLANT = args.includes('--plant') ? args[args.indexOf('--plant') + 1] : '';
const meta = JSON.parse(readFileSync(`${NAME}.json`, 'utf8')), buf = readFileSync(`${NAME}.bin`), rows = new Float64Array(buf.buffer, buf.byteOffset, buf.byteLength / 8);
const { n, width: W, layout: L, c0, fixed } = meta, N = args.includes('--rows') ? Number(args[args.indexOf('--rows') + 1]) : meta.rows, TRY = N !== meta.rows, mod = T.moduleOf(), t0 = T.cpu();
if (n < 2) throw new Error('a triple needs two neighbours');
const pair = T.among(mod, 2, [fixed[0]]), trio = T.among(mod, 3, [fixed[0], fixed[1]]), body = C.bodyOf(pair.m.body);
const gP = (c, a, g) => pair.ev(c, a, g), gT = (c, a, g) => trio.ev(c, a, g);
const zero = () => Array.from({ length: 6 }, () => new Float64Array(6)), Hj = fixed.map(zero), Hjk = zero(), H3 = zero();
const out = new Float64Array(6 * N); let worst = 0, far = 0;
for (let i = 0; i < N; i++) {
  const o = i * W, c = [0, 1, 2].map((k) => c0[k] + rows[o + L.c + k]), a = Array.from(rows.subarray(o + L.a, o + L.a + 9));
  for (const r of H3) r.fill(0);
  fixed.forEach((w, j) => { pair.set([w]); C.tableOf(gP, c, a, body.u, Hj[j]); for (let p = 0; p < 6; p++) for (let q = 0; q < 6; q++) H3[p][q] += Hj[j][p][q]; });
  // the rows' own summed table, read again: the pairs' part is the file's within rounding
  { const l = C.springs(H3); let d = 0, s = 0; for (let k = 0; k < 6; k++) { d = Math.max(d, Math.abs(l[k] - rows[o + L.summed + k])); s = Math.max(s, Math.abs(l[k])); } worst = Math.max(worst, d / (s + 1e-9)); }
  if (PLANT !== 'notriple') for (let j = 0; j < n; j++) for (let k = j + 1; k < n; k++) {
    trio.set([fixed[j], fixed[k]]); C.tableOf(gT, c, a, body.u, Hjk);
    for (let p = 0; p < 6; p++) for (let q = 0; q < 6; q++) H3[p][q] += Hjk[p][q] - Hj[j][p][q] - Hj[k][p][q];
  }
  const l = C.springs(H3); for (let k = 0; k < 6; k++) out[6 * i + k] = l[k];
  { let d = 0, s = 0; for (let k = 0; k < 6; k++) { d = Math.max(d, Math.abs(l[k] - rows[o + L.whole + k])); s = Math.max(s, Math.abs(l[k])); } far = Math.max(far, d / (s + 1e-9)); }
}
const tag = PLANT ? `.tri.${PLANT}` : '.tri';
if (!TRY) {
writeFileSync(`${NAME}${tag}.bin`, Buffer.from(out.buffer));
writeFileSync(`${NAME}${tag}.json`, `${JSON.stringify({ n, T: meta.T, rows: N, plant: PLANT, pairs_again: worst, from_whole: far, seconds: T.cpu() - t0, passes: pair.passes() + trio.passes() })}\n`);
}
console.log(`n ${n}, ${meta.T} K${PLANT ? `, PLANT ${PLANT}` : ''}: ${N} places; the pairs' summed springs are the file's within ${worst.toExponential(1)} of their size; the springs of pairs and triples stand within ${far.toExponential(1)} of the whole law's at the worst place; ${(T.cpu() - t0).toFixed(0)} s, ${pair.passes() + trio.passes()} passes`);
