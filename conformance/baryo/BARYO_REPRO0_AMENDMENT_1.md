# BARYO-REPRO-0 — AMENDMENT 1 (2026-11-29)

Committed alone, after the fix and its test, before run 2. `BARYO_REPRO0_PREREG.md` (frozen at
`d923c04`) is not edited. T5's own verdict (the framework does not solve the matter/antimatter
asymmetry and adds nothing to its size) is untouched by this amendment.

## What failed in run 1

Outcome (U), UNDETERMINED (`BARYO_REPRO0_RESULTS.md`, `repro0/run1.log`). Every number with a
known answer and every plant reproduced; stake A1 had 8 mismatches and 4 VOID of 36, and the
predictions 27 mismatches and 6 VOID of 123. All of them in one quantity, `S1`: our own
estimate was `1.5×10⁻⁶` at `K = 100` (`T-OURS = 10⁻⁹`), `2.6×10⁻³` at `K = 300`, and at
`K = 1000` `S1` was `0.87` to `1.64` relative from T5's with no estimate flagged. The directly
measured (tangent) slopes agreed at all twelve A1 rows.

## The diagnosis, confirmed from the code

`S1` is `∂Tr N(Z1)/∂κ` at `κ = 0`. The tangent equation of the density system, at `κ = 0`,
splits the first-order change `δN` in the basis of `p`: the reading's source is
`−offdiag(N₀)`; it writes `+w s` into the protected (perpendicular) population, which is not
washed, and `−w s` into the parallel population, which is washed at the full `W`; the
off-diagonal part is washed at `W/2` and does not feed either. So
`S1 = ∫ w s(z) (1 − v(z)) dz`, `w = √2 C S`, `v(z) = exp(−∫_z^{Z1} W dz')`, which is what T5's
`first_order_slope` evaluates by a trapezoid (`lepto.py`, the `integrand = s (1 − exp(−tail))`
line, with `tail` its own backward cumulative sum of `W`; it never carries `v` as a state).

Our run-1 system (`first_order_slope_gauss`) carried `y = v x` as five more state entries,
obeying `y' = (G + W) y`, and started it from `v(Z0) x₀` with `v(Z0) = exp(−∫_{Z0}^{Z1} W)`.
`∫W dz ≈ 1.18 K`, so `v(Z0)` is `7×10⁻⁵²` at `K = 100`, `3×10⁻¹⁵⁴` at `K = 300` and exactly 0 in
double precision at `K = 1000`; and `y` has to grow by that factor over the run, which the
stage solves cannot do. The underflow enters at the single line `let v0 = (−tau0).exp()` and
the `x0[5 + j] = v0 * x0[j]` that follows. The instrument test of the system was run at
`K = 10` only, where `v(Z0) = 10⁻⁵`. (This was a diagnosis made after run 1; it is now
confirmed by the off-lattice test below, which failed on the old code before the fix.)

## The fix, and why this one

Of the two acceptable routes I chose the tangent equation, not the log-space factor. Write
`S1 = I1 − R` with `I1' = w s` and `R(z) = ∫_{Z0}^{z} w s(ζ) exp(−∫_ζ^z W) dζ`; then
`R(Z1) = ∫ w s v dz`, and `R` obeys `R' = w s − W R`, `R(Z0) = 0`. This is the linearised
equation for the washed population itself, a decaying solution component started at zero: no
huge or tiny factor exists anywhere, the system is seven entries (the five-entry `κ = 0`
density system, `I1`, `R`) advanced by the same sixth-order Gauss rule, and `S1` is a
component of its solution. A log-space `v` would still need `v` multiplied into `s` somewhere
(the product of a tiny and a large number) and an exponentiation of a difference of two
`10³`-sized sums; the tangent form has neither. It is also not T5's method (a trapezoid over a
dense-output trajectory); that method stays T5's. The chosen form does not depend on any
number T5 reports.

Changed code: `first_order_slope_gauss` in `engine/crates/holon-baryo/src/lib.rs` (the
function `s1_gauss`, the `GL5` tables' use for `tau0`, and `s1_end_check` are gone with the
carried `v`; `s1_end_check` tested `|v(Z1) − 1|`, which no longer exists, so the instrument
test `s1_gauss_system_closes_and_agrees_with_the_midpoint_trapezoid` keeps its agreement
with the midpoint trapezoid at `K = 10` and drops that one check). The midpoint-trapezoid
path is not changed.

