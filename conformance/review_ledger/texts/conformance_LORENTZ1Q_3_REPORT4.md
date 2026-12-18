<!-- Banked 2026-12-09 by the review ledger (area UNIFY_PAPERS). Provenance: session transcript of the reviewer agent (the review was not committed). Text unchanged below this line. -->
<!-- 2026-12-03T15:31:19.656Z /tmp/claude-1000/-home-emoore-CIRISHolon/4066a70d-c28a-428f-932b-46e9476d96db/scratchpad/review1q/REPORT4.md -->
# LORENTZ-1Q amendment 1 and LORENTZ-1R prediction (commits 28dad4b3, 42abb765): fourth review

Synthetic checks only (p4.py, p5.py in this directory). No integral computed. Every number about the instrument below is the stake's or the amendment's own.

## 1. Amendment 1: the floor-off reading and QG1b

1. BLOCKING. QG1b's `D = 3` bar on `B_j` is not expected to be met by a uniform grid at `k = 9`, so the gate can fail for a reason unrelated to the reading.
   - Sentence (A2): "At `D = 3` every piece agrees with its S2 value to `1e-6`."
   - A uniform `D = 3` grid is the floor of the frozen run: `mind = 3` is three levels of bisection, `8^3` boxes per base box. The stake's own measurement at `mu_9`: `A` used `3.03e6` boxes on each arm "(its floor)", so for `A` the grid is as fine as the frozen run ever got. `B_0` on arm C used `7.54e6` boxes with 40 capped at tolerance `3e-6` (not even `3e-7`). The adaptive rule therefore refined `B_0` about `2.5` times beyond the uniform `D = 3` boxes to reach `3e-6` on the piece. A uniform `D = 3` grid is less resolved than the run it is meant to check, on exactly the piece and regulator where the `1/(0.8 mu)` amplification is `3200`.
   - What the bar asks of the lane: the lane integral of each of `c(p)`, `c(-p)` to `1e-6 * 0.8 mu = 2.5e-10` absolute at `k = 9` (the two errors do not cancel: the frame is not mirror symmetric). My estimate of the truncation error of a 4-point Gauss rule on a box of width `1/8` in `t` for a feature of width `0.6 mu / 0.8 mu = 0.75` in `t` is `(h/2 rho)^8 ~ (0.0625/0.75)^8 = 2e-9` relative to the local part, which sits at or above the `1.7e-9` relative the bar needs; at `D = 4` it is `6e-12`. That is an estimate, not a measurement; it says only that `D = 3` is on the edge and `D = 4` is not.
   - For `A` the `D = 3` gate is meaningful and not vacuous: it compares the floor-off run (37 times fewer boxes) with the full floor.
   - What it can pass vacuously: at `k = 5` the same relative grid accuracy is `2^4 = 16` times smaller on the piece, so a bar that is tight at `k = 9` is loose at `k = 5`; the gate then says little at `k = 5 .. 7`.
   - Replace A2's agreement sentence with:
     "**QG1b.** The lane is run at `D = 3` and `D = 4` at `k = 5` and `k = 9` for every piece, and the grid is resolved when the two differ by at most `2.5e-7` on the piece. `A` at every `k = 5 .. 9`, and every `B_j` at every `k = 5 .. 9` at the depth `D_B` (the smallest `D` at which the lane's change from `D` to `D + 1` on `B_0` of arm C at `k = 9` is at most `2.5e-7`, measured on the lane before the run and written into an amendment before the run), agree with their S2 values to `1e-6`. A grid that is not resolved at `k = 9` at `D = 5` ends the run as Q1 (no reading) with that stated; it is not read as a failure of the floor-off integrals."
   - And Plant QP5: replace "One piece of arm P at `k = 7` taken from the lane at `D = 0` in place of `D = 3`" with "`B_0` of arm C at `k = 9` taken from the lane at `D_B - 1` in place of `D_B`: convicts QG1b (the plant is a grid one level coarser on the piece that the gate is tightest for)". `D = 0` at `k = 7` convicts anything and says nothing about the bar.

