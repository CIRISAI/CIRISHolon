<!-- Banked 2026-12-09 by the review ledger (area UNIFY_PAPERS). Provenance: session transcript of the reviewer agent (the review was not committed). Text unchanged below this line. -->
=== 2026-12-02T03:49:32.873Z
**Review of TRIPLET_C1_STAKE.md: nothing here makes a stake unable to fail, but one headline stake (C4) depends on an unstated regulator choice.** This was read-only. My arithmetic is in `/tmp/claude-1000/-home-emoore-CIRISHolon/4066a70d-c28a-428f-932b-46e9476d96db/scratchpad/c1rev/a.mjs` and `b.mjs`.

**Faults, most serious first**

1. **C4's HIT depends on the sharp-cutoff rule.** Section 2 and C3.
   - With S(x) = ln x on [1,2], x = 1.27 and M_c = 7.84e15.
   - With the zeta/Wallis form S = ½ln(πx/2), which is the asymptote the stake itself uses for the long tower, the same S_req = 0.2388 gives x = 1.026 and M_c = 9.70e15.
   - Then τ(full tower) = 2.9e34, which is above 2.4e34, so C4 would MISS. C2 would also MISS (ln x = 0.026 < 0.10).
   - M_s = M_HC·e^{2S} = 9.95e15 does not change.
   - Add to C2, C3 and C4: "under the sharp rule, S(x) = Σ_{k<x}(−1)^{k+1} ln(x/k)". Add a reported-only row for the zeta rule.
2. **Wrong scaling in "Scaling for the record" (end of section 3).** It says "τ ∝ M_c^4 ... from 0.35 to 2.7". (5.5/7.84)^4 = 0.24 and (11/7.84)^4 = 3.9. Change to "0.24 to 3.9". The 0.35 and 2.7 are cube factors.
3. **P-zero-mode numbers do not follow from its own description.**
   - With the parities swapped as written (doublets (+,−), triplets (+,+)), the zero modes lose H_u and H_d and the tower's Higgs K-sign flips.
   - Then S_req = (3/4)ln(M_G M_HC/m_S²) = +44.9, so M_s ≈ 8.6e28 GeV and x ≈ 7e38. The "−14.9" is the case where triplets are added and doublets kept.
   - Replace "S_req = −14.9 ... must refuse" with "S_req = +44.9; the solve must refuse because M_s > M_PLANCK_GEV".
   - Also fix item 10: the solve's bracket and refusal rule for large S_req are never stated.
4. **P-sign is inconsistent.**
   - Flipping all Db flips both K and L, so (E3) becomes S = −(3/4)ln(M_G/M_HC), which is −0.239.
   - "−(3/8)" is the case where only K flips.
   - "Equivalently ΔK → −ΔK" is therefore false. Pick one and correct the sentence.
5. **P-parity: diag(−1×5, +1×5) has determinant −1.** It is not in SO(10); it is the outer reflection that swaps 16 and 16bar. The SU(5)×U(1) element is the order-4 J with 10 → (+i)·5 + (−i)·5bar. Rewrite the plant with J.
6. **P-R's list of baryon-violating monomials vanishes for one generation.**
   - QQQL, QQQH_d, u^c u^c d^c e^c, u^c d^c d^c and u^c d^c d^c N^c are each zero with repeated same-flavour fields. The colour ε is antisymmetric and the fields commute.
   - `c5.mjs` only treats repeated doublets as vanishing, so the plant as coded cannot fail.
   - State "three generations, counted by flavour" in C5(a) and rerun.
7. **Lifetime reference in C4.** "The same survivor's 1.043e35" is the T5 row at T_SUSY = 721 (M_G = 8.509e15), not index 2576 (714.1, M_G = 8.487e15).
   - The error is about 1% in τ, but the sentence is false.
   - Reword to "the nearby T5 row".
   - Also state that the orbifold's own 1/α replaces 26.34.
8. **Which lifetime is staked.** The table says 1.23e34. C2 says one level lies below M_s, which gives 1.88e34. Both lie in the band, so HIT is unaffected. Stake "τ in [1.23e34, 1.88e34]" and say why: the full sum is UV-finite and converges as 1/k².
9. **Proton channel (item 6).** Only the 24 (6,2,2) states mediate proton decay.
   - The PS leptoquarks (3,1,2/3) and W_R conserve B, because SU(4) current exchange is flavour-diagonal in the 16. They are not a proton-decay channel.
   - The stake never gives their brane-vev mass, g·v_b.
   - It also asserts "every odd vector couples", which includes the 9 that are irrelevant. Say so.
   - Confirm that RUNNING1's bare formula, built for X and Y alone (12 states), covers X′ and Y′.
