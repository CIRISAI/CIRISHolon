# KERNEL-READ-1 results: a read in the three-axis walk

Stake `KERNEL_READ1_STAKE.md` (0ab4fec0), committed alone before the code. Code
`engine/crates/holon-closure/examples/kernel_read1.rs`; output `KERNEL_READ1_RUN.txt`. Run 2026-12-02.

## Outcome: branch B3

K1 and plant (i) pass (the instrument is sound): placements 2 and 3 of the kernel's beat agree to
`5.7e-14`; a read that damps everything alike gives `1.1e-14`. Plant (ii) convicts.
**C1 fails.** In the symmetric beat the placements do not fall on a line at all:

| beat | placement | `T x D`, Richardson |
|---|---|---|
| C (`S1 S2 S3`, read along the diagonal) | 1, 2 | `-29.40711269`, `-29.40711269` |
| C | 3 | `-1.1e-13` |
| K (`S1 S2 S3 S2 S1`, read along axis 3) | 1, 4 | `-55.81792312` |
| K | 2, 3 | `-95.71713105` |
| K | 5 | `+1.9e-13` |

## What the run shows

1. **A read moved by one whole beat changes nothing here** (`T x D(last)` is zero to rounding in
   both beats). The walk's travel is the same in every frame, so shifting the read schedule by a
   frame only relabels it. The two-sector excess is not zero because its travel changes through the
   history (the source and the washout rise and fall). The staked instrument had no such history,
   so it could not show an offset in units of a beat: the stake's design, not the kernel.
2. **A read placed inside the beat is a different read.** `D` does not shrink with the frame count
   (`T x D` grows like `T`): a mid-beat read damps along an axis the earlier sub-steps have turned,
   which changes the result at zeroth order. Placements related by the beat's mirror agree exactly
   (1 with 4 and 2 with 3 in beat K; 1 with 2 in beat C).

## What it answers

- **No change, no matter, in the real walk.** With the travel the same in every frame, moving the
  read by a beat leaves the result unchanged to `1e-13` in both beats. The excess of matter needs a
  history that changes: the departure from equilibrium, here as an exact property of the
  three-axis walk and not only of the two-sector model (`FRAME_DERIVE1_RESULTS.md`, A4).
- **The kernel's beat is its own mirror.** In `S1 S2 S3 S2 S1` the placements `j` and `5 - j` give
  the same value to every printed figure (0 with 5, 1 with 4, 2 with 3). A frame read backward is
  the same frame: the adjoint statement FRAME-DERIVE-1 owed for the kernel walk.
- **Where in the beat a read falls is physical at zeroth order.** A read inside the beat acts along
  the axis the sub-steps have turned to, and the result changes by a finite amount, not by one part
  in the frame count.

## What is owed (campaign 98)

The thirds need a carrier in which (a) the travel changes through the history, as the expansion
makes it do in the two-sector model, and (b) the read's axis is carried along by the sub-steps, so
that only its timing moves. Deliverable: the mode walk with a slowly changing step and a read in
the co-moving spinor frame, staked for thirds in beat C before it is run.
