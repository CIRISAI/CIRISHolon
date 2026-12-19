# BEAT-SURVEY-2 stake

FROZEN 2026-12-03, committed alone before any candidate beat is run on the route-R evaluator and before any band integral is
taken on one. It is the sixth version, after five adversarial review rounds banked in `beat_survey2/` (`REVIEW_1.md` to
`REVIEW_5.md`; the fifth had no blockers and its three fixes are applied here). Numbers marked (scratch) are pointwise checks at
generic points, mode lists or ray scans made while drafting; their scripts are not part of the repository, and the Rust gates
repeat what the stake relies on. `beat_survey2/gv_points.txt` holds the 20 fixed points of G-V.

**Run in parts.** The survey is run in parts, each part reading only its own beats and leaving the survey's branch to the last
part. **Part 1** is the cut: S1 for P at level 2, then d6, d7, d9 at level 2, and at level 3 when the machine is free. These three
have P's `U`, P's photon and P's first band `F`, so the evaluator's P-specific constants are right for them as they stand.
Part 1 runs, on each list, G-U, G-V, G-screw and G-Ward, G-D by the evaluator's own derivative self-check, and E2; G-F, G-test
and G-sing are P's own (the same `F`), read from P's record. G-L, G-N and E1 need code that Part 1 does not have; they are owed
with the general evaluator of the later parts, and Part 1's results say so. Part 1 can return S5's outcome for each of the three
beats and nothing about the survey's branch.

## The question

The owner asked what became of looking at other options for how words can be structured and viewed, "or beats rather". On beat P
with the photon kept to its first band `F = {s(l) > 0}` around `l = 0`, the one-loop electron's speed against light's differs by one
regulator-free number, the band price, equal on the three axes. Banked: level 2 `0.0204695950`, level 3 `0.0205132497`, level 4
`0.0205137979` (`X_0`). It is read as `16 pi^2 X = (2^5/3^2) ln 3 - 2/3`, `X = 0.0205144`. Level 4 is `6.4e-7` below the formula and
its step from level 3 is `5.5e-7`, so the P gate is a match inside the bar, not a measured agreement to the quoted digits.
This survey puts other beats against the criterion and tests the counts reading on them.

## The criterion: four tests a beat must pass

