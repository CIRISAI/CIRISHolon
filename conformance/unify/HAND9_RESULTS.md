# HAND-9 results: light and the electron at full strength on the forced reader's carrier

For the research lead's review; not on main.

**Outcome: LIGHT-FASTER.** At `lambda = 1` on `f = 9`, one reader kept across the beat and turned at every hop, with
`d = delta_gamma - delta_f` and `b = 2e-5`:

| | light, axis mean | the electron, axis mean | `d` | outcome |
|---|---|---|---|---|
| `f = 9`, the forced reader | `-1.162994657` | `-0.040427893` | `-1.122566764` | **LIGHT-FASTER** |
| `f = 0`, first order (HAND-6) | `+0.034147230` | `0.021369930` | `+0.0127773` | LIGHT-SLOWER |
| `f = 3`, fresh reader (HAND-8) | `-0.0410062778` | `0.0187215122` | `-0.0597277900` | LIGHT-FASTER |
| `f = 5`, fresh reader (HAND-8) | `-0.0931269890` | `0.0219487408` | `-0.1150757298` | LIGHT-FASTER |

**In plain words.** With one reader kept across the beat, light is the only massless thing, and that is not enough. The
beat's 35 slow places are lifted, but by so little that light still feels them: they give `-1.157` of light's `-1.163`, and
light's own place gives `-0.006`. So light is the cheaper by `1.1226` for each unit of coupling, `0.2105` at light's share
`3/16`. On the first-order carrier the same number is `+0.0024`.

**No weaker strength mends it.** With less strength the slow places close, light feels them more, and the gap between the two
prices grows. At every strength in `(0, 1]` light is the cheaper by at least `1.1226` ("The other strengths", below).

The stake's own line (section 5): at full strength the ruled carrier does not give one price, light the cheaper. This is a
read against the ruled carrier at full strength; one price then needs another strength (the ladder, next stake) or another
read. The forecast (section 6) was LIGHT-FASTER, from the same cause. No outcome moves a row of the fair table by itself
(stake, section 5).

The stake is `HAND9_STAKE.md` (frozen at `a8826ed8`), with amendments 1 to 4. The read is made under amendments 3 (both
integrals on places laid by the carrier's own gaps, `20d9d36ac`) and 4 (G-Z7's bar at the halved step, `e3981ee7c`), which
the research lead ruled on 2027-01-01 (`HAND9_RULING_2027-01-01.md`, `029b70d3c`). Every gate stood green and every plant
convicted before the first line was made (`hand9_runs/amend3/`, `ba27149d2`).

## The lines

Light: five lines on the layouts A and B. The electron: three on E and E1. Every line is made on the processor by the
certified kernels `kernel_h9.wasm` and `kernel_h9e.wasm`, the last by the referee. `hand9_runs/read_amend3/`.

| line | layout, order | points | seconds |
|---|---|---|---|
| main, light | A, 6 | 6,507,000 and the origin's ball 442,368 | 6,764 |
| np, light | A, 5 | 3,765,625 | 3,307 |
| npp, light | B, 5 | 3,898,875 | resumed once (departures) |
| b34, the ball at three quarters | A | 186,624 | 227 |
| half, every step halved | A, 5 | 3,765,625 and 442,368 | 4,240 |
| e, the electron | E, 8 | 808,448 | 943 |
| e1, the electron | E1, 6 | 1,081,944 | 1,321 |
| e1h, every step halved | E1, 6 | 1,081,944 | the referee |

## The reader's gates and plants

| gate | reads | bar | plant | reads |
|---|---|---|---|---|
| the lines are the list's | every layout, count, order and step as amendment 3 lists them | equal | P-L, N' in the place of N'' | refused |
| G-Z2 (iii), the long part at no momentum | `3.4e-9`, `2.8e-8`, `4.1e-8` | `2.0e-6` | P-Z2b, the constants left out | `3.4e-3` |
| G-Z3, light's whole error | `N_gamma = 1.007e-7` | `6.67e-6` | P-Z3, a coarse layout | `0.90` |
| G-Z5, light stays massless | `3.9e-11`, `3.4e-11`, `9.3e-12`; the scalar's `9.0e-19` | `6.67e-7`; `1e-12` | P-Z5c, the ball's part moved by a tenth | `2.9e-4` |
| G-W5, the electron's whole error | `e_f = 3.200e-7` | `6.67e-6` | P-E, a coarse layout | `3.1e-2` |
| outcome 2, no logarithm left at the origin | `1.1e-11` | `6.67e-6` | P-Z9, one planted | `7.2e-2` |
| G-Z6, the axes (reported) | below | | P-Z6, one value moved by `1e-4` | read back as `1.000e-4` |

