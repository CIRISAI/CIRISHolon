# M1 replay: every computation papers I to III cite, run twice on this Mac

Run 2026-12-18 23:53 to 2026-12-19 00:45 CST on an Apple M4 Mac (arm64, macOS 26.5.1, no graphics card), one line at a
time under `nice -n 19`, by `conformance/m1/replay.sh` from `conformance/m1/MANIFEST.tsv` (written by
`conformance/m1/manifest.mjs`). Rows: `conformance/m1/replay_results.tsv`; pass 1 against pass 2:
`conformance/m1/PASS_EQUALITY.tsv`; the table below by `conformance/m1/results.mjs`.

- **Python lines**: Python 3.12.13 with numpy 2.5.5, sympy 1.14.0, scipy 1.18.1 (a private environment; the archived
  scripts pin no versions), `OMP_NUM_THREADS=1`, each in a fresh copy of its `checks/` folder.
- **Rust lines**: rustc 1.95.0 (the pinned toolchain), release, from the engine tree as of `34ec4904` (the last change to
  `holon-closure` and `holon-unify`). The instrument files of III-rate (`moving_read1.rs`, `moving_read.rs`,
  `held_reads.rs`) are byte-identical to the record's commit `0c74eddc`; THREE-FAMILIES-1's driver to `a00e0fe2`.
  Binary sha256: `moving_read1` 1fec6a6cdda92e7f56722c81c7a8680f6801c047e2f3193e125966ce25a43992,
  `offset1` dc3a99fab34b2123..., `mass_period1` e48c66a6d658298c..., `period_speeds1` 27cc394c814a2f1b...,
  `held_reads1` be0a6a04f46bdf1a..., `held_reads1b` adef5c16e05523bc..., `beat_cycle1` cbb1ea9aaec13cc4...,
  `held_charge1` dd7189605e9914ed..., `three_families1` 3d48a01809636408... No kernel tier is cited by papers I to III:
  every cited computation is an archived Python check or a Rust referee run.
- **The manifest**: 40 lines (the commit that added it says 41; it is 40): the ledger's one RUN row (III-rate, with its
  floor G0 and the empty box at L = 6 printed beside it), 23 scripts in the six `checks/` folders the papers and the
  sources they link carry (two of them modules with no output), and 14 engine runs that the linked sources name as the
  basis of a statement the paper carries. The papers cite more than the evidence tool's count of one computation owed
  for M1: the tool counts ledger RUN rows; I.md and II.md link check folders whose 16 scripts compute what they quote
  (a 17th is a module), and III.md's sources carry five more (and a module). 41 further records the linked sources name serve statements outside I to III;
  they are listed at the end of the manifest, not run.

## The table

