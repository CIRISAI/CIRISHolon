<!-- Banked 2026-12-09 by the review ledger (area UNIFY_PAPERS). Provenance: session transcript of the reviewer agent (the review was not committed). Text unchanged below this line. -->
=== 2026-12-02T22:04:01.616Z
Review of `conformance/unify/LORENTZ3_STAKE.md`. Four items are BLOCKING (1a, 1b second part, 1d, 4), and two more are BLOCKING-adjacent (1e, 3).

**Numerical checks.** The code is in `/tmp/lz3chk/c.rs` and `/tmp/lz3chk/d.rs`. They are std-only copies of `step`, `sub_terms`, `vertex_phi_frame` and `walk_matrix`, run on beat P. There are no loop integrals.
- Test point: k = (0.83, -1.27, 0.41), q = (0.31, -0.22, 0.27).
- Ward with per-sub-step `qhat_s`: residual 2.4e-16.
- Variant "one 4 sin(q/4) per axis" with vertex cos(q/4)·T_s on the alpha = 1 hops: residual 2.0e-16.
  - It telescopes because 4 sin(q/4) cos(q/4) = 2 sin(q/2), so the product `qhat`·V is the same.
  - The vertex itself differs, so it fails G1 against LORENTZ1.
- Frame-resolved Ward (see 1a): residual 9e-16 with one sign convention, 2.3 with the other.
- Reversal: Rv(k) = P(-k)^-1 to 1.1e-16 at k = (0.4, -0.9, 1.7).
- Floquet-aliased channel: a scan of the sum of the electron's per-beat phase at -l and 3w(l) (see 1d).

