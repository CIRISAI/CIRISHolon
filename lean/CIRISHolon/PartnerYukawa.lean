/-
CIRISHolon.PartnerYukawa: the Yukawa step's place in the beat, forced by the single frame's continuum limit
(`conformance/unify/PARTNER_YUKAWA_FORMS.md`).

PROVED:

  * `carry_to_beat`  LORENTZ2's single-frame Yukawa loop, a frame's `x / (om (x^2 + r^2))`, summed over the beat's three
                     frames and written in beat quantities (`x_b = 3x`, `Om = 3 om`, `rho = 3 r`), is
                     `27 x_b / (Om (x_b^2 + rho^2))`.
  * `factors`        The four placements give the factors `1, 3, 9, 27` (the step once a beat or in each frame, `1` or
                     `9`; the selectron counted in beats or in frames, `1` or `3`).
  * `forced`         Exactly one placement gives `27`: the step in each frame with the selectron counted in frames, the
                     same count as Route R's gauge loop (three frame vertices, the boson line in frames).
-/
import Mathlib.Tactic

namespace CIRISHolon.PartnerYukawa

/-- **The single frame carried to the beat.** -/
theorem carry_to_beat (x om r : ℝ) (hom : om ≠ 0) (hd : x ^ 2 + r ^ 2 ≠ 0) :
    3 * (x / (om * (x ^ 2 + r ^ 2))) =
      27 * (3 * x) / ((3 * om) * ((3 * x) ^ 2 + (3 * r) ^ 2)) := by
  have h9 : (3 * x) ^ 2 + (3 * r) ^ 2 = 9 * (x ^ 2 + r ^ 2) := by ring
  rw [h9]
  field_simp
  ring

/-- The placements: `(step in each frame, selectron in frames)`. -/
def factor (eachFrame selFrames : Bool) : ℕ := (if eachFrame then 9 else 1) * (if selFrames then 3 else 1)

/-- **The four factors.** -/
theorem factors :
    factor false false = 1 ∧ factor false true = 3 ∧ factor true false = 9 ∧ factor true true = 27 := by
  decide

/-- **Exactly one placement gives the single frame's 27.** -/
theorem forced (e s : Bool) : factor e s = 27 ↔ e = true ∧ s = true := by
  cases e <;> cases s <;> decide

end CIRISHolon.PartnerYukawa
