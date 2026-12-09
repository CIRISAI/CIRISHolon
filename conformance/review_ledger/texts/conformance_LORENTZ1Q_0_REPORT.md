<!-- Banked 2026-12-09 by the review ledger (area UNIFY_PAPERS). Provenance: session transcript of the reviewer agent (the review was not committed). Text unchanged below this line. -->
<!-- 2026-12-03T05:23:12.494Z /tmp/claude-1000/-home-emoore-CIRISHolon/4066a70d-c28a-428f-932b-46e9476d96db/scratchpad/review1q/REPORT.md -->
Reviewed read-only, with synthetic curves only. Scripts: r.py, r2.py, r3.py in this directory. Setup: c0 = 0.08 and c1, c2, c3 = -0.35, -0.19, +0.6. I took these as the mu, mu ln mu and mu^2 coefficients, and also tried every permutation of the three. The higher terms c4 mu^2 ln mu + c5 mu^3 were varied over 0 to +-3. Exact solves on W1, W2, W3, with L_j from {1, ln mu, mu, mu ln mu} on W3.

1. BLOCKING. QP2 does not convict by QG2 on a clean curve.
   - Sentence (section 3): "Convicts: |L_j| rises by 2 L_0 to 1e-9 on every axis, and QG2 fails on one or more axes."
   - A log of L shifts the W3 against W2 intercept by L ln 2, not L ln 8. That is 3.33e-4 per L_0, so QG2 passes until L = 1e-3/ln2 = 3.0 L_0 (fails from about 3.5 L_0).
   - Planting 2 L_0 gives |x(W3) - x(W2)| = 6.7e-4 (c4 = c5 = 0), 5.1e-4 (0.3, 0.3), 1.5e-4 (1, 1) and 3.2e-4 (1, -1). QG2 passes in all four. It fails only on the (-1, -1) and (-1, 1) curves (1.2e-3, 1.0e-3).
   - Under section 4, "a plant is not detected" gives Q1 for the arm, so the draft's own plant makes the arm Q1 on a clean curve.
   - The 2 L_0 rise to 1e-9 is true: the residual was 9e-17. That only tests the linear solve, not the outcome logic.
   - Replace with: "QP2: 5 L_0 ln mu added to every delta_f,j of arm C. Convicts: L_j rises by 5 L_0 to 1e-9, QG2 fails and QR is returned. QP2b: 2 L_0 ln mu, L_j rises by 2 L_0 to 1e-9 (the bar is on L_j only)." Also say which arms the plants run on.

2. BLOCKING. A true log up to 3 L_0 passes QG2 and reaches Q3 with a wrong number.
   - Sentence (section 1): "L_0 = 1e-3 / ln 8 = 4.8e-4 is the coefficient that moves it by the fit bar."
   - The bar is applied between windows that differ by a factor 2, not 8.
   - With L = 1, 2, 3 L_0 and no other error: QG2 passes, x(W3) - c0 = -3.2e-3, -6.4e-3, -9.7e-3, and N = 1e-3, 2e-3, 3e-3. So N does not bound the error.
   - There is no reading c0, because the quantity runs. The run would report Q3 or Q4 with D off by up to 1e-2.
   - The logarithm detector is not in the outcome path unless QG2 fails.
   - Replace with: "Q3, Q4 and Q5 additionally require |L_j| < L_bar on every axis, with L_bar set per item 3. L_0 is the coefficient whose window difference is L_0 ln 2." This also sets a reading limit of about 3.3e-4 per axis on the log-induced drift, so state it.

