# Referee report: "The interacting walk on the beat: a one-loop slowing of 0.0205 ..." (interacting_walk.tex, 7 Dec 2026)

## Verdict: MAJOR REVISION (not publishable in its current state)

The paper reports one numerical result: a one-loop band integral on a cyclically composed 3D split-step walk, equal on the three axes to about 6e-9 and converging over four resolutions toward 0.020514. That result, with the node and limiting-form analysis behind it, is worth reporting. Three things stop publication. (i) The closed form (16 ln3 - 3)/(72 pi^2) is called "derived" in all three pieces. It is not. The 2/3 is an algebraic identity of the definitions. The ln 3 is computed for points that the paper says lie outside the integration region, and nothing connects the two. The coefficient 32/9 was read off the level-2 and level-3 numbers and is called a *hypothesis* ("measured", "cannot derive 32/9") in the very records the paper cites for its derivation. Numerically the agreement is 2.6e-5 relative. The paper's own derived convergence model (PRICE-FORM-2: error falls by 1/8 per depth step of 3) extrapolates route R to A = 3.555474, which is 8.1e-5 short of 32/9. (ii) "No regulator in it" holds only because the loop integral is restricted to the photon's first band, a domain choice that removes the six logarithmic points, and because the readout point is chosen so that the origin's logarithm vanishes. Neither choice is argued for physically. (iii) About half the paper is preregistration text and empty result tables marked pending. One family result (Family 8) has been read; the rest are unread. As it stands, the manuscript is a stake document attached to one number.

## Findings

1. **Section 4, eq. (closed), lines 116-121; abstract lines 37-41. MUST-FIX. The coefficient 32/9 is not derived.**
   - The paper says 32/9 "is derived as a count of the frame ... five bits, three steps", citing [PF1, amendment 1].
   - The cited records say the opposite. PRICE_FORM1_STAKE.md (0861b58b, line 10): "the 32/9 is measured (3.555463 at level 4 against 3.555556)". Line 14: "cannot derive 32/9". Amendment 1 (0263c2d3, section 4): "The hypothesis, stated exactly".
   - LORENTZ3C_ROUTE_R.md shows the order of events. The form was read from A = 3.54911 and 3.55538 at levels 2 and 3 ("The reading is ..."), and level 4 was run afterwards as a test. So "the numerical integral is its test, not its source" is false for levels 2 and 3.
   - The "count" gives no reason for 3^2 rather than 3^1 or 3^3. Section 5's "Definitional facts" itself concedes that bits = 5 holds for every world by construction.
   - PRICE-FORM-1 lists at least 16 count forms that were considered and failed. This look-elsewhere count is not disclosed in the paper.
   - Fix: call 32/9 a conjecture (numerical identification), state when and how it was found, give the number of forms considered, and drop "five bits, three steps" as a derivation.

2. **Section 4, line 112 and eq. (closed). MUST-FIX. The 2/3 is a tautology, not a derived piece.**
   - From eq. (1), 16 pi^2 X = -2 PV/pi - 2/3 holds identically. So A = (y + 2/3)/ln3 = -2PV/(pi ln3) by definition, as the paper itself notes.
   - The only content of the closed form is the single conjecture PV_F = -(16/9) pi ln 3.
   - Fix: state the result as that single conjecture, and say that c0 enters the formula by definition.

3. **Section 3, "The six axis points carry the logarithm"; Section 4 line 121. MUST-FIX. The ln 3 is not derived for the band integral.**
   - The ln3 coefficients G_A and G_delta belong to logarithms at l* = +-(2pi/3)e_a. The paper then says these points lie outside F and that the band integral has no logarithm.
   - No argument shows how a cone ratio at points excluded from the domain fixes the transcendental content of an integral over F.
   - G_A and G_delta also contain sqrt3 (e.g. (4 sqrt3 - 9)(9L - 4)/8), while the conjectured closed form has none.
   - Fix: either supply a derivation (for example a contour or deformation argument relating PV over F to the axis-point residues) or call the ln 3 basis a conjecture.

