# WORLDS-CENSUS-1: code notes

The stake (`WORLDS_CENSUS1_STAKE.md`) is frozen and unedited. This file says what the instrument computes, every reading taken where the stake is open, and what is not implemented.
The instrument was built and unit-tested; no gate, stage or plant was run by its author.

## Where the code is

| file | content |
|---|---|
| `engine/crates/holon-unify/src/lorentz3.rs` | `Cut`, `Kind`, `World`, `CutList`, `CutPlants`; `enumerate_cuts`, `offset_classes`, `enumerate_worlds`, `refinement_edges`, `beat_cut_list(_plant)`, `beat_frames_list`; `shift_invariant`, `word_bits`, `walk_quat`, `omega_quat`, `speed_vec`, `speed_max`, `reflect_world`. The wrapped-frame generalisation of `vertex_phi_frame`, `screw_residual_list`, `ward_residual_frames_opt`, `photon_w_band`, `aliased_phase`, `n_frames`, `contact_w`, `loop_impl_w` (`is_wrapped`, `frame_count`, `slots_from_labels`). Tests `worlds_census_tests`. |
| `engine/crates/holon-closure/src/held_reads.rs` | `split_place_n`, `beat_from_n`, `survey_free_n`, `free_along_n`, `gvec_n`, `cum_n`, `p_places_n`, `d_places_n`, `dtable_n`, `shares_n` (the old entry points are wrappers); the bridge `subs_from_matrix_list`; `survey_rotations`, `census_reads`, the Z class, `overlap_survey`, `set_s90`, `set_s368`, `scan_a`, `scan_b`, `scan_c`. Tests `census_tests`. |
| `engine/crates/holon-unify/examples/lorentz3c_formula.rs` | census names (`<kind>c<hex>o<n>`, `NUc<hex>`), `run_core` (prints nothing, returns `PV`, `X`, `PV_in`, `PV_out`), `e1_values`/`e1_ok`, items made `pub` so the driver can include the file. `run` prints the old lines plus one `PV_in`/`PV_out` line. |
| `engine/crates/holon-unify/examples/worlds_census1/` | the driver: `main.rs` (`count` and dispatch), `util.rs`, `faults.rs` (30 plants), `stage0.rs`, `stage1.rs`, `gates.rs`, `families.rs`, `plants.rs`. |
| `engine/crates/holon-unify/Cargo.toml` | `holon-closure` added as a dev-dependency only (the library keeps zero dependencies; the examples link it). |

Not edited: `holon-baryo/src/walk.rs`, `holon-baryo/src/lib.rs`.

