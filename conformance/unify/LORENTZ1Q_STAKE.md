# LORENTZ-1Q: the single frame's one-loop electron as the regulator goes to zero, on both cuts

FROZEN 2026-12-03 after three adversarial reviews. No integral of this run has been made at a staked regulator.
Records will be `conformance/unify/lorentz1q_runs/`.

## 0. The question

LORENTZ-1P (`LORENTZ1P_RESULTS.md`) ended Z1. On the periodic zone the fit of the speed shift does not
settle on the two half-cell axes: `delta_f,j` turns inside the four regulators `0.2` to `0.025`. It also
found one stored piece of LORENTZ1 unconverged by `2.03e-4`.

Two questions, of the single frame at one loop, on each cut. Does `delta_f,j(mu)` tend to a number as
the regulator goes to zero, or does it run with `ln mu`? If it tends to a number, what is it?

## 1. Definition

The integrand, the eight-image mean and the readout `A(mu)`, `B_j(mu)`, `delta_f,j = A - B_j` are
`LORENTZ1P_STAKE.md` section 1, unchanged. Two arms:

- **Arm P**, the periodic zone: the eight-image mean (`eight`).
- **Arm C**, LORENTZ1's centred cut: the `eps = 0` image alone (`one`).

**The integral.** Away from `l = 0` the integrand has a peak of the regulator's width at each of the
other seven points of `{0, pi}^3` (found by a map of the integrand at `mu = 0.004`, off the stake; the
peaks at the corner and the face centres are `840` and `340` to `510` times the median). The Cartesian
cubature of LORENTZ1 treats `l = 0` only, and its cost grows as the regulator falls: `B_0` took 4 minutes
at `mu = 0.025` and did not finish in 50 at `0.009`. This run uses `integrate_logsph_par_n`
(`lorentz3.rs`, commit `168f2330`; `lorentz1p ... ls`): the zone is tiled by eight cubes of half-width
`pi/2`, one on each point of `{0, pi}^3`; each cube is six pyramids in `(ln s, u, v)`; `l` is wrapped
into `[-pi, pi)^3` before the integrand is called, so arm C is the centred cut. The part within
`rmin = 1e-8 mu` of each point is dropped.

The run's integrals are made by the kernel tier L1 (`engine/kernel/SPEC_L1.md`), the same tiling and rule
written for the single frame and refereed bit for bit, with `mind = 3` and `maxd = 24`. Arm P is its four
images, which are the eight counted once. The run does not start until L1's gates are green.

**The tolerance is on the piece.** `A = -D / (z - 1)` and `B_j = i (c(p) - c(-p)) (0.5 / v_j)` divide an
integral by a number of the regulator's size, so a tolerance on the integral is a tolerance `1 / mu` times
larger on the piece. For `A` the integral is run at `tol |z - 1|` and for `B_j` at `tol v_j`, so that `tol`
is the tolerance of `A` and of `B_j`. Measured off the stake on the instrument at `mu_9`, tolerance `3e-6`
on the piece: `A` used `3.03e6` boxes on each arm (its floor), `B_0` on arm C `7.54e6` with 40 capped.

**Regulators.** `mu_k = 0.2 / 2^k`. The run computes `k = 4 .. 9`: `0.0125, 0.00625, 0.003125, 0.0015625,
0.00078125, 0.000390625`. `k = 0 .. 3` are LORENTZ-1P's stored pieces.

**Settings.** S1: tolerance `3e-6` on the piece, `rmin = 1e-8 mu`. S2: tolerance `3e-7` on the piece,
`rmin = 1e-10 mu`. The reading uses S2. S2 is run at `k = 5 .. 9`; `k = 4` is run at S1 only and
enters no fit.

**Windows.** `Wa = {mu_5 .. mu_8}`, `Wb = {mu_6 .. mu_9}`. On a window the form `{1, mu, mu ln mu, mu^2}`
is solved exactly on its four points and `x_j(W)` is its intercept. On a window the form
`{1, ln mu, mu, mu ln mu}` is solved exactly and `L_j(W)` is its `ln mu` coefficient. The tool is
`examples/lorentz1q.rs` (`WIN`, commit `e3c9ef3a`); it prints every term of `N` below.

