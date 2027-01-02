# HAND-9, the other strengths: forms of the slope's bound, committed before its run

**The question.** HAND-9 read `d(1) = -1.122566764` on the staked carrier (`f = 9`): light the cheaper at full strength. Is there a
strength in `(0, 1]` where the two prices are one?

**The bound.** It is the one that settled `f = 3` (`DERIVED_BARS.md` section 8, `HAND_LADDER1_STAKE.md` section 3, branch
`claude/hand-ladder1`). Light's price is the zone's mean of one integrand. The walk's 24 symmetries and the inversion carry the zone onto
itself, so the mean is also that of `D(k)`, the integrand's slope in the strength averaged over the 24 images of `k`; this holds on any
carrier, and the carrier need not keep the 24. With a weight `0 <= chi <= 1` of any shape, `N` the zone's mean of `max(-D, 0)` and
`P_chi` of `chi max(D, 0)`: `d_lambda delta_gamma >= P_chi - N`. The electron's region is its own image too, so
`d_lambda delta_f <= P`, the integral of the positive part of its own `D`. Together `d_lambda d >= P_chi - N - P`.

**Why it is one-sided on purpose.** The ladder on this carrier (H-K15) is a stake still to be written. What rises outside the weight is
never formed, so the run gives no `d` and no price at any strength below 1.

**The weight.** `chi` is 1 to half of three gaps from a named slow place and falls to 0 at three gaps, as on `f = 3`, the largest over a
mode's images. The named places are two families whose step is `-1`: `(pi/3) e` (six) and `theta` on the odd diagonals (four).

**The strengths.** `1, 0.7, 0.5, 0.35, 0.25, 0.15, 0.1`, and the limit at 0 in closed form from the cones.

**The grid.** Gauss points of order 2 a side in boxes of the simplex `kx >= ky >= kz >= 0` and its inversion, a box split until no side
moves any of its 48 images by more than 1.5 of that image's least gap in the box. Near the origin the gap is taken no less than 0.3 a
beat, as on `f = 3`. Within 0.1 of `(pi, pi, pi)` it is taken no less than 0.01 a beat: there `D` rises alone (below), and what rises
outside the weight is not counted. One strength is made again at order 3.

**The rule.** Each `N`, `P` and `P_chi` is first taken a tenth the wrong way. NONE: between every two neighbours, the limit included,
the lesser `lambda P_chi` is over the greater `lambda (N + P)`; then `d` rises on `(0, 1]` and `d(lambda) <= d(1)` at every strength.
Otherwise NOT SETTLED, and the ladder's stake owes the rungs.

**Known answers, each within a fiftieth.** Light on `f = 9` less light on `f = 5` at full strength, by these boxes, against the two
records: `-1.162994657 + 0.093126989 = -1.069867668`. The electron on `f = 9` at full strength less at none, against the records:
`-0.040427893 - 0.020514301 = -0.060942194`. The limit's whole slope, `lambda` times, against the record's weights
(`HAND1_AMEND1.md`): `1.86799`.

**Plants.** The links' loops left out of light's integrand, and one axis left out of the electron's: each known answer must miss. The
weight on no place: the rule must read NOT SETTLED.

**Seen before this text.** `d(1)` and where in the zone light's number comes from (`HAND9_RESULTS.md`). The limit at 0, made with no
kernel: `lambda N -> 0.3206`, `lambda P_chi -> 1.6269`, the whole slope `1.86795`; the far corner's share of it `0.04503`, its falling
part `0.00000`. No slope at any strength above 0 had been formed.

## Amendment 1, before the rerun it governs

**What was seen.** The electron's known answer at the first program's points (its `f = 3` panels: 21,504 points a strength, halved
toward the origin and the fold along every direction alike): `+0.031177` against `-0.060942`, off by 151 %. No slope of either
price had been formed. Light's known answer on a coarse grid (a box for every 6 gaps in place of 1.5, 117 boxes): `-0.958280` against
`-1.069868`.

**Why.** On `f = 3` the slow places stand far from closed (`0.77` a beat at `theta`). On `f = 9` the ten of step `-1` that lie on the
fold, `theta` and `(pi/3) e`, stand at `1.7e-2` to `1.4e-1`, and panels blind to them step over the cones. At no strength the same
cones are closed, so a difference with no strength has no smooth part there on any grid.

**The electron's grid.** `k = s R(n) n`, `n` along `(1, u, u v)` and `R` the fold, `s`, `u`, `v` in `[0, 1]`. A box is split by light's
rule, on each of its 24 images, the gap taken no less than 0.3 a beat inside `|k| = 0.5`; the first cuts in `s` are halvings toward
the origin, to a sixteenth. Gauss points of order 2 a side.

**The electron's known answer.** `f = 9` less `f = 5` at full strength, as light's: `-0.040427893 - 0.021948741 = -0.062376634`. The
band's volume must come within a thousandth of the record's `4.959683`.

The rule, the weight, the strengths, the bars and the plants stand as written.

## Amendment 2, before the rerun it governs

**What was seen.** Light's known answer on the grid as written (order 2, 1.5 gaps, 739 boxes): `-1.047281` against `-1.069868`, off
by 2.11 %, over the bar of a fiftieth: RED. Its plant, the links' loops left out, off by 4 %. The electron's on a coarse grid (8 gaps, 44
boxes): `-0.080879` against `-0.062377`. No slope of either price had been formed.

**The grid, in place of the bar.** Order 3 a side, a box split at 2 gaps, for light and for the electron. On a cone's own profile
`(1 + x^2)^(-5/2)` order 2 at 1.5 gaps is off by 5.1 % and order 3 at 2 gaps by 1.2 %. The strength made again is made at
1.5 gaps.

