/-
CIRISHolon.SlowNodes: the beat's 35 slow nodes and the conversion of the act's share to DR-bar at `M*`.

The beat has 36 nodes (`conformance/unify/lorentz3c_runs/geometry/NODES.md`); light's logarithm on the walk comes
from the 35 slow ones (`HAND1_AMEND1.md`, `-1.845477`). The read lifts them: the beat's leak is
`K_b = 1 - Π_s (1 - λ p_s)` (`CompoundKeep.Kb`), zero at the origin alone (`CompoundKeep.Kb_zero_iff`).

PROVED.

  * `count_le`            For `n` numbers in `[0, 1)`, `n (1 - Π (1 - x)) ≥ Σ x`: the compounded leak is at least the
                          mean of the hops' leaks.
  * `Kb_ge`               The beat's leak is at least `λ G / 45`: the fifteen hops' leaks sum to `λ G / 3`
                          (`CompoundKeep.xs_sum`, from `ReadLeak.beat_leak`).
  * `slow_above_meeting`  With `G ≥ 3.5` at every slow node (NODES-READ-1, N1: the smallest `G` off the origin,
                          `3.5`) and `λ ≥ 1/20`, the leak per frame, `K_b / 3`, exceeds `M* / M_cell < 0.0012302`:
                          every slow node is lifted above the meeting scale.
  * `heavy_drop_out`      Species lifted above `M*` enter the walk's coupling at `M*` and the DR-bar coupling at `M*`
                          by the same frozen constants, so the conversion is `-(1/2 pi) Σ_light b c^DR`, free of them.
  * `light_sum_zero`      `carry_paid`'s coupling at two scales below every lifted node: the light coefficients sum to
                          zero and the light walk constants cancel the frozen ones.
-/
import CIRISHolon.CompoundKeep
import Mathlib.Analysis.Real.Pi.Bounds

namespace CIRISHolon.SlowNodes

open CIRISHolon.CompoundKeep CIRISHolon.ReadLaw

