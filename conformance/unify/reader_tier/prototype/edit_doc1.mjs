import fs from 'node:fs';
const W = '/tmp/claude-0/s/139123152730/scratchpad/work/tier-and-stake';
const one = (file, pairs) => { let s = fs.readFileSync(file, 'utf8'); for (const [a, b] of pairs) { const k = s.split(a).length - 1; if (k !== 1) throw new Error(`${file}: matches ${k} times: ${a.slice(0, 70)}`); s = s.replace(a, () => b); } fs.writeFileSync(file, s); };
one(`${W}/doc/partA.md`, [
  ['`B` the product of the first frame\'s five hops at three times the angle, taken three times over (the coarse beat seen in fine hops: fifteen fine hops are the coarse walk\'s first five); `alg = norm_F(A - B) / sqrt 2`. Bar: `abs(d - alg) <= (812 + 1306 alg) u`. Count: the two lattice paths `(129 kappa_n + 75)` with `kappa_n <= 1.056` the fine norm over the kept norm, 212; the host\'s plane wave 9; the twist table against the wave 90; the host\'s thirty matrix products 501; the two sums of 1,296 terms `1306 alg`. Prototype: largest difference 7.216e-15, 0.0307 of its bar (9.015e-14 at `alg = 0`, 2.499e-13 at the largest `alg`, 1.1019).',
   '`B` the product of the first frame\'s five hops at three times the angle (in fifteen fine hops the coarse tier takes its first five, and one of its sites is three fine sites); `alg = norm_F(A - B) / sqrt 2`. Bar: `abs(d - alg) <= (560 + 1306 alg) u`. Count: the two lattice paths `(129 kappa_n + 25)` with `kappa_n <= 1.056` the fine norm over the kept norm (fifteen fine hops and a view, 102; a view, 27; five coarse hops, 25), 162; the host\'s plane wave 9; the twist table against the wave 55; the host\'s twenty matrix products 334; the two sums of 1,296 terms `1306 alg`. Prototype: largest difference 7.216e-15, {{G5_RATIO}} of its bar ({{G5_BAR0}} at `alg = 0`, {{G5_BARMAX}} at the largest `alg`, 1.1019).'],
  ['`cis` is called only with `angle_ok` arguments, or with a sum of one and a number below 7.', '`cis` is called with arguments of modulus at most `1048576 + 7`.'],
  ['8. `lit` is stored at header 16. No field, view or clock changes. `RDHEAP` is scratch.', '8. `lit` is stored at header 16. No field, view or clock changes. `RDHEAP` is scratch. `scale` is not tested: the host passes a finite number.'],
]);
one(`${W}/t_reader.mjs`, [
  ['ratio = Math.max(ratio, Math.abs(d - alg) / ((812 + 1306 * alg) * U53));', 'ratio = Math.max(ratio, Math.abs(d - alg) / ((560 + 1306 * alg) * U53));'],
  ['and the largest value over its bar (812 + 1306 d) u (${e3(812 * U53)} at d = 0, ${e3((812 + 1306 * dmax) * U53)} at the largest d ${dmax.toFixed(4)})', 'and the largest value over its bar (560 + 1306 d) u (${e3(560 * U53)} at d = 0, ${e3((560 + 1306 * dmax) * U53)} at the largest d ${dmax.toFixed(4)})'],
]);
console.log('ok');
