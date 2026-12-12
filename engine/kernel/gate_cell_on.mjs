// The read-on tier's pin gate (kernel/SPEC_CELL_ON.md section 8; CELL-BEAT-2's gate G1): the kernel against the twin's
// pins, bit for bit, on every added export, and tier CELL's own pins on this kernel.
// usage: node gate_cell_on.mjs [--wasm path] [--pins path] [--cell-pins path] [--nt address]
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';

const here = dirname(fileURLToPath(import.meta.url));
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const wasmPath = arg('--wasm', join(here, 'kernel_cell_on.wasm'));
const pinsPath = arg('--pins', join(here, 'pins_cell_on.json'));
const cellPins = arg('--cell-pins', join(here, 'pins_cell.json'));

const wasmBytes = readFileSync(wasmPath);
const mod = new WebAssembly.Module(wasmBytes);
if (WebAssembly.Module.imports(mod).length !== 0) { console.log('FAIL imports'); process.exit(1); }
const k = new WebAssembly.Instance(mod, {}).exports;
const dv = new DataView(k.mem.buffer);
const PROG = 0x100, PAR = 0x500, FV = 0x580, NT = Number(arg('--nt', '0x20000')); // the fork for chains of 192 has NT at 0x30000 (SPEC_CELL_ON_AMEND1.md)

const f64 = (hex) => { const b = new DataView(new ArrayBuffer(8)); b.setBigUint64(0, BigInt('0x' + hex)); return b.getFloat64(0); };
const bits = (x) => { const b = new DataView(new ArrayBuffer(8)); b.setFloat64(0, x); return b.getBigUint64(0).toString(16).padStart(16, '0'); };
const frame = (a, b, c) => [[a, 0.5], [b, 0.5], [c, 1.0], [b, 0.5], [a, 0.5]];
export function beat(t) { const p = [...frame(0, 1, 2), ...frame(1, 2, 0), ...frame(2, 0, 1)]; const r = t % 15; return [...p.slice(r), ...p.slice(0, r)]; }
export function setProg(d, p) { p.forEach(([ax, w], i) => { d.setInt32(PROG + 16 * i, ax, true); d.setFloat64(PROG + 16 * i + 8, w, true); }); return p.length; }
// a parameter block: [delta, keep, a, wc, pw0, pw1, pw2 (hex of the bits), beats, kind, order, band]
export function setPar(d, p) { for (let i = 0; i < 7; i++) d.setBigUint64(PAR + 8 * i, BigInt('0x' + p[i]), true); for (let i = 0; i < 4; i++) d.setInt32(PAR + 56 + 4 * i, p[7 + i], true); }
const fold = (m) => { let h = 0n; for (let j = 0; j < m; j++) for (let c = 0; c < 3; c++) { const x = dv.getBigUint64(NT + 24 * j + 8 * c, true), r = BigInt((3 * j + c) % 64); h ^= ((x << r) | (x >> (64n - r))) & 0xffffffffffffffffn; } return h.toString(16).padStart(16, '0'); };

const pins = JSON.parse(readFileSync(pinsPath, 'utf8'));
const tally = {};
const bad = [];
const note = (name, ok, i) => { tally[name] ??= [0, 0]; tally[name][ok ? 0 : 1]++; if (!ok && bad.length < 5) bad.push(`${name}#${i}`); };
let longest = 0;
pins.pins.forEach((p, i) => {
  const f = p[0];
  setPar(dv, pins.pars[p[1]]);
  if (f === 'phi') {
    note(f, bits(k.on_phi(f64(p[2]), f64(p[3]), f64(p[4]))) === p[5], i);
  } else if (f === 'w') {
    let ok = bits(k.on_w(f64(p[2]), f64(p[3]), f64(p[4]))) === p[5];
    for (let j = 0; j < 3; j++) ok = ok && bits(dv.getFloat64(FV + 8 * j, true)) === p[6 + j];
    note(f, ok, i);
  } else if (f === 'fill') {
    const n = setProg(dv, beat(p[2]));
    k.on_fill(n, p[3], f64(p[4]), f64(p[5]), p[6]);
    note(f, fold(p[6]) === p[7], i);
  } else if (f === 'share') {
    const n = setProg(dv, beat(p[2]));
    k.on_fill(n, p[3], f64(p[4]), f64(p[5]), p[6]);
    note(f, bits(k.on_share(p[7], p[6])) === p[8], i);
  } else if (f === 'scut') {
    const n = setProg(dv, beat(p[2]));
    note(f, bits(k.on_scut(n, p[3], f64(p[4]), f64(p[5]), f64(p[6]), p[7])) === p[8], i);
    longest = Math.max(longest, k.cell_len(k.cell_gap(n, p[3], f64(p[4]), f64(p[5])), f64(p[6]), p[7]));
  } else if (f === 'rows') {
    const n = setProg(dv, beat(p[2]));
    note(f, bits(k.on_rows(n, p[3], p[4], f64(p[5]), p[6], p[7], p[8], p[9], p[10])) === p[11], i);
  } else if (f === 'wsum') {
    note(f, bits(k.on_wsum(p[2], p[3], p[4])) === p[5], i);
  } else note('unknown', false, i);
});
let red = 0, total = 0;
for (const [name, [ok, no]] of Object.entries(tally)) {
  total += ok + no; red += no;
  console.log(`${no === 0 ? 'PASS' : 'FAIL'} G1 ${name}: ${ok} of ${ok + no} bit for bit`);
}
console.log(`the longest chain among the pins: ${longest} sites, segments to ${2 * longest}`);
// tier CELL's own pins on this kernel
const r = spawnSync(process.execPath, [join(here, 'gate_cell.mjs'), '--wasm', wasmPath, '--pins', cellPins], { encoding: 'utf8' });
const cellOk = r.status === 0;
console.log(`${cellOk ? 'PASS' : 'FAIL'} G1 tier CELL's pins on this kernel: ${(r.stdout.match(/^PINS .*$/m) ?? [r.stdout.trim().split('\n').pop()])[0]}`);
console.log(`kernel sha256 ${createHash('sha256').update(wasmBytes).digest('hex')}`);
console.log(`pins sha256 ${createHash('sha256').update(readFileSync(pinsPath)).digest('hex')} count ${pins.count}`);
const green = red === 0 && total === pins.count && cellOk;
console.log(`PINS ${green ? 'GREEN' : 'RED'}: ${total - red} of ${total} bit for bit${bad.length ? `; first misses ${bad.join(', ')}` : ''}`);
process.exit(green ? 0 : 1);
