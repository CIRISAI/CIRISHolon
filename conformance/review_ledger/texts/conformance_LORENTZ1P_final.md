<!-- Banked 2026-12-09 by the review ledger (area UNIFY_PAPERS). Provenance: session transcript of the reviewer agent (the review was not committed). Text unchanged below this line. -->
=== 2026-12-03T01:33:26.491Z
1. **Should fix, §1: the periodicity premise is wrong.**
   - Sentence: "Because the photon phase and the frame matrix have period `2 pi`, this equals the integral over LORENTZ1's cube of the mean of the integrand over its eight images".
   - The mean-of-images form needs the integrand `f` to have period 4π in every `l_j`. The shift [-2π,2π]→[-π,3π] needs it, and so does `g` being 2π-periodic. The photon phase and the frame matrix being 2π-periodic would not give either. The 4π period comes from the half-angle vertices and contacts.
   - Evidence: I ported the integrand (reviewer 3b's port) and tested it at z=0.93, random p and random l. The shift by 4π gave a difference of 1e-16 to 1e-17 on all three axes, contact included. Then `g(l+2π e_j) − g(l)` was 1e-17 to 1e-18 on all three axes. (a) and (b) therefore hold, but not for the stated reason.
   - Replacement: "The photon phase has period 2π, and the integrand `f` as a whole, vertices and contact included, has period 4π in every `l_j` (the half-angle hop arguments; PG2 checks it). The [-2π,2π]^3 integral therefore equals the integral over LORENTZ1's cube of the eight-image mean."

2. **Should fix, §0, PG2 and PP1: the axis-2 images are exact duplicates.**
   - Sentences: "a shift of `l_j` by `2 pi` turns that argument by a quarter"; "`f(l + 2 pi e_j) - f(l)` exceeds `1e-3`"; "at `l` and at `l + 2 pi e_j` differs by 0.11 to 0.30".
   - `f(l+2π e_2) = f(l)` to 3e-17 at every point I tried. The whole-step axis has α=1 and the half-angle sign flips cancel, so only axes 0 and 1 are non-trivial. The eight images are really four, each counted twice.
   - Consequences: PG2's "exceeds 1e-3" cannot hold on axis 2 (the sentence is silent on which axes). The `192` bound is stated as eight times 24. PP1's detection runs only through axes 0 and 1.
   - Replacement: "`f` has period 2π in `l_3` exactly (the images `eps_3 = 0` and `1` are identical) and period 4π, not 2π, in `l_1`, `l_2`. PG2: on axes 1 and 2 `f(l+2π e_j) − f(l)` exceeds `1e-3` at one or more points; on axis 3 it vanishes to `1e-12`."

3. **Should fix, §1 position-space sentence: it overclaims.**
   - Sentence: "the photon living on whole cells and coupling to hops whose midpoints lie a whole number of cells apart".
   - Averaging the images turns the photon propagator `D_n` (nonzero only at whole-cell separations `n`) into `Σ_n D_n sinc(2π(d−n))` over the 4π zone. This is exactly `D_d` at integer separation `d` and 0 at half-integer separation.
   - Hops on different axes sit at quarter offsets. An A-hop midpoint is at `x0 ± 1/4`, while the walker position on that axis for the C-hop vertex is `x0 ± 1/2`. The separation is 1/4, which gets a nonzero sinc weight (0.45 for d=1/4). The whole-step C midpoint (±1/2 on axis 3) is also half a cell from every other vertex's axis-3 coordinate. So the sentence is false as a literal rule.
   - Replacement: "In position space the photon propagator is the whole-cell one, evaluated at the half-cell hop midpoints by band-limited interpolation on the 4π zone: it is exact at whole-cell separations and zero at half-cell separations, with a sinc weight at quarter-cell separations. The centred cut is the same interpolation on the 2π zone." Also state that the weight is `d^3l/(4π)^3` (a mean), so the photon is counted once per cell. The unnormalised 4π integral would be 8 times larger.

4. **Note, (a): no extra singular points.**
   - At z=0.97 and p=0.07 e_0, 1500 points per image, including points within 1e-6 of the faces, none with distance to 0 or p below 0.3: |f| ≤ 0.70, finite on the cube faces (a few points hit a rounding-level arcsin domain NaN at the faces, which Rust guards).
   - All eight images blow up at l=0 and l=p with growth rates of the same order (|f| grows about 1/r), so the shared ball centres are right. The strengths differ per image, by up to about 3 near 0 (from 197 to 38 at r=0.02). The ball partition acts on the mean `g`, so this is harmless, but "same strength" must not be claimed.

5. **Note, (d): p is not ambiguous.**
   - `f(p+2π e_j, l) = f(p, l)` to 1e-16 on every axis, so `Σ_P` is a 2π-periodic function of p. This is a further argument for the 4π zone and could be stated in §1.
   - `f(p+2π, l+2π) − f(p, l)` is 0.005 to 0.16 on axes 0 and 1, so the 4π zone is what makes p unambiguous.

6. **Should fix, (e) PP2: it is not a plant.**
   - Sentence: "If `D_1P` equals `D_1` within `N` the plant and the run are indistinguishable".
   - A plant must be a defect that some gate convicts. PP2 is PG1's positive control, and the stake itself says it may equal the run. Z1 lists only PP1 and PP3, so PP2 is dead text.
   - Replacement: rename it "Control C1: the `eps = 0` image alone is LORENTZ1 and is held by PG1; it is not a plant, and `D_1P = D_1` within `N` is outcome Z2." Add a real plant for the missing coverage in finding 7.

7. **Should fix, (e) gate coverage: nothing tests the image sum against the direct [-2π,2π]^3 integral.**
   - PG2 is pointwise periodicity only, and a wrong-but-periodic average would pass. For example, a mean of images that also shifts the ball centres, or images that omit the contact term, can give a `g` that is still periodic.
   - Add "PG6 (the identity): at `mu = 1` (not a staked point) and loose tolerance `1e-4`, the direct cubature of `f` on [-2π,2π]^3 over `(4π)^3` and the image form agree to `1e-6`; and `f(p+2π e_j) = f(p)` at 20 points to `1e-12`." Add a plant that drops the contact in the image path (convicted by PG6).

8. **Should fix, (e) PG3: the 0.19 bar is not derived.**
   - Sentence: "at most `0.19` of its value at `mu = 0.2` ... allows `A` to grow by `1.4`".
   - The growth bar is 0.19/0.136 = 1.397. A pure log slope of 0.0139 over ln(0.2/0.025)=2.08 gives growth of about 1.17 (a log slope of 1/(8π²) gives about 1.17 as well), while LORENTZ1 measured 1.127. The 1.4 is a round margin, and it is not tied to the 1/mu aliased term the gate is meant to catch.
   - A 1/mu term of coefficient c gives `A(0.025) − A(0.2) ≈ 35 c`. The bar admits c up to about 1.5e-3 (a tenth of A at 0.2 over 40), which is roughly a tenth of the log's weight at the mu=0.025 end.
   - Replacement: "...at most `0.19`: the bar is the log-only growth `1.17` (from the `1/(8 pi^2)` coefficient and `A(0.2)`) times a margin of `1.2`; a `1/mu` term of coefficient above `1.5e-3` fails it." Define the ratio as a ratio of absolute values.

9. **Note, (e) PG5: the 192 bar is arbitrary.**
   - Since `g` is one integrand and all images share the same singular centres, capped boxes should be about the count of one image, not eight times it. 192 lets a defect through.
   - Replacement: "fails if more than `24 + 24` ..." or report-only. With finding 2, the multiplicity is 4, not 8.

10. **Should fix, (f) outcomes: exhaustive and exclusive, but Z3's label is wrong.**
    - Order Z1, Z4, Z2, then Z3 (`D>N`) and Z5 (`D<-N`), after `|D|≤N` and `|D−D_1|≤N` have been excluded. Every D_1P is covered, and each lands in exactly one outcome.
    - But "Z3 slower" says nothing about direction relative to D_1: D_1P=0.03 or 0.12 both land there. Replacement: "Z3 re-priced, electron still slower than the photon: `D_1P > N` and `|D_1P − D_1| > N`; the sign of `D_1P − D_1` is reported."

11. **Should fix, (g) §5: the claim that the photon side is owed a rerun is wrong.**
    - Sentence: "LORENTZ1's photon side (`kappa_gamma`, theorem T1)" is owed the rerun under Z3, Z4 or Z5.
    - The polarisation loop integrates the fermion momentum `k` with no photon-momentum zone. The vertex is exactly 2π-periodic in `k`: `sub_terms(q, k+2π e_j)` differs from `sub_terms(q, k)` by 2e-16. The `U(k+πe3) = -U(k)` identity is an exact algebraic identity. `kappa_gamma = 0` (and Cayley's −0.0123) do not rest on the cut.
    - Replacement: "`kappa_gamma` and T1 do not depend on the photon-momentum zone (the polarisation loop has none; its vertex is 2π-periodic in `k`, checked pointwise to `1e-15`)."

12. **Should fix, (g) §5: unlisted dependents.**
    - On the l-cut and owed a staked rerun under Z3/Z4/Z5 (or a stated reason it does not): the rho scan L2 ("no zero on [1,2], smallest |kappa| = 2.80 at rho = 1.25"), the Cayley arm (kappa = −4.69, if its cube is also the centred one), the axis-symmetrised `kappa_f^{sym}`, and the headline `c_e − c_gamma = −9.3e-3`.
    - LORENTZ1's W3 (gauge-parameter independence of `A − B_j`, `n = (-(e^{-iOm}-1), i qhat_a)`) is an integrated cancellation on the old cube. It needs the pointwise `gauge_identity_residual` re-run on the new image mean (cheap, no integration) and the integrated check at `mu = 0.2`. The Ward residual W1 is a pointwise identity in `q` and is untouched.
    - Replacement addition: "Owed under the new zone: W3 (pointwise on `g`, integrated at `mu = 0.2` to `1e-6`); the L2 scan, the Cayley arm and the axis-symmetrised reading rest on the centred cut."

13. **Note: the opening "stopped before it printed a value"** is a process disclosure. It is fine, but add the file and commit that pins it.

**Verdict:** the identity and the plan are sound, but freeze only after fixing 1 to 3 (the periodicity premise, the duplicate axis-2 images and the position-space sentence), 6 to 8 and 10 to 12; none of the fixes changes what is computed.