2. BLOCKING. A4's fallback has no referee when the grid itself is the unresolved party, and leaves the reported numbers undefined.
   - Sentence (A4): "If that run passes QG1 and agrees with the uniform grid, its reading stands and the floor-off failure is reported. If not, Q1."
   - Gaps. (a) "agrees with the uniform grid" is undefined: at which `D`, with which bar? If QG1b failed because the `D = 3` grid is unresolved (finding 1), the `mind = 3` run, which is the finer one, will fail the same bar and the arm goes to Q1 for a reason that has nothing to do with the physics. (b) Which numbers enter the table, `D_P`, `D_C` and the prediction's mark after a fallback: the `mind = 3` pieces (stated nowhere; the floor-off pieces failed a gate). (c) QG0 and QG0b were made with the floor off (A3); the rerun is at `mind = 3`, so they must be made again at `mind = 3`, as section 1 as frozen demanded. (d) Per arm or per run: a piece of arm P failing QG1b should not send arm C back. (e) QG1b is not in section 4's Q1 list ("QG0, QG0b, QG1, QG3 or QG4 fails"), so an arm where QG1b fails and the rerun is not run (for instance QG0b fails too) is not assigned.
   - Replace A4 with:
     "**A4.** QG1b is a gate of Q1. Where, on one arm, QG1b fails and QG0, QG0b, QG1 pass with the grid resolved (finding 1's condition), that arm is run again at `mind = 3`, at S1 and S2, with QG0, QG0b, QG1 and QG1b made again at `mind = 3`. If they all pass the arm's pieces are the `mind = 3` ones, its outcome is read from them by section 4, and the floor-off failure is reported with its size. If any fails the arm is Q1. The other arm is not rerun."

3. MINOR. QG0 at the floor.
   - Sentence (A1): "Everything else of section 1 stands." Section 1 says QG0 is made at S1 against the stored pieces and the measured "eighteen pieces, largest difference `2.1e-7`" was at `mind = 3`. Say "QG0 is made at `mind = 1`, like the reading" (A3 says it of QG0b only).

4. MINOR. The lane's point gate and the amplification.
   - Sentence (A2): "its point agrees with the referee's to `1e-10 max(1, |value|)`".
   - A systematic relative difference of `1e-10` in the lane's values is `1e-10` of the integral, and `1e-10 * 3200 = 3.2e-7` on `B_j` at `k = 9`, 32% of the `1e-6` bar. Random differences average down by the square root of the number of points, so this is a worst case; but measure the bias and state it. Replace with "to `3e-11 max(1, |value|)`, so that the amplified worst case `3200 * 3e-11` is `1e-7`", or state that the measured agreement (`2e-11` on `I_1`, `I_2`) is the bar.

5. MINOR. The floor-off reading: what the three guards share.
   - QG0b at `mind = 1` tests functions whose peaks are at the eight points; QG1 (S1 against S2) shares the floor, the rule and the tiling; QG1b shares the tiling, the Jacobian and `rmin` with the adaptive run. A feature narrower than the lane's `0.06` in `(u, v)` away from the eight points, or an error of the map common to both, is invisible to all three; QG0b at `k = 0 .. 9` covers the map, nothing covers a narrow feature elsewhere. That is the same residual risk as with `mind = 3` (which starts from `1/8` boxes); say it once in section 5 so that the reading's reach is stated.

## 2. A4 outcomes

See finding 2. With the replacement: per arm exactly one of Q1, QR, Q1b, Q4, Q3, Q5; no double; the only new path is "QG1b fails and everything else passes, grid resolved" which has one exit (rerun at `mind = 3`, then the same list).

## 3. The prediction file

