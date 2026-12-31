module

public import Mathlib.Algebra.Lie.OfAssociative
public import Mathlib.Analysis.SpecialFunctions.Exponential
public import Mathlib.Analysis.SpecialFunctions.Integrals.Basic
public import Mathlib.MeasureTheory.Integral.DominatedConvergence
public import ForMathlib.Algebra.CampbellHausdorff.Proof.Defs
import ForMathlib.Calculus.ExpConjugation

@[expose] public section

open scoped Nat
open NormedSpace

namespace Science.CampbellHausdorff

variable {𝕜 A : Type*} [RCLike 𝕜] [NormedRing A] [NormedAlgebra 𝕜 A] [CompleteSpace A]

omit [CompleteSpace A] in
theorem adL_apply (x z : A) : adL 𝕜 x z = ⁅x, z⁆ := by
  simp [adL, Ring.lie_def]

omit [CompleteSpace A] in
theorem norm_adL_le (x : A) : ‖adL 𝕜 x‖ ≤ 2 * ‖x‖ := by
  refine ContinuousLinearMap.opNorm_le_bound _ (by positivity) fun z => ?_
  rw [adL_apply, Ring.lie_def]
  calc ‖x * z - z * x‖ ≤ ‖x * z‖ + ‖z * x‖ := norm_sub_le _ _
    _ ≤ ‖x‖ * ‖z‖ + ‖z‖ * ‖x‖ := add_le_add (norm_mul_le _ _) (norm_mul_le _ _)
    _ = 2 * ‖x‖ * ‖z‖ := by ring

omit [CompleteSpace A] in
theorem adL_smul (t : 𝕜) (x : A) : adL 𝕜 (t • x) = t • adL 𝕜 x := by
  ext z
  simp [adL_apply, Ring.lie_def, smul_sub]

omit [CompleteSpace A] in
private theorem adL_pow_apply (x z : A) (k : ℕ) : (adL 𝕜 x ^ k) z = (fun w => ⁅x, w⁆)^[k] z := by
  induction k with
  | zero => simp
  | succ k ih => rw [pow_succ', Function.iterate_succ_apply', ← ih, ← adL_apply (𝕜 := 𝕜)]; rfl

omit [CompleteSpace A] in
private theorem adL_smul_pow_apply (t : 𝕜) (x z : A) (k : ℕ) :
    (adL 𝕜 (t • x) ^ k) z = t ^ k • (adL 𝕜 x ^ k) z := by
  induction k with
  | zero => simp
  | succ k ih =>
    rw [pow_succ', mul_apply_eq_comp, ih, adL_smul, pow_succ' (adL 𝕜 x), mul_apply_eq_comp,
      map_smul, smul_apply, smul_smul, pow_succ]

