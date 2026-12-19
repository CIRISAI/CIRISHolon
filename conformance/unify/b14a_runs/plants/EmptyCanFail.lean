import CIRISHolon.Species

/-! # B14a gate G2 plant (MUST NOT BUILD)

Stake section 8, G2: L4 stated over `Empty`, proof unchanged. Nonzero in the empty index,
where L3 (`empty_cone_vacuous`) proves the opposite. BLOCKS LEAN if this file exits 0. -/

namespace B14aPlant.G2
open CIRISHolon.RelationalEndToEnd
open CIRISHolon.Species

theorem empty_cone_can_fail : ∃ (D : Empty → Fin 3 → Fin 3 → ℝ),
    ¬ EffectiveCone D 1 := by
  refine ⟨fun _ _ _ => 0, fun h => ?_⟩
  have := h.common Species.charged 0 0
  simp at this

end B14aPlant.G2