**The reading and its floor.** `x_j = x_j(Wb)` at S2.
`N_x = 3 max( |x_j(S1) - x_j(S2)|, |x_j(Wb) - x_j(Wa)| ) + |K| max( |L_j(Wb)|, L_res )`, with `K = -9.465` the
intercept the four-term form gives the function `ln mu` on `Wb` and `L_res = 3e-4` the resolution below.
The last term is what a logarithm the rule cannot see would move the intercept by; it is `2.8e-3` or
more. `N` of an arm is the largest `N_x` of its axes; `N` of a difference of arms is the larger.
`D_P = (1/3) sum_j x_j` on arm P, `D_C` on arm C.

**Resolution.** On synthetic curves `c_0 + c_1 mu + c_2 mu ln mu + c_3 mu^2 + c_4 mu^2 ln mu + c_5 mu^3` with
`c_1, c_2, c_3` the permutations of LORENTZ-1P's fitted `-0.35, -0.19, 0.60`: no curve without a logarithm
is flagged by the first two conditions of QR below, of 486 with `|c_4|, |c_5| <= 5` and 486 with `<= 20`.
With a logarithm added, the first two conditions flag all 486 at `3e-4` (`|c_4|, |c_5| <= 5`) and all 486 at
`1e-3` (`<= 20`). Of the flagged, 324 of 486 have `R >= 0.85` and are QR; 162 of 486 have `R < 0.85` and are
read as numbers, and on every one of those the bias of the number is at most `0.76 N`. So a logarithm at
the resolution is either called running or carried inside `N`. The resolution is `3e-4` where the curve's
higher terms are of the size LORENTZ-1P fitted and `1e-3` where they are four times larger. These curves
are of the form assumed, not the run's own.

**The ratio.** `R_j = L_j(Wb) / L_j(Wa)` is reported on every flagged axis. `R < 0.85`: a correction that
decays as the regulator falls (`sqrt(mu)` gives `0.70`). `0.85 <= R <= 1.5`: log-like, which does not
separate `ln mu` from `ln^2 mu`, `ln ln mu` or `mu^(-1/2)`. `1.5 < R <= 1.8`: undetermined. `R > 1.8`: a power
(`1 / mu` gives `2.0`). The bands separate a logarithm from `1 / mu` where `|L_j(Wb)| >= 1e-3` and
`|c_4|, |c_5| <= 5`; below that `R` is reported and does not decide a kind. The bar `0.85` is kept where
it is: at `0.7` a correction `0.3 sqrt(mu)`, which tends to a number, is called running on 90 of 150
curves. A decaying axis makes `N` wide (for `0.3 sqrt(mu)`, `1.4e-2`, 17 % of `D`).

## 2. Gates

- **QG0 (the path against the record).** At `k = 0 .. 3` at S1 the run's path reproduces to `1e-6`:
  arm P's sixteen stored pieces at tolerance `3e-6`; arm C's sixteen stored pieces of LORENTZ1, with
  `A(0.025)` taken at its `3e-6` value `0.17846153937`. Where an arm C piece differs by more than `1e-6`,
  the piece is run again at S2 before the verdict and the side that moved is named. Measured before this
  stake on the instrument, at a tolerance on the integral: eighteen pieces, the largest difference
  `2.1e-7`.