10. **Branch gaps and tautologies.**
    - C2 has no branch for zero or one level outside the band. C2b has none for α_s < 0.105. C4 has none for τ < 4e33. C6(c) has no HIT condition.
    - In C2, "exactly one level" and "M_s < M_Planck" are implied by ln x ∈ [0.10, 0.45].
    - C4's 0-of-33 count, C5 and C6 are decided by the parity table or by R-charge bookkeeping, so the instrument cannot miss them. Label them "arithmetic stakes".
11. **C1's refusal clause is thin.** For the highest-T_SUSY representative, S_req = −0.070; for longest-τ it is −0.119. TRIPLET1's T1 shows two-loop shifts of ln M_HC up to 0.4, and the tower's vector levels are one-loop only. Note this margin in the table.

**Checked and found sound**
- **Section 2 weights:** all Db rows, and the K and L weights (±24/5, ±24, 0), match the SU(5) levels (6/5, −2, −6) and (−46/5, −6, −2). The 24 odd and 21 even generators of the 45, and the 6 odd and 4 even components of the 10, are right.
- **Algebra:** (E1) to (E3) are right. M_HC = M_s/x² and M_G = M_s/x^(2/3), and the zero modes run to M_s, not M_c.
- **Numbers:**
  - 0.2388, x = 1.270, 9.95e15 and 7.84e15.
  - The shortest-τ and lowest-T_SUSY representatives.
  - The literal ΔK solve (x = 1919, 1.86e19, factor 152).
  - 1.23e34 and 1.88e34, the (2/π) and √2 factors.
  - The corrected-formula table row for (6.17e15, 1.044e16).
  - 4.6e-18 and 3e13.
  - NDA x ≈ 500.
  - α_s 0.1092 at x = 100 and 0.1135 at x = 10.
  - P-weights at S(1000.99): the error against the asymptote is 2.5e-4, which is inside the stated 1e-3.
- **Plants:** P-complete, P-double and P-reduce fail for the stated reasons.

=== 2026-12-02T03:50:11.985Z
I could not write the file: the Write tool refused with "Subagents should return findings as text, not write report files." So `REPORT.md` does not exist, and the full report is below instead.

# Review of TRIPLET_C1_STAKE.md (read-only; arithmetic in `/tmp/claude-1000/-home-emoore-CIRISHolon/4066a70d-c28a-428f-932b-46e9476d96db/scratchpad/c1rev/a.mjs` and `b.mjs`)

No stake is unable to fail, but C4's HIT depends on an unstated regulator choice.

## Faults, most serious first

1. **C4's HIT depends on the sharp-cutoff rule** (section 2, C2, C3, C4).
   - With S(x) = ln x on [1,2], x = 1.27 and M_c = 7.84e15.
   - With the zeta/Wallis form S = ½ ln(πx/2), the same S_req = 0.2388 gives x = 1.026 and M_c = 9.70e15.
   - Then tau(full tower) = 2.9e34, above 2.4e34, so C4 would MISS. C2 would also MISS (ln x = 0.026 < 0.10).
   - M_s = M_HC·e^{2S} = 9.95e15 does not change.
   - At my own point (M_HC, M_G) = (8e15, 1e16), tau = 2.6e34 under the sharp rule, so C4's HIT is not robust across survivors.
   - Change: add to C2, C3, C4 "under the sharp rule, S(x) = Σ_{k<x} (−1)^{k+1} ln(x/k)", and add a reported-only row for the zeta rule.

2. **Wrong scaling in "Scaling for the record" (end of section 3).**
   - It says "tau ∝ M_c^4 ... from 0.35 to 2.7".
   - (5.5/7.84)^4 = 0.24 and (11/7.84)^4 = 3.9. The stake's 0.35 and 2.7 are cube factors (0.7^3, 1.4^3).
   - Change to "0.24 to 3.9".

3. **P-zero-mode numbers do not follow from its description.**
   - With doublets (+,−) and triplets (+,+), the zero modes lose H_u and H_d and the tower's Higgs K-sign flips.
   - Then S_req = (3/4) ln(M_G M_HC / m_S²) = +44.9, so M_s is about 8.6e28 GeV.
   - The stake's −14.9 is the case where triplets are added and the doublets kept.
   - Change "S_req = −14.9 ... must refuse" to "S_req = +44.9; the solve must refuse because M_s > M_PLANCK_GEV".
   - Also state the solve's bracket and its refusal rule for large S_req, which the stake never gives.

4. **P-sign is inconsistent.**
   - Flipping all Db flips K and L, so (E3) becomes S = −(3/4) ln(M_G/M_HC) = −0.239.
   - "−(3/8)" is the case where only K flips.
   - "Equivalently ΔK → −ΔK" is false. Choose one and correct the sentence.

