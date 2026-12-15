# The matching constant's number: which object it waits on, its form, and the gate (committed alone, before the run)

Follows `MATCHING_AT_THE_CELL.md` (`f363ef07`):
`Delta = (C_A / 2 pi)[(8/3)(kappa_f - kappa_V) + (kappa_s - kappa_V)]`, `kappa_i = c_i^walk - c_i^DR` per unit of `b_i`, in
units of `ln mu`. Campaigns 136, 130, 88.

## 1. The objects on the record, and which one the constant needs

- **The photon's line as Route R carries it** (`lorentz3c_runs/geometry/RESIDUE2.md` 1a, `RESIDUE3.md` section 2;
  `PARTNER_SPEED1_DERIVATIONS.md` item 2): photon W, frame phase `w_f = w_B / 3`, propagator `1 / (4 sin(w_f / 2))`. It is
  the exchanged line in the charged word's self-energy (the constant `(2/3 + ln[kappa^2/(xi^2 + (3p)^2)])/(16 pi^2)`). It
  carries no charge of its own, so it has no static electric response loop; it is not the object.
- **The photino paired with it** (`lean/CIRISHolon/PartnerBeat.lean`, `photino_norm`, `photino_Z_unique`, `Z =
  cos(w_B / 6)`): a two-component fermion, the frame walker on the axis of `U_beat(l/2)`. In a non-abelian group the
  gaugino is charged (adjoint) and its loop is a two-component fermion's: on the origin cone it is the word's cone, so
  its constant is the word's, `kappa_f`. This is how the closed form already counts it.
- **The gauge carrier's own loop in a non-abelian group** (the carrier's self-coupling, the `-11/3 C_A` share): **the
  record does not define it on the walk.** No file builds the carrier's charged loop, its vertex with itself or its
  static response; `PartnerGauge.lean` and `PartnerTime.lean` gauge the selectron, and HAND-5 and HAND-6 gauge the word,
  by an abelian link. That definition is the debt.

## 2. The form of the constant, and the candidates the record's construction allows

On the origin cone a field's static electric response with the ball regulator `|u| < U` (`u = k/q`) is
`Z_E(U) = A (ln U + c^ball) + O(U^-2)`, `A` its logarithm coefficient. Two forms exist on the record
(`partner_scale/origin_constants.mjs`, `PARTNER_SPEED1_DERIVATIONS.md` item 5): the word's
`Phi_E^word = sum_+- (1 - cos(u, u')) / (2 (|u| + |u'|))` and the selectron's `Phi_E^sel = 1/|u| - sum_+- 1/(|u| + |u'|)`,
`u' = u +- e`. The carrier's own loop, undefined, can be given on the cone only by a form the record holds:

- **candidate (a)**: the carrier's loop with the word's form, `c_V^ball = c_f^ball`;
- **candidate (b)**: the carrier's loop with the selectron's form, `c_V^ball = c_s^ball`.

Each `kappa` is `c^ball + Z - c^DR`, with `Z` the zone's remainder, taken common to every field (it cancels in `Delta`).

**DR-bar's constants from the same forms.** Dimensional regularisation of the same integrand differs from the ball by a
part common to every field and by one part from the angular shape of the integrand's tail. If `Phi_E -> (alpha + beta
(u.e)^2/|u|^2) / |u|^3` at large `|u|`, then in `3 - 2 eps` dimensions the tail's angular mean is `alpha + beta / (3 - 2
eps)`, and the finite part per unit of `A` gains `(beta / 9) / (alpha + beta / 3)`. So
`c_i^DR = c_i^ball + (beta_i / 9) / (alpha_i + beta_i / 3) + U0`, `U0` common. The host computes `alpha`, `beta` from
each form at large `|u|`.

## 3. The gate (green before the constant is read), with its plants

- **G-BALL**: the host reproduces `c_f^ball = ln 2` and `c_s^ball = 1 + ln 2` from the two forms, each within `1e-5` of
  the closed value after the `U^-2` extrapolation of the ball integrals at `U = 20, 40, 80, 160` (the record's
  `ORIGIN_CONSTANTS.txt` read `0.693146` and `1.693145` at `U = 160`). Plant P-BALL: the selectron's `1/|u|` dropped
  (the integral then grows as `U`, far past the bar).
- **G-TAIL**: the tail coefficients `alpha`, `beta` from each form at `|u| = 10^3` and `10^4` on ten angles, against a
  closed form from the large-`|u|` expansion of each form, within `1e-3` relative (the next term is `O(|u|^-2)`
  relative). Plant P-TAIL: the word's denominator `2 (|u| + |u'|)` read `(|u| + |u'|)`.
- **G-SOURCE**: the derived `c_f^DR` against the source's fermion constant: the static potential's one-loop term
  `a_1 = (31/9) C_A - (20/9) T_F n_f` (as printed in Eq. (2.13) of Assi and Kniehl, arXiv:2011.06437, and in
  Smirnov, Smirnov and Steinhauser, arXiv:0809.1927), in the MS-bar scheme: per unit of the fermions' share of `beta_0`,
  in units of `ln mu`, `(20/9) / (2 x 4/3) = 5/6`. With the common `U0` fixed by this one value, the gate is that the
  same `U0` makes the selectron's `c_s^DR` lie on a closed value within `1e-5`, printed (no source opened gives the
  scalar's constant; the derivation gives it). Plant P-SOURCE: `beta` dropped from the shift.
- The gauge carrier's DR-bar constant from the sources: MS-bar `(31/9) / (2 x 11/3) = 31/66` (the static potential's
  gauge part), and DR-bar by `g_MS = g_DR (1 - g^2 C(G) / (96 pi^2))` (Martin and Vaughn, hep-ph/9308222, Eq. (2.4)), so
  `1/alpha_MS = 1/alpha_DR + C_A/(12 pi)`, which moves the gauge part's constant by `-1/22`: `c_V^DR = 14/33`. Fermions
  and scalars are the same in MS-bar and DR-bar at one loop (the same source: the difference is the gauge loop's).

## 4. What is read, and then run

The candidates' `Delta` for SO(10) (`C_A = 8`), each in closed form with its error from the gates. Then the partner scale
`alpha_em` asks with each: HALF-1's common-scale root (`1/alpha_em(M_Z) = 127.951` on `[300, 5000]` GeV, tan beta `50`,
`M_h = 1.353e16`) and SPLIT-SPECTRUM-1's root (its grid and bisection), each with `1/alpha_U = 8 pi + Delta`, on the
engine (Rust, through the scheduler), beside the record's `Delta = 0` (`796.62`, `690.50` GeV).
