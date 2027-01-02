# What a whole turn of the clock gives away

2027-01-02. The reads of `WHOLE_TURN_FORM.md` (committed before any number, amendments 1 and 2). For `GANTT.md` A11,
B7b and B8, and for the run that `STEELMAN.md` names as the end of row 1 (campaign 44).

**With light's own step in the walk, a thing at rest gives off light `9.6` to `16.0` times a beat for each unit of
`e^2`, at every one of the 21 places the step can stand.** At light's share, `3/16`, that is twice a beat; at the
measured strength it is about once a beat. The electron does not last. The ruled meeting alone does the same slowly
where there is a filled sea: a thing at rest lasts `337` beats above it.

## The smallest piece

A walk repeats itself once a beat. What a beat keeps is the sum of its things' phases, up to whole turns. Nothing in it
tells phase `0` from phase `2 pi`.

Take a thing at rest: its phase a beat is `0`. Let it give off one light along `x`, and go back the other way itself.
Light that keeps up with the front turns by `3 l` a beat there. The thing's phase is `3 l` folded back at half a turn.
For every `l` with `3 l` between half a turn and a whole turn the thing's is `2 pi - 3 l`, and the two add to one whole
turn exactly. To the clock, a thing at rest and that pair are one and the same. So the one turns into the other.

There is a picture for it. Inside a beat a thing moves in jerks: along `x`, then `y`, then `z`. A charge that moves in jerks
gives off light at the rate of the jerks, if there is light that turns that fast.

## The reads

Each is a chance a beat at first order, per unit of `e^2` for light and of `theta^2` for the meeting.

| Read | What happens | The chance | By the form's rule |
|---|---|---|---|
| R1 | a thing at rest gives off one light | `9.65 +- 0.14` to `15.97 +- 0.49` over the 21 places, 64 beats | GIVES-LIGHT |
| R2 | a cell of the filled sea gives off one light | `6.64 +- 0.08` | OPEN |
| R3 | a thing at rest, light held to its first band | `0.13` in all, the same after 8 beats and after 64 | SHUT |
| R3 | a cell of the filled sea, light held to its first band | `0.0387 +- 0.0005` | OPEN |
| R4 | a thing at rest lifts one walker out of the sea by one meeting, no light | `1.081 +- 0.005` | OPEN |
| R5 | a cell of the sea lifts two walkers by one meeting, no light | `2.178 +- 0.006` | OPEN |

R2 and R3 stand at light's places 0 and 3. R1 there is `11.3`, `11.6`, `11.9` and `12.3` over 8, 16, 32 and 64 beats:
it creeps up with the logarithm of the beats, as amendment 1 says. Of it `2.0` comes from the first whole turn, `1.7`
from the second and `8.5` from the third.

**At the walk's own strengths.** Light's share is `3/16`, and the measured strength is `4 pi / 137.04 = 0.0917`. The
ruled read is `theta = pi/60` a hop for a charge of one.

| | at `e^2 = 3/16` | at `e^2 = 0.0917` | at `theta = pi/60` |
|---|---|---|---|
| a thing at rest | `1.8` to `3.0` a beat | `0.9` to `1.5` a beat | `2.96e-3` a beat |
| a cell of the sea | `1.2` a beat | `0.61` a beat | `5.97e-3` a beat |
| a cell of the sea, light in its first band | `7.3e-3` a beat | `3.5e-3` a beat | |

Over one a beat a first-order chance says only that the thing is gone within the beat.

## Why no other place or gap mends it

- **Light at the front speed always reaches a whole turn.** Along an axis a step that moves light one link keeps up
  with the front only if it turns a wave by exactly that wave's own angle. So it runs through every phase there is, and
  the thing's phase joins it at a whole turn on a stretch of every axis (proved for every light of one link a step).
- **A circle has no lowest level.** Fill any set of levels on a circle: it has as many edges the wrong way up as the
  right way. The filled sea's wrong edge is where the walk makes half a turn a beat, 18 places. A gap there moves the
  edge and does not take it away.
- **Longer links only put it off.** Light on links three cells long that steps once a beat is at most half a turn a
  beat, as in the first band, and a thing at rest gives off none at first order. Two such lights and the thing pass a
  whole turn on `81 %` of their pairs of waves, so the phases let it back at the next order, `e^4`. That chance was not
  taken.

## In Lean

`lean/CIRISHolon/WholeTurn.lean`, 18 theorems, six planted false forms refused. What is proved and what is computed are kept
apart: the sameness is proved, the chances are computed.

