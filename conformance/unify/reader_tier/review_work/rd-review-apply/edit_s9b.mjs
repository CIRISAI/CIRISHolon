// P-RD9's shown value after G-RD9's retitle; statement 6's references in one place
import { readFileSync, writeFileSync } from 'node:fs';
const P = '/home/user/cirisai/cirisholon/.claude/worktrees/water-cube-relational-kernel/engine/kernel/SPEC_READER.md';
let s = readFileSync(P, 'utf8');
const rep = (a, b) => { const k = s.split(a).length - 1; if (k !== 1) throw new Error('matches ' + k + ': ' + a.slice(0, 80)); s = s.replace(a, () => b); };
rep("| G-RD9 | 3 reads moved the walk |", "| G-RD9 | 3 call groups moved the walk; the two walks differ |");
rep("6. The read on one branch is a unitary turn of every site's spin about the stated axis, for an axis of length at least `1e-150`; a shorter one is refused (5.4, G-RD11) (G-RD13).",
    "6. The read on one branch is a unitary turn of every site's spin about the stated axis (G-RD13), for an axis of length at least `1e-150`; a shorter one is refused (5.4, G-RD11).");
writeFileSync(P, s);
console.log('edited');
