// t_read.mjs: the reader as two branch fields on the prototype tier, against the read-walk explorer's
// field_reader.mjs (REPORT.md section 0: record 0.885684 + 0.045337 i; <x^2>,<y^2>,<z^2> = 1.280761 2.088295 1.253129).
import { readFileSync } from 'node:fs';
const W = '/tmp/claude-0/s/139123152730/scratchpad/work/tier-and-stake';
const bytes = readFileSync(`${W}/kernel_reader_simd.wasm`);
const L = 28, V = L ** 3, mid = 14, theta = Math.PI / 60;
const make = async () => (await WebAssembly.instantiate(bytes, {})).instance.exports;
const fld = (e) => new Float64Array(e.memory.buffer, e.rd_field_ptr(0), 12 * V);
const site = (x, y, z) => x + L * (y + L * z);
async function branch(spin, eps, order = 0) {
  const e = await make();
  if (e.rd_init(L, 1, 0, 1, 0, -1 / 3, 0)) throw new Error('rd_init');
  fld(e)[12 * site(mid, mid, mid) + 6 * spin] = 1;
  for (let h = 0; h < 15; h++) { if (order) e.rd_read(0, 1, 1, 1, eps * theta); e.rd_hop(1); if (!order) e.rd_read(0, 1, 1, 1, eps * theta); }
  return fld(e).slice();
}
const ovl = (f, g) => { let r = 0, i = 0; for (let k = 0; k < f.length; k += 2) { r += f[k] * g[k] + f[k + 1] * g[k + 1]; i += f[k] * g[k + 1] - f[k + 1] * g[k]; } return [r, i]; };
const mom = (f) => { const m = [0, 0, 0, 0]; for (let z = 0; z < L; z++) for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) { let w = 0; const o = 12 * site(x, y, z); for (let k = 0; k < 12; k++) w += f[o + k] * f[o + k]; m[0] += w; m[1] += w * ((x - mid) / 2) ** 2; m[2] += w * ((y - mid) / 2) ** 2; m[3] += w * ((z - mid) / 2) ** 2; } return m; };
const acc = [0, 0, 0, 0], rec = [];
for (const spin of [0, 1]) { const p = await branch(spin, 1), q = await branch(spin, -1); rec.push(ovl(p, q)); for (const f of [p, q]) { const m = mom(f); for (let i = 0; i < 4; i++) acc[i] += m[i] / 4; } }
console.log(`reader tier, side ${L}, free walk, the read pi/60 about (1,1,1) after every hop, one branch an instance`);
console.log(`beat 1: norm ${acc[0].toFixed(12)}  <x^2> <y^2> <z^2> = ${acc.slice(1).map((v) => v.toFixed(6)).join(' ')}`);
console.log(`record <psi_+|psi_->: spin up ${rec[0].map((v) => v.toFixed(6)).join(' + i ')}; spin down ${rec[1].map((v) => v.toFixed(6)).join(' + i ')}`);
const want = [1.280761, 2.088295, 1.253129], wr = [0.885684, 0.045337];
console.log(`largest |tier - explorer| on the three spreads ${Math.max(...want.map((v, i) => Math.abs(v - acc[i + 1]))).toExponential(2)}, on the record ${Math.max(Math.abs(rec[0][0] - wr[0]), Math.abs(rec[0][1] - wr[1])).toExponential(2)} (the explorer printed six decimals)`);
// the read's own algebra on a random field: norm, undo, closed form, the quarter turn four times
const e = await make(); e.rd_init(12, 1, 0, 1, 0, -1 / 3, 0); const f = new Float64Array(e.memory.buffer, e.rd_field_ptr(0), 12 * 12 ** 3);
let a = 12345; const rnd = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
for (let i = 0; i < f.length; i++) f[i] = rnd() - 0.5; let n0 = 0; for (const v of f) n0 += v * v; const s0 = 1 / Math.sqrt(n0); for (let i = 0; i < f.length; i++) f[i] *= s0;
const f0 = f.slice(); const n = [0.3, -1.1, 0.7], ang = 0.37, r = Math.hypot(...n), ax = n[0] / r, ay = n[1] / r, az = n[2] / r, c = Math.cos(ang), s = Math.sin(ang);
const code = e.rd_read(0, n[0], n[1], n[2], ang); let worst = 0, n1 = 0;
for (let o = 0; o < f0.length; o += 12) for (let k = 0; k < 3; k++) { const ur = f0[o + 2 * k], ui = f0[o + 2 * k + 1], dr = f0[o + 6 + 2 * k], di = f0[o + 7 + 2 * k];
  const aur = az * ur + ax * dr + ay * di, aui = az * ui + ax * di - ay * dr, adr = ax * ur - ay * ui - az * dr, adi = ax * ui + ay * ur - az * di;
  const w = [c * ur + s * aui, c * ui - s * aur, c * dr + s * adi, c * di - s * adr], g = [f[o + 2 * k], f[o + 2 * k + 1], f[o + 6 + 2 * k], f[o + 7 + 2 * k]];
  for (let i = 0; i < 4; i++) worst = Math.max(worst, Math.abs(w[i] - g[i])); }
for (const v of f) n1 += v * v;
e.rd_read(0, n[0], n[1], n[2], -ang); let undo = 0; for (let i = 0; i < f.length; i++) undo = Math.max(undo, Math.abs(f[i] - f0[i]));
for (let k = 0; k < 4; k++) e.rd_read(0, 1, 1, 1, Math.PI / 2); let four = 0; for (let i = 0; i < f.length; i++) four = Math.max(four, Math.abs(f[i] - f0[i]));
console.log(`read on a random field, side 12: code ${code}; largest |tier - closed form| ${worst.toExponential(3)}; norm error ${Math.abs(n1 - 1).toExponential(3)}; undone to ${undo.toExponential(3)}; four quarter turns about (1,1,1) return to ${four.toExponential(3)}`);
console.log(`refusals: tier 1 ${e.rd_read(1, 1, 1, 1, 0.1)}, zero axis ${e.rd_read(0, 0, 0, 0, 0.1)}, axis 1e101 ${e.rd_read(0, 1e101, 0, 0, 0.1)}, NaN ${e.rd_read(0, NaN, 0, 1, 0.1)}, angle 1e7 ${e.rd_read(0, 1, 0, 0, 1e7)}; hopcode ${Array.from({ length: 16 }, (_, p) => e.rd_hopcode(p)).join(' ')}`);
