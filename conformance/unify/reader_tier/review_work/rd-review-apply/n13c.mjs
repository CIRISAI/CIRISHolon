import { readFileSync } from 'node:fs';
const W = '/tmp/claude-0/s/139123152730/scratchpad/work/tier-and-stake';
const e = (await WebAssembly.instantiate(readFileSync(`${W}/kernel_reader_simd.wasm`), {})).instance.exports;
const res = () => Array.from(new Float64Array(e.memory.buffer, 0x300020, 4));
for (const y0 of [0, 2]) for (const L of [8, 12]) {
  let dens = 0, move = 0, spy = 0, norm = 0;
  for (const sx of [1, -1]) {
    e.rd_init(L, 1, 0, 1, 0, -1 / 3, 0);
    const f = new Float64Array(e.memory.buffer, e.rd_field_ptr(0), 12 * L ** 3), o = 12 * (L * y0); f[o] = Math.SQRT1_2; f[o + 6] = sx * Math.SQRT1_2;
    for (let t = 1; t <= 12; t++) { e.rd_hop(15); e.rd_mode(0, 0, 1, 0, 1); const p = res(); e.rd_mode(0, 0, -1, 0, 1); const m = res(); e.rd_mode(0, 0, 0, 0, 0); norm = Math.max(norm, Math.abs(res()[0] - 1));
      dens = Math.max(dens, Math.abs(p[1])); move = Math.max(move, Math.abs(m[1] - p[1])); spy = Math.max(spy, Math.abs(p[3])); }
  }
  console.log(`y0 ${y0} half-cells, L ${L}: density y1 sine <= ${dens.toExponential(2)}, mode -1 moves it by <= ${move.toExponential(2)}; spin-y y1 sine <= ${spy.toExponential(2)}; norm within ${norm.toExponential(2)}`);
}
