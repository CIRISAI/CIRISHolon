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
  * `three_cylinders`, `three_cylinders_sharp`
                       at the one-pass end `d = 1/2` (paper 1, Prop. p:cyl),
                       `F = c₁c₂c₃ - s₁s₂s₃`: each pair of velocity components has
                       `v_i² + v_j² ≤ 1`, so `|v|² ≤ 3/2`, reached at `(π/4)³`
                       (`cylinder`: `1 - F² - g₁² - g₂² = (c₁c₂s₃ - s₁s₂c₃)²`;
                       `Fhalf_slope₁` to `₃`: the `g_i` are `-∂_i F`).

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
import Mathlib.Analysis.SpecialFunctions.Trigonometric.Deriv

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

section ThreeCylinders

open Real

/-! ## The one-pass end `d = 1/2`: three cylinders (paper 1, Prop. p:cyl) -/

/-- The half-trace at the one-pass end: `F = c₁ c₂ c₃ - s₁ s₂ s₃`. -/
noncomputable def Fhalf (k₁ k₂ k₃ : ℝ) : ℝ := cos k₁ * cos k₂ * cos k₃ - sin k₁ * sin k₂ * sin k₃

/-- The three slopes `-∂_i F` at the one-pass end. -/
noncomputable def g₁ (a b c : ℝ) : ℝ := sin a * cos b * cos c + cos a * sin b * sin c
noncomputable def g₂ (a b c : ℝ) : ℝ := cos a * sin b * cos c + sin a * cos b * sin c
noncomputable def g₃ (a b c : ℝ) : ℝ := cos a * cos b * sin c + sin a * sin b * cos c

/-- **The slopes are the gradient**: `∂_i F = -g_i`. -/
theorem Fhalf_slope₁ (k₁ k₂ k₃ : ℝ) : HasDerivAt (fun t => Fhalf t k₂ k₃) (-g₁ k₁ k₂ k₃) k₁ := by
  have h := ((hasDerivAt_cos k₁).mul_const (cos k₂ * cos k₃)).sub
    ((hasDerivAt_sin k₁).mul_const (sin k₂ * sin k₃))
  convert h using 1
  · funext t; simp only [Fhalf, Pi.sub_apply]; ring
  · simp only [g₁]; ring

theorem Fhalf_slope₂ (k₁ k₂ k₃ : ℝ) : HasDerivAt (fun t => Fhalf k₁ t k₃) (-g₂ k₁ k₂ k₃) k₂ := by
  have h := (((hasDerivAt_cos k₂).const_mul (cos k₁)).mul_const (cos k₃)).sub
    (((hasDerivAt_sin k₂).const_mul (sin k₁)).mul_const (sin k₃))
  convert h using 1
  · rfl
  · simp only [g₂]; ring

theorem Fhalf_slope₃ (k₁ k₂ k₃ : ℝ) : HasDerivAt (fun t => Fhalf k₁ k₂ t) (-g₃ k₁ k₂ k₃) k₃ := by
  have h := ((hasDerivAt_cos k₃).const_mul (cos k₁ * cos k₂)).sub
    ((hasDerivAt_sin k₃).const_mul (sin k₁ * sin k₂))
  convert h using 1
  · rfl
  · simp only [g₃]; ring

/-- `F` is symmetric in its three momenta. -/
theorem Fhalf_swap₁₂ (a b c : ℝ) : Fhalf a b c = Fhalf b a c := by unfold Fhalf; ring
theorem Fhalf_swap₂₃ (a b c : ℝ) : Fhalf a b c = Fhalf a c b := by unfold Fhalf; ring

/-- **One cylinder.** The squared slopes along two axes and the square of `F` sum to at most
    one: `1 - F² - g₁² - g₂² = (c₁ c₂ s₃ - s₁ s₂ c₃)²`. -/
theorem cylinder (a b c : ℝ) :
    1 - Fhalf a b c ^ 2 - (sin a * cos b * cos c + cos a * sin b * sin c) ^ 2
      - (cos a * sin b * cos c + sin a * cos b * sin c) ^ 2
      = (cos a * cos b * sin c - sin a * sin b * cos c) ^ 2 := by
  have ha := sin_sq_add_cos_sq a
  have hb := sin_sq_add_cos_sq b
  have hc := sin_sq_add_cos_sq c
  unfold Fhalf
  linear_combination (-(sin b ^ 2 + cos b ^ 2) * (cos c ^ 2 + sin c ^ 2)) * ha
    + (-(cos c ^ 2 + sin c ^ 2)) * hb + (-1 : ℝ) * hc

