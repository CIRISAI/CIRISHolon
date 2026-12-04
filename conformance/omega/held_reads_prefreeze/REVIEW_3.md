# REVIEW_3: HELD-READS-1 v3 and HELD-READS-2 v3

All checks off the staked points: spinor, beat P, free = beat axis parallel to the read axis to `1e-9`, places `0..14` by cyclic conjugation (instrument validated in round 1). Lattices 12, 16, 20, 24, 28, 36, 40, 48 per axis. Nothing at 32 and nothing at the staked flavour parameters.

## REVIEW_2 items

| item | status |
|---|---|
| R2-1 Result B null | partly closed: the frame-structure null is now stated as numbers and they are right (below); but the new B-exclusive flag is false as written, see R3-1 (BLOCKER) |
| R2-2 C4 derived | closed (my four parameter sets: `D2(5)` rank 5, `D2(10)` rank 14, mirror for `p = 1..4`: matches the text) |
| R2-3 comb counts | closed (`n_m = 15, 5, 15, 3, 5` is right; Hs-aligned holds off-point, R3-5) |
| R2-4 G10 run length | closed (R3-3) |
| R2-8 G6(b) bar | closed |
| R2-9 origin mode | closed |
| R2-4b gates E5, E6 | closed (G10, G11) |
| R2-5 edge artefact | closed in form: smooth rows, sharp window as control, E8 correct (R3-4) |
| R2-6 rows in Q | closed |
| R2-7 floor | OPEN (R3-6): the probability statement is wrong and the sample is under-specified |
| R2-10 parameters | closed (`h = 0.02`, `n = e_a`, `k_perp`, `k_0`) |
| R2-11 `F_N` block | closed |

## New findings

### HELD-READS-1 v3

