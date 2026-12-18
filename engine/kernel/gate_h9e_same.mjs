// SPEC_HAND9_MASS section 4, G-K0 at f = 0, 3, 5 on the electron side: the HAND-9 fork equals a HAND-8 fork in every bit
// on the same inputs (HAND-8's own pin inputs, pins_h8e.json: 1,000 loop points and 263 points): the mass functions
// (h5e_mass, h5e_mass1, h5e_mass2), h5e_sigma and h5e_point, for the given words at lam 0, 0.25, 1 with no plant and, for
// the word 0, at lam 0.25 with each plant bit 1 .. 128; and h5e_form on every word from -2 to 0x210, the same answer
// except 9, 10, 11 and their 0x100 words, which the HAND-9 fork alone accepts. The record ran F3 on kernel_h8e2.wasm
// (2e0149ed) and F5 on kernel_h8e.wasm (46db2f11).
// usage: node gate_h9e_same.mjs <kernel_h9e.wasm> <HAND-8 kernel.wasm> [--words 0,3,5,0x103,0x105] [--pins pins_h8e.json]
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const opt = (k) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : null; };
const [wa, wb] = args.filter((a) => a.endsWith('.wasm'));
const words = (opt('--words') ?? '0,3,5,0x103,0x105').split(',').map((x) => Number(x));
const pins = JSON.parse(readFileSync(opt('--pins') ?? join(here, 'pins_h8e.json'), 'utf8'));

const bb = new BigUint64Array(1);
const ff = new Float64Array(bb.buffer);
const F = (s) => { bb[0] = BigInt(s); return ff[0]; };
const hex = (x) => { ff[0] = x; return '0x' + bb[0].toString(16).padStart(16, '0'); };
async function load(p) {
  const X = (await WebAssembly.instantiate(new WebAssembly.Module(readFileSync(p)), {})).exports;
  X.l2_init();
  X.l2_world(0, 0, 0);
  X.l2_level(1);
  X.h5e_init();
  return X;
}
const A = await load(wa), B = await load(wb);
const EOUT = 0x1F50100, ESIG = 0x1F50300;
const rd = (X, a) => hex(new DataView(X.memory.buffer).getFloat64(a, true));

const uniq = (rows, key) => { const m = new Map(); for (const r of rows) { const k = key(r); if (!m.has(k)) m.set(k, r); } return [...m.values()]; };
const sp = uniq(pins.mass, (r) => r.slice(2, 9).join(','));
const pts = uniq(pins.point, (r) => r.slice(2, 5).join(','));

function massRow(X, r) {
  const [p0, p1, p2, l0, l1, l2] = r.slice(3, 9).map(F);
  const k = [p0 - l0, p1 - l1, p2 - l2];
  const v = [X.h5e_mass(p0, p1, p2), X.h5e_mass(k[0], k[1], k[2])];
  for (let a = 0; a < 3; a++) v.push(X.h5e_mass1(a, l0, l1, l2, k[0], k[1], k[2]));
  for (let a = 0; a < 3; a++) v.push(X.h5e_mass1(a, -l0, -l1, -l2, p0, p1, p2));
  for (let a = 0; a < 3; a++) v.push(X.h5e_mass2(a, l0, l1, l2, p0, p1, p2));
  return v.map(hex).join(' ');
}
function sigmaRow(X, r) {
  const [z, p0, p1, p2, l0, l1, l2] = r.slice(2, 9).map(F);
  const rc = X.h5e_sigma(z, p0, p1, p2, l0, l1, l2);
  return rc + ' ' + Array.from({ length: 40 }, (_, k) => rd(X, ESIG + 8 * k)).join(' ');
}
function pointRow(X, r) {
  const rc = X.h5e_point(F(r[2]), F(r[3]), F(r[4]));
  return rc + ' ' + Array.from({ length: 14 }, (_, k) => rd(X, EOUT + 8 * k)).join(' ');
}

const cases = [];
for (const w of words) for (const lam of [0, 0.25, 1]) cases.push([w, lam, 0]);
if (words.includes(0)) for (const pl of [1, 2, 4, 8, 16, 32, 64, 128]) cases.push([0, 0.25, pl]);
let ok = true;
const t0 = Date.now();
for (const [w, lam, pl] of cases) {
  const res = [];
  for (const [name, rows, fn] of [['mass', sp, massRow], ['sigma', sp, sigmaRow], ['point', pts, pointRow]]) {
    let bad = 0, refused = 0;
    for (const r of rows) {
      let a = null, b = null;
      if (A.h5e_form(w) === 1 && A.h5e_set(lam, pl) === 1) a = fn(A, r); else refused++;
      if (B.h5e_form(w) === 1 && B.h5e_set(lam, pl) === 1) b = fn(B, r);
      if (a === null || a !== b) bad++;
    }
    if (bad || refused) ok = false;
    res.push(`${name} ${rows.length} calls ${bad} differ${refused ? `, ${refused} refused` : ''}`);
  }
  console.log(`G-K0 f=0,3,5 word 0x${w.toString(16)} lam ${lam} plants ${pl}: ${res.join('; ')}`);
}
let fbad = 0;
const extra = [];
for (let w = -2; w <= 0x210; w++) {
  A.h5e_init(); B.h5e_init();
  const a = A.h5e_form(w), b = B.h5e_form(w);
  if (a !== b) { if ([9, 10, 11, 0x109, 0x10a, 0x10b].includes(w) && a === 1 && b === 0) extra.push(w); else fbad++; }
}
if (fbad || extra.length !== 6) ok = false;
console.log(`h5e_form on the words -2 .. 0x210: ${fbad} answer apart from ${wb.split('/').pop()} beyond the new words; accepted by the HAND-9 fork alone: ${extra.map((x) => '0x' + x.toString(16)).join(' ')}`);
console.log(`G-K0 f = 0, 3, 5: ${wa.split('/').pop()} against ${wb.split('/').pop()}, words ${words.map((x) => '0x' + x.toString(16)).join(' ')}: ${ok ? 'PASS' : 'FAIL'} (${((Date.now() - t0) / 1000).toFixed(1)} s)`);
process.exit(ok ? 0 : 1);
