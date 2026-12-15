/-
LightFamilies: the five light levels of the six-spin form in closed form, and why one form gives no mixing
(campaigns 131 and 135; `conformance/unify/LIGHT_FAMILIES_NOTE.md`).

The six-spin form (`SixSpin.cluster_form`) is `H = (1 - c G) Z` with `Z = diag z_J` the six copies' walk levels.
With no turn `G` is a constant on the six copies (one spin vector) and the six `z_J` are one: one worn level, the
heavy vector `h = (1, .., 1) / sqrt 6`, and five unworn. A turn splits the copies' phases, `z_J = z exp (i theta_J)`.
Eliminating the heavy vector at second order gives each light level `k` the rate `(4 / Gamma_h) |<k| P_L Theta h>|^2`,
where `k` runs over the eigenvectors of `Theta` compressed to the light space `h^perp`. This file proves the algebra
that turns that into a closed form, and the two consequences the note reads.

What is proved:

* `compressed_eigvec`, `compressed_orth`, `overlap_is_one`: for a root `mu` of the secular sum
  `sum_J h_J^2 / (theta_J - mu) = 0`, the vector `k_J = h_J / (theta_J - mu)` is orthogonal to `h`, satisfies
  `(theta_J - mu) k_J = h_J` (so `P_L Theta k = mu k`: an eigenvector of the compression), and its overlap with
  `Theta h` is `sum_J h_J^2`, which is one for a unit `h`. So each light level is `4 / (Gamma_h |k|^2)` with
  `|k|^2 = sum_J h_J^2 / (theta_J - mu)^2`, a function of the six phases alone.
* `tie_share_zero`: if two copies share a phase (and a heavy weight), the difference of the two is an eigenvector of
  the compression with no overlap on `Theta h`: that light level takes nothing at this order. A second light scale
  needs a tie.
* `secular_scale`, `level_scale`, `level_ratio_scale`: the turn scales every phase, `theta -> eps theta`; the roots
  scale with it, each light level scales by `eps^2`, and the ratio of any two light levels does not move. One scale.
* `var_identity`: the light levels' sum, `4 |P_L Theta h|^2 / Gamma_h`, is four times the phases' variance under
  the heavy weights over `Gamma_h`.
* `ladder_poly`, `ladder_deriv`, `ladder_crit`, `ladder_var`, `ladder_pair`: on the even ladder
  `theta_J = (J - 5/2) Delta` the five roots are the critical points of `(y^2 - 1/4)(y^2 - 9/4)(y^2 - 25/4)`: `y = 0`
  and `y^2 = (35/2 -+ sqrt 112) / 6`; the variance is `35/12`; the levels at `y` and `-y` are equal, so the five come
  as two equal pairs and one single.
* `word_blind_no_mixing`, `word_blind_mixing_diagonal`: when the up words and the down words take one Hermitian form,
  a mass state of one level and a mass state of another are orthogonal, so the mixing between the two sets is zero
  off the diagonal.
-/
import Mathlib

set_option linter.unusedSectionVars false

namespace CIRISHolon.LightFamilies

open Finset
open scoped InnerProductSpace

section Secular

variable {K : Type*} [Field K] {n : Type*} [Fintype n]

/-- The candidate eigenvector of the compression at `mu`. -/
noncomputable def kvec (θ h : n → K) (μ : K) : n → K := fun J => h J / (θ J - μ)

/-- At every copy, `(theta_J - mu) k_J = h_J`: so `Theta k - mu k = h`, and on `h^perp` the compression
sends `k` to `mu k`. -/
theorem compressed_eigvec (θ h : n → K) (μ : K) (hne : ∀ J, θ J ≠ μ) (J : n) :
    (θ J - μ) * kvec θ h μ J = h J := by
  unfold kvec
  have : θ J - μ ≠ 0 := sub_ne_zero.mpr (hne J)
  field_simp

/-- At a root of the secular sum, `k` is orthogonal to the heavy vector. -/
theorem compressed_orth (θ h : n → K) (μ : K) (hsec : ∑ J, h J ^ 2 / (θ J - μ) = 0) :
    ∑ J, h J * kvec θ h μ J = 0 := by
  unfold kvec
  rw [← hsec]
  refine sum_congr rfl (fun J _ => ?_)
  ring

