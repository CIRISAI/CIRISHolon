# DRIFT-2 amendment 3 (DRAFT): the gates that cannot pass on correct code, and the sort of the 26 questions

DRAFT 2026-12-07. Not frozen and not committed. Not reviewed. Before a freeze it needs an adversarial review and the lead's word on every LEAD item. Once frozen it is committed alone, and the reruns come after it.

**Numbering.** `DRIFT2_AMEND2.md` is frozen on `origin/omega/drift2` (eb95c2a2, header 6a4270f5). It stakes SHIFT, W0, BENCH-POS, PB1, PB2, TRAIN, `G-SHIFT`, `G-W0`, `G-TRAIN`, `G-TRAIN-S2T` and plants 70 to 75, and it moves plant 28 to `G-SHIFT (d)`. None of that is built on `omega/drift2-run`. This text is the next amendment, and nothing in it contradicts amendment 2. Where this text says "the stake" it means `DRIFT2_STAKE.md` as frozen (422e7575), and "amendment 1" means `DRIFT2_AMEND1.md` (9a986236).

**Scope.** This text repairs gates only. It changes no staked line, branch, prediction or read bar. The test for each repair is the programme's: the gate cannot pass on correct code as written, and the new bar is derived from something already stated. Anything that does not meet that test is sorted as FINDING, LEAD or CONFIRM, and is not repaired here.

## What was seen when this was written (disclosure)

The author read these files on `omega/drift2-run` at 91758a92:
- `DRIFT2_RESULTS.md`, which contains the diagnostic values. On the mode arm: X-NONE, Q-WHOLE, CUT-SAME, N-AS-DERIVED, L-KEEPS (0.0109 against 0.03), and P9 = 0.092932 (lattice 32) and 0.088289 (lattice 16). On the ramp arm: COLLAPSE-NO, SHAPE-OTHER, SPEED-WEYL (Pearson +0.020) and HAND-SAME. On the slab arm: S-EXACT, SM-OFF, WR-OUTSIDE, and WALL with no clean family-(i) member. The section 10 reads: CHECK-AS-A, SYM-24, C-SPLIT, RV-FIXED-V and T-CHECK-MET.
- `DRIFT2_RULINGS_DRAFT.md` (Q1 to Q26).
- The gate tables:
  - `modes_gates32.txt`, `modes_gates16.txt`, `ramp_gates.txt`, `line_gates.txt`, `line_dev_timing.txt`;
  - `slab_gates_staked.txt`, including its DIAGNOSTIC block (the S-FRONT, SM, WR and WALL values, the per-pair `R_near`, `R_far`, root weights and seam weights);
  - `amend_gates.txt`, including its dev-size block (grid 4, off the staked points). That block holds `G-M0`, `G-CORE-CLOSED`, `G-REV-BAND`, `G-A6-REV` and `G-ECHO-KICK`, with their `R_x` values per pair.
- The plant tables `line_plants.txt`, `slab_plants_staked.txt` and `modes_ramp_plants.txt`, with plant 28's lines excluded from the read.
- The instrument source for `G-GP`, `G-REV-BAND` and the slab wall run.

**Not opened:** `bench_reads.txt`, `ramp_reads.txt`, `modes_table32.txt`, `modes_table16.txt`, `modes_sup.txt` and `amend_sym_reads.txt`.

**BENCH and P14.** The instrument printed diagnostic BENCH and P14 lines under a red gate set. The run's first report to the coordinating session quoted them (BENCH-DIFFERS; P14 not met on two of three parts). So they have been seen by the coordinator of this amendment's author, though they are not reads. No repair in this amendment touches a gate whose bar those lines depend on without saying so: see the note under F2 and F3.

BENCH, BENCH-POS, TRAIN, P14, PB1, PB2 and plant 28's verdict are HELD by the lead's order. No value of theirs is used here.

## The 26 questions, sorted

