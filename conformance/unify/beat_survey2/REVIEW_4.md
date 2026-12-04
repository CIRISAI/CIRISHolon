# REVIEW_4 of BEAT-SURVEY-2 (STAKE_DRAFT_v4.md), the confirming read

Same limits (pointwise only, no cargo, no region integral on any candidate). v4 was diffed against v3 and then read whole.

## A. REVIEW_3 fixes

| id | status |
|---|---|
| R3-1 G-test, G-F, G-sing on P | CLOSED: rule 1 now names them; a failure on any other beat is rule 2. (E1 and E2 on P are not named: R4-2) |
| R3-2 peak bar `2e-6` | CLOSED: `5e-6`, with P's `6.719985125 -> 6.720000248` quoted (change `2.25e-6`, `2.2` times under the bar) |
| R3-3 surface-peak shape | CLOSED: `T = 1/(r^2 D^2)` with the real `D = (pi - w_B) + (pi - Omega(-l))`, and `T_lin` with the exact radial integral `(1/b)[1/dev - 1/(dev + b(r_f - R_IN))]` (checked: it integrates `1/(dev + b x)^2` over `x in [0, r_f - R_IN]`); the quoted `b` values reproduce (`P (1,1,1)`: `2.84 + 2.27 = 5.1`; `PP (1,1,1)`: `5.93 + 5.71 = 11.6`; `11.6/5.7 = 2.0`, "twice as narrow") |
| R3-4 G-C0 | CLOSED: G-C0 removed everywhere (grep: only the change log mentions it); the plant row is gone; the table row, reason 7, the readings section, the decides paragraph and Code owed all say the origin constant is untested and `X` is `PV` rescaled with P's `c0`; the owed function is named as work, not as a gate |
| R3-5..7 notes | entered (`0.544`, `0.0706001`, `gv_points.txt`, PP table) |

## B. Whole read

**Runs in no branch or two: none found.** Outcome rule order (instrument validity, then G, N, D, then H or O) makes each beat's outcome unique; the branch table's conditions are exclusive and exhaustive (re-run: 1,470 assignments of b1, d6, PP, Pmirror: branch 2 `106`, 3 `2`, 4 `850`, 5 `184`, 6 `328`, total `1,470`). The v4 edit to rule 1 puts P's G-test, G-F, G-sing failures in branch 1 only. A beat not run is "G or not run" in branch 3's text.
**Bars that cannot fail:** S1, S2, G-U, G-V, G-L, G-D, G-N, G-table, G-screw (both directions), E1, the level 4 condition, the readability condition, the class windows: each has a stated failing configuration (a plant or an expected miss). Two exceptions, one of them new:

### R4-1. FIX. The surface-peak bar cannot fail on P, and is the fine-tier bar applied to a coarse-tier beat

"The bar of the surface-peak tests is `max(5e-6, 2 x P's own observed change on T)` ... P must pass ... or the bar is invalid and the survey stops (branch 1)."
(a) The bar is at least twice P's own change by definition, so P passes by construction: the branch-1 clause is vacuous, and a large P change (say `1e-3`) would silently produce a bar that PP's test cannot fail. Add: "if P's observed change on `T` or `T_lin` exceeds `2e-5`, the survey stops (branch 1); the bar is therefore at most `4e-5`."
(b) PP is read at the coarse tier (error budget `|X^(3) - X^(2)| <= gap_min/16 = 9.2e-4`, i.e. `0.227` in `PV`, about `9` percent of the smallest class `|PV| = 2.50`), yet PP is declared G if its test misses `5e-6` to `4e-5` relative. A relative error `eps` on the peak integrand costs at most about `eps |PV|` in `PV` (the peak share of the integral is `35` percent at P), so the test as staked demands about `10^3` times the accuracy the coarse reading needs, and PP's wide funnel (`dev/dist` `0.010` to `0.094`) will plausibly miss it while being readable. State a bar per tier:
> The bar of the surface-peak tests is `max(5e-6, 2 x P's observed change)` on fine-tier beats and `1e-3` relative on coarse-tier beats (`1e-3` is `90` times inside the readability budget `0.227/2.50`); P's row is fixed first as above. PP is G if and only if its test misses its tier's bar.

### R4-2. FIX. E1 and E2 run on P are not in rule 1

Rule 1 names G-test, G-F, G-sing on P; S1 and G-L/G-D/G-N run on P first and E1 says "run on P first (banked) and print `D` beside the bar", but a P failure of E1 or E2 falls under no rule (P is not a candidate beat; E1 failing is N, which the branch table does not read for P). Edit rule 1: "... and **E1 and E2 run on P**".

### R4-3. FIX. Code owed is not complete for a writer who has only the stake and the two source files