1. The writer's doubts.
 - **(a) BLOCKING. The photon's time structure is not codable as written.**
   - "D(m-m') at fugacity z" leaves three points open. All three must be stated:
     - (i) The sum over beats. The vertex time separation is tau = 3·Δn + (position difference), so the Δn ≥ 1 terms need D(tau) at tau ≥ 3.
     - (ii) The Δn = 0, m ≠ m' terms need both time orderings.
     - (iii) m is a label, and `beat_rev_list` keeps labels with their blocks. Rv's matrix order is therefore labels 2, 1, 0. tau must be taken from time position in the list, never from the label. In the forward list label 0 is the last frame in time.
   - Suggested text: "tau is the number of frames elapsed between the two vertices, counted from list position (leftmost entry latest); D(tau) = e^{-i w |tau|}/(4 sin(w/2)); the frame fugacity z^(frames elapsed) multiplies the electron line."
   - Gauge consistency with `vertex_phi_frame` holds, but the convention must be in the text. With phi_m on the time link after frame m, a gauge function that is constant per frame has spatial shift qhat_s·c_m and temporal shift (c_m - c_{m-1}). The telescoped sum then gives c_2·U(k+q) - c_{-1}·U(k) to 9e-16. The opposite sign fails by 2.3.
   - The frame-resolved Ward residual (G2) must use this convention.
   - The reduction to LORENTZ1 on `frame_list` is exact: only m = m' = 0 appears and tau = Δn. It is covered by G1.
   - There is also a missing item in section 9: the scalar seagull. LORENTZ1 has it as "+(1/2)U(p)". For the beat it is a per-frame second-order term at W_m. Add `contact_phi_frame` (MINOR).
 - **(a2) BLOCKING. There is an on-shell Floquet-aliased channel.**
   - The self-energy has electron-plus-photon poles where omega_P(-l) + 3w(l) is congruent to 0 mod 2pi. A beat is 3 frames, so the photon phase per beat is 3w.
   - The scan (200 steps along each ray) finds the crossing along every ray tried: along (1,0,0) at |l| = 1.68, along (1,1,1) at 1.107, along (0.3,-0.7,0.5) at 1.38.
   - The single frame's omega + w reaches 2pi only at the zone corner, 6.28. On the beat the sum reaches 12.6 along the axis and 9.2 to 10.8 on the other two rays.
   - If the matrix element does not vanish on that surface, dSigma/dZ has a 2D resonance and A diverges like 1/mu. The fit {1, mu, mu ln mu, mu^2} and "loop real" then fail.
   - This is not a node singularity, so G6 does not cover it. G6 and section 3 must name this surface.
   - The nonzero shift on LORENTZ2's cos(w/2) factor does not help here, because that factor vanishes at w = pi, not on this surface.
   - Replacement for section 3 and G6: "The beat has a frame-aliased channel, omega_P(-l) + 3 w(l) = 0 mod 2pi, a 2D surface in the zone (not present on the single frame). The instrument reports the integrand's weight on this surface and the 1/mu coefficient of A; a 1/mu term in A is B1."
 - **(b) The link field.** The per-sub-step vertex is right, and the Ward identity is exact.
   - The stake's remark on the "Not run" variant is correct, and it can be derived directly. The alpha = 1 hop crosses two half-cell links at ±1/4 about the hop midpoint. Their average phase gives cos(q/4)·X'(mid), with link momentum 4 sin(q/4).
   - The variant is therefore the same product as the draft's choice.
   - The sentence "its Peierls phase is the sum of their phases" in the first paragraph of section 1 contradicts "the average of its two links" in the Not-run paragraph. Say "one link of length alpha".
   - The photon in `photon_omega` uses sin²(l_j/2) on every axis. LORENTZ1's fermion link on axes 0 and 1 is half-cell. The draft inherits that mismatch. State it in one line, since on the beat every axis has both hop lengths.
 - **(b2) BLOCKING. The B_j definition breaks if a node shift is allowed.**
   - Section 4 says the shift of the origin node along (1,1,1) is allowed on the beat. Then the sigma part of Sigma(Z,0) is nonzero.
   - B_j = -(1/2) tr(s_j Sigma(Z_B,p))/(i v_j(p)) divides a constant by v_j, which is of order 0.8·mu·3. That gives 1/mu.
   - Replacement: "B_j uses the part of Sigma odd in p: [tr(s_j Sigma(Z_B,+p)) - tr(s_j Sigma(Z_B,-p))]/(2·2i·v_j(p))."
   - On the single frame the p-independent part vanishes exactly, so the definition reduces to LORENTZ1's and G1 is unaffected.
 - **(c) Photon speed.** Leaving it unstaked is acceptable only if the text says so.
   - In arm F the photon is the same photon, speed 1 per frame, so c_gamma = 1 at tree level.
   - The renormalisation is kappa_gamma, and T1 does not apply on the beat.
   - Add to section 7: "The branches grade D_P, the electron's shift alone. kappa_gamma enters kappa = kappa_gamma - 4 pi^2 D_P and is reported, not branched."
   - Sections 7 and 8 currently describe B4 as "removes the slowing", which is only true if kappa_gamma is at its floor.
 - **(d) G6.** The nodes are not singular for mu > 0. With Z real and below 1, the denominators are of order 3·mu at gap-0 nodes. At gap-pi nodes they are about 2.
   - They are soft peaks of width mu, integrable in 3D. The origin's own pair at l = 0 and l = p is the only real singular region.
   - The ball rule is well defined for the origin's centres.
   - For other nodes the radius is up to 0.45 times the distance to the nearest other centre, which is a large volume. "Contribution exceeds N" then flags volume, not structure.
   - Replacement: cap every ball at 0.45·mu. Report each ball's contribution against the contribution of an equal-volume ball at a regular point.
 - **(e) Reversal.** The free identity holds, so omega_Rv(k) = omega_P(-k) and the free speeds are equal.
   - The interacting map is the inverse, with k to -k and the sigma_y conjugation. For SU(2), sigma_y U* sigma_y = U holds for any list.
   - This maps the P theory to the Rv theory if the integrand is covariant. I did not verify that. If it is, the sector-odd speed shift is zero identically at one loop.
   - The node shift would then satisfy p*_rev = -p*_fwd. Its sector-even part is zero and its sector-odd part is 2·d_fwd.
   - The test is pointwise: compare the integrand of Rv at (Z,p,l) with the transform of P's at (-p,-l), at a few points, with no integration.
   - Add it as gate G8. If it passes, sub-branch "a" is a gate result and sub-branch "b" cannot occur for the speeds.
   - Replacement: "G8 (reversal covariance): the Rv integrand equals the CPT image of the P integrand at 20 random (l,p), to 1e-12. If G8 passes, odd_j = 0 for the speeds by symmetry and the arm tests only the node shift."
   - My quick relation V_Rv = P(k')^-1 V_P P(k'+q)^-1 (per axis, unit weights) failed (residual 0.23 to 0.48). It needs per-sub-step weights, so it is not a statement I rely on.
 - **(f) Arm B photon.** The text does not give D_B.
   - It needs the sentence "D_B(Δn) = e^{-i w_P |Δn|} cos(w_P/2)/(2 sin w_P)", or whatever normalisation is intended, written out.
   - w_P = 2·omega_P(l/2) can reach 2pi.
   - The 1/(4 sin(w/2)) of arm F does not carry over where omega_P(l/2) = pi.
   - It must say the field is the whole-beat field, so the vertices are `vertex_spatial_l` and `vertex_phi_l`, and G2 is the plain one.
   - It has the same aliased channel as 1(a2).

