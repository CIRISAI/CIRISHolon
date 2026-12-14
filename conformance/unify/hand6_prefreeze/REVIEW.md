# HAND-6 stake: the one adversarial review before freezing

2026-12-13. A fresh reviewer, reading and light arithmetic only. Every number computed here is off the staked
point: the continuum cone (no `λ` in it), a synthetic periodic massive cone that is not the carrier, and the design
matrix of HAND-5's fit (no integrand value). No kernel call was made, nothing ran on the graphics card, and no value
of the carrier's integrand at any `λ` was computed.

**What was reviewed.** The brief named the draft at `8d81ba9c` (stake) and `56fd8c99` (survey). When it was read the
branch held a revision committed minutes later, `3661f1a1` (stake) and `b18f5b5f` (survey): the ladder moved into
`(0.79448, 1]`, gate G-Z8 and plant P-Z8 added, the count set against HAND-5's `I0` law, the G-Z3 forecast given a
`(δN)^{1/2}`. This review reads the revision, the text that would be frozen, and marks which findings also held for
`8d81ba9c`.

## What was computed, and where

Node scripts in the session's scratch space, not in the repository.

1. **The origin's forms.** On the continuum Weyl cone at `|k| = 1`, 2,000 directions, the `q^2` coefficient by a
   Richardson pair at `q = 1e-3, 5e-4`: the scalar's `(1 - n_a^2) / 4`, the transverse link's `-A2`, the
   longitudinal link's `(1 - n_a^2)(1 - 5 n_a^2) / 2` and the survey's `f`, each within `2.4e-9`.
2. **The constants**, by a direct spherical integral of `Φ_E - Φ_B` and of the longitudinal `Φ` over `|u| < U`
   (200 Gauss-Legendre nodes in `cos θ`, 400 in `φ`, radial panels broken at `|u| = 1`):

   | `U` | `Z_E - Z_B` | `Z_long` |
   |---|---|---|
   | 24 | `-0.0025326631` | `0.00337737274` |
   | 48 | `-0.0025329380` | `0.00337737274` |
   | 96 | `-0.0025330067` | `0.00337737274` |
   | `U^-2` extrapolation | `-0.0025330296` | |
   | closed form | `-1/(40 π^2) = -0.0025330296` | `1/(30 π^2) = 0.0033773728` |

   The steps fall by `4.00` per doubling of `U`, the `U^-2` the survey states.
3. **The excision's shape.** A cube `|k|_∞ < r` in place of the ball moves the principal value by
   `(2 π)^-3 ∫ dΩ f ln (1 / max_i |n_i|)`: `-4.26e-4` (21 `b`) for the transverse pair and `-8.52e-4` for the
   longitudinal link.
4. **HAND-5's fit**, its own design (`D0 + D2 q^2 + D4 q^4 + L ln (1/q)` on `q = 0.035 ... 0.00625`), per unit of an
   unmodelled `c q^2 ln (1/q)` and of an unmodelled `q^6`:

   | target | `D0`, 6 points | `L`, 6 points | `D0`, 5 points | `|L6 - L5|` |
   |---|---|---|---|---|
   | `q^2 ln (1/q)` | `6.60e-4` | `-1.19e-4` | `4.44e-4` | `4.11e-5` |
   | `q^6` | `1.10e-9` | `-2.07e-10` | `2.31e-10` | `1.64e-10` |

   HAND-1's basis (`D0 + D2 q^2 + D2l q^2 ln q + L ln (1/q)`) takes the first row exactly.
5. **The grid's error law** on a synthetic periodic four-band cone with a mass gradient,
   `h = (sin k_x, sin k_y, sin k_z, μ0 + g0 Σ sin k_i + Σ (1 - cos k_i))`, `S` the `q^2` coefficient (`q` along `x`)
   of its scalar response and of its link response (current along `y`), the shifted trapezoid on `N^3` against
   `N = 224`, beside the stake's law `3 · 2 P (δN)^{1/2} e^{-δN}`:

   | model | strip `δ` | `δN` | measured error / the stake's law, scalar | the same, link |
   |---|---|---|---|---|
   | `μ0 = 0.45`, `g0 = 1` | `0.1696` | 5.4 to 21.7 | `0.07, 0.01, 0.012, 0.006, 4.5e-3, 3.6e-3, 2.0e-3` | `0.18, 0.03, 0.023, 0.019, 1.6e-3, 0.019, 0.061` |
   | `μ0 = 0.38`, `g0 = 1.333` | `0.0956` | 3.1 to 12.2 | `0.033, 3.0e-3, 0.011, 0.012, 3.0e-4, 4.9e-3, 4.1e-3` | `0.016, 0.21, 0.27, 0.20, 0.026, 0.12, 0.17` |

   (`N = 32, 48, 64, 80, 96, 112, 128`.) The error is `3e-4` to `0.27` of the law, and it is not monotone in `N`
   (`4.7e-8` at `N = 96`, `1.8e-7` at `112`, second model, scalar).