| id | tier | ran (pass 1, 2) | exit | seconds | log sha256, pass 1 | pass 2 equal to pass 1 | record | quoted digits |
|---|---|---|---|---|---|---|---|---|
| `II.qs2` | A | n/a (module) | | | | | | |
| `III.toywalk` | B | n/a (module) | | | | | | |
| `III.rate.g0` | A | yes, yes | 0, 0 | 0, 0 | `16c10156818b49a8` | yes | equal | 2/2 |
| `III.rate.L6` | B | yes, yes | 0, 0 | 0, 0 | `f47c9ddc4d102dab` | yes | differs | 2/2 |
| `I.check_sup_speed` | A | yes, yes | 0, 0 | 2, 3 | `6a2ed40995d89b08` | yes | equal | 4/4 |
| `I.MASS_PERIOD1` | C | yes, yes | 0, 0 | 2, 2 | `dacf854a68b02618` | yes | equal | 1/1 |
| `I.PERIOD_SPEEDS1` | C | yes, yes | 0, 0 | 0, 0 | `a1b802811985eccc` | yes | differs | 3/3 |
| `II.c1_beat` | A | yes, yes | 0, 0 | 1, 0 | `09f889aa0e6e91ba` | yes | no record | 4/4 |
| `II.c2_held_float` | A | yes, yes | 0, 0 | 0, 0 | `d5c315aee27f86e7` | yes | no record | 4/4 |
| `II.c3_held_exact` | A | yes, yes | 0, 0 | 0, 1 | `475781932c43b4fa` | yes | no record | 5/5 |
| `II.c6_symm` | A | yes, yes | 0, 0 | 0, 0 | `0ce2357fd3e6e38a` | yes | no record | 1/1 |
| `II.check_keystone` | A | yes, yes | 0, 0 | 1, 0 | `93dedfa9c67fb20f` | yes | no record | 8/8 |
| `II.HELD_READS1B` | C | yes, yes | 0, 0 | 0, 0 | `01d6cbb268312f8a` | yes | equal | 1/1 |
| `II.verify` | A | yes, yes | 0, 0 | 0, 0 | `a838515f0cbe3913` | yes | no record | 2/2 |
| `I.closed_form` | A | yes, yes | 0, 0 | 2, 2 | `18cbe9e8b0dc8301` | yes | no record | 2/2 |
| `I.OFFSET1` | C | yes, yes | 0, 0 | 4, 4 | `2236ce08d1805db9` | yes | equal | 1/1 |
| `II.BEAT_CYCLE1` | C | yes, yes | 0, 0 | 5, 5 | `093c86366aab8c2e` | yes | differs | 1/1 |
| `II.c5_identities` | A | yes, yes | 0, 0 | 1, 1 | `d1500318cdd1b8d2` | yes | no record | 4/4 |
| `III.check_algebra` | B | yes, yes | 0, 0 | 1, 0 | `9dada68a980fc886` | yes | no record | 3/3 |
| `III.check_shift` | B | yes, yes | 0, 0 | 0, 0 | `20d91e513c35d14d` | yes | no record | 1/1 |
| `III.check_tau` | B | yes, yes | 0, 0 | 1, 2 | `30f4d4403bdf60e4` | yes | no record | 1/2 (missing: second difference / \|net(1)-net(0)\| = 2.8e-11) |
| `III.check_first_heat` | B | yes, yes | 0, 0 | 3, 2 | `92b679d63ffcc2da` | yes | no record | 1/1 |
| `III.check_ladders` | B | yes, yes | 0, 0 | 4, 4 | `7e1b9627657530bf` | apart from elapsed times | no record | 2/2 |
| `I.float_frame_and_beat` | A | yes, yes | 0, 0 | 0, 0 | `cfb9ab2a48cb641e` | yes | differs | 3/3 |
| `III.rate` | A | yes, yes | 0, 0 | 15, 13 | `29c4c7556bee4f39` | yes | differs | 2/3 (missing: modes with class rates (Gamma, 0, 0): 1296 of 1296) |
| `I.beat_exact` | A | yes, yes | 0, 0 | 5, 5 | `fcfc1584a724876a` | yes | equal | 2/2 |
| `I.census_exact` | A | yes, yes | 0, 0 | 1, 1 | `5b15158fcbf1d797` | yes | equal | 2/2 |
| `II.HELD_CHARGE1.exact16` | C | yes, yes | 0, 0 | 4, 4 | `952c888b67fd29a9` | apart from elapsed times | differs | 1/1 |
| `II.HELD_CHARGE1.exact32` | C | yes, yes | 0, 0 | 4, 3 | `717cf102b96eecb4` | apart from elapsed times | differs | 1/1 |
| `II.HELD_CHARGE1.gates16` | C | yes, yes | 0, 0 | 4, 3 | `73e57860ea2c4f3f` | apart from elapsed times | differs | 1/1 |
| `II.HELD_CHARGE1.gates32` | C | yes, yes | 0, 0 | 3, 3 | `867504c510946152` | apart from elapsed times | differs | 1/1 |
| `I.offaxis_check` | A | yes, yes | 0, 0 | 36, 35 | `6212f239a4e7c924` | apart from elapsed times | equal apart from elapsed times | 2/2 |
| `I.speeds_exact` | A | yes, yes | 0, 0 | 2, 2 | `8c28c5d8ff0612a4` | yes | equal | 2/2 |
| `II.c4_nodes` | A | yes, yes | 0, 0 | 45, 43 | `0afa9b9be72864ec` | yes | no record | 4/4 |
| `II.HELD_CHARGE1.plants32` | C | yes, yes | 0, 0 | 11, 9 | `2399bc57364f80e7` | apart from elapsed times | differs | 1/1 |
| `II.HELD_CHARGE1.measure32` | C | yes, yes | 0, 0 | 64, 61 | `f1c06baa5f10065f` | apart from elapsed times | differs | 1/1 |
| `I.sweep_periods` | A | yes, yes | 0, 0 | 453, 427 | `b25ac72ee0f4a39e` | apart from elapsed times | equal apart from elapsed times | 3/3 |
| `III.THREE_FAMILIES1.gates` | C | no: over an hour on this Mac: arm B of the gates (nine beats x G 64, 128, 256, single-threaded) reached 4 of its 27 grids in 25 min under nice -n 19 at load 4 to 5; no: over an hour on this Mac: arm B of the gates (nine beats x G 64, 128, 256, single-threaded) reached 4 of its 27 grids in 25 min under nice -n 19 at load 4 to 5 | | | | | | |
| `III.THREE_FAMILIES1.read` | C | no: the read needs the gates run first in its folder (the marker), over an hour as above; no: the read needs the gates run first in its folder (the marker), over an hour as above | | | | | | |
| `II.HELD_READS1` | C | yes, yes | 0, 0 | 177, 178 | `0c129012caeaeb05` | apart from elapsed times | differs | 1/1 |

