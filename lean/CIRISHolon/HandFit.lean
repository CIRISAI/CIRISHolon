/-
CIRISHolon.HandFit: what HAND-3's two lines can see of the zone's integral, and what they cannot.

HAND-3 (`conformance/unify/HAND3_STAKE.md`) reads two numbers off light's response with the read in
the loop: the coefficient `L` of `ln(1 / q)` in a fit over five points `q`, and the slope `R` of the
fit's constant over three read strengths `h, 2h, 4h`. The response is an integral over the zone. This
file says which parts of that integral the two numbers are blind to, so the kernel spends its points
on the parts they see.

  * `fit_blind`              A fit that gives back the coefficients of data its own model makes adds
                             the coefficients of any model-shaped term to its answer and nothing else.
  * `log_blind_to_analytic`  A term `a + b q^2` at the fit's points never moves the logarithm's
                             coefficient; it moves the constant by `a`.
  * `rule_blind`             One fixed rule (the same points and weights at every `q`) applied to an
                             integrand of the form `a(k) + b(k) q^2` gives a term `A + B q^2`: its
                             value and its error are both invisible to the logarithm's coefficient.
  * `slope_blind_to_affine`  The slope `R` does not see a term `a + b h`.
  * `slope_of_log`           If the constant is `c - L ln h + a h`, the slope is `-L ln 2`.
  * `slope_of_square`        What the slope does see: a term `c h^2` moves it by `-6 c h^2`.
  * `pair_sum_bounded`       If a pair's weight falls by a factor `rho < 1` a beat, its sum over
                             beats is bounded by `1 / (1 - rho)` on the whole closed unit disc: the
                             pole at `z = 1` that gives a cone its logarithm is gone.

NOT IN THIS FILE. That the zone's integrand off the cones has the form `a + b q^2` to the order the
fit resolves, and the factor `rho` at each of the 35 nodes: those are the kernel's. The three axes: the list with
its axes turned, at the turned point and the turned field, is the list's integrand (`axis_is_turned_list`
adds that up over any rule the turn maps onto itself), and the turned list is the list started one
frame later. So one axis on the three starts is the three axes on one start. The integrand on the list
started a frame later is a different integrand point by point (500 of 500 points), so each axis is read.
-/
import Mathlib

namespace CIRISHolon.HandFit

open Finset

/-- **A fit sees a model-shaped term as its coefficients and nothing else.** `design` makes data
from coefficients; `fit` is linear and gives back the coefficients of any data `design` makes. -/
theorem fit_blind {P C : Type*} [AddCommGroup P] [AddCommGroup C]
    (design : C → P) (fit : P →+ C) (hfit : ∀ c, fit (design c) = c) (y : P) (c : C) :
    fit (y + design c) = fit y + c := by
  rw [map_add, hfit]

/-- HAND-3's model at the fit's five points: `D0 + D2 q^2 + D2l q^2 ln q + L ln(1 / q)`, the
coefficients in that order. -/
noncomputable def model (q : Fin 5 → ℝ) (c : Fin 4 → ℝ) : Fin 5 → ℝ :=
  fun i => c 0 + c 1 * q i ^ 2 + c 2 * (q i ^ 2 * Real.log (q i)) + c 3 * Real.log (1 / q i)

/-- The term `a + b q^2` at the fit's points is the model with coefficients `(a, b, 0, 0)`. -/
theorem analytic_is_model (q : Fin 5 → ℝ) (a b : ℝ) :
    (fun i => a + b * q i ^ 2) = model q ![a, b, 0, 0] := by
  funext i
  simp [model]

/-- **The logarithm's coefficient is blind to `a + b q^2`.** -/
theorem log_blind_to_analytic (q : Fin 5 → ℝ) (fit : (Fin 5 → ℝ) →+ (Fin 4 → ℝ))
    (hfit : ∀ c, fit (model q c) = c) (y : Fin 5 → ℝ) (a b : ℝ) :
    fit (y + fun i => a + b * q i ^ 2) 3 = fit y 3 := by
  rw [analytic_is_model, fit_blind (model q) fit hfit]
  simp

/-- **The constant moves by `a`.** -/
theorem constant_moves_by (q : Fin 5 → ℝ) (fit : (Fin 5 → ℝ) →+ (Fin 4 → ℝ))
    (hfit : ∀ c, fit (model q c) = c) (y : Fin 5 → ℝ) (a b : ℝ) :
    fit (y + fun i => a + b * q i ^ 2) 0 = fit y 0 + a := by
  rw [analytic_is_model, fit_blind (model q) fit hfit]
  simp

/-- **One fixed rule on an integrand `a(k) + b(k) q^2`.** The same points `s` and weights `w` at every
`q`: the rule's sum is `A + B q^2`, so neither its value nor its error moves the logarithm's
coefficient. -/
theorem rule_blind {K : Type*} (s : Finset K) (w a b : K → ℝ) (q : Fin 5 → ℝ)
    (fit : (Fin 5 → ℝ) →+ (Fin 4 → ℝ)) (hfit : ∀ c, fit (model q c) = c) (y : Fin 5 → ℝ) :
    fit (y + fun i => ∑ k ∈ s, w k * (a k + b k * q i ^ 2)) 3 = fit y 3 := by
  have h : (fun i => ∑ k ∈ s, w k * (a k + b k * q i ^ 2))
      = fun i => (∑ k ∈ s, w k * a k) + (∑ k ∈ s, w k * b k) * q i ^ 2 := by
    funext i
    rw [Finset.sum_mul, ← Finset.sum_add_distrib]
    exact Finset.sum_congr rfl (fun k _ => by ring)
  rw [h]
  exact log_blind_to_analytic q fit hfit y _ _

