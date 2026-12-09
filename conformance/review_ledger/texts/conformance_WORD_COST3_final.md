<!-- Banked 2026-12-09 by the review ledger (area UNIFY_PAPERS). Provenance: session transcript of the reviewer agent (the review was not committed). Text unchanged below this line. -->
=== 2026-12-07T23:48:42.970Z
**Adversarial review of WORD-COST-3 (re-read after the G11/AXIS32 update)**

Every number below was computed off the staked point, at δ = h = 0.03 and a = 0.015. My script is `/tmp/claude-1000/-home-emoore-CIRISHolon/4066a70d-c28a-428f-932b-46e9476d96db/scratchpad/word_cost/review3/r3.mjs`.

**Checks that hold**
- **Item 1:** Corner shares from `SUBS`: O₁ = {1/2, 1/2, 0} at place 5 and {1/2, 1, 1/2} at 10; O₂ = {1/2, 1/4, 1/4} and {3/4, 1/2, 3/4}. The orbit means are exactly 1/3 and 2/3, which gives G_p = 1, G_n = 2/3, G₁₆ = 16/3 and 29/6 at x = 1/2. σ's orbits are {1,2,4} and {3,5,6}. Plant (i) reads 1/4.
- **Item 5:** The COMPARE bodies are byte-identical in all three stakes (diff clean). Only the misfits lines differ, as each stake's should.

**Must-fix**
1. **G6 compares a sum to a mean.** `wc_rho_set` is a sum (SPEC line 170), so G6 is red by a factor of 3 on any correct instrument.
   - Sentence: "equals the mean of the members' `D_c(p)`"
   - Replace with: "equals the sum of the members' `D_c(p)`".
2. **G11 failing has no branch.** C0 reads "As A0, or G10 red", but plant (ix) turns G11 (i) red, and C3 treats an unpaid origin as a finding.
   - C0, replace with: "As A0, or G10 or G11 (i) red."
   - C3, replace "If the origin reads unpaid at the corner while its approach rent does not fall toward 0" with: "If G11 (ii)'s approach rent does not fall toward 0".
3. **Item 3: G11 cannot tell "free" from "paid at zero turn".**
   - At the corner, f64 gives g = 1 − cos 0 = 0 exactly, the read of f = n leaves n unchanged, and the pump has nothing to add. So rent is exactly 0 and ρ_ss exactly 1 by construction.
   - Along each axis the rent is a continuous function with limit 0. Off-point under {0}: r(m = 1..4) = 3.41e-4, 3.83e-3, 8.80e-3, 1.14e-2, with 1 − ρ_ss = 0.022 at m = 1. Under {0,5,10}: r(1) = 1.49e-4. All three axes agree.
   - So "free" and "paid at zero turn" are the same number on this carrier. G11 is a regression check, and C2's origin clause is decided before the run.
   - Sentence: "so the run can tell an origin paid at zero turn from a free one"
   - Replace with: "it checks that the carrier's rent is continuous to 0 at zero turn; on a carrier built from the record's flavour turns this is fixed by construction, and the row is reported, not read as a finding."
4. **Item 2: the frame count is not the record's.** Paper 5 (line 39) defines a word's count as m frames before the read, not one frame per word. Plant (viii)'s "3 frames" is paper 5's m = 3 for c = 7.
   - Under the record's count, Σm is 24 for the sixteen and 6 for the proton, a ratio of 4. Equivalently Σt = 16 beats against 4.
   - Sentence: "**`\"Equal cost per word\"` reads `\"a word costs one frame\"`.**"
   - Replace with: "Fr counts words. Paper 5's own count, m frames before the read, gives Σm = 24 and 6, a ratio of 4; both are reported."

**Should-fix**
5. **The "1 of 65,536" cite is about something else.** It counts the ways to assign the second weak bit w2 (`SIXTEEN_FORCED1_RESULTS.md` lines 10–11 and 24). The 16 is 8 corners × 2 sectors, from the pieces table.
   - Replace with: "The 16 is the 8 Weyl nodes times the 2 beat sectors (SIXTEEN-FORCED-1, the pieces table)."
6. **Rent per beat is not the only payment the record measures.** Its headline is rent/ρ_ss (7.873 %).
   - Off-point under {0,5,10}, the absolute rent gives R = 4.62, but rent/ρ_ss gives R = 4.13, because the fraction varies by corner (0.164, 0.234, 0.254).
   - Add: "H_X is also reported as the sum of rent/ρ_ss."
7. **"`r_a(2)/r_a(1)` near `16`" will likely miss.** Off-point gives 11.2 under {0} and 13.3 under {0,5,10}. This point has the same δ/a = 2 as the staked one, so the same shortfall is likely there.
   - Replace with: "approaching 16 only when θ ≪ a; reported."
8. **Plant (iii)'s stated outcome is wrong.** The difference is (2D₃ − D₁ − D₂)/12, which is ±1/24 to 1/12 of D(15) at places 5 and 10, and zero at places 0 and 15. It still convicts.
   - Replace "by `1/4` of a member's `D`" with: "by `(2D₃ − D₁ − D₂)/12`, nonzero at places 5 and 10."
9. **Item 1 overstates the record.** ORB-HOLDS was an exact computation (Part B, "with no walk"), not a measurement.
   - Replace "HELD-CHARGE-1 measured `F_O`" with: "HELD-CHARGE-1 computed `F_O` exactly (Part B), and G-W (b) showed on the walk that orbit sums reproduce the lattice thirds".
10. **G11 (ii) has no plant.**
    - Add: "(x) AXIS32 built with m reversed (k = 2π(5−m)/32) | G11 (ii) | r_a(1) > r_a(4): red".
11. **The misfits line is out of date.** M-VOLUME-SCALE says "lattices of 2 and 16"; add 32, for AXIS32.

**Item 4: what is decided before the run**
- **Decided by construction:**
  - A1 over A2, by arithmetic.
  - N_B = 1: by WCG4 a word's two sectors are equal at rest, so u and d on the same three corners cost the same.
  - G10, which is a definition.
  - C2's origin clause (must-fix 3).
  - U3 = U1 by G7, and F3 = U3 under C2. So CMP-SPLIT's "U1, U3, F3" is one observable counted three times.
- **Real measurements:**
  - G5/G6, the orbit thirds on the corners through the walk.
  - The H_X values and their ratio R_B.

**Item 6:** All plants convict, apart from the gaps above: (iii)'s outcome text and G11 (ii) having no plant. (ix) is listed out of order, before (viii).

