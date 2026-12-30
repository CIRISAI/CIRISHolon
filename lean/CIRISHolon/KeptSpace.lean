/-
CIRISHolon.KeptSpace — what a finite space of states costs, and which way.

A solve takes the lowest energy over the states it keeps. This file proves
what the kernel's solves stand on when the space of states is widened:

* `lowest_anti` — a wider space never raises the lowest energy.
* `lowest_reaches` — when the spaces grow and leave no state out, the lowest
  energy over them comes as near the true one as asked, and stays there. What
  a finite space leaves is a debt that widening pays, not a constant.
* `gain_nonneg`, `bond_le` — two bodies solved together stand in each other's
  functions. A body gains by that, and the bond read against the bodies alone
  is at least as deep as the bond read against the bodies in the pair's space,
  by exactly the two gains (`bond_split`).
* `bond_error` — the bond's own error is the pair's debt less the two bodies'
  debts. Nothing here gives it a sign: a bond read in a finite space bounds
  the true bond on neither side, so it is reported with its space.
* `gain_le_debt` — a body gains no more than its own debt, so the two ways of
  a bond meet where the space leaves nothing out.

No `sorry`, no new axiom, no `native_decide`.
-/
import Mathlib.Data.Real.Basic
import Mathlib.Algebra.Order.Archimedean.Real.Basic
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.Ring

namespace CIRISHolon.KeptSpace

open Set

variable {X : Type*}

/-- The lowest energy over the states a solve keeps. -/
noncomputable def lowest (E : X → ℝ) (K : Set X) : ℝ := sInf (E '' K)

/-- **A wider space never raises the lowest energy.** -/
theorem lowest_anti (E : X → ℝ) {K L : Set X} (hK : K.Nonempty) (hKL : K ⊆ L)
    (hb : BddBelow (E '' L)) : lowest E L ≤ lowest E K :=
  csInf_le_csInf hb (hK.image E) (image_mono hKL)

/-- The lowest energy of a space lies at or under every state it keeps. -/
theorem lowest_le (E : X → ℝ) {K : Set X} (hb : BddBelow (E '' K)) {x : X} (hx : x ∈ K) :
    lowest E K ≤ E x :=
  csInf_le hb (mem_image_of_mem E hx)

/-- **Growing spaces that leave no state out reach the true lowest energy**, to
    any nearness asked, and stay within it from there on. -/
theorem lowest_reaches (E : X → ℝ) (K : ℕ → Set X) (h0 : (K 0).Nonempty)
    (hm : ∀ n, K n ⊆ K (n + 1)) (hall : ∀ x, ∃ n, x ∈ K n)
    (hb : BddBelow (range E)) (ε : ℝ) (hε : 0 < ε) :
    ∃ N, ∀ n, N ≤ n → lowest E univ ≤ lowest E (K n) ∧ lowest E (K n) < lowest E univ + ε := by
  have mono : ∀ m n, m ≤ n → K m ⊆ K n := by
    intro m n hmn
    induction hmn with
    | refl => exact Subset.rfl
    | step _ ih => exact ih.trans (hm _)
  have hne : ∀ n, (K n).Nonempty := fun n => h0.mono (mono 0 n (Nat.zero_le n))
  have hbu : BddBelow (E '' univ) := by rwa [image_univ]
  have hbK : ∀ n, BddBelow (E '' K n) := fun n => hbu.mono (image_mono (subset_univ _))
  have hu : (E '' (univ : Set X)).Nonempty := ((h0.mono (subset_univ _)).image E)
  obtain ⟨y, ⟨x, _, rfl⟩, hy⟩ := exists_lt_of_csInf_lt hu
    (show sInf (E '' univ) < lowest E univ + ε by
      have : lowest E univ = sInf (E '' univ) := rfl
      linarith)
  obtain ⟨N, hN⟩ := hall x
  refine ⟨N, fun n hn => ⟨lowest_anti E (hne n) (subset_univ _) hbu, ?_⟩⟩
  exact lt_of_le_of_lt (lowest_le E (hbK n) (mono N n hn hN)) hy

/-! ### Two bodies in each other's functions -/

/-- What a body gains when its space `K` is widened by the other's functions
    to `L`. -/
noncomputable def gain (E : X → ℝ) (K L : Set X) : ℝ := lowest E K - lowest E L

theorem gain_nonneg (E : X → ℝ) {K L : Set X} (hK : K.Nonempty) (hKL : K ⊆ L)
    (hb : BddBelow (E '' L)) : 0 ≤ gain E K L := by
  have := lowest_anti E hK hKL hb
  unfold gain
  linarith

/-- The bond as solved, against the bodies in their own spaces, is the bond
    against the bodies in the pair's space less the two gains. -/
theorem bond_split (pair : ℝ) (EA EB : X → ℝ) (KA KB L : Set X) :
    pair - lowest EA KA - lowest EB KB =
      (pair - lowest EA L - lowest EB L) - (gain EA KA L + gain EB KB L) := by
  unfold gain
  ring

/-- **The bond as solved is never the shallower of the two.** -/
theorem bond_le (pair : ℝ) (EA EB : X → ℝ) {KA KB L : Set X}
    (hA : KA.Nonempty) (hB : KB.Nonempty) (hAL : KA ⊆ L) (hBL : KB ⊆ L)
    (hbA : BddBelow (EA '' L)) (hbB : BddBelow (EB '' L)) :
    pair - lowest EA KA - lowest EB KB ≤ pair - lowest EA L - lowest EB L := by
  have h1 := gain_nonneg EA hA hAL hbA
  have h2 := gain_nonneg EB hB hBL hbB
  rw [bond_split pair EA EB KA KB L]
  linarith

/-- What a finite space leaves of a body's lowest energy: its debt. -/
noncomputable def debt (E : X → ℝ) (K : Set X) : ℝ := lowest E K - lowest E univ

theorem debt_nonneg (E : X → ℝ) {K : Set X} (hK : K.Nonempty) (hb : BddBelow (range E)) :
    0 ≤ debt E K := by
  have := lowest_anti E hK (subset_univ K) (by rwa [image_univ])
  unfold debt
  linarith

/-- **The bond's error is the pair's debt less the two bodies' debts.** Each
    debt has a sign and the difference has none. -/
theorem bond_error {Y : Type*} (EP : Y → ℝ) (EA EB : X → ℝ) (KP : Set Y) (KA KB : Set X) :
    (lowest EP KP - lowest EA KA - lowest EB KB)
        - (lowest EP univ - lowest EA univ - lowest EB univ) =
      debt EP KP - debt EA KA - debt EB KB := by
  unfold debt
  ring

/-- **What a body gains is never more than what its own space still owes.**
    By `lowest_reaches` the debt goes to nothing as the space grows, so the
    two ways of a bond go to one limit. -/
theorem gain_le_debt (E : X → ℝ) {K L : Set X} (hL : L.Nonempty) (hb : BddBelow (range E)) :
    gain E K L ≤ debt E K := by
  have := lowest_anti E hL (subset_univ L) (by rwa [image_univ])
  unfold gain debt
  linarith

end CIRISHolon.KeptSpace
