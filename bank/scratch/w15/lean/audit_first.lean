/-
CIRISHolon.FirstOrder — the slope of a least value is a mean, taken where the
least stands.

A solve takes the least energy over the states it keeps. When a share `s` of a
second quantity `W` joins the energy, the least value moves with the share.
This file proves what a read of that move stands on:

* `least_le_line` — the least value lies at or under a line: the least at no
  share, and `s` times `W` at a state where that least stands.
* `slope_ahead_le_mean`, `mean_le_slope_behind` — so `W` there lies between
  the slope ahead and the slope behind, at every share.
* `least_bends_down` — the two least values a share each way lie under twice
  the least at no share.
* `centred_slope_near_mean` — the slope by a share each way is `W` there
  within half the bend, the second difference over twice the share.
* `deriv_eq_mean` — where the least value has a slope at no share, that slope
  is `W` at a state where the least stands.

The kernel reads light's first order so. The slope of a solve's energy in a
share of light's matrix is the mean of that matrix on the solve's own state,
and the gate holds the two together within the bend.

No `sorry`, no new axiom, no `native_decide`.
-/
import Mathlib.Data.Real.Basic
import Mathlib.Data.Real.Archimedean
import Mathlib.Analysis.Calculus.Deriv.Slope
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.Ring

namespace CIRISHolon.FirstOrder

open Set Filter Topology

variable {X : Type*}

/-- The energy of a state with a share `s` of `W` joined to it. -/
def shared (E W : X → ℝ) (s : ℝ) (x : X) : ℝ := E x + s * W x

/-- The least energy over the kept states, with a share `s` of `W` joined. -/
noncomputable def least (E W : X → ℝ) (K : Set X) (s : ℝ) : ℝ := sInf (shared E W s '' K)

/-- A state where the least stands at no share: a kept state that no kept
    state lies under. -/
def StandsAt (E : X → ℝ) (K : Set X) (x₀ : X) : Prop := x₀ ∈ K ∧ ∀ x ∈ K, E x₀ ≤ E x

/-- The least value lies at or under every kept state's energy. -/
theorem least_le (E W : X → ℝ) {K : Set X} (s : ℝ) (hb : BddBelow (shared E W s '' K))
    {x : X} (hx : x ∈ K) : least E W K s ≤ E x + s * W x :=
  csInf_le hb (mem_image_of_mem (shared E W s) hx)

/-- At no share the least value is the energy where the least stands. -/
theorem least_zero (E W : X → ℝ) {K : Set X} {x₀ : X} (h : StandsAt E K x₀) :
    least E W K 0 = E x₀ := by
  have hE : ∀ x, shared E W 0 x = E x := fun x => by unfold shared; ring
  have hlow : ∀ y ∈ shared E W 0 '' K, E x₀ ≤ y := by
    rintro _ ⟨x, hx, rfl⟩
    rw [hE]
    exact h.2 x hx
  have hmem : E x₀ ∈ shared E W 0 '' K := ⟨x₀, h.1, hE x₀⟩
  exact le_antisymm (csInf_le ⟨E x₀, hlow⟩ hmem) (le_csInf ⟨E x₀, hmem⟩ hlow)

/-- **The least value lies under the line of the mean.** With a share `s`
    joined, the least value is at most the least at no share and `s` times
    `W` at a state where that least stands. -/
theorem least_le_line (E W : X → ℝ) {K : Set X} {x₀ : X} (h : StandsAt E K x₀) (s : ℝ)
    (hb : BddBelow (shared E W s '' K)) :
    least E W K s ≤ least E W K 0 + s * W x₀ := by
  rw [least_zero E W h]
  exact least_le E W s hb h.1

/-- **The slope ahead is at most the mean.** -/
theorem slope_ahead_le_mean (E W : X → ℝ) {K : Set X} {x₀ : X} (h : StandsAt E K x₀)
    {s : ℝ} (hs : 0 < s) (hb : BddBelow (shared E W s '' K)) :
    (least E W K s - least E W K 0) / s ≤ W x₀ := by
  have h1 := least_le_line E W h s hb
  rw [div_le_iff₀ hs]
  linarith

