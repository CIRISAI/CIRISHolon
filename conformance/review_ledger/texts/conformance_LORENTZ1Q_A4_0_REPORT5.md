<!-- Banked 2026-12-09 by the review ledger (area UNIFY_PAPERS). Provenance: session transcript of the reviewer agent (the review was not committed). Text unchanged below this line. -->
<!-- 2026-12-03T18:36:29.779Z /tmp/claude-1000/-home-emoore-CIRISHolon/4066a70d-c28a-428f-932b-46e9476d96db/scratchpad/review1q/REPORT5.md -->
# Review of LORENTZ-1Q Amendment 4

## Answers to the five questions

**1. Loosenings (each is real; none moves an outcome by itself).**
- QG1 no longer tests S1's tolerance. Frozen QG1 compared S1 with S2 (a 10x tighter tolerance). New QG1 compares S1 with R, which has the same tolerance and differs only in rmin. The amendment's own numbers show rmin is irrelevant: the dropped volume is about (rmin/mu)^3 ~ 1e-24, and R differs from S1 by 7e-11, which is adaptive noise. So QG1 is now close to an identity and cannot fail for a tolerance error. Size: S1 errors up to 1e-6 per piece (1.5e-5 in x, 2.6e-5 in L) were gated before. Now only QG1b (the grid) covers them.
- The settings term of N becomes max(|S1-R|, |S1-G|). R adds nothing, so the term is |S1-G|. It can be smaller than |S1-S2| would have been only if S1 and G share an error, which is exactly the shared tiling, map and rule. Size: at most 3 x 1.5e-5 = 4.5e-5 in x, against a log term of 2.8e-3 or more (under 2%). N is not sensitive to it. The gates are.
- QG0b "stands at S2" while the reading is at S1. See B3.
- A at S2 is dropped everywhere, although A at S2 exists at k=9 on arm C and A is the half of delta that S2 could still test.
- Tightenings, for balance: "resolved" is now required at every k = 5..9, and unresolved at D=5 gives Q1.
- Reach on the prediction: QR needs |L| >= 1e-4 + |L(Wa)-L(Wb)|. A piece error of 1e-6 moves L by at most 2.6e-5. So the amendment cannot flip a QR call unless the piece errors are about 4x the gate.

**2. What S2 tested that neither R nor G tests.**
- The S1 tolerance error, as an adaptive-versus-limit difference, is fully tested by G, but only if G is truly converged to the rule's limit. That is the Q3 problem.
- Cheap further check, and the only one that tests B_j's tolerance dependence on the pieces actually used: a third adaptive setting T at tolerance 1e-6 on the piece, rmin 1e-8 mu, mind=1, at k=6..9 on both arms. The amendment's own off-stake series shows 1e-6 finishes (1.73M boxes against 1.27M) and 4e-7 finishes too (2.53M). Only 3e-7 failed. Also keep S2 for A wherever it finishes. A is not amplified by 1/mu, and the k=9 arm C value already exists.
- Not closed by any setting: a feature narrower than the grid cells away from the eight points, and a rule-order error. Amendment 2's reach paragraph already says so.

**3. "Resolved at D" is not a sound convergence statement as written.**
- Two successive depths agreeing to 2.5e-7 bounds the error only through the contraction ratio r = |v(D)-v(D-1)| / |v(D-1)-v(D-2)|. The error at D is about diff * r/(1-r). It is below 1e-6 only if r <= 0.8, and it is the gate value at r = 0.8.
- Slow, nearly algebraic convergence with r near 0.9 gives both depths wrong by 2.5e-6 or more while agreeing to 2.5e-7. Aliasing of a narrow feature at both depths does the same.
- This cannot be excluded by argument. The ln s axis spans about 27 e-folds (k=9) in 2^D cells, a peak is about 1 e-fold wide, and D=3 gives cells of 3.3 e-folds.
- For B_j the piece-level criterion already carries the 1/(0.8 mu) factor (3200 at k=9), so the amplification is counted. But the lane has been checked against exact integrals only at m = 0.2 and 0.05, D=3. It has never been checked at a staked regulator, where the amplification is largest.

**4. Definedness.** Four defects, B3, B4 and the two minors M3 and M4. Otherwise one outcome per arm still holds. The Q1 for "grid not resolved" precedes the A4 fallback, because A4 requires the grid to be resolved, so the two do not overlap.

**5. The stated reason is plausible but not separated from the alternatives.** The numbers show a smooth box-count curve (1.27 to 2.53M boxes for tolerances 3e-6 to 4e-7, values moving 7.5e-11), then no finish at 3e-7. They do not separate three explanations:
- (a) a rounding floor in the acceptance test;
- (b) the depth cap, with a genuinely harder integrand;
- (c) a bug in the acceptance path at tiny absolute tolerance.

The run times of the finished 4e-7 run are not quoted, so "not finished in 15 minutes" may be slowness, not a blow-up.

One measurement that separates them: run `f_1` (known exact, no cancellation) at m = 0.0022 with the integral tolerance set to the same absolute values B_0 had (3e-6*v = 5e-9 on the integral, then 4e-7*v, 3e-7*v = 5.3e-10), mind=1, rmin 1e-8 m.
- If f_1 also leaves its box-count curve at about 5e-10 absolute, this is the acceptance test's rounding floor (a), and not specific to B_j.
- If f_1 finishes far below that, the cause is B_j's integrand or its code path (b or c).
- Also report the depth histogram of the capped boxes: rounding noise puts them at s ~ mu, a harder integrand elsewhere.

