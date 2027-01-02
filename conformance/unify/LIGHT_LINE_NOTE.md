# LIGHT-LINE: what light pays to have the beat's slow points lifted

witness: `CIRISHolon.MeetsNothing.none_lifted` (`lean/CIRISHolon/MeetsNothing.lean`), `CIRISHolon.LightLine.record_line`
(`lean/CIRISHolon/LightLine.lean`), `CIRISHolon.LightOnSea.sea_then_none` (`lean/CIRISHolon/LightOnSea.lean`). Spine:
`StraightLine.beat`, `NeverFaster.never_faster`, `MirrorCarrier.node_carrier`. Campaigns 44, 100b, 136. A derivation, with
checks on the data of one thing alone and of one small sea: no stake. It uses no integral of HAND-9's carrier and is
committed before any number of that read is seen.

## The finding

The free beat leaves a two-part thing as it is, or turns it to its negative, at 36 points. One is light's. The other 35 are
slow. Take the record's beat with a meeting of any form and any strength after every hop, and any finite number of walkers;
item 5 is for a filled sea.

1. **What goes exactly one cell a frame on all three axes has met nothing.** On every wave, of any length and in any
   direction, the beat moves it just as the free beat does (`MeetsNothing.met_nothing`).
2. **So none of the 35 is lifted while light keeps that speed** (`none_lifted`).
3. **Lifting a point slows light, and each point has its least cost** (`gap_costs_axis`). A gap `g` a beat at a point costs
   light, on one of the axes the point has a part along, at least `1 - cos g` over the number in the table.

| the point | how many | over | at the meeting scale, `3.690e-3` a beat |
|---|---|---|---|
| a third of `pi` on an axis | 6 | 8.25 | `8.3e-7` of light's speed |
| two thirds | 6 | 20.25 | `3.4e-7` |
| `pi` on one axis | 3 | 24 | `2.8e-7` |
| `theta` on all three | 4 | 33.41 | `2.0e-7` |
| `pi` on two axes | 3 | 96 | `7.1e-8` |
| `pi/2` on all three | 8 | 135 | `5.0e-8` |
| `pi - theta` on all three | 4 | 203.2 | `3.4e-8` |
| `pi` on all three | 1 | 216 | `3.2e-8` |

4. **Along one of light's axes the account is exact** (`LightLine.record_sum`). Light goes one cell a frame, up the line or
   down it. In a beat the two ways part by six cells, so they come back into step at five further points of the line: these
   are 15 of the 35. With `D1` to `D5` the distance at each between what the beat makes of light's state there and here,

       18 x (what light lacks of its speed) = spread^2 + D1^2 + D2^2 / 3 + D3^2 / 4 + D4^2 / 3 + D5^2

   With one least gap `g` a beat at all five, light lacks at least `(35 / 108) (1 - cos g)`, which is `35/216` of `g^2`
   for a small gap (`record_line`).

| the five are lifted by | light then lacks at least |
|---|---|
| the meeting scale, `3.690e-3` a beat | `2.21e-6` of its speed |
| the gaps the ruled reader gives them, `0.074` to `0.222` a beat | `2.82e-3` to `2.96e-3`, by axis |

5. **A filled sea is no way out** (section 5). Take any state that a beat and a place leave alone, empty, filled, or full of
   things that meet, and any rule that acts within a cell. What of a field keeps up with light for good has one weight on
   every wave of the line (`LightOnSea.one_weight`). So where one of the five is lifted, nothing of the field goes at exactly
   one cell a frame for good (`sea_then_none`). And light pays there too, whatever share of the field it is: at least
   `2.20e-6` of its speed for the meeting scale, and `2.64e-3` to `2.76e-3` for the ruled reader's gaps.

Both bounds are reached: each point's by meetings whose small errors add up in step there (`three_axes.mjs`, section 4), and
the line's by one wave with all five points lifted alike and no spread (`line.mjs`, section 5).

