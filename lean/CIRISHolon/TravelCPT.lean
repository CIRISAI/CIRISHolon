/-
CIRISHolon.TravelCPT: the walk's travel under complex conjugation and the half-turn about its
middle axis.

A frame's travel at momentum `k = (k₁, k₂, k₃)` is the palindrome
`F(k) = A(k₁) B(k₂) C(2 k₃) B(k₂) A(k₁)` with `A(k) = exp(-i k σ_x)`, `B(k) = exp(-i k σ_y)`,
`C(k) = exp(-i k σ_z)`, written here as explicit 2 by 2 complex matrices.

`Antiparticle.cpt_iff_symmetric` shows that, for complex conjugation alone, a unitary is CPT-invariant
exactly when it is symmetric. The travel at one momentum is not symmetric. On the lattice the
antiunitary that reverses a motion also carries a momentum to another one, and the one that fits the
walk is complex conjugation together with the half-turn of space about the middle axis (the
reflection of axes 1 and 3): it sends the momentum `k` to `(k₁, -k₂, k₃)`. Under it the travel is
invariant when the block at `(k₁, -k₂, k₃)`, transposed, is the block at `k`.

PROVED.

  * `A_transpose`, `C_transpose`   The turns about `x` and `z` are symmetric matrices.
  * `B_transpose_neg`              The turn about `y` at `-k`, transposed, is the turn at `k`.
  * `travel_transpose`             `F(k₁, -k₂, k₃)ᵀ = F(k₁, k₂, k₃)`: the travel is invariant under
                                   complex conjugation with the half-turn about the middle axis,
                                   block by block.
  * `travel_zero_middle_symmetric` On the plane `k₂ = 0` the travel is a symmetric matrix, so there
                                   conjugation alone is enough.

OWED. The lattice operator assembled from these blocks, with the antiunitary as a group
homomorphism, as the hypothesis `hF` of `Locks.antiparticle_frame`.
-/
import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
import Mathlib.Analysis.SpecialFunctions.Complex.Circle
import Mathlib.LinearAlgebra.Matrix.Notation
import Mathlib.Tactic

namespace CIRISHolon.TravelCPT

open Matrix Complex

/-- The turn about `x`: `exp(-i k σ_x)`. -/
noncomputable def A (k : ℝ) : Matrix (Fin 2) (Fin 2) ℂ :=
  !![(Real.cos k : ℂ), -I * (Real.sin k : ℂ); -I * (Real.sin k : ℂ), (Real.cos k : ℂ)]

/-- The turn about `y`: `exp(-i k σ_y)`. -/
noncomputable def B (k : ℝ) : Matrix (Fin 2) (Fin 2) ℂ :=
  !![(Real.cos k : ℂ), -(Real.sin k : ℂ); (Real.sin k : ℂ), (Real.cos k : ℂ)]

/-- The turn about `z`: `exp(-i k σ_z)`. -/
noncomputable def C (k : ℝ) : Matrix (Fin 2) (Fin 2) ℂ :=
  !![Complex.exp (-((k : ℂ) * I)), 0; 0, Complex.exp ((k : ℂ) * I)]

/-- The frame's travel at momentum `(k₁, k₂, k₃)`. -/
noncomputable def travel (k₁ k₂ k₃ : ℝ) : Matrix (Fin 2) (Fin 2) ℂ :=
  A k₁ * B k₂ * C (2 * k₃) * B k₂ * A k₁

theorem A_transpose (k : ℝ) : (A k)ᵀ = A k := by
  ext i j
  fin_cases i <;> fin_cases j <;> simp [A]

theorem C_transpose (k : ℝ) : (C k)ᵀ = C k := by
  ext i j
  fin_cases i <;> fin_cases j <;> simp [C]

theorem B_transpose_neg (k : ℝ) : (B (-k))ᵀ = B k := by
  ext i j
  fin_cases i <;> fin_cases j <;> simp [B]

/-- **The travel under conjugation with the half-turn about the middle axis.** The block at
`(k₁, -k₂, k₃)`, transposed, is the block at `(k₁, k₂, k₃)`. -/
theorem travel_transpose (k₁ k₂ k₃ : ℝ) : (travel k₁ (-k₂) k₃)ᵀ = travel k₁ k₂ k₃ := by
  unfold travel
  simp only [Matrix.transpose_mul, A_transpose, C_transpose, B_transpose_neg, Matrix.mul_assoc]

/-- On the plane `k₂ = 0` the travel is symmetric. -/
theorem travel_zero_middle_symmetric (k₁ k₃ : ℝ) : (travel k₁ 0 k₃)ᵀ = travel k₁ 0 k₃ := by
  have h := travel_transpose k₁ 0 k₃
  simpa using h

end CIRISHolon.TravelCPT
