# ONE-SPEED: the forms the hosts check (committed alone, before any number)

Campaign 44, "the partners' loop on the beat". A derivation: no stake, no read. The hosts under this directory check
the forms below at points off HAND-6's staked strengths (`1`, `0.82`, `0.86`, `0.90`, `0.95`) and off PARTNER-SPEED-1's
point (strength one, its readout `(3, 1.8, 0.8) mu`): strengths `0.31`, `0.67`, `0.88`, `1.13` and random modes from a
fixed LCG.

## F1. The carrier's own quadratic law (every strength)

On the four-band carrier `W = E diag(U, U†) E`, `E = mix(m/2)` (`MirrorCarrier.carrier`), with the beat
`U = s - i v.sigma`, `s^2 + |v|^2 = 1`:

`W + W† = 2 S 1_4`, `S = s cos m`, so `W^2 = 2 S W - 1`.

Equivalently `W = S - i V`, `V = s sin m tau_x + (v.sigma) tau_z`, `V^2 = 1 - S^2`, the carrier's form of
`(v.sigma)^2 = 1 - s^2`. Check: `max |W + W† - 2 S 1|` and `max |W^2 - 2 S W + 1|` over the points.

## F2. The walk's supercharge (free, every strength)

The selectron's frame is `K = 2 S` (`PartnerTrace.partner_degenerate`); its equation of motion is the pencil
`phi_{n+1} + phi_{n-1} = 2 S phi_n`, with transfer matrix `B = [[2S, -1], [1, 0]]` on `(phi_n, phi_{n-1})`.

- `Q_chi (a, b) = a chi + b (W - 2S) chi` (boson to fermion): `W Q_chi = Q_chi B`.
- `R_eta psi = (eta.psi, eta.(2S - W) psi)` (fermion to boson, the boson as one component of the fermion's
  trajectory): `R_eta W = B R_eta`.
- The bracket: `R_eta Q_chi = alpha + beta B` with `beta = eta.(2S - W) chi`, `alpha = eta.chi - 2 S beta`; on one
  two-component block, wherever `Q_chi` is invertible, `Q_chi R_eta = alpha + beta U` with the same `alpha`, `beta`.
- The generator: `P(X) = i (S - X)`; `P(W)^2 = P(B)^2 = (1 - S^2) 1`.

Check: the four residuals over the points, on the 2 by 2 beat (`m = 0`) and on the 4 by 4 carrier.

## F3. The selectrons' share of a cone's logarithm

The origin's forms (HAND-6 section 2 for the word; PARTNER-SPEED-1 item 5 for the two selectrons, the same
normalisation). For each form `Phi_X(u)` the tail coefficient is `c_X = lim_{r -> inf} r^3 <Phi_X(r n)>_sphere`:

| form | expression |
|---|---|
| word, electric | `Phi_E(u) = sum_+- (1 - uhat.(u +- e_a)^) / (2 (|u| + |u +- e_a|))` |
| word, magnetic | `Phi_B(u) = -[sum_+- M(u, u +- e_j) / (|u| + |u +- e_j|) - (1 - uhat_a^2) / |u|]`, `M(u, w) = (1 - 2 uhat_a what_a + uhat.what) / 2` |
| selectrons, electric | `Phi_E^sel(u) = 1/|u| - sum_+- 1/(|u| + |u +- e_a|)` |
| selectrons, magnetic | `Phi_B^sel(u) = uhat_a^2/|u| - sum_+- u_a^2 / (|u| |u'| (|u| + |u'|))`, `u' = u +- e_j`, `j != a` |

