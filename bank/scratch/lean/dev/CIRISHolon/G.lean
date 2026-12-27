import Mathlib.Probability.Distributions.Gaussian
import Mathlib.MeasureTheory.Integral.IntegralEqImproper
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.Ring
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.LinearCombination
import Mathlib.Tactic.IntervalCases

namespace CIRISHolon.G

open Real MeasureTheory ProbabilityTheory Finset
open scoped NNReal ENNReal

/-- The Gaussian of mean 0 and variance `s²`: Mathlib's `gaussianReal`. -/
noncomputable def gauss (s : ℝ) : Measure ℝ := gaussianReal 0 ⟨s ^ 2, sq_nonneg s⟩

instance (s : ℝ) : IsProbabilityMeasure (gauss s) := by
  unfold gauss
  infer_instance

/-- A power times the bell `exp (−b y²)` sums over the whole line. -/
theorem bell_integrable {b : ℝ} (hb : 0 < b) (n : ℕ) :
    Integrable fun y : ℝ => y ^ n * exp (-b * y ^ 2) := by
  have h := integrable_rpow_mul_exp_neg_mul_sq hb (s := (n : ℝ))
    (by have : (0 : ℝ) ≤ n := n.cast_nonneg; linarith)
  simpa only [Real.rpow_natCast] using h

/-- The bell's own rule, by parts. -/
theorem bell_step {b : ℝ} (hb : 0 < b) (n : ℕ) :
    (n + 1) * ∫ y : ℝ, y ^ n * exp (-b * y ^ 2)
      = 2 * b * ∫ y : ℝ, y ^ (n + 2) * exp (-b * y ^ 2) := by
  have hd : ∀ y : ℝ, HasDerivAt (fun y : ℝ => y ^ (n + 1) * exp (-b * y ^ 2))
      ((n + 1) * (y ^ n * exp (-b * y ^ 2)) - 2 * b * (y ^ (n + 2) * exp (-b * y ^ 2))) y := by
    intro y
    have h1 := (hasDerivAt_id y).pow (n + 1)
    have h2 := (((hasDerivAt_id y).pow 2).const_mul (-b)).exp
    convert h1.mul h2 using 1
    simp only [id, Nat.add_sub_cancel, Nat.cast_add, Nat.cast_one, Nat.cast_ofNat, Nat.reduceSub,
      pow_one, mul_one]
    ring
  have i0 := (bell_integrable hb n).const_mul ((n : ℝ) + 1)
  have i2 := (bell_integrable hb (n + 2)).const_mul (2 * b)
  have h0 := integral_eq_zero_of_hasDerivAt_of_integrable hd (i0.sub i2) (bell_integrable hb (n + 1))
  rw [integral_sub i0 i2, integral_mul_left, integral_mul_left] at h0
  linarith

/-- The bell's first power sums to 0. -/
theorem bell_first {b : ℝ} (hb : 0 < b) : ∫ y : ℝ, y ^ 1 * exp (-b * y ^ 2) = 0 := by
  have hd : ∀ y : ℝ, HasDerivAt (fun y : ℝ => exp (-b * y ^ 2))
      (-(2 * b) * (y ^ 1 * exp (-b * y ^ 2))) y := by
    intro y
    have h2 := (((hasDerivAt_id y).pow 2).const_mul (-b)).exp
    convert h2 using 1
    simp only [id, Nat.cast_ofNat, Nat.reduceSub, pow_one, mul_one]
    ring
  have i1 := (bell_integrable hb 1).const_mul (-(2 * b))
  have h0 := integral_eq_zero_of_hasDerivAt_of_integrable hd i1 (integrable_exp_neg_mul_sq hb)
  rw [integral_mul_left] at h0
  rcases mul_eq_zero.1 h0 with h | h
  · linarith
  · exact h

theorem var_ne {s : ℝ} (hs : s ≠ 0) : (⟨s ^ 2, sq_nonneg s⟩ : ℝ≥0) ≠ 0 := fun h =>
  hs (pow_eq_zero_iff two_ne_zero |>.1 (congrArg ((↑) : ℝ≥0 → ℝ) h))