## The eight items

**1. Equivalence.** `D0` as HAND-6 defines it is HAND-5's quantity, the `q -> 0` limit of `Delta(q)`. The zone
integral of the point is even in `q` (the filled-filled pair, assigned to `+q` only, is symmetric under exchanging
its two filled states, by the cyclic trace, so `∫ I(k; q) = ∫ I(k; -q)` by the shift `k -> k - q` on the torus), so
`Delta(q) = (2 π)^-3 ∫ R d^3 k` with `R` built from `I_even`. The order of limits moves exactly one constant: matched
at `|k| = ρ` with `q << ρ << 1`, the outer region gives `PV ∫ S` and the inner one `∫_{|u| < U} Φ`, their `O(ρ^2)` and
`O(q^2 / ρ^2)` pieces are one expansion and cancel, and `lim_{q -> 0} Delta = (2 π)^-3 PV_O ∫ S + C_O`. Two parts of the
prescription carry weight and the stake fixes both: the excision is a sphere about the origin (a cube moves the
transverse value by 21 `b`, computed above), and the `q = 0` term is subtracted at the filled state's own `k` (the
survey's section 2: a shift `s q` of its argument adds `(s^2 q^2 / 2) ∂_i ∂_j F_0`, a finite constant). A shift of the
ball's centre by `s q` does not move `C_O`: the shell it adds has width `s (n·e)` at radius `U` and carries `f / |u|^3`,
so its integral is `(s / U) ∫ dΩ (n·e) f = 0` by parity, and `O(1/U^2)` after.

*The derivation of `C_O`, done again.* Per block and per frame the origin is one Weyl cone of unit speed, lower band
filled (HAND-5's division by `2 N_f`, the survey's inner-limit table at `λ = 0` and `0.5`). With `q = q e`,
`k1 = |k|`, `k2 = |k + q|`, `s = k1 + k2`, `d = k1 - k2`, `d^3 k = 2 π k1 k2 dk1 dk2 / q`, region `|d| <= q <= s`, the
sphere `k1 < Λ`, and `k -> -k` making the two signs `±q` equal:

- scalar, `q` along `a`: `1 - n·m = (q^2 - d^2) / (2 k1 k2)`, so
  `Z_E = (π / (2 q^3)) (2 π)^-3 ∫_{-q}^{q} (q^2 - d^2) ln ((2Λ - d) / q) dd = ln (2Λ/q) / (12 π^2) + O(q^2 / Λ^2)`;
- link `A_a`, `q` along `j ⊥ a`: the azimuthal mean of `M` gives `k1 k2 ⟨M⟩ / s = s/8 - (d^2 + q^2) / (8 s) + s d^2 / (8 q^2)`
  per sign (the survey's form, halved for one sign); over the sphere
  `∫ M / (k1 + k2) = (2π/3) Λ^2 - π q^2 / 10 - (π q^2 / 3) ln (2Λ/q)`, and the `q = 0` subtraction
  `∫_{k1 < Λ} (1 - n_a^2) / (2 k1) = (2π/3) Λ^2` takes the `Λ^2` exactly; with `Z_B = -(2 / q^2) (2 π)^-3 [...]`,
  `Z_B = ln (2Λ/q) / (12 π^2) + 1 / (40 π^2)`;
- longitudinal, `q` along `a`: `k1 k2 ⟨M⟩ / s = (s/4)(1 - d^2 / q^2)` per sign, the sphere's integral less the
  subtraction is `-(2π/15) q^2` with no `Λ` left, and `Z_long = 1 / (30 π^2)` at every `Λ` (which is why the survey's
  ball integral reads it "at every `U`").

So `C_O = Z_E - Z_B = -1/(40 π^2)` and `C_long = 1/(30 π^2)`, and the spherical integral above agrees to `1e-10`.
Sign and factor against HAND-1: `Z_E = -E2[φ] / (N_f q^2)`, `Z_B = +E2[A_a] / (N_f q^2)` (HAND-1 section 2), halved for
the block (HAND-5 section 2), with `E2` the second-order shift, negative for the scalar; so `Z_E`'s per-mode integrand
is `+Σ_± (1 - n·m) / (2 (|k| + |k±q|))` and `Z_B`'s is `-[Σ_± M / (|k| + |k±q|) - (1 - n_a^2) / |k|]`, and
`Delta = Z_E - Z_B`. The survey's table (`-q (I_φ,even - I_φ,0) / 6 -> Φ_E`, `+q (I_A,even - I_A,0) / 6 -> Φ_B`, to
`3.5e-7` at `q = 5e-4`) ties these signs and the `6` to the certified point. Sign, factor and prescription match.

