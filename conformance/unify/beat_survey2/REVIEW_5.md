# REVIEW_5 of BEAT-SURVEY-2 (STAKE_DRAFT_v5.md), confirming read

Same limits: pointwise numpy only, no cargo, no region integral on any candidate. Scratch `.../scratchpad/rv/app5.py` builds every list from the appendix text alone (templates and explicit lists, not the draft's `lib.py`).

## A. REVIEW_4 fixes

| id | status |
|---|---|
| R4-1 surface-peak bar | CLOSED: P's cap `2e-5` fixed now (the branch-1 clause can fire); the fine bar is `max(5e-6, 2 x P's change) <= 4e-5`; coarse `1e-3` with the reason (budget `0.227 / 2.50 = 9` percent, `1e-3` is `90` times inside). One wording point: "it can fail on P" is not so (the bar is at least twice P's own change); the cap is what can fail on P. Harmless, say "the cap can fail on P". The cap `2e-5` is `8.9` times P's banked `1/d^2` peak change `2.25e-6`; that figure belongs to a different function (the `1/|l - c|^2` peak), so the cap is a stated number, not a measured one: it is P's row that tests it |
| R4-2 E1, E2 on P | CLOSED: rule 1 names them; the other beats' E1 (rule 3) and E2 (rule 4) are stated |
| R4-3 Code owed | CLOSED in structure: paths, 12 numbered items, 15 plant switches (table rows and item 4 agree), box, radii, run order, quantity locations. Checked below; three points left (R5-1 to R5-3) |

## B. Appendix lists against the candidates table (scratch, 300 random `k`, general screw by first block, `R` and `R^+`)

| name | sub-steps per frame | `N` | total | weights per axis per frame | screw | table |
|---|---|---|---|---|---|---|
| P | 5 | 3 | 15 | `(1, 1, 1)` | `9.2e-16` | `1.1e-15` |
| Pmirror | 5 | 3 | 15 | `(1, 1, 1)` | `1.2e-15` | `1.1e-15` |
| b1 | 3 | 3 | 9 | `(1, 1, 1)` | `8.0e-16` | `7.8e-16` |
| b2 | 3 | 3 | 9 | `(0.5, 0.5, 0.5)` (`J = 1.5`, the plant) | `9.6e-16` | `8.9e-16` |
| d6 | 6 | 3 | 18 | `(1, 1, 1)` | `1.2e-15` | `1.3e-15` |
| d7 | 7 | 3 | 21 | `(1, 1, 1)` | `1.2e-15` | `1.2e-15` |
| d9 | 9 | 3 | 27 | `(1, 1, 1)` | `1.3e-15` | `1.4e-15` |
| PP | 5 | 6 | 30 | `(1, 1, 1)` | `1.1e-15` | `1.3e-15` |
| e2 | 5 | 2 | 10 | `(1, 1, 1)` | `2.0` | `1.96` |
| e4 | 5 | 4 | 20 | `(1, 1, 1)` | `2.0` | `1.96` |
| PPrev | 5 | 6 | 30 | `(1, 1, 1)` | `1.7` | `1.79` |
| S | 5 | 6 | 30 | `(1, 1, 1)` | `1.8` | `1.94` |
| control | 5 | 3 | 15 | `(1, 1, 1)` | `2.0` | `1.99` |
Sub-step counts, `N`, totals, weights, covariant against non-covariant: all agree with the candidates table (non-covariant residuals differ in the second digit only: different draws of `k`, same order, all above `1e-3` by `3` orders). The explicit d6, d7, d9 lists written out in the appendix equal the template build exactly (checked element by element). `max |U_d(k) - U_P(k)|` over 200 random `k`: d6 `7.8e-16`, d7 `9.0e-16`, d9 `1.3e-15`. PPrev ("P, then its reverse in time": P's blocks reversed leftmost, labels `5 4 3`) and S (matrix order as written) are as the table's rows; S's order convention is a different crate's and S is a known-bad, so its matrix-order reading cannot change an outcome (the screw fails either way).
Gate A box numbers: b1 `1.05 x 1.3597 = 1.43` (v5 `1.43`), PP `1.05 x 0.526 = 0.55`, `h <= 0.01 x 0.5236` gives `n = 211` (v5 "about 211"): correct. Patch radii `0.25 x 3/J`: PP `0.125`, e4 `0.1875`: correct; the PP balls (`0.5236 +- 0.125`, down to `r = 0.40`) still overlap the inner shells (`R_IN = 0.47`): the rule states the `(1 - chi)` weight is applied there.

## C. Whole read: remaining defects

### R5-1. FIX. Gate A (the brute-force volume check) is not a named gate; the `box_p` plant points at "G-test (volume)"

G-test lists the volume and `1/(r^2 + 0.01)` "to `1e-9`" between levels, the `1/d^2` peak, and the surface-peak tests. The brute-force midpoint comparison (`test`: level 4 against a uniform grid, `3e-3`) is the only check that sees a wrong box or a wrong `in_f`, and the code owed generalises its box, but no gate in the stake says it must pass. `box_p` (box left at `[-1.1, 1.1]^3` on b1, whose `F` reaches `1.36`) is therefore caught by nothing named, which by the stake's own rule is branch 1 (a plant not caught). Add to G-test: "**gate A**: level 4 against the brute-force midpoint grid of the generalised box, volume and `Int 1/(r^2 + 0.01)`, each within `3e-3` relative". Then `box_p` fails gate A on b1 (the grid misses the volume beyond `1.1`).

### R5-2. FIX. `grade_six_balls` is the production grading at PP, not a fault

The plant "PP quadrature graded toward six balls only" is caught by "G-test (surface peak)". Production `gen_points` grades toward the six boundary points. If PP passes the surface-peak tests (the stake's hope), this plant is not caught, and not catching a plant is branch 1; if PP fails them, PP is G and the plant duplicates it. v3 had the condition "if the surface-peak test is failed"; v5 dropped it. A plant must be a degradation of production that the test is known to be able to see. Replace the row:
> `grade_no_fold`: the radial dyadic grading toward `r_f(n)` switched off (uniform radial panels in the wedge), run on **P** (not PP); caught by the surface-peak tests at the fine bar (`T` between levels 3 and 4 moves by more than `4e-5`) and by the `1/d^2` peak test. Its being caught shows the tests have teeth on the real hazard.
Add the matching switch name to item 4 and to the `--plant` list. The row `grade_off_axes` (grading moved off the axes, run on P and b1) and `rho_p` (`RHO1`, `RHO_C` left at `0.08`, `0.25` on PP) have the same exposure to a silent non-catch: neither failure is derived in the stake. State for each plant, in the table, why it must fail (a pointwise fact, or "to be shown before the freeze by the rule's own printed value on P") or mark it "teeth check, reported; not-caught is reported and the owner decides", not branch 1. The other 13 plants have derived failures (`vj3`, `div3`, `steps_n3`: wrong local form or wrong `hz` at `N = J = 6`; `rin1`: `s <= 0` on the sphere at `r = 1 > 0.52`; `cut112`: `rmax 1.36 > 1.12`; `cap06`: scan to `1.6 < 2.05`; `split_bad`, `split_merge`, `broken_reversal`, `control_covariant`, `table_frames`: pointwise).

### R5-3. FIX. The `1/d^2` peak bar is not tiered, the surface-peak bar is

v5 gives coarse beats `1e-3` on the surface-peak tests and leaves `5e-6` on "a `1/d^2` peak at a boundary resonance of this beat" for every beat. The coarse reading needs only about `9` percent of `|PV|` at PP and `eps |PV|` bounds the cost of a relative peak error `eps`; a `5e-6` peak test on PP (patch radii changed, funnel `6.6` times wider) can G a readable beat on a bar `2 x 10^3` times stricter than the budget, which is the objection REVIEW_4 made to the surface-peak bar. State: "the `1/d^2` peak bar is `5e-6` on fine-tier beats and `1e-3` on coarse-tier beats, P's row printed first". (The `1e-9` smooth tests need no tiering: they converge spectrally.)

## D. Notes

- The branch table is unchanged and re-run: 1,470 assignments of b1, d6, PP, Pmirror, each in exactly one branch (2: `106`, 3: `2`, 4: `850`, 5: `184`, 6: `328`).
- `X` windows in the bar section remain the same windows in `PV` under the PV-only staking.
- G-test's surface-peak tests need level 4's point set (a rule, not a run); run step 3 puts them before the beat's levels 2, 3: stated as such, fine.
- After R5-1 to R5-3 no run lands in no branch or two, every bar has a failing configuration (S1, S2, G-U, G-V, G-L, G-D, G-N, G-table, G-screw both ways, E1, E2, cap `2e-5`, the tier windows, readability, gate A), and a writer holding the stake and the two source files has the lists, the switches, the box, the radii, the order and the quantity locations.

## Verdict

NOT CLEAN. 0 BLOCKER, 3 FIX (R5-1 gate A not named, R5-2 `grade_six_balls` plant ill-defined with two underived plants, R5-3 `1/d^2` peak bar not tiered), 4 NOTE. Each is one table row or one sentence; the appendix lists, tier assignments and numbers are verified.
