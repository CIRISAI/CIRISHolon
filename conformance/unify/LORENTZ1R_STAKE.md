# LORENTZ-1R: the logarithm of the single frame's one-loop electron, derived at the origin

Stake, draft 1, 2026-12-03. Written while LORENTZ-1Q's controls are running; it uses no value of that
run. `LORENTZ1R_PREDICTION.md` (commit `42abb765`) holds a table from a scratch calculation in 45-digit
arithmetic. This campaign puts the calculation in the engine by a different method and says why the
table is what it is.

## 1. What is computed

The integrand is `SPEC_L1.md` section 2 at `z = 1`, `p = 0`, with the photon's `1 - q` taken as
`prod_a cos^2(l_a / 2)`. The densities are those of the prediction:
- `a(l) = d/dz (1/2) tr L(z)` at `z = 1`, `p = 0`, with `L` the loop without the contact term (the piece
  `A` is `-(1 / (z - 1))` times the integral of `L(z) - L(1)`, whose `ln mu` coefficient is `+G_A`);
- `b_j(l) = i d/dp_j c_j(S) / (dv_j / dp_j)` at `z = 1`, `p = 0`, with `S` the loop plus the contact term,
  `c_j` its `sigma_j` half trace and `v_j` the `sigma_j` component of the free step.

Around a point `c` of `{0, pi}^3`, on the image shifted by `2 pi e` (`e` in `{0, 1}^2` on axes 0 and 1),
write `l = c + 2 pi e + s n` with `n` a unit vector. Each density is a Laurent series in `s`. **The method
is exact series arithmetic:** every quantity of the integrand is carried as a truncated Laurent series
in `s` whose coefficients are complex numbers with first derivatives in `z` and in `p_0, p_1, p_2`
attached (dual numbers). Sines and cosines of `alpha (c_a + 2 pi e_a) + alpha s n_a` are expanded about
their constant angle, so the shift enters exactly. No finite difference is taken and no small `s` is
evaluated. The coefficient of `s^-3` of `a` and of `b_j` is `g_A(n)` and `g_B,j(n)`, and

`G = (1 / (8 pi^3)) int g(n) dOmega`

is the coefficient of `ln mu` of the piece from that point and image (with the sign of the prediction:
`A` carries `+G_A`, `B_j` carries `-G_B,j`). The sphere is integrated by Gauss-Legendre in `cos theta`
times the trapezoid rule in `phi`.

The tool is `engine/crates/holon-unify/examples/lorentz1r.rs` with the series arithmetic in the crate
(`src/jet.rs`), so that the next loop on the beat can use it.

## 2. Staked outcomes

- **R1 the table.** In units of `1 / (16 pi^2)`, at the origin, the coefficients are the whole numbers of
  the prediction's table, each to `1e-9` of the unit: image none `A -2`, `B (-2, -2, -2)`; axis 0 `A -1`,
  `B (-3, -1, -1)`; axis 1 `A -1`, `B (-1, -3, -1)`; both `A 0`, `B (-2, -2, 0)`. Met where all sixteen
  agree; missed where one does not, and the entry is reported.
- **R2 the seven points.** At each other point of `{0, pi}^3` and each image the `s^-3` coefficient of
  every density integrates to zero within `1e-9` of the unit, and the lowest power of `s` present is
  reported.
- **R3 the reason.** Under a shift of `2 pi` on axis `a` the electron's step `U` is unchanged, since each
  of the two half sub-steps of that axis changes sign. The vertex of each of those two sub-steps is
  turned by a quarter turn into a multiple of the identity, the two multiples are opposite, and the
  axis-`a` vertex sums `so[a]` and `si[a]` vanish at order `s^0`. Staked, each entry to `1e-12`: at order
  `s^0`, `U = 1` on every image, and `so[a] = si[a]` is

  | image | axis 0 | axis 1 | axis 2 |
  |---|---|---|---|
  | none | `i sigma_0` | `i sigma_1` | `i sigma_2` |
  | axis 0 | `0` | `-i sigma_1` | `-i sigma_2` |
  | axis 1 | `i sigma_0` | `0` | `-i sigma_2` |
  | axes 0 and 1 | `0` | `0` | `i sigma_2` |

  The sign of a surviving vertex enters the loop twice and drops out. At order `s^-3` the `z` derivative
  of the loop's kernel is `1 / (8 s^3)` times the identity, so `d/dz (1/2) tr L = (1 - m) / (8 s^3)` with
  `m` the number of surviving vertex axes: `m = 3, 2, 2, 1` gives `A = -2, -1, -1, 0`. On a shifted axis
  the photon meets the electron's current only at the next order, while the step is the unshifted one:
  the vertex is not the derivative of the step there, and the cancellation between `A` and `B_j` that the
  unshifted image keeps is not protected.
- **R4 the series against the integrand.** At 64 directions and `s = 1e-2, 1e-3`, `s^3` times the density
  from the referee's point (`L1PIECE_PHASE=product`, with the derivatives in `z` and `p` taken by the
  series, not by differences: the comparison is of `L` and `S` themselves, order by order) agrees with
  the series summed to its last kept order to `1e-9` relative at `s = 1e-3`.

## 3. Gates

- **G1 the series arithmetic.** Product, quotient, square root, sine and cosine of series, each checked
  against direct evaluation at `s = 1e-2` on random inputs to the truncation error; the dual parts
  against the same functions of a second series.
- **G2 truncation.** Every entry of R1 and R2 is unchanged to `1e-12` of the unit when two more orders of
  `s` are kept.
- **G3 the sphere.** Every entry unchanged to `1e-12` between `(n_theta, n_phi) = (24, 48)` and `(48, 96)`.
- **G4 the scratch calculation.** The prediction's table is reproduced; this is R1 and is not a second
  test.

## 4. Plants, each must change the named entry

- **P1** the contact term dropped: `B` of the unshifted image leaves `-2` on every axis.
- **P2** the weight of one half sub-step of axis 0 set to `0.4` (and its partner `0.6`): R3's cancellation
  fails and `A` on the axis-0 image leaves `-1`.
- **P3** the photon's `q` without its products (`q = sum_a sin^2(l_a / 2)`): reported; the origin's table
  must not change, since the products are of higher order there. A plant that must leave the result
  alone.

## 5. What it decides

It moves the prediction's table from a scratch calculation to the engine and gives the reason for the
difference between the cuts. It marks nothing of LORENTZ-1Q. It does not decide which cut is the
frame's; that follows from what the beat's own loop sums over, and is campaign 108's.
