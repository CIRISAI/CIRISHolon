# PRICE-FORM-1 stake: is the coefficient 32/9 on the frame's own cut, and what rule the other cuts follow

FROZEN 2026-12-06 (committed alone at 0861b58b, merged at 3538d6a8). Committed alone before route R's level 5 or the FP check is run, and before WORLDS-CENSUS-1 prints any level-2 value for a world other than P, d6, d7, d9. Arithmetic marked (scratch) was done
while drafting, in `open2/price/` (`targets.py`, `rules.py`, `freeze_table.py`, `win.py`, `counts.py`, `level5.py`); review in `open2/price_review/` (`PRICE_FORM1_REVIEW.md`, `check.py`), applied 2026-12-06. Nothing here was built or run. Reads `STEELMAN.md` (floor 4),
`conformance/unify/LORENTZ3C_ROUTE_R.md`, `BEAT_SURVEY2_STAKE.md`, `BEAT_SURVEY2_PART1_RESULTS.md`, `lorentz3c_runs/geometry/RESIDUE1.md`, `RESIDUE2.md`, `REGION.md`, `NODES.md`,
`WORLDS_CENSUS1_STAKE.md` and `WORLDS_CENSUS1_RULINGS.md`, all on `origin/main`.

## The question

For the frame's own cut (P: 5 sub-steps per frame, offset 0) the band price in units of `1/(16 pi^2)` is matched by `(32/9) ln 3 - 2/3`. The `ln 3` and the `2/3` are derived; the
`32/9` is measured (`3.555463` at level 4 against `3.555556`). The other cuts pay less, and the counts staked for them in BEAT-SURVEY-2 (readings A, B, B', I, C) did not hold.
This stake has two tests. **The main test** asks whether the coefficient on the frame's own cut converges onto `32/9` when route R is run at a fifth resolution. **The secondary test**
writes down, before the census's level 2 is read, which rules the price of the other cuts might follow, and measures how the cuts' prices are built from P's steps. **The secondary test
cannot derive `32/9`; whether the frame's own count (five bits, three frames) holds on P is the main test's job.**

**The coefficient.** For any world write `y = 16 pi^2 X` (with P's `c0`) and `A = (y + 2/3) / ln 3`. Since `X = -[(2 pi)^-3 PV + c0]` and `c0 = (2/3)/(16 pi^2)`,
`A = -2 PV / (pi ln 3)`: **`A` is the band integral rescaled and holds no assumption about a cut's origin constant** (BEAT-SURVEY-2 reason 7; that constant is not tested at other cuts).
A rule for `A` is a rule for `PV`. Every comparison below is made in `X`, the census's printed unit, through `X = (A ln 3 - 2/3)/(16 pi^2)`; the map is affine, so sums and differences
carry over unchanged.

## The main test: our cut at the fifth resolution

**The hypothesis, in the research lead's words: "it is 5 bits 3 steps".** The coefficient of `ln 3` is `2^5/3^2 = 32/9` on the frame's own cut, the cut on which a word is read: five places
per frame, three frames. Finer cuts split the places, the count no longer applies to them, and that is why they pay other prices. On this reading the secondary test's COUNT-NONE is expected
(the count belongs to P alone) and is not evidence against it. The test is P at offset 0, read by route R at a resolution finer than any yet run.

**Seen before freezing.** Levels 2, 3 and 4 of route R on P are banked and read by the drafter, as are the second instrument's quoted values (axis means, scratch, `level5.py`):

| | level 2 | level 3 | level 4 |
|---|---|---|---|
| points | `11,400,000` | `60,450,624` | `95,551,488` |
| logged time | `194 s` | `1045 s` | `2549 s` |
| band integral `I` (axis mean) | `-6.12468544` | `-6.13551264` | `-6.13564862` |
| coefficient `A = -2 I/(pi ln 3)` | `3.549110` | `3.555380` | `3.555463` |
| axis spread of `I` | `1.2e-6` | `1.4e-6` | `1.4e-6` |
| step from the level before | | `-1.0827e-2` | `-1.3599e-4` |

The reading `I* = -(16/9) pi ln 3 = -6.13580852` (`A* = 32/9`). The level-4 gap `I4 - I* = +1.599e-4` (`9.27e-5` in `A`). A second instrument's integrals, `-6.14191, -6.13887,
-6.13734` at three angular levels, are quoted in `LORENTZ3C_ROUTE_R.md` as approaching `I*` from below; they are quoted in the record, and their run record is not on main.

**What the code allows (read on `origin/main`, `engine/crates/holon-unify/examples/lorentz3c_formula.rs`).** `level(k)` has arms for `k = 1, 2, 3` and a catch-all `_` that returns level 4's
rule (`nth 34, panel 0.25`); `dir_rule` maps `nth 12, 18, 26` to dyadic depth `m = 6, 9, 12` and everything else to `m = 15`, Gauss–Legendre order `ng = 6`. **There is no level 5: `run 5`
today would rerun level 4 point for point.** The point count is `6 (2 (m+1) ng)^2` directions times `ceil(ln(R_IN/RMIN)/panel) ng + (m+1) ng` radial points; it gives the logged
`11,400,000`, `60,450,624`, `95,551,488` exactly (scratch). The step from level 3 to level 4 changed only the dyadic depth (`m` 12 to 15, both for the directions toward the six axes and for
the wedge's panels toward the fold); `ng`, the inner panel and `R_IN` stayed. The step from 2 to 3 also changed `ng` (5 to 6) and the inner panel (0.5 to 0.25), so level 2 is not on the same
sequence and is not used to extrapolate.

**Level 5, defined now.** A new arm continuing the level-3-to-4 step: dyadic depth `m = 18` (a new `nth` key mapped to `(18, 6)` in `dir_rule`), `ng = 6`, inner panel `0.25`, `R_IN = 1.0`.
Directions `6 x 228^2 = 311,904`; radial points per direction `336 + 114 = 450`; **`140,356,800` points**, `1.469` times level 4's (scratch). Memory, not points, binds: `gen_points` holds every point
(40 bytes) and then flattens the per-thread vectors, so level 5 holds about `5.6 GB` with a transient peak near `11.2 GB`. It runs through grace-sched with `--peak 12` (GB), beside the
census under that cap or after the census's stage 2. Levels 3, 4, 5 then form one sequence in `m = 12, 15, 18` with everything else fixed. Every panel edge of level 4 is an edge of level 5 (dyadic edges
`2^-i`, `i <= 15`, are kept), so every level-4 point on a panel above `2^-15` (in the direction coordinates and in the wedge) is a level-5 point with the same weight.

**The parts the sequence does not refine.** The Gauss–Legendre order `ng = 6` and the inner panel `0.25` are fixed along levels 3, 4, 5, and in `gen_points` one `ng` (from `dir_rule`)
sets the direction panels, the inner log panels and the wedge panels together. Their error is not measured by the sequence; two arms measure it.
- **FP, the radial arm.** On level 2's `60,000` directions (direction `ng 5`), the band integral by level 4's radial rules (inner `56 x 6`, wedge depth 15 with `ng 6`: `336 + 96 = 432` per
  direction, `25,920,000` points) and by refined radial rules (inner panel `0.125`: `111 x 8`; wedge depth 15 with `ng 8`: `888 + 128 = 1,016` per direction, `60,960,000` points);
  `D_FP` is the difference (`86,880,000` points in all, `0.909` of level 4).
- **FP-dir, the direction arm (review M-B2).** At fixed `m = 12`, direction `ng 6` against direction `ng 8`, both with level 4's radial rules (inner `56 x 6`, wedge `13 x 6`: `414` per
  direction). The `ng 8` arm has `6 (2 x 13 x 8)^2 = 259,584` directions and `107,467,776` points (`1.125` of level 4); the `ng 6` arm is level 3's direction set with `414` per direction,
  `60,450,624` points. `D_dir` is the difference.
Both arms need the radial Gauss order and the wedge depth decoupled from the direction rule in `gen_points` (code owed).

**The census does not cross-check level 5.** Level 5 is P at offset 0 on route R's evaluator; it shares no output with WORLDS-CENSUS-1, whose G-Part1 reads levels 2 and 3 only.

**The second instrument (ruling, 2026-12-06).** Its three values appear on main only as quoted in `LORENTZ3C_ROUTE_R.md`; there is no run record, code or level schedule for it on
main (searched by the drafter under `holon-unify`, the LORENTZ-3C amendments and run reports, and by the session lead). **It is not used in any branch condition.** Its quoted values are
printed beside the result, labelled "quoted in the record, run record not on main". Owed, outside this test: locate or rerun the second instrument and bank its run record.

**New code, written after the freeze and before any run.** None of the following exists on main: the level-5 rule (a new `level(5)` arm and the `dir_rule` key mapping to `m = 18`,
`ng = 6`); the radial Gauss order and the wedge depth decoupled from the direction rule in `gen_points`, used by FP and FP-dir; and the test-function run at `m = 9, 12, 15, 18` used by
G-CAL. They are written after this stake is committed and before level 5, FP, FP-dir or G-CAL is run. G-OLD, G-COUNT5, G-SUB, G-FP and G-CAL are their gates, and plants M1 to M6
test them.

### (i) The prediction

Level 5 moves the band integral toward `I*` and the coefficient toward `32/9`: `I5 < I4`, `q` in `(0, 1)`, and the extrapolated `A_inf` within its error of `32/9`. In numbers (scratch, from the rule below
applied to the seen `I3`, `I4`): if the sequence is geometric with ratio `q = d45/d34`, the extrapolated value lands on `I*` when `q = 0.540`, which needs **`I5 = -6.135722`** (`A5 = 3.555505`,
a step `d45 = -7.3e-5`). For comparison, before the run: `q = 1/8` gives `I5 = -6.1356656` and `I_inf = -6.1356680` (`A = 3.555474`); `q = 1/4` gives `I_inf = -6.1356940`
(`A = 3.555489`); `q = 1/2` gives `I_inf = -6.1357846` (`A = 3.555542`). The hypothesis is a slow approach (`q` near one half); a fast one (`q` near `1/8`) stops near `-6.13567`, `1.4e-4`
above `I*`. **The predicted outcome needs `q` near `0.54`** (by `level5.py`).

### (ii) The rule and its error, fixed before the run

On the axis means `I3`, `I4`, `I5` (each the mean of the three axes):

- `d34 = I4 - I3 = -1.35986e-4` (seen), `d45 = I5 - I4`, `q = d45/d34`.
- **Extrapolation (Richardson with the order read from the three levels, i.e. Aitken's rule):** when `0 < q < 1`, `I_inf = I5 + d45 q/(1 - q)`.
- **Error:** `E = |d45 q/(1 - q)| + |D_FP| + |D_dir| + s5 + |c5|`, where the first term is the extrapolation's own correction taken whole as its error, `s5` is level 5's axis spread of `I`
  (max minus min), and `c5` is level 5's printed dropped-core estimate (axis mean). `E` is stated in `I`; in `A` it is `0.57948 E`. **The factor is fixed at one `E`**: every branch reads
  distances against `E` itself, not a multiple of it.
- `A_inf = -2 I_inf/(pi ln 3)`; the distances `delta = |I_inf - I*|` (from `32/9`) and `delta4 = |I_inf - I4|` (from level 4).
- **Printed beside, not used:** the second instrument's quoted values `-6.14191, -6.13887, -6.13734`, labelled "quoted in the record, run record not on main".

### (iii) Branches (exactly one fires, in this order)

- **NOT READ:** a gate below is red. Nothing is read.
- **NOT-PINNED:** `q <= 0` or `q >= 1` (no geometric approach is established), or `delta <= E` and `delta4 <= E` (both `32/9` and level 4 lie within `E` of `I_inf`: the run cannot
  tell them apart), or G-CAL's test function is not geometric in `m` (below).
- **CONVERGES-TO-32/9:** not the above, `delta <= E` and `delta4 > E`: route R's extrapolated coefficient is within its error of `32/9`, and the run has moved off level 4.
- **CONVERGES-ELSEWHERE:** not the above, and `delta > E`: the extrapolated value excludes `32/9` at the stated error. `A_inf` and `E` are reported as the number our cut pays.

These cover every outcome once (review M-B1); the edges sit on the inequalities as written.

Each branch prints `I5`, `q`, `I_inf`, `A_inf`, `E` and its five terms, `delta`, `delta4`, and, beside them, the second instrument's quoted values with their label.

### Gates for the main test

- **G-OLD.** `level(1..4)` and `dir_rule` for `nth 12, 18, 26, 34` unchanged: point counts `1,580,544`, `11,400,000`, `60,450,624`, `95,551,488`; level 2 on P reproduces
  `0.0204695950, 0.0204696000, 0.0204695958` to `1e-9` (route R's own G-P).
- **G-COUNT5.** Level 5 has `311,904` directions, `450` radial points per direction, `140,356,800` points.
- **G-SUB (level 5 holds level 4 on a subsample).** 10,000 level-4 points drawn with a fixed seed from the shared panels (direction coordinates `|u|, |v| >= 2^-15` and wedge panels above
  `2^-15`, every inner point): each is found among level 5's points with the same position and weight to `1e-15` relative, and the integrand there equals level 4's to `1e-12`.
- **G-F5.** Volume of `F` `4.95968318` to `1e-8`; quadrupole integral below `1e-10` on each axis; the self-check of the derivatives at the ten points as at levels 2 to 4.
- **G-AX5.** Axis spread of `X` at level 5 below `1e-7` (the census's W1b bar at levels 2 and 3).
- **G-FP.** The decoupled code path, given level 2's own settings (`m = 9`, `ng 5`, inner panel `0.5`, wedge depth 9), reproduces level 2's banked `X_j` to `1e-9`; and the arms have the
  stated counts: FP coarse `25,920,000`, FP refined `60,960,000`, FP-dir `ng 8` `107,467,776`, FP-dir `ng 6` `60,450,624`.
- **G-CAL (the rule on a known integrand; review M-F3), run before level 5.** The boundary peak `1/|l - (pi/3) e_0|^2` (route R's own test function, `routeR_test.txt`: level 3
  `6.719985125`, level 4 `6.720000248`) is integrated with the point rule at `m = 9, 12, 15, 18`, all `ng = 6`, inner panel `0.25`. Aitken's rule on `m = 9, 12, 15` must land within its own
  correction of the `m = 18` value; `q` for the test function is printed. If the test function is not geometric in `m` (`q` outside `(0, 1)`, or the landing misses), Aitken on the band
  integral is not trusted and the main test reads NOT-PINNED; if the run itself fails, NOT READ. The peak converged about ten times faster in relative terms than the band integral did
  (`2.3e-6` against `2.2e-5` from level 3 to 4), so G-CAL is a necessary check, not a sufficient one.

### Plants for the main test

| # | plant | must be convicted by |
|---|---|---|
| M1 | level 5 with one direction cell dropped (the panel pair `u, v in [1/2, 1]` on the pyramid `+e_0`: `36` directions) | G-COUNT5 (count short by `36 x 450 = 16,200`) and G-F5 (the volume short by that cell's share, above `1e-8`) |
| M2 | `level(5)` left on the catch-all (it returns level 4's rule: today's code) | G-COUNT5 (`95,551,488`) |
| M3 | level 5 with the wedge's dyadic depth left at 15 while the directions go to 18 | G-COUNT5 (`336 + 96` radial points) |
| M4 | a level-5 point set shifted by one panel in `u` (edges `2^-i` misnumbered) | G-SUB (shared points not found) |
| M5 | `dir_rule`'s catch-all edited to `(18, 6)`, so level 4 silently becomes level 5 | G-OLD (level 4 counts `140,356,800`) |
| M6 | an FP path that ignores the decoupled settings (radial `ng` and wedge depth still taken from the direction rule) | G-FP (the arms' point counts) |
| M7 | the census's plant 11: `X_1` raised by `2e-7` at level 5 | G-AX5 |

### Prediction (the research lead's)

**CONVERGES-TO-32/9.** The drafter's note, not a prediction: the only ratio seen, `d34/d23 = 0.0126`, comes from two steps of different kinds, so it says nothing about `q`.

The rest of this stake is **the secondary test**: the other cuts, read on the census's level 2.

## What is seen before freezing (disclosure)

**Banked and read by the drafter** (Part 1 and route R; scratch conversion to `A`):

| world | m | `A` level 2 | `A` level 3 | `A` level 4 |
|---|---|---|---|---|
| P (`0x00`) | 5 | `3.54911` | `3.55538` | `3.55546` |
| d6 (`0x08`) | 6 | `3.28304` | `3.28890` | |
| d7 (`0x14`) | 7 | `3.25202` | `3.25783` | |
| d9 (`0x55`) | 9 | `3.21933` | `3.22506` | |

(The brief listed d9 at `3.22506` for level 2; that is its level-3 value. Its level-2 value is `3.21933`, from `X = 0.0181753059`.) "Fine cuts tend to about 3.17" is Part 1's
three-point fit lead (a price near `0.0178`), not a measurement.

**Seen by the session lead, not by the drafter.** WORLDS-CENSUS-1 is running stage 1 (level 1, kind C, about 800 worlds). The session lead has seen some level-1 values printed by that
run: offset-0 cuts mostly between `X = 0.0178` and `0.0201` (`A` about `3.165` to `3.496`); P at offset 0 `0.02047`; P at shifted offsets `0.036` to `0.047` (`A` about `5.78` to `7.36`).
No level-2 value has been read for any world but the four above. The drafter did not open `census_*.out` or `worlds_census1_runs/census_*.txt`, and wrote every rule below from the
record and this paragraph only.

**What the seen values cost.** The values in the table earn nothing: every rule below is judged on them only to say whether it is already dead. The lead's level-1 values bear on
E1 and the pair terms (below). **The session lead's disclosure (2026-12-06, verbatim):** "The session lead has seen these census level-1 values (offset class 0 unless stated): Cc01o0 0.0200962, Cc02o0 0.0200925, Cc40o0 0.0201405 (single-step masks, m = 6); Cc1eo0 0.0178494, Cc1do0 0.0178564, Cc1bo0 0.0179282; Cc27o0 0.0184391; and the shifted offsets of masks 00, 01, 1e, 27 (0.023 to 0.047). E1 (price depends on m alone) is therefore already decided against before the freeze: the single-step m = 6 masks pay about 0.0201 at level 1 while d6 (m = 6) pays 0.0186185 at level 2, a difference near 1.5e-3, far beyond any level-to-level change on the record (P's level 2 to 3 change is 4.4e-5). E1 is kept as a reported row, not a test, and earns nothing. S-ADD and S-PAIR are not decided by the values seen: their inputs need all 11 single-step masks and the 34 two-step masks, of which only three single-step values have been seen."

**S-ADD's SURVIVES is excluded at freeze (review, second pass).** The disclosed level-1 values include both outer inputs of S-ADD's d9 prediction: `X(0x01) + X(0x14) + X(0x40) - 2 X(P)`
`= 0.0177002` (with banked level 2 for d7 and P; P's level 1 `0.02047` agrees with its level 2 to the digits shown), against d9's `0.0181753`, a residual of **`+4.75e-4`**, mixing levels 1 and 2.
The three pair terms at d9 therefore sum to about `4.8e-4`, larger than either outer single-step shift (`-3.73e-4` for `0x01`, `-3.29e-4` for `0x40`). "The steps act alone" cannot survive;
the pair terms are already known to be of order `1e-4`. The secondary test is their measurement (below).

## Candidate rules, written in full

A world is (kind, cut, offset class). For a cut `c` with points `S` on the quarter grid, `m = 5 + |S|`; P's five steps are `s = 0..4` on `[0,.5] [.5,1] [1,2] [2,2.5] [2.5,3]`; the
grid points fall in them as `.25 -> 0`, `.75 -> 1`, `1.25, 1.5, 1.75 -> 2`, `2.25 -> 3`, `2.75 -> 4`. `T(c)` is the set of P-steps the cut splits, `k = |T(c)|`, and `c|_R` is the cut
restricted to the steps in `R` (points of `S` inside those steps only). `f = 3` frames for every world.

**Scope.** No rule written here predicts a world at a nonzero offset class, of either kind. The only values known at nonzero offsets are the lead's level-1 values for P (`A` 5.78 to 7.36,
1.6 to 2.1 times P's), and a rule for them written now would be written after seeing their range. Offsets are read by the census's own Families 4 and 5. Every rule's scope is the
**offset-0 worlds with `m <= 9` that survive to level 2**: 99 cuts (kind C and kind R are the same list at offset 0), counted by `m` as `1, 7, 21, 35, 35` and by `k` as `1, 11, 34, 40, 13`
(scratch, `counts.py`; checked in review). A rule that gives `32/9` at `m = 5` and nothing elsewhere ("the coefficient is `32/9`" read at P alone) is **non-predictive** and excluded.

### (a) `2^5 / 3^2` read as a count

- **a1, bits:** `A = 2^b / f^2`, `b = f + 2 = 5` bits for every world (census definitional fact W3a). `A = 32/9` for every cut. This is BEAT-SURVEY-2's reading B.
- **a2, sub-steps:** `A = 2^m / f^2`. BEAT-SURVEY-2's reading A.
- **a3, words per sub-step pattern:** each of P's five steps carries one bit of the 32-word count; a step split into `k_s` pieces shares its bit among them, so `A = 2^(sum_s 1/k_s) / f^2`.
- **a4, words spread over the sub-steps:** the 32 words shared over the frame's `m` sub-steps, five of them P's: `A = (2^5/f^2)(5/m)`.
- **The family, any count.** `A = 2^n / d^2` with `n` any integer and `d` any of the cut's own counts `f`, `m`, `3m`.

### (b) `2 C_F^2`, `C_F = (N^2 - 1)/(2N)`

- **b1:** `N = f = 3` (the colour count LINKS-1 measured as `C_F = 4/3` on its chain). The same for every cut.
- **b2:** `N = m - 2`, the only map from the cut's sub-step count with `N = 3` at P that grows with the cut.
- **The family:** `N` any integer `>= 2`.

### (c) `8 (2/3)^2`, the eight corner nodes times the origin's share squared

- **c1:** the eight nodes `{0, pi}^3` are nodes of `U`, which is the same for every cut (K1, to `1.6e-15`); the origin's share `2/3` is DERIVED for the d family (the same block-summed
  vertices at `q -> 0`; BEAT-SURVEY-2 reason 7). Both factors are the same for every cut, so `A = 32/9` for every cut. No generalisation was found in which either factor depends on the
  cut and is derived.

### (d) the edge of the band

Nine tenths of the integral is made in the layer `r > 1` where the band ends, and `35 %` beside the six points `+-(pi/3) e_a` where the fold meets the axes (route R). **No closed rule
for `A` from the edge can be stated.** The band `F`, its fold `s = 0`, the six face points, the 36 nodes and the cone ratio `3` (the `ln 3`) are all set by `s(k) = tr U / 2`, which is
the same for every cut (K1, K6; REGION.md, NODES.md). A rule built from the edge's geometry alone therefore gives P's value to every cut: it is reading I. The cuts differ only in the vertex
at finite photon momentum (G-V: `0.103` to `0.115` at generic `q`), and the record holds no closed form for the vertex's integral over the edge. The edge's share is read by the census
as the columns `PV_in` and `PV_out` and its SH5 branch; this stake adds no branch for it. Counted below as a form considered.

### (e) the null, and what the cuts share

Rules (a) to (c) fail on the banked level 3 (next section). What is left is how one cut's price relates to the others.

- **E1, the count alone (the null).** At offset 0 the price depends on the cut through `m` only: every two cuts with the same `m` pay the same. **Decided against before the freeze** by the
  session lead's level-1 values (disclosure above); kept as a reported row, not a test, earning nothing.

- **The price is built from the steps in pairs: an identity of the evaluator (review B1).** A cut only adds boundaries inside P's steps, so every partial product at a boundary of P is the
  same in every cut. In the evaluator on `origin/main` (`lorentz3.rs`: `loop_impl_w`, `contact_w`; `lorentz3c_formula.rs`: `derivative`): the scalar vertices sit at block edges, which are
  P boundaries, and are the same in every cut; the propagator `M` comes from `band_l(U)`, the same in every cut; the spatial vertex `sp[b][a]` is linear in the per-step sums
  `D_s` (the sum over the pieces of step `s`, framed by products of whole steps); the cut enters `a2 = sum alpha^2` additively over steps; and a contact pair inside a block factorises into a
  step-`s` factor times a step-`t` factor. So at every loop momentum every term of the integrand depends on the cut of at most two P-steps. The point set depends only on `s(k)` (the same in
  every cut to `1e-13`, G-F same), and every later operation (stencil, real part, division by `J`, the point sum, the map to `X`) is linear. Hence, with `T(c)` the steps cut and `k = |T(c)|`,

  `X(c) = sum_{pairs {s,t} in T} X(c|_{s,t}) - (k - 2) sum_{s in T} X(c|_{s}) + C(k-1, 2) X(P)`

  holds to roundoff at every level. It is not a test of physics; it is gate **G-PAIR** below. **The 99 offset-0 prices with `m <= 9` are fixed by 46 numbers: P, 11 single-step shifts
  `h_s = X(c_s) - X(P)` (one per single-step cut `c_s`), and 34 pair terms**

  `g = X(c) - X(c|_{s}) - X(c|_{t}) + X(P)`, one for each two-step cut `c` with `T(c) = {s, t}`.

- **The pairs measurement (review B2).** The test is the size of the 34 pair terms. Nothing makes them vanish: the spatial loop term pairs vertices on one axis across every pair of frames,
  every P-step takes each axis once over the three frames, so every pair of steps shares an axis in some frame pair; and the contact pairs steps 0 and 4, and 1 and 3, inside every block.
  Each `g` is reported with its ratio to the larger of its two single-step shifts, `|g| / max(|h_s|, |h_t|)`. (The earlier S-ADD, "the steps act alone", is the claim that every `g` is
  zero; its 53 predictions at `k = 3, 4` are sums of the 34 `g` by the identity, so they add nothing and are not read.)

## Predictions for P, d6, d7, d9, then the comparison

Predictions are written first; the comparison column uses the banked level-3 values (level 4 for P), which are seen and earn nothing. A miss is in fine windows of `8.8e-5` in `X`.

| rule | P | d6 | d7 | d9 | against the banked values |
|---|---|---|---|---|---|
| reading I: a1, b1, c1, and the cut-independent counts `2^(axis runs per frame)/f^2` and `128/36` | `3.55556` | `3.55556` | `3.55556` | `3.55556` | d6 `+21.1`, d7 `+23.5`, d9 `+26.1`: **fails** |
| a2 | `3.55556` | `7.11111` | `14.2222` | `56.8889` | d6 `+302`, d7 `+867`, d9 `+4243`: **fails** |
| a3 | `3.55556` | `2.51416` | `2.23986` | `1.11993` | d6 `-61`, d7 `-81`, d9 `-166`: **fails** |
| a4 | `3.55556` | `2.96296` | `2.53968` | `1.97531` | d6 `-26`, d7 `-57`, d9 `-99`: **fails** |
| b2 | `3.55556` | `7.03125` | `11.5200` | `23.5102` | d6 `+296`, d7 `+653`, d9 `+1604`: **fails** |
| `(16/9) sum_frame alpha^2` (the cut enters the integrand through this sum, `a2` in `contact_w`) | `3.55556` | `2.66667` | `2.44444` | `2.00000` | d6 `-49.2`, d7 `-64.3`, d9 `-96.8`: **fails** |
| family `2^n/d^2`, `d` in `{f, m, 3m}` | `32/9` | nearest `256/81 = 3.16049` | nearest `32/9` | nearest `256/81` | d6 `-10.2`, d7 `+23.5`, d9 `-5.1`: **fails** |
| family `2 C_F(N)^2` | `32/9` (`N = 3`) | nearest `32/9` | nearest `32/9` | nearest `32/9` | as reading I: **fails** (the family's values are `1.125, 3.556, 7.031, ...`) |
| E1 | the only `m = 5` cut | the other six `m = 6` cuts | the other 20 `m = 7` cuts | the other 34 `m = 9` cuts | decided against by the lead's level-1 values |
| the identity (G-PAIR) | input | input | input | `X(0x15) + X(0x41) + X(0x54) - X(0x01) - X(0x14) - X(0x40) + X(P)` | an instrument check, not a prediction |
| the pairs measurement | input | input (`k = 1`, step 2) | input (`k = 1`, step 2) | `k = 3`: a sum of three `g` | `g` not banked for any cut |

a1, b1, c1, `2^(axis runs)/f^2` (5 runs in every cut) and `128/36` (grid cuts over beat nodes) are **one reading**, cut-independent: BEAT-SURVEY-2's I/B class, already failed by Part 1's
outcome O. At P every closed form is within the window by construction (level 4 is `0.007` windows from `32/9`; level 2 `0.51`). **Every count rule fails at freeze** on Part 1's level 3,
by at least five windows on some cut, and leaves the test; G-Part1 of the census re-reads those values and adds nothing. Its record entry is **COUNT-NONE**: no extension of a count to the
cuts, in the forms written here, holds. COUNT-NONE cannot exclude a count that applies at P alone; such a count is non-predictive for the cuts and is the main test's question.

## Count of forms (look-elsewhere)

Forms written or computed while drafting and in review, every one listed:

| # | form | status |
|---|---|---|
| 1 to 7 | a1, a2, a3, a4, b1, b2, c1 | staked; failed at freeze (a1, b1, c1 are one reading) |
| 8, 9 | the families `2^n/d^2` (`d` in `{f, m, 3m}`), `2 C_F(N)^2` | staked; failed at freeze |
| 10 | `(16/9) sum_frame alpha^2` (review F6) | staked; failed at freeze |
| 11 | `2^(axis runs per frame)/f^2` (review F6) | staked; reading I; failed at freeze |
| 12 | `128/36`, grid cuts over beat nodes (review F6) | staked; reading I; failed at freeze |
| 13 | `A` linear in `sum alpha^2` (two constants fitted on P and d6) | computed, misses d7, d9; a fit; not staked |
| 14 | `(9 - sum alpha^2)/2` | computed: P `3.5`; not staked |
| 15 | `2^H / f^2`, `H` the entropy of the weights | computed: P `0.53`; not staked |
| 16 | `(12/13)(32/9) = 3.28205` at d6 | noticed (`0.0068` below d6's level 3); one cut, no structural reading; not staked |
| 17 | `256/81 = (16/9)^2 = 3.16049` as the fine limit | noticed; not staked |
| 18 | the fine limit as `-(G_delta,0 + G_delta,1 + G_delta,2) = 3.1746365` (RESIDUE1 item 2; `X = 0.0178644`) | noticed against the fit lead `0.0178`; not staked; owed: levels 2 and 3 on `0x7f`. **Not blind at level 1:** the full mask `0x7f` was priced at level 1 in stage 1C, and the lead's lower end `0.0178` may be that value; a later stake on this form at `0x7f` must say so (review F9) |
| 19 | (d), any rule from the band edge alone | reasoned to be reading I; not stated |
| 20 | S-MUL, the steps act alone as ratios | differs from S-ADD by products of two shifts; not staked |
| 21 | E1 | decided against before the freeze by the lead's level-1 values; a reported row |
| 22 | S-ADD, restated as the measurement of the 34 pair terms | **staked, the secondary test** |
| 23 | S-PAIR | an identity of the evaluator; gate G-PAIR |

Twenty-three forms: twelve staked as closed forms and failed at freeze (five of them one cut-independent reading); eight recorded and not staked; E1 decided before the freeze; one
measurement staked; one identity made a gate. Forms 16 to 18 were found by looking at the seen numbers and are named so that a later stake on them pays for the look.

**How cheap a window-level match is (review F7).** Free rationals `p/q` with `q <= 12` meet every banked cut within one window: d6 `23/7` (`-0.25` windows), d7 `13/4` (`-0.62`),
d9 `29/9` (`-0.22`); free `2^n/d^2` with `d <= 40` meets d6 at `2^11/25^2` (`-0.96`). At P's level-4 resolution (`9.3e-5` in `A`) the 46 rationals with `q <= 12` in `[3, 4)` cover about
`0.9 %` of the interval, the 28 with `q <= 9` about `0.5 %`. So the match of P's coefficient to `32/9` is notable at about the one-percent level, and is not by itself evidence of a
derivation; the main test reads whether it holds as the resolution rises.

## The secondary test: the size of the pair terms

**Data.** The census's level-2 axis mean `X` (the mean of `X_0, X_1, X_2` as `lorentz3c_formula run 2` prints them) for the 34 two-step cuts, the 11 single-step cuts and P, at offset 0, each a
level-2 survivor (ruling 22). A pair term whose cut or inputs did not survive is out of scope and counted.

**The bar (review B3, option (a): no new run).** The level error of one reading is P's level 2 to 3 change, `e = 4.365e-5`. A pair term `g` has coefficients `+1, -1, -1, +1`,
`sum |c| = 4`, and the coefficients sum to zero, so a level error common to the cuts cancels. Two bars:
- **The correlated bar** `b_c = 3.805e-6 x sum |c| = 1.522e-5`. `3.805e-6` is the largest difference between two banked cuts' level 2 to 3 changes (P `4.3649e-5`, d6 `4.0707e-5`, d7
  `4.0404e-5`, d9 `3.9844e-5`; `4.3649e-5 - 3.9844e-5`). It extrapolates from four cuts, three of them single-step on step 2, to cuts with quarter-weight pieces; the stake says so.
  **A claim that a pair term is small is made at level 2 only under this bar.**
- **The uncorrelated bar** `b = 4.4e-5 x sum |c| = 1.76e-4`, used at level 2 only as the ceiling `5b = 8.8e-4` above which a pair term is present whatever the correlation, and at level 3 as
  the census's fine-window analogue.

**Branches of the pairs measurement (exactly one; checked in this order).** At level 2:
- **PAIRS-PRESENT:** some `|g| > 5b = 8.8e-4`. The steps interact in pairs at a size the level error cannot make. Takes precedence however many pair terms are in scope.
- **PAIRS-NULL:** not the above, at least five pair terms in scope, and every `|g| <= b_c = 1.522e-5`.
- **OPEN:** otherwise. The cuts with `b_c < |g| <= 5b` are listed with their inputs; level 3 on them is owed. When it is run, the same 34 terms are read at level 3 once, by: PAIRS-NULL if every
  `|g| <= b_c`; **PAIRS-SMALL** if every `|g| <= b = 1.76e-4` and some `|g| > b_c`; PAIRS-PRESENT if some `|g| > b`.

PAIRS-SMALL means "the pair terms are under `1.76e-4`", not "the steps act alone". Every branch prints all 34 `g` with their ratio to the larger single-step shift, the 11 `h_s`, and the
residuals in units of `b_c`.

**What the branches mean.** PAIRS-NULL: to the correlated bar, the price of every offset-0 cut is P's plus the shifts of the steps it cuts, 11 numbers. PAIRS-SMALL or PAIRS-PRESENT: the 99
prices need the 34 pair terms as well; which steps interact, and by how much against their own shifts, is the reading. In every branch the 99 prices are fixed by the 46 numbers (G-PAIR).

**Rows reported beside the branch, not branches.** E1 (the spread of each `m` class, against `8.8e-5`, printed). COUNT-NONE (decided at freeze, above).

**A rule decided at level 1 before the freeze (review B4).** A rule or term is decided at level 1 when `|r_L1| - (sum |c|) e_1 > 5b`, with `e_1` the level-1 error stated by the session
lead (the level 1 to 2 change on P, or on the four banked cuts, read from the census's level-1 output for those four only); otherwise it is not decided. A rule so decided counts as
failed and leaves the test. E1 is decided this way by the lead's disclosure: the single-step `m = 6` masks at about `0.0201` against d6 at `0.0186185` give `|r| = 1.48e-3`, which exceeds
`5b = 4.4e-4` for any `e_1` below `5.2e-4` (`sum |c| = 2`). No pair term is decided: the lead has seen three single-step values and no two-step value with both its inputs.

## Gates (green before any read; a red gate is B0 and nothing is read)

- **G-P.** The census's level-2 P reproduces BEAT-SURVEY-2's `0.0204695950, 0.0204696000, 0.0204695958` to `1e-9` (mean `0.0204696`), and d6, d7, d9 their banked level-2 values to `1e-9`
  (the census's G-Part1, read, not rerun).
- **G-A.** `A` from `X` and `A = -2 PV/(pi ln 3)` from `PV`, both computed in code from the same doubles, agree to `1e-12`; against the quoted values `3.54911, 3.28304, 3.25202, 3.21933`
  to `1e-5` (printed `X` carries `7.2e-9` in `A`).
- **G-SET.** 99 offset-0 cuts with `m <= 9`; by `m` `1, 7, 21, 35, 35`; by `k` `1, 11, 34, 40, 13`; the 11 single-step masks are `0x01 0x02 0x04 0x08 0x0c 0x10 0x14 0x18 0x1c 0x20 0x40`;
  d6 and d7 are single-step on step 2; d9 has `T = {0, 2, 4}`.
- **G-PAIR (the identity; review B1).** Pointwise: at 1000 random loop momenta in `F`, the integrand `g_j` (each axis) of each of the 53 cuts with `k = 3, 4` satisfies the identity to `1e-12`
  relative to the largest term. Integrated: the level-2 identity residual is below `1e-10` in `X` on all 53 cuts. A red G-PAIR is an instrument fault (B0, NOT READ), not a finding about
  physics.
- **G-IE.** On a synthetic price built from random terms on subsets of size at most two, the identity's residual is below `1e-15` on all 53 cuts; adding a term `1e-3` on `{0, 2, 4}` gives a
  residual of `1e-3` on exactly the cuts whose `T` contains `{0, 2, 4}` and `0` on the others.
- **G-SURV.** Every input and target is a level-2 survivor; any that is not is listed, with the pair terms and identity checks it removes.

## Plants (each must be convicted as stated)

| # | plant | acts on | must read |
|---|---|---|---|
| 1 | reading I as a predictor: every cut predicted at `X(P)`, its residual `X(c) - X(P)` fed to the pairs verdict code on the `k = 2` cuts | verdict code | PAIRS-PRESENT (the two-step cuts' shifts from P are of order `1e-3` and above; `0x1e` is one) |
| 2 | truth leak: a predictor equal to each `k = 2` cut's own census value (for E1's row, a comparator equal to the world itself) | verdict code | every residual `0`: PAIRS-NULL; E1's row spread `0` |
| 3 | plant 2 with the **prediction** (not the census datum) for the lowest-mask `k = 2` cut moved by `2b = 3.52e-4` | verdict code | OPEN, that cut listed |
| 4 | the same prediction moved by `6b = 1.056e-3` | verdict code | PAIRS-PRESENT, that cut listed |
| 5 | the identity without its `C(k-1, 2) X(P)` term | G-PAIR and G-IE | red (on the synthetic price the residual is `C(k-1,2) X_synth(P) != 0`) |
| 6 | `T(c)` counted by grid points, not P-steps | G-SET | red (by-`k` counts read `1, 7, 21, 35, 35`) |
| 7 | the level-3 values fed as level 2 | G-P | red (P off by `4.4e-5`) |
| 8 | `c0 = 1/(16 pi^2)` | G-A | red (`A` shifts by `0.30`) |
| 9 | `0x01` marked a non-survivor | G-SURV | lists `0x01` and removes the 10 pair terms of two-step cuts that split step 0, and the identity checks that use them |

## Predictions for the secondary test

- **R1.** E1 fails. **Written after the level-1 range was disclosed**; decided before the freeze; earns nothing.
- **R3 (restated; written after the disclosure, earning nothing on d9).** The measurement of the 34 pair terms reads PAIRS-PRESENT or PAIRS-SMALL (after level 3), not PAIRS-NULL.
  Reasoning: every pair of steps shares an axis in some frame pair, and steps 0, 4 and 1, 3 share a contact in every block, so the cross integrands are not zero; the disclosed level-1 values
  already put the three pair terms at d9 at about `4.8e-4` together. The former R3 ("S-ADD survives", with an ungrounded `1e-5` estimate) is withdrawn. The former R2 ("S-PAIR survives") and
  R4 ("several hold") are gone: S-PAIR is the identity gate G-PAIR, and there is one measurement, not several rules.

## What follows on each branch (not part of the test)

In every branch the 99 offset-0 prices are P plus 11 single-step shifts plus 34 pair terms (G-PAIR). PAIRS-NULL drops the pair terms to within `b_c` each; PAIRS-SMALL bounds each by
`1.76e-4`; PAIRS-PRESENT names the steps that interact. A stake on closed forms for the 11 shifts (and the pair terms, if present) is written before any level 3 on the single-step cuts.
None of these bears on `32/9` at P.

## What is not claimed

- That CONVERGES-TO-32/9 derives `32/9`. It says route R's limit holds `32/9` at the stated error, on one instrument; the count is still a reading until it is derived.
- That the secondary test bears on the main one. Every residual's coefficients sum to zero and `X(P)` enters only as an input, so every branch holds or fails for any value of P's coefficient.
  A count that holds only on P (the research lead's reading) leaves COUNT-NONE standing for the other cuts.
- That the pair structure is physics. It is an identity of the evaluator's one-loop form (G-PAIR); the measurement is the size of the pair terms.
- That any rule here says what a world at a nonzero offset pays.
- That the fine limit is `3.1746` or `256/81` (forms 17, 18): noticed, not staked.
- That the origin constant `2/3` holds at other cuts: `A` is `PV` rescaled and does not use it.
- That a count fails for every possible count. COUNT-NONE covers the forms written here and the families with the cut's own counts.
