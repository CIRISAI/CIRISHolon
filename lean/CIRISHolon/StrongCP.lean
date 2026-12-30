/-
CIRISHolon.StrongCP: what a walk and a read take is a form with no angle.

A beat is a walk and then a read. The walk `W` keeps every length. The read is
a pair, the kept branch `R` and the marked branch `S`, that together keep the
whole: `Rᴴ R + Sᴴ S = 1` (`SixSpin.read_keeps_trace`). What `t` beats take
from a state is `1 - (Kᵗ)ᴴ Kᵗ`, with `K = W R` the kept beat. A family's mass is
what the read takes from it (KEYSTONE-1, MIRROR-1), so the mass form of a set of
states `U` is `Uᴴ (1 - (Kᵗ)ᴴ Kᵗ) U`.

PROVED:

  * `taken_step`          One beat more takes what was taken and what the read
                          takes from the state as the beats left it.
  * `kept_of_pair`        A read that keeps the whole takes a non-negative form.
  * `kept_of_many`        The same for any number of kept branches: a thing in
                          contact with others, kept along many branches.
  * `beat_takes`          The walk adds nothing to what one beat takes.
  * `taken_posSemidef`    What any number of beats take is Hermitian and
                          non-negative.
  * `on_states`           So is its part on any set of states.
  * `form_det_arg`        A Hermitian non-negative form's determinant has
                          argument zero.
  * `two_sectors`         Two such forms, the up words' and the down words':
                          `arg det (M_u M_d) = 0`.
  * `angle_kept`          For every walk, every read that keeps the whole, every
                          two sets of states and every number of beats, the
                          angle `arg det (M_u M_d)` is zero.
  * `root_det_arg`        The form's non-negative root squares to the form and its
                          determinant has argument zero.
  * `mirror_det_real`     A form that is its own mirror has a real determinant.
  * `commutator_det`      For three states the commutator of a diagonal form and
                          any form has determinant `(d0 - d1)(d1 - d2)(d2 - d0)`
                          times the difference of the two triple products: the
                          mixing's phase is the triple product's imaginary part.
  * `triple_rephased`     The product `M a b * M b c * M c a` does not change
                          when the states' phases are turned.
  * `phase_stays`         A Hermitian non-negative form can hold a phase no
                          turn of the states' phases removes.

The mass is one form on a family's states, what the read takes from them
(relation R-ONE of MOVING-READ-1); the frame treats left and right the same
(`STEELMAN.md`, floor 2). Hermitian mass forms from a mirror: Beg and Tsao (1978),
Mohapatra and Senjanovic (1978), Babu and Mohapatra (1990), a convergent finding.
The commutator's determinant as the measure of the mixing's phase: Jarlskog (1985).
-/
import Mathlib.LinearAlgebra.Matrix.PosDef
import Mathlib.Analysis.Matrix.Order
import Mathlib.Analysis.SpecialFunctions.Complex.Arg
import Mathlib.Tactic

namespace CIRISHolon.StrongCP

open Matrix
open scoped ComplexOrder MatrixOrder

variable {n k : Type*} [Fintype n] [DecidableEq n] [Fintype k] [DecidableEq k]

/-- What `t` beats of the kept beat `K` take. -/
noncomputable def taken (K : Matrix n n ℂ) (t : ℕ) : Matrix n n ℂ := 1 - (K ^ t)ᴴ * K ^ t

