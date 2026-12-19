// HAND-9's kept forms on the electron kernel, G-K0 and P-K0 (SPEC_HAND9_MASS.md section 4): bit for bit against the
// referee's pins (holon-kernel-ref examples/hand9_pins.rs `electron`, the referee in kernel mode) at f in {9, 10, 11}:
// the mass functions (h5e_mass, h5e_mass1, h5e_mass2) at HAND-5's 1,000 loop points, h5e_sigma at the same points,
// h5e_point at L2's 256 points inside F and its special points, and h5e_form's refusals.
// P-K0 (bit 0x100 of the form word, set in the kernel alone) on the rows with lam > 0 must convict: at least one differing
// row in each of mass, sigma and point, each form and each lam. At lam = 0 the read's turn is 0 and P-K0 leaves every bit.
// f = 0, 3, 5 are gate_h5e.mjs (pins_h5e.json), gate_h8e.mjs (pins_h8e.json) and gate_h9e_same.mjs on the same kernel.
// usage: node gate_h9e.mjs [path/to/kernel.wasm] [--pins path] [--max N]
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const opt = (k) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : null; };
const wasmPath = args.find((a) => !a.startsWith('--') && a.endsWith('.wasm')) ?? join(here, 'kernel_h9e.wasm');
const pins = JSON.parse(readFileSync(opt('--pins') ?? join(here, 'build', 'pins_h9e.json'), 'utf8'));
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
  const per = new Map();
  const conv = new Map();
  for (const r of rows) {
    if (n >= maxRows) break;
    const f = r[0], lam = F(r[1]), want = r[r.length - 1];
    const key = `f=${f} lam=${lam}`;
    if (!per.has(key)) per.set(key, [0, 0]);
    if (X.h5e_form(f) !== 1 || X.h5e_set(lam, 0) !== 1) { bad++; per.get(key)[1]++; continue; }
    const got = fn(r);
    per.get(key)[0]++;
    if (!same(got, want)) {
      bad++;
      per.get(key)[1]++;
      if (bad <= 5) console.log(`  ${name} row ${n} (f=${f} lam=${lam}): first word ${got ? got.findIndex((x, i) => x !== want[i]) : 'rc'}`);
    }
    X.h5e_form(f | 0x100);
    if (!conv.has(key)) conv.set(key, [0, 0]);
    conv.get(key)[0]++;
    if (!same(fn(r), want)) conv.get(key)[1]++;
    n++;
  }
  console.log(`G-K0 ${name}: ${n} calls, ${bad} differing: ${bad === 0 ? 'PASS' : 'FAIL'} (${[...per].map(([k, v]) => `${k}: ${v[1]} of ${v[0]}`).join('; ')})`);
  for (const [key, [m, d]] of conv) {
    const lam0 = key.endsWith('lam=0');
    const c = lam0 ? d === 0 : d > 0;
    console.log(`P-K0 ${name} ${key}: ${d} of ${m} rows differ under form word f | 0x100: ${lam0 ? (c ? 'equal, the turn is 0' : 'MOVED AT lam = 0') : (c ? 'CONVICTED' : 'NOT CONVICTED')}`);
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
console.log(`G-K0 refuse: ${pins.refuse.length} calls, ${bad} differing: ${bad === 0 ? 'PASS' : 'FAIL'}`);
if (bad) ok = false;
console.log(`G-K0 ${ok ? 'PASS' : 'FAIL'} (${((Date.now() - t0) / 1000).toFixed(1)} s, ${wasmPath.split('/').pop()})`);
process.exit(ok ? 0 : 1);
