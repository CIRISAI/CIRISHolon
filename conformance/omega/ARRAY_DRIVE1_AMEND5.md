# ARRAY-DRIVE-1 amendment 5: what the pilot's data fixed, and the harmonic read

2026-12-07. On the research lead's word ("Lock it in before we lose this"). Committed alone, before any capture of the
medium M has run. It fixes three facts found in P0's data into the instrument, and adds one sweep to the discovery
phase. Amendments 2 and 4 stand; where this file names a number of sensors, a clock or a sweep, it replaces theirs.

## 1. What was seen

P0's commit and the discovery reads on it (`array_drive1/discover/MAP.md` with its correction, `d15e63f7`):

- **Pairs in lockstep.** The stored series of SM `2k` and SM `2k + 1` are byte-identical over all 42,000 bins in 36 of
  38 pairs.
- **The wall timer carries only a beat.** A sample is 12 or 13 steps of `1,024 ns`. The share of 13-step reads is the
  fractional part of the loop's period in timer steps: `0.37`, `0.45`, `0.58` in three groups of SMs. SMs with the
  same fraction correlate; that is the pilot's "map" and most of its common mode.
- **A real pattern underneath.** The loop's period differs across SMs by up to about `1.6 %`, in a pattern that
  repeats every fourteen SMs; one class of four pairs (`12, 34, 48, 62`) runs its cycle counter `0.55 %` slow against
  the wall timer, the same on all eight SMs.

## 2. Fixed into the instrument

- **Thirty-eight sensors.** The medium M has one ossicle a pair, on the even SM of each pair; the odd SM carries no
  ossicle and no load. Every count in amendment 4 that says 72 or 76 sensors reads 36 (outside the source pairs) or
  38. The chain's order is an order of pairs.
- **The cycle counter is the chip's way in.** Every read of the chip's own timing, in M and in the sweeps, is on
  `clock64` differences. The wall timer is used to stamp when a sample was taken and for nothing else. No read is made
  on a wall-timer duration.
- **The period chart.** Before M's first arm, one capture charts each pair's loop period in cycles and its cycle
  counter's rate against the wall timer (over 10 ms blocks), at the work unit M uses. It is printed with the
  fourteen-fold pattern beside it, and it is the reference every later read is taken against: a pair's reading is its
  deviation from its own charted period.

## 3. The harmonic read (sweep D8, added to amendment 2's D1 to D7)

**The arithmetic.** A loop of period `T` read by a counter of step `q` returns `floor` values whose long-read share is
the fractional part of `T / q`: a turning thing read at fixed intervals answers with the share of its turn it has
finished. Where `T / q` is near a whole number the read is blind to small changes of `T` (every read lands on the same
side of a step); where it is near a half it is most sensitive, and the sign of its response flips across the half. At
`T / q` near `p / m` the read repeats every `m` samples: the `m`-th harmonic.

**The sweep.** The work unit is stepped so that the loop's period in units of the read's step passes through at
least two whole turns in steps of one twentieth, once with the wall timer as the reader (step `1,024 ns`) and once with
a software reader of the cycle counter at a set step of `2^j` cycles (`j` from 4 to 10). At each setting, per pair:
the long-read share, its variance, and the response of both to (a) the source's pulse, (b) the slab arm against C0,
(c) a far block. Printed against the fractional part of `T / q`, with the points `1/2`, `1/3`, `2/3`, `1/4`, `3/4`
marked.

**What the arithmetic predicts, before the sweep:** the response to any real change of a pair's period is largest at
the half, zero at the whole numbers, and of opposite sign on the two sides of the half; a response that does not
follow that curve is not a change of period. This is sampling arithmetic, true of any clock read by another; the
sweep uses it as an amplifier and as a check, and it is not by itself evidence for the frame.

**In the medium.** The same handle is in M: an ossicle updated once a sample reads its neighbours at a fixed phase of
their turn. Amendment 4's sweeps of twist and noise are joined by a sweep of the update's phase: the slab's second
update placed at a fraction `0, 1/4, 1/3, 1/2, 2/3, 3/4` of the sample.

## 4. What does not change

The frozen stake's lines and P0's commit. Amendment 2's rule: every read here is discovery, counts as zero, and
becomes a result only by its section 4 (at most three findings, restaked alone, 30 fresh blocks, both halves, a
shuffled-label plant). Amendment 4's twin and its statement of what belongs to the lattice, to the chip's timing and
to the chip's ordering.
