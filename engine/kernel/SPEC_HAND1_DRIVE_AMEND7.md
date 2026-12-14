# The HAND-1 integral driver, amendment 7: the fifth driver, the fourth with the zone's two parts taken apart

2026-12-11. Committed alone, before the fifth driver, its twin or its gate exist. Amends
`SPEC_HAND1_DRIVE_AMEND6.md` without modifying it.

## What has been seen

- `lean/CIRISHolon/HandFit.lean` (zero errors, no `sorry`): the coefficient of `ln(1 / q)` in HAND-3's fit is blind
  to any term `a + b q^2` at the fit's points (`log_blind_to_analytic`) and to one fixed rule's value and error on
  an integrand of that form (`rule_blind`); the fit's constant moves by `a` (`constant_moves_by`); the slope over
  `h, 2h, 4h` is blind to `a + b h` (`slope_blind_to_affine`).
- Off the cones HAND-3's `D / q^2` is the same from `q = 1.25e-3` to `7.8e-5` to 5 figures
  (`hand1_runs/HAND3_POINTWISE1.txt`): there the integrand has the form `b(k) q^2`.
- The fourth driver already adds the zone up as an exterior (tasks `0 .. 511`), small cubes and shells. When the
  run is nested the exterior's domain is the zone less one big cube for each node, and the big cubes do not depend
  on `q`.
- One integral with the read on (off HAND-3's staked point, one thread, two hours) did not finish. No integral
  over the zone has been taken with the read on for a stake, and no value of stage 1 has been read.
- Point by point the integrand has no symmetry that would let one axis stand for three: the list with its axes
  turned is the list started one frame later, exactly (2,000 points, to rounding), and the integrand on the list
  started one frame later differs from the integrand on the list at 500 of 500 points, read on and read off.

## 1. The fifth driver

`engine/kernel/hand1_drive5.mjs` is the fourth driver's text (`hand1_drive4.mjs` as committed) with these changes
and no other. Its twin is `examples/hand1_drive5_ref.rs`, from `hand1_drive4_ref.rs` the same way.

- **Option** `--part <all|ext|near>` (default `all`). `ext` is the exterior: tasks `0 .. 511`. `near` is every
  other task: the small cubes and the shells.
- A task outside the part is not run: it makes no kernel call and stands in the sums as `(+0.0, +0.0)` with counts
  of zero. Every sum keeps the fourth driver's order.
- `--part ext` and `--part near` are refused unless the run is nested, and with `--i0`.
- **The line** gains ` part=<name>` at its end. With `--part all` every other field is the fourth driver's.

## 2. Gate G-D5 (`engine/kernel/gate_hand1_drive5.mjs`)

Frame integrals, `--read 0.03 eps2` with `eps2 = exp(-0.02)` by its pinned bits, the two cases
(i) weight 0, field 0, `q = 0.05`, `tol = 7.5e-6` and (iii) weight 0, field 2, `q = 0.05`, `tol = 7.5e-6`, `--i0`
given as zero bits (G-D4t's cases of the same numbers).

- **G-D5, the fourth driver.** With `--part all` the fifth driver prints the fourth's line, every bit pattern and
  count, with ` part=all` after it, in both cases: 2 of 2.
- **G-D5t, the twin.** For `ext` and for `near`, driver on 1 and 4 threads and twin on 4, bit for bit on every bit
  pattern and count, in both cases: 4 of 4.
- **G-D5s, the parts add up.** In both cases and in each of the real and imaginary parts of the difference
  integral, `|all - (ext + near)| <= 8 eps (|ext| + |near|)`, `eps = 2^-52`; and the counts of rule points, kernel
  calls and boxes of `ext` and `near` add to those of `all` exactly.
- **P-D5, a shell left out.** `near` with `--drop-shell 1` in case (i): G-D5s must fail, by more than `1e-9` of
  `|ext| + |near|`.

A red gate means no integral is taken with the fifth driver for a stake.
