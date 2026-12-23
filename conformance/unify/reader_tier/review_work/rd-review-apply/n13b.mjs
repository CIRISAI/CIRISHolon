import { readFileSync } from 'node:fs';
const W = '/tmp/claude-0/s/139123152730/scratchpad/work/tier-and-stake';
const e = (await WebAssembly.instantiate(readFileSync(`${W}/kernel_reader_simd.wasm`), {})).instance.exports;
const res = () => Array.from(new Float64Array(e.memory.buffer, 0x300020, 4));
for (const L of [8, 12]) for (const sx of [1, -1]) {
  e.rd_init(L, 1, 0, 1, 0, -1 / 3, 0);
  const f = new Float64Array(e.memory.buffer, e.rd_field_ptr(0), 12 * L ** 3); f[0] = Math.SQRT1_2; f[6] = sx * Math.SQRT1_2;
  const rows = [];
  for (let t = 1; t <= 12; t++) { e.rd_hop(15); const r = []; for (let a = 0; a < 3; a++) { e.rd_mode(0, 0, 1, 0, a); const p = res(); if (a === 0) r.push(p[1].toExponential(1)); r.push(p[3].toExponential(1)); } rows.push(`t${t}[${r.join(',')}]`); }
  console.log(`L ${L} sx ${sx}: (rho sine, spin-x sine, spin-y sine, spin-z sine) ${rows.join(' ')}`);
}
