# ARRAY-DRIVE-1 amendment 7, ruling 1: plant P4 moves to outer tick 201, and the hand case on the card is read against its cells only

COMMITTED 2026-12-09, alone, by the lead session, after step 3's first run on the card and before P4 is run again. It is
reported to the research lead, who may overrule it. **No gate, bar, arm or read of amendment 7 moves.**

witness: none (a ruling on one plant's tick and on which gate a check capture is read by; it states no Lean claim).

misfits: M-CONTROL-CANNOT-FAIL, M-PLANT-OBS, M-PLANT-SECTOR, M-PARITY-PROTECT. M-PARITY-PROTECT is this ruling's subject
in small: the cells of one parity are empty at a given tick, so anything read or planted there reads a constant.

## What was already seen

Step 3's first run (`array_drive1/dial/step3_first.log`, 27 captures in one hold of the device lock, the card at 65 C at
most). SYNC in all six arms: 0 weights and 0 final amplitudes differing from the twin, the weight within `1.7e-14` of `1`,
0 entries beyond the cone, the hard front at SYNC's cell, 38 of 38 placed. G-D-SPEC (iii): the card against the referee,
0 differing in all twelve scripted captures, and the hand case on the card at its stated cells. Plants P1, P2, P3, P5, P6
and P8 caught (157,146, 2,200 cone entries, 154,438, 141,938, 133,359 and 123,468 with 1,600 fired bits wrong); P9 reads
37. **P4 was missed:** 0 weights and 0 final amplitudes differ.

## 1. Why P4 cannot fail at tick 200

P4 is run with nothing driven. There every hop moves weight one cell, so after outer tick `t` the walk's weight sits only
on cells with the parity of `33 + t` (the source is at cell 32). P4's half-turn acts on cell 144, the first cell of
position 9, after the hop of tick 200. `33 + 200` is odd and 144 is even, so both amplitudes there are exactly `0.0` and
the half-turn changes nothing. The review's M2 moved P4 from tick 100 to tick 200 for the front's arrival and did not see
the parity. Amendment 7's own rule for a void plant, the next position, does not cure it: every position's first cell is
even.

**Ruled.** P4 acts at outer tick 201, part 1, position 9, left side. `33 + 201` is even. Before P4 is read, the host
prints the unplanted twin's weight at cell 144 after tick 201; if it is exactly `0.0` the plant is void again and comes
back for a ruling. Sector: that cell's left-mover, nonzero in the printed weight's cell.

## 2. The hand case on the card

Amendment 7's G-D-SPEC (iii) asks for the card in SCRIPT on the seeded-tenth lists. The lead session also ran the hand
case on the card. Its coin angle is 0, and section 3's argument for the hard front needs a coin with no zero entry (45
degrees), so G-D-FRONT's line for that capture (527 ticks off SYNC's) is not a gate reading.

**Ruled.** The hand case on the card is read by one line only, its weight against the stated cells (0 differing), and
G-D-FRONT is not read on it. Every capture at 45 degrees is read by every gate.

## 3. The kernel is rebuilt, so step 3 is run again whole

Moving P4's tick changes one constant in the device kernel, and the compiled kernel's digest with it. Step 3 is run
again in full on the new build, and that run is the record; the first run is kept beside it as seen.