Output directory: `WORLDS_CENSUS1_DIR`, default `../conformance/unify/worlds_census1_runs` (the driver runs from `engine/`). Threads: `LORENTZ3C_THREADS`, default 4 (the driver sets it when unset; the evaluator's own default of 16 is untouched).

## Subcommands

- `count`: the census table of G-COUNT, cumulative in `N`: cuts, kind C worlds, kind R new, the raw `3m` count, 294 edges, 2,142 pairs, palindromic 16/11/8.
- `gates [--cheap]`: the 26 gates in the stake's order, each printed as `GATE <tag> PASS|FAIL|SKIP <numbers>`, written to `gates.txt`. `--cheap` skips the three that need a band integral (G-L1, G-Part1, G-REV) unless their cached record exists. A FAIL is B0: `stage1` refuses to run while `gates.txt` is missing or holds a FAIL, and runs kind R only after `GATE G-WRAP PASS`.
- `stage0 [--max-m n] [--cuts hex,hex]`: for each of the 128 cuts, one file `stage0_cut_<hex>.txt` (skipped if present: resumable by cut) with one `K` line (K1, K2, K3, K5-type numbers, weights, `F`, G-F same, cone count) and one `W` line per world of both kinds (W1a numbers, W2 numbers, W4a, W4b counts per read at the three word places and the sorted free-mode list of the diagonal read, W5 numbers, `|Z|`, `w_o`, the two word counts, `b` = W1a and W2 and W4a). Also per cut `census_cut<hex>_free.txt` (free modes at every place for every read) and `census_<name>.txt` per world. When all cuts with `m <= 9` exist: the overlap matrix on the 789 kind C worlds (`census_overlap.txt`) and the shared sets with `S90`/`S368` (`overlap_sets.txt`). When all 128 exist: `shift_invariant` over the `2^21` masks (`shift_scan.txt`). Always rewrites `census_passsets.txt`.
- `stage1 <1|2|3|nu> [--kind C|R] [--max-m n] [--limit n]`: the band integral. `bands_L<lev>.txt`, one `B` line per world appended as it finishes; a world already present is skipped. Level 1: kind C worlds with `m <= 9` plus the 12 classes of the full mask `0x7f`, after the G-L1 check on P; level 2: worlds whose level-1 spread is at most `1e-6`; level 3: the test set (27 C, 23 R); `nu`: the seven different-per-frame lists at level 1.
- `families`: reads the stage files and prints and writes the branch of every family (`census_families.txt`, lines `FAM <id> <branch> <numbers>`); a family whose records are missing reads `UNREAD`.
- `plants [name|number] [--cheap]`: installs each plant as a fault switch and runs each check named in the stake's table; CAUGHT when every named check is red. Writes `plants.txt`.

## Readings taken (the stake is open or silent)

1. **Offsets rotate the matrix-order list left by `o`.** `U_o = V^-1 U V` with `V` the product of the first `o` entries of the base list. The carrier (time order) and the survey (matrix order) are related by place `p` (matrix) = place `n - p` (time); the bridge `subs_from_matrix_list` is a pure function and a test checks it against `SUBS`.
2. **Kind R list.** The list of `(R, c, o)` is the same rotated list as `(C, c, o)`; only the clock differs. Its slots are `j, j+m, j+2m`, `j = (m - o) mod m`, and the labels travel with the entries, so the first and last runs share one label. A wrapped list has `frame_count = runs - 1`; the loop code treats the wrapped first run as a frame at time position `N`, with no scalar vertex and the Ward gauge value shared with the last run. `R` at `o = 0` is the kind C list, bit for bit.
3. **G-WRAP "every position".** Read as: every kind R world of every cut with `m <= 9` (all offsets), six random `(k, q)`, four gauge vectors (three unit, one generic). The plant `R_end_slot` is convicted structurally: its list has four frames, so `frame_count != 3` is red before the residual is formed.
4. **W4a for kind C** reads the world's own carrier, `F(m)` and `F(2m)` from its place 0 (a kind C world at `o != 0` computes its own carrier; the cost is one `dtable_n` per world). For kind R it differences the base carrier at `o + m j` from `o`.
5. **W4b** reads the diagonal read's free modes at matrix places `o, o+m, o+2m` of the base list's rotation survey; the same for both kinds. Counts for all six reads are recorded.
6. **`w_o = 3 (F(o+1) - F(o))`** from the cut's base carrier. A kind R world records the same `w_o` as the kind C world at that offset.
7. **W5 and G-SPEED-ALL**: the 32-lattice plus 1000 fixed random `k`, central difference `h = 1e-5`; `max |v_a| <= 1 + 1e-6` and `| |v_a| - 1 | < 1e-6` at the three axis waves; additionally G-SPEED-ALL requires the attained maximum within `1e-6` of 1 (this is what convicts plant 27, whose bar is 1.5). Plant 27 also inflates the speeds by 25 percent, so that its loose bar has a fault to hide.
8. **G-SPEED** period-3 range uses the walk's own quaternion (not `held_reads::group_velocity`) with step `1e-6`, so plant 9 acts on it.
9. **G-K** is K2, K3 and K6-zeros on every cut, and K5 (E1) on the four test cuts; K5 on every cut is a per-world condition W2, written by stage 0. K4 is G-V's second half. K6's volume of `F` is not computed (it would need the point generator; the six zeros `s(k) = 0` at `(pi/J) e_a` are). G-F is run as its own gate over all 128 cuts.
10. **G-b2**: E1 on `b2` must fail and `max |D|` must be within `0.01` of 1.5.
11. **G-SHARE**: the carrier `F` of `SUBS` by `dtable_n` against the stake's six numbers; the "old numbers bit for bit" check compares `shares` with `shares_n(SUBS)` at place 5.
12. **G-REL** reads P's base carrier: `F(7) - F(2)` and the W4a form for `(R, P, 2)`; plant 24 puts the absolute form in W4a.
13. **G-W** compares the weights in use with the recomputation from the cut's own `F` (plant 21 takes another cut's weights; plant 13 drops the factor 3).
14. **G-HELD-OFF** reads the diagonal free count at the first word place of `o = 1`, matrix place 1 (plant 25 reads place 0).
15. **G-Z, G-OVERLAP** run on 8 and 4 worlds respectively on the 32-lattice. "modes in Z are never counted as shared" is checked as `outside_z + |Z| = 32768`. Plant 28 counts Z modes as outside, so it fails both.
16. **G-REFINE**: the diagonal read's free set at the 15 places of P, embedded by position in every cut, equals P's. Plant 19 embeds one place off.
17. **G-REV**: `max_j |X_j(rev, mirror) - X_j(P)| <= 5e-9` at level 2 (reading of "the banked agreement") and without the mirror above `1e-6`. The `rev` runs are cached in `bands_L2.txt` under `rev` and `rev+mirror`.
18. **G-REM**: `T*_P` is computed by `tstar(totals, idx, leak)` from a four-element table; with P's total set to NaN it must stay finite and equal.
19. **G-SCAN**: the synthetic record has a constant column, a rest-constant column with one lone row, a zero-mean column and an ordinary one; the scanned column list must equal the stake's list (`families::SCANNED`). Plants 20 and 30 act on the list, plant 29 on Scan B.
20. **Plant 11 (`axis_bias`)**: `X_1` read as the second axis (`x[1]`), raised by `2e-7` after the band record is read.
21. **Plant 23 (`R_end_slot`)**: the wrapped frame is split into two frames (two labels), so `ward_residual_frames` has four runs. **Plant 14**: a fourth slot at `3m` is added to the slot list.
22. **Level 1 survivors.** Level 2 runs the worlds whose level-1 spread is at most `1e-6` (the stake predicts all do). Kind R worlds are integrated when stage 0 says `b` (W1a, W2, W4a).
23. **Full mask `0x7f`** is run at level 1 for all 12 classes of kind C.
24. **Family 1.** `PV(c,o)` is the axis mean of the three `PV_j`; kind R at `o = 0` reads the kind C record. A candidate is conserved when it is not above `0.109` at level 2 (when level 2 is present) and at most `2.18e-2` at level 3; `T_S` uses `|T_S(c) - T_S(c')| / max(m, m')`. The per-cut level 2 to 3 change is printed with the verdict under twice the largest change.
25. **Family 2** follows the stake's formula with `omega_o` of the first conserved candidate; `T*_c` is `gates::tstar`.
26. **Family 3**: `I` is the spread of the axis mean of `PV_in` over the 27 kind C test worlds at level 3. The shared sets are `group_shared` of the overlap survey over the groups `(all 789)` and `(P's five offsets)`; `A_all` and `A_P` are compared with `S90` and `S368` as sets (missing and extra counts).
27. **Family 4b**: a class "holds" p2 when W4b is true, p6 when `|X(o+1) - X(o)| <= 1e-7`, p4 and p5 when it is the unique extremum by more than `1e-7`. p4 uses level 3 on the test cuts, level 2 elsewhere. Classes are compared across cuts by position `x` ("the same class in every cut"). X is the axis mean, kind C.
28. **Family 5** counts a pair for each position of `c` present in `c + x` (so the 2,142 are the sum of `m(c)` over edges); the full mask is compared at level 1 against every cut that has the position (screen `1e-6`).
29. **Family 6** uses `B` = W1a, W1b (level 1 spread `<= 1e-6`, level 2 `<= 1e-7`), W2, W4a. A world with no band record is counted as unread, not as failing.
30. **Family 9**: price columns over the 50 test worlds, count columns over all `m <= 9` worlds; Scan B skips `X`, `PV`, `PV_in`, `PV_out` (named in Families 3, 4, 5); Scan C sets are the three word-place counts of each of the six reads. `overlap_frac` is each world's overlap with P (`Cc00o0`).

## Not implemented, or implemented thinly

- **K6 volume of `F`** is not computed (reading 9). The G-K line says so.
- **The orbit table of the offset map `S`** (Family 4, "recorded with the price at each step") is not a separate file; the per-world level files carry the same numbers and `census_<name>.txt` the stage-0 side.
- **p5** is read for the eight palindromic cuts with `m <= 8` and needs level 2 for their refinements (all of `m <= 9`).
- **Q-lines**: `families` prints Q2, Q3 and Q5 as numbers; it does not print a verdict for the predictions (the stake owns them).
- **G-test, C3, G-sing** on every cut: not run (G-F same, which makes them P's own, is). They are run by `lorentz3c_formula gates` on P and the four test cuts.
- The wrapped-list integrand has no independent time-domain reference; G-WRAP checks the Ward identity, which is the stake's own gate for it.
