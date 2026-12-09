<!-- Banked 2026-12-09 by the review ledger (area UNIFY_PAPERS). Provenance: session transcript of the reviewer agent (the review was not committed). Text unchanged below this line. -->
=== 2026-11-29T19:02:07.710Z
**Verdict: FREEZE AFTER THESE NAMED FIXES.** The structure is sound and the arithmetic I could check holds. One fix is a likely numerical blocker, and one gap leaves a pass partly uninformative.

**What I checked and found correct**
- I re-derived the `(a,b,s=√2c)` expansion of `(W/2){P,N}` and the `E00/E11/E01` entries from `R·Ep·Rᵀ` (`lib.rs:462-483`, `e_entries`). Both match `lepto.py:68-72`.
- The tangent equations (`lib.rs:506-517`) and the S1 integrand sign match `lepto.py:126-127`.
- The P-ORDER, P-SIGN and P-DOUBLE landing values follow on paper, including the exact cancellation in T5's quotient.
- The T-A1 table arithmetic reproduces (2.7e-7, 7.9e-7, 2.1e-6), and so does the 0.523 fit weight. The T-F worst row gives about 8.3e-8 against the draft's 8.2e-8.
- The trapezoid Bessel at step 0.05 agrees with `scipy.kve` to under 1e-15 at z from 0.01 to 60, orders 0 to 2. This was a formula check only.
- Margins in T5's own record:
  - A3's failing row passes by 13.6% (κ90 = 2.126 against 1.871).
  - The one monotone curve has smallest step +2.27e-6 against −1e-6. The other fourteen sit at −9.6e-3 or worse.
  - The nearest level crossing sits 7.7e-4 from the grid value.
  - The smallest argmax gap is 2.3e-6 on the monotone curve, where the maximum is the last grid point; the others are 4.5e-4 or more.
  - Every tolerance is at least 1,000 times smaller than every verdict margin.

**1. A pass is only partly informative.** The Carrier section says it is "taken from the code, not from either document" (draft line 48), and `lib.rs:17` repeats it. Everything below is shared:
- the equations and their coefficients (`W = K z³K₁/4`, `D`, `N_eq`) and `E`;
- `θ = arccos√p`, the start `N_N = N_eq(Z0)` with `N = 0`, and the cutoffs Z0 = 1e-2 and Z1 = 60;
- the κ grid, `κ = 10⁷` standing for "infinity", `h = 1e-4`, the z_B fit, the thresholds, and all of T5's frozen predictions and bands.

Independent are the integrator, the Bessel evaluation, the root finder, the tangent slope, and my own re-expansion of the matrix algebra. No equation is checked against a published source. Open item 5 admits this, but nothing in the plan fixes it.
- G4 compares against an analytic fit that T5 only matched to 2–7% (`gauge.py`, band [0.6, 1.6]). That supports the equations at the 5% level, not 1e-8.

**2. A fail is only partly informative.**
- Branch (c) has no resolution procedure. It only says T5 "may not be cited".
- Branch (b)'s third integration is the same two methods run tighter, not a third method.
- "Moves toward the other by more than its tolerance" is undefined when both sides move.
- "Neither moves" leaves open which side to believe, because no source was ever checked.

**3. Tolerances.** None is loose enough to blur a pass from a kill. The band edges are T5's own. I did not find a bar sitting on a table value.
- T-TRACE of 1e-8 is a bound with no measurement behind it (open item 2). T5's own cross-checks suggest about 1e-9.
- **Likely blocker: T-OURS of 1e-9 at κ = 10⁷.** `expm` squares the matrix about 20 times (`lib.rs:231-235`). That amplifies rounding in the slow, nearly neutral entries (`a`, `b`) by about 2^k.
  - On a toy with unrelated numbers (`[[-m,q],[q,-L]]`, m ~ 1e-7, q ~ 1e-4), the (0,0) entry has relative error 8e-14 at ‖A‖ = 2.6e2, 1.1e-12 to 3.9e-12 at 2.6e4, and 1.1e-10 to 7e-10 at 2.6e6, which is the step size at z = 60 and κ = 1e7. That is about 2e-16·‖A‖ per step.
  - Summed over steps, roughly 2e-16·κ·Z1 coherently, or about 5e-9 as a random walk. That is independent of grid size.
  - The Richardson estimate multiplies that noise by about 3, so `Tr(10⁷)` will probably be VOID. Every `f` depends on `Tr(10⁷)`, so every `f` would be VOID with it.
  - The draft's G3 rounding estimate (lines 240-242) misses this. G3 itself is fine at κ ≤ 1e3.
  - Squaring in the form `Y ← 2Y + Y²` with `Y = E − I` gave exactly 0 error on the same toy.

