import b14a_runs.B14aCheck
import CIRISHolon.Species

/-! # B14a gate G4 plant (the statement check MUST report a DIFFERENCE)

Stake section 8, G4: a copy of L8 with `[Nonempty P]` added, checked against L8's staked
type by the same `#stmt_check` as `SpeciesStatements.lean`. Nonzero in the binder list.
BLOCKS (LEAN, EXTEND, PLUG) if this is not reported as a difference. -/

namespace B14aPlant.G4
open CIRISHolon.RelationalEndToEnd
open CIRISHolon.Species

theorem cone_sum_iff_planted {S P : Type*} [Nonempty P] (D : S ⊕ P → Fin 3 → Fin 3 → ℝ) (c : ℝ) :
    EffectiveCone D c ↔
      EffectiveCone (fun s => D (Sum.inl s)) c ∧ EffectiveCone (fun p => D (Sum.inr p)) c :=
  cone_sum_iff D c

end B14aPlant.G4

open CIRISHolon.RelationalEndToEnd

#stmt_check "L8plant" B14aPlant.G4.cone_sum_iff_planted :
  ∀ {S P : Type _} (D : S ⊕ P → Fin 3 → Fin 3 → ℝ) (c : ℝ),
    EffectiveCone D c ↔
      EffectiveCone (fun s => D (Sum.inl s)) c ∧ EffectiveCone (fun p => D (Sum.inr p)) c

#stmt_count
