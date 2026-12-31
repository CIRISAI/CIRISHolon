/-
CIRISHolon.ReachBrackets: the directions the brackets give, three for one thing and fifteen for two.

One thing is `ℂ²` and two things are `ℂ² ⊗ ℂ²`. Matrices for two things are indexed by `Fin 2 × Fin 2`, because
Mathlib's Kronecker product `A ⊗ₖ B` lands there, with `A` on the first thing and `B` on the second.

The contact is the record's (`conformance/omega/BARRINGTON2_STAKE.md`): `K g = exp (-i g σ₃ ⊗ σ₃)`, which is the
read's reversible form `U_read(e₃, g) = exp (-i g σ₃ ⊗ σ₁)` seen through the quarter-turn `y` on the second thing.

`su n` is the real Lie algebra of the skew-Hermitian matrices of trace zero, with bracket `X Y - Y X`.

PROVED.

  1. `axes_mem_groupOne`    `i σ₁`, `i σ₂` and `i σ₃` are in `lieAlgebraOf groupOne`: the closure of what the walk's
                            frames generate holds every turn about each of the three axes.
     `span_axes`            Their real span is `su (Fin 2)`.
  2. `K_eq_diagonal`        `K g = diag (e^{-ig}, e^{ig}, e^{ig}, e^{-ig})`.
     `K_eq_Uread`           `K g = (1 ⊗ y⁻¹) U_read(e₃, g) (1 ⊗ y)`.
  3. `K_conj`               `K g (i σ₁ ⊗ 1) (K g)⁻¹ = cos (2g) (i σ₁ ⊗ 1) + sin (2g) (i σ₂ ⊗ σ₃)`.
  4. `span_dirs`            The real span of the fifteen `i σ_j ⊗ 1`, `1 ⊗ i σ_j`, `i σ_j ⊗ σ_k` is `su (Fin 2 × Fin 2)`.
     `dirs_mem_lieSpan`     For `sin (2g) ≠ 0`, the six local directions and their conjugates by `K g` give all
                            fifteen under brackets and real sums.
     `lieSpan_directions`   So what they give is `su (Fin 2 × Fin 2)`, no less and no more.

LIMITS. The contact strength `g` is the record's parameter, and nothing here derives it. Where `sin (2g) = 0` the
conjugate of `i σ₁ ⊗ 1` is `± i σ₁ ⊗ 1`, and the bracket argument gives nothing between the things.

CREDIT. That one entangling gate with the one-thing gates reaches everything is Brylinski and Brylinski (2002). The
contact is the record's (BARRINGTON-2).
-/
import CIRISHolon.ReachClosure
import CIRISHolon.ReachPrograms
import Mathlib.LinearAlgebra.Matrix.Kronecker
import Mathlib.Analysis.Normed.Algebra.MatrixExponential

namespace CIRISHolon.Reach

open Matrix Complex CIRISHolon.PalindromeCJWW Science.QuantumControl
open scoped Kronecker

noncomputable section

attribute [local instance 100] LieRing.ofAssociativeRing

/-! ## The Lie algebra -/

/-- The skew-Hermitian matrices of trace zero, a real Lie algebra under `X Y - Y X`. -/
def su (n : Type*) [Fintype n] [DecidableEq n] : LieSubalgebra ℝ (Matrix n n ℂ) where
  carrier := {M | star M = -M ∧ M.trace = 0}
  zero_mem' := ⟨by rw [star_zero, neg_zero], trace_zero n ℂ⟩
  add_mem' := fun {X Y} hX hY => ⟨by rw [star_add, hX.1, hY.1, neg_add], by rw [trace_add, hX.2, hY.2, add_zero]⟩
  smul_mem' := fun r X hX => ⟨by rw [star_smul, hX.1, star_trivial, smul_neg], by rw [trace_smul, hX.2, smul_zero]⟩
  lie_mem' := fun {X Y} hX hY => ⟨by
    rw [Ring.lie_def, star_sub, star_mul, star_mul, hX.1, hY.1, neg_mul_neg, neg_mul_neg, neg_sub], by
    rw [Ring.lie_def, trace_sub, trace_mul_comm, sub_self]⟩

theorem mem_su {n : Type*} [Fintype n] [DecidableEq n] {M : Matrix n n ℂ} :
    M ∈ su n ↔ star M = -M ∧ M.trace = 0 := Iff.rfl

/-- The four matrices `1`, `σ₁`, `σ₂`, `σ₃`. -/
def pauli : Fin 4 → Matrix (Fin 2) (Fin 2) ℂ := ![1, σ₁, σ₂, σ₃]

