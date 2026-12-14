/-
CIRISHolon.NodeVertex: the carrier's vertices are bounded by explicit constants.

HAND-5's carrier (`conformance/unify/HAND5_STAKE.md`, section 2) carries light through three kinds of vertex: the
hops, each a turn of the spin dressed by the link; the mass `m (k) = λ G (k) / 3`, a sum over the beat's fifteen hops
of `1 - cos (w k_a)`, whose first and second differences are its vertices `m_1`, `m_2`; and the mixing
`f (x) = exp (-i x τ_x / 2)`, whose divided differences carry `m_1` into `E`. This file bounds each by explicit
constants, at every mode and so at every node, and closes `GappedNoLog.bounded_no_log` on the block model.

PROVED.

  The trigonometric pieces.
  * `abs_cos_sub_cos`, `abs_sin_sub_sin`  `|cos a - cos b| ≤ |a - b|` and `|sin a - sin b| ≤ |a - b|`.
  * `abs_cos_second`     `|cos (a + d) - 2 cos a + cos (a - d)| ≤ d²`.

  The hops.
  * `hop_unit`, `hop_vertex`  A hop's quaternion has length one, and the hop at the link's shift moves by at most the
                         half-angle's change: `‖rot a (h + δ) - rot a h‖ ≤ |δ|` (`NodeGap.norm_rot_sub`).

  The mass's vertices.
  * `hopTurn_first`, `hopTurn_second`  One hop's turn `1 - cos (w k_a)` moves by at most `w |q_a|`, and its second
                         difference by at most `w² q_a²`.
  * `subs_weight_sum`, `subs_weight_sq_sum`, `abs_sum_le`, `mass`, `G_sub`, `G_second`  The beat's hop weights: `Σ w |q_a| = 6 ‖q‖₁` and
                         `Σ w² q_a² = 8 |q|²`.
  * `mass_first`         **`m_1`:** `|m (k + q) - m (k)| ≤ 2 λ ‖q‖₁` for `λ ≥ 0`.
  * `mass_second`        **`m_2`:** `|m (k + q) - 2 m (k) + m (k - q)| ≤ (8/3) λ |q|²`.

  The mixing.
  * `mix_first`, `mix_vertex`  **The mixing's vertex:** each entry of `mix (a / 2) - mix (b / 2)` is at most `|a - b| / 2`,
                         so the vertex from `k` to `k + q` is at most `λ ‖q‖₁` in each entry.

  The block model closed.
  * `respGen`, `respGen_bounded`, `node_no_log`  A response that is a numerator bounded by the vertices over a
                         denominator bounded below by a gap `g > 0` on a ball is bounded at every `q`, and so contributes
                         nothing to `L` (`GappedNoLog.bounded_no_log`).

