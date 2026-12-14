# Survey: light's price at zero momentum on the four-band carrier (the route HAND-6 stakes)

2026-12-13. Branch `hand1/hand6-stake` (from `hand1/h5-electron`). Reading, and light arithmetic in node: the continuum
cone's integrals; the certified HAND-5 point (`engine/kernel/kernel_h5.wasm`, digest `3cb5be4c`, the digest its pins
record) evaluated pointwise at `λ = 0` and `λ = 0.5` only; the four-band band structure (no integrand) at
`λ = 1` and at the ladder's strengths. No zone integral of any integrand was taken at any `λ`; no value of the
integrand at `λ = 1` or at a ladder strength was computed; nothing ran on the graphics card.

## The verdict

1. The route is exact at `λ = 1` with one term the brief left out: `D0 = (2 π)^-3 PV ∫ S d^3 k + C_O`, where `S(k)` is
   the coefficient of `q^2` of HAND-5's own integrand at fixed `k` (the speed combination, per block, per frame), `PV`
   the principal value on spheres about the origin, and `C_O = -1 / (40 π^2) = -0.00253303` the origin's constant (the
   continuum cone's `Z_E - Z_B` with the sphere on the filled state's momentum); without it `delta_gamma` is off by
   `0.00126651`, 63 times the bar; the logarithm is zero, forced by the 35 gapped cones and `origin_cancels`.
2. The origin's leading behaviour is the continuum cone's, `S = f / |k|^3` with
   `f = -1/4 + n_a^2 / 2 + (3/4) n_j^2 - (5/2) n_a^2 n_j^2` (zero mean on the sphere), the next term `|k|^2` smaller,
   and the integrand's limit at the scale `|k| ~ q` is the continuum cone's too: both read on the certified point at
   `λ = 0` and `0.5`; the longitudinal link gives the route an exact end-to-end check, its principal value must be
   `-1 / (30 π^2)`.
3. Off the origin the integrand is analytic, but its narrowest strip is `0.0687`, set by eight near-closings of gap
   `0.111` just off the corners (the mass's gradient moves them off the nodes, where HAND-5's `q* = 0.283` is read):
   a plain periodic grid needs `N = 288`, about `1.3e9` kernel calls for the read at `λ = 1` and `2.1e9` with its
   resolution check (`6e8` and `9e8` with balls at the corners), against `2.7e11` for HAND-5's light read.

## 1. What the read is, from the definitions

The record's objects (HAND-5 section 2, HAND-1 section 2): `E2[X, q] = (2 π)^-3 ∫ I_X(k; q) d^3 k`, with `I_X` the
certified point (`SPEC_HAND5.md` section 3.7, the filled state at `k`, the states at `k ± q` intermediate);
`Z_E^(a) = -E2[φ, q e_a] / (2 N_f q^2)`, `Z_B^(c) = +E2[A_a, q e_j] / (2 N_f q^2)`, `N_f = 3`; light along `j`,
polarisation `a`, `c` the third axis; `Delta = Z_E^(a) - Z_B^(c)`, `D0 = lim Delta`, `delta_gamma = D0 / 2`.

Three facts about the point at `q = 0` and near it.

- **The scalar's `q^0` part is zero at every `k`.** A uniform per-frame phase on both blocks, and none on `E`, makes
  `W -> e^{-3iφ} W`: the second-order shift of the filled phases is zero mode by mode (HAND-5's G-W9: `1.26e-14`
  over 200 modes at `λ = 1`, `CHECKS_MATRIX.txt`).
- **The link's `q^0` part is a total derivative.** At `q = 0` the link enters every hop as `k_a -> k_a - A`, every
  turn of `m` the same way (`turnOp_dress`), and `E` through `f(m(k - A))`; so `W(k; A) = W(k - A e_a)` to second
  order and the `q^0` integrand is `∂_a^2` of the filled phases, whose zone integral is zero (the phase `Φ` is
  continuous with `∂^2 Φ ~ 1 / |k|` at the origin, integrable). Light is massless at `q = 0` exactly when this holds:
  a contact vertex left out breaks it.
