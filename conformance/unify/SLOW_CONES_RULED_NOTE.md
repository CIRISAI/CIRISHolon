# SLOW-CONES-RULED: the beat's 35 slow cones on the ruled reader

witness: `CIRISHolon.SlowCones.far_corner` (`lean/CIRISHolon/SlowCones.lean`). Spine: `KeptLeak.leak_drops_P`,
`SlowNodes.slow_above_meeting`, `StraightLine.beat`. Campaigns 44, 136, 100b. A derivation and a run on the data of one
thing alone: no stake. It uses no integral of HAND-9's carrier and is committed before any number of that read is seen.

## The finding

The beat has 36 cones: light's own and 35 slower ones. What a cone loses to the read in a beat is the gap the record
gives it, and a cone whose gap stands above the meeting scale is out of every count below it. With a fresh reader after
every hop all 35 stand above it (`SlowNodes.slow_above_meeting`). **On the ruled reader, one reader kept across the beat
and turned at every hop, 32 stand above it and three stand under it.** The lowest is under a hundredth of it at every
strength up to a whole bit a beat, proved (`far_corner_under`).

| the cone | gap a beat | over the meeting scale | as a mass | the step there |
|---|---|---|---|---|
| `(pi, pi, pi)` | `3.6036e-5` | `0.0098` | `1.32e14` GeV | `-1` |
| one of the eight `(+-pi/2)^3` | `2.8024e-3` | `0.759` | `1.03e16` GeV | `+1` |
| one of the eight `pi - theta` | `3.1611e-3` | `0.857` | `1.16e16` GeV | `-1` |

