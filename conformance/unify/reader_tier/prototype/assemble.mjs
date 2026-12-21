// Assemble the design document from its parts; fill every placeholder from the files as they are.
import { readFileSync, writeFileSync } from 'node:fs';
const W = '/tmp/claude-0/s/139123152730/scratchpad/work/tier-and-stake/';
const OUT = '/tmp/claude-0/s/139123152730/scratchpad/design/tier-and-stake.md';
const rd = (f) => readFileSync(W + f, 'utf8');
const once = (t, a, b, name) => { const n = t.split(a).length - 1; if (n !== 1) throw new Error(name + ': anchor occurs ' + n + ' times'); return t.replace(a, () => b); };
const all = (t, a, b, want, name) => { const n = t.split(a).length - 1; if (n !== want) throw new Error(name + ': anchor occurs ' + n + ' times, wanted ' + want); return t.split(a).join(b); };

// ---- part 0
let p0 = rd('doc/part0.md');
p0 = once(p0, '30,522 s on one thread', '30,583 s on one thread (3.4 s times (22/8)^9)', 'p0 cost');

// ---- part A
let A = rd('doc/partA.md');
A = once(A, 'Prototype: 18,355 bytes, sha256 `{{SHA_WASM}}`.', 'Prototype: 18,362 bytes, sha256 `7d533471be16e6a563337011d69937889fe387995317643620cd26c57e3325d9`.', 'sha');
A = once(A, '{{G5_RATIO}}', '0.0348', 'g5r'); A = once(A, '{{G5_BAR0}}', '6.217e-14', 'g5a'); A = once(A, '{{G5_BARMAX}}', '2.219e-13', 'g5b');
A = once(A, 'Prototype: ratio 0.939 and 0.953 on two runs; reference over kernel 2.05 and 2.38 (86.7 ms against 205.9 ms); the views of the largest stack 4.8 ms; 2,048 marks 6.0 ms.',
  'Prototype: ratio 0.939, 0.953, 0.995 and 0.978 on four runs; reference over kernel 2.05, 2.38, 1.88 and 2.71 (on the last run 113.7 ms against 308.0 ms); the views of the largest stack 5.1 ms; 2,048 marks 7.1 ms.', 'g12');
A = once(A, 'ratio 1.537, 1.626, 1.649, 1.736 on four runs', 'ratio 1.537, 1.594, 1.626, 1.649, 1.736, 1.795 on six runs', 'p12');
A = once(A, '| `detail`, `flags`, `variant` | `j`, `what`, 0 |',
  '| `detail` | `j` |\n| `flags` | `2` when this call writes more than 512 marks, else `0`. The byte is the drawer\'s (`engine/crates/holon-draw/web/draw.js`, the record\'s header): bit 1 asks for its lighter sphere, bit 0 is its pin and stays 0. The kind of weight is not in the record: the host passed it. |\n| `variant` | 0 |', 'flags row');
A = once(A, '8. `lit` is stored at header 16. No field, view or clock changes. `RDHEAP` is scratch. `scale` is not tested: the host passes a finite number.',
  '8. `lit` is stored at header 16. No field, view or clock changes. `RDHEAP` is scratch. `scale` is not tested: the host passes a finite number.\n9. After the call the family\'s buffer stays open at the cap passed (clipped to 2,048). A host adds records of its own, such as the box\'s twelve lines, with the family\'s `rs_put52`, which writes one record and returns 1 while the count is below that cap, and returns 0 and writes nothing at the cap; then one `rs_marks_end()`, which returns the count. A host that wants `B` blocks and twelve lines finds a tier with `lit <= B` and calls `rd_marks(B + 12, j, what, scale)`.', 'rule 9');
A = once(A, 'The records of `rd_marks(64, 0, 0, 0.055)`, `rd_marks(5000, 0, 0, 0.055)`, `rd_marks(2048, 1, 1, 0.1)`,',
  'The records of `rd_marks(64, 0, 0, 0.055)`, `rd_marks(5000, 0, 0, 0.055)`, `rd_marks(512, 0, 0, 0.055)`, `rd_marks(513, 0, 0, 0.055)` (the edge of the lighter sphere: `flags` 0 on all 512, 2 on all 513), `rd_marks(2048, 1, 1, 0.1)`,', 'g8 edge');
