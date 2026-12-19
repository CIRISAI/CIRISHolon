import CIRISHolon.ContactEndToEnd

/-! # B14a: the copies of B16a section 3.1 and the three statements on them

Written for the run of the frozen stake `conformance/unify/B14A_SPECIES_STAKE.md`
(frozen at 19c80c22), section 3.1. No person has reviewed it.

`crossResidual` and `EffectiveConeWithin` below are COPIES, character for character, of the
frozen B16a stake's section 3.1 (B16A_CONE_THEOREM_STAKE.md at 530c4e2b), NOT ConeQuant's.
`ConeQuant.lean` is not on this branch. PLANNED (stake section 3.1): when ConeQuant reaches
the branch, this file and its root import line are removed in a commit of their own and the
three statements are restated in `SpeciesPlug.lean` on ConeQuant's constants. -/
namespace CIRISHolon.Species.Copies

noncomputable section

/-- COPY of B16a stake 3.1. The cross residual of one species: GANTT.md:166's R_s. -/
def crossResidual (x t ZE ZB : ℝ) : ℝ := (x * ZE - ZB * t) / (ZB * t)

/-- COPY of B16a stake 3.1. EffectiveCone within a bound, species by species, against ONE c. -/
structure EffectiveConeWithin {S : Type*} (D : S → Fin 3 → Fin 3 → ℝ) (c : ℝ) (f : S → ℝ) : Prop where
  positive : 0 < c
  common : ∀ s i j, |D s i j - (if i = j then c^2 else 0)| ≤ f s

/-- L11. The bound form restricts to any part, each member keeping its own bound. -/
theorem within_restrict {S T : Type*} (ι : S → T) {D : T → Fin 3 → Fin 3 → ℝ} {c : ℝ}
    {f : T → ℝ} (h : EffectiveConeWithin D c f) :
    EffectiveConeWithin (fun s => D (ι s)) c (fun s => f (ι s)) :=
  ⟨h.positive, fun s i j => h.common (ι s) i j⟩

/-- L12. The bound form over `S ⊕ P` is the old set's AND the new poles', against ONE `c`. -/
theorem within_sum_iff {S P : Type*} (D : S ⊕ P → Fin 3 → Fin 3 → ℝ) (c : ℝ)
    (f : S ⊕ P → ℝ) :
    EffectiveConeWithin D c f ↔
      EffectiveConeWithin (fun s => D (Sum.inl s)) c (fun s => f (Sum.inl s)) ∧
      EffectiveConeWithin (fun p => D (Sum.inr p)) c (fun p => f (Sum.inr p)) := by
  constructor
  · intro h; exact ⟨within_restrict Sum.inl h, within_restrict Sum.inr h⟩
  · rintro ⟨h1, h2⟩
    refine ⟨h1.positive, ?_⟩
    rintro (s | p) i j
    · exact h1.common s i j
    · exact h2.common p i j

/-- L13. A member at a third of the pair's speed has cross residual `-8/9` (B16a J10
    restated on the copy): admitted, it forces every bound on its residual to be at
    least `8/9`. -/
theorem slow_member_eps (x t ZE ZB eps : ℝ) (he : 0 < ZE) (hb : 0 < ZB) (ht : 0 < t)
    (h : x / t = ZB / ZE / 9) (hc : |crossResidual x t ZE ZB| ≤ eps) : 8 / 9 ≤ eps := by
  have hx : x = ZB / ZE / 9 * t := (div_eq_iff ht.ne').mp h
  have hr : crossResidual x t ZE ZB = -(8 / 9) := by
    unfold crossResidual
    rw [hx]
    field_simp
    ring
  rw [hr, abs_neg, abs_of_pos (by norm_num : (0:ℝ) < 8 / 9)] at hc
  exact hc

end
end CIRISHolon.Species.Copies
