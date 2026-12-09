<!-- Banked 2026-12-09 by the review ledger (area UNIFY_PAPERS). Provenance: session transcript of the reviewer agent (the review was not committed). Text unchanged below this line. -->
=== 2026-12-03T19:12:29.875Z
**Verdict: do not freeze draft 1.** Three blocking findings (B1 to B3) and four more fixes for the same edit (B4 to B7). The table, R3's vertex table and the A column are right.

The full report, with replacement sentences for each finding, is at `/tmp/claude-1000/-home-emoore-CIRISHolon/4066a70d-c28a-428f-932b-46e9476d96db/scratchpad/review1r/REPORT.md`.

**Checked and correct**
- **Normalisation:** it holds by hand. A = -∫a gives +G_A and B = +∫b gives -G_B, since ∫ds/s = -ln μ. The unshifted A is (1-3)/8 per unit, which is -2.
- **d/dz of the kernel:** it is 1/(8s³)·1, independent of n. The -φ_out M φ_in term contributes +1, so A = (1-m)/8 is right.
- **R3's vertex table:** I re-derived all twelve entries by hand, and they match. m = 3, 2, 2, 1.
- **Numerics:** A·8 = -2, -1, -1, 0 at the origin for three different n. At the seven other points s³·density scales as s or s³ in every direction tried, so the s^-3 coefficient is zero there, as predicted.

**Blocking**
- **B1: "the shift enters exactly" is false in f64.** sin(π) = 1.2e-16 and cos(π/2) = 6e-17, so every constant that should be exactly 0 becomes about 1e-16. The Laurent series then have a spurious leading coefficient at s^0, and their quotients and square roots are garbage. This breaks every shifted image and every point of R2. The fix is to hold the constant angles as exact multiples of π/4 and take their sin and cos from an exact table.
- **B2: P1 cannot fire.** The contact term is O(s^-1) and never reaches s^-3. I ran B with and without it, on the unshifted and axis-0 images, and the results are identical. I propose dropping the vertex term `so M si` instead, which sends A to +1 on every image. "Contact dropped changes nothing" can be staked as its own control.
- **B3: R4 is not executable.** The f64 referee returns L and S, not derivatives, and the sentence forbids differences. A difference cannot reach 1e-9 anyway, and no tolerance is given at s = 1e-2. The report proposes a split. Value parts are compared with the referee, and dual parts with the 45-digit `loc.parts`. Both are checked at the origin's four images only.

**Must also fix**
- **B4: R3 does not explain the B column.** The pattern is B_j = A - 2 when axis j is shifted, and R3 gives no argument for it. The B density also depends on direction: unshifted, 8·g_B,j = 4 - 6n_j², and the whole numbers appear only after averaging over the sphere. The stake should say B is staked by R1 alone, or stake those per-direction forms.
- **B5: no met/missed rule for R2 to R4.** "Lowest power present" needs a threshold. I observed s^-2 at points 1, 2, 7 and at point 4 on its shifted images, and s^0 at points 3, 5, 6 and at point 4 unshifted. The prediction's "fall as s" holds only for the first group.
- **B6: B_j's sign convention is never defined.** The stake also needs a definition of dv_j/dp_j and a rule that the imaginary part is reported.
- **B7: the grid must avoid n_0 = 0 and n_1 = 0.** Trapezoid nodes φ = 2πk/48 hit both, and there 1-q is the zero series. Use a half-offset φ_k, and fix the branch of each square root.

**Minor, as asked**
- **P3:** "Origin unchanged" holds, because the product terms are a relative s² effect. It should be restricted to the origin, since q' can exceed 1 elsewhere.
- **P2:** A moves to -1.04, not "leaves -1" in a testable sense, so it needs a stated value and tolerance.
- **G4:** it duplicates R1. I propose a per-direction check against `loc.dens` instead.
- **G3:** (24, 48) is exact, because g is a quadratic polynomial in n at the origin and zero elsewhere. R1 at 1e-9 and G2/G3 at 1e-12 are reachable once B1 is fixed.
- **R4:** I could not check `L1PIECE_PHASE`, since it is outside the files I was allowed.

