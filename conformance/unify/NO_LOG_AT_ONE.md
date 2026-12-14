# NO-LOG-AT-ONE: at the walk's own strength the origin is the only massless node

witness: `NoLogAtOne.massless_at_one` (`lean/CIRISHolon/NoLogAtOne.lean`: 39 theorems, zero errors, no `sorry`; three
planted false statements refused, one error each). Spine: `ReadLaw.G` (the turning law), `MirrorCarrier.node_carrier`
and `MirrorCarrier.mix` (HAND-5's carrier at a node), `WilsonRead.gap_iff` (a zero level exactly at zero mass),
`ConeCount.origin_cancels`, `ConeCount.share`, `ConeCount.count` (the ten orbits of the 36 nodes,
`lorentz3c_runs/geometry/NODES.md`). HAND-5's mass `m(k) = lambda G(k) / 3` (`HAND5_STAKE.md`, section 2). Campaign 44.
No stake: nothing here is a read. It is a theorem about the mass HAND-5 stakes, at the beat's nodes.

misfits: M-PLANT-OBS, M-PLANT-SECTOR, M-VOLUME-SCALE. The sector the plant acts on is the Lean statement itself: each planted
statement is false, and the checker refuses each (the wrapped mass `8 - 2 pi` as the half-gap of `(pi, pi, pi)`; no
gap closing in `(pi/4, 1]`; the corners massless at `lambda = 1`). M-VOLUME-SCALE: "lattice" names Wilson's lattice in the prior
art, and no number here scales with a volume: every statement is at a node of the zone.

## The finding

**At `lambda = 1` every node of the beat but the origin is gapped, and the origin's cone has no logarithm: the count of
massless cones is the origin's alone, and its share is zero. Between `pi/4` and `1` exactly one gap closes, at the four
off-axis nodes `(pi - theta) epsilon`, at `lambda = 2 pi / (6 + 4 cos theta - 2 sin theta) = 0.79448`.**

## Proved

Smallest piece first.

1. **`G` is the same on an orbit.** `G` is a sum over the three axes of one even function,
   `4 (1 - cos x) + (1 - cos 2x)` (`gfun`, `G_eq_sum`, `gfun_neg`), so it is unchanged by signs and permutations of the
   components (`G_signed_perm`): one node of each of the ten orbits gives all 36 (`ConeCount.count_36`).
2. **The off-axis angle.** `sin theta = (sqrt 5 - 1) / 2` and `cos theta = sqrt (sin theta)` (`gs`, `gc`, `θn`,
   `sin_θn`, `cos_θn`, `cos_two_θn`, `gs_sq`, `gc_sq`; `0.6180 < sin theta < 0.61805`, `0.7861 < cos theta < 0.7862`).
3. **The masses at `lambda = 1`, exactly** (`rep`, `orbitM`, `orbitM_eq`, from `g_zero` to `g_θpi`):

| orbit | nodes | `G` | `m = G / 3` | half-gap, `dist (m, pi Z)` | value |
|---|---|---|---|---|---|
| origin | 1 | `0` | `0` | `0` | `0` |
| `(pi/3) e_a` | 6 | `7/2` | `7/6` | `7/6` | `1.1667` |
| `(2pi/3) e_a` | 6 | `15/2` | `5/2` | `pi - 5/2` | `0.6416` |
| `pi e_a` | 3 | `8` | `8/3` | `pi - 8/3` | `0.4749` |
| `(pi, pi, 0)` | 3 | `16` | `16/3` | `2 pi - 16/3` | `0.9499` |
| `(pi, pi, pi)` | 1 | `24` | `8` | `3 pi - 8` | `1.4248` |
| corners, product `+` | 4 | `18` | `6` | `2 pi - 6` | `0.2832` |
| corners, product `-` | 4 | `18` | `6` | `2 pi - 6` | `0.2832` |
| `theta epsilon` | 4 | `18 - 12 cos theta - 6 sin theta` | `6 - 4 cos theta - 2 sin theta` | `pi - m` | `1.5223` |
| `(pi - theta) epsilon` | 4 | `18 + 12 cos theta - 6 sin theta` | `6 + 4 cos theta - 2 sin theta` | `3 pi - m` | `1.5162` |

   The half-gap is the distance of `m` to `pi Z`, proved nearest and attained (`jBelow`, `between_at_one`, `nearest`,
   `μ`, `halfGap_pos`, `halfGap_nearest`, `halfGap_attained`; `M8_bounds`, `M9_bounds`).
4. **A gap closes exactly at `sin m = 0`.** The node's carrier `mix m` is a multiple of the identity exactly when
   `sin m = 0` (`mix_scalar_iff`): its two halves turn by `-m` and `+m`. At `lambda = 1` every orbit off the origin
   has `sin m != 0`, and `WilsonRead.gap_iff` refuses a zero level at its half-gap (`gapped_at_one`,
   `sin_ne_zero_between`).
5. **No logarithm at the walk's strength.** At `lambda = 1` the only massless orbit is the origin
   (`massless_at_one`). In `ConeCount`'s sense the count of massless cones is bit pattern `1`, the origin, and
   `ConeCount.share 1 = 0`, with the origin's electric and magnetic weights cancelling (`no_log_at_one`,
   `ConeCount.origin_cancels`).