/-- **The compounded leak is at least the mean leak.** -/
theorem count_le : ∀ xs : List ℝ, (∀ x ∈ xs, 0 ≤ x ∧ x < 1) →
    xs.sum ≤ (xs.length : ℝ) * (1 - (xs.map (fun x => 1 - x)).prod)
  | [], _ => by simp
  | x :: xs, h => by
    have hx := h x (by simp)
    have h' : ∀ y ∈ xs, 0 ≤ y ∧ y < 1 := fun y hy => h y (by simp [hy])
    have ih := count_le xs h'
    have hp0 := prod_keep_pos xs (fun y hy => (h' y hy).2)
    have hp1 := prod_keep_le_one xs h'
    simp only [List.sum_cons, List.length_cons, List.map_cons, List.prod_cons]
    push_cast
    set P := (xs.map (fun x => 1 - x)).prod
    set n := (xs.length : ℝ)
    have hn : 0 ≤ n := by positivity
    nlinarith [mul_nonneg hn hx.1, mul_nonneg hx.1 hp0.le, mul_nonneg (mul_nonneg hn hx.1) hp0.le,
      mul_nonneg (sub_nonneg.mpr hp1) (sub_nonneg.mpr hx.2.le)]

/-- The beat has fifteen hops. -/
theorem xs_length (lam : ℝ) (k : Fin 3 → ℝ) : (xs lam k).length = 15 := by
  unfold xs; simp only [List.length_map]; rfl

/-- **The beat's leak is at least `λ G / 45`.** -/
theorem Kb_ge (lam : ℝ) (hl0 : 0 ≤ lam) (hl1 : lam ≤ 1) (k : Fin 3 → ℝ) :
    lam * G k / 45 ≤ Kb lam k := by
  have h := count_le (xs lam k) (xs_bounds lam hl0 hl1 k)
  rw [xs_length, xs_sum, ← beatKeep_eq] at h
  unfold Kb
  push_cast at h
  linarith

/-- **Every slow node is lifted above the meeting scale.** With `G ≥ 3.5` and `1/20 ≤ λ ≤ 1`, the leak per frame
    exceeds `1.3530e16 / 1.0999e19`, the meeting scale over the cell's. -/
theorem slow_above_meeting (lam : ℝ) (hl : 1 / 20 ≤ lam) (hl1 : lam ≤ 1) (k : Fin 3 → ℝ) (hG : 3.5 ≤ G k) :
    (1.3530e16 : ℝ) / 1.0999e19 < Kb lam k / 3 := by
  have h := Kb_ge lam (by linarith) hl1 k
  have h2 : (1 / 20 : ℝ) * 3.5 ≤ lam * G k := by nlinarith
  have h3 : (1.3530e16 : ℝ) / 1.0999e19 < (1 / 20) * 3.5 / 45 / 3 := by norm_num
  linarith

/-- **The lifted species drop out of the conversion.** The walk's coupling at `M*` and the DR-bar coupling at `M*`
    each carry the light species' loops and the lifted species' frozen constants `H`; DR-bar's light finite parts are
    `cD`. Their difference is `-(1/2 pi) Σ_light b cD`. -/
theorem heavy_drop_out {ι κ : Type} (light : Finset ι) (heavy : Finset κ) (b c cD : ι → ℝ) (H : κ → ℝ)
    (inv0 L : ℝ) (aWalk aDR : ℝ)
    (hwalk : aWalk = inv0 + 1 / (2 * Real.pi) * (∑ i ∈ light, b i * (L + c i) + ∑ j ∈ heavy, H j))
    (hDR : aDR = inv0 + 1 / (2 * Real.pi) * (∑ i ∈ light, b i * (L + c i - cD i) + ∑ j ∈ heavy, H j)) :
    aDR - aWalk = -(1 / (2 * Real.pi)) * ∑ i ∈ light, b i * cD i := by
  rw [hwalk, hDR]
  have e : ∑ i ∈ light, b i * (L + c i - cD i) = ∑ i ∈ light, b i * (L + c i) - ∑ i ∈ light, b i * cD i := by
    rw [← Finset.sum_sub_distrib]; exact Finset.sum_congr rfl fun i _ => by ring
  rw [e]; ring

/-- **`carry_paid` below every lifted node.** The walk's polarisation zero at two scales `L₁ ≠ L₂` below every lifted
    node: the light coefficients sum to zero, and the light walk constants cancel the frozen ones. -/
theorem light_sum_zero {ι κ : Type} (light : Finset ι) (heavy : Finset κ) (b c : ι → ℝ) (H : κ → ℝ)
    (L₁ L₂ : ℝ) (hne : L₁ ≠ L₂)
    (h₁ : ∑ i ∈ light, b i * (L₁ + c i) + ∑ j ∈ heavy, H j = 0)
    (h₂ : ∑ i ∈ light, b i * (L₂ + c i) + ∑ j ∈ heavy, H j = 0) :
    ∑ i ∈ light, b i = 0 ∧ ∑ i ∈ light, b i * c i + ∑ j ∈ heavy, H j = 0 := by
  have e : ∀ L, ∑ i ∈ light, b i * (L + c i) = L * ∑ i ∈ light, b i + ∑ i ∈ light, b i * c i := by
    intro L; rw [Finset.mul_sum, ← Finset.sum_add_distrib]; exact Finset.sum_congr rfl fun i _ => by ring
  rw [e] at h₁ h₂
  have hb : (L₁ - L₂) * ∑ i ∈ light, b i = 0 := by linarith
  have hb' : ∑ i ∈ light, b i = 0 := (mul_eq_zero.mp hb).resolve_left (sub_ne_zero.mpr hne)
  refine ⟨hb', ?_⟩
  rw [hb', mul_zero, zero_add] at h₁
  exact h₁

end CIRISHolon.SlowNodes
