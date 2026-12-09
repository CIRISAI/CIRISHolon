# HAND-2, not staked: why a cut on the electron's momentum does not hold it to the origin's cone

2026-12-09. A note on a stake that was drafted in the head and not written, with its reason. No response of light
was computed. The geometry is `hand2_runs/region.txt` (`engine/crates/holon-unify/examples/hand2_region.rs`).

## What was to be read

HAND-1's amendment 1 derives that light's own one-loop response on the beat carries a logarithm, `L = -1.845477`,
from the 35 of the beat's 36 cones that are slower than light; the origin's cone alone gives `+1` to the electric
and `+1` to the magnetic response, which cancel. The matching read for the electron's band price `X_F` was to be
light's response with the electron held to the origin's cone.

## The cell

`s(k) = (1/2) Re tr U_beat(k)`. The part of `s > 0` joined to the origin is the electron's first cell `E`.

- It is light's first band `F` at half scale: `LORENTZ3C_STAKE.md` defines `F` by `s(l / 2) > 0`. Volume `0.617`
  on a grid of 192 a side, against `F`'s `4.959683181 / 8 = 0.619960`.
- It reaches `pi / 6 = 0.523599` on each axis and `0.5324` to `0.5328` on the diagonals.
- It holds 1 of the 36 nodes, the origin. Nodes have `s = +-1`, so none lies on its edge.

## Why the cut does not give the read

Holding light to `F` removes virtual photons: light has no filled states, and the cut is a region of an integral.
The electron has a filled band. A cut on it has three readings, and each fails.

1. **Only the states in `E` are filled.** The lower band is then filled inside `E` and empty outside, and the
   cell's edge is a surface between filled and empty states of one band. A state at distance less than `q` inside
   the edge couples to an empty state of its own band at `k + q` with an energy gap of order `q`; there are of
   order `q` times the edge's area of them. Their sum does not vanish as `q` goes to zero, so `Z_E = -E2 / q^2` grows
   as `1 / q^2`. The vacuum is a metal with its surface at the cell's edge, and it screens: light has a mass.
2. **States outside `E` do not exist at all, as filled or as intermediate states.** The same layer of thickness `q`
   then loses its partners in the upper band. For the link the missing terms do not vanish at `q = 0`, so
   `E2` has a term in `|q|` and `Z_B` grows as `1 / |q|`; a uniform link is no longer pure gauge.
3. **The band is filled everywhere and only the integrand over `E` is kept.** The integrand of `E2` is not unique:
   its within-band terms are brought to one form by renaming `k` to `k + q`, which is exact over the whole zone
   and not over a cell. The share a cell holds depends on the form chosen.

So the origin's cone cannot be isolated by a region of momentum. What isolates it has to remove the 35 slow cones
from the vacuum itself.

## What this leaves for the hand

- HAND-1's read on the kernel stands as staked: it confirms or refutes `L = -1.845477`.
- The gap in the first row of the fair table is the 35 slow cones in the filled band. The electron's price was read
  with light held to its first band, which keeps the photon's copies out; nothing on the record keeps the
  electron's copies out of light's response.
- The record has one place that removes states from a vacuum by geometry and not by a cut: the wall across the
  fifth direction (`CLAUDE.md`, step 11; `TRIPLET_C1_RESULTS.md`), with its campaign "which fields count on the
  wall". Whether the wall keeps the origin's cone and not the other 35 is the question that stake would put.
  A wall that keeps one cone of a lattice fermion is Kaplan's domain wall (1992); arriving there would be a
  convergent finding, credited to him.
