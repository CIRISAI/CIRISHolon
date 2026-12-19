import CIRISHolon.Species

/-! # B14a gate G0 plant (MUST NOT BUILD)

Stake section 8, G0: L6 with the right side cut to the first member's equation alone,
proof unchanged. Nonzero in the transverse conjunct. BLOCKS (LEAN, EXTEND, PLUG) if this
file exits 0. -/

namespace B14aPlant.G0
open CIRISHolon.RelationalEndToEnd CIRISHolon.FinalThree CIRISHolon.ContactEndToEnd Matrix
open CIRISHolon.Species

theorem species_lone_cross (D : Species → Matrix (Fin 3) (Fin 3) ℝ)
    (t x : Species → ℝ) (ZE ZB : ℝ) (he : 0 < ZE) (hb : 0 < ZB)
    (ht : ∀ s, 0 < t s) (axis : ∀ s, D s 0 0 = x s / t s)
    (symm : ∀ s, (D s)ᵀ = D s)
    (cyc : ∀ s i j, D s (i+1) (j+1) = D s i j)
    (refl : ∀ s (k : Fin 3 → ℝ), cyclicQuad (D s 0 0) (D s 0 1) ![-k 0, k 1, k 2] =
      cyclicQuad (D s 0 0) (D s 0 1) k) :
    EffectiveCone D (Real.sqrt (ZB / ZE)) ↔
      (x Species.charged * ZE = ZB * t Species.charged) := by
  rw [cone_iff_cross D t x ZE ZB he hb ht axis symm cyc refl]
  exact Species.forall_iff (fun s => x s * ZE = ZB * t s)

end B14aPlant.G0
