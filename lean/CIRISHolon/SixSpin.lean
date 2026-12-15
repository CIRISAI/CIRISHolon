/-
SixSpin: the six copies with their spin, as one form (campaign 131, after MIRROR-1).

A beat of the keystone's walk with the read on is a read and then the walk. The read on the plane keeps a vector
with the map `1 - c P`, `P` the plane's projector on both spin states, and marks it with `sqrt t P S`, `S` the
read's spin axis. The walk is `W`. This file proves what the kept map's levels are.

What is proved:

* `kept_factor`, `secular_det`: for a read of any rank, `P = Phi Psi`, the kept map `W (1 - c Phi Psi)` has
  `det (W (1 - c Phi Psi) - z) = det (W - z) det (1 - c Psi (W - z)^-1 W Phi)`. The second factor is as large as
  the read's rank: 2 by 2 for a plane that holds both spin states.
* `kept_root_iff`: off the walk's own levels, `z` is a level of the kept map exactly when that small determinant
  is zero.
* `cluster_form`: when the small matrix is a regular part `A` less the poles of a group of levels `D`,
  `A - c V D (D - z)^-1 U`, its determinant is zero exactly where `(1 - c U A^-1 V) D` has the level `z`. For the
  six copies that is a 6 by 6 form: the six levels, and `G = U A^-1 V`, the plane's read of the six spin vectors.
* `cluster_root_iff`: the same as an equivalence.
* `read_keeps_trace`: the kept map and the marked map together keep the trace, `(1 - c P)^2 + t S P P S = 1`
  when `(1 - c)^2 = 1 - t`.
* `kept_le_fidelity`: the fidelity of a start is a sum of squares, one for each string of kept and marked reads,
  and the kept string's square is one of them: the fidelity is at least the kept branch's.

Read against MIRROR-1's tables on the box of 21 (`conformance/unify/SIX_SPIN_FORM.md`): the kept branch alone gives
the odd pair's measured rate within `8.3e-5` at 216 of 216, and the six levels of the 6 by 6 form give the measured
rate of every light start, the odd pair and the even three, at a median within `0.04 %` at the smallest turn.
-/
import Mathlib

set_option linter.unusedSectionVars false

namespace CIRISHolon.SixSpin

open Matrix

variable {n k m : Type*} [Fintype n] [DecidableEq n] [Fintype k] [DecidableEq k] [Fintype m] [DecidableEq m]
variable {K : Type*} [Field K]

/-- The kept map less a level, as the walk less that level times a map that differs from one by the read's rank. -/
theorem kept_factor (W : Matrix n n K) (Φ : Matrix n k K) (Ψ : Matrix k n K) (c z : K)
    (h : IsUnit (W - z • (1 : Matrix n n K)).det) :
    W * (1 - c • (Φ * Ψ)) - z • (1 : Matrix n n K)
      = (W - z • 1) * (1 - (c • ((W - z • 1)⁻¹ * W * Φ)) * Ψ) := by
  have hi : (W - z • (1 : Matrix n n K)) * (W - z • 1)⁻¹ = 1 := Matrix.mul_nonsing_inv _ h
  have e : (W - z • (1 : Matrix n n K)) * ((c • ((W - z • 1)⁻¹ * W * Φ)) * Ψ) = c • (W * (Φ * Ψ)) := by
    rw [Matrix.smul_mul, Matrix.mul_smul, Matrix.mul_assoc ((W - z • 1)⁻¹ * W) Φ Ψ,
      Matrix.mul_assoc (W - z • 1)⁻¹ W (Φ * Ψ), ← Matrix.mul_assoc (W - z • 1) (W - z • 1)⁻¹, hi, Matrix.one_mul]
  simp only [mul_sub, mul_one, e, Matrix.mul_smul]
  abel

/-- The secular determinant: the kept map's levels are the zeros of a determinant as large as the read's rank. -/
theorem secular_det (W : Matrix n n K) (Φ : Matrix n k K) (Ψ : Matrix k n K) (c z : K)
    (h : IsUnit (W - z • (1 : Matrix n n K)).det) :
    (W * (1 - c • (Φ * Ψ)) - z • (1 : Matrix n n K)).det
      = (W - z • 1).det * (1 - c • (Ψ * ((W - z • 1)⁻¹ * W * Φ))).det := by
  rw [kept_factor W Φ Ψ c z h, Matrix.det_mul, Matrix.det_one_sub_mul_comm, Matrix.mul_smul]

/-- Off the walk's own levels, `z` is a level of the kept map exactly when the small determinant is zero. -/
theorem kept_root_iff (W : Matrix n n K) (Φ : Matrix n k K) (Ψ : Matrix k n K) (c z : K)
    (h : IsUnit (W - z • (1 : Matrix n n K)).det) :
    (W * (1 - c • (Φ * Ψ)) - z • (1 : Matrix n n K)).det = 0
      ↔ (1 - c • (Ψ * ((W - z • 1)⁻¹ * W * Φ))).det = 0 := by
  rw [secular_det W Φ Ψ c z h]
  constructor
  · intro e
    exact (mul_eq_zero.mp e).resolve_left h.ne_zero
  · intro e
    rw [e, mul_zero]

