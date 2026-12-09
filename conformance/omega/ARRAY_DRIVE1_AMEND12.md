# ARRAY-DRIVE-1 amendment 12: the pump on the clock's own slow turn, at low strength

2026-12-09. On the research lead's word ("use resonance, it is supposed to be pumpable, so pump it"; "how much can
you pump?"). Committed alone, before any capture of the sweep it defines. It replaces the last bullet of amendment 9,
section 3 ("The pump on the clock's own line"), which was set at full strength. Everything else in amendments 9 to 11
stands. Every read here is discovery under amendment 2's rule.

## 1. What was seen before this was written

- The first band (`array_drive1/discover/PUMP_FIRST.md`): at full strength the clock moves `25` to `29 %` at drives
  from 1 to 4 Hz, the whole way between its two levels (`2,360` and about `1,487 MHz`), the same in the three thirds
  of a capture. A full-strength drive leaves no room for a line to grow.
- With no drive the clock held its own line at `1.07 Hz` in 8 of 8 steps taken at 72 C between driven steps (`0.58`
  to `1.5 %`), and was steady to `0.5 %` in the one no-drive step taken at 60 C.
- The first five steps of the band below 1 Hz (60 s a step): the line at the drive is `26.8` to `29.9 %` at `0.1`,
  `0.2`, `0.44` and `0.67 Hz`, and the no-drive step, from 71 to 75 C, moved `3.2 %`.

## 2. The sweep (arm ALL)

- **Strengths:** `1/32` and `1/8` of each injecting SM's warps.
- **Drives, 20 at each strength:** `0.6`, `0.7`, `0.8`, `0.9`, `0.95`, `1.0`, `1.035`, `1.07`, `1.105`, `1.14`,
  `1.2`, `1.3`, `1.5`, `1.8`, `2.0`, `2.07`, `2.14`, `2.21`, `2.3` and `2.6 Hz`. Forty driven steps of 60 s and six
  with no drive, in an order drawn from the seed.
- **Read 1, the forced line:** at each of the 40 steps the clock's line at the drive, and that line divided by the
  strength (the gain). Printed against the drive at each strength, with its largest value and where it sits.
- **Read 2, the own line under a drive:** the largest line of the clock's mean series within `0.3 Hz` of `1.07 Hz`,
  leaving out `0.03 Hz` each side of the drive and of half the drive: its frequency, its size, and its size against
  the same read in the 6 no-drive steps.
- **Read 3, the lock:** a step is locked when no own line stands at 3 floors or more apart from the drive (Read 2)
  while the no-drive steps show one. The run of adjacent locked drives around `1.07 Hz` is printed at each strength
  with its width in Hz, and the same around `2.14 Hz`.
- **Read 4, the pump:** at the drives `2.07`, `2.14` and `2.21 Hz`, the line at half the drive in consecutive windows
  of 8 drive cycles (16 windows in 60 s): its size in the first four windows and the last four, their ratio, and the
  spread of its phase against the drive over the 16 windows. The same at `1.8` and `2.6 Hz` as the drives off the line.

## 3. What each outcome says, fixed now

- **Resonance:** the gain at `1/32` strength has its largest value within `0.1 Hz` of `1.07 Hz` and stands there at
  `1.5` times or more its mean over the drives at `0.6`, `0.7`, `2.3` and `2.6 Hz`. Otherwise no resonance is read.
- **A tongue:** the locked run around `1.07 Hz` is wider at strength `1/8` than at `1/32`, and at least `0.07 Hz`
  wide at `1/8`. Otherwise no tongue is read.
- **A pump:** at `2.14 Hz` (or its neighbour with the larger half line) the half line stands at 5 floors or more,
  its last four windows are `1.5` times its first four or more, and its phase spread is below `0.5 rad`; and at
  `1.8` and `2.6 Hz` it does not. Lock without growth (5 floors and the phase held, the ratio below `1.5`) is
  printed as such. Otherwise no pump is read.

## 4. Gates and plants

Amendment 9's marks and records stand, and the six reader plants. The card's state is part of the read: each step
records its temperatures, and a block of the sweep whose no-drive steps show no own line at 3 floors or more is
printed as taken with the card's slow turn absent and is not read for the lock. Two plants are added on synthetic
series, each nonzero in the bins the plant acts on: P-S7, an own line at `1.07 Hz` beside a drive line at `1.14 Hz`
ten times its size: Read 2 returns `1.07 Hz` within `0.02 Hz`; with the own line removed Read 2 returns nothing at
3 floors. P-S8, a half line whose size doubles from the first four windows to the last four with its phase held:
Read 4 returns a ratio between `1.8` and `2.2` and a phase spread below `0.2 rad`.

misfits: M-PLANT-OBS, M-PLANT-SECTOR, M-BAR-FROM-THE-READ, M-DEVICE-CLASS.

- M-PLANT-OBS, M-PLANT-SECTOR: P-S7 and P-S8 are derived for this reader and are nonzero in the bins they act on.
- M-BAR-FROM-THE-READ: `1.07 Hz` is taken from no-drive steps and read on driven ones, as the stake takes `f0` from
  CHAR. The marks `1.5`, 3 floors, 5 floors, `0.07 Hz` and `0.5 rad` are set here and from no driven capture at
  these strengths: none has been made.
- M-DEVICE-CLASS: every capture is on the one card.

witness: `CIRISHolon.Drive.driven_frame_scaled_mode`, `CIRISHolon.Drive.frame_period_32` (what a driven thing with
its own turn does, in kind; the sweep reads the chip and tests neither).