theorem star_pauli (j : Fin 4) : star (pauli j) = pauli j := by
  fin_cases j
  · exact star_one _
  · exact star_σ₁
  · exact star_σ₂
  · exact star_σ₃

theorem trace_pauli {j : Fin 4} (hj : j ≠ 0) : (pauli j).trace = 0 := by
  fin_cases j
  · exact absurd rfl hj
  · exact trace_σ₁
  · exact trace_σ₂
  · exact trace_σ₃

/-- For a skew-Hermitian `M` and a Hermitian `P`, the trace of `M P` is `i` times a real number. -/
theorem trace_skew {n : Type*} [Fintype n] [DecidableEq n] {M P : Matrix n n ℂ} (hM : star M = -M) (hP : star P = P) :
    (M * P).trace = I * ((M * P).trace.im : ℂ) := by
  have h : star (M * P).trace = -(M * P).trace := by
    rw [← trace_conjTranspose, ← star_eq_conjTranspose, star_mul, hM, hP, mul_neg, trace_neg, trace_mul_comm]
  have hre : (M * P).trace.re = 0 := by
    have := congrArg Complex.re h
    simp only [star_def, conj_re, neg_re] at this
    linarith
  apply Complex.ext <;> simp [hre]

/-! ## One thing -/

theorem a_conj (M : Matrix (Fin 2) (Fin 2) ℂ) : a * M * a⁻¹ = σ₁ * M * σ₁ := by
  rw [a_inv_neg, a_eq]
  simp only [smul_mul_assoc, mul_neg, mul_smul_comm, smul_smul, ← neg_smul, I_mul_I, neg_neg, one_smul]

theorem c_conj' (M : Matrix (Fin 2) (Fin 2) ℂ) : c * M * c⁻¹ = σ₃ * M * σ₃ := by
  rw [c_inv_neg, c_eq]
  simp only [smul_mul_assoc, mul_neg, mul_smul_comm, smul_smul, I_mul_I, neg_one_smul, neg_neg]

