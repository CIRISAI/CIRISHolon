/-
NextOrderMixing: the six-spin form's next order in the turn, with the reader's numbers symbolic (campaign 135;
`conformance/unify/NEXT_ORDER_MIXING_NOTE.md`).

1. A reader that is a thing of the walk turns by its own beat between reads, the same unitary every beat. The walker and
   the reader then take one joint step `J = (W ⊗ R) C` every beat, the same at every beat; the up word, read in the next
   beat, and the down word meet the same joint operator (`joint_one_step`), so their mass states, the joint step's
   eigenvectors, coincide at every order in the turn. The beat-to-beat change of the walker's numbers `(α, β, γ)` is the
   trace of one periodic joint motion, not a change of the step.
2. A read whose own strength changes from beat to beat (step 5's change of the read; the record's one beat-to-beat
   change) does give the two words different forms. In the spin basis `(u, v)` of the copies' common spin vector `u`
   and its orthogonal `v`, the read enters the form's first order in the turn only through the ratio
   `r(c) = M_vu / M_uu` of the matrix `M = (1 - c R)^-1`, where `R` is the plane's regular read in spin
   (`SixSpin.cluster_form`):
   * `ratio_closed_form`  `r(c) = c R_vu / (1 - c R_vv)`.
   * `ratio_change`       `r(c') - r(c) = (c' - c) R_vu / ((1 - c R_vv) (1 - c' R_vv))`.
-/
import Mathlib

namespace CIRISHolon.NextOrderMixing

open Matrix

/-- **One joint step every beat.** If the joint step does not depend on the beat, the up word's (next beat) and the
down word's (this beat) are one operator. -/
theorem joint_one_step {Y : Type} (J : ℕ → Y) (J0 : Y) (h : ∀ t, J t = J0) (t : ℕ) : J (t + 1) = J t := by
  rw [h, h]

/-- **The ratio's closed form.** For `N = 1 - c R` on the two spin states (index 0 the common spin vector `u`, index 1
its orthogonal `v`), with `det N ≠ 0`: `N⁻¹ v u / N⁻¹ u u = c R_vu / (1 - c R_vv)`. -/
theorem ratio_closed_form (R : Matrix (Fin 2) (Fin 2) ℂ) (c : ℂ) (hdet : (1 - c • R).det ≠ 0)
    (hvv : 1 - c * R 1 1 ≠ 0) :
    (1 - c • R)⁻¹ 1 0 / (1 - c • R)⁻¹ 0 0 = c * R 1 0 / (1 - c * R 1 1) := by
  rw [Matrix.inv_def, Matrix.adjugate_fin_two]
  simp only [Matrix.smul_apply, Matrix.of_apply, Matrix.cons_val', Matrix.cons_val_zero, Matrix.cons_val_one,
    Matrix.head_cons, Matrix.empty_val', Matrix.cons_val_fin_one, Matrix.sub_apply, Matrix.one_apply_eq,
    Matrix.one_apply_ne (show (1 : Fin 2) ≠ 0 by decide), smul_eq_mul]
  have hu : (Ring.inverse (1 - c • R).det) ≠ 0 := by
    rw [Ring.inverse_eq_inv']; exact inv_ne_zero hdet
  field_simp
  ring

/-- **The ratio's change.** -/
theorem ratio_change (Rvu Rvv c c' : ℂ) (h : 1 - c * Rvv ≠ 0) (h' : 1 - c' * Rvv ≠ 0) :
    c' * Rvu / (1 - c' * Rvv) - c * Rvu / (1 - c * Rvv) = (c' - c) * Rvu / ((1 - c * Rvv) * (1 - c' * Rvv)) := by
  rw [div_sub_div _ _ h' h, div_eq_div_iff (mul_ne_zero h' h) (mul_ne_zero h h')]
  ring

end CIRISHolon.NextOrderMixing
