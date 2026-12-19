<!-- Banked 2026-12-09 by the review ledger (area UNIFY_PAPERS). Provenance: session transcript of the reviewer agent (the review was not committed). Text unchanged below this line. -->
<!-- 2026-12-03T18:55:09.537Z /tmp/claude-1000/-home-emoore-CIRISHolon/4066a70d-c28a-428f-932b-46e9476d96db/scratchpad/review1q/REPORT7.md -->
# Round 3: Amendment 4, second revision (commit ba519bfa)

N1 is closed:
- QG1c failure is Q1 and is not rerun; QG1b and QG1c are in section 4's Q1 sentence.
- QP5 is now against S1's piece, with a not-constructible clause.
- The reading is stated to be S1's integrand, with S2p, G and V as controls.

No blocking item.
- Outcomes: Q1 now has an exhaustive list. A4 fires only when QG1b fails with the grid resolved and QG0, QG0b and QG1 pass. QG1b failing with an unresolved grid and QG1c failing both go to Q1 directly, so the routes do not overlap. One outcome per arm holds.
- Loosening: none. The settings term of N is the maximum of three controls, S2p being a stricter test than T and R were. S2p also tests S1's phase arithmetic, tolerance and rmin together.
- The 6.25e-8 clause checks out: 6.25e-8 * 0.8 / 0.2 = 2.5e-7.

Minor, no action needed to proceed:
- The one failure mode left is S2p exceeding 30 minutes at k = 8 or 9. That is a Q1 (QG1 fails) and A4 does not apply to it. It is stated and honest, but the arm is then unread. If it happens, the diagnosis was incomplete.
- Report S1's k = 9 S2p-versus-S1 and V-versus-S1 differences next to the 1e-10 measured at mu = 0.0022. They show whether the noise scaling is as claimed.

Verdict: proceed.