| Q | gate or line | class | one line |
|---|---|---|---|
| 1 | G-GP | FORCED (F1) | the closed form's own rounding floor near `±pi` exceeds `1e-13`; per-point bar from a rounding analysis |
| 2 | G-RAMP1, 12 eps clause | FORCED (F2) | the clause's premise ("the second-order term is smaller than it") is false where the stake's own M2 bound exceeds `12 eps`; the clause holds where its premise holds |
| 3 | G-CONT, ERF tail | FORCED (F3) | below the per-beat sum's floor (the stated 8 sigma cut plus rounding) the relative bar has no meaning; the floor is added; the zero-coupling exclusion is confirmed |
| 4 | G-TEXT, first-order clause | LEAD | cannot pass at `delta = 1e-3`, and more than one repair is defensible |
| 5 | plant 28 | FINDING | amendment 2 already moved its check to `G-SHIFT (d)`, which is not built; verdict to the lead |
| 6 | G-RES | LEAD | "the vertex form factor" has no definition and no bar; it needs one |
| 7 | section 17 bench gates | LEAD | by the lead's order; held with BENCH |
| 8 | G-CONE, K_R at `3 R_a` | FORCED (F4) | the stake's own definition of an attained front is "weight above `0.0`" |
| 9 | line-fork readings | LEAD (with two CONFIRM parts) | subtracting the free near-side weight makes G-WR-WINDOW vacuous |
| 10 | G-COMB, period3 [4,4,24] axis 3 | FINDING | a slow packet whose inside weight sits at no root; not repaired |
| 11 | S2T same-band roots | CONFIRM | amendment 1 E4 (ii) and R-OPP already answer it: the weight is on the opposite-band root `k' = k` |
| 12 | S2T read time t1 | FINDING | no single read time fits roots whose speeds differ by 3.5 inside a 640-cell slab |
| 13 | duplicate pattern | CONFIRM | keep DRIFT-1's selection as staked; 6 distinct pairs, counted with multiplicity |
| 14 | wall search | LEAD | a long run, plus the reduced-ring objective |
| 15 | `R_far` where `R_near = 1` | FORCED (F5) | a ratio with no denominator; not read below the stake's read floor; no branch moves |
| 16 | plant 35 | FINDING, plus an added clause | plant 35 as written is a bijection and coincides with correct code at `z = 1`; a staked wall-image clause convicts it at `z = 2` |
| 17 | outside start, cell 500 | CONFIRM | A1 makes the read identical at cell 500 and at cell 300; one cheap rerun at 300 is optional |
| 18 | G-ECHO-CONTROL | FORCED (F6) | "touch weight exactly `0.0`" contradicts amendment 1's own definition and G-ECHO-TOUCH (e); "bit for bit" contradicts the packets' construction |
| 19 | G-REV-BAND | FINDING | slow packets; the committed table and the rulings draft disagree on the numbers |
| 20 | G-ECHO-KICK, touched start | FORCED (F7) | the touched clause omits the rounding bar that every other clause of the gate carries |
| 21 | unstated choices | CONFIRM | all three axes, the fixed seed, `y*` as the arg-max of the mean `p`, and `F_delta` averaged over spins |
| 22 | G-M0 long run | LEAD | no smaller size inside the wording |
| 23 | section 10 under red echo gates | LEAD | the scope of the any-red rule is ambiguous and the reads have been seen |
| 24 | T-CHECK lattice-wide part | CONFIRM | amendment 1 section 9 item 9's fallback; the lattice-wide part is marked not read |
| 25 | line SUP rounding | FORCED (F8) | the line has zero allowance; G-WH states the allowance for the same quantity at the same points |
| 26 | SYM-RV | CONFIRM | read as written: RV-FIXED-V, against the prediction |

**Counts:** FORCED 8 (Q1, 2, 3, 8, 15, 18, 20, 25); FINDING 5 (Q5, 10, 12, 16, 19); LEAD 7 (Q4, 6, 7, 9, 14, 22, 23); CONFIRM 6 (Q11, 13, 17, 21, 24, 26).

**What amendment 2 already answers.** Q5: plant 28's check is `G-SHIFT (d)`, by ruling. Amendment 2 does not answer Q7, and it does not touch any other question. Its arms are not built, so the ramp arm (bench lines included) stays held whatever this text repairs.

## Amendment text: the FORCED repairs

Throughout, `u = 1.1e-16` is the rounding per operation, and `2u` is the stake's "2 x 1.1e-16 per sub-step, linear" (amendment 1, section 3).

### F1 (Q1). G-GP near the zone edge

**Old.** "The closed forms of A5 equal the coefficient sums `sum n c_n cos(nk)` at 4096 momenta to `1e-13` (sum of 8 terms of size up to 4: `3.5e-15` linear; bar 28 times)."

**New.** The momenta are those the instrument uses, `k_i = -pi + 2 pi (i + 1/2)/4096`. At each one, the closed form equals the coefficient sum to `bar_GP(k) = max(1e-13, e(k))`:
- rect: `e(k) = u [((R + 1/2)|k| + 2)/|cos(k/2)| + 3 (2R + 1)]`;
- fej: `e(k) = u [2 (R + 1)(|k + pi| + 1)/|cos(k/2)| + 8 (R + 1)]`;
- flat: `e(k) = 0` (the floor `1e-13` alone, because the flat form has no division).

The clauses for the end values, the integral and the Taylor orders are unchanged.

