# TF3-WALK-1: the adversarial review of the draft (760f2bed), verbatim

Reviewer: one fresh agent (model opus), numerical checks off the staked point.

I reviewed TF3-WALK-1 (commit `760f2bed`). Verdict: **do not freeze yet.** Three findings block it (B1 to B3) and seven must be fixed (M1 to M7). All my numerical checks were run off the staked point, at c = 0.05, 0.2 and 0.3.

## B (blocks the freeze)

**B1. §1: S(x) and T(x) do not match the papers the stake cites, and G-AMP checks the same error.**
- **T against BDP Eq. 193.** Times x², Eq. 193 has the shape `2x²/(1+x) + 2x ln(1+x)/(x+2)`. That is proportional to Plümacher Eq. 30, `x²/(1+x) + x ln(1+x)/(x+2)`. The stake's T is `x²/(1+x) + 2x ln(1+x)/(x+2)`, which matches neither paper.
- **S.** It equals Plümacher Eq. 28, but not BDP Eq. 190. Times x², Eq. 190 is `x²B + 2(x - ln(1+x)) + (2/D)(x - (1+x)ln(1+x))`. Its squared terms carry twice the stake's weight.
- **Cause.** G-AMP's integrands, `3(s+u)(Re P_s + 1/(u-M²))²` and `(3/2)s(1/t' + 1/u')²`, leave out the SU(2) doublet contraction. Summed over doublet components, the direct and crossed terms weigh 4 : 4 against an interference of 2. My u-integrals of the weighted forms reproduce BDP 190 and 193 exactly.
- So G-AMP will pass the wrong formula. P-AMP's planted fault ("T's 2 on the log as 1") is in fact the published form.
- **Fix.** Normalised to G(0) = 1:
  - `S = (1/3)[x²(B - (π/c)δ(x-1)) + 2(x - ln(1+x)) + (2/D)(x - (1+x)ln(1+x))]`
  - `T = (4/3)[x²/(1+x) + x ln(1+x)/(x+2)]`
  - G-AMP integrands: `|P|² + 1/u'² + Re P/u'` and `1/t'² + 1/u'² + 1/(t'u')`.
  - Then g1 = −1/6 is unchanged, **g2 = 55/36 − (1+c²)/3** and **g3 = 25/18 − 10(1+c²)/9**. I checked these numerically at three values of c.
  - Replace P-AMP with a plant that is actually wrong.

**B2. §1, the travel E: the t-channel washes the sum σ, not only the net.**
- BDP Eq. 205's last line is `γ(φ̄φ̄→ll) − (n_l/n_eq)² γ(ll→φ̄φ̄)`. It washes each sector's excess, so it washes σ = n_l + n_b.
- Eqs. 211 to 213 assume σ = 0, so they say nothing about the sum. Only the s-channel `lφ ↔ l̄φ̄` keeps σ.
- At low energy the t-channel is half of q (BDP Eq. 202). σ's coherence feeds δ through C, so this changes the object being read.
- **Fix.** Split q = q_s + q_t, with q_t = ΔW times the thermal average of `T/(4x²)`. Wash σ by w + q_t and δ by w + q. Add the Q_t tables and restate E's exact per-element form.

**B3. G-THERM's first clause is red on a correct F.**
- The series is asymptotic and every omitted term has the same sign. At z_j = 60:

| c | g3 term | g4 term | g4 |
|---|---|---|---|
| 0.3 | 2.21e-7 | 6.7e-8 | 1.02 |
| 0.05 | 4.22e-7 | 8.2e-8 | 1.24 |

- The g4 moment is 11,059,200. So the exact remainder exceeds the bar `92160|g3|/z⁶` at every c I tried.
- The `e_rest` bound past z_c has the same flaw.
- **Fix.** Derive a real bound: g3 term plus g4 term plus a geometric bound on the rest (the moment ratio is 120/z²), or a Taylor remainder on G with an explicit maximum.

## M (must fix)

**M1. §2, the c ≥ 1 regime rule.**
- BDP Eq. 216 says c < δ with δ < 1, and they "checked numerically … δ = 0.1". The stake writes "δ = 1", which misquotes the source.
- The stake's own y² = 1.2641 gives c = 0.1006 at the cell, right on BDP's checked edge.
- **Fix.** Derive the edge, or bring it to the lead for a ruling. Print the spread between the constant and running width as the measure.

**M2. The tail gates (G-TAIL, G-TAIL0, G-ODE) are cited "as DL2-WASH-1's", but this tail has different variables.**
- **G-TAIL0.** The bound `48 N_T u M` with M = 1 was set on DL2's carried D. Here f = n_M Tr(n_l − n_b) is a difference of two O(σ) states, so the bound needs the factor n_M and σ's scale.
- **P-TAIL-NM.** It drops n_M from D(Z1), and this tail has no D. Restate it, for example as n_M dropped from `1/(2 n_M z)` in the step-1/8 run.
- **G-ODE.** Its 2^k window was derived from `κ(r_perp − r_p)n`. Name which rates are scaled and re-derive the window for q acting on δ, and q_t on σ.
- **M-HUGE-TIMES-TINY.** It says every rate times the step stays below 0.1, then cites w_3 at 0.21, which is already rate times step and above 0.1.
- **In the loop, c_j ∝ M grows as n' falls,** so q·(1/4) exceeds the bound at the low scan points. Tie the step to the largest rate at each scan point, and run G-TAIL at each.

