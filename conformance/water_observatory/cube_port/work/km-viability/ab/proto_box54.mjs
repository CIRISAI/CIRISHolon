// km-viability (b): the free walk's view on the reader tier's largest box, untwisted lowest modes (prototype; binds nothing).
import fs from 'node:fs';
const WT = '/home/user/cirisai/cirisholon/.claude/worktrees/water-cube-relational-kernel';
const bytes = fs.readFileSync(`${WT}/conformance/unify/reader_tier/prototype/kernel_reader_simd.wasm`);
const { instance } = await WebAssembly.instantiate(bytes, {});
const k = instance.exports;
const out = [];
const p = s => { out.push(s); console.log(s); };
function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const H = 0x300000;
function wave(L, m, seed) {
  const g = rng(seed), chi = Array.from({ length: 12 }, () => g() - 0.5);
  const kap = m.map(v => 2 * Math.PI * v / L), ptr = k.rd_field_ptr(0), dv = new DataView(k.memory.buffer);
  const vals = new Float64Array(12 * L ** 3); let i = 0;
  for (let z = 0; z < L; z++) for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) {
    const ph = kap[0] * x + kap[1] * y + kap[2] * z, c = Math.cos(ph), s = Math.sin(ph);
    for (let q = 0; q < 6; q++) { vals[i++] = chi[2 * q] * c - chi[2 * q + 1] * s; vals[i++] = chi[2 * q] * s + chi[2 * q + 1] * c; }
  }
  let ss = 0; for (const v of vals) ss += v * v; const sc = 1 / Math.sqrt(ss);
  for (let j = 0; j < vals.length; j++) dv.setFloat64(ptr + 8 * j, vals[j] * sc, true);
  return Math.hypot(...kap);
}
function d1() { k.rd_defect(1); const dv = new DataView(k.memory.buffer); return Math.sqrt(dv.getFloat64(H + 32, true) / dv.getFloat64(H + 40, true)); }
for (const L of [54, 18]) {
  for (const m of [[1, 0, 0], [1, 1, 0], [1, 1, 1], [2, 1, 0]]) {
    k.rd_init(L, 2, 0, 1, 0, -1 / 3, 0);
    const r = wave(L, m, 31);
    k.rd_sync(); k.rd_hop(15);
    const d = d1();
    p(`side ${L} -> ${L / 3}, free, untwisted mode (${m}), r ${r.toFixed(4)} a site: d after one tier-1 frame ${d.toExponential(4)}; d/r^3 ${(d / r ** 3).toFixed(3)}`);
  }
}
fs.writeFileSync(new URL('./proto_box54.out', import.meta.url), out.join('\n') + '\n');
