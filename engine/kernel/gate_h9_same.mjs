// SPEC_HAND9_MASS section 4, G-K0 at f = 0, 3, 5 on the light side: the HAND-9 fork equals HAND-8's fork (the record's
// kernel_h8.wasm, 91e5f2a6, the F3 and F5 reads') in every bit on the same inputs: the point's output and the ten masses
// at H5_MS at HAND-6's 1,400 G-Z1 modes and the twelve combinations (k, q read from a hand9_pins light file), for the words
// 0, 3, 5, 0x103, 0x105 at lam 0, 0.25, 1 with no plant and at lam 0.25 with each of HAND-5's plant bits 1 .. 32; and
// h5_form on every word from -2 to 0x210: the same answer except 9, 10, 11 and their 0x100 words, which the HAND-9 fork
// alone accepts.
// usage: node gate_h9_same.mjs <kernel_h9.wasm> <kernel_h8.wasm> <hand9_pins light file>
import { readFileSync } from 'node:fs';
const [wa, wb, pinsFile] = process.argv.slice(2);
const inst = (p) => { const X = new WebAssembly.Instance(new WebAssembly.Module(readFileSync(p)), {}).exports; X.h5_init(); return X; };
const A = inst(wa), B = inst(wb);
const bb = new BigUint64Array(1), ff = new Float64Array(bb.buffer);
const f = (h) => { bb[0] = BigInt('0x' + h); return ff[0]; };
const hx = (x) => { ff[0] = x; return bb[0].toString(16).padStart(16, '0'); };
const lines = [];
for (const ln of readFileSync(pinsFile, 'utf8').split('\n')) {
  const w = ln.trim().split(/\s+/);
  if (w.length !== 23) continue;
  lines.push({ field: Number(w[3]), k: [f(w[5]), f(w[6]), f(w[7])], q: [f(w[8]), f(w[9]), f(w[10])] });
}
function ev(X, word, lam, plants, L) {
  if (X.h5_form(word) !== 1) return 'refused';
  const rc = X.h5_eval_args(L.field, plants, lam, L.q[0], L.q[1], L.q[2], L.k[0], L.k[1], L.k[2]);
  const dv = new DataView(X.memory.buffer);
  const OUT = X.h5_out_ptr(), MS = X.h5_in_ptr() + 0x2F40;
  const v = [rc, hx(dv.getFloat64(OUT, true)), hx(dv.getFloat64(OUT + 8, true))];
  for (let o = 0; o < 80; o += 8) v.push(hx(dv.getFloat64(MS + o, true)));
  return v.join(' ');
}
const cases = [];
for (const word of [0, 3, 5, 0x103, 0x105]) {
  for (const lam of [0, 0.25, 1]) cases.push([word, lam, 0]);
  for (const pl of [1, 2, 4, 8, 16, 32]) cases.push([word, 0.25, pl]);
}
let ok = true;
const t0 = Date.now();
for (const [word, lam, pl] of cases) {
  let bad = 0, refused = 0;
  for (const L of lines) {
    const a = ev(A, word, lam, pl, L), b = ev(B, word, lam, pl, L);
    if (a === 'refused') refused++;
    if (a !== b) bad++;
  }
  if (bad || refused) ok = false;
  console.log(`G-K0 f=0,3,5 word ${word} lam ${lam} plants ${pl}: ${lines.length} points, ${bad} differ from HAND-8's fork, ${refused} refused`);
}
let fbad = 0, extra = [];
for (let w = -2; w <= 0x210; w++) {
  A.h5_init(); B.h5_init();
  const a = A.h5_form(w), b = B.h5_form(w);
  if (a !== b) { if ([9, 10, 11, 0x109, 0x10a, 0x10b].includes(w) && a === 1 && b === 0) extra.push(w); else fbad++; }
}
if (fbad || extra.length !== 6) ok = false;
console.log(`h5_form on the words -2 .. 0x210: ${fbad} answer apart from HAND-8's beyond the new words; accepted by the HAND-9 fork alone: ${extra.map((x) => '0x' + x.toString(16)).join(' ')}`);
console.log(`G-K0 f = 0, 3, 5 against HAND-8's fork: ${ok ? 'PASS' : 'FAIL'} (${((Date.now() - t0) / 1000).toFixed(1)} s)`);
process.exit(ok ? 0 : 1);
