// scratch: the draws' shares over many steps and seeds
import { readFileSync } from 'node:fs';
const K = '/tmp/claude-0/s/584917408965/scratchpad/wt/b_kept/engine/kernel/';
const S = await import(K + 'scripts5g.mjs');
const mod = new WebAssembly.Module(readFileSync(K + 'kernel_s5g.wasm'));
for (const [kind, seed] of [[1, 20260], [1, 7], [1, 1001], [2, -5], [2, 1001], [2, 99]]) {
  const m = S.column(S.free(mod), 5, 240, { head: 1e6, hold: 0 }), { X } = m, n = X.m_n();
  S.need(X.g_start(kind, seed) === n, 'g_start', m);
  const counts = new Map(), at = X.g_base() + S.DRAW, STEPS = 2000;
  let s2 = 0, s4 = 0, pair = 0, lag = 0, prev = null;
  for (let step = 0; step < STEPS; step++) {
    X.g_fill(step, n);
    const c = new Float64Array(m.u8.buffer, at, 6 * n);
    for (let i = 0; i < c.length; i++) { const x = c[i]; counts.set(x, (counts.get(x) ?? 0) + 1); s2 += x * x; s4 += x ** 4; if (i % 6) pair += x * c[i - 1]; }
    if (prev) for (let i = 0; i < c.length; i++) lag += c[i] * prev[i];
    prev = Float64Array.from(c);
  }
  const all = STEPS * 6 * n, shares = kind === 1 ? [[1, 0.5], [-1, 0.5]] : [[-Math.sqrt(3), 1 / 6], [0, 2 / 3], [Math.sqrt(3), 1 / 6]];
  console.log(`kind ${kind} seed ${seed}: ${all} draws; errors off ${shares.map(([x, p]) => (((counts.get(x) ?? 0) - all * p) / Math.sqrt(all * p * (1 - p))).toFixed(2)).join(' ')}; second ${(s2 / all).toFixed(5)}, fourth ${(s4 / all).toFixed(4)}; neighbours' product ${(pair / (all * 5 / 6) * Math.sqrt(all * 5 / 6)).toFixed(2)} errors, a step later ${(lag / (all - 6 * n) * Math.sqrt(all - 6 * n)).toFixed(2)} errors`);
}
