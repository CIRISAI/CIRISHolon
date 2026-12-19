<!-- Banked 2026-12-09 by the review ledger (area UNIFY_PAPERS). Provenance: session transcript of the reviewer agent (the review was not committed). Text unchanged below this line. -->
=== 2026-12-02T18:49:59.021Z
1. **Family and count (item 1): sound, MINOR fix.**
   - Every function from {0,1}^4 to Z_3 is a unique multilinear polynomial over Z_3. Möbius inversion has coefficients ±1, so it is valid mod 3. There are 3^16 such functions.
   - Two cube-root assignments give the same ray iff they differ by a constant w^c, so fixing f(0)=0 gives exactly 3^15 = 14,348,907 states.
   - Conjugation maps f to -f. The only fixed point with f(0)=0 is f=0. So the count is (14,348,906)/2 + 1 = 7,174,454, which is right.
   - Fix: state the monomial order that defines "first non-zero coefficient equal to 1". Otherwise the representative is ambiguous.

2. **F(psi_f) = F(psi_{-f}) (item 2): sound.** The stabilizer set is closed under complex conjugation, and conj(psi_f) = psi_{-f} exactly. Only |<s|psi>|^2 is used, so the claim holds.

3. **Exact arithmetic (item 3): the claim holds, but the factor is twice too large. MINOR.**
   - <s|psi_f> = 2^{-k/2} (1/4) A, with A = Σ_x conj(u_x) w^{f(x)}.
   - u_x is in {±1, ±i} = {ζ^0, ζ^6, ζ^9, ζ^3}, and w^f = ζ^{4f}, so A lies in Z[ζ12].
   - 16·2^k·|<s|psi>|^2 = |A|^2. This is a real element of Z[ζ12], hence in Z[√3], the ring of integers of Q(√3). So it is P + Q√3 with integer P and Q.
   - With 32, P and Q are merely even. That is still integer, but 32 is not the minimal clearing factor. The correct integer-clearing factor is 16·2^k.
   - The threshold is consistent either way: F < 1/4 iff |A|^2 < 4·2^k, which is 2|A|^2 < 8·2^k under the stake's factor 32.
   - Fix: use 16·2^k with threshold 4·2^k, or say explicitly that P and Q are even.
   - Maxima across different k must be compared by cross-multiplying 2^k, using sign tests of integer + integer·√3. Say so.
   - Add a unit-entry gate. G1 says "modulus 0 or 1". In Q(i) that admits (3+4i)/5, which would break the Z[ζ12] claim. G1 must require every normalised entry to be exactly in {0, ±1, ±i}.

4. **P2 (item 4): the structure is sound, but the decimal is wrong. MINOR.**
   - f = 2(x1+x2+x3) has no x0 dependence, so the state is |+> ⊗ φ^{⊗3} with φ = (|0> + w^2|1>)/√2.
   - φ is equatorial at angle ∓120°. Its best octahedron vertex is ∓y, giving overlap √3/2, so F = (1+√3/2)/2 = (2+√3)/4.
   - (2+√3)^3 = 26 + 15√3, so the cube is (26+15√3)/64. That is right.
   - The decimal is wrong: (26+15√3)/64 = 0.81220, not 0.81225.
   - Multiplicativity is safely citable. 6B §0.1 states that Theorem 5 gives aligned ⊗ aligned = aligned with F multiplicative. Corollary 3 makes every state on at most 3 qubits aligned, and |+> is a stabilizer state.
   - Without that citation only F ≥ product is certain, since product stabilizer states are stabilizer states. Cite Cor. 3 + Thm 5 explicitly, as 6B G4 does.