3. BLOCKING. The L_j threshold is below the spurious level, and QR can fire on a curve with no log.
   - Sentence (section 4): "on each such axis |L_j| >= L_0".
   - On the clean c4 = c5 = 0 curve, L_j is +4.06e-4 for your assignment, -2.4e-4 and -1.3e-4 for the other permutations. That is 84% of L_0 before any mu^2 ln mu or mu^3 term.
   - Adding c4, c5 of order 1 gives L_j from -6.2e-4 to +1.25e-3 on W3 for curves with no log, and |L_j| >= L_0 on 333 of 441 grid curves in [-2, 2]^2.
   - False QR: 68 of 324 clean curves with no log (c4, c5 up to +-4) have QG2 failing, |L_j| >= L_0 and a monotone sequence. Example: c4 = c5 = -2 gives d = -1.03e-3, L = +2.1e-3.
   - The L_j contamination falls about 4x per window step on the c4 = c5 = 0 curve (6.5e-3, 1.6e-3, 4.1e-4 on W1, W2, W3). On other curves it does not (c4 = c5 = 1: 1.2e-2, 4.8e-4, -4.4e-4). So no fixed L_0 works.
   - A one-shot five-parameter least squares on all six points does not rescue it: it is exact on the c4 = c5 = 0 curve but off by -2e-3 to +2e-3 with c4, c5 of +-1.
   - Replace with a rule that is calibrated, not assumed: "QR requires L_j(W3) and L_j(W2) to have the same sign, |L_j(W3)| >= L_0 + |L_j(W2) - L_j(W3)|, and QG2 to fail." Better, run a clean-curve control through the instrument before the freeze. Fit {1, ln, mu, mu ln, mu^2} to the stored LORENTZ-1P four-regulator data, extend with the fitted polynomial to six regulators, and stake the spurious L_j it gives.

4. BLOCKING. The "monotonic" condition does not discriminate.
   - Sentence (section 4): "x_j(W1), x_j(W2), x_j(W3) are monotonic".
   - The clean polynomial gives monotone x too: -9.2e-4, -2.0e-4, -4.7e-5 (successive ratio about 0.2 to 0.3).
   - It is not necessary either: a true log of 3 L_0 with c4 = c5 = +1 gives non-monotone x (QG2 passes there).
   - Replace with a direction test that does something, for example "the sign of x(W3) - x(W2) equals the sign of -L_j, and |x(W2) - x(W1)| >= |x(W3) - x(W2)|". Or drop the condition and rely on item 3's persistence test.

5. MINOR. QP3 is classified QR.
   - Sentence (section 3): "1e-5 / mu added ... Convicts QG2."
   - It does convict QG2 (d = 2.1e-3, which is 2.1x the bar). But the same curve gives L_j = -2.2e-3, which is >= L_0 in magnitude, with a monotone sequence. The section 4 ordering returns QR, "the shift runs", for a 1/mu term.
   - QR does not separate ln mu from 1/mu. The 1/mu coefficient at which QG2 fails is 4.8e-6 (the QG2 bar).
   - State "QP3 convicts QG2 and must not be QR", and add a 1/mu check to the QR conditions, for example a fit with 1/mu in place of mu ln mu that must not do better. At minimum, rename QR to "no regulator-free reading, L_j reported".

6. BLOCKING. QG4's extension does not test what it says.
   - Sentence (section 2): "is at most its size at mu = 0.025. The factor 1 - z falls by 4.0 between them; a 1/mu term holds the size level."
   - The size ratio is 0.2523 * (a + c/0.00625)/(a + c/0.025). A pure log (b = 0.06) gives 0.27. A 1/mu term of c/a = 0.1, 0.5, 1, 2 gives 0.86, 0.97, 0.99, 1.00.
   - So the bar of 1.0 fails only when 1/mu dominates (c/a > 2). A 1/mu term of size c/a = 0.5 passes. The 1/mu term the gate was built to catch sits between 0.27 and 1.0 and is never convicted.
   - Replace with: "ratio at most 0.35 (the 1 - z ratio 0.252, times the log growth 1.07 from the line above, times a margin 1.3)". A c/a above about 0.01 then fails. Also state it for arm C: PG3 as carried was measured on arm P only.

