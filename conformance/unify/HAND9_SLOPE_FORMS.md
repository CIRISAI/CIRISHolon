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