- **The pointwise integrand is not even in `q`, its zone integral is.** The filled-filled pair is assigned to `+q`
  only (`SPEC_HAND5.md` 3.7, step 2), so `I_X(k; q) - I_X(k; -q) = O(q)` at fixed `k`, and integrates to zero at every
  `q`. The route reads the even part.

Write `R(k, q) = [I_even(k; q) - I(k; 0)] / q^2` for the speed combination (per block: the scalar's part with `-1/6`,
the link's with `-1/6`). Then `Delta(q) = (2 π)^-3 ∫ R d^3 k` at every `q`. At fixed `k ≠ 0`, `R -> S(k)`, the
coefficient of `q^2`; near the origin the Taylor series in `q` has radius exactly `|k|` (the zeros of
`(k + z e)·(k + z e)` in `z`), elsewhere at least the strip of section 4.

Split the zone at `|k| = ρ` with `q << ρ << 1`. Outside, `R = S + O(q^2 / |k|^5)`. Inside, in the scaled variable
`u = k / q`, `q^3 R(qu, q) -> Φ(u)`, the continuum cone's integrand (section 2), with corrections `q^2 |u|^2` smaller.
Matching the two:

**`D0 = (2 π)^-3 PV ∫_zone S(k) d^3 k + C_O`**, `C_O = lim_{U -> ∞} (2 π)^-3 ∫_{|u| < U} Φ(u) d^3 u`,

`PV` taken on spheres about the origin in the filled state's `k`. The subleading terms leave
`Delta(q) = D0 + c q^2 ln (1/q) + D2 q^2 + ...`: no `|q|` term (the first correction at the origin is `|k|^2`, not
`|k|`), and a `q^2 ln q` term whose coefficient `c` is the mean of the corrections' `u^-3` tail at order `q^2`. So the brief's "second-order coefficient in
`q` of the speed combination" is right for the outer part; the inner region holds a constant the `q = 0` integrand
cannot hold, and the spherical principal value is itself part of the definition.

## 2. The origin in closed form

Near the origin the carrier is two continuum cones per frame, the thing `σ·k` and the mirror `-σ·k`, with the lower
band filled. The mass enters only through the mixing `u_x = cos ω sin m / sin Φ ~ (4λ/9) |k|`, and the polarisation
is even in `λ` mode by mode (`τ_z W(λ) τ_z = W(-λ)` with every vertex), so it enters at `(16 λ^2 / 81) |k|^2`. The
continuum's static second-order shift, per block and per frame, with the state at `k` filled (`n = k / |k|`):

- scalar, `q` along `a`: `Σ_± |<E, k±q | F, k>|^2 / (|k| + |k±q|)`, `|<E|F>|^2 = (1 - n·m) / 2`; its `q^2` term
  `(1 - n_a^2) / (4 |k|^3)`;
- link `A_a`, `q` along `j ⊥ a`, with its `q = 0` part subtracted: `-[Σ_± M / (|k| + |k±q|) - (1 - n_a^2) / |k|]`,
  `M = (1 - 2 n_a m_a + n·m) / 2`; its `q^2` term `-A2 / |k|^3`,
  `A2 = -(5/2) n_a^2 n_j^2 + (3/4) n_a^2 + (3/4) n_j^2 - 1/2`;
- longitudinal, `A_a` with `q` along `a`: its `q^2` term `(1 - n_a^2)(1 - 5 n_a^2) / (2 |k|^3)`.

The speed combination's leading term is `f / |k|^3`, **`f = -1/4 + n_a^2 / 2 + (3/4) n_j^2 - (5/2) n_a^2 n_j^2`**.
Its mean on the sphere is zero, which is `origin_cancels` (electric `+1`, magnetic `+1`: the scalar's mean `1/6` and
the link's `1/6` give `1 / (12 π^2)` each); the longitudinal term's mean is zero too. `f` itself is not zero: the
integral of `f / |k|^3` converges only on spheres.

**The constants, in bipolar coordinates** (`k1 = |k|`, `k2 = |k + q|`, `d^3 k = 2π k1 k2 dk1 dk2 / q`, the sphere
`k1 < Λ`): the scalar gives `Z_E = ln (2Λ/q) / (12 π^2)`; the transverse link `Z_B = ln (2Λ/q) / (12 π^2) + 1/(40 π^2)`
(its integrand reduces to `s/4 - (d^2 + q^2)/(4s) + s d^2/(4 q^2)` in `s = k1 + k2`, `d = k1 - k2`); the longitudinal
link `Z_long = 1/(30 π^2)` (integrand `(s/2)(1 - d^2/q^2)`). So **`C_O = -1/(40 π^2) = -0.00253303`** and
**`C_long = 1/(30 π^2) = 0.00337737`**. A direct three-dimensional integral of the continuum integrands over balls
`|u| < U` gives `Z_E - Z_B = -0.00253250, -0.00253290, -0.00253300, -0.00253302` at `U = 20, 40, 80, 160` (the gap
falls as `U^-2`) and `Z_long = 0.003377373` at every `U`.

**On the certified point**, pointwise, at `λ = 0` and `λ = 0.5` (the `q^2` coefficient by a Richardson pair of even
second differences at `h = r/40`, `r/80`; `a = 0`, `j = 1` for the pair, `a = 2` for the longitudinal; 12 to 24
directions):

| check | `r` or `q` | `λ = 0` | `λ = 0.5` |
|---|---|---|---|
| `max |r^3 (-I_φ,2 / 6) - (1 - n_a^2)/4|` | `0.04, 0.02, 0.01, 0.005` | `2.29e-3, 5.74e-4, 1.44e-4, 3.59e-5` | `2.32e-3, 5.81e-4, 1.45e-4, 3.64e-5` |
| `max |r^3 (I_A,2 / 6) + A2|` | the same | `1.98e-3, 4.97e-4, 1.24e-4, 3.10e-5` | `2.06e-3, 5.16e-4, 1.29e-4, 3.23e-5` |
| `max |r^3 S_long - (1 - n_a^2)(1 - 5 n_a^2)/2|` | `0.02, 0.01, 0.005` | `4.56e-4, 1.14e-4, 2.85e-5` | `4.58e-4, 1.14e-4, 2.86e-5` |
| inner limit, scalar: `max |-q (I_φ,even - I_φ,0)/6 - Φ_E(u)|` | `q = 2e-3, 1e-3, 5e-4` | `5.58e-6, 1.40e-6, 3.49e-7` | `5.64e-6, 1.41e-6, 3.53e-7` |
| inner limit, link: `max |q (I_A,even - I_A,0)/6 - Φ_B(u)|` | the same | `5.30e-6, 1.32e-6, 3.31e-7` | `5.44e-6, 1.36e-6, 3.40e-7` |
| inner limit, longitudinal | `q = 1e-3, 5e-4` | `1.40e-6, 3.51e-7` | `1.40e-6, 3.50e-7` |

(`Φ_E(u) = Σ_± (1 - û·(u ± e_a)^) / (2 (|u| + |u ± e_a|))`, `Φ_B(u) = -[Σ_± M(u, u ± e_j) / (|u| + |u ± e_j|) -
(1 - û_a^2) / |u|]`, at `|u| = 0.3, 0.8, 1.2, 3`.)

Each column falls by four for each halving: the carrier's first correction at the origin is `|k|^2`, the factor 6
(two blocks, three frames) and every sign are as written, and the inner limit `Φ` is the continuum cone's. The
contact vertex and the filled-filled pair drop out of `Φ`: they are bounded at the origin (degree 0), so they enter
`R` at the scale `|k| ~ q` at order `q`. `C_O` is therefore the carrier's own constant, the same at every `λ`.

**The constant belongs to the representation.** A Kubo form of the `q^2` coefficient, written with derivative
vertices at `q = 0`, differs from `S` mode by mode by total derivatives. A total derivative integrates to zero on the
torus when it is smooth; at the origin one is not: shifting the variable of the subtracted `q = 0` link term `F_0`
(`~ 1/|k|`) by `s q` adds `(s^2 q^2 / 2) ∂_i ∂_j F_0`, whose ball integral does not shrink with the ball (for
`F_0 = 1/|k|` it is `-(4π/3) δ_ij s^2 q^2`).
So the constant is derived for HAND-5's own integrand with the filled state at `k`, and the read uses exactly that.

## 3. The contact vertex at zero momentum

- Each factor's own second-order term (`X''`, `g''`, `f'(m) m_2`) is independent of `q`. It enters only the `q^0`
  integrand, where with the filled-filled pair it makes the scalar's shift zero and the link's a total derivative.
  The pair of first-order insertions with `k ± q` between them, the midpoint arguments `k_a ± q_a / 2`, and `E`'s pair
  term `f[m(k), m(k ± q), m(k)] m_1 m_1` carry the `q`-dependence; they are what `S` takes. The derivative vertex
  `f'(m) m_2` drops out of `S`.
- So `S` is not the `q = 0` integrand rewritten with derivative vertices: it is the second `q`-derivative of the
  finite-`q` integrand at fixed `k`. It can be had with no new integrand code: a Richardson pair of even second
  differences of the certified point, five calls per field and axis, step `h(k) = min(|k|_T / 64, 2^-10)`
  (`|k|_T` the distance to the origin on the torus). The remainder is `(h / ρ_q)^4 / 4`, at most `1.5e-8` relative near
  the origin (`ρ_q = |k|`) and `1.0e-8` at the near-closings (`ρ_q >= 0.0687`); rounding is `ε |k|^2 / h^2 = 1e-12`
  relative near the origin and about `2e-9` elsewhere. A step that is a fixed fraction of `|k|` leaves a remainder that is
  itself homogeneous of degree `-3`, and its mean on the sphere is not zero in general: its radial integral grows as
  `ln (R / r_min)`.
  At the fraction `1/64` that is below `1e-8` in `D0`; at `1/2` it is a percent of `f`.

## 4. What is smooth and what is not

**Gapped off the origin.** In each spin sector `W = cos ω (cos m - i sin m τ_x) ∓ i sin ω τ_z` (the referee's factored
form), `cos Φ = cos ω cos m`. A gap closes only where `|cos ω| = 1` and `|cos m| = 1`: at a node of the beat with
`m ∈ π Z`. At `λ = 1` the nodes' `dist (m, π Z)` are `0.2832` (corners), `0.4749` (`π e_a`), `0.6416` (`(2π/3) e_a`),
`0.9499` (`(π, π, 0)`), `1.1667` (`(π/3) e_a`), `1.4248` (`(π, π, π)`), `1.5223` and `1.5163` (the two orbits off the
axes): none near `0` or `π`.

**The filled projector has no singularity of its own.** `P_F = [1 - (cos ω sin m τ_x + (v·σ) τ_z) / sin Φ] / 2`: it
depends on `k` through `cos ω`, `v`, `m` (entire) and `1 / sin Φ`. So the integrand's complex singularities are the
zeros of `sin^2 Φ = 1 - cos^2 ω cos^2 m`, and the denominators `1 / (2 i sin Φ)` at `q = 0` share them.

**The gap's minima are off the nodes.** At the corners the mass has a gradient, `|∇m| = 4 √3 λ / 3 = 2.309` at
`λ = 1`, against the corner cone's speed of one cell a beat. A Dirac cone with a linearly varying mass has its smallest
gap at `M / sqrt(1 + g^2) = 0.2832 / 2.516 = 0.1125`, `0.103` along the gradient. The band structure gives the gap's
minima at `λ = 1`:

| gap | count | where | strip along axis lines |
|---|---|---|---|
| `0.11104` | 4 | `0.5197 π (±1, ±1, ±1)`, product negative, `m = 6.2403` | `0.0687` |
| `0.11178` | 4 | the same, product positive | `0.0689` |
| `0.34744` | 12 | beside `(2π/3) e_a`, e.g. `(-0.1475, -0.6665, 0.1475) π` | `0.1291` |
| `0.45680` | 12 | beside `π e_a` | `0.1616` |
| `0.69519` | 4 | `0.3008 π (±1, ±1, ±1)` | `0.3906` |
| `0.76239` | 6 | `(π, 0.1985 π, π)` and images | `0.4150` |
| `0.97525` | 6 | `(0, 0.2738 π, 0)` and images | `0.2618` |
| `1.19015` | 4 | `0.2583 π (±1, ±1, ±1)` | `0.4570` |
| `1.42478` | 1 | `(π, π, π)` | `1.3180` |

The strip is the imaginary part of the nearest zero of `sin^2 Φ` on a line parallel to an axis through the minimum
(Newton in complex `t` on the beat's own fifteen hops at complex momentum). At the eight near-closings it is `0.0687`:
that, not the nodes' `0.283`, sets the convergence of a periodic grid and the radius of the integrand's Taylor series in
`q` (the zone integral's own threshold sits near twice it, `0.137`).

**The origin.** Conical: `S = f / r^3 + O(1/r)`. The integral converges only as a principal value, and the remainder
after subtracting `f / r^3` is still not smooth (`h(n) / r`), so a subtraction alone leaves a plain grid converging as
`N^-2`. The origin needs its own ball, in spherical coordinates, with the angular rule first.

**The closings.** `m = λ G / 3` passes `π Z` at a node at

| `λ` | orbit | `m` | log weight at the closing (units of `1/(12 π^2)`) |
|---|---|---|---|
| `0.392699` (`π/8`) | `(π, π, π)` | `π` | `+2.6667` |
| `0.397241` | the orbit at `π - θ` | `π` | `+10.0388` |
| `0.523599` (`π/6`) | the eight corners | `π` | `0` (`corners_cancel`) |
| `0.589049` (`3π/16`) | `(π, π, 0)` | `π` | `-8.0001` |
| `0.785398` (`π/4`) | `(π, π, π)` | `2π` | `-2.6667` |
| `0.794481` | the orbit at `π - θ` | `2π` | `-10.0388` |
| `1.047198` (`π/3`) | the eight corners | `2π` | `0` |

At a closing `W` is the node's sign times `(-1)^n` (`mix (n π / 2)^2 = mix (n π) = (-1)^n`), so the orbit's weight in
`HAND1_AMEND1.md`'s table (`ConeCount.W`) returns with the sign `(-1)^n`: `+2.6667` at `π/8` from `(π, π, π)`'s
`-2.6667`, `+10.0388` at `0.397241` from the orbit's `-10.0388`, `-8.0001` at `3π/16` from `(π, π, 0)`'s `+8.0001`. The
two closings of the orbit at `π - θ` (`G = 23.725613`) are not in HAND-5's list. The gap at the closing node falls to
`3e-6` at `λ = 0.397241` and `2e-6` at `0.794481` in the band structure.

## 5. The grid, and the evaluation count

**Layout.** A smooth radial partition `ψ(|k|_T) = erfc ((|k|_T - 0.45) / 0.05) / 2` (entire; `1 - 2e-37` at the origin,
`2e-37` at `0.9`; its spectrum falls as `e^{-σ^2 ω^2 / 4}`, `e^{-52}` at `ω = 288`). The origin's ball `|k| < 0.9` in
spherical coordinates: a product rule in `cos θ` and `φ`, exact on `f`'s degree-4 polynomial, so the principal value is
realised on every sphere; radial Gauss-Legendre, where `r^2 ∫ dΩ S = O(r)` is smooth. The exterior `(1 - ψ) S` on a
periodic product grid shifted by half a cell, `N ≡ 0 (mod 4)`, which puts no point on any node (every node coordinate
is a multiple of `π/6` or irrational).

**Rate.** For a periodic function analytic in a strip of width `δ` the grid's error is about `2 P e^{-δN}` for each
of the three directions, `P` the integral of the narrow peaks. The eight corner regions carry about `0.05` each
(`(8/3) / (12 π^2)` times the logarithm of their scale over their gap), `P ≈ 0.4` with no cancellation counted. With
`δ = 0.0687`: `5e-7` at `N = 224`, `5.5e-8` at `256`, `6e-9` at `288`. The stake's rule takes the check grid `N'` at
`δ N' >= 17.5` and the read at `N = N' + 32`: `N' = 256`, `N = 288` at `λ = 1`.

**Count.** Each point of the read takes 52 kernel calls: the scalar on three axes and the link `A_a` on the three axes
of `q` (the six transverse pairs and the three longitudinal checks), four calls each, with each field's `q = 0` call
shared. At `λ = 1`:

| layout | points | kernel calls |
|---|---|---|
| plain grid, the read at `N = 288` | `2.39e7` | `1.24e9` |
| with its check at `N' = 256` | `4.07e7` | `2.1e9` |
| the origin's ball, its orders and three quarters of them | `6.3e5` | `3.3e7` |
| balls at the origin and the eight corners, exterior strip `0.1291`, `N = 192` (`N' = 160`) | `1.10e7` (`1.68e7` with the check) | `5.7e8` (`8.8e8`) |

The brief's estimate, `1e7` to `1e9`, holds for the layout with corner balls (`5.7e8`, `8.8e8` with its check); the
plain grid's read is `1.27e9` with its ball, a little above it, and `2.15e9` with its check. Against HAND-5's light read
at `λ = 1` (`2.7e11`; the spike forecast `0.9e12` to `1.5e12` before amendment 1's tolerance saving): 125 times fewer
with the plain grid and its check, 300 to 470 times fewer with corner balls. A fixed grid's count is exact before it runs; its error is
what the resolution gate measures. The certified point costs 32 to 41 microseconds a call on one CPU thread, 10 to 19
for the spike's bit-identical variant (`SPIKE_H5_LIGHT.md`), and the certified device layout takes 1.7 to 3.9 million
calls a second (branch `hand1/h5-light-gpu`): the read is minutes on the device and hours on four threads.

**The ladder's grids** (the strip at the smallest of the gap's minima, the same rule):

| `λ` | interval | smallest gap | strip | `N'`, `N` | points |
|---|---|---|---|---|---|
| `0.25` | `(0, π/8)` | `0.2886` | `0.0963` | 192, 224 | `1.83e7` |
| `0.46` | `(0.397241, π/6)` | `0.2551` | `0.1701` | 128, 160 | `6.2e6` |
| `0.556` | `(π/6, 3π/16)` | `0.1198` | `0.0961` | 192, 224 | `1.83e7` |
| `0.687` | `(3π/16, π/4)` | `0.4967` | `0.2272` | 96, 128 | `3.0e6` |
| `0.9` | `(0.794481, π/3)` | `0.3453` | `0.1719` | 128, 160 | `6.2e6` |
| `1` | `(0.794481, π/3)` | `0.1110` | `0.0687` | 256, 288 | `4.07e7` |

`9.3e7` exterior points and `3.8e6` in the six origin balls, `5.0e9` calls for light's whole ladder with its checks. Below `λ = 1/4` every cone's gap falls with
`λ` and a plain grid's `N` grows as `1/λ`: `1/16` and `1/64` stay HAND-5's finite-`q` reads.

## 6. What makes the route fail, and what does not

- **A closing.** At `m_n ∈ π Z` a cone is massless, the strip is zero and its logarithm returns. The route needs a
  strength off every closing; near one, `N` grows as the inverse distance. `λ = 1` is `0.047` below the corners' second
  closing at `π/3`, which is why its strip is the ladder's narrowest.
- **The wrong representation.** A `q^2` coefficient written in any other mode-by-mode form moves the origin's
  constant. The longitudinal link catches it: on the carrier `Z_long(0) = 0` exactly (a longitudinal static link is
  pure gauge up to the mixed hops, `O(q^4)` in `E2`; HAND-1 stage 1 read `|E2| / (3 q^2) = 2.1e-8` at `q = 0.05`), so
  the route's principal value of `S_long` must equal `-1/(30 π^2) = -0.00337737` on the same grid and ball.
- **A step too large, or a bump with a kink.** Section 3's step; HAND-1 amendment 2's `C^3` bump `ψ = 1 - u^4 (...)`
  leaves `(1 - ψ) S ~ r f(n)` at the origin and a grid error `O(N^-4)`.
- **None at `λ = 1`.** No node's `m` is near `0` or `π` (smallest distance `0.2832`); no singularity of second order
  other than the origin's, which is conditionally convergent and taken by the principal value and `C_O`; no missing
  vertex, since `S` is the certified point's own coefficient (HAND-5's G-W3 at `λ = 1`, `1.40e-15`).

## 7. The electron's side

It already takes this route. Route R reads `X = -[(2 π)^-3 PV ∫_F g d^3 l + 1/(24 π^2)]` (`LORENTZ3C_ROUTE_R.md`): a
principal value at the readout's limit, plus the origin's constant from the continuum, where "the local integrand is
a pure quadrupole and its angular average is zero" and the readout `(3, 1.8, 0.8)` makes the constant's logarithm zero.
HAND-5's electron at `λ = 1` runs Route R on the four-band line, with the constant unchanged because `m = O(|p|^2)` at
the origin. HAND-6 puts light on the same footing: a principal value at zero momentum and the origin's constant,
`-1/(40 π^2)` for light beside the electron's `1/(24 π^2)`.

## 8. For HAND-5's light read, each said once

- The four-band gap's minimum at `λ = 1` is `0.111`, off the corners; the integrand's Taylor series in `q` has radius
  `0.0687` there and the zone integral's threshold sits near `0.137`. G-W0 reads `q* = 0.2832` from the nodes
  (`CHECKS_MATRIX.txt`, against `8 q_max = 0.280`); the window's `q_max = 0.035` is `0.51` of `0.0687` and `0.26` of
  `0.137`.
- The origin's cone puts a `q^2 ln (1/q)` term in the form of `Delta(q)` (its first correction is `|k|^2`). HAND-1's
  basis carried `D2l q^2 ln q`; HAND-5's at `λ = 1`, `D0 + D2 q^2 + D4 q^4 + L ln (1/q)`, does not.
- The list of closings omits the orbit at `π - θ`: `λ = 0.397241` and `0.794481`.

## 9. Where one speed can sit

The closings' signs fix the shape of `delta_gamma(λ)` between them. As `λ -> 0` every cone's logarithm is cut at a mass
that falls with `λ`: `D0 ~ L ln (1/λ)`, `L = -1.845477`, so `delta_gamma -> -∞`. At a closing it goes as
`(w / (24 π^2)) ln (1 / |λ - λ_c|)` with the weight `w` of section 4's table. So `delta_gamma` runs from `-∞` to `+∞` on
`(0, π/8)`; from `+∞` at `0.397241` to `-∞` at `3π/16`, continuously through `π/6`; from `-∞` at `0.794481` to a finite
value at `π/3`, and `λ = 1` sits there; and to `-∞` at both ends of `(3π/16, π/4)`.

The electron's line holds the photon in its first band `F`, which reaches none of the closing orbits, so `delta_f(λ)`
is continuous on `(0, π/3]`. Then `d = delta_gamma - delta_f` **has a zero in `(0, π/8)` and one in
`(0.397241, 0.589049)`**: the carrier has strengths at which light and the electron share one one-loop speed, forced by
the closings. What the read decides is whether the walk's own strength, `λ = 1`, is one; the ladder of section 5
locates the zeros where it is not.

## What was computed for this survey, and where

All in node, outside the repository: the continuum expansions and ball integrals (sections 1, 2); the certified
point's pointwise checks at `λ = 0` and `0.5` (section 2's table); the band structure at `λ = 0.25, 0.46, 0.5, 0.556,
0.687, 0.9, 1` and at the two new closings, the gap's minima by a 60-point grid and descent, the strips by complex
Newton (section 4, 5); the closings by `λ = 3 n π / G_node` (section 4). The stake has the referee recompute every
number it uses (the gap's minima, the strips, the grid sizes, the closings and the constants) before any integral.
