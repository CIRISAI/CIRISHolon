import b14a_runs.B14aCheck
import b14a_runs.SpeciesGen1

/-! # B14a gate G4, generation 1: the statement instrument for E1 to E5

Run of the frozen stake `conformance/unify/B14A_SPECIES_STAKE.md` (frozen at 19c80c22),
section 8, G4, as amended by `B14A_SPECIES_AMENDMENT_1.md`. Committed in the generation-0
commit, before `SpeciesGen1.lean` exists; at that commit its import is absent and the file
cannot elaborate (every E statement absent, as section 3.2 has it). At the generation-1
commit `local_route.sh` compiles `SpeciesGen1.lean` to the module `b14a_runs.SpeciesGen1`
first. Each line is `example : <staked type> := by with_reducible exact @<name>`. -/

open CIRISHolon.RelationalEndToEnd CIRISHolon.FinalThree Matrix
open CIRISHolon.Species

set_option linter.unusedVariables false

-- E1
#stmt_check "E1" gen1_to_gen0 :
  ∀ {D : Species1 → Fin 3 → Fin 3 → ℝ} {c : ℝ} (h : EffectiveCone D c),
    EffectiveCone (fun s => D (Sum.inl s)) c
-- E2
#stmt_check "E2" gen1_iff :
  ∀ (D : Species1 → Fin 3 → Fin 3 → ℝ) (c : ℝ),
    EffectiveCone D c ↔ EffectiveCone (fun s => D (Sum.inl s)) c ∧ EffectiveCone (fun p => D (Sum.inr p)) c
-- E3
#stmt_check "E3" gen1_cone_iff_cross :
  ∀ (D : Species1 → Matrix (Fin 3) (Fin 3) ℝ)
    (t x : Species1 → ℝ) (ZE ZB : ℝ) (he : 0 < ZE) (hb : 0 < ZB)
    (ht : ∀ s, 0 < t s) (axis : ∀ s, D s 0 0 = x s / t s)
    (symm : ∀ s, (D s)ᵀ = D s)
    (cyc : ∀ s i j, D s (i+1) (j+1) = D s i j)
    (refl : ∀ s (k : Fin 3 → ℝ), cyclicQuad (D s 0 0) (D s 0 1) ![-k 0, k 1, k 2] =
      cyclicQuad (D s 0 0) (D s 0 1) k),
    EffectiveCone D (Real.sqrt (ZB / ZE)) ↔
      (x (Sum.inl Species.charged) * ZE = ZB * t (Sum.inl Species.charged) ∧
       x (Sum.inl Species.transverse) * ZE = ZB * t (Sum.inl Species.transverse) ∧
       x (Sum.inr Probe.p) * ZE = ZB * t (Sum.inr Probe.p))
-- E4
#stmt_check "E4" gen1_card : Fintype.card Species1 = 3
-- E5 (the definition Species1.reader and the theorem on it)
#stmt_check "E5" gen1_reader : ∀ s : Species1, Species1.reader s = Reader.forcedFixedStart

#stmt_count
