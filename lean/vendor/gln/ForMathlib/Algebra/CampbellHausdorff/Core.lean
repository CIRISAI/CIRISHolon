module

public import Mathlib.Analysis.SpecialFunctions.Exponential
public import Mathlib.Analysis.SpecialFunctions.Log.Basic
public import Mathlib.Analysis.Normed.Ring.InfiniteSum
public import Mathlib.Analysis.Calculus.Deriv.Mul
public import Mathlib.Algebra.Lie.OfAssociative
public import ForMathlib.Algebra.CampbellHausdorff.Algebraic
public import ForMathlib.Algebra.CampbellHausdorff.FirstTerms
public import ForMathlib.Algebra.CampbellHausdorff.Series
public import ForMathlib.Algebra.CampbellHausdorff.Log
public import ForMathlib.Algebra.CampbellHausdorff.DExp

@[expose] public section

open scoped Nat
open NormedSpace

namespace Science.CampbellHausdorff

variable {𝕜 A : Type*} [RCLike 𝕜] [NormedRing A] [NormedAlgebra 𝕜 A] [CompleteSpace A]

omit [CompleteSpace A] in
private theorem norm_coeff_le_one (k n : ℕ) : ‖((-1) ^ k / (n : 𝕜) : 𝕜)‖ ≤ 1 := by
  rcases n with _ | n
  · simp
  · rw [norm_div, norm_pow, norm_neg, norm_one, one_pow, RCLike.norm_natCast]
    exact div_le_one_of_le₀ (by exact_mod_cast Nat.succ_pos n) (by positivity)

