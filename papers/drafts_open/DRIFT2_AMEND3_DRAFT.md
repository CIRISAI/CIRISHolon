# DRIFT-2 amendment 3 (DRAFT, second pass): the gates that cannot pass on correct code, and the sort of the 26 questions

DRAFT 2026-12-07. Not frozen and not committed. One review has been applied in one pass. The first pass is kept beside this file as `DRIFT2_AMEND3_DRAFT.as_reviewed.md`. Before a freeze, the lead rules on every LEAD item. Once frozen it is committed alone, and the reruns come after it.

**Numbering.** `DRIFT2_AMEND2.md` is frozen on `origin/omega/drift2` (eb95c2a2, header 6a4270f5). It stakes SHIFT, W0, BENCH-POS, PB1, PB2, TRAIN, `G-SHIFT`, `G-W0`, `G-TRAIN`, `G-TRAIN-S2T` and plants 70 to 75, and it moves plant 28 to `G-SHIFT (d)`. None of that is built on `omega/drift2-run`. This text is the next amendment, and nothing in it contradicts amendment 2. "The stake" means `DRIFT2_STAKE.md` as frozen (422e7575). "Amendment 1" means `DRIFT2_AMEND1.md` (9a986236).

**Scope.** This text repairs gates only, and only where a gate cannot pass on correct code and the new bar is derived from something already stated. It changes no staked line, branch, prediction or read bar. Everything else is sorted as INSTRUMENT FIX, FINDING, LEAD or CONFIRM.

## What was seen when this was written (disclosure)

The author read these files on `omega/drift2-run` at 91758a92:
- `DRIFT2_RESULTS.md`, with the diagnostic values:
  - mode arm: X-NONE, Q-WHOLE, CUT-SAME, N-AS-DERIVED, L-KEEPS (0.0109 against 0.03), and P9 = 0.092932 (lattice 32) and 0.088289 (lattice 16);
  - ramp arm: COLLAPSE-NO, SHAPE-OTHER, SPEED-WEYL (Pearson +0.020) and HAND-SAME;
  - slab arm: S-EXACT, SM-OFF, WR-OUTSIDE, and WALL with no clean family-(i) member;
  - the section 10 reads: CHECK-AS-A, SYM-24, C-SPLIT, RV-FIXED-V and T-CHECK-MET.
- `DRIFT2_RULINGS_DRAFT.md` (Q1 to Q26).
- Every gate table:
  - `modes_gates32.txt`, `modes_gates16.txt`, `ramp_gates.txt`, `line_gates.txt`, `line_dev_timing.txt`;
  - `slab_gates_staked.txt`, including its DIAGNOSTIC block (`R_near`, `R_far`, the root weights, the seam weights and the free-run window reads per run);
  - `amend_gates.txt`, including its dev-size block (grid 4), with `R_x` per pair.
- The plant tables, with plant 28's lines excluded.
- The instrument source for G-GP, G-REV-BAND and the slab wall run.

**Not opened:** `bench_reads.txt`, `ramp_reads.txt`, `modes_table32.txt`, `modes_table16.txt`, `modes_sup.txt` and `amend_sym_reads.txt`.

**Held information seen:**
- **BENCH and P14.** The instrument printed diagnostic BENCH and P14 lines under a red gate set. The run's first report to the coordinating session quoted them (BENCH-DIFFERS; P14 not met on two of three parts). So they have been seen by the coordinator of this amendment's author, though they are not reads. No repair in this amendment touches a gate whose bar those lines depend on without saying so: see F3, and the notes under Q2 and Q7. BENCH, BENCH-POS, TRAIN, P14, PB1, PB2 and plant 28's verdict are held by the lead's order, and no value of theirs is used.
- **Plant 28.** Q5 below states how the instrument coded plant 28 and which clause convicts it. That is held information, and the author saw it through the rulings draft and the coordinator.