**4. Branches.** Gaps:
- A verdict whose inputs are VOID is neither "same" nor "different", so (b) and (c) are both undefined when `f` is void.
- G1 and G3 are structural identities. Failing them means our code is wrong, yet the text sends them to (b); only G0 triggers (V).
- The listed order (V, a, b, c) differs from the resolution order (V, c, b, a) given in the last paragraph of the section.

**5. Plants.** The seven plants are well specified and each has a carrier and a sector.
- A 5% washout error is caught trivially by G1 and R3.
- A factor 2 on the whole CP matrix is invisible to `f`, κ½ and all five verdicts. Only the trace constants (R2 and R3 traces, G4) catch it.
- Missing:
  - a dropped flavour coupling in the source (`E01 = 0`);
  - an under-resolved grid, which must come out VOID and not as a pass;
  - a graded perturbation around 1e-5, to show the comparison has power near the tolerance scale.
- P-HALF's "−0.57" and "+1.49" are relative trace shifts (checked: z_B = 6.2, efficiency 0.0323). The draft never says relative.

**6. Code against draft.** Three grids and Richardson match the text, and the Taylor degree of 12 at ‖A‖ ≤ 1/4 is as stated. Mismatches:
- `Converged.estimate` is absolute. T-OURS says "relative", and `fcurve` normalises by |Tr(0)| while G blocks may normalise by the trace.
- Draft line 331 says about 2,000 trajectories. By my count `fcurve` runs 63 traces × 3 grids × 15 curves = 2,835, plus 756 for the phantom curves and the root searches, so over 3,500.
- `expm_known_answers` (`repro.rs:206-235`) has no stiff-plus-neutral case, which is why the blocker above would slip through G0.

**7. Scope.**
- Line 313: "stand on a checked reading" overreaches while open item 5 is unfixed.
- Lines 251-252: "an independent integration ... reproduces T5's arithmetic" should read "a second integration of the same transcription".
- Lines 300-309 (the "In this programme's own terms" section) are marked untested, which is acceptable.

**8. Missing.** An equation check that does not go through `lepto.py`. For example, the detailed-balance identity `W/D = N_eq/2` fixes an equilibrium lepton normalisation. Confirm it against BDJM's definition of `W_ID`; from memory, unverified, it reads `W_ID = ½ D N_eq / N_ℓ^eq`. Add the weak-washout limit: with `W = 0` and a thermal start, `Tr` is exactly 1, since `Σ ε D (N_N − N_eq)` integrates to `N_N(0)`. Only P-G3 touches this today.

**Fixes before freeze**
1. In `lib.rs` `expm`, square in `Y = E − I` form. Add a G0 stiff-plus-neutral known answer (closed form, 1e-13) at ‖A‖ ≈ 2.6e6. Correct lines 240-242.
2. Branches: add UNDETERMINED for void inputs. Send G1, G2 and G3 failures to (V). Fix the order text.
3. Add a disagreement protocol for (b) and (c) with a pre-named tie-break. Refine both sides; believe the side that is stationary under refinement. If both are stationary and differ, run a line-by-line equation audit against the papers, and do not cite T5 until it is done.
4. Add an equation-audit stake that does not use `lepto.py`: the W/D identity, the K → 0 limit, and one published efficiency value for K = 10 to 100, labelled "from memory, unverified" until checked.
5. Add three plants: `E01 = 0`, a coarse grid (n0 = 100, must be VOID), and W×(1+1e-5). State that P-HALF's bars are relative.
6. Fix the scope sentences at lines 313 and 251-252, and the trajectory count at line 331.
7. Pin whether T-OURS and the estimate are relative to |Tr| or to |Tr(0)|.

