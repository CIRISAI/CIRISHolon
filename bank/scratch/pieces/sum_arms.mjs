// the answer to every pair pull at once is P1 + W3 + R3 by construction: a line a frame in heard/arms_sum.jsonl
import * as L from './lib.mjs';
const N = ["arms' words of pairs (P1)", "arms' words of triples, the pair pulls together (W3)", 'arms, all pair pulls at once past two (R3)'], name = 'arms, the answer to every pair pull at once (P1 + W3 + R3)';
L.begin('arms_sum'); let n = 0;
for (const f of ['arms', 'arms2']) for (const l of L.heardOf(f)) { L.hear('arms_sum', { box: l.box, q: l.q, u: { [name]: N.reduce((t, k) => t + l.u[k], 0) }, s: l.s ? { [name]: N.reduce((t, k) => t + l.s[k], 0) } : undefined }); n++; }
console.log(`${n} frames`);
