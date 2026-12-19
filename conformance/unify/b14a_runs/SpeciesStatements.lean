import b14a_runs.B14aCheck
import CIRISHolon.Species
import CIRISHolon.SpeciesCopies

/-! # B14a gate G4, generation 0: the statement instrument for L1 to L13

Run of the frozen stake `conformance/unify/B14A_SPECIES_STAKE.md` (frozen at 19c80c22),
section 8, G4, as amended by `B14A_SPECIES_AMENDMENT_1.md` (E1 to E5 are checked by
`SpeciesStatementsGen1.lean`, because a file that imports SpeciesGen1 cannot elaborate at
the generation-0 commit). Each line is `example : <staked type> := by with_reducible exact
@<fully qualified name>` (B14aCheck.lean); the staked type is section 3.1's text with the
binders written as `∀`. Frozen at the run's first commit. -/

open CIRISHolon.RelationalEndToEnd CIRISHolon.FinalThree Matrix
open CIRISHolon.Species CIRISHolon.Species.Copies

set_option linter.unusedVariables false

-- L1
#stmt_check "L1" CIRISHolon.Species.species_card : Fintype.card Species = 2
-- L2
#stmt_check "L2" CIRISHolon.Species.Species.forall_iff : ∀ (p : Species → Prop),
    (∀ s, p s) ↔ p Species.charged ∧ p Species.transverse
-- L3
#stmt_check "L3" CIRISHolon.Species.empty_cone_vacuous :
  ∀ (D : Empty → Fin 3 → Fin 3 → ℝ) (c : ℝ) (hc : 0 < c), EffectiveCone D c
-- L4
#stmt_check "L4" CIRISHolon.Species.species_cone_can_fail :
  ∃ (D : Species → Fin 3 → Fin 3 → ℝ), ¬ EffectiveCone D 1
-- L5
#stmt_check "L5" CIRISHolon.Species.charged_alone_not_cone : ∃ (D : Species → Fin 3 → Fin 3 → ℝ),
    (∀ i j, D Species.charged i j = if i = j then (1:ℝ)^2 else 0) ∧ ¬ EffectiveCone D 1
-- L6
#stmt_check "L6" CIRISHolon.Species.species_cone_iff_cross :
  ∀ (D : Species → Matrix (Fin 3) (Fin 3) ℝ)
    (t x : Species → ℝ) (ZE ZB : ℝ) (he : 0 < ZE) (hb : 0 < ZB)
    (ht : ∀ s, 0 < t s) (axis : ∀ s, D s 0 0 = x s / t s)
    (symm : ∀ s, (D s)ᵀ = D s)
    (cyc : ∀ s i j, D s (i+1) (j+1) = D s i j)
    (refl : ∀ s (k : Fin 3 → ℝ), cyclicQuad (D s 0 0) (D s 0 1) ![-k 0, k 1, k 2] =
      cyclicQuad (D s 0 0) (D s 0 1) k),
    EffectiveCone D (Real.sqrt (ZB / ZE)) ↔
      (x Species.charged * ZE = ZB * t Species.charged ∧
       x Species.transverse * ZE = ZB * t Species.transverse)
-- L7
#stmt_check "L7" CIRISHolon.Species.cone_restrict :
  ∀ {S T : Type _} (ι : S → T) {D : T → Fin 3 → Fin 3 → ℝ} {c : ℝ}
    (h : EffectiveCone D c), EffectiveCone (fun s => D (ι s)) c
-- L8
#stmt_check "L8" CIRISHolon.Species.cone_sum_iff :
  ∀ {S P : Type _} (D : S ⊕ P → Fin 3 → Fin 3 → ℝ) (c : ℝ),
    EffectiveCone D c ↔
      EffectiveCone (fun s => D (Sum.inl s)) c ∧ EffectiveCone (fun p => D (Sum.inr p)) c
-- L9
#stmt_check "L9" CIRISHolon.Species.cross_sum_iff :
  ∀ {S P : Type _} (t x : S ⊕ P → ℝ) (ZE ZB : ℝ),
    (∀ s, x s * ZE = ZB * t s) ↔
      (∀ s, x (Sum.inl s) * ZE = ZB * t (Sum.inl s)) ∧
      (∀ p, x (Sum.inr p) * ZE = ZB * t (Sum.inr p))
-- L10
#stmt_check "L10" CIRISHolon.Species.finite_uniform :
  ∀ {S : Type _} [Fintype S] (g : S → ℝ), ∃ F : ℝ, ∀ s, g s ≤ F
-- L11
#stmt_check "L11" CIRISHolon.Species.Copies.within_restrict :
  ∀ {S T : Type _} (ι : S → T) {D : T → Fin 3 → Fin 3 → ℝ} {c : ℝ}
    {f : T → ℝ} (h : CIRISHolon.Species.Copies.EffectiveConeWithin D c f),
    CIRISHolon.Species.Copies.EffectiveConeWithin (fun s => D (ι s)) c (fun s => f (ι s))
-- L12
#stmt_check "L12" CIRISHolon.Species.Copies.within_sum_iff :
  ∀ {S P : Type _} (D : S ⊕ P → Fin 3 → Fin 3 → ℝ) (c : ℝ) (f : S ⊕ P → ℝ),
    CIRISHolon.Species.Copies.EffectiveConeWithin D c f ↔
      CIRISHolon.Species.Copies.EffectiveConeWithin (fun s => D (Sum.inl s)) c (fun s => f (Sum.inl s)) ∧
      CIRISHolon.Species.Copies.EffectiveConeWithin (fun p => D (Sum.inr p)) c (fun p => f (Sum.inr p))
-- L13
#stmt_check "L13" CIRISHolon.Species.Copies.slow_member_eps :
  ∀ (x t ZE ZB eps : ℝ) (he : 0 < ZE) (hb : 0 < ZB) (ht : 0 < t)
    (h : x / t = ZB / ZE / 9)
    (hc : |CIRISHolon.Species.Copies.crossResidual x t ZE ZB| ≤ eps), 8 / 9 ≤ eps

#stmt_count