The meeting scale is `3.6901e-3` a beat (`1.3529e16` GeV over the cell's `1.0999e19`, three frames).

## 1. Why the far corner is so low

1. At `(pi, pi, pi)` a frame brings the thing's spin back as it was, but for the reads. With a reader turned `theta`
   after every hop what is left is a small turn along `(1, -3, 1)`.
2. The beat's three frames are that turn with its axes moved one place each time (`three_copies`, `diagonal`). Added, the
   three stand on colour's axis and nothing stands off it. So the leak starts at the fourth power of the turn.
3. Exactly, with `x = sin^2 theta` (`far_corner`):

       leak = (128 / 531441) x^2 (1 - x) Q [ x K^2 + 3 (1 - x) Q^2 R^2 ]
       Q = 9 - 12 x + 16 x^2,  K = 135 - 360 x + 528 x^2 - 128 x^3 - 256 x^4,  R = 3 + 4 x - 16 x^2

   It starts as `(128 / 27) theta^4`, and at `theta = pi / 60` it is `3.603584728556e-5`, the record's number
   (`kept_hand/KEPT_NODES.txt`).
4. With the same turn a frame at hops one and four, or at hops two and three, shared in any way, it is
   `(32 / 81) S^4 (3 - 2 S^2)`, `S` the sine of the frame's whole turn. At a third of the quarter turn that is
   `(16 - 9 sqrt 3) / 81 = 5.0808e-3` exactly, above the meeting scale (`corner_pairs`): ASTRA-SCREEN-1's 141 times, in
   closed form.
5. Once a frame, at the frame's end, it is zero at any turn (`corner_once`).

## 2. Where in the frame the read sits decides it

A frame read backward has the read at the same places for seven of the thirty-one sets of hops. At equal shares:

| the read at hops | cones under the meeting scale | least gap | `1/alpha` moves by | light's price moves by, for `e^2` |
|---|---|---|---|---|
| 1 to 5 (**ruled**) | 3 | `3.604e-5` | `-7.20` | `-0.0507` |
| 1, 2, 3, 4 | 1 | `1.330e-3` | `-1.62` | `-0.0115` |
| 1, 4, 5 | 3 | `2.652e-4` | `-9.58` | `-0.0623` |
| 2, 3, 5 | 4 | `2.652e-4` | `+8.38` | `+0.0593` |
| 1, 4 (`PAIR_A`) | 1 | `1.005e-3` | `-2.07` | `-0.0146` |
| 2, 3 (`PAIR_B`) | 2 | `1.322e-3` | `-0.017` | `-0.0001` |
| 5 (once a frame) | 7 | none | without end | without end |

- The last two columns are what the cones under the scale add from the meeting scale down to their own gaps, with each
  cone's electric and magnetic shares (`KEPT_HAND_NOTE.md`, section 6): `1/alpha` for three sixteens with their partners,
  light's price for one charged thing.
- The room for `1/alpha` is `0.118` (HALF-1, `GaugeCarryPaid.room_holds_zero`: `0.111` over `6.70` factors of `e`). **Hops
  two and three are the one even set within it.** Two cones stand under the scale there, at opposite momenta, with the
  step `+1` at one and `-1` at the other, and their parts cancel to `1.1 %`.
- At shares of any size that read the same backward, in steps of a hundred and twentieth of the frame's turn, no sharing
  of 7,381 clears the scale: the best least gap is `0.758` of it. The room holds 93. Round hops two and three it is an
  area: with nothing at the frame's end, every sharing with up to `0.09` of the turn at hops one and four is in it.
  Elsewhere it is crossed along lines, where cones of the two signs cancel.
- EFFECTIVE-CONE-1 reads the same pair on another question: hops two and three give the rounder cone, `0.107 %` against
  `0.363 %` (`PAIR-B-ROUNDER`).

## 3. A reader kept for good lifts none of them

With one reader that is never made fresh, each of its marks takes one reversible step (`CrewRest.rests_kept_iff`), and
a reversible step of one thing has no loss to give a gap. Its massless places are 36 at strengths `0`, `1/4`, `1/2`,
`3/4` and `1`: 14 where the step is `+1`, 22 where it is `-1`, hands adding to zero. So light is not the only massless
thing there. With a reader made fresh at every beat light alone keeps its phase, and the state at rest answers no push
(`CrewRest.no_answer`).

The record's prices stand on a third thing: a thing and its mirror, the frame read backward, with the read's loss taken
as the mass between them. There light alone is massless, the step is reversible, and the filled half rests.

## 4. What it asks

1. **The gauge couplings.** The row's clause, that the read lifts the 35 slow nodes above the meeting scale, is proved on
   a fresh reader after every hop. On the ruled reader it holds for 32. The other three, carrying the word's charges as
   the record's light loop has them, move `1/alpha` by `-7.20` against a room of `0.118`. At the far corner the forced
   charges give the same sum, `1` (`KeptLeak.forced_charges`).
2. **One top speed.** The same three move light's price by `-0.0507` for `e^2` below the meeting scale, more than twice
   the electron's whole price. HAND-9 reads the whole of light's price on this carrier.
3. **The step between a loss and a mass.** Every gap here is a loss a beat read as a mass (R-ONE: `HAND5_STAKE.md`,
   section 2 and its owed list; campaign 100b, "the form that makes the leak a mass"). Every price on the record's
   four-band carrier stands on it, and `GANTT.md` has no task for it.

What the record holds that lifts the three:

- the read at hops two and three in place of every hop, which leaves two that cancel;
- a meeting of the sixteen at a cone, which gaps them and keeps the force (convergent, `PRIOR_ART.md` C132). It asks a
  strong meeting, which is a run on the many-walker kernel (A14);
- another charge at a slow cone than the word's. "Which charge light's link gives a corner's mode is the one statement
  the record does not hold" (`KEPT_HAND_NOTE.md`, section 6).

## 5. Checks

`conformance/unify/slow_cones_ruled/run.sh` writes `RUN.txt`; each planted fault is convicted.

- `cones.mjs`: the two tables. The gap of every cone at every one of the 31 sets by two instruments, the record's spin
  forms and the beat as turns of space with the chance written out, `7e-16` apart. Against the record: `KEPT_NODES.txt`'s
  far corner, ASTRA-SCREEN-1's three gaps, HAND-1's sum of shares `-218.5695`, and the two closed forms above.
- `forgood.mjs`: section 3's count.
- `lean/CIRISHolon/SlowCones.lean`: 34 theorems, 7 planted false forms refused.

## 6. Credit

Slow cones of a lattice, and a term in the step that lifts them: Nielsen and Ninomiya; Karsten and Smit; Wilson (C22, C65,
C67). The leak on one kept reader and its zeros: `KEPT_HAND_NOTE.md`. The two pairs' lift, run: ASTRA-SCREEN-1. Sixteen
Weyl things gapped by a meeting that keeps the force: C132.
