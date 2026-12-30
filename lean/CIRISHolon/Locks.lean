/-
CIRISHolon.Locks: the exact counts behind the keystone and the locks of
2026-12-07 (`STEELMAN.md`, "What the locks give";
`conformance/unify/TABLE_ROWS1_NOTE.md`).

Everything here is finite and exact. What each count is taken to mean in the
world is stated in the steelman and is the business of a run, not of this file.

  1. Three copies and one read: the all-ones matrix on three copies is rank
     one. It sends the even vector to three times itself and every vector with
     zero sum to zero, and it is three times a projector. It is three times the
     read of `CIRISHolon.Read` with keep `0` about the even axis (`J_is_read`), so
     its algebra is the class's: `read_axis` and `read_across` at keep `0`.
  2. The sixteen as charges: sixteen words; the charge and `B - L` each sum to
     zero; the squared charge and the squared `B - L` each sum to `16/3`; the
     squared baryon number sums to `4/3`.
  3. The counts used for dark matter: sixteen words to a baryon's three is
     `16/3`; the baryons' share of matter is `3/19`.
  4. The price's coefficient: `2^5 / 3^2 = 32/9`.
  5. The neutrino rule: with `g = 1 - v`, the three masses `1/g^2` stand as
     `1 : 4 : (3 + sqrt 3)^2`, and the ratio of the gaps is
     `((12 + 6 sqrt 3)^2 - 1) / 15`.
-/
import Mathlib.Analysis.Real.Sqrt
import Mathlib.Data.Matrix.Basic
import Mathlib.LinearAlgebra.Matrix.Rank
import Mathlib.Data.Fintype.BigOperators
import Mathlib.Tactic
import CIRISHolon.Read

namespace CIRISHolon.Locks

open Matrix

/-! ## 1. Three copies and one read -/

/-- The read's matrix on three copies: every entry one. -/
def J : Matrix (Fin 3) (Fin 3) ℚ := fun _ _ => 1

/-- The even vector, one on each copy. -/
def even : Fin 3 → ℚ := fun _ => 1

/-- The read sends the even vector to three times itself: the one heavy state. -/
theorem J_even : J.mulVec even = fun _ => 3 := by
  funext i; simp [J, even, Matrix.mulVec, dotProduct, Fin.sum_univ_three]

/-- The read sends every vector whose three parts sum to zero to zero: the two
    states it gives no mass. -/
theorem J_zero_sum (v : Fin 3 → ℚ) (h : v 0 + v 1 + v 2 = 0) : J.mulVec v = 0 := by
  funext i; simp [J, Matrix.mulVec, dotProduct, Fin.sum_univ_three, h]

/-- The read's matrix is three times a projector: `J * J = 3 J`. Its values are
    `3, 0, 0`. -/
theorem J_sq : J * J = (3 : ℚ) • J := by
  funext i j; simp [J, Matrix.mul_apply, Fin.sum_univ_three]

/-- The even axis, one part on each copy, of length one. -/
noncomputable def evenAxis : Read.Vec := fun _ => 1 / Real.sqrt 3

theorem evenAxis_unit : Read.dot evenAxis evenAxis = 1 := by
  have h3 : Real.sqrt 3 * Real.sqrt 3 = 3 := Real.mul_self_sqrt (by norm_num)
  have hne : Real.sqrt 3 ≠ 0 := by positivity
  simp only [Read.dot, evenAxis]
  field_simp
  linarith

/-- **The all-ones matrix is a read.** On three copies, `J` is three times the
    read with keep `0` about the even axis: the one read of the keystone is a
    member of the class of `CIRISHolon.Read`. -/
theorem J_is_read (v : Fin 3 → ℚ) (i : Fin 3) :
    ((J.mulVec v i : ℚ) : ℝ) = 3 * Read.read evenAxis 0 (fun j => (v j : ℝ)) i := by
  have h3 : Real.sqrt 3 * Real.sqrt 3 = 3 := Real.mul_self_sqrt (by norm_num)
  have hne : Real.sqrt 3 ≠ 0 := by positivity
  simp only [J, Matrix.mulVec, dotProduct, Fin.sum_univ_three, Read.read, Read.dot, evenAxis]
  push_cast
  field_simp
  rw [Real.sq_sqrt (by norm_num)]
  ring