The form: `c_E^sel / c_E = c_B^sel / c_B = 1/2`, and `c_E = c_B` (the word's origin log cancels, `origin_cancels`),
`c_E^sel = c_B^sel` (the selectrons' cancels too). Check: the four tails by Richardson in `r` at `r = 25, 50, 100,
200`, the sphere by Gauss-Legendre in `cos theta` times the trapezoid in `phi`.

## F4. The closing's weight with the partners

From F3 and the cone's covariance (near a gapped node the word and the selectrons are a continuum cone with one and the
same velocity matrix, `PartnerTrace.partner_degenerate` at every mode and strength, and minimal coupling,
`LinkRead.turnOp_dress`), each closing's weight in light's price scales by `1 + 1/2`: at `lambda_c = 0.794481`
(`HAND6_STAKE.md` section 5, `w = -10.0388`) light's total price goes as `(3/2) w / (24 pi^2) ln(1 / (lambda -
lambda_c))`, coefficient `-0.0635714`, while the electron's total price (photon and photino both in band `F`) is
continuous on `(0, pi/3]`. No host: a consequence of F3 and the record's weights.

## F5. The two pointwise identities at the origin's cone (added after the lead's message of 2026-12-15, before any number of them)

- Light's side (the second review of PARTNER-SPEED-1, `partner_speed1_prefreeze/REVIEW2.md`): with F3's four forms,
  `Phi_E^sel(u) - Phi_B^sel(u) = -(Phi_E(u) - Phi_B(u))` at every `u`. Check: the largest residual over `10^5` points
  `u` from the LCG in the ball `|u| < 4` and on the shell `|u| = 50`.
- The electron's side: the photino-selectron loop's local form (`PARTNER_YUKAWA_FORMS.md`) equals the gauge loop's
  (RESIDUE2 1a) with the two lines exchanged, `|l| <-> |l - p|`, exactly at the placement factor `27`. An identity of
  closed forms; Lean only.

## F6. Line D's free part and the zero's place; stationary points against `0.946455` (added alone, before any number of them)

**The zero as a function of the free part (first-order carrier, the window `(0.794481, 1]`).** Write
`L(lambda) = (w / 24 pi^2) ln(1 / (lambda - 0.794481))`, `w = -10.0388`; the words' difference `d_w = a_w + L` with
`a_w` bounded, read at HAND-6's ladder (`0.82, 0.86, 0.90, 0.95, 1`) and joined linearly between them; the partners'
part `Delta = L / 2 + c(lambda)` with `c` bounded and free (`c` the partners' regular part). Then
`d_tot = a_w + (3/2) L + c`. The host prints: the words-only zero from this interpolation (against HAND-6's linear
`0.946455`); the threshold `c* = -(d_w(1) + L(1)/2)` with `d_tot(1) > 0` exactly when `c(1) > c*`; and the zero
`lambda_z(c)` for `c` constant over the window, on a grid of `c`; with `c = 0` whether a zero lies in the window.

**Stationary points.** For each quantity the record defines as a function of the strength, the host finds its
stationary points in `(0.794481, 1]` and their distance from `0.946455`:
- `K_b(lambda, k) = 1 - prod_s (1 - lambda p_s)` (CompoundKeep), at the 36 nodes, on a `48^3` zone grid and its zone
  mean; the held state's upkeep a beat is `K_b` at its mode, so it is the same function. The form: `dK_b/dlambda =
  sum_s p_s prod_{t != s} (1 - lambda p_t) > 0` off the origin for `0 <= lambda <= 1`, so no stationary point.
- The first-order carrier's half-gap at each node, `dist(lambda G / 3, pi Z)`: stationary (a maximum) at
  `lambda = (j + 1/2) pi / (G / 3)`; and the carrier's gap, the least half-gap over the 35 nodes, whose maxima sit where
  two nodes' half-gaps cross.
- The compounded carrier's half-gap at each node, `K_b` itself there (`K_b < 1 < pi/2`, `CompoundKeep.Kb_lt_one`).
- The fill's kept share and the write's share (`FirstFillRate`, `RipplesWrite`): not functions of the strength.
A match is a stationary point within `1e-3` of `0.946455` (the linear interpolation's own reach on the ladder).
