# LORENTZ-1P: the single frame's one-loop electron on the zone its integrand repeats on

DRAFT, not frozen. Written 2026-12-02 before any integral of this run. One diagnostic batch on shifted
zones was started earlier the same day and stopped before it printed a value. Records will be
`conformance/unify/lorentz1p_runs/`.

## 0. The question

LORENTZ1 integrates the photon momentum `l` over `[-pi, pi]^3`. Its photon phase has period `2 pi`.
Its vertices do not: a half-cell hop carries `l` through `X'(alpha (p - l/2))` with `alpha = 1/2`, and a
shift of `l_j` by `2 pi` turns that argument by a quarter. Measured pointwise before this stake, off
the staked points: the frame integrand at `l` and at `l + 2 pi e_j` differs by `0.11` to `0.30`; at
`l + 4 pi e_j` it agrees to `3e-15`. The frozen LORENTZ3 stake names this as the inherited mismatch
(photon on cells, fermion hops on half-cells).

An integral over a zone the integrand does not repeat on depends on where the zone is cut. LORENTZ1's
cut is the cube centred on `l = 0`. This run takes the same integrand over its true period and asks
whether the single frame's speed shift `D_1 = 0.0775832` (`kappa_f = 3.063`) moves.

## 1. Definition

Everything is LORENTZ1's (`LORENTZ1_STAKE.md`: the frame, the photon `sin^2(w/2) = S1 - S2 + S3`, Feynman
gauge, vertices, contact, filling, closing) except the zone:

`Sigma_P(z, p) = e^2 int_{[-2 pi, 2 pi]^3} d^3l/(4 pi)^3 [Sigma^loop + Sigma^c](l)`.

Because the photon phase and the frame matrix have period `2 pi`, this equals the integral over
LORENTZ1's cube of the mean of the integrand over its eight images,

`g(l) = (1/8) sum_{eps in {0,1}^3} f(l + 2 pi eps)`, `Sigma_P = e^2 int_{[-pi,pi]^3} d^3l/(2 pi)^3 g(l)`,

with LORENTZ1's two ball centres `l = 0` and `l = p`. `g` has period `2 pi`. In position space this is
the photon living on whole cells and coupling to hops whose midpoints lie a whole number of cells
apart; the centred cut of LORENTZ1 is the `eps = 0` term alone.

Readout as LORENTZ1 amendment 4 and `LORENTZ3_STAKE.md` section 2 on the single frame: `z = exp(-mu)`,
`A(mu)`, `B_j(mu)` at `z_B = exp(-0.6 mu)`, `p = +-0.8 mu e_j`, `delta_f,j = A - B_j`, the four-term fit
on `mu in {0.025, 0.05, 0.1, 0.2}` accepted when the three-term fit on the three smallest agrees to
`1e-3` in the intercept. `D_1P = (1/3) sum_j delta_f,j`. Noise floor `N_x`, `N` as `LORENTZ3_STAKE.md`
section 5 (tolerances `1e-5` and `3e-6`).

## 2. Gates

- **PG1 (the code).** With the `eps = 0` image alone the new path reproduces LORENTZ1's sixteen stored
  pieces to `1e-7`.
- **PG2 (the period).** At 20 random `(l, p, z)` off the staked points: `g(l + 2 pi e_j) = g(l)` to
  `1e-12` on every axis, and `f(l + 2 pi e_j) - f(l)` exceeds `1e-3` at one or more points.
- **PG3 (the shell).** `(1/2) tr [Sigma_P(z,0) - Sigma_P(1,0)]` at `mu = 0.025` is at most `0.19` of its
  value at `mu = 0.2` (the ratio of `1 - z` is `0.136`; LORENTZ1's measured ratio is `0.153`; the bar
  allows `A` to grow by `1.4` over the range, LORENTZ1's growth being `1.127`).
- **PG4 (the fit).** The four-term and three-term intercepts of each `delta_f,j` agree to `1e-3`.
- **PG5 (capped boxes).** The boxes at the depth cap are reported at every piece; a piece with more than
  `64` (eight times LORENTZ1's largest count, `8`... `16` per sign of `p`) fails.

## 3. Plants

- **PP1 seven images.** The image `eps = (1,1,1)` left out and the sum divided by seven. Convicts PG2:
  `g` is no longer periodic (difference above `1e-3` at one or more of the 20 points).
- **PP2 the centred cut.** The `eps = 0` image alone is LORENTZ1 (PG1). If `D_1P` equals `D_1` within `N`
  the plant and the run are indistinguishable, and that is outcome Z2, not a failure.
- **PP3 a wrong image shift.** Images at `l + pi eps` in place of `l + 2 pi eps`. Convicts PG2.

## 4. Staked outcomes: exactly one, taken in this order

- **Z1 no reading.** A gate fails or PP1 or PP3 is not detected.
- **Z4 consistent with zero.** `|D_1P| <= N`.
- **Z2 the cut does not matter.** `|D_1P - D_1| <= N`. `D_1` stands as banked.
- **Z3 slower, re-priced.** `D_1P > N` and `|D_1P - D_1| > N`. The single frame's QED slowing is `D_1P`.
- **Z5 faster.** `D_1P < -N`.

The three `delta_f,j` and their spread `(max - min)/mean` are reported against LORENTZ1's
`0.0708, 0.0896, 0.0723` and `0.243`. No value is predicted.

## 5. What it decides, and what it does not

It decides the single frame's one-loop QED electron speed shift on the zone where the integral does
not depend on a cut. Under Z3, Z4 or Z5 the numbers that rest on the centred cut are owed the same
rerun, each staked first: LORENTZ1's photon side (`kappa_gamma`, theorem T1), LORENTZ2's partner loop
(`kappa = -6.56`), and the comparator of LORENTZ-3 and LORENTZ-3B. Arm F's finding on the beat (a `1/mu`
term from the aliased surface) does not rest on the cut: the surface lies inside any zone. It does not
decide the beat.
