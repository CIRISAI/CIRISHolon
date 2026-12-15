# FILL-WRITE-1 amendment 1: P-RICH read by the full G-RICH rule

Committed alone, 2026-12-14, after the first gate run and before the rerun. The frozen stake (`ef0d5dbf`) stands in every line this
file does not replace. It changes no bar, no branch and no forecast.

**What was seen** (`fill_write1_runs/GATES_run1.txt`, host at `5132d94a`, kernel `488faa8a`): XW2 (0), G-REDUCE, G-A2
(`+1.2540075e-3`, order `1.0011`), G-WRITE (`i_W = 1051` on both sides; worst `3.58e-3` of the bound inside the write, `1.21e-8`
past it), G-K (5 cells) and G-REC green, every one of their plants convicted. G-RICH green on the clean cells (W9 order `1.0013`, e
`2.523e-4`; A2 order `1.0011`, e `5.207e-4`); its plant P-RICH read MISSED: under the plant W9's order is `1.5016`, but the host
convicted only on the order-and-error test, which the stake's rule skips where `e > 0.1`; `tol_A` printed `2.683e-4`, under the
plant `8.309e-4`. No read was taken.

**The fault and the fix.** The stake's G-RICH (section 2) is the whole rule: order in `[0.98, 1.05]` and `e <= 0.01` where
`e <= 0.1`, and a deciding cell with `tol_R > 0.02` NOT READ. The host read the plant on the first clause alone. P-RICH is read on
the pair (W9 and A2, both built under the plant) by the whole rule, as FIRST-FILL-1's amendment 1 read its P-RICH. The host prints
the plant's order, error and `tol_R`.

misfits: M-FIRST-VIOLATION-ONLY
- **M-FIRST-VIOLATION-ONLY.** The rerun prints every gate and every red row.
