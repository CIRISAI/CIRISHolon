// The HAND-5 electron kernel gate H5E-G1 (SPEC_HAND5_ELECTRON.md section 7): (a) bit for bit against pins_h5e.json
// (written by holon-kernel-ref examples/pin_h5e.rs, the referee in kernel mode): h5e_sigma, h5e_point, h5e_dir, the
// refusals; (b) the regime: empty imports, 502 pages before and after. (c), L2's own pins, is gatel2's (h5e/l2_gatel2.mjs).
// usage: node gate_h5e.mjs [path/to/kernel_h5e.wasm] [--pins path] [--only sigma,point,dir,refuse] [--max N]
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const opt = (k) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : null; };
const wasmPath = args.find((a) => !a.startsWith('--') && a.endsWith('.wasm')) ?? join(here, 'kernel_h5e.wasm');
const pins = JSON.parse(readFileSync(opt('--pins') ?? join(here, 'pins_h5e.json'), 'utf8'));
const only = opt('--only') ? opt('--only').split(',') : ['sigma', 'point', 'dir', 'refuse'];
const maxRows = opt('--max') ? Number(opt('--max')) : Infinity;

const bb = new BigUint64Array(1);
const ff = new Float64Array(bb.buffer);
const F = (s) => { bb[0] = BigInt(s); return ff[0]; };
const hex = (x) => { ff[0] = x; return '0x' + bb[0].toString(16).padStart(16, '0'); };

let module, inst;
try {
  module = new WebAssembly.Module(readFileSync(wasmPath));
  inst = await WebAssembly.instantiate(module, {});
} catch (e) {
  console.log(`H5E-G1(b) regime: FAIL (instantiate with empty imports: ${e.message})`);
  process.exit(1);
}
const X = inst.exports;
const imports = WebAssembly.Module.imports(module).length;
const pagesBefore = X.memory.buffer.byteLength / 65536;
const EH = 0x1F50000, EOUT = 0x1F50100, EPART = 0x1F50200, ESIG = 0x1F50300;
let dv = new DataView(X.memory.buffer);
const rd = (a) => hex(dv.getFloat64(a, true));

X.l2_init();
X.l2_world(0, 0, 0);
X.l2_level(1);
X.h5e_init();
let ok = true;
const t0 = Date.now();

function report(name, n, bad) {
  console.log(`H5E-G1(a) ${name}: ${n} calls, ${bad} differing: ${bad === 0 ? 'PASS' : 'FAIL'}`);
  if (bad) ok = false;
}

if (only.includes('sigma')) {
  let n = 0, bad = 0;
  for (const r of pins.sigma) {
    if (n >= maxRows) break;
    const [lam, pl, z, p0, p1, p2, l0, l1, l2, out] = r;
    if (X.h5e_set(F(lam), pl) !== 1) { bad++; continue; }
    const rc = X.h5e_sigma(F(z), F(p0), F(p1), F(p2), F(l0), F(l1), F(l2));
    let d = rc !== 1 ? 1 : 0;
    for (let k = 0; k < 40 && !d; k++) if (rd(ESIG + 8 * k) !== out[k]) d = 1;
    if (d) {
      bad++;
      if (bad <= 5) {
        const k = out.findIndex((v, kk) => rd(ESIG + 8 * kk) !== v);
        console.log(`  sigma row ${n} (lam=${F(lam)} plants=${pl}): rc=${rc}, first word ${k}: got ${rd(ESIG + 8 * k)} (${dv.getFloat64(ESIG + 8 * k, true)}) ref ${out[k]} (${F(out[k])})`);
      }
    }
    n++;
  }
  report('sigma', n, bad);
}
if (only.includes('point')) {
  let n = 0, bad = 0;
  for (const r of pins.point) {
    if (n >= maxRows) break;
    const [lam, pl, l0, l1, l2, out] = r;
    if (X.h5e_set(F(lam), pl) !== 1) { bad++; continue; }
    const rc = X.h5e_point(F(l0), F(l1), F(l2));
    let d = rc !== 1 ? 1 : 0;
    for (let k = 0; k < 14 && !d; k++) if (rd(EOUT + 8 * k) !== out[k]) d = 1;
    if (d) {
      bad++;
      if (bad <= 5) {
        const k = out.findIndex((v, kk) => rd(EOUT + 8 * kk) !== v);
        console.log(`  point row ${n} (lam=${F(lam)} plants=${pl}): rc=${rc}, first word ${k}: got ${dv.getFloat64(EOUT + 8 * k, true)} ref ${F(out[k])}`);
      }
    }
    n++;
  }
  report('point', n, bad);
}
if (only.includes('dir')) {
  let n = 0, bad = 0;
  for (const r of pins.dir) {
    if (n >= maxRows) break;
    const [lam, pl, level, d, cnt, part] = r;
    X.l2_level(level);
    if (X.h5e_set(F(lam), pl) !== 1) { bad++; continue; }
    const c = X.h5e_dir(d);
    let dd = c !== cnt ? 1 : 0;
    for (let k = 0; k < 24 && !dd; k++) if (rd(EPART + 8 * k) !== part[k]) dd = 1;
    if (dd) {
      bad++;
      if (bad <= 5) console.log(`  dir row ${n} (lam=${F(lam)} d=${d}): count ${c} ref ${cnt}`);
    }
    n++;
  }
  report('dir', n, bad);
}
if (only.includes('refuse')) {
  X.h5e_init();
  X.l2_level(1);
  let bad = 0;
  const ndir = X.l2_ndir();
  for (const r of pins.refuse) {
    let got;
    if (r[0] === 'set') got = [X.h5e_set(F(r[1]), r[2]), X.h5e_refusals()];
    else if (r[0] === 'sigma') got = [X.h5e_sigma(F(r[1]), F(r[2]), F(r[3]), F(r[4]), F(r[5]), F(r[6]), F(r[7])), X.h5e_refusals()];
    else if (r[0] === 'point') got = [X.h5e_point(F(r[1]), F(r[2]), F(r[3])), X.h5e_refusals()];
    else if (r[0] === 'dir') got = [X.h5e_dir(r[1]), X.h5e_refusals()];
    const want = r.slice(-2);
    if (got[0] !== want[0] || got[1] !== want[1]) { bad++; console.log(`  refuse ${JSON.stringify(r)}: got ${got}`); }
  }
  // not P: h5e_dir refuses with -1
  X.l2_world(0, 1, 0);
  const c = X.h5e_dir(0);
  if (c !== -1) { bad++; console.log(`  h5e_dir on a world that is not P returned ${c}`); }
  X.l2_world(0, 0, 0);
  report('refuse', pins.refuse.length + 1, bad);
}
dv = new DataView(X.memory.buffer);
const pagesAfter = X.memory.buffer.byteLength / 65536;
const regime = imports === 0 && pagesBefore === 502 && pagesAfter === 502;
console.log(`H5E-G1(b) regime: imports ${imports}, pages ${pagesBefore} -> ${pagesAfter}: ${regime ? 'PASS' : 'FAIL'}`);
if (!regime) ok = false;
console.log(`H5E-G1 ${ok ? 'PASS' : 'FAIL'} (${((Date.now() - t0) / 1000).toFixed(1)} s, ${wasmPath.split('/').pop()})`);
process.exit(ok ? 0 : 1);
