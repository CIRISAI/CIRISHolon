/-
CIRISHolon.SharedThree — what three occupants hold beyond their pairs is one shared bit.

Theorem 2.30 of the paper "One walk" gives three occupants of a cell two states whose
pairs are equal and whose kept readers hold different records (`LocalState.lean`). This
file names those states by `SharedBit.lean`: they are one bit that the three hold
together, and the two states differ by one sign, at any one of the three.

* `even_mixture`, `odd_mixture` — the read on the spin and on the walk at one place. The
  two mixtures are the tables that the shared bit has after the change at each occupant:
  the even one, and the odd one, which a sign at one occupant gives.
* `one_label` — the read on the walk at every place. The state `|f⟩ + c |h⟩` holds the
  shared bit before the change: a list of three modes has a part in it only where all
  three carry one label.
* `sign_at_one` — a sign at any one occupant's label turns `|f⟩ + |h⟩` into `|f⟩ − |h⟩`.
* `allowed_iff` — and a word of the walk is allowed exactly where its five parts hold one
  bit together: the shared bit's two values add up after the change at every part.
* `walk_is_fourth` — so the walk's own two signs are the fourth beside the three of the
  spins: together they say the parity that the three hold and that no two of them show.

No `sorry`, no new axiom, no `native_decide`.
-/
import CIRISHolon.LocalState
import CIRISHolon.SharedBit
import CIRISHolon.StraightLine

namespace CIRISHolon.SharedThree

open Matrix CIRISHolon.LocalStateDraft CIRISHolon.SharedBit

/-! ### The even and the odd mixture -/

lemma parity_parB (β : Fin 3 → Bool) : parity β = if parB β then -1 else 1 := by
  have h : ∀ x y z : Bool, SharedBit.sign x * SharedBit.sign y * SharedBit.sign z =
      if xor x (xor y z) then -1 else 1 := by
    intro x y z
    cases x <;> cases y <;> cases z <;> simp [SharedBit.sign]
  simpa only [parity, Fin.prod_univ_three, parB] using h (β 0) (β 1) (β 2)

lemma even_parB (β : Fin 3 → Bool) : even β = if parB β = false then 1 / 4 else 0 := by
  rw [even, parity_parB, Fintype.card_fin]
  cases parB β <;> norm_num

lemma odd_parB (β : Fin 3 → Bool) : odd β = if parB β = true then 1 / 4 else 0 := by
  rw [odd, parity_parB, Fintype.card_fin]
  cases parB β <;> norm_num

/-- **The even mixture is the shared bit's own table after the change**, laid on the
    walk's modes inside the exchange sector. -/
theorem even_mixture (ε : Sign) :
    rhoPar ε false = (6 : ℂ) • ∑ β : Fin 3 → Bool, ((even β : ℝ) : ℂ) •
      (sectorProj ε * stdBasisMatrix (wb β) (wb β) 1 * sectorProj ε) := by
  rw [rhoPar, Finset.smul_sum, Finset.smul_sum]
  refine Finset.sum_congr rfl fun β _ => ?_
  rw [even_parB]
  by_cases h : parB β = false
  · rw [if_pos h, if_pos h, smul_smul]
    congr 1
    push_cast
    norm_num
  · rw [if_neg h, if_neg h]
    simp

/-- **The odd mixture is its table with a sign at one occupant.** -/
theorem odd_mixture (ε : Sign) :
    rhoPar ε true = (6 : ℂ) • ∑ β : Fin 3 → Bool, ((odd β : ℝ) : ℂ) •
      (sectorProj ε * stdBasisMatrix (wb β) (wb β) 1 * sectorProj ε) := by
  rw [rhoPar, Finset.smul_sum, Finset.smul_sum]
  refine Finset.sum_congr rfl fun β _ => ?_
  rw [odd_parB]
  by_cases h : parB β = true
  · rw [if_pos h, if_pos h, smul_smul]
    congr 1
    push_cast
    norm_num
  · rw [if_neg h, if_neg h]
    simp

/-! ### The two states of one label -/

/-- **All three occupants hold one label.** -/
theorem one_label (ε : Sign) (c : ℂ) (u v : Fin 3 → WalkMode) (h : rhoJ5 ε c u v ≠ 0)
    (i j : Fin 3) : phJ5 ε (u i) = phJ5 ε (u j) := by
  by_contra hne
  have hf : sectorProj ε u (fJ5 ε) = 0 := by
    by_contra hu
    exact hne ((P_ph5 ε u _ 0 (phJ5_f ε) hu i).trans (P_ph5 ε u _ 0 (phJ5_f ε) hu j).symm)
  have hh : sectorProj ε u (hJ5 ε) = 0 := by
    by_contra hu
    exact hne ((P_ph5 ε u _ 1 (phJ5_h ε) hu i).trans (P_ph5 ε u _ 1 (phJ5_h ε) hu j).symm)
  refine h ?_
  rw [rhoJ5_apply, hf, hh]
  ring

/-- The sign of a mode's label. -/
noncomputable def labelSign (ε : Sign) (m : WalkMode) : ℂ := (-1) ^ phJ5 ε m

