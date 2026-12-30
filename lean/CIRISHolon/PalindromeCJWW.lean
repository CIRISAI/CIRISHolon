/-
CIRISHolon.PalindromeCJWW: the palindromic frame is the walk of Cedzich, Joye, Werner and Werner
(original paper 1, Proposition `p:cjww`, ledger row P1b).

Their walk is given as a 2x2 matrix over three momenta (their eq. 5.15). The frame of the original paper 1 is
`U(k) = A B C B A` with `A = e^{-i k₁ σ₁/2}`, `B = e^{-i k₂ σ₂/2}`, `C = e^{-i k₃ σ₃}`.

PROVED, for all real momenta:

  * `cjww_eq_palindrome`  their matrix is `e^{i p₃σ₃/2} e^{-i p₂σ₂/2} e^{i p₁σ₁} e^{-i p₂σ₂/2} e^{i p₃σ₃/2}`.
  * `cjww_eq_conj_frame`  it is `H U(-p₃, -p₂, -p₁) H` with `H = (σ₁ + σ₃)/√2`.
  * `palindrome_is_cjww`  the two together.
  * `H_mul_H`             `H H = 1`, so the second equality is a conjugation.
  * `E_eq_exp`            for `σ` with `σ σ = 1`, the closed form `cos θ + i sin θ σ` used here is `exp (i θ σ)`;
                          `σ₁_sq`, `σ₂_sq`, `σ₃_sq` are its hypothesis for the three.

The matrix `cjww` is copied from the original paper 1, which quotes it from the walk's authors.
-/
import Mathlib.Analysis.Normed.Algebra.MatrixExponential
import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
import Mathlib.Analysis.SpecialFunctions.Trigonometric.Series

namespace CIRISHolon.PalindromeCJWW

open Matrix Complex

noncomputable section

/-- The three Pauli matrices. -/
def σ₁ : Matrix (Fin 2) (Fin 2) ℂ := !![0, 1; 1, 0]
def σ₂ : Matrix (Fin 2) (Fin 2) ℂ := !![0, -I; I, 0]
def σ₃ : Matrix (Fin 2) (Fin 2) ℂ := !![1, 0; 0, -1]

/-- The exponential `e^{i θ σ}` of a matrix with `σ σ = 1`, by its closed form `cos θ + i sin θ σ`. -/
def E (σ : Matrix (Fin 2) (Fin 2) ℂ) (θ : ℝ) : Matrix (Fin 2) (Fin 2) ℂ :=
  (Real.cos θ : ℂ) • 1 + (I * (Real.sin θ : ℂ)) • σ

theorem σ₁_sq : σ₁ * σ₁ = 1 := by
  ext i j; fin_cases i <;> fin_cases j <;> simp [σ₁, Matrix.mul_apply, Fin.sum_univ_two]
theorem σ₂_sq : σ₂ * σ₂ = 1 := by
  ext i j; fin_cases i <;> fin_cases j <;> simp [σ₂, Matrix.mul_apply, Fin.sum_univ_two]
theorem σ₃_sq : σ₃ * σ₃ = 1 := by
  ext i j; fin_cases i <;> fin_cases j <;> simp [σ₃, Matrix.mul_apply, Fin.sum_univ_two]

/-- The matrix of Cedzich, Joye, Werner and Werner, their eq. (5.15). -/
def cjww (p₁ p₂ p₃ : ℝ) : Matrix (Fin 2) (Fin 2) ℂ :=
  !![(Real.cos p₁ : ℂ) * (Real.cos p₂ : ℂ) * exp (I * (p₃ : ℂ)),
      -((Real.cos p₁ : ℂ) * (Real.sin p₂ : ℂ)) + I * (Real.sin p₁ : ℂ);
     (Real.cos p₁ : ℂ) * (Real.sin p₂ : ℂ) + I * (Real.sin p₁ : ℂ),
      (Real.cos p₁ : ℂ) * (Real.cos p₂ : ℂ) * exp (-(I * (p₃ : ℂ)))]