**Recommendations made with the values in view:**
- **Q4.** The recommendation was chosen with every printed point visible (its margin, 0.61, is known).
- **Q9.** The recommendation is not "pre-read": the free near-side value `3.1e-8` was seen. The first pass's recommended bar (`1e-6`) loosened the staked `1e-9`, and it is withdrawn here.

## The 26 questions, sorted

| Q | gate or line | class | one line |
|---|---|---|---|
| 1 | G-GP | INSTRUMENT FIX | the code evaluates A5's kernels in a form that loses digits near `±pi`; the reduced-argument form passes the original `1e-13` |
| 2 | G-RAMP1, 12 eps clause | FINDING (choice to the lead) | the observed miss (`20 eps`) contradicts A12's `12 eps` law, which P10 uses as a read bar; the first pass's repair was vacuous |
| 3 | G-CONT, ERF tail | FORCED (F3) | below the per-beat sum's floor (the stated 8 sigma cut plus rounding) the relative bar has no meaning |
| 4 | G-TEXT, first-order clause | LEAD | cannot pass at `delta = 1e-3`; more than one repair is defensible |
| 5 | plant 28 | FINDING | amendment 2 moved its check to `G-SHIFT (d)`, which is not built; verdict to the lead |
| 6 | G-RES | LEAD | "the vertex form factor" has no definition and no bar |
| 7 | section 17 bench gates | LEAD | by the lead's order |
| 8 | G-CONE, K_R at `3 R_a` | FORCED (F4) | the stake defines an attained front as "weight above `0.0`" |
| 9 | line-fork readings | LEAD (two CONFIRM parts) | subtracting the free near-side weight makes G-WR-WINDOW vacuous |
| 10 | G-COMB | FINDING | a slow packet whose inside weight sits at no root |
| 11 | S2T same-band roots | LEAD | amendment 1 E4 (ii) and R-OPP cover the root, but reading P17 as "same-band only, not B0" changes how SM reads |
| 12 | S2T read time | FINDING | no single read time fits roots whose speeds differ by 3.5 |
| 13 | duplicate pattern | CONFIRM | DRIFT-1's selection as staked; 6 distinct pairs, counted with multiplicity |
| 14 | wall search | LEAD | a long run, with a smaller decisive size inside the wording |
| 15 | `R_far` where `R_near = 1` | LEAD | dropping runs changes what SM's "all 9 pairs" covers |
| 16 | plant 35 | LEAD | adding a convicting clause to a frozen plant's check is a ruling, as in amendment 2 |
| 17 | outside start, cell 500 | CONFIRM | A1 makes the read identical at cell 500 and at cell 300 |
| 18 | G-ECHO-CONTROL | FORCED (F6) | the zero-touch clause contradicts amendment 1's definition; packets are run on their cut `psi_in` |
| 19 | G-REV-BAND | FINDING | slow packets; the rulings draft's numbers for P do not match the table |
| 20 | G-ECHO-KICK, touched start | FORCED (F7) | the touched clause lacks the rounding bar that the gate's other clauses carry |
| 21 | unstated choices | CONFIRM | three axes, the fixed seed, `y*`, `F_delta` averaged over spins |
| 22 | G-M0 long run | LEAD | no smaller size inside the wording |
| 23 | section 10 under red echo gates | LEAD | the scope of the any-red rule is ambiguous and the reads have been seen |
| 24 | T-CHECK lattice-wide | CONFIRM | amendment 1 section 9 item 9's fallback; the lattice-wide part is marked not read |
| 25 | line SUP rounding | LEAD | the repair would flip a seen diagnostic branch, B0 to SUP-AT-BOUND |
| 26 | SYM-RV | CONFIRM | read as written: RV-FIXED-V, against the prediction |

**Counts:** FORCED 4 (Q3, 8, 18, 20); INSTRUMENT FIX 1 (Q1); FINDING 5 (Q2, 5, 10, 12, 19); LEAD 11 (Q4, 6, 7, 9, 11, 14, 15, 16, 22, 23, 25); CONFIRM 5 (Q13, 17, 21, 24, 26).