6. **The closings.** For `0 < lambda <= 1` an orbit of mass `M` closes its gap exactly at `lambda = j pi / M` for
   whole `j >= 1` with `j pi <= M` (`closing_cases`, `one_le_of_pos`). Orbit by orbit (`closings`): `(pi, pi, pi)` at
   `pi/8 = 0.3927` and `pi/4 = 0.7854`; the corners at `pi/6 = 0.5236`; `(pi, pi, 0)` at `3 pi/16 = 0.5890`; the orbit
   at `pi - theta` at `pi / M_9 = 0.39724` and `2 pi / M_9 = 0.79448`, `M_9 = 6 + 4 cos theta - 2 sin theta`; the
   orbits `(pi/3) e_a`, `(2pi/3) e_a`, `pi e_a` and `theta epsilon` never.
7. **Above `pi/4`.** In `(pi/4, 1]` exactly one gap closes: the four nodes at `pi - theta`, at `2 pi / M_9`
   (`closing_above_quarter`).
8. **The wrapped mass.** `dist (m, 2 pi Z)` is zero in `(0, 1]` only at `(pi, pi, pi)` at `pi/4` and at the orbit at
   `pi - theta` at `2 pi / M_9` (`wrapped_zero`); at `pi/8`, `pi/6` and `3 pi/16` the gap closes with `m = pi`.

What the record supports, and what a full statement needs: `ConeCount` defines a node's logarithm for a massless cone
only, from its velocity matrix (`nodeE`, `nodeB`). The statement proved is that at `lambda = 1` the massless cones are
the origin's alone and their share is zero. That a gapped node contributes no logarithm to the coefficient `L` of
`L ln (1 / q)` needs a definition of a gapped cone's contribution (zero for `q` below its half-gap) and its proof from
the carrier.

## A ruling the research lead owns

HAND-5's section 2 prints the wrapped masses as `dist (m, 2 pi Z)`. The carrier's gap is `dist (m, pi Z)` (point 4:
the halves turn by `-m` and `+m`, and they meet at `m = pi` as at `m = 2 pi`). The two agree at the corners (`0.283`),
`(pi, pi, 0)` (`0.950`) and `(pi/3) e_a` (`1.167`), and differ elsewhere:

| orbit | HAND-5's `dist (m, 2 pi Z)` | the half-gap `dist (m, pi Z)` |
|---|---|---|
| `(pi, pi, pi)` | `1.717` | `1.425` |
| `(2pi/3) e_a` | `2.500` | `0.642` |
| `pi e_a` | `2.667` | `0.475` |
| `theta epsilon` | `1.619` | `1.522` |
| `(pi - theta) epsilon` | `1.626` | `1.516` |

HAND-5's list of closings, `pi/8`, `pi/6`, `3 pi/16`, `pi/4`, is the list of `m in pi Z` for `(pi, pi, pi)`, the corners
and `(pi, pi, 0)`. It omits the orbit at `pi - theta`, which closes at `pi / M_9 = 0.39724` and at `2 pi / M_9 = 0.79448`,
the second inside `(pi/4, 1]`. Which quantity the stake's reads use, and whether the ladder and the window need the
closing at `0.79448`, are the research lead's.

**Answered, 2026-12-13, by the lead session (a forced answer, not a ruling).** The gap is `dist (m, pi Z)`: it is
proved (`mix_scalar_iff`), so the reads use it. HAND-5's instrument already does: G-W0 takes each node's gap from the
carrier's own eigenphases, and at `lambda = 1` it prints the smallest node gap `0.5664` and `q* = 0.2832` at the
corners (`conformance/unify/hand5_runs/CHECKS_MATRIX.txt`), the half-gap above. So HAND-5's window and its read
stand as staked; only the prose of its section 2 carries the wrapped measure. The closing at `2 pi / M_9 = 0.79448`
lies between HAND-5's ladder points `1/4` and `1`, and no ladder point sits on a closing. A read of light's price as
a smooth function of the strength near the walk's strength is taken on `(0.79448, 1]`.

## A run

HAND-5 (campaign 44; `conformance/unify/HAND5_STAKE.md` on this branch) reads light's response at `lambda = 1` on the
four-band carrier; its read is in progress. The stake drafted as `hand6-draft` reads this file. The theorems here take
HAND-5's mass `m = lambda G / 3` as the stake defines it; the stake's carrier is what constructs the read.

## Planted false statements

Each was placed in a scratch copy of the file, after the true theorems, and checked with `lake env lean`. None is
committed.

| plant | statement | errors |
|---|---|---|
| N1 | the wrapped mass `8 - 2 pi` is the half-gap of `(pi, pi, pi)` | 1 (`linarith failed`) |
| N2 | no gap closes in `(pi/4, 1]` | 1 (application type mismatch) |
| N3 | at `lambda = 1` the corners are massless | 1 (`unsolved goals`) |

## Prior art

The off-axis nodes' golden angle, `sin theta = 1 / phi`, is `NODES.md`'s, exact over `Q(sqrt 5)`. A Wilson mass gapping
every lattice node but one is Wilson's (1974); a Dirac mass's gap closing at `m in pi Z` on a Floquet carrier is the
quasi-energy zone's `0` and `pi` gaps (Kitagawa, Berg, Rudner and Demler, 2010). `PRIOR_ART.md` is searched before any
page calls the closing at `0.79448` new.
