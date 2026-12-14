# The HAND-6 driver: light's price at zero momentum on a fixed layout

2026-12-13. Committed alone, before the driver, its twin or its device server exist. Stake
`conformance/unify/HAND6_STAKE.md` (frozen, `5a26dd60`), section 3, "The layout" and "The count". The point is HAND-5's
certified point, unchanged: `kernel_h5.wasm` (`3cb5be4c`) on the CPU, the register layout's second form
(`gpu/build_h5reg2`, `0d99acd9`, G-DWg `4d98a42d`) on the card. Names, orders and sums here are binding: the twin
compares bits.

## What has been seen

The stake and its survey. No zone integral of any integrand at any `lam` on the four-band carrier; no value of the
point at `lam = 1` or at a ladder strength.

## 1. The point's calls at one mode

At a mode `k` with step `h`, 52 calls of the point `I(field, q) = re h5_eval_args(field, plants, lam, q, k)`, in the
index `j = 13 f + c`, `f = 0` the scalar and `f = 1, 2, 3` the links `A_0, A_1, A_2`:
`c = 0` is `q = (0.0, 0.0, 0.0)`; `c = 1 + 4 x + s` for the axis `x = 0, 1, 2` of `q` and `s = 0, 1, 2, 3` the
momenta `+h, -h, +h2, -h2` on axis `x` (the other two components `+0.0`), `h2 = h * 0.5`. The calls are pure: their
order does not enter a bit.

**The step.** `r = |k|_T = sqrt((k0 * k0 + k1 * k1) + k2 * k2)` with `k` already in `[-pi, pi)^3`; `h = r / 64.0` if
that is below `2^-10`, else `2^-10` (`0.0009765625`); with `--hscale 0.5` (G-Z3's step-halved line) `h = h * 0.5`
after that. With the plant `--plant-hball` (P-Z2a) the ball's points take `h = r / 2.0`.

**The coefficient of `q^2`.** For each field `f` and axis `x`: `e(hh) = (I(+hh) + I(-hh)) - 2.0 * I(0)`,
`s(hh) = e(hh) / (2.0 * (hh * hh))`, and `T[f][x] = (4.0 * s(h2) - s(h)) / 3.0` (the Richardson pair). With the plant
`--plant-onesided` (P-Z1) `T[f][x] = (2.0 * (I(+h) - I(0))) / (h * h) / 2.0`.

**The point's lines** (sixteen numbers a mode): `L[3 f + x] = T[f][x]` for the twelve combinations, then
`Z[f] = I(f, 0)` for the four fields (the `q = 0` integrands: the scalar's, and the links' for `m0_a`).

## 2. The layout and its sums

**The partition.** `psi(r) = erfc6((r - 0.45) / 0.05) * 0.5`, `erfc6` the driver's own complementary error function
(section 4); the exterior's factor is `1.0 - psi(r)`, the ball's `psi(r)`.

**The exterior.** `H = (2 pi) / N`, `k_a = -pi + (i_a + 0.5) * H` for `i_a = 0 .. N - 1`, the weight
`w = ((H * H) * H) * (1.0 - psi(r))`. Slab `i0` sums its points in `(i1, i2)` order, each line `acc = acc + w * L`
from `+0.0`; the slabs are added in `i0` order into the exterior's sums.

**The ball.** Radial Gauss-Legendre nodes `r_p` on `[0, 0.3]` and `[0.3, 0.9]`, `nr` nodes each (48 at the read),
the first panel's in ascending order then the second's; `cos theta` Gauss-Legendre nodes `c_t` on `[-1, 1]`, `nc`
nodes (48), ascending; `phi_u = u * (2 pi / np)`, `np` nodes (96), `u = 0 .. np - 1`. At the point
`k = r (s cos phi, s sin phi, c)`, `s = sqrt(1.0 - c * c)`. For each radial node the angular sum
`A_p = sum_t sum_u (w_t * (2 pi / np)) * L` from `+0.0`, `t` outer and `u` inner; then
`ball = sum_p (w_p * (r_p * r_p) * psi(r_p)) * A_p` in `p` order from `+0.0`. The Gauss-Legendre nodes and weights are
computed in the driver by Newton's method from the driver's own cosine (section 4), the same text in the twin.

**The lines.** `E[l] = (exterior[l] + ball[l]) / ((2 pi)^3)` for the sixteen `l`; `(2 pi)^3 = (TWO_PI * TWO_PI) *
TWO_PI`. The driver prints them as bits, with the counts: points of the exterior, of the ball, and kernel calls
(52 a point).

**The origin's mean** (`mu_O`, the reader's, stake outcome 2 and P-Z9): the driver prints `A_p` for the ball's two
smallest radial nodes for every line, and `r_p`.

