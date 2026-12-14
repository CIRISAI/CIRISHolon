# HAND-5 amendment 3: the electron's axis mean is the read

Committed alone. It changes one line of the frozen stake (`HAND5_STAKE.md`, section 3, G-W7's electron clause, and its
consequence in section 6) and nothing else.

**The ruling.** The research lead, 2026-12-14: "Push, then addendum and bank the point, then keep going"; asked which
point, he chose an addendum to HAND-5 and HAND-6 so that the electron's axis mean `0.0213699` is the read although the
three directions differ, the half-point to be banked when light's number lands.

## 1. What was seen when this was written

- The electron's staked read at `lambda = 1` on the device (`HAND5_ELECTRON_RESULTS.md`, `hand5_runs/ELECTRON_staked_lam1.txt`):
  the axis mean `delta_f(1) = 0.0213699295377` at level 4 (`0.0213699295377` at level 3), level step `1.07e-14`
  (G-W5's electron clause green against `b / 3 = 6.67e-6`); the three axes `X = 0.0214118824, 0.0209930265,
  0.0217048797` at level 4 and the same to `2e-14` at level 3; their spread `7.119e-4`, `107` times `b / 3`; at
  `lambda = 0` the same instrument gives the axes within `5.72e-9`.
- The electron's contract, addendum 1 (0ce34db4): the carrier built on the beat started at its second (third) frame
  equals the first with its axes turned one (two) places, to `1.6e-13` (`2.4e-13`) at 20 points.
- The draft stake HAND-7 (c6288453, under review): the read on every frame, whose carrier with its axes turned is the
  same carrier conjugated by one frame (`1.4e-15` on the matrices).
- **Not seen:** any `d`; any value of light (`delta_gamma`, `E2`, `L`) at `lambda = 1`.

## 2. The change

- **G-W7, the electron's clause, no longer bars the read.** `delta_f(1)` is the axis mean of the three axes,
  `0.0213699295377` (level 4), its error the level step under G-W5, `1.07e-14`.
- **Reported with it, as a finding:** the three axes, `0.0214118824, 0.0209930265, 0.0217048797`, and their spread
  `7.119e-4` at `lambda = 1`, against `5.72e-9` at `lambda = 0`.
- **The run it opens, named once:** the read's place in the beat (the electron's addendum 1) and the read on every frame
  (HAND-7).
- G-W7's light clause (within each polarisation the three values over `j` within `b / 3`) stands as frozen.

## 3. What does not change

Every other gate, plant and branch of `HAND5_STAKE.md` and its amendments 1 and 2 (main) stand as frozen: G-W0 to G-W6, G-W8, G-W9,
the plants P-W1 to P-W10 (P-W9 as amendment 1 restates it), the bar `b = 2e-5`, and section 6's outcomes taken in order
with exactly one firing per line, `d = delta_gamma - delta_f` with this `delta_f(1)`.

misfits: M-BAR-FROM-THE-READ, M-VERDICT-DROPS-A-STAKE, M-SECTOR-VALUE-AS-WHOLE, M-PLANT-SECTOR, M-PLANT-OBS

- M-BAR-FROM-THE-READ: no bar moves; the amendment changes which quantity G-W7's electron clause gates, by the research
  lead's ruling, after the read and saying so (section 1).
- M-VERDICT-DROPS-A-STAKE: the axes' spread is not dropped; it is reported with the read as a finding, and its run is
  named.
- M-SECTOR-VALUE-AS-WHOLE: the read is the mean over the three axes, and each axis is reported beside it.
- M-PLANT-SECTOR: no plant changes; each plant keeps the carrier and the sector it is nonzero in as the stake's
  section 4 and amendment 1 section 2 state them (P-W9a and P-W9b in the readout's sector, convicted at `26,466` and
  `70,578 b / 3`).
- M-PLANT-OBS: each plant keeps the gate it names and its failing number as frozen.

witness: `CIRISHolon.StraightLine.step2_three_frames_one_beat`
