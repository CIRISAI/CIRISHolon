# LOCAL-MIRROR: a thing and its mirror that meet on the spot lift all 35 slow points and leave light the same in every direction

witness: `CIRISHolon.LocalMirror.light_goes`, `even_light`, `blind_off_axis` (`lean/CIRISHolon/LocalMirror.lean`). Spine:
`StraightLine.beat`, `BeatNodesComplete.nodes_iff`, `LightLine.record_line`. Campaigns 44 and 100b. A derivation with
checks on one thing and its mirror: no stake. It takes no loop and no integral of any carrier, and it is committed before
any number of HAND-9's read is seen.

## The finding

The prices on record use a mass between a thing and its mirror that lifts the beat's 35 slow points and leaves light alone.
Written as a step, that mass has no finite reach (`LIGHT_LINE_NOTE.md`, section 2). This note is about steps that have one.

1. **There is such a step on the record's own hops.** The thing and its mirror walk, they meet on the spot four times a
   beat, and then light is the only massless thing and goes equally fast in every direction.
2. **Light pays for it.** At a strength of `pi/60` it lacks `0.304` % of one cell a frame.
3. **The line the meetings look along is one of the walk's own three axes.** Along colour, where the record's read looks, an
   even light lets the meetings feel nothing of the spin.
4. **And meetings that feel nothing of the spin leave a corner of the zone massless,** to first order in their strength, in
   every one of the 744 ways the two can share a cell inside the beat.

So the mass the prices use is a real possibility for a step of finite reach, and the read along colour does not make it in
this form. Where the strengths come from is open.

## 1. The rule

A hop is an axis and its half cells. The thing is the beat from its second hop. The mirror is the beat's image in the plane
`x = y`, from its twelfth hop, and each of its hops goes the other way.

    thing    y1 | z2 y1 x1 y1 z1 x2 | z1 y1 z1 x1 y2 x1 | z1 x1 |
    mirror   y1 | x2 y1 z1 y1 x1 z2 | x1 y1 x1 z1 y2 z1 | x1 z1 |

At the four bars both have done the same half cells on every axis, so they stand in one cell, and at no other hop
(`same_cells`). There they meet: `exp(-i F (a + b sigma_y))`, with `F` the change of the thing into its mirror and back. What
`a` and `b` add up to after each bar:

| after hop | 1 | 7 | 13 | 15 |
|---|---|---|---|---|
| `a` | `theta` | `0` | `-theta` | `0` |
| `b` | `u` | `v` | `w` | `0` |

Both come back to zero, so light stays at rest at its own point. Seen from behind the meetings before it, a hop along `x` or
`z` is turned by `a` alone and a hop along `y` by both (`seen_off`, `seen_on`). The three add up to one speed in every
direction just where

    1 + 3 exp(2iv) = 4 cos(theta)^2 exp(2iu)

which has a solution for every `theta` up to an eighth of a whole turn (`strengths`); for a small one `u = sqrt(3/2) theta` and
`v = sqrt(8/3) theta`. The square of light's speed is then

    1 - (4/9) sin(theta)^2 (5 - 3 sin(theta)^2)

exactly, at any strength (`even_light`, `speed2_is`): light lacks `(10/9) theta^2` of its speed for a small one. `w` is free.

With `w = 2 theta`, over the whole zone and not only at the 35 points:

| `theta` | light's speed, cells a frame | the lowest level found near the 35 | no level at rest outside light's ball |
|---|---|---|---|
| `pi/60` | `0.996957` | `0.390 theta` | certified, 1,932,288 boxes |
| `0.2` | `0.956225` | `0.406 theta` | certified, 676,768 boxes |
| `0.3` | `0.903381` | `0.347 theta` | certified, 635,360 boxes |

The certificate is in floating point with room for rounding. Between two bars both do the same half cells, so the step moves by
at most `3 (|dx| + |dy| + |dz|)` between two waves. A box is clear when every level at its centre stands off by more than that.

## 2. The line the meetings look along

Let the meetings look along any line `n`, any number of them a beat, between any hops. Take two axes of light's motion, one
seen from behind the meetings up to one bar and the other up to another. What the two share is exactly (`shared`)

    -2 n_a n_b sin(b - b')^2 cos(2 (a - a'))

with `b - b'` and `a - a'` what the two sets of meetings differ by. Where light goes equally fast in every direction, two axes
share nothing in all. Each term has one sign while the meetings are weak, so each is zero:

- a line with a part on two axes lets nothing that feels the spin stand between a hop on the one and a hop on the other
  (`apart`);
- a line with a part on all three lets nothing feel the spin at all (`blind_off_axis`, and `colour_blind` for the rule above).

The record's reader looks along colour. So on a step of this kind its loss is no mass between a thing and its mirror with light
even. What carries the record's read into the mass the prices use is a step of another kind, or a mass whose light is uneven.

## 3. Meetings blind to the spin

At a corner of the zone each hop is a sign or a Pauli matrix, and two that share a cell stand to each other by a sign. The mass
at first order is the sum of each strength times its sign, a plain number. Along an axis it lifts every level just where it is not
zero and the two go opposite ways (`rest_iff`). The thing is the beat from any of its fifteen hops. The mirror is the beat run
backward or its image in one of the three planes that change two axes, from any of its fifteen. Of the 900 ways, 744 have a
shared cell inside the beat, and each of these leaves at least one corner massless: one corner in 21 of them, all seven in 156.
With strong turns blind to the spin it is done, by S. Lee (section 6).

## 4. What it settles for the row `B1c`

`LIGHT_LINE_NOTE.md`, section 6, asks for a row on the step that turns the read's loss into a mass. Of its parts:

- that a step of finite reach can do it: settled, by the rule above;
- that the read along colour does it in this form: settled, it does not;
- what sets `theta` and `w`, and where the mirror comes from: open. A mix of a thing and its mirror keeps light's charge and not
  the weak force's.

No price is read on this step. A price on it is a run with its own stake.

## 5. Checks

`conformance/unify/local_mirror/run.sh` writes `RUN.txt`; each of its thirteen planted faults is convicted.

- `even.mjs`: light at rest to `2.3e-16` and its square the same in 400 directions to `3.4e-10`, at six strengths from `0.0005` to
  an eighth of a turn. For 200 rules along random lines, the second order of section 2 to one part in `49` of the strength
  squared at `0.002`, and half that at half the strength.
- `zone.mjs`: the free walk at rest on each of the 35 points, then the certificate. Blind to the spin, with `w` a fifth of
  `theta`, or with the beat run backward as the mirror, it finds a level at rest.
- `blind.mjs`: section 3, in whole numbers.
- `lean/CIRISHolon/LocalMirror.lean`: 59 theorems, 8 planted false forms refused.

## 6. Credit

A strictly local walk in three dimensions with one massless point: S. Lee, doi:10.5281/zenodo.24512191 (2026), six turns a step
between half hops, blind to the spin and strong, `5 pi / 12` and up, with light at a quarter of its top speed at most. That such
a step exists is theirs; the record's own hops, weak meetings, an even light in closed form and the two limits
are this note's. Two points are left in three dimensions where light keeps its top speed: C. Gupta and A. J. Short,
arXiv:2601.15885, Phys. Rev. A 114, 012208 (2026). The mass that grows away from light's point: K. G. Wilson (1977). Why one
point comes with others: Nielsen and Ninomiya (1981), Karsten and Smit (1981) (C22, C65, C67).
