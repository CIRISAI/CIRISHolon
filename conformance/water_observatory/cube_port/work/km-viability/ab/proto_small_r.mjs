// The free walk's price at the wave numbers of the 1 km wave at tiers 72, 73, 74 (r a site of the tier below),
// below the pins' r 0.0125: side 18 -> 6, (0.36,0.48,0.8), twisted plane wave, synced at hop 0. Prototype; binds nothing.
import fs from 'node:fs';
const WT = '/home/user/cirisai/cirisholon/.claude/worktrees/water-cube-relational-kernel';
const bytes = fs.readFileSync(`${WT}/conformance/unify/reader_tier/prototype/kernel_reader_simd.wasm`);
const { instance } = await WebAssembly.instantiate(bytes, {});
const k = instance.exports;
const mem = () => new DataView(k.memory.buffer);
const out = []; const p = s => { out.push(s); console.log(s); };
function mulberry(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function planeWave(L, kap, seed) {
  const g = mulberry(seed); const chi = Array.from({ length: 12 }, () => g() - 0.5);
  const ptr = k.rd_field_ptr(0), dv = mem(); const vals = new Float64Array(12 * L * L * L); let i = 0;
  for (let z = 0; z < L; z++) for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) {
    const ph = kap[0] * x + kap[1] * y + kap[2] * z, c = Math.cos(ph), s = Math.sin(ph);
    for (let q = 0; q < 6; q++) { vals[i++] = chi[2 * q] * c - chi[2 * q + 1] * s; vals[i++] = chi[2 * q] * s + chi[2 * q + 1] * c; }
  }
  let ss = 0; for (const v of vals) ss += v * v; const sc = 1 / Math.sqrt(ss);
  for (let j = 0; j < vals.length; j++) dv.setFloat64(ptr + 8 * j, vals[j] * sc, true);
}
const H = 0x300000;
const defect = j => { k.rd_defect(j); const dv = mem(); const r0 = dv.getFloat64(H + 32, true), r1 = dv.getFloat64(H + 40, true); return Math.sqrt(r0 / r1); };
const dir = [0.36, 0.48, 0.8];
for (const [label, r] of [['tier 72, 1 km wave', 4.233e-4], ['tier 73, 1 km wave', 1.270e-3], ['tier 74, 1 km wave', 3.809e-3], ['pin', 0.0125]]) {
  const kap = dir.map(d => d * r); const line = [];
  for (const n of [1, 81]) {
    k.rd_init(18, 2, 0, 1, Math.PI / 24, -1 / 3, 0.25);
    k.fd_set_twist(18 * kap[0], 18 * kap[1], 18 * kap[2]);
    planeWave(18, kap, 500); k.rd_sync(); k.rd_hop(15 * n);
    const d = defect(1);
    line.push(`${n} tier frame${n > 1 ? 's' : ''}: d ${d.toExponential(4)}, d/r^3 ${(d / r ** 3).toFixed(3)}${n > 1 ? `, a frame ${(d / r ** 3 / n).toFixed(3)}` : ''}`);
  }
  p(`${label}, r ${r}: ` + line.join(' | '));
}
fs.writeFileSync(new URL('./proto_small_r.out', import.meta.url), out.join('\n') + '\n');
