/-
CIRISHolon.MirrorCarrier: the four-band beat of a thing and its mirror, with the read's mass between them.

The carrier is `W = E · diag(U, V) · E` with `E = mix θ = cos θ · 1 - i sin θ · τ_x`, `τ_x` exchanging the two
blocks; the staked case is `V = U†` (the thing's `-v·σ` partner) and `θ = m / 2`.

PROVED:

  * `mix_add`      `mix a * mix b = mix (a + b)`.
  * `mix_split`    `mix φ = exp (-i φ) • P + exp (i φ) • Q`, with `P = (1 + τ_x) / 2` and `Q = (1 - τ_x) / 2`:
                   its two phases are `∓ φ`.
  * `proj_sum`, `proj_P`, `proj_Q`, `proj_PQ`   `P + Q = 1`, `P² = P`, `Q² = Q`, `P Q = 0`.
  * `node_carrier` At a node of the beat, `U = V = s • 1`: `W = s • mix (2 θ)`. With `θ = m / 2` the beat at the
                   node is `s · exp (∓ i m)` on the two halves: a gap of `2 m` in phase, closed only when `m` is a
                   multiple of `π`.
-/
import Mathlib.Data.Matrix.Block
import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
import Mathlib.Analysis.SpecialFunctions.Complex.Circle

namespace CIRISHolon.MirrorCarrier

open Complex Matrix

variable {n : Type*} [Fintype n] [DecidableEq n]

/-- The read's mixing of the two blocks by the angle `θ`. -/
noncomputable def mix (θ : ℝ) : Matrix (n ⊕ n) (n ⊕ n) ℂ :=
  fromBlocks ((Real.cos θ : ℂ) • 1) ((-I * Real.sin θ) • 1) ((-I * Real.sin θ) • 1) ((Real.cos θ : ℂ) • 1)

/-- The four-band beat. -/
noncomputable def carrier (U V : Matrix n n ℂ) (θ : ℝ) : Matrix (n ⊕ n) (n ⊕ n) ℂ :=
  mix θ * fromBlocks U 0 0 V * mix θ

theorem mix_add (a b : ℝ) : (mix a : Matrix (n ⊕ n) (n ⊕ n) ℂ) * mix b = mix (a + b) := by
  simp only [mix, fromBlocks_multiply, smul_mul_smul_comm, Matrix.one_mul, ← add_smul]
  push_cast [Real.cos_add, Real.sin_add]; ring_nf; simp only [I_sq]; ring_nf

/-- The projectors on the two halves. -/
noncomputable def P : Matrix (n ⊕ n) (n ⊕ n) ℂ := fromBlocks ((1/2 : ℂ) • 1) ((1/2 : ℂ) • 1) ((1/2 : ℂ) • 1) ((1/2 : ℂ) • 1)
noncomputable def Q : Matrix (n ⊕ n) (n ⊕ n) ℂ := fromBlocks ((1/2 : ℂ) • 1) ((-1/2 : ℂ) • 1) ((-1/2 : ℂ) • 1) ((1/2 : ℂ) • 1)

omit [Fintype n] in
theorem proj_sum : (P : Matrix (n ⊕ n) (n ⊕ n) ℂ) + Q = 1 := by
  simp only [P, Q, fromBlocks_add, ← add_smul, ← fromBlocks_one]; norm_num

theorem proj_P : (P : Matrix (n ⊕ n) (n ⊕ n) ℂ) * P = P := by
  simp only [P, fromBlocks_multiply, smul_mul_smul_comm, Matrix.one_mul, ← add_smul]; norm_num

theorem proj_Q : (Q : Matrix (n ⊕ n) (n ⊕ n) ℂ) * Q = Q := by
  simp only [Q, fromBlocks_multiply, smul_mul_smul_comm, Matrix.one_mul, ← add_smul]; norm_num

theorem proj_PQ : (P : Matrix (n ⊕ n) (n ⊕ n) ℂ) * Q = 0 := by
  simp only [P, Q, fromBlocks_multiply, smul_mul_smul_comm, Matrix.one_mul, ← add_smul]; norm_num

omit [Fintype n] in
theorem mix_split (φ : ℝ) :
    (mix φ : Matrix (n ⊕ n) (n ⊕ n) ℂ) = exp (-(φ * I)) • P + exp (φ * I) • Q := by
  have hc : (Real.cos φ : ℂ) = (exp (-(φ * I)) + exp (φ * I)) / 2 := by
    rw [ofReal_cos, Complex.cos]; ring_nf
  have hs : (-I * Real.sin φ : ℂ) = (exp (-(φ * I)) - exp (φ * I)) / 2 := by
    rw [ofReal_sin, Complex.sin]; ring_nf; simp only [I_sq]; ring
  simp only [mix, P, Q, fromBlocks_smul, fromBlocks_add, smul_smul, ← add_smul, hc, hs]
  ring_nf

/-- **At a node the four-band beat is the node's sign times the mixing by the whole mass.** -/
theorem node_carrier (s : ℂ) (θ : ℝ) :
    carrier ((s • 1 : Matrix n n ℂ)) (s • 1) θ = s • mix (2 * θ) := by
  have hd : (fromBlocks (s • 1) 0 0 (s • 1) : Matrix (n ⊕ n) (n ⊕ n) ℂ) = s • 1 := by
    rw [← fromBlocks_one, fromBlocks_smul, smul_zero]
  rw [carrier, hd, Matrix.mul_smul, Matrix.mul_one, Matrix.smul_mul, mix_add, two_mul]

end CIRISHolon.MirrorCarrier
