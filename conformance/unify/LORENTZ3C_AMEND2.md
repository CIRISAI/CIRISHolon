# LORENTZ-3C, amendment 2: a fourth arm, the photon's first band

2026-12-03, before any integral of the run; revised once after review (`r-3c`, `REPORT4`: proceed after
three edits, all taken: CP6 became the gate CG3g with two real plants, S10's bar, which gates end which
reading). Arms K, V and N, their gates, plants, stakes and outcome
are unchanged. This adds arm F with its own stake and its own outcome.

## 1. Why

Photon W's phase is `w_B(l) = 2 asin(sqrt(1 - s^2))`, `s(l) = (1/2) Re tr U_list(l/2)`. It rises from `0` at
`l = 0` to `pi`, the top of its band, on the surface `s = 0`, and folds back beyond it. The fold is what
puts soft points at `+-(2 pi / 3) e_a`. On an axis `U_beat(k e_a) = exp(-3 i k sigma_a)`, so the fold is at
`l_a = pi / 3`: arm K's face centre. Off the axes it is not the cube's face. Measured on 3,000 rays from
the origin (pointwise, the walk matrix only): every ray crosses `s = 0` exactly once inside the cube, at a
distance between `1.047207` and `1.065565` (`pi / 3 = 1.047198`); on the face diagonals at `|l_a| = 0.2387 pi`,
on the body diagonals at `0.1958 pi`. `46 %` of the cube lies beyond the fold.

For the single frame's photon (`SPEC_L1_AMEND1.md`: `omq = prod cos^2(l_a / 2)`) the fold `w = pi` is where
a cosine vanishes: the zone's own faces. So "the photon in its first band" is LORENTZ-1Q's centred cut
on the frame, and on the beat it is a region the photon fixes by itself. Arm K's cube and arm V's cell
are fixed by distances to soft points, which is a choice of metric.

## 2. Arm F

**Region.** The first band `F = {l : s(l) > 0}`, the component holding `l = 0`. It lies inside arm K's
cube and is integrated as the cube with weight `1` where `s > 0` and `0` where `s < 0`, the lane's
integration lines cut exactly at `s = 0`. Its volume is about `4.961` (`0.0200` of the zone) by the rays.
It holds the soft point `l = 0` and no other; the six points `+-(pi / 3) e_a` lie on its boundary.

**Reading.** Photon W of `beat_list()`. Regulators, windows, settings, the rules for runs, settles, not
read, the value `X_F`, its floor `N` and alikeness are section 1's of the stake, unchanged.

**Gates added.** CG3f: the lane's band region against an independent CPU quadrature in spherical
coordinates (the fold's radius by root-finding on each ray): the volume, and `1/d` and `1/d^{3/2}` centred
at `0` and at `(pi / 3, 0, 0)`, `k = 0, 5, 7, 9`, to `1e-8`. CG8 applies to arm F with its bar. CG4 applies.

CG3g (the pieces add): with the weight reversed (`1` where `s < 0`, inside the cube), each piece of arm K
equals arm F's plus the reversed one's at each regulator to `1.2e-5` (six pieces' tolerances). It checks
the assembly; it cannot see a misplaced fold, since both pieces share the cut.

**Plants.** CP6: the fold displaced to `s = 0.02` (the volume moves by about `0.19`). Must fail CG3f.
CP7: the fold taken from the wrong list (`control_list()`'s `s`). Must fail CG3f.

**Which gates end which reading.** CG3f, CG3g, CG4 and CG8 on arm F, CP6 and CP7 decide F1 only. The
stake's shared gates (CG1, CG1v, CG2, CG2b, CG5 to CG7, CG9, S1) decide both Z1 and F1.

## 3. Staked

- **S8 (the first band settles; expected from the geometry).** Arm F settles on all three axes. `F` lies
  inside arm K's cube and holds no soft point but `l = 0`; only the value is unseen.
- **S9 (alike; blind).** Its three `x_j(Wb)` are alike.
- **S10 (the value; blind, no prediction; a record like S6).** `X_F` is reported with its `N_F`, and beside
  it `X_F / 3` against the single frame's `D_C = 0.0764796`. They agree if they differ by at most
  `N_F / 3 + 2.84e-3`; reported as met or not met. Nothing
  about `X_F` has been seen: no integral of the beat over the first band has been made at any regulator.

**Outcome of arm F, exactly one, in this order.** F1 no reading (a gate of the stake or CG3f fails, CP6
does not return, or the arm is not read). F3 an axis runs. F4 settles, not alike. F2 regulator-free and
alike, value `X_F`.

## 4. Two findings recorded, changing no rule

- **Which soft points carry a logarithm.** The stake calls a soft point doubly soft where `-l` is again
  a node. A local analysis made after the freeze sharpens it: a logarithm needs the photon soft and the
  walk matrix at `-l` equal to `+1`. In the zone that is `l = 0` and the six axis points; at the eight
  corners the matrix is `-1`. CG6 already measured zero at the corners.
- **The control list's nodes.** An exact solution of the node equations finds that `control_list()` has
  16 isolated nodes and two curves in the plane `k_0 = 0` (`cos k_1 cos k_2 = +-1/2`); `node_list` returns
  66 points because it samples the curves. Their soft images satisfy `cos(l_1 / 2) cos(l_2 / 2) = +-1/2`,
  which no point of arm K's cube does (there the product is `0.75` or more). CP4 stands as staked.
