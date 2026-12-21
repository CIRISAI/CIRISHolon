// The free walk's price over many tier frames at the 1 km wave numbers: one sync, then rd_defect(1) after
// 1, 3, ..., 2187 tier frames (rd_defect moves nothing: G-RD9). Side 18 -> 6, (0.36,0.48,0.8), twisted plane wave, hop 0.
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
const S = 0.36**2*0.48**2 + 0.48**2*0.8**2 + 0.36**2*0.8**2;
p(`S ${S.toFixed(5)}, 32 S ${(32*S).toFixed(4)}`);
for (const [label, r] of [['tier 72, 1 km', 4.233e-4], ['tier 73, 1 km', 1.270e-3], ['tier 74, 1 km', 3.809e-3], ['pin', 0.0125]]) {
  const kap = dir.map(d => d * r);
  k.rd_init(18, 2, 0, 1, Math.PI / 24, -1 / 3, 0.25);
  k.fd_set_twist(18 * kap[0], 18 * kap[1], 18 * kap[2]);
  planeWave(18, kap, 500); k.rd_sync();
  let done = 0; const line = []; let prev = null;
  for (const n of [1, 3, 9, 27, 81, 243, 729, 2187]) {
    k.rd_hop(15 * (n - done)); done = n;
    const d = defect(1);
    const slope = prev ? (d - prev.d) / (n - prev.n) / r ** 3 : NaN;
    line.push(`N ${n}: d/r^3 ${(d / r ** 3).toFixed(2)}${prev ? ` (slope ${slope.toFixed(3)})` : ''}`);
    prev = { n, d };
  }
  p(`${label}, r ${r}, 6rN at 2187 = ${(6 * r * 2187).toFixed(3)} rad: ` + line.join('; '));
}
fs.writeFileSync(new URL('./proto_accum.out', import.meta.url), out.join('\n') + '\n');
