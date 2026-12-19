import b14a_runs.B14aCheck
import CIRISHolon.Species
import CIRISHolon.ConeQuant

/-! # B14a gate G5: the binder instrument

Run of the frozen stake `conformance/unify/B14A_SPECIES_STAKE.md` (frozen at 19c80c22),
sections 3.3, 4.3 and 8 (G5). `#binders` (B14aCheck.lean) prints every instance-implicit
binder of a built constant and whether its type mentions the `S` binder.

Run always: `finite_uniform` (known positive, `[Fintype S]`) and `cone_sum_iff` (known
negative, none). Run on `CIRISHolon.ConeQuant.cone_within` and `cone_within_uniform`: on this
branch ConeQuant.lean is not in the built library, and the command prints ABSENT for them.
The fixed terms at `Bare` (section 3.3) are written only when ConeQuant is in the built
library of the run's commit; here PLUG's branch is NOT-DECIDED and they are not written. -/

#binders CIRISHolon.Species.finite_uniform
#binders CIRISHolon.Species.cone_sum_iff
#binders CIRISHolon.ConeQuant.cone_within
#binders CIRISHolon.ConeQuant.cone_within_uniform

/-! ## The fixed terms at `Bare` (stake sections 3.3 and 4.3; `B14A_SPECIES_AMENDMENT_4.md` item 4)

Added at the PLUG commit, after ConeQuant reached this branch (merge of main, 3904cb58); the
`#binders` lines above on `CIRISHolon.ConeQuant.*` now find the built constants. `Bare` has
one constructor and no `deriving`: no `Nonempty`, `Fintype` or `DecidableEq` instance. The
proofs are section 4.3's fixed terms, written once. -/

namespace B14aBare
open CIRISHolon.RelationalEndToEnd CIRISHolon.FinalThree Matrix CIRISHolon.ConeQuant

inductive Bare where | b

theorem bare_cone_within (D : Bare → Matrix (Fin 3) (Fin 3) ℝ)
    (t x : Bare → ℝ) (ZE ZB : ℝ) (eps da ds dc dr : Bare → ℝ)
    (he : 0 < ZE) (hb : 0 < ZB) (ht : ∀ s, 0 < t s)
    (cross : ∀ s, |crossResidual (x s) (t s) ZE ZB| ≤ eps s)
    (axis : ∀ s, |D s 0 0 - x s / t s| ≤ da s)
    (symm : ∀ s i j, |D s i j - D s j i| ≤ ds s)
    (cyc : ∀ s i j, |D s (i+1) (j+1) - D s i j| ≤ dc s)
    (refl : ∀ s (k : Fin 3 → ℝ), |quad (D s) ![-k 0, k 1, k 2] - quad (D s) k| ≤
      dr s * (k 0 ^ 2 + k 1 ^ 2 + k 2 ^ 2)) :
    EffectiveConeWithin D (Real.sqrt (ZB / ZE))
      (fun s => coneBound (ZB / ZE) (eps s) (da s) (ds s) (dc s) (dr s)) :=
  cone_within D t x ZE ZB eps da ds dc dr he hb ht cross axis symm cyc refl

theorem bare_cone_within_uniform (D : Bare → Matrix (Fin 3) (Fin 3) ℝ)
    (t x : Bare → ℝ) (ZE ZB : ℝ) (eps da ds dc dr : Bare → ℝ)
    (he : 0 < ZE) (hb : 0 < ZB) (ht : ∀ s, 0 < t s)
    (cross : ∀ s, |crossResidual (x s) (t s) ZE ZB| ≤ eps s)
    (axis : ∀ s, |D s 0 0 - x s / t s| ≤ da s)
    (symm : ∀ s i j, |D s i j - D s j i| ≤ ds s)
    (cyc : ∀ s i j, |D s (i+1) (j+1) - D s i j| ≤ dc s)
    (refl : ∀ s (k : Fin 3 → ℝ), |quad (D s) ![-k 0, k 1, k 2] - quad (D s) k| ≤
      dr s * (k 0 ^ 2 + k 1 ^ 2 + k 2 ^ 2)) (F : ℝ)
    (hF : ∀ s, coneBound (ZB / ZE) (eps s) (da s) (ds s) (dc s) (dr s) ≤ F) :
    EffectiveConeWithin D (Real.sqrt (ZB / ZE)) (fun _ => F) :=
  cone_within_uniform D t x ZE ZB eps da ds dc dr he hb ht cross axis symm cyc refl F hF

end B14aBare
