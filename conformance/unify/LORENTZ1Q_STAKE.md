# LORENTZ-1Q: the single frame's one-loop electron as the regulator goes to zero, on both cuts

DRAFT 2, not frozen. No integral of this run has been made at a staked regulator.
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
`rmin = 1e-8 mu` of each point is dropped. Its cost does not grow as the regulator falls
(`A`: `2.58e6, 2.81e6, 2.92e6` boxes at `mu = 0.025, 0.004, 0.0011`).

**Regulators.** `mu_k = 0.2 / 2^k`. The run computes `k = 4 .. 9`: `0.0125, 0.00625, 0.003125, 0.0015625,
0.00078125, 0.000390625`. `k = 0 .. 3` are LORENTZ-1P's stored pieces.

**Settings.** S1: tolerance `3e-6`, `rmin = 1e-8 mu`. S2: tolerance `3e-7`, `rmin = 1e-10 mu`
(`LORENTZ_LS_RMIN=1e-10`). The reading uses S2. S2 is run at `k = 5 .. 9`; `k = 4` is run at S1 only and
enters no fit.

**Windows.** `Wa = {mu_5 .. mu_8}`, `Wb = {mu_6 .. mu_9}`. On a window the form `{1, mu, mu ln mu, mu^2}`
is solved exactly on its four points and `x_j(W)` is its intercept. On a window the form
`{1, ln mu, mu, mu ln mu}` is solved exactly and `L_j(W)` is its `ln mu` coefficient. The tool is
`examples/lorentz1q.rs` (`WIN`, commit `122ed09d`).

**The reading and its floor.** `x_j = x_j(Wb)`.
`N_x = 3 max( |x_j(S1) - x_j(S2)|, |x_j(Wb) - x_j(Wa)| ) + |K L_j(Wb)|`, with `K = -9.465` the intercept the
four-term form gives the function `ln mu` on `Wb`: the last term is what a logarithm of the size the
detector reads would move the intercept by. `N` of an arm is the largest `N_x` of its axes; `N` of a
difference of arms is the larger. `D_P = (1/3) sum_j x_j` on arm P, `D_C` on arm C.

**Resolution.** On synthetic curves `c_0 + c_1 mu + c_2 mu ln mu + c_3 mu^2 + c_4 mu^2 ln mu + c_5 mu^3` with
`c_1, c_2, c_3` the permutations of LORENTZ-1P's fitted `-0.35, -0.19, 0.60` and `|c_4|, |c_5| <= 20`, the
rule below returns "runs" on none of 486 curves with no logarithm, and on all 486 with a logarithm of
`1e-3` (`|c_4|, |c_5| <= 5`: all 486 at `3e-4`). With no logarithm `|L_j(Wb)| <= 2.2e-4`. A reading is
therefore made to this resolution: a logarithm of coefficient below `1e-3` (`1/13` of `1/(8 pi^2)`) is
not excluded by a number, and would move it by at most `2.3e-3` per further decade of regulator.

## 2. Gates

- **QG0 (the new path against the record).** At `k = 0 .. 3` at S1 the new path reproduces to `1e-6`:
  arm P's sixteen stored pieces at tolerance `3e-6`; arm C's sixteen stored pieces of LORENTZ1, with
  `A(0.025)` taken at its `3e-6` value `0.17846153937`. Measured before this stake on three of them:
  `1.1e-8`, `9.4e-9`, `2.1e-7`.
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
  log, `L` within `1e-5` of `5e-4`. `log:-5e-4` the same with the sign reversed.
- **QP3 a planted power.** `lorentz1q WIN syn pow:1e-6`. Must return QR, kind power.
- **Control.** `lorentz1q WIN syn` must return a number within `1e-6` of `0.08`.

## 4. Staked outcomes, per arm: exactly one, taken in this order

- **Q1 no reading.** QG0, QG1, QG3 or QG4 fails, or a plant or the control does not return as stated.
- **QR the shift runs.** On one or more axes `L_j(Wa)` and `L_j(Wb)` have one sign and
  `|L_j(Wb)| >= 1e-4 + |L_j(Wa) - L_j(Wb)|`. The arm has no regulator-free speed shift. On each such axis
  the kind is reported: a logarithm where `|L_j(Wb)| <= 1.5 |L_j(Wa)|`, with `L_j(Wb)` its coefficient;
  a power where not. The axes that run and those that do not are both listed.
- **Q1b no reading.** Not QR, and `|x_j(Wb) - x_j(Wa)| > 1e-3` on one or more axes.
- **Q4 consistent with zero.** `|D| <= N`.
- **Q3 slower than light.** `D > N`. The arm's one-loop slowing is `D`, to the resolution of section 1.
- **Q5 faster.** `D < -N`.

Then across the arms:

- **QC the cut matters.** Both arms read a number and `|D_P - D_C| > N`; or one arm is QR and the other
  reads a number; or both are QR and the sets of running axes differ.
- **QS the cut does not matter.** Both read a number and `|D_P - D_C| <= N`; or both are QR on the same
  axes with `L_j` agreeing to `1e-4 + |L_j(Wa) - L_j(Wb)|` (the larger of the two arms').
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
