# HIGGS-2 stake review (one fresh agent, model opus, 2026-12-14), of the draft at `5c2b1b48`

Verbatim, as returned. Its numerical checks were made off the staked points (generic degenerate spectra), by the
reviewer's statement and brief.

**Review of HIGGS2_STAKE.md (draft, 2026-12-14). Verdict: FIX-THEN-FREEZE.**

Every equation the stake implements matches its rendered page coefficient for coefficient, and I found no sign that differs: S1 Eqs. 9, 11, 12, 13, 35, 36 and 69–71; S2 Eqs. 11, 14–17 and 21; S3 Eqs. 55, 57–60 and 96–103; S5 Eqs. 9–12. The engine's conventions agree with S2 and S5: `X_t = A_t − mu/tan beta` and `X_b = A_b − mu tan beta` (spectrum.rs lines 419–420), and `gl_term` and `top_term` are S5's `eps0 tan beta` and `epsY lambda_t^2 tan beta` term for term. Four blockers remain: one source number is mis-paired, the benchmark gate's content is wrong, the rare-B line mixes two top masses, and the parts of the calculation that decide the reads have no gate.

**Blockers**

1. **B, sec. 4, B line, the prediction's error `0.176e-9`.** S6 Eq. 8.10 (page 44, rendered) prints two stacked values with their own f_Bs errors: 3.599 with 0.032, and 3.660 with 0.011. SOURCES.txt pairs 3.660 with 0.032. The correct quadrature sum for 3.660 is √(0.011² + 0.031² + 0.011² + 0.006² + 0.012² + 0.005²) = 0.0375, which gives **0.137e-9**. Fix SOURCES.txt and sec. 4.

2. **B, G-BENCH.** S1's benchmark does not have the content the gate reproduces. S1 step 1 (page 13) takes the SM couplings "with two-loop precision in all couplings, adopting the results of [2]", and its footnote 7 says the three-loop QCD corrections to g_t only "confirm the estimated higher-order uncertainties". So S1's y_t(M_t) is the NNLO 0.94018 (S3 Table 3), not Eq. 57's 0.93690. The difference is the same 0.00328 that the stake prices in sigma_SM, worth about 0.5 GeV in M_h at 10 TeV (S2 Fig. 1). With "S3's central inputs" as written, the gate misses its 0.05 GeV bar by roughly ten times, and the amendment would come after the result was seen. The 0.05 bar is only the rounding of S1's printed digit. Nothing bounds the other reproduction differences (S1's exact two-loop pole relation, whether y_b and y_tau are in its running, the four-loop g3 term).
   Fix: state S1's SM content (y_t from Table 3 NNLO with Eq. 57's slopes), and write down which reproduction differences the bar covers.

3. **B, sec. 4, B line regime.** R is computed with the run's top (the MSSM ŷ_t at the run's M_t = 161), but `B_SM = 3.660e-9` is S6's value at m_t = 173.1 GeV.
   - S6's own error budget gives the top dependence: 0.011 per 0.6 GeV, which is d ln B / d ln m_t ≈ 3.17.
   - At the run's M_t, B_SM scales by about 0.80, to 2.92e-9.
   - At the SM point (dS = 0) that alone moves z against CMS from −0.38 (pass) to **−2.09 (fail)**.
   - So the choice of top mass decides B-R and B-S, and the stake does not state it.

   Fix: choose one top mass for both R and B_SM, state it as the line's regime, and put the other one beside.

4. **B, sec. 7, no gate covers the parts of the calculation that decide the reads.** G-BENCH tests only S1's top-only content at X_t = 0, where S1 Eq. 36 is zero. Untested: S2 Eq. 11's sbottom and stau terms, S2 Eq. 21, and Eq. 36 at X_t ≠ 0. At |mu| up to 19 TeV and tan beta 49, these terms dominate.
   - A source-derived gate exists for the sbottom term. S2 Eq. 9 (page 15) gives the leading large-tan-beta limit, Δλ = −ŷ_b⁴ mu⁴ / (32 π² m_b̃⁴). I checked by hand that Eq. 11 reduces to it at x = 1. Gate it at a generic degenerate point at tan beta ≥ 50, with a bar derived from the neglected O(1/tan² beta) and O(A_b / (mu tan beta)) terms.
   - For Eq. 21 and the error rule: reproduce S2 Fig. 1 (tan beta 20, degenerate spectrum, the SM, SUSY and EFT error curves) within a stated figure-reading error.

