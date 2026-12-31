/-
CIRISHolon.ReachFrames: three frames of the walk, and the half-turn their commutator gives.

The frame is the library's own, `PalindromeCJWW.frameU`. The record (`conformance/omega/BARRINGTON1_STAKE.md`,
"What is computed") reads it at the modes of the 32-grid, `k = 2 π m / 32` with each of the three places of `m` from
`0` to `31`. `gridFrame m` is that frame. The mode `-m`, place by place modulo 32, is the record's `-k`.

PROVED.

  1. `gridFrame_neg`       The frame at `-m` is the inverse of the frame at `m`, for all 32,768 modes.
     `gridFrame_mem_SU`    Every frame of the grid is unitary with determinant 1.
  2. `a_eq`, `x_eq`, `y_eq`, `c_eq`   The frames at `(8,0,0)`, `(0,0,2)`, `(0,4,0)` and `(0,0,24)` in closed form:
                           `a = -i σ₁` is a half-turn about axis 1, `x` an eighth-turn about axis 3, `y` a
                           quarter-turn about axis 2, and `c = i σ₃` a half-turn about axis 3.
     `inverse_modes`       Their inverses are the frames at `(24,0,0)`, `(0,0,30)`, `(0,28,0)` and `(0,0,8)`.
  3. `b_eq`                `b = x a x⁻¹ = -i (σ₁ + σ₂)/√2`, the half-turn 45 degrees from the first.
  4. `commutator_eq`       `a b a⁻¹ b⁻¹ = c`, the fact the AND rests on.
     `ab_sq`, `c_conj`, `c_sq`, `a_conj_c`   `(a b)² = c`, `y a y⁻¹ = c`, `c² = -1`, `a c a⁻¹ = c⁻¹`.

LIMITS. These are identities of 2 by 2 matrices. Which frame acts at which step is chosen from outside the walk.

CREDIT. The commutator as an AND gate is Barrington (1989), and on one qubit Ablayev, Moore and Pollett (2002); the
three frames are the record's (BARRINGTON-1).
-/
import CIRISHolon.PalindromeCJWW
import Mathlib.LinearAlgebra.UnitaryGroup
import Mathlib.LinearAlgebra.Matrix.NonsingularInverse

namespace CIRISHolon.Reach

open Matrix Complex CIRISHolon.PalindromeCJWW

noncomputable section

/-- A mode of the 32-grid. Its negative is taken place by place modulo 32. -/
abbrev Mode := Fin 32 × Fin 32 × Fin 32

/-- The walk's frame at a mode of the 32-grid: `frameU` at `k = 2 π m / 32`. -/
def gridFrame (m : Mode) : Matrix (Fin 2) (Fin 2) ℂ :=
  frameU (2 * Real.pi * (m.1 : ℕ) / 32) (2 * Real.pi * (m.2.1 : ℕ) / 32) (2 * Real.pi * (m.2.2 : ℕ) / 32)

/-! ## One turn -/

theorem E_mul_E (σ : Matrix (Fin 2) (Fin 2) ℂ) (hσ : σ * σ = 1) (s t : ℝ) : E σ s * E σ t = E σ (s + t) := by
  simp only [E, add_mul, mul_add, smul_mul_smul_comm, hσ, one_mul, mul_one, Real.cos_add, Real.sin_add, ofReal_sub,
    ofReal_add, ofReal_mul]
  generalize (Real.cos s : ℂ) = cs, (Real.sin s : ℂ) = ss, (Real.cos t : ℂ) = ct, (Real.sin t : ℂ) = st
  match_scalars
  · linear_combination (ss * st) * I_mul_I
  · ring

theorem E_zero (σ : Matrix (Fin 2) (Fin 2) ℂ) : E σ 0 = 1 := by simp [E]