/-- The palindromic frame `U(k) = A B C B A`. -/
def frameU (k₁ k₂ k₃ : ℝ) : Matrix (Fin 2) (Fin 2) ℂ :=
  E σ₁ (-k₁ / 2) * E σ₂ (-k₂ / 2) * E σ₃ (-k₃) * E σ₂ (-k₂ / 2) * E σ₁ (-k₁ / 2)

/-- `H = (σ₁ + σ₃)/√2`. -/
def H : Matrix (Fin 2) (Fin 2) ℂ := ((√2 : ℝ) : ℂ)⁻¹ • (σ₁ + σ₃)

theorem inv_sqrt_two_sq : (((√2 : ℝ) : ℂ)⁻¹) * ((√2 : ℝ) : ℂ)⁻¹ = 1 / 2 := by
  rw [← mul_inv, ← Complex.ofReal_mul, Real.mul_self_sqrt (by norm_num)]; norm_num

theorem H_mul_H : H * H = 1 := by
  rw [H, smul_mul_smul_comm, inv_sqrt_two_sq]
  ext i j; fin_cases i <;> fin_cases j <;> simp [σ₁, σ₃] <;> norm_num

/-- `H` exchanges `σ₁` and `σ₃` and reverses `σ₂`. -/
theorem H_σ₁ : H * σ₁ * H = σ₃ := by
  rw [H, smul_mul_assoc, smul_mul_smul_comm, inv_sqrt_two_sq]
  ext i j; fin_cases i <;> fin_cases j <;> simp [σ₁, σ₃] <;> norm_num
theorem H_σ₂ : H * σ₂ * H = -σ₂ := by
  rw [H, smul_mul_assoc, smul_mul_smul_comm, inv_sqrt_two_sq]
  ext i j; fin_cases i <;> fin_cases j <;> simp [σ₁, σ₂, σ₃] <;> ring
theorem H_σ₃ : H * σ₃ * H = σ₁ := by
  rw [H, smul_mul_assoc, smul_mul_smul_comm, inv_sqrt_two_sq]
  ext i j; fin_cases i <;> fin_cases j <;> simp [σ₁, σ₃] <;> norm_num

/-- Conjugating by `H` acts inside the exponential. -/
theorem H_E (σ : Matrix (Fin 2) (Fin 2) ℂ) (θ : ℝ) : H * E σ θ * H = E (H * σ * H) θ := by
  simp only [E, mul_add, add_mul, mul_smul_comm, smul_mul_assoc, mul_one, H_mul_H]

theorem E_neg (σ : Matrix (Fin 2) (Fin 2) ℂ) (θ : ℝ) : E (-σ) θ = E σ (-θ) := by
  simp [E]