/-- **The closure of what the frames generate holds every turn about each of the three axes.** -/
theorem axes_mem_groupOne :
    I • σ₁ ∈ lieAlgebraOf groupOne ∧ I • σ₂ ∈ lieAlgebraOf groupOne ∧ I • σ₃ ∈ lieAlgebraOf groupOne := by
  obtain ⟨L, hL⟩ := lieSubalgebra_of_closed isClosed_groupOne groupOne_le
  have hmem : ∀ X, X ∈ lieAlgebraOf groupOne ↔ X ∈ L := fun X => by rw [← hL]; rfl
  have hA := w_axis_mem
  have hS : Real.sin (Real.pi / 8) ≠ 0 :=
    (Real.sin_pos_of_pos_of_lt_pi (by positivity) (by linarith [Real.pi_pos])).ne'
  have hC : Real.cos (Real.pi / 8) ≠ 0 :=
    (Real.cos_pos_of_mem_Ioo ⟨by linarith [Real.pi_pos], by linarith [Real.pi_pos]⟩).ne'
  set p : ℝ := Real.cos (Real.pi / 8) * Real.sin (Real.pi / 8) with hp
  set q : ℝ := Real.sin (Real.pi / 8) ^ 2 with hq
  have hp0 : p ≠ 0 := mul_ne_zero hC hS
  have hq0 : q ≠ 0 := pow_ne_zero 2 hS
  have hAeq : w - ((Real.cos (Real.pi / 8) ^ 2 : ℝ) : ℂ) • 1 =
      -(I • ((p : ℂ) • σ₁ - (q : ℂ) • σ₂ + (p : ℂ) • σ₃)) := by rw [w_eq]; abel
  rw [hAeq] at hA
  have hAa := conj_mem_groupOne frames_mem_groupOne.1 hA
  have hAc := conj_mem_groupOne c_mem_groupOne hA
  rw [a_conj] at hAa
  rw [c_conj'] at hAc
  have h121 : σ₁ * σ₂ * σ₁ = -σ₂ := by rw [σ₁σ₂, smul_mul_assoc, σ₃σ₁, smul_smul, I_mul_I, neg_one_smul]
  have h131 : σ₁ * σ₃ * σ₁ = -σ₃ := by
    rw [σ₁σ₃, neg_mul, smul_mul_assoc, σ₂σ₁, smul_neg, neg_neg, smul_smul, I_mul_I, neg_one_smul]
  have h313 : σ₃ * σ₁ * σ₃ = -σ₁ := by rw [σ₃σ₁, smul_mul_assoc, σ₂σ₃, smul_smul, I_mul_I, neg_one_smul]
  have h323 : σ₃ * σ₂ * σ₃ = -σ₂ := by
    rw [σ₃σ₂, neg_mul, smul_mul_assoc, σ₁σ₃, smul_neg, neg_neg, smul_smul, I_mul_I, neg_one_smul]
  have e1 : σ₁ * -(I • ((p : ℂ) • σ₁ - (q : ℂ) • σ₂ + (p : ℂ) • σ₃)) * σ₁ =
      -(I • ((p : ℂ) • σ₁ + (q : ℂ) • σ₂ - (p : ℂ) • σ₃)) := by
    simp only [mul_neg, neg_mul, mul_smul_comm, smul_mul_assoc, mul_add, mul_sub, add_mul, sub_mul, σ₁_sq, one_mul,
      h121, h131]
    module
  have e3 : σ₃ * -(I • ((p : ℂ) • σ₁ - (q : ℂ) • σ₂ + (p : ℂ) • σ₃)) * σ₃ =
      -(I • (-((p : ℂ) • σ₁) + (q : ℂ) • σ₂ + (p : ℂ) • σ₃)) := by
    simp only [mul_neg, neg_mul, mul_smul_comm, smul_mul_assoc, mul_add, mul_sub, add_mul, sub_mul, σ₃_sq, one_mul,
      h313, h323]
    module
  rw [e1] at hAa
  rw [e3] at hAc
  rw [hmem] at hA hAa hAc
  have hpc : (p : ℂ) ≠ 0 := by exact_mod_cast hp0
  have hqc : (q : ℂ) ≠ 0 := by exact_mod_cast hq0
  have h1 : I • σ₁ ∈ L := by
    have h := L.smul_mem (-(2 * p)⁻¹) (L.add_mem hA hAa)
    convert h using 1
    rw [← Complex.coe_smul]
    push_cast
    match_scalars <;> field_simp <;> ring
  have h3 : I • σ₃ ∈ L := by
    have h := L.smul_mem (-(2 * p)⁻¹) (L.add_mem hA hAc)
    convert h using 1
    rw [← Complex.coe_smul]
    push_cast
    match_scalars <;> field_simp <;> ring
  have h2 : I • σ₂ ∈ L := by
    have h := L.smul_mem q⁻¹ (L.add_mem (L.add_mem hA (L.smul_mem p h1)) (L.smul_mem p h3))
    convert h using 1
    rw [← Complex.coe_smul, ← Complex.coe_smul, ← Complex.coe_smul]
    push_cast
    match_scalars <;> field_simp <;> ring
  exact ⟨(hmem _).2 h1, (hmem _).2 h2, (hmem _).2 h3⟩

/-- Every 2 by 2 matrix in terms of the four. -/
theorem pauli_expand (M : Matrix (Fin 2) (Fin 2) ℂ) :
    M = ∑ j : Fin 4, ((M * pauli j).trace / 2) • pauli j := by
  ext i j
  fin_cases i <;> fin_cases j <;>
    simp [Fin.sum_univ_four, pauli, σ₁, σ₂, σ₃, trace_fin_two, Matrix.mul_apply] <;> ring_nf <;>
    simp only [I_sq] <;> ring

/-- **The three axes span `su (Fin 2)`.** -/
theorem span_axes : Submodule.span ℝ {I • σ₁, I • σ₂, I • σ₃} = (su (Fin 2)).toSubmodule := by
  apply le_antisymm
  · rw [Submodule.span_le]
    rintro X (rfl | rfl | rfl)
    · exact ⟨by rw [star_smul, star_σ₁, star_def, conj_I, neg_smul], by rw [trace_smul, trace_σ₁, smul_zero]⟩
    · exact ⟨by rw [star_smul, star_σ₂, star_def, conj_I, neg_smul], by rw [trace_smul, trace_σ₂, smul_zero]⟩
    · exact ⟨by rw [star_smul, star_σ₃, star_def, conj_I, neg_smul], by rw [trace_smul, trace_σ₃, smul_zero]⟩
  · intro M hM
    obtain ⟨hs, ht⟩ := hM
    have key : ∀ j : Fin 4, ((M * pauli j).trace / 2) • pauli j =
        ((M * pauli j).trace.im / 2) • (I • pauli j) := fun j => by
      rw [trace_skew hs (star_pauli j), ← Complex.coe_smul, smul_smul]
      congr 1; simp; ring
    rw [pauli_expand M]
    refine Submodule.sum_mem _ fun j _ => ?_
    by_cases hj : j = 0
    · rw [hj, show pauli 0 = 1 from rfl, mul_one, ht, zero_div, zero_smul]; exact Submodule.zero_mem _
    rw [key]
    apply Submodule.smul_mem
    fin_cases j
    · exact absurd rfl hj
    · exact Submodule.subset_span (by simp [pauli])
    · exact Submodule.subset_span (by simp [pauli])
    · exact Submodule.subset_span (by simp [pauli])

/-! ## The contact -/

/-- The contact between two things, `exp (-i g σ₃ ⊗ σ₃)`. -/
def K (g : ℝ) : Matrix (Fin 2 × Fin 2) (Fin 2 × Fin 2) ℂ := NormedSpace.exp ((-(I * (g : ℂ))) • (σ₃ ⊗ₖ σ₃))

/-- The record's reversible read, `exp (-i g (n · σ) ⊗ σ₁)`, for an axis `n`. -/
def Uread (n : Fin 3 → ℝ) (g : ℝ) : Matrix (Fin 2 × Fin 2) (Fin 2 × Fin 2) ℂ :=
  NormedSpace.exp ((-(I * (g : ℂ))) • (((n 0 : ℂ) • σ₁ + (n 1 : ℂ) • σ₂ + (n 2 : ℂ) • σ₃) ⊗ₖ σ₁))

theorem σ₃_kron_σ₃ : σ₃ ⊗ₖ σ₃ = diagonal fun p : Fin 2 × Fin 2 => if p.1 = p.2 then (1 : ℂ) else -1 := by
  ext ⟨i, j⟩ ⟨k, l⟩
  fin_cases i <;> fin_cases j <;> fin_cases k <;> fin_cases l <;> simp [σ₃]

/-- **`K g = diag (e^{-ig}, e^{ig}, e^{ig}, e^{-ig})`.** -/
theorem K_eq_diagonal (g : ℝ) : K g = diagonal fun p : Fin 2 × Fin 2 =>
    if p.1 = p.2 then exp (-(I * (g : ℂ))) else exp (I * (g : ℂ)) := by
  rw [K, σ₃_kron_σ₃, ← diagonal_smul, Matrix.exp_diagonal]
  congr 1
  funext p
  rw [Pi.coe_exp, ← Complex.exp_eq_exp_ℂ, Pi.smul_apply]
  split <;> simp

/-- **`K g` is the record's read, seen through `y` on the second thing.** -/
theorem K_eq_Uread (g : ℝ) : K g = (1 ⊗ₖ y⁻¹) * Uread ![0, 0, 1] g * (1 ⊗ₖ y) := by
  have hy : y * y⁻¹ = 1 := mul_nonsing_inv _ isUnit_det_y
  have hy' : y⁻¹ * y = 1 := nonsing_inv_mul _ isUnit_det_y
  have hinv : ((1 : Matrix (Fin 2) (Fin 2) ℂ) ⊗ₖ y)⁻¹ = 1 ⊗ₖ y⁻¹ :=
    inv_eq_left_inv (by rw [← mul_kronecker_mul, hy', one_mul, one_kronecker_one])
  have hu : IsUnit ((1 : Matrix (Fin 2) (Fin 2) ℂ) ⊗ₖ y) :=
    IsUnit.of_mul_eq_one (1 ⊗ₖ y⁻¹) (by rw [← mul_kronecker_mul, hy, one_mul, one_kronecker_one])
  have h1 : y⁻¹ * σ₁ * y = σ₃ := by
    rw [← y_conj_σ₃]
    calc _ = y⁻¹ * y * σ₃ * (y⁻¹ * y) := by simp only [mul_assoc]
      _ = σ₃ := by rw [hy', one_mul, mul_one]
  rw [Uread, ← hinv, ← Matrix.exp_conj' _ _ hu, hinv, K]
  congr 1
  simp only [mul_smul_comm, smul_mul_assoc, ← mul_kronecker_mul, one_mul, mul_one, h1]
  simp

/-- `K g = cos g - i sin g σ₃ ⊗ σ₃`. -/
theorem K_eq (g : ℝ) : K g = (Real.cos g : ℂ) • 1 - (I * (Real.sin g : ℂ)) • (σ₃ ⊗ₖ σ₃) := by
  rw [K_eq_diagonal, σ₃_kron_σ₃, ← diagonal_one, ← diagonal_smul, ← diagonal_smul, diagonal_sub]
  congr 1
  funext p
  simp only [Pi.smul_apply, smul_eq_mul, mul_one]
  split
  · rw [show -(I * (g : ℂ)) = ((-g : ℝ) : ℂ) * I by push_cast; ring, exp_mul_I, ← ofReal_cos, ← ofReal_sin,
      Real.cos_neg, Real.sin_neg]
    push_cast; ring
  · rw [show I * (g : ℂ) = (g : ℂ) * I by ring, exp_mul_I, ← ofReal_cos, ← ofReal_sin]
    ring

theorem K_mul_neg (g : ℝ) : K g * K (-g) = 1 := by
  rw [K_eq_diagonal, K_eq_diagonal, diagonal_mul_diagonal, ← diagonal_one]
  congr 1
  funext p
  split <;> rw [← Complex.exp_add] <;> simp

theorem K_inv (g : ℝ) : (K g)⁻¹ = K (-g) := inv_eq_right_inv (K_mul_neg g)

/-- **The contact turns `i σ₁ ⊗ 1` toward `i σ₂ ⊗ σ₃`, by the angle `2g`.** -/
theorem K_conj (g : ℝ) : K g * (I • (σ₁ ⊗ₖ (1 : Matrix (Fin 2) (Fin 2) ℂ))) * (K g)⁻¹ =
    Real.cos (2 * g) • (I • (σ₁ ⊗ₖ (1 : Matrix (Fin 2) (Fin 2) ℂ))) + Real.sin (2 * g) • (I • (σ₂ ⊗ₖ σ₃)) := by
  have hZX : (σ₃ ⊗ₖ σ₃) * (σ₁ ⊗ₖ (1 : Matrix (Fin 2) (Fin 2) ℂ)) = I • (σ₂ ⊗ₖ σ₃) := by
    rw [← mul_kronecker_mul, σ₃σ₁, mul_one, smul_kronecker]
  have hYZ : (σ₂ ⊗ₖ σ₃) * (σ₃ ⊗ₖ σ₃) = I • (σ₁ ⊗ₖ (1 : Matrix (Fin 2) (Fin 2) ℂ)) := by
    rw [← mul_kronecker_mul, σ₂σ₃, σ₃_sq, smul_kronecker]
  have hXZ : (σ₁ ⊗ₖ (1 : Matrix (Fin 2) (Fin 2) ℂ)) * (σ₃ ⊗ₖ σ₃) = -(I • (σ₂ ⊗ₖ σ₃)) := by
    rw [← mul_kronecker_mul, σ₁σ₃, one_mul, ← neg_smul, smul_kronecker, neg_smul]
  rw [K_inv, K_eq, K_eq, Real.cos_neg, Real.sin_neg, Real.cos_two_mul', Real.sin_two_mul, ← Complex.coe_smul,
    ← Complex.coe_smul]
  simp only [sub_mul, mul_sub, smul_mul_assoc, mul_smul_comm, one_mul, mul_one, hZX, hXZ, hYZ]
  simp only [ofReal_mul, ofReal_sub, ofReal_pow, ofReal_neg, ofReal_ofNat]
  generalize (Real.cos g : ℂ) = C, (Real.sin g : ℂ) = S
  match_scalars
  · linear_combination (-S ^ 2 * I * (I ^ 2 - 1)) * I_sq
  · linear_combination (-2 * S * C * I) * I_sq

/-! ## Two things -/

/-- The direction `i σ_j ⊗ σ_k`, with `σ_0 = 1`. The pair `(0, 0)` is not a direction of `su`. -/
def dir (p : Fin 4 × Fin 4) : Matrix (Fin 2 × Fin 2) (Fin 2 × Fin 2) ℂ := I • (pauli p.1 ⊗ₖ pauli p.2)

/-- The six local directions `i σ_j ⊗ 1` and `1 ⊗ i σ_j`. -/
def localDirs : Set (Matrix (Fin 2 × Fin 2) (Fin 2 × Fin 2) ℂ) :=
  {X | ∃ j : Fin 4, j ≠ 0 ∧ (X = dir (j, 0) ∨ X = dir (0, j))}

/-- The six local directions and their conjugates by the contact. -/
def directions (g : ℝ) : Set (Matrix (Fin 2 × Fin 2) (Fin 2 × Fin 2) ℂ) :=
  localDirs ∪ (fun X => K g * X * (K g)⁻¹) '' localDirs

theorem star_kron_pauli (p : Fin 4 × Fin 4) : star (pauli p.1 ⊗ₖ pauli p.2) = pauli p.1 ⊗ₖ pauli p.2 := by
  rw [star_eq_conjTranspose, conjTranspose_kronecker, ← star_eq_conjTranspose, ← star_eq_conjTranspose, star_pauli,
    star_pauli]

theorem dir_mem_su {p : Fin 4 × Fin 4} (hp : p ≠ 0) : dir p ∈ su (Fin 2 × Fin 2) := by
  refine ⟨by rw [dir, star_smul, star_kron_pauli, star_def, conj_I, neg_smul], ?_⟩
  rw [dir, trace_smul, trace_kronecker]
  by_cases h1 : p.1 = 0
  · have h2 : p.2 ≠ 0 := fun h2 => hp (Prod.ext h1 h2)
    rw [trace_pauli h2, mul_zero, smul_zero]
  · rw [trace_pauli h1, zero_mul, smul_zero]

/-- Every 4 by 4 matrix in terms of the sixteen products. -/
theorem pauli_expand_two (M : Matrix (Fin 2 × Fin 2) (Fin 2 × Fin 2) ℂ) :
    M = ∑ p : Fin 4 × Fin 4, ((M * (pauli p.1 ⊗ₖ pauli p.2)).trace / 4) • (pauli p.1 ⊗ₖ pauli p.2) := by
  ext ⟨i, j⟩ ⟨k, l⟩
  fin_cases i <;> fin_cases j <;> fin_cases k <;> fin_cases l <;>
    simp [Fintype.sum_prod_type, Fin.sum_univ_four, pauli, σ₁, σ₂, σ₃, trace, Matrix.mul_apply] <;>
    ring_nf <;> simp only [I_sq] <;> ring

/-- **The fifteen directions span `su (Fin 2 × Fin 2)`.** -/
theorem span_dirs : Submodule.span ℝ (dir '' {p | p ≠ 0}) = (su (Fin 2 × Fin 2)).toSubmodule := by
  apply le_antisymm
  · rw [Submodule.span_le]
    rintro _ ⟨p, hp, rfl⟩
    exact dir_mem_su hp
  · intro M hM
    obtain ⟨hs, ht⟩ := hM
    rw [pauli_expand_two M]
    refine Submodule.sum_mem _ fun p _ => ?_
    by_cases hp : p = 0
    · have h1 : pauli p.1 ⊗ₖ pauli p.2 = 1 := by rw [hp]; exact one_kronecker_one
      rw [h1, mul_one, ht, zero_div, zero_smul]; exact Submodule.zero_mem _
    · have key : ((M * (pauli p.1 ⊗ₖ pauli p.2)).trace / 4) • (pauli p.1 ⊗ₖ pauli p.2) =
          ((M * (pauli p.1 ⊗ₖ pauli p.2)).trace.im / 4) • dir p := by
        rw [trace_skew hs (star_kron_pauli p), ← Complex.coe_smul, dir, smul_smul]
        congr 1; simp; ring
      rw [key]
      exact Submodule.smul_mem _ _ (Submodule.subset_span ⟨p, hp, rfl⟩)

/-- One turn of the three axes: `[i σ_j, i σ_k] = -2 i σ_l` for `(j, k, l)` a cyclic turn of `(1, 2, 3)`. -/
theorem pauli_comm {j k l : Fin 4} (h : (j, k, l) = (1, 2, 3) ∨ (j, k, l) = (2, 3, 1) ∨ (j, k, l) = (3, 1, 2)) :
    pauli j * pauli k - pauli k * pauli j = (2 * I) • pauli l := by
  have e1 : pauli 1 = σ₁ := rfl
  have e2 : pauli 2 = σ₂ := rfl
  have e3 : pauli 3 = σ₃ := rfl
  rcases h with h | h | h <;> obtain ⟨rfl, rfl, rfl⟩ : j = _ ∧ k = _ ∧ l = _ := by simpa using h
  · rw [e1, e2, e3, σ₁σ₂, σ₂σ₁]; module
  · rw [e1, e2, e3, σ₂σ₃, σ₃σ₂]; module
  · rw [e1, e2, e3, σ₃σ₁, σ₁σ₃]; module

theorem sub_kron (A B C : Matrix (Fin 2) (Fin 2) ℂ) : (A - B) ⊗ₖ C = A ⊗ₖ C - B ⊗ₖ C := by
  ext ⟨i, j⟩ ⟨k, l⟩; exact sub_mul _ _ _
theorem kron_sub (A B C : Matrix (Fin 2) (Fin 2) ℂ) : A ⊗ₖ (B - C) = A ⊗ₖ B - A ⊗ₖ C := by
  ext ⟨i, j⟩ ⟨k, l⟩; exact mul_sub _ _ _

theorem bracket_left {j k l : Fin 4} (m : Fin 4)
    (h : (j, k, l) = (1, 2, 3) ∨ (j, k, l) = (2, 3, 1) ∨ (j, k, l) = (3, 1, 2)) :
    ⁅dir (j, 0), dir (k, m)⁆ = (-2 : ℝ) • dir (l, m) := by
  have h0 : pauli 0 = 1 := rfl
  rw [Ring.lie_def, dir, dir, dir, smul_mul_smul_comm, smul_mul_smul_comm, ← smul_sub, ← mul_kronecker_mul,
    ← mul_kronecker_mul, h0, one_mul, mul_one, ← sub_kron, pauli_comm h, smul_kronecker, ← Complex.coe_smul,
    smul_smul, smul_smul]
  congr 1
  push_cast
  linear_combination (2 * I) * I_mul_I

theorem bracket_right {j k l : Fin 4} (m : Fin 4)
    (h : (j, k, l) = (1, 2, 3) ∨ (j, k, l) = (2, 3, 1) ∨ (j, k, l) = (3, 1, 2)) :
    ⁅dir (0, j), dir (m, k)⁆ = (-2 : ℝ) • dir (m, l) := by
  have h0 : pauli 0 = 1 := rfl
  rw [Ring.lie_def, dir, dir, dir, smul_mul_smul_comm, smul_mul_smul_comm, ← smul_sub, ← mul_kronecker_mul,
    ← mul_kronecker_mul, h0, one_mul, mul_one, ← kron_sub, pauli_comm h, kronecker_smul, ← Complex.coe_smul,
    smul_smul, smul_smul]
  congr 1
  push_cast
  linear_combination (2 * I) * I_mul_I

/-- **For `sin (2g) ≠ 0` the brackets give all fifteen directions.** -/
theorem dirs_mem_lieSpan {g : ℝ} (hg : Real.sin (2 * g) ≠ 0) {p : Fin 4 × Fin 4} (hp : p ≠ 0) :
    dir p ∈ LieSubalgebra.lieSpan ℝ (Matrix (Fin 2 × Fin 2) (Fin 2 × Fin 2) ℂ) (directions g) := by
  set L := LieSubalgebra.lieSpan ℝ (Matrix (Fin 2 × Fin 2) (Fin 2 × Fin 2) ℂ) (directions g) with hL
  have hsub : directions g ⊆ L := LieSubalgebra.subset_lieSpan
  have hl : ∀ j : Fin 4, j ≠ 0 → dir (j, 0) ∈ L := fun j hj => hsub (Or.inl ⟨j, hj, Or.inl rfl⟩)
  have hr : ∀ j : Fin 4, j ≠ 0 → dir (0, j) ∈ L := fun j hj => hsub (Or.inl ⟨j, hj, Or.inr rfl⟩)
  -- a bracket gives a real multiple, and the multiple is not zero
  have step : ∀ X Y Z : Matrix (Fin 2 × Fin 2) (Fin 2 × Fin 2) ℂ, ⁅X, Y⁆ = (-2 : ℝ) • Z → X ∈ L → Y ∈ L → Z ∈ L := by
    intro X Y Z h hX hY
    have h1 := L.smul_mem (-2 : ℝ)⁻¹ (h ▸ L.lie_mem hX hY)
    rwa [smul_smul, inv_mul_cancel₀ (by norm_num), one_smul] at h1
  -- the conjugate of `i σ₁ ⊗ 1` holds `i σ₂ ⊗ σ₃`
  have h23 : dir (2, 3) ∈ L := by
    have h1 : K g * dir (1, 0) * (K g)⁻¹ ∈ L := hsub (Or.inr ⟨_, ⟨1, by decide, Or.inl rfl⟩, rfl⟩)
    have h2 : K g * dir (1, 0) * (K g)⁻¹ = Real.cos (2 * g) • dir (1, 0) + Real.sin (2 * g) • dir (2, 3) := K_conj g
    rw [h2] at h1
    have h3 := L.smul_mem (Real.sin (2 * g))⁻¹ (L.sub_mem h1 (L.smul_mem (Real.cos (2 * g)) (hl 1 (by decide))))
    rwa [add_sub_cancel_left, smul_smul, inv_mul_cancel₀ hg, one_smul] at h3
  -- turn the first place, then the second
  have h33 : dir (3, 3) ∈ L := step _ _ _ (bracket_left 3 (Or.inl rfl)) (hl 1 (by decide)) h23
  have h13 : dir (1, 3) ∈ L := step _ _ _ (bracket_left 3 (Or.inr (Or.inl rfl))) (hl 2 (by decide)) h33
  have hj3 : ∀ j : Fin 4, j ≠ 0 → dir (j, 3) ∈ L := by
    intro j hj
    fin_cases j
    · exact absurd rfl hj
    · exact h13
    · exact h23
    · exact h33
  have hj1 : ∀ j : Fin 4, j ≠ 0 → dir (j, 1) ∈ L := fun j hj =>
    step _ _ _ (bracket_right j (Or.inr (Or.inl rfl))) (hr 2 (by decide)) (hj3 j hj)
  have hj2 : ∀ j : Fin 4, j ≠ 0 → dir (j, 2) ∈ L := fun j hj =>
    step _ _ _ (bracket_right j (Or.inr (Or.inr rfl))) (hr 3 (by decide)) (hj1 j hj)
  obtain ⟨j, k⟩ := p
  by_cases hj : j = 0
  · subst hj
    exact hr k fun hk => hp (by rw [hk]; rfl)
  · fin_cases k
    · exact hl j hj
    · exact hj1 j hj
    · exact hj2 j hj
    · exact hj3 j hj

theorem K_mem_SU (g : ℝ) : K g ∈ specialUnitaryGroup (Fin 2 × Fin 2) ℂ := by
  have hs : star (K g) = K (-g) := by
    rw [K_eq, K_eq, star_sub, star_smul, star_smul, star_one, star_eq_conjTranspose (σ₃ ⊗ₖ σ₃),
      conjTranspose_kronecker, ← star_eq_conjTranspose, star_σ₃, Real.cos_neg, Real.sin_neg]
    simp only [star_def, map_mul, conj_ofReal, conj_I, ofReal_neg, neg_mul, mul_neg]
  rw [mem_specialUnitaryGroup_iff, mem_unitaryGroup_iff, hs]
  refine ⟨K_mul_neg g, ?_⟩
  rw [K_eq_diagonal, det_diagonal]
  simp only [Fintype.prod_prod_type, Fin.prod_univ_two]
  norm_num [← Complex.exp_add]

theorem local_mem_su {X : Matrix (Fin 2 × Fin 2) (Fin 2 × Fin 2) ℂ} (hX : X ∈ localDirs) : X ∈ su (Fin 2 × Fin 2) := by
  obtain ⟨j, hj, rfl | rfl⟩ := hX
  · exact dir_mem_su fun h => hj (congrArg Prod.fst h)
  · exact dir_mem_su fun h => hj (congrArg Prod.snd h)

/-- The directions lie in `su`, the conjugates among them. -/
theorem directions_subset (g : ℝ) : directions g ⊆ su (Fin 2 × Fin 2) := by
  rintro _ (hX | ⟨X, hX, rfl⟩)
  · exact local_mem_su hX
  · obtain ⟨hs, ht⟩ := local_mem_su hX
    have hK := (mem_specialUnitaryGroup_iff.1 (K_mem_SU g)).1
    have hinv : (K g)⁻¹ = star (K g) := inv_eq_right_inv (mem_unitaryGroup_iff.1 hK)
    refine ⟨?_, ?_⟩
    · beta_reduce
      rw [hinv, star_mul, star_mul, star_star, hs, neg_mul, mul_neg, mul_assoc]
    · beta_reduce
      rw [trace_mul_comm, ← mul_assoc, hinv, mem_unitaryGroup_iff'.1 hK, one_mul, ht]

/-- **For `sin (2g) ≠ 0` the six local directions and their conjugates by `K g` give `su (Fin 2 × Fin 2)`.** -/
theorem lieSpan_directions {g : ℝ} (hg : Real.sin (2 * g) ≠ 0) :
    LieSubalgebra.lieSpan ℝ (Matrix (Fin 2 × Fin 2) (Fin 2 × Fin 2) ℂ) (directions g) = su (Fin 2 × Fin 2) := by
  apply le_antisymm
  · exact LieSubalgebra.lieSpan_le.2 (directions_subset g)
  · intro M hM
    have h : M ∈ Submodule.span ℝ (dir '' {p | p ≠ 0}) := by rw [span_dirs]; exact hM
    refine (Submodule.span_le (p := (LieSubalgebra.lieSpan ℝ _ (directions g)).toSubmodule)).2 ?_ h
    rintro _ ⟨p, hp, rfl⟩
    exact dirs_mem_lieSpan hg hp

end

end CIRISHolon.Reach
