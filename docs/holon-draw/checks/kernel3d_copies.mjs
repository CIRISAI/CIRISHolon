// Three kernels side by side: three copies of the 3D walk on the cycled beat, one digest.
//
// usage: node kernel3d_copies.mjs [--plant] [path/to/kernel.wasm]
//   default kernel: engine/kernel/kernel.wasm. Exit 0 when every line holds; otherwise the
//   first failing line is printed and the exit is 1.
//
// Three separate instances of the kernel each run the tier S1P script that
// ./kernel3d.html runs (engine/kernel/SPEC_S1P.md section 5, straight3p, carried to the
// tier's cap): w3_init; w3_cycle(1) (must return 1); w3_set_budget(BUDGET, 262144);
// 13 x w3_frame(1). After every frame it asserts:
//   (a) the three w3_cells_digest values are equal, the three w3_marks_digest values are
//       equal, and the three mark counts are equal;
//   (b) for frames 1 to 12, the cells digest, the marks digest and the mark count equal
//       pins3p.json's straight3p[frame - 1].cells, .marks and .count. pins3p.json is read
//       from engine/kernel/ and its SHA-256 is first compared with the line for it in
//       engine/kernel/pins3p.sha256. The pins stop at frame 12 (the script's 12 frames);
//       frame 13, the cap, is held by (a) alone. The budget the page uses, BUDGET = 19685,
//       is one more than the 19,684 marks of frame 13, so it never cuts a mark and the pinned
//       marks digests (taken at the default budget, 65536) apply unchanged;
//   (c) FNV-1a 64 over the bytes ../kernel.js's marks() returns (MARKS3 at 0x1900000, the
//       count the i32 at offset 160) equals w3_marks_digest: the bytes handed to the drawer
//       are the bytes the kernel digests;
//   (d) every record is a valid mark (refusal() finds none: kind 1 to 12, flags bits 0 and 1
//       only, finite floats), every record but the last is a Box (kind 5, tag 0), and the
//       last is the holon, a Sphere (kind 7, tag 1).
// --plant: copy 2 takes one extra frame before frame 6 (at the others' frame 6 it is at 7).
// The check must then fail.

import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadKernel } from '../kernel.js';

export const S1P_LAYOUT = Object.freeze({ marksPtr: 0x1900000, countPtr: 160 });
export const BUDGET = 19685;
const CAP = 13;

const here = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const plant = args.includes('--plant');
const kernelDir = join(here, '..', '..', '..', 'engine', 'kernel');
const wasmPath = args.find((a) => !a.startsWith('--')) ?? join(kernelDir, 'kernel.wasm');

let lines = 0, records = 0;
function fail(msg) {
  console.log('FAIL ' + msg);
  console.log(`three kernels check: failed after ${lines} lines held`);
  process.exit(1);
}
const ok = (cond, msg) => { if (!cond) fail(msg); lines++; };
const hx = (b) => '0x' + BigInt.asUintN(64, BigInt(b)).toString(16).padStart(16, '0');
// FNV-1a 64 in two 32-bit halves: the prime is 2^40 + 0x1b3, so h * prime is
// h * 0x1b3 plus the low half shifted 40 bits (8 bits into the high half).
function fnv(u8) {
  let hi = 0xcbf29ce4, lo = 0x84222325;
  for (let i = 0; i < u8.length; i++) {
    lo = (lo ^ u8[i]) >>> 0;
    const t = lo * 0x1b3;
    const nlo = t >>> 0;
    hi = (Math.imul(hi, 0x1b3) + Math.floor(t / 4294967296) + (lo << 8)) >>> 0;
    lo = nlo;
  }
  return (BigInt(hi) << 32n) | BigInt(lo);
}

