# TURN-ONE-1, amendment 1: the lines are read on the boxes of 15, 21 and 27

2026-12-14. Committed alone, after the stages digests, count and zero on 15, 21, 27 and before any further stage. No
line cell, kernel cell or form cell at a turn has been computed.

## What was seen

- The digests bound: kernel `6e83934a..0481`, runner `ce93adce..a5be`.
- G-COUNT green on four boxes: 72, 108, 108, 180 mirror modes on 15, 21, 27, 33; P-COUNT convicted (box 27 gives 144).
- G-ZERO and G-HEAVY green on 15, 21, 27; P-ZERO and P-HEAVY convicted.
- The box of 33: lane R answered 0 of 1080 records at each of the three holding strengths
  (`logs/gzero_L33.txt`). One request run alone gives the runner's red line: `sxr_block refused`.

## The fault

Lane R's certified kernel refuses a block with `L > 32`. Its specification fixes the limit: `SPEC_S1X.md`, the tier
table, row R, "`L <= 32` cells: blocks of dimension `4L <= 128`", with the RHO page sized for it (`(4L)^2` complex,
`L <= 32`), and `SPEC_S1X_AMEND2.md`, "Sizes: `L <= 32`, `n <= 128`". `d1_blockx.wat`'s `sxr_block` refuses `l > 32`, and
the referee's kernel mode (`walkr/record.rs`, `sxr_block`) refuses it the same way. The stake (section 3) binds the lines
to that kernel by digest with "no kernel change", and names the box of 33 as "new to lane R" (section 2). The two cannot
both hold: the certified lane does not answer the box of 33.

## The amendment

The kernel stays the certified one, by its digest. The boxes are `L = 15, 21, 27`, with `72, 108, 108` mirror modes,
TURN-SPREAD-1's boxes. Every other definition, gate, bar and branch stands as frozen. In detail:

- **Boxes** (section 2). `L = 15, 21, 27`. A line's value is the median of its three box values, the middle one.
  **Free of the box**: the three box values lie within a factor `phi` of their median.
- **Kernel cells** (section 3): 2 carriers by 3 scales by 3 strengths by 3 boxes, 54 holding cells; 2 carriers by 3
  boxes at the standing read, 6 cells. **Form cells**: 36 line cells, with the beside cells on the same three boxes.
- **G-COUNT** stands as read, green on all four boxes. **G-ZERO, G-HEAVY, G-BITS, G-ONE, G-FORM, G-FORM-S, G-CONV** are
  read on the three boxes; G-BITS is 192 of 192 on each.
- **P-BOX**: box 27's value set to (the mean of the other two box values) times `phi^3` on every line, the crossed
  counts held at the unplanted; it fails when a line fires other than BOX.
- **The second read**: the lane tables of the three boxes, made again in order and compared on their canonical digests.
- The BOX branch's text, the regime and the printed-beside list read "15, 21, 27" where they read "15, 21, 27, 33".

The box of 33, and any box over 32, on lane R is owed as a kernel tier: a fork of the certified lanes kernel with the
block's limit raised and its RHO page resized, certified bit for bit against the referee, joined by digest.
