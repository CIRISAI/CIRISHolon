// A host appends records to the tier's marks through the family's rs_put52. Scratch check.
import { readFileSync } from 'node:fs';
const wasm = process.argv[2];
const { instance } = await WebAssembly.instantiate(readFileSync(wasm), {});
const k = instance.exports;
const mem = () => new Uint8Array(k.memory.buffer);
const dv = () => new DataView(k.memory.buffer);
const MARKS = k.rs_marks_ptr();
let bad = 0;
const line = (i) => [2, -0.5 + 0.01 * i, 0.5, -0.5, 0.004, 0, 0, 0.5, 0.5 - 0.02 * i, -0.5, 0, 0xffc7b08f | 0, 0, 0, 0, 0];
function checkLine(off, i) {
  const d = dv(); let b = 0;
  const f = (x) => Math.fround(x);
  const want = [f(-0.5 + 0.01 * i), f(0.5), f(-0.5), f(0.004), 0, 0, f(0.5), f(0.5 - 0.02 * i), f(-0.5), 0];
  for (let q = 0; q < 10; q++) if (d.getFloat32(off + 4 * q, true) !== want[q]) b++;
  if (d.getUint32(off + 40, true) !== 0xffc7b08f) b++;
  if (d.getInt32(off + 44, true) !== 0) b++;
  if (d.getUint8(off + 48) !== 2 || d.getUint8(off + 49) !== 0 || d.getUint8(off + 50) !== 0 || d.getUint8(off + 51) !== 0) b++;
  return b;
}
function run(name, fill, cap, j, what, scale, expectWritten, expectAppended) {
  if (k.rd_init(18, 3, 0, 1, 0, -1 / 3, 0) !== 0) throw new Error('init');
  const f = new Float64Array(k.memory.buffer, k.rd_field_ptr(0), 12 * 5832);
  fill(f);
  k.rd_view();
  const n = k.rd_marks(cap, j, what, scale);
  const before = mem().slice(MARKS, MARKS + 52 * n);
  let ok = 0;
  for (let i = 0; i < 12; i++) ok += k.rs_put52(...line(i));
  const total = k.rs_marks_end();
  const count = k.rs_mark_count();
  let moved = 0; const after = mem();
  for (let i = 0; i < 52 * n; i++) if (after[MARKS + i] !== before[i]) moved++;
  let wrong = 0;
  for (let i = 0; i < ok; i++) wrong += checkLine(MARKS + 52 * (n + i), i);
  const good = n === expectWritten && ok === expectAppended && total === n + ok && count === n + ok && moved === 0 && wrong === 0;
  if (!good) bad++;
  console.log(`${name}: written ${n}, appended ${ok} of 12, count ${count}, end ${total}, earlier bytes moved ${moved}, wrong line fields ${wrong}: ${good ? 'as stated' : 'NOT as stated'}`);
}
let seed = 77; const g = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const random = (f) => { let s = 0; for (let i = 0; i < f.length; i++) { f[i] = g() - 0.5; s += f[i] * f[i]; } const r = 1 / Math.sqrt(s); for (let i = 0; i < f.length; i++) f[i] *= r; };
const five = (f) => { for (const s of [5, 700, 701, 4000, 3000]) f[12 * s] = 0.4; };
run('tier 1 view, cap 228, random state (216 lit)', random, 228, 1, 1, 0.1, 216, 12);
run('tier 1 view, cap 216, random state (no room)', random, 216, 1, 1, 0.1, 216, 0);
run('tier 1 view, cap 220, random state (room for 4)', random, 220, 1, 1, 0.1, 216, 4);
run('tier 0 field, cap 64, five sites lit (a tail of 1)', five, 64, 0, 0, 0.055, 5, 12);
run('tier 0 field, cap 14, five sites lit (room for 9)', five, 14, 0, 0, 0.055, 5, 9);
run('tier 2 view, cap 2048, random state (8 lit)', random, 2048, 2, 1, 0.1, 8, 12);
console.log(bad === 0 ? 'APPEND: every case as stated' : `APPEND: ${bad} case(s) not as stated`);
process.exit(bad === 0 ? 0 : 1);