5. **B, sec. 6, H lines: no branch when λ is negative.** S2 sec. 3.3 says the sbottom threshold can cancel or overcome the tree term, and its Fig. 6 marks the "tachyonic Higgs" region. At generic numbers (ŷ_b ≈ 0.6, mu/m_b̃ ≈ 3), Δλ_b ≈ −0.03 against a tree λ ≈ 0.14. Survivors with mu/m_b̃ of 4 or more can give λ_S3(Q) < 0. Step 5's linear inversion then returns a meaningless M_h, which fires H-BELOW. G-ERR checks only that values are finite.
   Fix: add H-TACH (λ_S3(Q) ≤ 0 or λ_S3(M_t) ≤ 0) as its own branch, counted apart from H-S.

**Majors**

6. **M, sec. 1, the rule's range.** The stake says S2 "covers" |mu| up to 19 TeV at tan beta 49. S2 says these tan-beta-enhanced terms "require resummation" (page 25; sec. 3.3), and its "within 1 GeV" claim is for "most of the relevant parameter space", tested at tan beta 20. S2 states no range in mu·tan beta.
   - The two edges are not stated ranges either. "Stops ≥ 1000" comes from S2's sentence on the size of the EFT error. "m_A ≥ 200" comes from S2's "m_A ≲ 200", a statement about Eq. 7 mixing, which is negligible at tan beta 49 (sin² 2β ≈ 1.7e-3).
   - Both edges were written with the root's 1211 GeV and 212.99 GeV in view (line 30), and the root sits just inside each.

   Fix: say plainly that the edges are the stake's reading of S2's prose. Add a range condition on the size of the b/tau threshold, for example H-OUT when |Δλ_b + Δλ_tau| exceeds the tree term. That is a written rule, not a source edge, and it should be labelled as such.

7. **M, sec. 2 step 1, S3's fit formulas far outside their range.** Eqs. 57 and 60 are linear fits about M_t = 173.34 and α_s = 0.1184. They are applied at M_t = 161.1 (16 σ away) and, for the survivors, at α_s up to 0.1471 (41 units of 0.0007).
   - At α_s = 0.147, the linear g3 is 1.295. One-loop running gives about 1.276.
   - Eq. 57's α_s term (−0.017 in y_t) is extrapolated just as far.

   Fix: get g3(M_t) by running α_s from M_Z (QCD running and decoupling at M_t), and get y_t from the pole-to-MS-bar relation. Or declare the extrapolation as the regime, with a per-point residual written into sigma_SM.

8. **M, sec. 3, Eq. 36 with a non-degenerate gluino is not in sigma.** At generic X_t = √6·m̃ with g3²gt⁴ ≈ 0.52, Eq. 36 against Eq. 35 differs by about 3.4e-3 in λ_S1, roughly 0.8 GeV in M_h. The survivors' M_3/m̃ runs down to about 0.1, so Eq. 35 is the nearer limit for many of them. The stake prints this difference beside and lets it decide nothing.
   Fix: fold |M_h(Eq. 35) − M_h(Eq. 36)| into sigma_SUSY, or put a band on M_3/m̃ outside which a point fires H-OUT.

9. **M, sec. 3, sigma_SUSY is not S2's procedure.**
   - S1 Eq. 34 shows the O(α_t α_s) threshold carries logarithms of the matching scale. Eqs. 35 and 36 are its limit at Q = m̃. Using Eq. 36 "with no scale" at Q/2 and 2Q leaves its compensating logarithms out, so the variation mis-measures the missing orders.
   - Holding the DR-bar soft parameters fixed while the scale changes is a hand choice that S2 does not state. X_t runs at O(α_s) and enters at one loop.

   Fix: run the soft parameters with the engine's MSSM RGEs to Q/2 and 2Q, and either use S1 Eq. 34's logarithms (degenerate form) or state the term that is left out.

