<!-- Banked 2026-12-09 by the review ledger (area UNIFY_PAPERS). Provenance: session transcript of the reviewer agent (the review was not committed). Text unchanged below this line. -->
<!-- 2026-12-03T15:04:19.300Z /tmp/claude-1000/-home-emoore-CIRISHolon/4066a70d-c28a-428f-932b-46e9476d96db/scratchpad/review1q/REPORT3.md -->
# LORENTZ-1Q draft 3 (fe38b8cc, tool f913e0f4): third review

Scripts: s3.py, g.py (and q2.py) in this directory. I also ran the binary on synthetic input: `syn`, `syn log:+-5e-4`, `syn pow:1e-6`, a sqrt(mu) curve on stdin, and `alt:`.

## A. Round-two findings

- B1 tolerance on the piece. CLOSED. `tol |z-1|` for A and `tol v_j` for B_j are the right scalings (B error is at most `(e_sp + e_sm) * 0.5/v_j`, so each integral at `tol v_j` bounds B by `tol`).
- B2 an exact test at every regulator. CLOSED in form (QG0b); three small points in finding 4.
- B3 resolution wording. REOPENED as finding 1: the counts no longer match the rule.
- B4 N floored at L_res. CLOSED. The log term is `2.840e-3` on the control (tool). Worst `|x(Wb) - c0| / N` over every non-QR case of my grid: 0.76 (|c| <= 5, true log 3e-4 and 5e-4), 0.85 (|c| <= 20, 3e-4), 1.26 (|c| <= 20, 5e-4; 108 cells undetected). Undetected cells at 1.26 are above the stake's own `1e-3` resolution for `|c| <= 20`, so no contradiction.
- B5 and B6 the ratio R replacing the label, and the decaying branch. CLOSED in form; see findings 2 and 3.
- B7 per-axis QS, oscillation, whole N from the tool. CLOSED. `alt:` prints `settings_term` and `N`; checked.
- B8 arm C rerun rule. CLOSED.

## B. Findings

1. BLOCKING. The resolution paragraph reports "runs" counts of a rule that is not the staked one.
   - Sentence (section 1, Resolution): "the rule below returns 'runs' ... on all 486 at 3e-4 for |c_4|, |c_5| <= 5, and on all 486 at 1e-3 for <= 20 (216 of 486 at 3e-4)."
   - Those counts are for the first two QR conditions only (one sign, `|L(Wb)| >= 1e-4 + |L(Wa) - L(Wb)|`). With the third condition `R >= 0.85` added, my grid gives: |c| <= 5, true log 3e-4: QR 324, decaying 162; 1e-3: QR 486. |c| <= 20, true log 1e-3: QR 324, decaying 162; 3e-4: QR 108, decaying 108, undetected 270. The 216 of the draft is QR + decaying.
   - Consequence: a true logarithm at the stated resolution is read as a number on a third of the curves (R from 0.58 to 0.85 occurs for true logs: |c| <= 5, L = 3e-4 gives R in 0.73..2.17; |c| <= 20, L = 1e-3 gives 0.70..2.97). N covers the bias on them (worst 0.76 N) but the sentence "returns runs" is false and the reader would expect QR.
   - Replace with: "the first two conditions flag all 486 at 3e-4 (|c_4|, |c_5| <= 5) and all 486 at 1e-3 (<= 20); of the flagged, 324 of 486 have R >= 0.85 and are QR and 162 of 486 have R < 0.85 and are read as numbers, with N at least `1.3` times the bias on every one (worst 0.76 N). No no-log curve is flagged." And in Outcomes: "A logarithm whose R falls below 0.85 is read as a number; N carries it."

2. MINOR. Keep 0.85; do not lower it.
   - Sentence: "`R_j >= 0.85`".
   - Lowering the band makes the decaying branch useless: with true `0.3 sqrt(mu)` (|c| <= 5, tends to a number) QR fires on 0 of 150 at 0.85, 90 of 150 at 0.7 and 150 of 150 at 0.5; with `0.03 mu^(1/4)` on 60 of 150, 150 and 150. A threshold of 0.7 would catch every log at the two benchmark points (486 of 486 at both) at the price of calling `sqrt(mu)` a running. Recommend 0.85 with finding 1's honesty, or if the stake prefers to catch the log, 0.7 and say that a decaying `a sqrt(mu)` above `a = 0.1` will be called running.
   - The decaying case is expensive: for `0.3 sqrt(mu)` the tool gives `x(Wb) = 0.081754`, bias `1.75e-3`, `N = 1.37e-2` (17% of D = 0.08), all but 0.1% of it the `|K L(Wb)|` term. State this.

