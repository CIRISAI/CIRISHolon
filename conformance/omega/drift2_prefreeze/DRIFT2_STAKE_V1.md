# DRIFT-2 stake (draft V1): which local operation on the walk turns the speed-limit dial, and what does it cost?

DRAFT V1, 2026-12-04. Not reviewed, not frozen. Follows `DRIFT1_STAKE.md`, `DRIFT1_AMEND1.md`, `DRIFT1_RULING1.md`, `DRIFT1_RESULTS_PART1.md`. The author read the DRIFT-1 records, `drift.rs` and `drift1.rs` and ran nothing. Every number below is quoted from the records or is arithmetic shown in place. Arithmetic that uses a banked DRIFT-1 row is marked "(banked row)".

**Scope.** A model computation on the engine's walk. It says nothing about any sample of material. Nothing here is claimed makeable on a bench.

**How the stake is built.** Part A states theorems of the walk and proves them. Each is gated numerically before any read and none is predicted. Part B is the exact table, recorded whatever the branches say. Part C holds the numbered predictions, the ones the definitions do not decide.

## 0. The result of the paper work, in plain words

DRIFT-1 raised the speed limit on one axis to `1 + lambda`. The step that did it is a fractional hop whose weight falls as `1/|n|`. It reaches every cell of the row. Its signal front is not bounded by any cell count. The group velocity is bounded by `1 + lambda`. The front is not.

What locality forces, from the walk's own sub-steps:

1. A step of finite range has a front and a group-velocity limit equal to its range per frame (A1, A2). The undriven beat already spends its whole range: 3 cells per beat on each axis, one cell per frame. Any operation that adds no hop range leaves the front at exactly one cell per frame. This covers every on-site operation: a turn, a held background pattern, a field coupling, a position-dependent turn angle of any shape.
2. The exact rescale `omega(S_a k)` has no finite-range realisation of any range, with the walk's two spin components (A3). Its band function jumps at the zone edge for every non-integer `1 + lambda`. The jump is `-6 pi lambda sin(omega) v_a` to first order. A finite-range step has a continuous band function. The exact rescale on the walk's own lattice exists only for whole `lambda` (A8): the hops are doubled.
3. A local operation can reproduce the rescale near one momentum, to a stated order. The maximally flat local generator of range `R` gives `omega(k + lambda g_R(k_a) e_a)` exactly (A4), with `g_R'(k) = 1 - gamma_R sin^{2R}(k/2)`, `gamma_R = 4^R / binom(2R, R)` (A5). The gain is exact at `k = 0` to order `k^{2R}`. It falls to zero and then reverses sign toward the zone edge. At `k_a = 3 pi/4` and `R = 8` the along-axis rescale part is `-0.4346` of what DRIFT-1 gives.
4. A spatial wall conserves the quasi-energy and the transverse momentum and does not conserve `k_a`. The wall takes the momentum (A6). A region with a different hop length is not a unitary on one lattice (A9): the flux of a conditional shift through every plane is the same constant.
5. A region on a different cut of the beat has the same one-frame map, so the same front (A7).

What stays open is measured by Part C: the norm price of a truncated kernel, the tail of the nonlocal drive, the reflection at a spatial wall, the retrace, and the size of the gain that survives at the held patterns.

## 1. The question

Can a strictly local operation on the walk produce the rescale `omega(S_a k)`, exactly or to a stated order in `k`, and what does it cost? "Local" means finite range along each axis, in cells. The operations staked: on-site turns, nearest-neighbour hops, a held background pattern, a coupling to a field configuration, a position-dependent turn angle, a change of the cut of the beat in a region, a truncated fractional hop, a local generator. "Cost" means: added hop range, norm error, the interval of `k_a` where the rescale holds, the reflection at a wall, the momentum the wall takes.

## 2. Definitions

**The walk and the drive** are DRIFT-1's: `q_P(k)`, `omega`, `v = grad omega / 3` in cells per frame, light `= 1`, sub-step list `substeps(k)`, 15 sub-steps per beat, sub-step `s` on axis `a_s` with size `z_s` half-cells and angle `(z_s/2) k_{a_s}`. Per axis per beat the sizes are `1,1,1,1,2` (five sub-steps, total 3 cells). The drive on axis `a` of strength `lambda` adds after every sub-step on `a` a rotation about `a`. `lift` is the symmetric zone `(-pi, pi]`.

**The extra turn.** After the hop of sub-step `s` on axis `a`, the extra operator `X_s` acts on the axis-`a` spin components by the multiplier `diag(m(k_a), conj m(k_a))` in the `sigma_a` eigenbasis, with `beta_s = lambda z_s / 2` cells (so `beta = lambda/2` for `z = 1` and `beta = lambda` for `z = 2`; sums over a beat to `3 lambda`). The family:

- **N** (the DRIFT-1 control): `m = exp(-i beta lift(k_a))`. Real-space weights `w_n = sin(pi(beta - n))/(pi(beta - n))` on the row. Unitary, range of the whole row.
- **K_R** (truncated kernel, rectangular window): `m = t_R(k) = sum_{|n| <= R} w_n e^{-i n k}`. Strictly finite range `R` cells. Not unitary.
- **G_R^flat, G_R^rect, G_R^fej** (local generator): `m = exp(-i beta g(k))`, `g` a real odd trigonometric polynomial of degree `R`, `g(k) = sum_{n=1}^R c_n sin(n k)`. Unitary. The generator has range `R`. The operator `exp(...)` is the exact exponential (applied by a Taylor series to a term bound of `1e-20`). Coefficients:
  - flat: `c_n = 2 (-1)^{n+1} (R!)^2 / (n (R-n)! (R+n)!)`, so `g(k) = k + O(k^{2R+1})`.
  - rect: `c_n = 2 (-1)^{n+1}/n` (the sawtooth series cut at `R`).
  - fej: `c_n = 2 (-1)^{n+1} (1 - n/(R+1))/n` (Fejer window).