## The gates before the read

Made on 2027-01-01 before any line (`hand9_runs/amend3/README.md`), each with its plant.

| gate | reads | bar | plant | reads |
|---|---|---|---|---|
| G-K0, the kernels against the referee's pins and HAND-8's forks | 0 differing | 0 | P-K0 | caught |
| G-K3, the axes turned | mass `8.9e-16`; light's point `1.8e-14`; the electron's `4.1e-15` of its scale | `1e-14`; `1e-13`; `1.5e-13` | P-K3 | `0.76`; `8.2`; `0.071` |
| G-BALL, each ball resolved | largest node `1.72e-8` (A), `3.00e-8` (B) | `6.17e-8` | P-BALL | `3.49e-3` |
| G-KA, light, on answers the record holds | F0 at `0.95`, `0.86`, `0.90`: `3.4e-8`, `5.3e-8`, `2.2e-7`; F5 at `1`: `2.6e-7` | `6.67e-6` | P-KA | `6.55e-3` |
| G-KA, the electron, on F0, F3 and F5 | `2.1e-8` on each | `6.67e-6` | P-KAe | `4.8e-3` |
| G-W, the chain's factored form | `2.4e-14` | `1e-12` | P-W4 | `9.8e-3` |
| G-W1, the price at `lambda = 0` | `-1.5e-6` of `0.0205139` | `6.67e-6` | P-W9a, P-W9b | `0.131`; `0.349` |
| G-Z1, the point against the jet | `9.95e-9`; the spheres `2.4e-8` | `1e-7` | P-Z1c | `1.0e-6` |
| G-Z2 (i); (ii); (iv) | fall `3.96`, `2.3e-8`; fall `4.00`, `6.8e-11`; `1.5e-12`, `2.3e-13` | `3`, `1e-6`; `1e-9` | P-Z2a; P-Z2d; P-Z2c | fall `0.04`; `2.08`; `5.1e-3` |
| G-Z4, `lambda = 0` | nodes `6.6e-7`; sums `7.6e-7` | `3e-6`; `1e-5` | P-Z4 | `0.203`; `1.85` |
| G-Z5, the scalar | `1.8e-17` | `1e-12` | P-Z5b | `1.7e-2` |
| G-Z7, the reversed carrier | `1.012e-10`; at the doubled steps within `1e-10` | `4e-10`; `1e-10` | P-Z7, P-Z7b | `0.485`; `0.549` |
| G-Z8 (i), the exterior's gap | `0.03850` (A), `0.03886` (B) | `0.03810` | P-Z0 | `4e-5` |
| G-Z8 (ii), the gapped cones | least fall `835` | `500` | P-Z8 | `0.875` |

## The three axes (reported)

| | along `x` | along `y` | along `z` | mean |
|---|---|---|---|---|
| light | `-1.106644` | `-1.226543` | `-1.155797` | `-1.162995` |
| the electron | `-0.041766` | `-0.039084` | `-0.040433` | `-0.040428` |
| the difference | `-1.064877` | `-1.187459` | `-1.115364` | `-1.122567` |

The price without the read is alike on the three axes to `4e-11` (PRICE-FORM-3). On this carrier it is not: light's parts
by `0.12`, a tenth of it, and the electron's by `0.0027`, a fifteenth of it. The reader starts fresh at the beat's first
frame and turns on through the three, so the three frames are not read alike. The electron's price has changed its sign on
this carrier: it is `+0.0205` with no read.

## Where light's number comes from (reported)

