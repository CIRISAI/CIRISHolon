# HAND-9 stake: the adversarial review of the draft at 72d763d2

A fresh reviewer (Opus), 2026-12-15. Numerical checks were kept off the staked point: no `d`, no price, no carrier
integral, no band structure of `f = 9`. The vertex and turn checks were run on the placement STEP at `lambda = 0.5`
(`pi/120` a hop) and on SIZE at `lambda = 1`. The strength scan of the corner masses is at `lambda != 1`. The node
masses at `lambda = 1` were read from the record (`KEPT_SHARE.txt`). Scratch hosts: `h9vert.mjs`, `h9turn.mjs` and
`h9close.mjs`, run through grace-sched.

**Verdict: FIX THEN FREEZE.** The question, the outcome table and its order are sound. Exactly one branch fires,
`b` is HAND-6's, and the plants P-K0, P-K2, P-K3, P-K4 and P-K5 convict. The fixes are in sections 2 and 3:

- The link vertex `m1_a`, as written, is zero across `a` (item 1). It is not Hermitian and is not `m^A`'s first order
  (item 2). G-K1 is red by construction.
- HAND-6's step rule and G-Z8 (ii) cannot read a node of half-gap `3.6e-5` (item 3).

**Verified (with my own calculations)**

- **`m^A` is Hermitian and reduces to `L` at a mode.** At a mode `W = s - i v.sigma`, so `S = s` and
  `N = (i/2) tr (W n.sigma) = n.v`, both real. Then `1 - (1/4) sum_+- 2 (s^2 + (n.v)^2) = (1/2) sum_+- |n x v|^2 = L`.
  `S S^dag + S^dag S` and `N N^dag + N^dag N` are Hermitian. As operators `S^A` is not Hermitian (`(W^A)^dag` is the
  reversed product), which is why the sum needs both orders.
- **The turn identity, at the mass.** `m(T k, start 0) = m(k, start 1)` to `5.6e-16` (SIZE) and `7.8e-16` (STEP at
  `0.5`) over 200 modes. Against start 2 the difference is `0.78` and `0.92`. The cause is the covariance: `T` acts on
  the spin as the `2 pi / 3` turn about `n`, which fixes `n`, so every read commutes with it. The axis mean of any
  covariant read is therefore one number at every start.
- **P-K3 convicts.** With frames 1 and 2 swapped in the beat, `m(T k, start 0) - m(k, start 1)` is `0.77` (SIZE) and
  `0.80` (STEP at `0.5`), against `1e-15`.
- **P-K4 and P-K5 have the stated numbers, and the bars sit between the carriers.** From the record (`KEPT_SHARE.txt`):
  - the once-a-frame corners read `1.1e-31`, `3.1e-33` and `1.2e-32`, against the staked smallest corner
    `3.6036e-5` at `(pi, pi, pi)`. G-K4's `1e-6` lies between them.
  - F3 at `(pi/3) e_a` is `0.7588734568` (HAND-8 amendment 2), against the staked `0.0977` to `0.151`. G-K5's `0.5`
    lies between them.
- **The symmetric first order of `m^A` at `l = 0` equals `-d_a m`** to `9.5e-10` (STEP at `0.5`) and `3.1e-10` (SIZE)
  against central differences at step `1e-5`, 20 modes.
- **The reader.** It is reset at the beat's end, as in KEPT-READ-1 (`KEPT_READ1_STAKE.md`, "The reader: one reader kept
  across the beat", the lead's word, reading (A)). `ReadStack.kept_three_thirds` holds the turn on one reader across
  one beat.

**Items**

1. **BLOCKER: `m1_a` as written vanishes across `a` and at `l = 0`.**
   - **Clause:** `m1_a(l, p) = -sum_t D_t(l) d_t m [...]` with `D_t(l) = (2/tw_t) sin(tw_t l_a / 2)`.
   - **Evidence:** `d_t` is the derivative in the hop's turn `phi_t = tw_t p_a` (FORMS K9). So `D_t(0) = 0`. Then
     `m1_a = 0` identically on all 100 of G-K1's pairs across `a` (`l_a = 0`), and at `l = 0`, which contradicts the
     stake's own `m1_a(0, p) = -d_a m = -sum tw_t d_t m`.
   - **Where the formula came from:** `D_t` is HAND-8's `Delta_s`, the divided-difference denominator for a function
     of the scalar shift `e^{i tw p}`. A spinor hop `exp(-i (tw p / 2) sigma_a)` shifts by `+-tw/2` in the `sigma_a`
     basis. With HAND-5's midpoint phase, its first-order element from `p` to `p + l` is exactly `tw_t` times
     `dR_t/dphi_t` at `p + l/2`. No `sin` factor enters; that is also HAND-5's linear `m1 = -mlam sum tw sin(tw c)`.
   - **Fix:** replace `D_t(l)` by `tw_t`, and define the vertex as in item 2.