**Checks declined under the blinding rule:** any integration of T5's equations at or around its points, any run of the Rust tests, and any estimate of the actual Richardson error ladder at T5's K and p (that needs a dry run). I suggest the freeze requires a convergence dry run at a (K, p) off T5's lattice.

=== 2026-11-29T19:08:40.959Z
**Named fixes before freeze, in priority order**

1. **`lib.rs:203-237` (`expm`) and G0 (draft lines 132-136).**
   - Replace the Horner-from-`I` form with `Y = x + x²/2 + …` (Horner without `I`).
   - Replace the squaring loop (`r = mat_mul(&r,&r,n)`) with `Y ← 2Y + Y·Y`, and return `I + Y`.
   - Add a G0 known answer with a stiff entry next to a neutral one: `[[-m,q],[q,-L]]`, ‖A‖ ≈ 2.6e6, m ~ 1e-7, q ~ 1e-4. Require 1e-13 against a closed form. Add it to `expm_known_answers` (`repro.rs:206`).
   - Rewrite the G3 rounding sentence (lines 240-242), which assumes about 20 squarings are harmless.

2. **Branches (lines 244-265).**
   - Add branch (U) UNDETERMINED: any verdict whose inputs are VOID is neither "same" nor "different". Say what it licenses (nothing) and what follows (fix, then rerun).
   - Move G1, G2 and G3 failures into (V). They are structural and mean our code is wrong.
   - Make the stated order match the resolution order (V, U, c, b, a).
   - State whether VOID inside a verdict-determining number gives (U) or (c).

3. **Disagreement protocol, in (b) and (c).**
   - Replace "moves toward the other" with a rule. Refine both sides. Believe the side whose number is stationary under refinement. If both are stationary and differ, the transcription differs: audit it line by line against the papers, and do not cite T5 until that is done.
   - Say that the third integration is the same two methods run tighter, not a third method.

4. **New stake EQ0, independent of `lepto.py`.**
   - Derive the coefficients from BDJM eq. 65 and BDR before the run.
   - Check the detailed-balance identity `W/D = N_eq/2` against the paper's `W_ID` and equilibrium lepton normalisation.
   - Check the `W = 0`, thermal-start limit, where `Tr` is exactly 1.
   - Check one published efficiency value for the unflavoured case at K = 10 to 100. I can't name a published number with confidence; label it "from memory, unverified" until someone opens the paper.

5. **Plants (lines 200-242).**
   - Add `E01 = 0`, with its sector and carrier specified.
   - Add a coarse grid (n0 = 100), which must come out VOID and not pass.
   - Add `W × (1 + 1e-5)`, to show the comparison has power near its tolerance.
   - Say that P-HALF's −0.57, −0.54, +1.49 and +1.19 are relative shifts.
   - Say that a whole-`E` factor is caught only by the trace constants, not by `f` or the verdicts.

6. **Scope sentences.**
   - Lines 251-252: change "an independent integration ... reproduces T5's arithmetic" to "a second integration of the same transcription reproduces ...".
   - Line 313: cut "stand on a checked reading".

7. **Smaller fixes.**
   - Pin T-OURS: `Converged.estimate` is absolute, so state whether it is compared to |Tr| or |Tr(0)|.
   - Line 331: correct "about 2,000 trajectories" to more than 3,500.
   - Add a convergence dry run at a (K, p) off T5's lattice before freeze.

**Checks I declined under the blinding rule**
- Any integration of T5's equations at or near T5's points.
- Any run of the Rust tests.
- Any estimate of the actual Richardson error ladder at T5's K and p (needs the dry run in fix 7).
- Any computation of T5's `f`, κ½, κ90, or the first-order slope.