5. **BFS closure (item 5): correct, MINOR.**
   - H, S and CNOT generate the Clifford group, so the orbit of |0000> is the stabilizer set. Amplitudes are i^{l(x)}(-1)^{q(x)} on an affine support.
   - Dividing by the first non-zero entry needs exact Q(i) division, or a gcd step. H introduces a √2 scalar, which is fine only because the state is projective.
   - The count 36,720 = 16·3·5·9·17 is a strong check, because an erroneous closure cannot exceed it.
   - Add the 3-design identities as gates for the 64 P4 members. By 6B §0.2, Σ_s p_s = 2295, Σ p_s^2 = 270 and Σ p_s^3 = 45 for any unit vector. This is paper arithmetic and not a fidelity reading. It catches a right-sized but wrong set.

6. **Gates and plants (item 6): the f64 margin is fine, but the exact pass has a tie hole. BLOCKING for the stated deliverable.**
   - Float margin:
     - The f64 error is about 1e-15 in amplitude and under 1e-13 in p, from 16 terms at about 2e-16 each.
     - The margin 0.26 versus 0.25 is 1e-2, which is more than 1e11 times the error. So the screen cannot hide a true F < 0.25.
     - State this bound in the stake.
   - Tie hole:
     - The family has a large symmetry: 24 qubit permutations × 16 bit flips, up to conjugation. So the minimiser likely has hundreds of attainers at the same float value.
     - "64 lowest" can therefore cut a tie class. Then "every f attaining it" and its count are not exact, and in the none outcome the exact minimum rests on an arbitrary subset.
     - Fix: exact-evaluate every state with screened F ≤ max(0.26, screened min + 1e-9).
   - F = 1/4 exactly:
     - It falls to the none branch under strict "<", and the branches are not overlapping or ambiguous.
     - Report the count at exactly 1/4.
   - Plants that cannot fail:
     - P1 and P3 only test that |++++> is in the set.
     - P3 should state the exact paper value 1/2. Stabilizer overlaps are 0 or 2^{-j}, so the next value below 1 is exactly 1/2.
     - Nothing exercises the "certified" path or the boundary comparison. Add one plant. Run the same pipeline with a rational threshold of 13/16 and then 0.81 on the charge state. At 13/16 it must read certified (0.8122 < 0.8125), at 0.81 it must not, and the Clifford images of f must also certify.
   - P4:
     - It cannot detect a Clifford-invariant bug, for example a wrong set.
     - Fix: print the LCG constants in the stake, not only "in the code".

7. **Consequence for STABFID-6B (item 7): stated incompletely. BLOCKING for the admission.** The stake admits only that 6B's sentence "no value of F of any 4-qubit state was computed" no longer holds. It does not admit the following.
   - A certified outcome (B2) answers 6B's own question. 6B's staked search and branches B1–B3 would then need a dated amendment. The stake is silent on this.
   - The none outcome (B3) puts an exact family minimum and its minimiser structure on the record. 6B §0.3 and §7 priors are written against the window, so this is a seen value that could shape them.
   - 6B §0.4 requires a named reader to open four papers before the first minimiser run, and to report any stated 4-qubit minimum to the lead as a breach. The stake does not say whether that step is done or whether it applies to this run.
   - The claim "only common members would be Clifford-equivalent to f=0" is imprecise.
     - Literally, the only common member is f=0 itself: ratios must be both cube roots and 8th roots of unity, so they are 1.
     - Membership up to Clifford equivalence of 6B's starts is not excluded and not checked. F is Clifford-invariant, so this matters for blinding.
     - 6B's real Boolean starts and Haar seeds are probably disjoint, but say "not checked" or check it.
   - Fix: add these three admissions, and say who rules whether 6B's freeze is amended.

8. **Other over-claims and soundness (item 8): MINOR.**
   - "Answers exhaustively" applies only to this family. §5 B3 already says so.
   - B3 "every cube-root word state is aligned" relies on 6B's equivalence at n=4 (aligned iff F ≥ 1/4, via Lemma 11 and F_4 = 1/4). Cite it.
   - Cost: 7.17M × 36,720 × 16 is about 4e12 operations. A Clifford-orbit reduction is optional.
   - The expectation "none, with the minimum between 0.25 and 0.45" is a prior, not a stake. Keep it out of the pass criteria.

