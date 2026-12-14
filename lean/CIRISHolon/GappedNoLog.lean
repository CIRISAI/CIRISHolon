/-
CIRISHolon.GappedNoLog: a gapped cone contributes nothing to light's logarithm.

Light's one-loop response is read with the basis `D0 + D2 q² + D4 q⁴ + L ln (1 / q)` (HAND-1's and HAND-5's fits,
`conformance/unify/HAND5_STAKE.md`, section 2). `ConeCount` gives `L` for massless cones from their velocity matrices.
This file defines a cone's contribution to `L` as the low-`q` coefficient of `ln (1 / q)` in its response and proves
it is zero for a gapped cone, in the model the record defines: the massive Dirac step
`[[v . σ, m], [m, -v . σ]]` of `WilsonRead.dirac`, whose levels are `± sqrt (|v|² + m²)` (`WilsonRead.dirac_sq`).

PROVED.

  The coefficient of the logarithm.
  * `HasLogCoeff`        A response `F` has logarithm coefficient `L` when `F q / ln (1 / q) → L` as `q → 0⁺`.
  * `log_inv_atTop`      `ln (1 / q) → ∞` as `q → 0⁺`.
  * `bounded_no_log`     **A response bounded near `q = 0` has logarithm coefficient `0`.**
  * `log_coeff_unique`   The coefficient is unique.
  * `fit_L_zero`         For the record's basis: if `D0 + D2 q² + D4 q⁴ + L ln (1 / q)` is bounded near `q = 0`, then
                         `L = 0`.

  The massive Dirac cone.
  * `E`, `nsq_nonneg`, `E_sq`, `E_ge`, `E_pos`, `dirac_levels`  The level `E (k) = sqrt (|k|² + m²)`: the step squares to `E² 1`,
                         and `E ≥ |m|`.
  * `denominator_ge`     The pair denominator `E (k) + E (k + q e)` is at least `2 |m|`.
  * `resp`, `resp_bounded`  The cone's response, the integral over a ball of a vertex numerator `N` over the pair
                         denominator: with `|N| ≤ C` it is bounded by `C / (2 |m|)` times the ball's volume, at
                         every `q`.
  * `gapped_no_log`      **A gapped cone, `m ≠ 0`, contributes nothing to `L`.**
  * `gapped_fit_L_zero`  Read with the record's basis, its fitted `L` is `0`.
  * `massless_denominator_zero`  At `m = 0` the pair denominator vanishes at the node: the bound needs the gap.

  The carrier's node.
  * `floquet_denominator`  On HAND-5's carrier at a node the two halves sit at `e^{∓ i m}`
                         (`MirrorCarrier.mix_split`); their difference has size `2 |sin m|`.
  * `floquet_gap_at_one` At `λ = 1` it is positive at every node off the origin (`NoLogAtOne.gapped_at_one`).

WHAT THE MODEL LEAVES FOR THE FULL CARRIER. The model is the continuum cone with a constant mass and a bounded
vertex numerator over a ball. The carrier's response near a node is a sum over the zone of the carrier's quasi-energy
denominators `1 - e^{i (φ - φ')}` with the dressed hops' vertices (`LinkRead.turnOp_dress`) and the mass's vertices
`m_1`, `m_2` (`HAND5_STAKE.md`, section 2). The full statement owes three pieces: the carrier's light response written
as such a sum in Lean; a lower bound of its denominators near the node by the half-gap `dist (m, π ℤ)` (its value at
the node is `floquet_denominator`); and a bound on the vertices near the node. With those, `bounded_no_log` gives the
node's `L = 0`.
-/
import Mathlib
import CIRISHolon.NoLogAtOne

namespace CIRISHolon.GappedNoLog

open Filter Topology MeasureTheory

/-! ## The coefficient of the logarithm. -/

/-- A response `F` has logarithm coefficient `L`. -/
def HasLogCoeff (F : ℝ → ℝ) (L : ℝ) : Prop :=
  Tendsto (fun q => F q / Real.log (1 / q)) (𝓝[>] 0) (𝓝 L)

