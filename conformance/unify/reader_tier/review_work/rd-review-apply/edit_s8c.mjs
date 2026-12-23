// G-RD12(a): the two timed calls as the prototype makes them
import { readFileSync, writeFileSync } from 'node:fs';
const P = '/home/user/cirisai/cirisholon/.claude/worktrees/water-cube-relational-kernel/engine/kernel/SPEC_READER.md';
let s = readFileSync(P, 'utf8');
const rep = (a, b) => { const k = s.split(a).length - 1; if (k !== 1) throw new Error('matches ' + k + ': ' + a.slice(0, 80)); s = s.replace(a, () => b); };
rep("(a) At side 24, one tier, pulses on: one call `rd_hop(300)`, 300 fine hops, costs at most 1.24 times 20 calls `fd_beat(1)`. The two are the same shifts and pulses.",
    "(a) At side 24, `fd_init(24, 1, pi/24, -1/3, 0.25)` and `rd_init(24, 1, 1, 1, pi/24, -1/3, 0.25)` with the random state of seed 5 in both fields: one call `rd_hop(300)`, 300 fine hops, costs at most 1.24 times one call `fd_beat(20)`, twenty beats. The two are the same shifts and pulses.");
rep("(b) The staked benchmark against the reference: fifteen hops at side 54 with four tiers, pulses on tier 0, are faster in the kernel than fifteen hops of tier 0 alone in the Node reference.",
    "(b) The staked benchmark against the reference: fifteen hops at side 54 with four tiers, pulses on tier 0 (`rd_init(54, 4, 1, 1, pi/24, -1/3, 0.25)`, the random state of seed 6, `rd_sync()`, then `rd_hop(15)`), are faster in the kernel than fifteen hops of tier 0 alone in the Node reference.");
writeFileSync(P, s);
console.log('edited');
