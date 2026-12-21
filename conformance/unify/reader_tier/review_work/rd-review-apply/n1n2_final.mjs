// N1 and N2 on the rebuilt kernel: ROT row 0 at theta 0, q -1/3; the short axis refused and nothing written
import { readFileSync } from 'node:fs';
const e = (await WebAssembly.instantiate(readFileSync('/tmp/claude-0/s/139123152730/scratchpad/work/tier-and-stake/kernel_reader_simd.wasm'), {})).instance.exports;
console.log('rd_init', e.rd_init(12, 1, 0, 1, 0, -1 / 3, 0));
const rot = new Float64Array(e.memory.buffer, 0x2e8040, 8);
console.log('ROT row 0', Array.from(rot.slice(0, 4)).map((v) => Object.is(v, -0) ? '-0' : String(v)).join(' '), 'row 1', Array.from(rot.slice(4, 8)).map((v) => Object.is(v, -0) ? '-0' : String(v)).join(' '));
const f = new Float64Array(e.memory.buffer, e.rd_field_ptr(0), 12 * 12 ** 3); for (let i = 0; i < f.length; i++) f[i] = Math.sin(i + 1) * 1e-2;
const before = new Uint8Array(e.memory.buffer).slice(), code = e.rd_read(0, 1e-160, 0, 0, 0.3), after = new Uint8Array(e.memory.buffer);
let moved = 0; for (let i = 0; i < after.length; i++) if (after[i] !== before[i]) moved++;
console.log('rd_read(0, 1e-160, 0, 0, 0.3) =', code, 'bytes moved', moved);
for (const r of [1e-150, 2e-150, 1e-149]) { const c = e.rd_read(0, r, 0, 0, 0.3), t = new Float64Array(e.memory.buffer, 0x301000, 6); console.log('axis', r, 'code', c, 'ax', t[2]); }