/-- **The first equality**: their matrix is a palindrome of one-direction steps over the directions 3, 2, 1, 2, 3. -/
theorem cjww_eq_palindrome (p₁ p₂ p₃ : ℝ) :
    cjww p₁ p₂ p₃
      = E σ₃ (p₃ / 2) * E σ₂ (-p₂ / 2) * E σ₁ p₁ * E σ₂ (-p₂ / 2) * E σ₃ (p₃ / 2) := by
  have e3 : exp (I * (p₃ : ℂ)) = ((Real.cos (p₃ / 2) : ℂ) + I * (Real.sin (p₃ / 2) : ℂ)) ^ 2 := by
    rw [show I * (p₃ : ℂ) = ((p₃ / 2 : ℝ) : ℂ) * I + ((p₃ / 2 : ℝ) : ℂ) * I by push_cast; ring, exp_add, exp_mul_I]
    push_cast; ring
  have e3' : exp (-(I * (p₃ : ℂ))) = ((Real.cos (p₃ / 2) : ℂ) - I * (Real.sin (p₃ / 2) : ℂ)) ^ 2 := by
    rw [show -(I * (p₃ : ℂ)) = ((-(p₃ / 2) : ℝ) : ℂ) * I + ((-(p₃ / 2) : ℝ) : ℂ) * I by push_cast; ring,
      exp_add, exp_mul_I]
    push_cast; rw [Complex.cos_neg, Complex.sin_neg]; ring
  have c2 : (Real.cos p₂ : ℂ) = (Real.cos (p₂ / 2) : ℂ) ^ 2 - (Real.sin (p₂ / 2) : ℂ) ^ 2 := by
    rw [← ofReal_pow, ← ofReal_pow, ← ofReal_sub, ← Real.cos_two_mul']; congr 2; ring
  have s2 : (Real.sin p₂ : ℂ) = 2 * (Real.sin (p₂ / 2) : ℂ) * (Real.cos (p₂ / 2) : ℂ) := by
    rw [show (2 : ℂ) = ((2 : ℝ) : ℂ) by norm_num, ← ofReal_mul, ← ofReal_mul, ← Real.sin_two_mul]; congr 2; ring
  have n2 : (Real.sin (p₂ / 2) : ℂ) ^ 2 + (Real.cos (p₂ / 2) : ℂ) ^ 2 = 1 := by
    rw [← ofReal_pow, ← ofReal_pow, ← ofReal_add, Real.sin_sq_add_cos_sq, ofReal_one]
  have n3 : (Real.sin (p₃ / 2) : ℂ) ^ 2 + (Real.cos (p₃ / 2) : ℂ) ^ 2 = 1 := by
    rw [← ofReal_pow, ← ofReal_pow, ← ofReal_add, Real.sin_sq_add_cos_sq, ofReal_one]
  have eC : ∀ x : ℝ, Real.cos (-x / 2) = Real.cos (x / 2) := fun x => by rw [neg_div, Real.cos_neg]
  have eS : ∀ x : ℝ, Real.sin (-x / 2) = -Real.sin (x / 2) := fun x => by rw [neg_div, Real.sin_neg]
  rw [cjww, e3, e3', c2, s2]
  simp only [E, eC, eS, σ₁, σ₂, σ₃, ofReal_neg]
  generalize (Real.cos p₁ : ℂ) = c1
  generalize (Real.sin p₁ : ℂ) = s1
  generalize (Real.cos (p₂ / 2) : ℂ) = c at *
  generalize (Real.sin (p₂ / 2) : ℂ) = s at *
  generalize (Real.cos (p₃ / 2) : ℂ) = C at *
  generalize (Real.sin (p₃ / 2) : ℂ) = S at *
  have hI := I_sq
  have m1 : (c1 • (1 : Matrix (Fin 2) (Fin 2) ℂ) + (I * s1) • !![0, 1; 1, 0]) = !![c1, I * s1; I * s1, c1] := by
    ext i j; fin_cases i <;> fin_cases j <;> simp
  have m2 : (c • (1 : Matrix (Fin 2) (Fin 2) ℂ) + (I * -s) • !![0, -I; I, 0]) = !![c, -s; s, c] := by
    ext i j; fin_cases i <;> fin_cases j <;> simp
    · linear_combination s * hI
    · linear_combination -s * hI
  have m3 : (C • (1 : Matrix (Fin 2) (Fin 2) ℂ) + (I * S) • !![1, 0; 0, -1]) = !![C + I * S, 0; 0, C - I * S] := by
    ext i j; fin_cases i <;> fin_cases j <;> simp [sub_eq_add_neg]
  rw [m1, m2, m3]
  simp only [Matrix.mul_fin_two]
  congr 1
  refine congrArg₂ (fun x y => ![x, y]) (congrArg₂ (fun x y => ![x, y]) ?_ ?_) (congrArg₂ (fun x y => ![x, y]) ?_ ?_)
  · ring
  · linear_combination ((-(2 * s * c * c1) + I * s1) * S ^ 2) * hI - (-(2 * s * c * c1) + I * s1) * n3
      - (C ^ 2 - I ^ 2 * S ^ 2) * I * s1 * n2
  · linear_combination ((2 * s * c * c1 + I * s1) * S ^ 2) * hI - (2 * s * c * c1 + I * s1) * n3
      - (C ^ 2 - I ^ 2 * S ^ 2) * I * s1 * n2
  · ring

/-- **The second equality**: it is the palindromic frame with the momenta reversed, conjugated by `H`. -/
theorem cjww_eq_conj_frame (p₁ p₂ p₃ : ℝ) : cjww p₁ p₂ p₃ = H * frameU (-p₃) (-p₂) (-p₁) * H := by
  have key : ∀ X Y : Matrix (Fin 2) (Fin 2) ℂ, H * (X * Y) * H = (H * X * H) * (H * Y * H) := by
    intro X Y
    calc H * (X * Y) * H = H * X * 1 * Y * H := by simp only [mul_one, mul_assoc]
      _ = _ := by rw [← H_mul_H]; simp only [mul_assoc]
  rw [cjww_eq_palindrome, frameU]
  simp only [key, H_E, H_σ₁, H_σ₂, H_σ₃, E_neg, neg_neg, neg_div]

/-- **The palindrome is the walk of Cedzich, Joye, Werner and Werner.** -/
theorem palindrome_is_cjww (p₁ p₂ p₃ : ℝ) :
    cjww p₁ p₂ p₃
      = E σ₃ (p₃ / 2) * E σ₂ (-p₂ / 2) * E σ₁ p₁ * E σ₂ (-p₂ / 2) * E σ₃ (p₃ / 2) ∧
    cjww p₁ p₂ p₃ = H * frameU (-p₃) (-p₂) (-p₁) * H :=
  ⟨cjww_eq_palindrome p₁ p₂ p₃, cjww_eq_conj_frame p₁ p₂ p₃⟩

/-! ## The closed form is the exponential -/

/-- For `σ σ = 1` the closed form is the exponential: `cos θ + i sin θ σ = exp (i θ σ)`. -/
theorem E_eq_exp (σ : Matrix (Fin 2) (Fin 2) ℂ) (hσ : σ * σ = 1) (θ : ℝ) :
    E σ θ = NormedSpace.exp ((I * (θ : ℂ)) • σ) := by
  have he : ∀ n : ℕ, σ ^ (2 * n) = 1 := fun n => by rw [pow_mul, sq, hσ, one_pow]
  have ho : ∀ n : ℕ, σ ^ (2 * n + 1) = σ := fun n => by rw [pow_succ, he, one_mul]
  have h1 := (Complex.hasSum_cosh (I * (θ : ℂ))).smul_const (1 : Matrix (Fin 2) (Fin 2) ℂ)
  have h2 := (Complex.hasSum_sinh (I * (θ : ℂ))).smul_const σ
  have h : HasSum (fun n : ℕ => ((Nat.factorial n : ℂ)⁻¹) • ((I * (θ : ℂ)) • σ) ^ n)
      (cosh (I * (θ : ℂ)) • 1 + sinh (I * (θ : ℂ)) • σ) := by
    refine HasSum.even_add_odd ?_ ?_
    · convert h1 using 2 with n
      rw [smul_pow, he, smul_smul, div_eq_inv_mul]
    · convert h2 using 2 with n
      rw [smul_pow, ho, smul_smul, div_eq_inv_mul]
  rw [NormedSpace.exp_eq_tsum ℂ]
  simp only [h.tsum_eq]
  rw [mul_comm I (θ : ℂ), cosh_mul_I, sinh_mul_I, E, ofReal_cos, ofReal_sin, mul_comm I]

end

end CIRISHolon.PalindromeCJWW
