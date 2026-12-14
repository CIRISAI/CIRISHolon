// The HAND-5 (stage A) kernel gate (SPEC_HAND5.md section 5): bit-for-bit check of kernel_h5.wasm against
// pins_hand5.json (written by holon-kernel-ref examples/pin_hand5.rs) at 16,384 points over 4 fields x 3 lam x 3 axes
// x 3 q, the origin and signed zeros, the refusals and 64 box rules (SPEC_HAND5_AMEND1). With --plants, the planted
// faults P-W2, P-W3, P-W5, P-W8, the bit REV (reported) and P-W10 against the referee with REV.
// usage: node gate_hand5.mjs [path/to/kernel_h5.wasm] [--plants]
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const wasmPath = args.find((a) => !a.startsWith('--') && a.endsWith('.wasm')) ?? join(here, 'kernel_h5.wasm');
const runPlants = args.includes('--plants');
const pins = JSON.parse(readFileSync(join(here, 'pins_hand5.json'), 'utf8'));

const bb = new BigUint64Array(1);
const ff = new Float64Array(bb.buffer);
const F = (s) => { bb[0] = BigInt(s); return ff[0]; };
const hex = (x) => { ff[0] = x; return '0x' + bb[0].toString(16).padStart(16, '0'); };

let module, inst;
try {
  module = new WebAssembly.Module(readFileSync(wasmPath));
  inst = await WebAssembly.instantiate(module, {});
} catch (e) {
  console.log(`HAND5 regime: FAIL (instantiate with empty imports: ${e.message})`);
  process.exit(1);
}
const X = inst.exports;
const REQUIRED = ['memory', 'h5_init', 'h5_in_ptr', 'h5_out_ptr', 'h5_refusals', 'h5_eval', 'h5_eval_args', 'h5_eval_box64'];
const missing = REQUIRED.filter((n) => !(n in X));
if (missing.length) {
  console.log(`HAND5 regime: FAIL (missing exports ${missing.join(', ')})`);
  process.exit(1);
}
const imports = WebAssembly.Module.imports(module).length;
const pagesBefore = X.memory.buffer.byteLength / 65536;
const IN = X.h5_in_ptr();
const OUT = X.h5_out_ptr();
const ptrOk = IN === 0x1F40000 && OUT === 0x1F40100;
const dv = new DataView(X.memory.buffer);
const lams = pins.lams.map(F);
const qs = pins.qs.map(F);
const qv = (axis, qi) => { const q = [0, 0, 0]; q[axis] = qs[qi]; return q; };

function evalPoint(idx, field, plants, lam, q, k) {
  if ((idx & 1) === 0) {
    dv.setInt32(IN + 0, field, true);
    dv.setInt32(IN + 4, plants, true);
    dv.setFloat64(IN + 8, lam, true);
    dv.setFloat64(IN + 16, q[0], true);
    dv.setFloat64(IN + 24, q[1], true);
    dv.setFloat64(IN + 32, q[2], true);
    dv.setFloat64(IN + 40, k[0], true);
    dv.setFloat64(IN + 48, k[1], true);
    dv.setFloat64(IN + 56, k[2], true);
    return X.h5_eval();
  }
  return X.h5_eval_args(field, plants, lam, q[0], q[1], q[2], k[0], k[1], k[2]);
}
const got = () => [hex(dv.getFloat64(OUT + 0, true)), hex(dv.getFloat64(OUT + 8, true))];

X.h5_init();

if (runPlants) {
  const base = pins.plants.base;
  let allOk = true;
  for (const name of ['P-W2', 'P-W3', 'P-W5', 'P-W8', 'REV', 'P-W10']) {
    const p = pins.plants[name];
    const against = name === 'P-W10' ? pins.plants['REV'].out : null;
    let dP = 0, dB = 0;
    for (let i = 0; i < base.length; i++) {
      const [field, li, axis, qi, k0, k1, k2, bre, bim] = base[i];
      const rc = evalPoint(i, field, p.mask, lams[li], qv(axis, qi), [F(k0), F(k1), F(k2)]);
      const [gre, gim] = got();
      const [pre, pim] = p.out[i];
      if (rc !== 1 || gre !== pre || gim !== pim) {
        dP++;
        if (dP <= 5) console.log(`  ${name} pt ${i} (field=${field} lam=${li} axis=${axis} q=${qi}): got (${gre},${gim}) rc=${rc}, ref (${pre},${pim})`);
      }
      const [are, aim] = against ? against[i] : [bre, bim];
      if (gre !== are || gim !== aim) dB++;
    }
    if (name === 'REV') {
      const ok = dP === 0;
      if (!ok) allOk = false;
      console.log(`CARRIER REV (mask=0x10, not a plant) ${ok ? 'EQUAL' : 'FAIL'}: total=${base.length} diff_vs_ref_with_rev=${dP} diff_vs_forward_ref=${dB} (reported, decides nothing)`);
      continue;
    }
    const ok = dP === 0 && dB > 0;
    if (!ok) allOk = false;
    console.log(`PLANT ${name} (mask=0x${p.mask.toString(16)}) ${ok ? 'CAUGHT' : 'FAIL'}: total=${base.length} diff_vs_planted_ref=${dP} diff_vs_${against ? 'rev' : 'unplanted'}_ref=${dB}`);
  }
  const pagesAfter = X.memory.buffer.byteLength / 65536;
  const reg = imports === 0 && ptrOk && pagesBefore === 501 && pagesAfter === 501;
  console.log(`HAND5 PLANTS ${allOk && reg ? 'PASS' : 'FAIL'} (imports=${imports}, pages=${pagesBefore}->${pagesAfter})`);
  process.exit(allOk && reg ? 0 : 1);
}

