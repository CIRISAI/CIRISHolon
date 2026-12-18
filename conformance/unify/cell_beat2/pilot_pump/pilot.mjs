// off the staked point: CELL-BEAT-2's arm P (held by the pump) at other pump strengths, small grid. Not a staked read.
// usage: node pilot.mjs <kernel dir> <a> <axis> <g> <lcap> [delta] [h]
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
const [dir, aS, axisS, gS, lcapS, dS, hS] = process.argv.slice(2);
const a = Number(aS), axis = Number(axisS), g = Number(gS), lcap = Number(lcapS), delta = Number(dS ?? 0.02), h = Number(hS ?? 0.02);
const k = new WebAssembly.Instance(new WebAssembly.Module(readFileSync(join(dir, 'kernel_cell_on.wasm'))), {}).exports;
const dv = new DataView(k.mem.buffer); const PROG = 0x100, PAR = 0x500;
const frame = (x, y, z) => [[x, 0.5], [y, 0.5], [z, 1.0], [y, 0.5], [x, 0.5]];
const prog = [...frame(0, 1, 2), ...frame(1, 2, 0), ...frame(2, 0, 1)];
prog.forEach(([ax, w], i) => { dv.setInt32(PROG + 16 * i, ax, true); dv.setFloat64(PROG + 16 * i + 8, w, true); });
[delta, Math.exp(-h), a, 0, 1, 1, 1].forEach((x, i) => dv.setFloat64(PAR + 8 * i, x, true));
[1, 1, 1, 0].forEach((x, i) => dv.setInt32(PAR + 56 + 4 * i, x, true));
let s = 0; for (let i = 0; i < g; i++) s += k.on_rows(prog.length, axis, g, 16, lcap, i, i + 1, 0, g);
console.log(`a ${a} delta ${delta} h ${h} axis ${axis} g ${g} lcap ${lcap}: k = ${(s / (g * g)).toFixed(6)}`);
