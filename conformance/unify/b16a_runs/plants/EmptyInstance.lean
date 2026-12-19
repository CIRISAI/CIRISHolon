import CIRISHolon.ContactEndToEnd

/-! THE PLANT of gate G5 (B16a CONE-WITHIN). The conclusion of `cone_within` over `S = Empty`, proved by
elimination with no hypothesis used: it says nothing of any matrix. `work_count.mjs` must report it as
0 members, vacuous. It lives outside the library and is checked alone: from `lean/`,
`lake env lean ../conformance/unify/b16a_runs/plants/EmptyInstance.lean`.

The stake calls it an `example`; it carries a name here only because `#check` needs one to read. -/
namespace B16aPlant

open Matrix

/-- A copy of the staked predicate (section 3.1), so the plant needs nothing of the library under test. -/
structure EffectiveConeWithin {S : Type*} (D : S → Fin 3 → Fin 3 → ℝ) (c : ℝ) (f : S → ℝ) : Prop where
  positive : 0 < c
  common : ∀ s i j, |D s i j - (if i = j then c^2 else 0)| ≤ f s

theorem empty_instance (D : Empty → Matrix (Fin 3) (Fin 3) ℝ) (f : Empty → ℝ) :
    EffectiveConeWithin D (Real.sqrt (1 / 1)) f :=
  ⟨by norm_num, nofun⟩

end B16aPlant

set_option pp.funBinderTypes true
#check B16aPlant.empty_instance
