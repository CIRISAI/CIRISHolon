/-
CIRISHolon.PartnerLoop: the partner's one-loop pole shift at the origin is zero pointwise, at every strength of the read.

PARTNER-READ-1 (`conformance/unify/PARTNER_READ1_STAKE.md`, frozen at c1b25b6a) reads the scalar partner's self-energy at
`(z, p) = (1, 0)` with the word's line on the four-band carrier and LORENTZ2's photino. Its tier's contract
(`engine/kernel/SPEC_PARTNER_LOOP.md`) writes the integrand in LORENTZ2's own frame-frequency rule (the rule its T2
rests on): at `z = 1` a time-ordered pair of lines with total phase `θ` enters as `1/(e^{iθ} - 1)` (both particles,
forward) and `1/(e^{-iθ} - 1)` (both holes), each with its band weight, and the contact of `-(1/2) H_Y^2` enters as the
equal-time term with weight one.

PROVED:

  * `pair_sum`        `1/(e^{iθ} - 1) + 1/(e^{-iθ} - 1) = -1` whenever `e^{iθ} ≠ 1`.
  * `node_cancels`    So a pair with equal weights `w` on its particle and hole terms, plus its contact `w`, is zero.
  * `weight_trace`    On the spin index, with `a·σ` and `m·σ` built from the Pauli matrices,
                      `tr((1 + a·σ)(1 - m·σ)) = 2 (1 - a·m)`.
  * `weights_equal`   The particle pair's weight `tr(½(1 + a·σ) · ½(1 - m·σ))` (the word's upper band block against the
                      photino's upper band under the `ε` contraction) equals the hole pair's
                      `tr(½(1 - a·σ) · ½(1 + m·σ))`. On the four-band carrier the word's band block is
                      `½(1 ± v·σ / sin Φ)` (`a = v / sin Φ`), so this holds at every strength of the read.
  * `partner_loop_zero`  Hence the partner's one-loop pole shift at the origin vanishes pointwise in the photino's
                      momentum, wherever the pair's phase is not a multiple of `2π`: D-ZERO by algebra.
-/
import Mathlib.Analysis.SpecialFunctions.Complex.Circle
import Mathlib.LinearAlgebra.Matrix.Trace
import Mathlib.LinearAlgebra.Matrix.Notation

namespace CIRISHolon.PartnerLoop

open Complex Matrix

/-- **The particle and hole terms of one pair sum to minus one.** -/
theorem pair_sum (θ : ℝ) (h : exp (θ * I) ≠ 1) :
    (exp (θ * I) - 1)⁻¹ + (exp (-(θ * I)) - 1)⁻¹ = -1 := by
  have he : exp (-(θ * I)) = (exp (θ * I))⁻¹ := by rw [Complex.exp_neg]
  have hz : exp (θ * I) ≠ 0 := Complex.exp_ne_zero _
  rw [he]
  generalize exp (θ * I) = x at h hz ⊢
  have h1 : x - 1 ≠ 0 := sub_ne_zero.mpr h
  have h3 : x⁻¹ - 1 = (1 - x) / x := by field_simp
  have h4 : (1 : ℂ) - x ≠ 0 := fun h0 => h1 (by linear_combination -h0)
  rw [h3, inv_div]
  field_simp
  ring

/-- **A pair with equal particle and hole weights, plus its contact, is zero.** -/
theorem node_cancels (θ : ℝ) (h : exp (θ * I) ≠ 1) (w : ℂ) :
    w * (exp (θ * I) - 1)⁻¹ + w * (exp (-(θ * I)) - 1)⁻¹ + w = 0 := by
  have := pair_sum θ h
  linear_combination w * this

/-- `a·σ` with the Pauli matrices. -/
noncomputable def sig (a : Fin 3 → ℝ) : Matrix (Fin 2) (Fin 2) ℂ :=
  !![(a 2 : ℂ), (a 0 : ℂ) - (a 1 : ℂ) * I; (a 0 : ℂ) + (a 1 : ℂ) * I, -(a 2 : ℂ)]

/-- **The spin trace of a band pair.** -/
theorem weight_trace (a m : Fin 3 → ℝ) :
    Matrix.trace ((1 + sig a) * (1 - sig m)) =
      2 * (1 - ((a 0 * m 0 + a 1 * m 1 + a 2 * m 2 : ℝ) : ℂ)) := by
  simp only [sig, Matrix.trace_fin_two, Matrix.mul_apply, Fin.sum_univ_two, Matrix.add_apply, Matrix.sub_apply,
    Matrix.one_apply_eq, Matrix.one_apply_ne (show (0 : Fin 2) ≠ 1 by decide),
    Matrix.one_apply_ne (show (1 : Fin 2) ≠ 0 by decide), Matrix.of_apply, Matrix.cons_val', Matrix.cons_val_zero,
    Matrix.cons_val_one, Matrix.head_cons, Matrix.empty_val', Matrix.cons_val_fin_one, Matrix.head_fin_const]
  push_cast
  ring_nf
  rw [I_sq]
  ring

/-- **The particle pair's weight equals the hole pair's.** -/
theorem weights_equal (a m : Fin 3 → ℝ) :
    Matrix.trace (((1 / 2 : ℂ) • (1 + sig a)) * ((1 / 2 : ℂ) • (1 - sig m))) =
      Matrix.trace (((1 / 2 : ℂ) • (1 - sig a)) * ((1 / 2 : ℂ) • (1 + sig m))) := by
  have hneg : ∀ b : Fin 3 → ℝ, sig (fun i => -b i) = -sig b := by
    intro b; ext i j; fin_cases i <;> fin_cases j <;> simp [sig] <;> ring
  have h1 := weight_trace a m
  have h2 := weight_trace (fun i => -a i) (fun i => -m i)
  rw [hneg, hneg, sub_neg_eq_add, ← sub_eq_add_neg] at h2
  simp only [Matrix.smul_mul, Matrix.mul_smul, Matrix.trace_smul, smul_eq_mul]
  rw [h1, h2]
  push_cast
  ring

/-- **The partner's one-loop pole shift at the origin is zero pointwise** (D-ZERO by algebra): with the pair's two
weights equal (`weights_equal`) and the contact the equal-time term, every pair with phase off `2π ℤ` sums to zero. -/
theorem partner_loop_zero (θ : ℝ) (h : exp (θ * I) ≠ 1) (a m : Fin 3 → ℝ) (c : ℂ) :
    c * Matrix.trace (((1 / 2 : ℂ) • (1 + sig a)) * ((1 / 2 : ℂ) • (1 - sig m))) * (exp (θ * I) - 1)⁻¹ +
      c * Matrix.trace (((1 / 2 : ℂ) • (1 - sig a)) * ((1 / 2 : ℂ) • (1 + sig m))) * (exp (-(θ * I)) - 1)⁻¹ +
      c * Matrix.trace (((1 / 2 : ℂ) • (1 + sig a)) * ((1 / 2 : ℂ) • (1 - sig m))) = 0 := by
  rw [← weights_equal a m]
  have := node_cancels θ h (c * Matrix.trace (((1 / 2 : ℂ) • (1 + sig a)) * ((1 / 2 : ℂ) • (1 - sig m))))
  linear_combination this

end CIRISHolon.PartnerLoop
