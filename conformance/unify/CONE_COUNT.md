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
multiples of `π/3` (`axis_half_iff`). The six points where the electron's whole-zone logarithm sits (`LORENTZ3C_ROUTE_R.md`, "Where a logarithm can
come from"; `RESIDUE1.md`, its coefficient `G_A` carrying `ln 3`) carry the origin's beat (`six_are_copies`): there
the internal electron sits at `-(2π/3) e_a`, the origin's copy along the axis, and the photon at `(2π/3) e_a`, a whole
period of the axis walk. The copy holds on the axis line and is not a translation of the zone (`REGION.md`, finding
1); across the axis the copy's cone is three times as wide as the photon's (`R = diag(-1, 3, 3)`), the `ln 3` of
`G_A`. Route R's band `F` (axis radius `π/3`) does not reach these points: `X_F` is read inside `F`, where only the
origin is soft, and the `ln 3` of its closed form is the band integral's, `-(16/9) π ln 3`.

## COUNT-1's first draft, and what its review found

COUNT-1 (`COUNT1_STAKE.md`, draft, not frozen) held light's pair to the region `G` where the electron's phase is
below a quarter turn, the one region around the origin whose pairs keep their phase inside light's band. Its review
(`count1_prefreeze/REVIEW.md`, verdict RESTAKE) found that a cut on the momentum of charged lines is either fixed in
the canonical momentum, and then a uniform link leaves surface terms (a mass for light), or rides with the link as a
window on the beat's eigen-phases, and then the window's edge is a Fermi surface that screens. Route R's band holds
an uncharged line, the photon, and its Ward gate passes (CG7, `1.3e-15`); light's loop has only charged lines. So the
count does not act on light through a cut on its pair. The count stands as proved; what carries it into light's loop
gauge-invariantly is the next derivation.

## Where the hand stands after this note

Light's logarithm is the whole zone's, `L = -1.845477`, and three ways of taking the 35 slow cones out of light's
loop each meet the gauge principle:

- the read carried through the link wears pair and vacuum alike, so it does not reach light at one loop
  (`LinkRead.spectrum_kept`; `hand4_prefreeze/REVIEW.md`);
- a cut on the pair's momentum leaves a mass for light (fixed in the canonical momentum) or a Fermi surface (a window
  on the beat's eigen-phases) (`count1_prefreeze/REVIEW.md`);
- the walk's selectron runs on the frame clock, so it is soft only at the 14 nodes where the beat is `+1`; it has a
  gap (`π/3` a frame) at the 22 where it is `-1`, which carry the logarithm's bulk (`-2.136` of `-1.845`), so it
  cannot cancel them (`lorentz3d.rs`, `selectron_phase`); its light loop on the beat is campaign 87's.

The count (one cone per field, the origin's) is proved to be the only one with no logarithm that the cell admits.
What carries it into light's loop with the Ward identity kept is the hand's derivation, owed (44, with 79 and 87).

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