theorem E_neg_mul (σ : Matrix (Fin 2) (Fin 2) ℂ) (hσ : σ * σ = 1) (t : ℝ) : E σ (-t) * E σ t = 1 := by
  rw [E_mul_E σ hσ, neg_add_cancel, E_zero]

theorem E_mul_neg (σ : Matrix (Fin 2) (Fin 2) ℂ) (hσ : σ * σ = 1) (t : ℝ) : E σ t * E σ (-t) = 1 := by
  rw [E_mul_E σ hσ, add_neg_cancel, E_zero]

theorem E_sub_pi (σ : Matrix (Fin 2) (Fin 2) ℂ) (t : ℝ) : E σ (t - Real.pi) = -E σ t := by
  simp only [E, Real.cos_sub_pi, Real.sin_sub_pi, ofReal_neg, mul_neg, neg_smul, neg_add]

theorem E_sub_two_pi (σ : Matrix (Fin 2) (Fin 2) ℂ) (t : ℝ) : E σ (t - 2 * Real.pi) = E σ t := by
  simp only [E, Real.cos_sub_two_pi, Real.sin_sub_two_pi]

theorem star_E (σ : Matrix (Fin 2) (Fin 2) ℂ) (hσ : star σ = σ) (t : ℝ) : star (E σ t) = E σ (-t) := by
  rw [E, star_add, star_smul, star_smul, hσ, star_one, E, Real.cos_neg, Real.sin_neg]
  simp only [star_def, map_mul, conj_ofReal, conj_I, ofReal_neg, neg_mul, mul_neg]

theorem star_σ₁ : star σ₁ = σ₁ := by ext i j; fin_cases i <;> fin_cases j <;> simp [σ₁, star_apply]
theorem star_σ₂ : star σ₂ = σ₂ := by ext i j; fin_cases i <;> fin_cases j <;> simp [σ₂, star_apply]
theorem star_σ₃ : star σ₃ = σ₃ := by ext i j; fin_cases i <;> fin_cases j <;> simp [σ₃, star_apply]

theorem sq_add_sq (t : ℝ) : (Real.sin t : ℂ) ^ 2 + (Real.cos t : ℂ) ^ 2 = 1 := by
  rw [← ofReal_pow, ← ofReal_pow, ← ofReal_add, Real.sin_sq_add_cos_sq, ofReal_one]

theorem det_E₁ (t : ℝ) : (E σ₁ t).det = 1 := by
  have h := sq_add_sq t
  rw [E]; generalize (Real.cos t : ℂ) = C, (Real.sin t : ℂ) = S at h ⊢
  simp only [σ₁, det_fin_two]; norm_num
  linear_combination h - S ^ 2 * I_sq
theorem det_E₂ (t : ℝ) : (E σ₂ t).det = 1 := by
  have h := sq_add_sq t
  rw [E]; generalize (Real.cos t : ℂ) = C, (Real.sin t : ℂ) = S at h ⊢
  simp only [σ₂, det_fin_two]; norm_num
  linear_combination h + S ^ 2 * (I ^ 2 - 1) * I_sq
theorem det_E₃ (t : ℝ) : (E σ₃ t).det = 1 := by
  have h := sq_add_sq t
  rw [E]; generalize (Real.cos t : ℂ) = C, (Real.sin t : ℂ) = S at h ⊢
  simp only [σ₃, det_fin_two]; norm_num
  linear_combination h - S ^ 2 * I_sq

/-! ## The frame -/

