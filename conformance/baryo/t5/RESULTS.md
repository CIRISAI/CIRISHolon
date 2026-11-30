# T5 RESULTS — baryon asymmetry: what the reader rule can and cannot say

Freeze: PREREG.md sha256 eab24e7ee356492c91b9f9f558ac7ae7339e06239c7f827a1373174c46b1a19c
predictions.json sha256 46fbbf52a5132c298a14357a633ecc20591b930ba0cf72e523608f1bd79ec7d2
gauge_summary.log sha256 71f395c1938b579d83c40ce8ff5f1bfb7b35639ab7787d6fa4ca691d38957286
prereg_audit: ADMISSIBLE (exit 0), frozen 2026-11-16T03:38:53Z before run_arms.py existed.
Both hashes were re-checked after the run and are unchanged.

## Verdict

**The framework does not solve the matter/antimatter asymmetry and adds nothing to its size.** It
supplies no CP-violating source and no B- or L-violating process. The reader rule says the same
thing in its own terms: reading never writes populations, so decoherence cannot create an
asymmetry (gauge G3: trace independent of κ to 4e-15 when washout is off). The one place the
rule is already load-bearing is **flavoured leptogenesis**: the τ-Yukawa damping term there is
exactly a pure-dephasing reader. On the literature's own density-matrix equation, the rule's
translation (the reader writes the washout-protected direction at the golden-rule rate
2κcos²θ sin²θ, which is independent of W) made a forward prediction of where the flavour
crossover sits. It predicted the midpoint κ½ to within 0.81–1.21×, and predicted that it falls
with K (slope −0.38 to −0.44 measured, −0.34 to −0.36 predicted). Two staked arms were
**KILLED**. The interpolation is **not monotone**: at intermediate κ the final asymmetry
**overshoots the fully flavoured value, by up to 1.5× at K = 1000**. The "κ90 at least 3× below
the BDR edge" stake also failed on one weak-flavour row. **Grade: convergent-credited.** The
Zeno-crossover physics is Blanchet–Di Bari–Raffelt's, and the rule language mostly renames it.
The two new quantitative pieces are the W-independent leak law and the overshoot size. Both
hold in a pure-reader toy that omits thermal-mass oscillations, and that toy is less complete
than Beneke et al.'s CTP equations, which show only a ~4% bump.

| arm | band | measured | verdict |
|---|---|---|---|
| A1 golden-rule first-order slope dTrN/dκ at κ=0 (12 rows, incl. phantom Δε=0.3) | 0.995 ≤ slope/S1 ≤ 1.005 | 0.9999997–0.9999999 | **PASS** (calibration: exact first-order consequence of the reader rule) |
| A2 crossover midpoint κ½ vs Zeno-leak closure ln2·κ0 (13 staked rows) | 0.5 ≤ ratio ≤ 2.0 | 0.81–1.21 (the 2 seen rows: 0.97, 0.84) | **PASS** |
| A2s K-slope of κ½ (p = 0.5, 0.3, 0.15) | pred ± 0.15 (pred −0.343, −0.355, −0.363) | −0.379, −0.403, −0.443 | **PASS** (all three sit on the negative side of the prediction) |
| A3 κ90 vs ln10·κ0 AND κ90 ≤ BDR-edge/3 (15 rows) | 0.4 ≤ ratio ≤ 2.5 AND κ90 ≤ 2W(z_B(pK))/3 | ratios 0.49–1.97; κ90/BDR edge 0.008–0.16, except p=0.15, K=10: 0.38 (κ90 = 2.13 > 1.87) | **KILL** (one row; weak-flavour pK = 1.5) |
| A4 monotone interpolation (15 curves) | min Δf ≥ −1e-6, −0.01 ≤ f ≤ 1.01 | 14/15 non-monotone; f_max up to 1.94 (Tr up to 1.50× flavoured); only p=0.15, K=10 monotone | **KILL** |

## Numbers