A = once(A, 'an empty field writes nothing. Prototype: written and lit 64 of 5832, 2048 of 5832, 216 of 216, 100 of 216, 8 of 8, 3 of 8, 216 of 216, 8 of 8, 0 of 5832; 0 wrong marks, 0 wrong counts; the first seven tags 3001, 3002, 18, 6, 701, 702, 4001.',
  'an empty field writes nothing. (e) A host\'s records (rule 9): on a fresh stack of side 18 with 3 tiers, with the random state of seed 61 and `rd_view()`: `rd_marks(228, 1, 1, 0.1)`, `rd_marks(216, 1, 1, 0.1)`, `rd_marks(220, 1, 1, 0.1)`; with five sites lit (sites 5, 700, 701, 4000, 3000: component 0 at 0.4): `rd_marks(64, 0, 0, 0.055)`, `rd_marks(14, 0, 0, 0.055)`; with the random state again: `rd_marks(2048, 2, 1, 0.1)`. After each, twelve calls `rs_put52(2, -0.5 + 0.01 i, 0.5, -0.5, 0.004, 0, 0, 0.5, 0.5 - 0.02 i, -0.5, 0, 0xffc7b08f, 0, 0, 0, 0)` for `i = 0` to 11 and one `rs_marks_end()`. The marks written are 216, 216, 216, 5, 5, 8 and the records appended 12, 0, 4, 12, 9, 12; `rs_marks_end()` and `rs_mark_count()` return their sum; no byte of the marks written before moves; each appended record is the family\'s 52 bytes for those sixteen values (kind 2, colour bytes `8f b0 c7 ff`, tag 0). Prototype: written and lit 64 of 5832, 2048 of 5832, 512 of 5832, 513 of 5832, 216 of 216, 100 of 216, 8 of 8, 3 of 8, 216 of 216, 8 of 8, 0 of 5832; 0 wrong marks, 0 wrong counts, 0 of the six append cases off; the first seven tags 3001, 3002, 18, 6, 701, 702, 4001.', 'g8 append');
A = all(A, '| G-RD8 | 2,663 wrong marks |', '| G-RD8 | 3,688 wrong marks |', 2, 'p8 counts');
A = once(A, '| G-RD8 | 9 wrong counts |', '| G-RD8 | 11 wrong counts |\n| P-RD8d | M | `(i32.store offset=16 (global.get $RDH) (local.get $lit))` | `(i32.store offset=16 (global.get $RDH) (local.get $lit)) (i32.store (i32.const 20) (local.get $lit))` | G-RD8 (e) | 5 of the six append cases off; every other marks check GREEN |\n| P-RD8e | M | `(i32.gt_u (local.get $n) (i32.const 512))` | `(i32.ge_u (local.get $n) (i32.const 512))` | G-RD8 | 512 wrong marks |', 'p8 rows');
A = once(A, 'Prototype: control all GREEN; 20 of 20 caught.', 'Prototype: control all GREEN; 22 of 22 caught.', 'p count');
A = once(A, 'no setting of the present pulse closes the tier map (above)', 'no choice of the present pulse\'s angle and mix closes the tier map (above)', 'cut word');

// ---- part B
let B = rd('doc/partB.md');
B = once(B, '{{BUILD_SCRIPT}}', rd('build_reader_simd.sh').replace(/\n+$/, ''), 'build script');

// ---- part C
let C = rd('doc/partC.md');
const s1 = rd('stake/TAGGED_RETURN1_STAKE.md'), s2 = rd('stake/TRIPLE_CELL1_STAKE.md');
for (const s of [s1, s2]) if (s.includes('`````')) throw new Error('a stake holds a five-backtick fence');
C = once(C, '{{STAKE1}}', s1.replace(/\n+$/, ''), 'stake1'); C = once(C, '{{STAKE2}}', s2.replace(/\n+$/, ''), 'stake2');

// ---- part D
const D = rd('doc/partD.md');

// ---- appendix R
let R = rd('doc/appR.md');
const fd = readFileSync('/tmp/claude-0/s/139123152730/scratchpad/explore/tier-reader/fdref.mjs', 'utf8').split('\n');
const a = fd.findIndex((l) => l.startsWith('export function shift(')), b = fd.findIndex((l) => l.startsWith('// one hop h (0..14) of the beat'));
if (a < 0 || b < 0 || b <= a) throw new Error('fdref markers');
R = once(R, '{{FDREF}}', fd.slice(a, b).join('\n').replace(/\n+$/, ''), 'fdref');

// ---- appendix P
let P = rd('doc/appP.md');
P = once(P, '{{GATES}}', rd('build/gates_v6.txt').replace(/\n+$/, ''), 'gates'); P = once(P, '{{PLANTS}}', rd('build/plants_v6.txt').replace(/\n+$/, ''), 'plants');

const doc = [p0, A, '\n---\n\n', B, '\n---\n\n', C, '\n---\n\n', D, '\n---\n\n', R, '\n---\n\n', P].join('');
if (doc.includes('{{')) throw new Error('a placeholder is left: ' + doc.slice(doc.indexOf('{{'), doc.indexOf('{{') + 40));
writeFileSync(OUT, doc);
console.log('written', OUT, doc.length, 'characters,', Buffer.byteLength(doc), 'bytes,', doc.split('\n').length, 'lines');
