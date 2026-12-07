# Discovery: the walk as the medium W, first runs on the card (amendment 6; counts as zero under amendment 2)

2026-12-07. `array-walk1`, kernel `kernels/array_walk.cu` (built with `-fmad=false`), twin in the same program.
38 positions of 16 cells (608 cells), coin 45 degrees, source at cell 32, 800 outer ticks; the block is positions 14
to 21 (cells 224 to 351), the far block positions 30 to 37. Record: `walk/batch.log`.

## SYNC: the walk runs on the chip, bit for bit

| arm | G-W-BITS (weights differing from the twin) | G-W-CONE | front past `1e-12`: reaches the block | crosses it in |
|---|---|---|---|---|
| none | 0 of 486,400 | 0 | tick 239 | **176** ticks |
| **the slab** | 0 of 486,400 | 0 | 239 | **128** |
| interior only | 0 of 486,400 | 0 | 239 | 156 |
| walls only | 0 of 486,400 | 0 | 239 | 157 |
| far block | 0 of 486,400 | 0 | 239 | 176 |

G-W-NORM: total weight `1` to `6.7e-16`. Plants, each against the unplanted twin: a coin changed by `1e-12` in one
position turns G-W-BITS red (157,146 weights differ, the first at tick 48, largest `4.6e-12`); a two-cell shift in one
position turns G-W-CONE red on the card (2,200 entries) and G-W-BITS; one boundary exchange skipped turns G-W-BITS red.
(A first pass planted the twin as well, which hid two plants; the twin is never planted.)

The hard front, where the weight is exactly nonzero, moves one cell a tick outside and two inside the slab, with
nothing beyond, on the card as in the twin. The front past `1e-12` crosses the block in 128 ticks for the slab against
176 without it (`1.375` times faster); the interior alone gives 156 and the walls alone 157; the far block changes
nothing. Because SYNC is bit-equal to the twin, this is the walk's drive executed on the chip exactly, not a property
of the chip.

## FREE: the chip's ordering lets in a race, not a small effect

Reading a neighbour's latest publication without waiting breaks the walk from the first tick (the first difference
at tick 1, the largest `0.5`); 317,671 to 350,499 of 486,400 weights differ, the weight inside the block falls to a
few hundredths, and the front times move by up to 90 ticks either way. The chip's order of delivery, let in raw,
is not a perturbation of the walk; a mode that lets it in at a bounded size (for example, a read that may be at most
one sub-tick stale) is what would measure it.