**R3-1. BLOCKER. B-exclusive cannot fire for any of the three axis reads; the v3 sentence that says it is "non-empty at every place" is false; and the one read where it fires is the one the stake calls a null.**
v3 defines `E(u, a)` as the modes of `F(u, a)` that are in no other `F(w, a)`, `w != u`, over the 14 other places, for the three axes `a = e_1, e_2, e_3`, and states "Off-point it is non-empty at every place" and "`E(u, a)` is nonzero at every off-word place (72 to 104 per axis on lattices 20, 24, 28)". Those numbers were round 1's count of modes free at SOME off-word place and at none of the words; that is not `E`. Computed as defined:
- Axis reads, `E(u, a)` for every place `u in 0..14` and every axis, lattices 20, 24, 28, 36 (and 16, 40, 48): **0 everywhere.** Many places have twins with an identical free set (lattice 28, axis 1: places `(0,1)`, `(2,3,6,9)`, `(4,5,10)`, `(7,8)`, `(11,12)`, `(13,14)`; every place has at least one twin, because a sub-step about the read axis leaves the free set unchanged and the frame's palindrome supplies the rest). So no mode is held by one place alone.
- So B-exclusive as staked will read NOT FIRED on the axes, for a structural reason, and the text that tells the reader it is "generic" must go.
- The read along the diagonal `(1,1,1)/sqrt 3`, which v3 treats as a null row ("MASS-PERIOD-1: none free at place 0"), is the opposite: on lattices 16, 24, 40, 48 (all divisible by 8, as 32 is) there are `0` free modes at places `0, 5, 10` and `12, 20, 20, 12` at places `1..4`, `6..9`, `11..14`; the exclusive counts are `E = 8, 2, 2` at places `2, 3, 4` (and the same at `7, 8, 9`, `12, 13, 14`), so these modes are held by one place alone; on lattices 12, 20, 28, 36 (not divisible by 8) the diagonal has none at any place. At lattice 16 place 2 the twenty modes are beat-P modes of `omega = pi/3` and `2 pi/3` (periods 6 and 3 in beats), the classes where MASS-PERIOD-1 found no read-stable state at place 0 under any of the four reads. The record says none at place 0 for the diagonal; it says nothing about the other places.
- Generic axes are the real null: `(1,2,3)/sqrt 14` and `(1,2,2)/3` have no free mode at any place on lattices 16, 20, 24. `(1,1,0)/sqrt 2` has free modes at the words as well (40 at lattice 16, 24 at lattice 24).
So B-exclusive can both fire and not fire, off-point: NOT FIRED for the three axes, FIRED for the diagonal at lattices divisible by 8; the generic axis `(1,2,3)` is a null that does not fire. If the staked 32-lattice behaves like 16, 24, 40, 48 (divisible by 8) the diagonal read at off-word places is a candidate of exactly the kind the owner asks about; I have not computed it at 32.
Replacement (Result B reads and gate G10):
> **Read axes.** `n = e_a` for `a = 1, 2, 3` and `n = (1,1,1)/sqrt 3`, the four reads of MASS-PERIOD-1, each a result row. Null rows: `n = (1,2,3)/sqrt 14` and `(1,2,2)/3` (no free mode expected at any place; any occurrence is B0). The diagonal is not a null row: delete "the diagonal ... is a null row" in G10 and in HELD-READS-2.
> **B-exclusive (headline flag, per read).** For each read, a persisting mode held by one place alone: `E(u) = |F(u) \ union over w != u of F(w)| > 0` for some place `u` that is not a word place. Reported per read with the place, the count, the beat's period class, the angle `sin theta`, and the persistence over `N` beats (G10).
> **B-off-word-only (second flag, per read).** The read has free modes, none at the word places `0, 5, 10` (so the place set where they persist is entirely off the words). Reported with the places and counts.
> The old sentences "off-point it is non-empty at every place" and "`E(u, a)` is nonzero at every off-word place (72 to 104)" are deleted; the numbers they quoted were counts of modes free at some off-word place.
Keep B-structural (it is a statement about triples, and it is right off-point, see R3-2).

**R3-2. CLOSED with NOTE. The frame-structure null is stated as numbers and they are right.** `T(U_0..U_4)` at lattice 20 is `0, 600, 216, 24, 600`; at 28 `0, 888, 312, 24, 888`; my 24: `48, 792, 264, 72, 792`; 36: `0, 1176, 408, 24, 1176`. The staked order `T(U_0) < T(U_3) < T(U_2) < T(U_1) = T(U_4)` holds at all four, with `T(U_1) = T(U_4)` at all four. NOTE: this is for the three axes only; if the diagonal and the other reads enter the triple statistic, restate it per read.

**R3-3. CLOSED. G10's run length follows from the nearest miss.** Loss after `N` beats `~ N h sin^2(theta)/2`; asking it to exceed `1e-9 x 10^3 = 1e-6` gives `N >= 2e-6/(h sin^2 theta_min)`; v3's `N = max(4000, ceil(2e-6/(h sin^2 theta_min)))` is that. With `theta_min = 7.7e-4` it gives `169` (v3 says `168`: the integer is the ceiling, `168.8` rounds up to `169`; say `169`); with the record's place-0 nearest miss `4.5e-3` it gives `5`, so `4000` governs. `theta_min` is a geometric property of the free/not-free classification, known before any evolution; state that the classification is done first. The 3x3 prediction covers resonant modes (`2 omega` near `0 mod 2 pi`) where the small-angle formula does not apply.

**R3-5. NOTE. Hs-aligned holds off-point.** `C(3, s)` (modes free along a common axis at all three places of the comb), `s = 0..4`: lattice 20 `432, 216, 216, 216, 216`; 24 `516, 252, 252, 252, 252`; 28 `624, 312, 312, 312, 312`; 36 `804, 396, 396, 396, 396`. `s = 0` is strictly largest at all four, the other four tie. State that "along a common axis at every place" is the definition (I used it) and that ties among `s = 1..4` are expected.

### HELD-READS-2 v3

**R3-4. CLOSED. E8's bond factor is right.** Independent derivation: the read acts as `rho -> sum_i K_i rho K_i^dagger` with `K_i = sum_x |x><x| (x) K_i(x)`, `K_0(x) = k_0(x) I`, `K_1(x) = k_1(x) sigma_n`, `k_0 = sqrt((1+e)/2)`, `k_1 = sqrt((1-e)/2)`. The spin-traced bond `(x, y)` goes to `tr[K_0(x) rho_{xy} K_0(y)^dagger] + tr[K_1(x) rho_{xy} K_1(y)^dagger] = (k_0 k_0' + k_1 k_1') tr rho_{xy}`, using `sigma_n^2 = I` and the cyclic trace. So `c = sqrt((1+e)(1+e')/4) + sqrt((1-e)(1-e')/4)`: equal to v3's. Checks: `e = e'` gives `c = k_0^2 + k_1^2 = 1`; `e' = 1` gives `sqrt((1+e)/2)`; Cauchy-Schwarz gives `c <= 1`; with `eps = 1 - e` small, `c - 1 = -(sqrt eps - sqrt eps')^2/4` to first order in `eps`, as v3 writes. The `-eps/(4 ell)` scale for a raised-cosine ramp: `sqrt(s) = sin(pi x/(2 ell))`, `sum (Delta sqrt s)^2 = pi^2/(8 ell)`, so the sum is `-eps pi^2/(32 ell) x` (bond weight) `= -0.31 eps/ell`, against v3's `-0.25 eps/ell`; "about" holds, and C2 compares across `ell` so the prefactor does not matter. NOTE: write `pi^2/32`.
Two FIX items inside HELD-READS-2:

**R3-7. FIX. C2's "averaged over one circulation of the ring" has no meaning for this state.** The pump contracts the state by `(1 - a)` per beat, `a = 0.01`: the held packet is a wake that decays over about `1/a = 100` beats, `300` frames. At speed `v` the wake extends `300 v` sites, so for `L = 256` the state does not circulate before it decays unless `v` is near light (`256` frames for light). For `v = 0` (the 368 rest modes) and small `v` there is no circulation at all. State instead: the ramp sits at a stated distance downstream of the injection point (suggest `64` sites), the quantity is the steady-state `Delta Z_read` per beat at that fixed ramp, and C2 (`ell Delta Z` equal within `20 %`) is staked only for classes with `|v| > 0.3` (so the wake reaches the ramp with weight `exp(-64/(300 x 0.3)) = 0.5`); other classes are reported.

**R3-6. FIX. The floor `phi = mu + 6 sigma` has a wrong tail statement and an undefined sample.** "For rounding scatter close to half-normal it puts a false exceedance below one in `1e8` per row": for a half-normal of scale `s`, `mu + 6 sigma = (0.798 + 6 x 0.603) s = 4.42 s` and the tail beyond is `2(1 - Phi(4.42)) = 1.0e-5`, not `1e-8`. And the sample ("`|Delta Z_read|` per beat over all uniform-read rows at the run's full length") is ambiguous: pooled per-beat values (about `13,000` beats times the number of rows) would give thousands of exceedances by chance at `1e-5`; one number per row would make `sigma` come from a handful of rows. State the unit and the sample.
Replacement:
> The floor `phi` is `100 x` the largest `|Delta Z_read|` per beat, over every beat of every uniform-read row at the run's full length (G6's null set, all classes, places and axes). By G6 it is below `1e-13`. A row's value is the mean over its last `1000` held beats of `|Delta Z_read|` per beat (the quantity tested against `phi`). No probability statement is made; the margin to the smooth-window value (E8: order `1e-4` of the bond weight at `ell = 32`) is about eleven orders, so the factor does not decide the branch.
Say plainly that Q-zero cannot occur for a state that meets the ramp (E8 says so), so Q is a table, not a test.

**R3-8. NOTE. The diagonal and "null row" wording** in HELD-READS-2 section 2 also needs R3-1's edit. HELD-READS-2 cites HELD-READS-1's free-mode result; R3-1 changes which reads that result covers.

## Answer for the owner

Can HELD-READS-1 return "there is a form that exists only at an off-word read place and persists without upkeep"? As written in v3: **no, not by the flag the stake names.** B-exclusive is restricted to the three axis reads, where it cannot fire (every free mode is free at two or more places, so `E = 0` at every place on all lattices tried). The diagonal read, which the stake sets aside as a null, is where it does fire off-point (lattices 12 through 48; fires at 16, 24, 40, 48, the lattices divisible by 8, with none at the words), with modes of beat period 3 and 6 held by one place alone, and the generic reads `(1,2,3)`, `(1,2,2)` do not fire (null). With the replacement in R3-1 the answer is returned by two flags per read: **B-exclusive** (a mode held by one off-word place alone) and **B-off-word-only** (free modes only at off-word places), each with its place, class and persistence. At the staked 32-lattice I have not computed either; the off-point pattern says the diagonal read is the one to watch.

## Verdicts

- **HELD-READS-1 v3: NOT CLEAN.** 1 BLOCKER (R3-1), 0 FIX, 3 NOTE (R3-2, R3-3, R3-5; all items closed otherwise).
- **HELD-READS-2 v3: NOT CLEAN.** 0 BLOCKER, 2 FIX (R3-6, R3-7), 2 NOTE (R3-4, R3-8). E8, the sharp control, the gates and the plants are closed.
