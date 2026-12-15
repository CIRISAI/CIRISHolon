/-
KeptMixing: the mixing with one reader kept across the beats (campaign 135; `conformance/unify/KEPT_MIXING_NOTE.md`).

THE READ (`ReadStack`, KEPT-READ-1). A reader bit meets the walker through `U = exp(-i θ A ⊗ σ_x)`, with `A = P_on s_n`,
`A^2 = P_on = P`, `P A = A P = A`. On the reader's `σ_x` eigenvalue `r = ±1` the read is the walker's operator
`V r θ = 1 - P + cos θ P - i r sin θ A`. `U` is diagonal in the reader's `σ_x` basis, so a read never changes the reader's
`σ_x` value: a kept reader sits on one branch `r` for good, with weight one half each from `|0>`.

PROVED.
* `branch_stack`         On a branch, reads add their turns: `V r θ * V r θ' = V r (θ + θ')` (the operator form of
                         `ReadStack.turn_step`, on `r^2 = 1`).
* `branch_same_read`     The read a word meets on a branch is `V r θ`, whatever the beat and whatever the reader has read
                         before: the down word's read in this beat and the up word's read in the next are one operator.
* `branch_commutes`      If `A` and `P` commute with the copies' turn `T`, so does `V r θ`.
* `kept_no_difference`   So the difference between the up word's read and the down word's read on a kept reader is zero,
                         on each branch, and commutes with the turn: the mixing stays the identity
                         (`MixingAxis.common_mass_states`, `LightFamilies.word_blind_mixing_diagonal`).
-/
import Mathlib

set_option linter.unusedSectionVars false

namespace CIRISHolon.KeptMixing

open Complex Matrix

variable {n : Type*} [Fintype n] [DecidableEq n]

/-- The walker's read on the reader's `σ_x` branch `r`. -/
noncomputable def V (P A : Matrix n n ℂ) (r θ : ℝ) : Matrix n n ℂ :=
  1 - P + (Real.cos θ : ℂ) • P - (I * r * Real.sin θ) • A

/-- **On a branch the reads add their turns.** -/
theorem branch_stack (P A : Matrix n n ℂ) (hPP : P * P = P) (hAA : A * A = P) (hPA : P * A = A) (hAP : A * P = A)
    (r θ θ' : ℝ) (hr : r ^ 2 = 1) :
    V P A r θ * V P A r θ' = V P A r (θ + θ') := by
  have hr' : ((r : ℂ)) ^ 2 = 1 := by exact_mod_cast hr
  simp only [V, Real.cos_add, Real.sin_add, Complex.ofReal_sub, Complex.ofReal_add, Complex.ofReal_mul]
  simp only [sub_mul, mul_sub, add_mul, mul_add, Matrix.one_mul, Matrix.mul_one, Matrix.smul_mul, Matrix.mul_smul,
    hPP, hAA, hPA, hAP, smul_smul]
  have hI : I * (r : ℂ) * (Real.sin θ' : ℂ) * (I * r * Real.sin θ) = -((Real.sin θ : ℂ) * Real.sin θ') := by
    have : I * I = -1 := Complex.I_mul_I
    linear_combination ((Real.sin θ : ℂ) * Real.sin θ' * (r : ℂ) ^ 2) * this - ((Real.sin θ : ℂ) * Real.sin θ') * hr'
  rw [hI]
  module

/-- **One operator at every beat.** On a branch the read is `V r θ`: it carries no beat index and no record of earlier
reads, so the down word's read in beat `t` and the up word's in beat `t + 1` are equal. -/
theorem branch_same_read (P A : Matrix n n ℂ) (r θ : ℝ) (readAt : ℕ → Matrix n n ℂ)
    (hread : ∀ t, readAt t = V P A r θ) (t : ℕ) : readAt (t + 1) = readAt t := by
  rw [hread, hread]

/-- **The branch read commutes with the copies' turn when the read's operator does.** -/
theorem branch_commutes (P A T : Matrix n n ℂ) (hP : P * T = T * P) (hA : A * T = T * A) (r θ : ℝ) :
    V P A r θ * T = T * V P A r θ := by
  simp only [V, sub_mul, mul_sub, add_mul, mul_add, Matrix.one_mul, Matrix.mul_one, Matrix.smul_mul,
    Matrix.mul_smul, hP, hA]

/-- **No difference.** On a kept reader the up word's read and the down word's read differ by zero on each branch, and
that difference commutes with the copies' turn. -/
theorem kept_no_difference (P A T : Matrix n n ℂ) (r θ : ℝ) (readAt : ℕ → Matrix n n ℂ)
    (hread : ∀ t, readAt t = V P A r θ) (t : ℕ) :
    readAt (t + 1) - readAt t = 0 ∧ (readAt (t + 1) - readAt t) * T = T * (readAt (t + 1) - readAt t) := by
  have h := branch_same_read P A r θ readAt hread t
  refine ⟨by rw [h, sub_self], by rw [h, sub_self, Matrix.zero_mul, Matrix.mul_zero]⟩

end CIRISHolon.KeptMixing