/-! ### The rate matrix on the three copies, for every class

On the read's class `l` the rate matrix in the copy basis is
`Γ_ab = (Γ/3) ω^(l(a-b))`, `ω = exp(2πi/3)` (paper 7, Prop. 3). Written with
natural exponents, `ω^(-lb) = ω^(2lb)`. -/

/-- The cube root of unity. -/
noncomputable def omega : ℂ := Complex.exp (2 * Real.pi * Complex.I / 3)

theorem omega_cube : omega ^ 3 = 1 := by
  rw [omega, ← Complex.exp_nat_mul]
  have : ((3 : ℕ) : ℂ) * (2 * Real.pi * Complex.I / 3) = 2 * Real.pi * Complex.I := by
    push_cast; ring
  rw [this, Complex.exp_two_pi_mul_I]

/-- The rate matrix of the class `l`: `(Γ/3) ω^(la) ω^(2lb)`. -/
noncomputable def rate (Γ : ℂ) (l : ℕ) : Matrix (Fin 3) (Fin 3) ℂ :=
  Matrix.of fun a b => Γ / 3 * omega ^ (l * a.val) * omega ^ (2 * l * b.val)

/-- The rate matrix is a column times a row. -/
theorem rate_outer (Γ : ℂ) (l : ℕ) :
    rate Γ l = (Matrix.of fun a (_ : Fin 1) => Γ / 3 * omega ^ (l * a.val))
      * (Matrix.of fun (_ : Fin 1) b => omega ^ (2 * l * b.val)) := by
  ext a b
  simp [rate, Matrix.mul_apply]

/-- **Rank one, for every class.** For `Γ ≠ 0` and every `l`, the rate matrix on the
    three copies has rank exactly one. -/
theorem rate_rank_one (Γ : ℂ) (hΓ : Γ ≠ 0) (l : ℕ) : (rate Γ l).rank = 1 := by
  apply le_antisymm
  · rw [rate_outer]
    exact (Matrix.rank_mul_le_left _ _).trans (Matrix.rank_le_width _)
  · rw [Nat.one_le_iff_ne_zero]
    intro h0
    rw [← Matrix.finrank_span_range_col, Submodule.finrank_eq_zero] at h0
    have hmem : (rate Γ l).col 0 ∈ Submodule.span ℂ (Set.range (rate Γ l).col) :=
      Submodule.subset_span ⟨0, rfl⟩
    rw [h0, Submodule.mem_bot] at hmem
    have h00 := congrFun hmem 0
    simp [rate] at h00
    exact hΓ h00

/-- **The heavy state of the class `l`.** The rate matrix sends the class vector
    `ω^(la)` to `Γ` times itself: the one nonzero rate is `Γ`. -/
theorem rate_class_vector (Γ : ℂ) (l : ℕ) :
    (rate Γ l).mulVec (fun a => omega ^ (l * a.val)) = fun a => Γ * omega ^ (l * a.val) := by
  have h3 : ∀ b : ℕ, omega ^ (2 * l * b) * omega ^ (l * b) = 1 := by
    intro b
    rw [← pow_add, show 2 * l * b + l * b = 3 * (l * b) by ring, pow_mul, omega_cube, one_pow]
  funext a
  rw [Matrix.mulVec, dotProduct, Fin.sum_univ_three]
  simp only [rate, Matrix.of_apply]
  have e0 := h3 ((0 : Fin 3) : ℕ)
  have e1 := h3 ((1 : Fin 3) : ℕ)
  have e2 := h3 ((2 : Fin 3) : ℕ)
  linear_combination (Γ / 3 * omega ^ (l * a.val)) * (e0 + e1 + e2)

