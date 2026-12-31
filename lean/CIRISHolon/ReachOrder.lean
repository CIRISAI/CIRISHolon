/-
CIRISHolon.ReachOrder: a word in the walk's frames that never returns.

The word is the record's, `w = y x y⁻¹ x` (`conformance/omega/BARRINGTON2_STAKE.md`, the row for Brylinski and
Brylinski, view V4): the product of an eighth-turn about axis 1 and an eighth-turn about axis 3.

PROVED.

  1. `w_eq`                 `w = cos²(π/8) - i (cos(π/8) sin(π/8) σ₁ - sin²(π/8) σ₂ + cos(π/8) sin(π/8) σ₃)`.
  2. `w_trace`              Its trace is `(2 + √2)/2`.
  3. `trace_integral_of_pow_eq_one`   A 2 by 2 matrix of determinant 1 with a power equal to 1 has a trace that is an
                            algebraic integer: it is `ζ + ζ⁻¹` for a root of unity `ζ`.
  4. `w_trace_not_integral` `(2 + √2)/2` is a root of `2 X² - 4 X + 1` and is not an algebraic integer.
  5. `w_pow_ne_one`         No power of `w` past the zeroth is `1`.
     `orderOf_w`            So its order is `0`, Mathlib's value for infinite order.

LIMITS. A statement about one matrix. It gives no bound on how near to `1` a power comes.

CREDIT. The word, its trace and the argument by algebraic integers are the record's (BARRINGTON-2, view V4).
-/
import CIRISHolon.ReachFrames
import Mathlib.RingTheory.IntegralClosure.IsIntegralClosure.Basic
import Mathlib.RingTheory.Polynomial.RationalRoot
import Mathlib.RingTheory.IntegralClosure.IntegrallyClosed
import Mathlib.LinearAlgebra.Matrix.ToLinearEquiv
import Mathlib.Analysis.Complex.Polynomial.Basic

namespace CIRISHolon.Reach

open Matrix Complex CIRISHolon.PalindromeCJWW

noncomputable section

/-- The record's word: the product of an eighth-turn about axis 1 and one about axis 3. -/
def w : Matrix (Fin 2) (Fin 2) ℂ := y * x * y⁻¹ * x

theorem w_mem_SU : w ∈ specialUnitaryGroup (Fin 2) ℂ := by
  have hy : y⁻¹ ∈ specialUnitaryGroup (Fin 2) ℂ := by rw [inverse_modes.2.2.1]; exact gridFrame_mem_SU _
  exact mul_mem (mul_mem (mul_mem y_mem_SU x_mem_SU) hy) x_mem_SU

/-- The quarter-turn `y` carries axis 3 to axis 1. -/
theorem y_conj_σ₃ : y * σ₃ * y⁻¹ = σ₁ := by
  have h : E σ₂ (-(Real.pi / 4)) * σ₃ = σ₃ * E σ₂ (Real.pi / 4) := by
    rw [E_anticomm (by rw [σ₂σ₃, σ₃σ₂, neg_neg]), neg_neg]
  rw [y_inv, y_eq_E, h, mul_assoc, E_mul_E _ σ₂_sq, show Real.pi / 4 + Real.pi / 4 = Real.pi / 2 by ring, E,
    Real.cos_pi_div_two, Real.sin_pi_div_two]
  simp only [ofReal_zero, zero_smul, zero_add, ofReal_one, mul_one, mul_smul_comm, σ₃σ₂, smul_neg, smul_smul, I_mul_I,
    neg_smul, one_smul, neg_neg]

theorem w_eq_E : w = E σ₁ (-(Real.pi / 8)) * E σ₃ (-(Real.pi / 8)) := by
  have hy : y * y⁻¹ = 1 := by rw [y_inv, y_eq_E, E_neg_mul _ σ₂_sq]
  have h (t : ℝ) : y * E σ₃ t * y⁻¹ = E σ₁ t := by
    simp only [E, mul_add, add_mul, mul_smul_comm, smul_mul_assoc, mul_one, hy, y_conj_σ₃]
  rw [w, x_eq_E, h]

/-- **`w` in closed form.** -/
theorem w_eq : w = ((Real.cos (Real.pi / 8) ^ 2 : ℝ) : ℂ) • 1
    - I • (((Real.cos (Real.pi / 8) * Real.sin (Real.pi / 8) : ℝ) : ℂ) • σ₁
      - ((Real.sin (Real.pi / 8) ^ 2 : ℝ) : ℂ) • σ₂
      + ((Real.cos (Real.pi / 8) * Real.sin (Real.pi / 8) : ℝ) : ℂ) • σ₃) := by
  rw [w_eq_E, E, E, Real.cos_neg, Real.sin_neg]
  push_cast [-ofReal_cos, -ofReal_sin]
  generalize (Real.cos (Real.pi / 8) : ℂ) = C, (Real.sin (Real.pi / 8) : ℂ) = S
  simp only [add_mul, mul_add, smul_mul_assoc, mul_smul_comm, one_mul, mul_one, σ₁σ₃]
  match_scalars
  · ring
  · ring
  · ring
  · linear_combination (-I * S ^ 2) * I_sq

theorem trace_σ₁ : σ₁.trace = 0 := by simp [σ₁, trace_fin_two]
theorem trace_σ₂ : σ₂.trace = 0 := by simp [σ₂, trace_fin_two]
theorem trace_σ₃ : σ₃.trace = 0 := by simp [σ₃, trace_fin_two]

