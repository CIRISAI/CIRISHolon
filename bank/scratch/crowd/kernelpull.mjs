// the kernel's own pull (kernel_s4r.wasm, r_pull) on a giver's arm at the same straight bonds as dimer.py, by part: 0 second order, 0..1 with CCSD(T)'s step, all with the limit
import { readFileSync } from 'node:fs';
import * as R from '/tmp/claude-0/s/584917408965/scratchpad/wt/tip/engine/kernel/scripts4r.mjs';
const { KJ } = R, m = R.FRESH(new WebAssembly.Module(readFileSync('/tmp/claude-0/s/584917408965/scratchpad/wt/tip/engine/kernel/kernel_s4r.wasm')));
m.X.m_boot(); m.X.k_reset();
const B0 = 0.529177210903, arm = 1.826444257670242, half = Math.atan2(0.78766998466527, 0.6160973910490234);
const water = [[0, 0, 0], [arm * Math.sin(half), 0, arm * Math.cos(half)], [-arm * Math.sin(half), 0, arm * Math.cos(half)]];
const rot = (ax, t) => { const [x, y, z] = ax, c = Math.cos(t), s = Math.sin(t), C = 1 - c; return [[c + x * x * C, x * y * C - z * s, x * z * C + y * s], [y * x * C + z * s, c + y * y * C, y * z * C - x * s], [z * x * C - y * s, z * y * C + x * s, c + z * z * C]]; };
const mul = (A, B) => A.map((r) => [0, 1, 2].map((j) => r.reduce((a, v, k) => a + v * B[k][j], 0))), on = (A, v) => A.map((r) => r[0] * v[0] + r[1] * v[1] + r[2] * v[2]);
const M = mul(rot([0, 1, 0], half + (55 * Math.PI) / 180), rot([0, 0, 1], Math.PI / 2)), u = [Math.sin(half), 0, Math.cos(half)];
const Rs = [2.55, 2.65, 2.75, 2.85, 2.95, 3.1];
console.log(m.X.r_pull.length, 'arguments of r_pull');
for (const r of Rs) {
  const O = u.map((x) => (x * r) / B0), T = water.map((v) => on(M, v).map((x, i) => x + O[i]));
  R.layRows(m, [{ x: [...water.flat(), ...T.flat()] }]);
  m.X.r_pull(0, 0, 0);
  const g = Array.from({ length: 6 }, (_, k) => m.X.r_said(k) * KJ);
  console.log(JSON.stringify({ R: r, g: g.slice(0, 3).map((x) => +x.toFixed(2)), c: g.slice(3).map((x) => +x.toFixed(2)) }));
}
