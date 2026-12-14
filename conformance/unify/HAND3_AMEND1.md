# HAND-3, amendment 1: the zone taken in two parts, by what the two lines can see

Campaigns 44, 38 and 100. Committed alone, before any integral over the zone is taken with the read on.
`HAND3_STAKE.md` (frozen 2026-12-09) stands in every sentence this file does not replace. It changes no
definition of `Z_E`, `Z_B`, `Delta`, `L_on`, `D_on` or `R`, no line, no branch, no forecast and no bar of lines A
and B.

misfits: M-PLANT-OBS (plant P-X1 is read on the number gate G-X1 reads), M-PLANT-SECTOR (plant P-X1 is nonzero in
the sector the plant acts on: the exterior's value at the middle `q`), M-BAR-FROM-THE-READ (the exterior's
tolerance comes from G-R5b's bar and the slope's own coefficients, with no integral taken), M-DEVICE-CLASS (every
staked value is read on the certified kernel through the gated fifth driver).

witness: `CIRISHolon.HandFit.log_blind_to_analytic`, `CIRISHolon.HandFit.constant_moves_by`,
`CIRISHolon.HandFit.slope_blind_to_affine` (what the two lines cannot see), `CIRISHolon.Contact.pair_kept_iff`.

## 1. What has been seen

- No integral over the zone with the read on exists for this stake. One such integral off the staked point
  (`h = 0.015`, one thread) did not finish in two hours; the stake as frozen asks for about 270.
- Off the cones the integrand's `D / q^2` is the same from `q = 1.25e-3` to `7.8e-5` to 5 figures
  (`hand1_runs/HAND3_POINTWISE1.txt`, `h = 0.005`).
- `lean/CIRISHolon/HandFit.lean` (9 theorems, zero errors, no `sorry`): a term `a + b q^2` at the fit's points
  never moves the coefficient of `ln(1 / q)` and moves the fit's constant by `a`; the slope over `h, 2h, 4h` does
  not see `a + b h` and sees `c h^2` as `-6 c h^2`.
- Point by point the integrand has no symmetry that lets one axis stand for three (`SPEC_HAND1_DRIVE_AMEND7.md`,
  "What has been seen"). Each axis is read, as the stake has it.

## 2. The two parts

The driver's difference integral, `E2[field, q] - E2[field, 0]`, is the sum of two parts
(`engine/kernel/SPEC_HAND1_DRIVE_AMEND7.md`, the fifth driver, gate G-D5):

- **the exterior**, the zone less one big cube for each of the 36 nodes, the same domain at every `q` of a strength;
- **the cones**, the 36 big cubes, where the integrand depends on `q` at the scale of `q`.

**The cones** are taken as the stake takes the whole: at each of the 5 points `q`, to `3e-4 q^2` and again at half
that.

**The exterior** is taken at the largest and the smallest `q` of each strength, `q_1 = 0.25 h` and
`q_5 = h / 64`. With `e(q)` the exterior over `N_f q^2`, the value used at every `q` of the strength is

`e(q) = e(q_5) + (e(q_1) - e(q_5)) (q^2 - q_5^2) / (q_1^2 - q_5^2)`.

That is a term `a + b q^2` at the fit's points, exactly, whatever the error of `e(q_1)` and `e(q_5)`. By
`HandFit.log_blind_to_analytic` it does not move `L` in either fit. By `HandFit.constant_moves_by` it moves `D0` by
`a`.

**The exterior's tolerance.** Its error reaches the lines only through `D0`, so through `R`, with the slope's own
weights `2 + 3 + 1 = 6` (the stake's `N_R`). Held to a quarter of G-R5b's bar: `0.032 / (4 x 6) = 1.33e-3` on
`e`, which is `4e-3 q^2` on the exterior's integral. `e(q_1)` is taken again at half that; the stake's tolerance
class "half" uses it, so the exterior's noise is inside `N_D` and `N_R` as the stake defines them. The stake's
sentence "Each `Z(q)` to `1e-4` absolute" now reads: the cones to `1e-4`, the exterior to `1.33e-3` in a term of
the form `a + b q^2`.

`M_a = E2[A_a, 0]` and the scalar field's `E2[phi, 0]` are taken whole, as the stake has them.

## 3. One gate more

- **G-X1, the exterior is `a + b q^2`.** At `h = 0.01`, for the scalar field along axis 0 and the link `A_1`
  across it: the exterior taken at the middle point `q_3 = h / 16` differs from `e(q_3)` of section 2 by at most
  `2.66e-3`, twice the exterior's tolerance. *Plant P-X1:* the value at `q_3` moved by `0.01`; G-X1 must fail. The plant fails when G-X1 stays
  green with it: 0 of the 2 fields may be left green.

A red G-X1 means no staked read is taken.

## 4. What this does to the count

For each strength and each of the 9 fields and axes the lines need: 10 integrals over the cones and 3 over the
exterior, in place of 10 over the whole zone. The exterior's 3 are at a tolerance 13 times looser.