- **D_m** (integer hops): every hop on axis `a` is `m` times as long, `m = 2, 3` (`lambda = m - 1`). Strictly finite range, unitary.
- **O** (on-site family, hops unchanged): O1 a constant turn by `eps` radians about `a` after each sub-step on `a`; O2 a position-dependent on-site turn about `a`, angle `eps cos(2 pi x/32)` (`x` in cells), after each sub-step; O3 a held background, a fixed on-site rotation about `b != a`, angle `eps h(x)`, `h(x) = +1, -1` on alternate cells; O4 a field coupling, the on-site phase `exp(-i eps A(x))`, `A(x) = cos(2 pi x/32)`. `eps` in `{0.0125, 0.025, 0.05}`.
- **X** (cuts): the 128 cuts of the frame of WORLDS-CENSUS-1 (7-bit mask, `m = 5..12` sub-steps), the same cut in each frame.

**The line reduction.** The drive axis is the line axis `a`. A plane wave across the other two axes with half-cell momenta `(kh_b, kh_c)` turns each sub-step on `b` or `c` into an on-site rotation `rot(b, z kh_b)`. The walker along `a` is a 1-D chain of `2L` half-cells with a two-component state, the conditional hop in the `sigma_a` basis, the on-site rotations, and the extra operator. By Parseval the weight at `x_a` of a three-dimensional delta start, summed over the other axes, is the mean over all transverse half-cell momenta of the line runs. DRIFT-1's `Walker` is the referee (G-RED).

**Fronts.** The *hard front* after `N` frames is the largest `|x_a|` (cells, transverse sum) with weight above `0.0`. The *tail* `W(r)` is the weight at `|x_a| > r`. The *eps-front* is `min{r : W(r) < eps}`, read for `eps` in `{1e-6, 1e-9, 1e-12, 1e-24}`; the eps-front is the signal speed `r/N` at that threshold. The *bulk speed* is the centre speed of a packet. A bulk speed above one cell per frame does not need a front above it only if the bulk sits inside the cone; the stake reads both.