theorem cos_sq_pi_div_eight : Real.cos (Real.pi / 8) ^ 2 = (2 + √2) / 4 := by
  rw [Real.cos_pi_div_eight, div_pow, Real.sq_sqrt (by positivity)]; norm_num

/-- **The trace of `w` is `(2 + √2)/2`.** -/
theorem w_trace : w.trace = (((2 + √2) / 2 : ℝ) : ℂ) := by
  rw [w_eq, cos_sq_pi_div_eight]
  simp only [trace_sub, trace_add, trace_smul, trace_σ₁, trace_σ₂, trace_σ₃, trace_one, Fintype.card_fin]
  push_cast
  simp only [smul_eq_mul]
  ring

/-- A 2 by 2 matrix of determinant 1 with a power equal to 1 has an algebraic integer for its trace. -/
theorem trace_integral_of_pow_eq_one {M : Matrix (Fin 2) (Fin 2) ℂ} (hd : M.det = 1) {n : ℕ} (hn : 0 < n)
    (hM : M ^ n = 1) : IsIntegral ℤ M.trace := by
  obtain ⟨z, hz⟩ : ∃ z : ℂ, 1 * (z * z) + (-M.trace) * z + 1 = 0 :=
    exists_quadratic_eq_zero one_ne_zero (by
      obtain ⟨s, hs⟩ := IsAlgClosed.exists_pow_nat_eq (discrim 1 (-M.trace) 1) (n := 2) (by norm_num)
      exact ⟨s, by rw [← hs, sq]⟩)
  have hz0 : z ≠ 0 := by rintro rfl; norm_num at hz
  have hdet : (M - z • 1).det = 0 := by
    have h : (M - z • 1).det = z * z - M.trace * z + M.det := by
      rw [det_fin_two, det_fin_two, trace_fin_two]; simp; ring
    rw [h, hd]
    linear_combination hz
  obtain ⟨v, hv0, hv⟩ := exists_mulVec_eq_zero_iff.2 hdet
  have hv' : M *ᵥ v = z • v := by
    rw [sub_mulVec, smul_mulVec, one_mulVec, sub_eq_zero] at hv; exact hv
  have hpow : ∀ k : ℕ, (M ^ k) *ᵥ v = z ^ k • v := by
    intro k
    induction k with
    | zero => rw [pow_zero, pow_zero, one_mulVec, one_smul]
    | succ k ih => rw [pow_succ, ← mulVec_mulVec, hv', mulVec_smul, ih, smul_smul, pow_succ, mul_comm]
  have hzn : z ^ n = 1 := by
    have h := hpow n
    rw [hM, one_mulVec] at h
    have h' : (z ^ n - 1) • v = 0 := by rw [sub_smul, one_smul, ← h, sub_self]
    exact sub_eq_zero.1 ((smul_eq_zero.1 h').resolve_right hv0)
  have i1 : IsIntegral ℤ z := IsIntegral.of_pow hn (hzn ▸ isIntegral_one)
  have i2 : IsIntegral ℤ z⁻¹ := IsIntegral.of_pow hn (by rw [inv_pow, hzn, inv_one]; exact isIntegral_one)
  have ht : M.trace = z + z⁻¹ := by
    field_simp
    linear_combination -hz
  rw [ht]
  exact i1.add i2

/-- The trace of `w` is a root of `2 X² - 4 X + 1`. -/
theorem w_trace_root : 2 * w.trace ^ 2 - 4 * w.trace + 1 = 0 := by
  have h : (√2 : ℝ) ^ 2 = 2 := Real.sq_sqrt (by norm_num)
  rw [w_trace]
  have : 2 * ((2 + √2) / 2) ^ 2 - 4 * ((2 + √2) / 2) + 1 = 0 := by linear_combination h / 2
  exact_mod_cast this

/-- **The trace of `w` is not an algebraic integer.** -/
theorem w_trace_not_integral : ¬ IsIntegral ℤ w.trace := by
  intro h
  have h1 : IsIntegral ℤ ((w.trace - 1) ^ 2) := (h.sub isIntegral_one).pow 2
  have h2 : (w.trace - 1) ^ 2 = algebraMap ℚ ℂ (1 / 2) := by
    rw [map_div₀, map_one, map_ofNat]
    linear_combination w_trace_root / 2
  rw [h2, isIntegral_algebraMap_iff] at h1
  obtain ⟨m, hm⟩ := IsIntegrallyClosed.isIntegral_iff.1 h1
  have h3 : (2 * m : ℚ) = 1 := by
    have : (m : ℚ) = 1 / 2 := by simpa using hm
    rw [this]; norm_num
  have h4 : 2 * m = 1 := by exact_mod_cast h3
  omega

/-- **`w` has infinite order**: no power past the zeroth is `1`. -/
theorem w_pow_ne_one {n : ℕ} (hn : 0 < n) : w ^ n ≠ 1 := fun h =>
  w_trace_not_integral (trace_integral_of_pow_eq_one (mem_specialUnitaryGroup_iff.1 w_mem_SU).2 hn h)

/-- The order of `w`, in Mathlib's reading: `0` stands for infinite order. -/
theorem orderOf_w : orderOf w = 0 := orderOf_eq_zero_iff'.2 fun _ hn => w_pow_ne_one hn

end

end CIRISHolon.Reach
