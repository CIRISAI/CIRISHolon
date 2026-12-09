# Discovery: the chip as a medium, the slowdown that crosses the walk's chain (amendment 14; counts as zero under amendment 2)

2026-12-09. Instrument: medium W3 as in `DRIVE_SKIP_BACK.md`, with the global timer kept after each tick beside the
cycle counter, and the readers `array-walk3 front` and `early`. 35 fresh captures in mode SYNC, five rounds of seven
arms taken in turn, source at cell 32, every gate of amendment 13 green on every capture; then 40 more, 20 with
nothing driven and 20 with a block of 8 at two steps a tick, taken in turn. Records: `array_drive1/w3/a14/`
(`front.txt`, `early.txt`, `plants.txt`, the captures' gates) and `w3/a14_q/`. Nothing here concerns anything beyond
this card.

## What moves

In the walk's chain a position cannot start a tick's exchange before its neighbours publish. A block whose ticks
take longer holds its neighbour back, and that neighbour holds the next. The change in how long a tick takes crosses
the chain in the chip's own time, and each position's cycle counter and global timer record when it arrives.

## The lines

| line | branch that fired | the read |
|---|---|---|
| **K, the slowdown's pace** | **K-FRONT**, as predicted | in 15 of 15 captures the rank correlation of onset against distance is `0.9999` or `1.0000` (the shuffles' 99th percentile `0.44`); the pace is `1.071` to `1.075` ticks a site at two steps a tick, `1.049` to `1.050` at three, `1.034` to `1.038` at four; worst residual `0.49` to `0.67` ticks. No pace is below `1.00` |
| **L, nothing driven** | **L-STILL**, as predicted | no position has an onset in 5 of 5 captures |
| **R, both ways** | **R-BOTH**, as predicted | a block in the middle: to the left, rank correlation `1.0000` and pace `1.1055` in 5 of 5; to the right, pace `1.0000` with residual `0.00` in 4 of 5 and `1.0879` (rank correlation `0.9989`) in the fifth |
| **N, the block backward** | **N-OTHER**; N-AS-THREE was predicted | the block at `-1` settles at `34,130` cycles a tick against `29,660` at three steps forward, 15 % more where the line allowed 10 %; its pace, `1.0414`, is within `0.008` of the forward block's |
| **P, skip against drive** | **P-QUIET**, as predicted | the skipped block's outside positions settle at `1.110` to `1.116` of their first tick (the mark is `1.3`) and none has an onset, while the walk's front reaches the end at tick 510 as it does under the drive |
| **Q, anything ahead of the front** | **Q-EARLY** by the staked statistic; Q-NOTHING was predicted | below |

**On the global timer** the same order and pace: rank correlation `0.998` to `1.000`, pace `1.04` to `1.08` ticks a
site. A plain tick is `8,192 ns` there (the SM clock held at `1,455 MHz` within a capture), so one site a tick is
`122,070` sites a second, and a pace of `1.03` to `1.11` ticks a site is about `110,000` to `118,000` sites a second,
whatever the block's own pace (its settled tick is `14,336`, `20,992` and `27,648 ns` at two, three and four steps).

**Plants on the read.** P16, the onsets of one capture shuffled: rank correlation `0.03`, pace `0.02`, so K-NONE. P17,
a capture with nothing driven read as a driven arm: no onset, so K-NONE.

## Line Q, read twice

- **As staked** (the mean over 5 captures of the far positions' tick before the cone's earliest arrival, the arm less
  `c0`): `+0.84 %` (two steps a tick), `+1.03 %` (three), `+1.12 %` (four) and `+1.41 %` (`-1`) on the cycle counter,
  against a mark of `0.15 %`; `+1.48` to `+1.97 %` on the global timer, against `0.5 %`. Q-EARLY fires.
- **Capture by capture.** A capture is in one of two states from its first tick: every far position's tick is either
  at its usual length or 2 to 4 % longer. In the 5-capture set 2 of 5 captures of each driven arm are in the slow
  state and 0 of 5 with nothing driven; the medians differ by `-0.015` to `-0.034 %`.
- **Run again with 20 captures each, taken in turn** (`w3/a14_q/early.txt`): 7 of 20 captures are in the slow state
  with nothing driven and 7 of 20 with the block driven; the medians are `11,833` and `11,830` cycles, `-0.029 %`
  apart, and equal on the global timer. The staked mean reads `+0.153 %` on the cycle counter (the mark is `0.15 %`)
  and `+0.116 %` on the global timer (the mark is `0.5 %`).

The far positions' tick is the same with and without a driven block. What fired the line is a two-state behaviour
between captures that does not follow the drive, and the staked mean does not see through it. What sets the state is
not read. The line is owed again with the median as its statistic and 20 captures an arm.

## What it is, and is not

A change in the rate of one region's ticks crosses 38 sites of real hardware in order, at 1.03 to 1.11 ticks a site
and at exactly one site a tick on one side, in the chip's own cycles; nothing was read to cross sooner. A skipped
block carries the walk's front as fast as a driven one and holds its neighbours back by a tenth of a tick, where a
driven one holds them back by a whole tick or more. `ChipLimits.cone` and `Drive.front_le_reach` bound the chain's
arithmetic at one site a tick; lines K and Q read the chip against that bound and did not assume it.

The chain's handshake is built by the kernel. The front is the top speed of a medium laid on the chip, measured in the
chip's time; it is not a property of silicon, and nothing here is a measurement of light's speed.
