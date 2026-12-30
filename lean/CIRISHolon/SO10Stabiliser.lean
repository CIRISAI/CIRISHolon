/-
CIRISHolon.SO10Stabiliser: the 2,592 maps of `SO10Forced.all_maps_per_state` are exactly the stabiliser of the
charge assignment, and that stabiliser is the product of the symmetric groups on the seven charge levels, of sizes
1, 3, 3, 2, 3, 3, 1.

  * `level` : the charge level of a state, `readQ6 s = 2 * level s - 6` (`readQ6_eq_level`), so two states have
    one read charge exactly when they have one level (`readQ6_eq_iff`);
  * `levelStab` : the subgroup of permutations of the sixteen that keep every level;
  * `matches_iff_mem_levelStab` : a permutation reproduces the read charge on every state
    (`SO10ForcedOwed.matchesPerState`) iff it is in `levelStab`;
  * `levelStabEquiv` : `levelStab ≃* Π i : Fin 7, Perm {s // level s = i}`, the product of symmetric groups;
  * `level_sizes` : the seven levels have sizes 1, 3, 3, 2, 3, 3, 1;
  * `card_levelStab` : the subgroup's order is 2,592 = 1! 3! 3! 2! 3! 3! 1!, and the per-state matches are its
    elements (`matches_finset_eq`), which gives `all_maps_per_state` again from the product.

Nothing here is `sorry`, a new axiom or `native_decide`.
-/
import CIRISHolon.SO10Forced

namespace CIRISHolon.SO10Stabiliser

open CIRISHolon.Forced CIRISHolon.SO10ForcedDraft CIRISHolon.SO10ForcedOwed Equiv
open scoped Fin.NatCast

/-- The charge level of a state: three times the beat bit plus the number of corner bits on. -/
def level (s : State) : Fin 7 :=
  ((3 * s.2.2.2.toNat + s.1.toNat + s.2.1.toNat + s.2.2.1.toNat : ℕ) : Fin 7)

theorem readQ6_eq_level : ∀ s : State, readQ6 s = 2 * ((level s : ℕ) : ℤ) - 6 := by decide

theorem readQ6_eq_iff : ∀ s t : State, readQ6 s = readQ6 t ↔ level s = level t := by decide

/-- The seven levels have sizes 1, 3, 3, 2, 3, 3, 1. -/
theorem level_sizes :
    (List.ofFn fun i : Fin 7 => Fintype.card {s : State // level s = i}) = [1, 3, 3, 2, 3, 3, 1] := by
  decide

/-- **The stabiliser of the charge assignment**: the permutations of the sixteen that keep every level. -/
def levelStab : Subgroup (Perm State) where
  carrier := {e | ∀ s, level (e s) = level s}
  mul_mem' := by
    intro a b ha hb s
    simp only [Set.mem_setOf_eq] at ha hb
    show level (a (b s)) = level s
    rw [ha, hb]
  one_mem' := fun s => rfl
  inv_mem' := by
    intro a ha s
    simp only [Set.mem_setOf_eq] at ha
    have h : level (a (a.symm s)) = level (a⁻¹ s) := ha (a⁻¹ s)
    rw [Equiv.apply_symm_apply] at h
    exact h.symm

theorem mem_levelStab (e : Perm State) : e ∈ levelStab ↔ ∀ s, level (e s) = level s := Iff.rfl

instance instDecMemLevelStab : DecidablePred (· ∈ levelStab) := fun e =>
  decidable_of_iff _ (mem_levelStab e).symm

/-- **A permutation reproduces the read charge on every state iff it is in the stabiliser.** -/
theorem matches_iff_mem_levelStab (e : Perm State) : matchesPerState e ↔ e ∈ levelStab := by
  have hc : ∀ s, chargeVia e s = readQ6 (e s) := fun s => (readQ6_is_code_charge (e s)).symm
  simp only [matchesPerState, hc, mem_levelStab, readQ6_eq_iff]

/-- The 2,592 maps, as a finset, are the stabiliser's elements. -/
theorem matches_finset_eq :
    (Finset.univ.filter fun e : Perm State => matchesPerState e) =
      (Finset.univ.filter fun e : Perm State => e ∈ levelStab) := by
  apply Finset.filter_congr
  intro e _
  exact matches_iff_mem_levelStab e

/-- **The stabiliser is the product of the symmetric groups on the levels.** -/
def levelStabEquiv : levelStab ≃* ((i : Fin 7) → Perm {s : State // level s = i}) where
  toFun e i := Perm.subtypePerm (e : Perm State) fun s => by
    show level ((e : Perm State) s) = i ↔ level s = i
    rw [e.2 s]
  invFun g := ⟨DomMulAct.stabilizerEquiv_invFun_aux g, fun s =>
    DomMulAct.comp_stabilizerEquiv_invFun g s⟩
  left_inv e := by
    apply Subtype.ext
    exact Equiv.ext fun s => rfl
  right_inv g := by
    funext i
    apply Equiv.ext
    intro a
    apply Subtype.ext
    exact DomMulAct.stabilizerEquiv_invFun_eq g a.2
  map_mul' _ _ := rfl

/-- The order of the stabiliser is `1! 3! 3! 2! 3! 3! 1! = 2592`. -/
theorem card_levelStab : Fintype.card levelStab = 2592 := by
  rw [Fintype.card_congr levelStabEquiv.toEquiv, Fintype.card_pi]
  simp only [Fintype.card_perm]
  decide

/-- The count of `all_maps_per_state`, read off the product of symmetric groups. -/
theorem all_maps_per_state_from_product :
    (Finset.univ.filter fun e : Perm State => matchesPerState e).card = Fintype.card levelStab := by
  rw [matches_finset_eq, ← Fintype.card_subtype]

/-- `all_maps_per_state`'s 2,592, from the stabiliser and the product. -/
theorem all_maps_per_state_2592 :
    (Finset.univ.filter fun e : Perm State => matchesPerState e).card = 2592 := by
  rw [all_maps_per_state_from_product, card_levelStab]

end CIRISHolon.SO10Stabiliser
