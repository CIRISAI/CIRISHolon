# ARRAY-DRIVE-1 amendment 13, correction 1: two plants sit at walls that exist

2026-12-09. Committed alone, before the kernel is written and before any capture or CPU run of medium W3. No line,
arm, bar, branch or gate of amendment 13 moves.

## What was seen

Nothing has been run. Reading amendment 13 against its own arms while laying out the kernel:

- **P12** names position 33 in arm `k8m-1`. That arm's block is positions 30 to 37, so position 33 is in its middle and
  has no wall. The block's walls are at position 30 (its first) and at the line's end.
- **P13** puts the naive hop of two at the skip block's last cell in arm `z8`. That cell is the line's last cell, where
  a hop of two only leaves the line and collides with nothing. `naive_slab_not_injective` is about a wall with
  cells beyond it, which in `z8` is the block's first cell (cell 480).
- Amendment 7's G-D-NORM is read on the twin's replay, which a plant on the card does not touch.

## The plants as they are built

- **P12:** in arm `k8m-1`, the backward restricted steps of position 30 let the weight at the block's left wall go
  (`0` comes back in) instead of reflecting it. G-D-BITS must fail, and G-D-NORM read on the card's record must fail.
- **P13:** in arm `z8`, the left-mover of the block's first cell hops two cells out of the block with no wall rule,
  onto the cell the outside's own left-mover hops to, and the block's second cell gets no right-mover from the wall.
  G-D-BITS must fail, and G-D-NORM read on the card's record must fail.
- **G-D-NORM on the card's record:** within `1e-12` of `1`, at each of the 800 ticks, the weight within the line in the card's record
  plus the weight that has left through the ends in the twin's replay. It is read beside amendment 7's G-D-NORM on every capture.

misfits: M-PLANT-OBS, M-PLANT-SECTOR.

- M-PLANT-OBS, M-PLANT-SECTOR: each plant now acts on a wall the front reaches (cell 480, from tick 447 with the
  source at cell 32), and is nonzero in the sector the plant acts on when its printed in-sector count is above zero.

witness: `CIRISHolon.Drive.naive_slab_not_injective`, `CIRISHolon.Drive.m_tick_slab_perm`.
