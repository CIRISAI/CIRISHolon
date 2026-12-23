// Scale only: the hand-over of SPEC_S5 section 5 on two water molecules with unequal velocities.
// q1 at the coarsen; q2 at the refine with each member's own RELV and with member i's RELV on member g-1-i's sites.
const M = [15.9994, 1.008, 1.008, 15.9994, 1.008, 1.008]; let seed = 7;
const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648 - 0.5;
const v = M.map(() => [0, 1, 2].map(() => 8 * rnd()));
const ek = vs => vs.reduce((s, x, i) => s + 0.5 * M[i] * (x[0]*x[0] + x[1]*x[1] + x[2]*x[2]) / 100, 0);
const mt = M.reduce((a, b) => a + b, 0), P = [0, 1, 2].map(c => v.reduce((s, x, i) => s + M[i] * x[c], 0)), vc = P.map(p => p / mt);
const relv = v.map(x => x.map((y, c) => y - vc[c]));
const before = ek(v), coarse = v.map(() => vc.slice()), q1 = ek(coarse) - before;
const own = coarse.map((x, i) => x.map((y, c) => y + relv[i][c]));
const swapped = coarse.map((x, i) => x.map((y, c) => y + relv[(i + 3) % 6][c]));
const q2own = ek(own) - ek(coarse), q2sw = ek(swapped) - ek(coarse);
console.log('q1', q1, 'q2 own', q2own, 'q2 swapped', q2sw, '|q1+q2| own', Math.abs(q1 + q2own), 'swapped', Math.abs(q1 + q2sw));
console.log('A relv differs from B relv:', relv[0][0] !== relv[3][0]);
