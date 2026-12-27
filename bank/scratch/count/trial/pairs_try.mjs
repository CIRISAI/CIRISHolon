// On trial: the second moment that rows 0 and 1 of the sums give, beside the same from the speeds read directly.
import { readFileSync } from 'node:fs';
const [K, wasm, STEPS = '600'] = process.argv.slice(2);
const S = await import(`${K}/scripts5c.mjs`), G7 = await import(`${K}/grow5s.mjs`);
const mod = new WebAssembly.Module(readFileSync(wasm)), tau = 0.005, nsteps = Number(STEPS), UW5 = S.regions(wasm).UW5;
const m = G7.start(mod, 7), { X } = m; G7.column(m, 2, ...G7.MELT);
G7.bathed(m, 500.0, 0.6, G7.HOT); G7.bathed(m, 300.0, 0.4, { tau: 0.005, m: 1, j: 1 }); G7.bathed(m, 300.0, 1.0, { tau, m: 1, j: 1 });
const n = X.m_n(), w = [0, 1, 2].map((s) => m.d.getFloat64(S.MOLTYPE5 + 32 + (8 * s), true)), M = w[0] + w[1] + w[2];
const V = (q) => [0, 1, 2].map((c) => [0, 1, 2].reduce((s, k) => s + (w[k] * m.d.getFloat64(S.V5 + (72 * q) + (24 * k) + (8 * c), true)), 0) / M);
const F = (q) => [0, 1, 2].map((c) => [0, 1, 2].reduce((s, k) => s + m.d.getFloat64(S.F5 + (72 * q) + (24 * k) + (8 * c), true), 0));
if (X.u_start(1, -1e5, 1e5) !== n) throw new Error('u_start');
let prev = null, prevF = null; const acc = { all: 0, nall: 0, even: 0, neven: 0, odd: 0, nodd: 0, sq_even: 0, sq_odd: 0, f2: 0, nf: 0, c1e: 0 };
for (let k = 0; k < nsteps; k++) {
  if (X.k_steps(1) !== 0 || X.u_take() !== 0) throw new Error('step');
  const now = Array.from({ length: n }, (_, q) => V(q)), f = Array.from({ length: n }, (_, q) => F(q));
  for (let q = 0; q < n; q++) {
    const v2 = now[q].reduce((s, x) => s + (x * x), 0);
    if (k % 2 === 0) acc.sq_even += v2; else acc.sq_odd += v2;
    acc.f2 += f[q].reduce((s, x) => s + (x * x), 0) * ((100 / M) ** 2); acc.nf++;
    if (!prev) continue;
    const d2 = now[q].reduce((s, x, c) => s + ((x - prev[q][c]) ** 2), 0);
    acc.all += d2; acc.nall++;
    if (k % 2 === 0) { acc.even += d2; acc.neven++; acc.c1e += now[q].reduce((s, x, c) => s + (x * prev[q][c]), 0); } else { acc.odd += d2; acc.nodd++; }
  }
  prev = now; prevF = f;
}
const row = (k) => ({ s: m.d.getFloat64(UW5 + 0x1800 + (40 * k), true), n: Number(m.d.getBigInt64(UW5 + 0x1800 + (40 * k) + 32, true)) });
const r0 = row(0), r1 = row(1), c0 = r0.s / (r0.n * n), c1 = r1.s / (r1.n * n), t2 = tau * tau;
console.log(`${n} waters, ${nsteps} takes: rows 0 and 1 hold ${r0.n} and ${r1.n} products a water`);
console.log(`  <V2> of the even takes ${(acc.sq_even / (n * Math.ceil(nsteps / 2))).toPrecision(8)}, of the odd ${(acc.sq_odd / (n * Math.floor(nsteps / 2))).toPrecision(8)}; row 0 over its count ${c0.toPrecision(8)}; row 1 ${c1.toPrecision(8)}; <V V'> of the even takes with the take before ${(acc.c1e / acc.neven).toPrecision(8)}`);
console.log(`  <(dV/t)2>: every pair ${(acc.all / acc.nall / t2).toPrecision(7)}; pairs that end on an even take ${(acc.even / acc.neven / t2).toPrecision(7)}; on an odd take ${(acc.odd / acc.nodd / t2).toPrecision(7)}; by rows 0 and 1 ${(2 * (c0 - c1) / t2).toPrecision(7)}; the pushes ${(acc.f2 / acc.nf).toPrecision(7)}`);
