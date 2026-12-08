/-
CIRISHolon.OffsetWalk: the isotropic speed bound of the palindromic walk.

The walk's frame is `U = A B C B A` with dispersion `cos ω = c₁ c₂ c₃`
(`cᵢ = cos kᵢ`). Its group velocity has
`|v|² = Σᵢ (sᵢ ∏_{j≠i} cⱼ)² / (1 - (c₁c₂c₃)²)`.
With `x = c₁²`, `y = c₂²`, `z = c₃²` this is `(e₂ - 3p)/(1 - p)`, and
`|v|² ≤ 1` is `f x y z ≤ 1` on the unit cube, `f = e₂ - 2p`.

PROVED.

  * `one_sub_f`        `1 - f = (1-x)(1-y) + (x(1-y) + y(1-x))(1-z)`.
  * `f_le_one`         `f ≤ 1` on the cube.
  * `f_eq_one_iff`     `f = 1` on the cube exactly when two coordinates are 1.
  * `speed_sq_le_one`  the bound in the variables of the cube.
  * `speed_sq_cube`    the speed in the momenta is the cube's quotient, once.
  * `speed_bound`      the bound for the momenta: for all real `k₁ k₂ k₃` with
                       `(cos k₁ cos k₂ cos k₃)² ≠ 1`, the speed squared is at
                       most one.
  * `speed_eq_one_iff` it equals one exactly when two of the three cosines
                       squared are one.

Not here: that the frame's dispersion is `c₁c₂c₃` (`StraightLine`, step 7), and
that the quotient is the squared gradient of `ω` (`StraightLine.vel_is_slope`
gives the slope along one axis).

Credit. The walk itself, its band `cos ω = c₁c₂c₃` and the bound `|∇ω| ≤ 1` are
Cedzich, Joye, Werner and Werner (arXiv:2408.02108, eqs. 5.15 to 5.17): their
eq. 5.15 is the palindromic frame with axes 1 and 3 exchanged, the momentum
reversed and a fixed turn of the spin. `one_sub_f` is their eq. 5.17 written in
the variables of the cube. The palindromic order 1, 2, 3, 2, 1 is
Fillion-Gourdeau, MacLean and Laflamme (Phys. Rev. A 95, 042343, 2017). New
here: the equality set (`f_eq_one_iff`, `speed_eq_one_iff`; paper 1, Thm 1).
-/
import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
import Mathlib.Tactic

namespace CIRISHolon.OffsetWalk

/-- The cube function of the bound: `e₂ - 2p`. -/
def f (x y z : ℝ) : ℝ := x * y + x * z + y * z - 2 * x * y * z

/-- The numerator of the speed squared: `e₂ - 3p`. -/
def num (x y z : ℝ) : ℝ := (1 - x) * y * z + x * (1 - y) * z + x * y * (1 - z)

theorem one_sub_f (x y z : ℝ) :
    1 - f x y z = (1 - x) * (1 - y) + (x * (1 - y) + y * (1 - x)) * (1 - z) := by
  unfold f; ring

theorem f_le_one {x y z : ℝ} (hx0 : 0 ≤ x) (hx1 : x ≤ 1) (hy0 : 0 ≤ y) (hy1 : y ≤ 1)
    (hz1 : z ≤ 1) : f x y z ≤ 1 := by
  have h := one_sub_f x y z
  have a : 0 ≤ (1 - x) * (1 - y) := mul_nonneg (by linarith) (by linarith)
  have b : 0 ≤ x * (1 - y) + y * (1 - x) :=
    add_nonneg (mul_nonneg hx0 (by linarith)) (mul_nonneg hy0 (by linarith))
  have c : 0 ≤ (x * (1 - y) + y * (1 - x)) * (1 - z) := mul_nonneg b (by linarith)
  linarith

