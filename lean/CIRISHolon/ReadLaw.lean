/-
CIRISHolon.ReadLaw: the read's turning law is the beat's own sub-steps, each hop's turn added.

NODES-READ-1 reads the turning law `G(k) = Σ_a [4 (1 - cos k_a) + (1 - cos 2 k_a)]` and records it as stated, not
derived (`conformance/omega/NODES_READ1_RESULTS.md`, "Scope"; campaign 100b). This module derives its form from the
walk.

PROVED (on `OrderBlind.subs`, the referee's fifteen sub-steps):

  * `law_is_subs`   The sum over the beat's fifteen sub-steps of each hop's turn `1 - cos (w k_a)` (a hop of `w`
                    half-cells along axis `a`) is `G(k)`: each axis takes four hops of one half-cell and one of two.
  * `law_nonneg`    `G(k) >= 0`.
  * `law_zero_iff`  `G(k) = 0` exactly when every `cos k_a = 1`: the origin and nowhere else in the zone.

So the read's turn is the walk's own hop function (`LinkRead.turn_is_gturn`) taken once for every sub-step of the
beat, and its one zero is the origin. The law's strength is not derived here.
-/
import CIRISHolon.OrderBlind

namespace CIRISHolon.ReadLaw

open Real CIRISHolon.OrderBlind

/-- The turn of one hop of `w` half-cells along axis `a` at momentum `k`. -/
noncomputable def hopTurn (k : Fin 3 → ℝ) (t : Fin 3 × ℕ) : ℝ := 1 - cos ((t.2 : ℝ) * k t.1)

/-- The record's turning law. -/
noncomputable def G (k : Fin 3 → ℝ) : ℝ := ∑ a : Fin 3, (4 * (1 - cos (k a)) + (1 - cos (2 * k a)))

/-- **The law is the beat's sub-steps.** -/
theorem law_is_subs (k : Fin 3 → ℝ) : (subs.map (hopTurn k)).sum = G k := by
  simp only [subs, G, hopTurn, List.map_cons, List.map_nil, List.sum_cons, List.sum_nil, Fin.sum_univ_three]
  push_cast
  ring_nf

theorem law_nonneg (k : Fin 3 → ℝ) : 0 ≤ G k := by
  unfold G
  apply Finset.sum_nonneg
  intro a _
  nlinarith [cos_le_one (k a), cos_le_one (2 * k a)]

theorem law_zero_iff (k : Fin 3 → ℝ) : G k = 0 ↔ ∀ a, cos (k a) = 1 := by
  unfold G
  have hn : ∀ a, 0 ≤ 4 * (1 - cos (k a)) + (1 - cos (2 * k a)) := fun a => by
    nlinarith [cos_le_one (k a), cos_le_one (2 * k a)]
  constructor
  · intro h0 a
    have := (Finset.sum_eq_zero_iff_of_nonneg (fun b _ => hn b)).mp h0 a (Finset.mem_univ a)
    nlinarith [cos_le_one (k a), cos_le_one (2 * k a)]
  · intro hc
    apply Finset.sum_eq_zero
    intro a _
    have h2 : cos (2 * k a) = 1 := by rw [cos_two_mul, hc a]; norm_num
    rw [hc a, h2]; ring

end CIRISHolon.ReadLaw