| What | Theorem |
|---|---|
| On every axis the pair's phases add to whole turns exactly, and a thing at rest has none | `whole_turn_on_axis`, `at_rest`, `same_to_the_clock` |
| With one phase what a push carries over grows every beat; with two it stays small for good | `same_phase`, `other_phase`, `other_phase_bound` |
| Every light of one link a step that keeps up with the front does the same | `front_is_the_wave`, `none_escapes` |
| Light of at most half a turn a beat shuts it, but on the beat's 36 nodes; two such lights make a whole turn | `shut_but_on_nodes`, `two_make_a_turn` |
| A filled set on a circle has as many edges one way up as the other | `edges_match` |

## What it gives

**Light's first band has a reason.** The price of a charge, `0.0205143`, is read with light held to its first band, and
`STEELMAN.md` calls that a choice. With it a thing at rest gives off nothing at first order, and with light's own full
step it does not last a beat. At first order the first band is what an electron that lasts asks for. The filled sea
does not rest with it: `0.0387`.

## What it does to the plan

1. **Light's own step** (`LIGHT_STEP_NOTE.md`, B7b) stays a theorem about light alone. My advice that the walk take it
   is withdrawn.
2. **Row 1's named end.** `STEELMAN.md` ends row 1 on a read of both prices with light's own step and the mirror step
   in the walk. With that step in there is no electron at rest to read, and no sea. The end needs other words before
   the run is staked; they are the research lead's.
3. **A11 and B8.** The filled sea is the state every price of light on record is read on. It is at rest while its
   walkers do not meet. With the ruled meeting it lifts walkers at `5.97e-3` a beat and cell, so it is not A11's state.
   `CrewRest.lean` has the states that do rest, the even ones, and there light has no price (`no_answer`).

## What stands

- Every theorem about the walk with one thing in it, and about a few walkers with no sea and no light: their count is
  kept, so a walker alone lasts for good (`CrewMeet.crewRule_lone`).
- The price `0.0205143` and every read of light's price on record, as the answer of a free sea to a field that is held.
- HAND-9 and its weaker strengths: one walker and its reader, no sea that meets.

## Owed

**What keeps a thing at rest for good, once things meet.** A small chance does not do. An electron is measured to last
over `6.6e28` years, which is about `1e79` beats. So it asks for a law that holds exactly, a count beside the clock's
own that a whole turn cannot pay. None is on record. For a thing alone, steps 1 and 7 of the straight line stand side
by side. Once things meet they pull against each other: light at the top speed runs through every phase the clock has
(`front_is_the_wave`), and a thing that lasts asks that none of them be its own. Two places to look, neither of them
worked out: walks along one line that meet and still keep an endless list of counts, with a filled sea that rests
exactly at the front speed (the light-cone lattice of Destri and de Vega, 1987); and a clock whose steps are one of
the walk's own things, so that what it gives it loses (T. D. Lee 1983).

## Checks

`whole_turn/run.sh` writes `whole_turn/RUN.txt` in about three minutes: six checks green, seven planted faults caught,
every read above. C5(b)'s planted fault was added after the reads. For two alike walkers the meeting is one number on
the one state they can share on a site, and the amplitude taken that way is the same to `4.5e-15`.

Seen before the form: the numbers it lists. Seen before amendment 2: R1 at the places 0 and 3, first with a fault in
the sum over light's two ways that C5(a) convicted.

## Credit

That a filled sea on a stepped clock has a second edge at half a turn, where pairs cost nothing once it is coupled to
anything, and the chance a step with energy kept up to whole turns: [Gupta and Short, Quantum
(2025)](https://quantum-journal.org/papers/q-2025-09-03-1845/). A pair at the edge of the zone giving energy away, and
a law that holds one cone: [Beenakker (2026)](https://arxiv.org/pdf/2609.01029). That things that meet under a fixed
beat warm up without end: L. D'Alessio and M. Rigol (2014), A. Lazarides, A. Das and R. Moessner (2014); that it is
slow past any power where each step's own phases are far under a turn: [Abanin, De Roeck and Huveneers
(2015)](https://arxiv.org/pdf/1507.01474). Light given off by a code's own clock and grid is known in plasma codes: B.
B. Godfrey (1974). How long an electron lasts: [Borexino (2015)](https://arxiv.org/pdf/1509.01223), for its decay to a
neutrino and light. The light-cone lattice: C. Destri and H. J. de Vega (1987), described in [Destri and Segalini
(1995)](https://arxiv.org/pdf/hep-th/9506120). Time as a thing of its own: T. D. Lee (1983). Read in extracts: Gupta
and Short, Beenakker, Abanin and co-authors, Borexino, Destri and Segalini; the rest from memory. No source was found
for a thing at rest giving off light on a stepped clock.
