<!-- Banked 2026-12-09 by the review ledger (area UNIFY_PAPERS). Provenance: session transcript of the reviewer agent (the review was not committed). Text unchanged below this line. -->
<!-- 2026-12-03T18:51:45.816Z /tmp/claude-1000/-home-emoore-CIRISHolon/4066a70d-c28a-428f-932b-46e9476d96db/scratchpad/review1q/REPORT6.md -->
# Round 2: Amendment 4 as revised (commit 58c648aa)

## (1) Round-1 blocking findings
- B1 (tolerance test): closed in form. T and A at S2 are added. It is weak in substance, see M1.
- B2 (resolved rule): closed. The contraction test is in, the lane is tested on I_1 and I_2 at each staked m to 1e-6*0.8 mu_k, and the D-2 depth is run.
- B3 (QG0b read at S2): closed. QG0b is read at S1, and f_1 and f_2 are tested at 3e-6*0.8 mu_k.
- B4 (QP5): defined now, but see N1.
- M1-M5: taken up. The one S2 piece (1.11e-10) is quoted, R is called redundant, and the mind = 3 non-finish rule is added.
- Q5 is answered by the new evidence: f_1 and f_2 finish at the same absolute tolerances, the capped boxes sit at (pi,pi,pi), and the product-form phase removes the noise. This is a good diagnosis.

## (2) New defects

**N1 (blocking). QG1c has no route, and QP5 may not convict.**
- At fault (route): "QG1c: every piece of V agrees with G at the same depth to `1e-6`." Section 4's Q1 list names QG0, QG0b, QG1, QG3, QG4, and Amendment 2 adds QG1b. QG1c is in neither, and A4 covers only a QG1b failure. If V and G differ by more than 1e-6 while S1 and G agree, the arm's outcome is undefined.
- Replacement (route): add "A failure of QG1c is Q1 for that arm. It is not rerun at mind = 3, since the cause is the arithmetic, not the floor. The reading is the S1 integrand as `SPEC_L1.md` computes it, and V is its control."
- Also add "|x_j(S1) - x_j(V)| over the window is a gate-level quantity: every V piece agrees with S1 to 2e-6." This is implied by QG1b with QG1c, but say so. Also say that the arm's N sum uses V's pieces only after QG1c passes.
- At fault (QP5): "the deepest depth below its resolved depth whose value differs from the resolved value by more than `1e-6`. It must convict QG1b."
- Why: the plant differs from the resolved value, not from S1. S1 can sit up to 1e-6 from the resolved value, so the plant can be within 1e-6 of S1 and fail to convict.
- Replacement: "... whose value differs from S1's piece by more than 1e-6." Also say that a plant at an unresolved depth convicts under QG1b's own "resolved" clause as well, and report which clause convicted.

## Minors
- M1. T (1e-6) finishes off-stake at mu = 0.0022 but the revision itself says the floor rises as 1/mu. Expect T not to finish at k = 8 and 9, which is where the tolerance test is most needed. The cheap repair is now available: the noise is the cause, so run the adaptive S2 (3e-7, rmin 1e-10 mu) with the product-form phase at k = 5..9 and compare it to S1 and V. The diagnosis predicts it finishes in seconds. If it does, that recovers the frozen S2's role on the clean integrand. If it does not, the diagnosis is incomplete, which is worth knowing. The off-stake run at mu = 0.0022 would show this before the staked ones. If it is not run, the "What is lost" paragraph should say that S1's tolerance at k = 8 and 9 rests on G and V alone, which it nearly does.
- M2. "the uniform grid's `B_0` moves by `8.1e-11`" has no unit. If this is the piece, the noise is about 1e-10 and below G's 6.25e-8 floor. If it is the integral, the piece moves by 8.1e-11/(0.8 mu), which is 4.6e-8 at mu = 0.0022 and about 2.6e-7 at k = 9. That exceeds G's resolution threshold, so G could fail to resolve at k = 9 because of noise, and the arm would be Q1 spuriously. State the unit. Also say that V's difference at each staked k is reported.
- M3. The "or when both differences are at most 6.25e-8" clause leaves r unconstrained. With r up to 0.95 the error is at most 1.2e-6. Harmless, but replace "6.25e-8" by "5e-8" (error under 1e-6 at r <= 0.95) or accept as is.
- M4. The lane's point gate (256 uniform points) does not probe the quantised region near (pi,pi,pi). Add eight points at radius 0.01 to 0.08 around that corner, agreeing between lane and referee to 1e-6 relative. GPU fused arithmetic can flip a quantisation level there.
- M5. Section 4's Q1 list still needs "QG1b, QG1c" written out and "T" in the QG1 line, so nothing is left to Amendment 2's cross-reference.
- M6. A4's rerun at mind = 3 should name which of T, V, QG1c are made again. Say "all gates of A8".
- M7. In QG0b at 3e-6 * 0.8 mu_k, say the exact values are computed to 1e-11 or better, since the bar is 3e-10 at k = 9.

## (3) One outcome per arm
It holds once N1 is fixed. Loosenings: none new. Every term added to N (T, V, G, R) only raises the maximum, and the added gates (QG1c, the lane's depth gate) only add ways to fail.

## Verdict
Proceed after N1 (two sentences). M1 is strongly recommended and cheap, and the others can ride along.