/-
CIRISHolon.ClosedGroupLead: the kept group's colour part off the axes, at leading order.

`ClosedGroupBeat.colour_part_is_branch_mean`: with three kept partners the colour part after one
beat is the weighted mean of the bare beat's colour return over the eight sign flips of the mode.
This file writes the bare beat's fifteen turns to second order in the mode, with a bound on the rest,
and takes the mean.

PROVED.

  The bare beat as one turn of a unit quaternion.
  * `pure`, `conj_rot`       The hop about `e_a` by `θ` is conjugation by the unit quaternion
                             `cos (θ/2) + sin (θ/2) e_a` (`OrderBlind.rot`).
  * `qB`, `bareBeat_quat`, `qB_normSq`  The bare beat is conjugation by the product `Q` of its fifteen
                             unit quaternions, and `Q` has length one.
  * `colour_of_quat`         Its colour return is `1 - 2 |Q⃗|² + (2/3)(Q_1 + Q_2 + Q_3)²`.

  Second order, with a bound on the rest.
  * `PL`, `qB_eq_PL`, `norm_PL_sub_one`, `norm_PL_second`  A product of `1 + u_t` is
                             `1 + Σ u_t` plus a rest no longer than `prod (1 + |u_t|) - 1 - Σ |u_t|`.
  * `sum_le_sum'`, `prod_le_exp`, `rest_le_sq`  For `Σ |u_t| ≤ 1` the rest is at most `(Σ |u_t|)²`.
  * `norm_rot_sub_one`, `sum_half_angles`, `sum_norm_le`  Each `|u_t| ≤ |h_t|`, and the beat's
                             half-angles add to `3 s`, `s = |k_1| + |k_2| + |k_3|`.
  * `abs_im_le_norm`, `sin_near`, `sum_u_im`, `Q_im_near`  So each component of `Q⃗` is `3 k_a` within
                             `11 s²`, for `s ≤ 1/3`.
  * `quad_bound`, `bare_leading`  **The bare beat's colour return** is
                             `1 - 18 |k|² + 6 (k_1 + k_2 + k_3)²` within `750 s³`.

  The branch mean.
  * `weight_nonneg`, `mean_lead`, `kept_leading`  **For partners with `|w_a| ≤ 1`, the kept group's
                             colour part after one beat is
                             `1 - 12 |k|² + 12 (w_0 w_1 k_0 k_1 + w_0 w_2 k_0 k_2 + w_1 w_2 k_1 k_2)`
                             within `750 s³`, at every direction of `k` with `s ≤ 1/3`.**
  * `kept_leading_across`    For partners across their lines (`w = 0`): `1 - 12 |k|²` within `750 s³`.
  * `G_near`, `kept_leading_across_G`  And `G = 4 |k|²` within `(25/24) s⁴`, so for partners across
                             their lines the colour part is `1 - 3 G` within `752 s³`: the leading rate
                             `x = 3` at every direction, as `ClosedGroupBeat.kept_axis_leading` has it
                             on the axes.
-/
import Mathlib.Analysis.Quaternion
import CIRISHolon.ClosedGroupBeat

namespace CIRISHolon.ClosedGroupLead

open CIRISHolon CIRISHolon.Read CIRISHolon.Contact CIRISHolon.ClosedGroup
  CIRISHolon.ClosedGroupTurned CIRISHolon.ClosedGroupBeat
open Quaternion

/-! ## The bare beat as one turn of a unit quaternion. -/

/-- The pure quaternion of a vector. -/
def pure (v : Vec) : ℍ[ℝ] := ⟨0, v 0, v 1, v 2⟩

/-- The hop by twice a half angle is conjugation by the unit quaternion at the half angle. -/
theorem conj_rot_half (a : Fin 3) (h : ℝ) (v : Vec) :
    OrderBlind.rot a h * pure v * star (OrderBlind.rot a h) = pure (turnAbout a (2 * h) v) := by
  have hsc := Real.sin_sq_add_cos_sq h
  have hs0 := Real.sin_two_mul h
  have hc : Real.cos (2 * h) = Real.cos h ^ 2 - Real.sin h ^ 2 := by
    rw [Real.cos_two_mul]; linear_combination hsc
  ext <;> fin_cases a <;>
    simp [OrderBlind.rot, pure, turnAbout, unit, cr, Quaternion.re_mul, Quaternion.imI_mul,
      Quaternion.imJ_mul, Quaternion.imK_mul, hc, hs0] <;>
    first
    | ring1
    | linear_combination (v 0) * hsc
    | linear_combination (v 1) * hsc
    | linear_combination (v 2) * hsc

/-- **The hop is conjugation by a unit quaternion at the half angle.** -/
theorem conj_rot (a : Fin 3) (θ : ℝ) (v : Vec) :
    OrderBlind.rot a (θ / 2) * pure v * star (OrderBlind.rot a (θ / 2)) = pure (turnAbout a θ v) := by
  rw [conj_rot_half, show 2 * (θ / 2) = θ by ring]

/-- The bare beat's quaternion: later hops on the left. -/
noncomputable def qB (k : Fin 3 → ℝ) : List (Fin 3 × ℕ) → ℍ[ℝ]
  | [] => 1
  | t :: l => qB k l * OrderBlind.rot t.1 ((t.2 : ℝ) * k t.1 / 2)

