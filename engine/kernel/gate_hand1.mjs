// The HAND-1 (stage A) kernel gate (SPEC_HAND1.md section 6): bit-for-bit check against pins_hand1.json
// (written by holon-kernel-ref examples/pin_hand1.rs) at 65,536 fixed points across the 5 lists, 4 fields,
// and both q values (0.4, 0.0125) on each axis, plus 40 special points and 12 refusal checks.
// With --plants, also runs the 4 planted-fault checks (P-H2, P-H3, P-H4, P-H8).
// usage: node gate_hand1.mjs [path/to/kernel.wasm] [--plants]
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const wasmPath = args.find((a) => !a.startsWith('--') && a.endsWith('.wasm')) ?? join(here, 'kernel.wasm');
const runPlants = args.includes('--plants');
const pins = JSON.parse(readFileSync(join(here, 'pins_hand1.json'), 'utf8'));

const bb = new BigUint64Array(1);
const ff = new Float64Array(bb.buffer);
const F = (s) => { bb[0] = BigInt(s); return ff[0]; };
const hex = (x) => { ff[0] = x; return '0x' + bb[0].toString(16).padStart(16, '0'); };

let module, inst;
try {
  module = new WebAssembly.Module(readFileSync(wasmPath));
  inst = await WebAssembly.instantiate(module, {});
} catch (e) {
  console.log(`HAND1G4 regime: FAIL (instantiate with empty imports: ${e.message})`);
  process.exit(1);
}

const X = inst.exports;
const REQUIRED = ['memory', 'h1_init', 'h1_in_ptr', 'h1_out_ptr', 'h1_refusals', 'h1_eval', 'h1_eval_args'];
const missing = REQUIRED.filter((n) => !(n in X));
const imports = WebAssembly.Module.imports(module).length;
const pagesBefore = X.memory.buffer.byteLength / 65536;
if (missing.length) {
  console.log(`HAND1G4 regime: FAIL (missing exports ${missing.join(', ')})`);
  process.exit(1);
}

const IN = X.h1_in_ptr();
const OUT = X.h1_out_ptr();
const ptrOk = IN === 0x6F90000 && OUT === 0x6F90100;
const dv = new DataView(X.memory.buffer);
const qVecs = pins.q_vecs.map((q) => q.map(F));

function evalViaBlock(listId, field, plants, q, k) {
  dv.setInt32(IN + 0, listId, true);
  dv.setInt32(IN + 4, field, true);
  dv.setInt32(IN + 8, plants, true);
  dv.setInt32(IN + 12, 0, true);
  dv.setFloat64(IN + 16, q[0], true);
  dv.setFloat64(IN + 24, q[1], true);
  dv.setFloat64(IN + 32, q[2], true);
  dv.setFloat64(IN + 40, k[0], true);
  dv.setFloat64(IN + 48, k[1], true);
  dv.setFloat64(IN + 56, k[2], true);
  return X.h1_eval();
}

function evalPoint(idx, listId, field, plants, q, k) {
  // Exercise both the memory-block entry (h1_eval) and the argument entry (h1_eval_args)
  if ((idx & 1) === 0) {
    return evalViaBlock(listId, field, plants, q, k);
  }
  return X.h1_eval_args(listId, field, plants, q[0], q[1], q[2], k[0], k[1], k[2]);
}

X.h1_init();

if (runPlants) {
  const base = pins.plants.base;
  let allOk = true;
  for (const name of ['P-H2', 'P-H3', 'P-H4', 'P-H8']) {
    const p = pins.plants[name];
    let diffPlanted = 0;
    let diffBase = 0;
    for (let i = 0; i < base.length; i++) {
      const [listId, field, qIdx, k0s, k1s, k2s, bre, bim] = base[i];
      const q = qVecs[qIdx];
      const k = [F(k0s), F(k1s), F(k2s)];
      const rc = evalPoint(i, listId, field, p.mask, q, k);
      const gre = hex(dv.getFloat64(OUT + 0, true));
      const gim = hex(dv.getFloat64(OUT + 8, true));
      const [pre, pim] = p.out[i];
      if (rc !== 1 || gre !== pre || gim !== pim) {
        diffPlanted++;
        if (diffPlanted <= 5) {
          console.log(`  ${name} pt ${i} (list=${listId} field=${field} q=${qIdx}): got (${gre},${gim}) rc=${rc}, ref (${pre},${pim})`);
        }
      }
      if (gre !== bre || gim !== bim) {
        diffBase++;
      }
    }
    const ok = diffPlanted === 0 && diffBase > 0;
    if (!ok) allOk = false;
    console.log(
      `PLANT ${name} (mask=0x${p.mask.toString(16)}) ${ok ? 'CAUGHT' : 'FAIL'}: ` +
      `total=${base.length} diff_vs_planted_ref=${diffPlanted} diff_vs_unplanted_ref=${diffBase}`
    );
  }
  const pagesAfter = X.memory.buffer.byteLength / 65536;
  const g4 = imports === 0 && ptrOk && pagesBefore === 1786 && pagesAfter === 1786;
  console.log(`HAND1 PLANTS ${allOk && g4 ? 'PASS' : 'FAIL'} (imports=${imports}, pages=${pagesBefore}->${pagesAfter})`);
  process.exit(allOk && g4 ? 0 : 1);
}