**Conventions inherited.** `lambda` in `{0.0125, 0.025, 0.05}`; the 108 held patterns on lattice 32 (16 cross-check) and their `m32`, `j_a = m32_a/4`, `k_a = pi j_a/4` (the stake's axis index is 1-based, confirmed by `PAIR` rows of the DRIFT-1 run); edge patterns, edge pairs and the G-A lists as DRIFT-1; the three packet patterns are DRIFT-1's selection (first non-edge of period 3, period 6, three-place class). A "pair" is (pattern, axis).

## 3. Part A: theorems

**A1 (hard cone).** Let a frame operator be a product of (i) spin-conditional shifts by `z` half-cells along one axis and (ii) operators block-diagonal in position (any on-site unitary, with any dependence on position; any scalar or spin coupling to a field configuration) and (iii) finite-range operators of range `r` cells along an axis. After `N` frames the support of any state started at one site has radius at most `N R_a` along axis `a`, where `R_a` is the sum over one frame of the shifts' `z/2` and the ranges `r` on `a`. For the undriven list `R_a = 1` cell. For every on-site operation `R_a` is unchanged, so the front is exactly one cell per frame, for any position dependence.
*Proof.* A block-diagonal operator maps the amplitude at a site to the same site and cannot enlarge a support. A shift by `z` half-cells moves a support by at most `z` half-cells along its axis. A range-`r` operator moves it by at most `r` cells. Radii add under products. The undriven frame has shifts `1,1,2,1,1` half-cells spread over three axes: 2 half-cells per axis. QED. Gate G-CONE.

**A2 (group velocity is bounded by range).** For a translation-invariant unitary whose symbol is a matrix trigonometric polynomial of degree `d` in `k_a` (range `d` cells), every band satisfies `|d omega/d k_a| <= d`. For a product of conditional shifts and on-site rotations the bound is the sum of the shifts' `z/2` (the product-rule proof of WORLDS-CENSUS-1 W5, and the Lipschitz argument of DRIFT-1 C3c).
*Proof.* Hellmann-Feynman: `d theta / dk = <psi| -i U^+ dU/dk |psi>`, so `|d theta/dk| <= ||dU/dk||`. Bernstein's inequality holds for trigonometric polynomials with values in a Banach space (the Riesz interpolation formula is linear): `||U'||_inf <= d ||U||_inf = d`. QED. Gate G-LIPS-R (random finite-range symbols, `10^6` points). Consequence: the beat spends its range. `d = 3` cells per beat on each axis, and `|v_a| <= 1` is attained on the axis wave.

**A3 (no exact finite-range rescale).** Let `W(k)` be any finite-range translation-invariant unitary on the walk's two spin components, with `W(k)` of determinant one. For `lambda != 0` let `Delta(lambda; k_b, k_c) = Re q_P((1+lambda) pi, k_b, k_c) - Re q_P(-(1+lambda) pi, k_b, k_c)`. If some `Delta != 0`, then no `W` has the band function `omega(S_a lift(k))` at every `k`. To first order `Delta = -6 pi lambda sin(omega) v_a`, evaluated on the edge plane `k_a = pi`. `Delta` is odd in `lambda` and vanishes for every whole `1 + lambda`.
*Proof.* `cos omega = (tr W)/2` is a trigonometric polynomial, so it is continuous on the circle. The band function of the lifted rescale has `cos omega = Re q_P(S_a lift k)`. At `k_a = +pi` the lift gives `+(1+lambda) pi`, and at `k_a = -pi` it gives `-(1+lambda) pi`: the two one-sided limits differ by `Delta`. By 2 pi-periodicity of `q_P`, `Re q_P(-(1+lambda) pi) = Re q_P((1-lambda) pi)`, so `Delta = u0(pi + x) - u0(pi - x)` with `x = pi lambda`, odd in `x`, equal to `2 x u0'(pi) + O(x^3)`, and `u0' = -sin(omega) d omega/dk_a = -3 sin(omega) v_a`. For `1 + lambda` a whole number `x` is a multiple of pi and `Delta = 0`. QED.
*Corollary A3a.* Any finite-range `W` misses `cos omega_lambda` by at least `max |Delta|/2` somewhere in every neighbourhood of the zone edge, for every range. DRIFT-1 saw this as the two lifts of an edge pattern giving different drives. The statement is for the two-component walk. A larger internal space (several sites per cell) lifts it, and is a different walk (A8).
Gate G-EDGE.

**A4 (reparametrisation).** Let `g` be real and odd and 2 pi-periodic. Add after every sub-step `s` on axis `a` the rotation `rot(a, lambda (z_s/2) g(k_a))`. Then the driven beat is `q_P(phi_lambda(k))` with `phi_lambda(k) = k + lambda g(k_a) e_a`, the band function is `omega(phi_lambda(k))`, and
`v_a(k) = phi'(k_a) v_a(phi(k))`, `v_b(k) = v_b(phi(k))` for `b != a`,
`c1_b = delta_{ab} g'(k_a) v_a + g(k_a) H_{ab}`, `H_{ab} = d_a d_b omega / 3`.
The DRIFT-1 drive is `g(k) = k`. On the axis wave `k = (k_a, 0, 0)` every sub-step is a rotation about `a`, and `v_a = 1 + lambda g'(k_a)` exactly while `3 |k_a + lambda g| < pi`.
*Proof.* The extra rotation sits right after sub-step `s` with nothing between. Two rotations about one axis add their angles, so the angle of `s` becomes `(z_s/2)(k_a + lambda g(k_a))`. Every sub-step on `a` has the same replacement. The chain rule gives `v`. Differentiating in `lambda` at fixed `k` gives `c1`. For the axis wave `omega = 3 |k_a + lambda g|` below the wrap. QED. Gates G-REP, G-AX, G-C1.

**A5 (the three windows).** The derivative of `g` is, exactly,
- flat: `g_R'(k) = 1 - gamma_R sin^{2R}(k/2)`, `gamma_R = 4^R/binom(2R,R)`: `2, 8/3, 3.657143, 5.0920` for `R = 1, 2, 4, 8`;
- rect: `g_R'(k) = 1 - (-1)^R cos((R + 1/2) k)/cos(k/2)`;
- fej: `g_R'(k) = 1 - sin^2((R+1)(k+pi)/2) / ((R+1) cos^2(k/2))`.
*Proof.* Rect: `g' = 2 sum_{n=1}^R (-1)^{n+1} cos(nk) = 1 - D_R(k + pi)`, with the Dirichlet kernel `D_R(x) = sin((R+1/2)x)/sin(x/2)`, and `D_R(k+pi) = (-1)^R cos((R+1/2)k)/cos(k/2)`. Fej: the same with the Fejer kernel `F_R(x) = sin^2((R+1)x/2)/((R+1) sin^2(x/2))`. Flat: `g_R` is the unique odd degree-`R` polynomial with `g = k + O(k^{2R+1})`, so `1 - g'` is a polynomial of degree `R` in `s^2 = sin^2(k/2)` with a zero of order `R` at `s = 0`: `1 - g' = gamma s^{2R}`. Periodicity forces `g(pi) = 0`, so `int_0^pi (1 - gamma sin^{2R}(k/2)) dk = 0`, and `int_0^pi sin^{2R}(k/2) dk = pi binom(2R,R)/4^R`, which gives `gamma_R`. QED. Gate G-GP.
*Corollary A5a (zero sum).* `int_{-pi}^{pi} g' dk = 0` for every periodic `g`. A local periodic generator cannot raise `v_a` at every momentum. What it gains where `g' > 0` it loses where `g' < 0`. The nonlocal drive escapes only through the edge jump of A3.

**A6 (the spatial wall, exact bookkeeping).** Let the drive of A4 act on a slab normal to `a`, with the wall translation-invariant across the other two axes. The walk is periodic in time (one beat), so the quasi-energy is conserved across the wall, and `k_b, k_c` are conserved. A wave of momentum `k_a` outside, in a band, passes into the slab with `k_a'` the solution of `phi(k_a') = k_a` on the same branch (to first order `k_a' = k_a - lambda g(k_a)`; for the nonlocal drive `k_a' = k_a/(1 + lambda)` exactly). The wall takes the momentum `k_a - k_a'` per unit transmitted weight. The velocity in the slab is `v_a^in = phi'(k_a') v_a(k_a)` and `v_b^in = v_b(k_a)`: the along-axis speed of the same pattern is multiplied by `phi'(k_a')`, which is `1 + lambda` for the nonlocal drive, with no dispersion term. The reflected wave is the solution of `omega(k_a'', k_b, k_c) = omega(k_a, k_b, k_c)` with `v_a < 0` outside.
*Proof.* Floquet-Bloch matching at a time-periodic, transversely invariant wall. Inside the slab the band function is `omega(phi(k_a'), k_b, k_c)` (A4). Equality with the outside band at the same quasi-energy and transverse momentum is `phi(k_a') = k_a`. The velocity is the chain rule. QED. The amplitudes (the reflection) are not decided by A6: they are Part C. The time wall of DRIFT-1 is the dual: `k_a` conserved, quasi-energy changed. Gate G-A6 (mode level).

**A7 (cuts).** A cut regroups the product of the frame. The one-frame map, `omega`, `v` and the hard cone are those of P (WORLDS-CENSUS-1 K1, W5; `1.6e-15` in Part 1). A region run on a different cut, or at a different offset, carries the same front. The cut changes the price `X_0`, not the front. Gate G-CUT.

**A8 (whole lambda is exact; lattice quantisation).** The extra turn after a sub-step of size `z` half-cells is a hop of `lambda z` half-cells. It is a finite-range whole hop iff `lambda z` is a whole number for `z = 1` and `z = 2`, that is `lambda` a whole number. Then `omega_lambda(k) = omega(S_a k)` for all `k` (the lift is irrelevant: `e^{-i 2 pi z m sigma} = 1`), and the hard front is `1 + lambda` cells per frame. For `lambda` not whole the hop is not a whole number of half-cells. A lattice with `q` sites per half-cell makes `lambda z q` whole for `lambda = j/q`, at the price of `q` times as many sites per cell: more bands, and the two-component hypothesis of A3 fails. Gate G-DBL.

**A9 (flux).** A spin-conditional shift is a bijection `pi` of the sites, `y -> y + s z(y)`. Its flux through the cut `x | x+1`, `F(x) = #{y <= x : pi(y) > x} - #{y > x : pi(y) <= x}`, is the same for every `x`. So a unitary conditional shift cannot carry amplitude faster in one region than in another. A region of longer hops on the same lattice is not a unitary.
*Proof.* Moving the cut one site right changes `F` by `[pi(x+1) > x+1] + [pi(x+1) <= x] - [pi^{-1}(x+1) <= x] - [pi^{-1}(x+1) > x+1]` = `(1 - [pi(x+1) = x+1]) - (1 - [pi^{-1}(x+1) = x+1])` = 0, since `pi(x+1) = x+1` iff `pi^{-1}(x+1) = x+1`. QED. Corollary: a region with `m` frames per outside frame, or with doubled hops, is ill-defined on one lattice. Its front would be `m` cells per outside frame, and the wall would need a change of site density. The only strictly local, unitary, spatially uniform ways to move the front are whole `lambda` everywhere (A8). Gate G-FLUX.

What A1 to A9 decide: no on-site operation moves the front (A1). No finite-range operation is the exact rescale (A3). A local generator is the rescale near `k_a = 0` and reverses toward the edge (A4, A5). A wall pays the momentum (A6). A cut does not move the front (A7). Whole `lambda` is exact and uniform (A8). A faster region on one lattice is not a unitary (A9).

## 4. Part B: the exact table

Recorded whatever the branches say (EX-T2). Mode level, lattice 32 and 16.

- **B1 edge table.** `Delta(lambda; k_b, k_c)` on the edge plane for `lambda` in the ladder, `+-`, and `lambda = 0.5, 1, 2`; the 12 edge pairs listed; the largest `|Delta|` and its mode; the ratio to `-6 pi lambda sin(omega) v_a`.
- **B2 axis ladder.** On `k = (k_a, 0, 0)`, `k_a = pi j/4`, `j = 1..4`: `v_a - 1` per unit `lambda` = `g_R'(k_a)` for N (`1`), flat, rect, fej at `R = 1, 2, 4, 8`. Check values from A5: flat, `j = 1, 2, 3, 4`: `R=1`: `0.7071, 0.0000, -0.7071, -1.0000`; `R=2`: `0.9428, 0.3333, -0.9428, -1.6667`; `R=4`: `0.9983, 0.7714, -0.9412, -2.6571`; `R=8`: `1.0000, 0.9801, -0.4346, -4.0920`. Rect at `k_a = 0.3`: `1.911, 0.260, 0.779, 1.839` for `R = 1, 2, 4, 8`. Flat at `k_a = 0.3`: `0.9553, 0.9987, 1.0000, 1.0000`.
- **B3 held-pattern response.** `c1^G_b = delta_{ab} g' v_a + g H_ab` for the 300 non-edge pairs, each `G`, with the rescale part `g' v_a`, the dispersion part `g H_aa`, and the ratio of `c1_a` to DRIFT-1's `c1_a`. Check values (banked row, m32 = [4, 8, 20], axis 2, `k_a = pi/2`, `v_a = -0.288675`, `H_aa = -0.377875/(pi/2) = -0.240558`; DRIFT-1 `c1_a = -0.666550`): flat `R = 1`: `-0.2406` (0.361 of DRIFT-1); `R = 2`: `-0.4170` (0.626); `R = 4`: `-0.5893` (0.884); `R = 8`: `-0.6603` (0.991). Second banked row (m32 = [4, 8, 28], axis 1, `k_a = pi/4`, `v_a = +0.192450`, `H_aa = -0.128304`): flat `R = 2`: `0.1814 - 0.0996 = 0.0819` against DRIFT-1 `0.0917` (0.893).
- **B4 K_R at first order and second.** `t_R = 1 - i beta g_R^rect + O(beta^2)`, so K_R equals G_R^rect to first order in `lambda`. `|t_R|^2 - 1 = beta^2 eta_R(k) + O(beta^3)`, `eta_R(k) = g_R^rect(k)^2 - pi^2/3 - 4 sum_{n=1}^R (-1)^n cos(nk)/n^2`; the full series (`R -> infinity`) gives `eta = 0`. The zone mean is `eta_bar_R = 2 sum_{n=1}^R 1/n^2 - pi^2/3`: `-1.2899, -0.7899, -0.4426, -0.2350` for `R = 1, 2, 4, 8`. The hard front per beat is `3 + 5R` cells: `8, 13, 23, 43`; per frame `2.667, 4.333, 7.667, 14.333`; after `N = 63` frames `168, 273, 483, 903` cells.
- **B5 O family.** `c1` and the along-axis change of `|v|` per unit `eps` for the 300 pairs (finite-difference path, DRIFT-1's `v_fd_driven` form); `max |v_b|` over the 32-lattice (bar `1 + 1e-6`).
- **B6 D_m.** `lambda = 1, 2`: `v` and `omega` of the doubled and tripled hop against `q_P(S_a k)`, the hard front.
- **B7 cuts.** For each of the 128 cuts: `max |U_cut - U_P|` over 1000 `k`, `max |v_a|` over the 32-lattice, `X_0` is not computed.

## 5. Instrument

Rust only, in `engine/crates/holon-closure`. Library `src/drift2.rs` (added to `lib.rs`), example `examples/drift2.rs`, subcommands `gates`, `modes`, `line`, `front`, `wall`, `plants`. No Python. No existing function's output changes.

**Reused unchanged from `drift.rs`:** `Fault`, the complex and 2x2 helpers, `fft`, `twiddles`, `rot_mat`, `omega_jets`, `c1c2`, `v_driven`, `beat_driven`, `v_fd_driven`, `r_k` (the time-wall reference for P3), `build`, `patterns_of`, `packet_support`, `packet_spinors`, `Walker` (the three-dimensional referee), `pearson`, `median`.

**New in `drift2.rs`.**
- `flat_coeffs(R)`, `rect_coeffs(R)`, `fej_coeffs(R)`, `g_of(kind, R, k)`, `gp_of(kind, R, k)`, `gamma_r(R)`.
- `beat_ext(k, a, lam, kind, R)`: the literal construction, one extra quaternion factor after each sub-step on `a` (the check path of A4; does not use `phi`).
- `c1_gen(k, a, kind, R)` (A4), `edge_delta(k_b, k_c, a, lam)` (A3), `eta_r(R, k)`, `eta_bar(R)`.
- `kernel_taps(beta, R)` and `t_symbol`: the sinc weights cut at `R`.
- `cut_list(mask)` and `u_of_list(list, k)` (WORLDS-CENSUS-1's list-general constructors are not on this branch; this is a small local copy of the sub-step splitting).
- `LineWalker { n, kb, kc, state }`: the half-cell chain, the hop by index roll in the `sigma_a` basis, the transverse on-site rotations, and the extra operators: `extra_n` (transform along the line), `extra_k` (real-space stencil of `2R+1` cells; touches only the stencil, so the zero beyond the cone is exact), `extra_g` (Taylor series of `exp(-i beta g)` to a term bound `1e-20`), `extra_o(kind)`, `slab(x0, x1, width_ramp)` (the extra operator multiplied by the mask `chi(x)`; for the nonlocal drive on a slab, the confined generator `P K P`: the block of the band-limited derivative on the slab, exponentiated by a Hermitian eigen-decomposition, unitary, identity outside the slab).
- `front_run(op, lam, n_frames)`: the transverse-averaged delta start, `W(r)`, the hard front, the eps-fronts.
- `wall_run(op, lam, pattern, axis, ramp)`: the packet of DRIFT-1's construction on the line, centre, rms width, momentum weights of windowed regions, the weights left of the wall (reflected), inside, and right of the slab (transmitted).
- `flux_check(perm)`, `edge_plane_scan`.

**Sizes and memory.** A line is `2L` half-cells, two complex components: `2048` cells (`4096` half-cells) is 131 kB. The front runs take `N = 63` frames, the transverse half-cell grid `64 x 64 = 4096` lines on lattice 32 (`32 x 32` on the 16 cross-check), `L = 2048` cells (the widest hard front, K_8 at 903, needs radius 903 inside 1024). The wall runs take `L = 2048`, packet start at `x = 600`, slab `[800, 1440]`. The three-dimensional referee runs at `64^3` half-cells, 8.4 MB. The largest state in this stake is under 0.1 GB; the 5 GB limit on one `f64` state is met by four orders. The machine's 8 GB is not the constraint. The constraint is threads: runs go under the scheduler command of the brief.

## 6. Reads

**Mode arm (cheap first run, no packet, no line):** gates `modes`, Part B1 to B7. Read first. Its branches: lines X, Z-G, CUT.

**Line arm:** free-space delta fronts and norms (lines FRONT, N, T), then the wall arm: packets and slabs (lines W, R, M, RT, L). The wall arm needs the line gates green.

**Fronts (line `front`).** Candidates N, K_R (`R = 1,2,4,8`), G_R^flat (`R = 2,4,8`), D_2, O1 to O4, and the undriven walk. `N = 63` frames, delta start, spin averaged over both spin starts. Reads: hard front; `W(r)` at `r = 400`; the eps-fronts; norm after 3 frames; the bulk speed of the reference pattern `k = (0.3, 0, 0)`.

**Wall (line `wall`).** The three packet patterns, axes 1 to 3 (line axis = drive axis), candidates N (slab by the confined generator), G_4^flat, G_8^flat, sharp wall (`w = 0`) and ramps `w = 8, 16` cells, `lambda` in the ladder. Packet: Gaussian in `k_a` of width `sigma_k = 2 pi/256 = 0.0245`, `u_+` of the undriven beat, outside the slab. Reads at the time `T` printed from the mode-level speeds (packet centre 200 cells inside the slab): reflected weight `R_x`, inside weight, the mean `k_a` of the inside weight (a taper window of 8 `sigma_x` removes edge broadening), the centre speed inside over 200 cells, the reflected packet's `k_a` and speed, the impulse `I = T (k_in - k_out) + R_x (k_refl - k_out)` per incident weight, and the weight bookkeeping `R_x + T + (outside) = 1`.

## 7. Gates (any red: branch B0, nothing is read)

- **G-A, G-X.** DRIFT-1's held-set gates (counts, edge lists), lattice 32 and 16.
- **G-RED.** The line walker equals `Walker` on a plane-wave state, `64^3`, 3 beats, drive N, K_4, G_4^flat, O2: weights agree to `1e-12`. Derivation: 45 sub-steps, each a transform pair at `1e-15` per amplitude, linear sum `9e-14`, weight `2e-13`; bar five times that. Convicts plants 9, 10.
- **G-REP.** `beat_ext` equals `q_P(phi(k))` per component to `1e-15`, 108 patterns, 3 axes, `lambda` in `+-` ladder, every `(kind, R)` (20 factors, `20 x 1.1e-16 x 4`). Convicts plants 3, 4.
- **G-GP.** The closed forms of A5 equal the coefficient sums `sum n c_n cos(nk)` at 4096 momenta to `1e-13` (sum of 8 terms of size up to 4: `3.5e-15` linear; bar 28 times). `g(0) = g(pi) = 0` and `int_0^pi g' = 0` to `1e-13`. `g_R^flat(k) - k = O(k^{2R+1})`: the Taylor coefficients of orders 1 to `2R` match to `1e-12`. Convicts plants 1, 2.
- **G-AX.** On the axis wave, the finite-difference `v_a` (step `1e-6`, DRIFT-1's `group_velocity` path) of `beat_ext` equals `1 + lambda g'(k_a)` for `k_a` in `{0.3, pi/4, pi/2, 3pi/4}`, all `(kind, R)`, to `1e-9` (rounding `5e-11`, truncation `1e-12`). The same at `lambda = 1` for D_2.
- **G-C1.** `c1_gen` equals the Richardson finite difference of `v` of `beat_ext` at `h = 0.003125` (DRIFT-1 ruling 1) with bars `5e-5` for `c1` and `1e-4` for `c2`: DRIFT-1's `1e-5` and `2e-5` times the coefficient growth `max(1, max |g|/pi, max |g'|) <= 4.1`, rounded up. 300 non-edge rows per `(kind, R)`.
- **G-EDGE.** `Delta` odd in `lambda` to `1e-14`; `Delta(1) = Delta(2) = 0` to `1e-14`; `Delta(0.5)` above `1e-3` at some edge mode; at `lambda = 0.0125` the ratio to the first-order law is in `[0.99, 1.01]` on edge modes with `|sin(omega) v_a| > 0.1` (next term `(pi lambda)^2 |u0'''/u0'|/6 = 2.6e-4 |u0'''/u0'|`, and `|u0'''/u0'| <= 38`). Convicts plant 19.
- **G-DBL.** D_2, D_3 on the line equal `q_P(S_a k)` for all modes of the 32-lattice to `1e-12`; the hard front is `(1 + lambda) N` exactly.
- **G-CONE.** Delta start, `N = 63`: for K_R, D_m and every O candidate the weight beyond `N R_a` (A1) is exactly `0.0`; at `N = 3` the weight at radius `3 R_a` is above `1e-12`. Convicts plants 5, 16.
- **G-LIPS-R.** Random finite-range symbols (hop circuits of range 1 to 4): `|d omega/dk| <= d (1 + 1e-12)` on `10^6` points (A2).
- **G-UNI.** Norm after 3 frames: `1 +- 1e-12` for G, O, D, slab-N (Taylor series rounding `1e-16 x 20 terms x 15 sub-steps`); for K_R, the product `prod |t|^2` of the exact per-mode factors to `1e-12`. Convicts plants 7, 8, 12.
- **G-RK.** K_R at `R = 1024` on the 2048-cell row equals N to `1e-12` in the weights. Convicts plant 6.
- **G-ETA.** `(|t_R|^2 - 1)/beta^2` at `beta = 1e-4` equals `eta_R(k)` to `1e-3` (next term `O(beta) x 10`). `eta_bar_R` equals the numerical zone mean to `1e-12`.
- **G-DENSE.** On a 16-cell line: the slab operator of N is unitary to `1e-13`, the identity outside the slab bit for bit, the block equals its Taylor-series exponential to `1e-13`; the line's one-frame matrix equals an independent dense build (Kronecker) to `1e-12`. Convicts plant 8.
- **G-FLUX.** A9: for `10^4` random bijections of a finite window with bounded displacement, `F(x)` is constant to exactly 0; a position-dependent hop `z(y) = 1` outside and `2` inside a slab, applied naively, is not injective and the norm changes at the wall by more than `1e-3`. Convicts plant 12.
- **G-CUT.** For each of the 128 cuts `max |U_cut - U_P| < 1e-13` (WORLDS-CENSUS-1 K1) and `max |v_a| <= 1 + 1e-6`. Convicts plant 18.
- **G-K-LINE.** With the slab equal to the whole row the momentum weights are unchanged to `1e-11` after 64 beats (DRIFT-1's G-K bar). Convicts plant 11.
- **G-WALL0.** At `lambda = 0` the wall run equals the free run bit for bit.
- **G-PKT0-LINE.** Free packet, no drive: the centre moves `+3 N_c sum w v` to `5e-6` cells (weight outside the box `1e-9` times `L = 2048`, plus rounding `1e-12`). Convicts plants 13.
- **G-WRAP-LINE.** The packet's weight within one cell of the box seam is below `1e-9` at every read; the box is `L = 2048`. Convicts plant 14.
- **G-EPS.** The eps-front function on a synthetic profile of known weights returns the known radius. Convicts plant 20.
- **G-A6.** Mode level: for every non-edge pair and each `(kind, R)`, the solution `k_a'` of `phi(k_a') = k_a` has `omega(phi(k_a'), k_b, k_c) = omega(k)` to `1e-12`, and `v_a^in = phi'(k_a') v_a(k)` equals the finite-difference velocity of the slab band to `1e-9`.
- **G-O1.** O1 on the axis wave: `v_a = 1` to `1e-9` (a constant turn about `a` is a momentum shift); `max |v_b| <= 1 + 1e-6` over the 32-lattice for O1 to O4's mode-level members. Convicts plant 17.

## 8. Plants

| plant | fault | check that convicts it | why |
|---|---|---|---|
| 1 | flat coefficients with the alternating sign `(-1)^{n+1}` dropped | G-GP | the Taylor orders 1 to `2R` fail by `O(1)` |
| 2 | `gamma_R = 2^R/binom(2R,R)` | G-GP | `g'` at `k = pi` fails by `O(1)`, `int g' != 0` |
| 3 | the extra rotation put on axis `a + 1` | G-REP | the beat differs from `q_P(phi)` by `O(lambda)` against `1e-15` |
| 4 | the extra rotation only after the `z = 2` sub-step | G-REP | `O(lambda)` against `1e-15` |
| 5 | stencil taps indexed in half-cells (range halves) | G-CONE | the radius is `N R_a/2` short, and the extreme-tap check fails at `N = 3` |
| 6 | K_R built with the same sign for both spins | G-RK | the line is not a rotation about `sigma_a`; differs from N at `O(1)` |
| 7 | the Taylor series of `exp(-i beta g)` cut at 2 terms | G-UNI | norm error `(2 beta ||g||)^3/6` per application, `1e-4` at `lambda = 0.05`, against `1e-12` |
| 8 | the slab block `P K` taken without projecting `K` Hermitian | G-DENSE | `U^+ U != I` by `O(beta)` |
| 9 | transverse rotation uses `kb` instead of `kb/2` | G-RED | the line differs from `Walker` at `O(1)` |
| 10 | transverse grid of 32 half-cell momenta on lattice 32 | G-RED | the averaged marginal differs from the three-dimensional delta start |
| 11 | slab mask off by one site at the periodic seam | G-K-LINE | `|psi(k)|^2` changes at first order |
| 12 | doubled hop inside a slab applied as a naive shift | G-FLUX | the map is not injective; the norm changes at the wall |
| 13 | packet from `u_-` | G-PKT0-LINE | the centre moves `-3 N_c v` |
| 14 | box of 256 cells | G-WRAP-LINE | the weight at the seam is above `1e-9` |
| 15 | D_2 built with hops doubled and the angle not | G-DBL | the beat differs from `q_P(S_a k)` at `O(1)` |
| 16 | O2 built as a position-dependent hop length | G-CONE | the hard front exceeds `N` |
| 17 | O1 about `b` instead of `a` | G-O1 | the axis wave's `v_a` falls below 1 |
| 18 | a cut that drops one sub-step | G-CUT | `U_cut` differs from `U_P` at `O(1)` |
| 19 | `Delta` computed with the same lift at both edges | G-EDGE | `Delta` is zero at `lambda = 0.5` |
| 20 | the eps-front applied to the amplitude, not the weight | G-EPS | the synthetic radius is the square-root radius |

## 9. Predictions and branches (Part C, stated blind)

Thresholds come from the arithmetic shown. None was computed on a run.

| | prediction |
|---|---|
| P1 | The zone-mean weight of a delta start after 3 frames under K_R on axis `a`, `lambda = 0.05`, is `1 + 2 lambda^2 eta_bar_R` to 5 %: `R = 1`: `1 - 6.45e-3`; `R = 2`: `1 - 3.95e-3`; `R = 4`: `1 - 2.21e-3`; `R = 8`: `1 - 1.18e-3`. Windows (5 % of the deficit): `[6.13e-3, 6.78e-3]`, `[3.75e-3, 4.15e-3]`, `[2.10e-3, 2.32e-3]`, `[1.12e-3, 1.23e-3]`. Arithmetic: each extra turn multiplies the weight of a mode by `|t|^2 = 1 + beta^2 eta(k)`; a beat has four turns of `beta = lambda/2` and one of `beta = lambda`, so the sum of `beta^2` is `2 lambda^2`. The deficit scales as `lambda^2`: at `0.025` a quarter, at `0.0125` a sixteenth. K_R loses weight on average at every R in the ladder. |
| P2 | N has no cone. The weight at `|x_a| > 400` cells after `N = 63` frames, `lambda = 0.05`, is in `[1e-6, 1e-3]`; at `lambda = 0.0125` in `[6e-8, 6e-5]`; the ratio of the two is in `[14, 18]`. Arithmetic: one extra turn on a delta leaves weight `2 sin^2(pi beta)/(pi^2 m)` beyond `m` cells on both sides; between 400 and 1024 cells that is `1.2475e-3 (1/400 - 1/1024) = 1.9e-6` at `beta = 0.025`, multiplied by between 1 and 105 turns in 63 frames; the ratio of the two strengths is `sin^2(pi 0.025)/sin^2(pi 0.00625) = 15.96`. |
| P3 | The reflection at a sharp spatial wall is of the order of the time wall's. `R_x / R_t` is in `[0.25, 4]` for the three packet patterns, three axes, N, `lambda = 0.05`, where `R_t` is DRIFT-1's `R_k(eps)` at the same pattern and axis. Arithmetic: both are the overlap `|k_a <u_-|d_a u_+>|^2 lambda^2` (DRIFT-1 amendment 1); the flux at the same `k` of the reflected wave in the space problem equals the weight in the other band in the time problem, because the reflected group speed has the same magnitude to first order. DRIFT-1's largest `R_t` is `1.77e-2` at `lambda = 0.05`. |
| P4 | A wall ramp of 8 cells removes the reflection: `R_x(w = 8) <= 0.1 R_x(w = 0)` for every pattern and axis, N and G_8^flat, `lambda = 0.05`. Arithmetic: DRIFT-1's time ramp of 3 beats removes it for all 300 pairs; a pattern at speed `v` crosses `3 v` cells per beat, so 3 beats is `9 v <= 5.6` cells for `v <= 0.623`; 8 cells is above it. |
| P5 | The reflection does not retrace. For at least half of the (pattern, axis) runs `| |v_refl|/|v_inc| - 1 | > 1e-3`. Arithmetic: the reflected wave is at the same quasi-energy, not the same `k_a`. It retraces iff `omega` is even in `k_a` at fixed `k_b, k_c`. The beat is not a palindrome of its frames (DRIFT-1 T6), and `omega(-k) != omega(k)` is the banked finding. The time wall retraced to `2.1e-8` because it conserves `k`. |
| P6 | The local generator keeps the rescale at low `|k_a|`. For G_8^flat on the non-edge pairs with `|j_a| <= 2`, `max |c1^G - c1^N| <= 0.03` cells per frame per unit `lambda`. Arithmetic: `|g' - 1| <= 0.0199` and `|v_a| <= 0.623` give `0.0124`; `|g - k| <= 0.0025` times `|H_ab|` adds `0.0013` for `|H_ab| <= 0.5` (the banked `|H_aa|` is `0.24` and `0.13`); `0.0137` doubled. |
| P7 | The wall takes the momentum the mode rule gives. For N, `lambda` in the ladder, the mean `k_a` of the weight inside the slab is `k_a/(1 + lambda)` to `5e-4`: at `lambda = 0.05` and `k_a = pi/2` the shift is `-0.0748`, at `lambda = 0.0125` it is `-0.0194`. The centre speed inside is `(1 + lambda)` times the speed outside to `1e-3` relative. For G_8^flat the same with `phi`. The impulse `I` equals the weights' bookkeeping to `1e-3`. Arithmetic: A6; the bar is the packet-width bias `sigma_k^2 = 6e-4` times the variation of the transmission with `k` (below 0.02). |
| P8 | The nonlocal drive's speed-up at the three packet patterns is carried by the shift, not the dispersion: at fixed quasi-energy the slab speed gain along `a` is `v_a` per unit `lambda` (A6), against DRIFT-1's `v_a + k_a H_aa` at fixed `k`. The ratio (fixed energy)/(fixed momentum) of the along-axis gain is `v_a/(v_a + k_a H_aa)`; banked rows give `0.433` (m32 = [4, 8, 20], axis 2) and `2.10` (m32 = [4, 8, 28], axis 1). Read at the packet patterns' own rows. Branch: ENERGY-FIXED-AS-A6. |
| P9 | The maximum `|Delta|` on the edge plane `k_a = pi` at `lambda = 0.0125` is in `[0.1, 0.25]` (first-order bound `6 pi lambda = 0.2356`). |

**Branches.** Each line reads one quantity; exactly one branch fires per line. Lines F, CUT, O and Q are decided by Part A: a contrary read is an instrument fault, branch B0.

- **Line X (exact rescale).** The largest `|Delta|` over the edge plane for `lambda` in the ladder. X-NONE: above `1e-3` at all three strengths (P9; the theorem A3). X-EXACT: at most `1e-12` at a non-integer `lambda`: B0. X-PARTIAL: otherwise: B0 with the mode listed.
- **Line F (front, hard).** F-RANGE: for every candidate the hard front after `N = 63` equals `N R_a` (A1), with `R_a = 1` for every O candidate and every cut, `(3 + 5R)/3` for K_R, `1 + lambda` for D_m. Any other value: B0. Recorded: the eps-fronts per candidate.
- **Line CUT (a region on a different cut).** CUT-SAME: every cut has `max |U_cut - U_P| < 1e-13` and `max |v_a| <= 1 + 1e-6`. CUT-HIGHER: any cut above: B0 (decided by A7).
- **Line O (on-site).** O-ONE: every on-site candidate has hard front exactly one cell per frame and `max |v_b| <= 1 + 1e-6` (A1, A2). O-ABOVE: any above: B0.
- **Line Q (exact on the walk's lattice).** Q-WHOLE: D_2 and D_3 are exact (G-DBL) and `Delta(0.5) != 0` (G-EDGE). Otherwise B0.
- **Line N (price of the truncated kernel).** N-AS-DERIVED: P1 holds at all four `R` and the three strengths scale as `lambda^2` to 5 %. N-OTHER: any outside; the values are printed. Opens: a derivation of the next term.
- **Line T (nonlocal tail).** T-UNBOUNDED: P2 holds. T-BOUNDED: the weight at `|x_a| > 400` is below `1e-12` at `lambda = 0.05`. T-OTHER: elsewhere; opens a stake on the tail law.
- **Line W (wall reflection).** W-SAME-ORDER: all N runs at `lambda = 0.05` have `R_x/R_t` in `[0.25, 4]` (P3). W-OFF: any outside; listed.
- **Line R (ramp).** R-FAST: P4 holds for N and G_8^flat. R-SLOW: any pair above; listed with its `v` and `k`.
- **Line RT (retrace).** RT-HOLDS: all runs within `1e-3`. RT-FAILS: at least half of the runs outside (P5). RT-MIXED: otherwise; the runs are listed with `k_a''` and the other-branch solution.
- **Line M (momentum and speed, A6).** M-AGREE: P7 holds on every run. M-OFF: any run outside; listed. Opens: the sharp-wall correction to A6.
- **Line L (local gain).** L-KEEPS: P6 holds. L-LOSES: otherwise. Recorded beside: the fraction of non-edge pairs with `c1^G . vhat >= 0.9 c1^N . vhat` at each `R`, and the count with a negative rescale part (`|j_a| = 3`, `g' < 0`).
- **Line E (energy-fixed gain).** E-A6: P8 holds. E-OFF: otherwise.
- **B0.** Any gate red, or any plant not convicted by its named check. Nothing is read.
- **A structure not listed.** Any outcome that fits no branch is recorded in the table, gets no label, and opens DRIFT-3.

**What each branch opens.** X-NONE with Q-WHOLE closes the question "exact, local, uniform" on the walk's lattice: the answer is whole `lambda` only. N-AS-DERIVED prices every non-whole rescale as a lost-weight rate and fixes the range one pays. T-UNBOUNDED fixes the statement that DRIFT-1's drive has no cone. W-SAME-ORDER with R-FAST says a spatial wall behaves as the time wall did, and a ramp of 8 cells makes the wall free of reflection. RT-FAILS opens the stake on where the reflected wave goes. L-KEEPS with the count of reversed pairs fixes the band of `k_a` where a local generator is the rescale: the next stake builds the generator for that band at the held patterns. CUT-SAME and the A9 corollary close the question of a faster region made from a different cut or clock; what remains is a lattice with more sites per cell (A8), a different walk.

## 10. What is NOT claimed

- A model computation on the engine's walk. No sample of material, no bench.
- The nonlocal drive (N) is not a local operation. It is the control.
- No claim that a lattice with `q` sites per cell is the same walk. It has more bands.
- No claim about a pump, a force or thrust. The wall takes momentum; the drive itself does not.
- The front of the K_R and D_m candidates is the range per frame; the eps-front of the generator candidates is a soft cone read at the stated thresholds.
- Nothing about strengths outside `0.0125` to `0.05` (and `lambda = 1, 2` for D_m), `R` outside `1` to `8`, or lattices other than 32 and 16.

## 11. Cost, in tasks

- Mode arm: B1 to B7; flat, rect and fej coefficients at `R = 1, 2, 4, 8`; `beat_ext`, `c1_gen`, `edge_delta`, `eta_r`, `cut_list` and the 128 cuts; the O family's finite-difference path. 18 gates of the mode arm, plants 1 to 4, 15, 17 to 19.
- Line arm: `LineWalker` with five extra-operator kinds and the slab; the front run (4096 transverse lines per candidate, 13 candidates, 4 eps thresholds); the wall run (3 patterns x 3 axes x 3 strengths x 3 operators x 3 ramps = 243 runs plus 27 references). Gates G-RED, G-CONE, G-UNI, G-RK, G-ETA, G-DENSE, G-FLUX, G-K-LINE, G-WALL0, G-PKT0-LINE, G-WRAP-LINE, G-EPS, G-A6; plants 5 to 14, 16, 20.
- Reviewer: one round on this draft before freezing; its numerical checks stay off the staked parameter points (`lambda` ladder, `R` ladder, `L = 2048`, the three packet patterns).

## 12. Not decided from the code, and what this draft assumed

1. The DRIFT-1 stake's `beta' = lambda z/2` is in cells, and `drift.rs` `kernel_weights` indexes cells. The walker's sites are half-cells and `k_a = 2 k_h`, so the extra turn acts within one sublattice parity. This draft keeps that reading for N and K_R (`R` in cells).
2. DRIFT-1's `PAIR` rows number axes from 1. Used for the banked rows in B3.
3. `omega_jets` gives `H_ab` and `v`; `c1_gen` needs only `g`, `g'`, `v`, `H`. The draft assumes `omega_jets` exposes `d_a d_b omega` for all pairs (the DRIFT-1 closed form says so).
4. The packet's `u_+` and the three patterns come from `packet_spinors` and `drift1`'s selection; the line version of the packet (transverse plane wave) is assumed to use `kh_b = k_b/2` in the sector `(-pi/2, pi/2]`.
5. WORLDS-CENSUS-1's list-general constructors are on another branch; `cut_list` is a local copy.
6. P5 is a bet on the asymmetry of `omega` under `k_a -> -k_a` at fixed `k_b, k_c`. DRIFT-1 banked `omega(-k) != omega(k)` for the full reversal only.
7. `t_R` is the rectangular truncation; windowed kernels (Fejer) are carried only at generator level.
8. P6's bound uses `|H_ab| <= 0.5`, from two banked rows; the exact `H` comes from the run.
9. Whether the confined generator `P K P` is the right slab for N is a modelling choice: it is exactly unitary and has no leakage out of the slab. The alternative (the extra turn applied to the slab part and the rest left alone) is not unitary.