6. MINOR. "Met" is not defined when an arm has no reading.
   - Sentence: "The prediction is met where arm C returns a number on every axis, and arm P returns QR on axes 0 and 1 and no other ... Anything else is a miss of this prediction".
   - An arm that is Q1 or Q1b made no reading; scoring it a miss marks the prediction against a run that did not decide. Replace with: "If either arm is Q1 or Q1b the prediction is not decided. Otherwise it is met where ..., and missed if not."
   - "a number on every axis" is the number branch of section 4 on every axis, which includes an axis read as decaying; say so.
   - The cross-arm sentence "QC, the cut matters" follows from the two arm readings by section 4 (one arm QR and the other a number is QC); say "follows" so that it is not a third condition.

7. MINOR. The sign is right, and the arithmetic of the table is right.
   - Table checked: A: `(-2 - 1 - 1 + 0)/4 = -1`; `B_0`: `(-2 - 3 - 1 - 2)/4 = -2`; `B_1`: `(-2 - 1 - 3 - 2)/4 = -2`; `B_2`: `(-2 - 1 - 1 + 0)/4 = -1`; `delta_f,0` per image `0, 2, 0, 2` mean `1`; `delta_f,1` `0, 0, 2, 2` mean `1`; `delta_f,2` `0, 0, 0, 0` mean 0. All consistent with the row sums, and the mean of four is the eight counted once (images `eps_2 = 0, 1` identical).
   - Sign: `delta_f,j = A - B_j` is what the tool is fed (`mu a b` is `a - b`), `L_j` is its `ln mu` coefficient, and `+1` unit is `+1/(16 pi^2) = +6.3326e-3`. `A` at `-2` units is `-(1/(8 pi^2)) ln mu`, i.e. `+(1/(8 pi^2)) ln(1/mu)`, the sign LORENTZ3 section G3 gives A (measured `0.01394`). So `L_0 = L_1 = +6.33257e-3` agrees with the stake's definition, and `delta` falls as `mu -> 0`.

8. MINOR. The decaying branch can hide the predicted logarithm.
   - On my grid a true `+6.3326e-3 ln mu` is QR on all 486 curves for `|c4|,|c5| <= 5` and `<= 20` (R from 0.93 to 1.09), and `|L(Wb) - 6.3326e-3|` is within `1e-4 + |L(Wa) - L(Wb)|` on all 486 (largest miss `2.2e-4`).
   - It is not robust to an unmodelled `a mu ln^2 mu` term: R = 0.97, 0.91, 0.87 for `a = 0.1, 0.3, 0.5` (QR), and 0.84, 0.80, 0.71 for `a = 0.7, 1, 2`, which the rule reads as decaying and gives a number (prediction missed with a log present). `a` of order 1 would be the size of LORENTZ-1P's fitted coefficients. One-loop expansions are not expected to carry `mu ln^2 mu`, and the prediction file does not claim it; if the run reads decaying on axis 0 or 1 with `L_j(Wb)` within the bar of `6.33e-3`, state in the mark: "decaying with `L_j(Wb)` at the predicted value is reported, and is a miss by the rule and a hit by the coefficient". Add that sentence to the prediction's "met" paragraph.

9. MINOR. Parts of "What it predicts" the run cannot mark.
   - The run reads `delta_f,j` only. Not decidable: the table's rows for the three shifted images (arm P is their mean), "of the eight points only the origin carries a logarithm" and "each entry is a whole number to `1e-4`". Decidable on pieces but not staked: "A and every `B_j` run as `-(1/(8 pi^2)) ln mu` on arm C" and the arm P means `-1, -2, -2, -1`; the tool can read `A` and `B_j` alone (`mu value`), but section 4 stakes no outcome on them.
   - Replace the first bullet's second sentence: "`A` and every `B_j` run as `-(1/(8 pi^2)) ln mu` (reported from the tool on the pieces, not an outcome) and the two cancel" and say that the table rows for the three shifted images and the seven points are the scratch calculation's, owed to the engine, and are not marked by this run.

## 4. Run or not

Not yet: two blocking findings (the `D = 3` bar on `B_j` at `k = 9`, and A4's missing referee and reported numbers). With QG1b restated per finding 1 (an `D_B` written into a further amendment after the lane's own convergence is measured), A4 per finding 2 and findings 3 to 9 applied, run.