WHAT IS LEFT FOR THE FULL CARRIER. That the carrier's light response near a node has this form, its denominators the
4 by 4 carrier's eigenphase differences: their lower bound by the half-gap is the 4 by 4 gap, carried as HAND-6's
numeric gate, with the Lean statement owed to Mathlib's spectral theory for normal matrices (`NODE_GAP.md`).
Paid by NORMAL-GAP (`NormalGap.lean`, `node_gap_4x4`, #424).
-/
import Mathlib
import CIRISHolon.GappedNoLog
import CIRISHolon.NodeGap

namespace CIRISHolon.NodeVertex

open MeasureTheory

/-! ## The trigonometric pieces. -/

theorem abs_cos_sub_cos (a b : ℝ) : |Real.cos a - Real.cos b| ≤ |a - b| := by
  rw [Real.cos_sub_cos, abs_mul, abs_mul]
  have h1 := Real.abs_sin_le_one ((a + b) / 2)
  have h2 := Real.abs_sin_le_abs (x := (a - b) / 2)
  have h3 : |(a - b) / 2| = |a - b| / 2 := by rw [abs_div]; norm_num
  have := mul_le_mul h1 h2 (abs_nonneg _) zero_le_one
  norm_num at this ⊢
  nlinarith [abs_nonneg (Real.sin ((a - b) / 2)), abs_nonneg (Real.sin ((a + b) / 2))]

theorem abs_sin_sub_sin (a b : ℝ) : |Real.sin a - Real.sin b| ≤ |a - b| := by
  rw [Real.sin_sub_sin, abs_mul, abs_mul]
  have h1 := Real.abs_cos_le_one ((a + b) / 2)
  have h2 := Real.abs_sin_le_abs (x := (a - b) / 2)
  have h3 : |(a - b) / 2| = |a - b| / 2 := by rw [abs_div]; norm_num
  norm_num
  nlinarith [abs_nonneg (Real.sin ((a - b) / 2)), abs_nonneg (Real.cos ((a + b) / 2))]

/-- `|cos (a + d) - 2 cos a + cos (a - d)| ≤ d²`. -/
theorem abs_cos_second (a d : ℝ) : |Real.cos (a + d) - 2 * Real.cos a + Real.cos (a - d)| ≤ d ^ 2 := by
  have e : Real.cos (a + d) - 2 * Real.cos a + Real.cos (a - d) = 2 * Real.cos a * (Real.cos d - 1) := by
    rw [Real.cos_add, Real.cos_sub]; ring
  rw [e, abs_mul, abs_mul]
  have h1 := Real.abs_cos_le_one a
  have h2 := Real.one_sub_sq_div_two_le_cos (x := d)
  have h3 : |Real.cos d - 1| = 1 - Real.cos d := by
    rw [abs_of_nonpos (by linarith [Real.cos_le_one d])]; ring
  rw [h3]
  have h4 : 0 ≤ 1 - Real.cos d := by linarith [Real.cos_le_one d]
  norm_num
  nlinarith [abs_nonneg (Real.cos a)]

/-! ## The hops. -/

theorem hop_unit (a : Fin 3) (h : ℝ) : ‖OrderBlind.rot a h‖ = 1 :=
  NodeGap.norm_unit _ (OrderBlind.rot_normSq _ _)

/-- **A hop's vertex:** the hop at the link's shift `δ` moves by at most `|δ|`. -/
theorem hop_vertex (a : Fin 3) (h δ : ℝ) : ‖OrderBlind.rot a (h + δ) - OrderBlind.rot a h‖ ≤ |δ| := by
  have := NodeGap.norm_rot_sub a (h + δ) h
  simpa using this

/-! ## The mass's vertices. -/

theorem hopTurn_first (k q : Fin 3 → ℝ) (t : Fin 3 × ℕ) :
    |ReadLaw.hopTurn (k + q) t - ReadLaw.hopTurn k t| ≤ (t.2 : ℝ) * |q t.1| := by
  unfold ReadLaw.hopTurn
  have h := abs_cos_sub_cos ((t.2 : ℝ) * (k + q) t.1) ((t.2 : ℝ) * k t.1)
  have e : (t.2 : ℝ) * (k + q) t.1 - (t.2 : ℝ) * k t.1 = (t.2 : ℝ) * q t.1 := by simp; ring
  rw [e, abs_mul, abs_of_nonneg (show (0 : ℝ) ≤ (t.2 : ℝ) from Nat.cast_nonneg _)] at h
  rw [show 1 - Real.cos ((t.2 : ℝ) * (k + q) t.1) - (1 - Real.cos ((t.2 : ℝ) * k t.1))
      = -(Real.cos ((t.2 : ℝ) * (k + q) t.1) - Real.cos ((t.2 : ℝ) * k t.1)) by ring, abs_neg]
  exact h

theorem hopTurn_second (k q : Fin 3 → ℝ) (t : Fin 3 × ℕ) :
    |ReadLaw.hopTurn (k + q) t - 2 * ReadLaw.hopTurn k t + ReadLaw.hopTurn (k - q) t|
      ≤ ((t.2 : ℝ) * q t.1) ^ 2 := by
  unfold ReadLaw.hopTurn
  have h := abs_cos_second ((t.2 : ℝ) * k t.1) ((t.2 : ℝ) * q t.1)
  have e1 : (t.2 : ℝ) * (k + q) t.1 = (t.2 : ℝ) * k t.1 + (t.2 : ℝ) * q t.1 := by simp; ring
  have e2 : (t.2 : ℝ) * (k - q) t.1 = (t.2 : ℝ) * k t.1 - (t.2 : ℝ) * q t.1 := by simp; ring
  rw [e1, e2]
  rw [show 1 - Real.cos ((t.2 : ℝ) * k t.1 + (t.2 : ℝ) * q t.1) - 2 * (1 - Real.cos ((t.2 : ℝ) * k t.1))
      + (1 - Real.cos ((t.2 : ℝ) * k t.1 - (t.2 : ℝ) * q t.1))
      = -(Real.cos ((t.2 : ℝ) * k t.1 + (t.2 : ℝ) * q t.1) - 2 * Real.cos ((t.2 : ℝ) * k t.1)
        + Real.cos ((t.2 : ℝ) * k t.1 - (t.2 : ℝ) * q t.1)) by ring, abs_neg]
  exact h

theorem subs_weight_sum (q : Fin 3 → ℝ) :
    (OrderBlind.subs.map (fun t => (t.2 : ℝ) * |q t.1|)).sum = 6 * (|q 0| + |q 1| + |q 2|) := by
  simp [OrderBlind.subs]; ring

theorem subs_weight_sq_sum (q : Fin 3 → ℝ) :
    (OrderBlind.subs.map (fun t => ((t.2 : ℝ) * q t.1) ^ 2)).sum = 8 * (q 0 ^ 2 + q 1 ^ 2 + q 2 ^ 2) := by
  simp [OrderBlind.subs]; ring

theorem abs_sum_le {α : Type*} (l : List α) (f g : α → ℝ) (h : ∀ x, |f x| ≤ g x) :
    |(l.map f).sum| ≤ (l.map g).sum := by
  induction l with
  | nil => simp
  | cons x l ih =>
    simp only [List.map_cons, List.sum_cons]
    calc |f x + (l.map f).sum| ≤ |f x| + |(l.map f).sum| := abs_add _ _
      _ ≤ g x + (l.map g).sum := add_le_add (h x) ih

/-- The mass `λ G / 3`. -/
noncomputable def mass (lam : ℝ) (k : Fin 3 → ℝ) : ℝ := lam * ReadLaw.G k / 3

theorem G_sub (k p : Fin 3 → ℝ) :
    ReadLaw.G k - ReadLaw.G p = (OrderBlind.subs.map (fun t => ReadLaw.hopTurn k t - ReadLaw.hopTurn p t)).sum := by
  rw [← ReadLaw.law_is_subs, ← ReadLaw.law_is_subs]
  generalize OrderBlind.subs = l
  induction l with
  | nil => simp
  | cons t l ih => simp only [List.map_cons, List.sum_cons]; rw [← ih]; ring

/-- **`m_1`:** the mass moves by at most `2 λ ‖q‖₁`. -/
theorem mass_first (lam : ℝ) (hl : 0 ≤ lam) (k q : Fin 3 → ℝ) :
    |mass lam (k + q) - mass lam k| ≤ 2 * lam * (|q 0| + |q 1| + |q 2|) := by
  have e : mass lam (k + q) - mass lam k = lam / 3 * (ReadLaw.G (k + q) - ReadLaw.G k) := by
    unfold mass; ring
  rw [e, G_sub, abs_mul, abs_of_nonneg (by positivity)]
  have h := abs_sum_le OrderBlind.subs _ _ (fun t => hopTurn_first k q t)
  rw [subs_weight_sum] at h
  have := mul_le_mul_of_nonneg_left h (by positivity : (0 : ℝ) ≤ lam / 3)
  linarith

theorem G_second (k q : Fin 3 → ℝ) :
    ReadLaw.G (k + q) - 2 * ReadLaw.G k + ReadLaw.G (k - q)
      = (OrderBlind.subs.map (fun t => ReadLaw.hopTurn (k + q) t - 2 * ReadLaw.hopTurn k t
          + ReadLaw.hopTurn (k - q) t)).sum := by
  rw [← ReadLaw.law_is_subs, ← ReadLaw.law_is_subs, ← ReadLaw.law_is_subs]
  generalize OrderBlind.subs = l
  induction l with
  | nil => simp
  | cons t l ih => simp only [List.map_cons, List.sum_cons]; rw [← ih]; ring

/-- **`m_2`:** the mass's second difference is at most `(8/3) λ |q|²`. -/
theorem mass_second (lam : ℝ) (hl : 0 ≤ lam) (k q : Fin 3 → ℝ) :
    |mass lam (k + q) - 2 * mass lam k + mass lam (k - q)| ≤ 8 / 3 * lam * (q 0 ^ 2 + q 1 ^ 2 + q 2 ^ 2) := by
  have e : mass lam (k + q) - 2 * mass lam k + mass lam (k - q)
      = lam / 3 * (ReadLaw.G (k + q) - 2 * ReadLaw.G k + ReadLaw.G (k - q)) := by
    unfold mass; ring
  rw [e, G_second, abs_mul, abs_of_nonneg (by positivity)]
  have h := abs_sum_le OrderBlind.subs _ _ (fun t => hopTurn_second k q t)
  rw [subs_weight_sq_sum] at h
  have := mul_le_mul_of_nonneg_left h (by positivity : (0 : ℝ) ≤ lam / 3)
  linarith

/-! ## The mixing. -/

/-- **The mixing's vertex.** Each entry of `mix (a / 2) - mix (b / 2)` is at most `|a - b| / 2`. -/
theorem mix_first (a b : ℝ) (i j : Fin 2 ⊕ Fin 2) :
    ‖(MirrorCarrier.mix (a / 2) : Matrix (Fin 2 ⊕ Fin 2) (Fin 2 ⊕ Fin 2) ℂ) i j
        - (MirrorCarrier.mix (b / 2) : Matrix (Fin 2 ⊕ Fin 2) (Fin 2 ⊕ Fin 2) ℂ) i j‖ ≤ |a - b| / 2 := by
  have hc := abs_cos_sub_cos (a / 2) (b / 2)
  have hs := abs_sin_sub_sin (a / 2) (b / 2)
  have e : |a / 2 - b / 2| = |a - b| / 2 := by
    rw [show a / 2 - b / 2 = (a - b) / 2 by ring, abs_div]; norm_num
  rw [e] at hc hs
  rcases i with i | i <;> rcases j with j | j <;>
    simp only [MirrorCarrier.mix, Matrix.fromBlocks_apply₁₁, Matrix.fromBlocks_apply₁₂,
      Matrix.fromBlocks_apply₂₁, Matrix.fromBlocks_apply₂₂, Matrix.smul_apply, Matrix.one_apply, smul_eq_mul]
  all_goals split_ifs
  all_goals simp only [mul_one, mul_zero, sub_zero, norm_zero]
  all_goals first
    | positivity
    | (rw [← Complex.ofReal_sub, Complex.norm_real, Real.norm_eq_abs]; exact hc)
    | (rw [show -Complex.I * (Real.sin (a / 2) : ℂ) - -Complex.I * (Real.sin (b / 2) : ℂ)
          = -Complex.I * ((Real.sin (a / 2) - Real.sin (b / 2) : ℝ) : ℂ) by push_cast; ring,
        norm_mul, norm_neg, Complex.norm_I, one_mul, Complex.norm_real, Real.norm_eq_abs]; exact hs)

/-- The mixing's vertex from `k` to `k + q` is at most `λ ‖q‖₁` in each entry. -/
theorem mix_vertex (lam : ℝ) (hl : 0 ≤ lam) (k q : Fin 3 → ℝ) (i j : Fin 2 ⊕ Fin 2) :
    ‖(MirrorCarrier.mix (mass lam (k + q) / 2) : Matrix (Fin 2 ⊕ Fin 2) (Fin 2 ⊕ Fin 2) ℂ) i j
        - (MirrorCarrier.mix (mass lam k / 2) : Matrix (Fin 2 ⊕ Fin 2) (Fin 2 ⊕ Fin 2) ℂ) i j‖
      ≤ lam * (|q 0| + |q 1| + |q 2|) := by
  have h1 := mix_first (mass lam (k + q)) (mass lam k) i j
  have h2 := mass_first lam hl k q
  linarith

/-! ## The block model closed. -/

/-- A response: a numerator over a denominator, integrated over a ball. -/
noncomputable def respGen (Λ : ℝ) (N D : (Fin 3 → ℝ) → ℝ → ℝ) (q : ℝ) : ℝ :=
  ∫ k in Metric.closedBall (0 : Fin 3 → ℝ) Λ, N k q / D k q

theorem respGen_bounded (Λ C g : ℝ) (hg : 0 < g) (N D : (Fin 3 → ℝ) → ℝ → ℝ) (q : ℝ)
    (hN : ∀ k, |N k q| ≤ C) (hD : ∀ k, g ≤ D k q) :
    |respGen Λ N D q| ≤ C / g * (volume (Metric.closedBall (0 : Fin 3 → ℝ) Λ)).toReal := by
  have hC : 0 ≤ C := le_trans (abs_nonneg _) (hN 0)
  rw [← Real.norm_eq_abs]
  apply norm_setIntegral_le_of_norm_le_const' measure_closedBall_lt_top Metric.isClosed_ball.measurableSet
  intro k _
  have hd := hD k
  have hdpos : 0 < D k q := lt_of_lt_of_le hg hd
  rw [Real.norm_eq_abs, abs_div, abs_of_pos hdpos]
  calc |N k q| / D k q ≤ C / D k q := div_le_div_of_nonneg_right (hN k) hdpos.le
    _ ≤ C / g := div_le_div_of_nonneg_left hC hg hd

/-- **A response with bounded vertices over a gapped denominator contributes nothing to `L`.** -/
theorem node_no_log (Λ C g δ : ℝ) (hg : 0 < g) (hδ : 0 < δ) (N D : (Fin 3 → ℝ) → ℝ → ℝ)
    (hN : ∀ k q, 0 < q → q < δ → |N k q| ≤ C) (hD : ∀ k q, 0 < q → q < δ → g ≤ D k q) :
    GappedNoLog.HasLogCoeff (respGen Λ N D) 0 :=
  GappedNoLog.bounded_no_log _ _ δ hδ
    (fun q h0 h1 => respGen_bounded Λ C g hg N D q (fun k => hN k q h0 h1) (fun k => hD k q h0 h1))

end CIRISHolon.NodeVertex