Everything else stands as written: the bar of a fiftieth on the known answers, the rule and its tenth, the weight, the strengths, the
plants.

## Amendment 3, before the rerun it governs

**What was seen.** In the line amendment 2 quotes, light's number without the links' loops is `-1.028600` against the whole `-1.047281`: on this
carrier the links carry 1.8 % of it, where on `f = 5` less `f = 3` they carry a third. So leaving them out can land inside the bar of
a fiftieth, and a plant that can pass convicts nothing.

**One plant more.** One axis left out of light's integrand, the scalar's and the links' differences along `x`, as the electron's plant
leaves one out. It must miss. The links' plant stays and is printed.

## Amendment 4, before the rerun it governs

**What was seen.** On amendment 2's grid light's known answer is `-1.099505` against `-1.069868`, off by 2.77 % (433 boxes): over the
bar of a fiftieth, RED. Its plant with one axis left out is off by 35 %, the links' by 9.2 %. The electron's known answer is
`-0.062845` against `-0.062377`, off by 0.75 %, its plant by 33 %, and the band's volume is `4.959741`: green. The run was stopped
there. No strength's line had been written, and no slope of either price has been seen.

**Why amendment 2's grid missed.** It was sized on a cone's profile with the boxes laid at one place on it. A box falls anywhere on a
cone. Over six places of the boxes the profile `(1 + x^2 + y^2 + z^2)^(-5/2)` is off at the worst by 6.2 % at order 2 and 1.5 gaps, by
4.0 % at order 3 and 2 gaps, by 0.66 % at order 4 and 2 gaps.

**The grid, in place of the bar.** Light's is order 4 a side, a box split at 2 gaps. The electron's stands as amendment 2 has it, its
known answer green on it. Light's strength made again is made at order 5 and 2 gaps.

**The run stops at a red known answer.** After the two known answers, and before any strength, the run ends if either is over the bar.

Everything else stands as written: the bar of a fiftieth, the rule and its tenth, the weight, the strengths, the plants.

## Amendment 5, before the rerun it governs

**What was seen.** On amendment 4's grid light's known answer is `-1.031237` against `-1.069868`, off by 3.61 % (433 boxes): RED, and the
run ended there by its own gate. Its plant with one axis left out is off by 39 %. The electron's known answer is `-0.062845` against
`-0.062377`, off by 0.75 %: green. No strength's line exists, and no slope of either price has been seen.

**Why.** The floor at the far corner. Within 0.1 of `(pi, pi, pi)` the grid takes the gap no less than 0.01 a beat, because there the slope
rises alone and the rule does not count it. The known answer counts it. On `f = 9` at full strength the corner stands at `1.2e-5` a
frame, and the floored boxes step over the octaves below. The corner's own box, `t` from `7 pi / 8`, `u` and `v` from `7/8`, gives

| | order 2 | order 3 | order 4 |
|---|---|---|---|
| with the floor, 29 boxes | `-0.050675` | `-0.058804` | `-0.064553` |
| without it, 53 boxes | `-0.101769` | `-0.102817` | |

So the floored grid leaves out about `-0.04`, four parts in a hundred of the known answer, and no order mends it. Amendments 2 and 4
looked for the miss in the order.

**The change.** The known answer's grid has no floor at the corner. The strengths' grid stands: what it leaves out there rises, and the
rule does not count it.

Everything else stands as written: order 4 and 2 gaps for light, the electron's grid, the bar of a fiftieth, the rule and its tenth, the
weight, the strengths, the plants, the stop at a red known answer.

## Amendment 6, before the rerun it governs

**What was seen.** The run is made and its read is NONE (`hand9_runs/slope/out/READ.txt`). The strength made again, 0.35 at order 5, gives
`lambda N = 0.31662` against `0.30865`, `lambda P = 0.00924` against `0.00945`, and `lambda P_chi = 1.00282` against `1.97909`. The
first two move by under 3 %, inside the tenth the rule allows. The third moves by 49 %. Split by place at 0.35 on the run's own grid:
the six `(pi/3) e` give `1.00286`, and one point of the grid that fell inside `theta` gives `0.97622`.

**Why.** The floor near the origin. Boxes with `kx` under 0.9 take the gap no less than 0.3 a beat, and `theta` stands at
`kx = 0.666`. On `f = 3`, where the floor comes from, `theta` is `0.77` a beat from closed and the floor is right. On this carrier it is
closed to `1e-3` a frame at 0.35, and the grid steps over it: `theta`'s share of the weight is missed or hit by chance, and its falling
part, `0.01303` in the limit, is left out of `N`. The `1.0576` at 0.1 is the six places alone (`1.0554` in the limit). No other slow place
has `kx` under 0.9, and the electron's floor ends at `|k| = 0.5`, short of `theta`.

**What the read rests on without `theta`.** The bound holds with a weight of any shape. With the six places alone and `theta`'s falling
part added to `N`, the ratio at 0.35 is `3.0` where the rule asks `1.22`.

**The change.** The floor of 0.3 a beat holds for boxes with `kx` under 0.5. Only the boxes with `kx` under 0.9 differ, and the two grids
cover the same part of the zone with them. That part is made on both grids, at each strength and for light's known answer; each of
light's lines is the line on record, less the old grid's part, with the new grid's part in its place. The same is done at order 5 for
the strength made again.

**What is then asked of the strength made again.** `N`, `P` and `P_chi` each within the tenth the rule allows. If one is not, its
line says so beside the read.

Everything else stands as written: the rule and its tenth, the weight, the strengths, the bars, the plants, the electron's lines, the limit.
