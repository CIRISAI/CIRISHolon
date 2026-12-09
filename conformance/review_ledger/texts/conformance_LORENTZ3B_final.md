<!-- Banked 2026-12-09 by the review ledger (area UNIFY_PAPERS). Provenance: session transcript of the reviewer agent (the review was not committed). Text unchanged below this line. -->
=== 2026-12-03T01:20:30.940Z
1. **Blocks freeze: GB2, the doubled zone and "period 4π" are false.** The draft says: "`W_P(l)` has period `4 pi` in each `l_j`", and "GB2 … at `l + 4 pi e_j` agree to `1e-12`".
   - The photon `w_B` is 4π periodic (shift error 3e-15). The integrand is not.
   - I ported `loop_impl` and `sigma_contact_l` to numpy at `nb=1` with `w_B` (`scratchpad/review3b/chk.py`, `per.py`). Points: random p in ±0.3, Z=0.83, l in ±3, none staked. Max |ΔI| at shifts of 2π / 4π / 8π:

     | list | axis | 2π | 4π | 8π |
     |---|---|---|---|---|
     | beat | 0 | 2.1 | 1.5 | 8e-15 |
     | beat | 1 | 1.4 | 1.4 | 6e-15 |
     | beat | 2 | 1.7 | 1.4 | 8e-15 |

     The beat integrand scale is about 0.8, so these are O(1) differences. The ½tr and σ components also differ at 4π (0.4 to 6.7).
   - Cause: the vertex's `X'(k_a + q_a/2)` has argument `alpha(p - l/2)`. A shift of `l` by 4π moves a half-hop (alpha 1/2) argument by π, so `X'` flips sign. The whole-hop (alpha 1) argument moves by 2π, so it does not flip. `V_j` mixes half and whole hops on axis j, so it is not periodic. The true period is 8π.
   - The single frame is also not 2π periodic on axes 0 and 1 (|ΔI| 0.11 to 0.14). Axis 2 and the 4π shifts agree to 3e-16.
   - The 8-image mean over `l + 2π ε` differs from `I(l)` by up to 0.05 in the components, so the doubled-zone frame integral need not equal LORENTZ1's.
   - Consequences:
     - GB2 as written fails on its own claims, so C1 is certain.
     - The sentence "On the single frame the integrand has period 2π and this equals LORENTZ1's integral" is false pointwise.
     - GB1 is not guaranteed to pass. Nothing shows the 4π-zone frame integral equals LORENTZ1's.
     - The integral over `[-2π,2π]^3` depends on where the zone is cut, because the integrand is not periodic on it. Soft points on the faces (`l = ±2π`, 7 of the 36 nodes have a component at ±π) have different values at -2π and +2π. Balls there straddle the cut.
   - Fix (the zone choice is Eric's): either integrate `[-4π,4π]^3`, or state the doubled zone as a definition and drop the periodicity claims. Replacement: "The integrand of the beat has period 8π in each `l_j` (the half-hop vertices flip sign under 4π); the photon phase `w_B` has period 4π. The loop integral runs over `[-4π,4π]^3` with measure `d^3l/(8π)^3`. GB2 plants: pointwise agreement at `l + 8π e_j` to 1e-12, and difference above 1e-3 at `l + 4π e_j` and at `l + 2π e_j` in at least one of 20 points."
   - If the 4π zone is kept, the counts must be justified separately. If 8π is the zone, the counts become 288 photon soft points and 2304 electron nodes, and 64 images of `l=0` and `l=p`.

2. **Blocks freeze: GB6 is justified by a symmetry the one-block loop does not have.** The draft says: "GB6 (axes). The three `delta_f,j` agree within `N` (the beat's screw symmetry, `3.3e-16`)."
   - The 3.3e-16 is the walk's screw residual. That symmetry is a k-dependent conjugation `W = R F_a(k)^†`, which also moves the beat window by one frame.
   - Test (`screw2.py`): I confirmed `U(kc) = W U(k) W^†` to 0. For the integrand, `I(σp,σl)` against `W(p) I(p,l) W(p)^†` differs by 0.55 to 1.4 against |I| of 0.7 to 2.0, for either sign of `R`.
   - A photon field constant over a window that starts at the A|C cut is not invariant under moving the window. So agreement of the three axes is not forced pointwise. Whether it holds after integration is unknown.
   - Not a vacuous gate: it can fail, and then C1 follows without anything wrong with the idea.
   - Replacement: "GB6 (axes) is a measured result, not a symmetry gate: the three `delta_f,j` are reported with their spread. The walk's screw symmetry is a conjugation by `W(k)` that shifts the beat window by one frame, and the one-field-per-beat loop is not covariant under it pointwise (residual 0.5 to 1.4). If the spread exceeds `N`, `D_P` is reported per axis and the mean is not graded (C6)."
   - This needs a new outcome. Under the draft, a spread above `N` gives C1 and no reading.

3. **Blocks freeze: GB4 cannot fail.** The draft says: "GB4 (closing). Inside and outside closings of the one-block form agree pointwise to `1e-12`."
   - In `lorentz3.rs`, `c_hole(…, _closing, …)` ignores its closing argument, and the file's own comment says "Outside returns the Inside value". At `nb=1`, `loop_impl` therefore gives identical Inside and Outside.
   - PB4 (`swap_closing`) swaps particle and hole roles, not the closing. GB4 is then neither decidable nor convicted by its plant.
   - Replacement: "GB4: the one-block integrand at `w_B` equals an independent closed form (the `lorentz.rs` Outside expression `t g` with `w -> w_B`) pointwise to 1e-12 at 20 random `(l,p)`. PB4 swaps the assignment and must differ by more than 1e-3."

4. **Should fix: PB3 does not convict GB3.** The draft says: "PB3 contact dropped. Convicts GB3 through the integrated `Sigma(1,0)`".
   - GB3 is the pointwise `ward_residual_l`, which has no contact term. Dropping the contact cannot change it.
   - The frozen stake's pure-gauge factorisation (G2), which does involve the contact, is not carried into this draft.
   - Replacement: "PB3 convicts GB9 (pure-gauge factorisation of LORENTZ3_STAKE G2, `gauge_l` on the one-block form, 1e-6 at mu = 0.2). GB3 is Ward on the vertices only."

5. **Should fix: GB5's two clauses.** The draft says: "at most 0.25 of its value at `mu = 0.2`" and "The `1/mu` coefficient of the diagnostic fit `{1/mu, 1, mu, mu ln mu}` of `A` is within `N_A` of zero."
   - The 0.25 is not derived. The leading expectation is `(1-Z)` scaling times the slow growth of A. `(1-e^{-0.075})/(1-e^{-0.6}) = 0.160`, and the frame's analogue is `0.136 × 1.127 = 0.153`, matching the stated ratio. So 0.25 passes any A growth up to a factor 1.56 over a factor 8 in mu. A 1/mu term only needs to be about 8-fold to be seen, so a smaller 1/mu term hides under the bar.
   - The 1/μ coefficient clause fails on the single frame. Fitting LORENTZ1's own A (0.1786648, 0.1707919, 0.1639787, 0.1585553) with this basis gives a 1/μ coefficient of 2.1e-4. The cause is that the fit omits the `ln(1/μ)` term that G3 stakes at about 0.0127. Four points and four parameters give an exact interpolation, so the coefficient is an artifact, roughly 2e-4 against an N_A near 1e-6 to 1e-5.
   - Replacement: "GB5: ratio `<= 0.160 × 1.2 = 0.19` (the `(1-Z)` ratio times a 20 percent growth of A over the range). The `1/mu` coefficient is gated as at most 3 times the single frame's value from the same fit on GB1's output (2.1e-4)."

6. **Should fix: PB1's detection rule is not decided by its threshold.** The draft says: "`A` at `mu = 0.1` exceeds twice `A` at `mu = 0.2` in size, or boxes at the depth cap appear".
   - Arm F's measured ratio was 4.224/1.945 = 2.17, barely over 2. The staked unfolded photon could land just under 2 while still carrying the aliased surface, so the plant would pass undetected.
   - Replacement: "PB1 is detected if boxes at the depth cap appear outside the balls, or if the `1/mu` coefficient of the GB5 diagnostic fit exceeds the GB5 bar."
   - The aliased-surface claim itself is correct. With `w_B` and `Omega` both in `[0,π]`, `w_B + Omega = 2π` needs both equal to π. `w_B = π` is the surface `s = 0`, but `Omega = π` is only at isolated gap-π nodes, so the intersection is isolated. The same holds at 0 mod 2π.

7. **Should fix: the outcomes have overlap and gaps.**
   - If `N > 0.5 D_1`, a `D_P` in `(0.5D_1, N]` is both C4 and C5. Add: "C4 takes precedence."
   - If the fit-acceptance rule (three-term against four-term, 1e-3) fails, no outcome applies. Add: "A fit that is not accepted is C1."
   - The frozen stake's "a central value within N of an edge is reported on the edge" is not carried over. Add it.
   - Cell edges 0.0698249 and 0.0387916 check out against `D_1 = 0.0775832`.

8. **Note: the folding claim in (c) is correct but the text overstates it.** The draft says: "it is LORENTZ1's photon exactly."
   - Verified: `s` is real (unitary with det 1, imaginary part 1e-16).
   - On `frame_list` with random `l`, `1-s² = S1-S2+S3 = 1 - prod cos²(l_j/2)` to 12 digits. On the beat they differ (0.062 against 0.72).
   - Inside `[-π,π]^3` on the single frame, `s = prod cos ≥ 0`, so `ω ≤ π/2` and the fold is trivial there. The fold acts only on the doubled-zone images, where `s < 0` and `w_B = 2π - 2ω`.
   - Replacement: "On the single frame inside the cell the folded `w_B` equals LORENTZ1's `w`; on the images `l + 2π ε` it differs from the unfolded `2 omega_P(l/2)` and is a convention (the positive-frequency branch), not a derived fact."
   - Kink: the surface `s = 0` (`ω = π/2`, `w_B = π`) is a 2D kink where `w_B` is continuous but not smooth. The cubature convergence there is lower order and should be reported.

9. **Note: the soft-point counts hold only for a 4π cell.**
   - Verified by root-finding: `U_P` is 2π periodic in k (error 5e-16). It has 36 nodes in one period (14 with `s = +1`, 22 with `s = -1`), 7 of them on the face `k = -π`.
   - Near a node, `sqrt(1-s²)/|δk| = 0.986, 0.999, 1.0002` at distances 1e-1, 1e-2, 1e-3. This is linear, so each node is a 1/r point singularity and integrable in 3D.
   - 36 photon points `l = 2k_n` and 288 electron points (8 images of 36) hold in `[-2π,2π]^3` only as counts per 4π cell. Item 1 makes them 288 and 2304 on the true period.
   - The "324 centres plus `l=0`, `l=p`" double-counts: `l = 0` is `k_n = 0`, one of the 36, and `l = p` is the origin image in the 288.
   - Replacement: "The list of centres is the union of the photon points `2k_n` and the electron points `p - k_n + 2π ε`, with `l = 0` and `l = p` among them, each counted once."

10. **Should fix: section 5 overclaims.** The draft says: "It decides whether a beat with one photon field per beat has a one-loop electron with a finite speed shift, and what that shift is against the single frame's."
    - The shift is a property of the filling (beat lower band, which amendment 3 shows is the frame's upper band over 0.822 of the zone on equal frames), the beat clock, and the window alignment (item 2). C2 does not say "the cycling does not help", only that this pairing does not help.
    - GB1 runs the single frame as a one-frame block. It does not test the cross-frame vertices or the beat contact pairs at all.
    - The only certificate in the draft that touches the multi-frame vertices is the pointwise Ward residual in GB3.
    - Replacement: "It reports the speed shift of this specific pairing: the beat's lower band filled, light on the beat clock folded into [0, π], one field per beat with the window cut at the list's start. A result in C2 to C5 is about this pairing and not about the cycling alone."
    - Also add a certificate for the multi-frame code: `triple_list` as one block with a photon that reduces to the single frame, or state that none exists for the beat clock. On equal frames the beat-clock photon has about three times the frame frequency, so this pairing does not reproduce the single frame by design.

**Verdict: do not freeze.** Items 1 to 3 each make a gate fail or make it unable to fail as written. Item 1 means the pointwise definition of the integral is not settled, and the periodicity and zone choices are Eric's. Items 4 to 10 are wording and gate fixes that can go in the same edit.

All checks are in `/tmp/claude-1000/-home-emoore-CIRISHolon/4066a70d-c28a-428f-932b-46e9476d96db/scratchpad/review3b/`. The sources I read are `LORENTZ3B_STAKE.md`, `LORENTZ3_AMEND3.md` and the engine's `lorentz3.rs` and `lorentz.rs` in the `wt-mass` worktree. No repo file was edited and no loop integral was computed.