private theorem hasSum_exp_apply (W : A →L[𝕜] A) (z : A) :
    HasSum (fun k : ℕ => ((k ! : 𝕜)⁻¹) • (W ^ k) z) (exp W z) := by
  simpa using (exp_series_hasSum_exp' (𝕂 := 𝕜) W).mapL (ContinuousLinearMap.apply 𝕜 A z)

theorem exp_adL_apply (x y : A) : exp (adL 𝕜 x) y = exp x * y * exp (-x) := by
  let _ : NormedAlgebra ℝ A := .restrictScalars ℝ 𝕜 A
  have : IsScalarTower ℝ 𝕜 A := .of_algebraMap_eq' rfl
  have h (k : ℕ) : (adL 𝕜 x ^ k) y = (adL ℝ x ^ k) y := by rw [adL_pow_apply, adL_pow_apply]
  refine .trans (b := exp (adL ℝ x) y) ((hasSum_exp_apply _ y).unique ?_)
    (CharacterRegularity.exp_mul_sub_flip x y)
  simpa [h, ← algebraMap_smul 𝕜 (R := ℝ)] using hasSum_exp_apply (adL ℝ x) y

theorem hasSum_exp_conj (x y : A) :
    HasSum (fun k : ℕ => ((k ! : 𝕜)⁻¹) • (fun z => ⁅x, z⁆)^[k] y) (exp x * y * exp (-x)) := by
  simpa only [adL_pow_apply, exp_adL_apply] using hasSum_exp_apply (adL 𝕜 x) y

private theorem hasSum_integral_pow_smul {E : Type*} [NormedAddCommGroup E] [NormedSpace ℝ E]
    [CompleteSpace E] {a : ℕ → E} (ha : Summable fun k => ‖a k‖) {f : ℝ → E}
    (hf : ∀ s : ℝ, HasSum (fun k => s ^ k • a k) (f s)) :
    HasSum (fun k : ℕ => ((k : ℝ) + 1)⁻¹ • a k) (∫ s in (0 : ℝ)..1, f s) := by
  have h := intervalIntegral.hasSum_integral_of_dominated_convergence (μ := MeasureTheory.volume)
    (a := 0) (b := 1) (F := fun k s => s ^ k • a k) (f := f) (fun k _ => ‖a k‖)
    (fun k => (by fun_prop : Continuous fun s : ℝ => s ^ k • a k).aestronglyMeasurable)
    (fun k => Filter.Eventually.of_forall fun s hs => by
      rw [Set.uIoc_of_le zero_le_one] at hs
      rw [norm_smul, norm_pow, Real.norm_of_nonneg hs.1.le]
      exact mul_le_of_le_one_left (norm_nonneg _) (pow_le_one₀ hs.1.le hs.2))
    (Filter.Eventually.of_forall fun _ _ => ha) (by simp)
    (Filter.Eventually.of_forall fun s _ => hf s)
  simpa [intervalIntegral.integral_smul_const, integral_pow] using h

theorem exp_smul_mul_exp_smul (x : A) (s t : 𝕜) :
    exp (s • x) * exp (t • x) = exp ((s + t) • x) := by
  let _ : NormedAlgebra ℚ A := NormedAlgebra.restrictScalars ℚ 𝕜 _
  rw [add_smul, exp_add_of_commute (((Commute.refl x).smul_left s).smul_right t)]

section Real

variable {A : Type*} [NormedRing A] [NormedAlgebra ℝ A] [CompleteSpace A]

private theorem continuous_exp_real : Continuous (exp : A → A) :=
  continuous_iff_continuousAt.2 fun x => (exp_analytic (𝕂 := ℝ) x).continuousAt

theorem exp_add_sub_exp (x h : A) :
    exp (x + h) - exp x = ∫ s in (0 : ℝ)..1, exp (s • (x + h)) * h * exp ((1 - s) • x) := by
  have hc := continuous_exp_real (A := A)
  have hd : ∀ s : ℝ, HasDerivAt (fun s : ℝ => exp (s • (x + h)) * exp ((1 - s) • x))
      (exp (s • (x + h)) * h * exp ((1 - s) • x)) s := fun s => by
    have h1 := hasDerivAt_exp_smul_const (𝕂 := ℝ) (x + h) s
    have h2 := (hasDerivAt_exp_smul_const' (𝕂 := ℝ) x (1 - s)).scomp s
      ((hasDerivAt_id s).const_sub 1)
    refine (h1.mul h2).congr_deriv ?_
    simp [mul_add, add_mul, mul_assoc]
  rw [intervalIntegral.integral_eq_sub_of_hasDerivAt (fun s _ => hd s)
    (Continuous.intervalIntegrable (by fun_prop) _ _)]
  simp

private theorem fderiv_exp_real (x h : A) :
    fderiv ℝ exp x h = ∫ s in (0 : ℝ)..1, exp (s • x) * h * exp ((1 - s) • x) := by
  have hc := continuous_exp_real (A := A)
  have hd : HasDerivAt (fun e : ℝ => exp (x + e • h)) (fderiv ℝ exp x h) 0 := by
    have h1 : HasDerivAt (fun e : ℝ => x + e • h) h 0 := by
      simpa using ((hasDerivAt_id (0 : ℝ)).smul_const h).const_add x
    exact (exp_analytic (𝕂 := ℝ) x).differentiableAt.hasFDerivAt.comp_hasDerivAt_of_eq 0 h1
      (by simp)
  have hG : Continuous fun e : ℝ =>
      ∫ s in (0 : ℝ)..1, exp (s • (x + e • h)) * h * exp ((1 - s) • x) :=
    intervalIntegral.continuous_parametric_intervalIntegral_of_continuous'
      (f := fun e s : ℝ => exp (s • (x + e • h)) * h * exp ((1 - s) • x))
      (by unfold Function.uncurry; fun_prop) 0 1
  have hlim := (hG.tendsto 0).mono_left (nhdsWithin_le_nhds (s := {0}ᶜ))
  simp only [zero_smul, add_zero] at hlim
  refine tendsto_nhds_unique (hasDerivAt_iff_tendsto_slope_zero.1 hd) (hlim.congr' ?_)
  filter_upwards [self_mem_nhdsWithin] with e he
  have he' : e ≠ 0 := he
  simp only [zero_add, zero_smul, add_zero]
  rw [exp_add_sub_exp, ← intervalIntegral.integral_smul]
  simp [smul_smul, inv_mul_cancel₀ he']

private theorem hasSum_integral_conj (x h : A) :
    HasSum (fun k : ℕ => (((k + 1)! : ℝ)⁻¹) • (fun z => ⁅x, z⁆)^[k] h)
      (∫ s in (0 : ℝ)..1, exp (s • x) * h * exp (-(s • x))) := by
  have := hasSum_integral_pow_smul (a := fun k => ((k ! : ℝ)⁻¹) • (adL ℝ x ^ k) h)
    (f := fun s => exp (s • x) * h * exp (-(s • x))) ?_ fun s => ?_
  · simpa only [adL_pow_apply, smul_smul, Nat.factorial_succ, Nat.cast_mul, Nat.cast_succ,
      mul_inv] using this
  · refine .of_nonneg_of_le (fun _ => norm_nonneg _) (fun k => ?_)
      ((norm_expSeries_summable' (𝕂 := ℝ) (adL ℝ x)).mul_right ‖h‖)
    exact (((k ! : ℝ)⁻¹) • adL ℝ x ^ k).le_opNorm h
  · have := hasSum_exp_apply (adL ℝ (s • x)) h
    rw [exp_adL_apply] at this
    simpa only [adL_smul_pow_apply, smul_comm ((_ ! : ℝ)⁻¹)] using this

private theorem hasSum_right_real (x h : A) :
    HasSum (fun k : ℕ => (((k + 1)! : ℝ)⁻¹) • (fun z => ⁅x, z⁆)^[k] h)
      (fderiv ℝ exp x h * exp (-x)) := by
  have hc := continuous_exp_real (A := A)
  convert hasSum_integral_conj x h using 1
  rw [fderiv_exp_real]
  refine (((ContinuousLinearMap.mul ℝ A).flip (exp (-x))).intervalIntegral_comp_comm
    (Continuous.intervalIntegrable (by fun_prop) _ _)).symm.trans ?_
  refine intervalIntegral.integral_congr fun s _ => ?_
  have := exp_smul_mul_exp_smul x (1 - s) (-1)
  simp only [neg_smul, one_smul, show 1 - s + -1 = -s by ring] at this
  simp [mul_assoc, this]

private theorem hasSum_left_real (x h : A) :
    HasSum (fun k : ℕ => ((-1) ^ k / (k + 1)! : ℝ) • (fun z => ⁅x, z⁆)^[k] h)
      (exp (-x) * fderiv ℝ exp x h) := by
  have hc := continuous_exp_real (A := A)
  convert hasSum_integral_conj (-x) h using 1
  · ext k
    rw [← adL_pow_apply (𝕜 := ℝ), ← adL_pow_apply (𝕜 := ℝ), ← neg_one_smul ℝ x, adL_smul_pow_apply,
      smul_smul, div_eq_inv_mul]
  rw [fderiv_exp_real]
  refine ((ContinuousLinearMap.mul ℝ A (exp (-x))).intervalIntegral_comp_comm
    (Continuous.intervalIntegrable (by fun_prop) _ _)).symm.trans ?_
  have := intervalIntegral.integral_comp_sub_left
    (fun s : ℝ => exp (s • -x) * h * exp (-(s • -x))) (a := 0) (b := 1) 1
  simp only [sub_self, sub_zero] at this
  rw [← this]
  refine intervalIntegral.integral_congr fun s _ => ?_
  have := exp_smul_mul_exp_smul x (-1) s
  simp only [neg_smul, one_smul, show -1 + s = -(1 - s) by ring] at this
  simp only [ContinuousLinearMap.mul_apply', ← mul_assoc, this, smul_neg, neg_neg]

end Real

private theorem fderiv_exp_eq_real [NormedSpace ℝ A] [IsScalarTower ℝ 𝕜 A] (x h : A) :
    fderiv 𝕜 exp x h = fderiv ℝ exp x h := by
  rw [((exp_analytic (𝕂 := 𝕜) x).differentiableAt.hasFDerivAt.restrictScalars ℝ).fderiv]
  rfl

theorem fderiv_exp_eq_integral [NormedSpace ℝ A] [IsScalarTower ℝ 𝕜 A] (x h : A) :
    fderiv 𝕜 exp x h = ∫ s in (0 : ℝ)..1, exp (s • x) * h * exp ((1 - s) • x) := by
  rw [fderiv_exp_eq_real]
  let _ : Algebra ℝ A := Algebra.ofModule
    (fun r a b => by simp only [RCLike.real_smul_eq_coe_smul (K := 𝕜), smul_mul_assoc])
    (fun r a b => by simp only [RCLike.real_smul_eq_coe_smul (K := 𝕜), mul_smul_comm])
  let _ : NormedAlgebra ℝ A := ⟨fun r a => NormedSpace.norm_smul_le r a⟩
  exact fderiv_exp_real x h

theorem hasSum_exp_neg_mul_fderiv_exp (x h : A) :
    HasSum (fun k : ℕ => ((-1) ^ k / (k + 1)! : 𝕜) • (fun z => ⁅x, z⁆)^[k] h)
      (exp (-x) * fderiv 𝕜 exp x h) := by
  let _ : NormedAlgebra ℝ A := NormedAlgebra.restrictScalars ℝ 𝕜 A
  have : IsScalarTower ℝ 𝕜 A := IsScalarTower.of_algebraMap_eq fun _ => rfl
  rw [fderiv_exp_eq_real]
  convert hasSum_left_real x h using 2 with k
  rw [RCLike.real_smul_eq_coe_smul (K := 𝕜)]
  push_cast
  rfl

theorem hasSum_fderiv_exp_mul_exp_neg (x h : A) :
    HasSum (fun k : ℕ => (((k + 1)! : 𝕜)⁻¹) • (fun z => ⁅x, z⁆)^[k] h)
      (fderiv 𝕜 exp x h * exp (-x)) := by
  let _ : NormedAlgebra ℝ A := NormedAlgebra.restrictScalars ℝ 𝕜 A
  have : IsScalarTower ℝ 𝕜 A := IsScalarTower.of_algebraMap_eq fun _ => rfl
  rw [fderiv_exp_eq_real]
  convert hasSum_right_real x h using 2 with k
  rw [RCLike.real_smul_eq_coe_smul (K := 𝕜)]
  push_cast
  rfl

private theorem tsum_adL_apply {c : ℕ → 𝕜} (hc : ∀ k, ‖c k‖ ≤ ‖(k ! : 𝕜)⁻¹‖) (x h : A) :
    (∑' k, c k • adL 𝕜 x ^ k) h = ∑' k, c k • (fun z => ⁅x, z⁆)^[k] h := by
  have hs : Summable fun k => c k • adL 𝕜 x ^ k :=
    .of_norm_bounded (norm_expSeries_summable' (𝕂 := 𝕜) (adL 𝕜 x)) fun k => by
      rw [norm_smul, norm_smul]
      exact mul_le_mul_of_nonneg_right (hc k) (norm_nonneg _)
  have := (hs.hasSum.mapL (ContinuousLinearMap.apply 𝕜 A h)).tsum_eq
  simpa only [ContinuousLinearMap.apply_apply, smul_apply, adL_pow_apply] using this.symm

private theorem norm_inv_factorial_succ_le (k : ℕ) : ‖((k + 1)! : 𝕜)⁻¹‖ ≤ ‖(k ! : 𝕜)⁻¹‖ := by
  rw [norm_inv, norm_inv, RCLike.norm_natCast, RCLike.norm_natCast]
  exact inv_anti₀ (by positivity) (by exact_mod_cast Nat.factorial_le k.le_succ)

theorem exp_mul_exp_neg (𝕜 : Type*) [RCLike 𝕜] [NormedAlgebra 𝕜 A] (x : A) :
    exp x * exp (-x) = 1 :=
  let _ : NormedAlgebra ℝ A := .restrictScalars ℝ 𝕜 A
  CharacterRegularity.exp_mul_exp_neg_eq_one x

theorem exp_neg_mul_exp (𝕜 : Type*) [RCLike 𝕜] [NormedAlgebra 𝕜 A] (x : A) :
    exp (-x) * exp x = 1 := by
  simpa using exp_mul_exp_neg 𝕜 (-x)

theorem hasDerivAt_exp_comp_right {Z : 𝕜 → A} {Z' : A} {t : 𝕜} (hZ : HasDerivAt Z Z' t) :
    HasDerivAt (fun s => exp (Z s))
      ((∑' k : ℕ, (((k + 1)! : 𝕜)⁻¹) • adL 𝕜 (Z t) ^ k) Z' * exp (Z t)) t := by
  rw [tsum_adL_apply norm_inv_factorial_succ_le,
    (hasSum_fderiv_exp_mul_exp_neg (Z t) Z').tsum_eq, mul_assoc, exp_neg_mul_exp 𝕜, mul_one]
  exact (exp_analytic (𝕂 := 𝕜) (Z t)).differentiableAt.hasFDerivAt.comp_hasDerivAt t hZ

theorem hasFDerivAt_exp (x : A) :
    HasFDerivAt exp
      ((ContinuousLinearMap.mul 𝕜 A (exp x)).comp
        (∑' k : ℕ, ((-1) ^ k / (k + 1)! : 𝕜) •
          (ContinuousLinearMap.mul 𝕜 A x - (ContinuousLinearMap.mul 𝕜 A).flip x) ^ k)) x := by
  refine (exp_analytic (𝕂 := 𝕜) x).differentiableAt.hasFDerivAt.congr_fderiv (Eq.symm ?_)
  ext h
  have := tsum_adL_apply (c := fun k => ((-1) ^ k / (k + 1)! : 𝕜))
    (fun k => by simpa [div_eq_mul_inv] using norm_inv_factorial_succ_le (𝕜 := 𝕜) k) x h
  rw [(hasSum_exp_neg_mul_fderiv_exp x h).tsum_eq, adL] at this
  rw [ContinuousLinearMap.comp_apply, this, ContinuousLinearMap.mul_apply', ← mul_assoc,
    exp_mul_exp_neg 𝕜, one_mul]

theorem hasDerivAt_exp_comp {Z : 𝕜 → A} {Z' : A} {t : 𝕜}
    (hZ : HasDerivAt Z Z' t) :
    HasDerivAt (fun s => exp (Z s))
      (exp (Z t) * ∑' k : ℕ, ((-1) ^ k / (k + 1)! : 𝕜) • (fun z => ⁅Z t, z⁆)^[k] Z') t := by
  rw [(hasSum_exp_neg_mul_fderiv_exp (Z t) Z').tsum_eq, ← mul_assoc, exp_mul_exp_neg 𝕜,
    one_mul]
  exact (exp_analytic (𝕂 := 𝕜) (Z t)).differentiableAt.hasFDerivAt.comp_hasDerivAt t hZ

end Science.CampbellHausdorff