## 1. Why

- Mark one walker of a thing. Its speed along an axis is a sum over the beat's hops there: the hop's size, times how much
  more of the thing goes up than down (`NeverFaster.level_speed`). The hops reach three cells a beat, and only what goes up
  whole at every one of them goes that fast (`top_iff_up`).
- A thing whose up states go up whole, and whose down states go down whole, at every hop on every axis is turned by each hop
  as the free walker is. The meetings between have handed it on whole. That holds at every wave, since a hop does the same
  on each but for the angle.
- So where a point is treated another way, parts of light go the wrong way at some hop, and those parts are the speed light
  lacks. On one axis the sum above is that account with nothing left over.

## 2. The record's mass step is no step of finite reach

Every carrier of the hand is one step, `W = E diag(U, U^dagger) E` with the levels `cos Phi = cos omega cos m`: a thing and
its mirror, with the read's loss `m` as the mass between them (`HAND_CARRIER1_STAKE.md`, section 2). On it light goes
exactly one cell a frame, and the 35 are lifted. By the finding no rule of finite reach does both, and the reason is short:

- any mass near light's point stands the level above light's line, `omega < Phi` (`mass_stands_above`);
- so some wave there goes faster than one cell a frame (`mass_outruns`), for every mass, at every strength, on all five
  carriers.

On the ruled reader at full strength the fastest wave on an axis goes `1.085` cells a frame, near `0.071 pi`; on the
first-order carrier, `1.013`. Of a thing that starts in one cell, the ruled reader's step puts `4.46e-3` beyond three cells
in one beat, `2.3e-4` of it at nine. The excess in speed falls as the square of the wave number, so the long waves that are
measured do not show it. It is a statement on the step, not on light.

## 3. What it says of the hand

1. **The price of the lifting stands beside the loops' price, at the same size.** A strict step that lifts the five by the
   ruled reader's gaps takes at least `2.82e-3` from light's speed before any coupling acts. The carrier HAND-9 reads has
   light at exactly one cell a frame, so that part is not in its `d`. On a filled sea the least is `2.64e-3`.
2. **There is room.** Clearing the meeting scale costs `2.21e-6`. The electron's price at the measured coupling is
   `0.0205 e^2 = 2.0e-3`, nine hundred times that.
3. **It is a gate for a kernel that carries many walkers.** The beat on one state at seven waves of an axis gives each of
   its parts, and with them both sides of `record_sum`, with no slope taken. A planted step that reaches one cell too far
   is caught. Off the axes the gate is the bound of every wave (`wave_costs`).
4. **Interacting light goes under one cell a frame.** What goes at exactly that speed meets nothing, so what meets anything
   goes slower on some axis, and by how much is its price.

## 4. Who can lift them

A mass joins two walkers and carries both their charges, so the force stays whole only where the two balance
(`lean/CIRISHolon/LeastBalanced.lean`).

- No two of the sixteen's words balance in every charge, a word with itself included, and no odd number does in any one
  (`two_unbalanced`, `odd_unbalanced`). Four do, and four is the least (`least_is_four`).
- Under light's charge alone two do (`light_pair`).

So there are two ways to lift a slow cone and keep the force whole.

- A mirror that brings a word's own charges with the other hand, as the record's step has. A local one pays by the sum.
- A meeting of at least four of the sixteen's own walkers. It acts only where there are others to meet, so on a filled sea.
  At the ruled strength of a meeting it lifts none there (`LINK_STILL_NOTE.md`, "The second road").
  It pays as well, by section 5. How much over the least is a run on the many-walker kernel (A14).

## 5. On a filled sea

The line is one axis without end, and the field at a place is the sum over the plane there. A beat carries what is built
from the places up to `y` at most three places on. How things meet within a place is left free, in form and in strength
(`LightOnSea.Rule`; `lean/CIRISHolon/LightOnSea.lean`).