/-- **The slope behind is at least the mean.** -/
theorem mean_le_slope_behind (E W : X → ℝ) {K : Set X} {x₀ : X} (h : StandsAt E K x₀)
    {s : ℝ} (hs : 0 < s) (hb : BddBelow (shared E W (-s) '' K)) :
    W x₀ ≤ (least E W K 0 - least E W K (-s)) / s := by
  have h1 := least_le_line E W h (-s) hb
  rw [le_div_iff₀ hs]
  linarith

/-- **The least value bends downward.** The two least values a share each way
    lie under twice the least at no share. -/
theorem least_bends_down (E W : X → ℝ) {K : Set X} {x₀ : X} (h : StandsAt E K x₀) (s : ℝ)
    (hb : BddBelow (shared E W s '' K)) (hb' : BddBelow (shared E W (-s) '' K)) :
    least E W K s + least E W K (-s) ≤ 2 * least E W K 0 := by
  have h1 := least_le_line E W h s hb
  have h2 := least_le_line E W h (-s) hb'
  linarith

/-- **The slope by a share each way is the mean within half the bend.** -/
theorem centred_slope_near_mean (E W : X → ℝ) {K : Set X} {x₀ : X} (h : StandsAt E K x₀)
    {s : ℝ} (hs : 0 < s) (hb : BddBelow (shared E W s '' K))
    (hb' : BddBelow (shared E W (-s) '' K)) :
    |(least E W K s - least E W K (-s)) / (2 * s) - W x₀|
      ≤ (2 * least E W K 0 - least E W K s - least E W K (-s)) / (2 * s) := by
  have h1 := least_le_line E W h s hb
  have h2 := least_le_line E W h (-s) hb'
  have h2s : (0 : ℝ) < 2 * s := by linarith
  have hw : 2 * s * W x₀ / (2 * s) = W x₀ := mul_div_cancel_left₀ (W x₀) (ne_of_gt h2s)
  have e : (least E W K s - least E W K (-s)) / (2 * s) - W x₀
      = (least E W K s - least E W K (-s) - 2 * s * W x₀) / (2 * s) := by
    rw [sub_div _ (2 * s * W x₀), hw]
  rw [e, abs_le]
  constructor
  · rw [← neg_div, div_le_div_iff_of_pos_right h2s]
    linarith
  · rw [div_le_div_iff_of_pos_right h2s]
    linarith

/-- **Where the least value has a slope at no share, that slope is the mean**:
    `W` at a state where the least stands. -/
theorem deriv_eq_mean (E W : X → ℝ) {K : Set X} {x₀ : X} (h : StandsAt E K x₀)
    (hb : ∀ s, BddBelow (shared E W s '' K)) {d : ℝ} (hd : HasDerivAt (least E W K) d 0) :
    d = W x₀ := by
  apply le_antisymm
  · refine le_of_tendsto hd.tendsto_slope_zero_right ?_
    filter_upwards [self_mem_nhdsWithin] with t ht
    have ht0 : (0 : ℝ) < t := ht
    have h1 := slope_ahead_le_mean E W h ht0 (hb t)
    rw [zero_add, smul_eq_mul, ← div_eq_inv_mul]
    exact h1
  · refine ge_of_tendsto hd.tendsto_slope_zero_left ?_
    filter_upwards [self_mem_nhdsWithin] with t ht
    have ht0 : t < 0 := ht
    have h1 := mean_le_slope_behind E W h (neg_pos.mpr ht0) (by rw [neg_neg]; exact hb t)
    rw [neg_neg] at h1
    rw [zero_add, smul_eq_mul, ← div_eq_inv_mul]
    have e : (least E W K t - least E W K 0) / t = (least E W K 0 - least E W K t) / -t := by
      rw [div_neg, ← neg_div, neg_sub]
    rw [e]
    exact h1

end CIRISHolon.FirstOrder

open CIRISHolon.FirstOrder
#print axioms least_le
#print axioms least_zero
#print axioms least_le_line
#print axioms slope_ahead_le_mean
#print axioms mean_le_slope_behind
#print axioms least_bends_down
#print axioms centred_slope_near_mean
#print axioms deriv_eq_mean
#print axioms shared
#print axioms least
#print axioms StandsAt
