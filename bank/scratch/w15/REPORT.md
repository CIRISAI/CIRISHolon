# Line w15: the inner electrons and the speed of light in the kernel (S4i, brief 36, issue #551)

State at 23:20 UTC: the module is built and equals its pins by bits; the small gate is green; the 600 pairs, the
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

## Read since (23:20 UTC)

| what | reading | bar | |
|---|---|---|---|
| the whole gate's parts on two waters, each run alone in the foreground | I3 two waters 0.0 hartree off kernel_s4h.wasm; I4 two waters 4.2e-10 hartree; I5 far 3.5e-7 kJ/mol (a part 1.3e-6), turned 3.4e-8 (a part 3.6e-8); I6 three lines solved again to their bits | 1e-9; 2e-6; 1e-4, 0.002; bits | pass |
| a pair by i_pair, busy machine, single processes | 9.3, 9.4, 8.7, 6.7, 9.1 s of a processor | 18 s | in |
| the first 300 of the 600 pairs | 300 solved, 0 refused, about 9 s a pair | | |
| FI7 (a), B7 as written: the rest's three words and the seal | pairs +0.047, triples +0.0005 kJ/mol a molecule | +0.09, 0.03 | past |
| FI7 (b), S4r's forming run again at the moved rest | pairs +0.0466 +- 0.0004, triples +0.0535 +- 0.0041: 0.100 | +0.09, 0.03 | in |
| the seal's planted fault (on trial, where the record is moved) | r_words is refused, code 13 | caught | pass |
| far pairs (46 past 6.4 angstrom of the first 300): each part over the pair's field | inner +0.00486, light -0.00360, word +0.00126 | | a finding |
| a lone water's moment by a field's slope, the product of two as a share of the field's (trial, kernel_s4i.wasm) | inner +0.00487, light -0.00377, word +0.00110 | | agrees |

How "at least three" is kept: three shares of the light (0, +1/4, -1/4); three densities, at least three blocks
each (4, 8, 4); three draws of pairs and six of triples for an error; three kept lines solved again in I6 (the
brief's first text had two, said openly); the whole gate three times; CCSD(T)'s share in the triple space on three
pairs (one stands, two are in the queue).

## The owed theorem (23:30 UTC)

`lean/CIRISHolon/FirstOrder.lean` (new, sha256 2e1ea512ec68...): of a least value over a set with a share of a
second quantity joined, `least_le_line`, `slope_ahead_le_mean`, `mean_le_slope_behind`, `least_bends_down`,
`centred_slope_near_mean`, `deriv_eq_mean`. Checked with the session's Lean 4.14.0 and Mathlib, one thread, 2 s of a
processor: zero errors, zero warnings; `#print axioms` on its eleven names: propext, Classical.choice, Quot.sound
and no other. A planted fault (the line claimed from the other side) is refused, exit 1. The shared files are the
ship agent's: `import CIRISHolon.FirstOrder` in `lean/CIRISHolon.lean`, and the 24 lines of
`lean/audit_block.txt` (this scratch) in `lean/Audit/AxiomAudit.lean`.

## In the queue (two jobs of this line, each the same chain `chain.sh` of three stages, a stage taken once)

Stage 1: the second half of the 600 pairs; `final.sh tree` (the lines into `engine/kernel/s4i_runs/`, the rule, the
table); the arms on the kept frames; `final.sh copies` (the word in law 7's map, the moved rest, the law formed
again, the liquid's readings, FI8); the whole gate three times; the four older records by the changed referee and
the pins written again. Stage 2: the fifteen planted faults. Stage 3: two more pairs of the CCSD(T) trial.

The queue at 23:50 UTC: all four slots are held by other lines' feeders (count on two, kept, ring), each a list of
walks. This line's first job has waited since 21:41 UTC and runs the older text of the queue's program (replaced
at 22:45 UTC), which looks at three of the four slots; the second has waited since 22:56 UTC.

## Where things are, for whoever reads this next

- Logs: `logs/job5.log`, `logs/job6.log` (the chain's own words), `logs/pairs_2of2.log`, `logs/final_tree.log`,
  `logs/arms.log`, `logs/final_copies.log`, `logs/gate_a.log`, `gate_b.log`, `gate_c.log`, `logs/plants.log`,
  `higher/higher.log`.
- After the chain: fill `engine/kernel/S4I_RESULTS.md` (every `@@...@@`), correct the last sentence of
  `PINS4I_SHAPE.md` (a pair has 897 to 933 columns on the lines so far), run `patch/check.py`, check the register
  draft `reg_s4i.mjs` with `node S/tmp/index/reg.mjs reg_s4i.mjs <worktree> --check`, finish this report.
- `ci_block.txt` is the CI block's text for the ship agent; `engine/ci-gates.sh` is not edited by this line.