7. MINOR. Two tolerances in QG1 are not enough for the new regulators.
   - Sentence (section 2): "Every piece agrees between 3e-6 and 1e-6 to 3e-6".
   - The LORENTZ-1P miss needed three tolerances to see: 1e-5 to 3e-6 moved 2.03e-4, and 3e-6 to 1e-6 moved nothing. Two tolerances that both miss a feature agree.
   - For mu = 0.0125 and 0.00625 there is no prior reference at all. The results file itself lists "every piece at three tolerances" as owed.
   - Add 3e-7 on the W3 pieces, or on the six pieces at the two new regulators at least. Then QG1 compares 1e-6 against 3e-7 too.

8. MINOR. Noise sensitivity: the QG1 bar is adequate.
   - Worst-case sums of the exact-solve rows: x(W3) is 15 * eps. That is 4.5e-5 at 3e-6 and 1.5e-6 at 1e-7, well under the 1e-3 window bar.
   - L_j(W3) is 26 * eps. That is 7.8e-5 worst (1e-6 gives 2.6e-5) and about 2.6e-5 rms at 3e-6, 16% of L_0.
   - The window difference x(W3) - x(W2) is dominated by the curve shape, not by piece noise, so N = 3 * diff is honest for a clean polynomial tail: the error to c0 is 0.14 to 0.38 of the difference, so 3x covers it with roughly 10x.
   - It is not honest if the curve carries a log (item 2, error about 10x the difference). Say so in section 1.

9. MINOR. Outcome logic: no gap per arm, but combinations are open.
   - Per arm the list is complete given the definitions. When QG2 holds on all axes it falls to Q4, Q3 or Q5 on D. When it fails on only some axes, QR needs every failing axis to qualify, otherwise Q1b.
   - Open case: arm P is QR and arm C is Q3 (or the reverse). QC and QS are not defined ("where both arms read a number"), but section 0's question is exactly this. Add "otherwise the two outcomes are reported side by side and the cut matters by construction".
   - Q3 and Q5 compare D_C against the banked 0.0775832, whose known error is -1.08e-3 (1P results: refit 0.0764988). With N up to 3e-3 the "stands" verdict is not informative. Compare against the refit as well.

10. MINOR. Dropping PG5 is justified, with one qualification.
    - The stake's reason is correct for the piece it names: B_0 at mu = 0.025 capped 2.4e6 boxes and agreed with its 1e-5 value to 5.2e-10. The cap count is not an error measure.
    - But it is a warning when the capped piece has no second value. At 3e-6 against 1e-6 the pair is the only check, and item 7 says that pair can both miss. Keep "report capped counts" and add: "a piece with more than 10^4 capped boxes is also run at 3e-7."

11. MINOR. Misstated numbers.
    - Section 1: "That is 96 pieces at 1e-6 and 96 at 3e-6". Two arms, six regulators, four pieces (A, B_0, B_1, B_2) is 48 each, not 96. It is 24 per arm.
    - "the 16 arm-P pieces at 3e-6 on the four larger regulators are LORENTZ-1P's stored ones": correct (4 x 4).
    - Arm C pieces at 3e-6 for the four larger regulators are not stored either (only A(0.025) is, 0.17846153937), so arm C needs all of its pieces new at 3e-6. State it.
    - Section 0 numbers (1.5e-3, 2.03e-4, 0.0775832) and the 2e-10 agreement figure match the parent. QG3's "PG1 5.0e-14" was measured against pieces that include the 1e-5 A(0.025); say so.

Would I freeze it as is: no. Items 1 to 4 and 6 are blocking. The draft's own plant QP2 returns Q1 on a clean curve, a true log of up to 3 L_0 slips through to Q3 or Q4 with D wrong by up to 1e-2, the L_0 threshold sits below the spurious L_j that no-log curves produce, QR can fire on a clean curve, and the QG4 extension convicts neither a 1/mu term nor anything below c/a = 2. Fix the log detector first. Calibrate its threshold from the clean-fit curve and require L_j to persist from W2 to W3 before QR. Then redefine QG2 or L_0 consistently. Then rerun this review's synthetic checks on the new text. The rest is wording and bookkeeping.