## 3. Options

`hand6_drive.mjs <lam> <N> <plants> <threads> [--nr nr --nc nc --np np] [--hscale 0.5] [--plant-onesided]
[--plant-hball] [--rules path] [--slice s]`. Without `--rules` the calls run on the CPU kernel (`kernel_h5.wasm`) on
`threads` workers (slabs and radial nodes dealt in order, the sums formed as section 2 states); with `--rules` on the
device server `gpu/hand6_points` (section 5), the host forming every sum. The line: `OK lam=.. N=.. plants=..
nr=.. nc=.. np=.. hscale=.. points_ext=.. points_ball=.. kcalls=.. E0_bits=.. .. E15_bits=.. A0_..` and no decimal value.

## 4. The driver's own functions (identical text in the twin)

- `sincos6(x)`: reduce by `n = round(x * (2 / pi))` (`Math.round` and Rust's `round` agree on these arguments, which
  never sit on a half), `y = (x - n * PIO2_HI) - n * PIO2_LO` with the two-part `pi / 2` of `l1_sincos`, then the
  degree-17 sine and degree-18 cosine Taylor polynomials in Horner form with the coefficients `1 / k!` as the nearest
  doubles, and the quadrant swap. Used only for the Gauss-Legendre initial guesses and the ball's `cos phi`, `sin phi`.
- `exp6(x)`: `n = round(x / ln 2)`, `y = (x - n * LN2_HI) - n * LN2_LO`, a degree-20 Taylor polynomial in Horner form,
  and `2^n` by exponent bits. `erfc6(x)`: for `x < 0` it is `2 - erfc6(-x)`; for `0 <= x < 6` the continued-fraction-free
  series `erf(x) = (2 / sqrt(pi)) exp(-x^2) sum_n 2^n x^(2n+1) / (1 * 3 * ... * (2n+1))` to 80 terms, `erfc = 1 - erf`,
  for `x < 2.5`, and the Laplace continued fraction to 60 terms for `x >= 2.5` (it underflows to `0` above about 27).
  Its accuracy against the referee's `erfc` is reported by the gate; it enters `psi` only, and the layout is defined by
  it.
- Gauss-Legendre: Newton on `P_n` by its three-term recurrence from `cos(pi (i + 0.75) / (n + 0.5))`, to a change below
  `1e-15` or 100 steps, weights `2 / ((1 - x^2) P_n'(x)^2)`.

## 5. The device server

`gpu/hand6_points.cu`: a server on a pipe (the protocol of `hand5_rules.cu`): on start `u32 field-plants, f64 lam`;
then batches of `n` modes (`f64 k0, k1, k2, h`); for each it returns the 52 real parts in `j` order and an error word.
One thread a call `(mode, j)`, one instance a thread (`hand5_native.cuh` under `H5_LAYOUT_REG2`). The host forms
every `T`, `L` and sum. Slices as `hand5_gdrive.mjs --slice`: the GPU lock and 75 C a slice.

## 6. Gate G-ZT (the stake's), and its plant

At `lam = 0.3`, `N = 32`, `nr = nc = 24`, `np = 48`: the driver on 1 and 4 CPU threads, the twin
(`engine/crates/holon-unify/examples/hand6_drive_ref.rs`, on `holon_kernel_ref::hand5::eval5`), and the driver on the
device server: every bit pattern and count equal; no value printed. Plant P-ZT: the driver at
`lam = 0.30000000000000004` against the twin at `0.3`: some bit differs.

Nothing in the stake changes.
