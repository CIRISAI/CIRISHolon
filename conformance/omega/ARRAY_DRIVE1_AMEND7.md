# ARRAY-DRIVE-1 amendment 7: the chip reads the walk (mode DIAL), and the drive as a bit

DRAFT, 2026-12-09, committed alone before its one blind review and before any capture of the mode it defines. It adds a
mode to amendment 6's medium W, which stays on the record with its reads. Amendment 2's rule governs: every read here is
discovery and counts as zero until a finding is restaked alone and confirmed on fresh captures. It changes no arm, gate,
plant, floor, bar or branch of lines SPEED, REFLECT and BUILD. On the research lead's direction of 2026-12-09 ("now we
can re-run our failed experiment in the GPU with a new approach"; "write and run it yourself").

witness: read_mixture (Read: the read with keep `cos 2 theta` is doing nothing with weight `cos^2 theta` and the half-turn
about the axis with weight `sin^2 theta`; mode DIAL applies exactly those two steps, the chip choosing which)
witness: flip_norm (Read: the half-turn keeps every length; so every DIAL capture keeps the walk's weight)
witness: onsite_front_zero (Drive: no on-site operation moves the front; the half-turn is on-site)
witness: front_le_reach (Drive: steps of reach `r_i` compose to reach at most their sum; the cone gate of section 4)
witness: cone (ChipLimits: neighbour-only reads keep the light cone)

misfits: M-PLANT-OBS, M-PLANT-SECTOR, M-CONTROL-CANNOT-FAIL, M-DEVICE-CLASS, M-SPINE-UNREAD, M-COND-PROBE,
M-IDLE-CALIBRATED-TIMEOUT. The spine was read first: `Read.lean` (`read_mixture`, `flip_flip`, `flip_norm`,
`read_fixes_iff`), `Drive.lean` (`onsite_front_zero`, `front_le_reach`, `front_attained`, `m_tick_slab_perm`),
`ChipLimits.lean` (`cone`, `uniform_onset`), and step 10 of `StraightLine.lean`. Nothing below tests what those prove:
the gates of section 4 hold the instrument to them, and the reads are of the chip. M-COND-PROBE: the half-turn is applied
inside the tick, after the shift, and is part of the step the twin replays; it is not a probe applied after a run.
M-DEVICE-CLASS: the card is held to the twin's bits, never to a tolerance. M-IDLE-CALIBRATED-TIMEOUT: a job's timeout is
a limit on the job and reads nothing.

## 1. What was seen

- Amendment 6's first runs (`array_drive1/discover/WALK_FIRST.md`). **SYNC:** the walk on the card is bit-equal to its
  twin in every arm (0 of 486,400 weights differing); the front past `1e-12` crosses the driven block in 128 ticks against
  176. That is the walk's drive executed on the chip, not a property of the chip. **FREE:** reading a neighbour's latest
  publication without waiting breaks the walk from the first tick; 65.3 % of the weights are wrong with nothing driven
  and 72.1 % with the slab, a spread of one part in three thousand over twenty runs. The record's own sentence: "a mode
  that lets it in at a bounded size ... is what would measure it."
- The BARRINGTON line, read since (`conformance/omega/BARRINGTON_LINE_SUMMARY.md`, `B2X_RESULTS.md` on `kernel/b2x`):
  the read's reversible form is the meeting of two things, one deciding what happens to the other, at any strength from a
  light touch to a full link; the read is Born measurement, outcomes recorded and never selected.
- **No capture of mode DIAL exists.** No program of this amendment has been written or run, and no arithmetic of the
  walk under it has been done on any machine. The derivations of section 3 are on paper.

## 2. The mode DIAL

**The idea.** SYNC shuts the chip out: every SM waits for the exact publication, so the run is a fixed function of its
inputs. FREE lets the chip's order of delivery into the amplitudes, and what comes out is no longer a walk. DIAL keeps
the amplitudes exact, as SYNC does, and lets the chip in through one door: the chip's own ordering decides **which cells
take a half-turn**. A half-turn is a reversible step, so the run stays a walk at every setting; averaged over the chip's
decisions it is a read of the class `R_n(e)` at those cells (`read_mixture`). The chip is the bath; its decision is the
recorded outcome.

**The tick, as amended.** Medium W's tick stands (amendment 6, section 2): a coin on every cell, publish the two
boundary amplitudes that leave, read the two that enter, shift. In DIAL:

1. *The exchange is SYNC's.* An SM waits until its neighbour has published the tick it needs, and reads that value.
2. *The chip's event.* Before it waits, the SM counts: `w` is the number of times it finds the publication absent before
   it appears (`0` if it was already there). `w` is recorded for every position, side, outer tick and sub-tick.
3. *The dial.* A threshold `W_th`. The event fires when `w > W_th`. `W_th = infinity` is SYNC. `W_th = 0` fires on every
   wait.
4. *The half-turn.* After the sub-tick's shift, for each side whose event fired, the boundary cell on that side (cell 0
   for the left neighbour, cell `C - 1` for the right) takes the half-turn about the run's axis. Two axes are run, each
   its own arm: **Z**, `(R, L) -> (R, -L)`; **X**, `(R, L) -> (L, R)`. Both are exact in floating point (a sign, a swap).

