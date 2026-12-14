// HAND-8's form selector on the electron kernel, G-M0 (i) and P-M0 (SPEC_HAND8_MASS.md section 4): bit for bit against
// pins_h8e.json (written by holon-kernel-ref examples/pin_h8e.rs, the referee in kernel mode) at f in {3, 5}, lam in
// {0, 0.25, 1}: the mass functions (h5e_mass, h5e_mass1, h5e_mass2), h5e_sigma and h5e_point, and h5e_form's refusals.
// P-M0 (bit 0x100 of the form word, SPEC_HAND8_MASS_AMEND1) on the lam = 1 rows must convict: at least one differing row in each of mass, sigma and point, each form.
// G-M0 (iii), f = 0 against the certified pins, is gate_h5e.mjs on the same kernel.
// usage: node gate_h8e.mjs [path/to/kernel.wasm] [--pins path] [--max N]
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const opt = (k) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : null; };
const wasmPath = args.find((a) => !a.startsWith('--') && a.endsWith('.wasm')) ?? join(here, 'kernel_h5e.wasm');
const pins = JSON.parse(readFileSync(opt('--pins') ?? join(here, 'pins_h8e.json'), 'utf8'));
const maxRows = opt('--max') ? Number(opt('--max')) : Infinity;

const bb = new BigUint64Array(1);
const ff = new Float64Array(bb.buffer);
const F = (s) => { bb[0] = BigInt(s); return ff[0]; };
const hex = (x) => { ff[0] = x; return '0x' + bb[0].toString(16).padStart(16, '0'); };

const module = new WebAssembly.Module(readFileSync(wasmPath));
const inst = await WebAssembly.instantiate(module, {});
const X = inst.exports;
const EOUT = 0x1F50100, ESIG = 0x1F50300;
const dv = () => new DataView(X.memory.buffer);
const rd = (a) => hex(dv().getFloat64(a, true));
X.l2_init();
X.l2_world(0, 0, 0);
X.l2_level(1);
X.h5e_init();
let ok = true;
const t0 = Date.now();

function massRow(r) {
  const [, , , p0, p1, p2, l0, l1, l2] = r.map((x, i) => (i >= 1 && i <= 8 ? F(x) : x));
  const k = [p0 - l0, p1 - l1, p2 - l2];
  const v = [X.h5e_mass(p0, p1, p2), X.h5e_mass(k[0], k[1], k[2])];
  for (let a = 0; a < 3; a++) v.push(X.h5e_mass1(a, l0, l1, l2, k[0], k[1], k[2]));
  for (let a = 0; a < 3; a++) v.push(X.h5e_mass1(a, -l0, -l1, -l2, p0, p1, p2));
  for (let a = 0; a < 3; a++) v.push(X.h5e_mass2(a, l0, l1, l2, p0, p1, p2));
  return v.map(hex);
}
function sigmaRow(r) {
  const [, , z, p0, p1, p2, l0, l1, l2] = r.map((x, i) => (i >= 1 && i <= 8 ? F(x) : x));
  if (X.h5e_sigma(z, p0, p1, p2, l0, l1, l2) !== 1) return null;
  return Array.from({ length: 40 }, (_, k) => rd(ESIG + 8 * k));
}
function pointRow(r) {
  if (X.h5e_point(F(r[2]), F(r[3]), F(r[4])) !== 1) return null;
  return Array.from({ length: 14 }, (_, k) => rd(EOUT + 8 * k));
}
const same = (a, b) => a !== null && a.length === b.length && a.every((x, i) => x === b[i]);

for (const [name, rows, fn] of [['mass', pins.mass, massRow], ['sigma', pins.sigma, sigmaRow], ['point', pins.point, pointRow]]) {
  let n = 0, bad = 0;
  const conv = { 3: [0, 0], 5: [0, 0] };
  for (const r of rows) {
    if (n >= maxRows) break;
    const f = r[0], lam = F(r[1]), want = r[r.length - 1];
    if (X.h5e_form(f) !== 1 || X.h5e_set(lam, 0) !== 1) { bad++; continue; }
    const got = fn(r);
    if (!same(got, want)) {
      bad++;
      if (bad <= 5) console.log(`  ${name} row ${n} (f=${f} lam=${lam}): first word ${got ? got.findIndex((x, i) => x !== want[i]) : 'rc'}`);
    }
    if (lam === 1) {
      X.h5e_form(f | 0x100);
      conv[f][0]++;
      if (!same(fn(r), want)) conv[f][1]++;
    }
    n++;
  }
  console.log(`G-M0(i) ${name}: ${n} calls, ${bad} differing: ${bad === 0 ? 'PASS' : 'FAIL'}`);
  for (const f of [3, 5]) {
    const c = conv[f][1] > 0;
    console.log(`P-M0 ${name} f=${f}: ${conv[f][1]} of ${conv[f][0]} lam = 1 rows differ under form word f | 0x100: ${c ? 'CONVICTED' : 'NOT CONVICTED'}`);
    if (!c) ok = false;
  }
  if (bad) ok = false;
}
X.h5e_init();
let bad = 0;
for (const [f, want, cnt] of pins.refuse) {
  const got = X.h5e_form(f);
  if (got !== want || X.h5e_refusals() !== cnt) { bad++; console.log(`  refuse form ${f}: got ${got}, ${X.h5e_refusals()}`); }
}
console.log(`G-M0 refuse: ${pins.refuse.length} calls, ${bad} differing: ${bad === 0 ? 'PASS' : 'FAIL'}`);
if (bad) ok = false;
console.log(`G-M0(i) ${ok ? 'PASS' : 'FAIL'} (${((Date.now() - t0) / 1000).toFixed(1)} s, ${wasmPath.split('/').pop()})`);
process.exit(ok ? 0 : 1);