/-- Under the Gaussian of a width over 0 a mean is the bell's sum, over the bell's own. -/
theorem gauss_bell {s : ℝ} (hs : s ≠ 0) (f : ℝ → ℝ) :
    ∫ y, f y ∂(gauss s) = (√(2 * π * s ^ 2))⁻¹ * ∫ y, f y * exp (-(2 * s ^ 2)⁻¹ * y ^ 2) := by
  have e : gaussianPDF 0 ⟨s ^ 2, sq_nonneg s⟩
      = fun y => (((gaussianPDFReal 0 ⟨s ^ 2, sq_nonneg s⟩ y).toNNReal : ℝ≥0) : ℝ≥0∞) := rfl
  unfold gauss
  rw [gaussianReal_of_var_ne_zero _ (var_ne hs), e,
    integral_withDensity_eq_integral_smul (measurable_gaussianPDFReal _ _).real_toNNReal,
    ← integral_mul_left]
  refine integral_congr_ae (ae_of_all _ fun y => ?_)
  beta_reduce
  rw [NNReal.smul_def, Real.coe_toNNReal _ (gaussianPDFReal_nonneg _ _ _), smul_eq_mul]
  simp only [gaussianPDFReal, NNReal.coe_mk, sub_zero]
  have : -y ^ 2 / (2 * s ^ 2) = -(2 * s ^ 2)⁻¹ * y ^ 2 := by
    field_simp
  rw [this]
  ring

theorem gauss_zero : gauss 0 = Measure.dirac 0 := by
  unfold gauss
  have : (⟨(0 : ℝ) ^ 2, sq_nonneg 0⟩ : ℝ≥0) = 0 := by
    ext
    simp
  rw [this, gaussianReal_zero_var]

