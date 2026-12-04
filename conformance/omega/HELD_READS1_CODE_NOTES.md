# HELD-READS-1 code notes

Written with the instrument, before it was compiled or run. Nothing in the code was run at lattice 32 (or anywhere): the instrument was written without cargo, rustc or any computation. Expect compile errors. The stake (`HELD_READS1_STAKE.md`) is frozen and untouched.

Files (paths from the repository root; the line numbers are those of the file as written and will drift once compile fixes go in):

- `engine/crates/holon-closure/src/held_reads.rs` (library, exported in `src/lib.rs`), with unit tests on lattices 12 and 16 and a 4-point flavour lattice only.
- `engine/crates/holon-closure/examples/held_reads1.rs` (runs the gates, the null reads, the rows, P1 to P7, the plants).
- `engine/crates/holon-closure/examples/period_speeds1.rs` (edited: the quaternion walk, `phase`, `period` and the central-difference speed now come from the library; the body and the printed output are unchanged).
- `engine/crates/holon-baryo/src/walk.rs` (`trace_pb`, `trace_pb_stride`) and `engine/crates/holon-baryo/examples/held_ticks1.rs` (G2, G8, C3, plant viii). These live in `holon-baryo` because `holon-closure` has no path to the two-sector walk (the dependency runs `holon-baryo -> holon-closure`, dev-only). `held_reads1` therefore does not print the tick rows; it points to `held_ticks1`. A `holon-baryo` dev-dependency in `holon-closure` would merge them; I did not add one (no new dependencies).

Run: `held_reads1 [LATTICE] [--threads N] [--max-beats M]`; `held_reads1 plant <i|ii|iii|iv|v|vi|vii|ix|x|xi|xii|xiii|xiv|all>`; `held_ticks1 [plant viii]`.

## Where each gate, derived statement, prediction and plant is implemented

`L` = `held_reads.rs`, `E` = `held_reads1.rs`.

| item | implemented at |
|---|---|
| G1 thirds at the words | `E:phase1` G1 line (`E` ~224), numbers from `L:dtable`/`DTable::f` (`L` 1506 to 1540), places via `L:p_places` (1415) |
| G2 ticks | `held_ticks1.rs` (G2 FRAME-SIXTEEN-1 and FRAME-THIRDS-1 lines) |
| G3 RENT-CUT-1 as a row | `E:phase1` G3 line (~283): `L:rent_run` (1355), `RentRun` (1259), `rent_run_groups` (1288) |
| G4 the returns | `E:phase1` G4 line (~301): `L:period_labels` (561), `census_counts` (565), `left_alone` (570), `at_rest` (585) |
| G5 DIAL at the words | `E:g5_fit` (124), `E:zfit_places` (103), `E:phase1` G5 line (~269); targets `E:DIAL2_Z` (117) |
| G6 (a) (b) (c) | `E:phase1` lines G6(a) ~233, G6(c) ~234, G6(b) ~253; reference code `L:p_sequential` (1466) |
| G7 census | `E:phase1` top (~190 to 216); `L:class_labels` (1367), `census_counts` |
| G8 tick width | `held_ticks1.rs` (`hand`, `old_sixteen`, `old_thirds`, `trace_pb` in `walk.rs` 16 and 22) |
| G9 place rotation | `L:g9` (1558); `E:phase1` G9 line (~287); `L:beat_from` (271) |
| G10 (i) | `L:filter_persisting` (531), `L:persists` (372); `E:phase1` G10 (i) (~389) |
| G10 (ii) | `L:predict_persists` (386); `E:phase1` G10 (ii) (~413), over every not-free (mode, place, read) triple |
| G10 (iii) | `L:g10_beats` (407); `L:FreeTable::min_sin` (482); `E:phase1` G10 (iii) (~394) |
| null-read gate | `E:phase1` null line (~442) |
| D1 | `L:d1_scan` (851), `beat_matrix` (807), `eig_moduli` (119); `E:phase1` D1 lines |
| D2, D2b | `L:rho_ss_closed` (890), `rho_cut_closed` (917); `E:phase1` D2 and D2b lines (rows loop, ~345 to 375) |
| D3 | `d1_scan` fields `max_mod`, `max_mod_nonorigin`, `origin_mod`; `E:phase1` D3 lines (~311, ~313, ~216) |
| D4 | `L:Held::pump_momentum` (1219); `E:phase1` D4 line (~322) |
| D5 | not run (stake) |
| D6 | `E:phase1` D6 line (~215) |
| D7 | same as G9 |
| D8 | `E:phase1` D8 line (~440) |
| D9 | `E:phase2` D9 line (490), with G5 |
| C1, C2 | `E:phase2` (491, 492) |
| C3 | `held_ticks1.rs` (C3 rows) |
| C4 | `E:phase2` (~567 to 587), `L:second_diff` (1380) |
| C5 | `E:phase2` (~495 to 514) |
| Result A, A-flat / A-varies | `E:phase2` (521 spread, 566, 568) |
| Result B, B-exclusive, B-off-word-only, word-exclusive | `E:phase2` Result B loop (~620 to 675); `L:exclusive_in` (492) |
| B-structural | `E:phase2` (664 to 668), `L:triple_total` (503) |
| Result H, H-same / H-costlier | `E:phase2` (~592 to 616), `L:spectrum` (1839) |
| Result Hs, Hs-aligned | `E:hs_rows` (754), branch at 824 to 829 |
| P1 to P6 | `E:phase2` 682, 685, 693, 697, 699, 702 |
| P7 | `E:phase2` 706 to 749; `L:speed_ranges` (612), `group_velocity_beat` (208) |
| B0 | `E:main` (~1093) |
| plant i | `E:run_plant` "i" (869) |
| plant ii | "ii" (876); `L:d1_scan` with `tilt`, `Held::with_groups(.., tilt)` |
| plant iii | "iii" (884); `Held.pump_early` |
| plant iv | "iv" (890); `Pump::Skew` |
| plant v | "v" (900); `Pump::Marked`, `MARK_FACTOR = 1.3` |
| plant vi | "vi" (916); `L:beat_cut` (292), `g9(.., cut = true)` |
| plant vii | "vii" (921) |
| plant viii | `held_ticks1.rs plant viii` (`trace_pb_stride`) |
| plant ix | "ix" (931); `g5_fit` with all three axes |
| plant x | "x" (936) |
| plant xi | "xi" (966); `L:persists_skipped` (402) |
| plant xii, xiii, xiv (both halves) | "xii" | "xiii" | "xiv" (987 on) with `flag_report` (853) |