/-- **A sign at any one occupant turns one state into the other.** -/
theorem sign_at_one (ε : Sign) (j : Fin 3) (u v : Fin 3 → WalkMode) :
    rhoJ5 ε (-1) u v = labelSign ε (u j) * rhoJ5 ε 1 u v * labelSign ε (v j) := by
  have uf : labelSign ε (u j) * sectorProj ε u (fJ5 ε) = sectorProj ε u (fJ5 ε) := by
    by_cases h : sectorProj ε u (fJ5 ε) = 0
    · rw [h, mul_zero]
    · rw [labelSign, P_ph5 ε u _ 0 (phJ5_f ε) h j, pow_zero, one_mul]
  have uh : labelSign ε (u j) * sectorProj ε u (hJ5 ε) = -sectorProj ε u (hJ5 ε) := by
    by_cases h : sectorProj ε u (hJ5 ε) = 0
    · rw [h, mul_zero, neg_zero]
    · rw [labelSign, P_ph5 ε u _ 1 (phJ5_h ε) h j, pow_one, neg_one_mul]
  have fv : sectorProj ε (fJ5 ε) v * labelSign ε (v j) = sectorProj ε (fJ5 ε) v := by
    by_cases h : sectorProj ε (fJ5 ε) v = 0
    · rw [h, zero_mul]
    · rw [labelSign, P_ph5' ε v _ 0 (phJ5_f ε) h j, pow_zero, mul_one]
  have hv : sectorProj ε (hJ5 ε) v * labelSign ε (v j) = -sectorProj ε (hJ5 ε) v := by
    by_cases h : sectorProj ε (hJ5 ε) v = 0
    · rw [h, zero_mul, neg_zero]
    · rw [labelSign, P_ph5' ε v _ 1 (phJ5_h ε) h j, pow_one, mul_neg_one]
  have key : labelSign ε (u j) * rhoJ5 ε 1 u v * labelSign ε (v j) = ((kJ5 ε : ℝ) : ℂ) *
      ((labelSign ε (u j) * sectorProj ε u (fJ5 ε)) *
          (sectorProj ε (fJ5 ε) v * labelSign ε (v j)) +
        (labelSign ε (u j) * sectorProj ε u (fJ5 ε)) *
          (sectorProj ε (hJ5 ε) v * labelSign ε (v j)) +
        (labelSign ε (u j) * sectorProj ε u (hJ5 ε)) *
          (sectorProj ε (fJ5 ε) v * labelSign ε (v j)) +
        (labelSign ε (u j) * sectorProj ε u (hJ5 ε)) *
          (sectorProj ε (hJ5 ε) v * labelSign ε (v j))) := by
    rw [rhoJ5_apply]
    ring
  rw [key, uf, uh, fv, hv, rhoJ5_apply]
  ring

/-! ### The words -/

/-- The five parts of a word, a `−1` read as the bit `true`. -/
def parts (w : StraightLine.Word) : Fin 5 → Bool :=
  ![!w.1, !w.2.1, !w.2.2.1, !w.2.2.2.1, !w.2.2.2.2]

lemma sign_not (b : Bool) : SharedBit.sign (!b) = ((StraightLine.sg b : ℤ) : ℝ) := by
  cases b <;> simp [SharedBit.sign, StraightLine.sg]

/-- **A word is allowed exactly where its five parts hold one bit together.** -/
theorem allowed_iff (w : StraightLine.Word) :
    StraightLine.Allowed w ↔ ∑ c : Bool, ∏ i, turn c (parts w i) = 2 := by
  have h : parity (parts w) = ((StraightLine.sg w.1 * StraightLine.sg w.2.1 *
      StraightLine.sg w.2.2.1 * StraightLine.sg w.2.2.2.1 * StraightLine.sg w.2.2.2.2 : ℤ)
        : ℝ) := by
    simp only [parity, parts, Fin.prod_univ_five, Matrix.cons_val_zero, Matrix.cons_val_one,
      Matrix.head_cons, Matrix.cons_val_two, Matrix.tail_cons, Matrix.cons_val_three,
      Matrix.cons_val_four, sign_not]
    push_cast
    ring
  rw [change, h, StraightLine.Allowed]
  constructor
  · intro ha
    rw [ha]
    norm_num
  · intro ha
    have h1 : ((StraightLine.sg w.1 * StraightLine.sg w.2.1 * StraightLine.sg w.2.2.1 *
        StraightLine.sg w.2.2.2.1 * StraightLine.sg w.2.2.2.2 : ℤ) : ℝ) =
          ((1 : ℤ) : ℝ) := by
      push_cast at ha ⊢
      linarith
    exact_mod_cast h1

/-- **The walk's own two signs are the fourth beside the three.** In an allowed word, and
    in no other, they are the parity of the three signs. -/
theorem walk_is_fourth (w : StraightLine.Word) :
    StraightLine.Allowed w ↔ StraightLine.sg w.2.2.2.1 * StraightLine.sg w.2.2.2.2 =
      StraightLine.sg w.1 * StraightLine.sg w.2.1 * StraightLine.sg w.2.2.1 := by
  obtain ⟨a, b, c, d, e⟩ := w
  cases a <;> cases b <;> cases c <;> cases d <;> cases e <;>
    simp [StraightLine.Allowed, StraightLine.sg]

end CIRISHolon.SharedThree