/-- **Three cylinders** (paper 1, Prop. p:cyl at `d = 1/2`). Where `F² < 1`, with the
    velocity `v_i = -∂_i F / √(1 - F²)`, each pair has `v_i² + v_j² ≤ 1`; so
    `|v|² ≤ 3/2`, with equality at `(π/4, π/4, π/4)` (`three_cylinders_sharp`). -/
theorem three_cylinders (a b c : ℝ) (hF : Fhalf a b c ^ 2 < 1) :
    (g₁ a b c ^ 2 + g₂ a b c ^ 2) / (1 - Fhalf a b c ^ 2) ≤ 1 ∧
    (g₁ a b c ^ 2 + g₃ a b c ^ 2) / (1 - Fhalf a b c ^ 2) ≤ 1 ∧
    (g₂ a b c ^ 2 + g₃ a b c ^ 2) / (1 - Fhalf a b c ^ 2) ≤ 1 ∧
    (g₁ a b c ^ 2 + g₂ a b c ^ 2 + g₃ a b c ^ 2) / (1 - Fhalf a b c ^ 2) ≤ 3 / 2 := by
  have hpos : 0 < 1 - Fhalf a b c ^ 2 := by linarith
  have h12 := cylinder a b c
  have h13 := cylinder a c b
  have h23 := cylinder b c a
  have f13 : Fhalf a c b = Fhalf a b c := by unfold Fhalf; ring
  have f23 : Fhalf b c a = Fhalf a b c := by unfold Fhalf; ring
  rw [f13] at h13
  rw [f23] at h23
  have e12 : g₁ a b c ^ 2 + g₂ a b c ^ 2 ≤ 1 - Fhalf a b c ^ 2 := by
    have q : g₁ a b c ^ 2 + g₂ a b c ^ 2 = (sin a * cos b * cos c + cos a * sin b * sin c) ^ 2
        + (cos a * sin b * cos c + sin a * cos b * sin c) ^ 2 := by simp only [g₁, g₂]
    have := sq_nonneg (cos a * cos b * sin c - sin a * sin b * cos c)
    linarith
  have e13 : g₁ a b c ^ 2 + g₃ a b c ^ 2 ≤ 1 - Fhalf a b c ^ 2 := by
    have q : g₁ a b c ^ 2 + g₃ a b c ^ 2 = (sin a * cos c * cos b + cos a * sin c * sin b) ^ 2
        + (cos a * sin c * cos b + sin a * cos c * sin b) ^ 2 := by simp only [g₁, g₃]; ring
    have := sq_nonneg (cos a * cos c * sin b - sin a * sin c * cos b)
    linarith
  have e23 : g₂ a b c ^ 2 + g₃ a b c ^ 2 ≤ 1 - Fhalf a b c ^ 2 := by
    have q : g₂ a b c ^ 2 + g₃ a b c ^ 2 = (sin b * cos c * cos a + cos b * sin c * sin a) ^ 2
        + (cos b * sin c * cos a + sin b * cos c * sin a) ^ 2 := by simp only [g₂, g₃]; ring
    have := sq_nonneg (cos b * cos c * sin a - sin b * sin c * cos a)
    linarith
  refine ⟨(div_le_one hpos).mpr e12, (div_le_one hpos).mpr e13, (div_le_one hpos).mpr e23, ?_⟩
  rw [div_le_iff₀ hpos]
  linarith

/-- The bound is reached: at `(π/4, π/4, π/4)`, `F = 0` and `|v|² = 3/2`. -/
theorem three_cylinders_sharp :
    Fhalf (π / 4) (π / 4) (π / 4) = 0 ∧
    3 * (sin (π / 4) * cos (π / 4) * cos (π / 4) + cos (π / 4) * sin (π / 4) * sin (π / 4)) ^ 2
      = 3 / 2 := by
  have h2 : Real.sqrt 2 ^ 2 = 2 := Real.sq_sqrt (by norm_num)
  refine ⟨?_, ?_⟩
  · simp only [Fhalf, cos_pi_div_four, sin_pi_div_four]; ring
  · simp only [cos_pi_div_four, sin_pi_div_four]
    have : (√2 / 2 * (√2 / 2) * (√2 / 2) + √2 / 2 * (√2 / 2) * (√2 / 2)) ^ 2
        = (Real.sqrt 2 ^ 2) ^ 3 / 16 := by ring
    rw [this, h2]; norm_num

end ThreeCylinders

end CIRISHolon.OffsetWalk
