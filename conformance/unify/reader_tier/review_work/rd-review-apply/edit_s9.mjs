// Section 9: P-RD3, P-RD5 and P-RD12 shown values from the rebuilt prototype; F7's sentence on P-RD2
import { readFileSync, writeFileSync } from 'node:fs';
const P = '/home/user/cirisai/cirisholon/.claude/worktrees/water-cube-relational-kernel/engine/kernel/SPEC_READER.md';
let s = readFileSync(P, 'utf8');
const rep = (a, b) => { const k = s.split(a).length - 1; if (k !== 1) throw new Error('matches ' + k + ': ' + a.slice(0, 80)); s = s.replace(a, () => b); };
rep("| G-RD3 | 108,698 view bytes |", "| G-RD3 | 6,082,647 bytes against the twin, 36,216 of them at the first `rd_view` |");
rep("| G-RD5 | 1.784e-1 |", "| G-RD5 | 5.329e-1 |");
rep("| G-RD12 | ratio 1.537, 1.594, 1.626, 1.649, 1.736, 1.795 on six runs |", "| G-RD12 | ratio 2.334 and 1.739 on the two runs after the review; 1.537, 1.594, 1.626, 1.649, 1.736, 1.795 on six runs before it |");
rep("Prototype: control all GREEN; 22 of 22 caught. Each plant names the gate it must turn and is nonzero in the sector the plant acts on.",
    "P-RD2 is the schedule one sub-step early: under schedule 0 its pulses follow hops 0, 3, 5, 8, 10 and 13, at frame positions 1 and 4, where Lean's `pairA` falls (3.2).\n\nPrototype, rebuilt after the review: control all GREEN; 22 of 22 caught. Each plant names the gate it must turn and is nonzero in the sector the plant acts on.");
writeFileSync(P, s);
console.log('edited');
