// The CELL tier's pin gate (kernel/SPEC_CELL.md section 11; stake gate G1): the kernel against the twin's pins,
// bit for bit, on every export. usage: node gate_cell.mjs [--wasm path] [--pins path]
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { createHash } from 'node:crypto';

const here = dirname(fileURLToPath(import.meta.url));
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const wasmPath = arg('--wasm', join(here, 'kernel_cell.wasm'));
const pinsPath = arg('--pins', join(here, 'pins_cell.json'));

const wasmBytes = readFileSync(wasmPath);
const mod = new WebAssembly.Module(wasmBytes);
if (WebAssembly.Module.imports(mod).length !== 0) { console.log('FAIL imports'); process.exit(1); }
const k = new WebAssembly.Instance(mod, {}).exports;
const dv = new DataView(k.mem.buffer);
const PROG = 0x100, NH = 0x400;

const f64 = (hex) => { const b = new DataView(new ArrayBuffer(8)); b.setBigUint64(0, BigInt('0x' + hex)); return b.getFloat64(0); };
const bits = (x) => { const b = new DataView(new ArrayBuffer(8)); b.setFloat64(0, x); return b.getBigUint64(0).toString(16).padStart(16, '0'); };

export function frame(a, b, c) { return [[a, 0.5], [b, 0.5], [c, 1.0], [b, 0.5], [a, 0.5]]; }
export function program(kind, t) {
  let p = kind === 0 ? frame(0, 1, 2) : [...frame(0, 1, 2), ...frame(1, 2, 0), ...frame(2, 0, 1)];
  const r = t % p.length;
  return [...p.slice(r), ...p.slice(0, r)];
}
function setProg(p) {
  p.forEach(([ax, w], i) => { dv.setInt32(PROG + 16 * i, ax, true); dv.setFloat64(PROG + 16 * i + 8, w, true); });
  return p.length;
}

const pins = JSON.parse(readFileSync(pinsPath, 'utf8'));
const tally = {};
const bad = [];
const note = (name, ok, i) => { tally[name] ??= [0, 0]; tally[name][ok ? 0 : 1]++; if (!ok && bad.length < 5) bad.push(`${name}#${i}`); };
pins.pins.forEach((p, i) => {
  const f = p[0];
  if (f === 'sincos') {
    const x = f64(p[1]);
    note(f, bits(k.cell_sin(x)) === p[2] && bits(k.cell_cos(x)) === p[3], i);
  } else if (f === 'ln') {
    note(f, bits(k.cell_ln(f64(p[1]))) === p[2], i);
  } else if (f === 'size') {
    const n = setProg(program(p[1], p[2]));
    const sz = k.cell_size(n, f64(p[3]), f64(p[4]), f64(p[5]));
    let ok = bits(sz) === p[13];
    for (let j = 0; j < 7; j++) ok = ok && bits(dv.getFloat64(NH + 8 * j, true)) === p[6 + j];
    note(f, ok, i);
  } else if (f === 'gap') {
    const n = setProg(program(p[1], p[2]));
    note(f, bits(k.cell_gap(n, p[3], f64(p[4]), f64(p[5]))) === p[6], i);
  } else if (f === 'len') {
    note(f, k.cell_len(f64(p[1]), f64(p[2]), p[3]) === p[4], i);
  } else if (f === 'scut') {
    const n = setProg(program(p[1], p[2]));
    note(f, bits(k.cell_scut(n, p[3], f64(p[4]), f64(p[5]), f64(p[6]), p[7])) === p[8], i);
  } else if (f === 'rows') {
    const n = setProg(program(p[1], p[2]));
    note(f, bits(k.cell_rows(n, p[3], p[4], f64(p[5]), p[6], p[7], p[8])) === p[9], i);
  } else note('unknown', false, i);
});
let red = 0, total = 0;
for (const [name, [ok, no]] of Object.entries(tally)) {
  total += ok + no; red += no;
  console.log(`${no === 0 ? 'PASS' : 'FAIL'} G1 ${name}: ${ok} of ${ok + no} bit for bit`);
}
console.log(`kernel sha256 ${createHash('sha256').update(wasmBytes).digest('hex')}`);
console.log(`pins sha256 ${createHash('sha256').update(readFileSync(pinsPath)).digest('hex')} count ${pins.count}`);
if (bad.length) console.log(`first differing: ${bad.join(' ')}`);
console.log(red === 0 && total === pins.count ? `GATE G1 GREEN: ${total} of ${total}` : `GATE G1 RED: ${red} of ${total} differ`);
process.exit(red === 0 && total === pins.count ? 0 : 1);