/-- **On the read's own class the rate matrix is the all-ones matrix.** At `l = 0`
    it is `Γ/3` times `J`. -/
theorem rate_zero (Γ : ℂ) : rate Γ 0 = fun a b => Γ / 3 * ((J a b : ℚ) : ℂ) := by
  funext a b
  simp [rate, J]

/-! ## 2. The sixteen as charges -/

/-- The sixteen words of a generation as (how many, charge, `B - L`, baryon
    number): the quark doublet in three colours, the two antiquarks in three
    colours, the lepton doublet, the antielectron, the antineutrino. -/
def sixteen : List (ℚ × ℚ × ℚ × ℚ) :=
  [(3, 2/3, 1/3, 1/3), (3, -1/3, 1/3, 1/3), (3, -2/3, -1/3, -1/3), (3, 1/3, -1/3, -1/3),
   (1, 0, -1, 0), (1, -1, -1, 0), (1, 1, 1, 0), (1, 0, 1, 0)]

/-- Sum over the sixteen of a function of charge, `B - L` and baryon number. -/
def total (f : ℚ → ℚ → ℚ → ℚ) : ℚ := (sixteen.map fun w => w.1 * f w.2.1 w.2.2.1 w.2.2.2).sum

theorem sixteen_words : total (fun _ _ _ => 1) = 16 := by norm_num [total, sixteen]
theorem sixteen_charge : total (fun q _ _ => q) = 0 := by norm_num [total, sixteen]
theorem sixteen_BL : total (fun _ x _ => x) = 0 := by norm_num [total, sixteen]
theorem sixteen_charge_sq : total (fun q _ _ => q * q) = 16 / 3 := by norm_num [total, sixteen]
theorem sixteen_BL_sq : total (fun _ x _ => x * x) = 16 / 3 := by norm_num [total, sixteen]
theorem sixteen_B_sq : total (fun _ _ b => b * b) = 4 / 3 := by norm_num [total, sixteen]

/-- The complete sixteen is balanced in charge and in `B - L`, and its squared
    charge sums to the count of its words over three. -/
theorem sixteen_balanced :
    total (fun q _ _ => q) = 0 ∧ total (fun _ x _ => x) = 0 ∧
      total (fun q _ _ => q * q) = total (fun _ _ _ => 1) / 3 := by
  refine ⟨sixteen_charge, sixteen_BL, ?_⟩; rw [sixteen_charge_sq, sixteen_words]

/-! ## 3. The counts used for dark matter -/

/-- Sixteen words to a baryon's three. -/
theorem dark_to_baryon : (16 : ℚ) / 3 = 16 * (1 / 3) ∧ ((16 : ℚ) / 3 > 5.299 ∧ (16 : ℚ) / 3 < 5.429) := by
  refine ⟨by norm_num, by norm_num, by norm_num⟩

/-- The baryons' share of matter when the dark part is `16/3` of them. -/
theorem baryon_share : (1 : ℚ) / (1 + 16 / 3) = 3 / 19 := by norm_num

/-! ## 4. The price's coefficient -/

theorem price_coefficient : (2 : ℚ) ^ 5 / 3 ^ 2 = 32 / 9 := by norm_num

/-! ## 5. The neutrino rule -/

/-- The mass the rule gives a pattern moving at `v` along the read's line, in
    units where the pattern moving against the read at light's speed is one. -/
noncomputable def ruleMass (v : ℝ) : ℝ := 4 / (1 - v) ^ 2

theorem rule_lightest : ruleMass (-1) = 1 := by norm_num [ruleMass]
theorem rule_second : ruleMass 0 = 4 := by norm_num [ruleMass]

/-- `(3 + sqrt 3)^2 = 12 + 6 sqrt 3`. -/
theorem three_plus_root_sq : (3 + Real.sqrt 3) ^ 2 = 12 + 6 * Real.sqrt 3 := by
  have h : Real.sqrt 3 ^ 2 = 3 := Real.sq_sqrt (by norm_num)
  nlinarith [h]

