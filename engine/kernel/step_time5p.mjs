// The phases module's read, timed for test P8 of S5p (briefs/PHASES.md B15).
//   node step_time5p.mjs [path/to/kernel_s5p.wasm]
//     seed 11; the pool: 1,024 elements, each e = below(ne), again until it has four nodes. 65,536 records:
//     the pool's element e at below(1024), the place (0.25 + 0.5 frac(), 0.25 + 0.5 frac()) of e, the hint e.
//     bench5p.wat, a module of its own that imports p_vu, reads them: 32 passes not timed, then 32 timed in one
//     call, 2,097,152 reads. Nanoseconds a read: the call's time over its reads. A run of the engine reads from
//     770 elements at most and one of its ticks from 22 (the brief's section 2), so the pool is wider than any
//     scene and its rows stand in the processor's cache as a scene's do.
//     Beside it, and these gate nothing: 65,536 records of the whole sheet (e = below(ne), again until it has
//     four nodes, the generator running on), 32 passes timed after 32 not timed, where nearly every read is
//     of another element's row, fetched from far memory; the pool's records with the hint -1, one pass timed
//     after one not timed; p_tp(300.0, 101325.0) 200 times; p_boot of the sheet on a second instance; p_digest.
// The same hinted reads as crates/holon-kernel-ref/examples/step_time5p.rs times on the referee: gate5p.mjs runs
// the two in turn, each in a process of its own.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { performance } from 'node:perf_hooks';
import { spawnSync } from 'node:child_process';

const here = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const wasmPath = args.find((a) => !a.startsWith('--') && a.endsWith('.wasm')) ?? join(here, 'kernel_s5p.wasm');
const hex = (v) => '0x' + BigInt.asUintN(64, v).toString(16).padStart(16, '0');
const SHEET = new Uint8Array(readFileSync(join(here, 'sheet5.bin')));
const sd = new DataView(SHEET.buffer, SHEET.byteOffset, SHEET.length);
const nn = sd.getUint32(8, true), ne = sd.getUint32(12, true), E0 = 16 + (32 * nn);
const node = (e, j) => sd.getInt32(E0 + (36 * e) + (4 * j), true);
const V = (n) => sd.getFloat64(16 + (32 * n), true), U = (n) => sd.getFloat64(24 + (32 * n), true);
// the repository's generator (B12)
let x = 11n;
const step = () => { x = BigInt.asUintN(64, (x * 6364136223846793005n) + 1442695040888963407n); };
const frac = () => { step(); return Number(x >> 11n) * (2 ** -53); };
const below = (n) => { step(); return Number((x >> 33n) % BigInt(n)); };

const kernel = new WebAssembly.Module(readFileSync(wasmPath));
const boot = () => {
  const X = new WebAssembly.Instance(kernel, {}).exports;
  new Uint8Array(X.memory.buffer).set(SHEET, X.p_base());
  const t0 = performance.now();
  const r = X.p_boot(SHEET.length);
  const ms = performance.now() - t0;
  if (r !== ne) throw new Error(`p_boot returns ${r} (p_why ${X.p_why()})`);
  return { X, ms };
};
boot();
const { X, ms: bootMs } = boot();
const asm = spawnSync('wasm-tools', ['parse', join(here, 'bench5p.wat')], { maxBuffer: 1 << 20 });
if (asm.error || asm.status !== 0) throw new Error(`wasm-tools parse bench5p.wat: ${asm.error ? asm.error.message : asm.stderr}`);
const B = new WebAssembly.Instance(new WebAssembly.Module(asm.stdout), { k: { p_vu: X.p_vu } }).exports;
const N = 65536, PASSES = 32, POOL = 1024, bd = new DataView(B.memory.buffer);
const four = () => { let e = below(ne); while (node(e, 3) < 0) e = below(ne); return e; };
const place = (e) => {
  const s = 0.25 + (0.5 * frac()), t = 0.25 + (0.5 * frac());
  const a = node(e, 0), b = node(e, 1), c = node(e, 2), d = node(e, 3);
  const w0 = (1 - s) * (1 - t), w1 = s * (1 - t), w2 = s * t, w3 = (1 - s) * t;
  return [(w0 * V(a)) + (w1 * V(b)) + (w2 * V(c)) + (w3 * V(d)), (w0 * U(a)) + (w1 * U(b)) + (w2 * U(c)) + (w3 * U(d)), e];
};
const lay = (recs, hinted) => recs.forEach(([v, u, e], i) => { bd.setFloat64(24 * i, v, true); bd.setFloat64((24 * i) + 8, u, true); bd.setInt32((24 * i) + 16, hinted ? e : -1, true); });
const pool = [];
for (let i = 0; i < POOL; i++) pool.push(four());
const ofPool = [], ofSheet = [];
for (let i = 0; i < N; i++) ofPool.push(place(pool[below(POOL)]));
for (let i = 0; i < N; i++) ofSheet.push(place(four()));
const reads = N * PASSES;
const timed = (what) => {
  if (B.run(reads) !== reads) throw new Error(`${what}: a hinted read is off the sheet`);
  const t0 = performance.now();
  const answered = B.run(reads);
  const ns = ((performance.now() - t0) * 1e6) / reads;
  if (answered !== reads) throw new Error(`${what}: a hinted read is off the sheet`);
  return ns;
};
lay(ofPool, true);
const readNs = timed('the pool');
const hinted = X.p_count(0);
lay(ofSheet, true);
const sheetNs = timed('the whole sheet');
const hintedSheet = X.p_count(0) - hinted;
// beside them: no hint
lay(ofPool, false);
if (B.run(N) !== N) throw new Error('a searched read is off the sheet');
let t0 = performance.now();
B.run(N);
const searchNs = ((performance.now() - t0) * 1e6) / N;
t0 = performance.now();
for (let i = 0; i < 200; i++) X.p_tp(300.0, 101325.0);
const tpUs = ((performance.now() - t0) * 1e3) / 200;
X.p_digest();
t0 = performance.now();
const digest = X.p_digest();
const digestMs = performance.now() - t0;
console.log(`${reads} reads by volume and energy with their hints timed after ${reads} not timed, ${N} records of a pool of ${POOL} elements (${new Set(pool).size} distinct), seed 11; ${hinted} answered by the hint`);
console.log(`the same count on ${N} records of the whole sheet (${new Set(ofSheet.map((r) => r[2])).size} elements); ${hintedSheet} answered by the hint`);
console.log(`digest=${hex(digest)}`);
console.log(`read_ns=${readNs.toFixed(3)}`);
console.log(`sheet_ns=${sheetNs.toFixed(3)}`);
console.log(`search_ns=${searchNs.toFixed(1)}`);
console.log(`tp_us=${tpUs.toFixed(3)}`);
console.log(`boot_ms=${bootMs.toFixed(3)}`);
console.log(`digest_ms=${digestMs.toFixed(3)}`);
