/-
CIRISHolon.ReadAdjointForm: the adjoint form of the two-sector read (paper 6, Prop. p:adj), whole.

A sector of the two-sector walk carries `y = (A, B, X)`: `A` the amount in the flavour direction the
heavy state decays into, `B` the amount across it, `X` their coherence. `StraightLine` defines the
metric `adjG = diag(1, 1, 2)`, the vectors `adjV` and `adjU` and the read
`adjR p λ = 1 + (exp (-λ) - 1) v uᵀ`, and proves clauses (a), (d) and the read's half of (b). This file
adds the travel's washout `L(ω) = diag(exp (-ω), 1, exp (-ω/2))`, its half of (b), and clause (c), and
states the proposition as one theorem.

PROVED (all real `λ`, `μ`, `ω`; the paper takes them non-negative):

  * `adj_a`                 (a) `uᵀ v = 1`, `R(λ) R(μ) = R(λ + μ)`, `R(0) = 1` (`StraightLine.adj_uv`,
                            `adjR_mul`, `adjR_zero`).
  * `adj_b`                 (b) `G v = 2 u`; `R(λ)` and `L(ω)` are `G`-self-adjoint (`adj_Gv`,
                            `adjR_self_adjoint`, `adjL_self_adjoint`).
  * `adj_c`                 (c) the `G`-adjoint of `R L` is `L R`, and nothing else is. It is
                            `StraightLine.adjoint_of_travel_then_read` on the matrices with the
                            `G`-adjoint as their star.
  * `adj_d`                 (d) every read keeps the count and fixes every `y` with `uᵀ y = 0`, in
                            particular `0` (`adjR_keeps_count`, `adjR_fixes`).
  * `adjoint_form`          the proposition: the four together.
  * `isGAdjoint_iff_form`   `G M' = Mᵀ G` says `⟨M y, y'⟩ = ⟨y, M' y'⟩` for `⟨y, y'⟩ = yᵀ G y'`.
  * `bloch_adjR`            on the real Bloch plane `(2 X, 0, A - B)` this read is the library's
                            `Read.read`, with axis `(σ, 0, -γ)` and keep `exp (-λ)`.
-/
import CIRISHolon.Read
import CIRISHolon.StraightLine
import Mathlib.Data.Matrix.Mul
import Mathlib.LinearAlgebra.Matrix.Notation

namespace CIRISHolon.ReadAdjointForm

open Matrix StraightLine

/-- A sector's state `(A, B, X)`. -/
abbrev Vec3 := Fin 3 → ℝ

/-- A `3 x 3` real matrix. -/
abbrev Mat3 := Matrix (Fin 3) (Fin 3) ℝ

/-- The washout `L(ω) = diag(exp (-ω), 1, exp (-ω/2))`. -/
noncomputable def adjL (w : ℝ) : Mat3 := diagonal ![Real.exp (-w), 1, Real.exp (-w / 2)]

/-- The count `t(y) = A + B`. -/
def count (y : Vec3) : ℝ := y 0 + y 1