/-- **The Gaussian's own rule.** Its mean of `y^(n+2)` is `(n+1) s²` times its mean of `y^n`. -/
theorem gauss_step (s : ℝ) (n : ℕ) :
    ∫ y, y ^ (n + 2) ∂(gauss s) = (n + 1) * s ^ 2 * ∫ y, y ^ n ∂(gauss s) := by
  rcases eq_or_ne s 0 with rfl | hs
  · rw [gauss_zero, integral_dirac, integral_dirac]
    simp
  · have hb : 0 < (2 * s ^ 2)⁻¹ := by positivity
    have h := bell_step hb n
    have hs2 : s ^ 2 ≠ 0 := pow_ne_zero 2 hs
    have h' : ∫ y, y ^ (n + 2) * exp (-(2 * s ^ 2)⁻¹ * y ^ 2)
        = (n + 1) * s ^ 2 * ∫ y, y ^ n * exp (-(2 * s ^ 2)⁻¹ * y ^ 2) := by
      field_simp at h ⊢
      linarith
    rw [gauss_bell hs, gauss_bell hs, h']
    ring

theorem gauss_zeroth (s : ℝ) : ∫ y, y ^ 0 ∂(gauss s) = 1 := by
  simp

theorem gauss_first (s : ℝ) : ∫ y, y ^ 1 ∂(gauss s) = 0 := by
  rcases eq_or_ne s 0 with rfl | hs
  · rw [gauss_zero, integral_dirac]
    simp
  · have hb : 0 < (2 * s ^ 2)⁻¹ := by positivity
    rw [gauss_bell hs, bell_first hb, mul_zero]

theorem gauss_second (s : ℝ) : ∫ y, y ^ 2 ∂(gauss s) = s ^ 2 := by
  rw [gauss_step s 0, gauss_zeroth]
  simp

theorem gauss_third (s : ℝ) : ∫ y, y ^ 3 ∂(gauss s) = 0 := by
  rw [gauss_step s 1, gauss_first]
  simp

theorem gauss_fourth (s : ℝ) : ∫ y, y ^ 4 ∂(gauss s) = 3 * s ^ 4 := by
  rw [gauss_step s 2, gauss_second]
  push_cast
  ring

theorem gauss_fifth (s : ℝ) : ∫ y, y ^ 5 ∂(gauss s) = 0 := by
  rw [gauss_step s 3, gauss_third]
  simp

theorem gauss_sixth (s : ℝ) : ∫ y, y ^ 6 ∂(gauss s) = 15 * s ^ 6 := by
  rw [gauss_step s 4, gauss_fourth]
  push_cast
  ring

noncomputable def spring (k x : ℝ) : ℝ := k * x ^ 2 / 2
noncomputable def sides (f : ℝ → ℝ) (x s : ℝ) : ℝ := (f (x + s) + f (x - s)) / 2

/-- The mean of `f` over three lay-offs from the place `x`: `−√3 s`, `0` and `√3 s`, with the
    weights `1/6`, `2/3` and `1/6`. -/
noncomputable def three (f : ℝ → ℝ) (x s : ℝ) : ℝ :=
  1 / 6 * f (x - √3 * s) + 2 / 3 * f x + 1 / 6 * f (x + √3 * s)

theorem root_three : (√3 : ℝ) ^ 2 = 3 := Real.sq_sqrt (by norm_num)

theorem spring_three (k x s : ℝ) : three (spring k) x s = spring k x + k * s ^ 2 / 2 := by
  unfold three spring
  linear_combination (k * s ^ 2 / 6) * root_three

theorem spring_three_push (k x s : ℝ) : three (fun y => -(k * y)) x s = -(k * x) := by
  unfold three
  ring

/-- Every power sums under the Gaussian. -/
theorem gauss_integrable (s : ℝ) (n : ℕ) : Integrable (fun y : ℝ => y ^ n) (gauss s) := by
  rcases eq_or_ne s 0 with rfl | hs
  · rw [gauss_zero]
    exact (integrable_const _).congr (ae_eq_dirac (a := (0 : ℝ)) fun y : ℝ => y ^ n).symm
  · have hb : 0 < (2 * s ^ 2)⁻¹ := by positivity
    have e : gaussianPDF 0 ⟨s ^ 2, sq_nonneg s⟩
        = fun y => (((gaussianPDFReal 0 ⟨s ^ 2, sq_nonneg s⟩ y).toNNReal : ℝ≥0) : ℝ≥0∞) := rfl
    unfold gauss
    rw [gaussianReal_of_var_ne_zero _ (var_ne hs), e,
      integrable_withDensity_iff_integrable_smul (measurable_gaussianPDFReal _ _).real_toNNReal]
    refine ((bell_integrable hb n).const_mul (√(2 * π * s ^ 2))⁻¹).congr (ae_of_all _ fun y => ?_)
    beta_reduce
    rw [NNReal.smul_def, Real.coe_toNNReal _ (gaussianPDFReal_nonneg _ _ _), smul_eq_mul]
    simp only [gaussianPDFReal, NNReal.coe_mk, sub_zero]
    have : -y ^ 2 / (2 * s ^ 2) = -(2 * s ^ 2)⁻¹ * y ^ 2 := by
      field_simp
    rw [this]
    ring

theorem coin_gauss (s : ℝ) {n : ℕ} (hn : n ≤ 3) :
    sides (fun y => y ^ n) 0 s = ∫ y, y ^ n ∂(gauss s) := by
  unfold sides
  interval_cases n
  · rw [gauss_zeroth]
    norm_num
  · rw [gauss_first]
    ring
  · rw [gauss_second]
    ring
  · rw [gauss_third]
    ring

theorem coin_fourth (s : ℝ) : sides (fun y => y ^ 4) 0 s = s ^ 4 := by
  unfold sides
  ring

theorem coin_short (s : ℝ) : ∫ y, y ^ 4 ∂(gauss s) - sides (fun y => y ^ 4) 0 s = 2 * s ^ 4 := by
  rw [gauss_fourth, coin_fourth]
  ring

theorem two_fourth {a b p q s : ℝ} (h0 : p + q = 1) (h1 : p * a + q * b = 0)
    (h2 : p * a ^ 2 + q * b ^ 2 = s ^ 2) (h3 : p * a ^ 3 + q * b ^ 3 = 0) :
    p * a ^ 4 + q * b ^ 4 = s ^ 4 := by
  linear_combination (-(p * a ^ 4 + q * b ^ 4)) * h0 + (q * a + p * b) * h3
    - (q * a * b ^ 2 + p * b * a ^ 2) * h1 + (p * a ^ 2 + q * b ^ 2 + s ^ 2) * h2

theorem two_values {a b p q s : ℝ} (hs : s ≠ 0) (h0 : p + q = 1)
    (h1 : p * a ^ 1 + q * b ^ 1 = ∫ y, y ^ 1 ∂(gauss s))
    (h2 : p * a ^ 2 + q * b ^ 2 = ∫ y, y ^ 2 ∂(gauss s))
    (h3 : p * a ^ 3 + q * b ^ 3 = ∫ y, y ^ 3 ∂(gauss s)) :
    p * a ^ 4 + q * b ^ 4 ≠ ∫ y, y ^ 4 ∂(gauss s) := by
  rw [gauss_first, pow_one, pow_one] at h1
  rw [gauss_second] at h2
  rw [gauss_third] at h3
  rw [gauss_fourth, two_fourth h0 h1 h2 h3]
  have : 0 < s ^ 4 := by positivity
  linarith

theorem three_gauss (s : ℝ) {n : ℕ} (hn : n ≤ 5) :
    three (fun y => y ^ n) 0 s = ∫ y, y ^ n ∂(gauss s) := by
  have h4 : (√3 : ℝ) ^ 4 = 9 := by
    rw [show (4 : ℕ) = 2 * 2 from rfl, pow_mul, root_three]
    norm_num
  unfold three
  interval_cases n
  · rw [gauss_zeroth]
    norm_num
  · rw [gauss_first]
    ring
  · rw [gauss_second]
    linear_combination (1 / 3 * s ^ 2) * root_three
  · rw [gauss_third]
    ring
  · rw [gauss_fourth]
    linear_combination (1 / 3 * s ^ 4) * h4
  · rw [gauss_fifth]
    ring

theorem three_sixth (s : ℝ) : three (fun y => y ^ 6) 0 s = 9 * s ^ 6 := by
  have h6 : (√3 : ℝ) ^ 6 = 27 := by
    rw [show (6 : ℕ) = 2 * 3 from rfl, pow_mul, root_three]
    norm_num
  unfold three
  linear_combination (1 / 3 * s ^ 6) * h6

theorem coin_law (c : ℕ → ℝ) (s : ℝ) :
    sides (fun y => ∑ n ∈ range 4, c n * y ^ n) 0 s
      = ∫ y, ∑ n ∈ range 4, c n * y ^ n ∂(gauss s) := by
  have lin : sides (fun y => ∑ n ∈ range 4, c n * y ^ n) 0 s
      = ∑ n ∈ range 4, c n * sides (fun y => y ^ n) 0 s := by
    unfold sides
    rw [← sum_add_distrib, sum_div]
    exact sum_congr rfl fun n _ => by ring
  rw [integral_finset_sum _ fun n _ => (gauss_integrable s n).const_mul (c n), lin]
  refine sum_congr rfl fun n hn => ?_
  rw [integral_mul_left, coin_gauss s (by have := mem_range.1 hn; omega)]

theorem three_law (c : ℕ → ℝ) (s : ℝ) :
    three (fun y => ∑ n ∈ range 6, c n * y ^ n) 0 s
      = ∫ y, ∑ n ∈ range 6, c n * y ^ n ∂(gauss s) := by
  have lin : three (fun y => ∑ n ∈ range 6, c n * y ^ n) 0 s
      = ∑ n ∈ range 6, c n * three (fun y => y ^ n) 0 s := by
    unfold three
    rw [mul_sum, mul_sum, mul_sum, ← sum_add_distrib, ← sum_add_distrib]
    exact sum_congr rfl fun n _ => by ring
  rw [integral_finset_sum _ fun n _ => (gauss_integrable s n).const_mul (c n), lin]
  refine sum_congr rfl fun n hn => ?_
  rw [integral_mul_left, three_gauss s (by have := mem_range.1 hn; omega)]

end CIRISHolon.G
