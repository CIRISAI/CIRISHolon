# ARRAY-DRIVE-1 amendment 7: the chip's waits choose the half-turns (mode DIAL), on a medium whose driven block is a bijection

FROZEN 2026-12-09, committed alone after one blind review (`ARRAY_DRIVE1_AMEND7_REVIEW.md`: RUN AFTER FIXES, 5 must-fix
and 10 should-fix items, every one applied in one pass; the draft is `3427dc7f`) and before any capture of what it
defines. It adds a medium, W2, and a mode, DIAL, beside amendment 6's medium W, which stays on the record with its reads.
Amendment 2's rule governs: every read here is discovery and counts as zero until a finding is restaked alone and
confirmed on fresh captures. It changes no arm, gate, plant, floor, bar or branch of lines SPEED, REFLECT and BUILD. On
the research lead's direction of 2026-12-09, in the lead session's conversation ("now we can re-run our failed experiment
in the GPU with a new approach"; "write and run it yourself"). The design below is the lead session's, not his ruling.
Nothing here concerns the vacuum, light, or anything beyond this card (the stake's section 0).

witness: read_mixture (Read: on a real flavour vector, the read with keep `cos 2 theta` equals doing nothing with weight
`cos^2 theta` plus the half-turn about the axis with weight `sin^2 theta`. Z on the amplitudes `(R, L)` is the half-turn
of that vector about its z axis and X about its x axis. So the average over captures of half-turns fired at a cell with
share `q`, independently, is the read about that axis with keep `1 - 2 q`. One capture is one sequence of half-turns)
witness: flip_norm (Read: the half-turn keeps every length)
witness: m_tick_slab_perm (Drive: the plain hop everywhere, then the hop restricted to the slab with reflecting walls,
is a bijection of the sites for every whole number of ticks; medium W2's driven block is this map at two ticks)
witness: front_le_reach (Drive: steps of reach `r_i` compose to reach at most their sum; with reach 0 for the half-turn
this is the cone, the upper bound. That the front is attained under half-turns is section 3's argument on paper and the
check of G-D-SPEC, not a Lean theorem)
witness: cone (ChipLimits: neighbour-only reads keep the light cone)

misfits: M-PLANT-OBS, M-PLANT-SECTOR, M-CONTROL-CANNOT-FAIL, M-DEVICE-CLASS, M-SPINE-UNREAD, M-COND-PROBE,
M-IDLE-CALIBRATED-TIMEOUT, M-NONBIJECTIVE-STEP, M-REDISCOVERY-UNCREDITED, M-LOOP-BLIND. The spine was read first: `Read.lean`
(`read_mixture`, `flip_flip`, `flip_norm`), `Drive.lean` (`reflFn`, `mTickEquiv`, `m_tick_slab_perm`,
`m_tick_slab_bulk`, `naive_slab_not_injective`, `front_le_reach`), `ChipLimits.lean` (`cone`), and step 10 of
`StraightLine.lean`. M-COND-PROBE: the half-turn is applied inside the tick, after a hop, and is part of the step the
twin replays. M-DEVICE-CLASS: the card is held to the twin's bits, never to a tolerance. M-NONBIJECTIVE-STEP: section 1's
second item, and the reason for W2. M-REDISCOVERY-UNCREDITED: section 5's control and its credits.
M-IDLE-CALIBRATED-TIMEOUT: a job's timeout is a limit on the job and reads nothing. M-LOOP-BLIND: contacted by the
word for the kernel's polling of a neighbour's publication; no holonomy is read.

## 1. What was seen

- **Amendment 6's first runs** (`array_drive1/discover/WALK_FIRST.md`). SYNC: the card is bit-equal to its twin in every
  arm (0 of 486,400 weights differing); the front past `1e-12` crosses the driven block in 128 ticks against 176. FREE:
  reading a neighbour's latest publication without waiting breaks the run from the first tick (65.3 % of the weights
  wrong with nothing driven). The record's sentence: "a mode that lets it in at a bounded size ... is what would
  measure it."
- **Medium W's wall is not a bijection** (this amendment's review, M1, from the code and a serial copy of the twin). A
  block position reads its outside neighbour's one publication on both of its sub-ticks, and the block's first
  publication toward that neighbour is read by no one. One amplitude enters twice and one is dropped, the kind of map
  `naive_slab_not_injective` rules out. With the weight that leaves the open ends counted, the serial copy's total stays
  at `1` to `1.5e-14` with nothing driven and departs from `1` by up to `0.17` in the driven arms (`1.0207` at the last
  tick for the slab, `1.1411` for the far block). Amendment 6's gate G-W-NORM read the first 30 ticks only, before any
  weight reaches a wall, so its `6.7e-16` says nothing about the driven arms. Amendment 6's front times stand; its word
  "lossless" holds for the arm with nothing driven.
- **The BARRINGTON line** (`conformance/omega/BARRINGTON_LINE_SUMMARY.md`): two things meet through the read at any
  strength, one deciding what happens to the other.
- **The review's own arithmetic**, a serial copy of amendment 6's twin with a half-turn added, on event patterns drawn
  from a seeded generator and not from any chip: on medium W the hard front is at SYNC's cell at 800 of 800 ticks in 48
  patterns. No arithmetic of medium W2 had been done when this was frozen.
- **No capture of mode DIAL or of medium W2 exists**, on the card or in a twin.

## 2. The medium W2 and the mode DIAL

**Medium W2.** A line of 38 positions of `C = 16` cells (608 cells), two real amplitudes `(R, L)` a cell, the source one
right-mover at cell 32, the two ends open, coin 45 degrees, 800 outer ticks, one position per SM pair as in amendment 6.
These sizes are a condition of section 3. One outer tick is two parts:

1. *The plain step, everywhere.* A coin on every cell, then the hop: `R` one cell right, `L` one cell left, each position
   exchanging its two boundary amplitudes with its neighbours.
2. *The second step, inside a driven block only.* A coin on every cell of the block, then the hop restricted to the
   block with reflecting walls (`reflFn`): inside the block `R` moves one cell right and `L` one cell left, positions of
   the block exchanging with each other; the right-mover at the block's last cell becomes the left-mover of that same
   cell, and the left-mover at its first cell the right-mover of that cell. Nothing crosses a wall in this part.

That is `mTickEquiv` at two ticks with a coin before each hop. Every part is a rotation or a rearrangement, so the
weight inside the line plus the weight that has left through the two ends is `1` in every arm.

**Mode SYNC on W2.** An SM waits until its neighbour has published the amplitude it needs. The run is a fixed function
of its inputs.

**Mode DIAL.** The exchange is SYNC's. In addition:

- *The wait.* The SM reads the cycle counter, then polls both neighbours' publications in one loop until both are
  there. For each side, `w` is the cycle count at which that side's publication was first seen, less the count at the
  start. `w` is recorded for every outer tick, part, position and side that has an exchange.
- *The dial.* For every (position, side, part) a threshold. The event fires when `w` is above it. The fired bit is
  recorded beside `w`.
- *The half-turn.* After the hop of that part, for each side whose event fired, the boundary cell on that side (the
  position's cell 0 for the left neighbour, its cell `C - 1` for the right) takes the half-turn about the run's axis.
  Two axes, each its own arm: **Z**, `(R, L) -> (R, -L)`; **X**, `(R, L) -> (L, R)`. Both are exact in floating point.

No amplitude enters `w`: the chip's waits do not depend on the walk's state. The chip is a source of half-turns placed
by its own timing, not a meter of the walk.

**Mode SCRIPT.** The exchange is SYNC's and the events are a list given by the host. It exists for G-D-SPEC and the
plants.

**The twin replays.** It is SYNC's twin with the half-turns added, driven by the card's recorded fired bits.

**The thresholds, fixed by rule before any DIAL capture.** For each arm, three captures in SYNC record `w` with no
half-turn (step D0). For every (position, side, part), `m` is the median of its `w` over the three. The **excess** of a
wait is `w - m`. So the program's own fixed imbalance (a neighbour that always has twice the work) fires nothing and
only the variation does. Pooling the positive excesses of the three D0 captures, `Q_x` is the smallest value `v` with at
least the share `x` of them at or below `v`. The arm's settings are: SYNC; `w - m > Q99`; `> Q90`; `> Q50`; `> 0`.
Settings that coincide are run once, and the record says so. Every capture's realised fired share is printed and the
setting is labelled by it, since a capture with half-turns does not have D0's timing. An arm whose D0 captures hold
fewer than 100 positive excesses is read in SYNC and at `> 0` only.

**Arms.** None; the slab (positions 14 to 21); its interior alone (16 to 19); its walls alone (14, 15, 20, 21); the far
block (30 to 37); both (the slab and the far block).

## 3. Derived before any capture

- **Every W2 capture is a walk, in every arm, at every setting.** Section 2's parts are rotations and rearrangements
  (`m_tick_slab_perm`), and the half-turn keeps every length (`flip_norm`).
- **The cone holds at every setting** (`front_le_reach`; ChipLimits' `cone`): no weight beyond one cell an outer tick
  outside a driven block and two inside it, exactly `0.0`.
- **The hard front is where SYNC puts it, at every setting, up to its arrival at the last cell.** The furthest cell with
  weight not exactly zero is reached by right-moving steps only, and its amplitude is a product of the coin's entries,
  none of which is zero at 45 degrees. Z leaves a right-mover alone. X moves it to the left-mover's slot, and the next
  coin gives that cell a right-moving part again (`-sin theta` times it), which the next hop carries on. At a driven
  block's far wall the second step turns the arriving right-mover into a left-mover of the last cell, with or without an
  event, and the next outer tick's coin and plain hop carry it out: SYNC and DIAL lose the same step there. On paper
  this is an argument; G-D-SPEC checks it on synthetic patterns in every arm before any capture. With `C = 16` and 38
  positions the front's weight stays above `1e-180`, far above the smallest positive double; a line past about 1,100
  cells would lose the front to rounding.
- **A consequence, printed and not staked.** The front's arrival tick at the last cell depends only on which blocks are
  driven. With the twin's arrival ticks for none, slab, far and both, "arrived by the tick midway between the slab's
  and both's" is true when both blocks are driven and false otherwise. This follows from the cone and from G-D-FRONT. It
  is a property of the host's choice of arms, and the chip computes nothing in it.
- **The program's schedule, not the chip.** Every position needs its neighbours' same-tick publications, so in a driven
  arm the whole line runs at the block's pace and a wall's outside neighbour waits on the block's second step every
  tick. Where the waits are long on average is set by this schedule before any capture. The thresholds remove it.
- **What is the chip's:** the variation of the waits about their medians: where along the line it falls, how large it
  is, whether it repeats from capture to capture, and whether driving a block changes it.

## 4. Gates (every capture; a red gate means the capture is not read)

- **G-D-SPEC:** EXACT, on the CPU, before any capture. (i) A referee written from section 2's text on one array of 608
  cells, with no positions and no publications, equals the twin in every bit of every final amplitude and every
  recorded weight, on fixed synthetic event lists (every event; a seeded half; a seeded tenth; none), in all six arms
  and on both axes: 0 differing. On the same lists the twin's hard front equals its SYNC run's at every tick up to the
  arrival at the last cell: 0 ticks differing. (ii) The hand case below: 0 cells differing. (iii) The card in SCRIPT on
  the lists of (i) with a seeded tenth, in every arm and on both axes, against the referee: 0 differing.
  *The hand case.* Coin angle 0 (the coin does nothing), nothing driven, axis X, one event at outer tick 47, part 1,
  position 5, left side. The source's right-mover is at cell `33 + t` after outer tick `t` for `t <= 46`. The hop of
  tick 47 brings it into cell 80, the first cell of position 5, and the event's swap makes it that cell's left-mover.
  It is then at cell `127 - t` after tick `t` for `47 <= t <= 127`, and gone through the left end from tick 128. All
  the weight, `1`, is in that one cell at every tick up to 127, and the line is empty after.
- **G-D-BITS:** EXACT. The card's record is bit-equal to the twin's replay: 0 recorded weights and 0 final amplitudes
  differing.
- **G-D-FIRED:** EXACT. On the card's record, the fired bit equals `w` above its threshold at every entry (DIAL), or the
  script (SCRIPT): 0 differing.
- **G-D-NORM:** within `1e-12` of `1`: in the twin's replay, the weight inside the line plus the weight that has left
  through the two ends, at every tick, in every arm.
- **G-D-CONE:** EXACT. On the card's record, 0 entries with weight beyond the reachable cell, at every tick.
- **G-D-FRONT:** EXACT. On the card's record, the furthest cell with nonzero weight is the cell the twin's SYNC run
  gives for that arm, at every tick up to the arrival at the last cell: 0 ticks differing. Later ticks are printed as a
  count and are a read.
- **G-D-PLACED:** EXACT. 38 of 38 positions placed on their SMs. A position that is not placed stalls the exchange; the
  kernel then stops itself after a fixed number of polls and reports it, and the capture is void.

Plants. Each is on the card against the unplanted twin, the capture named must turn the gate red, and each prints its
in-sector count from the twin: the number of half-turns (or changed operations) applied where the amplitudes they touch
are nonzero. Each plant's carrier is nonzero in the sector the plant acts on when that count is above zero; a plant
whose count is 0 is void and is moved to the next position before it is read.
- **P1** a coin changed by `1e-12` in position 5 (G-D-BITS). **P2** a two-cell hop in position 3 (G-D-CONE). **P3** the
  amplitude entering position 7 from the left dropped (G-D-BITS). Each in SYNC; sector: those positions' cells from the
  tick the front reaches them.
- **P4, a half-turn not recorded:** at position 9, outer tick 200, part 1, the left side's boundary cell takes the
  half-turn and the fired bit is recorded 0. The front reaches position 9 at tick 111. G-D-BITS must fail.
- **P5, a recorded event not applied:** in SCRIPT with every event, position 11 records its events and applies no
  half-turn. G-D-BITS must fail.
- **P6, a half-turn that is not a turn:** in SCRIPT with every event, axis Z, position 13's event zeroes the left-mover
  where it should change its sign. G-D-BITS must fail.
- **P7, the half-turn before the hop** (G-D-SPEC): a variant of the twin that applies it before the hop of its part.
  Parts (i) and (ii) of G-D-SPEC must fail against it.
- **P8, a fired bit that is not the decision** (G-D-FIRED): the card records the fired bit of position 15 as 0 and
  applies the half-turn. G-D-FIRED and G-D-BITS must fail.
- **P9, G-D-PLACED's count:** the host's count on a record with one position's entry cleared must read 37.

## 5. Reads (discovery; printed per arm, axis and setting, three captures each)

- **The chip's ordering.** Per position, side and part: the median wait in cycles and the spread of the excess; the
  share of exchanges that fire at each setting.
- **How far the ensemble is from one sequence.** For the three captures of a setting, the overlap of their fired sets
  (events fired in all three over events fired in any). If the fired sets repeat, the captures are close to one
  sequence of half-turns and their average is no read.
- **The walk under it, with its control.** The ticks at which the fronts past `1e-12` and `1e-6` reach the block and its
  far side; the weight left of the block's near wall and inside it at the tick the hard front reaches the far side; the
  weight beyond the block's far side at the last tick, and the tick at which it first reaches half of that. Each is
  printed for the card and for two surrogates run in the twin alone, eight seeds each: **S-i**, events drawn
  independently at the capture's own fired share per (position, side, part); **S-ii**, the capture's own fired events
  with their outer ticks permuted within each (position, side, part). A read says something about the chip's ordering
  only where the card's value lies outside both surrogates' ranges; the bar for confirming that goes in the restake
  under amendment 2. A walk whose coin is kicked at random is a decoherent walk, and its passage from ballistic to
  diffusive spreading is known: Brun, Carteret and Ambainis, Phys. Rev. Lett. 91, 130602 (2003); Kendon, Math. Struct.
  Comp. Sci. 17, 1169 (2007). CONVERGENT FINDING where the card's read matches the surrogates'; the rows go into
  `PRIOR_ART.md` before the record is written.
- **The cost in the chip's own time.** The cycles an outer tick takes, by position and arm.

Every comparison of chip and walk is in kind (the stake's section 1). The waits are a property of this card under this
program and load.

## 6. Instrument

Device kernel `engine/crates/holon-gpu/kernels/array_walk2.cu` (built with `-fmad=false`); host, twin, referee and
surrogates `engine/crates/holon-gpu/src/bin/array-walk2.rs`. Amendment 6's kernel and host stay byte for byte as they
are. The device kernel is the instrument; the host does no arithmetic on an amplitude except in the twin, the referee
and the surrogates. Every build and capture goes through the scheduler; every capture holds the one device lock with no
other compute process on the card, starts at or below 75 C, and records the card's temperature before and after.

## 7. Order of work

1. This amendment, frozen and committed alone.
2. The kernel, the host, the twin and the referee. G-D-SPEC (i) and (ii) with plant P7, on the CPU.
3. On the card: SYNC in every arm with every gate; G-D-SPEC (iii); the plants P1 to P6, P8 and P9.
4. Step D0 per arm; the medians and the settings printed and committed before any DIAL capture.
5. The captures: six arms, two axes, the settings, three captures each, every gate on each; the surrogates.
6. The record, `array_drive1/discover/DIAL_FIRST.md`: lead with what the chip's ordering is and what the walk does under
   it against its control; every gate and plant; what would be restaked for confirmation under amendment 2.
