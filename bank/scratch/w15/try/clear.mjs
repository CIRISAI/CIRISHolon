// what an init and b_basis leave of i_pair's readings
import { readFileSync } from 'node:fs';
const K = '/tmp/claude-0/s/584917408965/scratchpad/wt/b_w15/engine/kernel/';
const I = await import(`${K}scripts4i.mjs`);
const X = I.load(I.KERNEL);
const W = [[8, 16, [0, 0, 0]], [1, 1, [1.4305, 0, 1.1076]], [1, 1, [-1.4305, 0, 1.1076]]], H = [[1, 1, [0.4, 3.9, 0.9]], [1, 1, [1.1, 4.6, 1.9]]];
X.p_init();
for (const [z, a, r] of W) X.p_atom(0, z, a, ...r);
for (const [z, a, r] of H) X.p_atom(1, z, a, ...r);
console.log('i_pair', X.i_pair(), 'part 0', X.i_part(0), 'light', X.e_light(0), 'squares', X.l_squares(0));
X.b_basis(2);
console.log('after b_basis: part 0', X.i_part(0), 'part 5', X.i_part(5), 'light', X.e_light(0), 'squares', X.l_squares(0), 'level', X.b_level(0, 0));
X.i_pair();
X.p_init();
console.log('after p_init: part 0', X.i_part(0), 'part 5', X.i_part(5), 'light', X.e_light(0), 'squares', X.l_squares(0), 'level', X.b_level(0, 0));