/-- At a root of the secular sum, the overlap of `k` with `Theta h` is `sum_J h_J^2`. -/
theorem overlap_is_one (θ h : n → K) (μ : K) (hne : ∀ J, θ J ≠ μ)
    (hsec : ∑ J, h J ^ 2 / (θ J - μ) = 0) :
    ∑ J, kvec θ h μ J * θ J * h J = ∑ J, h J ^ 2 := by
  have key : ∀ J, kvec θ h μ J * θ J * h J = h J ^ 2 + μ * (h J ^ 2 / (θ J - μ)) := by
    intro J
    unfold kvec
    have : θ J - μ ≠ 0 := sub_ne_zero.mpr (hne J)
    field_simp
    ring
  rw [sum_congr rfl (fun J _ => key J), sum_add_distrib, ← mul_sum, hsec, mul_zero, add_zero]

/-- Two distinct roots of the secular sum give orthogonal light vectors: `sum_J k_J(mu1) k_J(mu2) = 0`. So at this order the
light vectors are one orthogonal set fixed by the phases and the heavy weights, whatever the read's strength. -/
theorem kvec_orth (θ h : n → K) (μ₁ μ₂ : K) (h12 : μ₁ ≠ μ₂) (hne₁ : ∀ J, θ J ≠ μ₁) (hne₂ : ∀ J, θ J ≠ μ₂)
    (hs₁ : ∑ J, h J ^ 2 / (θ J - μ₁) = 0) (hs₂ : ∑ J, h J ^ 2 / (θ J - μ₂) = 0) :
    ∑ J, kvec θ h μ₁ J * kvec θ h μ₂ J = 0 := by
  have hd : μ₁ - μ₂ ≠ 0 := sub_ne_zero.mpr h12
  have key : ∀ J, kvec θ h μ₁ J * kvec θ h μ₂ J =
      (h J ^ 2 / (θ J - μ₁) - h J ^ 2 / (θ J - μ₂)) / (μ₁ - μ₂) := by
    intro J
    unfold kvec
    have a1 : θ J - μ₁ ≠ 0 := sub_ne_zero.mpr (hne₁ J)
    have a2 : θ J - μ₂ ≠ 0 := sub_ne_zero.mpr (hne₂ J)
    field_simp
    ring
  rw [sum_congr rfl (fun J _ => key J), ← sum_div, sum_sub_distrib, hs₁, hs₂, sub_self, zero_div]

end Secular

section Tie

variable {K : Type*} [Field K] {n : Type*} [Fintype n] [DecidableEq n]

/-- Two copies with one phase and one heavy weight: their difference is an eigenvector of `Theta`, orthogonal
to `h`, with no overlap on `Theta h`. -/
theorem tie_share_zero (θ h : n → K) (a b : n) (hab : a ≠ b) (hθ : θ a = θ b) (hh : h a = h b) :
    let k : n → K := Pi.single a 1 - Pi.single b 1
    (∑ J, k J * h J = 0) ∧ (∑ J, k J * θ J * h J = 0) ∧ (∀ J, θ J * k J = θ a * k J) := by
  intro k
  have hk : ∀ J, k J = (if J = a then 1 else 0) - (if J = b then 1 else 0) := by
    intro J
    simp only [k, Pi.sub_apply, Pi.single_apply]
  refine ⟨?_, ?_, ?_⟩
  · simp only [hk, sub_mul, ite_mul, one_mul, zero_mul, sum_sub_distrib, sum_ite_eq', mem_univ, if_true, hh,
      sub_self]
  · simp only [hk, sub_mul, ite_mul, one_mul, zero_mul, sum_sub_distrib, sum_ite_eq', mem_univ, if_true, hh, hθ,
      sub_self]
  · intro J
    rw [hk J]
    by_cases ha : J = a
    · subst ha; rfl
    · by_cases hb : J = b
      · subst hb; simp [ha, hθ]
      · simp [ha, hb]

end Tie

section Scale

variable {K : Type*} [Field K] {n : Type*} [Fintype n]

