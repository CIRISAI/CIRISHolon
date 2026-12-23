// tr6.mjs: what G-TR6 of TAGGED-RETURN-1 needs from the reader tier, on the prototype build.
// One walker's field, side L half-cells, mask 0, walker at site 0 with sigma_x = +1 (copy 0), unit norm.
// Prints after t = 1..12 beats: rd_mode(0, 0,0,0, 0) res2 (mode q0), rd_mode(0, 0,1,0, 0) res2 and res3 (mode y1 cos and sin),
// and the same sine read with mode number -1 (the stake's plant).
import { readFileSync } from 'node:fs';
const K = (await WebAssembly.instantiate(readFileSync(process.argv[2]), {})).instance.exports;
const H = () => new Float64Array(K.memory.buffer, K.rd_header_ptr(), 32);
for (const L of [8, 12]) for (const sx of [1, -1]) for (const start of ['site0', 'y=1 class site (y=2)', 'spin along y at site 0']) {
  if (K.rd_init(L, 1, 0, 0, Math.PI / 24, -1 / 3, 0.25) !== 0) throw new Error('init');
  const f = new Float64Array(K.memory.buffer, K.rd_field_ptr(0), 12 * L ** 3);
  const site = start.startsWith('y=1') ? L * 2 : 0;
  const a = 1 / Math.sqrt(2);
  // component c = 3*spin + copy, at f64 index 2c (re), 2c+1 (im); copy 0: up at 0, down at 6
  if (start.startsWith('spin along y')) { f[12 * site + 0] = a; f[12 * site + 7] = sx * a; }   // (1, i sx)/sqrt2
  else { f[12 * site + 0] = a; f[12 * site + 6] = sx * a; }
  const rows = [];
  for (let t = 1; t <= 12; t++) {
    K.rd_hop(15);
    K.rd_mode(0, 0, 0, 0, 0); const q0 = H()[6];
    K.rd_mode(0, 0, 1, 0, 0); const y1c = H()[6], y1s = H()[7];
    K.rd_mode(0, 0, -1, 0, 0); const y1sm = H()[7];
    K.rd_mode(0, 0, 0, 0, 0); const n = H()[4];
    rows.push([t, q0, y1c, y1s, y1sm, n]);
  }
  const mx = (k) => Math.max(...rows.map((r) => Math.abs(r[k])));
  console.log(`L=${L} sx=${sx} start=${start}: t=1 q0 ${rows[0][1].toFixed(6)} y1cos ${rows[0][2].toFixed(6)} | max over t: |y1 sin| ${mx(3).toExponential(3)}, |sin(m=+1) - sin(m=-1)| ${Math.max(...rows.map((r) => Math.abs(r[3] - r[4]))).toExponential(3)}, norm-1 ${Math.max(...rows.map((r) => Math.abs(r[5] - 1))).toExponential(3)}`);
}