- **C1, regulator-free.** The shell mean `D_j(r) = r^3 <g_j>` has no drift at small `r` (gate E1, new form below). Local form: the mean of `g_j` is zero when `N = J`.
- **C2, alike on the axes.** `X_0, X_1, X_2` agree within `2 e` (the bar below). On a list marked covariant a spread above `1e-6` is outcome G, not "alike" (P's own spread is `5.7e-9`).
- **C3, a first band.** `F` is a star-shaped component around `0` (no second sign change of `s` between `R_IN` and `r_f` on any ray; the `81^3` grid component equals the star set) and holds no soft point but `l = 0`. Failing C3 is outcome N. Geometry hygiene (NaN, `R_IN` not inside `F`, a `C^1` break of `r_f`) is not C3; it is outcome G.
- **C4, a count.** The price lands on a stated reading.

## Candidates

Lists are `lorentz3` `Sub { axis, alpha, frame }`. Matrix order, entry 0 leftmost. `N` frames per beat, `J` hop weight per axis per
beat. **Screw column: the first-frame screw residual, by frame label, from `screw.py`, which is a scratch port of the GENERAL form
of `screw_residual_list` (first block by label, `R` and `R^+`, 1,000 random `k`).** The Rust function takes `list[..5]` as the
first frame and so gives `~1.9` on b1, b2, d6, d7, d9 (reviewer's replica); it needs the fix in Code owed before G-screw can be run.

| code | list | sub-steps per frame | `N` | total | `J` | screw (general) | nodes |
|---|---|---|---|---|---|---|---|
| a `P` | `F(2,0,1) F(1,2,0) F(0,1,2)`, frame `.5 .5 1 .5 .5` | 5 | 3 | 15 | 3 | `1.1e-15` | 36 simple (BEAT-CYCLE-1, `NODES.md`) |
| b1 | frame `X_a X_b X_c`, every `alpha = 1`, orders as P | 3 | 3 | 9 | 3 | `7.8e-16` | 128 simple, 64 and 64 (scratch, two start grids) |
| b2 | the same, every `alpha = 0.5` | 3 | 3 | 9 | 1.5 | `8.9e-16` | 16 simple (scratch). A plant for C1 |
| c `Pmirror` | `F(1,0,2) F(2,1,0) F(0,2,1)` | 5 | 3 | 15 | 3 | `1.1e-15` | 36 simple (scratch; `REGION.md` item 4) |
| d6 | P, central step split `.5 + .5` | 6 | 3 | 18 | 3 | `1.3e-15` | the same `U` as P |
| d7 | central step `.25 .5 .25` | 7 | 3 | 21 | 3 | `1.2e-15` | the same `U` |
| d9 | outer halves `.25 .25`, central `.25 .5 .25` | 9 | 3 | 27 | 3 | `1.4e-15` | the same `U` |
| e6 `PP` | P twice | 5 | 6 | 30 | 6 | `1.3e-15` | 2,237 found, 35 simple; `v_PP = 2 s_P v_P` vanishes on the surface `s_P = 0` |
| e2 | `F(1,2,0) F(0,1,2)` | 5 | 2 | 10 | 2 | `1.96` (fails) | 2,103 found, 6 simple |
| e4 | `F(0,1,2) F(2,0,1) F(1,2,0) F(0,1,2)` | 5 | 4 | 20 | 4 | `1.96` (fails) | 1,143 found, 18 simple |
| f `PPrev` | P then its reverse | 5 | 6 | 30 | 6 | `1.79` (fails) | 2,531 found, 30 simple |
| g1 `S` | the six orders | 5 | 6 | 30 | 6 | `1.94` (fails) | BEAT-CYCLE-1: not isolated; scratch 918 found, 43 simple |
| g2 `control` | `F(2,3,1) F(1,2,3) F(1,2,3)` | 5 | 3 | 15 | 3 | `1.99` (fails) | `NODES.md` item 8: 16 points and two curves |

Why these and not others (unchanged from v1).
- **(c):** with steps `0.5`, `1` and weight `1` per axis per frame a palindromic five-slot frame has its double step in the middle. The only other palindrome is the opposite cycle sense, `Pmirror`.
- **(d):** with only `0.5` and `1` steps a palindromic frame has `5` or `6` sub-steps and no other count. `7` and `9` exist only with `0.25` steps, as splittings: adjacent steps on one axis multiply to one step, so `U(k)` is the same at every `k`. The vertex at finite photon momentum is not: the inserted step is differentiated at `k + q/2` with the factors to its left at `k + q`. The reviewer measured the block-summed spatial vertex differing from P's by `0.144` (d6), `0.156` (d7, d9) at a generic `q`, and by `2e-13` at `q ~ 1e-6`. So d6, d7, d9 are a real test of whether the price belongs to `U` or to its cut.
- **(e):** each frame gives each axis weight `1`, so `J = N` for every frame count. The screw needs equal middle-axis counts, hence `N` a multiple of `3`; `N = 2, 4` cannot treat the axes alike.

## What the existing derivations predict before the run

Marks: DERIVED, EXPECTED, UNKNOWN. Same table as v1; the changed rows are the third and the last two.

| question | P | b1 | Pmirror | d6, d7, d9 | PP | b2 | e2, e4 | f, g1, g2 |
|---|---|---|---|---|---|---|---|---|
| cones equal at origin | DERIVED | DERIVED | DERIVED | DERIVED | DERIVED | DERIVED | DERIVED | DERIVED |
| origin log zero (C1) | DERIVED | EXPECTED | EXPECTED | DERIVED | EXPECTED | EXPECTED to fail | EXPECTED | EXPECTED |
| first band star-shaped (C3) | DERIVED | EXPECTED (`r_f` `1.02` to `1.36`, smoothness to check) | EXPECTED | DERIVED | EXPECTED, wide resonance funnel | EXPECTED | EXPECTED | EXPECTED |
| only `l = 0` soft in `F` | DERIVED | EXPECTED | EXPECTED | DERIVED | EXPECTED | EXPECTED | EXPECTED | EXPECTED |
| shift lemma, axes alike | DERIVED | EXPECTED | EXPECTED | DERIVED | EXPECTED | EXPECTED | EXPECTED to fail | EXPECTED to fail |
| origin contact `2/3` (not tested at other beats) | DERIVED | EXPECTED, not tested | EXPECTED | DERIVED | EXPECTED | not defined | UNKNOWN | UNKNOWN |

Reasons.
1. **Cones.** The photon is built from the electron's matrix at half momentum, so near a simple origin node both cones are `J|k|` per beat. DERIVED for every candidate with `J` alike on the axes.
2. **Origin logarithm.** The reviewer re-checked the local-form algebra (not the factors of `N` and `J` in `out0`, `out_Bj` from the loop code). `gd_j = N [3 N^2 - J^2 - 3 (N^2 + J^2) n_j^2]/(8 J^3 r^3)`, angular mean `N (N^2 - J^2)/(4 J^3 r^3)`, zero if and only if `N = J`. At b2 (`N = 3`, `J = 1.5`) `D_j = r^3 <g_j> = 1.5`, positive, and `X` drifts by `3/(4 pi^2) = 0.0759909` per unit of `ln(1/RMIN)`. **What an N outcome at b2 means:** the evaluator's photon is unit-normalised on the scalar and spatial vertices alike, which is covariant only at `c = J/N = 1`. It is a fact about the instrument. It does not say a walk with `J != N` has no price, and the result must not be written that way.
3. **Soft points.** Points with soft photon and `U(-l) = +1` on the `4 pi` torus: P and Pmirror 20, b1 56, b2 7, e2 12, e4 852, PP 27, PPrev 22, S 49 (scratch). Inside the first band, `l = 0` only.
4. **The first band.** Fold radii (scratch): P, Pmirror, d `1.0472` to `1.0656`; b1 `1.0248` to `1.3597`; b2 `2.0496` to `2.7194`; e2 `1.5708` to `1.6411`; e4 `0.7854` to `0.7926`; PP, PPrev, S about `0.52`; control about `1.054`. Component equals star set on a `41^3` grid for every beat. The fold is near `pi/J`.
5. **PP's fold is near-resonant over a wider funnel, not at more points.** At PP the electron sits at `U(-l) = -1` to within a small deviation over the whole fold, because `s_PP(l/2) = 0` at `Omega_P(l/2) = pi/4` while the electron's nodal surface `s_P(-l) = 0` is at `Omega_P(-l) = pi/2`, twice that; the two surfaces are tangent at the six axis points and close elsewhere. The deviation `|Omega(-l) - pi|` is linear in the distance from the six boundary points and zero only there. Median of `dev/dist` over the fold for `0.02 < dist < 0.3` (scratch, 2,500 Fibonacci rays, bisection to `1e-15`; the reviewer's 4,000-ray values agree): P `0.501`, b1 `1.715`, PP `0.076`. PP's resonance funnel is `6.6` times wider than P's. This is a measure of hazard, not a verdict. The production grading of `gen_points` (dyadic toward the six boundary points; this is also what runs at PP) and the boundary test peak were built for P's funnel; whether that grading resolves PP's is decided by a test function placed on the actual hazard (G-test, surface peak), not predicted. PP is read, at the coarse tier (the bar section).
6. **Shift lemma.** Needs the relabel `a -> a+1` to take the list to itself with the last frame moved to the front, and equal `J` on the axes. DERIVED for P, Pmirror, b1, b2, d6, d7, d9, PP; it cannot hold for e2, e4, PPrev, S, control.
7. **Contact constant.** DERIVED `2/3` at P (RESIDUE3 s.2). For `N = J = n` the A part of the scale-`mu` integral carries no `n` (scratch algebra), so `2/3` is EXPECTED on the other `N = J` beats and DERIVED for the d family (same block-summed vertices). **This survey does not test the origin constant `-2/3` at any beat other than P.** The readings are stated and staked on the band integral `PV` alone, which does not contain it. Its test, a per-beat local-form radial quadrature, is owed work (Code owed).

## The readings

With `f` frames per beat, `m` sub-steps per frame, `rho` the cone ratio:

- **A, sub-steps:** `K = 2^m/f^2`.
- **B, bits (five fixed):** `K = 2^5/f^2`.
- **B', bits counted:** `K = 2^(f+2)/f^2` (equal to B at `f = 3`).
- **I, a property of the walk:** the price of any regrouping or cut of the same walk equals P's.
- **C, the cone ratio at the zone's axis log points `+-(2 pi/3) e_a` (outside `F`; read by identification):** `K = 2^5/f^2` with `ln rho` for `ln f`. The log points have `|l| = 2.094`, the fold is at `1.047` to `1.066`, so `F` contains none of them; C is an identification of numbers, not a derivation. Scratch `|eig R|`: P, Pmirror, d6, d7 `1, 3, 3`; b1 `1, 1, 1`. C is **undefined at PP** (axis log points at every `l = m pi/3`; the cone is singular at `pi/3` and `pi`) and at e2, e4. C equals B on every beat except b1, where a fixed `ln 3` is replaced by `ln 1`; only b1 separates C from B. (`0.0019623` is both A at b1 and the old C at PP; the PP entry is withdrawn, so it cannot be read as agreement.)
- "`J` in place of `f`" is not a separate reading: every beat that passes C1 has `J = N`.

**The readings are stated and staked on the band integral `PV` alone.** `X = -[(2 pi)^-3 PV + c0]` with `c0 = (2/3)/(16 pi^2)`, so each reading `X_r = (K ln f - 2/3)/(16 pi^2)` predicts `PV_r = -(pi/2) K ln f`, a number that does not contain `2/3`. Every hit, outcome and branch is decided on `PV`. The evaluator prints `X` with P's `c0` fixed; at a beat other than P that `X` is `PV` rescaled and carries no information on that beat's contact constant. The `X` values below are `PV_r` converted with P's `c0`, for reading against the banked P numbers; the `-2/3` is carried from P and is not tested at other beats.

Predicted `X` (to seven digits) and `PV` (scratch arithmetic):

| beat | `m, f` | classes of equal predicted value: `X` (`PV`) |
|---|---|---|
| P, Pmirror | 5, 3 | {A, B, B', I, C} `0.0205144` (`-6.13581`) |
| b1 | 3, 3 | {A} `0.0019623` (`-1.53395`); {B, B'} `0.0205144` (`-6.13581`); {C} `-0.0042217` (`0`). I n/a |
| d6 | 6, 3 | {A} `0.0452506` (`-12.27162`); {B, B', I, C} `0.0205144` |
| d7 | 7, 3 | {A} `0.0947229` (`-24.54323`); {B, B', I, C} `0.0205144` |
| d9 | 9, 3 | {A} `0.3915568` (`-98.17294`); {B, B', I, C} `0.0205144` |
| PP | 5, 6 | {A, B} `0.0058640` (`-2.50177`); {B'} `0.0764641` (`-20.01415`); {I} `0.0205144` (`-6.13581`). C undefined |
| e2 (if a price) | 5, 2 | {A, B} `0.0308935` (`-8.71034`); {B'} `0.0133359` (`-4.35517`). I, C n/a |
| e4 (if a price) | 5, 4 | {A, B} `0.0133359` (`-4.35517`); {B'} `0.0308935` (`-8.71034`). I, C n/a |

Classes are fixed by the formulas (equal value to `1e-9`), not by the data. The smallest gap between two classes at one beat is
`0.006184` (b1, A against C); the tiers in the next section are set from these gaps.

## The bar, fixed before the run: two tiers

Two fixed tiers, no factor of `J`. Each beat is assigned to a tier here, before any run, with the reason. Tiers are in `X`; `PV` windows are `(2 pi)^3 = 248.05` times larger.

- **Fine:** `|X^(3) - x_class| <= 2 x 4.4e-5 = 8.8e-5` (`PV` `2.18e-2`). `4.4e-5` is P's banked level 2 to 3 change (`4.365e-5`).
- **Coarse:** `|X^(3) - x_class| <= gap_min/8`, `gap_min` the smallest gap between two predicted classes at that beat. The windows of a beat's classes are disjoint, with at least `6` half-widths between neighbours.

| beat | tier | reason | `gap_min` (`X`) | coarse window (`X`, `PV`) |
|---|---|---|---|---|
| P, Pmirror | fine | the banked band | single class | |
| d6, d7, d9 | fine | the same `F` and the same boundary resonances as P; only the vertex differs | `0.0247362`, `0.0742085`, `0.371042` | n/a |
| b2 (plant), control | fine | band at least as large as P's | | |
| e2 | fine | fold radius `1.57` to `1.64`, a larger rounder band than P's | `0.0175576` | n/a |
| b1 | coarse | fold `1.02` to `1.36` (not a near ball), `R_IN` `0.025` from the nearest fold, resonance slope `1.715` against P's `0.501`, patch geometry fitted to P | `0.006184` | `7.73e-4`, `0.192` |
| PP | coarse | band radius `0.52`, half of `R_IN`'s scale; resonance funnel `6.6` times wider | `0.0146504` | `1.831e-3`, `0.454` |
| e4 | coarse | `J = 4`, a smaller band than P's (radius `0.79`) | `0.0175576` | `2.195e-3`, `0.544` |
| PPrev, S | coarse | `J = 6` as PP | `0.0706001` (`A = B` against `B'`) | `8.83e-3`, `2.19` |

A beat is read only at its assigned tier. A result inside the assigned window is H(Q); a result outside it is O, reported with its distance to the nearest class and
whether it lies in the other tier's window. A near miss is reported as such, with its distance in units of the window.

**PP against its coarse bar.** Half-window `1.831e-3` in `X`, `+-0.454` in `PV`. Class values in `PV`: `-2.50177` (A, B), `-6.13581` (I), `-20.01415` (B'). Gaps `3.63` and `13.88` in `PV` (`0.0146504` and `0.0559497` in `X`) are `8.0` and `30.6` half-windows: a coarse hit at PP tells B', I and {A, B} apart. It does not tell A from B (the d family does that), and C is undefined at PP.

**Readability.** Level 4 is run on every beat that is H(Q) or O at level 3. The beat stands only if `X^(4)` is within the same window of the same class (or, for O, of no class) and `|X^(4) - X^(3)| < |X^(3) - X^(2)|`. A coarse beat additionally needs `|X^(3) - X^(2)| <= gap_min/16` (b1 `3.9e-4`, PP `9.2e-4`, e4 `1.1e-3`). Otherwise the beat is outcome G (not converging). At P: `|X^(4) - X^(3)| = 5.5e-7 < 4.4e-5`, within `8.8e-5` of the formula; stands.

**What a coarse hit establishes and what it does not.** It establishes that, of the beat's predicted classes, only `Q` is within `gap_min/8` of the result, so the readings in `Q` are supported and the others of that beat are excluded by a margin of at least six window half-widths. It does not establish agreement at P's `4.4e-5` resolution, it does not establish that the rational is exact at that beat (a value up to `gap_min/8` away is a hit), and it does not support a claim about the `2/3` or the form of the logarithm beyond class membership. A coarse O is outside `gap_min/8` of every class and is a strong statement. The tier cannot change H against O for two beats of one tier; it can change fine against coarse, and both support `Q`.

## Outcomes per beat, and the order of decision

Outcomes: **N** no price on a first band (C1 or C3 fails); **D** a price, axes differ (C2 fails on a list not marked covariant); **G** unreadable (a geometry or quadrature gate fails, a covariant list's spread exceeds `1e-6`, or level 4 does not confirm); **H(Q)** `PV` within the assigned window of exactly one class `Q`; **O** `PV` within the assigned window of no class.
A beat with outcome H(Q) supports the readings in `Q` and the readings that are n/a at that beat; silence neither supports nor excludes.

**Order of decision, first that applies; each beat has exactly one outcome.**
1. An **instrument-validity gate** fails on a real run: G-L, G-D, G-N, G-Ward, G-U, G-V, G-screw, G-P, G-table (G-L, G-D and G-N run on every beat with its own `N, J`, b2 included), and **G-test, G-F, G-sing, E1 and E2 run on P** (the gate beat: a failure there is a fault of the instrument or of the gate's bar, not of a candidate beat). Survey branch 1. It is not an outcome of the beat. On any other beat G-test, G-F and G-sing failures are rule 2, E1 failing is rule 3 and E2 is rule 4.
2. A **geometry or quadrature gate** fails (G-F hygiene, G-test, an exact resonance point off the six found by G-sing's refinement, a covariant list's spread above `1e-6`, level 4 or readability not satisfied): **G**.
3. **C1 or C3** fails (E1 drift, a second sign change of `s`, grid component not the star set): **N**.
4. **C2** fails on a list marked non-covariant: **D**.
5. Otherwise **H(Q)** or **O** on `PV`.
The origin constant at beats other than P is not tested by this survey (owed work); no outcome depends on it.
Whether a list is covariant is fixed by construction in the candidates table and checked by G-screw; it is not decided by the run.

Recheck of the four double landings of v2: (a) `PV` hits a class: H(Q) by rule 5, whatever the contact constant, which is not tested; (b) a star-shape failure: N by rule 3 (not G), and the G-F hygiene tests are separate and give G by rule 2; (c) b2's E1 drift read with a failing G-L: rule 1 first, branch 1, so E1's `D` is never read from an invalid evaluator; (d) a covariant list's spread above `1e-6`: G by rule 2; the same spread on a non-covariant list: D by rule 4; the status is fixed by construction.

## Staked

- **S1 (the gate).** P reproduces `X_0, X_1, X_2` at levels 2 and 3 to `1e-9` of the banked values (`0.0204695950, 0.0204696000, 0.0204695958` and `0.0205132497, 0.0205132448, 0.0205132440`). Level 4 (`0.0205137979, 0.0205137930, 0.0205137922`) is added as banked, not rerun.
- **S2 (b2, the C1 plant, with its qualifier).** b2 is N: the shell mean `D_j(3e-5)` and `D_j(1e-5)` are `1.5` within 10 percent, positive, for every `j`, and `X` drifts at `0.0759909` per unit `ln(1/RMIN)`. This is a statement about the evaluator's photon, not about walks with `J != N`.
- **S3 (the unalike beats).** e2, e4, PPrev, S, control are each D, N or G. Reported with their `X_j`.
- **S4 (the mirror).** Pmirror is H(all five) and `PV` equals P's within the fine window. A difference is outcome O and the finding: the handedness of the cycle sets the price. Pmirror reproducing P is outcome H(all five) and does not enter the set of separating witnesses (`W` below).
- **S5 (the cut).** d6, d7, d9 have `U` identical to P's (G-U) and a vertex that differs (G-V). Each is H({A}) or H({B, B', I, C}) or O. The first removes B, B', I, C; the second removes A. Blind.
- **S6 (b1).** Each of H({A}), H({B, B'}), H({C}) or O. Blind. Only b1 separates B from C.
- **S7 (PP).** Read at the coarse tier. It is not expected to be unreadable: the resonance funnel is wider but its zeros are the six axis points only. PP is G only if its surface-peak test (G-test) fails, or level 4 or readability fails. Only PP separates B, B', I. If PP is G, branch 6 follows for them and the owed instrument is stated (G-test).

## The survey's branch: intersection, one for every combination

After the beats are read, let `W` be the beats other than P with outcome H or O, **excluding Pmirror when its outcome is H** (Pmirror enters `W` only as O); `V` the beats with N or D; `R*` the set of readings in the intersection over
the H beats of `W` of (their `Q` plus their n/a readings); P adds nothing to `R*`. Exactly one branch applies, tested in this order of exclusive conditions:

| branch | condition | what is reported |
|---|---|---|
| 1 instrument fault | an instrument-validity gate fails on a real run (rule 1 above), or a plant or an expected-fail check is not caught by its named gate | the gate. Beat gates failing are outcome G, not this branch |
| 2 P alone | not 1; `W` empty; `V` non-empty | beat P is singled out by the criterion: every other beat read is N or D |
| 3 no second beat read | not 1; `W` and `V` both empty (every other beat G or not run) | `R*` = all five; the beats and their gates |
| 4 no reading general | not 1; `W` non-empty; some beat in `W` is O, or `R*` is empty | the formula on P is true of P and the beats that hit it; Pmirror differing from P is reported under S4 |
| 5 one reading survives | not 1; `W` non-empty, no O; `|R*| = 1` | the reading (A, B, B', I or C) and the beats that decided it |
| 6 several survive | not 1; `W` non-empty, no O; `|R*| >= 2` | the set, and which beats would split it (for example "B, B', I, C survive; only PP separates B, B', I; PP is G") |

Conditions are mutually exclusive and cover every combination: 1 fixes the fault case; otherwise `W` empty splits on `V` into 2 and 3; otherwise 4 takes any O or empty `R*`, and the rest split on `|R*|` into 5 and 6.

## Gates

**Instrument-validity gates** (failure on a real run is survey branch 1). **A plant run is a deliberately faulty configuration: its named gate must fail, and failing is the plant being caught. A plant not caught is branch 1.**
- **G-P.** S1.
- **G-U.** `|U_d(k) - U_P(k)| < 1e-14` at 1,000 random `k` for d6, d7, d9; the same photon `s`, `w_B`.
- **G-V.** At the 20 fixed `(k, q)` of `gv_points.txt` (rule: `numpy.random.default_rng(20261203)`, `k` and `q` uniform in `[-pi, pi]^3`, keep the first 20 draws for which the whole-list spatial vertex `vertex_spatial_l`, maximum over the three axes, differs from P's by more than `0.1` for each of d6, d7, d9), the Rust vertex differs from P's by more than `0.05` for each of d6, d7, d9, and at `q = 1e-6` the largest difference is below `1e-9`. The 20 points have scratch differences `0.103` to `0.236` (a margin of at least `2` over the threshold) and `4e-14` at `q = 1e-6`; because the points are fixed, a correct build cannot false-fail. A constructor that silently merges the cut passes G-U, G-Ward, G-screw and G-P and fails only here.
- **G-Ward.** `ward_residual_l` below `1e-12` on every list.
- **G-table.** The bookkeeping reproduces the P row (all readings `0.0205144` to `1e-6`) and the class table above.
- **G-screw.** The general `screw_residual_list` (first frame by label) below `1e-12` on every list marked covariant; on a list marked non-covariant (e2, e4, PPrev, S, control) it must exceed `1e-3` (an expected-fail check: passing is the fault).
- **G-L (local form).** On every beat with its own `N, J`: at 20 points `r in [1e-5, 1e-4]` over the sphere, exact `g_j` against `N [3 N^2 - J^2 - 3 (N^2 + J^2) n_j^2]/(8 J^3 r^3)` within `1e-3` relative; at `r = 1e-3` the relative residual is 5 to 20 times its value at `1e-4` (the remainder is `O(r)`, about `0.26 r` in the mean). Run first on P, the P row printed in the stake before any other beat is read. At b2 the local form is the evaluator's own, so G-L must pass there; the b2 plant is caught by E1, not G-L.
- **G-D (derivative self-check).** On every beat, at 10 points inside that beat's `F` (directions over the sphere, radius at most `0.9 r_f(n)`): `relA(h, h/2)` and `relA(central, one-sided)` at most `1e-6`, and `|B_j(h) - B_j(h/2)|` at most `5e-5` absolute for each `j` (P's banked absolute errors are `1.6e-7` to `7.1e-6`, so `5e-5` is seven times P's worst). The sample box is the beat's fold, not the cube `[-0.55, 0.55]^3`. Absolute, not relative, so a small `B_j` cannot false-fail it. Run on P first.
- **G-N (the step size sees the right `N`).** At 100 points of `F`, 50 interior and 50 at radial fractions `1 - 1e-2` and `1 - 1e-3` of `r_f` within `0.3` rad of the six axes: `steps()` returns `hz, hp` equal within `1e-12` relative to an independent pointwise computation of `rho_res = min(t, 2 pi - t)`, `t = N w_B + Omega`, `N = frame_blocks(list).len()`. G-D alone cannot see a wrong `N` in `steps` at interior points (the truncation error `(h/rho)^4/30` is below `1e-9` for a factor-2 error in `rho_res`), so this gate does.

**Beat gates** (failure is outcome G for that beat; plants and known-bad beats failing them is not an instrument fault). G-test, G-F and G-sing, run on P, are instrument gates (see rule 1):
- **G-F (geometry hygiene).** `s > 0` at 2,000 points on the sphere `r = R_IN`; no ray returns NaN (the assertion in `gen_points` is to be added); `r_f(n)` is `C^1` on each pyramid (finite-difference slope along 2,000 great-circle steps of `1e-3` rad has no jump above `0.05`); the measured maximum `r_f` replaces the `rmax <= 1.12` test. The star-shape tests (one sign change per ray, grid component at `81^3`) belong to C3 and give N.
- **G-test.** The quadrature's test functions on this beat's `F`: volume and `1/(r^2 + 0.01)` to `1e-9`; **gate A**, the brute-force check: level 4 against the midpoint grid of the generalised box (Code owed item 5), the volume and `Int 1/(r^2 + 0.01)` each within `3e-3` relative; a `1/d^2` peak at a boundary resonance of this beat (not the hard-coded `pi/3`) to a bar relative between levels 3 and 4 that is tiered like the surface-peak bar: **`5e-6` on fine-tier beats** (P's banked peak change is `2.25e-6`: `6.719985125` to `6.720000248`) and **`1e-3` on coarse-tier beats**, for the same reason (a relative error `eps` on a peak costs at most about `eps |PV|`, and the coarse budget at PP is `9` percent of the smallest class; `5e-6` there would be about `2 x 10^3` times stricter than the reading needs), P's row printed first; and the **surface-peak tests**, run on every beat, on the wedge `R_IN < r < r_f(n)`, both between levels 3 and 4: (i) `T(l) = 1/(r^2 D(l)^2)` with `D(l) = (pi - w_B(l)) + (pi - Omega(-l))`, the real one-sided denominator evaluated pointwise from the walk (`t = w_B + Omega`, resonance at `D = 0`); (ii) its linearisation `T_lin = 1/(r^2 (dev(n) + b(n)(r_f - r))^2)`, `dev(n) = |Omega(-l_f) - pi|` at the fold point and `b(n) = |d w_B/dr| + |d Omega/dr|` there, whose radial integral is exact, `(1/b)[1/dev - 1/(dev + b(r_f - R_IN))]`, so the radial rule is tested against it. The profile is one-sided: `D` falls monotonically to its minimum at the fold (reviewer's pointwise table: P `(1,1,1)` `dev 0.189`, `b ~ 5.1`; PP `(1,1,1)` `dev 0.0386`, `b ~ 11.6`; PP `(0.3,0.1,0.95)` `dev 0.0094`), about twice as narrow as a symmetric Lorentzian of width `dev/|d Omega/dr|`. The bar of the surface-peak tests, relative, between levels 3 and 4: on **fine-tier beats** `max(5e-6, 2 x P's observed change on T and T_lin)`; on **coarse-tier beats** `1e-3`. Reason for the coarse value: a relative error `eps` on the peak integrand costs at most about `eps |PV|` in `PV` (the peak share of the integral is `35` percent at P); the coarse readability budget at PP is `0.227` in `PV` against the smallest class `|PV| = 2.50`, i.e. `9` percent, so `1e-3` is `90` times inside it, whereas the fine bar would demand about `10^3` times the accuracy a coarse reading needs. The fine-tier bar is fixed from P's row, printed before any other beat is read, and is blind to PP. **P's cap, fixed now:** P's observed change on `T` or `T_lin` must be at most `2e-5` (nine times P's banked peak change `2.25e-6`); above it the survey stops (branch 1). The bar is therefore at most `4e-5`; the cap can fail on P. P must pass the surface-peak tests within the cap. PP is G if and only if the surface-peak tests miss PP's tier bar (`1e-3`). They run on the whole fold, not at a sampled direction: PP's `dev/dist` runs from `0.010` to `0.094` (P `0.19` to `0.68`). If they fail, the owed instrument is: radial panels graded toward `r_f(n)` from the scale `dev(n)/b(n)` and a boundary patch covering the whole fold.
- **G-sing (inventory, and a refinement check).** Lists the points of `dF` with `|Omega(-l) - pi| < 1e-6` by refinement from the scan, and reports `s_res`, the median of `|Omega(-l) - pi| / dist` over the fold for `0.02 < dist < 0.3`, `dist` from the nearest of the six boundary points `+-(pi/J) e_a`. Scratch record: P `0.501`, b1 `1.715`, PP `0.076` (reviewer: `0.50`, `1.70`, `0.076`); Pmirror `0.501`, e4 `0.331` (scratch); all are recomputed at the run. `s_res` is a report; it does not set G. An exact resonance point found off the six is G (the grading is incomplete).
- **E1 shell-flat (C1; failing it is outcome N).** At `r = 1e-5` and `r = 3e-5` the Gauss-Legendre sphere means `D_j(r) = r^3 <g_j>` satisfy `|D_j| <= 3e-5` for every `j` and `|D_j(3e-5) - D_j(1e-5)| <= 3e-5`; the dropped-core estimate is below `1e-5`. The non-log part is `c r/(4 pi)` with `c` about linear in `J` (P `0.8`), at most `7e-7 (c/0.8)` at these radii. Predicted: P `|D| <~ 1e-5`, b2 `D = 1.5`. Run on P first (banked) and print `D` beside the bar. `3e-5` is `5e4` below b2's. A `D` of `1e-4` would move `X` by `7e-5`, more than `e`.
- **E2 alike (C2).** The spread of `X_0, X_1, X_2` against the beat's window; on a covariant list above `1e-6` is outcome G.

## Plants

Each row is a separate run with the named switch (Code owed, plant switches). The named gate must fail; failing is the plant being caught.

| plant | switch | caught by (the gate that fails on it) |
|---|---|---|
| P run on `broken_reversal_list` (two frames swapped) | `broken_reversal` | G-P and G-screw |
| `control` pushed through route R as if covariant | `control_covariant` | G-screw expected-fail (`1.99`), then E2 |
| b2 (`J = 1.5`, `N = 3`) | none: the list `b2` | E1 (S2); G-L must pass there |
| `v_j = 3 p_j` left in place on PP | `vj3` | G-L (G-P cannot see it: at `N = J = 3` it is right) |
| the divisor `3.0` in `B_j` left in place on PP | `div3` | G-L |
| `3.0 * photon_w_band` in `steps` left in place on PP | `steps_n3` | G-N (G-D and G-L do not see it) |
| `R_IN = 1.0` left in place on PP or e4 (fold `0.52`, `0.79`) | `rin1` | G-F (`s <= 0` on the sphere) |
| the `1.12` cut in `in_f` / `rmax <= 1.12` left in place on b1 (`r_f` to `1.36`, `0.38` of rays beyond `1.12`) | `cut112` | the code's `test` gate 0, named in G-F, and gate A (the cut returns false for `F` points beyond `1.12`) |
| the fold scan's `0.6` cap left in place on b2 | `cap06` | G-F (NaN on a ray) |
| d6 with the central split `.5 + .4` (changes `U`) | `split_bad` | G-U |
| `beat_split_list` returning P's list under the d6 name (a merge) | `split_merge` | G-V, and nothing else |
| the readings formed with frames where sub-steps belong | `table_frames` | G-table |

**Faults not planted, and what covers them.** (i) Grading moved off the axes: its failure at P or b1 is not derived here (the production grading is what gate G-test's `1/d^2` peak and surface-peak tests exercise at the real resonance), so no plant is claimed. (ii) `grade_six_balls`: the six-point grading is the production grading at PP, not a fault. (iii) The gate A box left at `[-1.1, 1.1]^3`: scratch shows b1's `F` has `max |l_a| = 1.047`, inside that box (its fold bulges along the diagonals, not the axes), so a wrong box does not by itself fail gate A on b1; the `1.12` cut (`cut112`) does, and is planted. (iv) `RHO1`, `RHO_C`: the retired patch variant only (Code owed item 6), not production. In each case the fault is covered by the gate named, or is not a fault of the run, and no plant is claimed for it.

## Code owed

Files: `engine/crates/holon-unify/src/lorentz3.rs` and `engine/crates/holon-unify/examples/lorentz3c_formula.rs`. A writer needs nothing outside these two files, the appendix below, and this stake.

1. **`lorentz3.rs::screw_residual_list`:** `fa = walk_matrix(&list[frame_blocks(list)[0].0..frame_blocks(list)[0].1], k)` in place of `list[..5]`; the table's screw column is then reproduced to `1e-14`.
2. **List constructors in `lorentz3.rs`**, for the names and sequences in the appendix: `beat_frame3_list(alpha)` (b1, b2), `beat_mirror_list()`, `beat_split_list(kind)` (d6, d7, d9), `beat_two_list()`, `beat_four_list()`, `beat_pp_list()`, `beat_fwd_rev_list()`, `six_order_list()`. `triple_list`, `control_list`, `beat_rev_list` exist. Frame labels are distinct per block. Check each against the candidates table's screw and node columns.
3. **`lorentz3c_formula.rs`:** `run <level> <name>` with the list chosen by name (the `ladder`, `pt` and `rg1` modes follow through `Ctx`), `N = frame_blocks(list).len()`, `J` from the sum of `alpha` per axis (checked equal on the three axes), replacing `3.0 * photon_w_band` in `steps`, `v_j = 3 p_j`, the divisor `3.0` in `B_j`, and `Z = exp(-3 mu)`. `let c0 = 1.0 / (24.0 * PI * PI)` in `run` is kept at P's value and printed as `X (P's c0)`. `run`'s consistency integral `q(j) = 0.25 (r^2 - 3 l_j^2)/r^5` is the `N = J` local form: correct for b1, d, PP, Pmirror, wrong for b2 (a spurious "expect 0" failure, to be read as the plant).
4. **Plant switches:** a `--plant <name>` argument (or a field of `PlantOpts`) with one switch per row of the Plants table that re-installs the old value or fault: `broken_reversal`, `control_covariant`, `vj3`, `div3`, `steps_n3`, `rin1`, `cut112`, `cap06`, `split_bad`, `split_merge`, `table_frames`.
5. **Gate A box (the brute-force volume check in `test`, now the named gate A in G-test)**, hard-coded to the midpoint grid on `[-1.1, 1.1]^3`, `n = 200`, the `in_f` bisection on `1 < r < 1.12`, tolerance `3e-3`: generalised per beat to half-width `1.05 x` the measured maximum `r_f`, `n` such that the step `h <= 0.01 x` the measured minimum `r_f`, tolerance kept at `3e-3`, and the `in_f` shell test replaced by the measured `[r_min, r_max]`. (b1: half-width `1.43`, conservative since `max |l_a| = 1.047`; PP: `0.55`, `n` about `211`.)
6. **Patch radii:** `RHO1 = 0.08`, `RHO_C = 0.25` and `centres()` are used only by `gen_points_patches` (`#[allow(dead_code)]`, the retired variant); production `gen_points` uses the pyramid rule and does not read them. They are left unchanged and not scaled. If the patch variant is revived: `RHO1 = 0.08 x min(1, 3/J)`, `RHO_C = 0.25 x min(1, 3/J)` (PP `0.04`, `0.125`; e4 `0.06`, `0.1875`), disjoint balls inside the inner region, the `(1 - chi)` weight in the inner ball as in the wedge. The boundary singular values of `J_e(-l*)` at `l* = (pi/J) e_a` are P `3, 0.683, 0.183`; b1 `3, 2.366, 0.634`; PP `6, 0, 0`, for the record; the boundary geometry that production uses is `fold_radius`/`fold_along` bisection.
7. **Fold search and test functions:** `R_IN = 0.9 x` the minimum first-fold radius from a ray scan (printed); scan cap `2 pi`; the NaN assertion in `gen_points`; a check that `s` has no sign change between `R_IN` and `r_f` other than the one found. `centres()` and `test`'s hard-coded `PI/3.0` in the `1/|l - (pi/3) e_0|^2` peak use the fold's axis radius `pi/J`.
8. **Where each gate's quantity lives.** `steps` is private to the example (G-N reads `hz, hp` from it in the same file, against an independent `rho_res = min(t, 2 pi - t)`, `t = N w_B + Omega`). G-sing uses `omega_of` and `walk_matrix` (public in `lorentz3.rs`). The surface-peak tests need `r_f(n)` from `fold_radius`, `dev(n)` and `b(n)` by central differences, `h = 1e-6`, of `photon_w_band` and `omega_of` along the ray.
9. **`gen_points` assumes:** (1) the singular boundary points are the six axis directions (dyadic grading toward `u = 0`, `v = 0`), true of P and b1 and of PP's exact zeros, with PP's funnel wider (the surface-peak test decides whether the grading resolves it); (2) `F` is star-shaped; (3) the only interior singular point is the origin; (4) the direction rule is invariant under the cube group (any beat); (5) `r_f(n)` is smooth on each pyramid (G-F's `C^1` check; b1's runs `1.02` to `1.36` with up to 5 sign changes of `s` on `(0, 2 pi]`). The quadrature levels are tuned to P (`nth: 18/26/34`; level 4 is `95,551,488` points); at another fold aspect the same level is not the same accuracy, which the level 4 condition absorbs.
10. **`gv_points.txt`** (the 20 `(k, q)` of G-V) is committed with the stake and is the authority; the draw rule alone is ambiguous in order.
11. **A mode printing** `D_j(r)` per sphere (E1), the local-form comparison (G-L), the sign counts (G-F), the boundary inventory and `s_res` (G-sing), the G-D points in `F`, the surface-peak tests, the `PV` and `X (P's c0)` together; the readings and classes as one small function.
12. **Owed work, not built in this survey:** the test of the origin constant `-2/3` at beats other than P: a Rust function in the engine crate (not a Python port; RESIDUE2's `contact0.py` is a reference only) computing the scale-`mu` origin constant, a one-dimensional radial quadrature of the local form at the beat's readout `n (1, 0.6, 0.8)`, printing `c0_beat` so that `X = -[PV/(2 pi)^3 + c0_beat]` can be formed. Until it is built the survey decides `PV = -(pi/2) K ln f` only.

### Run order

1. On P: G-L, G-D, G-N (each prints its P row); G-Ward; G-table; the lists' G-U and G-V (d6, d7, d9 against P) and G-screw (every list, both directions); then G-F, G-test (gate A, peak and surface-peak, with P's observed changes and the cap `2e-5`), G-sing (`s_res`, the six points), E1 (`D_j` beside the bar), E2 (spread against `1e-6`). The printed P rows are the bars of record. A failure here is branch 1.
2. P reproduces: S1 at levels 2 and 3 to `1e-9`; level 4 is banked, not rerun.
3. For each candidate beat, its gates in this order: G-L, G-D, G-N (instrument: a failure is branch 1), then G-F, G-test, G-sing, then E1, E2.
4. Each beat's run at levels 2 and 3; level 4 only for a beat that is H(Q) or O at level 3.
5. The plants as separate runs, one `--plant` switch each, each with its named gate expected to fail.
6. The tables and the branch.

### Appendix: the lists

Axes 0-indexed; a sub-step is `(axis, alpha)`; matrix order, entry 0 leftmost; `frame` labels are given with each list (blocks in matrix order). Frame templates for orders `o = (o0, o1, o2)`:
- `pal5(o)`: `(o0,.5)(o1,.5)(o2,1)(o1,.5)(o0,.5)`.
- `tri(o, a)`: `(o0,a)(o1,a)(o2,a)`.
- `d6(o)`: `(o0,.5)(o1,.5)(o2,.5)(o2,.5)(o1,.5)(o0,.5)`.
- `d7(o)`: `(o0,.5)(o1,.5)(o2,.25)(o2,.5)(o2,.25)(o1,.5)(o0,.5)`.
- `d9(o)`: `(o0,.25)(o0,.25)(o1,.5)(o2,.25)(o2,.5)(o2,.25)(o1,.5)(o0,.25)(o0,.25)`.

Written out for d6, d7, d9 (orders `[2,0,1]`, `[1,2,0]`, `[0,1,2]`, labels `0, 1, 2`; the same `U` as P, checked):
- d6: frame 0 `(2,.5)(0,.5)(1,.5)(1,.5)(0,.5)(2,.5)`; frame 1 `(1,.5)(2,.5)(0,.5)(0,.5)(2,.5)(1,.5)`; frame 2 `(0,.5)(1,.5)(2,.5)(2,.5)(1,.5)(0,.5)`.
- d7: frame 0 `(2,.5)(0,.5)(1,.25)(1,.5)(1,.25)(0,.5)(2,.5)`; frame 1 `(1,.5)(2,.5)(0,.25)(0,.5)(0,.25)(2,.5)(1,.5)`; frame 2 `(0,.5)(1,.5)(2,.25)(2,.5)(2,.25)(1,.5)(0,.5)`.
- d9: frame 0 `(2,.25)(2,.25)(0,.5)(1,.25)(1,.5)(1,.25)(0,.5)(2,.25)(2,.25)`; frame 1 `(1,.25)(1,.25)(2,.5)(0,.25)(0,.5)(0,.25)(2,.5)(1,.25)(1,.25)`; frame 2 `(0,.25)(0,.25)(1,.5)(2,.25)(2,.5)(2,.25)(1,.5)(0,.25)(0,.25)`.

| name | frame template | orders in matrix order | labels in matrix order |
|---|---|---|---|
| P | `pal5` | `[2,0,1] [1,2,0] [0,1,2]` | `0 1 2` |
| Pmirror | `pal5` | `[1,0,2] [0,2,1] [2,1,0]` | `0 1 2` |
| b1 | `tri(o, 1)` | as P | `0 1 2` |
| b2 | `tri(o, .5)` | as P | `0 1 2` |
| d6, d7, d9 | `d6`, `d7`, `d9` | as P | `0 1 2` |
| e2 | `pal5` | `[1,2,0] [0,1,2]` | `0 1` |
| e4 | `pal5` | `[0,1,2] [2,0,1] [1,2,0] [0,1,2]` | `0 1 2 3` |
| PP | `pal5` | `[2,0,1] [1,2,0] [0,1,2] [2,0,1] [1,2,0] [0,1,2]` | `0 1 2 3 4 5` |
| PPrev (P, then its reverse in time) | `pal5` | `[0,1,2] [1,2,0] [2,0,1] [2,0,1] [1,2,0] [0,1,2]` (P's three blocks reversed, labelled `5 4 3`, leftmost; then P, labelled `0 1 2`) | `5 4 3 0 1 2` |
| S (the six orders `123 231 312 321 213 132`, 1-indexed, as matrix-order frames; they live in `beat_cycle1.rs` of another crate) | `pal5` | `[0,1,2] [1,2,0] [2,0,1] [2,1,0] [1,0,2] [0,2,1]` | `0 1 2 3 4 5` |
| control | `pal5` | `[1,2,0] [0,1,2] [0,1,2]` | `0 1 2` |

These lists reproduce the candidates table's screw column (scratch `lib.py`, `screw.py`).

## What it decides, and what it does not

It decides whether the band integral `PV = -(pi/2) (2^m/f^2) ln f` (the counts form without its origin constant) is a rule of beats or a number belonging to beat P, and, by the classes,
which of A, B, B', I, C survive. It does not test the origin constant `-2/3` at beats other than P (owed work). It does not choose the kernel's beat and does not derive the price. It says nothing about the
regulator ladder on the GPU lane. A b2 result says something about the evaluator's photon at `c != 1`, not about the walk.