/-- The turn scales the phases: a root of the secular sum scales with them. -/
theorem secular_scale (θ h : n → K) (μ ε : K) :
    ∑ J, h J ^ 2 / (ε * θ J - ε * μ) = (∑ J, h J ^ 2 / (θ J - μ)) / ε := by
  rw [sum_div]
  refine sum_congr rfl (fun J _ => ?_)
  rw [← mul_sub, div_div, mul_comm ε]

/-- The squared norm of `k`, whose inverse sets the light level. -/
noncomputable def knorm (θ h : n → K) (μ : K) : K := ∑ J, h J ^ 2 / (θ J - μ) ^ 2

/-- The light level, `4 / (Gamma_h |k|^2)`, with `Gamma_h` the heavy rate. -/
noncomputable def level (θ h : n → K) (μ Γ : K) : K := 4 / (Γ * knorm θ h μ)

/-- Each light level scales as the turn squared. -/
theorem level_scale (θ h : n → K) (μ Γ ε : K) (hε : ε ≠ 0) :
    level (fun J => ε * θ J) h (ε * μ) Γ = ε ^ 2 * level θ h μ Γ := by
  have hk : knorm (fun J => ε * θ J) h (ε * μ) = knorm θ h μ / ε ^ 2 := by
    unfold knorm
    rw [sum_div]
    refine sum_congr rfl (fun J _ => ?_)
    rw [← mul_sub, mul_pow, div_div, mul_comm (ε ^ 2)]
  unfold level
  rw [hk]
  by_cases h0 : Γ * knorm θ h μ = 0
  · have : Γ * (knorm θ h μ / ε ^ 2) = 0 := by rw [mul_div_assoc', h0, zero_div]
    simp [this, h0]
  · have hε2 : ε ^ 2 ≠ 0 := pow_ne_zero 2 hε
    rw [mul_div_assoc']
    field_simp
    ring

/-- A change of the read changes the heavy rate and so every light level by one factor; the vectors do not enter. -/
theorem level_read_change (θ h : n → K) (μ Γ s : K) :
    level θ h μ (s * Γ) = level θ h μ Γ / s := by
  unfold level
  rw [div_div, mul_comm (Γ * knorm θ h μ) s, mul_assoc]

/-- The ratio of two light levels does not depend on the size of the turn. -/
theorem level_ratio_scale (θ h : n → K) (μ₁ μ₂ Γ ε : K) (hε : ε ≠ 0) :
    level (fun J => ε * θ J) h (ε * μ₁) Γ / level (fun J => ε * θ J) h (ε * μ₂) Γ =
      level θ h μ₁ Γ / level θ h μ₂ Γ := by
  rw [level_scale θ h μ₁ Γ ε hε, level_scale θ h μ₂ Γ ε hε]
  have hε2 : ε ^ 2 ≠ 0 := pow_ne_zero 2 hε
  rw [mul_div_mul_left _ _ hε2]

end Scale

section Var

variable {n : Type*} [Fintype n]

/-- The light levels' sum: `|P_L Theta h|^2 = sum_J h_J^2 (theta_J - m)^2 = sum_J h_J^2 theta_J^2 - m^2`, with
`m = sum_J h_J^2 theta_J`, for a unit heavy vector. -/
theorem var_identity (θ h : n → ℝ) (hn : ∑ J, h J ^ 2 = 1) :
    ∑ J, h J ^ 2 * (θ J - ∑ I, h I ^ 2 * θ I) ^ 2 =
      ∑ J, h J ^ 2 * θ J ^ 2 - (∑ I, h I ^ 2 * θ I) ^ 2 := by
  set m := ∑ I, h I ^ 2 * θ I
  have e : ∀ J, h J ^ 2 * (θ J - m) ^ 2 = h J ^ 2 * θ J ^ 2 - 2 * m * (h J ^ 2 * θ J) + m ^ 2 * h J ^ 2 := by
    intro J; ring
  rw [sum_congr rfl (fun J _ => e J), sum_add_distrib, sum_sub_distrib, ← mul_sum, ← mul_sum, hn]
  ring

end Var

section Ladder

/-- The ladder's polynomial, expanded. -/
theorem ladder_poly (y : ℝ) :
    (y ^ 2 - 1 / 4) * (y ^ 2 - 9 / 4) * (y ^ 2 - 25 / 4) =
      y ^ 6 - 35 / 4 * y ^ 4 + 259 / 16 * y ^ 2 - 225 / 64 := by ring

/-- Its derivative factors through `y` and a quadratic in `s = y^2`. -/
theorem ladder_deriv (y : ℝ) :
    6 * y ^ 5 - 35 * y ^ 3 + 259 / 8 * y = 2 * y * (3 * (y ^ 2) ^ 2 - 35 / 2 * y ^ 2 + 259 / 16) := by ring

/-- The two roots of the quadratic: `s = (35/2 -+ sqrt 112) / 6`. -/
theorem ladder_crit (σ : ℝ) (hσ : σ = 1 ∨ σ = -1) :
    let s := (35 / 2 + σ * Real.sqrt 112) / 6
    3 * s ^ 2 - 35 / 2 * s + 259 / 16 = 0 := by
  intro s
  have h112 : Real.sqrt 112 ^ 2 = 112 := Real.sq_sqrt (by norm_num)
  have hσ2 : σ ^ 2 = 1 := by rcases hσ with h | h <;> simp [h]
  simp only [s]
  nlinarith [h112, hσ2]

/-- The even ladder of six phases has variance `35/12` (in units of the step), so the light levels' sum is
`4 x 35/12 = 35/3` step squared over the heavy rate. -/
theorem ladder_var :
    (∑ J ∈ range 6, ((J : ℝ) - 5 / 2) ^ 2) / 6 = 35 / 12 ∧ (∑ J ∈ range 6, ((J : ℝ) - 5 / 2)) = 0 := by
  constructor <;> (simp only [sum_range_succ, sum_range_zero]; norm_num)

/-- The ladder's light level is even in the root: `y` and `-y` give one level. -/
theorem ladder_pair (y : ℝ) :
    (∑ J ∈ range 6, 1 / (((J : ℝ) - 5 / 2) - (-y)) ^ 2) = ∑ J ∈ range 6, 1 / (((J : ℝ) - 5 / 2) - y) ^ 2 := by
  rw [← sum_range_reflect (fun J : ℕ => 1 / (((J : ℝ) - 5 / 2) - y) ^ 2) 6]
  refine sum_congr rfl (fun J hJ => ?_)
  have hJ' : J ≤ 6 - 1 := by simp at hJ; omega
  rw [Nat.cast_sub hJ']
  push_cast
  congr 1
  ring

end Ladder

section Mixing

variable {E : Type*} [NormedAddCommGroup E] [InnerProductSpace ℂ E]

/-- One Hermitian form for the up words and the down words: a mass state of one level and a mass state of
another level are orthogonal. -/
theorem word_blind_no_mixing (T : E →ₗ[ℂ] E) (hT : T.IsSymmetric) (x y : E) (a b : ℝ)
    (hx : T x = (a : ℂ) • x) (hy : T y = (b : ℂ) • y) (hab : a ≠ b) : ⟪x, y⟫_ℂ = 0 := by
  have h := hT x y
  rw [hx, hy, inner_smul_left, inner_smul_right, Complex.conj_ofReal] at h
  have hd : ((a : ℂ) - b) * ⟪x, y⟫_ℂ = 0 := by rw [sub_mul, h, sub_self]
  rcases mul_eq_zero.mp hd with h1 | h1
  · exact absurd (by exact_mod_cast sub_eq_zero.mp h1) hab
  · exact h1

/-- The mixing matrix between the up mass states `u i` and the down mass states `d j` of one Hermitian form,
with distinct levels, is zero off the diagonal. -/
theorem word_blind_mixing_diagonal {ι : Type*} (T : E →ₗ[ℂ] E) (hT : T.IsSymmetric) (u d : ι → E)
    (lev : ι → ℝ) (hlev : Function.Injective lev) (hu : ∀ i, T (u i) = (lev i : ℂ) • u i)
    (hd : ∀ j, T (d j) = (lev j : ℂ) • d j) (i j : ι) (hij : i ≠ j) : ⟪u i, d j⟫_ℂ = 0 :=
  word_blind_no_mixing T hT (u i) (d j) (lev i) (lev j) (hu i) (hd j) (fun h => hij (hlev h))

end Mixing

end CIRISHolon.LightFamilies