**Derivation.** The 1e-13 bar was derived for the sum, which has no division. The closed forms of A5 divide by `cos(k/2)` (rect) or `cos^2(k/2)` (fej). They are computed in double precision from a rounded argument.
- **Rect.** The argument `(R + 1/2) k` carries an error of at most `u (R + 1/2)|k|`. The cosine's slope is at most 1, and `cos` itself is good to `2u`. The quotient therefore errs by at most `(u (R + 1/2)|k| + 2u)/|cos(k/2)|`. The denominator, the division and the subtraction from 1 add `3u` relative on a quotient of size at most `2R + 1` (the Dirichlet bound).
- **Fej.** The argument `theta = (R + 1)(k + pi)/2` is built from `k + PI`. It carries the rounding of the sum and the product, `u (R + 1)|k + pi|`, and the representation error of `PI` (`1.22e-16`, about `1.1 u`) times `(R + 1)/2`. Since `|sin((R + 1) x)| <= (R + 1)|sin x|` and `sin((k + pi)/2) = cos(k/2)`, the error in `sin^2 theta/((R + 1) cos^2(k/2))` is at most `2 delta_theta/|cos(k/2)|`. The other roundings add `O(u (R + 1))`.
- The `1e-13` floor still covers the sum side. The stake's `3.5e-15` left out the rounding of the arguments `n k`, which is at most `2u Σ n|k| = 2.5e-14` at `R = 8`. That is still under the floor.

**Observed margin.** For each printed failing point, observed error over its new bar:

| point | observed | new bar | ratio |
|---|---|---|---|
| rect_1, `k = +3.140826` | `1.2e-12` | `1.93e-12` | 0.62 |
| rect_1, `-3.140826` | `5.8e-13` | | 0.30 |
| rect_1, `±3.137758` | | | 0.60 |
| rect_1, `+3.134690` | | | 0.61 |
| rect_2, `+3.140826` | | | 0.42 |
| rect_4, `-3.140826` | `1.7e-12` | `4.63e-12` | 0.37 |

The new bar at the grid point nearest `±pi` is:

| | `R = 1` | `R = 2` | `R = 4` | `R = 8` |
|---|---|---|---|---|
| rect | `1.93e-12` | `2.83e-12` | `4.63e-12` | `8.24e-12` |
| fej, at `+pi` | `8.4e-12` | | | `3.8e-11` |
| fej, at `-pi` | `1.2e-12` | | | `5.2e-12` |

**Not fitted.** The worst error, `4.047e-12`, was printed without its point. If it lies at a rect point with `R <= 2`, or at a fej point near `-pi` with `R <= 4`, the repaired gate is still red. Only the rerun can tell. The bar was chosen before that point is known.

