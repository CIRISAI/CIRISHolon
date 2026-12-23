// G-RD9's prototype line after the retitle; G-RD10's shear coefficients named as the rows hold them
import { readFileSync, writeFileSync } from 'node:fs';
const P = '/home/user/cirisai/cirisholon/.claude/worktrees/water-cube-relational-kernel/engine/kernel/SPEC_READER.md';
let s = readFileSync(P, 'utf8');
const rep = (a, b) => { const k = s.split(a).length - 1; if (k !== 1) throw new Error('matches ' + k + ': ' + a.slice(0, 80)); s = s.replace(a, () => b); };
rep("`rd_read` and `rd_kick` turn the field and are not in this gate. Prototype: 0 reads moved something; the two walks are equal.",
    "`rd_read` and `rd_kick` turn the field and are not in this gate. Prototype: 0 calls moved something; the two walks are equal.");
rep("the shear coefficients of `ROT` at `pi/24` times `-1/3` and `0.25` (tan and sin of `-0.0436` and `0.0327`) are below 0.05;",
    "the shear coefficients of `ROT`, `tan(alpha/2)` and `sin alpha` at `alpha = theta*q = -0.0436` and `theta*mix = 0.0327`, are below 0.05;");
writeFileSync(P, s);
console.log('edited');
