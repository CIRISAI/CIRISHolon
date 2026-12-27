// scratch: the draws a step apart, at length, for the seeds of the walks
import { readFileSync } from 'node:fs';
const K = '/tmp/claude-0/s/584917408965/scratchpad/wt/b_kept/engine/kernel/';
const S = await import(K + 'scripts5g.mjs');
const mod = new WebAssembly.Module(readFileSync(K + 'kernel_s5g.wasm'));
const STEPS = Number(process.argv[2] ?? 12000);
for (const [kind, seed] of [[2, 1001], [2, 1002], [1, 1001], [1, 20260]]) {
  const m = S.column(S.free(mod), 5, 240, { head: 1e6, hold: 0 }), { X } = m, n = X.m_n();
  S.need(X.g_start(kind, seed) === n, 'g_start', m);
  const at = X.g_base() + S.DRAW;
  let lag = 0, lag2 = 0, sum = 0, prev = null, prev2 = null, across = 0;
  for (let step = 0; step < STEPS; step++) {
    X.g_fill(step, n);
    const c = new Float64Array(m.u8.buffer, at, 6 * n);
    for (let i = 0; i < c.length; i++) { sum += c[i]; if (i >= 6) across += c[i] * c[i - 6]; }
    if (prev) for (let i = 0; i < c.length; i++) lag += c[i] * prev[i];
    if (prev2) for (let i = 0; i < c.length; i++) lag2 += c[i] * prev2[i];
    prev2 = prev; prev = Float64Array.from(c);
  }
  const all = STEPS * 6 * n;
  console.log(`kind ${kind} seed ${seed}: ${all} draws; mean ${(sum / Math.sqrt(all)).toFixed(2)} errors; a step later ${(lag / Math.sqrt(all - 6 * n)).toFixed(2)}, two steps ${(lag2 / Math.sqrt(all - 12 * n)).toFixed(2)}, the next molecule ${(across / Math.sqrt(all)).toFixed(2)} errors`);
}