theorem f_eq_one_iff {x y z : ℝ} (hx0 : 0 ≤ x) (hx1 : x ≤ 1) (hy0 : 0 ≤ y) (hy1 : y ≤ 1)
    (hz1 : z ≤ 1) :
    f x y z = 1 ↔ (x = 1 ∧ y = 1) ∨ (x = 1 ∧ z = 1) ∨ (y = 1 ∧ z = 1) := by
  constructor
  · intro hf
    have h := one_sub_f x y z
    have a : 0 ≤ (1 - x) * (1 - y) := mul_nonneg (by linarith) (by linarith)
    have b : 0 ≤ x * (1 - y) + y * (1 - x) :=
      add_nonneg (mul_nonneg hx0 (by linarith)) (mul_nonneg hy0 (by linarith))
    have c : 0 ≤ (x * (1 - y) + y * (1 - x)) * (1 - z) := mul_nonneg b (by linarith)
    have a0 : (1 - x) * (1 - y) = 0 := by linarith
    have c0 : (x * (1 - y) + y * (1 - x)) * (1 - z) = 0 := by linarith
    rcases mul_eq_zero.mp a0 with hx | hy
    · have hx' : x = 1 := by linarith
      rcases mul_eq_zero.mp c0 with h1 | h2
      · have hy' : y = 1 := by
          rw [hx'] at h1
          linarith
        exact Or.inl ⟨hx', hy'⟩
      · exact Or.inr (Or.inl ⟨hx', by linarith⟩)
    · have hy' : y = 1 := by linarith
      rcases mul_eq_zero.mp c0 with h1 | h2
      · have hx' : x = 1 := by
          rw [hy'] at h1
          linarith
        exact Or.inl ⟨hx', hy'⟩
      · exact Or.inr (Or.inr ⟨hy', by linarith⟩)
  · rintro (⟨hx, hy⟩ | ⟨hx, hz⟩ | ⟨hy, hz⟩)
    · rw [hx, hy]; unfold f; ring
    · rw [hx, hz]; unfold f; ring
    · rw [hy, hz]; unfold f; ring

theorem num_eq (x y z : ℝ) : num x y z = f x y z - x * y * z := by
  unfold num f; ring

/-- The bound in the variables of the cube: where `xyz ≠ 1`, `(e₂ - 3p)/(1 - p) ≤ 1`. -/
theorem speed_sq_le_one {x y z : ℝ} (hx0 : 0 ≤ x) (hx1 : x ≤ 1) (hy0 : 0 ≤ y) (hy1 : y ≤ 1)
    (hz0 : 0 ≤ z) (hz1 : z ≤ 1) (hp : x * y * z ≠ 1) :
    num x y z / (1 - x * y * z) ≤ 1 := by
  have hxy : x * y ≤ 1 := by nlinarith
  have hxy0 : 0 ≤ x * y := mul_nonneg hx0 hy0
  have hp1 : x * y * z ≤ 1 := by nlinarith
  have hpos : 0 < 1 - x * y * z := by
    rcases lt_or_eq_of_le hp1 with h | h
    · linarith
    · exact absurd h hp
  rw [div_le_one hpos, num_eq]
  have := f_le_one hx0 hx1 hy0 hy1 hz1
  linarith

/-- **The speed in the momenta is the cube's quotient.** With `sin² k = 1 - cos² k`
on each axis, the squared group velocity is `num x y z / (1 - x y z)` at
`x, y, z = cos² k₁, cos² k₂, cos² k₃`. -/
theorem speed_sq_cube (k₁ k₂ k₃ : ℝ) :
    ((Real.sin k₁ * Real.cos k₂ * Real.cos k₃) ^ 2
      + (Real.cos k₁ * Real.sin k₂ * Real.cos k₃) ^ 2
      + (Real.cos k₁ * Real.cos k₂ * Real.sin k₃) ^ 2)
      / (1 - (Real.cos k₁ * Real.cos k₂ * Real.cos k₃) ^ 2)
    = num (Real.cos k₁ ^ 2) (Real.cos k₂ ^ 2) (Real.cos k₃ ^ 2)
      / (1 - Real.cos k₁ ^ 2 * Real.cos k₂ ^ 2 * Real.cos k₃ ^ 2) := by
  have s1 : Real.sin k₁ ^ 2 = 1 - Real.cos k₁ ^ 2 := by
    have := Real.sin_sq_add_cos_sq k₁; linarith
  have s2 : Real.sin k₂ ^ 2 = 1 - Real.cos k₂ ^ 2 := by
    have := Real.sin_sq_add_cos_sq k₂; linarith
  have s3 : Real.sin k₃ ^ 2 = 1 - Real.cos k₃ ^ 2 := by
    have := Real.sin_sq_add_cos_sq k₃; linarith
  congr 1
  · unfold num
    rw [← s1, ← s2, ← s3]; ring
  · ring

/-- The isotropic speed bound. For real momenta with `(cos k₁ cos k₂ cos k₃)² ≠ 1`, the squared
group velocity of `cos ω = cos k₁ cos k₂ cos k₃` is at most one. -/
theorem speed_bound (k₁ k₂ k₃ : ℝ)
    (h : (Real.cos k₁ * Real.cos k₂ * Real.cos k₃) ^ 2 ≠ 1) :
    ((Real.sin k₁ * Real.cos k₂ * Real.cos k₃) ^ 2
      + (Real.cos k₁ * Real.sin k₂ * Real.cos k₃) ^ 2
      + (Real.cos k₁ * Real.cos k₂ * Real.sin k₃) ^ 2)
      / (1 - (Real.cos k₁ * Real.cos k₂ * Real.cos k₃) ^ 2) ≤ 1 := by
  have hd : (Real.cos k₁ * Real.cos k₂ * Real.cos k₃) ^ 2
      = Real.cos k₁ ^ 2 * Real.cos k₂ ^ 2 * Real.cos k₃ ^ 2 := by ring
  rw [speed_sq_cube]
  rw [hd] at h
  exact speed_sq_le_one (sq_nonneg _) (Real.cos_sq_le_one k₁) (sq_nonneg _)
    (Real.cos_sq_le_one k₂) (sq_nonneg _) (Real.cos_sq_le_one k₃) h

/-- Equality in the bound: the speed squared is one exactly when two of the three squared
cosines are one, that is, when two of the momenta are multiples of `π`. -/
theorem speed_eq_one_iff (k₁ k₂ k₃ : ℝ)
    (h : (Real.cos k₁ * Real.cos k₂ * Real.cos k₃) ^ 2 ≠ 1) :
    num (Real.cos k₁ ^ 2) (Real.cos k₂ ^ 2) (Real.cos k₃ ^ 2)
      / (1 - Real.cos k₁ ^ 2 * Real.cos k₂ ^ 2 * Real.cos k₃ ^ 2) = 1
    ↔ (Real.cos k₁ ^ 2 = 1 ∧ Real.cos k₂ ^ 2 = 1) ∨ (Real.cos k₁ ^ 2 = 1 ∧ Real.cos k₃ ^ 2 = 1)
      ∨ (Real.cos k₂ ^ 2 = 1 ∧ Real.cos k₃ ^ 2 = 1) := by
  have hd : (Real.cos k₁ * Real.cos k₂ * Real.cos k₃) ^ 2
      = Real.cos k₁ ^ 2 * Real.cos k₂ ^ 2 * Real.cos k₃ ^ 2 := by ring
  rw [hd] at h
  have hx0 := sq_nonneg (Real.cos k₁)
  have hy0 := sq_nonneg (Real.cos k₂)
  have hz0 := sq_nonneg (Real.cos k₃)
  have hx1 := Real.cos_sq_le_one k₁
  have hy1 := Real.cos_sq_le_one k₂
  have hz1 := Real.cos_sq_le_one k₃
  have hne : (1 - Real.cos k₁ ^ 2 * Real.cos k₂ ^ 2 * Real.cos k₃ ^ 2) ≠ 0 := by
    intro h0; apply h; linarith
  rw [div_eq_one_iff_eq hne, num_eq, ← f_eq_one_iff hx0 hx1 hy0 hy1 hz1]
  constructor <;> intro h' <;> linarith

end CIRISHolon.OffsetWalk
