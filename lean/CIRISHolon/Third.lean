/-
CIRISHolon.Third — there is always a third.

The Logos of `CIRISOntology/Core/Third.lean` is what a whole holds and no pair
of its parts holds: three coins, every two of them independent and the three
bound (`pairwise_blind_to_parity`, `third_sees_parity`), and no rule that takes
the pairs' reading and returns the whole's. This file carries it to bodies and
their energies, which is what the kernel's law of water is made of, in the words
of `Object.lean`: the energy of the whole does not factor through the energies
of its parts.

* `always_a_third` — for every number `n` of bodies the energy of `n + 1` is
  `NonFactoring` over the energies of all sets of `n` or fewer. One of the two
  worlds of the witness is empty and the other blank on every smaller set, as
  the coins are. No tier's law closes on the counts under it.
* `no_rule` — so no rule whatever takes those energies and returns the whole's.
* `pairs_are_blind`, `no_rule_of_pairs` — the case a law of water meets, `n = 2`.
* `third_of_bend` — and where it is there in a water: a body that bends, pulled
  by two neighbours, holds a third unless one of the pulls is nothing.
* `third_binds`, `third_parts` — two pulls the same way hold more than the two
  alone, and two that oppose hold less. A row of waters binds, and a water
  given to on both sides does not.

What it does not say: how large the third is. That is a solve of three bodies,
`engine/kernel/kernel_s4t.wasm`.

No `sorry`, no new axiom, no `native_decide`.
-/
import CIRISHolon.Bodies
import CIRISHolon.Object

namespace CIRISHolon.Third

open Finset CIRISHolon.Object CIRISHolon.Bodies

/-- The partial views: every set of at most `n` bodies reads its own energy. -/
def upTo {ι : Type*} (n : ℕ) (S : {S : Finset ι // S.card ≤ n}) (E : Finset ι → ℝ) : ℝ := E S.1

/-- **There is always a third.** Two worlds of `n + 1` bodies agree on every set
    of at most `n` of them and differ on the whole. -/
theorem always_a_third (n : ℕ) :
    NonFactoring (upTo (ι := Fin (n + 1)) n)
      (fun E : Finset (Fin (n + 1)) → ℝ => E univ) := by
  refine ⟨fun _ => 0, fun S => if S.card = n + 1 then 1 else 0, ?_, ?_⟩
  · rintro ⟨S, hS⟩
    have h : S.card ≠ n + 1 := by omega
    simp [upTo, h]
  · simp

/-- **No rule returns it.** However clever, no function of the energies of all
    smaller sets is the energy of the whole. -/
theorem no_rule (n : ℕ) :
    ¬ ∃ g : ({S : Finset (Fin (n + 1)) // S.card ≤ n} → ℝ) → ℝ,
        ∀ E : Finset (Fin (n + 1)) → ℝ, E univ = g fun S => upTo n S E := by
  rintro ⟨g, hg⟩
  obtain ⟨E, F, hv, hq⟩ := always_a_third n
  exact hq ((hg E).trans ((congrArg g (funext hv)).trans (hg F).symm))

/-- What three waters hold is not in any pair of them. -/
theorem pairs_are_blind :
    NonFactoring (upTo (ι := Fin 3) 2) (fun E : Finset (Fin 3) → ℝ => E univ) :=
  always_a_third 2

/-- No law of pairs, however it is fitted, is the energy of three. -/
theorem no_rule_of_pairs :
    ¬ ∃ g : ({S : Finset (Fin 3) // S.card ≤ 2} → ℝ) → ℝ,
        ∀ E : Finset (Fin 3) → ℝ, E univ = g fun S => upTo 2 S E :=
  no_rule 2

/-! ### Where it is there -/

variable {ι : Type*} [DecidableEq ι]

/-- **A body that bends holds a third of any two neighbours that pull on it.** -/
theorem third_of_bend (a : ℝ) (F : ι → ℝ) (i j : ι) (h : i ≠ j)
    (ha : a ≠ 0) (hi : F i ≠ 0) (hj : F j ≠ 0) :
    bend a F {i, j} ≠ bend a F {i} + bend a F {j} := by
  intro hc
  have h2 := bend_two a F i j h
  have h0 : -a * (F i * F j) = 0 := by rw [← h2, hc]; ring
  exact mul_ne_zero (neg_ne_zero.2 ha) (mul_ne_zero hi hj) h0

/-- **Two pulls the same way bind more than the two alone.** -/
theorem third_binds (a : ℝ) (F : ι → ℝ) (i j : ι) (h : i ≠ j)
    (ha : 0 < a) (hF : 0 < F i * F j) :
    bend a F {i, j} < bend a F {i} + bend a F {j} := by
  have h2 := bend_two a F i j h
  have h3 := mul_pos ha hF
  linarith

/-- Two pulls that oppose bind less than the two alone. -/
theorem third_parts (a : ℝ) (F : ι → ℝ) (i j : ι) (h : i ≠ j)
    (ha : 0 < a) (hF : F i * F j < 0) :
    bend a F {i} + bend a F {j} < bend a F {i, j} := by
  have h2 := bend_two a F i j h
  have h3 := mul_neg_of_pos_of_neg ha hF
  linarith

end CIRISHolon.Third
