# What fixes the strength of one speed, λ*: predictions before the locating read

Written and committed alone on 2026-12-14, before the read that locates the zero of `d` at `λ = 0.9400, 0.9450,
0.9475` reports. No value of that read has been seen.

## 1. What has been seen

HAND-6 (`HAND6_RESULTS.md`, amendments 1 to 5): on the walk's four-band carrier with the mass `m = λ G / 3` read once a
beat, `d = delta_gamma - delta_f` is `-8.0331e-2` (`λ = 0.82`), `-3.6086e-2` (`0.86`), `-1.5309e-2` (`0.90`),
`+1.1683e-3` (`0.95`), `+1.27773e-2` (`1`), the electron's `delta_f` from `0.022291809` to `0.021369930`. Linear
interpolation gives `λ* = 0.946455`. The interpolants through these five values place the zero at `0.945019` (quadratic
on `0.86, 0.90, 0.95`), `0.945899` (quadratic on `0.90, 0.95, 1`), `0.945592` (cubic on the four from `0.86`),
`0.946139` (quartic on all five): `λ* = 0.9457 ± 6e-4` from the ladder alone. The electron's price there is `0.021683`.

## 2. What `λ = 1` is on the record

`m = λ G / 3`; `G / 3` is the colour-axis read's leak summed over the beat's fifteen hops (`ReadLeak.beat_leak`). It
rests on the width zero (derived: `ReadWidth.one_bit_iff`, a record written whole into its cell), the colour axis
`s^2 = 1/3` (floor 4), and the leak taken as the mass angle, `μ = K`, one of the three forms that map a leak to a mass
(`HAND5_STAKE.md` section 7: `sin^2 μ = K`, `μ = K`, `Γ = -ln (1 - K)`), owed as campaign 100b. No derivation on the
record fixes `λ` at `1`.

## 3. Candidate (a): the strength lowered by its own price

`λ = 1 - (5/2) delta_f(λ)`, solved on the electron's ladder (quadratic in `λ`, five strengths): **`λ* = 0.945793`**.
With `c = 2` the same equation gives `0.956756`, with `c = 3` it gives `0.934772`; only `c = 5/2` lands in the bracket,
and no vertex count on the record gives `5/2`, so (a) is a candidate and not derived.
**Prediction: the located zero lies within `±2e-4` of `0.945793`. Outside `[0.945593, 0.945993]`, (a) is excluded.**

## 4. Closeness only, not derived

- `1 - ln 2 × 0.07873 = 0.945428` (one bit times the upkeep a beat).
- `1 - (8/3) × 0.0205139 = 0.945296`.
- `2 sqrt 2 / 3 = 0.942809`, `sqrt 0.9 = 0.948683`: each about `3e-3` from the bracket.
- `3 / π = 0.954930`, the cell's `0.9559` (a length in Planck units, CELL-BEAT-2), the closings `2π / M_9` and `6π / 7`:
  outside the bracket or not strengths.

None follows from a ruled principle; each is listed so that a hit by one of them is read as closeness, not as a
derivation.

## 5. The three forms of 100b at full strength, before any read

`K = G / 3` exceeds `1` on `98.72 %` of the zone (a `96^3` grid); at the nodes off the origin it is `7/6, 5/2, 8/3,
16/3, 8, 6, 6, 1.6193, 7.9085`.

- **`μ = K`** is HAND-6 at `λ = 1`, read: `d = +0.0127773`, LIGHT-SLOWER.
- **`sin^2 μ = K`** has no real `μ` where `K > 1`: not defined on `98.72 %` of the zone. **NOT DEFINED.**
- **`Γ = -ln (1 - K)`** has no real value where `K >= 1`: the same region. **NOT DEFINED.**

What the record says the leak is where `K > 1`: `ReadLeak.hop_keep` gives the kept weight of one hop followed by a
width-zero read along the spin's own direction, `1 - p_i`, `p_i = (1 - cos (w_i k_a)) / 3`. That read leaves the spin
on the colour axis, so the next hop leaks from `s^2 = 1/3` again, and a read after each hop keeps
`Π_i (1 - p_i)` over the beat. The beat's leak as a weight is `K_b = 1 - Π_i (1 - p_i)`, in `[0, 1)` at every mode, and
`G / 3 = Σ_i p_i` is its first order (`beat_leak`). On `K_b` (HAND-8 stakes these):

- **`μ = K_b`**: node half-gaps `0.7589` (`(π/3) e_a`), `0.9688`, `0.9877`, `0.9998`, `1.0000`, `0.9997`, `0.9997`,
  `0.8295`, `1.0000`; all nodes gapped, none near a closing; equal to `G / 3` at second order at the origin. No sign of
  `d` is forecast.
- **`sin^2 μ = K_b`**: at the origin `K_b = (4/3) |k|^2 + O(|k|^4)`, so `μ = (2/√3) |k|`, a mass linear in `|k|`. With
  `cos Φ = cos ω cos m` and `ω = 3 |k|` a beat, the origin's cone moves at `sqrt (9 + 4/3) / 3 = 1.0715` cells a
  frame, above one cell a frame (step 1), and `sqrt (G)` is not a sum of hops. It is not a mass of the walk:
  **NOT DEFINED.**
- **`Γ = -ln (1 - K_b) = -Σ_i ln (1 - p_i)`**: the beat's decay rate, defined everywhere (`p_i <= 2/3`), at least
  `G / 3` at every mode, equal to it at second order at the origin; node half-gaps `1.4224`, `0.3241` (`(2π/3) e_a`, the
  smallest), `1.2529`, `0.6359`, `0.6170`, `1.2634`, `1.2634`, `1.3725`, `0.8269`. No sign of `d` is forecast.

misfits: M-BAR-FROM-THE-READ (the `±2e-4` window is set here before the locating read), M-SPINE-UNREAD (the spine's
leak, width and law are read in section 2 and section 5)

witness: `CIRISHolon.ReadLeak.beat_leak`, `CIRISHolon.ReadLeak.hop_keep`, `CIRISHolon.ReadWidth.one_bit_iff`,
`CIRISHolon.ReadLaw.law_is_subs`, `CIRISHolon.NoLogAtOne.orbitM_eq`