## Ambiguities, and the reading taken

1. **Time order and the place.** The stake does not say which end of `beat(true, k)`'s product is first. I take the quaternion product as `T14 ... T1 T0` (newest on the left), so the time order is frame `[0,1,2]`, `[1,2,0]`, `[2,0,1]`, which is also the order of RENT-CUT-1's `SUBS`. Place `p` = `p` sub-steps done before the read; `beat_from(k, p)` is the product started at `p`. The reverse reading would map place `p` to `15 - p` in the spinor table, and P4's asymmetric `E = 8, 2, 2` would read mirrored (`2, 2, 8`). If P4 fails with that mirror, this is the cause.
2. **Cone modes.** A mode with `|v| < 1e-12` (the beat is the identity up to sign) leaves every state alone. MASS-PERIOD-1 skips them and so do I: they are counted free at no place for no read, and their number is reported (`ft.cone`). Counting them would put them at the words and break P1.
3. **Free test.** `sin theta = |v x n| / |v| < 1e-9` (relative). MASS-PERIOD-1 used `|v x n| < 1e-12` absolute; the classification is the same at the stated nearest misses (`4.5e-3`).
4. **The spinor read and the overlap.** The read of the spinor has `e = exp(-h)`, `h = 0.02`, as RENT-CUT-1: the Bloch component along `n` is kept, the rest multiplied by `e`. The start is the Bloch vector `n`. The overlap of G10 is `(1 + r . r_free)/2` with `r_free` the unrotated-by-the-read evolution from the same start; for small `theta` its loss is `N h sin^2(theta)/2`, the stake's figure. `persists` iterates the map with the quaternion-matrix formula; `predict_persists` builds the matrices by Rodrigues and powers them by squaring, so the two are independent.
5. **G10 lengths.** (i) and the filter that defines `F(p, n)` use 4000 beats (as the stake's (i)); `N` is used for (ii), for the persistence reported with flagged modes, and for P7. (iii) is a statement about `N`'s definition; the code prints `sin theta_min`, `N`, and `N h sin^2/2` and checks the last is at least `1e-6`. `--max-beats` (default 2,000,000) refuses a run whose `N` is larger and then reds (iii).
6. **Derived checks as gates.** D1, D2, D2b, D3, D4, D6, D7, D8 are evaluated in the gate phase and any red goes to B0, because the plants table names D1, D2, D4 as the gates the plants must turn red. D9's bar is not stated: I use G5's `2e-6` (through G5) and print `F(0)`, `F(15)`.
7. **A-free, A-none.** The frozen text calls them "instrument checks only" and never defines them. Not implemented; the instrument checks that stand are D2, D2b and the H gate.
8. **Which rows decide the branches.** A-flat/A-varies and H-same/H-costlier are decided on the half-offset unmasked rows (RENT-CUT-1's carrier). The full-lattice rows, and the rows by period class, are printed beside them and do not decide.
9. **Flavour classes.** Each flavour mode is labelled with the frame period and the beat P period of the spinor quaternion at the same `k` (half-offset `k` is the odd-`m` subset of the 32-lattice). Both labelings are run at once as groups (bits 0 to 8 frame, 9 to 17 beat P, 18 all). A class with fewer than 8 modes prints EMPTY. By the census the frame classes 1 and 2 (4 modes) are EMPTY on the full lattice; the beat P classes (8 modes) are not.
10. **Half-offset class rows.** If the census finds a half-offset class with 8 or more modes (the stake expects none), the instrument prints a NOTE and does not print that table (the groups are run). Not implemented further, as the stake treats it as unexpected.
11. **Column 5, `eps*`.** Not defined in the stake. I print the swinging drive's response `|z|(p)` at `eps = 0.05` for `p = 1..14` and three axes, and C5's ratio at `0.05` and `0.025`. No `eps*` is claimed.
12. **Charge table.** `F(p)` is `D(p)/D(15)` with `D = T (P(p) - P(0))`; the two-point (T 256, 512) and three-point (256, 512, 1024) estimates are both printed; C1, C2 are evaluated on the three-point one (the stake does not say). `Q = -F` (b = 0).
13. **G6 (a), (c).** Compared on `P(p)` (the mean `f . n`) at `T = 256` against DIAL-1's own sequential loop (`p_sequential`, a port of `dial1.rs`'s loop), bar `1e-12`. (c) is the same comparison at `15 j/5` for `j = 1..4`, which evaluates to `3, 6, 9, 12` exactly.
14. **G6 (b) bar.** "Ten times the measured difference at the nearest integer place" is ambiguous at `f = 0.5` and is zero at places 0 and 15 (where `F` is `0` and `1` by construction). I use ten times the larger of the two-point/three-point differences at the two bracketing integer places `i` and `i + 1`, and the three-point `F` on both sides.
15. **G5.** The fits `z` are DIAL-2's `E_b` (T = 512, 1024): `z_1` is the fitted `dF(5)`, `z_2` is `dF(10) - dF(5)`, `z_3` is `-dF(10)`, each component to `2e-6` against DIAL-2's printed table. The "all three axes alike" half uses the swinging drive of the same strength and four phases and takes the largest `|F - F_undriven|`.
16. **Combs.** A comb of `m` reads is at `15 j/m + phase` mod 15 inside one beat that starts at sub-step 0, with the pump at the beat's end. In the flavour carrier they are `m` read maps and `m + 1` turn segments (`Held`, `beat_matrix`). In Result Hs (spinor) "free at every place of the comb" is taken literally as defined: the beat started at each comb place is free along the same axis (each place's own single-read beat), and "passing G10" is each place passing the 4000-beat persistence. No joint `m`-read map is built for the spinor.
17. **Hs combs.** Distinct combs are `s` classes mod `15/m`; the code checks the counts `15, 5, 15, 3, 5` and prints agreement. `C(m, s)` sums the intersections over the three axes (a mode cannot be free along two axes at one place); the diagonal's `C` is separate, in brackets.
18. **P7.** The speed is `|v|` (the vector of the three central differences). Comparison (a) is the mode's `|v|` against the min and max of `|v|` over all non-cone beat P modes of its period at the lattice in use, by `speed_ranges` (the `period_speeds1` path); (b) against the printed `|v|` ranges for periods 3 and 6, tolerance `1e-6`. The "along one axis" ranges are printed for orientation and not tested. A free mode whose beat period is not 3 or 6 fails both.
19. **Eigenvalue moduli (D1, D3).** `eig_moduli` finds a real root by bisection and the other two from the deflated quadratic. For a nearly double root the moduli are only good to about `1e-8`, so D1's bar `1e-12` could in principle read red on a correct instrument at a degenerate mode; the origin is exact (identical matrices at every place). If D1 reds on a non-origin mode, check that first.
20. **Momentum.** The Nyquist plane (`k = pi`, no partner) is given signed momentum 0, so the symmetric lattice cancels exactly; the pump is `0 < k_1 < pi` (signed) for plant (iv).
21. **G3.** The four-decimal shares and the rate `3.567e-3` are compared as formatted strings (the record's print precision); `rho_ss` to `1e-12`, rent over `rho_ss` to `0.001` in percent.
22. **D2 on masks.** The closed form takes a mask, but the check runs on the unmasked rows (group "all"); the class rows are printed, not closed-form checked.
23. **H gate.** `m = 1` equals the single read at `p = 0` is run as a gate; `m = 15` as "a read after every sub-step" is not separately gated (the comb function is unit-tested to give `0, 1, ..., 14`).
24. **Lattice argument.** `held_reads1 N` with `N != 32` uses `N` for the spinor lattice and `Lattice::Small { l: N, half: false }` for the flavour "full" lattice; every comparison with a record number at 32 (G4, G7's table) is skipped and says so. The half-offset flavour lattice stays 16.
25. **Plants.** (ii) tilts sub-step index 2 (the first frame's middle step) about an axis `0.3` rad from flavour z in the x-z plane; checked at place 5 (D2) and over all modes (D1). (iii) pumps right after the first read. (v) multiplies the pump by `1.3` when the held place is 5 or 10; it uses the 4000-beat held value, not the full run. (vii): "30 half-cells per axis" is read as 15 modes per axis (the record's own plant (i), "periods 5 and 15"). (xi) is shown on 4000 modes of the diagonal read at place 7 rather than the full G10 run. (xii) to (xiv) inject modes (ids beyond the lattice) into the geometry free sets of the true survey. (xiv) runs both its halves (the word-place half also as `xiv-word`, the same run).
26. **Signatures that differ from section 3.** `shares` takes a `threads` argument; `free_set` is `free_along(k, places, n)` with a read axis vector; `persists` takes the vector and `h`; `Held::with_groups` and `rent_run_groups` are added so that one pass gives every period class (the modes do not couple). `Lattice` has a `Small` variant (tests, lattice argument). `holon-closure/src/held.rs` and `spinor.rs` of section 3 are one file, `held_reads.rs`.
27. **Not implemented.** Column 7 (later), D5 (not run), the odd-parity words, the kernel tier. No `todo!` was needed: everything the stake asks for had a text to build from, subject to the readings above.

## Estimated cost of the staked run (lattice 32, 4 threads)

- Spinor: 32,768 modes x 15 places x 6 reads; free table by 16 quaternion products per (mode, place): seconds. G10 (ii): about 2.9 million (mode, place, read) triples, each iterated for `N` beats (`N = 4000` unless `sin theta_min < 1.1e-5`), 3x3 matrices, plus a matrix power each: about 1.2e10 beat steps, a few minutes. G10 (i), P7, Hs (about 100 distinct places x 4 reads): small.
- Flavour: 3x3 maps per mode. D1 scan: 32,768 modes x 16 places of 3x3 products and eigenvalue moduli, seconds. Rent runs: 39 rows (16 integer places, 15 real places, 8 combs) x 2 lattices, each 25,000 beats (4000 held, 2 x 6000 push, 5000 cut, 4000 restore). Full lattice: 32,768 modes per beat, one rotation per segment (single read: 2; combs: `m + 1`) plus the reads and the group sums: of the order 8e8 mode-beats per single-read row (10 to 15 s of one core), comb rows several times that; about 15 to 25 core-minutes in all for the full lattice, so roughly 5 to 8 minutes wall on 4 threads (an estimate, not measured). Half-offset lattice rows: one eighth of that.
- DIAL: the charge table runs 77 places (16 integers, 15 real, 45 offsets, 15) over T = 256, 512, 1024 on 4,096 modes; G5 and C5 about 30 swinging-drive tables; about a minute or two wall.
- Memory: under 100 MB.
