# The HAND-5 integral driver, amendment 5: P-DWg restated as two plants in the sector the gate reads, and a digest of the accepted boxes

2026-12-13. Committed alone, before any plant of G-DWg is run again and before the code it governs is committed.
Amends `SPEC_HAND5_DRIVE_AMEND3.md` section 2 and `SPEC_HAND5_DRIVE_AMEND4.md`, and nothing else. The lead's ruling
of 2026-12-13 accepts this amendment.

## 1. What was seen

Gate G-DWg (`conformance/unify/hand5_runs/G_DWg_gate_run1.txt`, `G_DWg_gate_run2.txt`): cases (i) to (iv) at
`lam = 0.3` match the CPU driver in every bit pattern and count, on the inline-0 and the inline-400 device builds.
Plant P-DWg was not caught, twice. Run 1 (amendment 3's wording) reversed the eight-sum of task 0's root, a split box
whose sum enters only the accept-or-split test, which it did not change. Run 2 (amendment 4) reversed the eight-sum
of the first accepted box, task 2's root: the reversed sum differs from the forward one in the imaginary part only, by
`8.7e-19`, and the line is identical in every bit. The line's imaginary part is a cancelling sum of per-task parts:
the per-task accumulators are large enough (at least `8e-3`, since a move of `8.7e-19` is under half their last
place) that one unit in the last place of one small box's sum rounds away.

## 2. The finding

A fault of one unit in the last place of one box's sum sits below the line's resolution and does not move a read.
The gate as worded reads the line, not each box.

## 3. The two plants that replace P-DWg

Both act in the sector the gate reads, the order in which the driver's sums are formed. Each must turn G-DWg red
(the line, or the digest of section 4, differs from the CPU driver's).

- **P-DWg (every box):** case (ii) with `--plant-order-all`: every box's eight sums added in the reverse child order
  (`7 .. 0`), on the host, for the accept-or-split test and for the accumulator alike.
- **P-DWr (every rule):** case (ii) with `--plant-rule-order`: every rule's sum over its points formed on the device
  in the reverse point order (`(l, j, i)` from `(3, 3, 3)` down; on the whole-box path the same for each `q`), each
  term formed as the driver forms it.

**The failing numbers, derived in advance.** Case (ii) has 249,376 boxes over 3,104 tasks: 30,784 expansions, of which
27,324 are accepted. Its real part before the division by `(2 pi)^3` is about `20` (the off-point case of G-DW), whose last place
is `3.6e-15`. An accepted box carries on average `20 / 27,324 = 7.4e-4`, with a last place near `1.1e-19`. A
reversed order moves a box's sum by at most a few of its last places, so the real part's total moves by about
`sqrt(27,324) x 1.1e-19 = 1.8e-17`, under a two-hundredth of the line's last place. The imaginary part's accumulators
round away moves of `8.7e-19` (section 1). Neither plant is expected to move the line's bits through its sums. Each
moves the line only where it flips an accept-or-split decision (a box whose error sits within a few last places of
its limit), and that changes the counts. The digest of section 4 sees every moved box: with `p` the share of boxes
whose reversed sum differs (run 2 found a differing box among the first accepted), each plant changes about
`27,324 p` of the digest's inputs, and one changed input changes the digest.

## 4. The digest of the accepted boxes

**The CPU driver can emit it without changing any certified bit of its lines.** `hand5_drive.mjs` with
`--box-digest` folds, in each task, the bits of each accepted box's two sums (`sum0`, then `sum1`, little-endian) into
a 64-bit FNV-1a hash in the order they are added into the task's accumulator (the stack's order). The main thread
folds the task digests in task order and prints `box_digest=0x...` at the end of the line. The option only reads
values the driver has already formed and changes no operation. Without it the line is the certified line, byte for
byte; with it the line is that line plus the one field. The batched driver forms the same digest in its depth-first
replay. G-DWg checks before use that the CPU driver's case (ii) line with `--box-digest`, the field set aside, is
byte-identical to its stored line without it.

**G-DWg, with the digest.** Each of cases (i) to (iv): the batched driver's line equals the CPU driver's in every bit
pattern and count, and `box_digest` is equal. With the plants of section 3, the line or the digest differs.

Nothing else in `SPEC_HAND5_DRIVE.md` or its amendments changes.