Lines 40: 36 ran twice, 2 modules with no output, 2 not run. Of the 36 run: two passes byte-equal 26, equal apart from elapsed times 10, different 0; equal to the record byte for byte 8, equal apart from elapsed times 2, different from the record 12, no record (the quoted digits decide) 14; every quoted string found 34, a quoted string missing 2.

## What did not reproduce

1. **III-rate, the paper's own number, does not reproduce on this Mac.** `moving_read1 read-a 4 12` gives **1184 of
   1296** modes with class rates `(Gamma, 0, 0)`; the largest rate of the other two classes is **6.863e-13** against the
   zero bar `3.543e-13`. The record (`read-a_L12.txt`, `KEYSTONE1_READ.md`, papers/III.md:48) has 1296 of 1296 and
   3.248e-13, 8 % under the bar. Everything else in the log is the record's: 1296 modes off the cone, AS1 (i)
   `1.555e-18`, AS1 (ii) `4.166667e-2`, `Gamma_1 = 1.194707e-1` on every mode; G0 and its floor `phi = 3.543173e-15`
   reproduce byte for byte; the binary gives the same bytes at 1 and at 4 threads and on both passes. With the numerals
   removed the log equals the record, so the read class and the structure hold, and the zero classes' roundoff
   (`~3e-13`, a hundred times the floor) crosses the bar on 112 modes here. The record's machine was not this one; a
   replay on Linux x86-64 (the record's platform, CI's runner) is owed before III-rate can be called replayed.
2. **III, source 6, `check_tau.py`**: the coefficient `-9.832965e-02` reproduces; the linearity residual prints
   `2.6e-11` where `read_order.tex:222` quotes `2.8e-11` (both of order `1e-11`, linear either way).
3. **Logs that differ from their record in floating-point digits only, every count, gate, branch and verdict the
   record's** (with the numerals removed each equals its record, except where stated):
   - `I.PERIOD_SPEEDS1`: which mode is printed for the largest `|v_a|` (a tie at exactly `1.000000000`) and G2's worst
     central difference (`4.074e-10` here, `4.859e-10` recorded).
   - `I.float_frame_and_beat`: the frame's `max |Im tr/2|`, `1.1e-16` here, `2.2e-16` recorded.
   - `II.HELD_READS1`: nine residuals far under their bars (177 s here against the record's 1204.8 s).
   - `II.HELD_CHARGE1` gates 16 and 32, exact 16 and 32, plants 32: four residual lines each; every gate green and every
     plant convicted as recorded.
   - `II.HELD_CHARGE1.measure32`: 1508 of 3343 lines in fitted digits, and MS-2 counts 979 failing pairs of 4251 against
     the record's 988 (nine pairs at their bar); every gate and every BRANCH line (MS-1 AB-LINKED, MS-2 RHO-FAILS,
     MS-3 LIN-SOME, MS-5 N1-TOTAL) is the record's.
   - `II.BEAT_CYCLE1`: the plants and beat P hold the record's lines as a set (beat P: 36 nodes, the same set in both
     searches, the number II carries), in another order; beat S's unconverged search differs in its counts (2198 and
     4072 nodes here, 2207 and 4068 recorded; "the same set: false" in both).
   - `III.rate.L6`: only the header, which gained "(box per MOVING_READ1_AMEND2)" in `8c3b34b3` after the record was
     written.
4. **Not run: THREE-FAMILIES-1's gates and read** (tier C, KEYSTONE's other source; papers/III.md quotes none of its
   numbers). Arm B of the gates, nine beats on grids of 64, 128 and 256, single-threaded, reached 4 of its 27 grids in
   25 minutes under `nice -n 19` at a machine load of 4 to 5, so one run is over an hour, and the read reruns the gates
   in its folder: returned to the lead under CLAUDE.md's hour rule. The quoted digits `|O_h| = 48`, `|D_6h| = 24` and
   GC2's 27 of 27 printed before it was stopped, as recorded.

Every two-pass comparison holds: 26 lines byte-equal on the rerun, the other 10 equal once their elapsed-time fields
are removed (they print seconds).