/-- `M'` is the `G`-adjoint of `M`: `G M' = Mᵀ G`. -/
def IsGAdjoint (M M' : Mat3) : Prop := adjG * M' = Mᵀ * adjG

/-- The form `⟨y, y'⟩ = yᵀ G y'`. -/
def gForm (y y' : Vec3) : ℝ := y ⬝ᵥ (adjG *ᵥ y')

/-! ## The read on a state -/

theorem adjSigma_pos (p : ℝ) (h0 : 0 < p) (h1 : p < 1) : 0 < adjSigma p :=
  mul_pos two_pos (Real.sqrt_pos.mpr (mul_pos h0 (sub_pos.mpr h1)))

/-- What the read does to a state: `R(λ) y = y + (exp (-λ) - 1) (uᵀ y) v`. -/
theorem adjR_mulVec (p l : ℝ) (y : Vec3) :
    adjR p l *ᵥ y = y + ((Real.exp (-l) - 1) * (adjU p ⬝ᵥ y)) • adjV p := by
  have hM : vecMulVec (adjV p) (adjU p) *ᵥ y = (adjU p ⬝ᵥ y) • adjV p := by
    funext i
    simp only [mulVec, dotProduct, vecMulVec_apply, Pi.smul_apply, smul_eq_mul, Finset.sum_mul]
    exact Finset.sum_congr rfl (fun k _ => by ring)
  rw [adjR, add_mulVec, one_mulVec, smul_mulVec, hM, smul_smul]

/-! ## (a) and (b) -/

/-- **(a)** `uᵀ v = 1`, `R(λ) R(μ) = R(λ + μ)` and `R(0) = 1`. -/
theorem adj_a (p : ℝ) (h0 : 0 < p) (h1 : p < 1) :
    adjU p ⬝ᵥ adjV p = 1 ∧ (∀ l m, adjR p l * adjR p m = adjR p (l + m)) ∧ adjR p 0 = 1 :=
  ⟨adj_uv p h0.le h1.le, adjR_mul p h0.le h1.le, adjR_zero p⟩

/-- **(b)** `R(λ)` is `G`-self-adjoint. -/
theorem adjR_isGAdjoint (p l : ℝ) : IsGAdjoint (adjR p l) (adjR p l) :=
  (adjR_self_adjoint p l).symm

/-- **(b)** `L(ω)` is `G`-self-adjoint. -/
theorem adjL_self_adjoint (w : ℝ) : IsGAdjoint (adjL w) (adjL w) := by
  unfold IsGAdjoint adjG adjL
  rw [diagonal_transpose, diagonal_mul_diagonal, diagonal_mul_diagonal]
  congr 1
  funext i
  exact mul_comm _ _

/-- **(b)** `G v = 2 u`, and `R(λ)` and `L(ω)` are `G`-self-adjoint. -/
theorem adj_b (p : ℝ) :
    adjG *ᵥ adjV p = (2 : ℝ) • adjU p ∧ (∀ l, adjG * adjR p l = (adjR p l)ᵀ * adjG) ∧
      (∀ w, adjG * adjL w = (adjL w)ᵀ * adjG) :=
  ⟨adj_Gv p, adjR_isGAdjoint p, adjL_self_adjoint⟩

/-! ## (c) -/

/-- The inverse of the metric. -/
noncomputable def Ginv : Mat3 := diagonal ![1, 1, 1 / 2]

theorem Ginv_mul_G : Ginv * adjG = 1 := by
  rw [Ginv, adjG, diagonal_mul_diagonal, ← diagonal_one]
  congr 1
  funext i
  fin_cases i <;> simp

theorem G_mul_Ginv : adjG * Ginv = 1 := by
  rw [Ginv, adjG, diagonal_mul_diagonal, ← diagonal_one]
  congr 1
  funext i
  fin_cases i <;> simp

/-- The `G`-adjoint as an operation: `M ↦ G⁻¹ Mᵀ G`. -/
noncomputable def gAdjoint (M : Mat3) : Mat3 := Ginv * Mᵀ * adjG

/-- `M'` is the `G`-adjoint of `M` exactly when it is `G⁻¹ Mᵀ G`: there is one, and only one. -/
theorem isGAdjoint_iff (M M' : Mat3) : IsGAdjoint M M' ↔ gAdjoint M = M' := by
  unfold IsGAdjoint gAdjoint
  constructor
  · intro h
    rw [Matrix.mul_assoc, ← h, ← Matrix.mul_assoc, Ginv_mul_G, Matrix.one_mul]
  · intro h
    rw [← h, ← Matrix.mul_assoc, ← Matrix.mul_assoc, G_mul_Ginv, Matrix.one_mul]

/-- `G M' = Mᵀ G` says that `M'` is the adjoint for the form: `⟨M y, y'⟩ = ⟨y, M' y'⟩`. -/
theorem isGAdjoint_iff_form (M M' : Mat3) :
    IsGAdjoint M M' ↔ ∀ y y', gForm (M *ᵥ y) y' = gForm y (M' *ᵥ y') := by
  have hl : ∀ y y', gForm (M *ᵥ y) y' = y ⬝ᵥ ((Mᵀ * adjG) *ᵥ y') := by
    intro y y'
    rw [gForm, ← mulVec_mulVec, dotProduct_mulVec y, vecMul_transpose]
  have hr : ∀ y y', gForm y (M' *ᵥ y') = y ⬝ᵥ ((adjG * M') *ᵥ y') := by
    intro y y'
    rw [gForm, mulVec_mulVec]
  constructor
  · intro h y y'
    rw [hl, hr, show adjG * M' = Mᵀ * adjG from h]
  · intro h
    show adjG * M' = Mᵀ * adjG
    ext i j
    have := h (Pi.single i 1) (Pi.single j 1)
    rw [hl, hr] at this
    simpa using this.symm

/-- The matrices with the `G`-adjoint as their star: an involution that reverses products. It is not
an instance; `Matrix` keeps its own star, the transpose. -/
@[reducible] noncomputable def gStarMul : StarMul Mat3 where
  star := gAdjoint
  star_involutive := fun M => by
    have hG : adjGᵀ = adjG := diagonal_transpose _
    have hI : Ginvᵀ = Ginv := diagonal_transpose _
    show gAdjoint (gAdjoint M) = M
    unfold gAdjoint
    rw [transpose_mul, transpose_mul, transpose_transpose, hG, hI]
    calc Ginv * (adjG * (M * Ginv)) * adjG = (Ginv * adjG) * M * (Ginv * adjG) := by
          simp only [Matrix.mul_assoc]
      _ = M := by rw [Ginv_mul_G, Matrix.one_mul, Matrix.mul_one]
  star_mul := fun M N => by
    show gAdjoint (M * N) = gAdjoint N * gAdjoint M
    unfold gAdjoint
    rw [transpose_mul]
    calc Ginv * (Nᵀ * Mᵀ) * adjG = Ginv * Nᵀ * (1 : Mat3) * Mᵀ * adjG := by
          rw [Matrix.mul_one]; simp only [Matrix.mul_assoc]
      _ = Ginv * Nᵀ * adjG * (Ginv * Mᵀ * adjG) := by
          rw [← G_mul_Ginv]; simp only [Matrix.mul_assoc]

/-- The `G`-adjoint of travel-then-read `R(λ) L(ω)` is read-then-travel `L(ω) R(λ)`: the library's
`StraightLine.adjoint_of_travel_then_read`, with the `G`-adjoint for the star. -/
theorem adjR_adjL_isGAdjoint (p l w : ℝ) : IsGAdjoint (adjR p l * adjL w) (adjL w * adjR p l) :=
  (isGAdjoint_iff _ _).mpr
    (@adjoint_of_travel_then_read Mat3 _ gStarMul (adjL w) (adjR p l)
      ((isGAdjoint_iff _ _).mp (adjL_self_adjoint w))
      ((isGAdjoint_iff _ _).mp (adjR_isGAdjoint p l)))

/-- **(c)** The `G`-adjoint of `R(λ) L(ω)` is `L(ω) R(λ)`, and nothing else is. -/
theorem adj_c (p l w : ℝ) (M' : Mat3) :
    adjG * M' = (adjR p l * adjL w)ᵀ * adjG ↔ M' = adjL w * adjR p l := by
  constructor
  · intro h
    rw [← (isGAdjoint_iff _ _).mp h, (isGAdjoint_iff _ _).mp (adjR_adjL_isGAdjoint p l w)]
  · rintro rfl
    exact adjR_adjL_isGAdjoint p l w

/-! ## (d) -/

/-- **(d)** `t ∘ R(λ) = t`, and `R(λ)` fixes every `y` with `uᵀ y = 0`, in particular `0`. -/
theorem adj_d (p : ℝ) :
    (∀ l, count ∘ (adjR p l).mulVec = count) ∧
      (∀ l y, adjU p ⬝ᵥ y = 0 → adjR p l *ᵥ y = y) ∧ (∀ l, adjR p l *ᵥ (0 : Vec3) = 0) :=
  ⟨fun l => funext (adjR_keeps_count p l), adjR_fixes p, fun _ => mulVec_zero _⟩

/-! ## The proposition -/

/-- **The adjoint form** (paper 6, Prop. p:adj). For `0 < p < 1`: (a) `uᵀ v = 1`,
`R(λ) R(μ) = R(λ + μ)` and `R(0) = 1`; (b) `G v = 2 u`, and `R(λ)` and `L(ω)` are `G`-self-adjoint;
(c) the `G`-adjoint of `R(λ) L(ω)` is `L(ω) R(λ)`; (d) `t ∘ R(λ) = t`, and `R(λ)` fixes every `y` with
`uᵀ y = 0`, in particular `0`. -/
theorem adjoint_form (p : ℝ) (h0 : 0 < p) (h1 : p < 1) :
    (adjU p ⬝ᵥ adjV p = 1 ∧ (∀ l m, adjR p l * adjR p m = adjR p (l + m)) ∧ adjR p 0 = 1) ∧
    (adjG *ᵥ adjV p = (2 : ℝ) • adjU p ∧ (∀ l, adjG * adjR p l = (adjR p l)ᵀ * adjG) ∧
      (∀ w, adjG * adjL w = (adjL w)ᵀ * adjG)) ∧
    (∀ l w, ∀ M' : Mat3, adjG * M' = (adjR p l * adjL w)ᵀ * adjG ↔ M' = adjL w * adjR p l) ∧
    ((∀ l, count ∘ (adjR p l).mulVec = count) ∧
      (∀ l y, adjU p ⬝ᵥ y = 0 → adjR p l *ᵥ y = y) ∧ (∀ l, adjR p l *ᵥ (0 : Vec3) = 0)) :=
  ⟨adj_a p h0 h1, adj_b p, adj_c p, adj_d p⟩

/-! ## The same read in the library's class -/

/-- The Bloch vector of a real two-flavour state with diagonal `A`, `B` and coherence `X`. -/
def bloch (y : Vec3) : Read.Vec := ![2 * y 2, 0, y 0 - y 1]

/-- The library's axis: in the real Bloch plane, across the direction of `v`. -/
noncomputable def blochAxis (p : ℝ) : Read.Vec := ![adjSigma p, 0, -(2 * p - 1)]

theorem blochAxis_unit (p : ℝ) (h0 : 0 < p) (h1 : p < 1) :
    Read.dot (blochAxis p) (blochAxis p) = 1 := by
  have h := adjSigma_sq p h0.le h1.le
  simp [Read.dot, blochAxis]
  linear_combination h

/-- **The two-sector read is a member of the library's class.** On the real Bloch plane `R(λ)` is
`Read.read` about the unit axis `(σ, 0, -γ)` with keep `exp (-λ)`. -/
theorem bloch_adjR (p : ℝ) (h0 : 0 < p) (h1 : p < 1) (l : ℝ) (y : Vec3) :
    bloch (adjR p l *ᵥ y) = Read.read (blochAxis p) (Real.exp (-l)) (bloch y) := by
  have h := adjSigma_sq p h0.le h1.le
  rw [adjR_mulVec]
  funext i
  fin_cases i <;>
    simp [bloch, Read.read, Read.dot, blochAxis, adjU, adjV, dotProduct, Fin.sum_univ_three]
  · linear_combination (2 * y 2 * (Real.exp (-l) - 1)) * h
  · linear_combination ((y 0 - y 1) * (Real.exp (-l) - 1)) * h

end CIRISHolon.ReadAdjointForm