=== 2026-12-03T19:25:21.384Z
**Verdict: not yet. Freeze after the four blocking edits C1 to C4.** The full report, with replacement sentences, is at `/tmp/claude-1000/-home-emoore-CIRISHolon/4066a70d-c28a-428f-932b-46e9476d96db/scratchpad/review1r/REPORT2.md`. I computed nothing on the blind lists.

**What holds**
- **Arithmetic of the law:** the law reproduces both seen tables: single frame -2, -1, -1, 0, and beat P 2/3 and -10/9. It also gives 14/9 for the periodic zone on beat P.
- **b_j factor:** 0.5/v_j on the half trace equals the probe's 0.25/v_j on the full trace.
- **Signs:** G_A = +∫s³a and G_B = -∫s³b agree with `big_a_img_ls`, `big_b_img_ls` and the tool.
- **The 2e-3 bar:** I computed the finite-μ bias at 45 digits on the single frame at s = 4e-3, 2e-3, 1e-3. It is about 1e-7 of the unit after extrapolation. The bar is 5000 times the seen worst of 4e-7 and 10 times the G2/G3/G4 bars, so it is fair though not tight.
- **Linear-interpolation weight:** the image weight Π cos²((l_a+2π)/4) = Π sin²(l_a/4) is order s², so no logarithm. That claim is correct.
- **P1's loop:** `loop_impl` builds its own vertices from `sub_terms`, so dropping a sub-step in `vertex_spatial_l_opt` leaves the loop unchanged, as the plant assumes.

**Blocking**
- **C1: section 3 says "every shifted image", which is false for the single frame.** A shift on axis 2 alone changes nothing (κ_2 = -1). At 45 digits, image (0,0,1) gives A = -2 and the same B as the unshifted image. So only the 6 images with e_0 or e_1 = 1 are affected, not 7.
  - R2's "sixteen entries" is also wrong. The tool runs 32 single-frame entries, and the 16 with e_2 = 1 were never seen.
- **C2: R3's scope rule can be dodged, and the tool does not implement it as stated.**
  - Scope is decided at one direction with a 1e-6 form test, and only the out-vertex defines κ. On non-palindromic lists the law needs the in-vertex too, since the product κ_out·κ_in is not κ_out².
  - Up to a quarter of the images can be dropped silently, and the tool prints "R1 MET" from the in-scope worst difference alone, so a list with all eight images outside would pass.
  - "Read on the rest" and "not general" are two outcomes at once.
  - The report's replacement fixes scope from strengths at three directions, written to a file before any coefficient is computed. All images are run regardless. R1 is Met only if every image is in scope and agrees.
- **C3: the tool does not compile at HEAD.** `sig_diff_point` is in no committed source; I got E0432 building the probe in `wt-1q`. G1 cites that function, so as written it is only a citation and cannot fail. Commit the function and make G1 build and reproduce the seen lists.
- **C4: R4 has no verdict words, and its fall test can fire on noise.**
  - The fall test covers every entry above 1e-9, which is f64 noise. Use 1e-5.
  - The 1e-2 bar was set from single-frame values around 3e-3. POINTS has not been run on beat P, so say the bar is fixed before that run.
  - R2's "no reading" is a third outcome. Call it a gate: failure stops the campaign.

**Section 3 and P1**
- **"No term is negative"** assumes |κ| ≤ 1, which is not shown.
- **"If and only if w_e = 0"** holds only for constant weights. The interpolation weight is O(s²), so state the condition as w_e = O(s^ε) at the point.
- **P1's "1.5":** this is the law's G_δ,0 against 0. R1 compares G_A and G_B, so every compared entry is off by 0.75, and the stake should say that.
- **P3:** it is sound, but it is only read where R1 is met.

**Minor**
- **triple_list:** it is run as a seventh list, and its G_A is already seen.
- **G3:** it should cover the blind lists, not only the seen ones.
- **N and κ:** define N as the number of distinct frame labels, and say κ is real with its sign unused.