**M3. P-SRC cannot convict.** G-SRC compares the j = 1 tables and w_j. The plant changes sv_j for j = 2 and 3, which G-SRC compares with nothing. Either add a reference, for example the washout-off sum of sv_j against the filled state's count less the remainder, or put the plant on w_j.

**M4. P-SYM (sv_1 raised one ulp) is likely to be absorbed.** In `n_l e + s`, ulp(sv) is about 1e-2 of ulp(n), so rounding usually hides it. That is how DL2-WASH-1's XD-P2 failed. Use a derived plant, for example sv_1 × (1 + 2^-20), with its failing number.

**M5. The coupled E has no gate.** G-PHYS turns the coupling off. G-SYM turns the read off, so δ ≡ 0 and q never acts. G-DL2 runs the two-copy travel.
- **Fix.** Add G-PAIR: one E on set states against the closed forms σ' = σe + sv (with q_t after B2) and δ' = δeg, within derived ulps. Plant: (1 − g) replaced by (1 − g²).

**M6. Zero and sign handling.**
- W-ERASED takes R3 ≤ 0 even when |R3| ≤ tol. DL2-WASH-1's l3 rows sat 0.18 to 0.64 tol from 0.
- A NaN tol (net underflows to 0, as in DL2's S-1F) fails every test and falls through to W-ERASED, not W-NOT-READ.
- The loop's "A_on > 0" has no tolerance.
- **Fix.** NaN goes to W-NOT-READ. Add a branch for |R3| ≤ tol before W-REDUCED. In the loop, mark scan points with unresolved sign and do not bracket on them.

**M7. The loop scan is coarse.**
- 2^k for k = 0..33 is 34 points, one per octave. The record used 1400 points over 10 decades.
- A pair of roots within one octave (a near-tangency) is missed and reads L-NO-ROOT, which is the forecast branch.
- **Fix.** Refine around each local minimum of f/n', and print the maximum of a(d/η)A_on/n'.
- Also state the rule for a sign change that straddles a c ≥ 1 point.

## S (should fix)

- **G-DL2's tolerance** is not derived for the change of tail. This tail carries the O(1/n_M) terms per rung, while DL2's carried the leading-order D. Richardson leaves O(1/n_M²). Derive that, or compare at Z1 plus DL2's own tail.
- **Plant failing numbers.** P-AMP's is wrong: dropping the 2 shifts T by about x²/2, a quarter of T, not x/6. G-DL2's plant gives "by its own size", which is not a number.
- **Notation.** c and y each mean two things: the width c = y²/4π, and the c·y_τ² in κ. Rename one pair.
- **Grids.** "x_j on the record's grid in z_j" is ambiguous, because the record's grid is z in [Z0, 60]. The tables also need the RK4 midpoints.
- **Split lines.** Name W-SPLIT / L-SPLIT for when the three φ lines disagree, as DL2-WASH-1 did.
- **Kernel tier.** The stake says "processor only"; CLAUDE.md asks for a GPU-native tier to be named. Name it, or record the lead's ruling.

## N (notes)

- **Checked and correct:**
  - The 3D read is the double commutator `PN(1−P) + (1−P)NP`, which is idempotent, so the single-frame form is exact.
  - At p = 0.5 and φ = 0 the read equals the record's term for term.
  - E is the exact solution of the equations as staked.
  - BCH: C is right because [L_Rl, L_Rb] = 0, and the factor 1/(2 n_M z) is right.
  - g1, g2, g3 match the stake's own S and T.
  - The moments 24, 1152 and 92160 are right.
  - F's normalisation matches Plümacher Eq. 9.
  - y² = 1.264 and G(0) = 1 are right.
  - The RIS subtraction converges at first order with the running width, so the 0.6 bar is sound and P-RIS's ratio of 2 convicts.
  - φ = 0 and π/2 decouple l3 and l2 exactly, so G-DL2 reproduces S-O2 and S-O3.
  - A_off does not depend on φ.
- **Spine.** The joint-travel version of clause 1 is argued in the stake, not proved in Lean. G-SYM tests only a read that is off. A read with constant h would be a stronger control.
- **Extra print.** Print min(w_j + q_j) on the grid, since the subtracted rate can go negative near z_j ≈ 1.
- **Hedge words.** None found.

**Verdict:** Restate B1 to B3 (the amplitudes and their gate, the t-channel share on σ, and G-THERM's bar), apply M1 to M7 in the same pass, then freeze.