/-- The third mass: a pattern moving with the read at `1 / sqrt 3`. -/
theorem rule_third : ruleMass (1 / Real.sqrt 3) = 12 + 6 * Real.sqrt 3 := by
  have h3 : (0 : ℝ) < Real.sqrt 3 := Real.sqrt_pos.mpr (by norm_num)
  have hs : Real.sqrt 3 ^ 2 = 3 := Real.sq_sqrt (by norm_num)
  have hlt : (1 : ℝ) < Real.sqrt 3 := by nlinarith [hs, h3]
  have hne : Real.sqrt 3 - 1 ≠ 0 := by linarith
  have hd : (1 - 1 / Real.sqrt 3) = (Real.sqrt 3 - 1) / Real.sqrt 3 := by field_simp
  unfold ruleMass
  rw [hd, div_pow, hs]
  rw [div_div_eq_mul_div, div_eq_iff (pow_ne_zero 2 hne)]
  nlinarith [hs, h3]

/-- The ratio of the two gaps, with no measured number in it. -/
noncomputable def gapRatio : ℝ := ((12 + 6 * Real.sqrt 3) ^ 2 - 1) / (4 ^ 2 - 1)

theorem gapRatio_eq : gapRatio = ((12 + 6 * Real.sqrt 3) ^ 2 - 1) / 15 := by
  unfold gapRatio; norm_num

/-- **The gap ratio, bounded.** `33.36 < ((12 + 6 sqrt 3)^2 - 1) / 15 < 33.362`. -/
theorem gapRatio_bounds : 33.36 < gapRatio ∧ gapRatio < 33.362 := by
  have hs : Real.sqrt 3 ^ 2 = 3 := Real.sq_sqrt (by norm_num)
  have h0 : 0 ≤ Real.sqrt 3 := Real.sqrt_nonneg 3
  have lo : (1.73195 : ℝ) < Real.sqrt 3 := by nlinarith
  have hi : Real.sqrt 3 < (1.7321 : ℝ) := by nlinarith
  rw [gapRatio_eq]
  constructor <;> nlinarith

/-! ## 6. The antiparticle's frame (campaign 138)

A frame is a travel `F` then a read `U`: `U * F`. Taking an antiparticle as the particle run backward and
conjugated (Feynman and Stueckelberg; the antiunitary `Theta` of CPT) is the map `sigma X = Theta X⁻¹ Theta⁻¹`.
It reverses products. When each step's generator is CPT-invariant, `sigma` fixes each step, and the antiparticle's
frame is the read then the travel, with the same read. -/

/-- An order-reversing map that fixes the travel and the read sends travel-then-read to read-then-travel. -/
theorem frame_reversed {G : Type*} [Mul G] (sigma : G → G)
    (hrev : ∀ a b : G, sigma (a * b) = sigma b * sigma a) (F U : G) (hF : sigma F = F) (hU : sigma U = U) :
    sigma (U * F) = F * U := by
  rw [hrev, hF, hU]

/-- In a group with an involutive order-preserving map `theta` (conjugation by an antiunitary), `X ↦ theta X⁻¹`
reverses products. -/
theorem inv_conj_reverses {G : Type*} [Group G] (theta : G →* G) (a b : G) :
    theta (a * b)⁻¹ = theta b⁻¹ * theta a⁻¹ := by
  rw [_root_.mul_inv_rev, _root_.map_mul]

/-- The antiparticle's frame: if `theta F⁻¹ = F` and `theta U⁻¹ = U` (each step's generator invariant), the
conjugated inverse of travel-then-read is read-then-travel. -/
theorem antiparticle_frame {G : Type*} [Group G] (theta : G →* G) (F U : G)
    (hF : theta F⁻¹ = F) (hU : theta U⁻¹ = U) : theta (U * F)⁻¹ = F * U :=
  frame_reversed (fun X => theta X⁻¹) (inv_conj_reverses theta) F U hF hU

end CIRISHolon.Locks