Light's number split over the zone, each box of the main line counted to the nearest of the 36 places. The line's own
checkpoint keeps every box apart, so this is the read itself, cut up (`hand9_runs/read_amend3/beside/where.mjs`, its boxes
add to the line's own sum within `1e-12`; `near.mjs` for the cones).

| the place | how many | step there | gap a beat | cone weight | near-logarithm | the read's boxes give |
|---|---|---|---|---|---|---|
| `theta` on the diagonals | 4 | `-1` | `1.7e-2` to `3.7e-2` | `-0.2849` | `-0.636` | `-0.620` |
| `pi/3` on the axes | 6 | `-1` | `9.6e-2` to `1.4e-1` | `-0.5577` | `-0.158` | `-0.396` |
| `pi - theta` on the diagonals | 4 | `-1` | `3.2e-3` to `1.9e-2` | `-0.0424` | `-0.157` | `-0.188` |
| `(pi/2)^3`, odd | 4 | `-1` | `1.7e-2` to `2.1e-2` | `-0.0450` | `-0.117` | `-0.171` |
| `(pi, pi, pi)` | 1 | `-1` | `3.6e-5` | `-0.0113` | `-0.100` | `-0.115` |
| `pi` on the axes | 3 | `-1` | `7.5e-2` to `8.4e-2` | `-0.0366` | `-0.042` | `-0.075` |
| `2 pi/3` on the axes | 6 | `+1` | `7.2e-2` to `2.2e-1` | `+0.0654` | `+0.038` | `+0.080` |
| `(pi, pi, 0)` | 3 | `+1` | `9.6e-3` | `+0.0338` | `+0.110` | `+0.119` |
| `(pi/2)^3`, even | 4 | `+1` | `2.8e-3` to `5.9e-2` | `+0.0450` | `+0.146` | `+0.208` |
| the 35 together | 35 | | | `-0.8338` | `-0.915` | `-1.157` |
| light's own place, its ball and constant | 1 | `+1` | none | `0` | | `-0.006` |

- The near-logarithm is the stake's, `s (e - b) ln(R_n / g_n) / (24 pi^2)`; the cone weight is the same without the
  logarithm (amendment 3, item 13). Place by place it has the read's sign, and together four fifths of its size.
- Under half a percent of the zone, the part with a half-gap below `0.2` a beat, gives `-0.874`. Three percent, below `0.4`,
  gives `-1.086`.
- With the fresh reader of HAND-8's `f = 5` the same `theta` places have gaps of `0.77` a beat, and light's number is
  `-0.093`.
- `(pi, pi, pi)`'s gap goes as the fourth power of the strength, so its near-logarithm moves by `0.045 ln lambda`.

## The other strengths

**On this reader the two prices are one at no strength.** `d` rises with the strength all the way up to its value at full
strength, so it is at most `-1.1226` everywhere in `(0, 1]`: NONE, by the rule of `HAND9_SLOPE_FORMS.md` (committed before the
run, amendments 1 to 5 each before the rerun it governs). Read on 2027-01-02, `hand9_runs/slope/out/`.

The rule bounds how fast `d` changes with the strength `lambda`. `P_chi` is what pushes light's price up near ten named slow
places, `N` what pulls it down anywhere, `P` what pushes the electron's up. The slope of `d` is at least `P_chi - N - P`.

| strength | `lambda P_chi` | `lambda N` | `lambda P` | `P_chi` over `N + P` |
|---|---|---|---|---|
| `1` | `1.1981` | `0.2936` | `0.0493` | `3.49` |
| `0.7` | `1.8174` | `0.3067` | `0.0302` | `5.39` |
| `0.5` | `2.2901` | `0.3085` | `0.0174` | `7.03` |
| `0.35` | `1.9791` | `0.3087` | `0.0095` | `6.22` |
| `0.25` | `1.0361` | `0.3085` | `0.0050` | `3.30` |
| `0.15` | `1.0530` | `0.3082` | `0.0018` | `3.40` |
| `0.1` | `1.0576` | `0.3079` | `0.0008` | `3.43` |
| to `0`, in closed form | `1.6269` | `0.3206` | `0` | `5.07` |

Between two neighbours the rule takes the worse of the two ends, and each quantity a tenth the wrong way, so it asks `1.22`.
The least it found is `3.26`.

| check | reads | asked | planted fault | reads |
|---|---|---|---|---|
| light's known answer, this carrier less HAND-8's at full strength | off by `0.04 %` | `2 %` | one axis left out | off by `37 %` |
| the electron's | off by `0.75 %` | `2 %` | one axis left out | off by `33 %` |
| the limit at `0` against the record's cone weights | `1.86795`, `1.86799` | `2 %` | the weight on no place | not settled |
| the electron's region | `4.959741`, `4.959683` | a thousandth | | |

Light's known answer came back red three times, off by `2.1`, `2.8` and `3.6 %`, and the run stopped there each time before
any strength was formed. The cause was a floor on the grid at the far corner, which the known answer counts and the rule
does not (amendment 5). By its design the run gives no price and no `d` at any strength below full.

## Where the five readers stand

`HAND_CARRIER1_STAKE.md` asks three things of a reader at one strength: light is its only massless thing, its two prices are
one, and the walk takes the neutrinos' third pattern on it.

| reader | light alone massless | one price | the pattern | |
|---|---|---|---|---|
| F0, fresh after every hop, first order | yes | at `0.946455` (HAND-6) | yes | holds |
| F5, fresh, compounded | yes, off its closings | at four strengths, derived to lie in four stretches | owed at each | open |
| F3, fresh, compounded | yes | at none (the same bound, `HAND_LADDER1_STAKE.md` section 3, a draft) | | fails |
| K3, kept, turned once a frame | no, seven corners stay | | | fails |
| K15, kept, turned at every hop (this read) | yes | at none | yes (HOP-READ-1) | fails |

So the stake's decision lies between ONE and MANY, and F5 alone decides it (B1b). The reader that holds, F0, starts fresh after
every hop, fifteen reads a beat, where full strength is a whole bit at each (the stake's section 2). The one whose full strength
is a single bit a beat holds at no strength.

## What the two numbers are

They are two pieces of the row, not the row (`ONE_SPEED_ASKS_NOTE.md`, on the branch `claude/one-speed-asks`, committed at
`d384cef63` while the first line was running and before any number was seen). Light's price here is what one two-part
charged thing gives it. The electron's is its price under light alone. The partners' lines, the scalar exchange and the
force's own loop stand outside both.

That note registered where the two prices are one once the partners' lines are in, at the shares the record gives them:
`d` between `-0.005` and `+0.012`. The read's `d` is outside it by `1.118`. So, as registered, it is a debt to the lines
left out, and its size is what they have to give. At the record's shares the partners' lines do not give it: at every slow
place they add half of the word's part, with its sign (`OneSpeed.cone_share`), and with `ONE_SPEED_NOTE.md` 5c's shares the
difference goes to `-1.67`.

## What the carrier's step leaves out

The step that turns the read's loss into a mass reaches past the walk's three cells a beat (`LightLine.mass_outruns`,
`LIGHT_LINE_NOTE.md`, on the branch `claude/one-speed-asks`). On this carrier light goes exactly one cell a frame with all 35
slow points lifted, the fastest wave on an axis goes `1.085` cells a frame, and `4.46e-3` of a thing that starts in one cell is
beyond three cells after one beat. A step that stays within three cells and opens the same gaps leaves light short by at least
`2.82e-3` of its speed (`LightLine.record_line`), or `2.64e-3` on a filled sea. That part stands beside `d`, not in it.

## Departures

- The machine restarted at 22:51 UTC on 1 January, during line `npp`. The line was resumed from its checkpoint by the same
  command; every other line ran through.
- Eight of the ten lines were committed before the reader had run, unopened (`f2a6ae368`). No line's numbers were looked at
  before the certified reader's output.
- The two carriers read beside, `f = 10` (by size) and `f = 11` (`-ln(1 - L)`), were not run when this was written. They
  decide nothing.
- Under amendment 3 the slow places have no balls of their own; the boxes resolve them. The stake's beside line for each ball
  is given from the boxes.

## What is owed

- The partners' parts on this carrier, line L and line E (stake, section 4). Their instruments are on other branches and
  hold other forms; a build for `f = 9` starts from a brief.
- **What a carrier has to do for one price.** The 35 places' pushes must add to nothing, or their gaps must open to the
  size of the zone. Less strength does the reverse: the gaps close, and with the cone weights the record holds at no
  strength (`HAND1_AMEND1.md`; their sum `-0.923`) light's number goes down without end.
- On the first two counts the record holds: hops two and three read alone leave two places under the meeting scale with
  opposite pushes (`SLOW_CONES_RULED_NOTE.md`, section 2, on `claude/one-speed-asks`); and a rule within the walk's three
  cells a beat that lifts all 35 (`LOCAL_MIRROR_NOTE.md`, same branch), its strengths free. Each needs a stake before a price
  is read on it.

The regime of every number: the beat of `beat_list()` from its own start; the four-band carrier of HAND-5 section 2 with the
mass `L_1(k)` at `lambda = 1`; zero external momentum taken before the node's own scale (`q << 3.6e-5`),
`C_O = -1/(40 pi^2)`, per block and per frame; the electron by Route R at the readout `(3, 1.8, 0.8) mu`; `b = 2e-5`.
