module

public import Mathlib.Analysis.Normed.Operator.Mul
public import Mathlib.Analysis.SpecialFunctions.Exponential

public section

namespace Science.CharacterRegularity

variable {A : Type*} [NormedRing A] [NormedAlgebra ℝ A] [CompleteSpace A]

theorem exp_mul_sub_flip (a x : A) :
    NormedSpace.exp (ContinuousLinearMap.mul ℝ A a - (ContinuousLinearMap.mul ℝ A).flip a) x =
      NormedSpace.exp a * x * NormedSpace.exp (-a) := by
  set L := ContinuousLinearMap.mul ℝ A
  have hL : ∀ y, NormedSpace.exp (L a) y = NormedSpace.exp a * y := fun y => by
    have h1 := (NormedSpace.exp_series_hasSum_exp' (𝕂 := ℝ) (L a)).mapL
      (ContinuousLinearMap.apply ℝ _ y)
    have h2 := (NormedSpace.exp_series_hasSum_exp' (𝕂 := ℝ) a).mul_right y
    refine h1.unique ?_
    have : ∀ (k : ℕ) z, (L a ^ k) z = a ^ k * z := fun k => by
      induction k with
      | zero => simp
      | succ k ih => intro z; rw [pow_succ, pow_succ]; simp [ih, L, mul_assoc]
    simpa [this] using h2
  have hR : NormedSpace.exp (L.flip (-a)) x = x * NormedSpace.exp (-a) := by
    have h1 := (NormedSpace.exp_series_hasSum_exp' (𝕂 := ℝ) (L.flip (-a))).mapL
      (ContinuousLinearMap.apply ℝ _ x)
    have h2 := (NormedSpace.exp_series_hasSum_exp' (𝕂 := ℝ) (-a)).mul_left x
    refine h1.unique ?_
    have : ∀ (k : ℕ) z, (L.flip (-a) ^ k) z = z * (-a) ^ k := fun k => by
      induction k with
      | zero => simp
      | succ k ih =>
        intro z
        rw [pow_succ, pow_succ', mul_apply_eq_comp, ih, ← mul_assoc]
        rfl
    simpa only [ContinuousLinearMap.apply_apply, smul_apply, this,
      mul_smul_comm] using h2
  have e : L a - L.flip a = L a + L.flip (-a) := by
    ext y : 1
    simp [L, sub_eq_add_neg]
  have hc : Commute (L a) (L.flip (-a)) := by
    ext y : 1
    simp [L, mul_assoc]
  let _ : NormedAlgebra ℚ (A →L[ℝ] A) := .restrictScalars ℚ ℝ _
  rw [e, NormedSpace.exp_add_of_commute hc, mul_apply_eq_comp, hR, hL, mul_assoc]

theorem exp_mul_exp_neg_eq_one (a : A) : NormedSpace.exp a * NormedSpace.exp (-a) = 1 := by
  let _ : NormedAlgebra ℚ A := .restrictScalars ℚ ℝ _
  rw [← NormedSpace.exp_add_of_commute (Commute.refl a).neg_right, add_neg_cancel,
    NormedSpace.exp_zero]

end Science.CharacterRegularity
