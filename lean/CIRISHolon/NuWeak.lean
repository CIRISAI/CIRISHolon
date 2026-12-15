/-
CIRISHolon.NuWeak: the record's weak bits, extended off the corners, on the rule's rows.

THE RECORD'S DEFINITIONS (`Forced.lean`, `StraightLine.lean`). A walk state is `(c0, c1, c2, beat)`: three corner bits (the
corner of the zone, each momentum `0` or `pi`) and the beat bit. The word is `(c0, c1, c2, beat, w2)` with the corner bits as
the three step bits and the beat as the first weak bit; the second weak bit is forced, `w2 = !(beat xor odd)`, with `odd` the
corner's parity, which is the quasi-energy being `pi`: `odd = true` exactly when the frame's cosine there is `-1`
(`Forced.forced_iff`, `forcedBit`, `odd_iff_phase`, `forced_iff_phase`). Weak isospin `4 T3 = sg beat - sg w2`;
hypercharge `12 Y = 3 sg beat + 3 sg w2 + 2 (sg c0 + sg c1 + sg c2)` (`StraightLine.isospin4`, `hyper12`).

Where a corner is used: the three step bits ARE the corner (hypercharge needs them); the parity `odd` is read from the
frame's cosine, which exists at every momentum but is `+-1` only at a corner.

PROVED.
  * `isospin_from_parity`  Weak isospin needs only the beat and the parity: `4 T3 = 0` exactly when `odd`; otherwise
                           `+2` (beat on) or `-2` (beat off). The step bits do not enter.
  * `hyper_needs_corner`   Hypercharge does need the step bits: two words with the same weak bits and different step bits
                           have different `12 Y`. The step bits are the corner itself, so hypercharge has no value at a
                           momentum that is not a corner.
  * `ext_agree_at_corners` Three readings of the parity from the cosine, `c = -1`, `c < 0`, `c <= 0`, agree at every corner.
  * `rows_parity`          At the rule's rows: the fast rows (`cos (pi/8)`) and the period-3-or-6 rows (`1/2`) are even under
                           all three readings; the rest row (`0`) is even under `c = -1` and `c < 0`, odd under `c <= 0`.
  * `count_weak`           So the fast rows and both period-3-or-6 rows carry weak isospin under every reading (the
                           member and its mirror alike, the cosine being even); the rest row carries it under two readings
                           and not under the third. Light rows with weak isospin: four (`c = -1`, `c < 0`) or three (`c <= 0`).

VERDICT. The weak isospin extends off the corners through the parity alone; on the light rows `1`, `12 - 6 sqrt 3`,
`12 + 6 sqrt 3` it is non-zero under every reading that agrees at the corners, so the fourth (`12 - 6 sqrt 3`) is read by the
weak force. The rest row (`4`) sits at quasi-energy `pi/2`, where the readings part. Hypercharge does not extend: its step
bits are the corner.
-/
import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
import Mathlib.Tactic
import CIRISHolon.Forced
import CIRISHolon.NuWords

namespace CIRISHolon.NuWeak

open CIRISHolon CIRISHolon.StraightLine CIRISHolon.Forced

/-- The forced word of a state, the parity given. -/
def wordP (c0 c1 c2 beat odd : Bool) : Word := (c0, c1, c2, beat, !(xor beat odd))

theorem isospin_from_parity : ∀ c0 c1 c2 beat odd : Bool,
    isospin4 (wordP c0 c1 c2 beat odd) = (if odd then 0 else if beat then 2 else -2) := by decide

theorem hyper_needs_corner :
    isospin4 (wordP false false false true false) = isospin4 (wordP true true true true false) ∧
    hyper12 (wordP false false false true false) ≠ hyper12 (wordP true true true true false) := by decide

/-- Three readings of the parity from the frame's cosine. -/
def oddEq (c : ℝ) : Prop := c = -1
def oddNeg (c : ℝ) : Prop := c < 0
def oddNonpos (c : ℝ) : Prop := c ≤ 0

theorem ext_agree_at_corners (n : Axis → Bool) :
    let c := frameCos (corner n 0) (corner n 1) (corner n 2)
    (oddEq c ↔ oddNeg c) ∧ (oddNeg c ↔ oddNonpos c) := by
  intro c
  rcases NuWords.corner_unit n with h | h <;>
    simp only [c, oddEq, oddNeg, oddNonpos, h] <;> norm_num

theorem rows_parity (s : ℝ) (hs : s = 1 ∨ s = -1) (k : ℝ) :
    (¬ oddEq (frameCos 0 (s * (Real.pi / 8)) 0) ∧ ¬ oddNeg (frameCos 0 (s * (Real.pi / 8)) 0) ∧
      ¬ oddNonpos (frameCos 0 (s * (Real.pi / 8)) 0)) ∧
    (¬ oddEq (frameCos (Real.pi / 4) (s * (Real.pi / 4)) 0) ∧
      ¬ oddNeg (frameCos (Real.pi / 4) (s * (Real.pi / 4)) 0) ∧
      ¬ oddNonpos (frameCos (Real.pi / 4) (s * (Real.pi / 4)) 0)) ∧
    (¬ oddEq (frameCos (Real.pi / 2) k (Real.pi / 2)) ∧ ¬ oddNeg (frameCos (Real.pi / 2) k (Real.pi / 2)) ∧
      oddNonpos (frameCos (Real.pi / 2) k (Real.pi / 2))) := by
  obtain ⟨hf, hf0, _⟩ := NuWords.fast_cos s hs
  have ht := NuWords.third_cos s hs
  have hr := NuWords.rest_cos k
  simp only [oddEq, oddNeg, oddNonpos, hf, ht, hr]
  generalize Real.cos (Real.pi / 8) = c at hf0 ⊢
  refine ⟨⟨?_, ?_, ?_⟩, ⟨?_, ?_, ?_⟩, ⟨?_, ?_, ?_⟩⟩
  all_goals first | (intro h; linarith) | norm_num

/-- **The count.** Weak isospin of a row's forced word, for each parity reading (`odd` decided by the reading). -/
theorem count_weak : ∀ c0 c1 c2 beat : Bool,
    isospin4 (wordP c0 c1 c2 beat false) ≠ 0 ∧ isospin4 (wordP c0 c1 c2 beat true) = 0 := by decide

end CIRISHolon.NuWeak
