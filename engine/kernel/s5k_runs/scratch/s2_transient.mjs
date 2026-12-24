// Scratch for item 6: a temperature wave along x on the 1,296-molecule window, and its decay.
//   node s2_transient.mjs <T> <A> <steps of bath before> <steps free> [axis 0|1]
import fs from 'node:fs';
const K = new URL('../../', import.meta.url).pathname;
const pins5 = JSON.parse(fs.readFileSync(K + 'pins5.json', 'utf8'));
const fnv1 = BigInt.asIntN(64, BigInt(pins5.const5.fnv1));
const X = new WebAssembly.Instance(new WebAssembly.Module(fs.readFileSync(K + 'kernel_s5f.wasm')), {}).exports;
const T = +(process.argv[2] || 300), A = +(process.argv[3] || 0.3), nb = +(process.argv[4] || 2000), nf = +(process.argv[5] || 3200), axis = +(process.argv[6] || 0);
const R5 = 0x1E90000, V5 = 0x1EAA000, MASS = [15.9994, 1.008, 1.008], KB = 0.0083144626;
X.m_boot(); if (X.m_init_m(6, fnv1) !== 1) throw new Error('refused');
const n = X.m_n(), L = X.m_side(), kw = 2 * Math.PI / L;
const d = new DataView(X.memory.buffer);
X.m_set_bath(1, T, 0.5);
for (let k = 0; k < nb; k += 200) X.m_advance(Math.min(200, nb - k));
X.m_set_bath(0, T, 0.5);
const ox = (m) => d.getFloat64(R5 + (3 * m) * 24 + 8 * axis, true);
function molT(m) { let ke = 0; for (let s = 0; s < 3; s++) { const o = V5 + (3 * m + s) * 24; const vx = d.getFloat64(o, true), vy = d.getFloat64(o + 8, true), vz = d.getFloat64(o + 16, true); ke += 0.5 * MASS[s] * (vx * vx + vy * vy + vz * vz) / 100; } return 2 * ke / (6 * KB); }
function mode(h) { let c = 0, s = 0, mean = 0; for (let m = 0; m < n; m++) { const t = molT(m), x = ox(m); c += t * Math.cos(h * kw * x); s += t * Math.sin(h * kw * x); mean += t; } return { c: 2 * c / n, s: 2 * s / n, mean: mean / n }; }
const before = mode(1);
// the kick: every site velocity of molecule m times sqrt(1 + A cos(k x_O))
for (let m = 0; m < n; m++) { const lam = Math.sqrt(1 + A * Math.cos(kw * ox(m))); for (let s = 0; s < 3; s++) for (let a = 0; a < 3; a++) { const o = V5 + (3 * m + s) * 24 + 8 * a; d.setFloat64(o, d.getFloat64(o, true) * lam, true); } }
const after = mode(1);
console.log(`n ${n}, L ${L.toFixed(3)} A, k ${kw.toFixed(5)} /A; mode before the kick ${before.c.toFixed(2)} K (mean ${before.mean.toFixed(1)}), after ${after.c.toFixed(2)} K (mean ${after.mean.toFixed(1)})`);
const rows = [];
for (let k = 0; k < nf; k += 20) {
  X.m_advance(20);
  const m1 = mode(1), m2 = mode(2);
  rows.push([(k + 20) * 0.0025, m1.c, m1.s, m2.c, m1.mean]);
}
// print a thinned table, and a log-linear fit of the cos mode over [t1, t2]
for (let i = 0; i < rows.length; i += Math.max(1, Math.floor(rows.length / 32))) console.log(rows[i].map((v, j) => j === 0 ? v.toFixed(3) : v.toFixed(2)).join('\t'));
function fit(t1, t2) { let sx = 0, sy = 0, sxx = 0, sxy = 0, c = 0; for (const r of rows) { if (r[0] < t1 || r[0] > t2 || r[1] <= 0) continue; const y = Math.log(r[1]); sx += r[0]; sy += y; sxx += r[0] * r[0]; sxy += r[0] * y; c++; } const b = (c * sxy - sx * sy) / (c * sxx - sx * sx); return { rate: -b, n: c }; }
for (const [t1, t2] of [[0.5, 3], [1, 4], [1, 6], [2, 8]]) { const f = fit(t1, t2); console.log(`fit ${t1} to ${t2} ps: rate ${f.rate.toFixed(4)} /ps over ${f.n} points, alpha ${(f.rate / (kw * kw)).toFixed(2)} A^2/ps`); }
process.exit(0);