/-- **The bare beat is conjugation by its quaternion.** -/
theorem bareBeat_quat (k : Fin 3 → ℝ) (l : List (Fin 3 × ℕ)) (v : Vec) :
    pure (bareBeat k l v) = qB k l * pure v * star (qB k l) := by
  induction l generalizing v with
  | nil => simp [bareBeat, qB]
  | cons t l ih =>
    simp only [bareBeat, qB]
    rw [ih, ← conj_rot, star_mul]
    simp only [mul_assoc]

theorem qB_normSq (k : Fin 3 → ℝ) (l : List (Fin 3 × ℕ)) : normSq (qB k l) = 1 := by
  induction l with
  | nil => simp [qB]
  | cons t l ih => rw [qB, map_mul, ih, OrderBlind.rot_normSq, one_mul]

/-- **The colour return of a unit quaternion's turn.** -/
theorem colour_of_quat (k : Fin 3 → ℝ) (l : List (Fin 3 × ℕ)) :
    dot colour (bareBeat k l colour)
      = 1 - 2 * ((qB k l).imI ^ 2 + (qB k l).imJ ^ 2 + (qB k l).imK ^ 2)
        + (2 / 3) * ((qB k l).imI + (qB k l).imJ + (qB k l).imK) ^ 2 := by
  have hp := bareBeat_quat k l colour
  have h0 : bareBeat k l colour 0 = (qB k l * pure colour * star (qB k l)).imI := by
    have := congrArg QuaternionAlgebra.imI hp; simpa [pure] using this
  have h1 : bareBeat k l colour 1 = (qB k l * pure colour * star (qB k l)).imJ := by
    have := congrArg QuaternionAlgebra.imJ hp; simpa [pure] using this
  have h2 : bareBeat k l colour 2 = (qB k l * pure colour * star (qB k l)).imK := by
    have := congrArg QuaternionAlgebra.imK hp; simpa [pure] using this
  have hQ := qB_normSq k l
  rw [normSq_def'] at hQ
  have hs := colour_sq 0
  have e1 : colour 1 = colour 0 := rfl
  have e2 : colour 2 = colour 0 := rfl
  set Q := qB k l
  simp only [dot, h0, h1, h2, pure, e1, e2, Quaternion.imI_mul, Quaternion.imJ_mul,
    Quaternion.imK_mul, Quaternion.re_mul, Quaternion.re_star, Quaternion.imI_star,
    Quaternion.imJ_star, Quaternion.imK_star]
  linear_combination
    (3 * (Q.re ^ 2 - (Q.imI ^ 2 + Q.imJ ^ 2 + Q.imK ^ 2)) + 2 * (Q.imI + Q.imJ + Q.imK) ^ 2) * hs
      + hQ

/-! ## Second order, with a bound on the rest. -/

/-- A product of `1 + u`, later factors on the right of the earlier product. -/
noncomputable def PL : List ℍ[ℝ] → ℍ[ℝ]
  | [] => 1
  | u :: L => PL L * (1 + u)

theorem qB_eq_PL (k : Fin 3 → ℝ) (l : List (Fin 3 × ℕ)) :
    qB k l = PL (l.map (fun t => OrderBlind.rot t.1 ((t.2 : ℝ) * k t.1 / 2) - 1)) := by
  induction l with
  | nil => rfl
  | cons t l ih => simp only [qB, List.map_cons, PL, ih, add_sub_cancel]

theorem norm_PL_sub_one (L : List ℍ[ℝ]) :
    ‖PL L - 1‖ ≤ (L.map (fun u => 1 + ‖u‖)).prod - 1 := by
  induction L with
  | nil => simp [PL]
  | cons u L ih =>
    simp only [PL, List.map_cons, List.prod_cons]
    have e : PL L * (1 + u) - 1 = (PL L - 1) * (1 + u) + u := by noncomm_ring
    rw [e]
    have h1 : ‖1 + u‖ ≤ 1 + ‖u‖ := by
      calc ‖1 + u‖ ≤ ‖(1 : ℍ[ℝ])‖ + ‖u‖ := norm_add_le _ _
        _ = 1 + ‖u‖ := by rw [norm_one]
    have hu := norm_nonneg u
    have hP := norm_nonneg (PL L - 1)
    calc ‖(PL L - 1) * (1 + u) + u‖ ≤ ‖PL L - 1‖ * ‖1 + u‖ + ‖u‖ := by
          calc _ ≤ ‖(PL L - 1) * (1 + u)‖ + ‖u‖ := norm_add_le _ _
            _ = _ := by rw [norm_mul]
      _ ≤ ((L.map (fun u => 1 + ‖u‖)).prod - 1) * (1 + ‖u‖) + ‖u‖ := by
          have := mul_le_mul ih h1 (norm_nonneg _) (by linarith)
          linarith
      _ = (1 + ‖u‖) * (L.map (fun u => 1 + ‖u‖)).prod - 1 := by ring

theorem norm_PL_second (L : List ℍ[ℝ]) :
    ‖PL L - 1 - L.sum‖ ≤ (L.map (fun u => 1 + ‖u‖)).prod - 1 - (L.map (fun u => ‖u‖)).sum := by
  induction L with
  | nil => simp [PL]
  | cons u L ih =>
    simp only [PL, List.map_cons, List.prod_cons, List.sum_cons]
    have e : PL L * (1 + u) - 1 - (u + L.sum) = (PL L - 1 - L.sum) + (PL L - 1) * u := by
      noncomm_ring
    rw [e]
    have h1 := norm_PL_sub_one L
    calc ‖(PL L - 1 - L.sum) + (PL L - 1) * u‖ ≤ ‖PL L - 1 - L.sum‖ + ‖PL L - 1‖ * ‖u‖ := by
          calc _ ≤ ‖PL L - 1 - L.sum‖ + ‖(PL L - 1) * u‖ := norm_add_le _ _
            _ = _ := by rw [norm_mul]
      _ ≤ ((L.map (fun u => 1 + ‖u‖)).prod - 1 - (L.map (fun u => ‖u‖)).sum)
            + ((L.map (fun u => 1 + ‖u‖)).prod - 1) * ‖u‖ := by
          have := mul_le_mul_of_nonneg_right h1 (norm_nonneg u)
          linarith
      _ = (1 + ‖u‖) * (L.map (fun u => 1 + ‖u‖)).prod - 1 - (‖u‖ + (L.map (fun u => ‖u‖)).sum) := by
          ring

theorem sum_le_sum' {α : Type*} (l : List α) (f g : α → ℝ) (h : ∀ x, f x ≤ g x) :
    (l.map f).sum ≤ (l.map g).sum := by
  induction l with
  | nil => simp
  | cons x l ih => simp only [List.map_cons, List.sum_cons]; linarith [h x]

theorem prod_le_exp (L : List ℍ[ℝ]) :
    0 ≤ (L.map (fun u => 1 + ‖u‖)).prod ∧
      (L.map (fun u => 1 + ‖u‖)).prod ≤ Real.exp ((L.map (fun u => ‖u‖)).sum) := by
  induction L with
  | nil => simp
  | cons u L ih =>
    simp only [List.map_cons, List.prod_cons, List.sum_cons, Real.exp_add]
    have hu := norm_nonneg u
    have he := Real.add_one_le_exp ‖u‖
    refine ⟨by nlinarith [ih.1], ?_⟩
    calc (1 + ‖u‖) * (L.map (fun u => 1 + ‖u‖)).prod
        ≤ Real.exp ‖u‖ * Real.exp ((L.map (fun u => ‖u‖)).sum) :=
          mul_le_mul (by linarith) ih.2 ih.1 (Real.exp_pos _).le

/-- **For `Σ |u_t| ≤ 1` the rest is at most `(Σ |u_t|)²`.** -/
theorem rest_le_sq (L : List ℍ[ℝ]) (h : (L.map (fun u => ‖u‖)).sum ≤ 1) :
    ‖PL L - 1 - L.sum‖ ≤ (L.map (fun u => ‖u‖)).sum ^ 2 := by
  have h1 := norm_PL_second L
  have h2 := (prod_le_exp L).2
  set σ := (L.map (fun u => ‖u‖)).sum
  have hσ : 0 ≤ σ := by
    simp only [σ]
    have := sum_le_sum' L (fun _ => (0 : ℝ)) (fun u => ‖u‖) (fun u => norm_nonneg u)
    simpa using this
  have h3 := Real.abs_exp_sub_one_sub_id_le (x := σ) (by rw [abs_of_nonneg hσ]; exact h)
  have h4 := (abs_le.mp h3).2
  linarith

/-- Each factor's step: `|rot a h - 1| ≤ |h|`. -/
theorem norm_rot_sub_one (a : Fin 3) (h : ℝ) : ‖OrderBlind.rot a h - 1‖ ≤ |h| := by
  have hn : normSq (OrderBlind.rot a h - 1) = (Real.cos h - 1) ^ 2 + Real.sin h ^ 2 := by
    fin_cases a <;> simp [OrderBlind.rot, normSq_def']
  have hsc := Real.sin_sq_add_cos_sq h
  have hb := Real.one_sub_sq_div_two_le_cos (x := h)
  have hle : ‖OrderBlind.rot a h - 1‖ * ‖OrderBlind.rot a h - 1‖ ≤ |h| * |h| := by
    rw [← normSq_eq_norm_mul_self, hn, ← sq, sq_abs]
    nlinarith
  have h0 := norm_nonneg (OrderBlind.rot a h - 1)
  have h1 := abs_nonneg h
  nlinarith

/-- The beat's half-angles add to `3 s`. -/
theorem sum_half_angles (k : Fin 3 → ℝ) :
    (OrderBlind.subs.map (fun t => |(t.2 : ℝ) * k t.1 / 2|)).sum = 3 * (|k 0| + |k 1| + |k 2|) := by
  simp [OrderBlind.subs, abs_mul, abs_div]
  ring

theorem sum_norm_le (k : Fin 3 → ℝ) :
    ((OrderBlind.subs.map (fun t => OrderBlind.rot t.1 ((t.2 : ℝ) * k t.1 / 2) - 1)).map
        (fun u => ‖u‖)).sum ≤ 3 * (|k 0| + |k 1| + |k 2|) := by
  rw [List.map_map, ← sum_half_angles]
  exact sum_le_sum' _ _ _ (fun t => norm_rot_sub_one _ _)

theorem abs_im_le_norm (x : ℍ[ℝ]) :
    |x.imI| ≤ ‖x‖ ∧ |x.imJ| ≤ ‖x‖ ∧ |x.imK| ≤ ‖x‖ := by
  have h := normSq_eq_norm_mul_self x
  rw [normSq_def'] at h
  have hn := norm_nonneg x
  refine ⟨?_, ?_, ?_⟩ <;> rw [abs_le] <;> constructor <;>
    nlinarith [sq_nonneg x.re, sq_nonneg x.imI, sq_nonneg x.imJ, sq_nonneg x.imK]

/-- `|sin x - x| ≤ x²` for `|x| ≤ 1`. -/
theorem sin_near (x : ℝ) (hx : |x| ≤ 1) : |Real.sin x - x| ≤ x ^ 2 := by
  have h := Real.sin_bound hx
  have ha := abs_nonneg x
  have h3 : |x| ^ 3 ≤ |x| ^ 2 := by
    have := pow_le_pow_left₀ ha hx 1
    nlinarith [sq_nonneg |x|]
  have h4 : |x| ^ 4 ≤ |x| ^ 2 := by nlinarith [sq_nonneg |x|]
  have h5 : |x| ^ 5 ≤ |x| ^ 4 := pow_le_pow_of_le_one ha hx (by norm_num)
  have h40 : 0 ≤ |x| ^ 4 := pow_nonneg ha 4
  have e3 : |x ^ 3| = |x| ^ 3 := abs_pow x 3
  have e2 : |x| ^ 2 = x ^ 2 := sq_abs x
  calc |Real.sin x - x| = |(Real.sin x - (x - x ^ 3 / 6)) - x ^ 3 / 6| := by ring_nf
    _ ≤ |Real.sin x - (x - x ^ 3 / 6)| + |x ^ 3 / 6| := abs_sub _ _
    _ ≤ |x| ^ 4 * (5 / 96) + |x| ^ 3 / 6 := by
        rw [abs_div, e3, abs_of_pos (by norm_num : (0 : ℝ) < 6)]; linarith
    _ ≤ x ^ 2 := by nlinarith

/-- The first-order part of the beat's quaternion, axis by axis. -/
theorem sum_u_im (k : Fin 3 → ℝ) :
    (OrderBlind.subs.map (fun t => OrderBlind.rot t.1 ((t.2 : ℝ) * k t.1 / 2) - 1)).sum.imI
        = 4 * Real.sin (k 0 / 2) + Real.sin (k 0) ∧
    (OrderBlind.subs.map (fun t => OrderBlind.rot t.1 ((t.2 : ℝ) * k t.1 / 2) - 1)).sum.imJ
        = 4 * Real.sin (k 1 / 2) + Real.sin (k 1) ∧
    (OrderBlind.subs.map (fun t => OrderBlind.rot t.1 ((t.2 : ℝ) * k t.1 / 2) - 1)).sum.imK
        = 4 * Real.sin (k 2 / 2) + Real.sin (k 2) := by
  refine ⟨?_, ?_, ?_⟩ <;> simp [OrderBlind.subs, OrderBlind.rot] <;> ring_nf

/-- **Each component of `Q⃗` is `3 k_a` within `11 s²`,** for `s ≤ 1/3`. -/
theorem Q_im_near (k : Fin 3 → ℝ) (hs : |k 0| + |k 1| + |k 2| ≤ 1 / 3) :
    let Q := qB k OrderBlind.subs
    let s := |k 0| + |k 1| + |k 2|
    |Q.imI - 3 * k 0| ≤ 11 * s ^ 2 ∧ |Q.imJ - 3 * k 1| ≤ 11 * s ^ 2 ∧
      |Q.imK - 3 * k 2| ≤ 11 * s ^ 2 := by
  intro Q s
  have hsdef : s = |k 0| + |k 1| + |k 2| := rfl
  clear_value s
  set L := OrderBlind.subs.map (fun t => OrderBlind.rot t.1 ((t.2 : ℝ) * k t.1 / 2) - 1)
  have hQ : Q = PL L := qB_eq_PL k _
  have hσ := sum_norm_le k
  have hσ1 : (L.map (fun u => ‖u‖)).sum ≤ 1 := by linarith
  have hR := rest_le_sq L hσ1
  have hσ0 : 0 ≤ (L.map (fun u => ‖u‖)).sum := by
    have := sum_le_sum' L (fun _ => (0 : ℝ)) (fun u => ‖u‖) (fun u => norm_nonneg u)
    simpa using this
  have hs0 : 0 ≤ s := by rw [hsdef]; positivity
  have hR9 : ‖PL L - 1 - L.sum‖ ≤ 9 * s ^ 2 := by
    have : (L.map (fun u => ‖u‖)).sum ^ 2 ≤ (3 * s) ^ 2 := by
      apply pow_le_pow_left₀ hσ0 (by rw [hsdef]; exact hσ)
    nlinarith
  obtain ⟨hI, hJ, hK⟩ := abs_im_le_norm (PL L - 1 - L.sum)
  obtain ⟨uI, uJ, uK⟩ := sum_u_im k
  have n0 := abs_nonneg (k 0)
  have n1 := abs_nonneg (k 1)
  have n2 := abs_nonneg (k 2)
  have hk0 : |k 0| ≤ s := by rw [hsdef]; linarith
  have hk1 : |k 1| ≤ s := by rw [hsdef]; linarith
  have hk2 : |k 2| ≤ s := by rw [hsdef]; linarith
  have hs3 : s ≤ 1 / 3 := by rw [hsdef]; exact hs
  have axisx : ∀ x : ℝ, |x| ≤ s →
      |(4 * Real.sin (x / 2) + Real.sin x) - 3 * x| ≤ 2 * s ^ 2 := by
    intro x ha
    have h1 := sin_near (x / 2) (by rw [abs_div]; norm_num; linarith)
    have h2 := sin_near x (by linarith)
    have hsq : x ^ 2 ≤ s ^ 2 := by
      rw [← sq_abs]; exact pow_le_pow_left₀ (abs_nonneg _) ha 2
    calc |(4 * Real.sin (x / 2) + Real.sin x) - 3 * x|
        = |4 * (Real.sin (x / 2) - x / 2) + (Real.sin x - x)| := by ring_nf
      _ ≤ 4 * |Real.sin (x / 2) - x / 2| + |Real.sin x - x| := by
          calc _ ≤ |4 * (Real.sin (x / 2) - x / 2)| + |Real.sin x - x| := abs_add_le _ _
            _ = _ := by rw [abs_mul]; norm_num
      _ ≤ 4 * (x / 2) ^ 2 + x ^ 2 := by linarith
      _ ≤ 2 * s ^ 2 := by nlinarith
  have decomp : ∀ x : ℍ[ℝ], x = 1 + L.sum + (x - 1 - L.sum) := fun x => by abel
  have cI : Q.imI = L.sum.imI + (PL L - 1 - L.sum).imI := by
    rw [hQ]; conv_lhs => rw [decomp (PL L)]
    simp
  have cJ : Q.imJ = L.sum.imJ + (PL L - 1 - L.sum).imJ := by
    rw [hQ]; conv_lhs => rw [decomp (PL L)]
    simp
  have cK : Q.imK = L.sum.imK + (PL L - 1 - L.sum).imK := by
    rw [hQ]; conv_lhs => rw [decomp (PL L)]
    simp
  have a0 := axisx (k 0) hk0
  have a1 := axisx (k 1) hk1
  have a2 := axisx (k 2) hk2
  refine ⟨?_, ?_, ?_⟩
  · rw [cI, uI]
    calc |4 * Real.sin (k 0 / 2) + Real.sin (k 0) + (PL L - 1 - L.sum).imI - 3 * k 0|
        ≤ |(4 * Real.sin (k 0 / 2) + Real.sin (k 0)) - 3 * k 0| + |(PL L - 1 - L.sum).imI| := by
          calc _ = |((4 * Real.sin (k 0 / 2) + Real.sin (k 0)) - 3 * k 0) + (PL L - 1 - L.sum).imI| := by
                ring_nf
            _ ≤ _ := abs_add_le _ _
      _ ≤ 11 * s ^ 2 := by linarith
  · rw [cJ, uJ]
    calc |4 * Real.sin (k 1 / 2) + Real.sin (k 1) + (PL L - 1 - L.sum).imJ - 3 * k 1|
        ≤ |(4 * Real.sin (k 1 / 2) + Real.sin (k 1)) - 3 * k 1| + |(PL L - 1 - L.sum).imJ| := by
          calc _ = |((4 * Real.sin (k 1 / 2) + Real.sin (k 1)) - 3 * k 1) + (PL L - 1 - L.sum).imJ| := by
                ring_nf
            _ ≤ _ := abs_add_le _ _
      _ ≤ 11 * s ^ 2 := by linarith
  · rw [cK, uK]
    calc |4 * Real.sin (k 2 / 2) + Real.sin (k 2) + (PL L - 1 - L.sum).imK - 3 * k 2|
        ≤ |(4 * Real.sin (k 2 / 2) + Real.sin (k 2)) - 3 * k 2| + |(PL L - 1 - L.sum).imK| := by
          calc _ = |((4 * Real.sin (k 2 / 2) + Real.sin (k 2)) - 3 * k 2) + (PL L - 1 - L.sum).imK| := by
                ring_nf
            _ ≤ _ := abs_add_le _ _
      _ ≤ 11 * s ^ 2 := by linarith

/-- The bound on the four terms. -/
theorem quad_core (A B C D s E : ℝ) (hA : |A| ≤ s * E) (hB : |B| ≤ 3 * E ^ 2) (hC : |C| ≤ s)
    (hD : |D| ≤ 3 * E) :
    |-12 * A - 2 * B + 4 * (C * D) + (2 / 3) * D ^ 2| ≤ 24 * s * E + 12 * E ^ 2 := by
  have hCD : |C * D| ≤ s * (3 * E) := by
    rw [abs_mul]; exact mul_le_mul hC hD (abs_nonneg _) (le_trans (abs_nonneg _) hC)
  have hD2 : D ^ 2 ≤ (3 * E) ^ 2 := by
    rw [← sq_abs]; exact pow_le_pow_left₀ (abs_nonneg _) hD 2
  have hD0 : 0 ≤ D ^ 2 := sq_nonneg D
  have a1 := abs_le.mp hA
  have a2 := abs_le.mp hB
  have a3 := abs_le.mp hCD
  rw [abs_le]
  constructor <;> nlinarith [a1.1, a1.2, a2.1, a2.2, a3.1, a3.2, hD2, hD0]

theorem abs_add3 (x y z : ℝ) : |x + y + z| ≤ |x| + |y| + |z| := by
  have := abs_add_le x y
  have := abs_add_le (x + y) z
  linarith

/-- The algebra of the leading term. -/
theorem quad_bound (k0 k1 k2 e0 e1 e2 s E : ℝ) (hs : |k0| + |k1| + |k2| ≤ s)
    (h0 : |e0| ≤ E) (h1 : |e1| ≤ E) (h2 : |e2| ≤ E) :
    |(1 - 2 * ((3 * k0 + e0) ^ 2 + (3 * k1 + e1) ^ 2 + (3 * k2 + e2) ^ 2)
        + (2 / 3) * ((3 * k0 + e0) + (3 * k1 + e1) + (3 * k2 + e2)) ^ 2)
      - (1 - 18 * (k0 ^ 2 + k1 ^ 2 + k2 ^ 2) + 6 * (k0 + k1 + k2) ^ 2)|
      ≤ 24 * s * E + 12 * E ^ 2 := by
  have e : (1 - 2 * ((3 * k0 + e0) ^ 2 + (3 * k1 + e1) ^ 2 + (3 * k2 + e2) ^ 2)
        + (2 / 3) * ((3 * k0 + e0) + (3 * k1 + e1) + (3 * k2 + e2)) ^ 2)
      - (1 - 18 * (k0 ^ 2 + k1 ^ 2 + k2 ^ 2) + 6 * (k0 + k1 + k2) ^ 2)
      = -12 * (k0 * e0 + k1 * e1 + k2 * e2) - 2 * (e0 ^ 2 + e1 ^ 2 + e2 ^ 2)
        + 4 * ((k0 + k1 + k2) * (e0 + e1 + e2)) + (2 / 3) * (e0 + e1 + e2) ^ 2 := by ring
  rw [e]
  have hE : 0 ≤ E := le_trans (abs_nonneg _) h0
  apply quad_core
  · calc |k0 * e0 + k1 * e1 + k2 * e2| ≤ |k0 * e0| + |k1 * e1| + |k2 * e2| := abs_add3 _ _ _
      _ = |k0| * |e0| + |k1| * |e1| + |k2| * |e2| := by rw [abs_mul, abs_mul, abs_mul]
      _ ≤ |k0| * E + |k1| * E + |k2| * E := by
          have := mul_le_mul_of_nonneg_left h0 (abs_nonneg k0)
          have := mul_le_mul_of_nonneg_left h1 (abs_nonneg k1)
          have := mul_le_mul_of_nonneg_left h2 (abs_nonneg k2)
          linarith
      _ = (|k0| + |k1| + |k2|) * E := by ring
      _ ≤ s * E := mul_le_mul_of_nonneg_right hs hE
  · have q0 : e0 ^ 2 ≤ E ^ 2 := by rw [← sq_abs]; exact pow_le_pow_left₀ (abs_nonneg _) h0 2
    have q1 : e1 ^ 2 ≤ E ^ 2 := by rw [← sq_abs]; exact pow_le_pow_left₀ (abs_nonneg _) h1 2
    have q2 : e2 ^ 2 ≤ E ^ 2 := by rw [← sq_abs]; exact pow_le_pow_left₀ (abs_nonneg _) h2 2
    rw [abs_of_nonneg (by positivity)]
    linarith
  · exact le_trans (abs_add3 _ _ _) hs
  · calc |e0 + e1 + e2| ≤ |e0| + |e1| + |e2| := abs_add3 _ _ _
      _ ≤ 3 * E := by linarith

/-- **The bare beat's colour return to second order:** `1 - 18 |k|² + 6 (Σ k)²` within `750 s³`. -/
theorem bare_leading (k : Fin 3 → ℝ) (hs : |k 0| + |k 1| + |k 2| ≤ 1 / 3) :
    |dot colour (bareBeat k OrderBlind.subs colour)
        - (1 - 18 * (k 0 ^ 2 + k 1 ^ 2 + k 2 ^ 2) + 6 * (k 0 + k 1 + k 2) ^ 2)|
      ≤ 750 * (|k 0| + |k 1| + |k 2|) ^ 3 := by
  obtain ⟨hI, hJ, hK⟩ := Q_im_near k hs
  rw [colour_of_quat]
  have hq := quad_bound (k 0) (k 1) (k 2) ((qB k OrderBlind.subs).imI - 3 * k 0)
    ((qB k OrderBlind.subs).imJ - 3 * k 1) ((qB k OrderBlind.subs).imK - 3 * k 2)
    (|k 0| + |k 1| + |k 2|) (11 * (|k 0| + |k 1| + |k 2|) ^ 2) le_rfl hI hJ hK
  have e : ∀ x y : ℝ, 3 * x + (y - 3 * x) = y := fun x y => by ring
  simp only [e] at hq
  have hs0 : 0 ≤ |k 0| + |k 1| + |k 2| := by positivity
  generalize |k 0| + |k 1| + |k 2| = s at hq hs hs0 ⊢
  have h4 : s ^ 4 ≤ s ^ 3 / 3 := by
    have := mul_le_mul_of_nonneg_left hs (pow_nonneg hs0 3)
    have e4 : s ^ 3 * s = s ^ 4 := by ring
    linarith
  have e2 : 24 * s * (11 * s ^ 2) + 12 * (11 * s ^ 2) ^ 2 = 264 * s ^ 3 + 1452 * s ^ 4 := by ring
  have h3 := pow_nonneg hs0 3
  linarith

/-! ## The branch mean. -/

theorem weight_nonneg (w : Fin 3 → ℝ) (hw : ∀ a, |w a| ≤ 1) (ε : Branch) : 0 ≤ weight w ε := by
  have f : ∀ a b, 0 ≤ (1 + sg b * w a) / 2 := by
    intro a b
    have := abs_le.mp (hw a)
    cases b <;> simp [sg] <;> linarith
  unfold weight
  exact mul_nonneg (mul_nonneg (f 0 _) (f 1 _)) (f 2 _)

/-- The mean of the leading term over the branches. -/
theorem mean_lead (w k : Fin 3 → ℝ) :
    ∑ ε, weight w ε * (1 - 18 * (flipK ε k 0 ^ 2 + flipK ε k 1 ^ 2 + flipK ε k 2 ^ 2)
        + 6 * (flipK ε k 0 + flipK ε k 1 + flipK ε k 2) ^ 2)
      = 1 - 12 * (k 0 ^ 2 + k 1 ^ 2 + k 2 ^ 2)
        + 12 * (w 0 * w 1 * k 0 * k 1 + w 0 * w 2 * k 0 * k 2 + w 1 * w 2 * k 1 * k 2) := by
  simp [weight, br, sg, flipK, Fintype.sum_prod_type, Fintype.sum_bool]
  ring

/-- **The kept group's colour part off the axes, at leading order.** -/
theorem kept_leading (w : Fin 3 → ℝ) (hw : ∀ a, |w a| ≤ 1) (k : Fin 3 → ℝ)
    (hs : |k 0| + |k 1| + |k 2| ≤ 1 / 3) :
    |dot colour (thingG w (beatG k OrderBlind.subs (fun _ => colour)))
        - (1 - 12 * (k 0 ^ 2 + k 1 ^ 2 + k 2 ^ 2)
          + 12 * (w 0 * w 1 * k 0 * k 1 + w 0 * w 2 * k 0 * k 2 + w 1 * w 2 * k 1 * k 2))|
      ≤ 750 * (|k 0| + |k 1| + |k 2|) ^ 3 := by
  rw [colour_part_is_branch_mean, ← mean_lead w k, ← Finset.sum_sub_distrib]
  have habs : ∀ ε : Branch, ∀ a, |flipK ε k a| = |k a| := by
    intro ε a; simp only [flipK, sg, abs_mul]; split_ifs <;> simp
  have each : ∀ ε : Branch,
      |weight w ε * dot colour (bareBeat (flipK ε k) OrderBlind.subs colour)
        - weight w ε * (1 - 18 * (flipK ε k 0 ^ 2 + flipK ε k 1 ^ 2 + flipK ε k 2 ^ 2)
          + 6 * (flipK ε k 0 + flipK ε k 1 + flipK ε k 2) ^ 2)|
      ≤ weight w ε * (750 * (|k 0| + |k 1| + |k 2|) ^ 3) := by
    intro ε
    have hb := bare_leading (flipK ε k) (by rw [habs, habs, habs]; exact hs)
    rw [habs, habs, habs] at hb
    rw [← mul_sub, abs_mul, abs_of_nonneg (weight_nonneg w hw ε)]
    exact mul_le_mul_of_nonneg_left hb (weight_nonneg w hw ε)
  calc _ ≤ ∑ ε, |weight w ε * dot colour (bareBeat (flipK ε k) OrderBlind.subs colour)
          - weight w ε * (1 - 18 * (flipK ε k 0 ^ 2 + flipK ε k 1 ^ 2 + flipK ε k 2 ^ 2)
            + 6 * (flipK ε k 0 + flipK ε k 1 + flipK ε k 2) ^ 2)| := Finset.abs_sum_le_sum_abs _ _
    _ ≤ ∑ ε, weight w ε * (750 * (|k 0| + |k 1| + |k 2|) ^ 3) := Finset.sum_le_sum (fun ε _ => each ε)
    _ = 750 * (|k 0| + |k 1| + |k 2|) ^ 3 := by rw [← Finset.sum_mul, sum_weight, one_mul]

/-- **Partners across their lines:** `1 - 12 |k|²` within `750 s³`. -/
theorem kept_leading_across (k : Fin 3 → ℝ) (hs : |k 0| + |k 1| + |k 2| ≤ 1 / 3) :
    |dot colour (thingG (fun _ => 0) (beatG k OrderBlind.subs (fun _ => colour)))
        - (1 - 12 * (k 0 ^ 2 + k 1 ^ 2 + k 2 ^ 2))| ≤ 750 * (|k 0| + |k 1| + |k 2|) ^ 3 := by
  have h := kept_leading (fun _ => 0) (fun _ => by norm_num) k hs
  simpa using h

/-- `G = 4 |k|²` within `(25/24) s⁴`. -/
theorem G_near (k : Fin 3 → ℝ) (hs : |k 0| + |k 1| + |k 2| ≤ 1 / 3) :
    |ReadLaw.G k - 4 * (k 0 ^ 2 + k 1 ^ 2 + k 2 ^ 2)| ≤ (25 / 24) * (|k 0| + |k 1| + |k 2|) ^ 4 := by
  have n0 := abs_nonneg (k 0)
  have n1 := abs_nonneg (k 1)
  have n2 := abs_nonneg (k 2)
  have b1 : ∀ x : ℝ, |x| ≤ 1 / 3 → |(1 - Real.cos x) - x ^ 2 / 2| ≤ (5 / 96) * x ^ 4 := by
    intro x hx
    have := one_sub_cos_near x (by linarith)
    linarith
  have b2 : ∀ x : ℝ, |x| ≤ 1 / 3 → |(1 - Real.cos (2 * x)) - 2 * x ^ 2| ≤ (5 / 6) * x ^ 4 := by
    intro x hx
    have := one_sub_cos_near (2 * x) (by rw [abs_mul]; norm_num; linarith)
    have e1 : (2 * x) ^ 2 / 2 = 2 * x ^ 2 := by ring
    have e2 : (2 * x) ^ 4 * (5 / 96) = (5 / 6) * x ^ 4 := by ring
    rw [e1, e2] at this
    exact this
  have e : ReadLaw.G k - 4 * (k 0 ^ 2 + k 1 ^ 2 + k 2 ^ 2)
      = (4 * ((1 - Real.cos (k 0)) - k 0 ^ 2 / 2) + ((1 - Real.cos (2 * k 0)) - 2 * k 0 ^ 2))
        + (4 * ((1 - Real.cos (k 1)) - k 1 ^ 2 / 2) + ((1 - Real.cos (2 * k 1)) - 2 * k 1 ^ 2))
        + (4 * ((1 - Real.cos (k 2)) - k 2 ^ 2 / 2) + ((1 - Real.cos (2 * k 2)) - 2 * k 2 ^ 2)) := by
    simp only [ReadLaw.G, Fin.sum_univ_three]; ring
  rw [e]
  have hk0 : |k 0| ≤ |k 0| + |k 1| + |k 2| := by linarith
  have hk1 : |k 1| ≤ |k 0| + |k 1| + |k 2| := by linarith
  have hk2 : |k 2| ≤ |k 0| + |k 1| + |k 2| := by linarith
  have hs0 : 0 ≤ |k 0| + |k 1| + |k 2| := by positivity
  have hsum : k 0 ^ 2 + k 1 ^ 2 + k 2 ^ 2 ≤ (|k 0| + |k 1| + |k 2|) ^ 2 := by
    have e0 : k 0 ^ 2 = |k 0| ^ 2 := (sq_abs _).symm
    have e1 : k 1 ^ 2 = |k 1| ^ 2 := (sq_abs _).symm
    have e2 : k 2 ^ 2 = |k 2| ^ 2 := (sq_abs _).symm
    rw [e0, e1, e2]
    nlinarith [mul_nonneg n0 n1, mul_nonneg n0 n2, mul_nonneg n1 n2]
  generalize hsdef : |k 0| + |k 1| + |k 2| = s at hk0 hk1 hk2 hs0 hsum hs ⊢
  have sq_le : ∀ x : ℝ, |x| ≤ s → x ^ 2 ≤ s ^ 2 := fun x hx => by
    rw [← sq_abs]; exact pow_le_pow_left₀ (abs_nonneg _) hx 2
  have f4 : ∀ x : ℝ, |x| ≤ s → x ^ 4 ≤ s ^ 2 * x ^ 2 := fun x hx => by
    have := mul_le_mul_of_nonneg_right (sq_le x hx) (sq_nonneg x)
    have e4 : x ^ 4 = x ^ 2 * x ^ 2 := by ring
    linarith
  have g0 := f4 (k 0) (by linarith)
  have g1 := f4 (k 1) (by linarith)
  have g2 := f4 (k 2) (by linarith)
  have hS4 : k 0 ^ 4 + k 1 ^ 4 + k 2 ^ 4 ≤ s ^ 4 := by
    have := mul_le_mul_of_nonneg_left hsum (sq_nonneg s)
    have e4 : s ^ 2 * s ^ 2 = s ^ 4 := by ring
    linarith
  have c0 := abs_le.mp (b1 (k 0) (by linarith))
  have c1 := abs_le.mp (b1 (k 1) (by linarith))
  have c2 := abs_le.mp (b1 (k 2) (by linarith))
  have d0 := abs_le.mp (b2 (k 0) (by linarith))
  have d1 := abs_le.mp (b2 (k 1) (by linarith))
  have d2 := abs_le.mp (b2 (k 2) (by linarith))
  rw [abs_le]
  constructor <;> linarith

/-- **Partners across their lines: `1 - 3 G` within `752 s³`, at every direction of `k`.** -/
theorem kept_leading_across_G (k : Fin 3 → ℝ) (hs : |k 0| + |k 1| + |k 2| ≤ 1 / 3) :
    |dot colour (thingG (fun _ => 0) (beatG k OrderBlind.subs (fun _ => colour)))
        - (1 - 3 * ReadLaw.G k)| ≤ 752 * (|k 0| + |k 1| + |k 2|) ^ 3 := by
  have h1 := abs_le.mp (kept_leading_across k hs)
  have h2 := abs_le.mp (G_near k hs)
  have hs0 : 0 ≤ |k 0| + |k 1| + |k 2| := by positivity
  generalize |k 0| + |k 1| + |k 2| = s at h1 h2 hs hs0 ⊢
  have h4 : s ^ 4 ≤ s ^ 3 / 3 := by
    have := mul_le_mul_of_nonneg_left hs (pow_nonneg hs0 3)
    have e4 : s ^ 3 * s = s ^ 4 := by ring
    linarith
  have h3 := pow_nonneg hs0 3
  rw [abs_le]
  constructor <;> linarith [h1.1, h1.2, h2.1, h2.2]

end CIRISHolon.ClosedGroupLead