3. MINOR. The R bands do not hold at the resolution.
   - Sentence (section 1, The ratio): "The labels hold for |c_4|, |c_5| <= 5."
   - At |c| <= 5: a true log of 1e-3 gives R in 0.89..1.16 and `1e-6/mu` gives 1.86..2.17 (separate); at 3e-4, R of a true log spans 0.73..2.17, so a log can be labelled power or decaying. R is contaminated by `c4 mu^2 ln mu` in `L(Wa)` when `L` is near the bar.
   - Replace with: "The bands separate a logarithm from `1/mu` where `|L_j(Wb)| >= 1e-3` and `|c_4|, |c_5| <= 5`; below that R is reported and does not decide a kind." The QP2 and QP3 plants (R 0.9906, 2.0054) are on the clean curve and stay as stated.

4. MINOR. QG0b.
   - "Exact: I_1 = int_0^inf ..., I_2 = (2/sqrt(pi)) int ...": I checked both against a 240^3 midpoint sum at m = 0.2 and 0.1 (agreement 1e-16 and 1e-10 relative) and the slope of I_2 per e-fold against `4/pi^2 = 0.40528`: 0.4314, 0.4142, 0.4081, ... 0.405286 at k = 9. So the formulas and the growth are right, but they are means over the zone (the integral divided by `(2 pi)^3`). Say "means over `[-pi, pi)^3`" or the gate compares different numbers.
   - "With the forty within 1e-6 the slope is right to 2.6e-5": the 2.6e-5 is the worst-case row-sum bound for noise, and it is the slope of I_2, which is 32 times A's coefficient (0.405 against `1/(8 pi^2) = 0.0127`). A systematic per-slab bias bounded by `1e-6` at k = 9 is `1e-6/7.8 = 1.3e-7` per e-fold. Replace with: "the slope of I_2 is right to 2.6e-5 in the worst case and 1.3e-7 for an error proportional to the number of slabs."
   - QP4 ("1e-5 times ln(1/m)") is ten times the bar at every m, so it convicts a gross error only. Replace with: "QP4: `2e-7 ln(1/m)` added to I_2 (1.6e-6 at k = 9, 3.2e-7 at k = 0). Convicts QG0b at k >= 6; a bias of `1e-7 ln(1/m)` must not." That tests the gate's sensitivity to the slab error it is there for.
   - S1's nominal tolerance is `3e-6` and the gate asks `1e-6` at S1 for QG0b and QG1. The code's error estimator is conservative so this is likely met; say that a failure at S1 alone is not a fault of the integrator unless S2 also fails (QG0b is then read at S2).

5. MINOR. Outcome list: exactly one per arm and per pair.
   - Checked: the first two QR conditions with `R < 0.85` or a sign change go to the number branch on that axis; an arm with at least one QR axis is QR (axes listed); otherwise Q1b if any axis has `|x(Wb) - x(Wa)| > 1e-3`, else Q4, Q3 or Q5 on D with `N` the largest `N_x` (decaying and sign-changing axes included, their `|K L(Wb)|` in N). `R` is defined whenever the first two conditions hold (`|L(Wb)| >= 1e-4` means `L(Wa) != 0`). No gap, no double outcome; `D` is undefined only in QR and Q1b, where it is not used.
   - Tool and stake agree: the tool prints `decaying` for a flagged axis with R < 0.85 and gives the number; for a clean curve the printed `ratio=0.25` is of two noise-level L (neither flagged) and should not be read; print `ratio=n/a` when the flag is off.
   - Add one clause to QC/QS: "an arm that is QR on some axes and a number on others is QR (the numbers are reported); in a cross-arm comparison with an arm whose axis was read as decaying, the comparison on that axis is of `x_j`".

## C. The numbered questions

(1) Closed as written: B1, B4, B7, B8; B2 and B5/B6 closed in form with findings 3 and 4; B3 reopened (finding 1).
(2) Exactly one per arm, with the decaying branch: yes (finding 5).
(3) True logs escaping as decaying: |c| <= 5, 3e-4: 162 of 486 (R 0.73 to 0.85 and below); |c| <= 20, 1e-3: 162 of 486. A threshold of 0.7 catches all of them at those points and calls `0.3 sqrt(mu)` running on 90 of 150; I recommend 0.85 with the wording of finding 1.
(4) QG0b: formulas right, slope right, wording of the slope and QP4 weak (finding 4).
(5) Tool: ran as the stake says (QP2 0.9906 and 1.0096, QP3 power 2.0054, control log term 2.84e-3).

## D. Freeze

Not as is: one blocking finding (the resolution paragraph's counts do not describe the staked rule). With finding 1 replaced and findings 3 and 4 applied, I would freeze it.