- **QG0b (the integrator against exact integrals, at every regulator of the run).** The same tiling, rule
  and settings integrate `f_1 = 1 / (sum_i sin^2 l_i + m^2)` and `f_2 = (sum_i sin^2 l_i + m^2)^(-3/2)` (L1's
  modes 2 and 3), which have a peak of width `m` at each of the eight points of `{0, pi}^3`, at
  `m = mu_k`, `k = 0 .. 9`, at S1 and at S2. Both are means over `[-pi, pi)^3` (the integral divided by `(2 pi)^3`). Exact: `I_1 = int_0^inf e^(-m^2 t) [e^(-t/2) I_0(t/2)]^3 dt` and
  `I_2 = (2 / sqrt(pi)) int_0^inf sqrt(t) e^(-m^2 t) [e^(-t/2) I_0(t/2)]^3 dt`. Every one of the forty values
  is within `1e-6` of the exact one. `I_2` grows as `(4 / pi^2) ln(1 / m)`: an error in each slab would be a
  wrong slope, which is the false logarithm this run could otherwise read. With the forty within `1e-6`
  the slope of `I_2` is right to `2.6e-5` in the worst case and to `1.3e-7` for an error in proportion to
  the number of slabs. Where a value fails at S1 and passes at S2, the gate is read at S2 and the S1
  failure is reported.
- **QG1 (convergence).** Every piece at `k = 5 .. 9` agrees between S1 and S2 to `1e-6`. A piece error of
  `eps` moves `x_j(Wb)` by at most `15 eps` and `L_j(Wb)` by at most `26 eps` (the row sums of the two
  solves), so `1e-6` is `1.5e-5` in `x` and `2.6e-5` in `L`, a quarter of the bar `1e-4` below.
- **QG3 (the integrand).** Carried, not rerun: PG2, PG6, PG7 and plants PP1 to PP3 of LORENTZ-1P. They
  test the integrand, which is unchanged.
- **QG4 (the shell).** PG3 of LORENTZ-1P carried (`0.144` against `0.19`).

Capped boxes are reported at every piece and are not a gate: QG1 measures the error.

## 3. Plants

- **QP1 the unconverged piece.** LORENTZ1's stored `A(0.025) = 0.17866484703` in place of its `3e-6`
  value in QG0. Convicts QG0 (`2.03e-4` against `1e-6`).
- **QP2 a planted logarithm.** `lorentz1q WIN syn log:5e-4`: the tool's clean curve
  `0.08 - 0.35 mu - 0.19 mu ln mu + 0.6 mu^2` on `k = 0 .. 9` with `5e-4 ln mu` added. Must return QR, kind
  log-like, `L` within `1e-5` of `5e-4`, `R` within `0.02` of `1`. `log:-5e-4` the same with the sign reversed.
- **QP3 a planted power.** `lorentz1q WIN syn pow:1e-6`. Must return QR, kind power, `R` within `0.02` of `2`.
- **QP4 a planted error in each slab.** In QG0b, `2e-7 ln(1 / m)` added to the computed `I_2` (`3.2e-7` at
  `k = 0`, `1.6e-6` at `k = 9`). Convicts QG0b at `k >= 6`. The same with `1e-7 ln(1 / m)` must not convict.
- **Control.** `lorentz1q WIN syn` must return a number within `1e-6` of `0.08` with a logarithm term of
  `2.84e-3`.

## 4. Staked outcomes, per arm: exactly one, taken in this order

- **Q1 no reading.** QG0, QG0b, QG1, QG3 or QG4 fails, or a plant or the control does not return as stated.
- **QR the shift runs.** On one or more axes `L_j(Wa)` and `L_j(Wb)` have one sign,
  `|L_j(Wb)| >= 1e-4 + |L_j(Wa) - L_j(Wb)|` and `R_j >= 0.85`. The arm has no regulator-free speed shift to
  this run's reach. On each such axis the kind of section 1 and `L_j(Wb)` are reported. The axes that run
  and those that do not are both listed. An axis that meets the first two conditions with `R_j < 0.85` is
  decaying: it is read as a number below and the decay is stated. A logarithm whose `R` falls below `0.85`
  is read as a number; `N` carries it. An arm that runs on some axes and reads numbers on others is QR,
  and the numbers are reported. An axis whose `L_j(Wa)` and `L_j(Wb)`
  differ in sign is read as a number.
- **Q1b no reading.** Not QR, and `|x_j(Wb) - x_j(Wa)| > 1e-3` on one or more axes.
- **Q4 consistent with zero.** `|D| <= N`.
- **Q3 slower than light.** `D > N`. The arm's one-loop slowing is `D`, to the resolution of section 1.
- **Q5 faster.** `D < -N`.

