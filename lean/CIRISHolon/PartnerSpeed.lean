/-
CIRISHolon.PartnerSpeed: the partner loop's cancellation holds at the pole and not in the residue.

`PartnerLoop.partner_loop_zero` cancels a pair of lines with its contact at `z = 1` (the pole's place). A speed is read
from how the self-energy moves away from the pole: the `z`-slope at `z = 1` (the residue) and the momentum slope.
LORENTZ2's rule writes a pair as `w / (z e^{iθ} - 1) + w / (z e^{-iθ} - 1)`; the contact does not depend on `z`.

PROVED:

  * `hasDerivAt_pair_term`  `d/dz (z a - 1)⁻¹ = -a / (z a - 1)^2`.
  * `pair_slope`            At `z = 1`, the pair's slope is `-w (x/(x - 1)^2 + x⁻¹/(x⁻¹ - 1)^2)`, `x = e^{iθ}`, and
                            `x/(x - 1)^2 + x⁻¹/(x⁻¹ - 1)^2 = 1 / (cos θ - 1)`.
  * `slope_positive`        So the slope is `w / (1 - cos θ)`, of one sign for every `θ` off `2π ℤ` and every `w > 0`:
                            the residue term of a pair with its contact does not cancel pointwise. So the identity
                            that zeroes the pole's shift does not reach the speed: the partner lines' share of the
                            electron's `z`-slope is one-signed (the momentum slope is not covered here), and light's
                            price against the electron's with the partners is a read (PARTNER-SPEED-1).
-/
import Mathlib.Analysis.SpecialFunctions.Complex.Circle
import Mathlib.Analysis.Calculus.Deriv.Inv
import Mathlib.Analysis.Calculus.Deriv.Mul

namespace CIRISHolon.PartnerSpeed

open Complex

/-- **The slope of one pair term.** -/
theorem hasDerivAt_pair_term (a z : ℂ) (h : z * a - 1 ≠ 0) :
    HasDerivAt (fun z : ℂ => (z * a - 1)⁻¹) (-a / (z * a - 1) ^ 2) z := by
  have h1 : HasDerivAt (fun z : ℂ => z * a - 1) a z := by
    have h0 : HasDerivAt (fun z : ℂ => id z * a - 1) (1 * a) z :=
      ((hasDerivAt_id z).mul_const a).sub_const 1
    simpa using h0
  have := h1.inv h
  convert this using 1

/-- **The pair's slope at the pole, in closed form.** -/
theorem pair_slope (θ : ℝ) (h : exp (θ * I) ≠ 1) :
    exp (θ * I) / (exp (θ * I) - 1) ^ 2 + exp (-(θ * I)) / (exp (-(θ * I)) - 1) ^ 2 =
      1 / ((Real.cos θ : ℂ) - 1) := by
  have hz : exp (θ * I) ≠ 0 := Complex.exp_ne_zero _
  have hc : (Real.cos θ : ℂ) = (exp (θ * I) + exp (-(θ * I))) / 2 := by
    rw [ofReal_cos, Complex.cos]; ring_nf
  rw [hc, Complex.exp_neg]
  generalize exp (θ * I) = x at h hz ⊢
  have h1 : x - 1 ≠ 0 := sub_ne_zero.mpr h
  have h3 : x⁻¹ - 1 = (1 - x) / x := by field_simp
  have h4 : (1 : ℂ) - x ≠ 0 := fun h0 => h1 (by linear_combination -h0)
  have h5 : (x + x⁻¹) / 2 - 1 = (x - 1) ^ 2 / (2 * x) := by field_simp; ring
  rw [h3, h5]
  field_simp
  ring

/-- **The residue term is one-signed.** For `w > 0` and `θ` off `2π ℤ` the pair's slope with its contact,
`-w (x/(x-1)^2 + x⁻¹/(x⁻¹-1)^2)`, is `w / (1 - cos θ) > 0`. -/
theorem slope_positive (θ : ℝ) (h : exp (θ * I) ≠ 1) (hc : Real.cos θ ≠ 1) (w : ℝ) (hw : 0 < w) :
    -(w : ℂ) * (exp (θ * I) / (exp (θ * I) - 1) ^ 2 + exp (-(θ * I)) / (exp (-(θ * I)) - 1) ^ 2) =
      ((w / (1 - Real.cos θ) : ℝ) : ℂ) ∧ 0 < w / (1 - Real.cos θ) := by
  have hlt : Real.cos θ < 1 := lt_of_le_of_ne (Real.cos_le_one θ) hc
  refine ⟨?_, div_pos hw (by linarith)⟩
  rw [pair_slope θ h]
  have hne : (Real.cos θ : ℂ) - 1 ≠ 0 := by
    intro h0; apply hc; exact_mod_cast (sub_eq_zero.mp h0)
  have hne2 : (1 : ℂ) - (Real.cos θ : ℂ) ≠ 0 := fun h0 => hne (by linear_combination -h0)
  rw [Complex.ofReal_div, Complex.ofReal_sub, Complex.ofReal_one]
  generalize (Real.cos θ : ℂ) = c at hne hne2 ⊢
  field_simp
  ring

end CIRISHolon.PartnerSpeed
