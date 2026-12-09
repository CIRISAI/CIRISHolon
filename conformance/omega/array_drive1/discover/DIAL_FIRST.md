# Discovery: the chip's waits on the walk, and what the drive costs on the chip (amendments 7 and 8; counts as zero under amendment 2)

2026-12-09. Instrument: device kernel `kernels/array_walk2.cu` (PTX `392af469...`, no fused multiply-add), host, twin,
referee and surrogates `array-walk2`. Every capture held the one device lock with no other compute process on the card,
which read 63 to 71 C; the card's software power cap and thermal flags were set in every hold (`0x24`), the CPU package
near 96 C. Raw logs: `array_drive1/dial/` (amendment 7) and `array_drive1/a8/` (amendment 8). Nothing here concerns
anything beyond this card. Every read is discovery: it counts as zero until restaked alone and confirmed on fresh
captures.

## The instrument holds

- **Medium W2 is a walk on the card in every arm.** The driven block is `Drive.lean`'s `mTickEquiv` (the plain step,
  then the step restricted to the block with reflecting walls). In SYNC the card is bit-equal to its twin in all six of
  amendment 7's arms and in amendment 8's, with the weight inside the line plus the weight gone through the ends within
  `1.7e-14` of `1`. Amendment 6's medium W could not do this: its wall read one publication twice and dropped another,
  and its total drifted by up to `0.17` in the driven arms (amendment 7's review, M1).
- **Gates.** G-D-SPEC on the CPU: the referee on one array against the twin, 0 differing in 144 cases over twelve
  arms and both axes; the hand case at its stated cells. On the card: 378 unplanted captures (19, 18 of D0 and 144 in
  amendment 7; 18, 75, 50 and 54 in amendment 8), every one with its gates green: G-D-BITS, G-D-FIRED, G-D-NORM and
  G-D-PLACED on all, G-D-CONE and G-D-FRONT on the forward arms, G-E-RETURN on the echo's SYNC captures. The card
  against the referee in the scripted captures of both amendments (twelve and ten) and the hand case: 0 differing.
- **Plants.** P1 to P11 each caught; P4 after ruling 1 of amendment 7 (it was inert by parity at tick 200); P10 as
  ruling 1 of amendment 8 builds it.

## Forced by the cone, shown on the card

The hard front reaches the last cell at tick 574 with nothing driven and 8 ticks sooner for each driven position at two
steps a tick (510, 446, ..., 287 with the whole path driven); 191 at three steps a tick and 143 at four. At every dial
setting and on both axes the card's front is the SYNC twin's at every tick (0 differing).

## What the drive costs in the chip's own time (amendment 8, lines A, B, C)

A plain tick takes `12,344` cycles (16 cells a position, this session). Each arm five captures, taken in turn.

| arm (driven positions, steps a tick) | arrival tick | cycles a tick, against plain | cycles to arrival, against nothing driven |
|---|---|---|---|
| last 8, two | 510 | `1.784` | `1.585` |
| last 16, two | 446 | `1.809` | `1.403` |
| last 24, two | 382 | `1.808` | `1.202` |
| last 30, two | 334 | `1.811` | `1.050` |
| last 31, two | 326 | `1.811` | `1.0254` |
| last 32, two | 318 | `1.811` | `0.999994` |
| last 33, two | 310 | `1.810` | `0.9750` |
| last 36 (the whole path), two | 287 | `1.810` | `0.9024` |
| the whole path, three | 191 | `2.621` | `0.8692` |
| the whole path, four | 143 | `3.429` | `0.8521` |
| last 8, three | 489 | `2.581` | `2.198` |
| last 8, four | 478 | `3.380` | `2.812` |

- **Line A: A-CROSS-32 fires, as predicted, and it is a tie.** The front arrives sooner in chip cycles from 32 driven
  positions on; at 32 the ratio of medians is `0.999994` (44 cycles in 7.09 million), and the five captures straddle `1`
  (`0.99978` to `1.00225`). At 33 it is `0.975` in every capture. The prediction used `1.76` for a driven tick; the
  measured `1.81` puts the crossing between 32 and 33.
- **Line B: B-CONSTANT fires, as predicted.** Each extra step costs `0.79` to `0.81` of a plain tick, the same at two,
  three and four steps (`0.810`, `0.810`, `0.810` with the whole path driven). With the whole path at four steps a tick
  the front arrives in `0.852` of the undriven chip time (`0.8502` to `0.8540`).
- **Line C: C-FLAT fires; the prediction C-RISES is missed.** The extra step's cost at 4, 8, 16, 32, 64 cells a position
  is `0.807`, `0.835`, `0.784`, `0.693`, `0.675`: within `0.10` of its mean, and falling with size from 8 on where a rise
  toward `1` was predicted. The plain tick's cycles (`5,922`, `8,255`, `12,347`, `20,761`, `37,565`) grow by about `525`
  a cell. The derivation left out that the record of every cell's weight is written once an outer tick, not once a
  step: an extra step does the coin and the hop and skips both the outside exchange and the record. So the gain in chip
  time is the sharing of a tick's fixed work (the exchange with the outside and the record) over more steps.

## The echo (amendment 8, line D)

Nothing driven, the source at cell 304, `N` steps forward and `N` backward.

- **In SYNC the walk comes back.** The weight at the source cell after the last tick is within `8.9e-15` of `1` at
  `N = 200` and `4.0e-15` at `N = 100`, on the card, in every SYNC capture (G-E-RETURN).
- **With the chip's half-turns it does not.** Median returned weight over three captures:

| setting (share of exchanges that fire) | `N = 100`, Z | `N = 100`, X | `N = 200`, Z | `N = 200`, X |
|---|---|---|---|---|
| SYNC (0) | `1` | `1` | `1` | `1` |
| the longest 1 % of waits (about 0.005) | `0.946` | `1.000` | `0.849` | `0.868` |
| the longest 10 % (about 0.05) | `0.382` | `0.315` | `0.095` | `0.011` |
| half | `0.067` | `0.075` | `0.011` | `0.014` |
| every wait above its median | `0.003` | `0.317` | `0.027` | `0.0006` |

- **D-OTHER fires; the prediction D-FALLS is missed.** The returned weight falls steeply over the first three
  settings in every arm and axis. Between the two most open settings it rises in three of the four, and the fired
  share itself is not steady there (at `N = 200`, Z, the three captures of the most open setting fired on `0.805`,
  `0.430` and `0.137` of the exchanges). The waits are quantised by the polling, so a threshold at the median sits on
  an edge.
- **Against its controls the echo shows nothing of the chip's own.** The card's returned weight lies inside both
  surrogates' ranges in most captures (outside both in 0 to 2 of 3 per setting, with no one direction). What returns is
  what the same number of half-turns placed at random lets return. CONVERGENT FINDING: the loss of an echo under small
  perturbations is the Loschmidt echo (Peres 1984; Jalabert and Pastawski 2001).

## The chip's waits (amendment 7)

- The fired sets of three captures of one setting overlap by 0 to 15 %, while the fired shares repeat to a few per
  cent.
- In the far-block arm an exchange that fires on one tick fires on the next 16 times more often than independent events
  would, in all three captures; in the slab arm 1.2 to 1.3 times; with nothing driven 0.7 times.
- The weight past the block's far side at the last tick is above both surrogates' ranges in 32 of 144 captures and
  below both in 6; above in 3 of 3 captures in five arm-and-setting cells. In the far-block arm at the half setting the
  card passes `0.039` to `0.057` against `0.011` to `0.034`. A twin-only check added after the captures and outside the
  amendment's reads, the capture's events rotated in time so that runs are kept, raises the control's range to
  `0.008` to `0.043`: runs of half-turns explain part of the excess. CONVERGENT FINDING where the card matches the
  surrogates: a walk whose coin is kicked at random passes from ballistic to diffusive spreading (Brun, Carteret and
  Ambainis 2003; Kendon 2007).

## What would be restaked for confirmation (amendment 2: at most three, each alone, on fresh captures)

1. The chip-time ratio with the whole path driven at four steps a tick, `0.852`, with its bar set from this record's
   spread and a control with the record written every step.
2. The echo's returned weight against the fired share at the two settings that held steady (the longest 1 % and 10 % of
   waits), with the control's range as the bar.
3. The excess of transmitted weight over both surrogates in the far-block arm, with the rotated control staked.