// 1. Main 65,536 points
let badPts = 0;
const pts = pins.points;
for (let i = 0; i < pts.length; i++) {
  const [listId, field, qIdx, k0s, k1s, k2s, pre, pim] = pts[i];
  const q = qVecs[qIdx];
  const k = [F(k0s), F(k1s), F(k2s)];
  const rc = evalPoint(i, listId, field, 0, q, k);
  const gre = hex(dv.getFloat64(OUT + 0, true));
  const gim = hex(dv.getFloat64(OUT + 8, true));
  if (rc !== 1 || gre !== pre || gim !== pim) {
    badPts++;
    if (badPts <= 5) {
      console.log(`  points[${i}] (list=${listId} field=${field} q=${qIdx}): rc=${rc} got=(${gre},${gim}) pin=(${pre},${pim})`);
    }
  }
}

// 2. Special points (k = 0 and signed zeros)
let badSpec = 0;
const spec = pins.special;
for (let i = 0; i < spec.length; i++) {
  const [listId, field, qIdx, k0s, k1s, k2s, pre, pim] = spec[i];
  const q = qVecs[qIdx];
  const k = [F(k0s), F(k1s), F(k2s)];
  const rc = evalPoint(i, listId, field, 0, q, k);
  const gre = hex(dv.getFloat64(OUT + 0, true));
  const gim = hex(dv.getFloat64(OUT + 8, true));
  if (rc !== 1 || gre !== pre || gim !== pim) {
    badSpec++;
    if (badSpec <= 5) {
      console.log(`  special[${i}] (list=${listId} field=${field} q=${qIdx}): rc=${rc} got=(${gre},${gim}) pin=(${pre},${pim})`);
    }
  }
}

// 3. Refusal checks
let badRef = 0;
const refs = pins.refuse;
for (let i = 0; i < refs.length; i++) {
  const c = refs[i];
  const [listId, field, plants, q0s, q1s, q2s, k0s, k1s, k2s] = c.a;
  const rc = evalPoint(i, listId, field, plants, [F(q0s), F(q1s), F(q2s)], [F(k0s), F(k1s), F(k2s)]);
  const gre = hex(dv.getFloat64(OUT + 0, true));
  const gim = hex(dv.getFloat64(OUT + 8, true));
  const rcnt = X.h1_refusals();
  if (rc !== c.ret || rcnt !== c.refusals || gre !== '0x0000000000000000' || gim !== '0x0000000000000000') {
    badRef++;
    console.log(`  refuse[${i}]: rc=${rc} want=${c.ret}, refusals=${rcnt} want=${c.refusals}, out=(${gre},${gim})`);
  }
}

const pagesAfter = X.memory.buffer.byteLength / 65536;
console.log(`HAND1G1 points  ${badPts === 0 ? 'PASS' : 'FAIL'}  ${pts.length} calls, ${badPts} differ`);
console.log(`HAND1G1 special ${badSpec === 0 ? 'PASS' : 'FAIL'}  ${spec.length} calls, ${badSpec} differ`);
console.log(`HAND1G1 refuse  ${badRef === 0 ? 'PASS' : 'FAIL'}  ${refs.length} calls, ${badRef} differ`);
const g1 = badPts === 0 && badSpec === 0 && badRef === 0;
const g4 = imports === 0 && ptrOk && pagesBefore === 1786 && pagesAfter === 1786;
console.log(`GATE HAND1G1 ${g1 ? 'PASS' : 'FAIL'}`);
console.log(`HAND1G4 regime (kernel side): ${g4 ? 'PASS' : 'FAIL'} imports ${imports}, pages ${pagesBefore} before, ${pagesAfter} after`);
process.exit(g1 && g4 ? 0 : 1);