**The twin replays.** The twin is SYNC's twin with step 4 added, driven by the card's recorded `w` and the same
threshold. Given the record, the run is again a fixed function of its inputs.

**The dial's settings, fixed by rule before any DIAL capture.** For each arm, one capture at `W_th = infinity` records
`w` with no half-turn applied (step D0). From the nonzero waits of that capture the host takes the quantiles `Q50`,
`Q90`, `Q99` (the smallest recorded value at or above that share of the nonzero waits). The arm's settings are then
`infinity`, `Q99`, `Q90`, `Q50`, `0`, in that order: the chip let in on its 1 % longest waits, 10 %, half, and every
wait. If an arm's D0 capture has fewer than 100 nonzero waits, its quantile settings are not run and the arm is read at
`infinity` and `0` only.

**Arms.** Amendment 6's five (none, the slab at positions 14 to 21, its interior alone, its walls alone, the far block at
positions 30 to 37) and one more, **both** (the slab and the far block driven together). Coin 45 degrees, `C = 16`, 800
outer ticks, the source at cell 32, as amendment 6's runs.

## 3. Derived before any capture

- **Every DIAL capture is a walk.** The coin is a rotation, the shift with SYNC's exchange a rearrangement of the cells,
  and the half-turn a reversible step (`flip_flip`, `flip_norm`). So the weight inside the line plus the weight that has
  left through its two open ends is `1` at every tick, at every dial setting and on both axes.
- **The cone holds at every setting** (`front_le_reach`, `onsite_front_zero`, ChipLimits' `cone`): no weight beyond one
  cell a tick outside a driven block and two inside it, exactly `0.0`.
- **The hard front is where SYNC puts it, at every setting.** The furthest cell with weight not exactly zero is reached
  by one path only, the one that moves right at every sub-tick. Its amplitude is a product of the coin's entries, and at
  45 degrees none is zero. Under Z the half-turn leaves a right-mover alone. Under X it turns the arriving right-mover
  into a left-mover at a boundary cell, and the next coin gives that cell a right-moving part again (`-sin theta` times
  it), which the next shift carries on. So under both axes the front advances one cell a sub-tick as in SYNC, and its
  arrival ticks are SYNC's.
- **So the drive is read as a bit, exactly.** With the detector at the line's last cell, the hard front arrives 64 ticks
  sooner for each driven block it crosses (128 cells at two a tick against one). With `t_0` the arrival tick with nothing
  driven, read from the twin: `t_0 - 64` for the slab alone or the far block alone, `t_0 - 128` for both. The bit
  "arrived by tick `t_0 - 96`" is the AND of the two drives, and its negation their NAND, at every dial setting and on
  both axes. This is forced by the cone; the capture shows the instrument respects it on the chip.
- **What is not derived, and is the chip's:** where the waits fall along the line and how long they are; whether a
  driven block, which does twice the work, moves the waits to its walls; and therefore where the chip reads the walk
  and how strongly.

## 4. Gates (every capture; a red gate means the capture is not read)

- **G-D-BITS:** EXACT. The card's record is bit-equal to the twin's replay: 0 weights differing, every cell, every
  recorded tick.
- **G-D-NORM:** within `1e-12` of `1`: in the twin's replay, the weight inside the line plus the weight that has left
  through the two ends, at every tick. The bar is amendment 6's; its measured value there was `6.7e-16`.
- **G-D-CONE:** EXACT. On the card's record, 0 entries with weight beyond the reachable cell, at every tick.
- **G-D-FRONT:** EXACT. On the card's record, the furthest cell with nonzero weight is, at every tick, the cell SYNC's
  twin gives for that arm: 0 ticks differing.
- **G-D-PLACED:** EXACT. 38 of 38 positions placed on their SMs.

Plants, each on the card against the unplanted twin; the capture named must turn the gate red, and each plant's count
of affected weights is printed. Each plant's carrier is nonzero in the sector the plant acts on, as stated plant by
plant:
- amendment 6's three (a coin changed by `1e-12` in position 5: G-D-BITS; a two-cell shift in position 3: G-D-CONE;
  the exchange into position 7 skipped: G-D-BITS), run in DIAL at `W_th = infinity`. Sector: those positions' cells,
  nonzero in weight from the tick the front reaches them (positions 3, 5 and 7 lie between the source and the block);