2. **BLOCKER: the routing gives a vertex that is not Hermitian and is not `m^A`'s first order.** This is HAND-8's
   item 1 again.
   - **Clause:** `d_t m [p_{<t} = p, p_t = p + l/2, p_{>t} = p + l]`. The undifferentiated `v` in
     `d_t m = sum (n x v).(n x d_t v)` is then a product at mixed momenta. That product is neither `W(p)` nor
     `W(p + l)`.
   - **Evidence:** with `tw_t` in place of `D_t`, at STEP `lambda = 0.5`:

     | `p` | `l` | `a` | stake's `m1_a(l, p)` | stake's `m1_a(-l, p + l)` | first order of `m^A` |
     |---|---|---|---|---|---|
     | `(0.3, -1.1, 0.7)` | `(0, 0.4, -0.3)` (across `a`) | 0 | `-0.12180` | `+0.03988` | `+0.08910` |
     | `(0.3, -1.1, 0.7)` | `0.7 e_0` (along `a`) | 0 | `-0.14265` | `-0.14923` | `-0.15799` |

     SIZE at `lambda = 1` gives the same pattern: `-0.14522`, `+0.08731` and `+0.07120` across `a`.

     Hermiticity needs the two stake columns equal. G-K1 compares against `m^A`'s first order, which is the last
     column.
   - **What `m^A`'s first order is:** from `m^A`'s definition, with `X_0` the mode values `S`, `N` (real) and
     `V_X(l, p)` the `X` part of `sum_{t: a_t = a} tw_t` times the product with `(1/2) e_{a_t}` inserted before `R_t`
     (hops before `t` at `p`, `t` at `p + l/2`, after `t` at `p + l`), the first order is
     `m1_a(l, p) = (1/4) sum_+- sum_{X = S, N} [X_0(p) + X_0(p + l)] [V_X(l, p) + V_X(-l, p + l)]`.
     It is Hermitian by construction and equals `-d_a m` at `l = 0` (checked, above).
   - **Fix:**
     - Write this `m1_a` in section 2.
     - Write `m2_a` explicitly (the stake has only "its second-order companion with the cross terms"). It has two
       kinds of term: two insertions in one factor (the cross terms of K9, `-(1/4) W` at `t = s`), and one insertion
       in each of `X` and `X^dag`. The second kind is the pair term of HAND-8's F3, here
       `V_X(l, p) V_X(-l, p + l)`-type products over the `+-l` routings.
     - State the normalisation (HAND-5's factor `2` on `m2`) and cite where `S S^dag + S^dag S` comes from. Any
       Hermitian order agrees on the diagonal; `S S^dag` and `S^dag S` differ at first order. Either name the ruling
       or the theorem behind the order, or say that it is the symmetric order and stake it.
     - Add a plant: the current one-sided routing. G-K1 must convict it on the pairs across `a` (it is off by about
       `0.2` above).

3. **BLOCKER: HAND-6's step rule, G-Z8 and G-Z1 cannot read a node of half-gap `3.6e-5`.**
   - **The step rule.** HAND-6's `S` is the even second difference in `q` at `h(k) = min(|k|_T / 64, 2^-10)`, where
     `|k|_T` is the distance to the origin. At `(pi, pi, pi)` this gives `h = 2^-10 = 9.8e-4`. That is 27 times the
     node's half-gap `3.604e-5`, and the gap scale in `k` is `g / v`, about `3.6e-5` to `1.1e-4`. A second difference
     at `q >> g / v` does not read the coefficient of `q^2` at fixed `k`. Every node with `g_n` below about `0.06`
     sits where `h` is not small against its scale.
   - **G-Z8 (ii).** It asks the node mean to fall by `500` from `rho = 1e-2` to `1e-3`. A gapped node falls by `1000`
     only for `rho << g / v`. At `(pi, pi, pi)` both radii are about 100 to 300 times `g / v`, so the mean is the
     cone's weight at both and the fall is about `1`. The same holds at `(pi - theta) eps` (`3.2e-3` and up),
     `(pi/2)^3` (`2.8e-3` and up) and `(pi, pi, 0)` (`9.6e-3`). G-Z8 (ii) is red by construction, so NOT-READ.
   - **G-Z8 (i).** Its bar `0.99 g_lambda` and denominator bound `1 / (2 sin(0.99 g))` are unstated for `f = 9`.
     - If `g` is the exterior's, the bar fails at every ball point.
     - If `g` is `3.6e-5`, the bound is `1.4e4`.
   - **G-Z1 and G-K0.** HAND-6's 1,400 modes put 200 near F0's eight near-closings and none near the new small-gap
     nodes, so the instrument's `S` is never checked where the balls integrate.
   - **Fix:**
     - Inside node ball `n`: `h = min(r_n / 64, g_n / 64, 2^-10)`, with `r_n` the distance to the node. Show that the
       stencil stays on the series side (item 10).
     - G-Z8 (i) per region: the exterior with `g_f` and the cut; each ball with `0.99` of its own minimum half-gap
       (item 4) and its own bound.
     - G-Z8 (ii) per node at `rho = g_n / (10 v_max)` and `g_n / (100 v_max)`, with `v_max` the node's largest speed
       per frame. The fall must be at least `500`.
     - G-Z1 and G-K0 gain 200 modes on spheres `r = g_n, 3 g_n, 30 g_n` about the balled nodes.
     - P-Z8 at `lambda = 0` and P-Z0 (item 7) then convict the restated clauses.

4. **MAJOR: the node balls are not joined to the exterior smoothly, and `g_n` is the node's value, not the ball's
   minimum.**
   - **The join.** "The exterior grid excludes the balls" is a hard spherical cut on the periodic product grid. HAND-6
     joins its origin ball by the partition `psi(r) = erfc((r - 0.45)/0.05)/2`. G-Z3's forecast (`e^{-delta N}`) and
     the strip both need the exterior integrand smooth and periodic. A hard cut gives an algebraic surface error that
     G-Z3's law does not cover.
   - **The minimum.** HAND-8's survey found F3's smallest half-gap off its node: `0.73792` at `(0.3123, 0, 0) pi`,
     against `0.758873` at `(pi/3) e_a`. Near a small-gap node, the mass's gradient and the cone can put the minimum
     off the node too, and `r_0 = g_n / 32` must be set from the true minimum.
   - **Fix:**
     - A partition for each ball, `psi_n(r_n) = erfc((r_n - R_n/2) / (R_n / 9)) / 2` (HAND-6's proportions). The ball
       takes `psi_n S`; the exterior takes `(1 - psi_O - sum_n psi_n) S`.
     - `g_n` is the minimum half-gap in `r_n < R_n`, found by descent from the node, and is recorded with its place.
     - G-Z0's minima and strip search excludes `r_n < R_n / 2`.
     - Also require `R_n <= dist(n, 0) - 0.9`, clear of the origin's ball. `theta eps` is `1.154` from the origin, so
       its ball reaches `0.904`.

5. **MAJOR: G-K3's light clause has the axis turned the wrong way, and its mass bar has no margin.**
   - **Evidence:** with `(T k)_a = k_{a+1}` (FORMS K5), `T e_{a+1} = e_a`. With `q = 1e-3` at 200 modes:
     - `m(T k + q e_a; start 0) - m(k + q e_{a+1}; start 1)` is `5.6e-16`;
     - the stake's direction, `m(T k + q e_{a+1}; 0) - m(k + q e_a; 1)`, is `2.0e-3` (both placements).

     The same holds for `I_X`, and for a link field the field's own axis must turn as well. As written, G-K3 is red.
   - **The bar.** The mass clause's `1e-15` has margin `1.1` over the record's `8.9e-16` on 2,000 modes, and 1,000
     modes of rounding over 30 quaternion products can cross it.
   - **Fix:**
     - The light clause becomes `I_{X'}(T k; q e_a)` at start 0 equals `I_X(k; q e_{a+1})` at start 1, with `X' = X`
       for the scalar and `A_a` for `X = A_{a+1}`.
     - The mass bar is `1e-14`, G-K2's.
     - Add the electron's point to G-K3. Band `F` is spectral (HAND-5: "light in its first band"), so the identity
       carries through Route R, and the clause shows it.

6. **MAJOR: which share of the quarter turn is staked needs the lead's word on the record.**
   - **Clause:** `theta_t = lambda pi/60` "at every hop (one strength at every hop, `CompoundKeep`)".
   - **Evidence:**
     - The ruling, "turned at every hop, a third of the quarter turn a frame", is met by both STEP and SIZE: 5 hops of
       `pi/60`, and sizes `6/18` of `pi/4`, each make `pi/12` a frame.
     - FORMS K1 calls SIZE "the carrier the lead names", and K7 "the lead's arithmetic".
     - The note's table marks "equal or by size (ruled)".
     - `CompoundKeep`'s `lambda` multiplies each hop's leak `p_s`, not a turn, so "one strength at every hop" picks
       equal turns only by analogy.
     - A third reading is also on the record: `dress_pow` takes a hop of size 2 as two segments, which gives 18 reads
       of `pi/72`.

     If `f = 9` and `f = 10` land in different cells, the "beside" line becomes the argument.
   - **Fix:** quote the lead's word naming equal shares in section 2 before freezing. Otherwise stake both with one
     branch each, as HAND-8 staked F3 and F5.

7. **MAJOR: P-Z0 cannot stand on `f = 9`, because the kept carrier has no closing in `(0, 4]`.**
   - **Evidence:** the corner masses rise monotonically with `lambda` (`h9close.mjs`; no local minimum on a `1e-3`
     scan of `(0, 4]`):

     | `lambda` | `(pi, pi, pi)` | `(pi, pi, 0)` | `pi e_0` |
     |---|---|---|---|
     | `0.1` | `3.56e-9` | `9.75e-5` | `8.76e-4` |
     | `0.5` | `2.23e-6` | `2.43e-3` | `2.13e-2` |
     | `0.9` | `2.36e-5` | `7.85e-3` | `6.46e-2` |
     | `1.1` | `5.29e-5` | `1.17e-2` | `9.20e-2` |
     | `4` | `9.83e-3` | `1.38e-1` | `0.225` |

     `(pi, pi, pi)` goes as `lambda^4` and the other corners as `lambda^2`. Every node closes only as `lambda -> 0`
     (`L < 1 < pi`). "Every plant of HAND-8 ... stands on `f = 9`" therefore names a strength that does not exist.
   - **Fix:** restate P-Z0 on `f = 9` at `lambda = 1`, with the ball at `(pi, pi, pi)` removed so the node is left in
     the exterior. G-Z0 must read NOT READ (half-gap `3.6e-5 < 0.05`), and the restated G-Z8 (i) must fail. State
     its failing numbers.
   - **Beside:** the `lambda^4` law means the near-log of section 6 moves as `4 ln lambda` at that node. Print it
     beside.

8. **SHOULD-FIX: G-K1's lattice and bars are F3's, not this operator's.**
   - **The construction.** `m^A` is a polynomial in `W^A`; it needs no eigendecomposition.
   - **The floor.** `n` is `8,192` with the spin, not `4,096`. `max|g| = 13.2` is F5's function. The rounding of 15
     sparse products is about `15 u / eps^2 = 2.6e-10` at second order at `eps = 2.5e-3`, far below the copied
     `3e-6`.
   - **The lattice.** A spinor hop moves `+-tw/2`, so with "the lattice unit is the `tw = 1` hop" (HAND-8) the hops
     are not lattice operators.
   - **Fix:** the lattice unit is the half-cell (`L = 32` for HAND-8's momenta). Restate `p, l` as `2 pi n / L` on it.
     Derive the bars from this construction's floor and the Richardson truncation, and print P-K1b's dropped term at
     the 200 pairs beside the bar.

9. **SHOULD-FIX: G-BALL's units, and P-BALL's conviction.**
   - **Units.** "The ball's integral moves by at most `b / (12 n_b)`" names no unit. `N_gamma` is `3/2` of a maximum
     over pairs of `|Delta D0|`.
   - **The core.** The core's radial count under the halved rule is not stated. If the core keeps `8` points in both
     rules, P-BALL's error (which sits in the core, `r < 4 g_n`) is the same in both rules and G-BALL does not move.
   - **Fix:**
     - Each ball's error is `(3/2) max_{(j, a)} |Delta D0_ball|`.
     - The halved rule takes the core at `16` radial points.
     - The referee computes P-BALL's planted change on a synthetic gapped anisotropic cone with `g = 3.6e-5` before
       the read and records it beside the bar, as HAND-6's review did for P-Z3.
   - The budget itself is consistent: `n_b` balls at `b / (12 n_b)` sum to `b / 12`, inside `b / 3` with `N_gamma`.
     The clause "`N_gamma + sum <= b/3`" supersedes G-Z3's `N_gamma <= b/3`; say so.

10. **SHOULD-FIX: two HAND-6 numbers derived on F0's mass are carried to `f = 9` unrestated.**
    - **The series-side bound.** HAND-6 keeps every stencil on the series side by
      `0.5 max|d_j m| 2^-10 < 1e-3`, which needs `max|d_j m| < 2.05`. For the kept leak,
      `|d_a L| <= sum_+- |n x v| |n x d_a v| <= 6` (six half-cells on each axis), so the bound is not guaranteed.
    - **The origin's gap-law window.** HAND-6's window `0.30003` to `0.30012` at `|k| = 0.1` was taken with F0's
      quadratic form `4/3`. On `f = 9` it is `4.89` across colour and `6.6e-5` along it, 3.7 times larger and
      anisotropic. HAND-8 re-derived this window for each form.
    - **Fix:** the survey amendment prints `max|d_j m|` on `f = 9` and the window, and restates the stencil bound.

11. **SHOULD-FIX: the node masses and the independent host.**
    - Section 2's ranges over three starts come from "a scratch evaluation". The record (`KEPT_SHARE.txt`) holds one
      representative per orbit at start 0.
    - `kept_share.mjs` is a top-level script with no exports, so G-K2 cannot call it at 1,000 modes as written.
    - **Fix:** commit the 36 x 3 node masses as a record and a host with exports (a new file; the record's host stays
      byte-identical). G-K2 reads both, as HAND-8's G-M2 read its closed forms.
    - Also run `kept_vertices.mjs`'s check on STEP: its record covers END and SIZE only, though the note says "both
      placements".

12. **SHOULD-FIX: the misfits list drops HAND-8's.** M-VOLUME-SCALE, M-BARE-CHARGE, M-DEVICE-CLASS,
    M-REFEREE-FIT-FORM and M-VERDICT-DROPS-A-STAKE are missing, and M-LOOP-BLIND is listed with no line. **Fix:** carry
    each with its line ("as HAND-6 states them" where nothing changes). M-VERDICT-DROPS-A-STAKE names `f = 10` and the
    once-a-frame carrier, which is refused by G-K4 and not read.

13. **SHOULD-FIX: section 5 does not say which branch bears on the ruling.** The head calls the ruling "banked as
    forced until a read proves otherwise. This stake is that read". Section 5 gives ONE-SPEED as "the ruling stands"
    and LIGHT-FASTER or LIGHT-SLOWER as "one price lies at another strength", so no branch is stated against the
    ruling. **Fix:** one sentence per branch, written before the read, saying what it states about the ruled carrier,
    so that no reading is chosen after the number.

14. **NOTE: the map from leak to mass.** `mu = L` is F3's map. HAND-8 left which of `mu = K`, `Gamma = -ln(1 - K)` is
    the walk's map owed (100b), and read light faster on both (`0.0597`, `0.1151`). State that `f = 9` reads
    `mu = L` and why, or print `-ln(1 - L)` beside.

15. **NOTE: the exterior's count.** Nodes with half-gaps from `0.05` to `0.08` stay in the exterior: `pi e_a` at
    `7.79e-2`, and `(pi/2)^3` with product positive up to `5.94e-2`. With HAND-6's strip-to-gap ratio (`0.0687 / 0.111`)
    the strip is about `0.03` to `0.05`, so `N` is about `416` to `640`, 3 to 11 times HAND-6's points. The survey
    prints it (M-CHEAPER-THAN-ITS-PRICE). Raising the ball threshold to `0.1` keeps the exterior near HAND-6's count.

16. **NOTE: the regime.** At `(pi, pi, pi)` the gap scale is `3.6e-5`. The read is at zero external momentum, so the
    node is read as gapped. Write that order of limits (`q << 3.6e-5`) into the regime line.
