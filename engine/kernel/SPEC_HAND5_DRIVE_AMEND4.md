# The HAND-5 integral driver, amendment 4: plant P-DWg on a box whose sum enters the line

2026-12-13. Committed alone, before plant P-DWg is run again. Amends `SPEC_HAND5_DRIVE_AMEND3.md` section 2, plant
P-DWg, and nothing else.

## What has been seen

Gate G-DWg's first run (`conformance/unify/hand5_runs/G_DWg_gate_run1.txt`): cases (i), (ii), (iii) and (iv) match the
CPU driver in every bit pattern and count; P-DWg NOT CAUGHT. A diagnostic run of the plant line found where it
landed: the root box of task 0 (depth 3), whose reversed-order sum differs from the forward one in the imaginary part
by `1.7e-18`; that box is split, so its sum enters only the accept-or-split test, which it did not change. No value
of a line at `lam = 1` exists.

## The fault

As worded the plant can land on a split box, whose sum never enters the line: a plant that moves nothing is no plant.

## The plant

**P-DWg:** case (ii) with `--plant-order`: the eight sums of one box added in the reverse child order, at the first
box, in the driver's order of expansion, that is accepted and whose reversed-order sum differs from the forward one
in the bits of its real or its imaginary part. That box's sums are added into its task's accumulator. The line must
differ from the CPU driver's in at least one bit pattern or count.
