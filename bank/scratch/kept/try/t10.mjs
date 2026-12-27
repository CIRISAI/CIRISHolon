// scratch: why the second well's walk leaves the numbers
import { readFileSync } from 'node:fs';
const K = '/tmp/claude-0/s/584917408965/scratchpad/wt/b_kept/engine/kernel/';
const W = await import(K + 'wells5g.mjs');
const p = W.WELLS[1], w = W.well({ ...p, w4: 25 }), T = 240, kt = W.KB * T;
// the start's spread and the potential there
const su = Math.sqrt(kt / w.kR), st = Math.sqrt(kt / w.k0);
console.log('kR', w.kR, 'k0', w.k0, 'a', w.a, 'sigma u', su, 'sigma t', st);
for (const u of [-0.5, -0.4, -0.3, -0.2, -0.1, 0, 0.1, 0.2, 0.4]) console.log(u, w.V(u, 0), w.V(u, 0.3), w.V(u, Math.PI / 2), w.G(u, 0.3));
