/-
CIRISHolon.HeldRatio: what a pump holds, and what it depends on.

A beat is a linear map `M` on a thing's flavour vector. A pump of strength `a`
puts back a share `a` of the whole vector `v` after each beat:
`f <- (1 - a) M f + a v`. The state the pump holds is the fixed point.

PROVED:

  * `held_iff`              `f` is held exactly when
                            `(1 + ((1 - a) / a) (1 - M)) f = v`: the beat and the
                            pump enter through `((1 - a) / a) (1 - M)` alone.
  * `held_eq`               Where that map has an inverse, the held state is
                            its inverse on `v`, and there is one.
  * `first_order_ratio`     For a beat that removes `ε G`, `M = 1 - ε G`, the map
                            is `1 + (1 - a) (ε / a) G`: the beat's strength over
                            the pump's.
  * `same_ratio_same_held`  Two beats `1 - ε G` and `1 - ε' G` under pumps `a`
                            and `a'` with `(1 - a) ε / a = (1 - a') ε' / a'` hold
                            the same state.

The run: CELL-BEAT-2's pilots off the staked point
(`conformance/unify/cell_beat2/pilot_pump/`). With the turn, the read and the
pump all doubled the wall's share moves by `1.6 %` to `2.0 %`: the factor
`1 - a` and the beat's second order.
-/
import Mathlib.LinearAlgebra.Matrix.NonsingularInverse
import Mathlib.Tactic

namespace CIRISHolon.HeldRatio

open Matrix

variable {n : Type*} [Fintype n] [DecidableEq n] {K : Type*} [Field K]

/-- The pump's fixed point, written with what the beat removes. -/
theorem held_iff (M : Matrix n n K) (a : K) (ha : a ≠ 0) (f v : n → K) :
    f = (1 - a) • (M *ᵥ f) + a • v ↔
      ((1 : Matrix n n K) + ((1 - a) / a) • (1 - M)) *ᵥ f = v := by
  rw [add_mulVec, one_mulVec, smul_mulVec_assoc, sub_mulVec, one_mulVec]
  constructor
  · intro h
    have h2 : a • v = f - (1 - a) • (M *ᵥ f) := by
      rw [eq_sub_iff_add_eq']; exact h.symm
    have h3 : v = a⁻¹ • (f - (1 - a) • (M *ᵥ f)) := by
      rw [← h2, smul_smul, inv_mul_cancel₀ ha, one_smul]
    rw [h3]
    funext i
    simp only [Pi.add_apply, Pi.smul_apply, Pi.sub_apply, smul_eq_mul]
    field_simp
    ring
  · intro h
    rw [← h]
    funext i
    simp only [Pi.add_apply, Pi.smul_apply, Pi.sub_apply, smul_eq_mul]
    field_simp
    ring

/-- Where the map has an inverse the held state is its inverse on the whole vector. -/
theorem held_eq (M : Matrix n n K) (a : K) (ha : a ≠ 0) (f v : n → K)
    (hU : IsUnit ((1 : Matrix n n K) + ((1 - a) / a) • (1 - M)).det)
    (h : f = (1 - a) • (M *ᵥ f) + a • v) :
    f = ((1 : Matrix n n K) + ((1 - a) / a) • (1 - M))⁻¹ *ᵥ v := by
  have h' := (held_iff M a ha f v).mp h
  rw [← h', mulVec_mulVec, nonsing_inv_mul _ hU, one_mulVec]

omit [Fintype n] in
/-- A beat that removes `ε G` enters with the pump as `(1 - a) (ε / a)`. -/
theorem first_order_ratio (G : Matrix n n K) (a ε : K) :
    (1 : Matrix n n K) + ((1 - a) / a) • (1 - (1 - ε • G)) = 1 + ((1 - a) * (ε / a)) • G := by
  rw [sub_sub_cancel, smul_smul]
  congr 2
  ring

/-- Two beats and two pumps at one ratio hold the same state. -/
theorem same_ratio_same_held (G : Matrix n n K) (a a' ε ε' : K) (ha : a ≠ 0) (ha' : a' ≠ 0)
    (hr : (1 - a) * (ε / a) = (1 - a') * (ε' / a')) (f f' v : n → K)
    (hU : IsUnit ((1 : Matrix n n K) + ((1 - a) * (ε / a)) • G).det)
    (h : f = (1 - a) • ((1 - ε • G) *ᵥ f) + a • v)
    (h' : f' = (1 - a') • ((1 - ε' • G) *ᵥ f') + a' • v) : f = f' := by
  have e := (held_iff _ a ha f v).mp h
  have e' := (held_iff _ a' ha' f' v).mp h'
  rw [first_order_ratio] at e e'
  rw [← hr] at e'
  have hf : f = ((1 : Matrix n n K) + ((1 - a) * (ε / a)) • G)⁻¹ *ᵥ v := by
    rw [← e, mulVec_mulVec, nonsing_inv_mul _ hU, one_mulVec]
  have hf' : f' = ((1 : Matrix n n K) + ((1 - a) * (ε / a)) • G)⁻¹ *ᵥ v := by
    rw [← e', mulVec_mulVec, nonsing_inv_mul _ hU, one_mulVec]
  rw [hf, hf']

end CIRISHolon.HeldRatio
