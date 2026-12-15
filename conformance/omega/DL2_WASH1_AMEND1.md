# DL2-WASH-1 amendment 1: the `K` of the cell's record row, and the read's terms-off reference

Committed alone on `omega/dl2-wash1-run` before any code, build or run of the stake. The frozen stake (`DL2_WASH1_STAKE.md`,
`6ab32110`) stands in every line this file does not replace. It moves no bar, no branch and no forecast; no value of the stake has
been computed.

misfits: M-BAR-FROM-THE-READ, M-STALE-INSTRUMENT, M-SOLVED-THEN-PREDICTED.
- **M-BAR-FROM-THE-READ.** No edge moves. The amendment fixes the argument at which a record row is reproduced to the one the
  record states, and names the read's reference as the walk with the terms off at the stake's own `K`.
- **M-STALE-INSTRUMENT.** It is written before the instrument, from FIRST-FILL-1's amendment 1 (`de2a1a28`), whose fault it
  shares, and from the records named below.
- **M-SOLVED-THEN-PREDICTED.** The terms-off value at the cell's `K` is computed by the walk as part of the read, never placed.

witness: `step5_no_change_no_matter` (the stake's; nothing here touches the read or the travel)

## What was seen

- The stake's table of cells gives the cell `K = 2.8641865924810377` with `A_th = +1.2540024e-3`. That string was made at
  `K = 2.864` (`first_heat3_run/a_cell/A2_READ1.txt` line 1, "K = 2.864"; line 14, `A(Z0) = +1.2540024e-3`). The cell's `K` is
  the `K` of its width row's fixed point (`FIRST_HEAT3_CELL_RESULTS.md`, "The width's row").
- FIRST-FILL-1's first gate run met the same fault at the cell. Its two record rows, read at the cell's `K`, missed the record's
  strings in the fifth figure (`FIRST_FILL1_AMEND1.md`; `first_fill1_runs/GATES_run1.txt`).
- FIRST-FILL-1's read printed the filled first frame at the cell's `K`, `+1.2540075e-3`, against the record's `+1.2539937e-3` at
  `2.864`. The gap is `1.1e-5` relative (`FIRST_FILL1_RESULTS.md`). No value of this stake has been computed.

## 1. G-OFF reads the record's row at the `K` it was made at

G-OFF's comparison with the record's `A_th` at the cell is made at **`K = 2.864`**, against `+1.2540024e-3`. G-OFF's comparison of
the tables with `walk::source(K)` and `tick_data` in every bit is made at both `K = 2.864` and the cell's `K`. At `a = 1` and
`3.53` the stake's `K = 2.864` is the record's, and nothing changes there.

## 2. The read's reference is the walk with the terms off at the stake's `K`

The stake's `R2 = A_on / A_th`, with `A_th` "the record's cell (the terms off)". At the cell the read uses the stake's `K =
2.8641865924810377`, at which the record's string was not made. So the read's reference is **`A_off`**: the same walk, on the same
tables, with every new term off, at the cell's `K`. It is computed in the read on the same kernel, and
`R2 = A_on / A_off`. `tol` takes `e(A_off)` in place of `e(A_th)`. At `a = 1` and `3.53` `A_off` is the record's `A_th` (G-OFF).
