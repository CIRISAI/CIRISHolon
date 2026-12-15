/-
CIRISHolon.PartnerTime: the selectron's scalar potential as time links (PARTNER-SPEED-1, item 4, the time component).

LORENTZ2 (`LORENTZ2_STAKE.md`, T1'): the selectron's own equation on the walk is the leapfrog `phi(n+1) + phi(n-1) =
K phi(n)`, `K = (1/2)(T + T^dagger)`, `T = tr_spin` of the word's frame; a static `A_0` enters through the time links
`Phi_V = e^{-i e A_0(x)}`, the mode pencil `L(zeta) = Phi_V zeta + Phi_V^* / zeta - K`, the Krein norm
`chi^dagger L'(theta) chi`, the vacuum over the positive-norm and negative-norm modes.

PROVED:

  * `pencil_zero`        With a uniform potential `V` and `K = 2 cos omega`, the pencil vanishes at `zeta = e^{i(V + omega)}` and
                         at `e^{i(V - omega)}`: the time links move the selectron's phases to `V + omega` and `V - omega`
                         exactly, at every strength `V` (the charge `K[A]` alone could not carry, `TIME_COMPONENT.txt`).
  * `krein_opposite`     The two zeros' Krein slopes `-2 sin(theta - V)` are `-2 sin omega` and `+2 sin omega`: opposite norms.
  * `vacuum_uniform`     So the vacuum `(1/2)(theta_+ - theta_-)` is `omega` whatever `V`: a uniform potential leaves it
                         unmoved at every order (G-W9's charge, exactly), in the normalisation `vacuum_cancels` fixes.
  * `divided_cot`        `(sin a - sin b) / (cos a - cos b) = -cot((a + b)/2)` (where `sin((a - b)/2)` and `sin((a + b)/2)` are not zero): the identity that turns
                         the second-order energy's same-branch denominators into one pair-creation term.
  * `pair_form_uniform`, `pair_form_continuum`  The symmetrised second-order form `cot a - (1/2)(cot((a+b)/2) + cot((a+b')/2))` vanishes at
                         `b = b' = a` (the uniform limit), and its continuum limit `1/a - 1/(a+b)`, averaged with `b <-> a`,
                         is `(a - b)^2 / (2 a b (a + b))`, the charged scalar's pair-creation density response.
-/
import Mathlib.Analysis.SpecialFunctions.Complex.Circle
import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic

namespace CIRISHolon.PartnerTime

open Complex

/-- **The time links move the phases to `V ± omega`.** -/
theorem pencil_zero (V ω : ℝ) (s : ℝ) (hs : s = 1 ∨ s = -1) :
    exp (-(V * I)) * exp ((V + s * ω) * I) + exp (V * I) * (exp ((V + s * ω) * I))⁻¹ - 2 * (Real.cos ω : ℂ) = 0 := by
  have h1 : exp (-(V * I)) * exp ((V + s * ω) * I) = exp ((s * ω) * I) := by
    rw [← Complex.exp_add]; congr 1; ring
  have h2 : exp (V * I) * (exp ((V + s * ω) * I))⁻¹ = exp (-((s * ω) * I)) := by
    rw [← Complex.exp_neg, ← Complex.exp_add]; congr 1; ring
  rw [h1, h2]
  have hc : (Real.cos ω : ℂ) = (exp ((s * ω) * I) + exp (-((s * ω) * I))) / 2 := by
    rcases hs with h | h <;> subst h
    · rw [ofReal_cos, Complex.cos]; push_cast; ring_nf
    · rw [ofReal_cos, Complex.cos]; push_cast; ring_nf
  rw [hc]; ring

/-- **Opposite Krein slopes.** -/
theorem krein_opposite (V ω : ℝ) :
    -2 * Real.sin ((V + ω) - V) = -(2 * Real.sin ω) ∧ -2 * Real.sin ((V - ω) - V) = 2 * Real.sin ω := by
  constructor
  · rw [show (V + ω) - V = ω by ring]; ring
  · rw [show (V - ω) - V = -ω by ring, Real.sin_neg]; ring

/-- **A uniform potential leaves the vacuum unmoved.** -/
theorem vacuum_uniform (V ω : ℝ) : (1 / 2 : ℝ) * ((V + ω) - (V - ω)) = ω := by ring

/-- **The divided difference of sine over cosine.** -/
theorem divided_cot (a b : ℝ) (hs : Real.sin ((a - b) / 2) ≠ 0)
    (hs2 : Real.sin ((a + b) / 2) ≠ 0) :
    (Real.sin a - Real.sin b) / (Real.cos a - Real.cos b) = -(Real.cos ((a + b) / 2) / Real.sin ((a + b) / 2)) := by
  have ha : a = (a + b) / 2 + (a - b) / 2 := by ring
  have hb : b = (a + b) / 2 - (a - b) / 2 := by ring
  have hsin : Real.sin a - Real.sin b = 2 * Real.cos ((a + b) / 2) * Real.sin ((a - b) / 2) := by
    conv_lhs => rw [ha, hb]
    rw [Real.sin_add, Real.sin_sub]; ring
  have hcos : Real.cos a - Real.cos b = -(2 * Real.sin ((a + b) / 2) * Real.sin ((a - b) / 2)) := by
    conv_lhs => rw [ha, hb]
    rw [Real.cos_add, Real.cos_sub]; ring
  rw [hsin, hcos]
  field_simp
  ring

/-- **The pair form vanishes in the uniform limit.** -/
theorem pair_form_uniform (a : ℝ) :
    Real.cos a / Real.sin a - (1 / 2) * (Real.cos ((a + a) / 2) / Real.sin ((a + a) / 2) +
        Real.cos ((a + a) / 2) / Real.sin ((a + a) / 2)) = 0 := by
  rw [show (a + a) / 2 = a by ring]; ring

/-- **Its continuum limit is the charged scalar's pair creation.** With `cot x -> 1/x`, the pair's term
`1/a - 2/(a + b)` averaged with `a <-> b` is `(a - b)^2 / (2 a b (a + b))`. -/
theorem pair_form_continuum (a b : ℝ) (ha : 0 < a) (hb : 0 < b) :
    (1 / 2) * ((1 / a - 2 / (a + b)) + (1 / b - 2 / (a + b))) = (a - b) ^ 2 / (2 * a * b * (a + b)) := by
  have hab : 0 < a + b := by linarith
  field_simp
  ring

end CIRISHolon.PartnerTime