- **P4, a half-turn not recorded:** at position 9, outer tick 100, the left side's boundary cell takes the half-turn
  whatever `w` is. Sector: that cell's two amplitudes at that tick, nonzero there (the front passes position 9 before
  tick 100 in every arm). G-D-BITS must fail.
- **P5, a recorded event not applied:** at position 11 the card records `w` and applies no half-turn. Run at `W_th = 0`.
  Sector: position 11's events; the count of events there is printed, and if it is zero the plant is void and is rerun at
  the first position whose count is not zero. G-D-BITS must fail.
- **P6, a half-turn that is not a turn:** at position 13, the event zeroes the left-mover where it should change its
  sign (axis Z, `W_th = 0`). Sector as P5. G-D-BITS and G-D-NORM's card-side check (the card's inside weight against the
  twin's) must fail.

## 5. Reads (discovery; each printed per arm, axis and setting)

- **The chip's ordering.** Per position and side: the share of sub-ticks with a wait, and the median and largest wait;
  along the line, by arm. Three repeats of every capture; the spread across repeats is printed.
- **The read the chip makes.** The number of half-turns per position at each setting.
- **The walk under it.** The ticks at which the fronts past `1e-12` and `1e-6` reach the block and its far side; the
  weight left of the block's near wall and inside it at the tick the hard front reaches the far side; the weight beyond
  the block's far side (inside the line or gone through the right end) at tick 800, and the tick at which it first
  reaches half that value.
- **The drive's bit.** The hard front's arrival tick at the last cell in arms none, slab, far and both, at every setting
  and on both axes, against section 3's `t_0`, `t_0 - 64`, `t_0 - 128`.
- **The cost in the chip's own time.** The cycle counter at the end of every outer tick at every position: the cycles an
  outer tick takes, by position and arm.

Nothing in these reads is compared with a number of the walk as a prediction for the chip (the stake's section 1: every
comparison of chip and walk is in kind). The chip's ordering is a property of this card under this program and load.

## 6. Instrument

Device kernel `engine/crates/holon-gpu/kernels/array_walk2.cu` (built with `-fmad=false`), host and twin
`engine/crates/holon-gpu/src/bin/array-walk2.rs`. Amendment 6's kernel and host stay byte for byte as they are. The
device kernel is the instrument; the host does no arithmetic on an amplitude except in the twin. Every build and
capture goes through the scheduler, and every capture holds the one device lock, with no other compute process on the
card; the card's temperature at the start and end of each capture is recorded with it.

## 7. Order of work

1. This amendment, its one blind review, the fixes in one pass, committed alone.
2. The kernel, the host and the twin. SYNC through the new kernel (`W_th = infinity`) against amendment 6's recorded
   SYNC results, arm by arm, as the first check of the build.
3. Step D0 per arm; the quantiles printed and committed before any capture with a finite `W_th`.
4. The gates' plants.
5. The captures: six arms, two axes, the settings of section 2, three repeats. Every gate on every capture.
6. The record, `array_drive1/discover/DIAL_FIRST.md`: lead with what the chip's ordering is and what the walk does under
   it; every gate and every plant; what would be restaked for confirmation under amendment 2.
