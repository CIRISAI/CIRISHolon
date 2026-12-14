# SPEC_HAND5_ELECTRON, amendment 2: four lines of amendment 1 that did not hold as written, settled by the lead's rulings

Committed alone, before any staked read of HAND-5's electron side. The contract (acdf883a) and amendment 1 (85909b69)
stand in every line this file does not replace. Rulings by the lead session, 2026-12-13.

## 1. What was seen when this was written

The code of d38e6192 (instrument, bit referee, kernel `fce15ab3...`, pins `8871f8ef...`), the device fork compiled
(`h5egpu` `b5a641c9...`, not yet run on the card). Green then: carrier = `hand5::Carrier` (0 at 600 points); H5E-G1(a)
(8,303 pinned calls, 0 differing), G1(b), G1(c) (L2's 13,957); G2(a) (`Sigma` `1.294e-14`, `g` `5.05e-2` of its bar);
G3 (`7.9e-16`, `1.4e-15`; NOE and P-W2 caught at `0.118`); G4 (`5.2e-15`; LEFTE0 `0.46`, SWAPB `4.6`, NOEPAIR `0.19`
caught); G5 (slope `-1.0009`); G7w (`7.7e-15`; NOE2 caught at `0.51`); MIRORD caught by G2(b) at `2.07` of
`max(1, |Sigma|)`. Red as written:

- **G6, the scalar** (amendment 1 section 2): with the minus sign the residual is `1.116e-1` at `q = 5e-2`, `1.107e-2` at
  `5e-3`, `1.105e-3` at `5e-4` (200 points, `|V|` about 3); with the plus sign `5.99`. The links hold at `1.245e-13`.
- **MIRORD under G3** (amendment 1 section 5): `8.8e-16`, not caught.
- **G2(b)** (amendment 1 section 3): `4.37e-12` of `max(1, |Sigma|)` at `|l| = 4.145e-3` against the bar `1e-12`; the
  absolute difference is about `1e-16 |l|^-4` at every small-`|l|` point (`3.9e-7` at `4.1e-3`, `2.9e-8` at `7.4e-3`).
- **G1(d) at `lambda = 0`**: `g` `126` times its scaled bar at L2's special point `(0, pi/3 - 1e-7, 0)`, where `Sigma`
  itself differs by `3.9e-10` of `max(1, |v|)`; `5e-15` at the 512 regular points, and at `lambda = 0.25, 1` and under
  every plant `g` within `1.9e-2` of its bar.

## 2. H5E-G6, the scalar line

**What is true.** `W^dagger = E^dagger D^dagger E^dagger` puts each frame's phase before the frame (in time), and
`A W_{-phi} A^-1` keeps it after. At `q = 0` a phase is the identity and its place does not matter; at `q != 0` the
scalar vertex depends on it. So the relation `V(q; k)^dagger = -A V(-q; k + q) A^-1` holds as `q -> 0`, and its residual
is the sum over the three slots of the change of one slot's scalar vertex when its phase is carried across its frame.

**The bound, derived.** The scalar vertex of a slot is `-i` times the chain split at the phase's place, `W_t =
P_t(k + q) S_t(k)`, sandwiched by unitary factors (`E`, the other frames: every factor is unitary in the operator
norm). Carrying the split across the frame's hops `u` (`lorentz3.rs`'s telescoping identity) changes it by
`W_e - W_s = sum_u qhat_u T_u`, `T_u = P_u X'_u S_{u+1}`, with `||T_u|| = al_u` (`X' = -i al sigma X`, unitary times
`al`) and `|qhat_u| = |(2 / al_u) sin(al_u q_a / 2)| <= |q_a|`. For `q` along one axis `j`, the frame's hops on `j` carry
`sum al_u = 1` (each axis takes `0.5 + 0.5` or `1.0` in each frame, on each block). So one slot changes by at most `q`
in the operator norm, and the three slots by at most `3 q`. The entry-wise maximum is at most the operator norm, so
**the minus-sign residual is at most `K q` with `K = 3`**, at every `k`, for every `lambda` (the bound uses unitarity
alone). By the same count `|V| <= 3`, so the plus-sign residual, `2 |V|` less the same `3 q`, is above `|V|` wherever
`|V| > 3 q`.

**The gate.** At the 1,000 points of `points_gw8.txt`, `q = 5e-3 e_j` and `5e-4 e_j` (`j` cycling), `lambda = 1`: the
scalar's minus-sign residual at or below `K q = 3 q` at every point; its plus-sign residual above `|V|` (the max-norm of
`V(q; k)`) at every point; each link's relation within `1e-12` (also at `q = 5e-2`). **Plant P-W8** must put the
minus-sign residual above `K q` at both `q`; its numbers are recorded.

## 3. H5E-G2(b), the mirror against Route R on `beat_rev_list()`

The two codes evaluate one expression in two orders, so their difference is bounded by the expression's forward error,
twice. For each point the instrument's reference path (`holon_unify::hand5e::route_r_abs`) evaluates Route R's
`Sigma` on the reversed list a second time on absolute values: every hop entry `|cos|`, `|sin|`, every product of
absolute values, every sum a sum of absolute values (Higham, *Accuracy and Stability of Numerical Algorithms*, section
3.1), with each reciprocal of a difference conditioned by `(|a| + |b|) / |a - b|^2` and the projectors by
`1 + |v|_abs / |v|`. That gives, per entry, **`S`**. The photon's phase is carried apart, because its rounding is divided
by `sin(w_B / 2)`: `s = (1/2) Re tr U(l / 2)` rounds along `3 n + 2 = 47` levels, so `|ds| <= 47 u (1/2) |U(l/2)|_abs`
(`u = 2^-53`), and `w = 2 asin(sqrt(1 - s^2)) / 3` gives `|dw| <= (2/3) |ds| / sin(w_B / 2)`; each term's sensitivity to
`w` is bounded by its logarithmic derivative, `|d| + 1 / (2 sin(w/2)) + 3 |Z| / |den| + 3` (the photon's `e^{-i w d}`,
`1 / (4 sin(w/2))`, `Z e^{+-3 i w}`), and the contact's by `1 / (2 sin(w/2))`: that gives **`S_w`**.

**The count `n`**, the longest chain of rounded operations of one code from the inputs to one entry of `Sigma`,
outside the photon's phase:

| stage | roundings |
|---|---|
| a hop: `sincos` (one unit each) and `X' = (sigma X)(0, -al)` | 2 |
| a prefix or suffix of 15 factors, three levels a 2 by 2 product (the two products, their difference, the sum) | 45 |
| `T = (P X') S`: two products | 6 |
| the vertex: up to two hops of one axis summed in a run | 2 |
| **the vertex** | **55** |
| the projector: the walk (45), `vs` (2), `|v|` (3), `v / |v|` (1), `(1 +- n.sigma) / 2` (2) | 53 |
| the coefficient: `e^{i w d}` (2), `Z e^{3 i w}` (1), the difference (1), its reciprocal (3), the product (2), the scale (1) | 10 |
| **`M_d = P c`**: projector times coefficient | 63 + 1 |
| the term `V_out M V_in`: two products of 2 by 2 matrices | 6 |
| **one term**: the relative errors of its factors add (55 + 64 + 55 + 6) | 180 |
| the sum over 9 run pairs and 4 fields, then the contact | 37 + 1 |
| **`n`** | **218** |

**The bar**, per entry: `|difference| <= max(n 2^-52 S + 2 |dw| S_w, 1e-12 max(1, |Sigma|))` (`2 u = 2^-52` for the two
codes' errors added; `2 |dw|` the same). The floor stays where `S` is small.

**What it reads** (`ELECTRON_amend2_gates.txt`): over the 276 points by 6 `(Z, p)` the worst difference is `9.48e-4` of
its bar. At `|l| = 4.145e-3`, `Z = 1`, `p = 1e-3 e_1`, `|Sigma| = 7.34e4`: the difference `3.06e-7` (amendment 1's
`4.37e-12` is the same `l` at `p = 1e-3 e_2`, `3.88e-7` of `|Sigma| = 8.88e4`, also under its bar), the bar `6.26e-3` (`n 2^-52 S`
`3.97e-5`, the phase's part `4.51e-3`), the ratio `4.9e-5`. **MIRORD at that same point**: its difference `6.43e-4`,
`0.14` of the bar; the derived bar is above MIRORD's difference there, because the phase's bound (the walk's absolute
value grows as `sqrt 2` a factor) is wide at small `|l|`. **MIRORD is convicted at the gate's own reading**: its worst
point is `3.95e8` of the bar. MIRORD's gate is G2(b) alone, with that number.

## 4. MIRORD and H5E-G3

G3 cannot see MIRORD: exchanging the mirror's runs 1 and 2 gives a different chain that is still gauge-invariant, so
its frame Ward identity holds (`8.8e-16`). The review's item F3 assumed the residual would be of order one; that was
wrong. Amendment 1 section 5's first sentence is struck. MIRORD's gate is H5E-G2(b), failing number `3.95e8` of its
bar.

## 5. H5E-G1(d) beside a gapless node

Lane L2's rule is followed: `SPEC_L2.md` section 8 puts its special points (`l = 1e-6 e_0`, `(1e-6, 1e-6, 1e-6)`,
`(pi/3 - 1e-7) e_a`, `0.5 e_1`, `(0.3, 0, 0.2)`) in the point script, the bit pins of L2G1 only, and section 9's
L2G2(b) compares platform against instrument on 4,096 points **drawn inside `F`**, not on the special points. So
H5E-G1(d)'s `g` comparison is on the points drawn inside `F` (`point_points`, seed `0x4835_2028`); the special points
stay in the bit pins of H5E-G1(a). Read so (`ELECTRON_amend2_gates.txt`): at `lambda = 0` the worst `g` is `0.194` of its
scaled bar at 64 points; at `lambda = 0.25, 1` and under every plant at most `1.9e-2`; `Sigma` at most `5.1e-15` at the
512 points.

## 6. The other lines

Everything else that was green stands as amendment 1 has it. No staked read until this amendment is committed and every
gate is green with every plant caught; then the device's bit gate, the speed read, and gate G-W1's electron clause at
`lambda = 0`.

## 7. Departures disclosed

The Rust builds of this work used `CARGO_TARGET_DIR=.claude/target-h5e` (537 MB), created before the lead's word to use
`target-hand1d2`. One build of the kernel (1 s) and one translation were run outside the scheduler.
