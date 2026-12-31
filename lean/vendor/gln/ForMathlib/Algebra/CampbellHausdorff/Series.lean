module

public import Mathlib.Analysis.Analytic.Uniqueness
public import Mathlib.Analysis.Calculus.SmoothSeries
public import Mathlib.Analysis.Calculus.Deriv.Pow
public import Mathlib.Analysis.Normed.Ring.InfiniteSum
public import Mathlib.Analysis.Normed.Module.Connected
public import Mathlib.Analysis.SpecialFunctions.Exponential
public import Mathlib.Analysis.SpecialFunctions.Log.Deriv
public import Mathlib.Analysis.SpecificLimits.Normed
public import Mathlib.RingTheory.PowerSeries.Basic
public import ForMathlib.Algebra.CampbellHausdorff.Blocks

@[expose] public section

open scoped Nat
open NormedSpace

namespace Science.CampbellHausdorff

section Space

variable {𝕜 E : Type*} [RCLike 𝕜] [NormedAddCommGroup E] [NormedSpace 𝕜 E]

theorem eq_of_hasSum_pow_smul {a b : ℕ → E}
    (h : ∀ᶠ t : 𝕜 in nhds 0, ∃ z,
      HasSum (fun m => t ^ m • a m) z ∧ HasSum (fun m => t ^ m • b m) z) :
    a = b := by
  have key : ∀ c : ℕ → E, (∀ᶠ t : 𝕜 in nhds 0,
      HasSum (fun m => t ^ m • c m) (∑' m, t ^ m • a m)) →
      HasFPowerSeriesAt (fun t : 𝕜 => ∑' m, t ^ m • a m)
        (fun n => ContinuousMultilinearMap.mkPiRing 𝕜 (Fin n) (c n)) 0 := by
    intro c hc
    refine hasFPowerSeriesAt_iff.2 ?_
    filter_upwards [hc] with t ht
    simpa [FormalMultilinearSeries.coeff] using ht
  have ha := key a (by
    filter_upwards [h] with t ⟨z, h1, _⟩
    exact h1.summable.hasSum)
  have hb := key b (by
    filter_upwards [h] with t ⟨z, h1, h2⟩
    rwa [h1.tsum_eq])
  have := ha.eq_formalMultilinearSeries hb
  funext n
  have h2 := congrArg (fun p : FormalMultilinearSeries 𝕜 𝕜 E => p.coeff n) this
  simpa [FormalMultilinearSeries.coeff] using h2

theorem hasDerivAt_tsum_pow_smul [CompleteSpace E] {a : ℕ → E} {r : ℝ}
    (hr : Summable fun m => r ^ m * ‖a m‖) {t : 𝕜} (ht : ‖t‖ < r) :
    ∃ z, HasSum (fun m => t ^ m • (((m + 1 : ℕ) : 𝕜) • a (m + 1))) z ∧
      HasDerivAt (fun s : 𝕜 => ∑' m, s ^ m • a m) z t := by
  obtain ⟨ρ, htρ, hρr⟩ := exists_between ht
  have hρ : 0 < ρ := (norm_nonneg t).trans_lt htρ
  have hr0 : 0 < r := hρ.trans hρr
  have hq : ‖ρ / r‖ < 1 := by
    rw [Real.norm_of_nonneg (by positivity), div_lt_one hr0]; exact hρr
  have hS : ∀ m, r ^ m * ‖a m‖ ≤ ∑' m, r ^ m * ‖a m‖ := fun m =>
    hr.le_tsum m fun _ _ => by positivity
  have hu : Summable fun n : ℕ => (n : ℝ) * ρ ^ (n - 1) * ‖a n‖ := by
    have h1 := (summable_pow_mul_geometric_of_norm_lt_one 1 hq).mul_right
      ((∑' m, r ^ m * ‖a m‖) / ρ)
    refine Summable.of_nonneg_of_le (fun n => by positivity) (fun n => ?_) h1
    rcases n with _ | n
    · simp
    · have : ((n + 1 : ℕ) : ℝ) * ρ ^ (n + 1 - 1) * ‖a (n + 1)‖ =
          ((n + 1 : ℕ) : ℝ) ^ 1 * (ρ / r) ^ (n + 1) * (r ^ (n + 1) * ‖a (n + 1)‖ / ρ) := by
        simp only [Nat.add_sub_cancel, div_pow]; field_simp; ring
      rw [this]
      gcongr
      exact hS _
  have hbound : ∀ (n : ℕ) (y : 𝕜), y ∈ Metric.ball (0 : 𝕜) ρ →
      ‖((n : 𝕜) * y ^ (n - 1)) • a n‖ ≤ (n : ℝ) * ρ ^ (n - 1) * ‖a n‖ := by
    intro n y hy
    rw [mem_ball_zero_iff] at hy
    rw [norm_smul, norm_mul, norm_pow, RCLike.norm_natCast]
    gcongr
  have htb : t ∈ Metric.ball (0 : 𝕜) ρ := mem_ball_zero_iff.2 htρ
  have hd := hasDerivAt_tsum_of_isPreconnected (g := fun n (s : 𝕜) => s ^ n • a n)
    (g' := fun n (s : 𝕜) => ((n : 𝕜) * s ^ (n - 1)) • a n) (y₀ := 0) hu Metric.isOpen_ball
    (Metric.isPreconnected_ball (x := (0 : 𝕜)) (r := ρ))
    (fun n y _ => (hasDerivAt_pow n y).smul_const (a n)) hbound (Metric.mem_ball_self hρ)
    (summable_of_ne_finset_zero (s := {0}) fun n hn => by
      have : n ≠ 0 := by simpa using hn
      simp [this]) htb
  refine ⟨_, ?_, hd⟩
  have hs : Summable fun n : ℕ => ((n : 𝕜) * t ^ (n - 1)) • a n :=
    Summable.of_norm_bounded hu fun n => hbound n t htb
  have := (hasSum_nat_add_iff' 1).2 hs.hasSum
  simp only [Finset.range_one, Finset.sum_singleton, Nat.cast_zero, zero_mul, zero_smul, sub_zero,
    Nat.add_sub_cancel] at this
  simpa only [smul_smul, mul_comm] using this

end Space

variable {𝕜 A : Type*} [RCLike 𝕜] [NormedRing A] [NormedAlgebra 𝕜 A] [CompleteSpace A]

private theorem hasSum_coeff_pow {w : PowerSeries A} {b : ℕ → ℝ} {β : ℝ}
    (hb : ∀ m, ‖PowerSeries.coeff m w‖ ≤ b m) (hβ : HasSum b β) (n : ℕ) :
    Summable (fun m => ‖PowerSeries.coeff m (w ^ n)‖) ∧
      ∑' m, ‖PowerSeries.coeff m (w ^ n)‖ ≤ ‖(1 : A)‖ * β ^ n ∧
      ∑' m, PowerSeries.coeff m (w ^ n) = (∑' m, PowerSeries.coeff m w) ^ n := by
  have hw : Summable fun m => ‖PowerSeries.coeff m w‖ :=
    Summable.of_nonneg_of_le (fun _ => norm_nonneg _) hb hβ.summable
  have hwβ : ∑' m, ‖PowerSeries.coeff m w‖ ≤ β := by
    rw [← hβ.tsum_eq]; exact hw.tsum_le_tsum hb hβ.summable
  induction n with
  | zero =>
    refine ⟨summable_of_ne_finset_zero (s := {0}) fun m hm => ?_, ?_, ?_⟩
    · have : m ≠ 0 := by simpa using hm
      simp [PowerSeries.coeff_one, this]
    · rw [tsum_eq_single 0 fun m hm => by simp [PowerSeries.coeff_one, hm]]; simp
    · rw [tsum_eq_single 0 fun m hm => by simp [PowerSeries.coeff_one, hm]]; simp
  | succ n ih =>
    obtain ⟨h1, h2, h3⟩ := ih
    simp only [pow_succ, PowerSeries.coeff_mul]
    have hs := summable_norm_sum_mul_antidiagonal_of_summable_norm h1 hw
    refine ⟨hs, ?_, ?_⟩
    · have h1' : Summable fun m => ‖‖PowerSeries.coeff m (w ^ n)‖‖ := by simpa using h1
      have hw' : Summable fun m => ‖‖PowerSeries.coeff m w‖‖ := by simpa using hw
      have hs' := (summable_norm_sum_mul_antidiagonal_of_summable_norm h1' hw').of_norm
      refine (hs.tsum_le_tsum (fun m => (norm_sum_le _ _).trans
        (Finset.sum_le_sum fun ij _ => norm_mul_le _ _)) hs').trans ?_
      rw [← tsum_mul_tsum_eq_tsum_sum_antidiagonal_of_summable_norm h1' hw', ← mul_assoc]
      exact mul_le_mul h2 hwβ (tsum_nonneg fun _ => norm_nonneg _)
        ((tsum_nonneg fun _ => norm_nonneg _).trans h2)
    · rw [← tsum_mul_tsum_eq_tsum_sum_antidiagonal_of_summable_norm h1 hw, h3]

private theorem hasSum_compCoeff_one (c : ℕ → 𝕜) {w : PowerSeries A}
    (hw : PowerSeries.coeff 0 w = 0) {b : ℕ → ℝ} {β : ℝ}
    (hb : ∀ m, ‖PowerSeries.coeff m w‖ ≤ b m) (hβ : HasSum b β)
    (hc : Summable fun n => ‖c n‖ * β ^ n) :
    Summable (fun m => ‖compCoeff 𝕜 c w m‖) ∧
      HasSum (compCoeff 𝕜 c w) (∑' n, c n • (∑' m, PowerSeries.coeff m w) ^ n) := by
  have H := hasSum_coeff_pow hb hβ
  set F : ℕ × ℕ → A := fun q => c q.1 • PowerSeries.coeff q.2 (w ^ q.1) with hF
  have hFs : Summable fun q => ‖F q‖ := by
    rw [summable_prod_of_nonneg fun _ => norm_nonneg _]
    simp only [hF, norm_smul]
    refine ⟨fun n => (H n).1.mul_left _, ?_⟩
    refine Summable.of_nonneg_of_le (fun n => tsum_nonneg fun _ => by positivity) (fun n => ?_)
      (hc.mul_left ‖(1 : A)‖)
    rw [tsum_mul_left, mul_left_comm]
    exact mul_le_mul_of_nonneg_left (H n).2.1 (norm_nonneg _)
  have hrow : ∀ n, HasSum (fun m => F (n, m)) (c n • (∑' m, PowerSeries.coeff m w) ^ n) := by
    intro n
    rw [← (H n).2.2]
    exact (H n).1.of_norm.hasSum.const_smul _
  have hcol : ∀ m, HasSum (fun n => F (n, m)) (compCoeff 𝕜 c w m) := by
    intro m
    refine hasSum_sum_of_ne_finset_zero fun n hn => ?_
    have : m < n := by simpa [Nat.succ_le_iff] using hn
    simp [hF, coeff_pow_eq_zero hw this]
  have hsw : Summable fun q : ℕ × ℕ => ‖F q.swap‖ := hFs.prod_symm
  constructor
  · refine Summable.of_nonneg_of_le (fun _ => norm_nonneg _) (fun m => ?_) hsw.prod
    rw [← (hcol m).tsum_eq]
    exact norm_tsum_le_tsum_norm (hsw.prod_factor m)
  · have h1 := hFs.of_norm.hasSum
    rw [(h1.prod_fiberwise hrow).tsum_eq]
    have h2 : HasSum (fun q : ℕ × ℕ => F q.swap) (∑' q, F q) :=
      (Equiv.prodComm ℕ ℕ).hasSum_iff.2 h1
    exact h2.prod_fiberwise hcol

theorem hasSum_compCoeff (c : ℕ → 𝕜) {u : PowerSeries A} (hu : PowerSeries.coeff 0 u = 0) (t : 𝕜)
    {b : ℕ → ℝ} {β : ℝ} (hb : ∀ m, ‖t ^ m • PowerSeries.coeff m u‖ ≤ b m) (hβ : HasSum b β)
    (hc : Summable fun n => ‖c n‖ * β ^ n) :
    Summable (fun m => ‖t ^ m • compCoeff 𝕜 c u m‖) ∧
      HasSum (fun m => t ^ m • compCoeff 𝕜 c u m)
        (∑' n, c n • (∑' m, t ^ m • PowerSeries.coeff m u) ^ n) := by
  have H := hasSum_compCoeff_one c
    (w := PowerSeries.mk fun k => t ^ k • PowerSeries.coeff k u) (by simp [hu])
    (by simpa using hb) hβ hc
  have e : compCoeff 𝕜 c (PowerSeries.mk fun k => t ^ k • PowerSeries.coeff k u) =
      fun m => t ^ m • compCoeff 𝕜 c u m := by
    funext m
    simp only [compCoeff, coeff_pow_mk_smul, Finset.smul_sum]
    exact Finset.sum_congr rfl fun n _ => smul_comm _ _ _
  rw [e] at H
  simpa only [PowerSeries.coeff_mk] using H

private theorem hasSum_expProdSubOne (x y : A) :
    HasSum (fun m => PowerSeries.coeff m (expProdSubOne 𝕜 x y)) (exp x * exp y - 1) := by
  have hx := norm_expSeries_summable' (𝕂 := 𝕜) x
  have hy := norm_expSeries_summable' (𝕂 := 𝕜) y
  have h1 := (summable_norm_sum_mul_antidiagonal_of_summable_norm hx hy).of_norm.hasSum
  rw [← tsum_mul_tsum_eq_tsum_sum_antidiagonal_of_summable_norm hx hy,
    (exp_series_hasSum_exp' (𝕂 := 𝕜) x).tsum_eq, (exp_series_hasSum_exp' (𝕂 := 𝕜) y).tsum_eq] at h1
  have h2 := h1.sub (hasSum_ite_eq 0 (1 : A))
  have e : (fun m => PowerSeries.coeff m (expProdSubOne 𝕜 x y)) = fun m =>
      ∑ kl ∈ Finset.HasAntidiagonal.antidiagonal m,
        (kl.1 ! : 𝕜)⁻¹ • x ^ kl.1 * (kl.2 ! : 𝕜)⁻¹ • y ^ kl.2 - if m = 0 then 1 else 0 := by
    funext m
    by_cases hm : m = 0
    · subst hm; simp [expProdSubOne]
    · simp [expProdSubOne, hm, smul_smul, mul_comm]
  rwa [e]

omit [CompleteSpace A] in
private theorem norm_coeff_expProdSubOne_le (x y : A) (m : ℕ) :
    ‖PowerSeries.coeff m (expProdSubOne 𝕜 x y)‖ ≤
      PowerSeries.coeff m (expProdSubOne ℝ ‖x‖ ‖y‖) := by
  by_cases hm : m = 0
  · subst hm; simp [expProdSubOne]
  simp only [expProdSubOne, PowerSeries.coeff_mk, hm, ite_false]
  refine (norm_sum_le _ _).trans (Finset.sum_le_sum fun ij hij => ?_)
  rw [norm_smul, smul_eq_mul]
  have h1 : ‖((ij.1 ! : 𝕜)⁻¹ * (ij.2 ! : 𝕜)⁻¹)‖ = (ij.1 ! : ℝ)⁻¹ * (ij.2 ! : ℝ)⁻¹ := by simp
  rw [h1]
  refine mul_le_mul_of_nonneg_left ?_ (by positivity)
  obtain ⟨i, j⟩ := ij
  have hij' : i + j = m := by simpa using hij
  rcases Nat.eq_zero_or_pos i with rfl | hi
  · simpa using norm_pow_le' y (show 0 < j by omega)
  rcases Nat.eq_zero_or_pos j with rfl | hj
  · simpa using norm_pow_le' x hi
  exact (norm_mul_le _ _).trans
    (mul_le_mul (norm_pow_le' x hi) (norm_pow_le' y hj) (norm_nonneg _) (by positivity))

private theorem hasSum_expProdSubOne_real (a b : ℝ) :
    HasSum (fun m => PowerSeries.coeff m (expProdSubOne ℝ a b)) (Real.exp (a + b) - 1) := by
  rw [Real.exp_add, Real.exp_eq_exp_ℝ]
  exact hasSum_expProdSubOne (𝕜 := ℝ) a b

theorem norm_exp_mul_exp_sub_one_le (𝕜 : Type*) [RCLike 𝕜] [NormedAlgebra 𝕜 A] (x y : A) :
    ‖exp x * exp y - 1‖ ≤ Real.exp (‖x‖ + ‖y‖) - 1 :=
  (hasSum_expProdSubOne (𝕜 := 𝕜) x y).norm_le_of_bounded (hasSum_expProdSubOne_real _ _)
    (norm_coeff_expProdSubOne_le x y)

theorem hasSum_compCoeff_expProdSubOne (c : ℕ → 𝕜) (hc : ∀ n, ‖c n‖ ≤ 1) (x y : A) (t : 𝕜)
    (h : ‖t‖ * (‖x‖ + ‖y‖) < Real.log 2) :
    Summable (fun m => ‖t ^ m • compCoeff 𝕜 c (expProdSubOne 𝕜 x y) m‖) ∧
      HasSum (fun m => t ^ m • compCoeff 𝕜 c (expProdSubOne 𝕜 x y) m)
        (∑' n, c n • (exp (t • x) * exp (t • y) - 1) ^ n) := by
  have h' : ‖t • x‖ + ‖t • y‖ < Real.log 2 := by rwa [norm_smul, norm_smul, ← mul_add]
  have h0 : 0 ≤ Real.exp (‖t • x‖ + ‖t • y‖) - 1 :=
    sub_nonneg.2 (Real.one_le_exp (by positivity))
  have h1 : Real.exp (‖t • x‖ + ‖t • y‖) - 1 < 1 := by
    have := Real.exp_lt_exp.2 h'
    rw [Real.exp_log two_pos] at this
    linarith
  have H := hasSum_compCoeff_one c (coeff_zero_expProdSubOne (𝕜 := 𝕜) (t • x) (t • y))
    (norm_coeff_expProdSubOne_le _ _) (hasSum_expProdSubOne_real _ _)
    (Summable.of_nonneg_of_le (fun n => by positivity)
      (fun n => mul_le_of_le_one_left (by positivity) (hc n)) (summable_geometric_of_lt_one h0 h1))
  rw [(hasSum_expProdSubOne _ _).tsum_eq, funext (compCoeff_expProdSubOne_smul c t x y)] at H
  simpa only [compCoeff_expProdSubOne_smul] using H

theorem hasSum_majorant {a b : ℝ} (ha : 0 ≤ a) (hb : 0 ≤ b) (h : a + b < Real.log 2) :
    HasSum (compCoeff ℝ (fun n => 1 / n) (expProdSubOne ℝ a b))
      (-Real.log (2 - Real.exp (a + b))) := by
  have H := (hasSum_compCoeff_expProdSubOne (𝕜 := ℝ) (fun n => 1 / n) (fun n => by
    rw [Real.norm_of_nonneg (by positivity), one_div]; exact Nat.cast_inv_le_one n) a b 1
    (by simpa [abs_of_nonneg ha, abs_of_nonneg hb] using h)).2
  have h0 : 0 ≤ Real.exp (a + b) - 1 := sub_nonneg.2 (Real.one_le_exp (by positivity))
  have h1 : Real.exp (a + b) - 1 < 1 := by
    have := Real.exp_lt_exp.2 h
    rw [Real.exp_log two_pos] at this
    linarith
  have hl := Real.hasSum_pow_div_log_of_abs_lt_one (x := Real.exp (a + b) - 1)
    (by rwa [abs_of_nonneg h0])
  have hl' : HasSum (fun n : ℕ => (1 / n : ℝ) • (Real.exp (a + b) - 1) ^ n)
      (-Real.log (2 - Real.exp (a + b))) := by
    rw [← hasSum_nat_add_iff' 1]
    have e : 1 - (Real.exp (a + b) - 1) = 2 - Real.exp (a + b) := by ring
    rw [e] at hl
    simpa [div_eq_inv_mul] using hl
  simp only [one_pow, one_smul, ← Real.exp_eq_exp_ℝ, ← Real.exp_add] at H
  rwa [hl'.tsum_eq] at H

end Science.CampbellHausdorff