- **Model.** BDJM arXiv:1112.4528 eq. (65) washout {P,N}/2, plus the BDR/BDJM τ damping
  −κ[I_τ,[I_τ,N]]. Two flavours, thermal initial N1, inverse decays only. Re Λ_τ oscillations,
  ΔL=2, spectators and thermal masses are omitted. κ = ImΛ_τ/(Hz) ≈ 5.9×10¹¹ GeV/M1 (f_τ =
  0.0102), with an O(1) prefactor uncertainty.
- **Gauges.** κ=0 matches the unflavoured Boltzmann equation to 5e-14. κ=10⁶ matches the fully
  flavoured Boltzmann equation to 5e-7. Efficiency vs BDR eq. (12) is 0.93–0.98, and tolerance
  1e-12 vs 1e-10 agree to 2e-13. Five planted defects fire.
- **Crossover location.** κ½ = 0.024–0.39. In M1 terms, flavour effects are half on at
  M1 ≈ 1.5×10¹² (K=10, p=0.15) to 2.5×10¹³ GeV (K=1000, p=0.5). BDR's criterion puts the
  fully-flavoured edge at κ ≈ 2.5–13; measured κ90 is 6–120× below it in 14/15 rows. This
  agrees in direction with De Simone–Riotto's numerics (hep-ph/0611357: "the real bound is
  weaker"). It is also in the same window as Beneke et al.'s (1007.4783) intermediate regime of
  5×10¹¹–10¹³ GeV.
- **Overshoot (POST-HOC, not staked; posthoc_overshoot.json).** The peak sits at κ ≈ 0.3–2.5
  (M1 ≈ 2×10¹¹–2×10¹² GeV). Tr_peak/Tr_flavoured = 1.04 (K=10) rising to 1.50 (K=1000), which is
  2.7–3.3× the unflavoured value. Radau at rtol 1e-12 and LSODA agree to 4 digits. These are grid
  maxima, so they are lower bounds on the peak. Mechanism, from the derivation already in
  PREREG §2: the Zeno-protected store's slowest washout rate λ_min stays strictly below the
  flavoured slow rate W·min(C²,S²) for every κ. An asymmetry parked there therefore survives
  better than in either limit. I derived this and still staked monotone. The kill is mine.
- **Phantom (Δε=0.3, unstaked).** At p=0.15 the fully flavoured limit lies BELOW the unflavoured
  one, and the intermediate curve dips below both (f up to 1.30 at K=300). The intermediate
  extremum appears with phantom terms too.

## Deviations and misfits

- The κ½ ratios drift systematically from 1.0 (K=10) to 0.81 (K=1000). The single-exponential
  closure misses the overshoot, so the measured curve rises faster than 1−e^{−κ/κ0}. This is the
  same physics that killed A4. A2 passed inside its band, but the residual has a structure and
  the closure is not exact.
- A3's failed row (p=0.15, K=10) has the τ flavour in weak washout (pK = 1.5). There the leak
  window is short and the Zeno regime assumption (κ ≪ W over the window) is marginal.
- Seen before freeze: the A1 configuration (K=30, p=0.3) and κ½ at (p=0.5, K=10/100), via a
  plant that turned out to be an exact reparametrisation. All are disclosed and not staked.

## Prior art (grading per item; arXiv ids opened)

- **Flavoured leptogenesis.** Abada et al. hep-ph/0601083; Nardi–Nir–Roulet–Racker
  hep-ph/0601084 (abstracts). Flavour effects come from charged-lepton Yukawa decoherence.
  Rule language **renames** this.
- **Blanchet–Di Bari–Raffelt hep-ph/0611337 (full text).** Has the quantum-Zeno statement
  verbatim ("the density matrix stays in the direction favored by the fastest term"). It also
  says flavour has no effect as K→0, which is the reader rule's "reading does not write".
  **Renames.** Their criterion κ ≳ 2W(z_B) is the comparator our A3 beat in 14/15 rows. They
  explicitly left the intermediate regime to a full kinetic treatment.
- **Blanchet–Di Bari–Jones–Marzola 1112.4528 (full text).** The orthogonal component escapes
  washout, and "charged lepton interactions just damp the off-diagonal terms without affecting
  the total asymmetry". That is the reader rule and the protected fibre, both already there.
  **Renames.**
