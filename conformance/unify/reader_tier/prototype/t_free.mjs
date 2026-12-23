// t_free.mjs: the free streaming of the tagged current mode on the reader tier (one walker, contact off),
// against the walkers-kernel curve the shear explorer printed (REPORT.md section 2, four decimals).
import { readFileSync } from 'node:fs';
const W = '/tmp/claude-0/s/139123152730/scratchpad/work/tier-and-stake';
const e = (await WebAssembly.instantiate(readFileSync(`${W}/kernel_reader_simd.wasm`), {})).instance.exports;
const SEEN = {
  '6q0': [1.0000, 0.1021, 0.6224, 0.1189, 0.5604, 0.3545, 0.1651, 0.6706, 0.2868, 0.8790, -0.0654, 0.7215, 0.1216],
  '6y1': [1.0000, 0.2104, -0.0850, 0.0916, 0.3857, 0.3866, -0.0001, -0.0984, 0.1718, 0.9287, 0.2704, -0.0358, 0.1500],
  '8q0': [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1],
  '8y1': [1, -0.25, 0, -0.25, 1, -0.25, 0, -0.25, 1, -0.25, 0, -0.25, 1],
  '10q0': [1.0000, -0.1895, 0.3089, 0.1058, 0.4962, 0.0785, 0.3384, 0.1981, 0.3089, 0.0585, 0.3457, 0.3767, 0.1142],
  '10y1': [1.0000, -0.0336, 0.2347, 0.2381, -0.0725, 0.0907, -0.1380, 0.0152, 0.0127, 0.0438, 0.0584, -0.1217, 0.0213],
  '12q0': [1.0000, -0.0713, 0.2587, 0.4102, 0.1670, 0.4288, 0.1898, 0.5206, -0.0241, 0.5177, 0.3176, 0.1400, 0.4908],
  '12y1': [1.0000, -0.1172, 0.1851, -0.0242, -0.0890, 0.0095, 0.0024, -0.1087, 0.1354, -0.2658, 0.0104, -0.0091, -0.1278],
  '16q0': [1.0000, -0.1445, 0.2208, 0.3223, 0.4486, -0.0945, 0.5597, -0.0614, 0.4581, 0.3264, 0.1922, -0.0664, 0.8768],
  '16y1': [1.0000, -0.1147, 0.2399, 0.1664, 0.0029, -0.0278, -0.0151, 0.1684, -0.0552, -0.1111, 0.2360, -0.1748, -0.0086],
};
const res = () => { const h = new DataView(e.memory.buffer, e.rd_header_ptr(), 64); return [h.getFloat64(32, true), h.getFloat64(40, true), h.getFloat64(48, true), h.getFloat64(56, true)]; };
let worst = 0, n = 0;
for (const L of [6, 8, 10, 12, 16]) for (const [name, m] of [['q0', 0], ['y1', 1]]) {
  const curve = [];
  const run = (sign) => { e.rd_init(L, 1, 0, 1, Math.PI / 24, -1 / 3, 0.25); const f = new Float64Array(e.memory.buffer, e.rd_field_ptr(0), 12 * L ** 3); f[0] = Math.SQRT1_2; f[6] = sign * Math.SQRT1_2; const out = []; for (let t = 0; t <= 12; t++) { if (t) e.rd_hop(15); e.rd_mode(0, 0, m, 0, 0); out.push(res()[2]); } return out; };
  const p = run(1), q = run(-1);
  for (let t = 0; t <= 12; t++) { const c = 0.5 * (p[t] - q[t]); curve.push(c); worst = Math.max(worst, Math.abs(c - SEEN[`${L}${name}`][t])); n++; }
  console.log(`L=${String(L).padStart(2)} ${name}: ${curve.map((c) => c.toFixed(6)).join(' ')}`);
}
console.log(`largest |reader tier - printed walkers curve| over ${n} entries: ${worst.toExponential(3)} (the printed curve has four decimals: half a unit is 5e-5)`);
