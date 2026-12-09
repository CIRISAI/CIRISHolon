# ARRAY-DRIVE-1 amendments 9 and 10, correction 1: what the review of 2026-12-09 found in their text

2026-12-09. Committed alone. An independent review of the pump sweep (five reviewers, each checked by a second) read
amendments 9 to 11 against the code, the capture logs and the data. Three of its findings are faults in the
amendments' own text. No arm, bar, branch or gate moves.

## What was seen

The first band's 54 steps and the first 27 of the band below 1 Hz, and the review's findings.

## Amendment 9, section 3: the bands' step counts

Amendment 9 gives 27 steps for the band from `0.1` to `0.95 Hz` and 40 for the band from `70` to `2,048 Hz`. The
code that draws a band keeps a step while it is at or below the band's upper edge, and `0.1 x 2^(26/8) = 0.951 Hz`
is above `0.95`: the band below 1 Hz was captured with 26 driven steps, from `0.1` to `0.872 Hz`, and 3 with no
drive. The step at `0.951 Hz` is captured after the band as a single step of 60 s. The band above 64 Hz is drawn
from `69.792 Hz`, which gives its 40 steps to `2,048 Hz`.

## Amendment 10: what was on disk when it was committed, and one sentence of its section 1

- Its header says it was committed "before any of its steps is read". The capture was printing each step's summary
  to its log as it ran. When amendment 10 was committed, steps 0 to 6 had been printed, among them the `6.727 Hz`
  step (its half line at 4.2 floors) and the `20.749 Hz` step (its half line at 0.2 floors). I had not opened the
  log; the amendment should have said the printout was running.
- Its section 1 ends: "So under the 20 Hz drive the clock answers with a pattern that repeats every two drive
  periods." The same step has lines at `5.04`, `14.95`, `25.02`, `35.10`, `45.01` and `75.07 Hz` (3.8 to 12 floors;
  the section's own table gives 25 Hz at 12 floors). A pattern that repeats every two drive periods has lines only at
  multiples of 10 Hz. The step's lines are at every multiple of 5 Hz looked at, strongest at multiples of 10, and
  the drive's second and third harmonics fold on the `50.02 Hz` cadence to `10.02` and `9.98 Hz`, inside one bin of
  half the drive. Its section 4's sentence about a common period stands as arithmetic of exact ratios
  (`ChipClosure.lean`); the card's tick is `19.99 ms`.

## What the tongue has to part

Amendment 10's tongue stands as staked. For its step at `20.0 Hz` to tell a line at exactly half the drive from the
folds `0.02 Hz` either side, one capture of 120 s at `20.0 Hz` is added, read for whether the line near 10 Hz is one
line or two.

misfits: M-PLANT-OBS, M-PLANT-SECTOR, M-BAR-FROM-THE-READ.

- M-PLANT-OBS, M-PLANT-SECTOR: no plant changes; the reader's plants P-S1 to P-S6 stand, each nonzero in the sector
  the plant acts on as amendments 9 to 11 have them, and their strengthening is the reader's own correction.
- M-BAR-FROM-THE-READ: no bar is set or moved here.

witness: none (a correction of text; it states no Lean claim).
