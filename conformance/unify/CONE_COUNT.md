# CONE-COUNT: which counts of the beat's cones give light no logarithm

2026-12-12. A note with its proof (`lean/CIRISHolon/ConeCount.lean`, 12 theorems, no `sorry`; three plants
refused). It takes no integral and reads no value of HAND-1's stage 1.

## The finding

Light's one-loop logarithm on the beat is a sum over the beat's 36 nodes, each node weighing its electric part less
its magnetic part (`HAND1_AMEND1.md`; `hand1_runs/logs_from_nodes.txt`). The 36 nodes fall in ten orbits of the
cube's symmetry (`lorentz3c_runs/geometry/NODES.md`). A count chooses which orbits' cones are counted. Of the 1,024
counts, exactly four give no logarithm:

| count | cones | why it is zero |
|---|---|---|
| none | 0 | |
| the origin | 1 | `V = I`, sign `+1`: electric `+1`, magnetic `+1` (`origin_cancels`) |
| the eight corners `(±π/2)^3` | 8 | `V = I / 3`: four at `+3`, `+1/3` and four at `-3`, `-1/3` (`corners_cancel`, `corners_weights`) |
| the origin and the corners | 9 | both |

The zeros are exact identities on the nodes' velocity matrices. Every other count is at least `0.0022` from zero in
`L` (`nearest_nonzero`), and this holds for any orbit weights within the table's four-decimal rounding
(`exclusion_certified`): the exclusion does not rest on the decimals. All 36 give the record's
`L = -1.845477` (`all_36`).

One speed at one loop therefore forces each field to count 1, 8 or 9 cones. The cell's measured band admits one
(CELL1: one cone per field, `2.44` from the fermions against the measured `2.63` to `3.45`) and excludes 8 and 9
(`8.84` Planck lengths and more). The electron's price is read with light in its first band, which holds only the
origin (`LORENTZ3C_ROUTE_R.md`). Three projections, one count: each field counts the origin's cone.

## The ninety is retired

`1.845477 / 90 = 0.0205053` against `X_F = 0.0205139` (`ninety_excluded`: they differ by more than `8e-6`, about
17 times the spread between the sixth resolution and the closed form). It cannot be exact: `L` is a sum of
algebraic node weights over `12 pi^2`, `X_F = (16 ln 3 - 3) / (72 pi^2)` carries `ln 3`, and equality would make
`ln 3` algebraic, against Hermite and Lindemann. Both numbers are for one species; neither divides by 45.

## The electron's line sees the origin's copies

`lean/CIRISHolon/AxisCopies.lean` (12 theorems on `OrderBlind.beat`, three plants refused). On each axis the beat
at `κ e_a` is one turn about `a` by `3 κ` (`axis_beat`): the other axes' sub-steps turn by nothing and axis `a`
takes six half-cells, three cells a beat, the forced three. So on each axis the beat repeats every `2π/3`, exactly
(`axis_copies`), its `+1` nodes are the whole multiples of `2π/3` (`axis_node_iff`) and its `-1` nodes the odd
multiples of `π/3` (`axis_half_iff`). The six points where the electron's price takes its `ln 3` carry the origin's
beat (`six_are_copies`): the internal electron sits at `-(2π/3) e_a`, the origin's copy along the axis, and the
photon at `(2π/3) e_a`, a whole period of the axis walk. The copy holds on the axis line and is not a translation of
the zone (`lorentz3c_runs/geometry/REGION.md`, finding 1); across the axis the copy's cone is three times as wide
as the photon's (`RESIDUE1.md`, `R = diag(-1, 3, 3)`), and that width is the `ln 3`.

So under the one count, light's pair counts the origin's cone once, and the electron's line, with the photon held
to its first band, reaches the origin's copies through a whole period of the axis walk. Light's first band, read
in the pair's momentum, is the region where the electron's phase is below a quarter turn; it holds the origin and
no other node, has radius `0.5236` to `0.5328` and volume `F / 8 = 0.61996`.

## Scope

`LinkRead.spectrum_kept` keeps the beat's spectrum under a longitudinal link on the dressed walk and read; that a
full interacting gauge sector stays massless rests on the complete coupling prescription, which COUNT-1 carries.

## Owed (COUNT-1, to be staked)

With one cone per field, three readings, each taken independently and compared with errors propagated, no fitted
multiplicity or normalisation:

1. light's finite deficit on the origin's cone, against `X_F`;
2. the electron's price, with its line counting the origin's cone with its copies at `±(2π/3) e_a`, the step the
   forced three gives (`ForcedThree.lean`); that correspondence is derived from the line's construction before it
   is used;
3. the beat's per-cone weight for the cell, against the measured `1.08` to `1.24` of the step over three.

misfits: M-PLANT-OBS, M-PLANT-SECTOR, M-LOOP-BLIND, M-VOLUME-SCALE, M-BARE-CHARGE.

- M-PLANT-OBS, M-PLANT-SECTOR: the three plants (a nonzero origin share, a missing zero count, a ninety gap of
  `9e-6`) are each nonzero in the sector the plant acts on, and each is refused.
- M-LOOP-BLIND: the logarithm is the one-loop coefficient of `HAND1_AMEND1.md`; no loop is computed here.
- M-BARE-CHARGE: 'dressed' names the link carried on walk and read (`LinkRead.dress`), not a charge; no charge is read.
- M-VOLUME-SCALE: the node weights are per unit of the zone; nothing scales with the lattice.

witness: `CIRISHolon.ConeCount.zero_counts`, `CIRISHolon.ConeCount.exclusion_certified`, `CIRISHolon.StraightLine.beat_axes_alike`.