function runRows(rows, label) {
  let bad = 0;
  for (let i = 0; i < rows.length; i++) {
    const [field, li, axis, qi, k0, k1, k2, pre, pim] = rows[i];
    const rc = evalPoint(i, field, 0, lams[li], qv(axis, qi), [F(k0), F(k1), F(k2)]);
    const [gre, gim] = got();
    if (rc !== 1 || gre !== pre || gim !== pim) {
      bad++;
      if (bad <= 5) console.log(`  ${label}[${i}] (field=${field} lam=${li} axis=${axis} q=${qi}): rc=${rc} got=(${gre},${gim}) pin=(${pre},${pim})`);
    }
  }
  return bad;
}
const badPts = runRows(pins.points, 'points');
const badSpec = runRows(pins.special, 'special');
let badRef = 0;
for (let i = 0; i < pins.refuse.length; i++) {
  const c = pins.refuse[i];
  const [field, plants, lam, q0, q1, q2, k0, k1, k2] = c.a;
  const rc = evalPoint(i, field, plants, F(lam), [F(q0), F(q1), F(q2)], [F(k0), F(k1), F(k2)]);
  const [gre, gim] = got();
  const rcnt = X.h5_refusals();
  if (rc !== c.ret || rcnt !== c.refusals || gre !== '0x0000000000000000' || gim !== '0x0000000000000000') {
    badRef++;
    console.log(`  refuse[${i}]: rc=${rc} want=${c.ret}, refusals=${rcnt} want=${c.refusals}, out=(${gre},${gim})`);
  }
}
let badBox = 0;
for (let i = 0; i < pins.box64.length; i++) {
  const [field, li, axis, bits, c0, c1, c2, h0, h1, h2, pre, pim] = pins.box64[i];
  const q = qv(axis, 1);
  const rc = X.h5_eval_box64(field, bits, lams[li], q[0], q[1], q[2], F(c0), F(c1), F(c2), F(h0), F(h1), F(h2));
  const [gre, gim] = got();
  if (rc !== 1 || gre !== pre || gim !== pim) {
    badBox++;
    if (badBox <= 5) console.log(`  box64[${i}] (field=${field} lam=${li} axis=${axis} bits=${bits}): rc=${rc} got=(${gre},${gim}) pin=(${pre},${pim})`);
  }
}
const pagesAfter = X.memory.buffer.byteLength / 65536;
console.log(`HAND5 box64   ${badBox === 0 ? 'PASS' : 'FAIL'}  ${pins.box64.length} calls, ${badBox} differ`);
console.log(`HAND5 points  ${badPts === 0 ? 'PASS' : 'FAIL'}  ${pins.points.length} calls, ${badPts} differ`);
console.log(`HAND5 special ${badSpec === 0 ? 'PASS' : 'FAIL'}  ${pins.special.length} calls, ${badSpec} differ`);
console.log(`HAND5 refuse  ${badRef === 0 ? 'PASS' : 'FAIL'}  ${pins.refuse.length} calls, ${badRef} differ`);
const g1 = badPts === 0 && badSpec === 0 && badRef === 0 && badBox === 0;
const reg = imports === 0 && ptrOk && pagesBefore === 501 && pagesAfter === 501;
console.log(`GATE HAND5 ${g1 ? 'PASS' : 'FAIL'}`);
console.log(`HAND5 regime (kernel side): ${reg ? 'PASS' : 'FAIL'} imports ${imports}, pages ${pagesBefore} before, ${pagesAfter} after`);
process.exit(g1 && reg ? 0 : 1);
