// N4: the fixtures paragraph after the random state's definition
import { readFileSync, writeFileSync } from 'node:fs';
const P = '/home/user/cirisai/cirisholon/.claude/worktrees/water-cube-relational-kernel/engine/kernel/SPEC_READER.md';
let s = readFileSync(P, 'utf8');
const rep = (a, b) => { const k = s.split(a).length - 1; if (k !== 1) throw new Error('matches ' + k + ': ' + a.slice(0, 80)); s = s.replace(a, () => b); };
const anchor = "component `k` is `(chi_2k cos ph - chi_2k+1 sin ph, chi_2k sin ph + chi_2k+1 cos ph)`; then scaled the same way.\n";
rep(anchor, anchor + "\nThe fixtures behind the printed numbers. Every gate but G-RD7(e), whose identity holds on a unit state, passes on any choice of them; a rerun of the printed numbers needs these. A case number counts from 0, the first-named list outermost. G-RD2: seed `100 + case`, sides, then schedules, then twists. G-RD4: seed `300 + case`, sides, then (no pulse, no twist) and (pulse, twist), then `c`. G-RD5: seeds `500 + case` and `600 + case`, as stated there. G-RD6: (b) and (c) on `rd_init(18, 3, 0, 1, pi/24, -1/3, 0.25)`, the random state of seed 900, and the plane wave of seed 901 under `fd_set_twist(18 kappa)`; (d) on `rd_init(18, 2, 0, 1, pi/24, -1/3, 0.25)`, the random state of seed 902. G-RD7, G-RD8, G-RD9, G-RD10, G-RD12 and G-RD13: as stated there. Where a gate says \"side 18, 3 tiers\" and no more, the call is `rd_init(18, 3, 0, 1, pi/24, -1/3, 0.25)`.\n");
writeFileSync(P, s);
console.log('edited');