- **De Simone–Riotto hep-ph/0611357 (full text).** Analytic plus numeric transition. Their
  crossover estimate M1 ≲ (K_αα/K)·10¹² GeV is K-independent in κ, and their numerics say
  flavour sets in earlier than the estimate. **Convergent** with A2/A2s/A3.
- **Beneke et al. 1007.4783 (full text, Fig. 4 viewed).** CTP equations interpolate between the
  limits and show a ~4% bump above fully flavoured in Scenario A. **Convergent in sign** with the
  overshoot, and much smaller in size. That fits our model omitting Re Λ_τ oscillations, which
  De Simone–Riotto say speed up the projection.
- **ARS hep-ph/9803255 and Asaka–Shaposhnikov hep-ph/0505013 (abstracts).** The asymmetry comes
  from coherent sterile oscillations, so decoherence timing matters. Rule language **renames**.
  Not computed here.
- **EW-baryogenesis quantum transport.** Prokopec–Schmidt–Weinstock hep-ph/0312110 and
  Cirigliano–Lee–Ramsey-Musolf–Tulin 0912.3523 (abstracts): flavour coherence plus collisions in
  a CP-violating background. **Renames**.
- **Affleck–Dine (1985) and Cohen–Kaplan (1987).** No arXiv ids, not opened. Affleck–Dine is
  structurally closest to the lockdown paper (a kicked condensate, then frozen). A position-type
  reader L(φ) commutes with every position function, so [L,[L,Q]] = 0: its dissipator never
  changes ⟨Q⟩ directly, and charge moves only through the U(1)-breaking torque. This one-line
  note was not staked or simulated. The condensate is classical, with huge occupation numbers
  (Lloyd-Stubbs–McDonald 2008.04339, search result only), so decoherence is a non-issue there.
- **Zeno elsewhere.** Boyanovsky–Ho hep-ph/0612092 (Zeno suppression of sterile production) and
  B-meson baryogenesis 1907.10612 (Zeno decoherence kills the asymmetry) are search results
  only. Zeno-and-baryogenesis is established ground.

## Getting to η_B = 6.1×10⁻¹⁰ (anchor: Planck 6.12±0.04 ×10⁻¹⁰)

η_B ≈ 0.96×10⁻² ε1 κ_f (BDR eq. 14). In this model κ_f = Tr N_f, which is 0.032 at K=10 and
0.0020 at K=100 unflavoured. At K=10, η_B needs ε1 ≈ 2.0×10⁻⁶. The Davidson–Ibarra bound
ε1 ≤ 3M1 m_atm/(16π v²) ≈ 9.9×10⁻¹⁷ M1/GeV then needs M1 ≳ 2×10¹⁰ GeV. The flavour factor
measured here (≤ 2.7× fully flavoured, ≤ 3.3× at the intermediate peak) lowers that by about
3×, with no change of order. Whether ε1 has the right sign and size comes from the seesaw's CP
phases and B−L violation from the Majorana mass. The framework supplies **neither**. What it
can do is tell you **which** washout channels a given decoherence rate disables. That is a
modifier of κ_f at the factor-of-a-few level, not a source.

## What this does not license

- Any claim that decoherence, Zeno, or "reading" generates matter. Reading does not write.
- The overshoot's size as physics. It holds in a pure-reader two-flavour toy. Re Λ_τ
  oscillations, spectators, ΔL=2 terms and the third flavour are omitted, and the CTP
  calculation shows ~4%. The open step is to re-run A4 with the Re Λ_τ commutator and spectator
  coefficients, under a fresh prereg.
- A Stance edit. This is a credited calibration plus one model-scoped post-hoc feature, and
  none of it was rule-6 support except A2/A2s, which are confirmed advance predictions on a
  model.

## Files

PREREG.md, predictions.json, predict.py, lepto.py, crossover.py, gauge.py/gauge.json/gauge.log,
gauge2.py/gauge2.json/gauge2.log, gauge_summary.log, run_arms.py, arms.json, arms.log,
analyze.py, analyze.log, verdicts.json, posthoc_overshoot.py, posthoc_overshoot.json, RESUME.md
— all in /home/emoore/CIRISOntology/scratchpad/lockdown/t5_baryo/.
