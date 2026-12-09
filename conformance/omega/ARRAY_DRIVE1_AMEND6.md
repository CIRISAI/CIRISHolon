# ARRAY-DRIVE-1 amendment 6: the walk itself as the medium

2026-12-07. Committed alone, before any capture of the medium it defines. It adds a medium beside amendment 4's,
which stays on the record with its reads. Amendment 2's rule governs: every read here is discovery until confirmed.

## 1. What was seen

The twin of amendment 4's medium (`array_drive1/discover/MEDIUM_FIRST.md`, and a scan of `rho_0` and `kappa`):

- In the chaotic regime (`rho_0 = 28`) a kick's disturbance crosses the chain, and the slab carries it across the
  block twice as fast (`207 +- 16` against `411 +- 25` samples, 40 seeds). But the disturbance is visible only as the
  difference between two runs from the same seeds; on the card two runs from the same seeds part at once, through
  the unsynchronised neighbour reads and the timing term, so the kick cannot be told from the card's own divergence.
- Below the chaotic regime the kick dies: at `rho_0 = 15` it does not pass `1e-2` beyond position 4 at any coupling
  tried; at `20` and `23` its arrivals jump erratically, as kicks flip the oscillators between their two fixed points.

So a Lorenz ossicle is a good amplifier and a poor medium: it either loses a disturbance in chaos or damps it.

## 2. The medium W

The walk: lossless, linear, with a hard front, and with the slab defined on it (`Drive.lean`, DRIFT-2's S2T).

- A line of `38 x C` cells (`C = 16` by default), two amplitudes a cell, in double precision. The even SM of pair `p`
  holds cells `p C` to `p C + C - 1`.
- One tick: a coin on every cell (a rotation by `theta_c`, fixed per run), then a shift (the right-moving amplitude one
  cell right, the left-moving one cell left). An SM inside the block makes **two** ticks for each tick outside;
  across its wall it reads the outside neighbour's last published boundary amplitudes for both of its sub-ticks (the
  wall rule of S2T, held fixed here and in the twin).
- Neighbours exchange boundary amplitudes through device memory, each published with its tick count.
- **Mode SYNC:** an SM waits until its neighbour has published the tick it needs. The run is then a fixed function of
  its inputs: gate G-W-BITS requires it bit-equal to the twin on every cell at every recorded tick.
- **Mode FREE:** an SM reads whatever its neighbour has published, without waiting. The order in which the chip
  delivers the neighbours' writes enters the walk. What the FREE run does beyond the SYNC run is the chip's.
- The source is one cell at the line's left end, started in a fixed spinor; every other cell starts at zero.

## 3. Reads

Recorded: `|psi|^2` of every cell every `k` ticks of the outside clock, with the tick and the wall time.

- **The front:** the furthest cell whose weight passes `1e-12` (and `1e-6`), against tick; its pace outside the
  block, across it, and after it.
- **The slab:** the crossing time of the block for arms C0, S (interior and walls tick twice), N (interior only), W
  (walls only), F (a far block), in SYNC and FREE.
- **Reflection:** the weight that comes back left of the block's near wall, by arm.
- **The chip's part:** FREE against SYNC, cell by cell: where they part, how fast the parting spreads, and whether
  the slab changes it.

Predicted before the run, in the twin: the front moves one cell a tick outside and two a tick across a block that
ticks twice, so the crossing time halves for S; the wall reflects a part of the weight (DRIFT-2's plain wall: about the
square of the turn; for S2T the record's figures); N and W alone do not give the full factor.

## 4. Gates

- **G-W-BITS:** SYNC bit-equal to the twin, every cell, every recorded tick, every arm.
- **G-W-NORM:** total weight `1` to `1e-12` in SYNC.
- **G-W-CONE:** in SYNC, no weight beyond one cell a tick outside the block and two inside it, exactly `0.0`.
- Plants: a coin angle changed by `1e-12` in one SM (G-W-BITS must fail); a shift of two cells in one SM outside the
  block (G-W-CONE must fail); one boundary exchange skipped (G-W-NORM or G-W-BITS must fail).
