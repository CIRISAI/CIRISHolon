# KERNEL-READ-2 draft stake: adversarial review (2026-12-02)

<!-- Recovered 2026-12-09 from the session transcript of subagent ae9f282e3f856ba7d (session 4066a70d), its final report at 2026-12-02T19:34:12Z; its throwaway Rust check in /tmp/rv is lost. Text verbatim. -->

Findings, most serious first. I ran a throwaway Rust check in /tmp/rv. It used 8 modes per axis, a read angle of 60°/3.3 (about 54.5°) or 45°, total phases of 1, 4, 5, 5.5 to 7 (not 6), and T from 32 to 1024. The staked point (16 modes, 60°, phase 6) was not run.

1. BLOCKING: plant (i) is wrong, and the check cannot pass as staked.
   - The first-order share is not the mean phase share. D(j) is proportional to the sum over a ≤ j of ⟨w_a g(k_a) W(G(k))⟩. Here W is the later response, which depends on the whole phase G = Σ w_a g(k_a).
   - For w = (1,1,2), G is not symmetric in the axes. Axis 3 correlates more strongly with W, so ⟨g3 W⟩ ≠ ⟨g1 W⟩ and 1/4, 1/2 does not follow.
   - Measured fractions: 0.272, 0.544 (phase 4, 45°, T = 64/128). At phase 5: 0.276, 0.552. At phase 1: 0.194, 0.388. All fail the 1 % window. The plant still leaves the thirds, but at values the stake cannot predict.
   - Fix: restate plant (i) as "fractions are not 1/3, 2/3 by more than 5 %, and j = 1 and j = 2 stay in the ratio 1:2". That ratio held in all three runs above: 0.272/0.544, 0.276/0.552, 0.194/0.388 (the 0.5436/0.2717 ratio is 2.001). Or use an asymmetric plant that has the exact share, one where W does not vary with k.

2. BLOCKING: the K0 prediction holds only asymptotically, and fails at T = 128/256 with phase 6.
   - K0 has constant g, so all modes are identical and the shares are exactly 1/6, 2/6, 4/6, 5/6 at first order. But K0's total phase is 6 times larger than the claim's (Σc = 6), which makes the O(φ²/T²) remainder large after Richardson.
   - K0 fractions for j = 1 at phase 6, Richardson on (T, 2T), against 0.1667:

     | T pair | j = 1 fraction |
     |---|---|
     | 64/128 | 0.243 |
     | 128/256 | 0.184 (10 % off) |
     | 256/512 | 0.171 |
     | 512/1024 | 0.168 |

   - The error falls by a factor of 4 per doubling, as expected. At phase 4 and 128/256 it is already 0.1672, about 0.3 % off.
   - Fix: stake K0 only at an asymptotic point. Either move the Richardson pair to 256/512 (K0 has identical modes, so it is cheap), or lower the K0 total phase, for example by scaling δ by 1/3.
   - Better: state the tolerance as a convergence rule, "the pair 2T/4T is closer than the pair T/2T and within 1 %". That also covers C1 (item 3).

3. BLOCKING-ish: C1's 1 % tolerance is justified, but only if D(3) is not near a zero, and D(3) oscillates in the total phase.
   - The symmetry argument for C1 is correct. At first order the placement-dependent part of the frame is h·φ_j·[J,Q]. The later response depends on k only through G(k), which is permutation-symmetric, and the mode set is symmetric. So ⟨g_a W⟩ is the same for a = 1, 2, 3, which gives the thirds.
   - Richardson removes the 1/T term of T·D(j), as intended.
   - T·D(3) is oscillatory in the phase (8 modes, 54.5°, T = 128/256). Other points are in the sweep:

     | phase | T·D(3) | j = 1 fraction (1/3 = 0.3333) |
     |---|---|---|
     | 1 | -0.065 | 0.3333 |
     | 4 | -0.173 | |
     | 5 | -0.115 | 0.3333 |
     | 5.5 | -0.103 | 0.3330 |
     | 5.8 | -0.089 | 0.3348 |
     | 6.2 | -0.226 | 0.3328 |
     | 6.5 | -0.207 | 0.3319 |
     | 6.8 | -0.015 | 0.3549 |
     | 7 | +0.005 (T = 128/256) | 0.269 |

     At phase 7 and T = 64/128 the fraction reads 0.110, which shows how unstable it is.
   - At phase 6 with 16 modes, D(3) could sit near such a crossing. The |T·D(3)| > 1e-3 gate passes there, but the fractions then have error well above 1 %, because the fixed O(1/T²) remainder is divided by a small D(3).
   - Fix: have the code print T·D(j) at phases 4, 5 and 6, and gate on the fraction only when |T·D(3)| > 0.05. Alternatively state the tolerance as "within 1 % or within 2e-3·|D scale|".
   - A 1 % tolerance is looser than needed away from the zeros: 0.1 % was met at phases 1 and 5.

4. D(3) at first order:
   - Reading after a whole frame is the same as shifting the read schedule by one frame against the rotation clock.
   - T·D(3) is approximately ∫ ĥ(s) S′(s) ds with ĥ = T·h. S is the response to a read at time s, and S(0) = S(1) = 0 because of the start and end invariances.
   - This is 2∫S ds, because ĥ′ = -2 (and the δ schedule contributes through S). It is generically nonzero, which fits the numbers above.
   - The boundary effects are the same order as the bulk, but they are exactly accounted for by the two invariances, so they do not spoil C1.

5. Plant (ii) is right. D(3) is exactly zero, not just O(1/T).
   - With constant δ and h, j = 3 is n^T (MR)^T n and j = 0 is n^T (RM)^T n.
   - Using M n = n and n^T M = n^T, both reduce to n^T R (MR)^{T-1} n, mode by mode.
   - The numeric check gave 0e0. The 1e-9 bound is safe.
   - It can fail: if the read were not exactly projector-symmetric, or if the schedule had any variation, it would not vanish.

6. Beat K's g(2k) is fine for the means.
   - With the mean taken over the 16 midpoint modes, Σ cos k = 0 and Σ cos 2k = 0 (two full periods of the 8-grid), so the mean of g(2k) equals the mean of g(k), which is 1.
   - The staked quantities do not depend on this. K is only "reported", and its shares involve ⟨g(2k3) W⟩, which is not given by the means.
   - The wording "my expectation: not thirds" is safe. Note the mean-share guess would be 1/5 per sub-step, not the 6ths K0 gives.

7. The branches are not exhaustive. B1 reads "plant (ii) fails, or plant (i) reads thirds", but plant (i) failing by another route (items 1 and 2: K0 off at T = 128/256) is unassigned.
   - B2 requires all four items to pass; C1 failing with K0 passing is B3, but K0 failing alone with C1 passing has no branch.
   - Add a B4 for K0 failing while C1 and the plants pass, with the diagnosis "remainder not converged", and make that call by the convergence rule in item 2.

8. The last section is mostly honest, but one sentence overclaims. "B2 fixes the kernel tier's contract" holds only if K0 and K are both measured. Replace it with "B2 shows the placement rule on beat C only". Keep the existing statement that K is measured and not forced.

9. Minor: the stake says T = 64, 128, 256 but Richardson uses only 128 and 256. Say so, and add that the 64 point is the convergence check (items 2 and 3), which is the only evidence the remainder is small. Also state the mode count and that the reported sums use the same 4,096 modes for every j, so differences cancel exactly mode by mode.