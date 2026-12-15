/-
CIRISHolon.PartnerTrace: the walk's partner on the four-band carrier has its word's beat.

LORENTZ2 (section 1) builds a word's scalar partner from the spin trace of the word's frame: the selectron's frame is
`K = (1/2)(T + T†)`, `T = tr_spin` of the frame. On the four-band carrier `W = E · diag(U, V) · E`,
`E = mix θ` (`MirrorCarrier`), the read's mass enters as the mixing angle `θ = K_b / 2`.

PROVED:

  * `spinTrace_carrier`  With `tr U = tr V = t`, the spin trace of the carrier is `t` times the two-by-two mixing
                         by `2 θ`: `tr_spin W = t · mix₂ (2 θ)`. The mixing commutes with the spin trace.
  * `partner_frame`      With `t = r` real, `(1/2)(T + T†) = (r cos 2θ) · 1`. For `U` in SU(2), `r = 2 cos ω`, and
                         with `θ = K_b / 2` the partner's frame is `2 cos ω cos K_b = 2 cos Φ`: the word's own beat
                         (`cos Φ = cos ω cos K_b`, HAND-6 section 2).
  * `partner_degenerate` So the partner's quasi-energy equals the word's at every mode and every strength of the
                         read: the read gives the walk's partner exactly its word's mass, and splits nothing.

This closes `PARTNER_READ1_STAKE.md`'s draft by algebra (review, `partner_read1_prefreeze/REVIEW.md`): the read on
the partner as LORENTZ2 defines it is DEGENERATE at every point, so no run is made of it.
-/
import CIRISHolon.MirrorCarrier
import Mathlib.LinearAlgebra.Matrix.Trace

namespace CIRISHolon.PartnerTrace

open Complex Matrix CIRISHolon.MirrorCarrier

variable {n : Type*} [Fintype n] [DecidableEq n]

/-- The spin trace of a carrier matrix: the trace of each block, a two-by-two matrix on the mirror index. -/
noncomputable def spinTrace (M : Matrix (n ⊕ n) (n ⊕ n) ℂ) : Matrix (Fin 2) (Fin 2) ℂ :=
  !![Matrix.trace M.toBlocks₁₁, Matrix.trace M.toBlocks₁₂; Matrix.trace M.toBlocks₂₁, Matrix.trace M.toBlocks₂₂]

/-- The two-by-two mixing on the mirror index. -/
noncomputable def mix₂ (φ : ℝ) : Matrix (Fin 2) (Fin 2) ℂ :=
  !![(Real.cos φ : ℂ), -I * Real.sin φ; -I * Real.sin φ, (Real.cos φ : ℂ)]

/-- The mixing by `2 θ` in terms of the halves' entries. -/
theorem mix₂_double (θ : ℝ) :
    mix₂ (2 * θ) = !![(Real.cos θ : ℂ) ^ 2 + (-I * Real.sin θ) ^ 2, 2 * ((Real.cos θ : ℂ) * (-I * Real.sin θ));
      2 * ((Real.cos θ : ℂ) * (-I * Real.sin θ)), (Real.cos θ : ℂ) ^ 2 + (-I * Real.sin θ) ^ 2] := by
  have hr : Real.cos (2 * θ) = Real.cos θ ^ 2 - Real.sin θ ^ 2 := by
    rw [Real.cos_two_mul]; nlinarith [Real.cos_sq_add_sin_sq θ]
  have hc : (Real.cos (2 * θ) : ℂ) = (Real.cos θ : ℂ) ^ 2 + (-I * Real.sin θ) ^ 2 := by
    rw [hr, Complex.ofReal_sub, Complex.ofReal_pow, Complex.ofReal_pow]
    have : (-I * (Real.sin θ : ℂ)) ^ 2 = -(Real.sin θ : ℂ) ^ 2 := by
      rw [mul_pow, neg_sq, I_sq]; ring
    rw [this]; ring
  have hs : (-I * Real.sin (2 * θ) : ℂ) = 2 * ((Real.cos θ : ℂ) * (-I * Real.sin θ)) := by
    rw [Real.sin_two_mul, Complex.ofReal_mul, Complex.ofReal_mul, Complex.ofReal_ofNat]; ring
  rw [mix₂, hc, hs]

/-- **The mixing commutes with the spin trace.** -/
theorem spinTrace_carrier (U V : Matrix n n ℂ) (t : ℂ) (hU : Matrix.trace U = t) (hV : Matrix.trace V = t)
    (θ : ℝ) : spinTrace (carrier U V θ) = t • mix₂ (2 * θ) := by
  rw [mix₂_double]
  simp only [spinTrace, carrier, mix, fromBlocks_multiply, Matrix.smul_mul, Matrix.mul_smul, Matrix.one_mul,
    Matrix.mul_one, Matrix.mul_zero, Matrix.zero_mul, add_zero, zero_add, toBlocks_fromBlocks₁₁,
    toBlocks_fromBlocks₁₂, toBlocks_fromBlocks₂₁, toBlocks_fromBlocks₂₂, Matrix.trace_add, Matrix.trace_smul,
    hU, hV, smul_eq_mul, smul_smul]
  generalize (Real.cos θ : ℂ) = c
  generalize (-I * Real.sin θ : ℂ) = s
  ext i j
  fin_cases i <;> fin_cases j <;> simp <;> ring

/-- **The partner's frame is the word's beat.** -/
theorem partner_frame (U V : Matrix n n ℂ) (r : ℝ) (hU : Matrix.trace U = r) (hV : Matrix.trace V = r) (θ : ℝ) :
    (1 / 2 : ℂ) • (spinTrace (carrier U V θ) + (spinTrace (carrier U V θ))ᴴ) =
      ((r * Real.cos (2 * θ) : ℝ) : ℂ) • (1 : Matrix (Fin 2) (Fin 2) ℂ) := by
  rw [spinTrace_carrier U V r hU hV θ]
  ext i j
  fin_cases i <;> fin_cases j <;>
    simp [mix₂, Matrix.conjTranspose_apply, Complex.ext_iff, -Complex.ofReal_cos, -Complex.ofReal_sin] <;> ring

/-- **The partner is degenerate with its word at every mode and strength.** With `r = 2 cos ω` and
`θ = K_b / 2`, the partner's frame is `2 cos ω cos K_b`, the word's `2 cos Φ`. -/
theorem partner_degenerate (U V : Matrix n n ℂ) (ω Kb : ℝ)
    (hU : Matrix.trace U = ((2 * Real.cos ω : ℝ) : ℂ)) (hV : Matrix.trace V = ((2 * Real.cos ω : ℝ) : ℂ)) :
    (1 / 2 : ℂ) • (spinTrace (carrier U V (Kb / 2)) + (spinTrace (carrier U V (Kb / 2)))ᴴ) =
      ((2 * (Real.cos ω * Real.cos Kb) : ℝ) : ℂ) • (1 : Matrix (Fin 2) (Fin 2) ℂ) := by
  rw [partner_frame U V _ hU hV (Kb / 2)]
  congr 2
  rw [show 2 * (Kb / 2) = Kb by ring]; ring

end CIRISHolon.PartnerTrace
