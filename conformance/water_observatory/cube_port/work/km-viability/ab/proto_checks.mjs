// km-viability (a), (b): checks on the reader tier's prototype kernel (binds nothing; SPEC_READER.md:3).
// Reads the wasm bytes from the worktree; writes nothing there.
import fs from 'node:fs';
const WT = '/home/user/cirisai/cirisholon/.claude/worktrees/water-cube-relational-kernel';
const bytes = fs.readFileSync(`${WT}/conformance/unify/reader_tier/prototype/kernel_reader_simd.wasm`);
const { instance } = await WebAssembly.instantiate(bytes, {});
const k = instance.exports;
const mem = () => new DataView(k.memory.buffer);
const out = [];
const p = s => { out.push(s); console.log(s); };

// mulberry32 as SPEC_READER section 8 states it
function mulberry(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function planeWave(L, kap, seed) {
  const g = mulberry(seed);
  const chi = Array.from({ length: 12 }, () => g() - 0.5);
  const ptr = k.rd_field_ptr(0), dv = mem();
  const vals = new Float64Array(12 * L * L * L);
  let i = 0;
  for (let z = 0; z < L; z++) for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) {
    const ph = kap[0] * x + kap[1] * y + kap[2] * z, c = Math.cos(ph), s = Math.sin(ph);
    for (let q = 0; q < 6; q++) {
      vals[i++] = chi[2 * q] * c - chi[2 * q + 1] * s;
      vals[i++] = chi[2 * q] * s + chi[2 * q + 1] * c;
    }
  }
  let ss = 0; for (const v of vals) ss += v * v;
  const sc = 1 / Math.sqrt(ss);
  for (let j = 0; j < vals.length; j++) dv.setFloat64(ptr + 8 * j, vals[j] * sc, true);
}
function uniform(L, seed) {
  const g = mulberry(seed);
  const chi = Array.from({ length: 12 }, () => g() - 0.5);
  let n2 = 0; for (const v of chi) n2 += v * v;
  const sc = 1 / Math.sqrt(n2 * L * L * L);
  const ptr = k.rd_field_ptr(0), dv = mem();
  for (let s = 0; s < L * L * L; s++) for (let j = 0; j < 12; j++) dv.setFloat64(ptr + 96 * s + 8 * j, chi[j] * sc, true);
}
const H = 0x300000;
const res = () => { const dv = mem(); return [32, 40, 48, 56].map(o => dv.getFloat64(H + o, true)); };
const defect = j => { k.rd_defect(j); const [r0, r1] = res(); return Math.sqrt(r0 / r1); };

// 1. The range: the tier index and the side.
p('1. rd_init codes: side 54 tiers 4 -> ' + k.rd_init(54, 4, 0, 1, 0, -1 / 3, 0) +
  '; side 56 -> ' + k.rd_init(56, 1, 0, 1, 0, -1 / 3, 0) +
  '; side 1000 -> ' + k.rd_init(1000, 1, 0, 1, 0, -1 / 3, 0) +
  '; side 54 tiers 5 -> ' + k.rd_init(54, 5, 0, 1, 0, -1 / 3, 0) +
  '; side 54 tiers 73 -> ' + k.rd_init(54, 73, 0, 1, 0, -1 / 3, 0));
k.rd_init(54, 4, 0, 1, 0, -1 / 3, 0);
p(`   after rd_init(54, 4): rd_field_ptr(3) = ${k.rd_field_ptr(3)} (nonzero), rd_field_ptr(4) = ${k.rd_field_ptr(4)}, rd_defect(4) = ${k.rd_defect(4)}, memory ${k.memory.buffer.byteLength} bytes`);
{
  const dv = mem();
  const rows = [0, 1, 2, 3].map(j => `tier ${j}: side ${dv.getInt32(H + 64 + 48 * j, true)} period ${dv.getInt32(H + 64 + 48 * j + 12, true)} volume ${dv.getInt32(H + 64 + 48 * j + 40, true)}`);
  p('   ' + rows.join('; '));
}

// 2. The free walk's price at one tier frame and over many: twisted plane wave, side 18 -> 6, synced at hop 0.
const dir = [0.36, 0.48, 0.8];
for (const r of [0.0125, 0.025]) {
  const kap = dir.map(d => d * r);
  const line = [];
  for (const nFrames of [1, 3, 9, 27, 81]) {
    k.rd_init(18, 2, 0, 1, Math.PI / 24, -1 / 3, 0.25);
    k.fd_set_twist(18 * kap[0], 18 * kap[1], 18 * kap[2]);
    planeWave(18, kap, 500);
    k.rd_sync();
    k.rd_hop(15 * nFrames);
    const d = defect(1);
    line.push(`${nFrames} tier frames: d ${d.toExponential(4)} d/r^3 ${(d / r ** 3).toFixed(3)} per frame ${(d / r ** 3 / nFrames).toFixed(3)}`);
  }
  p(`2. free walk, (0.36,0.48,0.8), r ${r}: ` + line.join(' | '));
}

// 3. The encounter on: uniform state, both tiers pulsed at the same angle (the module has one ROT), schedule 1.
for (const [mask, sched] of [[3, 1], [3, 0], [3, 2], [1, 1]]) {
  k.rd_init(18, 2, mask, sched, Math.PI / 24, -1 / 3, 0.25);
  uniform(18, 77);
  k.rd_sync();
  k.rd_hop(15);
  p(`3. encounter on, uniform state, mask ${mask}, schedule ${sched}, theta pi/24, q -1/3, mix 0.25, one tier-1 frame: d = ${defect(1).toExponential(4)}`);
}
// the same, free (mask 0): the uniform state closes
k.rd_init(18, 2, 0, 1, Math.PI / 24, -1 / 3, 0.25); uniform(18, 77); k.rd_sync(); k.rd_hop(15);
p(`3. free walk (mask 0), uniform state, one tier-1 frame: d = ${defect(1).toExponential(4)}`);

// 4. The hop's cost on this machine (load stated), side 54 four tiers, pulses on tier 0, best of 5.
function best(fn, n = 5) { let b = Infinity; for (let i = 0; i < n; i++) { const t = process.hrtime.bigint(); fn(); b = Math.min(b, Number(process.hrtime.bigint() - t) / 1e6); } return b; }
k.rd_init(54, 4, 1, 1, Math.PI / 24, -1 / 3, 0.25);
uniform(54, 6); k.rd_sync();
const t15 = best(() => k.rd_hop(15));
k.rd_init(54, 1, 0, 1, 0, -1 / 3, 0); uniform(54, 6);
const t15free = best(() => k.rd_hop(15));
const sh = 54 ** 3 * 15 + 18 ** 3 * 5 + 6 ** 3;
p(`4. side 54: 15 hops, four tiers, pulses on tier 0: ${t15.toFixed(1)} ms (${(sh / t15 * 1e3).toExponential(3)} site-hops/s); one tier, free: ${t15free.toFixed(1)} ms (${(54 ** 3 * 15 / t15free * 1e3).toExponential(3)} site-hops/s); load ${fs.readFileSync('/proc/loadavg', 'utf8').trim()}`);
fs.writeFileSync(new URL('./proto_checks.out', import.meta.url), out.join('\n') + '\n');
