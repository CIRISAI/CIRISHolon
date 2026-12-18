<!-- Banked 2026-12-09 by the review ledger (area UNIFY_PAPERS). Provenance: session transcript of the reviewer agent (the review was not committed). Text unchanged below this line. -->
=== 2026-12-02T04:17:27.325Z
Verdict: I found no fault that changes the headline (no cancellation, total near −6.56). I reproduced the numbers with my own scripts. One definitional issue (fault 1) makes the "forced" claim weaker than it reads, and four smaller faults are listed after it.

**Faults**

1. **§2 "The choice… is forced by theorem T2", and P6's "wrong sign".** T2 is the condition under which LORENTZ1's A−B linearisation is valid. It is not a physical principle.
   - The contact term is proportional to U(p). It acts as a pure rescale of the step, which cannot change the speed.
   - The formula reads that rescale as a spurious shift of −c. At μ=0.3, loop-only δ is −0.05794. Adding the offset 0.14048 gives 0.08254, against 0.08271 with the contact. So the contact only repairs the formula.
   - The other placement is therefore not excluded by anything stated. With the vertex before the frame and the same contact, I get δ_Y = 0.0923 at μ=0.3 and 0.0948 at μ=0.075. The after-frame values are 0.0827 and 0.0869. That is about 9% higher and would probably miss K2's top edge.
   - Change "The choice is forced by theorem T2" to "The choice is the placement with F(1,0)=0, which LORENTZ1's linearisation requires; the other placement's node offset −0.0406 is a uniform quasi-energy shift". Add a reported-not-staked line for δ_f^Y with the vertex before the frame. State that K2 and K3 are conditional on the after-frame placement. Name the quasi-energy at the node as the distinguishing observable.

2. **T2 gate "≤ 1e-13 pointwise at 1000 random l".** The residual is cancellation roundoff near the node. At |l|≈1e-3 I get 2.7e-10, while 3000 uniform draws give 4e-16. Change to "1000 random l with |l|>0.05, tolerance 1e-13·max(1, 1/sin om)".

3. **P5, "ln(1/mu) coefficient 0.0253 = 2/(8π²)".** That figure comes from the no-contact values (−2e-5, 0.0228, 0.0430). With the contact included, δ_f^Y is 0.1406, 0.1633, 0.1835 at μ=0.3, 0.15, 0.075, so the coefficient is about 0.03. The equality to 2/(8π²) is a coincidence. Change to "about 0.03, twenty-odd times the bound". P5 still fails G-IR(ii).

4. **K1.**
   - The MISS text says "at or above −6.30", but −6.30 is also in the HIT interval. Change it to "above −6.30". "Within the fit's error" has no definition; use "|κ| < 0.3".
   - K1 is a restatement of K2. The gauge intercept is fixed, so K1's band maps to δ^Y ∈ [0.0820, 0.0959], which contains K2's [0.084, 0.093]. K2 HIT therefore implies K1 HIT. Narrow K1 to [−6.75, −6.38], or say it is a restatement.

5. **§9 schedules no plant runs.** P2 and P3 follow by scaling the stored pieces, so say that. P5 and P7 need new integrals at four μ, which are not in the 38-piece list. Add them or label P5 and P7 scratch-evidence only. P1, P4, P6 and P8 are cheap pointwise tests.

6. **Numbers that do not reproduce.**
   - S2 "≤ 4e-11": my 3000-point maximum is 2.6e-10, and the author's checks.js varies from 2e-11 to 8e-11. Write "≤ 3e-10" (the gate is 1e-9).
   - P1 "up to 3.05": a search of 200,000 random points gives 3.13, at l≈(0.004, 3.13, −3.14).

**Checked and sound**
- **Continuum (item 1):** the Yukawa log with y²=2e² gives e²/(8π²)·lnΛ, equal to Feynman-gauge Weyl δZ2, with the same sign. I found no missing √2, Majorana, two-selectron or fermion-loop factor. In exact SUSY each loop is Lorentz-invariant and gives zero speed shift on its own, so "cancel" was never implied. The 1.14, same-sign result is plausible for a lattice that breaks SUSY.
- **T2 and S1/S2:** T2 holds at about 1e-15 away from nodes on both walks (Cayley 1e-15), and the algebra works: with θ=om+w, 1/(e^{iθ}−1)+c.c.=−1. S1 holds to 3e-13 at |ζ| up to 2. tr W/2 = cos ω_g to 1e-15.
- **T1':** it follows algebraically from S K S⁻¹ = −K with Φ commuting with S. Its test is under-specified, because the "A_a at three transfers" integrand is undefined. It only enters through κ_γ = 0.
- **Extrapolation (item 4):** the table reproduces. At μ=0.0375 and tolerance 5e-6 with depth 11, δ_f^Y is 0.087680, the same as the table. The fits give 0.08857, 0.08852 and 0.08839, so ±0.0002 is honest for the fit form. The ln coefficients are 0.01284 for A_Y and 1.98e-4 for δ. The bands are about 20 times the error, which is wide but still able to fail.
- **Arithmetic:** κ = −6.56, ratio 1.142, per-axis totals, the 2.6% and 24% spreads, the K2 and K3 conversions to κ, and the 0.8% Cayley anisotropy. The §5 table's μ=0.3 row matches the author's output y_contact.txt, up to the table's six-digit rounding.

