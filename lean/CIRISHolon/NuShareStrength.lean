/-
CIRISHolon.NuShareStrength: does a share of one act set the strength of the read the third orbit sees? (campaign 118)

THE RECORD. The read is the walker coupled to a fresh bath bit by a turn `θ` (`ReadWidth`): its width is the overlap of the
two records it writes, `e = cos 2θ` (`ReadWidth.record_overlap`), its Kraus weights `(1 + e)/2` and `(1 - e)/2`, and it
writes one bit whole exactly at `e = 0` (`one_bit_iff`, `quarter_turn`, `weights_half`). Its strength is `λ = 1 - e`
(`NU_DOSE1_AMEND4.md`; `λ = 2 (1 - e^-h)` on NU-DOSE-1's channel). The record derives shares of one act as squared
couplings: light's `3/16`, a force's `1/2` (`Whole.whole_of_sixteen`), the family's `1/3` (`Whole.whole_of_three`,
`ThirdShare.third_coupling`: "a rate is a squared coupling").

PROVED.
  * `strength_is_twice_marked`  `λ = 1 - cos 2θ = 2 sin² θ`: the strength is twice the marked Kraus weight.
  * `whole_bit`                 The read that writes one bit whole has `λ = 1` and marked weight `1/2`.
  * `share_of_weight`           **The map, by weight.** A read whose marked weight is the share `s` of the whole bit's
                                has `λ = s`.
  * `share_of_angle`            **The map, by turn.** A read whose turn is the share `s` of the whole bit's quarter turn
                                has `λ = 1 - cos (s π / 2)`.
  * `maps_agree_ends`, `maps_differ`  Both maps give `0` at `s = 0` and `1` at `s = 1`, and they differ at `s = 1/2`
                                (`1/2` against `1 - sqrt 2 / 2`). So the record's read alone does not fix which.
  * `shares_in_window`          `3/16`, `1/3`, `1/2` each lie inside NU-DOSE-1's window, `0.0056998 < λ < 0.6242268`, as
                                values of `λ` by the weight map; so the read does not choose among them.

VERDICT. No theorem on the record ties the read's strength on the third orbit's pattern to a share. The weight map follows
from `ThirdShare`'s "a rate is a squared coupling" if the share is a share of the read's marked weight (its rate per read);
the act and its share for the moving read are not on the record.
-/
import CIRISHolon.ReadWidth

namespace CIRISHolon.NuShareStrength

/-- The read's strength at turn `θ`: one less its width. -/
noncomputable def strength (θ : ℝ) : ℝ := 1 - Real.cos (2 * θ)

/-- The marked Kraus weight at turn `θ`, `(1 - e)/2`. -/
noncomputable def marked (θ : ℝ) : ℝ := (1 - Real.cos (2 * θ)) / 2

theorem strength_is_twice_marked (θ : ℝ) :
    strength θ = 2 * marked θ ∧ strength θ = 2 * Real.sin θ ^ 2 := by
  refine ⟨by unfold strength marked; ring, ?_⟩
  unfold strength
  rw [Real.cos_two_mul, Real.cos_sq']; ring

theorem whole_bit : strength (Real.pi / 4) = 1 ∧ marked (Real.pi / 4) = 1 / 2 := by
  have h : Real.cos (2 * (Real.pi / 4)) = 0 := by
    rw [show 2 * (Real.pi / 4) = Real.pi / 2 by ring, Real.cos_pi_div_two]
  exact ⟨by simp [strength, h], by simp [marked, h]⟩

/-- **The map by weight.** Marked weight `s` times the whole bit's: `λ = s`. -/
theorem share_of_weight (θ s : ℝ) (h : marked θ = s * marked (Real.pi / 4)) : strength θ = s := by
  rw [(strength_is_twice_marked θ).1, h, whole_bit.2]; ring

/-- **The map by turn.** A turn `s` times the quarter turn: `λ = 1 - cos (s π / 2)`. -/
theorem share_of_angle (s : ℝ) : strength (s * (Real.pi / 4)) = 1 - Real.cos (s * Real.pi / 2) := by
  unfold strength; congr 2; ring

theorem maps_agree_ends :
    strength (0 * (Real.pi / 4)) = 0 ∧ strength (1 * (Real.pi / 4)) = 1 := by
  refine ⟨by simp [strength], ?_⟩
  rw [one_mul]; exact whole_bit.1

/-- At `s = 1/2` the turn map gives `1 - sqrt 2 / 2`, not the weight map's `1/2`. -/
theorem maps_differ : strength ((1 / 2) * (Real.pi / 4)) = 1 - Real.sqrt 2 / 2 ∧ 1 - Real.sqrt 2 / 2 ≠ 1 / 2 := by
  refine ⟨?_, ?_⟩
  · unfold strength
    rw [show 2 * (1 / 2 * (Real.pi / 4)) = Real.pi / 4 by ring, Real.cos_pi_div_four]
  · intro h
    have h2 : Real.sqrt 2 = 1 := by linarith
    have := Real.sq_sqrt (show (0 : ℝ) ≤ 2 by norm_num)
    rw [h2] at this; norm_num at this

/-- The three shares, as values of `λ`, lie inside NU-DOSE-1's window (amendments 4 and 5). -/
theorem shares_in_window :
    ∀ s ∈ ({3 / 16, 1 / 3, 1 / 2} : Set ℝ), (0.0056998 : ℝ) < s ∧ s < 0.6242268 := by
  intro s hs
  rcases hs with rfl | rfl | rfl <;> norm_num

end CIRISHolon.NuShareStrength
