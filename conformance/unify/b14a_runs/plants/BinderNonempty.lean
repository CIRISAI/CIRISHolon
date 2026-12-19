import b14a_runs.B14aCheck
import CIRISHolon.SpeciesCopies

/-! # B14a gate G5 plant (the binder check MUST list `[Nonempty S]`)

Stake section 8, G5: a copy of `cone_within`'s signature with `[Nonempty S]` added, proof
`sorry`, in this plant file only. Nonzero in the binder list. ConeQuant is not on this
branch: the signature is copied from `lean/CIRISHolon/ConeQuant.lean` at fwd-base commit
11ef6b31 (lines 173 to 183, read there read-only), with ConeQuant's `quad` (:27) and
`coneBound` (:30) copied below and `crossResidual`, `EffectiveConeWithin` taken from
`SpeciesCopies.lean` (the B16a section 3.1 copies). BLOCKS PLUG if the binder check does
not list the plant's binder. -/

namespace B14aPlant.G5
open CIRISHolon.Species.Copies

/-- COPY of ConeQuant.lean:27 at fwd-base 11ef6b31, for this plant only. -/
def quad (C : Matrix (Fin 3) (Fin 3) ℝ) (k : Fin 3 → ℝ) : ℝ := ∑ i, ∑ j, k i * C i j * k j

/-- COPY of ConeQuant.lean:30 at fwd-base 11ef6b31, for this plant only. -/
noncomputable def coneBound (c2 eps da ds dc dr : ℝ) : ℝ := max (c2 * eps + da + dc) ((dr + ds) / 2 + dc)

theorem cone_within_planted {S : Type*} [Nonempty S] (D : S → Matrix (Fin 3) (Fin 3) ℝ)
    (t x : S → ℝ) (ZE ZB : ℝ) (eps da ds dc dr : S → ℝ)
    (he : 0 < ZE) (hb : 0 < ZB) (ht : ∀ s, 0 < t s)
    (cross : ∀ s, |crossResidual (x s) (t s) ZE ZB| ≤ eps s)
    (axis : ∀ s, |D s 0 0 - x s / t s| ≤ da s)
    (symm : ∀ s i j, |D s i j - D s j i| ≤ ds s)
    (cyc : ∀ s i j, |D s (i+1) (j+1) - D s i j| ≤ dc s)
    (refl : ∀ s (k : Fin 3 → ℝ), |quad (D s) ![-k 0, k 1, k 2] - quad (D s) k| ≤
      dr s * (k 0 ^ 2 + k 1 ^ 2 + k 2 ^ 2)) :
    EffectiveConeWithin D (Real.sqrt (ZB / ZE))
      (fun s => coneBound (ZB / ZE) (eps s) (da s) (ds s) (dc s) (dr s)) := by
  sorry

end B14aPlant.G5

#binders B14aPlant.G5.cone_within_planted