/-- The frame at `-k` undoes the frame at `k`. -/
theorem frameU_neg_mul (k₁ k₂ k₃ : ℝ) : frameU (-k₁) (-k₂) (-k₃) * frameU k₁ k₂ k₃ = 1 := by
  have h1 := E_neg_mul σ₁ σ₁_sq (-k₁ / 2)
  have h2 := E_neg_mul σ₂ σ₂_sq (-k₂ / 2)
  have h3 := E_neg_mul σ₃ σ₃_sq (-k₃)
  have key : ∀ A A' B B' C C' : Matrix (Fin 2) (Fin 2) ℂ, A' * A = 1 → B' * B = 1 → C' * C = 1 →
      (A' * B' * C' * B' * A') * (A * B * C * B * A) = 1 := by
    intro A A' B B' C C' hA hB hC
    calc _ = A' * B' * C' * B' * (A' * A) * B * C * B * A := by simp only [mul_assoc]
      _ = A' * B' * C' * (B' * B) * C * B * A := by rw [hA]; simp only [mul_assoc, one_mul]
      _ = A' * B' * (C' * C) * B * A := by rw [hB]; simp only [mul_assoc, one_mul]
      _ = A' * (B' * B) * A := by rw [hC]; simp only [mul_assoc, one_mul]
      _ = 1 := by rw [hB, mul_one, hA]
  rw [frameU, frameU, show -(-k₁) / 2 = -(-k₁ / 2) by ring, show -(-k₂) / 2 = -(-k₂ / 2) by ring]
  exact key _ _ _ _ _ _ h1 h2 h3

theorem frameU_period₁ (k₁ k₂ k₃ : ℝ) : frameU (k₁ + 2 * Real.pi) k₂ k₃ = frameU k₁ k₂ k₃ := by
  rw [frameU, frameU, show -(k₁ + 2 * Real.pi) / 2 = -k₁ / 2 - Real.pi by ring, E_sub_pi]
  simp only [neg_mul, mul_neg, neg_neg]
theorem frameU_period₂ (k₁ k₂ k₃ : ℝ) : frameU k₁ (k₂ + 2 * Real.pi) k₃ = frameU k₁ k₂ k₃ := by
  rw [frameU, frameU, show -(k₂ + 2 * Real.pi) / 2 = -k₂ / 2 - Real.pi by ring, E_sub_pi]
  simp only [neg_mul, mul_neg, neg_neg]
theorem frameU_period₃ (k₁ k₂ k₃ : ℝ) : frameU k₁ k₂ (k₃ + 2 * Real.pi) = frameU k₁ k₂ k₃ := by
  rw [frameU, frameU, show -(k₃ + 2 * Real.pi) = -k₃ - 2 * Real.pi by ring, E_sub_two_pi]

theorem angle_neg (v : Fin 32) :
    2 * Real.pi * ((-v : Fin 32) : ℕ) / 32 = -(2 * Real.pi * (v : ℕ) / 32) ∨
    2 * Real.pi * ((-v : Fin 32) : ℕ) / 32 = -(2 * Real.pi * (v : ℕ) / 32) + 2 * Real.pi := by
  have h : ∀ v : Fin 32, ((-v : Fin 32) : ℕ) + (v : ℕ) = 0 ∨ ((-v : Fin 32) : ℕ) + (v : ℕ) = 32 := by decide
  rcases h v with h | h
  · left
    have h' : (((-v : Fin 32) : ℕ) : ℝ) + ((v : ℕ) : ℝ) = 0 := by exact_mod_cast h
    linear_combination (2 * Real.pi / 32) * h'
  · right
    have h' : (((-v : Fin 32) : ℕ) : ℝ) + ((v : ℕ) : ℝ) = 32 := by exact_mod_cast h
    linear_combination (2 * Real.pi / 32) * h'

/-- The frame at the mode `-m` undoes the frame at the mode `m`. -/
theorem gridFrame_neg_mul (m : Mode) : gridFrame (-m) * gridFrame m = 1 := by
  have h : gridFrame (-m) = frameU (-(2 * Real.pi * (m.1 : ℕ) / 32)) (-(2 * Real.pi * (m.2.1 : ℕ) / 32))
      (-(2 * Real.pi * (m.2.2 : ℕ) / 32)) := by
    rw [gridFrame, Prod.fst_neg, Prod.snd_neg, Prod.fst_neg, Prod.snd_neg]
    rcases angle_neg m.1 with h₁ | h₁ <;> rcases angle_neg m.2.1 with h₂ | h₂ <;>
      rcases angle_neg m.2.2 with h₃ | h₃ <;> rw [h₁, h₂, h₃] <;>
      simp only [frameU_period₁, frameU_period₂, frameU_period₃]
  rw [h]
  exact frameU_neg_mul _ _ _

/-- **The inverse of a frame of the grid is the frame at the opposite mode.** -/
theorem gridFrame_neg (m : Mode) : gridFrame (-m) = (gridFrame m)⁻¹ :=
  (inv_eq_left_inv (gridFrame_neg_mul m)).symm

theorem frameU_mem_SU (k₁ k₂ k₃ : ℝ) : frameU k₁ k₂ k₃ ∈ specialUnitaryGroup (Fin 2) ℂ := by
  rw [mem_specialUnitaryGroup_iff, mem_unitaryGroup_iff']
  constructor
  · rw [show star (frameU k₁ k₂ k₃) = frameU (-k₁) (-k₂) (-k₃) by
      simp only [frameU, star_mul, star_E _ star_σ₁, star_E _ star_σ₂, star_E _ star_σ₃, mul_assoc, neg_div]]
    exact frameU_neg_mul k₁ k₂ k₃
  · simp only [frameU, det_mul, det_E₁, det_E₂, det_E₃, mul_one]

/-- Every frame of the grid is unitary with determinant 1. -/
theorem gridFrame_mem_SU (m : Mode) : gridFrame m ∈ specialUnitaryGroup (Fin 2) ℂ := frameU_mem_SU _ _ _

/-! ## The record's three frames -/

/-- The half-turn about axis 1: the frame at `(8, 0, 0)`. -/
def a : Matrix (Fin 2) (Fin 2) ℂ := gridFrame (8, 0, 0)
/-- The eighth-turn about axis 3: the frame at `(0, 0, 2)`. -/
def x : Matrix (Fin 2) (Fin 2) ℂ := gridFrame (0, 0, 2)
/-- The quarter-turn about axis 2: the frame at `(0, 4, 0)`. -/
def y : Matrix (Fin 2) (Fin 2) ℂ := gridFrame (0, 4, 0)
/-- The half-turn about axis 3: the frame at `(0, 0, 24)`. -/
def c : Matrix (Fin 2) (Fin 2) ℂ := gridFrame (0, 0, 24)
/-- `b = x a x⁻¹`, the half-turn 45 degrees from `a`. -/
def b : Matrix (Fin 2) (Fin 2) ℂ := x * a * x⁻¹

theorem gridFrame_zero : gridFrame (0, 0, 0) = 1 := by
  simp [gridFrame, frameU, E_zero]

theorem a_eq_E : a = E σ₁ (-(Real.pi / 2)) := by
  simp only [a, gridFrame, frameU, Fin.val_zero, Nat.cast_zero, mul_zero, zero_div, neg_zero, E_zero, mul_one]
  rw [E_mul_E _ σ₁_sq]; congr 1
  rw [show ((8 : Fin 32) : ℕ) = 8 from rfl]; push_cast; ring
theorem x_eq_E : x = E σ₃ (-(Real.pi / 8)) := by
  simp only [x, gridFrame, frameU, Fin.val_zero, Nat.cast_zero, mul_zero, zero_div, neg_zero, E_zero, mul_one, one_mul]
  congr 1
  rw [show ((2 : Fin 32) : ℕ) = 2 from rfl]; push_cast; ring
theorem y_eq_E : y = E σ₂ (-(Real.pi / 4)) := by
  simp only [y, gridFrame, frameU, Fin.val_zero, Nat.cast_zero, mul_zero, zero_div, neg_zero, E_zero, mul_one, one_mul]
  rw [E_mul_E _ σ₂_sq]; congr 1
  rw [show ((4 : Fin 32) : ℕ) = 4 from rfl]; push_cast; ring
theorem c_eq_E : c = E σ₃ (Real.pi / 2) := by
  simp only [c, gridFrame, frameU, Fin.val_zero, Nat.cast_zero, mul_zero, zero_div, neg_zero, E_zero, mul_one, one_mul]
  rw [← E_sub_two_pi σ₃ (Real.pi / 2)]; congr 1
  rw [show ((24 : Fin 32) : ℕ) = 24 from rfl]; push_cast; ring

/-- **`a = -i σ₁`**, a half-turn about axis 1. -/
theorem a_eq : a = -I • σ₁ := by
  rw [a_eq_E, E, Real.cos_neg, Real.sin_neg, Real.cos_pi_div_two, Real.sin_pi_div_two]; simp
/-- **`c = i σ₃`**, a half-turn about axis 3. -/
theorem c_eq : c = I • σ₃ := by
  rw [c_eq_E, E, Real.cos_pi_div_two, Real.sin_pi_div_two]; simp
/-- **`y = (1 - i σ₂)/√2`**, a quarter-turn about axis 2. -/
theorem y_eq : y = ((√2 : ℝ) : ℂ)⁻¹ • (1 - I • σ₂) := by
  have h : √2 / 2 = (√2)⁻¹ := by
    rw [div_eq_iff (by norm_num), ← div_eq_inv_mul, eq_div_iff (by positivity)]; exact Real.mul_self_sqrt (by norm_num)
  rw [y_eq_E, E, Real.cos_neg, Real.sin_neg, Real.cos_pi_div_four, Real.sin_pi_div_four, h]
  push_cast
  module
/-- **`x = cos(π/8) - i sin(π/8) σ₃`**, an eighth-turn about axis 3. -/
theorem x_eq : x = (Real.cos (Real.pi / 8) : ℂ) • 1 - (I * (Real.sin (Real.pi / 8) : ℂ)) • σ₃ := by
  rw [x_eq_E, E, Real.cos_neg, Real.sin_neg]; push_cast; module

/-- The inverses of `a`, `x`, `y`, `c` are the frames at the record's modes `(24,0,0)`, `(0,0,30)`, `(0,28,0)`,
`(0,0,8)`. -/
theorem inverse_modes : a⁻¹ = gridFrame (24, 0, 0) ∧ x⁻¹ = gridFrame (0, 0, 30) ∧ y⁻¹ = gridFrame (0, 28, 0) ∧
    c⁻¹ = gridFrame (0, 0, 8) :=
  ⟨(gridFrame_neg (8, 0, 0)).symm, (gridFrame_neg (0, 0, 2)).symm, (gridFrame_neg (0, 4, 0)).symm,
    (gridFrame_neg (0, 0, 24)).symm⟩

theorem a_mem_SU : a ∈ specialUnitaryGroup (Fin 2) ℂ := gridFrame_mem_SU _
theorem x_mem_SU : x ∈ specialUnitaryGroup (Fin 2) ℂ := gridFrame_mem_SU _
theorem y_mem_SU : y ∈ specialUnitaryGroup (Fin 2) ℂ := gridFrame_mem_SU _
theorem c_mem_SU : c ∈ specialUnitaryGroup (Fin 2) ℂ := gridFrame_mem_SU _

theorem a_inv : a⁻¹ = E σ₁ (Real.pi / 2) :=
  inv_eq_left_inv (by rw [a_eq_E, E_mul_neg _ σ₁_sq])
theorem x_inv : x⁻¹ = E σ₃ (Real.pi / 8) :=
  inv_eq_left_inv (by rw [x_eq_E, E_mul_neg _ σ₃_sq])
theorem y_inv : y⁻¹ = E σ₂ (Real.pi / 4) :=
  inv_eq_left_inv (by rw [y_eq_E, E_mul_neg _ σ₂_sq])
theorem c_inv : c⁻¹ = E σ₃ (-(Real.pi / 2)) :=
  inv_eq_left_inv (by rw [c_eq_E, E_neg_mul _ σ₃_sq])

/-! ## The commutator -/

/-- A turn about an axis, passed through a Pauli matrix that anticommutes with it, is reversed. -/
theorem E_anticomm {σ τ : Matrix (Fin 2) (Fin 2) ℂ} (h : σ * τ = -(τ * σ)) (t : ℝ) : E σ t * τ = τ * E σ (-t) := by
  simp only [E, add_mul, mul_add, smul_mul_assoc, mul_smul_comm, one_mul, mul_one, h, Real.cos_neg, Real.sin_neg,
    ofReal_neg]
  module

theorem σ₁σ₂ : σ₁ * σ₂ = I • σ₃ := by
  ext i j; fin_cases i <;> fin_cases j <;> simp [σ₁, σ₂, σ₃]
theorem σ₂σ₁ : σ₂ * σ₁ = -(I • σ₃) := by
  ext i j; fin_cases i <;> fin_cases j <;> simp [σ₁, σ₂, σ₃]
theorem σ₂σ₃ : σ₂ * σ₃ = I • σ₁ := by
  ext i j; fin_cases i <;> fin_cases j <;> simp [σ₁, σ₂, σ₃]
theorem σ₃σ₂ : σ₃ * σ₂ = -(I • σ₁) := by
  ext i j; fin_cases i <;> fin_cases j <;> simp [σ₁, σ₂, σ₃]
theorem σ₃σ₁ : σ₃ * σ₁ = I • σ₂ := by
  ext i j; fin_cases i <;> fin_cases j <;> simp [σ₁, σ₂, σ₃]
theorem σ₁σ₃ : σ₁ * σ₃ = -(I • σ₂) := by
  ext i j; fin_cases i <;> fin_cases j <;> simp [σ₁, σ₂, σ₃]

theorem b_eq_E : b = -I • (E σ₃ (-(Real.pi / 4)) * σ₁) := by
  have h : E σ₃ (-(Real.pi / 8)) * σ₁ = σ₁ * E σ₃ (Real.pi / 8) := by
    rw [E_anticomm (by rw [σ₃σ₁, σ₁σ₃, neg_neg]), neg_neg]
  rw [b, x_inv, a_eq, x_eq_E, mul_smul_comm, smul_mul_assoc, mul_assoc, ← h, ← mul_assoc, E_mul_E _ σ₃_sq]
  congr 3; ring

/-- **`b = -i (σ₁ + σ₂)/√2`.** -/
theorem b_eq : b = (-I * ((√2 : ℝ) : ℂ)⁻¹) • (σ₁ + σ₂) := by
  have h : √2 / 2 = (√2)⁻¹ := by
    rw [div_eq_iff (by norm_num), ← div_eq_inv_mul, eq_div_iff (by positivity)]; exact Real.mul_self_sqrt (by norm_num)
  rw [b_eq_E, E, Real.cos_neg, Real.sin_neg, Real.cos_pi_div_four, Real.sin_pi_div_four, h, add_mul, smul_mul_assoc,
    smul_mul_assoc, σ₃σ₁, one_mul, smul_smul]
  push_cast
  match_scalars
  · ring
  · linear_combination (I * (√2 : ℂ)⁻¹) * I_sq

/-- `a b = -E σ₃ (π/4)`: the product of two half-turns 45 degrees apart. -/
theorem ab_eq : a * b = -E σ₃ (Real.pi / 4) := by
  have h : σ₁ * (E σ₃ (-(Real.pi / 4)) * σ₁) = E σ₃ (Real.pi / 4) := by
    rw [E_anticomm (by rw [σ₃σ₁, σ₁σ₃, neg_neg]), neg_neg, ← mul_assoc, σ₁_sq, one_mul]
  rw [a_eq, b_eq_E, smul_mul_smul_comm, h, neg_mul_neg, I_mul_I, neg_one_smul]

theorem a_sq : a * a = -1 := by
  rw [a_eq, smul_mul_smul_comm, σ₁_sq, neg_mul_neg, I_mul_I, neg_one_smul]

theorem isUnit_det_x : IsUnit x.det := by rw [(mem_specialUnitaryGroup_iff.1 x_mem_SU).2]; exact isUnit_one

theorem b_sq : b * b = -1 := by
  calc b * b = x * a * (x⁻¹ * x) * a * x⁻¹ := by simp only [b, mul_assoc]
    _ = x * (a * a) * x⁻¹ := by rw [nonsing_inv_mul _ isUnit_det_x, mul_one, mul_assoc x a a]
    _ = -1 := by rw [a_sq, mul_neg, mul_one, neg_mul, mul_nonsing_inv _ isUnit_det_x]

theorem a_inv_neg : a⁻¹ = -a := inv_eq_left_inv (by rw [neg_mul, a_sq, neg_neg])
theorem b_inv_neg : b⁻¹ = -b := inv_eq_left_inv (by rw [neg_mul, b_sq, neg_neg])

/-- **`c = (a b)²`.** -/
theorem ab_sq : (a * b) ^ 2 = c := by
  rw [ab_eq, neg_sq, sq, E_mul_E _ σ₃_sq, c_eq_E]; congr 1; ring

/-- **The commutator fact the AND rests on.** The commutator of the two half-turns `a` and `b` is the half-turn `c`. -/
theorem commutator_eq : a * b * a⁻¹ * b⁻¹ = c := by
  rw [a_inv_neg, b_inv_neg, mul_neg, mul_neg, neg_mul, neg_neg, ← ab_sq, sq, mul_assoc (a * b)]

/-- `c² = -1`. -/
theorem c_sq : c ^ 2 = -1 := by
  rw [c_eq, sq, smul_mul_smul_comm, σ₃_sq, I_mul_I, neg_one_smul]

theorem c_inv_neg : c⁻¹ = -c := inv_eq_left_inv (by rw [neg_mul, ← sq, c_sq, neg_neg])

/-- **`c = y a y⁻¹`**: the commutator is a conjugate of `a`, so the step repeats. -/
theorem c_conj : y * a * y⁻¹ = c := by
  have h : E σ₂ (-(Real.pi / 4)) * σ₁ = σ₁ * E σ₂ (Real.pi / 4) := by
    rw [E_anticomm (by rw [σ₂σ₁, σ₁σ₂]), neg_neg]
  rw [y_inv, a_eq, y_eq_E, mul_smul_comm, smul_mul_assoc, h, mul_assoc, E_mul_E _ σ₂_sq,
    show Real.pi / 4 + Real.pi / 4 = Real.pi / 2 by ring, E, Real.cos_pi_div_two, Real.sin_pi_div_two, c_eq]
  simp only [ofReal_zero, zero_smul, zero_add, ofReal_one, mul_one, mul_smul_comm, σ₁σ₂, smul_smul]
  congr 1
  linear_combination -I * I_sq

/-- **`a c a⁻¹ = c⁻¹`**, which the NOT uses. -/
theorem a_conj_c : a * c * a⁻¹ = c⁻¹ := by
  rw [a_inv_neg, c_inv_neg, a_eq, c_eq]
  simp only [smul_mul_assoc, mul_smul_comm, σ₁σ₃, neg_mul, σ₂σ₁, smul_smul, smul_neg,
    neg_neg, neg_smul]
  congr 1
  congr 1
  linear_combination (I * (I ^ 2 - 1)) * I_sq

/-- `c` is neither `1` nor `-1`. -/
theorem c_ne : c ≠ 1 ∧ c ≠ -1 := by
  constructor <;> intro h <;> have h2 := c_sq <;> rw [h] at h2 <;>
    · have := congrFun (congrFun h2 0) 0
      norm_num at this

end

end CIRISHolon.Reach
