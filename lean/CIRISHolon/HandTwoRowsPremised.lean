/-
CIRISHolon.HandTwoRowsPremised: chain link 22 (`EndToEnd.hand_two_rows`) with its three measured numbers as premises.

`EndToEnd.hand_two_rows` sits among the chain's results proved with no input, yet its statement carries three measured
literals: `0.5129` (PLACE-MOVE-1), `1.88e-4` (LIGHT_FAMILIES_NOTE) and `0.0213699295377` (HAND-5, through
`x0LightShare = 3/16 * X_0`). This file states the same content as an implication: for ANY three reals `nu`, `ct`, `x0`,
if each equals its measured value then the six conjuncts hold. The implication itself has no input; the measured values
enter only as the named premises `h_nu`, `h_ct`, `h_x0`. `EndToEnd.hand_two_rows` is not edited; it is recovered below
as the instance (`hand_two_rows_recovered`).

No `sorry`, no new axiom, no `native_decide`.
-/
import CIRISHolon.EndToEnd

namespace CIRISHolon.HandTwoRowsPremised

open CIRISHolon

/-- **Link 22 as an implication from its measured premises.**
    The premises, each a measured number with its source:
    * `h_nu : nu = 0.5129` -- PLACE-MOVE-1 (`PLACE_MOVE1_RESULTS.md`): the place moves one class every `nu / eps`
      frames on BREAK-RANK-ONE-3's carrier at the record's width (the field `EndToEnd.EngineRead.nu`).
    * `h_ct : ct = 1.88e-4` -- `LIGHT_FAMILIES_NOTE.md`: the turn the measured charm-over-top asks of the six-spin form,
      box of 21 at strength `1/2` (the field `EndToEnd.EngineRead.ctTurn`).
    * `h_x0 : x0 = 0.0213699295377` -- HAND-5 (`HAND5_AMEND3.md`): the electron's one-loop price, its axis mean at
      `lambda = 1` on the first-order carrier (the field `EndToEnd.EngineRead.x0`).
    The conclusion is `EndToEnd.hand_two_rows`'s six conjuncts with `nu`, `ct`, `3/16 * x0` in place of the literals.
    The ripples' bound `1.21e-5` and the frames `21330`, `56120`, `21480` stay literals: they are derived windows
    (`RipplesEpoch`), not measured inputs. -/
theorem hand_two_rows_of_measured (nu ct x0 : ℝ)
    (h_nu : nu = 0.5129) (h_ct : ct = 1.88e-4) (h_x0 : x0 = 0.0213699295377) :
    (21 * ct < 3 / 16 * x0 ∧ 3 / 16 * x0 < 22 * ct) ∧
    (∀ t : ℝ, 21330 < t → nu / (2 * t) < (1.21e-5 : ℝ)) ∧
    15 * (1.21e-5 : ℝ) < ct ∧
    (∀ t eps : ℝ, 21330 < t → eps ≤ nu / (2 * t) → eps ≠ ct) ∧
    (nu / ct < 2729 ∧ (2729 : ℝ) < 56120 - 21480) ∧
    (5.70e-3 < 36 * Real.pi ^ 2 * (3 / 16 * x0) ^ 2 ∧ 36 * Real.pi ^ 2 * (3 / 16 * x0) ^ 2 < 5.71e-3) := by
  subst h_nu h_ct h_x0
  have hb : ∀ t : ℝ, 21330 < t → (0.5129 : ℝ) / (2 * t) < (1.21e-5 : ℝ) := by
    intro t ht
    have : (0.5129 : ℝ) / (2 * t) < 0.5129 / (2 * 21330) :=
      div_lt_div_of_pos_left (by norm_num) (by norm_num) (by linarith)
    have h3 : (0.5129 : ℝ) / (2 * 21330) < 1.21e-5 := by norm_num
    linarith
  have p1 := Real.pi_gt_d6
  have p2 := Real.pi_lt_d6
  have hp1 : (3.141592 : ℝ) ^ 2 < Real.pi ^ 2 := by nlinarith
  have hp2 : Real.pi ^ 2 < (3.141593 : ℝ) ^ 2 := by nlinarith
  refine ⟨⟨by norm_num, by norm_num⟩, hb, by norm_num, ?_, ?_, ?_⟩
  · intro t eps ht he h
    have := hb t ht
    rw [h] at he
    linarith
  · constructor
    · rw [div_lt_iff₀ (by norm_num)]; norm_num
    · norm_num
  · constructor <;> nlinarith

/-- `EndToEnd.hand_two_rows` is the instance of `hand_two_rows_of_measured` at the measured values (the three premises
    discharged by `rfl`; `x0LightShare` unfolds to `3/16 * 0.0213699295377`). -/
theorem hand_two_rows_recovered :
    (21 * (1.88e-4 : ℝ) < EndToEnd.x0LightShare ∧ EndToEnd.x0LightShare < 22 * 1.88e-4) ∧
    (∀ t : ℝ, 21330 < t → 0.5129 / (2 * t) < (1.21e-5 : ℝ)) ∧
    15 * (1.21e-5 : ℝ) < 1.88e-4 ∧
    (∀ t eps : ℝ, 21330 < t → eps ≤ 0.5129 / (2 * t) → eps ≠ 1.88e-4) ∧
    (0.5129 / (1.88e-4 : ℝ) < 2729 ∧ (2729 : ℝ) < 56120 - 21480) ∧
    (5.70e-3 < 36 * Real.pi ^ 2 * EndToEnd.x0LightShare ^ 2 ∧
      36 * Real.pi ^ 2 * EndToEnd.x0LightShare ^ 2 < 5.71e-3) :=
  hand_two_rows_of_measured 0.5129 1.88e-4 0.0213699295377 rfl rfl rfl

end CIRISHolon.HandTwoRowsPremised
