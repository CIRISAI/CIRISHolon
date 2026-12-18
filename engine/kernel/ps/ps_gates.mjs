// G-BIT for tier PS (SPEC_PARTNER_SPEED section 2; stake b7dc0d4c): the kernel against the referee's pins byte for byte.
// Every point (plants 0 and the kernel's plants 0x01..0x20), every Sigma, every direction's 24 partials and count must be
// bit-equal; P-BIT (the referee with one ulp on m) must differ on at least one point. Also the kernel's refusals.
// usage: node ps_gates.mjs <kernel_ps.wasm> <pins_ps.json>
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

const [wasm, pinsPath] = process.argv.slice(2);
const bytes = readFileSync(wasm);
const { instance } = await WebAssembly.instantiate(bytes, {});
const X = instance.exports;
const pins = JSON.parse(readFileSync(pinsPath, 'utf8'));
const f = (h) => { const b = new DataView(new ArrayBuffer(8)); b.setBigUint64(0, BigInt('0x' + h)); return b.getFloat64(0); };
const hex = (x) => { const b = new DataView(new ArrayBuffer(8)); b.setFloat64(0, x); return b.getBigUint64(0).toString(16).padStart(16, '0'); };
const mem = () => new Float64Array(X.memory.buffer);
const PSOUT = 0x1F60100 / 8, PSPART = 0x1F60200 / 8, PSSIG = 0x1F60300 / 8;

if (X.l2_world(0, 0, 0) !== 1) throw new Error('l2_world refused');
X.h5e_init();
if (X.h5e_form(3) !== 1) throw new Error('h5e_form refused');
const set = (plants) => { if (X.ps_set(pins.lam, plants) !== 1) throw new Error('ps_set refused'); };

let bad = 0, n = 0;
const cmp = (got, want, what) => { n++; for (let i = 0; i < want.length; i++) if (hex(got[i]) !== want[i]) { if (bad < 5) console.log(`differs: ${what} [${i}] ${hex(got[i])} vs ${want[i]}`); bad++; return; } };
let plantsNow = -1;
for (const p of pins.points) {
  if (p.plants !== plantsNow) { set(p.plants); plantsNow = p.plants; }
  const l = p.l.map(f);
  if (X.ps_point(l[0], l[1], l[2]) !== 1) throw new Error('ps_point refused');
  cmp(Array.from(mem().subarray(PSOUT, PSOUT + 10)), p.out, `point plants ${p.plants}`);
}
set(0);
for (const s of pins.sigma) {
  const z = f(s.z), p = s.p.map(f), l = s.l.map(f);
  if (X.ps_sigma(z, p[0], p[1], p[2], l[0], l[1], l[2]) !== 1) throw new Error('ps_sigma refused');
  cmp(Array.from(mem().subarray(PSSIG, PSSIG + 32)), s.sig, 'sigma');
}
if (X.l2_level(3) !== 1) throw new Error('l2_level refused');
for (const d of pins.dirs) {
  const c = X.ps_dir(d.d);
  if (c !== d.count) { console.log(`count differs at ${d.d}: ${c} vs ${d.count}`); bad++; }
  cmp(Array.from(mem().subarray(PSPART, PSPART + 24)), d.part, `dir ${d.d}`);
}
// P-BIT: the kernel's plant-0 points against the referee's one-ulp points
let pbitDiff = 0;
set(0);
for (let i = 0; i < pins.pbit.length; i++) {
  const l = pins.pbit[i].l.map(f);
  X.ps_point(l[0], l[1], l[2]);
  const got = Array.from(mem().subarray(PSOUT, PSOUT + 10));
  if (got.some((x, k) => hex(x) !== pins.pbit[i].out[k])) pbitDiff++;
}
// refusals: P_BIT on the kernel, lam out of range, l out of the box, z out of range
const r0 = X.h5e_refusals();
const refused = [X.ps_set(1.0, 0x40) === 0, X.ps_set(5.0, 0) === 0, (set(0), X.ps_point(9.0, 0, 0) === 0), X.ps_sigma(1.6, 0, 0, 0, 1, 1, 1) === 0];
const r1 = X.h5e_refusals();
const dig = createHash('sha256').update(bytes).digest('hex');
console.log(`kernel ${wasm.split('/').pop()} sha256=${dig}`);
console.log(`G-BIT: ${n} compared (${pins.points.length} points, ${pins.sigma.length} sigma, ${pins.dirs.length} directions), ${bad} differing: ${bad === 0 ? 'GREEN' : 'RED'}`);
console.log(`P-BIT (one ulp on m): ${pbitDiff} of ${pins.pbit.length} points differ: convicts ${pbitDiff > 0}`);
console.log(`refusals: ${refused.every(Boolean) ? 'all four refused' : 'NOT REFUSED ' + JSON.stringify(refused)}, counter ${r1 - r0}`);
console.log('DONE');
