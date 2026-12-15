# DL2-WASH-1 amendment 2: G-REC's line, G-TAIL's plant, XD1's plant, and the stake's P-K and P-PLAT run as written

Committed alone on `omega/dl2-wash1-run` after the second gate run and before any rerun. The frozen stake (`DL2_WASH1_STAKE.md`,
`6ab32110`), amendment 1 and `SPEC_S1X_AMEND8_A4.md` stand in every line this file does not replace. It moves no bar, no branch, no
tolerance and no forecast. No staked read has been taken.

misfits: M-BAR-FROM-THE-READ, M-CONTROL-CANNOT-FAIL, M-PLANT-OBS, M-PLANT-SECTOR, M-SOLVED-THEN-PREDICTED.
- **M-BAR-FROM-THE-READ.** No edge moves. Item 1 corrects a citation's line number against the cited file's own text; items 2 and 3
  replace plants that cannot convict; item 4 runs two plants the stake already names.
- **M-CONTROL-CANNOT-FAIL.** Items 2 and 3 are this misfit, met on the second gate run: each says why the old plant could not
  convict and names a fault in the same sector that the gate's own comparison must convict.
- **M-PLANT-OBS, M-PLANT-SECTOR.** Each new plant is nonzero in the sector the plant acts on and changes bits the gate compares, in the sector the gate reads (the tail's carried
  order coefficient; the kernel's `OUT` records; the platform referee's `perp` table).
- **M-SOLVED-THEN-PREDICTED.** No value of the read is known. The gate run computed no read row.

witness: `step5_no_change_no_matter` (the stake's; nothing here touches the read or the travel)

## What was seen

The second gate run (`dl2_wash1_runs/GATES.txt`, written 00:05 on 2026-12-14, committed as seen at `2c8979cd`) ended `DL2 GATES
RED`. Every gate printed but G-REC green, and every plant printed but two convicting. The three faults:

1. **G-REC red**, one string of 23: `conformance/omega/first_heat_prefreeze/NOTES.md:134 "2.6030e-3" NOT FOUND`. In that file the
   passage the stake cites runs over two lines: line 134 ends `Delta L = 2` exponent `(0.186/z_B)(M/1e10)(m_bar^2)` with`, and line
   135 begins `m_bar^2 = (2.24^2 + 8.94^2 + 50.18^2) meV^2 = 2.6030e-3 eV^2`. The string is on line 135. The same G-REC line printed
   `K m_j / m1 = 11.4304, 64.1587 against 11.43, 64.2`, which matches to the printed figures.
2. **G-TAIL green, its plant P-RK2 MISSED.** The midpoint method's contraction on S-O3 L-zB printed `4.01` (second order, as the
   stake forecasts), but the gate is green by its first clause: `|t_1/8 - t_1/4|` below G-TAIL0's bound `48 N_T u M`. That bound is
   `8.4e-8` at step `1/8` (`4.19e-8` at `1/4`, printed), on the scale `M = 1`, while the net the tail carries is `7.1e-7` (G-ARITH's
   line) and every row's step difference is at most `1.6e-14` (RK4, printed) and the midpoint's of the same order. On these carriers
   no method whose step error is below about `6 %` of the net reaches the contraction clause, so a method's order cannot be
   convicted by G-TAIL: P-RK2 cannot convict on any row of the stake.
3. **XD1's plant XD-P2 MISSED; the summary line printed it convicting.** Line 33 of `GATES.txt`: `XD1 (G-K): its plant XD-P2:
   GREEN; plant XD-P2 (the referee in platform mode): MISSED`. The referee in platform mode gave the same `dl_net` bits on the
   rung-32 table of S-O3 L-zB as the kernel. `SPEC_S1X_AMEND8_A4.md`'s failing number for XD-P2 assumed `f64::exp` and `exp_k`
   differ in the last bit on some argument of every table; on that table they agree on every argument the walk forms. The line
   near the end, `G-K (XD1) on every cell walked here: GREEN (53 cells); plant XD-P1, XD-P2 above: convicts`, was printed with the
   plant's verdict written as `true` in the host (`gate_w/dl2.mjs` line 373), as was G-PLAT's (line 374). **Line 33 is the true
   state: XD-P2 missed.**

And a fourth, found reading the host against the stake: **the stake's plants P-K (G-K) and P-PLAT (G-PLAT) were not run.** The
host ran `SPEC_S1X_AMEND8_A4.md`'s XD-P1, XD-P2 and XD-P3 in their place. `SPEC_S1X_AMEND8_A4.md` says "The stake's plants of its
section 4 are read as the stake states them."

## 1. G-REC reads `2.6030e-3` on line 135

G-REC's row for `NOTES.md` reads the string `2.6030e-3` on **line 135**, the second line of the passage the stake cites at line 134.
Every other G-REC string, file and line stands.

## 2. G-TAIL's plant: P-TAIL-NM in place of P-RK2

**P-TAIL-NM: the step-`1/8` tail started with the order coefficient `D` carried without the factor `n_M`** (`D(Z1) = (y_ER -
y_RE)(Z1)` in place of `n_M (y_ER - y_RE)(Z1)`, stake section 2), read by G-TAIL's own comparison on S-O3 L-zB. Failing number: the
step-`1/8` Richardson value is then about `1/n_M` of the step-`1/4` one, so `|t_1/8 - t_1/4|` is of the order of the net itself
(`7e-7`), above G-TAIL0's bound (`8.4e-8`), and the contraction `|t_1/4 - t_1/2| / |t_1/8 - t_1/4|` is far below `8`. The plant
convicts when G-TAIL's condition fails under it. P-RK2 is printed beside as a control with its contraction, deciding nothing.

## 3. XD1's plant: the stake's P-K in place of XD-P2

XD1 is the stake's G-K. Its plant is **the stake's P-K, as the stake writes it: the kernel's last `OUT` word replaced by its next
`f64` in the comparison**, read by XD1's comparison (the net and all six end-state words) on the rung-32 table of S-O3 L-zB.
Failing number: one word differs. XD-P2 is printed beside as a control, with the count of `OUT` words in which the platform referee
differs from the kernel on that table, deciding nothing. The summary lines of G-K and G-PLAT print the verdicts of the plants
actually read.

## 4. P-PLAT run as the stake writes it

**P-PLAT: the platform referee reads `om_perp` from the next frame's entry**, made on a copy of the rung-32 table of S-O3 L-zB whose
`OM_PERP` column is shifted one frame (entry `k` takes entry `k + 1`; the last is kept), the platform referee walked on the copy and
compared in every bit with the builder's general path on the unshifted table, as XD2 compares them. Failing number: `B` differs
from the first frame where `om_perp` changes from one frame to the next. XD-P3 stays as XD2's second plant.

## The rerun

The host changes for items 1 to 4 are committed after this file and before the rerun. Then every gate is rerun with its plants, and
when every gate is green and every plant convicts, the read is made as the stake and amendment 1 prescribe, twice in order on the
processor, and the bytes compared.
