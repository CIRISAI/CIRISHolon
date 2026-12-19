import b14a_runs.B14aCheck
import CIRISHolon.SpeciesPlug

/-! # B14a gate G4, the PLUG pair: the statement instrument for section 3.3

Run of the frozen stake `conformance/unify/B14A_SPECIES_STAKE.md` (frozen at 19c80c22),
section 8, G4, as amended by `B14A_SPECIES_AMENDMENT_1.md` (the command) and
`B14A_SPECIES_AMENDMENT_4.md` (this third file, its bar 20 = 13 + 5 + 2 at the PLUG commit).
Committed alone, before `lean/CIRISHolon/SpeciesPlug.lean` exists; at that commit its import
is absent and the file cannot elaborate. At the PLUG commit `local_route.sh` compiles
`SpeciesPlug.lean` to its module first. Each line is
`example : <staked type> := by with_reducible exact @<name>`, the staked type being section
3.3's text with the binders written as `∀`, on ConeQuant's own constants. -/

open CIRISHolon.RelationalEndToEnd CIRISHolon.FinalThree Matrix
open CIRISHolon.Species CIRISHolon.ConeQuant

set_option linter.unusedVariables false

-- PLUG1 (section 3.3, species_cone_within)
#stmt_check "PLUG1" CIRISHolon.Species.Plug.species_cone_within :
  ∀ (D : Species → Matrix (Fin 3) (Fin 3) ℝ)
    (t x : Species → ℝ) (ZE ZB : ℝ) (eps da ds dc dr : Species → ℝ)
    (he : 0 < ZE) (hb : 0 < ZB) (ht : ∀ s, 0 < t s)
    (cross : ∀ s, |crossResidual (x s) (t s) ZE ZB| ≤ eps s)
    (axis : ∀ s, |D s 0 0 - x s / t s| ≤ da s)
    (symm : ∀ s i j, |D s i j - D s j i| ≤ ds s)
    (cyc : ∀ s i j, |D s (i+1) (j+1) - D s i j| ≤ dc s)
    (refl : ∀ s (k : Fin 3 → ℝ), |quad (D s) ![-k 0, k 1, k 2] - quad (D s) k| ≤
      dr s * (k 0 ^ 2 + k 1 ^ 2 + k 2 ^ 2)),
    EffectiveConeWithin D (Real.sqrt (ZB / ZE))
      (fun s => coneBound (ZB / ZE) (eps s) (da s) (ds s) (dc s) (dr s))

-- PLUG2 (section 3.3, species_cone_within_uniform)
#stmt_check "PLUG2" CIRISHolon.Species.Plug.species_cone_within_uniform :
  ∀ (D : Species → Matrix (Fin 3) (Fin 3) ℝ)
    (t x : Species → ℝ) (ZE ZB : ℝ) (eps da ds dc dr : Species → ℝ)
    (he : 0 < ZE) (hb : 0 < ZB) (ht : ∀ s, 0 < t s)
    (cross : ∀ s, |crossResidual (x s) (t s) ZE ZB| ≤ eps s)
    (axis : ∀ s, |D s 0 0 - x s / t s| ≤ da s)
    (symm : ∀ s i j, |D s i j - D s j i| ≤ ds s)
    (cyc : ∀ s i j, |D s (i+1) (j+1) - D s i j| ≤ dc s)
    (refl : ∀ s (k : Fin 3 → ℝ), |quad (D s) ![-k 0, k 1, k 2] - quad (D s) k| ≤
      dr s * (k 0 ^ 2 + k 1 ^ 2 + k 2 ^ 2)) (F : ℝ)
    (hF : ∀ s, coneBound (ZB / ZE) (eps s) (da s) (ds s) (dc s) (dr s) ≤ F),
    EffectiveConeWithin D (Real.sqrt (ZB / ZE)) (fun _ => F)

#stmt_count
