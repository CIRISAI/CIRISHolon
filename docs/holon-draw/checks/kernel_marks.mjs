// The kernel's marks through ../kernel.js, against the kernel's own digest and its pins.
//
// usage: node kernel_marks.mjs [--plant] [path/to/kernel.wasm]
//   default kernel: engine/kernel/kernel.wasm. Exit 0 when every line holds; otherwise the
//   first failing line is printed and the exit is 1.
//
// It runs the scripts straight and zoom of engine/kernel/SPEC.md section 10 for both coins
// (a = 1.0, a photon, and a = 0.9) and after every frame asserts:
//   (a) the kernel's digest() is the pinned digest. The end of each script is pinned here:
//       the four values are copied from engine/kernel/pins.json (written by
//       engine/crates/holon-kernel-ref/examples/pin.rs; its SHA-256 bf71fa38... is pinned in
//       engine/kernel/pins.sha256). When pins.json is present (it is written by pin.rs and not
//       committed) every frame's digest is compared with it as well, and every zoom step's
//       mark bytes.
//   (b) FNV-1a, 64-bit, over exactly the bytes marks() returns, continued over the ledger
//       [0x10000, 0x10000 + ledger_count * 32) with ledger_count the i32 at offset 60, equals
//       digest(). That is SPEC section 7's digest with the marks taken from kernel.js and the
//       ledger from the memory. In straight the ledger is empty (ledger_count = 0), so there
//       FNV-1a over the marks bytes alone equals digest(), and at frame 300 it equals the
//       pinned value directly.
//   (c) decode(i) of every record has a kind from 1 to 12 and finite numbers in pos, size, aux
//       and angle, refusal() finds none, and the last record is the holon (kind 4, tag 1).
// --plant flips one byte (the kind byte of record 0, xor 0x80) in the kernel's memory after
// frame 300 of straight at a = 0.9, before the reads. The check must then fail.

import { readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadKernel, S0_LAYOUT, RECORD_BYTES } from '../kernel.js';

const here = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const plant = args.includes('--plant');
const kernelDir = join(here, '..', '..', '..', 'engine', 'kernel');
const wasmPath = args.find((a) => !a.startsWith('--')) ?? join(kernelDir, 'kernel.wasm');
const pinsPath = join(kernelDir, 'pins.json');
const pins = existsSync(pinsPath) ? JSON.parse(readFileSync(pinsPath, 'utf8')) : null;

// pins.json: straight[coin].frames[299].digest and zoom[coin].steps[201].digest
const PINNED = {
  '1.0': { straight300: 0xfce021f9525ae63cn, zoomEnd: 0xc1d59104aac9539en },
  '0.9': { straight300: 0x979ecea16f0ccd9dn, zoomEnd: 0x291325dea087d0afn },
};
const LEDGER = 0x10000, LEDGER_COUNT_AT = 60, LEDGER_ROW = 32;

const hx = (b) => '0x' + BigInt.asUintN(64, b).toString(16).padStart(16, '0');
const MASK = (1n << 64n) - 1n;
function fnv(h, u8) {
  for (let i = 0; i < u8.length; i++) h = ((h ^ BigInt(u8[i])) * 0x100000001b3n) & MASK;
  return h;
}
const toHex = (u8) => Buffer.from(u8.buffer, u8.byteOffset, u8.byteLength).toString('hex');

const k = await loadKernel(readFileSync(wasmPath), S0_LAYOUT);
const X = k.exports;
let lines = 0, records = 0;
function fail(msg) {
  console.log('FAIL ' + msg);
  console.log(`kernel marks check: failed after ${lines} lines held`);
  process.exit(1);
}
const ok = (cond, msg) => { if (!cond) fail(msg); lines++; };

function read(where, pinnedDigest, pinnedMarksHex) {
  const dg = BigInt.asUintN(64, X.digest());
  if (pinnedDigest !== undefined) ok(dg === pinnedDigest, `(a) ${where}: digest() ${hx(dg)}, pinned ${hx(pinnedDigest)}`);
  const { bytes, count } = k.marks();
  ok(bytes.length === count * RECORD_BYTES && count >= 1, `${where}: marks() gave ${bytes.length} bytes for ${count} records`);
  if (pinnedMarksHex !== undefined) ok(toHex(bytes) === pinnedMarksHex, `(a) ${where}: mark bytes differ from pins.json`);
  const lc = new DataView(k.memory.buffer).getInt32(LEDGER_COUNT_AT, true);
  const hm = fnv(0xcbf29ce484222325n, bytes);
  const h = fnv(hm, new Uint8Array(k.memory.buffer, LEDGER, lc * LEDGER_ROW));
  ok(h === dg, `(b) ${where}: FNV-1a over marks() then the ledger (${lc} rows) ${hx(h)}, digest() ${hx(dg)}`);
  if (lc === 0 && pinnedDigest !== undefined) ok(hm === pinnedDigest, `(b) ${where}: FNV-1a over marks() alone ${hx(hm)}, pinned ${hx(pinnedDigest)}`);
  for (let i = 0; i < count; i++) {
    const r = k.decode(i);
    ok(r.kind >= 1 && r.kind <= 12, `(c) ${where}: record ${i} kind ${r.kind}`);
    const nums = [...r.pos, ...r.size, ...r.aux, r.angle];
    ok(nums.every(Number.isFinite), `(c) ${where}: record ${i} holds a number that is not finite`);
  }
  const ref = k.refusal();
  ok(ref === null, `(c) ${where}: refusal() says record ${ref && ref.index}: ${ref && ref.why}`);
  const last = k.decode(count - 1);
  ok(last.kind === 4 && last.tag === 1, `(c) ${where}: last record kind ${last.kind} tag ${last.tag}, want the holon (4, 1)`);
  records += count;
}

for (const coin of ['1.0', '0.9']) {
  const a = Number(coin);
  X.init(a);
  for (let f = 1; f <= 300; f++) {
    X.frame(1);
    if (plant && coin === '0.9' && f === 300) {
      new Uint8Array(k.memory.buffer)[S0_LAYOUT.marksPtr + 48] ^= 0x80;
      console.log('plant: flipped the kind byte of record 0 after straight a=0.9 frame 300');
    }
    const want = f === 300 ? PINNED[coin].straight300 : pins ? BigInt('0x' + pins.straight[coin].frames[f - 1].digest) : undefined;
    read(`straight a=${coin} frame ${f}`, want);
  }
  X.init(a);
  const script = [];
  for (let i = 0; i < 100; i++) script.push({ n: 1 });
  script.push({ view: [2, 300], n: 50 }, { view: [8, 75], n: 50 });
  for (let i = 0; i < 100; i++) script.push(i === 0 ? { view: [1, 601], n: 1 } : { n: 1 });
  for (let s = 0; s < script.length; s++) {
    const st = script[s];
    if (st.view) X.set_view(st.view[0], st.view[1]);
    X.frame(st.n);
    const p = pins ? pins.zoom[coin].steps[s] : null;
    const want = s === script.length - 1 ? PINNED[coin].zoomEnd : p ? BigInt('0x' + p.digest) : undefined;
    read(`zoom a=${coin} step ${s + 1}`, want, p ? p.marks : undefined);
  }
}
console.log(`kernel marks check: ${lines} lines held; ${records} records over 1004 frames; pins.json ${pins ? 'read (every frame compared)' : 'absent (the four end digests compared)'}`);
process.exit(0);