**What amendment 2 already answers.** Q5 only: plant 28's check is `G-SHIFT (d)`, by ruling. Amendment 2's arms are not built, so the ramp arm, bench lines included, stays held.

## Q1: an instrument fix, not an amendment

The instrument computes rect as `1 ∓ cos((R + 1/2) k)/cos(k/2)` and fej as `sin^2((R + 1)(k + pi)/2)/((R + 1) cos^2(k/2))`. Both are ratios of two small numbers near `±pi`, so they lose digits there. A5's own forms are `1 - D_R(k + pi)` and `1 - F_R(k + pi)`. Evaluated at the reduced argument `x = k - PI` (for `k > 0`) or `k + PI` (for `k < 0`), which is exact by Sterbenz, they are well conditioned. `D_R` and `F_R` are smooth and even at `x = 0`, so the `1.2e-16` representation error of `PI` is harmless. Nothing in the stake changes.

**Checked in Node on the gate grid** (`k_i = -pi + 2 pi (i + 1/2)/4096`; rect and fej; `R = 1, 2, 4, 8`), against the coefficient sum:
- The instrument's form fails at 126 points, the table's count. Its worst is `4.047e-12`, at fej_8, `k = +3.139292`. At rect_1, `k = +3.140826`, it gives `1.158e-12`. This reproduces the table and the reviewer's numbers.
- The reduced form's worst is `1.42e-14` (rect_8, `k = -2.8908`). That is 0.14 of the original `1e-13` bar.

**Action.** Change `gp_closed` to the reduced form, then rerun the mode sets at lattices 32 and 16 under the original G-GP and its plants 1 and 2. The first pass's F1, a bar scaled with `1/cos(k/2)`, is withdrawn: it was a bar written around a defect in the code.

## Amendment text: the FORCED repairs

`u = 1.1e-16`. `2u` is the stake's "2 x 1.1e-16 per sub-step, linear" (amendment 1, section 3).

### F3 (Q3). G-CONT below the floor of the per-beat sum

**Old.** "In the continuum regime the first-order `rho` equals `rho_cont` within `1.3 Omega^2/12` relative plus the sideband bound ... as the engine prints it."

**New.** `|rho_1 - rho_cont| <= b_rel rho_cont + 2 sqrt(rho_cont) dF + dF^2`, with:
- `b_rel` the old relative bar, unchanged;
- `dF = 2 Phi(-8) + 2u N_t`, where `2 Phi(-8) = 1.24e-15` and `N_t` is the number of beats in the per-beat sum.

The instrument **prints `N_t` per point**, and the bar uses that printed value. This run did not print `N_t`, so the bar must be printed before it is read. Pairs with zero coupling (`R(0) = 0`, `rho` undefined) are excluded and listed, which confirms Q3's second part.

**Derivation.**
- The ERF ramp is cut at `±8 sigma`, the stake's own cut (G-SHAPE). The dropped mass moves `F` by at most `2 Phi(-8)`.
- Each `Delta s` is good to `2u` absolute, which adds `2u N_t` in the linear model.
- An error `dF` in `F` moves `|F|^2` by at most `2|F| dF + dF^2`.
- The relative bar was derived for points far above this floor. Below it, the bar asks a double-precision sum to resolve `7e-168`.

