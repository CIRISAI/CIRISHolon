# LORENTZ3, amendment 3: the certificate's finding on the filling, and arm F's branch

`LORENTZ3_STAKE.md` and amendments 1 and 2 stand. This amendment records what the corrected integral
layer returns on the beat, which staked branch that is, and the diagnostic that pins the cause. It adds
no arm to the stake. Records: `lorentz3_runs/`.

## Arm F on the beat is branch B1: `A` carries a `1/mu` term

Forward beat, arm F, principal branch, the stake's filling (lower band of the beat matrix), fast path,
tolerance `1e-3`:

| `mu` | `A` | `mu A` | boxes at the depth cap |
|---|---|---|---|
| 0.2 | 1.945449 | 0.389 | 121,284 |
| 0.1 | 4.224020 | 0.422 | 121,380 |
| 0.05 | 9.907283 | 0.495 | 121,536 |
| 0.025 | 23.451842 | 0.586 | 121,712 |

`A` grows by `12.05` while `mu` falls by `8`. The single frame's `A` over the same range is `0.1586` to
`0.1787`. The reversed beat gives the same `A` to nine digits (`1.945449081`, `4.224019634`).

The subtraction term `(1/2) tr Sigma(1,0)` is zero, so the whole of `A (1 - Z)` is the self-energy at
rest just below the shell: `(1/2) tr Sigma(Z,0) = 0.8778, 1.0948, 1.3800, 1.6946` at the four `mu`. On
the single frame the same quantity is `0.0287, 0.0156, 0.0083, 0.0044`, falling with `mu`.

The stake named the cause before the run (section 3, "Aliased channel"): the surface
`omega_P(-l) + 3 w(l) = 0 mod 2 pi`. The instrument's weight on it: the integrand's mean on the surface
is `8.750` at `mu = 0.2` and `16.951` at `mu = 0.1`, against zone means `1.564` and `2.092`. The surface
peak doubles as `mu` halves.

By the stake's rule ("a `1/mu` term in `A` is B1") arm F gives **B1: no reading**. No speed shift on
the beat is read from this run.

## What the three-equal-frames certificate shows

`triple_list()` is three copies of the single frame. With the stake's filling it fails as the beat
does (the runs do not finish inside their time limit at tolerance `1e-3`). With the diagnostic switch
`LORENTZ3_FILL=frame`, which fills at each `k` the beat eigenvector closer to each frame's own lower
band, it returns the single frame:

| `mu` | `A`, three equal frames | `A`, single frame | difference |
|---|---|---|---|
| 0.2 | 0.1491499 | 0.1585553 | 0.0094 |
| 0.1 | 0.1589996 | 0.1639787 | 0.0050 |
| 0.05 | 0.1684262 | 0.1707919 | 0.0024 |
| 0.025 | 0.1774216 | 0.1786648 | 0.0012 |

The difference halves with `mu`, no box reaches the depth cap, and `(1/2) tr Sigma(Z,0)` falls with `mu`
at three times the single frame's value in the limit (`0.0673, 0.0412, 0.0234` against
`0.0287, 0.0156, 0.0083`: ratios `2.34, 2.64, 2.81`). On three equal frames the beat matrix's lower band
is the frame's upper band over `0.822` of the zone (where `3 Omega_f` lies between `pi` and `2 pi`), and
filling it opens the aliased channel there. With the frame's own states filled the channel's weight
cancels between the three frames.

So the integral layer is right, and on equal frames the aliased channel is an artifact of the filling.

## On the cycled beat the frames do not share a vacuum

`lorentz3_fill` on a `160^3` grid: on the cycled beat the frame-referred score lies within `0.25` of
one half over `0.808` of the zone. The beat's eigenvectors are not near any frame's band there: the
three frames, each with the same spectrum and different eigenvectors, do not commute, and no state is
every frame's lower band. The frame-referred switch has no clean meaning on the cycled beat (its runs
do not finish), and it is not an arm. The beat's two bands meet at quasi-energy `pi` at isolated points
(on an axis at `k = pi/3`, where the three frames commute).

## What is open (campaign 108)

The electron's speed on the cycled beat at one loop has no reading in arm F. The channel is a trade of
one whole beat of quasi-energy between the electron and a photon that keeps the frame clock, at photon
momenta of order one per cell. Campaign 108 asks which pairing of electron vacuum and photon clock
closes it on the cycled beat as the frame filling closes it on equal frames. Arm B of the stake (the
photon rebuilt on the beat clock, one field over the three frames) is its first run.

## Arm B, and the zone

The stake's arm B takes the photon's phase per beat as `w_P(l) = 2 omega_P(l/2)`. On the cycled beat
this has period `4 pi` in each `l_j`, not `2 pi` (`lorentz3_armb_probe`: a `2 pi` shift moves `cos w_P`
by up to `0.96`), so over the stake's zone `[-pi, pi]^3` arm B depends on where the zone is cut. Arm B
was not graded and is not run here. The stake's sentence that its denominator vanishes on a surface is
corrected: `sin(omega_P(l/2)) < 0.05` on `0.0006` of the zone, at isolated points.

The same check on the loop integrand itself found that arm F's integrand, and LORENTZ1's, repeat on
`4 pi` and not on `2 pi`: the half-cell hops carry the photon momentum through a quarter turn per `2 pi`
(pointwise difference `0.11` to `0.30` on the single frame at a `2 pi` shift, `3e-15` at `4 pi`). The
frozen stake names this as the inherited mismatch. The mean of the integrand over its eight `2 pi`
images repeats on `2 pi` to `1e-14` on the frame and on the beat. `LORENTZ1P_STAKE.md` takes the single
frame on that zone. Arm F's B1 does not rest on the cut: the aliased surface lies inside any zone.