/-- HAND-3's slope over the strengths `h, 2h, 4h`. -/
def slope (D : ℝ → ℝ) (h : ℝ) : ℝ := 2 * (D (2 * h) - D h) - (D (4 * h) - D (2 * h))

/-- **The slope does not see a term `a + b h`.** -/
theorem slope_blind_to_affine (D : ℝ → ℝ) (a b h : ℝ) :
    slope (fun x => D x + (a + b * x)) h = slope D h := by
  simp only [slope]
  ring

/-- **The slope of a logarithm.** If the constant is `c - L ln h + a h`, the slope is `-L ln 2`. -/
theorem slope_of_log (c L a h : ℝ) (hh : 0 < h) :
    slope (fun x => c - L * Real.log x + a * x) h = -L * Real.log 2 := by
  have h2 : Real.log (2 * h) = Real.log 2 + Real.log h := Real.log_mul (by norm_num) hh.ne'
  have h4 : Real.log (4 * h) = 2 * Real.log 2 + Real.log h := by
    have e : (4 : ℝ) * h = 2 * (2 * h) := by ring
    rw [e, Real.log_mul (by norm_num) (by positivity), h2]
    ring
  simp only [slope]
  rw [h2, h4]
  ring

/-- **What the slope sees.** A term `c h^2` moves it by `-6 c h^2`. -/
theorem slope_of_square (c h : ℝ) : slope (fun x => c * x ^ 2) h = -6 * c * h ^ 2 := by
  simp only [slope]
  ring

/-- **A pair that loses every beat has a bounded sum on the whole closed disc.** -/
theorem pair_sum_bounded (w : ℕ → ℝ) (ρ : ℝ) (h0 : 0 ≤ ρ) (h1 : ρ < 1) (hw : ∀ t, |w t| ≤ ρ ^ t)
    (z : ℂ) (hz : ‖z‖ ≤ 1) (n : ℕ) :
    ‖∑ t ∈ range n, (w t : ℂ) * z ^ t‖ ≤ (1 - ρ)⁻¹ := by
  calc ‖∑ t ∈ range n, (w t : ℂ) * z ^ t‖
      ≤ ∑ t ∈ range n, ‖(w t : ℂ) * z ^ t‖ := norm_sum_le _ _
    _ ≤ ∑ t ∈ range n, ρ ^ t := by
        apply Finset.sum_le_sum
        intro t _
        rw [norm_mul, norm_pow, Complex.norm_real, Real.norm_eq_abs]
        calc |w t| * ‖z‖ ^ t ≤ ρ ^ t * 1 :=
              mul_le_mul (hw t) (pow_le_one₀ (norm_nonneg z) hz) (by positivity) (by positivity)
          _ = ρ ^ t := mul_one _
    _ ≤ ∑' t, ρ ^ t :=
        sum_le_tsum _ (fun t _ => pow_nonneg h0 t) (summable_geometric_of_lt_one h0 h1)
    _ = (1 - ρ)⁻¹ := tsum_geometric_of_lt_one h0 h1

/-- **One axis on the turned list is the turned axis on the list.** `f` is the list's integrand along
one axis and `g` the turned list's along the turned axis. If the turn `σ` maps the rule's points onto
themselves, keeps their weights, and carries `f` to `g`, the two rules give one number. -/
theorem axis_is_turned_list {K : Type*} (s : Finset K) (w f g : K → ℝ) (σ : K ≃ K)
    (hs : ∀ k, σ k ∈ s ↔ k ∈ s) (hw : ∀ k, w (σ k) = w k) (hfg : ∀ k, g (σ k) = f k) :
    ∑ k ∈ s, w k * g k = ∑ k ∈ s, w k * f k := by
  refine (Finset.sum_equiv σ (fun k => (hs k).symm) (fun k _ => ?_)).symm
  rw [hw, hfg]

/-- **The exterior at two points.** The line in `q^2` through the exterior's values `e1` at `q1` and `e5`
at `q5` is a term `a + b q^2` at every point, whatever `e1` and `e5` are, so (with their errors) it never
moves the logarithm's coefficient. -/
theorem exterior_two_points (q : Fin 5 → ℝ) (fit : (Fin 5 → ℝ) →+ (Fin 4 → ℝ))
    (hfit : ∀ c, fit (model q c) = c) (y : Fin 5 → ℝ) (e1 e5 q1 q5 : ℝ) :
    fit (y + fun i => e5 + (e1 - e5) * (q i ^ 2 - q5 ^ 2) / (q1 ^ 2 - q5 ^ 2)) 3 = fit y 3 := by
  have h : (fun i => e5 + (e1 - e5) * (q i ^ 2 - q5 ^ 2) / (q1 ^ 2 - q5 ^ 2))
      = fun i => (e5 - (e1 - e5) * q5 ^ 2 / (q1 ^ 2 - q5 ^ 2)) + ((e1 - e5) / (q1 ^ 2 - q5 ^ 2)) * q i ^ 2 := by
    funext i; ring
  rw [h]; exact log_blind_to_analytic q fit hfit y _ _

end CIRISHolon.HandFit
