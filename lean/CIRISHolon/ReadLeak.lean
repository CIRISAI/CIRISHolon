/-
CIRISHolon.ReadLeak: what a hop leaks to a read along the colour axis, with no scale.

A sub-step of the walk on axis `a` with size `w` turns the spin by the half-angle `w k_a / 2`
(`OrderBlind.rot`). A spin with `<σ_a> = s` keeps `cos² (w k_a / 2) + s² sin² (w k_a / 2)` of itself under that
hop, so a projective read along its own direction after the hop (width `e = 0`, `ReadWidth.lean`) finds it gone
with weight `(1 - s²) sin² (w k_a / 2)`. On the colour axis `(1, 1, 1) / √3` every `s² = 1/3`.

PROVED:

  * `hop_keep`    the kept weight: `cos² θ + s² sin² θ = 1 - (1 - s²) sin² θ`.
  * `half_leak`   `sin² (x / 2) = (1 - cos x) / 2`: a hop's leak is half its turn `1 - cos (w k_a)`.
  * `colour_leak` on the colour axis a hop leaks `(2/3) sin² (w k_a / 2) = (1 - cos (w k_a)) / 3`.
  * `beat_leak`   summed over the beat's fifteen sub-steps, the colour-axis leak is `G k / 3`, the record's turning
                  law (`ReadLaw.law_is_subs`) at the scale `1/3`, with nothing set.
  * `beat_leak_zero_iff`  it is zero exactly at the origin of the zone (`ReadLaw.law_zero_iff`).
-/
import CIRISHolon.ReadLaw

namespace CIRISHolon.ReadLeak

open Real CIRISHolon.OrderBlind CIRISHolon.ReadLaw

theorem hop_keep (θ s : ℝ) : cos θ ^ 2 + s ^ 2 * sin θ ^ 2 = 1 - (1 - s ^ 2) * sin θ ^ 2 := by
  have := sin_sq_add_cos_sq θ; nlinarith [this]

theorem half_leak (x : ℝ) : sin (x / 2) ^ 2 = (1 - cos x) / 2 := by
  have h : x = 2 * (x / 2) := by ring
  conv_rhs => rw [h, cos_two_mul]
  have := sin_sq_add_cos_sq (x / 2); linarith

/-- The colour-axis leak of one hop. -/
noncomputable def leak (k : Fin 3 → ℝ) (t : Fin 3 × ℕ) : ℝ := (1 - 1 / 3) * sin ((t.2 : ℝ) * k t.1 / 2) ^ 2

theorem colour_leak (k : Fin 3 → ℝ) (t : Fin 3 × ℕ) : leak k t = hopTurn k t / 3 := by
  unfold leak hopTurn; rw [half_leak]; ring

theorem beat_leak (k : Fin 3 → ℝ) : (subs.map (leak k)).sum = G k / 3 := by
  have : subs.map (leak k) = subs.map (fun t => hopTurn k t / 3) := by
    apply List.map_congr_left; intro t _; exact colour_leak k t
  rw [this, ← law_is_subs]
  generalize subs = l
  induction l with
  | nil => simp
  | cons t l ih => simp only [List.map_cons, List.sum_cons, ih]; ring

theorem beat_leak_zero_iff (k : Fin 3 → ℝ) : (subs.map (leak k)).sum = 0 ↔ ∀ a, cos (k a) = 1 := by
  rw [beat_leak, div_eq_zero_iff]; simp only [three_ne_zero, or_false]; exact law_zero_iff k

end CIRISHolon.ReadLeak