Then across the arms:

- **QC the cut matters.** Both arms read a number and `|D_P - D_C| > N`; or one arm is QR and the other
  reads a number; or both are QR and the sets of running axes differ.
- **QS the cut does not matter.** Both read a number and `|D_P - D_C| <= N`; or both are QR on the same
  axes and, on each running axis, the two arms' `L_j(Wb)` agree to `1e-4 + |L_j(Wa) - L_j(Wb)|` (the larger
  of the two arms'). Both QR on the same axes without that agreement is QC.
- No cross-arm outcome where either arm is Q1 or Q1b.

Where arm C reads a number, LORENTZ1's `D_1 = 0.0775832` is restated as `D_C` if `|D_C - D_1| > N`, and
stands if not; `D_C` is also reported against the refit `0.0764988` of `LORENTZ1P_RESULTS.md`. Where arm
C is QR, `D_1` is the value of a fit on `mu >= 0.025` and no regulator-free number. The three `x_j` of
each arm, their spread and the full table `delta_f,j(mu_k)`, `k = 0 .. 9`, are reported. No value is
predicted.

## 5. What it decides, and what it does not

It decides, on each cut, whether the single frame's one-loop speed shift is a regulator-free number to
the stated resolution, and the number. Under QR the regulator does not decouple from the electron's
speed, and the next stake is the source of the running (the seven points of `{0, pi}^3` away from the
origin are the first place to look), not a number. The dependents of `LORENTZ1P_STAKE.md` section 5 are
owed their reruns against what this run fixes. This run does not decide the beat (campaign 108) or the
partner loop.

## Amendment 1 (2026-12-03, before any integral of this run is made at a staked regulator)

**Why.** Section 1 fixed `mind = 3`: every base box is cut three levels before the acceptance test may
accept. That floor is all of the cost to `0.4 %`. Measured off the stake at `mu = 0.004` on the instrument
with the tolerance on the piece: with the floor off (`mind = 1`), arm C's `A` differs from the floor-on
value by `8.5e-10` at S1 and `1.5e-11` at S2 with 37 and 20 times fewer boxes, and `B_0` by `5e-12` and
`7e-12` with 6 and 3 times fewer. A uniform grid of fixed depth on a graphics processor is an independent
check of a kind the frozen stake did not have: it shares no acceptance rule with the adaptive run.

**A1. The reading is made with the floor off.** `mind = 1` at S1 and S2. Everything else of section 1
stands. The integrals are made by the kernel tier L1 or by its referee, which LG1 holds to the same bits.

**A2. Gate QG1b, the uniform grid.** Every piece at `k = 5 .. 9`, both arms, is also computed by the lane
`l1gpu` (the integrand of `SPEC_L1.md` section 2 in double precision on the same base boxes with
`rmin = 1e-8 mu`, each base box cut uniformly into `8^D` boxes, no acceptance rule). At `D = 3` every piece
agrees with its S2 value to `1e-6`. At `k = 5` and `k = 9` the same at `D = 4`. The lane's own gates, made
before it is used: its point agrees with the referee's to `1e-10 max(1, |value|)` at the 256 uniform
points of L1's point script in each mode and image count; its `I_1` and `I_2` at `D = 3` agree with the
exact values to `1e-9` at `m = 0.2` and `0.05` (measured: `2e-11`).

**A3. QG0b is made with the floor off** (`mind = 1`) at S1 and S2, since that is how the reading is made.

**A4. Where QG1b fails and QG0, QG0b, QG1 pass,** the run is made again with `mind = 3` as frozen. If that
run passes QG1 and agrees with the uniform grid, its reading stands and the floor-off failure is
reported. If not, Q1.

**A5. A prediction is on record.** `LORENTZ1R_PREDICTION.md` (commit `42abb765`) says what this run will
return. Section 4's "No value is predicted" is replaced by: the outcomes are read by section 4 as frozen,
and the prediction is then marked met or missed by its own rule.