- **One weight on every wave.** The field adds one thing to the sea at a place, and its other half takes one out. Carried on
  by any number of beats, the two together have nothing ahead of light (`none_ahead`). So the part that keeps up with light
  for good is at one place (`one_place`), and what is at one place has the same weight on every wave (`one_weight`,
  `every_wave`).
- **So a gap at one of the five takes the exact speed from all of it.** At that wave nothing keeps up, so at none does
  anything (`sea_then_none`).
- **And light pays.** Let a share of the field, however small, go `delta` cells a beat under the top speed on the longest
  waves, with the rest of the field off its level there. At each wave `K` let nothing of the field stand within `d(K)` of
  light's line. Then for every width `g`

      delta  >=  mean over K of  [ A(g, 0) - A(g, d(K)) ] / sin^2(K/2)

  with `A(g, d) = arcosh(cos(d/2) / cos(g/2))` for `d < g`, and 0 from there on.

| the five are lifted by | the least on any sea, in parts of light's speed | over the least for one thing alone |
|---|---|---|
| the meeting scale | `2.197e-6` | 0.996 |
| the ruled reader's gaps, by axis | `2.635e-3`, `2.716e-3`, `2.756e-3` | 0.890, 0.964, 0.936 |

The gaps in the table open as a mass opens them: a wave `r` off the point stands `sqrt(g^2 + 9 r^2) - 3 |r|` from light's line.

The proof. Seen going along with light, the field after `n` beats is a power series `F_n(w)` in `w = e^(iK)` with no negative
powers. At `|w| = 1` it is the mean of `e^(i n theta)` over the field's levels `theta` at that wave, counted from light's
line. Let `T` be Chebyshev's polynomial of an even degree `N`, and put `F_n` for `z^n` in

      P(z) = z^(N/2) T(cos(theta/2) / cos(g/2)) / T(1 / cos(g/2)),     z = e^(i theta),

a polynomial of degree `N` with `P(1) = 1`, and at most `2 e^(-N [A(g, 0) - A(g, d)])` at every distance `d` or more. What comes
out is analytic for `|w| < 1` and that small at the wave `K`. By Jensen's inequality its logarithm at `w = e^(-M/N)` is at
most `log 2` less `M/2` times the mean above, as `N` grows. But there it is light's share times `e^(-M delta / 2)`. Divide by
`M`, and let `M` grow.

## 6. What it asks: a task for the step from a loss to a mass

Every price on a carrier with a mass takes a read's loss a beat as a mass between a thing and its mirror (R-ONE, "used on
the record, not derived", `HAND5_NOTE.md`; campaign 100b). `GANTT.md` has no task for it. Its text, for the research
lead's word:

> | B1c | A14 | Derive the step from a read's loss to a mass (R-ONE, campaign 100b): on `U_RCA`, the local process that
> lifts the beat's slow cones, either between a thing and its mirror or by a meeting of four or more of the sixteen's
> walkers that balances every charge (`LeastBalanced.least_is_four`), with the gap it gives at each of the 35 and what
> light's speed pays. Gate: the sum rule on light's line, at every level of an axis that a finite number of walkers has
> (`LightLine.record_sum`), the bound of every wave off it (`MeetsNothing.wave_costs`), and on a filled sea one weight on
> every wave of what keeps up with light (`LightOnSea.one_weight`). **Not started.** What goes exactly one cell a frame on
> all three axes has met nothing, and none of the 35 is lifted (`MeetsNothing.none_lifted`); on a filled sea the five on
> light's line hold it the same way (`LightOnSea.sea_then_none`).
> The step the record's prices use is no step of finite reach (`LightLine.mass_outruns`; on the ruled reader `4.46e-3` of
> a thing is beyond three cells after one beat). A strict one between a thing and its mirror, with that reader's gaps,
> leaves light short by at least `2.82e-3` before any coupling (`LightLine.record_line`), and one on a filled sea by at
> least `2.64e-3` (`conformance/unify/LIGHT_LINE_NOTE.md`, section 5). Needed by A11, B2 and B4a. Next once A14 holds: its
> stake. |