private theorem hasSum_apply_antidiagonal {f : ℕ → A →L[𝕜] A} {g : ℕ → A} {F : A →L[𝕜] A} {G : A}
    (hf : Summable fun n => ‖f n‖) (hg : Summable fun n => ‖g n‖) (hF : HasSum f F)
    (hG : HasSum g G) :
    HasSum (fun m => ∑ ij ∈ Finset.HasAntidiagonal.antidiagonal m, f ij.1 (g ij.2)) (F G) := by
  set M := ContinuousLinearMap.mul 𝕜 A
  have hg' : Summable fun n => ‖M (g n)‖ :=
    Summable.of_nonneg_of_le (fun _ => norm_nonneg _)
      (fun n => ContinuousLinearMap.opNorm_mul_apply_le 𝕜 A (g n)) hg
  have hG' : HasSum (fun n => M (g n)) (M G) := M.hasSum hG
  have h1 := (summable_norm_sum_mul_antidiagonal_of_summable_norm hf hg').of_norm.hasSum
  rw [← tsum_mul_tsum_eq_tsum_sum_antidiagonal_of_summable_norm hf hg', hF.tsum_eq,
    hG'.tsum_eq] at h1
  have h2 := (ContinuousLinearMap.apply 𝕜 A (1 : A)).hasSum h1
  simpa [M, sum_apply] using h2

private theorem hasSum_exp_smul (a : A) (t : 𝕜) :
    Summable (fun j : ℕ => ‖t ^ j • (j ! : 𝕜)⁻¹ • a ^ j‖) ∧
      HasSum (fun j : ℕ => t ^ j • (j ! : 𝕜)⁻¹ • a ^ j) (exp (t • a)) := by
  have e : ∀ j : ℕ, t ^ j • (j ! : 𝕜)⁻¹ • a ^ j = (j ! : 𝕜)⁻¹ • (t • a) ^ j := fun j => by
    rw [smul_pow, smul_comm]
  simp only [e]
  exact ⟨norm_expSeries_summable' _, exp_series_hasSum_exp' _⟩

private theorem hasSum_vec (a : A →L[𝕜] A) (x y : A) (t : 𝕜) :
    Summable (fun j : ℕ => ‖t ^ j • ((if j = 0 then x else 0) + (j ! : 𝕜)⁻¹ • (a ^ j • y))‖) ∧
      HasSum (fun j : ℕ => t ^ j • ((if j = 0 then x else 0) + (j ! : 𝕜)⁻¹ • (a ^ j • y)))
        (x + exp (t • a) y) := by
  have e : ∀ j : ℕ, t ^ j • ((if j = 0 then x else 0) + (j ! : 𝕜)⁻¹ • (a ^ j • y)) =
      (if j = 0 then x else 0) + (t ^ j • (j ! : 𝕜)⁻¹ • a ^ j) y := by
    intro j
    rw [smul_add]
    congr 1
    split_ifs with h <;> simp [h]
  simp only [e]
  have h0 : HasSum (fun j : ℕ => if j = 0 then x else 0) x := hasSum_ite_eq 0 x
  have h0' : HasSum (fun j : ℕ => if j = 0 then ‖x‖ else 0) ‖x‖ := hasSum_ite_eq 0 ‖x‖
  refine ⟨?_, h0.add ?_⟩
  · refine Summable.of_nonneg_of_le (fun _ => norm_nonneg _) (fun j => ?_)
      (h0'.summable.add ((hasSum_exp_smul a t).1.mul_right ‖y‖))
    refine (norm_add_le _ _).trans (add_le_add ?_ (ContinuousLinearMap.le_opNorm _ _))
    split_ifs <;> simp
  · have h1 := (ContinuousLinearMap.apply 𝕜 A y).hasSum (hasSum_exp_smul a t).2
    simpa only [ContinuousLinearMap.apply_apply] using h1

private theorem deriv_log_eq {x y z : A} {Z : 𝕜 → A} {t : 𝕜} (hZ : HasDerivAt Z z t)
    (hexp : ∀ᶠ s in nhds t, exp (Z s) = exp (s • x) * exp (s • y))
    (hsmall : 2 * ‖Z t‖ < Real.log 2) :
    z = (∑' n : ℕ, ((-1) ^ n / (n + 1) : 𝕜) •
        (exp (t • adL 𝕜 x) * exp (t • adL 𝕜 y) - 1) ^ n) (x + exp (t • adL 𝕜 x) y) := by
  have ht : exp (Z t) = exp (t • x) * exp (t • y) := hexp.self_of_nhds
  have h1 := hasDerivAt_exp_comp_right hZ
  have h2 := ((hasDerivAt_exp_smul_const' x t).mul
    (hasDerivAt_exp_smul_const' y t)).congr_of_eventuallyEq (f₁ := fun s => exp (Z s)) hexp
  have h3 := h1.unique h2
  set Φ := ∑' k : ℕ, (((k + 1)! : 𝕜)⁻¹) • adL 𝕜 (Z t) ^ k with hΦ
  have hinv : exp (Z t) * (exp (-(t • y)) * exp (-(t • x))) = 1 := by
    rw [ht, mul_assoc, ← mul_assoc (exp (t • y)), exp_mul_exp_neg 𝕜, one_mul, exp_mul_exp_neg 𝕜]
  have hneg : exp (-Z t) = exp (-(t • y)) * exp (-(t • x)) := by
    rw [← mul_one (exp (-Z t)), ← hinv, ← mul_assoc, exp_neg_mul_exp 𝕜, one_mul]
  have h4 : Φ z = x + exp (t • adL 𝕜 x) y := by
    rw [← mul_one (Φ z), ← hinv, ← mul_assoc, h3, ← adL_smul, exp_adL_apply, add_mul,
      mul_assoc x, ← ht, mul_assoc x, hinv, mul_one]
    congr 1
    simp only [mul_assoc]
    rw [← mul_assoc (exp (t • y)), exp_mul_exp_neg 𝕜, one_mul]
  have h5 : exp (adL 𝕜 (Z t)) = exp (t • adL 𝕜 x) * exp (t • adL 𝕜 y) := by
    ext w
    rw [mul_apply_eq_comp, ← adL_smul, ← adL_smul, exp_adL_apply, exp_adL_apply,
      exp_adL_apply, ht, hneg]
    simp only [mul_assoc]
  have h6 := log_quotient_mul_exp_quotient (𝕜 := 𝕜) ((norm_adL_le (𝕜 := 𝕜) (Z t)).trans_lt hsmall)
  rw [← h4, ← h5, ← mul_apply_eq_comp, hΦ, h6, one_apply_eq_self]

attribute [local instance 100] LieRing.ofAssociativeRing in
private theorem succ_smul_logTerm (x y : A) :
    (fun m : ℕ => ((m + 1 : ℕ) : 𝕜) • logTerm 𝕜 x y (m + 1)) =
      fun m : ℕ => ((m + 1 : ℕ) : 𝕜) • dynkinTerm 𝕜 x y (m + 1) := by
  have hlog : 0 < Real.log 2 := Real.log_pos one_lt_two
  set s := ‖x‖ + ‖y‖ with hs
  have hs0 : 0 ≤ s := by positivity
  set r := Real.log 2 / (2 * s + 1) with hr
  have hr0 : 0 < r := by positivity
  have hrs : r * (2 * s + 1) = Real.log 2 := by rw [hr]; field_simp
  have hsm : ∀ t : 𝕜, ‖t‖ ≤ r → ‖t‖ * (2 * s) < Real.log 2 := fun t ht => by
    have := norm_nonneg t
    nlinarith [mul_le_mul_of_nonneg_right ht hs0]
  have hsm' : ∀ t : 𝕜, ‖t‖ ≤ r → ‖t‖ * s < Real.log 2 := fun t ht => by
    have := hsm t ht
    nlinarith [mul_nonneg (norm_nonneg t) hs0]
  have hc : ∀ n : ℕ, ‖((-1) ^ (n + 1) / n : 𝕜)‖ ≤ 1 := fun n => norm_coeff_le_one _ _
  have hc' : ∀ n : ℕ, ‖((-1) ^ n / (n + 1) : 𝕜)‖ ≤ 1 := fun n => by
    simpa using norm_coeff_le_one (𝕜 := 𝕜) n (n + 1)
  have hrn : ‖(r : 𝕜)‖ = r := by rw [RCLike.norm_ofReal, abs_of_pos hr0]
  have hsum : Summable fun m => r ^ m * ‖logTerm 𝕜 x y m‖ := by
    have := (hasSum_compCoeff_expProdSubOne _ hc x y (r : 𝕜) (hsm' _ hrn.le)).1
    simpa only [logTerm, norm_smul, norm_pow, hrn] using this
  set Z : 𝕜 → A := fun t => ∑' m, t ^ m • logTerm 𝕜 x y m with hZ
  have hexp : ∀ t : 𝕜, ‖t‖ < r → exp (Z t) = exp (t • x) * exp (t • y) := fun t ht => by
    have h1 : Z t = _ := (hasSum_compCoeff_expProdSubOne _ hc x y t (hsm' t ht.le)).2.tsum_eq
    rw [h1, exp_tsum_log, add_sub_cancel]
    refine (norm_exp_mul_exp_sub_one_le 𝕜 _ _).trans_lt ?_
    rw [norm_smul, norm_smul, ← mul_add, sub_lt_iff_lt_add, one_add_one_eq_two,
      ← Real.lt_log_iff_exp_lt two_pos]
    exact hsm' t ht.le
  have hball : ∀ t : 𝕜, ‖t‖ < r → ∀ᶠ u : 𝕜 in nhds t, ‖u‖ < r := fun t ht =>
    (isOpen_lt continuous_norm continuous_const).mem_nhds ht
  have h0 : ‖(0 : 𝕜)‖ < r := by simpa using hr0
  have hZ0 : Z 0 = 0 := by
    rw [hZ]
    beta_reduce
    rw [tsum_eq_single 0 (fun m hm => by simp [hm])]
    simp [logTerm, compCoeff]
  have hZs : ∀ᶠ t : 𝕜 in nhds 0, 2 * ‖Z t‖ < Real.log 2 := by
    obtain ⟨z, -, hz⟩ := hasDerivAt_tsum_pow_smul hsum h0
    have hcont : ContinuousAt (fun t => 2 * ‖Z t‖) 0 := continuousAt_const.mul hz.continuousAt.norm
    exact hcont.eventually_lt continuousAt_const (by simpa [hZ0] using hlog)
  refine eq_of_hasSum_pow_smul (𝕜 := 𝕜) ?_
  filter_upwards [hball 0 h0, hZs] with t ht hts
  obtain ⟨z, hz1, hz2⟩ := hasDerivAt_tsum_pow_smul hsum ht
  refine ⟨z, hz1, ?_⟩
  rw [deriv_log_eq (x := x) (y := y) hz2 ((hball t ht).mono hexp) hts]
  have hP := hasSum_compCoeff_expProdSubOne _ hc' (adL 𝕜 x) (adL 𝕜 y) t (by
    refine lt_of_le_of_lt (mul_le_mul_of_nonneg_left ?_ (norm_nonneg t)) (hsm t ht.le)
    have := norm_adL_le (𝕜 := 𝕜) x
    have := norm_adL_le (𝕜 := 𝕜) y
    linarith)
  have hV := hasSum_vec (adL 𝕜 x) x y t
  have hC := hasSum_apply_antidiagonal hP.1 hV.1 hP.2 hV.2
  refine Eq.mpr (congrArg (HasSum · _) (funext fun m => ?_)) hC
  have : IsScalarTower 𝕜 (A →L[𝕜] A) A := ⟨fun _ _ _ => rfl⟩
  rw [succ_smul_dynkinTerm x y (adL 𝕜 x) (adL 𝕜 y) (adL_apply x) (adL_apply y) m,
    Finset.smul_sum]
  refine Finset.sum_congr rfl fun ij hij => ?_
  rw [← Finset.HasAntidiagonal.mem_antidiagonal.1 hij, map_smul, smul_apply, smul_smul (t ^ ij.2),
    ← pow_add, add_comm ij.2]
  rfl

theorem logTerm_eq_dynkinTerm_banach (x y : A) (m : ℕ) :
    logTerm 𝕜 x y m = dynkinTerm 𝕜 x y m := by
  rcases m with _ | m
  · simp [logTerm, compCoeff, dynkinTerm, word, rightBracket]
  · have h := congrFun (succ_smul_logTerm (𝕜 := 𝕜) x y) m
    exact smul_right_injective A (Nat.cast_ne_zero.2 m.succ_ne_zero) h

end Science.CampbellHausdorff