10. **M, sec. 3, sigma_SM's third term (249.76 GeV) is the stake's own estimate, not S2's.** It treats a one-signed bias, which can be computed, as an uncertainty.
    Fix: invert with the quadratic tree relation, or S3's pole relation, and drop the term.

11. **M, sec. 4, A line regime.** The ATLAS M_h^125 benchmark curve (mu = 1 TeV, its own Δ_b) is applied to spectra with |mu| up to 19 TeV and Δ_b ≈ ±0.2. By my hand estimate, σ×BR(ττ) for bb-associated production changes by only about 5% at Δ_b = ±0.2, because the effect largely cancels in the ττ channel. Still, the stake must state "the benchmark scenario's curve, applied as a cut" as the line's regime.

12. **M, G-EPS.** The gate compares S5 evaluated with the engine's physical sbottom and stop masses, but the B line uses the soft masses m_Q3, m_D3 and m_U3. The gate therefore does not certify the B line's own eps0 and epsY.
    - The 1e-12 bar is not derived. The H2 expression and the engine's `i_fn` are different expressions, and `i_fn` switches to a degenerate form within 1e-4. Near degeneracy, rounding in the H2 form alone exceeds 1e-12.

    Fix: gate the B line's own inputs, and derive the bar from the conditioning, or compare branch-matched forms.

**Minors**

13. **S, sec. 2, notation.** State that m_Q3 means √(state.mq3), since the State fields are masses squared. Otherwise √(m_Q3 m_U3) is ambiguous and can come out as a mass squared.

14. **S, numerical rules for S1 Eq. 71 at (1, 1).** The rule displaces r1 by ±1e-3, and r2 too when it is near 1, but does not say how. Each combination it allows can land on r1 = r2 or r_i = 1, which are singular. Name the displacement pair, for example (1+h, 1−h) and (1−h, 1+h).
    - My check: with that pair, f5 to f8 come within 5.2e-7 of 1. F2, F3 and F7 averaged over ±h come within 4.4e-7. G-FN's 1e-6 bar holds, but with only a factor of about 2 to spare, and the bar is not derived. Derive it from the second-order residual, which is h² times the second derivative.

15. **S, H-R bar.** M_h comes from PDG 2022 (125.25 ± 0.17) while M_t comes from PDG 2024. Use one edition.

16. **S, G-CUT.** P-CUT only plants a fault in the A comparison. E8's count of 3440 has no plant of its own (M-PLANT-SECTOR). Add one, for example the gluino threshold set to 2000.

17. **S, sigma_SM first term.** 0.00328 is fixed at S3's central α_s and M_t, but this term scales roughly as α_s³. At α_s = 0.147 it is about 1.9 times larger. State the scaling or apply it.

18. **N, B line.** S5's R is an instantaneous ratio, while S6, CMS and LHCb are time-integrated. With a scalar contribution, A_ΔΓ ≠ 1, which shifts the ratio at the level of y_s·(1 − A_ΔΓ). This is negligible for small dS. State it as part of the regime.

19. **N, B line bar.** The two-sided 2σ test against each experiment separately is a convention of the stake; no source prints it. Name it as such, or use a published combination.

20. **N, sec. 2, step 3.** S2 Eq. 21 assumes m_A = mt̃. The root's m_A of 213 GeV against stops of about 1300 GeV leaves that assumption, but at tan beta 49 the cos² beta terms it affects are at the 4e-4 level.

21. **N, S2 Eq. 16.** The bracket is π²/6 − Li2(1 − μ̂²) − μ̂² ln μ̂², which is real for every μ̂ > 0. The stake's real-part handling is correct, and this identity is simpler.

22. **N, S9 reading.** At tan beta 40 to 60, ATLAS's expected (dashed) line lies within a few pixels of the observed one. Record which run of dark pixels was taken at each row so the reading can be repeated, and note that HEPData remains the primary source when it can be fetched.

**FIX-THEN-FREEZE**