4. **Sections 2 and 3, lines 64-66, 71, 85 (definitions). MUST-FIX. Inconsistent definition of the photon band.**
   - The paper defines s(k) = (1/2)tr U(k) with s = cos 3k_a on an axis. It then writes w_B = 2 arcsin sqrt(1 - s(l)^2) and F = {l : s(l) > 0}.
   - With these definitions the fold meets the axes at +-pi/6, not +-pi/3 as the paper states. I checked numerically: s(pi/6 e_a) = 0 and s(pi/3 e_a) = -1, the latter a U = -1 node.
   - The cited record (REGION.md, RESIDUE1.md) uses s(l/2) and w_B = 2 asin|v(l/2)|. The stated volume 4.9597 and the fold points at pi/3 hold only with the l/2.
   - Fix: write s(l/2) throughout, and explain why the photon is walked at half momentum (w_B = 2 omega(l/2)).

5. **Abstract, Section 2 line 71, Section 3 lines 83-85; Introduction "no regulator". MUST-FIX. "No regulator in it" is not justified.**
   - (a) Restricting the photon loop momentum to the first band F is itself a cutoff. The full-zone integral carries the six-point logarithm (per-axis coefficient -6.349 in RESIDUE1). The paper must justify physically why the loop is cut at the fold (an analytic sheet of w_B) and not taken over the zone. The cited REGION.md lists the cube and the cell as alternatives.
   - (b) The origin's term is (2/3 + ln[kappa^2/(xi^2 + 9p^2)])/(16 pi^2). It vanishes only because the readout (kappa, xi, p) = (3, 1.8, 0.8) satisfies kappa^2 = xi^2 + 9p^2 exactly. The record says "The setting and the readout point are put in". Define kappa, xi and p, and state that X depends on that choice.
   - (c) The finite-regulator ladder in the record (delta from -0.0106 to +0.0125 for mu from 0.1 to 0.0125; fits 0.0205 to 0.0209) and the unrun regulator-ladder arms should be reported.

6. **Section 3 and Table 1, line 108; Figure 1; abstract "converges on it". MUST-FIX. The convergence evidence is weaker than claimed, and the two campaigns' predictions contradict each other.**
   - Levels 3 and 4 differ only in depth (12 to 15). PRICE-FORM-2 derives that each +3 in depth multiplies the leading error by 1/8.
   - Applied to I3 and I4, Richardson gives I = -6.1356680 (A = 3.555474), which is 1.40e-4 in PV and 8.1e-5 in A short of 32/9.
   - For the depth sequence to end at 32/9 the ratio must be q of about 0.54. This is the value of PRICE-FORM-1 plant M7, and that stake's own text says a fast approach (q near 1/8) "stops near -6.13567".
   - So the research lead's two predictions (CONVERGES-TO-32/9 for PRICE-FORM-1 and IS-32/9 for PRICE-FORM-2) are mutually consistent only if the error that does not depend on depth is about 1.4e-4 in PV. That is not stated.
   - The record also says level 4 "does not yet pin the coefficient to 1e-5" (last step 1.4e-4, less than the 1.6e-4 remaining), and that a second instrument approaches from below (-6.13734 at its top level). Neither appears in the paper.
   - Fix: report both, state the error budget, and present 32/9 as within the present error, not converged upon.

7. **Section 5.3, PRICE-FORM-2, line 277. SHOULD-FIX. "IS-32/9 excludes every rational p/q != 32/9 with q < 111,111" is overstated by a factor of 2.**
   - IS-32/9 needs delta <= E_A <= 1e-6. A competing rational p/q is excluded only if |p/q - 32/9| >= 1/(9q) exceeds the combined 2 x 10^-6, which gives q < 55,556.
   - Also, A is defined only after assuming the ln 3 basis. Exclusions apply within that ansatz, not to forms involving sqrt3 (which appears in the residues), pi, or other logarithms.

