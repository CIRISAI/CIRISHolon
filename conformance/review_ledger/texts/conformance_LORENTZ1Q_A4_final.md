<!-- Banked 2026-12-09 by the review ledger (area UNIFY_PAPERS). Provenance: session transcript of the reviewer agent (the review was not committed). Text unchanged below this line. -->
=== 2026-12-03T18:51:53.554Z
**Round 2 verdict: proceed after N1, which is two sentences.** The report is at `/tmp/claude-1000/-home-emoore-CIRISHolon/4066a70d-c28a-428f-932b-46e9476d96db/scratchpad/review1q/REPORT6.md`. I read the revised text and ran nothing.

**(1) Round-1 findings**
- B1 (tolerance test): closed in form by T and A at S2, but weak in substance (M1 below).
- B2 (resolved rule): closed. The contraction test, the lane's I_1 and I_2 gate at each staked m, and the D-2 depth are all in.
- B3 (QG0b read at S2): closed. QG0b is read at S1, and f_1, f_2 are tested at 3e-6 * 0.8 mu_k.
- B4 (QP5 undefined): defined now, but it may still not convict (N1).
- M1 to M5 of round 1 are taken up.
- The new evidence also settles my Q5. f_1 and f_2 finish at the same absolute tolerances, and the capped boxes sit at (pi,pi,pi). That is a good diagnosis.

**(2) New blocking defect, N1**
- **QG1c has no route.** Section 4's Q1 list and A4 do not name it. If V and G differ by more than 1e-6 while S1 and G agree, the arm's outcome is undefined. Add: "A failure of QG1c is Q1 for that arm, not rerun at mind = 3." Also state that the reading is the S1 integrand as `SPEC_L1.md` computes it, with V as its control.
- **QP5 may not convict.** It picks the depth whose value differs from the resolved value by more than 1e-6. S1 can sit up to 1e-6 from the resolved value, so the plant can land within 1e-6 of S1. Replace "the resolved value" with "S1's piece".

**Minors, the ones worth acting on**
- **M1.** T at tolerance 1e-6 probably will not finish at k = 8 and 9, where the tolerance test matters most. The cheap repair is to run the adaptive S2 with the product-form phase. The diagnosis predicts it finishes in seconds, which would restore the frozen S2's role on the clean integrand. If it does not finish, the diagnosis is incomplete.
- **M2.** "moves by 8.1e-11" has no unit. If it is the integral, the piece moves about 2.6e-7 at k = 9, which exceeds G's resolution threshold. G could then fail to resolve from noise alone and give a spurious Q1. State the unit.
- **M4.** The lane's point gate misses the quantised region near (pi,pi,pi). Add eight points at radius 0.01 to 0.08 there.
- Other minors:
  - **M3:** the "both differences at most 6.25e-8" clause leaves the contraction ratio unconstrained.
  - **M5:** Q1's list should name QG1b and QG1c and T.
  - **M6:** A4's rerun should name which gates are made again.
  - **M7:** state that the exact values for the QG0b bar are computed to 1e-11 or better.

**(3) One outcome per arm.** It holds once N1 is fixed. I found no new loosening: every term added to N only raises the maximum, and the added gates only add ways to fail.

=== 2026-12-03T18:55:13.840Z
Verdict: proceed, with no blocking item. The report is at `/tmp/claude-1000/-home-emoore-CIRISHolon/4066a70d-c28a-428f-932b-46e9476d96db/scratchpad/review1q/REPORT7.md`. I read the revised text and ran nothing.

N1 is closed:
- A QG1c failure is Q1 and is not rerun.
- QG1b and QG1c are in the Q1 list.
- QP5 is now against S1's piece, with a not-constructible clause.
- The reading is S1's integrand, with S2p, G and V as controls.

Section 4 still gives one outcome per arm. Nothing loosens, because the settings term of N is the maximum of the three controls, and S2p is a stricter tolerance test than T and R were. The 6.25e-8 clause checks out arithmetically (6.25e-8 * 0.8 / 0.2 = 2.5e-7).

Two points that need no action before proceeding:
- If S2p runs past 30 minutes at k = 8 or 9, that arm is Q1 (QG1 fails) and A4 does not apply to it. The amendment says so, and it would mean the noise diagnosis was incomplete.
- Report the k = 9 S2p-versus-S1 and V-versus-S1 differences next to the 1e-10 measured at mu = 0.0022. They show whether the noise scales as claimed.

