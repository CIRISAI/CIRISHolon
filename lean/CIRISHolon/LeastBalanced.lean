/-
# The least set of the sixteen's words that balances every charge has four

A mass between two walkers of the same hand carries the two walkers' charges added together. So it keeps the force
only where the two words balance each other in every charge. This file asks which sets of the sixteen's own words do.

## PROVED

1. NO ODD NUMBER OF WORDS DOES, in any one of the five charges: every charge of every word is odd (`signs_odd`,
   `odd_unbalanced`).
2. NO TWO WORDS DO, a word with itself included (`two_unbalanced`). The one word that would balance a word has all
   five of its signs turned, five is odd, and so it has the other parity and is not among the sixteen
   (`opposite_out`).
3. FOUR WORDS DO (`four_balanced`). So four is the least (`least_is_four`).
4. UNDER LIGHT'S CHARGE ALONE TWO DO, and both are charged (`light_pair`).

So among the sixteen's own walkers a mass of two keeps light's charge and breaks the force's, and the least meeting
that can take the things at a slow point away and keep every charge has four walkers in it.

## WHAT THIS DOES NOT GIVE

* That a meeting of four does lift a slow point. This counts the walkers it has to have.
* A partner from outside the sixteen. A mirror with a word's own charges balances it by going the other way in hand,
  and that is a second walker for every word.

## RELATIONAL

A charge is how a word is read, and a set is unread where its words balance. Here the question is who can meet and
leave nothing for the force to read.

## CREDIT

The sixteen as five signs of one parity: H. Georgi (1975), H. Fritzsch and P. Minkowski (1975). That four of the
sixteen hold a whole with no charge, and that a field which says how the sixteen pair lifts their mirrors and keeps
the force: E. Eichten and J. Preskill (1986), X.-G. Wen (2013), S. S. Razamat and D. Tong (2021), and the rows on them
in `PRIOR_ART.md` (C132).
-/
import Mathlib
import CIRISHolon.CrewCharge

namespace CIRISHolon.LeastBalanced

open CIRISHolon.CrewCharge
open CIRISHolon.StraightLine (Word Allowed charge6 sg)

/-- Every sign is odd. -/
theorem sg_odd (b : Bool) : Odd (sg b) := by cases b <;> decide

/-- Every charge of every word is odd. -/
theorem signs_odd (w : Word) (a : Fin 5) : Odd (signs w a) := by
  fin_cases a <;> exact sg_odd _

/-- **NO ODD NUMBER OF WORDS IS BALANCED**, in any one of the five charges. -/
theorem odd_unbalanced (l : List Sixteen) (hl : Odd l.length) (a : Fin 5) :
    (l.map fun w => signs w.1 a).sum ≠ 0 := by
  have h1 : ∀ l : List Sixteen, ((l.map fun w => signs w.1 a).sum - l.length) % 2 = 0 := by
    intro l
    induction l with
    | nil => simp
    | cons w l ih =>
      obtain ⟨k, hk⟩ := signs_odd w.1 a
      simp only [List.map_cons, List.sum_cons, List.length_cons]
      push_cast
      omega
  intro h0
  have h2 := h1 l
  rw [h0] at h2
  obtain ⟨k, hk⟩ := hl
  omega

/-- A word with all five signs turned. -/
def opposite (w : Word) : Word := (!w.1, !w.2.1, !w.2.2.1, !w.2.2.2.1, !w.2.2.2.2)

/-- It is the one word that balances it. -/
theorem balances_iff (w w' : Word) : (∀ a : Fin 5, signs w a + signs w' a = 0) ↔ w' = opposite w := by
  revert w w'
  decide

/-- **THE OPPOSITE OF A WORD IS NOT AMONG THE SIXTEEN.** -/
theorem opposite_out : ∀ w : Word, Allowed w → ¬ Allowed (opposite w) := by decide

/-- **NO TWO WORDS ARE BALANCED IN EVERY CHARGE**, a word with itself included. -/
theorem two_unbalanced (w w' : Sixteen) : ∃ a : Fin 5, signs w.1 a + signs w'.1 a ≠ 0 := by
  by_contra h
  push Not at h
  have h1 := (balances_iff w.1 w'.1).mp h
  exact opposite_out w.1 w.2 (h1 ▸ w'.2)

/-- Four words that balance. -/
def four : List Sixteen :=
  [⟨(true, true, true, true, true), by decide⟩, ⟨(true, false, false, false, false), by decide⟩,
    ⟨(false, true, true, true, false), by decide⟩, ⟨(false, false, false, false, true), by decide⟩]

/-- **FOUR WORDS ARE BALANCED IN EVERY CHARGE.** -/
theorem four_balanced : ∀ a : Fin 5, (four.map fun w => signs w.1 a).sum = 0 := by decide

/-- **THE LEAST IS FOUR**: a set of the sixteen's words that is not empty and balances every charge has four words or
more, and a set of four does. -/
theorem least_is_four :
    (∀ l : List Sixteen, l ≠ [] → (∀ a : Fin 5, (l.map fun w => signs w.1 a).sum = 0) → 4 ≤ l.length) ∧
      four.length = 4 ∧ ∀ a : Fin 5, (four.map fun w => signs w.1 a).sum = 0 := by
  refine ⟨fun l hne hb => ?_, rfl, four_balanced⟩
  by_contra hlt
  rcases l with _ | ⟨w1, _ | ⟨w2, _ | ⟨w3, _ | ⟨w4, l⟩⟩⟩⟩
  · exact hne rfl
  · exact odd_unbalanced [w1] ⟨0, rfl⟩ 0 (hb 0)
  · obtain ⟨a, ha⟩ := two_unbalanced w1 w2
    exact ha (by simpa using hb a)
  · exact odd_unbalanced [w1, w2, w3] ⟨1, rfl⟩ 0 (hb 0)
  · simp only [List.length_cons] at hlt
    omega

/-- **UNDER LIGHT'S CHARGE ALONE TWO DO**, and both are charged. -/
theorem light_pair : ∃ w w' : Sixteen, w ≠ w' ∧ charge6 w.1 ≠ 0 ∧ charge6 w.1 + charge6 w'.1 = 0 := by decide

/-! ## Planted false forms -/

/- PLANTED FALSE (must fail): no set of the sixteen's words is balanced, whatever its number.
theorem any_number_planted (l : List Sixteen) (a : Fin 5) : (l.map fun w => signs w.1 a).sum ≠ 0 := by
  with_reducible exact odd_unbalanced l a
-/

/- PLANTED FALSE (must fail): no two words are balanced in light's charge alone.
theorem light_alone_planted : ∀ w w' : Sixteen, charge6 w.1 + charge6 w'.1 ≠ 0 := by decide
-/

/- PLANTED FALSE (must fail): the opposite of a word is among the sixteen.
theorem opposite_in_planted : ∀ w : Word, Allowed w → Allowed (opposite w) := by decide
-/

/- PLANTED FALSE (must fail): a balanced set has six words or more.
theorem six_planted : (∀ l : List Sixteen, l ≠ [] → (∀ a : Fin 5, (l.map fun w => signs w.1 a).sum = 0) →
    6 ≤ l.length) ∧ four.length = 4 ∧ ∀ a : Fin 5, (four.map fun w => signs w.1 a).sum = 0 := by
  with_reducible exact least_is_four
-/

end CIRISHolon.LeastBalanced
