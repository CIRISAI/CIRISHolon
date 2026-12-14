/-
CIRISHolon.ReadWidth: a read that writes one bit has width zero.

The record's read (`conformance/omega/ONE_READ1_STAKE.md`, section 2, "Dilation") is the walker coupled to a fresh
bath bit in `|0>` by `U = exp(-i θ A ⊗ σ_x)`, `A^2 = 1`, the bath traced; its width is `e = cos 2θ` and its Kraus
weights are `(1 + e)/2` and `(1 - e)/2`. On the eigenvalue `a = ±1` of `A` the bath is left in
`b_a = (cos θ, -i a sin θ)`.

PROVED:

  * `record_overlap`  The two records overlap by `<b_+ | b_-> = cos 2θ`: **the read's width is the overlap of the
                      two records it writes.**
  * `one_bit_iff`     The records are orthogonal (the bath holds one full bit, which eigenvalue) exactly when
                      `cos 2θ = 0`: width `e = 0`.
  * `weights_half`    At `e = 0` the two Kraus weights are `1/2` and `1/2`.
  * `quarter_turn`    `θ = π/4` writes one bit: the coupling is a quarter turn.

A cell holds one unit of information (step 11); a read that leaves its record in one cell and writes it whole has
width zero. The width is then forced; the read's turn (`δ` of `NODES_READ1_STAKE.md`) is the rest of its strength.
-/
import Mathlib.Tactic
import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic

namespace CIRISHolon.ReadWidth

open Complex Real

/-- The bath's record on the eigenvalue `a` of the read's generator. -/
noncomputable def record (θ a : ℝ) : Fin 2 → ℂ := ![(Real.cos θ : ℂ), -I * a * Real.sin θ]

/-- The overlap `<u | v>`. -/
noncomputable def overlap (u v : Fin 2 → ℂ) : ℂ := ∑ i, star (u i) * v i

/-- **The width is the overlap of the two records.** -/
theorem record_overlap (θ : ℝ) : overlap (record θ 1) (record θ (-1)) = (Real.cos (2 * θ) : ℂ) := by
  have h : Real.cos (2 * θ) = Real.cos θ ^ 2 - Real.sin θ ^ 2 := by
    rw [Real.cos_two_mul, Real.sin_sq]; ring
  simp only [overlap, record, Fin.sum_univ_two, Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.head_cons]
  rw [h]
  generalize Real.cos θ = c
  generalize Real.sin θ = s
  apply Complex.ext
  · simp [pow_two]; ring
  · simp [pow_two]

/-- **One bit exactly when the width is zero.** -/
theorem one_bit_iff (θ : ℝ) : overlap (record θ 1) (record θ (-1)) = 0 ↔ Real.cos (2 * θ) = 0 := by
  rw [record_overlap]; exact_mod_cast Iff.rfl

theorem weights_half (e : ℝ) (he : e = 0) : (1 + e) / 2 = 1 / 2 ∧ (1 - e) / 2 = 1 / 2 := by
  subst he; norm_num

/-- **A quarter turn writes one bit.** -/
theorem quarter_turn : overlap (record (π / 4) 1) (record (π / 4) (-1)) = 0 := by
  rw [one_bit_iff]
  have : 2 * (π / 4) = π / 2 := by ring
  rw [this, Real.cos_pi_div_two]

end CIRISHolon.ReadWidth
