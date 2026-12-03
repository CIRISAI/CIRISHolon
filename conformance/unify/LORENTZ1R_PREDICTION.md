# LORENTZ-1R: the logarithm of the single frame's one-loop electron, read at the origin. A prediction for LORENTZ-1Q

Committed 2026-12-03, before any integral of LORENTZ-1Q is made at a staked regulator.

## The statement

Whether `delta_f,j = A - B_j` runs with `ln mu` is decided at zero regulator by the leading form of the
integrand at its singular points. In the region `mu << s << 1` around a point, the integrand of `A` is
`-d/dz` of the half trace of the loop at `z = 1`, and that of `B_j` is `i d/dp_j` of the `sigma_j` half
trace over `dv_j/dp_j` at `z = 1`, `p = 0`. Where `s^3` times either tends to a function `g` of direction
alone, the piece carries `ln mu` with a coefficient given by the integral of `g` over directions.

Computed in 45-digit arithmetic at `s = 1e-4` and `1e-5` on Gauss grids of 72 and 288 directions (the
difference between the two is below `3e-6` of the unit and falls in proportion to `s`):

1. Of the eight points of `{0, pi}^3` only the origin carries a logarithm. The other seven fall as `s`.
2. At the origin, image by image (the image is the shift of `l` by `2 pi` on axes 0 and 1), the
   coefficient of `ln mu`, in units of `1 / (16 pi^2) = 6.33257e-3`:

| image | `A` | `B_0` | `B_1` | `B_2` | `delta_f,0` | `delta_f,1` | `delta_f,2` |
|---|---|---|---|---|---|---|---|
| none | -2 | -2 | -2 | -2 | 0 | 0 | 0 |
| axis 0 | -1 | -3 | -1 | -1 | 2 | 0 | 0 |
| axis 1 | -1 | -1 | -3 | -1 | 0 | 2 | 0 |
| axes 0 and 1 | 0 | -2 | -2 | 0 | 2 | 2 | 0 |
| mean of the four (arm P) | -1 | -2 | -2 | -1 | 1 | 1 | 0 |

   Each entry is a whole number to `1e-4` of the unit.

## What it predicts of LORENTZ-1Q

- **Arm C** (the centred cut, the unshifted image): `A` and every `B_j` run as `-(1 / (8 pi^2)) ln mu` (reported
  from the tool on the pieces; no outcome is staked on them) and the two cancel. `delta_f,j` tends to a
  number on all three axes. The arm is not QR.
- **Arm P** (the periodic zone): `delta_f,0` and `delta_f,1` run as `+(1 / (16 pi^2)) ln mu`: QR on axes 0 and
  1, log-like, `L_j(Wb) = 6.33e-3`. `delta_f,2` tends to a number.
- Across the arms QC, the cut matters, follows from the two by section 4 of the stake.

If either arm is Q1 or Q1b the prediction is not decided. Otherwise it is met where arm C is read by the
number branch on every axis (an axis read as decaying included), and arm P returns QR on axes 0 and 1
and no other, with `|L_j(Wb) - 6.33257e-3| <= 1e-4 + |L_j(Wa) - L_j(Wb)|` on each; and missed if not.
An axis 0 or 1 of arm P read as decaying with `L_j(Wb)` within that bar of the predicted value is
reported as a miss by the rule and a hit by the coefficient. LORENTZ-1Q's own outcome stands either way.

The run marks the last row of the table only. The three shifted-image rows, the statement about the
seven points and the whole-number statement are the scratch calculation's and are not marked by it.

## What this is not

The coefficients were computed by a scratch calculation outside the engine. The calculation is owed to
the engine as its own campaign, with a stake, before the table above is cited as a result. Why a shifted
image breaks the cancellation that the unshifted image keeps is not derived here.