/-- A group of levels `D` read through `V` and `U`: the small determinant times `det (D - z)` is the determinant
of the group's own form, `(1 - c U A^-1 V) D - z`. -/
theorem cluster_form (A : Matrix k k K) (V : Matrix k m K) (U : Matrix m k K) (D : Matrix m m K) (c z : K)
    (hA : IsUnit A.det) (hD : IsUnit (D - z • (1 : Matrix m m K)).det) :
    (A - c • (V * D * (D - z • 1)⁻¹ * U)).det * (D - z • (1 : Matrix m m K)).det
      = A.det * ((1 - c • (U * A⁻¹ * V)) * D - z • 1).det := by
  have hAi : A * A⁻¹ = 1 := Matrix.mul_nonsing_inv _ hA
  have hDi : (D - z • (1 : Matrix m m K))⁻¹ * (D - z • 1) = 1 := Matrix.nonsing_inv_mul _ hD
  have e1 : A - c • (V * D * (D - z • 1)⁻¹ * U)
      = A * (1 - (c • (A⁻¹ * (V * D * (D - z • 1)⁻¹))) * U) := by
    rw [mul_sub, mul_one, Matrix.smul_mul, Matrix.mul_smul, Matrix.mul_assoc A⁻¹, ← Matrix.mul_assoc A A⁻¹, hAi,
      Matrix.one_mul]
  have e3 : U * (A⁻¹ * (V * D * (D - z • 1)⁻¹)) * (D - z • (1 : Matrix m m K)) = U * A⁻¹ * V * D := by
    simp only [Matrix.mul_assoc]
    rw [hDi, Matrix.mul_one]
  have e2 : (1 - c • (U * (A⁻¹ * (V * D * (D - z • 1)⁻¹)))) * (D - z • (1 : Matrix m m K))
      = (1 - c • (U * A⁻¹ * V)) * D - z • 1 := by
    simp only [sub_mul, one_mul, Matrix.smul_mul, e3]
    abel
  rw [e1, Matrix.det_mul, Matrix.det_one_sub_mul_comm, Matrix.mul_smul, mul_assoc, ← Matrix.det_mul, e2]

/-- Off the group's own levels, the small determinant is zero exactly where the group's form has the level `z`. -/
theorem cluster_root_iff (A : Matrix k k K) (V : Matrix k m K) (U : Matrix m k K) (D : Matrix m m K) (c z : K)
    (hA : IsUnit A.det) (hD : IsUnit (D - z • (1 : Matrix m m K)).det) :
    (A - c • (V * D * (D - z • 1)⁻¹ * U)).det = 0
      ↔ ((1 - c • (U * A⁻¹ * V)) * D - z • (1 : Matrix m m K)).det = 0 := by
  have h := cluster_form A V U D c z hA hD
  constructor
  · intro e
    rw [e, zero_mul] at h
    exact (mul_eq_zero.mp h.symm).resolve_left hA.ne_zero
  · intro e
    rw [e, mul_zero] at h
    exact (mul_eq_zero.mp h).resolve_right hD.ne_zero

/-- The kept map and the marked map keep the trace between them. -/
theorem read_keeps_trace (P S : Matrix n n K) (c t : K) (hP : P * P = P) (hS : S * S = 1) (hPS : S * P = P * S)
    (hc : (1 - c) ^ 2 = 1 - t) :
    (1 - c • P) * (1 - c • P) + t • (S * P * (P * S)) = 1 := by
  have h1 : S * P * (P * S) = P := by
    rw [Matrix.mul_assoc, ← Matrix.mul_assoc P P S, hP, ← Matrix.mul_assoc, hPS, Matrix.mul_assoc, hS,
      Matrix.mul_one]
  have ht : t = 2 * c - c ^ 2 := by linear_combination hc
  rw [h1, ht]
  simp only [sub_mul, mul_sub, one_mul, mul_one, Matrix.smul_mul, Matrix.mul_smul, hP, smul_smul]
  ext i j
  simp only [Matrix.add_apply, Matrix.sub_apply, Matrix.smul_apply, smul_eq_mul]
  ring

/-- The fidelity is a sum of squares over the strings of reads, and the kept string's square is one of them. -/
theorem kept_le_fidelity {ι : Type*} [Fintype ι] (a : ι → ℂ) (i : ι) :
    Complex.normSq (a i) ≤ ∑ j, Complex.normSq (a j) :=
  Finset.single_le_sum (fun j _ => Complex.normSq_nonneg (a j)) (Finset.mem_univ i)

end CIRISHolon.SixSpin
