/-
CIRISHolon.PartnerBeat: the beat photino's weight.

HAND-5's electron reads Route R's photon W on the beat: dispersion `w_B = 2 asin sqrt(1 - s^2)`, `s = (1/2) Re tr
U_beat(l/2)`, phase `w_f = w_B / 3` a frame, propagator `1 / (4 sin(w_f / 2))`. Its partner, the beat photino, is the
frame walker with eigenphase `w_f` on the axis of `U_beat(l/2)`, and LORENTZ2's identity (section 1, S2) writes its
propagator as `Z / (2 sin w_f)` times the walk's first-order operator. Pairing it with the photon fixes `Z`.

PROVED:

  * `photino_norm`   `cos(x/2) / (2 sin x) = 1 / (4 sin(x/2))` wherever `cos(x/2) ≠ 0` and `sin(x/2) ≠ 0`.
  * `photino_Z_unique`  If `Z / (2 sin x) = 1 / (4 sin(x/2))` then `Z = cos(x/2)`: the beat photino's weight is
                     `Z = cos(w_f / 2) = cos(w_B / 6)`, the frame form of LORENTZ2's `cos(omega_g / 2)`.
-/
import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic

namespace CIRISHolon.PartnerBeat

open Real

theorem photino_norm (x : ℝ) (hc : cos (x / 2) ≠ 0) (hs : sin (x / 2) ≠ 0) :
    cos (x / 2) / (2 * sin x) = 1 / (4 * sin (x / 2)) := by
  have h2 : sin x = 2 * sin (x / 2) * cos (x / 2) := by
    rw [← sin_two_mul]; ring_nf
  rw [h2]
  field_simp
  ring

theorem photino_Z_unique (x Z : ℝ) (hc : cos (x / 2) ≠ 0) (hs : sin (x / 2) ≠ 0)
    (h : Z / (2 * sin x) = 1 / (4 * sin (x / 2))) : Z = cos (x / 2) := by
  have h2 : sin x = 2 * sin (x / 2) * cos (x / 2) := by
    rw [← sin_two_mul]; ring_nf
  rw [h2] at h
  have hd : (2 * (2 * sin (x / 2) * cos (x / 2))) ≠ 0 := by
    have := mul_ne_zero hs hc; intro h0; apply this; linarith
  field_simp at h
  have h4 : sin (x / 2) * (Z - cos (x / 2)) = 0 := by
    rw [show Z = cos (x / 2) by linarith]; ring
  rcases mul_eq_zero.mp h4 with h5 | h5
  · exact absurd h5 hs
  · linarith

end CIRISHolon.PartnerBeat