**2. The origin's expansion.** The principal value on spheres is finite: `f` has mean zero (`2.6e-17` on the rule
above) and the rest of `S` is `O(1/|k|)`. It is not independent of the prescription (item 1: 21 `b` for a cube); with
the sphere in the filled state's `k`, on which `C_O` is derived, `D0` is fixed. The first correction, `g(n) / |k|`,
gives `r^2 ∫ dΩ S = 4π ⟨g⟩ r + O(r^3)` in the ball, smooth and taken exactly by the radial rule: a finite part of
`D0`, no error. It also puts `c q^2 ln (1/q)` in `Delta(q)` (item 8), which the zero-momentum read never sees. The
Richardson pair at `h = |k| / 64` leaves a remainder homogeneous of degree `-3` whose spherical mean is not zero; over
the ball it accumulates as `ln (0.9 / r_1) = 8.5` times about `1e-9`, and G-Z3's step halving reads it. G-Z2 (i)'s bar:
S1.

**3. Analyticity and the grid.** The grid carries no principal value. The radial partition puts the origin in the
ball, where the angular rule (exact on `f`'s degree 4) realises the principal value sphere by sphere, and the
exterior `(1 - ψ) S` vanishes as `erfc(9)/2 = 2e-37` at the origin; the origin cone's complex set `k·k = 0` enters the
exterior with weight `e^{-81}`, and the partition's growth off the real axis is `e^{(δ/0.05)^2} = 6.6` at `Im = δ`. So
the exterior is periodic-analytic in the strip the near-closings set, and the rate `e^{-δN}` holds. The prefactor:
the stake's `(δN)^{1/2}` is the one-dimensional form for a peak of order `3/2`. For a massive cone `S`'s peaks are of
order `5/2` at the complex zero (scalar, `q` along `e`: `S_φ = (E^2 - k_e^2) / (2 E^5)`) and the link's carries an
`E^{-7}` part (`S_B = [(3/2)(k_e^2 + k_a^2) E^2 - 5 k_e^2 k_a^2 - E^4] / E^7`; both derived here for one massive Dirac
cone, and each twice the survey's per-cone form at zero mass, the Dirac cone being two Weyl cones), and in three
dimensions a peak of order `α` aliases as `(δN)^{α - 2}`. Measured on the
synthetic cone the error is `3e-4` to `0.27` of the stake's law: the forecast is conservative (N7). Other non-analytic
sets at `λ = 1`: none.
- Closings: none in `(0.794481, π/3)`; `λ = 1` is `0.047` below the corners' second closing, and that nearness is what
  narrows the strip to `0.0687`.
- Band touchings: the two filled bands are degenerate at every `k` (both spin sectors have `cos Φ = cos ω cos m`), but
  the projector onto the pair, `[1 - (cos ω sin m τ_x + (v·σ) τ_z) / sin Φ] / 2`, is entire in `cos ω`, `v`, `m` and
  analytic where `sin Φ ≠ 0`; the per-sector construction's branch (`|v| <= 1e-14`) is met only at nodes, which the
  shifted grid (`N ≡ 0 mod 4`) and the ball never hold.
- The product-negative near-closings are `π`-gaps (`Φ ≈ π - 0.111`); `sin^2 Φ` and `min (Φ, π - Φ)` cover them.
- HAND-1's ridges: lifted, by a bound and not only by the survey's samples (the paragraph below).

*The ridges.* At `λ = 0` (HAND-1's `DRIVE3_POINTWISE2.txt`, `SPEC_HAND1_DRIVE_AMEND5.md`) a ridge is large and
narrow, not non-analytic: `|f| / q^2` is `3e3` to `2e4` against a median of 2 because the beat's own gap runs at
`0.010` to `0.075` along the valley floor, which is small and not zero. The integrand is analytic there with a strip of
the order of that gap, and non-analytic only at the massless nodes the ridges end on (`±π/3`, `±2π/3`, `±θ`). At the
window's strengths the ridge is neither. The four-band half-gap has a pointwise lower bound: `cos Φ = cos ω cos m`
gives `|cos Φ| <= |cos m|` and `<= |cos ω|`, so `min (Φ, π - Φ) >= max (dist (ω, π Z), dist (m, π Z))` at every
mode, `m = λ G / 3`. `G` depends on neither `λ` nor the beat's gap. On HAND-1's recorded ridge points it is `3.77` to
`4.80` (`n1 + (-0.113, 0.425, -0.425)`: `4.307`; `n5 + (0.413, -0.100, -0.388)`: `4.224`; the polished off-axis end:
`4.803`), between the end nodes' `3.5` and `4.858`. Every low-beat-gap point the survey found on its `96^3` grid
away from the nodes has `G` in `[3.57, 5.85]` (its four-band gap `>= 1.19` at `λ = 1`). So on the floor the half-gap
is at least `dist (λ G / 3, π Z) >= 0.96` at `λ = 0.82`, `1.05` at `0.90` and `1.17` at `1`. The denominators there
are at most `1 / (2 sin 0.96) = 0.61`, the projector's `1 / sin Φ` at most `1.22`, and `S`'s scale, `Φ^-3`, is about 1,
below the zone's median. The floor's `m` can reach `π Z` only where `λ G / 3 = π`, which needs `λ >= 1.61` for
`G <= 5.85`, and never in `(0, 1]`; the ridges return as `λ -> 0` (`m -> 0`), as the survey says. The four-band gap's
minimum is not on a ridge. It is at the eight near-closings, `0.107` off the corners, which no ridge ends on. Both
parts of the bound are small there: the corner cone's beat gap near the node, and `dist (m, π Z)` with `m = 6` against
`2π`. The stake's error estimate covers the ridges three ways. G-Z0's strip is taken over the `3 x 48^2` line family,
which crosses every valley (median strip `0.537`; the minimum `0.0687` is the near-closings'). G-Z3 reads the
actual error. G-Z8 (i), once read off the origin (B1), turns red at any evaluated point where the four-band gap falls
below `0.99 × 0.11104`. A ridge at strip near `0.4` enters the grid at `N = 288` as `e^{-115}` of its weight. HAND-5's
cost law (the same points at `q = 0.035` and `0.00625` at one `r`, `COST_AMEND1.txt`) says the adaptive rule's costly
features keep their shape in `q`. The near-closings and the origin's cone do, so the law is no evidence of ridges at
`λ = 1`. A pointwise ridge map at `λ = 1` is not needed for HAND-6. If wanted, it is band structure only: the beat gap
and the four-band gap at HAND-1's recorded ridge points, on the referee (N8).
- The torus distance's cut locus (`|k_i| >= π`) sits where `1 - ψ` is `1` within `e^{-(2.69/0.05)^2}`, and the step
  rule's kink at `|k|_T = 0.0625` where `1 - ψ = 3.0e-28`; in the ball the kink is a `C^0` kink in a `1e-8` remainder.

**4. Gates and plants.** M1, M2, M3, B2. G-Z2 (iii) is an end-to-end gate of the prescription and of `C_long`: a
correct instrument passes it (a longitudinal static link is pure gauge up to the mixed hops, `LinkRead.spectrum_kept`
with `turnOp_dress` for the mass's turns; HAND-1 stage 1 read `E2 / (3 q^2) = 2.1e-8` at `q = 0.05` and a ratio
`3.05` to `3.12` against the `q^4 ln (1/q)` law's `3.074`), a wrong `C_long` fails it (P-Z2b, 169 `b`), and a cube
excision fails it by 426 times its bar. It never reads `C_O`. G-Z4 ties `S`'s normalisation and node table at
`λ = 0` to the record's derived `L = -1.845477` (`ConeCount.all_36`), not to stage 1's measured `-1.92640`; no gate
ties `D0` to a recorded value, and none exists at `λ > 0`.

**5. Bar and branches.** Light's error is derived and below the bar: G-Z3's forecast at `λ = 1` gives
`N_gamma = 3.5e-7`, 19 times below `b/3`, and the synthetic test puts the law on the safe side; with the electron's
Route R error below `b/3` (HAND-5's G-W5) the error of `d` is at most `2b/3`. The cells at `λ = 1` partition the line.
The forced zeros hold: the signs at the closings are `(-1)^n` times the `λ = 0` weights, exact at `(π, π, π)` and
`(π, π, 0)` (`∇m = 0` there), zero in total at the corners, and a few percent off at the orbit at `π - θ` with the sign
unchanged (N2); `delta_f` is continuous because `F` holds only the origin and the six points `±(π/3) e_a`, none of which
closes in `(0, π/3]` (`(π/3) e_a` closes at `λ = 6π/7`); and `delta_gamma` is continuous through `π/6`, where the eight
corners close at once with weights summing to zero, because each corner's local response is even in its mass
(`τ_z` conjugation flips the mass and its gradient, time reversal flips the gradient alone). So `d` changes sign in
`(0, π/8)` and in `(0.397241, 0.589049)`. The ladder handles a `λ*` in the window by interpolation or a bracket in
`(0.79448, 0.82)` and never across the closing; its signs carry no resolution (M4).

**6. The instrument.** The kernel tier is named and certified: `kernel_h5.wasm`, `3cb5be4c`, the digest of the file and
of `pins_hand5.sha256`, and the device layout through G-DWg (`4d98a42d`, branch `hand1/h5-light-gpu`). No new integrand
code: the driver evaluates the certified point and differences it; the driver is new code with its own specification
and twin (G-ZT), and the referee's exact derivative is new code (S2). `S` comes from finite differences, the Richardson
pair of even second differences at `h(k) = min (|k|_T / 64, 2^-10)` and `h/2`, five calls per field and axis. Its error:
truncation `(h / ρ_q)^4 / 4`, at most `1.5e-8` relative near the origin (`ρ_q = |k|`) and `1.0e-8` at the near-closings
(`ρ_q >= 0.0687`); rounding about `4e-12` relative near the origin and `1e-8` absolute elsewhere; G-Z1's bar
`1e-7 (1 + |S|)` stands 7 to 10 times above both. At `λ <= 1` every stencil point stays on the series side of `phi1` and
`phi2` (`|z| <= 0.5 · max |∂_j m| · 2^-10 = 0.5 · 1.732 · 9.77e-4 = 8.5e-4 < 1e-3`), so no stencil straddles a branch of
the certified point.

**7. Licences and wording.** No hedge word, and no "input", "setting", "fitted" or "put in" anywhere in the stake; the
word "fit" is used only for the record's light reads by fits (M-REFEREE-FIT-FORM), HAND-5's estimator, not the frame's
numbers. The regime paragraph is present and complete except as N1 and N4 say. RUNS is licensed two ways (S3).

**8. HAND-5.** Both claims hold against `HAND5_STAKE.md` and HAND-1's records, and neither turns HAND-5's light read
into a wrong number.
- *The window.* HAND-5's `q_max = 0.035` is `0.51` of the fixed-`k` Taylor radius `0.0687` at the near-closings, as
  the survey says. The fit reads the zone-integrated `Delta(q)`, whose threshold is the pinch at about twice that,
  `0.137`, where the window sits at `0.26`; the truncation after `q^4` moves the six-point `D0` by `1.1e-9` per unit of
  the `q^6` coefficient (about `7.5e-7` per near-closing peak left unmatched by its opposite-sign partner, on the
  massive-cone form), inside HAND-5's bars, and the six-against-five spread reads the same size. HAND-5's G-W0 clause
  `q* >= 8 q_max` is met only as staked, at the nodes (`0.2832` against `0.280`, `CHECKS_MATRIX.txt`); taken at the
  gap's minima it is not met (`8 q_max = 0.28` against `0.0687` for the series at fixed `k` and `0.137` for the zone
  integral).
- *The basis.* HAND-1's basis carries `D2l q^2 ln q` (HAND-1 section 2); HAND-5's at `λ = 1` is
  `D0 + D2 q^2 + D4 q^4 + L ln (1/q)` (HAND-5 section 2), and the origin's cone puts `c q^2 ln (1/q)` in `Delta(q)`.
  Per unit `c`, the six-point fit moves `D0` by `6.60e-4 c` and `L` by `-1.19e-4 c`, and `|D0(6) - D0(5)| = 2.16e-4 c`;
  so HAND-5's `N_gamma` (`3.24e-4 c`) equals the bias in `delta_gamma` (`3.30e-4 c`). The read is either right within
  its own `N_gamma <= b/3` or NOT READ (G-W5 red for `|c| > 0.021`; `N_L` red for `|c| > 0.032`), and a spurious RUNS
  needs `|c| > 0.066`, where G-W5 is already red.

## Findings

### B: blocking

**B1. G-Z8 (i) is red on a correct instrument.** New in `3661f1a1`.
- *The stake:* "(i) at every point the read evaluates (grid, ball, steps), the four-band gap `min (Φ, π - Φ)` is at
  least `0.99` of G-Z0's smallest gap (`0.11104` at `λ = 1`)".
- *Evidence:* the origin is massless at every strength (`ReadLaw.law_zero_iff`, `NoLogAtOne.massless_at_one`), and
  near it `Φ = 3 |k|` a beat (G-W0's origin speed, one cell a frame). So `Φ < 0.1099` wherever `|k| < 0.0366`: 11 of
  the 48 radial nodes of the ball's panel `[0, 0.3]` (from `1.8e-4`), each with all 4,608 angular nodes, and the
  grid's eight points nearest the origin (`|k| = 0.0189`, `Φ = 0.057`, at `N = 288`). G-Z0 takes the minima "off the
  origin"; G-Z8 (i) does not. The survey's section 12 has the same words. As written every read is NOT READ.
- *Fix:* read (i) at every point with `|k|_T >= 0.1` (where the origin's own cone has `Φ >= 0.3`), and say that the
  origin is held by G-Z2 and by the principal value; the bound `4.56` on the denominators is the bound off it. Its
  plant is in M2.

**B2. P-Z9 cannot be caught in the stake's own order of outcomes.** Also in `8d81ba9c`.
- *The stake:* "P-Z9: `1 / (6 |k|^3)` added to `S` within the origin's ball ... Outcome 2 must fire", and "Outcomes:
  exactly one, taken in this order ... 1. NOT READ. A gate is red, a plant is not caught".
- *Evidence:* added to `S` within the ball, the plant reaches G-Z2 (i)'s points (`r^3 S - f = 1/6` against
  `4 r^2 = 4e-4` at `r = 0.01`) and the ball's radial rule: the planted `(2π/3) / r` gives `D0` at 48 and at 36 radial
  nodes differing by `4.8e-3` (smallest node `1.8e-4` against `3.3e-4`), against G-Z3's `4.4e-6`. G-Z2 and G-Z3 go
  red, outcome 1 is taken, and outcome 2 never fires; an uncaught plant is itself outcome 1. HAND-5's P-W6 acts in the
  reader on `Z_E`'s values after the integrals, and HAND-1 amendment 4 restated P-H6 that way.
- *Fix:* P-Z9 in the reader: `1/6` added to the angular means `r^3 ∫ dΩ S` at the ball's two smallest radial nodes,
  every gate read on the unplanted lines; the outcome-2 test must fire (planted `μ_O = 1/(12 π^2) = 8.4e-3`, the
  test's left side `0.072` against `b/3 = 6.7e-6`).

### M: major

**M1. No gate convicts a wrong transverse origin constant.** Also in `8d81ba9c`.
- *The stake:* "P-Z2b: both origin's constants taken as `0` in the reader. G-Z2 (iii) must fail"; G-Z2 (iii) reads
  `Z_long`.
- *Evidence:* G-Z2 (iii) reads `C_long` only. `C_O` enters every `D0`, and with `C_O` dropped, its sign flipped, or
  the electron's `1/(24 π^2)` in its place, and `C_long` right, every gate stays green while `delta_gamma` moves by
  `1.27e-3` (63 `b`), `2.53e-3` or `3.38e-3`. The number is right (item 1, derived again and integrated to `1e-10`);
  what is missing is its gate.
- *Fix:* G-Z2 (iv): the referee integrates `Φ_E - Φ_B` and the longitudinal `Φ` over `|u| < U` at `U = 24, 48, 96`,
  extrapolates in `U^-2` (the steps fall by `4.00`) and matches `C_O` and `C_long` within `1e-9`. With G-Z2 (ii) (the
  point's inner limit is `Φ`) it closes the chain from the point to the constant. Plant P-Z2c: `C_O = +1/(40 π^2)` with
  `C_long` kept; G-Z2 (iv) must fail, by `5.07e-3`. Beside it, reported and deciding nothing, one end-to-end line at a
  wide-strip ladder strength (`0.86`, strip `0.1908`, `N = 128`): `Delta(q)` at `q = 0.01` and `0.005` on the same
  layout with the ball's radial panels resolving `|k| ~ q`, extrapolated in `q^2` and set against `D0`. The
  extrapolation leaves `c q^2 ln 2 / 3 = 2.3e-5 c` beside `D0` (`2.3e-8` for `c ~ 1e-3`), against `C_O = 2.5e-3`: it reads
  the route's constant at the definition HAND-1 and HAND-5 read.

**M2. Three gates carry no plant.** G-Z2 (ii) and G-Z0 also in `8d81ba9c`.
- *The rule:* "Every gate has a planted fault that it must convict" (`CLAUDE.md`, How a campaign runs, 5). The plants
  are P-ZT, P-Z1, P-Z2a, P-Z2b, P-Z3, P-Z4, P-Z5a, P-Z5b, P-Z6, P-Z7, P-Z8, P-Z9; none convicts G-Z0, G-Z2 (ii) or
  G-Z8 (i).
- *Fix:* G-Z0 and G-Z8 (i): the read strength moved onto the closing `0.794481` (the gap at the closing node `2e-6`,
  section 8), which must make G-Z0 NOT READ at that strength and turn G-Z8 (i) red. G-Z2 (ii): the link's `q = 0` term
  subtracted at `k + q e_j / 2` (the survey's representation shift), which moves `q (I_A,even - I_A,0) / 6` off `Φ_B` by
  `O(1)` at `|u| <= 1.2` and must fail `2 q^2`.

**M3. P-Z3's failing number rests on a law that overstates the alias.** Also in `8d81ba9c`.
- *The stake:* "P-Z3: `N'` taken as `N / 2`. G-Z3 must fail (forecast `|D0(144) - D0(288)| ≈ 3.8e-4` at `λ = 1`)."
- *Evidence:* the law counts `P = 0.4` "with no cancellation". On the synthetic cone the measured error at
  `δN = 9` to `11` is `3e-4` to `0.12` of the law, and the eight near-closings come in two sets of opposite node sign
  (product positive, `s = +1`, gap `0.11178`; product negative, `s = -1`, gap `0.11104`) whose peaks enter with
  opposite signs. The planted difference is then `1e-7` to `5e-5` before that cancellation, against G-Z3's
  `|ΔD0| <= 4.4e-6`: the plant can stay uncaught, which is outcome 1. As a forecast of the read's own error the same
  law is on the safe side.
- *Fix:* P-Z3 with `δN' <= 3` (`N' = 32` at `λ = 1`, `δN' = 2.2`). On the synthetic cone the error at `δN = 3.1` is
  `8e-3` to `1.6e-2` of `P`, and larger at `2.2`; with `P = 0.4` the planted difference is above `3e-3`, and it stays
  above G-Z3's bar if the two corner sets cancel to 1 %.

**M4. The ladder's signs carry no resolution, and one reading outruns five samples.** New in `3661f1a1` (the
ladder's earlier form had the same sign rule).
- *The stake:* "then `sign d` at `λ = 0.82, 0.86, 0.90, 0.95, 1`. Exactly one branch"; "**BELOW THE CLOSING OR ABOVE 1**
  | `d < 0` at every ladder strength | no zero of `d` in the window"; the electron at the ladder strengths "read on
  HAND-5's certified electron instrument at level 3, with level 2 beside it".
- *Evidence:* a sign is taken whatever `|d|` is. Light's error at a ladder strength is `N_gamma <= b/3` (G-Z3); the
  electron's there has no bound in the stake, and at `λ = 0` level 3 and level 2 differ by `4.4e-5` (2.2 `b`), level 3
  and level 4 by `6e-7` (`HAND6_STAKE.md` section 8). A `|d|` inside the sum gives a sign the read does not fix, and
  the branch turns on it. Five samples do not exclude two zeros between adjacent strengths, or a crossing and a return
  inside `(0.79448, 0.82)`.
- *Fix:* a sign at a ladder strength is taken when `|d| > N_gamma(λ) + e_f(λ)`, `e_f` the electron's
  `|level 4 - level 3|` there (or level 3 against level 2 with that bar stated); otherwise the strength is unresolved,
  and a third branch, **UNRESOLVED**, fires when any ladder sign is. BELOW's reading: "no sign change at the ladder's
  strengths".

### S: should fix

**S1. G-Z2 (i)'s bar was read at `λ <= 0.5` on fewer directions.** "`max |r^3 S_{j,a}(r n) - f_{j,a}(n)| <= 4 r^2` ...
on 98 directions." The survey's table gives the scalar's and the link's coefficients of `r^2` separately on 12 to 24
directions: `1.43` and `1.24` at `λ = 0`, `1.45` and `1.29` at `λ = 0.5`. Carried in `λ^2` to `λ = 1` they are `1.51`
and `1.44`, and if the two maxima share a direction the combination reaches `2.95 r^2`: a margin of `1.36` on `4 r^2`,
before the maximum over 98 directions. A red G-Z2 (i) from a correct instrument is NOT READ. *Fix:* the referee holds
the forms; it gives the `r^2` coefficient of `r^3 S - f` on the 98 directions at each strength read, and the bar is
twice its maximum; or the clause reads the fall by 3 and the `r^2`-extrapolated `r^3 S` against `f` within `1e-6`.

**S2. The referee's exact second derivative has no named method and no plant.** "The mathematics referee
`holon_unify::hand6` ... `S` by exact second-order differentiation in `q` of `hand5::pol_integrand_f`." That function is
`f64` code with branches (`phi1`'s series below `|z| = 1e-3`, `phi2`'s below `1e-2`, the projector's `1e-14` cuts), so its
exact derivative is new referee code. G-Z1 compares two independent computations and a fault in either turns it red,
which is the safe side. *Fix:* name the method (a second-order jet in `q` along `e` through `pol_integrand_f` made
generic in its scalar type; at `q = 0` every branch is on its series side, exact through `z^4`), state item 6's
stencil bound (`8.5e-4 < 1e-3`), and give the jet a plant G-Z1 must convict (its second-order part of `phi1` dropped).

**S3. RUNS is licensed two ways.** Section 5: "Outcome 2 is the instrument's failure"; section 7: "RUNS or TWO: the
carrier gives light no one price at one loop at `λ = 1`." With `μ_O = 0` from `origin_cancels` (`V = I`, constructed by
G-W0) and an angular rule exact on `f`, RUNS fires only through a wrong instrument. *Fix:* section 7, "RUNS: the
instrument's origin is not the carrier's, and no statement about light's price is made. TWO: the carrier gives light
two prices at one loop at `λ = 1`."

**S4. HAND-5's pointwise gates at the ladder's strengths are not on the record.** G-Z0: "HAND-5's pointwise gates green
on the record (`CHECKS_MATRIX.txt`: G-W0, G-W3, G-W8, G-W9 at `λ = 1`, `1/4`, `1/16`, `1/64`)". The record has G-W0, G-W8,
G-W9 at those four strengths and G-W3 at `λ = 1` only, and none at `0.82`, `0.86`, `0.90`, `0.95`. *Fix:* read G-W0,
G-W3, G-W8, G-W9 on the referee's matrices at each ladder strength before its integrals (`examples/hand5_checks.rs`), and
quote G-W3's strengths as the record has them.

### N: notes

**N1.** "Gap" in G-Z0 and G-Z8 is the half-gap `min (Φ, π - Φ)` (`0.11104` at `λ = 1`); HAND-5's record prints the node
gap whole (`0.5664 = 2 × 0.2832`), and section 8 quotes both. One definition in section 2.

**N2.** At the orbit at `π - θ` the mass has a gradient: `∂_a G = ε_a (4 sin θ - 2 sin 2θ) = 0.529 ε_a`, `|∇m| = 0.305 λ`,
`0.121` at `0.397241` and `0.242` at `0.794481`. At the closing that cone's velocity matrix is the 4 by 3 `(J; ∇m^T) / 3`,
and its weight, `+10.0388` at `0.397241` and `-10.0388` at `0.794481` in section 5, changes by a few percent; the sign,
all section 5 uses, is unchanged. At `(π, π, π)` and
`(π, π, 0)` `∇m = 0` and the weights are exact; at the corners the sum is zero by symmetry.

**N3.** The count leaves out G-Z3's step-halved line. With `S(h/2)` reused it is 24 more calls a point
(`I(k; ±h/4 e)` on twelve combinations) on the layout it is read on; name that layout and put it in the count
M-CHEAPER-THAN-ITS-PRICE pins.

**N4.** The regime paragraph: the ladder's electron is level 3 where `λ = 1`'s is levels 3 and 4; the device layout is
the register layout's second form (`0d99acd9`, G-DWg `4d98a42d`), while the count quotes the first form's rates.

**N5.** P-Z5a names its threshold (`10 b / 30`) and not its expected `|m0|`; the referee can give it on the `N = 64`
layout before the read.

**N6.** One line under G-Z2 (iii) records its reach: a cube excision moves the transverse value by `-4.26e-4` and the
longitudinal by `-8.52e-4`, which G-Z2 (iii) convicts at 426 times its bar.

**N7.** G-Z3's forecast: "the `(δN)^{1/2}` from `S`'s `Φ^-3` peaks" is the one-dimensional form of an order-`3/2` peak
(item 3); the forecast stands as conservative on the measurement, and the text can say so. The alias oscillates with
`N`, so the difference of two grids can understate the finer grid's error at a coincidence of phase; a third grid,
`N'' = N - 64`, with `N_gamma` taken on the larger of the two differences, closes it.

**N8.** The stake's count says the ridges are "lifted at `λ = 1` to a four-band gap of `1.17` and more (survey section
11), so no ridge crosses the grid in the window". That rests on the survey's samples. The bound
`min (Φ, π - Φ) >= max (dist (ω, π Z), dist (λ G / 3, π Z))` (item 3) makes it a statement: on the floor's `G` range,
`[3.57, 5.85]`, the floor's half-gap is at least `0.96` on the whole window. State the bound in section 5, and let the
referee read it at HAND-1's recorded ridge points as a clause of G-Z0. The bound is two lines from `cos Φ = cos ω cos m`.

## Verdict

FIX, THEN FREEZE. The route stands: `D0 = (2 π)^-3 PV ∫ S d^3 k + C_O` is HAND-5's `q -> 0` limit of `Delta(q)`
exactly, with the sphere in the filled state's momentum as its prescription; `C_O = -1/(40 π^2)` and
`C_long = 1/(30 π^2)` are derived again here in closed form and by a spherical integral to `1e-10`; the origin's
expansion and the grid's analyticity hold at `λ = 1` with no other singular set; the forced sign changes of `d` below the
closing hold; and the instrument is the certified point with no new integrand code, its finite differences inside their
gate by a factor 7 to 10. Two defects stop a read as written: G-Z8 (i) is red at the massless origin (B1), and P-Z9
cannot fire through the outcome order (B2). Four majors follow: no gate on `C_O` (M1), three gates without plants (M2),
P-Z3's margin (M3), and the ladder's unresolved signs (M4). Each has a fix of a few lines; applied in one pass, the stake
can freeze without another review. On HAND-5: its window and its missing `q^2 ln q` term leave its light read either
right within its own `N_gamma` or NOT READ.