2. Branches.
 - The thresholds sit on the 0.9·D_1 and 0.5·D_1 cell edges and cover all D_P. A negative D_P beyond N goes to B3, and D_P above D_1 goes to B2.
 - B1 must take precedence. Write "B2 to B5 apply only if B1 is not taken."
 - "Within 10 percent" and "a factor of 2" are decided on the central value without N.
   - Fix: "A central value within N of 0.9·D_1 or 0.5·D_1 is reported as lying on the edge; the branch letter is set by the central value."
 - B4 and the sub-branches are against N, which is defined. N is numerical only. Add "N does not include the ball truncation or the aliased channel."
 - The numbering order (B5 listed before B3) is confusing. MINOR.

3. Gates and plants.
 - **G5.** It is guaranteed by the screw symmetry, so it is a gate, not a result. The exceptions are O(mu) from W = R·F_a(p)† differing from R, which dies in the extrapolation, and cubature noise.
 - **G3.** The coefficient 1/(8pi²) is the Feynman-gauge value, as in LORENTZ2. LORENTZ1's measured coefficient is 0.01394, about 10 percent above, so the 15 percent bar is tight but workable. The ratio of coefficients is normalisation-independent, since Z - 1 = -3·mu and Sigma_beat = 3·Sigma_frame.
 - Plants:
   - P1 and P3 both convict G2. Nothing convicts G1, G3, G4, G6, G7.
   - P2 cites "G7's companion screw gate". There is no screw gate. G7 is the reversal identity.
   - P4 convicts no gate.
   - Replacement: add plants for G3 (swap inside and outside closing), for G2 (drop the Δn ≥ 1 photon terms) and for G8, and name the gate each convicts.

4. Reading the result more strongly than it is.
 - The stake's section 8 never says that QED alone is not the frame's content.
   - LORENTZ2's partners take the single frame from 0.0776 to 0.1661.
   - The laboratory bounds are about 5e-21, with Δc = kappa·alpha/pi, about 9e-3 for the single frame.
   - Any finite factor reduction (B5, B3) leaves 15 to 16 orders above the bounds. B4 at noise N of about 1e-4 per e² is still about 14 orders above.
   - Only an exact zero by symmetry (a theorem, or zero to machine floor) would matter.
 - Replacement for the end of section 8:
   - "Against the laboratory bounds (5e-21) only an exact zero matters. B3, B5 and a B4 at the instrument's floor leave the electron's shift 14 or more orders above them. QED alone is not the frame's content: the partners more than double the single frame's slowing."
   - Also replace "B4 says the beat removes the one-loop slowing at this order" with a statement bounded by N and kappa_gamma.

5. Hedging and drafting words.
 - "Not yet reviewed" in the header.
 - "is not known to be zero" and "with whatever it gives" in section 3.
 - "Reason it is primary" is a justification inside the definition, not a stake.
 - "Nothing is staked about the sign or size of the odd part" and "No value of D_P is predicted" are honest, but the first reads as hedging while the second belongs with the stakes in section 7.
 - No durations.