5. **P-parity: diag(−1×5, +1×5) has determinant −1.**
   - It is not in SO(10). It is the outer reflection that swaps 16 and 16bar.
   - The SU(5)×U(1) element is the order-4 J, acting on the 10 as (+i)×5 and (−i)×5bar.
   - Rewrite the plant with J.

6. **P-R's baryon-violating list vanishes for one generation.**
   - QQQL, QQQH_d, u^c u^c d^c e^c, u^c d^c d^c and u^c d^c d^c N^c are each zero with repeated same-flavour fields. The colour epsilon is antisymmetric and the fields commute.
   - `c5.mjs` only treats repeated doublets as vanishing, so the plant as coded cannot fail.
   - Change C5(a) to "three generations, counted by flavour" and rerun.

7. **Lifetime reference in C4.**
   - "The same survivor's 1.043e35" is the T5 row at T_SUSY = 721 (M_G = 8.509e15).
   - Index 2576 is T_SUSY 714.1 with M_G = 8.487e15.
   - The error is about 1% in tau, but the sentence is false. Reword to "the nearby T5 row".
   - Also state that the orbifold's own 1/α replaces 26.34. The tower changes the unified coupling between the two descriptions by about 2%.

8. **Which lifetime is staked.**
   - The table says 1.23e34 (full tower). C2 says one level lies below M_s, which gives 1.88e34.
   - Both lie in the band, so HIT is unaffected.
   - Stake "tau in [1.23e34, 1.88e34]" and say why: the full sum is UV-finite and converges as 1/k², and the first level carries 81% of it.

9. **Proton channel.**
   - Only the 24 (6,2,2) states mediate proton decay.
   - The Pati-Salam leptoquarks (3,1,2/3) and W_R conserve B, because SU(4) current exchange is flavour-diagonal in the 16. They are not a proton-decay channel.
   - The stake gives no brane-vev mass for them (g·v_b). It should say what it is, and tie it to l_b.
   - "Every odd vector couples with √2 g" includes the 9 that are irrelevant. Say so.
   - Confirm that RUNNING1's bare formula, built for X and Y only (12 states), covers X′ and Y′.

10. **Branch gaps and tautologies.**
    - Gaps:
      - C2 has no branch for zero or one level with the value outside the band.
      - C2b has none for alpha_s < 0.105.
      - C4 has none for tau < 4e33.
      - C6(c) has no HIT condition.
    - In C2, "exactly one level" and "M_s < M_PLANCK" are implied by ln x ∈ [0.10, 0.45]. They cannot fail independently.
    - C4's 0-of-33 count, C5 and C6 are decided by the parity table or R-charge bookkeeping, so the instrument cannot miss them. Label them "arithmetic stakes".

11. **C1's refusal clause is thin.**
    - For the highest-T_SUSY representative S_req = −0.070. For longest-tau it is −0.119.
    - TRIPLET1's T1 shows engine/one-loop ratios of 1.07 to 1.5 in M_HC, which is ln shifts up to 0.4, and the tower's vector levels are one-loop only.
    - Note this margin in the C1 row.

## Checked and found sound

- **Section 2 weights.**
  - Every Db row, and the K and L weights (±24/5, ±24, 0), recomputed from the parities.
  - Light species give K weight 2 and L weight −8.
  - The odd and even levels match the SU(5) levels (6/5, −2, −6) and (−46/5, −6, −2).
  - The 33/12 split of generators.
  - The 24 odd and 21 even generators of the 45, and the 6 odd and 4 even components of the 10.
  - SO(10) adjoint index 8.
- **Algebra.**
  - (E1) to (E3) are right.
  - M_HC = M_s/x² and M_G = M_s/x^(2/3).
  - The zero modes run to M_s, not M_c, because they keep running above M_c.
  - The corrected pair formulas are right.
- **Numbers recomputed.**
  - S_req 0.2388, x 1.270, M_s 9.95e15, M_c 7.84e15.
  - The shortest-tau and lowest-T_SUSY representatives.
  - The literal ΔK solve: S 4.006, x 1919, M_s 1.86e19, M_G needed 1.29e18, factor 152.
  - The table row for (6.17e15, 1.044e16).
  - 1.23e34 and 1.88e34, and the 2/π and √2 factors (2·Σ1/(2n+1)² = π²/4).
  - 4.6e-18, 3e13 and NDA x of about 500.
  - alpha_s 0.1092 at x = 100 and 0.1135 at x = 10 (reciprocal form 0.1098 and 0.1136, inside the band).
  - Wallis S(1000) = 3.6799 against 3.6797.
  - P-weights at S(1000.99): error against the asymptote 2.5e-4, inside the stated 1e-3.
- **Plants.** P-complete, P-double and P-reduce fail for the stated reasons.
- **Cutoff continuity.** S(x) is continuous in x (each level contributes ln(x/k)), so a half-weight level at the cutoff changes nothing. Only the regulator constant matters (fault 1).

