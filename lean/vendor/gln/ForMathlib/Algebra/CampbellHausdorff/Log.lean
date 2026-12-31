module

public import Mathlib.Analysis.Calculus.SmoothSeries
public import Mathlib.Analysis.Calculus.MeanValue
public import Mathlib.Analysis.Calculus.Deriv.Pow
public import Mathlib.Analysis.SpecialFunctions.Exponential
public import Mathlib.Analysis.SpecialFunctions.Log.Basic
public import ForMathlib.Algebra.CampbellHausdorff.Series
public import ForMathlib.Analysis.NormPowMul

@[expose] public section

open scoped Nat
open NormedSpace

namespace Science.CampbellHausdorff

variable {𝕜 A : Type*} [RCLike 𝕜] [NormedRing A] [NormedAlgebra 𝕜 A] [CompleteSpace A]

omit [CompleteSpace A] in
private theorem hasDerivAt_pow_succ {G : 𝕜 → A} {G' : A} {t : 𝕜} (h : HasDerivAt G G' t)
    (hc : Commute (G t) G') (n : ℕ) :
    HasDerivAt (fun s => G s ^ (n + 1)) (((n + 1 : ℕ) : 𝕜) • (G t ^ n * G')) t := by
  induction n with
  | zero => simpa using h
  | succ n ih =>
    have h2 := ih.mul h
    have e : (fun s => G s ^ (n + 1 + 1)) = (fun s => G s ^ (n + 1)) * G := by
      ext s; simp [pow_succ]
    rw [e]
    convert h2 using 1
    rw [smul_mul_assoc, mul_assoc, ← hc.eq, ← mul_assoc, ← pow_succ]
    push_cast
    rw [add_smul ((n : 𝕜) + 1), one_smul]

private theorem hasDerivAt_exp_of_commute {Z : 𝕜 → A} {Z' : A} {t : 𝕜} (h : HasDerivAt Z Z' t)
    (hc : ∀ s, Commute (Z t) (Z s)) :
    HasDerivAt (fun s => exp (Z s)) (exp (Z t) * Z') t := by
  let _ : NormedAlgebra ℚ A := .restrictScalars ℚ 𝕜 A
  have e : (fun s => exp (Z s)) = fun s => exp (Z t) * exp (Z s - Z t) := by
    ext s
    rw [← exp_add_of_commute ((hc s).sub_right (Commute.refl _))]
    simp
  rw [e]
  have h0 : HasFDerivAt exp (1 : A →L[𝕜] A) (Z t - Z t) := by
    rw [sub_self]; exact hasFDerivAt_exp_zero
  have h1 := h0.comp_hasDerivAt t (h.sub_const (Z t))
  simpa using h1.const_mul (exp (Z t))

private theorem hasDerivAt_log_series {W : A} {G G' : 𝕜 → A} {r q C : ℝ} (hr : 0 < r) (hq : q < 1)
    (hG0 : G 0 = 0) (hG : ∀ t ∈ Metric.ball (0 : 𝕜) r, HasDerivAt G (G' t) t)
    (hc : ∀ t, Commute (G t) (G' t)) (hW : ∀ t, Commute W (G t))
    (hWG : ∀ t ∈ Metric.ball (0 : 𝕜) r, ‖W * G t‖ ≤ q)
    (hC : ∀ t ∈ Metric.ball (0 : 𝕜) r, ‖G' t‖ ≤ C) {t : 𝕜} (ht : t ∈ Metric.ball (0 : 𝕜) r) :
    HasDerivAt (fun s => ∑' n : ℕ, ((-1) ^ n / (n + 1) : 𝕜) • (W ^ n * G s ^ (n + 1)))
      ((∑' n : ℕ, (-(W * G t)) ^ n) * G' t) t := by
  have hq0 : 0 ≤ q := (norm_nonneg _).trans (hWG t ht)
  have hs : Summable fun n : ℕ => q ^ n * C := (summable_geometric_of_lt_one hq0 hq).mul_right C
  have key := hasDerivAt_tsum_of_isPreconnected (𝕜 := 𝕜) (u := fun n : ℕ => q ^ n * C)
    (g := fun (n : ℕ) s => ((-1) ^ n / (n + 1) : 𝕜) • (W ^ n * G s ^ (n + 1)))
    (g' := fun (n : ℕ) s => (-(W * G s)) ^ n * G' s) (y₀ := 0) (y := t) hs Metric.isOpen_ball
    (convex_ball (0 : 𝕜) r).isPreconnected ?_ ?_ (Metric.mem_ball_self hr) ?_ ht
  · rwa [Summable.tsum_mul_right] at key
    exact summable_geometric_of_norm_lt_one (by rw [norm_neg]; exact (hWG t ht).trans_lt hq)
  · intro n s hs
    have := ((hasDerivAt_pow_succ (hG s hs) (hc s) n).const_mul (W ^ n)).const_smul
      ((-1) ^ n / (n + 1) : 𝕜)
    refine HasDerivAt.congr_deriv this ?_
    have hn : ((n : 𝕜) + 1) ≠ 0 := by exact_mod_cast Nat.succ_ne_zero n
    rw [mul_smul_comm, smul_smul, ← neg_one_smul 𝕜 (W * G s), smul_pow, (hW s).mul_pow,
      smul_mul_assoc, mul_assoc]
    push_cast
    rw [div_mul_cancel₀ _ hn]
  · intro n s hs
    refine (RobbaRing.norm_pow_mul_le ((norm_neg _).trans_le (hWG s hs)) _ _).trans ?_
    rw [mul_comm]
    gcongr
    exact hC s hs
  · simp [hG0, summable_zero]

theorem summable_log {u : A} (hu : ‖u‖ < 1) :
    Summable fun n : ℕ => ((-1) ^ (n + 1) / n : 𝕜) • u ^ n := by
  refine .of_norm_bounded (summable_norm_geometric_of_norm_lt_one hu) fun n => ?_
  rw [norm_smul]
  refine mul_le_of_le_one_left (norm_nonneg _) ?_
  rcases n with _ | n
  · simp
  · simp only [norm_div, norm_pow, norm_neg, norm_one, one_pow, RCLike.norm_natCast]
    rw [div_le_one (by positivity)]
    simp

private theorem tsum_log_eq {u : A} (hu : ‖u‖ < 1) :
    ∑' n : ℕ, ((-1) ^ (n + 1) / n : 𝕜) • u ^ n =
      ∑' n : ℕ, ((-1) ^ n / (n + 1) : 𝕜) • u ^ (n + 1) := by
  rw [(summable_log hu).tsum_eq_zero_add]
  simp [pow_succ]

private theorem exists_radius {a b : ℝ} (h : a < b) : ∃ r, 1 < r ∧ r * a < b := by
  have : ∀ᶠ r in nhds (1 : ℝ), r * a < b :=
    (continuous_id.mul continuous_const).continuousAt.eventually_lt continuousAt_const
      (by simpa using h)
  obtain ⟨r, h1, h2⟩ := ((this.filter_mono nhdsWithin_le_nhds).and
    (self_mem_nhdsWithin (s := Set.Ioi (1 : ℝ)))).exists
  exact ⟨r, h2, h1⟩

theorem exp_tsum_log {u : A} (hu : ‖u‖ < 1) :
    exp (∑' n : ℕ, ((-1) ^ (n + 1) / n : 𝕜) • u ^ n) = 1 + u := by
  let _ : NormedAlgebra ℚ A := .restrictScalars ℚ 𝕜 A
  obtain ⟨r, hr1, hr⟩ := exists_radius hu
  have hb : ∀ t ∈ Metric.ball (0 : 𝕜) r, ‖(1 : A) * t • u‖ ≤ r * ‖u‖ := fun t ht => by
    rw [one_mul, norm_smul]
    exact mul_le_mul_of_nonneg_right (mem_ball_zero_iff.1 ht).le (norm_nonneg _)
  set S : 𝕜 → A := fun s => ∑' n : ℕ, ((-1) ^ n / (n + 1) : 𝕜) • ((1 : A) ^ n * (s • u) ^ (n + 1))
    with hS
  have hSd : ∀ t ∈ Metric.ball (0 : 𝕜) r,
      HasDerivAt S ((∑' n : ℕ, (-((1 : A) * t • u)) ^ n) * u) t := fun t ht =>
    hasDerivAt_log_series (W := 1) (G := fun s : 𝕜 => s • u) (G' := fun _ => u) (C := ‖u‖)
      (by linarith) hr (zero_smul _ _)
      (fun t _ => by simpa using (hasDerivAt_id t).smul_const u)
      (fun t => (Commute.refl u).smul_left t) (fun _ => Commute.one_left _) hb
      (fun _ _ => le_rfl) ht
  have hSu : ∀ s (a : A), Commute a u → Commute a (S s) := fun s a ha =>
    Commute.tsum_right _ fun n =>
      (((Commute.one_right a).pow_right n).mul_right ((ha.smul_right s).pow_right _)).smul_right _
  have hSS : ∀ t s, Commute (-S t) (-S s) := fun t s =>
    (hSu s _ (hSu t u (Commute.refl u)).symm).neg_left.neg_right
  have hd : ∀ t ∈ Metric.ball (0 : 𝕜) r,
      HasDerivAt (fun s : 𝕜 => exp (-S s) * (1 + s • u)) 0 t := fun t ht => by
    have h1 := hasDerivAt_exp_of_commute (Z := fun s => -S s) (hSd t ht).neg (hSS t)
    have h2 : HasDerivAt (fun s : 𝕜 => 1 + s • u) u t := by
      simpa using ((hasDerivAt_id t).smul_const u).const_add 1
    refine HasDerivAt.congr_deriv (h1.mul h2) ?_
    have h3 := geom_series_mul_neg (-((1 : A) * t • u))
      (by rw [norm_neg]; exact (hb t ht).trans_lt hr)
    have h4 : u * (1 + t • u) = (1 - -((1 : A) * t • u)) * u := by
      simp [mul_add, add_mul]
    rw [mul_assoc, ← mul_add, neg_mul, mul_assoc, h4, ← mul_assoc, h3]
    simp
  have hconst := Metric.isOpen_ball.is_const_of_deriv_eq_zero
    (convex_ball (0 : 𝕜) r).isPreconnected
    (fun t ht => (hd t ht).differentiableAt.differentiableWithinAt)
    (fun t ht => (hd t ht).deriv) (x := 1) (y := 0) (by simpa using hr1)
    (Metric.mem_ball_self (by linarith))
  have h0 : S 0 = 0 := by simp [hS]
  have h1 : S 1 = ∑' n : ℕ, ((-1) ^ (n + 1) / n : 𝕜) • u ^ n := by simp [hS, tsum_log_eq hu]
  simp only [h0, one_smul, zero_smul, neg_zero, exp_zero, add_zero, mul_one] at hconst
  rw [← h1]
  calc exp (S 1) = exp (S 1) * (exp (-S 1) * (1 + u)) := by rw [hconst, mul_one]
    _ = 1 + u := by
      rw [← mul_assoc, ← exp_add_of_commute (Commute.refl _).neg_right]; simp

private theorem hasDerivAt_phi (W : A) (t : 𝕜) :
    HasDerivAt (fun s : 𝕜 => ∑' k : ℕ, (s ^ (k + 1) * ((k + 1)! : 𝕜)⁻¹) • W ^ k)
      (exp (t • W)) t := by
  set r : ℝ := ‖t‖ + 1
  have hs := norm_expSeries_summable' (𝕂 := 𝕜) ((r : 𝕜) • W)
  have key := hasDerivAt_tsum_of_isPreconnected (𝕜 := 𝕜)
    (g := fun (k : ℕ) s => (s ^ (k + 1) * ((k + 1)! : 𝕜)⁻¹) • W ^ k)
    (g' := fun (k : ℕ) s => (k ! : 𝕜)⁻¹ • (s • W) ^ k) (y₀ := 0) (y := t) hs
    (Metric.isOpen_ball (x := 0) (ε := r))
    (convex_ball (0 : 𝕜) r).isPreconnected ?_ ?_ (Metric.mem_ball_self (by positivity)) ?_
    (by simp [r])
  · rwa [exp_eq_tsum 𝕜]
  · intro k s _
    convert ((hasDerivAt_pow (k + 1) s).mul_const ((k + 1)! : 𝕜)⁻¹).smul_const (W ^ k) using 1
    have h1 : ((k : 𝕜) + 1) ≠ 0 := by exact_mod_cast Nat.succ_ne_zero k
    have h2 : (k ! : 𝕜) ≠ 0 := by exact_mod_cast k.factorial_ne_zero
    rw [smul_pow, smul_smul, Nat.factorial_succ]
    congr 1
    push_cast
    field_simp
  · intro k s hs
    simp only [smul_pow, norm_smul, norm_pow, RCLike.norm_ofReal]
    gcongr
    exact (mem_ball_zero_iff.1 hs).le.trans (le_abs_self _)
  · simp [summable_zero]

private theorem summable_phi (W : A) (t : 𝕜) :
    Summable fun k : ℕ => (t ^ (k + 1) * ((k + 1)! : 𝕜)⁻¹) • W ^ k := by
  refine .of_norm_bounded ((norm_expSeries_summable' (𝕂 := 𝕜) (t • W)).mul_left ‖t‖) fun k => ?_
  simp only [smul_pow, norm_smul, norm_pow, norm_mul, norm_inv, RCLike.norm_natCast]
  have : ((k + 1)! : ℝ)⁻¹ ≤ (k ! : ℝ)⁻¹ := by
    gcongr
    exact Nat.le_succ k
  calc ‖t‖ ^ (k + 1) * ((k + 1)! : ℝ)⁻¹ * ‖W ^ k‖ ≤ ‖t‖ ^ (k + 1) * (k ! : ℝ)⁻¹ * ‖W ^ k‖ := by
        gcongr
    _ = _ := by ring

private theorem mul_phi (W : A) (t : 𝕜) :
    W * ∑' k : ℕ, (t ^ (k + 1) * ((k + 1)! : 𝕜)⁻¹) • W ^ k = exp (t • W) - 1 := by
  rw [← (summable_phi W t).tsum_mul_left, exp_eq_tsum 𝕜]
  beta_reduce
  rw [(expSeries_summable' (𝕂 := 𝕜) (t • W)).tsum_eq_zero_add]
  simp only [Nat.factorial_zero, Nat.cast_one, inv_one, pow_zero, one_smul, add_sub_cancel_left]
  refine tsum_congr fun k => ?_
  rw [mul_smul_comm, ← pow_succ', smul_pow, smul_smul, mul_comm]

theorem log_quotient_mul_exp_quotient {W : A} (hW : ‖W‖ < Real.log 2) :
    (∑' n : ℕ, ((-1) ^ n / (n + 1) : 𝕜) • (exp W - 1) ^ n) *
      (∑' k : ℕ, (((k + 1)! : 𝕜)⁻¹) • W ^ k) = 1 := by
  obtain ⟨r, hr1, hr⟩ := exists_radius hW
  set G : 𝕜 → A := fun s => ∑' k : ℕ, (s ^ (k + 1) * ((k + 1)! : 𝕜)⁻¹) • W ^ k with hG
  have hWG : ∀ t, W * G t = exp (t • W) - 1 := mul_phi W
  have hcW : ∀ t, Commute W (G t) := fun t =>
    Commute.tsum_right _ fun k => ((Commute.refl W).pow_right k).smul_right _
  have hq : Real.exp (r * ‖W‖) - 1 < 1 := by
    have := Real.exp_lt_exp.2 hr
    rw [Real.exp_log two_pos] at this
    linarith
  have hb : ∀ t ∈ Metric.ball (0 : 𝕜) r, ‖exp (t • W) - 1‖ ≤ Real.exp (r * ‖W‖) - 1 :=
    fun t ht => by
      have := norm_exp_mul_exp_sub_one_le 𝕜 (t • W) 0
      rw [exp_zero, mul_one, norm_zero, add_zero, norm_smul] at this
      refine this.trans ?_
      gcongr
      exact (mem_ball_zero_iff.1 ht).le
  set S : 𝕜 → A := fun s => ∑' n : ℕ, ((-1) ^ n / (n + 1) : 𝕜) • (W ^ n * G s ^ (n + 1)) with hS
  have hd : ∀ t ∈ Metric.ball (0 : 𝕜) r, HasDerivAt (fun s : 𝕜 => S s - s • (1 : A)) 0 t :=
    fun t ht => by
      have h1 := hasDerivAt_log_series (W := W) (G := G) (G' := fun s : 𝕜 => exp (s • W))
        (C := Real.exp (r * ‖W‖) - 1 + ‖(1 : A)‖) (by linarith) hq (by simp [hG])
        (fun t _ => hasDerivAt_phi W t) (fun t => ((hcW t).symm.smul_right t).exp_right) hcW
        (fun t ht => by rw [hWG]; exact hb t ht)
        (fun t ht => (norm_le_norm_sub_add _ 1).trans (by gcongr; exact hb t ht)) ht
      have h3 := geom_series_mul_neg (-(W * G t))
        (by rw [norm_neg, hWG]; exact (hb t ht).trans_lt hq)
      have h4 : 1 - -(W * G t) = exp (t • W) := by rw [hWG]; abel
      rw [h4] at h3
      rw [h3] at h1
      exact HasDerivAt.congr_deriv (h1.sub ((hasDerivAt_id t).smul_const (1 : A))) (by simp)
  have h1r : (1 : 𝕜) ∈ Metric.ball (0 : 𝕜) r := by simpa using hr1
  have hconst := Metric.isOpen_ball.is_const_of_deriv_eq_zero
    (convex_ball (0 : 𝕜) r).isPreconnected
    (fun t ht => (hd t ht).differentiableAt.differentiableWithinAt)
    (fun t ht => (hd t ht).deriv) (x := 1) (y := 0) h1r (Metric.mem_ball_self (by linarith))
  have h0 : S 0 = 0 := by simp [hS, hG]
  simp only [h0, one_smul, zero_smul, sub_zero, sub_eq_zero] at hconst
  have hG1 : ∑' k : ℕ, (((k + 1)! : 𝕜)⁻¹) • W ^ k = G 1 := by simp [hG]
  have hE : exp W - 1 = W * G 1 := by rw [hWG, one_smul]
  have hlt : ‖exp W - 1‖ < 1 := by simpa using (hb 1 h1r).trans_lt hq
  have hsum : Summable fun n : ℕ => ((-1) ^ n / (n + 1) : 𝕜) • (exp W - 1) ^ n := by
    refine .of_norm_bounded (summable_norm_geometric_of_norm_lt_one hlt) fun n => ?_
    rw [norm_smul]
    refine mul_le_of_le_one_left (norm_nonneg _) ?_
    have : ((n : 𝕜) + 1) = ((n + 1 : ℕ) : 𝕜) := by simp
    simp only [this, norm_div, norm_pow, norm_neg, norm_one, one_pow, RCLike.norm_natCast]
    rw [div_le_one (by positivity)]
    simp
  rw [hG1, ← hsum.tsum_mul_right]
  refine Eq.trans (tsum_congr fun n => ?_) hconst
  rw [hE, (hcW 1).mul_pow, smul_mul_assoc, mul_assoc, ← pow_succ]

end Science.CampbellHausdorff
