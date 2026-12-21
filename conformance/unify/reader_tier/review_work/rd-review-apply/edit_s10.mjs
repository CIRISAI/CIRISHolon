// Section 10: F3, F4, N2 (statements 3, 4, 6); N12 and N7 (does-not-state 2 and 6, the cut table's first row)
import { readFileSync, writeFileSync } from 'node:fs';
const P = '/home/user/cirisai/cirisholon/.claude/worktrees/water-cube-relational-kernel/engine/kernel/SPEC_READER.md';
let s = readFileSync(P, 'utf8');
const rep = (a, b) => { const k = s.split(a).length - 1; if (k !== 1) throw new Error('matches ' + k + ': ' + a.slice(0, 80)); s = s.replace(a, () => b); };
rep("3. On the free walk a reader that begins at a frame boundary pays at third order in the wave number, and one that begins inside a frame pays at second order (G-RD5 and its pinned decimals). Regime: side 18 to 6, plane waves, `r` from 0.0125 to 0.4 radians a site.",
    "3. On the free walk a reader that begins at a frame boundary (phase 0, 5 or 10: tier 0's `hop` at `rd_sync`) pays at third order in the wave number, and one that begins inside a frame pays at second order (G-RD5, which syncs at all fifteen phases, and its pinned decimals: `d / r^3` at phase 0, `d / r^2` at phases 1 to 14). Regime: side 18 to 6, plane waves, `r` from 0.0125 to 0.4 radians a site.");
rep("4. The ledger: at every block and component what was there is what is kept plus what is dropped, on bits.",
    "4. The ledger: at every block and component what is dropped is the rounded difference of what was there and what is kept, on bits (G-RD6(a), inside G-RD3); summed over a tier, kept plus dropped is what was there within G-RD6(b)'s bar.");
rep("6. The read on one branch is a unitary turn of every site's spin about the stated axis (G-RD13).",
    "6. The read on one branch is a unitary turn of every site's spin about the stated axis, for an axis of length at least `1e-150`; a shorter one is refused (5.4, G-RD11) (G-RD13).");
rep("2. That the tier map closes under the present pulse. The tier-reader explorer measured that it does not off the y axis: 0.2207 at the same angle and 1.203e-2 tripled at mix 0.25 (`conformance/unify/reader_explore/tier-reader/REPORT.md`).",
    "2. That the tier map closes under the present pulse. The tier-reader explorer measured that it does not (`conformance/unify/reader_explore/tier-reader/REPORT.md`, section 2e): the price `d` of the view over one fine beat, per unit of kept norm, side 18 to 6, `theta = pi/24`, `q = -1/3`, schedule 0 or 1, on a uniform state with one random spin and copy vector at every site, is 0.2207 with the coarse pulse at the same angle, and 1.203e-2 with it tripled at mix 0.25, a failure at zeroth order in the wave number. At mix 0 tripled the uniform state closes (8.167e-16), and a plane wave pays at first order off the y axis: `d / r` 1.0906 along `(0.36, 0.48, 0.8)` and 0.2957 along x at `r = 0.0125`, and 4e-16 along y.");
rep("6. A Rust referee, a GPU tier or a native tier. Each is owed after this one ships.",
    "6. A Rust referee, a GPU tier or a native tier. The Rust referee is owed before this tier ships (G-RD12); a GPU tier and a native tier are owed after it ships.");
rep("| it is the pages' own law, about four times the size of `rd_marks`, and it has not been run in WebAssembly |",
    "| it is the pages' own law, and it has not been run in WebAssembly. Its call takes seven arguments (`cap, j, eps, mode, rho_ref, px_site, px`) against `rd_marks`'s four, with six mode bits, twelve phase-hue sectors, a split test by a block's width on the screen, a second branch, bubbles and a 64-byte info record |");
writeFileSync(P, s);
console.log('edited');
