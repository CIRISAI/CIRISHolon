/-
CIRISHolon.LinkRead: the read's contact with a link.

A link puts a phase on every hop of the walk. A longitudinal link is one whose
phases come from a function on the sites, `g x / g y` on the hop from `y` to
`x`: it is a change of each site's own phase and nothing else, so nothing
measured may move. This file says when that holds with the read in the beat.

The read's turn at a sub-step of `m` half-cells is `1 - cos (m k)` on a mode `k`
(`StraightLine.gturn`). That is the hop's own function: `1 - (T^m + T^-m) / 2`
on the mode the hop `T` multiplies by `e^(i k)`. So the read is built of the
walk's hops, and the read's contact with a link is the hop's: the same phase on
every hop inside the read.

PROVED:

  * `dress_apply`           Dressing a matrix with a longitudinal link puts the
                            phase `g x / g y` on its entry from `y` to `x`.
  * `dress_mul`, `dress_add`, `dress_sub`, `dress_smul`, `dress_one`, `dress_pow`
                            Dressing every hop of a product, a sum or a power is
                            dressing the whole.
  * `dress_conjTranspose`   For phases of size one the same holds for the adjoint.
  * `turnOp_on_mode`, `turn_is_gturn`
                            The read's turn is the hop's function: on a mode the
                            hop multiplies by `e^(i k)` it is `1 - cos (m k)`.
  * `turnOp_dress`          The read's turn built of dressed hops is the dressed
                            turn.
  * `beat_dress`            With the link on the walk's hops and on the read's,
                            the kept beat is the dressed kept beat.
  * `dress_det`, `dress_trace`, `spectrum_kept`
                            A dressed matrix has the same determinant and trace,
                            and the dressed beat has the same spectrum, for every
                            `z`: a longitudinal link is pure gauge at every order
                            in the link, the read and the turn.
  * `taken_dress`, `taken_det_kept`
                            What the read takes over any number of beats is the
                            dressed form, with the same determinant.
  * `read_off_the_link_shows`
                            With the link on the walk's hops and not on the
                            read's, a longitudinal link moves a trace: `1`
                            against `3` on two sites.
  * `turn_vertex`, `turn_contact`, `turn_vertex_origin`
                            The read's first and second contact with a link at a
                            sub-step of `m` half-cells: `m sin (m k)` and
                            `m^2 cos (m k)`. The first is zero at the origin.

Hops that carry the link in a term of the form `1 - cos`: Wilson (1974, 1977), a
convergent finding the steelman credits for the turn's form.
-/
import Mathlib.LinearAlgebra.Matrix.Trace
import Mathlib.LinearAlgebra.Matrix.Determinant.Basic
import Mathlib.Analysis.SpecialFunctions.Trigonometric.Deriv
import Mathlib.Tactic

namespace CIRISHolon.LinkRead

open Matrix

variable {n : Type*} [Fintype n] [DecidableEq n]

/-- A matrix dressed with the longitudinal link of `g`. -/
noncomputable def dress (g : n → ℂ) (M : Matrix n n ℂ) : Matrix n n ℂ :=
  diagonal g * M * diagonal (fun i => (g i)⁻¹)

/-- **The link's phase on a hop.** The entry from `y` to `x` carries `g x / g y`. -/
theorem dress_apply (g : n → ℂ) (M : Matrix n n ℂ) (x y : n) :
    dress g M x y = g x * M x y * (g y)⁻¹ := by
  rw [dress, mul_diagonal, diagonal_mul]

theorem inv_cancel (g : n → ℂ) (hg : ∀ i, g i ≠ 0) :
    diagonal (fun i => (g i)⁻¹) * diagonal g = (1 : Matrix n n ℂ) := by
  rw [diagonal_mul_diagonal]
  have e : (fun i => (g i)⁻¹ * g i) = fun _ => (1 : ℂ) := by
    funext i
    exact inv_mul_cancel₀ (hg i)
  rw [e]
  exact diagonal_one