**Plant QP5.** One piece of arm P at `k = 7` taken from the lane at `D = 0` in place of `D = 3` in QG1b. Must
convict QG1b (the lane's error at `D = 0` on the test functions is `3e-5`).

## Amendment 2 (2026-12-03, after the review of Amendment 1 and before any integral of this run is made at a staked regulator)

A2, A4 and plant QP5 of Amendment 1 are replaced by the following. A1, A3 and A5 stand.

**A1, added.** QG0 is made at `mind = 1`, like the reading.

**A2. Gate QG1b, the uniform grid.** The lane `l1gpu` computes each integral on the same base boxes with
`rmin = 1e-8 mu`, each base box cut uniformly into `8^D` boxes, with no acceptance rule. For a piece, the
lane is *resolved at depth D* when its values at `D - 1` and `D` differ by at most `2.5e-7` on the piece.
- At `k = 5` and `k = 9`, every piece of both arms: the lane is run at `D = 3`, then `4`, then `5` until it is
  resolved; the resolved value agrees with the piece's S2 value to `1e-6`.
- At `k = 6, 7, 8`: `A` at `D = 3` and every `B_j` at `D = 4` agree with their S2 values to `1e-6`.
- A piece not resolved at `D = 5` at `k = 5` or `k = 9` makes its arm Q1, stated as "the grid is not
  resolved"; it is not read as a failure of the floor-off integrals.

`B_j` divides the difference of two integrals by `v_j`, about `0.8 mu`: an error `e` in a lane integral is
`e / (0.8 mu)` on the piece, `3200 e` at `k = 9`. The lane's own gates, made before it is used: its point
agrees with the referee's to `3e-11 max(1, |value|)` at the 256 uniform points of L1's point script in each
mode and image count (measured `3.3e-14`), so that the amplified worst case is `1e-7`; its `I_1` and `I_2`
at `D = 3` agree with the exact values to `1e-9` at `m = 0.2` and `0.05` (measured `1.1e-11`).

**A4. The fallback, per arm.** QG1b is a gate of Q1. Where, on one arm, QG1b fails with the grid resolved
and QG0, QG0b and QG1 pass, that arm is run again at `mind = 3`, at S1 and S2, with QG0, QG0b, QG1 and
QG1b made again at `mind = 3`. If they all pass, the arm's pieces are the `mind = 3` ones, its outcome is
read from them by section 4, and the floor-off failure is reported with its size. If any fails, the arm
is Q1. The other arm is not rerun.

**Plant QP5.** `B_0` of arm C at `k = 9` taken from the lane one level coarser than its resolved depth.
Reported: whether it convicts QG1b. Where the piece is resolved at `D = 3` the plant is the lane at
`D = 1`, and it must convict.

**The reading's reach.** QG0b, QG1 and QG1b share the tiling of the zone by the eight cubes, the map and
`rmin`. QG0b tests the map at every regulator on functions peaked at the eight points. A feature
narrower than the lane's boxes away from the eight points is seen by none of the three. The frozen
`mind = 3` run had the same reach.

## Amendment 3 (2026-12-03, before any integral of this run is made at a staked regulator)

Section 1 says the run does not start until L1's gates are green. L1's gates of correctness are green on
the referee and the kernel: LG1 (the kernel equals the referee bit for bit on every pin), LG2 (the referee
against the instrument, `8.5e-14`), LG3 (the record, `1.1e-8`, `2.1e-7`, `9.3e-9`), LG4, LG7 (the exact
integrals at all ten regulators, floor on and off, `3e-12` or better). LG5, the kernel's staked speed, is
missed at its first assembly (`4420 ns` against `1000 ns`) and stays open on L1's own record.

This run is made by the referee (`holon-kernel-ref`, example `l1piece`), which LG1 holds to the kernel's
bits. LG5 concerns the WebAssembly kernel's speed and is not a gate of this run. The sentence of section
1 is read as: the run does not start until LG1, LG2, LG3, LG4 and LG7 are green.

## Amendment 4 (2026-12-03, made after the S1 pieces and the uniform grid were computed and seen)

This amendment is made with data in hand, and says so. Every S1 piece at `k = 0 .. 9` on both arms, every
test function at S1 and S2, the uniform grid of Amendment 2 and one S2 piece (`A` of arm C at `k = 9`) were
computed before it. No S2 value of a `B_j` exists. A first look at the S1 values was taken and agrees
with `LORENTZ1R_PREDICTION.md`. What follows changes how the second setting is made. It does not change
a window, a bar of section 4, the tool, or the form of `N`.

**Why.** S2 cannot be computed for `B_j`. Its tolerance on the piece, `3e-7`, is `3e-7 v_j` on the integral,
and `v_j` is about `0.8 mu`. Below a tolerance that falls with `mu`, the acceptance test's own difference of
two rule sums is rounding noise on some boxes, those boxes are cut to the depth cap, and the count of
boxes leaves its curve. Measured off the staked regulators, `B_0` of arm C at `mu = 0.0022`,
`rmin = 1e-8 mu`: tolerance `3e-6, 1.5e-6, 1e-6, 6e-7, 4e-7` gives `1.27, 1.51, 1.73, 2.10, 2.53` million boxes
and values that move by `7.5e-11` in all; tolerance `3e-7` does not finish in fifteen minutes at
`rmin = 1e-8 mu`, `1e-9 mu` or `1e-10 mu`. At the staked `k = 9`, S2's `B_0` of arm C ran 142 minutes on 14
threads without finishing and was stopped. The inner cutoff is not the cause: at tolerance `3e-6`,
`rmin = 1e-10 mu` finishes (`1.33` million boxes) and differs from `rmin = 1e-8 mu` by `7e-11`.

**A6. The second setting is two, each of which S2 held one half of.**
- **R, the inner cutoff.** Tolerance `3e-6` on the piece, `rmin = 1e-10 mu`, `mind = 1`, every piece at
  `k = 5 .. 9` on both arms.
- **G, the method.** The uniform grid `l1gpu` of Amendment 2 at `rmin = 1e-8 mu`, which has no acceptance
  rule and so no tolerance. Every piece at `k = 5 .. 9` on both arms is taken at its resolved depth:
  resolved at `D` when `D - 1` and `D` differ by at most `2.5e-7` on the piece, `D` from 3 to 5. The depths
  already run stand; at `k = 6, 7, 8` the depth below the one run is added, and a deeper one where that
  does not resolve.

**A7. The reading uses S1.** `x_j = x_j(Wb)` at S1. In `N_x` the term `|x_j(S1) - x_j(S2)|` is replaced by
`max( |x_j(S1) - x_j(R)|, |x_j(S1) - x_j(G)| )`, each from the tool's `alt:`. `L_j(Wa)`, `L_j(Wb)` and `R_j`
are S1's.

**A8. Gates.** QG1 is: every piece at `k = 5 .. 9` agrees between S1 and R to `1e-6`. QG1b is: every piece
at `k = 5 .. 9` is resolved on the grid at `D <= 5`, and its resolved value agrees with S1 to `1e-6`. A piece
not resolved at `D = 5` makes its arm Q1, "the grid is not resolved". The lane's own gates of Amendment 2
stand. A4 of Amendment 2 stands with S1 and R in the place of S1 and S2. QG0b at S2 stands as made (forty
of forty within `1e-6`, the test functions' tolerance is not divided by `v_j`).

**Plant QP5** stands as Amendment 2 wrote it, against S1.

**What is lost.** No adaptive run tighter than S1 exists at these regulators, so S1's tolerance is tested
by the grid alone. The grid is the stronger test of the two, since it shares no acceptance rule with S1;
it shares the tiling, the map and the rule, as Amendment 2's reach paragraph says. The capped boxes of
S1 rise with `k` on arm P (`B_0`: 48, 32, 168, 568, 1056 at `k = 5 .. 9`), which is the same rounding floor
coming up toward S1's tolerance: `k = 9` is near the smallest regulator this integrator reaches in double
precision at `3e-6`.
