# REVIEW_2 of BEAT-SURVEY-2 (STAKE_DRAFT_v2.md)

Same limits as round 1: pointwise numpy only (rays, vertices, arithmetic), no cargo, no integral over F or any region on any candidate.
Reviewer scratch is in `.../scratchpad/rv/` (`gs2.py`, `gv.py`, `vtx.py`).

## A. Round-1 ids: closed or open

| id | round-1 point | status in v2 |
|---|---|---|
| 1 | "separated" never true | CLOSED (classes of equal predicted value; verified below that every class gap is large) |
| 2 | branch overlaps and holes | CLOSED for the branch table (exclusive and exhaustive, checked below); new holes in the outcome list: R2-2, R2-5 |
| 3 | instrument gates against beat gates | OPEN: the split is made, but G-L and G-D are listed on both sides and the outcome precedence is not defined (R2-2) |
| 4 | E1 fails on P | CLOSED (`D_j` form; P's non-log D at 1e-4 is `6e-6` against `3e-5`); one NOTE on scaling (R2-8) |
| 5 | `list[..5]` screw | CLOSED (Code owed, table header says general form) |
| 6 | G-L radius range | CLOSED |
| 7 | bar, level 4, `1e-3`, notation | OPEN: level 4 rule closed, `1e-3` deleted, notation closed; the `(J/3)^2` convention is not derived and can flip H against O (R2-4) |
| 8 | PP near-resonance | OPEN: the G-sing rule written for it fails P itself (R2-1) |
| 9 | code owed | CLOSED except the derivative self-check's sampling box (R2-7) |
| 10 | readings on `PV` | CLOSED in the readings section; contradicted by the outcome list (R2-2) |
| 11 | d family, G-V | CLOSED in kind; G-V's threshold false-fails 5 to 9 percent of generic draws (R2-6) |
| 12 | plant table | CLOSED except the claim that G-D catches the `3.0 * photon_w_band` plant (R2-7) |
| 13 | reading C | CLOSED |
| 14 to 19 | notes | CLOSED (tables recomputed again: every `X` and `PV` cell in v2 matches to the printed digits; spread, `C^1`, label, level 4 all entered) |

## B. New findings

### R2-1. BLOCKER. The G-sing near-resonance rule makes P itself outcome G

v2 G-sing: "the minimum over the fold, excluding balls of radius `0.1` about the axes, of `|Omega(-l) - pi|`. If it is below `0.05` the beat is G ... P's sampled value is `0.118`".
`0.118` was my one-direction sample `(0.3, 0.1, 0.95)`, not a minimum. Reviewer scan, 4,000 Fibonacci rays per beat, fold by bisection, balls of radius 0.1 and 0.2 (in `l`) about the six boundary points `+-(pi/J) e_a`:

| beat | min `|Omega(-l)-pi|`, ball 0.1 (at distance) | ball 0.2 | median `dev/dist` for `0.02 < dist < 0.3` |
|---|---|---|---|
| P | `0.0223` (0.117) | `0.0433` | `0.50` |
| b1 | `0.0856` (0.112) | `0.1841` | `1.70` |
| PP | `0.0041` (0.100) | `0.0144` | `0.076` |

P fails the rule (`0.0223 < 0.05`), so the banked gate beat is G and S1 is moot. The deviation is linear in the distance to the six points, so any absolute threshold with a fixed ball is just a threshold on the slope times the ball: `0.05 / 0.1 = 0.5` is P's own slope.
The real difference is the slope: PP `0.076` against P `0.50`, b1 `1.70` (PP's resonance funnel is 6.6 times wider than P's). That is a measurement of hazard, not a verdict on the quadrature.
Replace the near-resonance sentences of G-sing by:
> G-sing inventories the six boundary points and reports `s_res = median of |Omega(-l) - pi| / dist` over the fold for `0.02 < dist < 0.3` (P `0.50`, b1 `1.70`, PP `0.076`, reviewer scan). It does not set G. The arbiter is G-test (item R2-3).

### R2-2. BLOCKER. Per-beat outcomes are not unique: four combinations land in two outcomes, and precedence is undefined

Enumerated (every outcome pair that can both be true):
1. `PV` hits a class and G-C0 fails: readings section says "outcome O, with the rational difference reported"; the outcome list puts G-C0 in G. O and G.
2. C3 fails (not star-shaped, `C^1` breaks): C3 says N; G-F contains the same tests and says G. N and G.
3. b2: E1 shows the drift (N) while G-L, G-D must pass first for E1 to mean anything; if G-L fails at b2, E1's `D` is a wrong evaluator's number. N and G.
4. Covariant list with spread above `1e-6`: G; the same spread above `2e` on a non-covariant list: D; a list marked covariant whose screw fails is not run (branch 1), but at e2/e4 the "marked" status is itself a gate result. D and G at the edge.
Add, in the Outcomes section, a precedence and separate the two kinds of G:

> Order of decision for a beat, first that applies: **(1)** an instrument-validity gate fails (G-L, G-D, G-Ward, G-U, G-V, G-screw on a covariant list) on a beat with a bug-free list: branch 1 of the survey, not G. **(2)** a geometry or quadrature gate fails (G-F's NaN, sign-change and `C^1` tests, G-test, level 4 not confirming): outcome G. **(3)** E1 or a failed star-shape (the criterion C1, C3): N. **(4)** C2: D (non-covariant list only; a covariant list's spread above `1e-6` is G). **(5)** otherwise H(Q) or O on `PV`. G-C0 is a report, not a gate: `X` is compared to its reading beside the `PV` outcome; the difference is the finding, not a change of outcome.
And delete G-C0 from the G list in "Outcomes per beat" and from "Beat gates". G-C0 has no code in `lorentz3c_formula.rs` (the evaluator prints `PV` and `X` with the fixed `c0`); Code owed must say what computes it (the scale-`mu` origin integral of RESIDUE3 s.2 for the beat's readout) or the survey reports `X` against its reading and stops there.
G-L and G-D are listed as instrument gates "on P" and again as beat gates "on the beat". A G-L failure on PP is a wrong evaluator (every candidate has weight 1 per axis per frame, so the local form is valid for every list, including b2 with its own `N, J`), so it belongs to rule (1): treating it as "PP unreadable" lets an instrument bug masquerade as a geometry result.

### R2-3. FIX (recommended before freeze). PP "expected G" means the survey cannot answer the B, B', I question; make PP readable

If PP is G, branch 6 follows for B, B', I whatever happens: only PP separates them (B, B' coincide at every f = 3 beat; I and B coincide at every f = 3 beat; the other f != 3 beats are the non-covariant e2, e4). Covariant beats with `N != 3` are only `PP` and its mirror (the screw needs a cycle run of `3 n` frames), so there is no alternative beat. As written, S7 predicts that the survey's most informative question is unanswered before it starts. That is not useless-by-necessity: the readings differ at PP by a lot, and what limits the read is the quadrature, not the physics.
Facts that make PP readable:
- Class gaps at PP are `0.014650` (I against A=B) and `0.055950` (B' against I) in `X`; in `PV`, classes are `-2.50`, `-6.14`, `-20.01` (gaps `3.6` and `13.9`). Telling them apart needs `PV` to about `+-0.45` (`gap/8`), 7 percent of `PV_I`, not `2e` in PV (`0.087` at `e = 1.76e-4`).
- The fold's resonance is still six isolated points (`dev` linear in the distance, zero only on the axes), only with a funnel 6.6 times wider than P's.
Proposal (replaces S7's "expected G" and the near-resonance G):
> **PP is read in two tiers.** Tier coarse: `PV` within `gap/8` (in PV: `0.45`) of a class, readable when `|X^(3) - X^(2)| <= gap_min/16` and `|X^(4) - X^(3)| < |X^(3) - X^(2)|`. Tier fine: the bar `2e` as for every beat. A coarse hit supports its Q like a fine one and is reported with its tier. Tier is a property of the beat, set by which condition its levels satisfy.
> **G-test for PP carries a surface-peak function:** `T(l) = 1/((r - r_f(n))^2 + delta(n)^2)` on the beat's F, with `delta(n) = |Omega(-l_f) - pi| / |d Omega / dr|` from the located fold and resonance surfaces; its integral over F is known radially (arctan), the angular rule is tested on it to `2e-6` between the top levels. PP is G if and only if this test fails. That tests the quadrature on the actual hazard instead of predicting failure from a hazard index.
> **If G-test fails at PP**, the owed instrument is stated: radial panels graded toward `r_f(n)` from the scale `delta(n)`, and a boundary patch covering the whole fold, not six balls.

### R2-4. FIX. The bar `4.4e-5 max(1, J/3)^2` is a convention, and it can change an outcome between H and O; replace by two fixed tiers

Derivation attempt. (a) What scales: the origin core. `g_j` degree `-2` coefficient `c` scales as `J` under `l -> l/J`; the dropped-core term `c RMIN` is `3e-9` in `X` at P and `6e-9` at PP: negligible, and linear in `J`, not `J^2`. (b) The band: `PV` is invariant under rescaling `l` by `J` (`g` is degree `-3`), so with all length parameters scaled by `1/J` the relative error would be `J`-independent; but `RMIN`, `RHO1 = 0.08`, `RHO_C = 0.25`, `R_IN` are not scaled in the code, and the error is dominated by the layer `r > 1` and the six boundary points (record: 91.5 and 35 percent). For PP those parameters cover half the band, so the dependence on `J` cannot be derived without a run. (c) Therefore `(J/3)^2` has no derivation; it quadruples the PP window on a guess.
Does the convention matter? Class gaps against the bar (reviewer arithmetic, `e = 4.4e-5 max(1,J/3)^2`):

| beat | `J` | `e` | smallest class gap (`X`) | gap / `e` | `gap/(4e)` |
|---|---|---|---|---|---|
| b1 | 3 | `4.4e-5` | `0.006184` | 141 | 35 |
| d6 | 3 | `4.4e-5` | `0.02474` | 562 | 141 |
| d7 | 3 | `4.4e-5` | `0.07421` | 1,687 | 422 |
| d9 | 3 | `4.4e-5` | `0.37104` | 8,433 | 2,108 |
| PP | 6 | `1.76e-4` | `0.014650` | 83 | 21 |
| e2 | 2 | `4.4e-5` | `0.017558` | 399 | 100 |
| e4 | 4 | `7.82e-5` | `0.017558` | 224 | 56 |
So v2's "every gap exceeds `8e`" holds with margin 10 (PP) and up. This shows the convention can never make two classes overlap (any bar up to `gap/4` keeps windows disjoint: 21 times v2's `e` at PP, 35 at b1). It does not show the convention cannot change an outcome: a result at `PV` distance `3e` from a class is O at `e` and H at `2e`.
Replace the bar by fixed numbers and no `J` factor:
> A class is hit **fine** when `|X^(3) - x_class| <= 2 x 4.4e-5` (P's own level 2 to 3 change, no scaling with `J`). It is hit **coarse** when it is not fine but `|X^(3) - x_class| <= gap_min/8` for that beat (b1 `7.7e-4`, d6 `3.1e-3`, d7 `9.3e-3`, d9 `4.6e-2`, PP `1.8e-3`, e2, e4 `2.2e-3`; the classes at a beat are then disjoint). O is declared only beyond the coarse window. H(Q) carries its tier. Neither tier depends on a quadrature estimate of the beat's own error: the convention cannot change H against O, only fine against coarse, and both support Q. Level 4 confirms the same class at the same tier.
Coarse windows are `17.6` (b1), `70` (d6), `10.4` (PP), `50` (e2), `28` (e4) times v2's `e`, so a hit at the coarse tier is a weaker statement and is reported as such; an O is therefore a strong statement.

### R2-5. FIX. Branch table: exclusive and exhaustive as written, but Pmirror in `W` makes branch 2 nearly unreachable

Checked by enumeration: every assignment of {N, D, G, O, H(each class)} to b1 (7 outcomes), d6 (6), PP (7) and Pmirror (5), 1,470 combinations, lands in exactly one of branches 2 to 6 by the conditions as written; with all other beats the same logic (the conditions test `W`, `V`, any O, `R*` and are exclusive by construction). So the survey's branch is unique once outcomes are unique (R2-2).
The hole: P and Pmirror "add nothing to `R*`" but Pmirror with outcome H is in `W`, so `W` is non-empty and branch 2 ("P alone") cannot fire whenever Pmirror reproduces P (S4's expectation). Of the 1,470 combinations, 80 reach branch 2 as written, 106 if Pmirror's H is left out of `W`; the others with Pmirror H and all other beats N/D go to branch 6 as "five readings survive", which says nothing about the question. Change:
> `W` = the beats other than P with outcome H or O, **excluding Pmirror when its outcome is H**. Pmirror enters `W` only as O (S4's finding, branch 4).

### R2-6. FIX. G-V's threshold false-fails on correct builds

G-V: "differs from P's by more than `0.05` at three generic `(k, q)`". Reviewer: 300 random `(k, q)` in `[-pi, pi]`, block-summed spatial vertex of d6 / d7 / d9 against P: median `0.15 / 0.17 / 0.18`; fraction below `0.05`: `8.7 / 5.0 / 6.3` percent; minimum `0.0017 / 0.0039 / 0.0107`. Three draws all above `0.05` fails a correct build about 20 percent of the time for d6. Replace:
> G-V: over 20 generic `(k, q)` the largest max-element difference of the block-summed spatial vertex from P's is above `0.05`, and at `q = 1e-6` all 20 agree to `1e-9`.
(Reviewer's median `0.15` leaves a factor 3 above the threshold; the probability that 20 draws all fall below `0.05` is about `1e-21`.)

### R2-7. FIX. G-D: the relative bar is unstable at small `|B_j|`, the sample box leaves F, and the claimed plant catch is unsupported

(a) The drafter's change to `relB < 1e-4` is right in direction (my `1e-6` was inconsistent with P's own `1.4e-5`) but a relative bar misreads where the error comes from. From the banked table (`routeR_L3.txt` self-check, 10 points) the absolute error `|B(h) - B(h/2)|` is `1.6e-7` to `7.1e-6` at every `j`; the `1.4e-5` relative is `7.1e-6`-class absolute divided by `|B| = 0.113`. A bar `1e-4` relative fails a correct beat whose `B_j` happens to be near zero (a random draw can give `|B| = 0.001`). State it absolutely: `|B(h) - B(h/2)| <= 5e-5` (7 times P's worst `7.1e-6`) and `relA <= 1e-6`.
(b) `selfcheck` draws its 10 points in the cube `[-0.55, 0.55]^3` (`g.s(0.55)`). At PP the band has radius `0.52`, at e4 `0.79`, so points up to radius `0.95` lie outside F where `s < 0` and the check is meaningless. Draw the points in F of the beat (rescale by the beat's fold).
(c) "Catches a wrong `N` in `steps`": `steps` uses `3.0 * photon_w_band` only for `rho_res = min(t, 2 pi - t)`, the finite-difference step is `0.01 rho_res` (clamped to `[1e-13, 0.02]`), and the truncation error is `(h/rho_true)^4 / 30`. With a wrong factor of 2 in `rho_res` at an interior point the error is about `1e-9` relative or smaller; only a point within a few hundredths of the resonance sees it. Ten random interior points will not. Add to G-D ten points at radial fractions `1 - 1e-2` and `1 - 1e-3` of `r_f` along directions within `0.3 rad` of the six axes; or drop the plant's attribution to G-D.

### R2-8. NOTE. E1's small-`r` radii

E1 reads `D_j` at `1e-5` and `1e-4`. The non-log part is `c r/(4 pi)` with `c` (P: 0.8) scaling about linearly with `J` (derived in R2-4); at PP `D(1e-4)` is `1.3e-5` against `3e-5`, a factor 2.3. A beat with a coefficient five times P's would false-N. Use `r = 1e-5` and `3e-5` (non-log part `<= 7e-7 (c/0.8)`), keep `3e-5` as the bar, keep `|D(3e-5) - D(1e-5)| <= 3e-5`. Still `5e4` below b2's `1.5`.

### R2-9. NOTE. Other checks

- Readings `PV` column recomputed: P `-6.13581`, b1 A `-1.53395`, d6 `-12.27162`, d7 `-24.54323`, d9 `-98.17294`, PP `-2.50177 / -20.01415 / -6.13581`, e2 `-8.71034 / -4.35517`, e4 `-4.35517 / -8.71034`; all agree with v2. `(2 pi)^3 x 2 x 4.4e-5 = 2.18e-2`: agrees.
- Level 4 at P: `|X^(4) - X^(3)| = 5.5e-7 < 4.4e-5` and within `2e` of the formula (`6.4e-7`): the condition holds.
- Instrument versus beat gate lists are consistent otherwise (G-U, G-V, G-Ward, G-table, G-screw instrument; G-F, G-test, G-sing per beat), apart from G-L and G-D (R2-2).
- The branch table has no row for "branch 1 plus beat G": branch 1 wins; fine.

## C. What to do with PP, summarised

Make PP readable rather than expected-G: (1) drop G-sing's absolute near-resonance rule (it fails P); report the slope `s_res`; (2) let G-test with a surface-peak function decide G; (3) two-tier hit (fine `2 x 4.4e-5`, coarse `gap/8`), where PP's coarse window is `1.8e-3` in `X` (`0.45` in `PV`), large against its class gaps `0.0146` and `0.0546`; (4) state the owed quadrature (graded toward `r_f(n)` from `delta(n)`, patch over the whole fold) if the test fails. Then PP failing G-test is a finding about the instrument and the survey says in advance that B, B', I are then unseparated, instead of predicting it.

## Verdict

NOT CLEAN. Round 2: 2 BLOCKER (R2-1, R2-2), 5 FIX (R2-3 to R2-7), 2 NOTE (R2-8, R2-9). Round 1 ids: 15 closed, 4 open (3, 7, 8, and the PP half of 10).
