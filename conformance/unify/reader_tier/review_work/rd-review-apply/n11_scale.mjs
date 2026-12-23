// N11: rd_marks with a scale past f32 on G-RD8's field, read through the pages' kernel.js
import { readFileSync } from 'node:fs';
import * as R from '/tmp/claude-0/s/139123152730/scratchpad/explore/tier-reader/fdref.mjs';
const WT = '/home/user/cirisai/cirisholon/.claude/worktrees/water-cube-relational-kernel';
const { loadKernel } = await import(WT + '/docs/holon-draw/kernel.js');
const bytes = readFileSync('/tmp/claude-0/s/139123152730/scratchpad/work/tier-and-stake/kernel_reader_simd.wasm');
const k = await loadKernel(bytes, { marksPtrExport: 'rs_marks_ptr', countExport: 'rs_mark_count' });
const e = k.exports, L = 18;
e.rd_init(L, 3, 0, 1, Math.PI / 24, -1 / 3, 0.25);
const g = R.rng(60), f = new Float64Array(12 * L ** 3); for (let i = 0; i < f.length; i++) f[i] = g() - 0.5; R.normalize(f);
for (const s of [5, 700, 701, 4000]) { for (let q = 0; q < 12; q++) f[12 * s + q] = 0; f[12 * s + 2] = 0.25; }
f[12 * 3000] = 0.5; f[12 * 3001 + 4] = 0.4; f[12 * 17 + 8] = 0.3;
new Float64Array(e.memory.buffer, e.rd_field_ptr(0), 12 * L ** 3).set(f);
e.rd_set_origin(1, 1, 0, 2); e.rd_set_origin(2, 2, 1, 0); e.rd_view();
for (const sc of [0.055, 1e300]) { const n = e.rd_marks(2048, 0, 0, sc); console.log('scale', sc, 'written', n, 'refusal', JSON.stringify(k.refusal())); }