8. **Introduction ("the picture"), Section 2 line 71, Conclusion. MUST-FIX (framing). The result is an instance of the Collins et al. problem, not a way around it.**
   - A cell-independent O(alpha) speed difference, c_e - c_gamma = -2.45e-3 at alpha = 1/105, is exactly the fine-tuning problem of [CPSUV]. Bounds [Hohensee, KR] exclude it by more than ten orders of magnitude.
   - "Giving light and the walker one small common allowance makes their speeds equal" is a tuned counterterm. "It does not grow when the paving stones are made smaller" is the problem, not a virtue.
   - Say so plainly. Also explain alpha = 1/105, which is not the physical value.

9. **Section 2 line 71. SHOULD-FIX. Irrelevant claim.**
   - "The cell's own width ... 3.25 to 3.71 Planck lengths ... from the entanglement per boundary cell (CELL1_RESULTS.md)" is unsupported in the paper, plays no role in the result, and invites rejection. Remove it.

10. **Section 3 "The axes agree" and the title, "alike in three directions". SHOULD-FIX. Equality on the axes is shown; isotropy is not.**
    - The proof that the three X_j are equal is one sentence pointing to an external record (RESIDUE3). Give it.
    - Equal values along the three axes do not by themselves mean the speed is the same in all directions. That needs the off-diagonal rank-2 terms to vanish (for example from the sign-flip and C3 symmetry of the T_d group). State that argument, or compute X along (1,1,1).
    - The Introduction's "the same whichever way the walker heads" is wider than what is computed.

11. **Section 3 lines 66-67. SHOULD-FIX. Key objects are undefined.**
    - Sigma's loop and contact terms, the vertices, the photon field ("couples to a photon ... walked by the same beat"), the "scalar-potential slot", g_j = A + B_j, the "readout point", and kappa, xi, p "in units of the regulator" are all undefined.
    - Without the Feynman rules, a reader cannot reproduce eq. (1) or check the Ward statements. At least an appendix with the action and the self-energy formula is needed.

12. **Results section 6 (lines 285-357) and abstract. MUST-FIX for a results paper.**
    - Nine of eleven subsections are "[pending]" with empty tables. Section 5 is a preregistration: branches, plants, predictions.
    - This is honestly labelled, but it is not a publishable results paper.
    - Either (a) publish the band price, its node analysis and the cuts table as a short paper with the closed form as a conjecture, and put the census and PRICE-FORM stakes in a separate registered-report submission; or (b) wait for the results.
    - Family 8, the one filled subsection, shows only that lists cut non-uniformly lose axis equality. "UNIFORM-FORCED" overstates that.

13. **Section 5 "Readings of one braid", Table 3 and line 165. NOTE.**
    - The cuts give the same U but different vertices at finite q (0.10 to 0.11). So the "price" belongs to the lattice action (the vertex placement), not to U. This is ordinary: different discretizations of the same free theory have different interacting renormalizations.
    - The language of "worlds", "readings of one braid", "conserved total" and "what that total leaves" is not standard and is not motivated physically. Define what physical question W6 answers. Credit Dittrich more directly if that is the motivation.

14. **Proposition 2 (speed). NOTE.**
    - The proof is correct and standard. The only assumption is that the eigenphase is non-degenerate.
    - The argument (Hellmann-Feynman bound by sum of hop weights) is the one in CJWW's eq. 5.17. Credit it as such, not only the result.

15. **Proposition 1 and Lemma 1. NOTE.** Correct but trivial (products of commuting exponentials, and relabelling). They need not be numbered propositions.

16. **Counts (Table 3). NOTE, verified.**
    - All entries recompute: 1/8/29/99/128 cuts; kind C 5/47/194/789/1,088; kind R 4/39/165/690/960. The last column is sum over j <= 3(m-5) of C(21, j): 1, 1,562, 82,160, 1,695,222, 2^21.
    - 16 palindromic cuts and 27 + 23 test worlds are correct.
    - The PRICE-FORM-1 inclusion-exclusion formula is correct for a pair-additive integrand: the X(empty) coefficient sums to 1 for every k, including k = 0 and 1.
    - The 11 single-step and 34 pair counts are correct.
    - The calibration integrals 48 ln(4/3) = 13.808739477685 and 30.69649688977 are correct.