The two files are `engine/crates/holon-unify/src/lorentz3.rs` and `engine/crates/holon-unify/examples/lorentz3c_formula.rs` (the stake gives no path; give both, in full, at the top of Code owed). What a writer cannot do from the text:
1. **The lists are not all defined.** Constructors are named; the stake defines P, Pmirror, e2, e4, control, PP only in the candidates table and in prose for the rest. Missing: the exact `Sub` sequences for b1 and b2 ("orders as P": the three entries are `o[0], o[1], o[2]` of `F(2,0,1)`, `F(1,2,0)`, `F(0,1,2)` in matrix order, `alpha = 1` or `0.5`); **d6, d7, d9** ("central step split", "outer halves `.25 .25`, central `.25 .5 .25`" is ambiguous: the reviewer-checked sequences are, per frame with axes `(o0, o1, o2)`: d6 `(o0 .5)(o1 .5)(o2 .5)(o2 .5)(o1 .5)(o0 .5)`; d7 `(o0 .5)(o1 .5)(o2 .25)(o2 .5)(o2 .25)(o1 .5)(o0 .5)`; d9 `(o0 .25)(o0 .25)(o1 .5)(o2 .25)(o2 .5)(o2 .25)(o1 .5)(o0 .25)(o0 .25)`); **PPrev** ("P then its reverse": matrix order and labels: `beat_rev_list()` blocks with labels `3..5` then P, as the scratch `lib.py` has it, or the reverse; the stake must pick one and say that frame labels are distinct per block); **S** ("the six orders `123 231 312 321 213 132`": 1-indexed, to be taken as the matrix-order frames `[[0,1,2],[1,2,0],[2,0,1],[2,1,0],[1,0,2],[0,2,1]]`; they live in `beat_cycle1.rs` of another crate, not in the two files). Add an appendix with the list for each name (axis, alpha, frame label), generated from the scratch `lib.py` and checked against the screw and U columns of the candidates table.
2. **Plant switches.** The Plants table runs faulty configurations (`3.0 * photon_w_band` in `steps`, `v_j = 3 p_j`, the divisor `3.0`, `R_IN = 1.0`, the `1.12` cut, the `0.6` scan cap, d6 with `.5 + .4`, `beat_split_list` returning P's list, grading moved off the axes, six-ball-only grading). The code owed deletes those constants, so nothing can restore them. State: "`PlantOpts` (or a `--plant <name>` argument) gains one switch per row of the table that re-installs the old value", and list the names.
3. **The `test` gate A box is hard-coded** (`lorentz3c_formula.rs` `test`: midpoint grid on `[-1.1, 1.1]^3`, `n = 200`, `in_f` bisection on `1 < r < 1.12`, tolerance `3e-3`). For b1 (`r_f` to `1.36`) the box is too small; for PP (`F` radius `0.52`, grid step `0.011`) the volume's boundary error is about `h/r_f` times larger. Add: "box half-width `1.05 x` the measured maximum `r_f`, `n` chosen so `h <= 0.01 x` the measured minimum `r_f`, the tolerance kept at `3e-3`, and the `in_f` shell test replaced by the measured `[r_min, r_max]`".
4. **`RHO1`, `RHO_C`.** "Fitted to P's boundary ... re-measured per beat" gives a writer nothing to do (the `0.43` in the header comment is only a comment; the patches use `fold_along` bisection). Give the rule: `RHO1 = 0.08 x 3/J`, `RHO_C = 0.25 x 3/J` for `J > 3` (PP `0.04`, `0.125`; `e4` `0.06`, `0.1875`), unchanged for `J <= 3`; the balls must stay disjoint and inside the inner region (check printed); and the inner ball applies the `(1 - chi)` weight.
5. **Run protocol.** "Run on P first and print P's row before any other beat is read" needs an order: G-L, G-D, G-N, G-U/G-V (lists), G-F, G-test, G-sing, E1, E2 on P; the printed P rows are the bars of record. State it as a sequence of numbered steps and what each prints; also that level 4 is run only for beats H or O at level 3.
6. **Where each gate's quantity lives.** `steps` is private to the example; G-N needs `hz, hp` from it (same file, fine) and an independent `rho_res`; G-sing needs `omega_of` and `walk_matrix` (public in `lorentz3.rs`); `T` needs `r_f(n)` (`fold_radius`), `dev`, `b` by differentiation of `photon_w_band` and `omega_of` along the ray: say "central differences, `h = 1e-6`".
7. **`ladder` mode and `pt`/`rg1` modes** use `beat_list()` through `Ctx`; the `Ctx` list is chosen by name, so these modes follow; no change needed beyond `run <level> <name>`.
With items 1 to 6 added a writer needs nothing outside the two files and the stake.

## C. Notes

- The tiers table, the PP side-by-side and the gap numbers in v4 equal what REVIEW_3 recomputed (`0.544`, `0.0706001`, `8.83e-3`, `2.19`).
- `X` windows in the bar section are fine under the PV-only staking: the `-2/3` shifts `X` by a constant, so a window in `X` is the same window in `PV`.
- The text "(b) a star-shape failure: N ... G-F hygiene tests give G" is consistent with C3 and G-F.

## Verdict

NOT CLEAN. 0 BLOCKER, 3 FIX (R4-1 surface-peak bar, R4-2 E1 and E2 on P, R4-3 Code owed). Each is an edit, not a redesign; after them the stake is clean.