/-- One beat more takes what was taken, and what one beat takes from the state as the beats left it. -/
theorem taken_step (K : Matrix n n ℂ) (t : ℕ) :
    taken K (t + 1) = taken K t + (K ^ t)ᴴ * (1 - Kᴴ * K) * K ^ t := by
  unfold taken
  rw [pow_succ', conjTranspose_mul]
  generalize K ^ t = X
  noncomm_ring

/-- A read that keeps the whole takes a non-negative form. -/
theorem kept_of_pair (R S : Matrix n n ℂ) (h : Rᴴ * R + Sᴴ * S = 1) :
    (1 - Rᴴ * R).PosSemidef := by
  have e : 1 - Rᴴ * R = Sᴴ * S := by rw [← h, add_sub_cancel_left]
  rw [e]
  exact posSemidef_conjTranspose_mul_self S

/-- Any number of kept branches. A thing in contact with others is kept along many branches
`K i`; if they and one marked branch keep the whole, what is taken is a non-negative form. -/
theorem kept_of_many {ι : Type*} (I : Finset ι) (Kb : ι → Matrix n n ℂ) (S : Matrix n n ℂ)
    (h : ∑ i ∈ I, (Kb i)ᴴ * Kb i + Sᴴ * S = 1) :
    (1 - ∑ i ∈ I, (Kb i)ᴴ * Kb i).PosSemidef := by
  have e : 1 - ∑ i ∈ I, (Kb i)ᴴ * Kb i = Sᴴ * S := by rw [← h, add_sub_cancel_left]
  rw [e]
  exact posSemidef_conjTranspose_mul_self S

/-- The walk adds nothing to what one beat takes. -/
theorem beat_takes (W R : Matrix n n ℂ) (hW : Wᴴ * W = 1) (hR : (1 - Rᴴ * R).PosSemidef) :
    (1 - (W * R)ᴴ * (W * R)).PosSemidef := by
  have e : (W * R)ᴴ * (W * R) = Rᴴ * R := by
    rw [conjTranspose_mul, Matrix.mul_assoc, ← Matrix.mul_assoc Wᴴ, hW, Matrix.one_mul]
  rw [e]
  exact hR

/-- What any number of beats take is Hermitian and non-negative. -/
theorem taken_posSemidef (K : Matrix n n ℂ) (h : (1 - Kᴴ * K).PosSemidef) (t : ℕ) :
    (taken K t).PosSemidef := by
  induction t with
  | zero =>
    have e : taken K 0 = 0 := by simp [taken]
    rw [e]
    exact PosSemidef.zero
  | succ t ih =>
    rw [taken_step]
    exact ih.add (h.conjTranspose_mul_mul_same (K ^ t))

omit [DecidableEq n] [DecidableEq k] in
/-- The part of a non-negative form on any set of states is non-negative. -/
theorem on_states (M : Matrix n n ℂ) (h : M.PosSemidef) (U : Matrix n k ℂ) :
    (Uᴴ * M * U).PosSemidef :=
  h.conjTranspose_mul_mul_same U

/-- A Hermitian non-negative form's determinant is a non-negative real. -/
theorem form_det_nonneg (M : Matrix k k ℂ) (h : M.PosSemidef) : 0 ≤ M.det := by
  rw [h.isHermitian.det_eq_prod_eigenvalues]
  apply Finset.prod_nonneg
  intro i _
  simpa using h.eigenvalues_nonneg i

/-- A non-negative real has argument zero. -/
theorem arg_of_nonneg (z : ℂ) (h : 0 ≤ z) : Complex.arg z = 0 := by
  rw [Complex.le_def] at h
  rw [Complex.arg_eq_zero_iff]
  exact ⟨by simpa using h.1, by simpa using h.2.symm⟩

/-- A Hermitian non-negative form's determinant has argument zero. -/
theorem form_det_arg (M : Matrix k k ℂ) (h : M.PosSemidef) : Complex.arg M.det = 0 :=
  arg_of_nonneg _ (form_det_nonneg M h)

/-- Two such forms: the angle of their product's determinant is zero. -/
theorem two_sectors (Mu Md : Matrix k k ℂ) (hu : Mu.PosSemidef) (hd : Md.PosSemidef) :
    Complex.arg (Mu * Md).det = 0 := by
  rw [det_mul]
  exact arg_of_nonneg _ (mul_nonneg (form_det_nonneg Mu hu) (form_det_nonneg Md hd))

/-- For every walk, every read that keeps the whole, every two sets of states and every number of
beats, the angle is zero. -/
theorem angle_kept (W R S : Matrix n n ℂ) (hW : Wᴴ * W = 1) (hRS : Rᴴ * R + Sᴴ * S = 1)
    (Uu Ud : Matrix n k ℂ) (t s : ℕ) :
    Complex.arg ((Uuᴴ * taken (W * R) t * Uu) * (Udᴴ * taken (W * R) s * Ud)).det = 0 := by
  have h1 := beat_takes W R hW (kept_of_pair R S hRS)
  exact two_sectors _ _ (on_states _ (taken_posSemidef _ h1 t) Uu)
    (on_states _ (taken_posSemidef _ h1 s) Ud)

/-- The form's own root: the non-negative root of a non-negative form has argument zero too, and
its square is the form. -/
theorem root_det_arg (M : Matrix k k ℂ) (h : M.PosSemidef) :
    (CFC.sqrt M) ^ 2 = M ∧ Complex.arg (CFC.sqrt M).det = 0 :=
  ⟨CFC.sq_sqrt M h.nonneg, form_det_arg _ (CFC.sqrt_nonneg M).posSemidef⟩

/-- A form that is its own mirror (Hermitian) has a real determinant: the angle is `0` or `pi`. -/
theorem mirror_det_real (M : Matrix k k ℂ) (h : M.IsHermitian) : M.det.im = 0 := by
  have e : star M.det = M.det := by rw [← det_conjTranspose, h.eq]
  have e2 := congrArg Complex.im e
  simp only [Complex.star_def, Complex.conj_im] at e2
  linarith

/-- The mixing's own invariant. For three states, the commutator of a diagonal form and any form
has determinant `(d0 - d1)(d1 - d2)(d2 - d0)` times the difference of the two triple products. -/
theorem commutator_det (d : Fin 3 → ℂ) (H : Matrix (Fin 3) (Fin 3) ℂ) :
    (diagonal d * H - H * diagonal d).det
      = (d 0 - d 1) * (d 1 - d 2) * (d 2 - d 0) * (H 0 1 * H 1 2 * H 2 0 - H 0 2 * H 1 0 * H 2 1) := by
  simp [det_fin_three, Matrix.sub_apply]
  ring

omit [Fintype k] [DecidableEq k] in
/-- The triple product of a form's entries does not change when the states' phases are turned. -/
theorem triple_rephased (M : Matrix k k ℂ) (d : k → ℂ) (hd : ∀ i, star (d i) * d i = 1) (a b c : k) :
    (star (d a) * M a b * d b) * (star (d b) * M b c * d c) * (star (d c) * M c a * d a)
      = M a b * M b c * M c a := by
  have ha := hd a
  have hb := hd b
  have hc := hd c
  calc (star (d a) * M a b * d b) * (star (d b) * M b c * d c) * (star (d c) * M c a * d a)
      = (star (d a) * d a) * (star (d b) * d b) * (star (d c) * d c) * (M a b * M b c * M c a) := by ring
    _ = M a b * M b c * M c a := by rw [ha, hb, hc]; ring

/-- A Hermitian non-negative form can hold a phase: the states `(1, 0)`, `(1, 1)`, `(1, i)`. -/
theorem phase_stays :
    ∃ M : Matrix (Fin 3) (Fin 3) ℂ, M.PosSemidef ∧ (M 0 1 * M 1 2 * M 2 0).im ≠ 0 := by
  refine ⟨(!![1, 1, 1; 0, 1, Complex.I] : Matrix (Fin 2) (Fin 3) ℂ)ᴴ * !![1, 1, 1; 0, 1, Complex.I],
    posSemidef_conjTranspose_mul_self _, ?_⟩
  simp [Matrix.mul_apply, Fin.sum_univ_two, Matrix.conjTranspose_apply]

end CIRISHolon.StrongCP