## The off-lattice test (`tests/s1_offlattice.rs`)

Committed before the fix, unrun, with its bar typed first (`c598fc5`). `S1` against a
Richardson-extrapolated central finite difference of the full nonlinear solution in `κ` at
`κ = 0` (instrument's ordinary forward integration, steps `h = 2×10⁻³` and `10⁻³`,
`R = (4D(h/2) − D(h))/3`, estimate `|D(h/2) − D(h)|/3`), base 1,000 Gauss grids, at
`(K, p, Δε)` = `(1, 0.37, 0.17)`, `(100, 0.61, 0.45)`, `(300, 0.23, −0.2)`,
`(1000, 0.77, 0.05)`, `(1000, 0.37, 0.45)`, none of them T5's. Bar: relative agreement
`max(10⁻⁶, 10 × the FD's extrapolation estimate/|R|)`; instrument estimate on `S1` at most
`T-OURS`.

First run, on the old code (fails as the diagnosis predicts): agreement `2×10⁻¹¹`
(`K = 1`), `2.5×10⁻⁸` (`K = 100`; own estimate `1.6×10⁻⁶`, VOID), `4.1×10⁻⁵` (`K = 300`; own
estimate `2.7×10⁻³`, VOID), `0.88` and `0.79` (`K = 1000`).

After the fix (`694f264`): agreement `2.1×10⁻¹¹`, `7.8×10⁻¹¹`, `6.6×10⁻¹¹`, `9×10⁻¹⁰`,
`1.7×10⁻⁹`; bars in force (the FD-estimate form won at all five) `2.6×10⁻⁵`, `7.5×10⁻⁵`,
`6.0×10⁻⁵`, `7.8×10⁻⁵`, `1.3×10⁻⁴`, and the agreement is also inside the `10⁻⁶` figure at every
point; own estimates `3×10⁻¹⁴`, `6×10⁻¹⁴`, `2×10⁻¹³`, `3×10⁻¹³`, `7×10⁻¹²`, all under
`T-OURS`. The whole non-staked group of the crate passes.

## What this amendment does not change

No tolerance, stake, plant, branch or outcome rule is changed; no T5 number was consulted to
choose the fix. Run 1 stands on the record as (U). Run 2 is made once, with the command of
run 1 (`cargo test --release -p holon-baryo --no-fail-fast -- --ignored --nocapture
--test-threads=1`), and its result is appended to the results file.

## Recorded caveat (not a change)

The frozen title says the second integrator is "different in kind". The frozen instrument is a
three-stage Gauss collocation rule, of the same family as T5's Radau method; the frozen body
already says so. Independence of method is weaker than the title says. What stays independent
is the code, the equations' transcription, the grid (fixed in `ln z` against adaptive steps)
and the error estimate.

---

## CORRECTION 2026-11-29 (appended; the frozen text above is unchanged)

This amendment lacked the header items the prereg audit requires. They are supplied here, in
substance from `BARYO_REPRO0_AMENDMENT_2.md` (written after run 2). Nothing in this amendment's
content, in the prereg, or in either run changes.

- `witness: none (every stake is a comparison of two numerical integrations of the density-matrix equation, and no theorem in lean/CIRISHolon/ instantiates it; the prereg's gate G-X, Gauss against the exponential-midpoint rule, is evidence and not a Lean witness and agrees only where the midpoint rule is asymptotic, K = 10 and 20, so the large-K S1 corrected here is covered by this amendment's off-lattice finite-difference test)`
- `misfits: M-PLANT-OBS, M-PLANT-SECTOR, M-VOLUME-SCALE, M-COND-PROBE`
  - `M-PLANT-OBS`: the off-lattice test failed on the old code and passed after the fix, on the instrument's own S1.
  - `M-PLANT-SECTOR`: the plants are the prereg's own, each with carrier and sector, unchanged; this amendment adds none.
  - `M-VOLUME-SCALE`: the audit's match is the word "off-lattice" (test points off T5's table); the grid is fixed in ln z and the instrument's own error estimate decides VOID.
  - `M-COND-PROBE`: a false contact ("inside the 10^-6 figure" is a tolerance); no operator is applied after a step.

Carrier and sector: the prereg's plants section carries each plant's carrier and sector. For S1 the carrier is the first-order slope at kappa = 0, nonzero in the washed-population part of the tangent equation, `R(Z1)`.
