# HAND-1, amendment 2: the logarithm is read first, at the precision a logarithm needs

2026-12-09. Committed alone, before any integral of HAND-1 on a staked list is taken.

**What has been seen:** the referee's pointwise checks; amendment 1 (the logarithm derived from the 36 nodes,
`L = -1.845477`, forecast RUNS); and the referee's cost (`hand1_runs/referee_cost.txt`): `80,888` evaluations of the
integrand a second on one thread, and gate G-H1's integral on three equal frames at a tolerance of `1e-6`, which
did not finish in 165 seconds and printed no value. No value of `E2`, `Z_E`, `Z_B`, `Delta` or `delta_gamma`
exists on any list.

**Why.** The stake's tolerances (`T = 1e-10`, `N_gamma <= b / 3`) were set to tell `delta_gamma` from `X_F` at
`0.1 %`. Amendment 1 forecasts a logarithm `2e5` times the edge at which outcome 2 begins. A logarithm of that size
is decided at a precision five orders coarser, and where it fires no value of `D0` is formed at all. As frozen, a
read at that coarser precision would be outcome 1 through G-H5, and the stake could not report the outcome its own
amendment forecasts without first paying for a number it then does not use.

## The read in two stages

**Stage 1, the logarithm.** `Z_E` and `Z_B` at the 6 points of `q`, each to `1e-3` absolute (a tolerance of
`3e-3 q^2` on `E2`), and again at half that tolerance. `L` by the 6-point fit of the stake, for each of the 6 pairs
`(j, a)`. The stage's noise is `N_L`, the largest over the 6 pairs of `|L(6 points) - L(5 points)|` and
`|L(tolerance) - L(half tolerance)|`.

Stage 1's gates, in place of the stake's for this stage:

- **G-H1 at stage 1.** On `triple_list()`: `|E2| <= 3e-3 q^2` for the scalar field and each `A_a` at each of the 6 `q`.
- **G-H1b, G-H2.** As the stake, pointwise, EXACT to their stated bars of `1e-9` and `1e-12`.
- **G-H3 at stage 1.** As the stake, with the 3 values of `q` it reads (`0.05`, `0.1`, `0.2`) taken to `1e-5`
  absolute on `Z`.
- **G-H5 at stage 1.** `N_L <= 0.0369`, which is `2 %` of amendment 1's `1.845477`.
- **G-H6 at stage 1.** `L` on `beat_rev_list()` equals the forward beat's at the same `(j, a)` within `N_L`.
- **G-H7 at stage 1.** Within each polarisation the 3 values of `L` over `j` agree within `N_L`.

Plants P-H1 to P-H8 stand, each against its gate as read at stage 1; P-H7 becomes: the half tolerance replaced by
`3e-1 q^2`, and G-H5 at stage 1 must fail.

**Outcome 2 fires at stage 1** when the stage's gates are green, the plants are caught, and `|L| / 2 > 10 N_L` on
each of the 6 pairs. Amendment 1's reading of `L` (AS DERIVED within `5 %`, or reported against its table) is taken
there. No `D0` is formed.

**Stage 2** is the stake as frozen, tolerances and gates unchanged, and is taken only when stage 1's gates are
green and outcome 2 does not fire at stage 1.

Outcome 1 is unchanged in meaning: a red gate of the stage being read, or a plant not caught.

Nothing else in the stake or in amendment 1 changes.

misfits: M-PLANT-OBS, M-PLANT-SECTOR, M-BAR-FROM-THE-READ, M-LOOP-BLIND.

- M-PLANT-OBS, M-PLANT-SECTOR: each plant stands against its gate and is nonzero in the sector the plant acts on.
- M-BAR-FROM-THE-READ: stage 1's bars come from amendment 1's derived `L` and from the stake's own edge, with no
  integral taken; `10 N_L` asks the logarithm to stand ten of its own noise clear of zero.
- M-LOOP-BLIND: as the stake.

witness: `CIRISHolon.StraightLine.step2_three_frames_one_beat`, `CIRISHolon.StraightLine.beat_axes_alike`.
