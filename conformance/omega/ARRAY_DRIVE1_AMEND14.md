# ARRAY-DRIVE-1 amendment 14: the chip as a medium, the slowdown that crosses the chain

2026-12-09. On the research lead's word ("now we have the chip dialed in, how do we use the chip as a medium ... that
is the entire task"). Committed alone, before any capture it reads is taken. It adds one read to the walk medium of
amendments 7, 8 and 13, whose gates stand. Every read here is discovery under amendment 2's rule.

## 1. What was seen before this was written

- The pump sweep (`array_drive1/discover/PUMP_FIRST.md`): the chip has one clock. The 36 sensors' lines agree to
  `0.007 rad`, so the bare chip carries no front (`ChipLimits.uniform_onset`).
- The 25 captures of amendment 8's lines A and B kept in the session's data directory (five each of `k8m2`, `k8m3`,
  `k8m4`, `k16m2`, `k24m2`), read on 2026-12-09 for each position's cycles a tick. The tick at which a position's
  tick first passes halfway from its first value to its settled one, held three ticks, against its distance from
  the block: rank correlation `1.0000` in 25 of 25 (the shuffles' 99th percentile `0.39` to `0.68`); `1.105` to
  `1.110` ticks a site in `k8m2`, `1.044` in `k8m3`, `1.051` in `k8m4`, `1.122` to `1.127` in `k16m2`, `1.060` in
  `k24m2`; worst residual `0.5` to `0.7` ticks. In five captures with nothing driven no position slows. The settled
  tick is `22,000` cycles at two steps a tick, `31,900` at three and `41,700` at four, against `12,100`.
- The CPU gate of medium W3 (`array_drive1/w3/spec.txt`), which reads no cycle. Captures of W3 are queued on the
  card; none has been read.

## 2. What moves, and what the spine says of it

In the walk medium a position cannot start a tick's exchange before its neighbours publish. A block whose ticks
take longer holds its neighbour back, which holds the next back. The slowdown is a change in how long a tick
takes, and it crosses the chain in the chip's own time.

- `ChipLimits.cone`: a site that reads only its neighbours depends after `t` steps on nothing further than `t`
  sites. `Drive.front_le_reach`: the same bound for the walk's own front. These are theorems about the chain's
  arithmetic. They do not bind the chip: its positions share one clock, one supply and one memory, and a change in
  a block's work can reach a far position through any of them. **Whether anything crosses ahead of one site a tick
  is what this amendment reads. It is not assumed.**
- A look at the stored captures for it: over ticks 2 to three before the cone's earliest arrival, the tick of
  positions 0 to 19 differs between a driven arm and `c0` by `+0.050 %` (`k8m2`), `+0.021 %` (`k8m3`) and
  `-0.029 %` (`k8m4`) of a tick, in cycles; one position stands at `3.7` of its own spread and the rest within `3`.
  Those captures hold the cycle counter only; the global timer was not kept.

## 3. The read

Medium W3's kernel is given one more record, the global timer after each tick, beside the cycle counter; the walk's
bits do not change (G-D-BITS). Every read below is made twice, on the cycle counter and on the global timer.

For each position outside the driven block, from the counter after each tick: its tick's length; its first
value (tick 1) and its settled value (the median over ticks 300 to 700); and its onset, the first tick at which the
length passes halfway between the two and stays there for 3 ticks. A position whose settled value is below `1.3`
times its first has no onset.

Arms, each 5 fresh captures in mode SYNC taken in turn, source at cell 32:
`c0`; `k8m2`, `k8m3`, `k8m4` (a block of 8 at the line's end); `k8m-1` (the block backward, three steps a tick);
`z8` (the block skipped); `m8` (a block of 8 in the middle, positions 15 to 22, at two steps a tick).

## 4. The lines (exactly one branch fires a line)

**Line K, the slowdown's pace.** Arms `k8m2`, `k8m3`, `k8m4`, 15 captures. Read on the cycle counter: the rank
correlation of onset against distance, and the pace (the least-squares slope, ticks a site).
- **K-FASTER:** in any 1 capture the rank correlation is `0.99` or more and the pace is below `1.00`: the slowdown
  outruns one site a tick.
- **K-FRONT:** in all 15 captures the rank correlation is `0.99` or more and the pace lies from `1.00` to `1.15`. *Predicted.*
- **K-SLOWER:** the rank correlation holds in all 15, no pace is below `1.00`, and 1 or more is above `1.15`.
- **K-NONE:** otherwise.

**Line Q, anything ahead of the front.** Arms `k8m2`, `k8m3`, `k8m4`, `k8m-1` against `c0`. Read, on each clock: the
mean tick of positions 0 to 19 over ticks 2 to three before the cone's earliest arrival at that position, the arm
less `c0`, as a share of `c0`'s tick, over the 5 captures; and the same position by position against the spread of
`c0`'s 5 captures.
- **Q-EARLY:** on either clock, in any of the 4 arms, the mean difference is beyond `0.15 %` of a tick on the cycle
  counter or beyond `0.5 %` on the global timer: something reached the far positions ahead of the front. The clock,
  the arm and the positions are printed.
- **Q-NOTHING:** all 8 mean differences are within those marks. *Predicted.*

**Line L, nothing driven, nothing crosses.** Arm `c0`.
- **L-STILL:** no position has an onset in any of 5 captures. *Predicted.*
- **L-MOVES:** otherwise.

**Line R, both ways.** Arm `m8`: positions 0 to 14 on one side, 23 to 37 on the other.
*Derived:* the handshake is the same to the left and to the right.
- **R-BOTH:** on each side, in all 5 captures, rank correlation `0.99` or more and a pace from `1.00` to `1.15`. *Predicted.*
- **R-ONE:** on 1 side only.
- **R-NEITHER:** on 0 sides.

**Line N, backward.** Arm `k8m-1` against `k8m3`.
*Derived:* a block at `-1` takes three steps a tick (one forward, two backward), as a block at 3 does.
- **N-AS-THREE:** its settled tick is within `10 %` of `k8m3`'s and its pace within `0.05` ticks a site of `k8m3`'s. *Predicted.*
- **N-OTHER:** otherwise.

**Line P, skip against drive.** Arm `z8` against `k8m2`.
*Derived from amendment 13's line G:* a skip tick is one coin, one exchange, one record and a hop of two, so it costs
between `1.0` and `1.3` plain ticks, where the drive at two steps costs `1.81`.
- **P-QUIET:** the settled tick of `z8`'s outside positions is below `1.3` times their first value in all 5
  captures: the skipped block carries the walk's front twice as fast and sends no slowdown. *Predicted.*
- **P-SLOWS:** it is `1.3` times or more: the skip also launches a slowdown, whose pace is printed.

## 5. Gates and plants

Amendment 13's gates on every capture (G-D-BITS, G-D-NORM, G-D-PLACED, G-D-CONE, G-D-FRONT). Two plants on the read,
each nonzero in the sector the plant acts on:
- **P16:** the onsets of one capture of `k8m2` shuffled over its 30 positions. Line K must read K-NONE on it.
- **P17:** a capture of `c0` read as if it were `k8m2`. Line K must read K-NONE on it (no onset).

## 6. What a read here says

The chain's handshake is built by the kernel, and the front is the top speed of that chain in the chip's own time.
It is a medium laid on the chip, measured in the chip's cycles; it is not a property of silicon, and nothing here is
a measurement of light's speed.

misfits: M-PLANT-OBS, M-PLANT-SECTOR, M-BAR-FROM-THE-READ, M-DEVICE-CLASS.

- M-PLANT-OBS, M-PLANT-SECTOR: P16 and P17 act on the onsets the read forms, and each is nonzero in the sector the
  plant acts on.
- M-BAR-FROM-THE-READ: the bars `0.99` and `1.00` to `1.15` were set after the 25 stored captures of section 1 were
  read, and they hold those captures. They are read here on fresh captures and on three arms never captured
  (`k8m-1`, `z8`, `m8`). The edge `1.00` is where the chain's own cone sits, and a pace below it has its own
  branch. Line Q's mark on the cycle counter, `0.15 %`, is three times the largest difference in the stored
  captures; its mark on the global timer, `0.5 %`, comes from that timer's step of 1,024 ns against a tick of about
  5,100 ns averaged over about 2,000 ticks, and no capture has kept the global timer.
- M-DEVICE-CLASS: every capture is on the one card.

witness: `CIRISHolon.ChipLimits.cone`, `CIRISHolon.ChipLimits.uniform_onset`, `CIRISHolon.Drive.front_le_reach` (what the
chain's arithmetic allows; lines K and Q read whether the chip keeps to it).
