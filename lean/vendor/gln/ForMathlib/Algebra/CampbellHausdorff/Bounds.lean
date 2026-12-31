module

public import Mathlib.Algebra.Lie.OfAssociative
public import Mathlib.Data.Nat.Cast.Order.Field
public import Mathlib.Analysis.Analytic.Uniqueness
public import Mathlib.Analysis.Analytic.IsolatedZeros
public import Mathlib.Analysis.Complex.ExponentialBounds
public import Mathlib.Analysis.RCLike.Basic
public import Mathlib.Analysis.SpecialFunctions.Exponential
public import ForMathlib.Algebra.CampbellHausdorff.Transfer

@[expose] public section

open scoped Nat
open NormedSpace

namespace Science.CampbellHausdorff

variable {𝕜 A : Type*} [RCLike 𝕜] [NormedRing A] [NormedAlgebra 𝕜 A] [CompleteSpace A]

omit [CompleteSpace A] in
private theorem norm_logTerm_le (x y : A) (m : ℕ) :
    ‖logTerm 𝕜 x y m‖ ≤ compCoeff ℝ (fun n => 1 / n) (expProdSubOne ℝ ‖x‖ ‖y‖) m := by
  unfold logTerm compCoeff
  refine (norm_sum_le _ _).trans (Finset.sum_le_sum fun n hn => ?_)
  rcases Nat.eq_zero_or_pos n with rfl | hn0
  · simp
  have hc : ‖((-1) ^ (n + 1) / n : 𝕜)‖ = 1 / n := by simp
  rw [norm_smul, hc, smul_eq_mul, coeff_expProdSubOne_pow, coeff_expProdSubOne_pow]
  refine mul_le_mul_of_nonneg_left ?_ (by positivity)
  refine (norm_sum_le _ _).trans (Finset.sum_le_sum fun p hp => ?_)
  have hne : word x y p ≠ [] := by
    intro h0
    have h1 := length_word x y p
    rw [h0, (mem_blocks.1 hp).2] at h1
    have := Finset.mem_range.1 hn
    simp at h1
    omega
  rw [norm_smul, norm_inv, RCLike.norm_natCast, smul_eq_mul, ← map_word]
  exact mul_le_mul_of_nonneg_left (List.norm_prod_le' hne) (by positivity)

omit [CompleteSpace A] in
private theorem norm_dynkinTerm_le_majorant (x y : A) (m : ℕ) :
    ‖dynkinTerm 𝕜 x y m‖ ≤ compCoeff ℝ (fun n => 1 / n) (expProdSubOne ℝ ‖x‖ ‖y‖) m := by
  rw [← logTerm_eq_dynkinTerm]
  exact norm_logTerm_le x y m

omit [CompleteSpace A] in
private theorem exists_scaled_majorant (x y : A) {ρ : ℝ} (hρ : 0 < ρ) (hρ' : ρ < Real.log 2) :
    ∃ g : ℕ → ℝ, (∀ m, 0 ≤ g m) ∧ HasSum g (-Real.log (2 - Real.exp ρ)) ∧
      ∀ m, ‖dynkinTerm 𝕜 x y m‖ ≤ ((‖x‖ + ‖y‖) / ρ) ^ m * g m := by
  obtain ⟨a, b, ha, hb, hab, hx, hy⟩ : ∃ a b : ℝ, 0 ≤ a ∧ 0 ≤ b ∧ a + b = ρ ∧
      ‖x‖ = ((‖x‖ + ‖y‖) / ρ) • a ∧ ‖y‖ = ((‖x‖ + ‖y‖) / ρ) • b := by
    rcases (add_nonneg (norm_nonneg x) (norm_nonneg y)).eq_or_lt with hs | hs
    · refine ⟨ρ, 0, hρ.le, le_rfl, add_zero _, ?_, ?_⟩
      · rw [← hs]; simp only [zero_div, zero_smul]; linarith [norm_nonneg x, norm_nonneg y]
      · rw [← hs]; simp only [zero_div, zero_smul]; linarith [norm_nonneg x, norm_nonneg y]
    · refine ⟨ρ / (‖x‖ + ‖y‖) * ‖x‖, ρ / (‖x‖ + ‖y‖) * ‖y‖, by positivity, by positivity,
        ?_, ?_, ?_⟩
      · field_simp
      · rw [smul_eq_mul]; field_simp
      · rw [smul_eq_mul]; field_simp
  refine ⟨compCoeff ℝ (fun n => 1 / n) (expProdSubOne ℝ a b), fun m => ?_, ?_, fun m => ?_⟩
  · have := norm_logTerm_le (𝕜 := ℝ) a b m
    rw [Real.norm_of_nonneg ha, Real.norm_of_nonneg hb] at this
    exact (norm_nonneg _).trans this
  · rw [← hab] at hρ' ⊢
    exact hasSum_majorant ha hb hρ'
  · have h := norm_dynkinTerm_le_majorant (𝕜 := 𝕜) x y m
    generalize (‖x‖ + ‖y‖) / ρ = t at hx hy ⊢
    rw [hx, hy, compCoeff_expProdSubOne_smul] at h
    exact h

private theorem hasSum_dynkinTerm_log {x y : A} (h : ‖x‖ + ‖y‖ < Real.log 2) :
    HasSum (dynkinTerm 𝕜 x y)
      (∑' n : ℕ, ((-1) ^ (n + 1) / n : 𝕜) • (exp x * exp y - 1) ^ n) := by
  have hc : ∀ n : ℕ, ‖((-1) ^ (n + 1) / n : 𝕜)‖ ≤ 1 := fun n => by
    have hc : ‖((-1) ^ (n + 1) / n : 𝕜)‖ = (n : ℝ)⁻¹ := by simp
    rw [hc]
    exact Nat.cast_inv_le_one n
  have := (hasSum_compCoeff_expProdSubOne (fun n : ℕ => ((-1) ^ (n + 1) / n : 𝕜)) hc x y 1
    (by simpa using h)).2
  simp only [one_pow, one_smul] at this
  convert this using 2 with m
  exact (logTerm_eq_dynkinTerm x y m).symm

private theorem norm_exp_mul_exp_sub_one_lt (𝕜 : Type*) [RCLike 𝕜] [NormedAlgebra 𝕜 A] {x y : A}
    (h : ‖x‖ + ‖y‖ < Real.log 2) : ‖exp x * exp y - 1‖ < 1 := by
  have h1 := norm_exp_mul_exp_sub_one_le 𝕜 x y
  have h2 := Real.exp_lt_exp.2 h
  rw [Real.exp_log two_pos] at h2
  linarith

theorem exp_mul_exp {x y : A} (h : ‖x‖ + ‖y‖ < Real.log 2) :
    exp x * exp y = exp (bch 𝕜 x y) := by
  rw [bch, (hasSum_dynkinTerm_log h).tsum_eq, exp_tsum_log (norm_exp_mul_exp_sub_one_lt 𝕜 h),
    add_sub_cancel]

omit [CompleteSpace A] in
theorem summable_norm_dynkinTerm {x y : A} (h : ‖x‖ + ‖y‖ < Real.log 2) :
    Summable fun m => ‖dynkinTerm 𝕜 x y m‖ :=
  Summable.of_nonneg_of_le (fun _ => norm_nonneg _) (norm_dynkinTerm_le_majorant x y)
    (hasSum_majorant (norm_nonneg x) (norm_nonneg y) h).summable

theorem hasSum_log {x y : A} (h : ‖x‖ + ‖y‖ < Real.log 2) :
    HasSum (fun n : ℕ => ((-1) ^ (n + 1) / n : 𝕜) • (exp x * exp y - 1) ^ n)
      (bch 𝕜 x y) := by
  rw [bch, (hasSum_dynkinTerm_log h).tsum_eq]
  exact (summable_log (norm_exp_mul_exp_sub_one_lt 𝕜 h)).hasSum

omit [CompleteSpace A] in
theorem tsum_norm_dynkinTerm_le {x y : A} (h : ‖x‖ + ‖y‖ < Real.log 2) :
    ∑' m, ‖dynkinTerm 𝕜 x y m‖ ≤ -Real.log (2 - Real.exp (‖x‖ + ‖y‖)) := by
  have h1 := summable_norm_dynkinTerm (𝕜 := 𝕜) h
  have h2 := hasSum_majorant (norm_nonneg x) (norm_nonneg y) h
  have h3 := norm_dynkinTerm_le_majorant (𝕜 := 𝕜) x y
  generalize compCoeff ℝ (fun n => 1 / n) (expProdSubOne ℝ ‖x‖ ‖y‖) = g at h2 h3
  exact hasSum_le h3 h1.hasSum h2

omit [CompleteSpace A] in
theorem norm_bch_le {x y : A} (h : ‖x‖ + ‖y‖ < Real.log 2) :
    ‖bch 𝕜 x y‖ ≤ -Real.log (2 - Real.exp (‖x‖ + ‖y‖)) := by
  have h1 := tsum_of_norm_bounded (f := dynkinTerm 𝕜 x y)
    (summable_norm_dynkinTerm (𝕜 := 𝕜) h).hasSum fun _ => le_rfl
  exact h1.trans (tsum_norm_dynkinTerm_le (𝕜 := 𝕜) h)

omit [CompleteSpace A] in
theorem norm_dynkinTerm_le (x y : A) {ρ : ℝ} (hρ : 0 < ρ) (hρ' : ρ < Real.log 2)
    (m : ℕ) : ‖dynkinTerm 𝕜 x y m‖ ≤
      ((‖x‖ + ‖y‖) / ρ) ^ m * -Real.log (2 - Real.exp ρ) := by
  obtain ⟨g, hg0, hg, hb⟩ := exists_scaled_majorant (𝕜 := 𝕜) x y hρ hρ'
  exact (hb m).trans (mul_le_mul_of_nonneg_left (le_hasSum hg m fun j _ => hg0 j) (by positivity))

theorem norm_bch_sub_sum_le {x y : A} {ρ : ℝ} (hρ : 0 < ρ)
    (hρ' : ρ < Real.log 2) (h : ‖x‖ + ‖y‖ ≤ ρ) (N : ℕ) :
    ‖bch 𝕜 x y - ∑ m ∈ Finset.range N, dynkinTerm 𝕜 x y m‖ ≤
      ((‖x‖ + ‖y‖) / ρ) ^ N * -Real.log (2 - Real.exp ρ) := by
  obtain ⟨g, hg0, hg, hb⟩ := exists_scaled_majorant (𝕜 := 𝕜) x y hρ hρ'
  have hs := summable_norm_dynkinTerm (𝕜 := 𝕜) (h.trans_lt hρ')
  have h0 : 0 ≤ (‖x‖ + ‖y‖) / ρ := by positivity
  have h1 : (‖x‖ + ‖y‖) / ρ ≤ 1 := (div_le_one hρ).2 h
  rw [bch, ← hs.of_norm.sum_add_tsum_nat_add N, add_sub_cancel_left]
  have hg' := (hasSum_nat_add_iff' N).2 hg
  refine (tsum_of_norm_bounded (hg'.mul_left (((‖x‖ + ‖y‖) / ρ) ^ N)) fun m => ?_).trans ?_
  · refine (hb _).trans (mul_le_mul_of_nonneg_right ?_ (hg0 _))
    exact pow_le_pow_of_le_one h0 h1 (Nat.le_add_left _ _)
  · refine mul_le_mul_of_nonneg_left ?_ (by positivity)
    exact sub_le_self _ (Finset.sum_nonneg fun i _ => hg0 i)

theorem norm_bch_sub_second_order_le {x y : A} (h : ‖x‖ + ‖y‖ ≤ 1 / 2) :
    ‖bch 𝕜 x y - (x + y + (1 / 2 : 𝕜) • ⁅x, y⁆)‖ ≤ 9 * (‖x‖ + ‖y‖) ^ 3 := by
  let : LieRing A := LieRing.ofAssociativeRing
  have hl : (1 / 2 : ℝ) < Real.log 2 := by linarith [Real.log_two_gt_d9]
  have key := norm_bch_sub_sum_le (𝕜 := 𝕜) (by norm_num) hl h 3
  have e : ∑ m ∈ Finset.range 3, dynkinTerm 𝕜 x y m = x + y + (1 / 2 : 𝕜) • ⁅x, y⁆ := by
    rw [Finset.sum_range_succ, Finset.sum_range_succ, Finset.sum_range_one,
      dynkinTerm_zero, dynkinTerm_one, dynkinTerm_two, zero_add]
  rw [e] at key
  have h1 : Real.exp (1 / 2) ≤ 1.65 := by
    refine (pow_le_pow_iff_left₀ (by positivity) (by norm_num) two_ne_zero).1 ?_
    rw [sq, ← Real.exp_add]
    norm_num
    linarith [Real.exp_one_lt_d9]
  have h2 : (1 / 0.35 : ℝ) ≤ Real.exp (9 / 8) := by
    have e9 : Real.exp (9 / 8) = Real.exp 1 * Real.exp (1 / 8) := by
      rw [← Real.exp_add]; norm_num
    have := Real.add_one_le_exp (1 / 8)
    rw [e9]
    nlinarith [Real.exp_one_gt_d9]
  have h3 : -Real.log (2 - Real.exp (1 / 2)) ≤ 9 / 8 := by
    have : Real.log 0.35 ≤ Real.log (2 - Real.exp (1 / 2)) :=
      Real.log_le_log (by norm_num) (by linarith)
    have h4 := (Real.log_le_iff_le_exp (by norm_num)).2 h2
    rw [one_div, Real.log_inv] at h4
    linarith
  refine key.trans ((mul_le_mul_of_nonneg_left h3 (by positivity)).trans (le_of_eq ?_))
  ring

attribute [local instance 100] LieRing.ofAssociativeRing in
theorem bch_mem {x y : A} (h : ‖x‖ + ‖y‖ < Real.log 2) (S : LieSubalgebra 𝕜 A)
    (hS : IsClosed (S : Set A)) (hx : x ∈ S) (hy : y ∈ S) : bch 𝕜 x y ∈ S := by
  have hs := (summable_norm_dynkinTerm (𝕜 := 𝕜) h).of_norm.hasSum
  exact hS.mem_of_tendsto hs (Filter.Eventually.of_forall fun s =>
    S.toSubmodule.sum_mem fun m _ => dynkinTerm_mem S hx hy m)

theorem exp_mul_exp_of_terminates (x y : A) (N : ℕ)
    (h : ∀ m, N ≤ m → dynkinTerm 𝕜 x y m = 0) :
    exp x * exp y = exp (∑ m ∈ Finset.range N, dynkinTerm 𝕜 x y m) := by
  have hf : AnalyticOnNhd 𝕜 (fun t : 𝕜 => exp (t • x) * exp (t • y)) Set.univ := fun t _ =>
    ((exp_analytic _).fun_comp (analyticAt_id.smul analyticAt_const)).mul
      ((exp_analytic _).fun_comp (analyticAt_id.smul analyticAt_const))
  have hg : AnalyticOnNhd 𝕜
      (fun t : 𝕜 => exp (∑ m ∈ Finset.range N, t ^ m • dynkinTerm 𝕜 x y m)) Set.univ := fun t _ =>
    (exp_analytic _).fun_comp (Finset.analyticAt_fun_sum _ fun m _ =>
      (analyticAt_id.pow m).smul analyticAt_const)
  have hev : ∀ᶠ t : 𝕜 in nhds 0, ‖t • x‖ + ‖t • y‖ < Real.log 2 := by
    have hc : Continuous fun t : 𝕜 => ‖t • x‖ + ‖t • y‖ := by fun_prop
    refine hc.continuousAt.eventually_lt continuousAt_const ?_
    simpa using Real.log_pos one_lt_two
  have := hf.eq_of_eventuallyEq hg (z₀ := 0) (hev.mono fun t ht => by
    have e := exp_mul_exp (𝕜 := 𝕜) ht
    rw [bch, tsum_eq_sum (s := Finset.range N) fun m hm => by
      rw [dynkinTerm_smul, h m (by simpa using hm), smul_zero]] at e
    simpa only [dynkinTerm_smul] using e)
  simpa using congrFun this 1

theorem exp_mul_exp_of_commute_lie (x y : A) (hx : ⁅x, ⁅x, y⁆⁆ = 0)
    (hy : ⁅y, ⁅x, y⁆⁆ = 0) : exp x * exp y = exp (x + y + (1 / 2 : 𝕜) • ⁅x, y⁆) := by
  let : LieRing A := LieRing.ofAssociativeRing
  have := exp_mul_exp_of_terminates (𝕜 := 𝕜) x y 3 fun m hm =>
    dynkinTerm_eq_zero_of_commute_lie x y hx hy hm
  rwa [Finset.sum_range_succ, Finset.sum_range_succ, Finset.sum_range_one,
    dynkinTerm_zero, dynkinTerm_one, dynkinTerm_two, zero_add] at this

end Science.CampbellHausdorff
