/-
CIRISHolon.NuFourth: what the fourth state is.

The fourth is the third orbit's member moving against the read, at the mirrored momentum `(k1, -k2, k3)`
(`NuCount.image_same_turn`). The record reads a word at a corner of the zone (`Forced.forced_iff`: the corner bits are the
three step bits, the beat bit the first weak bit, the second weak bit forced by the corner's parity); the neutrino holds at
the corner that does not turn, the origin (`Forced`, header). The walk's CPT is the mirror of the middle momentum
(`TravelCPT.travel_transpose`).

PROVED.
  * `mirror_fixes_corner`   The mirror `k -> -k` carries each corner momentum, `0` or `pi`, to itself modulo `2 pi`: it fixes
                            every corner, so it keeps a word's three corner bits.
  * `neutrino_word`         At the origin with the beat bit on, the forced word is `(F,F,F,T,F)`: `4 T3 = 2`, `12 Y = -6`,
                            charge `0`. The neutrino's word, weak-charged.
  * `free_word`             The word with no charge under any force, `4 T3 = 0`, `12 Y = 0`, charge `0`, is `(T,T,T,F,F)`, at
                            the all-`pi` corner with the beat bit off.
  * `corners_differ`        The two sit at different corners (`F,F,F` against `T,T,T`).
  * `fourth_weak_charged`   At the neutrino's corner both allowed words, beat bit on or off, carry weak isospin
                            (`4 T3 = 2` or `-2`): whatever the mirror does to the beat bit, a word at that corner is read by the
                            weak force; with the beat bit off it is the charged lepton (charge `-1`).
  * `fourth_not_free`       So the mirror does not take the neutrino's word to the charge-free word.

VERDICT. With the third neutrino on the neutrino's word, the fourth is a light weak-charged state at the same corner: a fourth
light neutrino read by the weak force (or a light charged lepton), not the charge-free sixteenth word. The same mirror takes
the lightest to the heavy state in the first orbit, so by the same theorems the heavy state is not the charge-free word
either.
-/
import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
import Mathlib.Tactic
import CIRISHolon.Forced

namespace CIRISHolon.NuFourth

open CIRISHolon CIRISHolon.StraightLine CIRISHolon.Forced

/-- A corner momentum on one axis: `0` or `pi`. -/
noncomputable def cornerK (b : Bool) : ℝ := if b then Real.pi else 0

/-- **The mirror fixes every corner.** -/
theorem mirror_fixes_corner (b : Bool) : ∃ n : ℤ, -cornerK b = cornerK b + 2 * Real.pi * n := by
  cases b
  · exact ⟨0, by simp [cornerK]⟩
  · exact ⟨-1, by simp [cornerK]; ring⟩

/-- The neutrino's state: the origin corner, beat bit on. -/
def nuState : State := (false, false, false, true)

/-- The charge-free state: the all-`pi` corner, beat bit off. -/
def freeState : State := (true, true, true, false)

theorem neutrino_word :
    wordOf nuState (forcedBit nuState) = (false, false, false, true, false) ∧
    isospin4 (wordOf nuState (forcedBit nuState)) = 2 ∧
    hyper12 (wordOf nuState (forcedBit nuState)) = -6 ∧
    charge6 (wordOf nuState (forcedBit nuState)) = 0 := by decide

theorem free_word :
    wordOf freeState (forcedBit freeState) = (true, true, true, false, false) ∧
    isospin4 (wordOf freeState (forcedBit freeState)) = 0 ∧
    hyper12 (wordOf freeState (forcedBit freeState)) = 0 ∧
    charge6 (wordOf freeState (forcedBit freeState)) = 0 := by decide

theorem corners_differ : (nuState.1, nuState.2.1, nuState.2.2.1) ≠ (freeState.1, freeState.2.1, freeState.2.2.1) := by
  decide

/-- **At the neutrino's corner every allowed word is weak-charged.** -/
theorem fourth_weak_charged : ∀ beat : Bool,
    isospin4 (wordOf (false, false, false, beat) (forcedBit (false, false, false, beat))) ≠ 0 ∧
    (beat = false → charge6 (wordOf (false, false, false, beat) (forcedBit (false, false, false, beat))) = -6) := by
  decide

/-- **The mirror does not take the neutrino's word to the charge-free word**: every word that keeps the neutrino's corner
    bits has weak isospin, and the charge-free word does not. -/
theorem fourth_not_free : ∀ beat : Bool,
    wordOf (false, false, false, beat) (forcedBit (false, false, false, beat)) ≠ wordOf freeState (forcedBit freeState) := by
  decide

end CIRISHolon.NuFourth