**Observed margin (estimate only).** These use an assumed `N_t` of `6.24 tau` (the ramp's `16 sigma` span), because the run printed none; the binding margins come from the rerun.

| `x` (`kappa = 0.02`, axis 1) | observed | estimated bar | ratio |
|---|---|---|---|
| 1.5 | `1.2e-26` | `8.6e-25` | 0.014 |
| 2 | | | 0.002 |
| 2.5 to 4 | | | `2e-4` to `4e-4` |

The bar is loose because the linear model is the stake's. 67 of the 72 failing points were not printed.

**Plant check.** No ramp plant is convicted by G-CONT, so the repair cannot hide a plant.

**Bench.** `bar_B` uses G-CONT's sideband bound `B_side`, which is unchanged. The added floor is not part of `bar_B`.

### F4 (Q8). G-CONE, the K_R weight at the cone edge

**Old.** "at `N = 3` the weight at radius `3 R_a` is above `1e-12`."

**New.** "at `N = 3` the weight at radius `3 R_a` is above `0.0`."

**Derivation.** A1 says the bound "is attained". The stake defines the hard front as the largest `|x_a|` "with weight above `0.0`" (section 2, Fronts), and G-FRONT-READ and F-RANGE use that definition. The `1e-12` was not derived from anything.

**The factor of 28, explained in structure.** The observed weight divided by the square of the product of the five extreme taps (`sin(pi beta)/(pi (R - beta))`, four at `beta = lambda/2` and one at `lambda`) is `0.03516` at every printed point, the same at `R = 1, 2, 8` and `lambda = 0.0125` to `0.05`:

| point | observed | taps squared | ratio |
|---|---|---|---|
| K_1 at `0.05` | `1.79e-17` | `5.09e-16` | 0.03516 |
| K_8 at `0.0125` | `1.20e-32` | `3.42e-31` | 0.03516 |

So the weight is the taps squared times a factor that does not depend on the kernel: the transverse average and the spin.
- The weight at the edge needs `+` spin at every line-axis hop.
- The `-` spin start hops the wrong way first, and contributes nothing.
- Between hops, the transverse rotations keep `+` with an amplitude that is averaged over the 64 x 64 grid.
- A model with cosines alone gives `0.0194`, and the double-flip paths (`sigma_c sigma_b ∝ sigma_a`) account for the rest. That last step was not derived in closed form here.

The constancy across `R` and `lambda` is what the `> 0.0` clause relies on. The edge cell is fed by the extreme path alone, so its weight is nonzero exactly when the taps reach that far.

**Observed margin.** Correct code gives `1.2e-32` to `1.8e-17`. Plant 5 gives `0e0` at every K_R point, so it is still convicted. If the lead wants the value checked as well, the stricter clause "weight over taps squared equals one constant across `R` and `lambda` to `1e-3`" is available. It is not staked here, because its constant is not derived in the stake.

### F6 (Q18). G-ECHO-CONTROL, and G-ECHO-TOUCH (c) with it

**Old (G-ECHO-CONTROL).** "`psi_end` equals the free ring walk `W^{2n} psi_0` bit for bit (difference exactly `0.0`, the slab never reached: the `2n`-beat hull `12 n` half-cells lies left of `x0`), the touch weight is exactly `0.0`, and, for the delta start only, `F_ctl(n) <= 1 - w_ext(2n)`."

**Old (G-ECHO-TOUCH (c), the last sentence).** "Exactly `0.0` is required only at the deep starts (margin at least twice `6 (n + 1)` half-cells) and in `G-ECHO-CONTROL`."

**New (G-ECHO-CONTROL).**
- (a) **Delta start.** `psi_end` equals `W^{2n} psi_0` bit for bit, and the real state's weight on the slab sites `[x0, x1)` is exactly `0.0` at every sub-step.
- (b) **Packet starts.** The control is run on the packet's cut `psi_in` (amendment 1, section 1: `psi_0` restricted to `[c - rho, c + rho]` with `eps_cut <= 1e-9`, both printed). On it, (a) holds: bit for bit, and slab-site weight exactly `0.0`.
- (c) **Delta start.** `F_ctl(n) <= 1 - w_ext(2n)`, unchanged.

The word "touch" is dropped from this gate.

**New (G-ECHO-TOUCH (c), the last sentence).** "Exactly `0.0` is required only at the deep starts (margin at least twice `6 (n + 1)` half-cells); in `G-ECHO-CONTROL` it is the slab-site weight, not the touch weight, that is exactly `0.0`."

**Derivation.** Amendment 1 section 1 defines an outside component as touched at every slab sub-step, and G-ECHO-TOUCH (e) gates exactly that. So the control's touch weight is its norm (90, 240 and 420), never `0.0`, and the two clauses contradict each other. Both clauses are repaired here so the text is consistent.

The control's own derivation says what is meant: "the slab never reached". By A1 and E1b, a state whose support plus the `12 n` half-cell hull of `2n` beats stays outside `[x0, x1)` meets only plain sub-steps and the identity, so the result is bit for bit.

The packet's full `psi_0` has Gaussian tails at the slab (amendment 1: a packet "has no sharp cone"), so bit-for-bit equality cannot hold for it. Its cut `psi_in` is the object amendment 1 already uses for packets (E2 (c)).

**Hull arithmetic, checked.**
- The start is cell 331, half-cell 662. The slab begins at half-cell 1600.
- (b) needs `662 + rho + 12 n < 1600`, that is `rho <= 901, 841, 769` half-cells (`450, 420, 384` cells) at `n = 3, 8, 14`.
- Amendment 1's estimate of the cut radius is 248 cells (section 9 item 5). The instrument prints the real `rho`, and the gate is red if it exceeds the limit.
- To the left, the hull wraps past the seam. The distance from half-cell 662 round to `x1 = 2880` is `662 + 1216 = 1878` half-cells, well clear.

**Observed margin.**
- Delta: no line differs bit for bit, and (c) holds (for example `0.0733 <= 0.9947`).
- Packets: not yet run on `psi_in`. The full-packet difference was `2.06e-11`.

**Plants.** Plant 51 puts nonzero slab-site weight under (a), so it is convicted. Plant 55 breaks bit-for-bit equality, so it is convicted.

### F7 (Q20). G-ECHO-KICK at the touched start

**Old.** "At the touched starts: `|F_K - |a_0 + b|^2| <= 2 B + 3 B^2`."

**New.** "At the touched starts: `|F_K - |a_0 + b|^2| <= 2 B + 3 B^2 + bar(n)`."

**Derivation.** Every other clause of the gate carries `bar(n)`, and amendment 1 section 3 says "Every bar is the stake's rounding model". E5b's `2B + 3B^2` is exact arithmetic, and where `p ~ 0` it tends to 0.

**Observed margin, at dev size only (grid 4, off the staked points).** The gate was not reached at the staked size. The 7 exceedances are `2.2e-16` to `1.98e-14`, against `bar(8) = 2e-13`: at most 0.099. Plants 52, 61 and 62 fail the exact-region clauses, which are unchanged.

## FINDINGS (recorded, not repaired)

**Q2, G-RAMP1's `12 eps` clause.**
- The worst miss is `1.68 x 12 eps`, about `20 eps` relative on `rho` (m32 [12, 4, 16], axis 1, SIN2, tau 3, `M2 = 19.02`, `|F|^2 = 0.0625`). It sits at a point where the M2 clause holds (worst `0.185` of its bar overall).
- That contradicts A12's statement that the first-order law holds to `12 eps` relative, and P10 (line COLLAPSE) uses `12 eps` as a read bar.
- The first pass's repair, which applied the clause only where its premise holds, is implied by the M2 clause whenever the M2 ratio is at most `0.185`. It could fail only above `0.96`, so it was vacuous and no plant could turn it red. It is withdrawn.
- **Choice for the lead:**
  - (i) Hold the gate red as written. The `12 eps` law is then a miss of A12, recorded, and COLLAPSE's bar is in question.
  - (ii) Rule the clause a replacement for the M2 bar where `|F|^2 > 0.15^2` (Q2's second reading), recording that A12's `12 eps` is not met at large `M2`.
- **Bench.** Section 17's G-RAMP1, with its replaced bar, is a different clause (Q7) and is not touched.

**Q5, plant 28 (held information; see the disclosure).**
- The instrument coded the plant as the index `1 + delta s` in place of `1/(1 + delta s)`.
- The stake's clauses do not convict it. The sudden value is invariant under `rho -> 1/rho`, and the first-order and energy clauses are blind to the swap. Only the instrument's unstaked index-ratio clause convicts it.
- Amendment 2 moved its check to `G-SHIFT (d)`, which is not built. Until it is built and plant 28 is run against it, the ramp arm cannot be green ("any plant not convicted by its named check": B0).
- The verdict is the lead's.

**Q10, G-COMB at period3 [4,4,24], axis 3, S2.** The packet is slow (`v_out = 0.1759`; the other pairs have `0.1925` or `0.5608`).
- The two comb windows hold `0.36` of the inside weight. About `0.02` sits at the other roots `q/2`, `q/2 + pi` (`q` the reflected roots), and about `0.62` sits at no root.
- The centre speed inside is `0.0508` against a band speed of `0.648`. The free-run window is `4.59e-4` and the seam weight `1.6e-3`.
- The same pair fails G-REV-BAND at `m = -1`.
- Making G-COMB pass would take its own line, or an exclusion fixed by a rule that does not look at the outcome. A cut on `v_out` placed between `0.1759` and `0.1925` would be fitted to this miss.
- The stake's A6 names only `k/2`, `k/2 + pi` as S2's roots. `omega(2k') = omega(k)` has the other roots too.

**Q12, S2T read time.** At period3 axis 3 the roots move at `1.167`, `0.334` and `0.909`. In a 640-cell slab the fast root reaches the far wall before the slow one is 200 cells in. At the instrument's `t1`, `0.123` of the free packet is still outside. A rule is needed, for example per-root read times or the weight-averaged speed, and it changes reads already seen.

**Q19, G-REV-BAND (dev size, grid 4).**
- P period3 [4,4,24] axis 3: inside `0.390`, with `4.46e-5` at the `-sigma_0` roots.
- H period6 [28,24,12] axis 2: inside `0.6125`, with `0.61245` at the roots. Both packets are slow (`v_out 0.176`, `0.096`).
- The rulings draft's P numbers ("gap `1e-5`, `7.6e-6` in band `+sigma_0`") do not match the table. Its H numbers do.
- "After the wall transient has passed" gives no time. Any time chosen now has seen these values.

## LEAD items: recommendation and alternative

- **Q4, G-TEXT's first-order clause** (recommendation chosen with every point visible).
  - *Recommend:* A12's form at strength `delta`: `12 delta` relative where `rho > (12 delta)^2`, and `(12 delta)^2` absolute below it. The worst point is SIN2 `x = 0.625`, at `7.3e-3` against `1.2e-2` (0.61).
  - *Alternative:* a chirp bar `2 delta Omega T_span` from A13. The old `1e-5` passes at no `delta`.
- **Q6, G-RES.**
  - *Recommend:* derive, and have reviewed, that the per-sub-step ramp at `tau = 1` is A12's Floquet sum with the printed `a_m`, then bar it at `12 eps`. The instrument's reading misses by `1.5e3`, so the derivation comes first.
  - *Alternative:* the lead removes G-RES as undefined.
- **Q7, bench gates.** Held by the lead's order.
- **Q9, `R_x` by subtraction** (the free tail `3.1e-8` was seen).
  - *Recommend:* the staked definition, unsubtracted, with G-WR-WINDOW at its staked `1e-9`. Where a slow packet's dispersive tail exceeds `1e-9`, that run goes with the slow-packet ruling (Q10, Q12, Q19). The first pass's `1e-6` is withdrawn.
  - *Alternative:* keep the subtraction and add a clause that can fail; as implemented the gate reads `0.0` by construction.
  - *CONFIRM parts:* O3 and O4 after each sub-step on the drive axis (line O is decided by A1 for any placement), and `R_t` as DRIFT-1's sudden `R_k(0.05)`.
- **Q11, S2T's root at `k' = k` on the opposite band.**
  - *Recommend:* amendment 1's text as frozen. E4 (ii) gives the root `k' = k` at period 3. P17 is "read as the same-band part only, and that is recorded, not a B0", and R-OPP reads the share. The slab run owes its R-OPP windows.
  - *Alternative:* SM counts these runs as P17 failures.
  - It is LEAD because the choice changes how SM reads.
- **Q14, the wall search.**
  - *Cost:* `6.912e6` evaluations (the instrument prints 13.6 hours at 4 threads).
  - *Recommend:* run `w = 2` only first (`2.304e6` evaluations, or `1.536e6` over the 6 distinct pairs). WALL-CLEAN is defined at `w = 2` only, so that decides the branch. Then run `w = 0, 8` for the record.
  - State the reduced-ring objective before the run; the read is the value confirmed at the staked box.
- **Q15, `R_far` where nothing enters** (S2T, period 6 axes 1 and 2, and their duplicates; `R_near = 1`).
  - *Recommend:* `R_far`, P16 and P17 are "not read: no transmitted weight", and listed. SM's "all 9 pairs" is read over the pairs that have an inside weight, and that is recorded.
  - *Alternative:* count those runs as SM failures.
  - The only stated floor is `1e-4`, from the wall-line paragraph (stake line 144), not the slab section. Whether WR or SM moves must not be argued from the seen values.
- **Q16, plant 35 as written.**
  - At `z = 1` it equals the correct map. At `z = 2` it is a bijection that no named gate convicts, and its stated "why" is false.
  - *Recommend, by ruling (amendment 2's form):* add to G-SLAB-BIJ (S2T) "each reflected state's image equals the section 2 mirror formula, state by state" (amendment 1's G-REV-UNI (b) wording). It convicts the plant at `z = 2`, and plant 35 is rerun.
  - *Alternative:* record plant 35 uncaught, which makes the slab arm B0 by the stake's rule.
  - The instrument's substitute ("placed at `y + z`") is a separate variant.
- **Q22, G-M0 at the staked size.**
  - Stopped after more than 9 hours. No smaller size fits the wording, and `t = 1024` is at least 92 % of the ticks.
  - *Unblocks:* the staked G-M0, then G-CORE-CLOSED, G-REV-BAND and G-ECHO-KICK, and so FALL, ENTER, KICK, FROZEN-MIRROR, FROZEN-DWELL, FROZEN-CORE and R-OPP.
  - *Recommend:* the long run, under the scheduler.
- **Q23, section 10.**
  - *Recommend:* read it. Section 10.3's any-red rule is scoped to its own gates. Its reads are mode level, the stake's practice is gate sets per arm, and plants 64 to 69 are convicted.
  - *Alternative:* hold until section 3 is green.
  - The reads have been seen.
- **Q25, line SUP.**
  - **The repair flips SUP's seen diagnostic branch from B0 to SUP-AT-BOUND.**
  - *Recommend:* the allowances G-WH states for the same quantity at the same points: `R_a (1 + 1e-12)` on the lattice and random parts, and `R_a + 1e-9` on the axis wave (the same for G, from G-AX). The excesses are WH-A `1.7e-11`, WH-B `1.2e-11` and D_2 `5e-12`, at most 0.017 of `1e-9`.
  - *Alternative:* SUP stays B0 as written, a line with no rounding allowance.
- **Slab momentum filter (from the review, beyond the 26).**
  - *Recommend:* stake a seam rule for the slab reads, or move the reads before the wrap, before any slab read.
  - *Alternative:* keep the filter, stated as an instrument choice.
  - See item 1 below.
- **ERF's fit range in line SHAPE (beyond the 26).** See item 4 below. Changing the range now would move a seen branch.

## CONFIRM (recorded as the instrument read them)

- **Q13.** DRIFT-1's selection is the stake's definition. There are 6 distinct pairs, and every count and mean is over the listed pairs with multiplicity. PE2's `R_bar` weights [4,4,8] twice, as written.
- **Q17.** Cell 500 is section 5's wording, and amendment 1 section 6 also calls it a staked start. By A1 the 63-cell front never reaches the slab from cell 500 or from cell 300. A rerun at cell 300 is optional.
- **Q21.** All three axes, and every axis must hold. The stake's fixed seed, with its value recorded. `y*` is the arg-max of the transverse-mean `p`. `F_delta` is the mean over the two spin starts.
- **Q24.** Amendment 1 section 9 item 9's fallback is used. Record "T-CHECK-MET (per-pattern; the lattice-wide part follows from T-REV and is not read)".
- **Q26.** Read as written: **RV-FIXED-V, against the prediction.** S8 plus the re-cuts in `Vset` implied the miss before the run. No amendment rescues it.

## Found beyond the 26 (corrected after review)

1. **No seam gate on the slab arm.** G-WRAP-LINE belongs to the line set, and the slab arm has no seam gate. But the slab runs reach the seam:
   - weights of `1.6e-3` and `1.3e-3` at period3 axis 3, and `2.6e-2` at period6 axis 3 S2T;
   - their `T_first` (for example `0.060` against `0.182` "all beyond"), `R_far`, and so WR, rest on a momentum filter that is not staked.
   
   This is LEAD. Amendment 1's PE2 and PE4 runs carry G-WRAP-LINE (its section 3) and are likely to go red on the same grounds.
2. **A second red slab gate, never reported.** Stake section 11 lists G-WR-WINDOW in the slab gate set. The slab's free-run window reads `4.59e-4` (S2) and `0.123` (S2T) at period3 axis 3, against `1e-9`.
3. **SM is SM-OFF on more than G-COMB's pair.** Period6 axis 3 S2T has P16 at `-5.24e-3` (bar `1e-3`) and P17 at `5.0e-3` (bar `5e-4`). That run carries seam weight `2.6e-2`, so it is not independent of item 1.
4. **SHAPE cannot fire SHAPE-AS-DERIVED for ERF.** The ERF fit over `x in [1/2, 4]` includes law values down to `7e-168`, below the per-beat floor of about `1e-28` (F3). This is LEAD, because changing the range would move a seen branch.
5. **G-REP's bar** of `1e-15` is below its own derivation (`8.8e-15`). It passed at `9.992e-16`.
6. **Gate sizes in the record.** `amend_gates.txt` has G-M0, G-CORE-CLOSED, G-REV-BAND, G-A6-REV and G-ECHO-KICK at dev size only (see Q19).
7. **Timing.** The wall search is 13.6 hours as printed, against 12.5 in the results file.

## Reruns, and what becomes readable if every FORCED item and the instrument fix stand

**Reruns.**
- The mode sets at lattices 32 and 16, after the G-GP code fix, under the original `1e-13`, with plants 1 and 2.
- The ramp set (G-CONT under F3, with `N_t` printed).
- The line set (G-CONE under F4, with plants 5 and 16).
- G-ECHO-CONTROL at the staked size under F6 (delta, and packets on `psi_in`, with `rho` and `eps_cut` printed; plants 51 and 55).
- G-ECHO-KICK under F7, after G-M0.

**Readable.**
- **Mode arm**, if G-GP passes after the fix: X, Q, CUT, N, L and P9. SUP waits on Q25.
- **Line arm:** the gates go green. F, O, WH, T and SC become readable after the staked front runs (not yet run). W, R, RT, M and E wait on Q9 and the 243 wall runs.

**Still blocked.**
- **Slab arm:** on Q10, Q11, Q12, Q15 and Q16, on the second red gate (item 2), and on the momentum filter (item 1).
- **Ramp arm, bench lines included:** on Q2, Q4, Q6 and Q7, and on `G-SHIFT (d)`, which is not built (plant 28).
- **Echo, frozen and entry lines:** on Q22, then Q19 and the PE2 seam (item 1).
- **Section 10:** on Q23.

## What does not change

Every staked line, branch, prediction and read bar of the stake and of amendments 1 and 2. Every gate and plant not named above, except G-ECHO-TOUCH (c)'s last sentence, which F6 changes. No read is made by this text.
