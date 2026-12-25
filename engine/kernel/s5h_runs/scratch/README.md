# Scratch reads for brief 6, the totals and the draw

These programs are the evidence `engine/kernel/briefs/DRAW.md` §2 quotes. They are scratch, not gates and not
the build. Each drives the walk module, `engine/kernel/kernel_s5w.wasm`, through its exports and its memory. The
draw in them is the brief's draw written in JavaScript (`draw.mjs`): after a far placement the fold's bank holds
the stacks that left changed, the program rewrites those records' rows with drawn rows, and the fold's own
placement installs them when the window comes back.

Run one from this directory with `node <name>.mjs`. The kernel is read from two directories up, or from
`KERNEL_DIR`. The logs here were written on one rented machine on 2026-12-24 and 2026-12-25.

| program | brief's read | what it does | log |
|---|---|---|---|
| `lib.mjs` | | the walk module's exports, bases and rows; the record's columns; sums over rows | |
| `draw.mjs` | | the generator, the totals, the draw's velocities, the record as a field of pair energies, the count rules | |
| `probe1.mjs` | §2 | the record's shape after `m_walk_begin` | `probe1.log` |
| `s1_touched.mjs` | 1 | 40 looks of 8 to 192 frames: what a stack that left changed holds | `s1_touched.log` |
| `s8_envelope.mjs` | 1 | 144 looks of 24 frames: the stacks that leave outside `|n − g| ≤ 4` | `s8_envelope.log` |
| `s2_count_rule.mjs` | 2 | the energy of a removal and of an insertion under each count rule | `s2_count_rule.log` |
| `s3_return.mjs` | 3 | the refined window after a return, rule against rule, look by look | `s3_mid.log`, `s3_top.log` |
| `s4_match.mjs` | 4, 5 | the match by the protocol of the brief's §6 | `s4_mid.log`, `s4_top.log`, `s4_low.log` and the variants below |
| `s5_null.mjs` | 4 | 400 splits of the 144 kept members: how far the cost between two kept ensembles moves | `s5_null.log` |
| `probe2.mjs` | 5 | the record's kinetic temperature by depth | `probe2.log` |
| `s6_quanta.mjs` | 6 | the binary64 sums against exact sums; a draw's sums against its totals | `s6_quanta.log` |
| `s7_search.mjs` | 7 | six variants of the insertion's search, with the pairs each tests | `s7_search.log` |

`s4_match.mjs` takes its case from the environment: `CZ_SHIFT` (the frame's centre in Å from `m_walk_cz()`: 0,
5, −5), `ARMS` (a list of the arms below), `OUT` (a file for every member's reading), `REF` (a file of an earlier
run whose `R` and `R2` are read in place of running them again). `s4_mid.json`, `s4_top.json` and `s4_low.json`
are the three cases' readings, and `s5_null.mjs` reads them.

| arm | members |
|---|---|
| `R` | kept members on looks list A: the reference |
| `R2` | kept members on list B: the second kept ensemble |
| `D` | drawn on list B: the surface rule, the generator's velocities. The brief's draw |
| `P` | drawn with the removal by the seed: the planted fault |
| `G` | drawn at the record's count, the kept count not met: a control |
| `DC` | `D` with the stack's kinetic energy split over its four cells as the kept stack's was (`s4_top_dc.log`) |
| `DV` | the surface rule with the record's own velocities, moved and scaled (`s4_mid_dv.log`, `s4_top_dv.log`, `s4_low_dv.log`) |
| `DM`, `DVM` | `D` and `DV` with a cell's element kept only where the kept stack held one (`s4_top_m.log`) |

Where the scratch draw differs from the brief's B6 and B7:

- the nearest image rounds a half away from zero here and to even in the brief; the two agree off exact halves;
- the insertion's search here runs over every row of the record with only the 2.5 Å bar; the brief's runs over
  25 columns with a shell of 2.5 to 3.5 Å, and `s7_search.log` shows the two give the same energies on all 36
  insertions to the digit printed;
- no envelope is applied here: the 3 stacks in 1,121 that stand 5 under their columns are drawn with a fifth
  removal, where the build keeps their members;
- `N(x)` rounds a half away from zero here.

Times of one run on that machine, shared with two other jobs: `s1` 31 s, `s2` 29 s, `s4` 4 to 6 min with four
or five arms and 76 to 120 s for one arm more, `s6` 21 s, `s7` 31 s, `s8` 63 s. `s3` and `s5` were not timed.