// the pins, and their own pin
const pinsBytes = readFileSync(join(kernelDir, 'pins3p.json'));
const pinLine = readFileSync(join(kernelDir, 'pins3p.sha256'), 'utf8').split('\n').find((l) => l.trim().endsWith('pins3p.json'));
const sha = createHash('sha256').update(pinsBytes).digest('hex');
ok(pinLine && pinLine.startsWith(sha), `pins3p.json sha256 ${sha} is not the one pins3p.sha256 gives (${pinLine})`);
const pins = JSON.parse(pinsBytes.toString('utf8')).straight3p;
ok(pins.length === 12, `pins3p.json straight3p has ${pins.length} frames, want 12`);

const wasm = readFileSync(wasmPath);
const ks = [];
for (let r = 0; r < 3; r++) ks.push(await loadKernel(wasm, S1P_LAYOUT));
ok(ks[0].memory !== ks[1].memory && ks[1].memory !== ks[2].memory, 'the three kernels share a memory');
for (const k of ks) {
  k.exports.w3_init();
  ok(k.exports.w3_cycle(1) === 1, 'w3_cycle(1) after w3_init did not return 1');
  k.exports.w3_set_budget(BUDGET, 262144);
}

for (let f = 1; f <= CAP; f++) {
  const seen = [];
  for (let r = 0; r < 3; r++) {
    const k = ks[r], X = k.exports;
    if (plant && r === 2 && f === 6) {
      X.w3_frame(1);
      console.log('plant: copy 2 took one extra frame before frame 6');
    }
    const ret = X.w3_frame(1);
    const { bytes, count } = k.marks();
    ok(ret === count, `frame ${f} copy ${r}: w3_frame returned ${ret}, mark count ${count}`);
    const cells = hx(X.w3_cells_digest()), marks = hx(X.w3_marks_digest());
    ok(hx(fnv(bytes)) === marks, `(c) frame ${f} copy ${r}: FNV-1a over marks() ${hx(fnv(bytes))}, w3_marks_digest ${marks}`);
    const ref = k.refusal();
    ok(ref === null, `(d) frame ${f} copy ${r}: record ${ref && ref.index} refused: ${ref && ref.why}`);
    for (let i = 0; i < count - 1; i++) {
      const m = k.decode(i);
      ok(m.kind === 5 && m.tag === 0, `(d) frame ${f} copy ${r}: record ${i} kind ${m.kind} tag ${m.tag}, want a Box, untagged`);
    }
    const last = k.decode(count - 1);
    ok(last.kind === 7 && last.tag === 1, `(d) frame ${f} copy ${r}: last record kind ${last.kind} tag ${last.tag}, want the holon Sphere`);
    records += count;
    seen.push({ cells, marks, count });
  }
  for (let r = 1; r < 3; r++) {
    ok(seen[r].cells === seen[0].cells, `(a) frame ${f}: cells digest copy ${r} ${seen[r].cells}, copy 0 ${seen[0].cells}`);
    ok(seen[r].marks === seen[0].marks, `(a) frame ${f}: marks digest copy ${r} ${seen[r].marks}, copy 0 ${seen[0].marks}`);
    ok(seen[r].count === seen[0].count, `(a) frame ${f}: mark count copy ${r} ${seen[r].count}, copy 0 ${seen[0].count}`);
  }
  if (f <= 12) {
    const p = pins[f - 1];
    ok(seen[0].cells === p.cells, `(b) frame ${f}: cells digest ${seen[0].cells}, pinned ${p.cells}`);
    ok(seen[0].marks === p.marks, `(b) frame ${f}: marks digest ${seen[0].marks}, pinned ${p.marks}`);
    ok(seen[0].count === p.count, `(b) frame ${f}: mark count ${seen[0].count}, pinned ${p.count}`);
  }
  if (f === CAP) console.log(`frame ${CAP}: cells digest ${seen[0].cells}, marks digest ${seen[0].marks}, ${seen[0].count} marks, in all three`);
}
console.log(`three kernels check: ${lines} lines held; ${records} records over 3 x ${CAP} frames; frames 1 to 12 equal pins3p.json`);
process.exit(0);