theorem cancel_inv (g : n → ℂ) (hg : ∀ i, g i ≠ 0) :
    diagonal g * diagonal (fun i => (g i)⁻¹) = (1 : Matrix n n ℂ) := by
  rw [diagonal_mul_diagonal]
  have e : (fun i => g i * (g i)⁻¹) = fun _ => (1 : ℂ) := by
    funext i
    exact mul_inv_cancel₀ (hg i)
  rw [e]
  exact diagonal_one

/-- **Dressing every hop of a product is dressing the product.** -/
theorem dress_mul (g : n → ℂ) (hg : ∀ i, g i ≠ 0) (A B : Matrix n n ℂ) :
    dress g (A * B) = dress g A * dress g B := by
  unfold dress
  have h := inv_cancel g hg
  calc diagonal g * (A * B) * diagonal (fun i => (g i)⁻¹)
      = diagonal g * A * (1 : Matrix n n ℂ) * B * diagonal (fun i => (g i)⁻¹) := by
        simp [Matrix.mul_assoc]
    _ = diagonal g * A * diagonal (fun i => (g i)⁻¹) * (diagonal g * B * diagonal (fun i => (g i)⁻¹)) := by
        rw [← h]
        simp only [Matrix.mul_assoc]

theorem dress_add (g : n → ℂ) (A B : Matrix n n ℂ) : dress g (A + B) = dress g A + dress g B := by
  unfold dress
  rw [Matrix.mul_add, Matrix.add_mul]

theorem dress_sub (g : n → ℂ) (A B : Matrix n n ℂ) : dress g (A - B) = dress g A - dress g B := by
  unfold dress
  rw [Matrix.mul_sub, Matrix.sub_mul]

theorem dress_smul (g : n → ℂ) (c : ℂ) (A : Matrix n n ℂ) : dress g (c • A) = c • dress g A := by
  unfold dress
  rw [Matrix.mul_smul, Matrix.smul_mul]

theorem dress_one (g : n → ℂ) (hg : ∀ i, g i ≠ 0) : dress g (1 : Matrix n n ℂ) = 1 := by
  unfold dress
  rw [Matrix.mul_one, cancel_inv g hg]

theorem dress_pow (g : n → ℂ) (hg : ∀ i, g i ≠ 0) (A : Matrix n n ℂ) (t : ℕ) :
    dress g (A ^ t) = dress g A ^ t := by
  induction t with
  | zero => rw [pow_zero, pow_zero, dress_one g hg]
  | succ t ih => rw [pow_succ, pow_succ, dress_mul g hg, ih]