theorem log_inv_atTop : Tendsto (fun q : ℝ => Real.log (1 / q)) (𝓝[>] 0) atTop := by
  have h := Real.tendsto_log_nhdsWithin_zero_right
  have h2 : Tendsto (fun q : ℝ => -Real.log q) (𝓝[>] 0) atTop := tendsto_neg_atBot_atTop.comp h
  refine h2.congr' ?_
  filter_upwards [self_mem_nhdsWithin] with q hq
  rw [one_div, Real.log_inv]

/-- **A response bounded near `q = 0` has logarithm coefficient `0`.** -/
theorem bounded_no_log (F : ℝ → ℝ) (B δ : ℝ) (hδ : 0 < δ) (hB : ∀ q, 0 < q → q < δ → |F q| ≤ B) :
    HasLogCoeff F 0 := by
  unfold HasLogCoeff
  have hlog := log_inv_atTop
  have hB' : Tendsto (fun q => B / Real.log (1 / q)) (𝓝[>] 0) (𝓝 0) :=
    tendsto_const_nhds.div_atTop hlog
  rw [tendsto_zero_iff_norm_tendsto_zero]
  have hpos : ∀ᶠ q in 𝓝[>] (0 : ℝ), 0 < Real.log (1 / q) := hlog.eventually_gt_atTop 0
  have hin : ∀ᶠ q in 𝓝[>] (0 : ℝ), q ∈ Set.Ioo 0 δ := Ioo_mem_nhdsWithin_Ioi' hδ
  apply squeeze_zero' (Eventually.of_forall (fun q => norm_nonneg _)) _ hB'
  filter_upwards [hpos, hin] with q h1 h2
  rw [Real.norm_eq_abs, abs_div, abs_of_pos h1]
  exact div_le_div_of_nonneg_right (hB q h2.1 h2.2) h1.le

