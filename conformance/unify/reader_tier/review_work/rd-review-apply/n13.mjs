// N13: on a start state at site 0 with sigma_x = +1 or -1 in copy 0, the free walk keeps the y1 sine reads at zero
import { readFileSync } from 'node:fs';
const W = '/tmp/claude-0/s/139123152730/scratchpad/work/tier-and-stake';
const e = (await WebAssembly.instantiate(readFileSync(`${W}/kernel_reader_simd.wasm`), {})).instance.exports;
const res = () => Array.from(new Float64Array(e.memory.buffer, 0x300020, 4));
for (const y0 of [0, 2]) for (const L of [8, 12]) {
  let sine = 0, plant = 0;
  for (const sx of [1, -1]) {
    e.rd_init(L, 1, 0, 1, 0, -1 / 3, 0);
    const f = new Float64Array(e.memory.buffer, e.rd_field_ptr(0), 12 * L ** 3), o = 12 * (0 + L * (y0 + L * 0));
    f[o] = Math.SQRT1_2; f[o + 6] = sx * Math.SQRT1_2;
    for (let t = 1; t <= 12; t++) { e.rd_hop(15);
      for (let a = 0; a < 3; a++) { e.rd_mode(0, 0, 1, 0, a); const p = res(); e.rd_mode(0, 0, -1, 0, a); const m = res();
        sine = Math.max(sine, Math.abs(p[1]), Math.abs(p[3])); plant = Math.max(plant, Math.abs(m[1] - p[1]), Math.abs(m[3] - p[3])); } }
  }
  console.log(`start y = ${y0} half-cells, L = ${L}: largest y1 sine read ${sine.toExponential(2)}; the plant (mode -1) moves it by ${plant.toExponential(2)}`);
}
