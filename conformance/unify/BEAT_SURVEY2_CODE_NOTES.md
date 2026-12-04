# BEAT-SURVEY-2 code notes

Written without being built or run (the stake is blind: no band integral was taken on any candidate beat). Expect compile errors. Files:
`engine/crates/holon-unify/src/lorentz3.rs` (constructors, unit tests) and `engine/crates/holon-unify/examples/lorentz3c_formula.rs` (evaluator,
gates, plants, table). Line numbers below are of the files as written. Nothing outside the stake's two files was touched.

## Usage

- `lorentz3c_formula run <level> <name>` (names: P Pmirror b1 b2 d6 d7 d9 PP e2 e4 PPrev S control; none is P; `rev`, `mirror` as before). d6, d7, d9 still run `survey_gates` first (Part 1 behaviour kept). `run` prints the old lines unchanged, then `X (P's c0)`, then `GATE E2 ...` and, on P at levels 2 and 3, `GATE G-P ...`.
- `lorentz3c_formula gates <name> [--only G-L,G-D,...] [--pchange x] [--plant p]`: every gate as `GATE <tag> <PASS|FAIL|NA|SKIP> <detail>` in the stake's run order. Save its stdout as `<name>_gates.txt`.
- `lorentz3c_formula table <dir>`: reads `<name>_L2.txt`, `<name>_L3.txt`, `<name>_L4.txt` (the `run` output), `<name>_gates.txt` (the `gates` output) and any `plant_*.txt` (a plant's `gates` output, which ends with `PLANT <p>: CAUGHT|NOT CAUGHT`); prints each beat's outcome and `SURVEY BRANCH n`.
- `test [name]` is now `gates <name> --only G-F,G-test`. `--plant <name>` works in every mode. `LORENTZ3C_THREADS` as before.

## Gate to function

| gate | function (example file) | note |
|---|---|---|
| G-P (S1) | `run`, line 881 (`BANKED_P` 873) | printed on P at levels 2 and 3; `table` re-checks both |
| G-U, G-V | `gate_u` 1180, `gate_v` 1194, `gv_check` 957 | NA off the d family; `survey_gates` 980 unchanged for `run` |
| G-Ward | `gate_ward` 1148 | 1000 random (q, k) |
| G-table | `gate_table` 1161; `classes_of` 792, `beat_params` 759, `expected_classes` 833 | |
| G-screw | `gate_screw` 1204 | covariant: below 1e-12; non-covariant: expected-fail, maximum over 1000 k must exceed 1e-3 |
| G-L | `gate_l` 1043 | |
| G-D | `gate_d` 1072 | |
| G-N | `gate_n` 1115; `steps_independent` 1103 | |
| G-F | `gate_f` 1282; `geom_stats` 1221; `rf_jump` 1241 | |
| C3 | `gate_c3` 1379; `soft_points` 1306 | star shape, 81^3 component, soft points; failing is N |
| G-test | `gate_test` 1527; `quad_pass` 1465; `tlin_exact` 1486; `brute` 1495 (gate A); `d_of` 1449; `peak_data` 1455 | |
| G-sing | `gate_sing` 1569; `dev_at` 1560 | inventory, `s_res` |
| E1 | `gate_e1` 1672; `shell_d` 1660 | |
| E2 | `run` (spread against 1e-6 or the window), `decide` in `table` | |
| readings, classes | `classes_of`, `x_window` 855, `gap_min_x` 849 | |
| table, branch | `decide` 1797, `table` 1886 | |

## Plant to switch

`Plants` 55, `plants_from` 69, `plant_expect` 89 (the gate each plant must fail). `gates` stops when the named gates have failed (except `split_merge`, which needs every other gate to pass) and prints `PLANT p: CAUGHT|NOT CAUGHT`.

| plant | where it acts |
|---|---|
| broken_reversal | `list_by_name` (P gets `broken_reversal_list`); G-screw here, G-P from `run 2` and `run 3` |
| control_covariant | `make_ctx` (`covariant` true for `control`); G-screw here, E2 from `run` |
| vj3, div3 | `derivative` 279 (the divisor of `B_j` is 3.0) |
| steps_n3 | `steps` 264 (3.0 for `N`) |
| rin1 | `make_ctx` (R_IN stays 1.0) |
| cut112 | `make_ctx` (`cut = 1.12`); `gate_f` (`rmax <= cut`), `brute` (the shell cut) |
| cap06 | `make_ctx` (`scan_steps = 60`) |
| split_bad | `list_by_name` (the second central half of d6 is `.4`) |
| split_merge | `list_by_name` (d6 gets P's list) |
| table_frames | `classes_of` (A formed from `f`) |

## Where P's constants are kept by an explicit branch, and where P is bitwise unchanged

- `keeps_p_constants` (105 area): P, d6, d7, d9 and the old `rev` keep `R_IN = 1.0`; a general rule (0.9 x the minimum first-fold radius, about 0.94) would change P's inner ball and the whole point set. Every other beat uses the ray scan (`first_fold_range`, `make_ctx`). **Ambiguity: Pmirror** is not on that list (the stake says `R_IN = 0.9 x` the scan for every beat but gives the d family P's constants by "same F"); Pmirror therefore runs with the scanned `R_IN` (about 0.94). If the stake means P's 1.0 for it, add it to `keeps_p_constants`.
- The fold scan: P's old loop was `0..60`; it is now `0..scan_steps` with `scan_steps = ceil((2 pi - R_IN)/0.01)`. The loop exits at the first sign change, so P's arithmetic is identical (its fold is at 1.047 to 1.066, found in at most 7 steps). `cap06` sets 60.
- `N`, `J` enter as `ctx.n as f64` and `ctx.j`: at P `3.0` exactly (the `alpha` sums are exact binary fractions), so `3.0 * photon_w_band`, `/ 3.0` in `B_j` and `exp(-3 mu)` are the same operations. `gen_points` was refactored only by moving the direction rule verbatim into `dir_rule`; the wedge points now carry `tag` 2 (`par_sum` reads only `tag == 1`).
- The legacy `test` (box `[-1.1, 1.1]^3`, `n = 200`, `1.12` cut, levels 1 to 4) is replaced by the general gate A (item 5); P's own gate-A box is now `1.05 x r_max` with `h <= 0.01 r_min`. The old P output of `test` is not reproduced.

## Ambiguities and the reading taken

1. **G-L relative residual**: relative to the largest `|local form|` over the three `j` at the point (a zero of one component would otherwise divide by zero). The 5-to-20 ratio is the maximum over the same 20 directions at `r = 1e-3` against `r = 1e-4`.
2. **G-D**: radius is 0.3 to 0.9 of `r_f(n)` (10 LCG directions); `relB` is not gated, only the absolute `|B_j(h) - B_j(h/2)|`.
3. **G-N**: "independent" means `N w_B = 2 asin sqrt(1 - s^2)` straight from `s` (no `photon_w_band`, no `N`); the `N` the stake names enters only through `steps()` under test. The 50 near-axis points alternate the radial fractions `1 - 1e-2` and `1 - 1e-3`.
4. **vj3 and div3** are the same line in this code (`b[j] = -dc.im / divisor`): the stake lists `v_j = 3 p_j` and the divisor `3.0` as two faults, and in the evaluator the only place where the relation `v_j = J p_j` enters `g_j` is that divisor. Both switches install 3.0 there; they are indistinguishable in effect (both caught by G-L). `ladder` computes `v_j` from the walk, so it carries no 3.
5. **`ladder`**: only `Z = exp(-N mu)` is generalised; `Z_B = exp(-1.8 mu)` and `p = 0.8 mu` keep P's numbers (the stake does not say how they scale).
6. **`run`'s quadrupole check** keeps the `N = J` form; at b2 it reports a spurious nonzero, as the stake says.
7. **G-F**: the C^1 check runs six full great circles (three coordinate planes, three diagonal planes) at 1e-3 rad, about 6,283 steps each, not literally 2,000 steps; the "jump" is the change of the slope between consecutive steps. The "no ray returns NaN" assertion in `gen_points` already existed; it now names the ray. `r_max <= cut` replaces `<= 1.12` (`cut` infinite unless `cut112`).
8. **C3** is its own gate line (not part of G-F): fine scan (step 0.001, 600 rays) for a second sign change, the `81^3` component against the star set (box `1.05 r_max`, star cut `1.01 r_max`), and soft points (a `41^3` grid scan of local minima of `1 - s` outside `|l| < 0.1`, refined by pattern search; a point counts if `1 - s < 1e-12` and `|l| > 0.05`). The stake gives no bar for the soft-point search; this is mine. `table` treats C3 failing as N (and as an instrument fault on P).
9. **G-test**: volume and `Int 1/(r^2+0.01)` between levels 3 and 4 to 1e-9 **relative** (the stake says "to 1e-9"); the peak is `1/|l - (pi/J) e_0|^2` on the whole point set; `T` and `T_lin` are summed over the wedge points only (`tag` 2) with the production weights; `T_lin`'s exact radial integral is summed over `dir_rule(level)` directions and printed against the rule at each level (the bar is the level 3 to 4 change). Fine-tier bar on a non-P beat: `max(5e-6, 2 x pchange)` with `pchange` from `--pchange` (P's printed "observed change", the larger of the `T` and `T_lin` changes); without it the floor 5e-6 is used and the line says so. On P the bar is the cap 2e-5. Level 4 at P and b1 is about 10^8 points held in memory, as the old `test` already did.
10. **G-sing**: zeros of `dev` on the fold are found from local minima (below 0.1, within 0.12 rad) of a 6,000-ray Fibonacci scan plus the six axes, refined by an eight-direction pattern search to `dev < 1e-13`; a zero counts below `1e-6`. PASS needs six on the axes and none off them. `s_res` uses the same 6,000 rays, `dist` the Euclidean distance from `l_f` to the nearest `+-(pi/J) e_a`.
11. **E1**: Gauss-Legendre sphere rule `nth = 26`; the dropped-core estimate is `4 pi` times a 3-point rule in `ln r` over `[1e-6, 8e-6]` of `D_j`, over `6.39` (the same shell as `run`'s `inn / 6.39`).
12. **G-screw** takes the existing `screw_residual_list` (the smaller of the two senses of `R`); "both directions" is that `min`. For a non-covariant list the test is the maximum over 1,000 `k`.
13. **G-table** takes `m` from the stake's table, not from the list (so `split_merge` is caught by G-V only); `f` is checked against `frame_blocks`. PPrev and S carry A, B, B' only (I and C n/a): the stake's tier table gives their `gap_min` that way but prints no class row.
14. **Readings availability** (`beat_params`): b1 has no I; PP has no C; e2, e4, PPrev, S have neither; b2 and control have none (their outcomes are N, D or G, or O if read).
15. **Window**: fine `2 x 4.4e-5` in `X`, coarse `gap_min/8`; the class test and the spread use `X` (equal to the `PV` test, which differs by the constant `(2 pi)^3`). The reading of a beat is the mean of `X_0, X_1, X_2` at level 3; "E2 spread above the window on a non-covariant list" is D.
16. **Order of decision in `table`**: rule 1 (instrument gates, plus on P G-test, G-F, C3, G-sing, E1, G-P, E2, and any `plant_*.txt` saying NOT CAUGHT), rule 2 (G-F, G-test, G-sing failing; a covariant spread above 1e-6; level 4 present and not confirming), rule 3 (E1 or C3 failing: N; needs no run), rule 4 (D), then H or O, which is PENDING until levels 2 and 4 are present. Readability is checked only when level 4 exists, so an N or D at level 3 does not wait for it.
17. **Pmirror**: H is excluded from `W`; O enters `W`. `R*` is the intersection over the H beats in `W` of `Q` plus the beat's n/a readings; with no H beat in `W` it is all five (branch 4 then needs an O).
18. **Patch radii**: `patch_radii(J) = (0.08, 0.25) x min(1, 3/J)` is used only by the dead `gen_points_patches`; it equals the constants for `J <= 3`. `centres(J)` uses `pi/J`; `test`'s peak uses `pi/J`.

## Not built (owed by the stake)

- Item 12, the origin constant at beats other than P (`c0_beat`): not built, as the stake says. `X (P's c0)` is printed with P's `c0`.
- No `todo!` was left: every gate has a reading above. The weakest are items 8 (soft-point bar), 9 (the 1e-9 and `--pchange`) and 10 (the zero search); say if the stake meant otherwise.

## Unit tests (structure and arithmetic only, no integrals)

`lorentz3.rs` `survey2_list_tests` (2304): sub-step axes and weights per block, labels in matrix order, block count, `J`, for b1, b2, Pmirror, e2, e4, PP, PPrev, S and the d family (typed from the appendix). Example `tests`: the class table against the stake's printed seven digits, the P row, gaps and windows, tiers, `J` and `N` of every list, the `table_frames` plant breaking the P row, the patch radii. Run with `cargo test -p holon-unify --lib survey2` and `cargo test -p holon-unify --example lorentz3c_formula`.