**The alternatives, and why they were not taken.**
- (b), a grid kept away from `±pi`, reads nothing at the edge.
- A margin factor (the stake's 28) would make the gate easier to pass.
- (c) with no margin is the hardest of the three that correct code can pass.

**Plants.** Plants 1 and 2 fail by `0.67` and `1.0`, so they stay convicted.

### F2 (Q2). G-RAMP1, the 12 eps clause

**Old.** "The relative `12 eps` bar of the earlier draft is kept only for `|F|^2 > 0.15^2`, where the second-order term is smaller than it."

**New.** "The relative `12 eps` bar on `rho` is kept at the points with `|F|^2 > 0.15^2` where the stake's own second-order bound there is smaller than it, that is where `1.3 M2 eps/(|A| |F|) <= 12 eps`. At every point the M2 clause holds. `|A|`, `|F|`, `M2` and which clause applies are printed per point."

**Derivation.** The sentence states a premise, that the second-order term is smaller than `12 eps` wherever `|F|^2 > 0.15^2`. G-RAMP1's own derivation bounds that term, relative on `rho`, by `1.3 M2 eps/(|A| |F|)`. With `M2` up to `81` that bound exceeds `12 eps` at some of these points, so the premise is false there. The clause as written then fails on code that meets the M2 clause: the M2 clause's worst is `0.18` of its bar, and 17 points fail the `12 eps` clause. The repair applies the clause exactly where its stated premise is true. That is the hardest reading consistent with the stake's own bound.

**Observed margin.** Not computable from the table, because `|A|` is not printed. The worst failing point (m32 [12, 4, 16], axis 1, SIN2, tau 3, `M2 = 19.02`, `|F| = 0.25`) passes the repaired gate only if `|A| < 1.3 x 19.02/(12 x 0.25) = 8.2`. If the premise holds at any of the 17 points, the gate stays red.

**Bench.** This repair touches G-RAMP1 at `eps = 0.0125` on the held patterns only. Section 17's bench version of G-RAMP1 ("its bar replaced by the exact-product-against-exact-textbook comparison", Q7) is not touched.

### F3 (Q3). G-CONT below the floor of the per-beat sum

**Old.** "In the continuum regime the first-order `rho` equals `rho_cont` within `1.3 Omega^2/12` relative plus the sideband bound ... as the engine prints it."

**New.** `|rho_1 - rho_cont| <= b_rel rho_cont + 2 sqrt(rho_cont) dF + dF^2`, with:
- `b_rel` the old relative bar, `1.3 Omega^2/12` plus the sideband bound, unchanged;
- `dF = 2 Phi(-8) + 2u N_t`, where `N_t` is the number of beats in the per-beat sum (printed) and `2 Phi(-8) = 1.24e-15`.

Pairs with zero coupling (`k_a = 0`, `R(0) = 0`) are excluded and listed, because `rho` is undefined there (this confirms Q3's second part).

**Derivation.** The ERF ramp is cut at `±8 sigma`. That is the stake's own cut, in G-SHAPE. The cut drops at most `2 Phi(-8)` of the `s'` mass, so it moves `F` by at most that. Each beat's `Delta s` is good to `2u` absolute, which adds `2u N_t` in the linear model. An error `dF` in `F` moves `|F|^2` by at most `2|F| dF + dF^2`. The relative bar was derived for points where `rho_cont` sits far above this floor. Below the floor it asks the sum to resolve `7e-168`, which no double-precision sum can do.

**Observed margin.** At `kappa = 0.02`, axis 1, with `N_t` taken as the ramp's `16 sigma` span (`6.24 tau`):

| `x` | observed / new bar |
|---|---|
| 1.5 | `1.2e-26` against `8.6e-25`: 0.014 |
| 2 | `1.8e-28` against `8.4e-26`: 0.002 |
| 2.5, 3, 4 | `2e-4` to `4e-4` |

The bar is loose by two to three decades, because the linear rounding model is the stake's. A tighter, random-walk model is not stated anywhere and is not used. The other 67 failing points were not printed, and the rerun decides them.

**Bench.** `bar_B` uses G-CONT's sideband bound `B_side`, which this repair leaves unchanged. The floor added here is not part of `bar_B`.

### F4 (Q8). G-CONE, the K_R weight at the cone edge

**Old.** "at `N = 3` the weight at radius `3 R_a` is above `1e-12`."

**New.** "at `N = 3` the weight at radius `3 R_a` is above `0.0`."

**Derivation.** A1 says the bound "is attained". The stake defines the hard front as "the largest `|x_a|` ... with weight above `0.0`" (section 2, Fronts), and G-FRONT-READ and F-RANGE use that definition. At radius `3 R_a`, on correct code, only the extreme path contributes, and its weight is a product of five extreme taps. The `1e-12` was not derived from anything.

**Observed margin.** Correct code gives `1.2e-32` to `1.8e-17`, all above `0.0`. Plant 5 gives exactly `0e0` at every K_R point, so it is still convicted.

**A stricter option not taken.** One could require the weight to equal a computed tap product. The author's own product of the five extreme sinc taps, squared, for K_1 at `0.05` is `5.1e-16`, against the printed `1.8e-17`. So the instrument's product carries transverse factors that the stake does not state, and that option is not derivable from the text.

### F5 (Q15). R_far, and P16 and P17, where nothing enters

**Old.** Section 6 defines "the weight returned inside `R_far = 1 - T_first/(1 - R_near)`". P16 and P17 are read on all 9 pairs.

**New.** "Where the inside weight at `t1` is below `1e-4` (`1 - R_near < 1e-4`), `R_far`, P16 and P17 are not read for that run. The run is listed as 'no transmitted weight', with `R_near` and the inside weight printed."

**Derivation.** `R_far` is a ratio whose denominator is the weight that entered. The stake's only stated floor for reading properties of a packet derived from a split weight is section 6's `1e-4` ("read only where `R_x >= 1e-4`"). It is used here, unchanged.

**What can move.** S2T, period 6 axes 1 and 2 (and their three-place duplicates), have `R_near = 1.000000` and inside weight `0.000000`.
- WR still fires WR-OUTSIDE, on `R_near = 1` alone.
- SM still fires SM-OFF, on period3 axis 3 S2 (P16 `-0.92`) and on period6 axis 3 S2T (P16 `5.2e-3`, P17 `5.0e-3`).
- So no branch seen moves.

### F6 (Q18). G-ECHO-CONTROL

**Old.** "`psi_end` equals the free ring walk `W^{2n} psi_0` bit for bit (difference exactly `0.0`, the slab never reached ...), the touch weight is exactly `0.0`, and, for the delta start only, `F_ctl(n) <= 1 - w_ext(2n)`."

**New.**
- (a) **Delta start.** `psi_end` equals `W^{2n} psi_0` bit for bit, and the weight of the real state on the slab sites `[x0, x1)` is exactly `0.0` at every sub-step.
- (b) **Packet starts.** `||psi_end - W^{2n} psi_0|| <= d_ctl + bar(n)`. Here `d_ctl = 2 Σ_t sqrt(s_t)`, summed over the slab sub-steps of the backward ticks. `s_t` is the slab-site weight of the reference state, the `W`-only run, at sub-step `t`. `d_ctl` is printed.
- (c) `F_ctl(n) <= 1 - w_ext(2n)` for the delta, unchanged.

The word "touch" is dropped from this gate.

**Derivation.** Amendment 1 section 1 defines a component outside the slab as touched at every slab sub-step, and G-ECHO-TOUCH (e) gates exactly that. An outside control's touch weight is therefore its norm (90, 240 and 420 at `n = 3, 8, 14`), never `0.0`. The two clauses contradict each other. The clause's own derivation states what it means: "the slab never reached". (a) states that directly.

For packets, amendment 1 section 1 says a packet "has no sharp cone". Its Gaussian tails reach the slab, so bit-for-bit equality cannot hold. (b) is E2' with the `W`-only run as the reference in place of the wall-free echo: `W_slab^{-2}` acts as the identity off the slab and as a unitary on it, so each sub-step adds at most `2 sqrt(s_t)`.

**Observed margin.**
- Delta: no line differs bit for bit, and (c) holds, for example `0.0733 <= 0.9947`. The slab-site weight was not printed, but A1 makes it `0.0`: the hull of `2n` beats, `6n <= 84` cells, sits 469 cells from the slab.
- Packets: the largest difference is `2.06e-11`, and `d_ctl` was not printed. The rerun decides.

**Plants.** Plant 51 puts nonzero slab-site weight under (a) and so is convicted. Plant 55 breaks bit-for-bit equality under (a) and so is convicted.

### F7 (Q20). G-ECHO-KICK at the touched start

**Old.** "At the touched starts: `|F_K - |a_0 + b|^2| <= 2 B + 3 B^2`."

**New.** "At the touched starts: `|F_K - |a_0 + b|^2| <= 2 B + 3 B^2 + bar(n)`."

**Derivation.** Every other clause of G-ECHO-KICK carries `bar(n)`, and amendment 1 section 3 says "Every bar is the stake's rounding model". E5b's `2B + 3B^2` is exact arithmetic with no rounding term. Where `p ~ 0` it tends to 0, and the computed `F_K` cannot meet a bar of zero.

**Observed margin** (dev size; not reached at the staked size). The 7 exceedances are `2.2e-16` to `1.98e-14`, against `bar(8) = 2e-13`: at most 0.099. The unrounded `60 n x 2u = 1.06e-13` would also pass (0.19). `bar(n)` is used because it is the amendment's stated rule. Plants 52, 61 and 62 fail the exact-region clauses, which are unchanged.

### F8 (Q25). Line SUP's rounding allowance

**Old.** "for WH-A, WH-B, D_2 it is at most the range per frame. Otherwise B0."

**New.** "For WH-A, WH-B and D_2 the lattice and random parts are at most `R_a (1 + 1e-12)`, and the axis-wave part is at most `R_a + 1e-9`. For G the same allowances are added to `1 + lambda max g'`. The flat clause 'within `1e-3` of `1 + lambda`' is unchanged."

**Derivation.** The line is "decided by A2, A4" and gives no allowance for rounding, so it is a bar of zero on a floating-point sup. At band touching the analytic velocity divides by `sin omega`. G-WH, the stake's own gate on the same quantity for the same families, states both allowances: "the zone sup is at most `R_a (1 + 1e-12)` over `10^5` random `k` and the lattice", and "the axis-wave `|v_a|` equals `R_a` to `1e-9`". G-AX states `1e-9` for G on the axis wave.

**Observed margin.** The axis wave exceeds the range by:

| family | excess | share of `1e-9` |
|---|---|---|
| WH-A | `1.7e-11` | 0.017 |
| WH-B | `1.2e-11` | 0.012 |
| D_2 | `5e-12` | 0.005 |

On the lattice, WH-B is `1.666666666666668` against `5/3`, below `1e-15` relative and under 0.001 of `1e-12`. Every G candidate is already within its bound. N and the undriven walk are not in line SUP, so their excesses (`2.4e-9`, `7e-12`) are tabled in B9, not read.

## FINDINGS (recorded, not repaired)

**Q5, plant 28.** The instrument coded the plant as the index `1 + delta s` in place of `1/(1 + delta s)`.
- The stake's own clauses do not convict it. The sudden value is invariant under `rho -> 1/rho`, and the first-order and energy clauses are blind to the swap.
- Only the instrument's unstaked index-ratio clause convicts it.
- Amendment 2 moved plant 28's check to `G-SHIFT (d)` by the lead's ruling (2026-12-06). `G-SHIFT` is not built on the run branch, so plant 28 has no built convicting check.
- Under the stake's rule ("any plant not convicted by its named check": B0), the ramp arm cannot be green until `G-SHIFT (d)` is built and plant 28 is run against it.
- No clause is added here. The verdict is the lead's.

**Q10, G-COMB at period3 [4,4,24], axis 3, S2.** The packet is slow (`v_out = 0.1759`; the other pairs have `0.1925` or `0.5608`).
- Only `0.36` of the inside weight sits in the two comb windows. About `0.02` more sits at the other roots `q/2`, `q/2 + pi` (`q` the reflected roots). The rest, about `0.62`, sits at no root.
- The centre speed inside is `0.0508` against a band speed of `0.648`.
- The free-run reflected-window read is `4.59e-4`. The seam weight is `1.6e-3`.
- The same pair fails G-REV-BAND in amendment 1's `m = -1` region.

This is a property of slow packets at this wall, not a gate defect. Making G-COMB pass would take one of two things:
- (i) its own line, the inside weight off the roots read as a quantity;
- (ii) an exclusion fixed by a rule that does not look at the outcome. Any cut on `v_out` placed between `0.1759` and `0.1925` would be fitted to this miss, and is excluded by the programme's rule.

The choice is the lead's.

Note that the stake's A6 names only the comb `k/2`, `k/2 + pi` as S2's roots. `omega(2k') = omega(k)` also has `k' = q/2`, `q/2 + pi` for every reflected root `q`. The instrument prints them, but G-COMB's windows do not include them.

**Q12, S2T read time.** At period3 axis 3 the S2T roots move at `1.167`, `0.334` and `0.909`. In a 640-cell slab, the fast root reaches the far wall before the slow one is 200 cells in, so no single `t1` satisfies "packet centre 200 cells inside". At the instrument's `t1`, `0.123` of the free packet is still outside. A rule is needed, for example per-root read times or the weight-averaged speed, and it changes reads that have been seen diagnostically. The choice is the lead's.

**Q16, plant 35 as written.** "S2T reflected state placed at the same site (position not mirrored)", with the flip.
- At `z = 1` the mirror formula sends `(x1 - 1, +)` to `(x1 - 1, -)`: the same site. So the plant is the correct map there, with no fault in it.
- At `z = 2` it is a bijection (the holes are exactly `[x1 - 2, x1)`). No named gate convicts it. G-SLAB-IN's deep start never meets a wall.
- The plant's stated "why" ("two states on one site") is false.

**Clause staked here (G-SLAB-BIJ, S2T):** "the image of each reflected state equals the section 2 mirror formula, state by state: `(y, +)`, `y in [x1 - z, x1)`, goes to `(2 x1 - 1 - (y + z), -)`; `(y, -)`, `y in [x0, x0 + z)`, goes to `(2 x0 - 1 - (y - z), +)`." This is amendment 1's G-REV-UNI (b) wording, applied to the stake's shift. At `z = 2` it convicts the plant: `(x1 - 2, +)` lands on `x1 - 2` instead of `x1 - 1`. Plant 35 as written is rerun against it.

The instrument's substitute, "flipped, placed at the plain target `y + z`", is recorded as a separate variant, convicted by G-SLAB-BIJ, and is not plant 35.

**Q19, G-REV-BAND.** The two failing pairs are both slow: P period3 [4,4,24] axis 3 (`v_out 0.176`) and H period6 [28,24,12] axis 2 (`v_out 0.096`).
- The gate's "after the wall transient has passed" gives no time.
- The committed table is at dev size, grid 4. For P it prints inside `0.390` and `4.46e-5` at the `-sigma_0` roots. For H it prints inside `0.6125` and `0.61245` at the roots.
- The rulings draft gives "gap `1e-5`, `7.6e-6` in band `+sigma_0`" for P. That does not match the table, which shows almost none of P's inside weight on the roots.
- This must be resolved from the raw output before the lead rules.
- Any read time chosen now has seen these values, so the choice is the lead's: a fixed later read, or its own line for slow entry.

## LEAD items: recommendation and alternative

- **Q4, G-TEXT first-order clause.**
  - *Recommend:* use A12's stated form for a first-order law at strength `delta`: `12 delta` relative where `rho > (12 delta)^2`, and `(12 delta)^2` absolute below it. At `delta = 1e-3` every printed point passes. The worst relative point is SIN2 `x = 0.625`, at `7.3e-3` against `1.2e-2` (0.61). The SIN2 zeros and ERF `x >= 0.625` fall under the absolute clause, for example `8.6e-7` against `1.44e-4`.
  - *Alternative:* a chirp bar `2 delta Omega T_span` per shape. It is derived from A13's chirp, but it needs a stated span for EXP and ERF.
  - It is LEAD because borrowing the walk's `12 eps` for the textbook is not forced. No `delta` makes the old `1e-5` pass: at `delta <= 1e-7` the 4096-step product's own rounding exceeds it.
- **Q6, G-RES.**
  - *Recommend:* define the form factor as A12's Floquet sum with the instrument's printed `a_m`, and write a short derivation, reviewed, that the per-sub-step ramp at `tau = 1` is that sum. The instrument's reading misses by `1.5e3`, so either the `a_m` or the reading is wrong, and the derivation must come first.
  - *Alternative:* drop G-RES from the gate set as undefined. That needs the lead's ruling, because it removes a frozen gate.
- **Q7, bench gates.** Held, by the lead's order.
- **Q9, R_x by subtraction.**
  - *Recommend:* read `R_x` unsubtracted, as staked, and print the free near-side weight beside it. Restate G-WR-WINDOW non-vacuously: the free near-side weight must be at most `1e-2 x 1e-4`, one percent of the stake's `R_x` read floor. This is pre-read, because no line wall run has run.
  - *Alternative:* keep the subtraction and add a clause that tests the subtraction. As implemented, G-WR-WINDOW reads `0.0` by construction.
  - *CONFIRM parts:* O3 and O4 after each sub-step on the drive axis (line O is decided by A1 for any placement; B5 is a table), and `R_t` as DRIFT-1's sudden `R_k(0.05)`, which is P3's text.
- **Q14, the wall search.**
  - *Cost:* `6.912e6` evaluations (the instrument timed `0.0284 s` per evaluation per thread).
  - *Smaller decisive size inside the wording:* WALL-CLEAN is defined at `w = 2` only ("`w = 0` and `w = 8` are read, not predicted"). So `w = 2` alone decides the branch: `2.304e6` evaluations, or `1.536e6` over the 6 distinct pairs. The `w = 0, 8` table is record, not branch.
  - *Unblocks:* line WALL, if the slab gates are ever green.
  - The reduced-ring objective's redefinition is an instrument heuristic, because the read is the value confirmed at the staked box. *Recommend:* state it in the amendment before (ii) and (iii) run.
- **Q22, G-M0 at the staked size.**
  - It was stopped after more than 9 hours. No smaller size fits the wording: `t` up to 1024, and the delta over 4096 lines.
  - The `t = 1024` reads are at least 92 % of the ticks.
  - *Unblocks:* the staked G-M0, then G-CORE-CLOSED, G-REV-BAND and G-ECHO-KICK at the staked size, and so the lines FALL, ENTER (also Q19), KICK, FROZEN-MIRROR, FROZEN-DWELL, FROZEN-CORE and R-OPP.
  - *Recommend:* the long run, under the scheduler. A size cut would be a change to a staked point.
- **Q23, section 10 while section 3's gates are red.**
  - *Recommend:* read it. Section 10.3 has its own any-red rule, scoped to its gates. Its reads are mode level and use none of the echo instrument. The stake's practice is gate sets per arm (section 6). Plants 64 to 69 are convicted.
  - *Alternative:* hold section 10 until section 3 is green, as the literal list in section 3 suggests.
  - It is LEAD because the reads have been seen.

## CONFIRM (recorded as the instrument read them)

- **Q11.** Amendment 1 E4 (ii) adds the opposite-band roots of `m = 2`. At period 3 (`omega = 2pi/3`), `2 omega(k') = 2 pi - omega(k)` has the root `k' = k`, which moves at `2 v(k)`, as seen. P17 is read as the same-band part only, and recorded, not B0. R-OPP reads the share at the root from G-A6-REV's table. The slab run owes the R-OPP windows, and the printed "other-band share 0.5" is checked when they are built.
- **Q13.** DRIFT-1's selection is the stake's definition. Keep the duplicate. There are 6 distinct pairs, and every count, mean and "all 9 pairs" clause is over the listed pairs with multiplicity. PE2's `R_bar` therefore weights [4,4,8] twice, as written.
- **Q17.** Cell 500 is section 5's wording, and amendment 1 section 6 also calls cell 500 a staked start. At 300 cells from the wall, the 63-cell front never reaches the slab, so A1 gives the same bit-for-bit read at cell 500 or at cell 300. An optional rerun at cell 300 would meet sections 6, 7 and 9's "500 cells from the wall".
- **Q21.** The delta starts are read on all three axes, and every axis must satisfy each clause. The seed is the stake's fixed seed: record its value. `y*` is the arg-max of the transverse-mean `p`. `F_delta` is the mean over the two spin starts, so the ordering `F_delta <= F_line` holds per spin and for the mean.
- **Q24.** Amendment 1 section 9 item 9's fallback is used: T-CHECK is run from `cum`. Record "T-CHECK-MET (per-pattern; the lattice-wide part follows from T-REV and is not read)".
- **Q26.** Read as written: **RV-FIXED-V, against the prediction.** S8 writes `T(U)` as `C_s(U)` conjugated by `V_tau F_0` and mirrored, and `Vset` contains the re-cut `F_0` with the mirrors. The prediction "no `V in Vset` carries `C_s(U)` to `T(U)`" contradicted S8 before the run. The `V` named is S8's, not a symmetry beyond S4 and S8. No amendment rescues it.

## Found beyond the 26

1. **Seam weight in the slab runs.** G-WRAP-LINE requires seam weight below `1e-9` "at every read". The slab wall runs print seam weights of:
   - `1.6e-3` and `1.3e-3` (period3 axis 3, S2 and S2T);
   - `2.6e-2` (period6 axis 3, S2T);
   - `7e-6` to `3e-5` on six more runs.
   
   G-WRAP-LINE was gated only on free packets to 400 beats. The slab reads run to `t2 = 1365` beats. The instrument filters `T_first` by momentum to set aside the reflection that has wrapped round the ring, which is not staked. Read as written, G-WRAP-LINE is red on the slab arm.
2. **The slab's free-run window.** At period3 axis 3 it reads `4.59e-4` (S2) and `0.123` (S2T): the un-entered incident lies in the `R_near` window. This is the fault that plant 37 plants, here on correct code with slow packets. It is not gated on the slab arm.
3. **SM is SM-OFF (B0) independently of G-COMB.** Period6 axis 3 S2T has P16 at `5.2e-3` (bar `1e-3`) and P17 at `5.0e-3` (bar `5e-4`). Together with items 1 and 2 and Q10, the slab arm stays B0 whatever G-COMB's ruling.
4. **Line SHAPE cannot fire SHAPE-AS-DERIVED for ERF.** The fit range `x in [1/2, 4]` includes law values down to `7e-168`, far below the per-beat sum's floor of about `1e-28` (F3). The diagnostic SHAPE-OTHER may be this. Changing the range now would move a seen branch, so this is LEAD.
5. **G-REP's bar `1e-15` is below its own derivation**, `20 x 1.1e-16 x 4 = 8.8e-15`. It passed at `9.99e-16`. No repair is needed, but the gate is fragile.
6. **The record of the gate sizes.** `amend_gates.txt` prints G-M0, G-CORE-CLOSED, G-REV-BAND, G-A6-REV and G-ECHO-KICK only at dev size. The results file's "not reached at staked size" is right, but the numbers quoted for Q19 do not match that table (see Q19).
7. **The wall-search timing.** The results file says 12.5 hours; the instrument prints 13.6 hours.

## Reruns, and what becomes readable if every FORCED item stands

**Reruns.**
- The mode sets at lattices 32 and 16 (G-GP under F1, with plants 1 and 2), and the SUP read under F8.
- The ramp set (G-RAMP1 under F2, G-CONT under F3, with plants 21, 22 and 27).
- The line set (G-CONE under F4, with plants 5 and 16).
- G-SLAB-BIJ with plant 35 under the Q16 clause, and the slab reprint under F5.
- G-ECHO-CONTROL at the staked size under F6 (plants 51 and 55), and G-ECHO-KICK under F7 once G-M0 is done.

**Readable.**
- **Mode arm.** If G-GP passes under F1, these become reads: X, Q, CUT, N, L, SUP (under F8) and P9.
- **Line arm.** The gates go green under F4. F, O, WH, T and SC become readable once the staked front runs are done (not yet run). W, R, RT, M and E stay blocked on Q9 and on the 243 wall runs.

**Still blocked.**
- **Slab arm:** on Q10, items 1 to 3 above, and Q12.
- **Ramp arm, bench lines included:** on Q4, Q6 and Q7, and on `G-SHIFT (d)`, which is not built (plant 28).
- **Echo, frozen and entry lines:** on Q22, then Q19.
- **Section 10:** on Q23.

## What does not change

Every staked line, branch, prediction and read bar of the stake and of amendments 1 and 2. Every gate and plant not named above. No read is made by this text.