17. **Numbers verified. NOTE.**
    - c0 = 0.0042217; X_F closed = 0.0205144390; PV* = -6.1358085.
    - A at levels 2, 3, 4 = 3.549110, 3.555384, 3.555463 (from PV). Gaps 6.4e-3, 1.7e-4, 9.3e-5. Level 4 is 6.4e-7 below the closed form in X.
    - Axis spreads 5.0e-9, 5.7e-9, 5.7e-9.
    - kappa = -0.810; c_e - c_gamma = kappa alpha/pi = -2.455e-3.
    - G_A = -1.5247157, G_delta,0 = -0.1056761.
    - Cuts table A values and gaps 1.8511e-3, 1.8539e-3, 2.162e-4, 2.279e-4.
    - Bar 8.8e-5 x 248.05 = 2.18e-2. Family 8 ratios 1.3e4 to 1.4e5.
    - Minor: the level-1 A is 3.5147, which the paper leaves out of Figure 1 without saying why.

18. **Prior art. SHOULD-FIX.** Missing:
    - Eon, Di Molfetta, Magnifico and Arrighi, "A relativistic discrete spacetime formulation of 3+1 QED", Quantum 7, 1179 (2023), arXiv:2205.03148. This is QED built on a Dirac quantum walk in 3+1D, the closest framework to "the walk interacting with its own light".
    - Sellapillay, Arrighi and Di Molfetta (1+1 QED, Sci. Rep. 2022).
    - Bisio, D'Ariano and Perinotti on QCA photons built from pairs of Weyl automata, and on deformed Lorentz symmetry in QCA (Ann. Phys. 2016; PRA 2016). These are relevant to w_B = 2 omega(l/2).
    - Arrighi, Nesme and Forets (3D Dirac walks); Farrelly and Short.
    - Gambini, Rastgoo and Pullin, the paper Polchinski comments on.
    - Mlodinow and Brun [MB2] is now in Phys. Rev. D: update the citation. Since MB2 already analyses the QED QCA's speed deviation and anisotropy, say clearly what is new relative to it.
    - [MO] lacks a title and journal. [Hohensee] lacks its journal (Phys. Rev. D 82, 076001 (2010)).

19. **Clarity. SHOULD-FIX.**
    - Undefined or idiosyncratic terms: "beat", "price", "band price", "dearest", "readings of one braid", "world", "word", "bits", "thirds", "F(p) the share of the beat's turn", "free mode", "class Z", "held census".
    - "F" is used for both the frame and the first band, and again for the turn share F(p).
    - The abstract is overloaded with campaign names (WORLDS-CENSUS-1, PRICE-FORM-1/2) that mean nothing to a journal reader.
    - The paper uses \begin{tikzpicture} without loading tikz explicitly. pgfplots loads it, which is fine.

20. **Section 1, "What kind of evidence". NOTE.** "Every cut is the same walk ... proved in Lean 4" is said of a one-line identity. Either drop the claim or cite the exact theorem name and commit.

## Recomputation files
- /tmp/claude-1000/-home-emoore-CIRISHolon/4066a70d-c28a-428f-932b-46e9476d96db/scratchpad/blind4/p4/chk.py (arithmetic)
- /tmp/claude-1000/-home-emoore-CIRISHolon/4066a70d-c28a-428f-932b-46e9476d96db/scratchpad/blind4/p4/beat.py (beat: axis values of s, frame half-trace)
- /tmp/claude-1000/-home-emoore-CIRISHolon/4066a70d-c28a-428f-932b-46e9476d96db/scratchpad/blind4/p4/arith2.txt (depth-Richardson extrapolation, required q, rational-exclusion bound)