/-- The coefficient is unique. -/
theorem log_coeff_unique (F : ℝ → ℝ) (L L' : ℝ) (h : HasLogCoeff F L) (h' : HasLogCoeff F L') : L = L' :=
  tendsto_nhds_unique h h'

/-- **For the record's basis:** if the fit form is bounded near `q = 0`, its `L` is `0`. -/
theorem fit_L_zero (D0 D2 D4 L B δ : ℝ) (hδ : 0 < δ)
    (hB : ∀ q, 0 < q → q < δ → |D0 + D2 * q ^ 2 + D4 * q ^ 4 + L * Real.log (1 / q)| ≤ B) : L = 0 := by
  by_contra hL
  have hlog := log_inv_atTop
  have hL0 : 0 < |L| := abs_pos.mpr hL
  set B' := B + |D0| + |D2| + |D4|
  have ev1 : ∀ᶠ q in 𝓝[>] (0 : ℝ), B' / |L| + 1 < Real.log (1 / q) := hlog.eventually_gt_atTop _
  have ev2 : ∀ᶠ q in 𝓝[>] (0 : ℝ), q ∈ Set.Ioo 0 (min δ 1) := Ioo_mem_nhdsWithin_Ioi' (lt_min hδ one_pos)
  obtain ⟨q, h1, h2⟩ := (ev1.and ev2).exists
  have hq0 : 0 < q := h2.1
  have hq1 : q < 1 := lt_of_lt_of_le h2.2 (min_le_right _ _)
  have hqδ : q < δ := lt_of_lt_of_le h2.2 (min_le_left _ _)
  have hb := hB q hq0 hqδ
  have hq2 : q ^ 2 ≤ 1 := by nlinarith
  have hq4 : q ^ 4 ≤ 1 := by nlinarith [sq_nonneg (q ^ 2)]
  have t2 : |D2 * q ^ 2| ≤ |D2| := by
    rw [abs_mul, abs_of_nonneg (pow_nonneg hq0.le 2)]; nlinarith [abs_nonneg D2]
  have t4 : |D4 * q ^ 4| ≤ |D4| := by
    rw [abs_mul, abs_of_nonneg (pow_nonneg hq0.le 4)]; nlinarith [abs_nonneg D4]
  have tri : |L * Real.log (1 / q)| ≤ B' := by
    have e : L * Real.log (1 / q)
        = (D0 + D2 * q ^ 2 + D4 * q ^ 4 + L * Real.log (1 / q)) - D0 - D2 * q ^ 2 - D4 * q ^ 4 := by ring
    rw [e]
    have a1 := abs_sub (D0 + D2 * q ^ 2 + D4 * q ^ 4 + L * Real.log (1 / q) - D0 - D2 * q ^ 2) (D4 * q ^ 4)
    have a2 := abs_sub (D0 + D2 * q ^ 2 + D4 * q ^ 4 + L * Real.log (1 / q) - D0) (D2 * q ^ 2)
    have a3 := abs_sub (D0 + D2 * q ^ 2 + D4 * q ^ 4 + L * Real.log (1 / q)) D0
    simp only [B']
    linarith
  have hlogpos : 0 < Real.log (1 / q) := by
    have : 0 ≤ B' / |L| := div_nonneg (by
      simp only [B']
      have := abs_nonneg (D0 + D2 * q ^ 2 + D4 * q ^ 4 + L * Real.log (1 / q))
      linarith [abs_nonneg D0, abs_nonneg D2, abs_nonneg D4]) hL0.le
    linarith
  rw [abs_mul, abs_of_pos hlogpos] at tri
  have : |L| * (B' / |L| + 1) < |L| * Real.log (1 / q) := mul_lt_mul_of_pos_left h1 hL0
  rw [mul_add, mul_div_cancel₀ _ hL0.ne', mul_one] at this
  linarith

/-! ## The massive Dirac cone. -/

/-- The cone's level: `sqrt (|k|² + m²)`. -/
noncomputable def E (m : ℝ) (k : Fin 3 → ℝ) : ℝ := Real.sqrt (WilsonRead.nsq k + m ^ 2)

theorem nsq_nonneg (k : Fin 3 → ℝ) : 0 ≤ WilsonRead.nsq k := by
  unfold WilsonRead.nsq; positivity

theorem E_sq (m : ℝ) (k : Fin 3 → ℝ) : E m k ^ 2 = WilsonRead.nsq k + m ^ 2 :=
  Real.sq_sqrt (by have := nsq_nonneg k; positivity)

/-- **The step's levels are `± E`.** -/
theorem dirac_levels (m : ℝ) (k : Fin 3 → ℝ) :
    WilsonRead.dirac k m * WilsonRead.dirac k m
      = ((E m k ^ 2 : ℝ) : ℂ) • (1 : Matrix (Fin 2 ⊕ Fin 2) (Fin 2 ⊕ Fin 2) ℂ) := by
  rw [WilsonRead.dirac_sq, E_sq]

theorem E_ge (m : ℝ) (k : Fin 3 → ℝ) : |m| ≤ E m k := by
  rw [← Real.sqrt_sq_eq_abs]
  exact Real.sqrt_le_sqrt (by linarith [nsq_nonneg k])

theorem E_pos (m : ℝ) (hm : m ≠ 0) (k : Fin 3 → ℝ) : 0 < E m k :=
  lt_of_lt_of_le (abs_pos.mpr hm) (E_ge m k)

/-- The pair denominator is at least `2 |m|`. -/
theorem denominator_ge (m : ℝ) (k p : Fin 3 → ℝ) : 2 * |m| ≤ E m k + E m p := by
  have := E_ge m k; have := E_ge m p; linarith

/-- The cone's response: a vertex numerator over the pair denominator, integrated over a ball. -/
noncomputable def resp (m Λ : ℝ) (N : (Fin 3 → ℝ) → ℝ → ℝ) (e : Fin 3 → ℝ) (q : ℝ) : ℝ :=
  ∫ k in Metric.closedBall (0 : Fin 3 → ℝ) Λ, N k q / (E m k + E m (k + q • e))

/-- **The gapped cone's response is bounded at every `q`.** -/
theorem resp_bounded (m Λ C : ℝ) (hm : m ≠ 0) (N : (Fin 3 → ℝ) → ℝ → ℝ) (e : Fin 3 → ℝ) (q : ℝ)
    (hN : ∀ k, |N k q| ≤ C) :
    |resp m Λ N e q|
      ≤ C / (2 * |m|) * (volume (Metric.closedBall (0 : Fin 3 → ℝ) Λ)).toReal := by
  have hm0 : 0 < 2 * |m| := by have := abs_pos.mpr hm; linarith
  have hC : 0 ≤ C := le_trans (abs_nonneg _) (hN 0)
  rw [← Real.norm_eq_abs]
  apply norm_setIntegral_le_of_norm_le_const' measure_closedBall_lt_top
    Metric.isClosed_ball.measurableSet
  intro k _
  have hd := denominator_ge m k (k + q • e)
  have hdpos : 0 < E m k + E m (k + q • e) := lt_of_lt_of_le hm0 hd
  rw [Real.norm_eq_abs, abs_div, abs_of_pos hdpos]
  calc |N k q| / (E m k + E m (k + q • e)) ≤ C / (E m k + E m (k + q • e)) :=
        div_le_div_of_nonneg_right (hN k) hdpos.le
    _ ≤ C / (2 * |m|) := div_le_div_of_nonneg_left hC hm0 hd

/-- **A gapped cone contributes nothing to light's logarithm.** -/
theorem gapped_no_log (m Λ C δ : ℝ) (hm : m ≠ 0) (hδ : 0 < δ) (N : (Fin 3 → ℝ) → ℝ → ℝ) (e : Fin 3 → ℝ)
    (hN : ∀ k q, 0 < q → q < δ → |N k q| ≤ C) :
    HasLogCoeff (resp m Λ N e) 0 :=
  bounded_no_log _ _ δ hδ (fun q h0 h1 => resp_bounded m Λ C hm N e q (fun k => hN k q h0 h1))

/-- **Read with the record's basis, a gapped cone's fitted `L` is `0`.** -/
theorem gapped_fit_L_zero (m Λ C δ : ℝ) (hm : m ≠ 0) (hδ : 0 < δ) (N : (Fin 3 → ℝ) → ℝ → ℝ)
    (e : Fin 3 → ℝ) (hN : ∀ k q, 0 < q → q < δ → |N k q| ≤ C) (D0 D2 D4 L : ℝ)
    (hfit : ∀ q, 0 < q → q < δ → resp m Λ N e q = D0 + D2 * q ^ 2 + D4 * q ^ 4 + L * Real.log (1 / q)) :
    L = 0 := by
  apply fit_L_zero D0 D2 D4 L
    (C / (2 * |m|) * (volume (Metric.closedBall (0 : Fin 3 → ℝ) Λ)).toReal) δ hδ
  intro q h0 h1
  rw [← hfit q h0 h1]
  exact resp_bounded m Λ C hm N e q (fun k => hN k q h0 h1)

/-- At `m = 0` the pair denominator vanishes at the node. -/
theorem massless_denominator_zero (e : Fin 3 → ℝ) : E 0 0 + E 0 (0 + (0 : ℝ) • e) = 0 := by
  simp [E, WilsonRead.nsq]

/-! ## The carrier's node. -/

/-- **The carrier's halves at a node differ by `2 |sin m|`.** -/
theorem floquet_denominator (m : ℝ) :
    ‖Complex.exp (-(m * Complex.I)) - Complex.exp (m * Complex.I)‖ = 2 * |Real.sin m| := by
  have e : Complex.exp (-(m * Complex.I)) - Complex.exp (m * Complex.I)
      = ((-2 * Real.sin m : ℝ) : ℂ) * Complex.I := by
    rw [show -((m : ℂ) * Complex.I) = ((-m : ℝ) : ℂ) * Complex.I by push_cast; ring,
      Complex.exp_mul_I, Complex.exp_mul_I, ← Complex.ofReal_cos, ← Complex.ofReal_sin,
      ← Complex.ofReal_cos, ← Complex.ofReal_sin, Real.cos_neg, Real.sin_neg]
    push_cast
    ring
  rw [e, norm_mul, Complex.norm_I, mul_one, Complex.norm_real, Real.norm_eq_abs, abs_mul]
  norm_num

/-- **At `λ = 1` the carrier's node denominator is positive at every node off the origin.** -/
theorem floquet_gap_at_one (i : Fin 10) (hi : i ≠ 0) :
    0 < ‖Complex.exp (-(NoLogAtOne.orbitM i * Complex.I)) - Complex.exp (NoLogAtOne.orbitM i * Complex.I)‖ := by
  rw [floquet_denominator]
  have := (NoLogAtOne.gapped_at_one i hi).1
  have : 0 < |Real.sin (NoLogAtOne.orbitM i)| := abs_pos.mpr this
  linarith

end CIRISHolon.GappedNoLog
