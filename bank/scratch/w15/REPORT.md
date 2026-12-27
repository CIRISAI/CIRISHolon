# Line w15: the inner electrons and the speed of light in the kernel (S4i, brief 36, issue #551)

State at 22:35 UTC: the module is built and equals its pins by bits; the small gate is green; the 600 pairs, the
planted faults, the whole gate and the copies are in the queue. This file is kept up as the work goes.

## Built (worktree `wt/b_w15`, nothing committed)

- `engine/kernel/briefs/INNER.md`: brief 36, seven parts, bars first.
- The referee: `lim4.rs` gains `S4I`, the light's two matrices, two sums of one solve, `inner_pair`
  (the only existing file changed); `examples/pin4i.rs`; `tests/kernel4i_ref.rs` (I0).
- `engine/kernel/src_s4i/` (five fragments), `build_s4i.sh`, `kernel_s4i.wasm`: 147,348 bytes, 0 imports, 4,368
  pages, 81 exports, sha256 `083ad9b9f4f8cd7948eafe69b6836c1f109ae41302ff704f28b7750e894eb7eb`.
  `kernel_s4h.wasm` and `src_s4h/` are byte for byte what they were.
- `pins4i.json` (169 records of 91 fields, 5 scripts), `PINS4I_SHAPE.md`, `pins4i.sha256`.
- Hosts: `scripts4i.mjs`, `run4i.mjs` (pairs, water, gather, read, rule, rows, show), `gate4i.mjs` (I1 to I6, FI1's
  cost), `plants4i.mjs` (fifteen planted faults).

## Read so far

| what | reading | bar | |
|---|---|---|---|
| I0, the referee | fourth power 2.3e-15 and 4.2e-15 off, contact 4.1e-16 and 3.7e-16 | 1e-12 | pass |
| I1 bits | 169 records of 91 fields in 5 scripts equal by bits | all | pass |
| I1 refusals, regime | 63 refused calls with their codes; 64 regions apart, 4,368 pages, 81 exports, no imports | | pass |
| I2 a lone water against a published program | field 8.5e-7, outer sum 6.3e-7, whole sum 6.6e-7, mass 2.2e-8, contact 7.9e-9 hartree off | 1e-5 | pass |
| I3 two sums | outer sum of a water and of a water beside H2 equal to kernel_s4h.wasm's, 0.0 hartree off; a slope 1.7e-12 off the solves by hand | 1e-9; 1e-10 | pass |
| I4 slope and mean | a lone water 7.4e-7, a water beside H2 4.2e-11 hartree | 2e-6 | pass |
| I5 turned, apart (small gate: a water beside H2) | far 1.4e-10 kJ/mol; turned 3.0e-7 kJ/mol | 1e-4; 0.002 | pass |
| FI2 the bond at 2.92 angstrom | inner -0.1454, light on the field +0.0523, word -0.0997 kJ/mol | -0.145, +0.052, -0.100, each 0.003 | in |
| FI6 the lone water's rest | -0.00077 angstrom, +0.050 degrees (inner -0.00083, +0.117; light +0.00006, -0.067) | -0.0008, +0.05; 0.0001, 0.01 | in |
| CCSD(T)'s share of the inner part, triple space without oxygen's f, 2.83 angstrom (trial) | 0.829 | 0.80 to 0.90 | in |

## In the queue

The fifteen planted faults; the whole gate; the arms on the kept frames; the 600 pairs (two slices); the four older
records by the changed referee; the pins written again; two more pairs of the CCSD(T) trial.