## 7. Checks

`conformance/unify/light_line/run.sh` writes `RUN.txt`; each of its twenty-four planted faults is convicted.

- The sum rule on 300 random steps of finite reach, `2.5e-14` apart at most, and on 90 beats with a random meeting after
  each of the fifteen hops, `9.3e-14`.
- Light kept at exactly one cell a frame through fifteen random meetings each time: moved by `1.2e-15` at most at the five.
- Light kept at it on all three axes through fifteen random meetings, forty times over: within `5.6e-15` of the free beat on
  400 waves of any length and direction, and moved by `5.2e-15` at most at the 36 points.
- Things that lack a little, on 1,080 waves: at most `0.145` of what the bound allows. Meetings made for one point reach it
  at each of the eight kinds, to one part in `8.0e4` or better, with no state held closer than the gap.
- The plainest local rule that lifts them, a thing and its mirror with a mix between half hops: light lacks `0.019933` where
  the gaps allow no less than `0.019735`.
- A filled sea on a ring of six places, with things that meet at every place: nothing ahead of light to `1.1e-16`, where what
  is added alone has `0.088`. With a third kind that meets nothing, 0.6 of the field: of what is added and what is taken that
  keeps up, the one goes from 0.16 to 0.54 over the six waves, and the two together are 0.6 on each to `8.2e-13`.
- The least on a sea, against 406 branches of random local rules: 0.965 of what the branch lacks on average, 0.997 at most.
- `lean/CIRISHolon/LightLine.lean`: 29 theorems, 9 planted false forms refused. `LeastBalanced.lean`: 9 theorems, 4 refused.
  `MeetsNothing.lean`: 40 theorems, 11 refused. `LightOnSea.lean`: 17 theorems, 6 refused.

## 8. Credit

The slope of a wave of bounded size built of `N + 1` places: S. Bernstein (1912); as a sum over evenly spaced points:
M. Riesz (1914). In one direction, on circuits of gates, what is conserved and goes at the top speed is handed on whole and
mixes with nothing: B. Bertini, P. Kos and T. Prosen, arXiv:1909.07410; T. Holden-Dye, L. Masanes and A. Pal,
arXiv:2312.14148. The flow along a line as an index, with shifts as its type: D. Gross, V. Nesme, H. Vogts and R. F. Werner,
arXiv:0910.3675. Massless points of a lattice come with others: Nielsen and Ninomiya (1981), Karsten and Smit (1981); the term
that lifts them: Wilson (1977) (C22, C65, C67). A quantum walk whose extra points are removed at the cost of speed, with the
cosine of the mix as light's speed in cells a step: C. Gupta and A. J. Short, arXiv:2601.15885, Phys. Rev. A 114, 012208
(2026), a convergent finding on the family of section 6. One cone on a walk in two dimensions, and couplings that fall with
distance in place of a finite reach: C. W. J. Beenakker, J. Sanchez Fernan and J. Tworzydlo, arXiv:2607.05112, Phys. Rev. A
114, 042213 (2026). Sixteen Weyl things lifted by a meeting that keeps the force: C132. On a sea: the mean that leaves only what
stays, J. von Neumann (1932). That a local anticommutator makes the propagator analytic in the wave, whatever meets, and brings
Nielsen and Ninomiya's theorem to theories that meet: Y. Shamir, arXiv:hep-lat/9306023 and arXiv:hep-lat/9307002 (1993). Bounds
on a dispersion relation from causality by complex analysis: M. P. Heller, A. Serantes, M. Spalinski and B. Withers,
arXiv:2212.07434, Phys. Rev. Lett. 130, 261601 (2023); for lattice models with a speed limit, on the weight of a state: Dutta
Chowdhury, Hartnoll and Hebbar, arXiv:2510.18950 (2025).
