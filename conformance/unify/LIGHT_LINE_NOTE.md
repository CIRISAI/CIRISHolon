# LIGHT-LINE: what light pays to have the beat's slow points lifted

witness: `CIRISHolon.MeetsNothing.none_lifted` (`lean/CIRISHolon/MeetsNothing.lean`), `CIRISHolon.LightLine.record_line`
(`lean/CIRISHolon/LightLine.lean`). Spine: `StraightLine.beat`, `NeverFaster.never_faster`, `MirrorCarrier.node_carrier`.
Campaigns 44, 100b, 136. A derivation, with checks on the data of one thing alone: no stake. It uses no integral of
HAND-9's carrier and is committed before any number of that read is seen.

## The finding

The free beat leaves a two-part thing as it is, or turns it to its negative, at 36 points. One is light's. The other 35 are
slow. Take the record's beat with a meeting of any form and any strength after every hop, and any finite number of walkers.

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
   light at exactly one cell a frame, so that part is not in its `d`.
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
- A meeting of at least four of the sixteen's own walkers. It acts only where there are others to meet, so on a filled sea,
  and the sum does not hold a filled sea. What it costs light is a run on the many-walker kernel (A14).

## 5. What it asks: a task for the step from a loss to a mass

Every price on a carrier with a mass takes a read's loss a beat as a mass between a thing and its mirror (R-ONE, "used on
the record, not derived", `HAND5_NOTE.md`; campaign 100b). `GANTT.md` has no task for it. Its text, for the research
lead's word:

> | B1c | A14 | Derive the step from a read's loss to a mass (R-ONE, campaign 100b): on `U_RCA`, the local process that
> lifts the beat's slow cones, either between a thing and its mirror or by a meeting of four or more of the sixteen's
> walkers that balances every charge (`LeastBalanced.least_is_four`), with the gap it gives at each of the 35 and what
> light's speed pays. Gate: the sum rule on light's line, at every level of an axis that a finite number of walkers has
> (`LightLine.record_sum`), and the bound of every wave off it (`MeetsNothing.wave_costs`). **Not started.** What goes
> exactly one cell a frame on all three axes has met nothing, and none of the 35 is lifted (`MeetsNothing.none_lifted`).
> The step the record's prices use is no step of finite reach (`LightLine.mass_outruns`; on the ruled reader `4.46e-3` of
> a thing is beyond three cells after one beat). A strict one between a thing and its mirror, with that reader's gaps,
> leaves light short by at least `2.82e-3` before any coupling (`LightLine.record_line`,
> `conformance/unify/LIGHT_LINE_NOTE.md`). Needed by A11, B2 and B4a. Next once A14 holds: its stake. |

## 6. Checks

`conformance/unify/light_line/run.sh` writes `RUN.txt`; each of its fifteen planted faults is convicted.

- The sum rule on 300 random steps of finite reach, `2.5e-14` apart at most, and on 90 beats with a random meeting after
  each of the fifteen hops, `9.3e-14`.
- Light kept at exactly one cell a frame through fifteen random meetings each time: moved by `1.2e-15` at most at the five.
- Light kept at it on all three axes through fifteen random meetings, forty times over: within `5.6e-15` of the free beat on
  400 waves of any length and direction, and moved by `5.2e-15` at most at the 36 points.
- Things that lack a little, on 1,080 waves: at most `0.145` of what the bound allows. Meetings made for one point reach it
  at each of the eight kinds, to one part in `8.0e4` or better, with no state held closer than the gap.
- The plainest local rule that lifts them, a thing and its mirror with a mix between half hops: light lacks `0.019933` where
  the gaps allow no less than `0.019735`.
- `lean/CIRISHolon/LightLine.lean`: 29 theorems, 9 planted false forms refused. `LeastBalanced.lean`: 9 theorems, 4 refused.
  `MeetsNothing.lean`: 40 theorems, 11 refused.

## 7. Credit

The slope of a wave of bounded size built of `N + 1` places: S. Bernstein (1912); as a sum over evenly spaced points:
M. Riesz (1914). In one direction, on circuits of gates, what is conserved and goes at the top speed is handed on whole and
mixes with nothing: B. Bertini, P. Kos and T. Prosen, arXiv:1909.07410; T. Holden-Dye, L. Masanes and A. Pal,
arXiv:2312.14148. The flow along a line as an index, with shifts as its type: D. Gross, V. Nesme, H. Vogts and R. F. Werner,
arXiv:0910.3675. Massless points of a lattice come with others: Nielsen and Ninomiya (1981), Karsten and Smit (1981); the term
that lifts them: Wilson (1977) (C22, C65, C67). A quantum walk whose extra points are removed at the cost of speed, with the
cosine of the mix as light's speed in cells a step: C. Gupta and A. J. Short, arXiv:2601.15885, Phys. Rev. A 114, 012208
(2026), a convergent finding on the family of section 6. One cone on a walk in two dimensions, and couplings that fall with
distance in place of a finite reach: C. W. J. Beenakker, J. Sanchez Fernan and J. Tworzydlo, arXiv:2607.05112, Phys. Rev. A
114, 042213 (2026). Sixteen Weyl things lifted by a meeting that keeps the force: C132.
