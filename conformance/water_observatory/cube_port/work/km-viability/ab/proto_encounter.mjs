// km-viability (b): the encounter under the tier map on the reader tier's prototype (binds nothing).
// The uniform state with the explorer's spin-copy vector (mulberry32 seed 31, as 02F_encounter.mjs), and a spread over seeds.
import fs from 'node:fs';
const WT = '/home/user/cirisai/cirisholon/.claude/worktrees/water-cube-relational-kernel';
const bytes = fs.readFileSync(`${WT}/conformance/unify/reader_tier/prototype/kernel_reader_simd.wasm`);
const { instance } = await WebAssembly.instantiate(bytes, {});
const k = instance.exports;
const out = [];
const p = s => { out.push(s); console.log(s); };
function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const H = 0x300000;
function uniform(L, seed) {
  const g = rng(seed), chi = Array.from({ length: 12 }, () => g() - 0.5);
  let n2 = 0; for (const v of chi) n2 += v * v;
  const sc = 1 / Math.sqrt(n2 * L ** 3), ptr = k.rd_field_ptr(0), dv = new DataView(k.memory.buffer);
  for (let s = 0; s < L ** 3; s++) for (let j = 0; j < 12; j++) dv.setFloat64(ptr + 96 * s + 8 * j, chi[j] * sc, true);
}
function d1() { k.rd_defect(1); const dv = new DataView(k.memory.buffer); return Math.sqrt(dv.getFloat64(H + 32, true) / dv.getFloat64(H + 40, true)); }
function run(mask, sched, mix, seed) { k.rd_init(18, 2, mask, sched, Math.PI / 24, -1 / 3, mix); uniform(18, seed); k.rd_sync(); k.rd_hop(15); return d1(); }
for (const [sched, mix] of [[1, 0.25], [0, 0.25], [2, 0.25], [1, 0], [2, 0]]) {
  p(`uniform state, seed 31, both tiers pulsed at theta pi/24, q -1/3, schedule ${sched}, mix ${mix}: d after one tier-1 frame = ${run(3, sched, mix, 31).toExponential(4)}`);
}
const ds = []; for (let s = 1; s <= 40; s++) ds.push(run(3, 1, 0.25, s));
ds.sort((a, b) => a - b);
p(`schedule 1, mix 0.25, 40 spin-copy vectors (seeds 1-40): smallest ${ds[0].toExponential(4)}, median ${ds[20].toExponential(4)}, largest ${ds[39].toExponential(4)}`);
fs.writeFileSync(new URL('./proto_encounter.out', import.meta.url), out.join('\n') + '\n');
