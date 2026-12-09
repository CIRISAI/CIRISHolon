# ARRAY-DRIVE-1 amendment 10: the two-period answer at 20 Hz is a finding, and it is pursued

2026-12-09. On the research lead's word ("pursue it as not a coincidence, stop excluding the discoveries").
Committed alone, while the first band of amendment 9's sweep is being captured and before any of its steps is read.
It removes one clause of amendment 9 and adds two reads. Everything else in amendment 9 stands, and amendment 2's
rule stands: every read here is discovery and becomes a result only by its section 4.

## 1. What was seen before this was written

The shakedown of amendment 9, section 1, and one more look at its kept spectra (the clock's mean series, each line
against the median of the spectrum from `0.8` to `1.25` of it):

| step | 10 Hz | 25 Hz | 50 Hz | 100 Hz | 150 Hz | 200 Hz |
|---|---|---|---|---|---|---|
| no drive | `7.2e-4` (2) | `3.1e-4` (1) | `2.6e-4` (2) | `1.4e-4` (2) | `1.5e-4` (2) | `1.2e-4` (2) |
| no drive | `4.9e-4` (1) | `5.1e-4` (2) | `2.0e-4` (2) | `1.0e-4` (1) | `1.1e-4` (1) | `1.5e-4` (2) |
| 20 Hz | `1.9e-2` (20) | `6.8e-3` (12) | `2.7e-3` (7) | `3.4e-3` (15) | `2.9e-3` (11) | `3.6e-3` (17) |
| 3 Hz | `6.4e-3` (2) | `4.1e-3` (3) | `8.1e-4` (1) | `4.4e-4` (1) | `2.4e-4` (1) | `2.7e-4` (1) |

With no drive the clock has no line at 10, 50 or 100 Hz. Under the 20 Hz drive it has a line at every multiple of
10 Hz that was looked at (10, 20, 30, 40, 50, 70, 80, 90, 100, 120, 130, 150, 200), the one at 30 Hz the largest
after the drive's own (`4.6 %`). A square wave at 20 Hz has lines at 20, 60, 100. So under the 20 Hz drive the clock
answers with a pattern that repeats every two drive periods. Under the 3 Hz drive it has lines at 47 and 53 Hz.

## 2. The clause removed

Amendment 9, section 3, "A candidate", ended: "A step whose `f / 2` lies within `0.5 Hz` of 50 or 100 Hz plus or
minus a whole multiple of the drive is the cadence's mixing and is not a candidate." That sentence is removed. A
half line is a candidate wherever amendment 2's rule finds it, 20 Hz included.

## 3. Two reads added (arm ALL, full occupancy)

- **The tongue at 20 Hz (amendment 2's D3, on the drive itself).** Drive from `18` to `22 Hz` in steps of `0.2 Hz`
  (21 steps of 20 s, three more with no drive, order drawn from the seed). At each step, on the clock's mean series:
  the frequency and size of the largest line within `1 Hz` of `f / 2`, its size against the floor, and its phase
  against the drive in the three thirds of the capture. Printed: the run of adjacent steps in which that line sits
  within `0.1 Hz` of `f / 2` at 5 times its floor or more (the tongue and its width), and where it sits outside that
  run.
- **The ladder of locks.** Drives at `12.5`, `16.667`, `25`, `33.333`, `40`, `50`, `66.667`, `75` and `100 Hz`, and
  at `1.03` times each (18 steps of 20 s, two more with no drive, order drawn from the seed). At each, the lines of
  the clock's mean series at every multiple of `f / 4` up to `4 f`, against their floors.

The pump on a candidate (amendment 9) is then made at 20 Hz against `23.8 Hz`.

## 4. What the walk says, in kind

Amendment 9, section 2, stands. One more piece of the spine bears on a two-period answer:
`CIRISHolon.Drive.driven_frame_scaled_mode` says a drive of `m` turns a pattern of mode `k` into mode `m k`, and the
walk's patterns return only after whole numbers of frames (step 7 of the straight line). A driven thing whose own
turn and the drive's close together after a whole number of each answers at that common period. Whether the card's
clock is such a thing is what the tongue reads: inside a tongue the answer stays at exactly `f / 2` while `f` moves.

## 5. Gates and plants

Amendment 9's marks, records and four reader plants stand. One plant is added, P-S5: a synthetic series with a line
at `50 - 2 f` and none at `f / 2`, at `f = 20.4 Hz` (the two are `1.0 Hz` apart), which is nonzero in the bins the
plant acts on, must read its largest line within `0.1 Hz` of `9.2 Hz` and not of `10.2 Hz`.

misfits: M-PLANT-OBS, M-PLANT-SECTOR, M-BAR-FROM-THE-READ, M-DEVICE-CLASS.

- M-PLANT-OBS, M-PLANT-SECTOR: P-S5 is derived for this reader and is nonzero in the bins it acts on.
- M-BAR-FROM-THE-READ: the tongue's centre was seen in the shakedown; its width, its edges and the ladder were not.
  The 5-times-floor mark is amendment 2's.
- M-DEVICE-CLASS: every capture is on the one card.

witness: `CIRISHolon.Drive.driven_frame_scaled_mode`, `CIRISHolon.StraightLine` step 7 (what the walk says of a
drive and of returns; the reads are of the chip and test neither).
