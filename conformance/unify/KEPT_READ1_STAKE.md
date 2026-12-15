# KEPT-READ-1 stake (DRAFT, not reviewed, not frozen): the third orbit's take on the beat with one reader kept across it

witness: step 3 (`StraightLine.step3_thirds`, the thirds), step 8 (`StraightLine.step8_speeds`; PERIOD-SPEEDS-1, the speeds
of the returning patterns on the frame and on the beat), `NuOrbits.three_orbits`, `CubeWalk.lean` (three frames in a row
with the axes turned, `beat_three_cells`), `ReadStack.lean` (`kept_three_thirds`, `fresh_three_thirds`). Campaign 118.

## First line: the record does not fix the rule's rows on the beat

The rule's rows are patterns of one frame repeated: speeds along the read's line `+-1` (periods 8, 16, 32), `+-3^(-1/2)`
(periods 3, 6), `0` (period 4), at the record's momenta (`EndToEnd.rowCos`, `NuWords`). On the beat (PERIOD-SPEEDS-1,
`conformance/omega/PERIOD_SPEEDS1_RESULTS.md`, Beat P) nothing is at rest, the slowest returning pattern moves at
`0.255122`, and the periods 3 and 6 move along one axis at `0.175940` to `0.433013` and `0.016510` to `0.560841`: no beat
pattern has the speeds `0` or `3^(-1/2)` along an axis. At the rows' own momenta (`kept_read1/beat_rows.mjs`, output
`beat_rows.out`, arithmetic on the spine's walk, the band of `arccos` of the beat's cosine, speed per frame):

| row | momentum | beat quasi-energy | beat returns | beat velocity (per frame) | frame speed along the line |
|---|---|---|---|---|---|
| fast | `(0, +-pi/8, 0)` | `3 pi / 8` | yes, period 16 beats | `(0, +-1, 0)` | `+-1` |
| period 3 or 6 | `(pi/4, +-pi/4, 0)` | `0.906433 pi` | no (`2 cos = -(1 + 2 sqrt 2)/2`, not an algebraic integer) | `(-0.119136, -+0.119136, -0.143809)` | `+-0.577350` |
| rest | `(pi/2, 0, pi/2)` | `pi/2` | yes, period 4 beats | `(0, -0.333333, 0)` | `0` |

So on the beat the fast rows are the same patterns at the same speed; the period-3-or-6 rows do not return, and their
component along the read is `0.119136`, with its sign turned against the frame's; the rest row moves at a third of
light's speed along the read. The rule `4 / (1 - v)^2` read with the beat's speeds gives other masses than the record's
three. Which patterns on the beat are the rule's rows is not on the record. Two readings, for the research lead:

- **(A) The same momenta.** The rows are the frame rows' momenta, carried onto the beat; "with" and "against" keep the
  frame's naming (the sign of `k1`). The take is read on the beat at these momenta; the rule's masses stay the frame's.
- **(B) The beat's own returning patterns.** The rows are the beat's returning patterns whose speed along the line the
  rule needs; there are none at `0` or `3^(-1/2)`, so (B) has no third or rest row.

The rest of the stake (carrier, reader, line, gates, tier) waits on that choice.