/-- **The adjoint.** For phases of size one, dressing the adjoint is the adjoint of the dressed. -/
theorem dress_conjTranspose (g : n → ℂ) (hu : ∀ i, star (g i) * g i = 1) (M : Matrix n n ℂ) :
    (dress g M)ᴴ = dress g Mᴴ := by
  have hinv : ∀ i, (g i)⁻¹ = star (g i) := fun i => inv_eq_of_mul_eq_one_left (hu i)
  ext x y
  rw [conjTranspose_apply, dress_apply, dress_apply, conjTranspose_apply, hinv, hinv]
  simp only [star_mul', star_star]
  ring

omit [Fintype n] [DecidableEq n] in
theorem ne_zero_of_unit (g : n → ℂ) (hu : ∀ i, star (g i) * g i = 1) : ∀ i, g i ≠ 0 := by
  intro i h
  have := hu i
  rw [h, mul_zero] at this
  exact zero_ne_one this

/-! ### The read's turn is the hop's function -/

/-- The read's turn at a sub-step of `m` half-cells, as a function of the hop `T` and the hop back. -/
noncomputable def turnOp (T Tinv : Matrix n n ℂ) (m : ℕ) : Matrix n n ℂ :=
  1 - (1 / 2 : ℂ) • (T ^ m + Tinv ^ m)

theorem pow_on_mode (T : Matrix n n ℂ) (v : n → ℂ) (lam : ℂ) (hT : T *ᵥ v = lam • v) (m : ℕ) :
    (T ^ m) *ᵥ v = lam ^ m • v := by
  induction m with
  | zero => simp
  | succ m ih =>
    rw [pow_succ, ← Matrix.mulVec_mulVec, hT, Matrix.mulVec_smul, ih, smul_smul]
    congr 1
    ring

/-- **On a mode the turn is a number.** If the hop multiplies `v` by `lam` and the hop back by
`lam⁻¹`, the turn multiplies it by `1 - (lam^m + lam^-m) / 2`. -/
theorem turnOp_on_mode (T Tinv : Matrix n n ℂ) (v : n → ℂ) (lam : ℂ)
    (hT : T *ᵥ v = lam • v) (hTi : Tinv *ᵥ v = lam⁻¹ • v) (m : ℕ) :
    turnOp T Tinv m *ᵥ v = (1 - (lam ^ m + lam⁻¹ ^ m) / 2) • v := by
  unfold turnOp
  rw [Matrix.sub_mulVec, Matrix.one_mulVec, Matrix.smul_mulVec, Matrix.add_mulVec,
    pow_on_mode T v lam hT, pow_on_mode Tinv v lam⁻¹ hTi]
  ext i
  simp only [Pi.sub_apply, Pi.smul_apply, Pi.add_apply, smul_eq_mul]
  ring

/-- **That number is the record's turn.** With the hop's phase `e^(i k)` it is `1 - cos (m k)`,
`StraightLine.gturn`. -/
theorem turn_is_gturn (k : ℝ) (m : ℕ) :
    1 - (Complex.exp (k * Complex.I) ^ m + (Complex.exp (k * Complex.I))⁻¹ ^ m) / 2
      = 1 - Complex.cos ((m : ℂ) * k) := by
  rw [← Complex.exp_neg, ← Complex.exp_nat_mul, ← Complex.exp_nat_mul]
  have h := Complex.two_cos ((m : ℂ) * k)
  have e1 : (m : ℂ) * (k * Complex.I) = (m : ℂ) * k * Complex.I := by ring
  have e2 : (m : ℂ) * -(k * Complex.I) = -((m : ℂ) * k) * Complex.I := by ring
  rw [e1, e2, ← h]
  ring

/-- **The read's turn built of dressed hops is the dressed turn.** -/
theorem turnOp_dress (g : n → ℂ) (hg : ∀ i, g i ≠ 0) (T Tinv : Matrix n n ℂ) (m : ℕ) :
    turnOp (dress g T) (dress g Tinv) m = dress g (turnOp T Tinv m) := by
  unfold turnOp
  rw [dress_sub, dress_one g hg, dress_smul, dress_add, dress_pow g hg, dress_pow g hg]

/-! ### A longitudinal link is pure gauge -/

/-- **The beat.** With the link on the walk's hops and on the read's, the kept beat is dressed. -/
theorem beat_dress (g : n → ℂ) (hg : ∀ i, g i ≠ 0) (W R : Matrix n n ℂ) :
    dress g W * dress g R = dress g (W * R) :=
  (dress_mul g hg W R).symm

theorem dress_det (g : n → ℂ) (hg : ∀ i, g i ≠ 0) (M : Matrix n n ℂ) : (dress g M).det = M.det := by
  unfold dress
  rw [det_mul, det_mul, mul_right_comm, ← det_mul, cancel_inv g hg, det_one, one_mul]

theorem dress_trace (g : n → ℂ) (hg : ∀ i, g i ≠ 0) (M : Matrix n n ℂ) :
    trace (dress g M) = trace M := by
  unfold dress
  rw [Matrix.trace_mul_comm, ← Matrix.mul_assoc, inv_cancel g hg, Matrix.one_mul]

/-- **The spectrum is kept.** For every `z`, the dressed beat has the determinant of `z - K` the
undressed beat has: nothing in its spectrum moves, at any order. -/
theorem spectrum_kept (g : n → ℂ) (hg : ∀ i, g i ≠ 0) (W R : Matrix n n ℂ) (z : ℂ) :
    (z • (1 : Matrix n n ℂ) - dress g W * dress g R).det = (z • (1 : Matrix n n ℂ) - W * R).det := by
  have e : z • (1 : Matrix n n ℂ) - dress g W * dress g R = dress g (z • (1 : Matrix n n ℂ) - W * R) := by
    rw [dress_sub, dress_smul, dress_one g hg, dress_mul g hg]
  rw [e, dress_det g hg]

/-- What `t` beats of the kept beat `K` take (`StrongCP.taken`). -/
noncomputable def taken (K : Matrix n n ℂ) (t : ℕ) : Matrix n n ℂ := 1 - (K ^ t)ᴴ * K ^ t

/-- **What the read takes is dressed with the beat.** -/
theorem taken_dress (g : n → ℂ) (hu : ∀ i, star (g i) * g i = 1) (K : Matrix n n ℂ) (t : ℕ) :
    taken (dress g K) t = dress g (taken K t) := by
  have hg := ne_zero_of_unit g hu
  unfold taken
  rw [dress_sub, dress_one g hg, dress_mul g hg, ← dress_conjTranspose g hu, dress_pow g hg]

/-- **And its determinant is kept.** -/
theorem taken_det_kept (g : n → ℂ) (hu : ∀ i, star (g i) * g i = 1) (K : Matrix n n ℂ) (t : ℕ) :
    (taken (dress g K) t).det = (taken K t).det := by
  rw [taken_dress g hu, dress_det g (ne_zero_of_unit g hu)]

/-- **A read that does not carry the link lets a longitudinal link show.** On two sites, with the
link on the walk's hops alone, the beat's trace is `1` where it was `3`. -/
theorem read_off_the_link_shows :
    ∃ (g : Fin 2 → ℂ) (W R : Matrix (Fin 2) (Fin 2) ℂ), (∀ i, star (g i) * g i = 1) ∧
      trace (dress g W * R) ≠ trace (W * R) := by
  refine ⟨![1, -1], !![1, 1; 0, 1], !![1, 0; 1, 1], ?_, ?_⟩
  · intro i
    fin_cases i <;> simp
  · rw [Matrix.trace_fin_two, Matrix.trace_fin_two]
    simp [Matrix.mul_apply, Fin.sum_univ_two, dress_apply]

/-! ### The read's contact with a link, sub-step by sub-step -/

/-- **The first contact.** A link shifts the mode; the turn `1 - cos (m k)` moves at the rate
`m sin (m k)`. -/
theorem turn_vertex (m : ℕ) (k : ℝ) :
    HasDerivAt (fun x : ℝ => 1 - Real.cos ((m : ℝ) * x)) ((m : ℝ) * Real.sin ((m : ℝ) * k)) k := by
  have h1 : HasDerivAt (fun x : ℝ => (m : ℝ) * x) (m : ℝ) k := by
    simpa using (hasDerivAt_id k).const_mul (m : ℝ)
  have h2 := (Real.hasDerivAt_cos ((m : ℝ) * k)).comp k h1
  have h3 := h2.const_sub 1
  refine h3.congr_deriv ?_
  ring

/-- **The second contact.** The rate itself moves at `m^2 cos (m k)`. -/
theorem turn_contact (m : ℕ) (k : ℝ) :
    HasDerivAt (fun x : ℝ => (m : ℝ) * Real.sin ((m : ℝ) * x))
      ((m : ℝ) ^ 2 * Real.cos ((m : ℝ) * k)) k := by
  have h1 : HasDerivAt (fun x : ℝ => (m : ℝ) * x) (m : ℝ) k := by
    simpa using (hasDerivAt_id k).const_mul (m : ℝ)
  have h2 := (Real.hasDerivAt_sin ((m : ℝ) * k)).comp k h1
  have h3 := h2.const_mul (m : ℝ)
  refine h3.congr_deriv ?_
  ring

/-- **At the origin the first contact is zero**: the read does not touch the origin's cone at
first order in the link. -/
theorem turn_vertex_origin (m : ℕ) : (m : ℝ) * Real.sin ((m : ℝ) * 0) = 0 := by
  simp

end CIRISHolon.LinkRead