## BLOCKING

**B1. QG1 no longer tests the tolerance.**
- At fault: "QG1 is: every piece at `k = 5 .. 9` agrees between S1 and R to `1e-6`."
- Replace with: "QG1 is: every piece at k = 5..9 agrees between S1 and R to 1e-6, and every piece of both arms at k = 6..9 agrees between S1 and T to 1e-6, where T is tolerance 1e-6 on the piece, rmin 1e-8 mu, mind = 1. The piece A, wherever S2 finishes, agrees between S1 and S2 to 1e-6. The term in N_x is max(|x(S1)-x(R)|, |x(S1)-x(T)|, |x(S1)-x(G)|). If T does not finish at some k, that is reported with its box count and the tolerance test at that k rests on G alone."
- Reason: the cheapest remaining independent test of S1's tolerance, using only settings that the amendment's own measurements show to finish.

**B2. The "resolved" rule bounds nothing.**
- At fault: "resolved at `D` when `D - 1` and `D` differ by at most `2.5e-7` on the piece" (A6, and the same sentence in Amendment 2).
- Replace with: "resolved at D when |v(D)-v(D-1)| <= 2.5e-7 and |v(D)-v(D-1)| <= 0.5 |v(D-1)-v(D-2)|, or when both differences are <= 2.5e-7/4. The depth D-2 is run where it is not already."
- This gives an error estimate of at most 2.5e-7, since r <= 0.5 implies diff * r/(1-r) <= diff.
- Add to the lane's own gates: "its I_1 and I_2 at each staked m (k = 5..9) at the depths the run uses agree with the exact values to 1e-6 * 0.8 m." That is the B_j-scaled bar, and the lane has so far been checked only at m = 0.2 and 0.05.

**B3. QG0b is read at S2, but the reading is at S1, and the test functions are not at the B_j tolerance.**
- At fault: "QG0b at S2 stands as made (forty of forty within `1e-6`, the test functions' tolerance is not divided by `v_j`)." Together with the frozen sentence "Where a value fails at S1 and passes at S2, the gate is read at S2".
- Why: this certifies a setting the run no longer uses, and it lets an S1 failure be waived by an S2 pass. The parenthesis itself concedes that QG0b does not test the regime where B_j sits (integral tolerance 3e-6 * 0.8 mu, about 1e-9 at k=9, where the capped boxes rise).
- Replace with: "QG0b is read at S1 and at R. A failure at S1 is a failure of the gate. S2 values are reported only. In addition f_1 and f_2 are integrated at each k = 5..9 at integral tolerance 3e-6 * 0.8 mu (S1's effective tolerance on B_j), and every value is within 1e-6 * 0.8 mu of the exact one."

**B4. QP5 is undefined or cannot convict.**
- At fault: "`B_0` of arm C at `k = 9` taken from the lane one level coarser than its resolved depth ... Where the piece is resolved at `D = 3` the plant is the lane at `D = 1`, and it must convict."
- Why: "one level coarser" is D-1, which by definition differs from the resolved value by at most 2.5e-7, under the 1e-6 gate, so it cannot convict. The next sentence uses D-2. At resolved depth 4 or 5 the plant is not defined.
- Replace with: "the plant is the lane at the deepest depth D' < D whose value differs from the resolved value by more than 1e-6; it must convict. If no such D' exists, the plant is reported as not constructible and the piece's convergence is stated."

## Minor

- M1. Section 1 "Settings", "The reading and its floor" and QG1/QG0 text still name S2 as the reading. Amendment 4 should say these sentences are replaced, and that S2 survives only in QG0 (k <= 3, where it finishes) and as a reported item in QG0b.
- M2. "No adaptive run tighter than S1 exists at these regulators" is false as a general statement: 4e-7 finished off-stake at mu = 0.0022. It is true for 3e-7. Also state the 4e-7 run's wall time.
- M3. A4 of Amendment 2 reruns "at S1 and R" at mind = 3. Say that a run which does not finish within its budget counts as failing the gate (Q1), so that arm is not left undefined. R at mind = 3 with rmin 1e-10 mu has never been shown to finish.
- M4. The one S2 piece seen (A of arm C at k = 9) and its S1-S2 difference should be quoted in the amendment. It is data in hand, and it is the only direct evidence of S1's tolerance error on a real piece.
- M5. R's rmin 1e-10 mu is expected to be redundant (dropped volume about 1e-24). Say so, so that R is not later cited as an independent check.
- M6. The amendment says "a first look at S1 agrees with the prediction" and also that it changes no bar. Both are true. Add that the reading value, S1, is the one already seen. Choosing S1 does not itself favour the prediction, but the reader should be told that the reading's value is the seen one.
- M7. The "capped boxes rise as the floor approaches S1's tolerance" statement admits that capped boxes are accepted at the cap with uncontrolled error (1056 at k=9, arm P B_0). Report their summed error estimate and their depth histogram per piece. This is the same data that answers Q5.

## Verdict

Not yet. Proceed after B1 to B4 are amended (all four are cheap, and none needs a new tool). B1 and B2 close the reading's real gap, which is that after Amendment 4 S1's accuracy rests on one grid whose convergence is declared by a two-point test.