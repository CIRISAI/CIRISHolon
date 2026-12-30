/-
CIRISHolon.Spread — one copy that keeps its spread, and why it takes at least three.

The spread walk keeps one copy of each molecule. At each step the molecule is laid
off its place by its own width `s`, to one side and to the other, and it moves under
the mean of the pushes. This file proves what that mean is for a spring, what a draw
of lay-offs holds of a Gaussian spread, and why the word that the spread adds is no
sum over pairs.

* `spring_sides`, `spring_push` — for a spring the mean of the two sides is the
  spring raised alike at every place, and the mean of the two pushes is the push at
  the walker's own place. The spread walk moves a spring's walker as the classical
  walk does.
* `springs_sides`, `springs_push` — the same for any number of springs that answer
  one another.
* `laid_width`, `counted_width` — laid off, the walker is wider by `s²`. With the
  count's own width that is the counted spring's width, at every frequency and every
  temperature.
* `gauss_step`, `gauss_fourth` — the Gaussian's own rule for its means of powers.
  Its mean of the fourth power is `3 s⁴`.
* `coin_gauss`, `coin_fourth`, `coin_short` — a coin's two lay-offs hold the
  Gaussian's means through the third power. Their mean of the fourth power is `s⁴`,
  which is `2 s⁴` short.
* `two_values` — **at least three values**: no draw of two values, whatever they and
  their weights are, holds the Gaussian's means through the fourth power.
* `three_gauss`, `three_sixth` — three lay-offs, `−√3 s`, `0` and `√3 s` with the
  weights `1/6`, `2/3` and `1/6`, hold them through the fifth power. Their mean of
  the sixth power is `9 s⁶`, and the Gaussian's is `15 s⁶`.
* `coin_law`, `three_law` — so a coin reads the Gaussian's mean of any law through
  its third power about the walker's place, and three values through its fifth.
* `spring_three`, `spring_three_push` — three values keep the spring exact.
* `root_add_lt`, `word_add_lt`, `word_sum_lt` — the zero-point word goes as the root
  of the spring, so the word of summed springs is less than the sum of the words.
* `word_equal`, `word_four` — `n` equal springs hold `√n` words, and four hold two.
* `no_table` — **at least three waters**: no table of pairs holds the word of a
  molecule with two neighbours.
* `wider_lt_free`, `ratio_falls` — at every frequency and temperature the count's
  free energy grows more slowly than the spring.
* `count_add_lt`, `count_sum_lt`, `count_no_table` — so the count's free energy of
  summed springs is less than the sum of the free energies, and no table of pairs
  holds it, warm or cold.
* `free_stiff` — for a stiff turning the count's free energy is the zero-point word
  in `kT`, less `ln 2h`, and a part that dies as `h` grows.
* `ring_three` — **at least three copies**: a ring gives each copy two neighbours
  from three copies on.

No `sorry`, no new axiom, no `native_decide`.
-/
import Mathlib.Analysis.Calculus.MeanValue
import Mathlib.Analysis.SpecialFunctions.Log.Deriv
import Mathlib.Analysis.SpecialFunctions.Trigonometric.Deriv
import Mathlib.Data.ZMod.Basic
import Mathlib.LinearAlgebra.BilinearMap
import Mathlib.MeasureTheory.Integral.IntegralEqImproper
import Mathlib.Probability.Distributions.Gaussian.Real
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.IntervalCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.LinearCombination
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring
import CIRISHolon.Count
import CIRISHolon.Mean

namespace CIRISHolon.Spread

open Real MeasureTheory ProbabilityTheory Finset
open scoped NNReal ENNReal

/-! ### The mean of the two sides -/

/-- A spring's energy at the place `x`: `k x²/2`. -/
noncomputable def spring (k x : ℝ) : ℝ := k * x ^ 2 / 2

/-- The mean of the two sides of the place `x`, laid off by `s`: `f` at `x + s` and at
    `x − s`, half each. -/
noncomputable def sides (f : ℝ → ℝ) (x s : ℝ) : ℝ := (f (x + s) + f (x - s)) / 2

/-- **The mean of a spring's two sides is the spring, raised by `k s²/2` at every
    place.** -/
theorem spring_sides (k x s : ℝ) : sides (spring k) x s = spring k x + k * s ^ 2 / 2 := by
  unfold sides spring
  ring

/-- **The mean of the two pushes on a spring's walker is the push at its own place.**
    The spread walk moves a spring's walker as the classical walk does. -/
theorem spring_push (k x s : ℝ) : sides (fun y => -(k * y)) x s = -(k * x) := by
  unfold sides
  ring

/-- Any number of springs that answer one another, as one form `B`: the mean of the two
    sides is the form at the place and the form at the lay-off, with no term that
    joins the two. -/
theorem springs_sides {V : Type*} [AddCommGroup V] [Module ℝ V] (B : V →ₗ[ℝ] V →ₗ[ℝ] ℝ)
    (x d : V) : (B (x + d) (x + d) + B (x - d) (x - d)) / 2 = B x x + B d d := by
  simp only [map_add, map_sub, LinearMap.add_apply, LinearMap.sub_apply]
  ring

/-- The mean of the two pushes of such springs is the push at the place, whatever the
    lay-off. -/
theorem springs_push {V : Type*} [AddCommGroup V] [Module ℝ V] (K : V →ₗ[ℝ] V) (x d : V) :
    (1 / 2 : ℝ) • (K (x + d) + K (x - d)) = K x := by
  rw [map_add, map_sub, add_add_sub_cancel, ← two_smul ℝ (K x), smul_smul]
  norm_num

/-- **Laid off, the walker is wider by `s²`**: the mean square of its two places is
    its own square and `s²`. -/
theorem laid_width (x s : ℝ) : sides (fun y => y ^ 2) x s = x ^ 2 + s ^ 2 := by
  unfold sides
  ring

/-- **The lay-off that makes a spring exact.** `c` is the squared width of a spring's
    classical walker, `kT` over the spring. Laid off by the count's own width,
    `s² = c · wider h`, it has the counted spring's squared width, `c · h coth h`, at
    every `h = hν/2kT`. -/
theorem counted_width (c h : ℝ) : c + c * Mean.wider h = c * Count.energy h := by
  unfold Mean.wider Count.energy
  ring

/-! ### The Gaussian's means of powers -/

/-- The Gaussian of mean 0 and variance `s²`, Mathlib's `gaussianReal`. At `s = 0` it
    is the whole weight at 0. -/
noncomputable def gauss (s : ℝ) : Measure ℝ := gaussianReal 0 ⟨s ^ 2, sq_nonneg s⟩

/-- A power times the bell `exp (−b y²)` has a finite sum over the whole line. -/
theorem bell_integrable {b : ℝ} (hb : 0 < b) (n : ℕ) :
    Integrable fun y : ℝ => y ^ n * exp (-b * y ^ 2) := by
  have h := integrable_rpow_mul_exp_neg_mul_sq hb (s := (n : ℝ))
    (by have : (0 : ℝ) ≤ n := n.cast_nonneg; linarith)
  simpa only [Real.rpow_natCast] using h

/-- The bell's own rule, by parts: `n + 1` times its sum with `yⁿ` is `2b` times its
    sum with `yⁿ⁺²`. -/
theorem bell_step {b : ℝ} (hb : 0 < b) (n : ℕ) :
    (n + 1) * ∫ y : ℝ, y ^ n * exp (-b * y ^ 2)
      = 2 * b * ∫ y : ℝ, y ^ (n + 2) * exp (-b * y ^ 2) := by
  have hd : ∀ y : ℝ, HasDerivAt (fun y : ℝ => y ^ (n + 1) * exp (-b * y ^ 2))
      ((n + 1) * (y ^ n * exp (-b * y ^ 2)) - 2 * b * (y ^ (n + 2) * exp (-b * y ^ 2))) y := by
    intro y
    have h1 := (hasDerivAt_id y).pow (n + 1)
    have h2 := (((hasDerivAt_id y).pow 2).const_mul (-b)).exp
    refine (h1.mul h2).congr_deriv ?_
    simp only [Pi.add_apply, Pi.mul_apply, Pi.pow_apply, id, Nat.add_sub_cancel, Nat.cast_add, Nat.cast_one, Nat.cast_ofNat, Nat.reduceSub,
      pow_one, mul_one]
    ring
  have i0 := (bell_integrable hb n).const_mul ((n : ℝ) + 1)
  have i2 := (bell_integrable hb (n + 2)).const_mul (2 * b)
  have h0 := integral_eq_zero_of_hasDerivAt_of_integrable hd (i0.sub i2)
    (bell_integrable hb (n + 1))
  rw [integral_sub i0 i2, integral_const_mul, integral_const_mul] at h0
  linarith

/-- The bell's sum with the first power is 0. -/
theorem bell_first {b : ℝ} (hb : 0 < b) : ∫ y : ℝ, y ^ 1 * exp (-b * y ^ 2) = 0 := by
  have hd : ∀ y : ℝ, HasDerivAt (fun y : ℝ => exp (-b * y ^ 2))
      (-(2 * b) * (y ^ 1 * exp (-b * y ^ 2))) y := by
    intro y
    have h2 := (((hasDerivAt_id y).pow 2).const_mul (-b)).exp
    refine h2.congr_deriv ?_
    simp only [Pi.add_apply, Pi.mul_apply, Pi.pow_apply, id, Nat.cast_ofNat, Nat.reduceSub, pow_one, mul_one]
    ring
  have i1 := (bell_integrable hb 1).const_mul (-(2 * b))
  have h0 := integral_eq_zero_of_hasDerivAt_of_integrable hd i1 (integrable_exp_neg_mul_sq hb)
  rw [integral_const_mul] at h0
  rcases mul_eq_zero.1 h0 with h | h
  · linarith
  · exact h

/-- A width that is not 0 has a variance that is not 0. -/
theorem var_ne {s : ℝ} (hs : s ≠ 0) : (⟨s ^ 2, sq_nonneg s⟩ : ℝ≥0) ≠ 0 := fun h =>
  hs (pow_eq_zero_iff two_ne_zero |>.1 (congrArg ((↑) : ℝ≥0 → ℝ) h))

/-- Mathlib's density of the Gaussian of mean 0 and variance `s²` is the bell
    `exp (−y²/2s²)` over `√(2π s²)`. Here it stands as a factor of `z`. -/
theorem density (s y z : ℝ) :
    (gaussianPDFReal 0 ⟨s ^ 2, sq_nonneg s⟩ y).toNNReal • z
      = (√(2 * π * s ^ 2))⁻¹ * (z * exp (-(2 * s ^ 2)⁻¹ * y ^ 2)) := by
  suffices key : ∀ v : ℝ≥0, (v : ℝ) = s ^ 2 → (gaussianPDFReal 0 v y).toNNReal • z
      = (√(2 * π * s ^ 2))⁻¹ * (z * exp (-(2 * s ^ 2)⁻¹ * y ^ 2)) from key _ rfl
  intro v hvs
  rw [NNReal.smul_def, Real.coe_toNNReal _ (gaussianPDFReal_nonneg _ _ _), smul_eq_mul]
  simp only [gaussianPDFReal, hvs, sub_zero]
  have e : -y ^ 2 / (2 * s ^ 2) = -(2 * s ^ 2)⁻¹ * y ^ 2 := by
    ring
  rw [e]
  ring

/-- Mathlib's Gaussian of a width that is not 0 is the whole line weighed by its
    density. -/
theorem gauss_density {s : ℝ} (hs : s ≠ 0) :
    gauss s = volume.withDensity
      fun y => (((gaussianPDFReal 0 ⟨s ^ 2, sq_nonneg s⟩ y).toNNReal : ℝ≥0) : ℝ≥0∞) := by
  unfold gauss
  rw [gaussianReal_of_var_ne_zero _ (var_ne hs)]
  rfl

/-- Under the Gaussian of a width that is not 0 a mean is the bell's sum, over
    `√(2π s²)`. -/
theorem gauss_bell {s : ℝ} (hs : s ≠ 0) (f : ℝ → ℝ) :
    ∫ y, f y ∂(gauss s)
      = (√(2 * π * s ^ 2))⁻¹ * ∫ y, f y * exp (-(2 * s ^ 2)⁻¹ * y ^ 2) := by
  rw [gauss_density hs, ← integral_const_mul]
  refine (integral_withDensity_eq_integral_smul
    (measurable_gaussianPDFReal 0 (⟨s ^ 2, sq_nonneg s⟩ : ℝ≥0)).real_toNNReal f).trans ?_
  exact integral_congr_ae (ae_of_all _ fun y => density s y (f y))

/-- The Gaussian of width 0 is the whole weight at 0. -/
theorem gauss_zero : gauss 0 = Measure.dirac 0 := by
  unfold gauss
  have e : (⟨(0 : ℝ) ^ 2, sq_nonneg 0⟩ : ℝ≥0) = 0 := by
    ext
    simp
  exact (congrArg (gaussianReal 0) e).trans (gaussianReal_zero_var 0)

/-- Every power has a finite mean under the Gaussian. -/
theorem gauss_integrable (s : ℝ) (n : ℕ) : Integrable (fun y : ℝ => y ^ n) (gauss s) := by
  rcases eq_or_ne s 0 with rfl | hs
  · rw [gauss_zero]
    exact (integrable_const _).congr (ae_eq_dirac (a := (0 : ℝ)) fun y : ℝ => y ^ n).symm
  · have hb : 0 < (2 * s ^ 2)⁻¹ := by positivity
    rw [gauss_density hs]
    refine (integrable_withDensity_iff_integrable_smul
      (measurable_gaussianPDFReal 0 (⟨s ^ 2, sq_nonneg s⟩ : ℝ≥0)).real_toNNReal).2 ?_
    exact ((bell_integrable hb n).const_mul (√(2 * π * s ^ 2))⁻¹).congr
      (ae_of_all _ fun y => (density s y (y ^ n)).symm)

/-- **The Gaussian's own rule.** Its mean of `yⁿ⁺²` is `(n + 1) s²` times its mean of
    `yⁿ`, at every width. -/
theorem gauss_step (s : ℝ) (n : ℕ) :
    ∫ y, y ^ (n + 2) ∂(gauss s) = (n + 1) * s ^ 2 * ∫ y, y ^ n ∂(gauss s) := by
  rcases eq_or_ne s 0 with rfl | hs
  · rw [gauss_zero, integral_dirac, integral_dirac]
    simp
  · have hb : 0 < (2 * s ^ 2)⁻¹ := by positivity
    have h := bell_step hb n
    have hs2 : s ^ 2 ≠ 0 := pow_ne_zero 2 hs
    have h' : ∫ y, y ^ (n + 2) * exp (-(2 * s ^ 2)⁻¹ * y ^ 2)
        = (n + 1) * s ^ 2 * ∫ y, y ^ n * exp (-(2 * s ^ 2)⁻¹ * y ^ 2) := by
      field_simp at h ⊢
      linarith
    rw [gauss_bell hs, gauss_bell hs, h']
    ring

/-- The Gaussian's whole weight is 1. -/
theorem gauss_zeroth (s : ℝ) : ∫ y, y ^ 0 ∂(gauss s) = 1 := by
  have key : ∀ v : ℝ≥0, ∫ y, y ^ 0 ∂(gaussianReal 0 v) = 1 := fun v => by simp
  exact key _

/-- The Gaussian's mean of `y` is 0. -/
theorem gauss_first (s : ℝ) : ∫ y, y ^ 1 ∂(gauss s) = 0 := by
  rcases eq_or_ne s 0 with rfl | hs
  · rw [gauss_zero, integral_dirac]
    simp
  · have hb : 0 < (2 * s ^ 2)⁻¹ := by positivity
    rw [gauss_bell hs, bell_first hb, mul_zero]

/-- The Gaussian's mean of `y²` is `s²`. -/
theorem gauss_second (s : ℝ) : ∫ y, y ^ 2 ∂(gauss s) = s ^ 2 := by
  rw [gauss_step s 0, gauss_zeroth]
  simp

/-- The Gaussian's mean of `y³` is 0. -/
theorem gauss_third (s : ℝ) : ∫ y, y ^ 3 ∂(gauss s) = 0 := by
  rw [gauss_step s 1, gauss_first]
  simp

/-- **The Gaussian's mean of `y⁴` is `3 s⁴`.** -/
theorem gauss_fourth (s : ℝ) : ∫ y, y ^ 4 ∂(gauss s) = 3 * s ^ 4 := by
  rw [gauss_step s 2, gauss_second]
  push_cast
  ring

/-- The Gaussian's mean of `y⁵` is 0. -/
theorem gauss_fifth (s : ℝ) : ∫ y, y ^ 5 ∂(gauss s) = 0 := by
  rw [gauss_step s 3, gauss_third]
  simp

/-- The Gaussian's mean of `y⁶` is `15 s⁶`. -/
theorem gauss_sixth (s : ℝ) : ∫ y, y ^ 6 ∂(gauss s) = 15 * s ^ 6 := by
  rw [gauss_step s 4, gauss_fourth]
  push_cast
  ring

/-! ### A draw of lay-offs: at least three values -/

/-- The mean of `f` over three lay-offs from the place `x`: `−√3 s`, `0` and `√3 s`,
    with the weights `1/6`, `2/3` and `1/6`. -/
noncomputable def three (f : ℝ → ℝ) (x s : ℝ) : ℝ :=
  1 / 6 * f (x - √3 * s) + 2 / 3 * f x + 1 / 6 * f (x + √3 * s)

/-- The square of `√3` is 3. -/
theorem root_three : (√3 : ℝ) ^ 2 = 3 := Real.sq_sqrt (by norm_num)

/-- **A coin's two lay-offs hold the Gaussian's means through the third power.** -/
theorem coin_gauss (s : ℝ) {n : ℕ} (hn : n ≤ 3) :
    sides (fun y => y ^ n) 0 s = ∫ y, y ^ n ∂(gauss s) := by
  unfold sides
  interval_cases n
  · rw [gauss_zeroth]
    norm_num
  · rw [gauss_first]
    ring
  · rw [gauss_second]
    ring
  · rw [gauss_third]
    ring

/-- **The coin's mean of the fourth power is `s⁴`.** -/
theorem coin_fourth (s : ℝ) : sides (fun y => y ^ 4) 0 s = s ^ 4 := by
  unfold sides
  ring

/-- The coin is `2 s⁴` short of the Gaussian's mean of the fourth power. -/
theorem coin_short (s : ℝ) :
    ∫ y, y ^ 4 ∂(gauss s) - sides (fun y => y ^ 4) 0 s = 2 * s ^ 4 := by
  rw [gauss_fourth, coin_fourth]
  ring

/-- A draw of two values `a` and `b` with the weights `p` and `q`. Where the weights
    sum to 1, the means of `y` and of `y³` are 0 and the mean of `y²` is `s²`, the
    mean of `y⁴` is `s⁴`. -/
theorem two_fourth {a b p q s : ℝ} (h0 : p + q = 1) (h1 : p * a + q * b = 0)
    (h2 : p * a ^ 2 + q * b ^ 2 = s ^ 2) (h3 : p * a ^ 3 + q * b ^ 3 = 0) :
    p * a ^ 4 + q * b ^ 4 = s ^ 4 := by
  linear_combination (-(p * a ^ 4 + q * b ^ 4)) * h0 + (q * a + p * b) * h3
    - (q * a * b ^ 2 + p * b * a ^ 2) * h1 + (p * a ^ 2 + q * b ^ 2 + s ^ 2) * h2

/-- **At least three values.** No draw of two values holds the Gaussian's means
    through the fourth power, whatever the two values and their weights are. -/
theorem two_values {a b p q s : ℝ} (hs : s ≠ 0) (h0 : p + q = 1)
    (h1 : p * a ^ 1 + q * b ^ 1 = ∫ y, y ^ 1 ∂(gauss s))
    (h2 : p * a ^ 2 + q * b ^ 2 = ∫ y, y ^ 2 ∂(gauss s))
    (h3 : p * a ^ 3 + q * b ^ 3 = ∫ y, y ^ 3 ∂(gauss s)) :
    p * a ^ 4 + q * b ^ 4 ≠ ∫ y, y ^ 4 ∂(gauss s) := by
  rw [gauss_first, pow_one, pow_one] at h1
  rw [gauss_second] at h2
  rw [gauss_third] at h3
  rw [gauss_fourth, two_fourth h0 h1 h2 h3]
  have h4 : 0 < s ^ 4 := by positivity
  linarith

/-- **Three lay-offs hold the Gaussian's means through the fifth power.** -/
theorem three_gauss (s : ℝ) {n : ℕ} (hn : n ≤ 5) :
    three (fun y => y ^ n) 0 s = ∫ y, y ^ n ∂(gauss s) := by
  have h4 : (√3 : ℝ) ^ 4 = 9 := by
    rw [show (4 : ℕ) = 2 * 2 from rfl, pow_mul, root_three]
    norm_num
  unfold three
  interval_cases n
  · rw [gauss_zeroth]
    norm_num
  · rw [gauss_first]
    ring
  · rw [gauss_second]
    linear_combination (1 / 3 * s ^ 2) * root_three
  · rw [gauss_third]
    ring
  · rw [gauss_fourth]
    linear_combination (1 / 3 * s ^ 4) * h4
  · rw [gauss_fifth]
    ring

/-- The three lay-offs' mean of the sixth power is `9 s⁶`. The Gaussian's is `15 s⁶`
    (`gauss_sixth`). -/
theorem three_sixth (s : ℝ) : three (fun y => y ^ 6) 0 s = 9 * s ^ 6 := by
  have h6 : (√3 : ℝ) ^ 6 = 27 := by
    rw [show (6 : ℕ) = 2 * 3 from rfl, pow_mul, root_three]
    norm_num
  unfold three
  linear_combination (1 / 3 * s ^ 6) * h6

/-- A law about the walker's place as a sum of powers of the lay-off, `c n` the
    strength of the `n`-th. **Through the third power a coin reads the Gaussian's mean
    of the law.** -/
theorem coin_law (c : ℕ → ℝ) (s : ℝ) :
    sides (fun y => ∑ n ∈ range 4, c n * y ^ n) 0 s
      = ∫ y, ∑ n ∈ range 4, c n * y ^ n ∂(gauss s) := by
  have lin : sides (fun y => ∑ n ∈ range 4, c n * y ^ n) 0 s
      = ∑ n ∈ range 4, c n * sides (fun y => y ^ n) 0 s := by
    unfold sides
    rw [← sum_add_distrib, sum_div]
    exact sum_congr rfl fun n _ => by ring
  rw [integral_finsetSum _ fun n _ => (gauss_integrable s n).const_mul (c n), lin]
  refine sum_congr rfl fun n hn => ?_
  rw [integral_const_mul, coin_gauss s (by have := mem_range.1 hn; omega)]

/-- **Through the fifth power three values read the Gaussian's mean of the law.** -/
theorem three_law (c : ℕ → ℝ) (s : ℝ) :
    three (fun y => ∑ n ∈ range 6, c n * y ^ n) 0 s
      = ∫ y, ∑ n ∈ range 6, c n * y ^ n ∂(gauss s) := by
  have lin : three (fun y => ∑ n ∈ range 6, c n * y ^ n) 0 s
      = ∑ n ∈ range 6, c n * three (fun y => y ^ n) 0 s := by
    unfold three
    rw [mul_sum, mul_sum, mul_sum, ← sum_add_distrib, ← sum_add_distrib]
    exact sum_congr rfl fun n _ => by ring
  rw [integral_finsetSum _ fun n _ => (gauss_integrable s n).const_mul (c n), lin]
  refine sum_congr rfl fun n hn => ?_
  rw [integral_const_mul, three_gauss s (by have := mem_range.1 hn; omega)]

/-- Three values raise a spring as its two sides do: by `k s²/2` at every place. -/
theorem spring_three (k x s : ℝ) : three (spring k) x s = spring k x + k * s ^ 2 / 2 := by
  unfold three spring
  linear_combination (k * s ^ 2 / 6) * root_three

/-- The mean of the three pushes on a spring's walker is the push at its own place.
    Three values keep the spring exact. -/
theorem spring_three_push (k x s : ℝ) : three (fun y => -(k * y)) x s = -(k * x) := by
  unfold three
  ring

/-! ### At least three waters: the word is no sum over pairs -/

/-- The root of a sum is at most the sum of the roots. -/
theorem root_add_le {a b : ℝ} (ha : 0 ≤ a) (hb : 0 ≤ b) : √(a + b) ≤ √a + √b := by
  rw [Real.sqrt_le_iff]
  refine ⟨add_nonneg (Real.sqrt_nonneg a) (Real.sqrt_nonneg b), ?_⟩
  nlinarith [Real.sq_sqrt ha, Real.sq_sqrt hb, mul_nonneg (Real.sqrt_nonneg a) (Real.sqrt_nonneg b)]

/-- **The root of a sum is less than the sum of the roots**, where both are over 0. -/
theorem root_add_lt {a b : ℝ} (ha : 0 < a) (hb : 0 < b) : √(a + b) < √a + √b := by
  have hsa := Real.sqrt_pos.2 ha
  have hsb := Real.sqrt_pos.2 hb
  rw [Real.sqrt_lt' (add_pos hsa hsb)]
  nlinarith [Real.sq_sqrt ha.le, Real.sq_sqrt hb.le, mul_pos hsa hsb]

/-- The same for any number of terms, none under 0. -/
theorem root_sum_le {ι : Type*} (s : Finset ι) (k : ι → ℝ) (hk : ∀ j ∈ s, 0 ≤ k j) :
    √(∑ j ∈ s, k j) ≤ ∑ j ∈ s, √(k j) := by
  classical
  induction s using Finset.induction_on with
  | empty => simp
  | @insert i t hi ih =>
    rw [Finset.sum_insert hi, Finset.sum_insert hi]
    have h1 := ih fun j hj => hk j (Finset.mem_insert_of_mem hj)
    have h2 := root_add_le (hk i (Finset.mem_insert_self i t))
      (Finset.sum_nonneg fun j hj => hk j (Finset.mem_insert_of_mem hj))
    linarith

/-- The zero-point word of a spring `k` on a mass `m`, in units of `ħ`: half of the
    spring's frequency, `√(k/m)/2`. -/
noncomputable def word (m k : ℝ) : ℝ := √(k / m) / 2

/-- **The word of two summed springs is less than the sum of their words.** -/
theorem word_add_lt {m a b : ℝ} (hm : 0 < m) (ha : 0 < a) (hb : 0 < b) :
    word m (a + b) < word m a + word m b := by
  unfold word
  rw [add_div]
  linarith [root_add_lt (div_pos ha hm) (div_pos hb hm)]

/-- **`n` equal springs: the word of their sum is `√n` words**, and not `n`. -/
theorem word_equal (m k : ℝ) (n : ℕ) : word m (n * k) = √n * word m k := by
  unfold word
  rw [mul_div_assoc, Real.sqrt_mul (Nat.cast_nonneg n)]
  ring

/-- Four equal neighbours give twice one neighbour's word, and not four times. -/
theorem word_four (m k : ℝ) : word m (4 * k) = 2 * word m k := by
  have h := word_equal m k 4
  have h4 : √((4 : ℕ) : ℝ) = 2 := by
    rw [show ((4 : ℕ) : ℝ) = 2 ^ 2 by norm_num]
    exact Real.sqrt_sq (by norm_num)
  rw [h4] at h
  exact_mod_cast h

/-- **A molecule with two neighbours or more, each giving a spring over 0: the word of
    its summed springs is less than the sum of its pairs' words.** -/
theorem word_sum_lt {ι : Type*} (s : Finset ι) (k : ι → ℝ) {m : ℝ} (hm : 0 < m)
    (hk : ∀ j ∈ s, 0 < k j) (h2 : 1 < s.card) :
    word m (∑ j ∈ s, k j) < ∑ j ∈ s, word m (k j) := by
  classical
  obtain ⟨i, hi⟩ : s.Nonempty := Finset.card_pos.1 (by omega)
  have ht : (s.erase i).Nonempty := by
    rw [← Finset.card_pos, Finset.card_erase_of_mem hi]
    omega
  have hpos : 0 < ∑ j ∈ s.erase i, k j / m :=
    Finset.sum_pos (fun j hj => div_pos (hk j (Finset.mem_of_mem_erase hj)) hm) ht
  have h1 := root_add_lt (div_pos (hk i hi) hm) hpos
  have h3 : √(∑ j ∈ s.erase i, k j / m) ≤ ∑ j ∈ s.erase i, √(k j / m) :=
    root_sum_le (s.erase i) (fun j => k j / m)
      fun j hj => (div_pos (hk j (Finset.mem_of_mem_erase hj)) hm).le
  have e1 : (∑ j ∈ s.erase i, k j) / m = ∑ j ∈ s.erase i, k j / m := Finset.sum_div _ _ _
  have e2 : ∑ j ∈ s.erase i, √(k j / m) / 2 = (∑ j ∈ s.erase i, √(k j / m)) / 2 :=
    (Finset.sum_div _ _ _).symm
  unfold word
  rw [← Finset.add_sum_erase s k hi, ← Finset.add_sum_erase s (fun j => √(k j / m) / 2) hi,
    add_div, e1, e2]
  linarith

/-- **At least three waters: no table of pairs holds the word.** Where two neighbours
    each give a spring over 0, no table of one number a neighbour sums to the word of
    every set of neighbours. The word is read on three waters or more. -/
theorem no_table {ι : Type*} (k : ι → ℝ) {m : ℝ} (hm : 0 < m) {i j : ι} (hij : i ≠ j)
    (hi : 0 < k i) (hj : 0 < k j) :
    ¬ ∃ w : ι → ℝ, ∀ s : Finset ι, word m (∑ n ∈ s, k n) = ∑ n ∈ s, w n := by
  classical
  rintro ⟨w, hw⟩
  have h1 := hw {i}
  have h2 := hw {j}
  have h3 := hw {i, j}
  rw [Finset.sum_singleton, Finset.sum_singleton] at h1 h2
  rw [Finset.sum_pair hij, Finset.sum_pair hij] at h3
  linarith [word_add_lt hm hi hj]

/-! ### At every temperature: the count's free energy is no straight line in a spring -/

/-- What starts at 0 and climbs after it lies over 0 after it. `Mean.grows` has it
    with "never falls". -/
theorem climbs {u u' : ℝ → ℝ} (h : ∀ t, HasDerivAt u (u' t) t) (h0 : u 0 = 0)
    (hu : ∀ t, 0 < t → 0 < u' t) : ∀ t, 0 < t → 0 < u t := by
  have hm : StrictMonoOn u (Set.Ici 0) := by
    apply strictMonoOn_of_deriv_pos (convex_Ici 0)
    · exact fun x _ => (h x).continuousAt.continuousWithinAt
    · intro x hx
      rw [interior_Ici] at hx
      rw [(h x).deriv]
      exact hu x hx
  intro t ht
  have := hm (Set.mem_Ici.2 le_rfl) (Set.mem_Ici.2 ht.le) ht
  rwa [h0] at this

/-- `sinh h` lies under `h cosh h`. `Count.sinh_le_mul_cosh` has it with "never
    passes". -/
theorem sinh_lt_mul_cosh {h : ℝ} (hh : 0 < h) : sinh h < h * cosh h := by
  have hd : ∀ u : ℝ, HasDerivAt (fun u : ℝ => u * cosh u - sinh u) (u * sinh u) u := by
    intro u
    have := ((hasDerivAt_id u).mul (Real.hasDerivAt_cosh u)).sub (Real.hasDerivAt_sinh u)
    refine this.congr_deriv ?_
    simp only [id]
    ring
  have := climbs hd (by simp) (fun t ht => mul_pos ht (sinh_pos_iff.2 ht)) h hh
  linarith

/-- A step of `bend_first`: its slope lies over 0. -/
theorem bend_second {h : ℝ} (hh : 0 < h) :
    0 < h * (cosh h ^ 2 + sinh h ^ 2) + 2 * h - 3 * (sinh h * cosh h) := by
  have hd : ∀ u : ℝ, HasDerivAt
      (fun u : ℝ => u * (cosh u ^ 2 + sinh u ^ 2) + 2 * u - 3 * (sinh u * cosh u))
      (4 * sinh u * (u * cosh u - sinh u)) u := by
    intro u
    have c2 := (Real.hasDerivAt_cosh u).pow 2
    have s2 := (Real.hasDerivAt_sinh u).pow 2
    have a := (hasDerivAt_id u).mul (c2.add s2)
    have b := (hasDerivAt_id u).const_mul (2 : ℝ)
    have c := ((Real.hasDerivAt_sinh u).mul (Real.hasDerivAt_cosh u)).const_mul (3 : ℝ)
    refine ((a.add b).sub c).congr_deriv ?_
    simp only [Pi.add_apply, Pi.mul_apply, Pi.pow_apply, id, Nat.cast_ofNat, Nat.reduceSub, pow_one, mul_one]
    linear_combination (-2) * Real.cosh_sq u
  exact climbs hd (by simp) (fun t ht =>
    mul_pos (mul_pos (by norm_num) (sinh_pos_iff.2 ht)) (sub_pos.2 (sinh_lt_mul_cosh ht))) h hh

/-- `2 sinh² h` lies under `h sinh h cosh h + h²`. -/
theorem bend_first {h : ℝ} (hh : 0 < h) :
    0 < h * (sinh h * cosh h) + h ^ 2 - 2 * sinh h ^ 2 := by
  have hd : ∀ u : ℝ, HasDerivAt
      (fun u : ℝ => u * (sinh u * cosh u) + u ^ 2 - 2 * sinh u ^ 2)
      (u * (cosh u ^ 2 + sinh u ^ 2) + 2 * u - 3 * (sinh u * cosh u)) u := by
    intro u
    have a := (hasDerivAt_id u).mul ((Real.hasDerivAt_sinh u).mul (Real.hasDerivAt_cosh u))
    have b := (hasDerivAt_id u).pow 2
    have c := ((Real.hasDerivAt_sinh u).pow 2).const_mul (2 : ℝ)
    refine ((a.add b).sub c).congr_deriv ?_
    simp only [Pi.add_apply, Pi.mul_apply, Pi.pow_apply, id, Nat.cast_ofNat, Nat.reduceSub, pow_one, mul_one]
    ring
  exact climbs hd (by simp) (fun t ht => bend_second ht) h hh

/-- `h cosh h` never passes `(1 + h²/3) sinh h`. -/
theorem mul_cosh_le {h : ℝ} (hh : 0 ≤ h) : h * cosh h ≤ (1 + h ^ 2 / 3) * sinh h := by
  have hd : ∀ u : ℝ, HasDerivAt (fun u : ℝ => (1 + u ^ 2 / 3) * sinh u - u * cosh u)
      (u / 3 * (u * cosh u - sinh u)) u := by
    intro u
    have a := (((hasDerivAt_id u).pow 2).div_const (3 : ℝ)).const_add (1 : ℝ)
    have b := a.mul (Real.hasDerivAt_sinh u)
    have c := (hasDerivAt_id u).mul (Real.hasDerivAt_cosh u)
    refine (b.sub c).congr_deriv ?_
    simp only [Pi.add_apply, Pi.mul_apply, Pi.pow_apply, id, Nat.cast_ofNat, Nat.reduceSub, pow_one, mul_one]
    ring
  have := Mean.grows hd (by simp) (fun u hu => by
    rcases hu.eq_or_lt with rfl | hu'
    · simp
    · exact mul_nonneg (by positivity) (sub_nonneg.2 (Count.sinh_le_mul_cosh hu'))) h hh
  linarith

/-- What the count adds to a spring's width never passes its first order, `h²/3`. -/
theorem wider_le {h : ℝ} (hh : 0 < h) : Mean.wider h ≤ h ^ 2 / 3 := by
  have hs : 0 < sinh h := sinh_pos_iff.2 hh
  unfold Mean.wider
  rw [← mul_div_assoc, sub_le_iff_le_add, div_le_iff₀ hs]
  linarith [mul_cosh_le hh.le]

/-- Twice the count's free energy, less what the count adds to the width, grows with
    `h`. -/
theorem bend_grows : StrictMonoOn (fun h => 2 * Count.free h - Mean.wider h) (Set.Ioi 0) := by
  have hd : ∀ h : ℝ, 0 < h → HasDerivAt (fun h => 2 * Count.free h - Mean.wider h)
      (2 * ((Count.energy h - 1) / h) - (cosh h / sinh h - h / sinh h ^ 2)) h :=
    fun h hh => ((Count.free_slope hh).const_mul 2).sub (Mean.wider_slope hh)
  apply strictMonoOn_of_deriv_pos (convex_Ioi 0)
  · exact fun h hh => (hd h hh).continuousAt.continuousWithinAt
  · intro h hh
    rw [interior_Ioi] at hh
    rw [(hd h hh).deriv]
    have hh' : 0 < h := hh
    have hs : 0 < sinh h := sinh_pos_iff.2 hh'
    have e : 2 * ((Count.energy h - 1) / h) - (cosh h / sinh h - h / sinh h ^ 2)
        = (h * (sinh h * cosh h) + h ^ 2 - 2 * sinh h ^ 2) / (h * sinh h ^ 2) := by
      unfold Count.energy
      field_simp
      ring
    rw [e]
    exact div_pos (bend_first hh') (by positivity)

/-- **What the count adds to a spring's width lies under twice the count's free
    energy**, at every `h`. The free energy's slope is that width over `h`
    (`Count.free_slope`), so the free energy grows more slowly than `h²`. -/
theorem wider_lt_free {h : ℝ} (hh : 0 < h) : Mean.wider h < 2 * Count.free h := by
  have h2 : 0 < h / 2 := by positivity
  have step : 2 * Count.free (h / 2) - Mean.wider (h / 2) < 2 * Count.free h - Mean.wider h :=
    bend_grows (Set.mem_Ioi.2 h2) (Set.mem_Ioi.2 hh) (by linarith)
  have base : 0 ≤ 2 * Count.free (h / 2) - Mean.wider (h / 2) := by
    by_contra hneg
    push_neg at hneg
    have t0 : 0 < min (h / 4) (min (-(2 * Count.free (h / 2) - Mean.wider (h / 2))) 1) :=
      lt_min (by positivity) (lt_min (by linarith) one_pos)
    have t1 := min_le_left (h / 4) (min (-(2 * Count.free (h / 2) - Mean.wider (h / 2))) 1)
    have t2 := (min_le_right (h / 4)
      (min (-(2 * Count.free (h / 2) - Mean.wider (h / 2))) 1)).trans (min_le_left _ _)
    have t3 := (min_le_right (h / 4)
      (min (-(2 * Count.free (h / 2) - Mean.wider (h / 2))) 1)).trans (min_le_right _ _)
    generalize min (h / 4) (min (-(2 * Count.free (h / 2) - Mean.wider (h / 2))) 1) = t
      at t0 t1 t2 t3
    have m : 2 * Count.free t - Mean.wider t < 2 * Count.free (h / 2) - Mean.wider (h / 2) :=
      bend_grows (Set.mem_Ioi.2 t0) (Set.mem_Ioi.2 h2) (by linarith)
    have w := wider_le t0
    have f := Count.free_pos t0
    have q : t ^ 2 ≤ t := by nlinarith
    linarith
  linarith

/-- **The count's free energy over the spring falls as the spring grows.** `h` is
    `hν/2kT`. `ν²` goes as the spring, so `h²` does. -/
theorem ratio_falls {a b : ℝ} (ha : 0 < a) (hab : a < b) :
    Count.free b / b ^ 2 < Count.free a / a ^ 2 := by
  have hd : ∀ h : ℝ, 0 < h → HasDerivAt (fun h => Count.free h / h ^ 2)
      (((Count.energy h - 1) / h * h ^ 2 - Count.free h * (2 * h)) / (h ^ 2) ^ 2) h := by
    intro h hh
    have := (Count.free_slope hh).div ((hasDerivAt_id h).pow 2) (pow_ne_zero 2 hh.ne')
    refine this.congr_deriv ?_
    simp only [Pi.add_apply, Pi.mul_apply, Pi.pow_apply, id, Nat.cast_ofNat, Nat.reduceSub, pow_one, mul_one]
  have hm : StrictAntiOn (fun h => Count.free h / h ^ 2) (Set.Ioi 0) := by
    apply strictAntiOn_of_deriv_neg (convex_Ioi 0)
    · exact fun h hh => (hd h hh).continuousAt.continuousWithinAt
    · intro h hh
      rw [interior_Ioi] at hh
      rw [(hd h hh).deriv]
      have hh' : 0 < h := hh
      have hw := wider_lt_free hh'
      have e : (Count.energy h - 1) / h * h ^ 2 = (Count.energy h - 1) * h := by
        field_simp
      have ew : Mean.wider h = Count.energy h - 1 := rfl
      rw [e]
      apply div_neg_of_neg_of_pos
      · nlinarith
      · positivity
  exact hm (Set.mem_Ioi.2 ha) (Set.mem_Ioi.2 (ha.trans hab)) hab

/-- **At every frequency and temperature the count's free energy of two summed
    springs is less than the sum of the two free energies.** Summed springs sum their
    `h²`. -/
theorem count_add_lt {x y : ℝ} (hx : 0 < x) (hy : 0 < y) :
    Count.free (√(x ^ 2 + y ^ 2)) < Count.free x + Count.free y := by
  have hz2 : 0 < x ^ 2 + y ^ 2 := by positivity
  have e : √(x ^ 2 + y ^ 2) ^ 2 = x ^ 2 + y ^ 2 := Real.sq_sqrt hz2.le
  have hxz : x < √(x ^ 2 + y ^ 2) := by
    rw [Real.lt_sqrt hx.le]
    nlinarith
  have hyz : y < √(x ^ 2 + y ^ 2) := by
    rw [Real.lt_sqrt hy.le]
    nlinarith
  have gx := ratio_falls hx hxz
  have gy := ratio_falls hy hyz
  rw [e, lt_div_iff₀ (by positivity)] at gx gy
  have hg : Count.free (√(x ^ 2 + y ^ 2)) / (x ^ 2 + y ^ 2) * (x ^ 2 + y ^ 2)
      = Count.free (√(x ^ 2 + y ^ 2)) := by
    field_simp
  linarith

/-- The count's free energy of two summed springs never passes the sum of the two, a
    spring of 0 let in. -/
theorem count_add_le {x y : ℝ} (hx : 0 ≤ x) (hy : 0 ≤ y) :
    Count.free (√(x ^ 2 + y ^ 2)) ≤ Count.free x + Count.free y := by
  have f0 : Count.free 0 = 0 := by simp [Count.free]
  rcases hx.eq_or_lt with rfl | hx'
  · rw [f0, zero_pow two_ne_zero, zero_add, Real.sqrt_sq hy, zero_add]
  · rcases hy.eq_or_lt with rfl | hy'
    · rw [f0, zero_pow two_ne_zero, add_zero, Real.sqrt_sq hx, add_zero]
    · exact (count_add_lt hx' hy').le

/-- The same for any number of neighbours. -/
theorem count_sum_le {ι : Type*} (s : Finset ι) (h : ι → ℝ) (hh : ∀ j ∈ s, 0 ≤ h j) :
    Count.free (√(∑ j ∈ s, h j ^ 2)) ≤ ∑ j ∈ s, Count.free (h j) := by
  classical
  induction s using Finset.induction_on with
  | empty => simp [Count.free]
  | @insert i t hi ih =>
    rw [Finset.sum_insert hi, Finset.sum_insert hi]
    have h1 := ih fun j hj => hh j (Finset.mem_insert_of_mem hj)
    have hT : 0 ≤ ∑ j ∈ t, h j ^ 2 := Finset.sum_nonneg fun j _ => sq_nonneg (h j)
    have h2 := count_add_le (hh i (Finset.mem_insert_self i t))
      (Real.sqrt_nonneg (∑ j ∈ t, h j ^ 2))
    rw [Real.sq_sqrt hT] at h2
    linarith

/-- **At every frequency and temperature, a molecule with two neighbours or more, each
    giving a spring over 0: the count's free energy of its summed springs is less than
    the sum of its pairs' free energies.** -/
theorem count_sum_lt {ι : Type*} (s : Finset ι) (h : ι → ℝ) (hh : ∀ j ∈ s, 0 < h j)
    (h2 : 1 < s.card) :
    Count.free (√(∑ j ∈ s, h j ^ 2)) < ∑ j ∈ s, Count.free (h j) := by
  classical
  obtain ⟨i, hi⟩ : s.Nonempty := Finset.card_pos.1 (by omega)
  have ht : (s.erase i).Nonempty := by
    rw [← Finset.card_pos, Finset.card_erase_of_mem hi]
    omega
  have hpos : 0 < ∑ j ∈ s.erase i, h j ^ 2 :=
    Finset.sum_pos (fun j hj => pow_pos (hh j (Finset.mem_of_mem_erase hj)) 2) ht
  have h1 := count_add_lt (hh i hi) (Real.sqrt_pos.2 hpos)
  rw [Real.sq_sqrt hpos.le] at h1
  have h3 := count_sum_le (s.erase i) h fun j hj => (hh j (Finset.mem_of_mem_erase hj)).le
  rw [← Finset.add_sum_erase s (fun j => h j ^ 2) hi,
    ← Finset.add_sum_erase s (fun j => Count.free (h j)) hi]
  linarith

/-- **At least three waters, at every temperature.** `h n` is the `hν/2kT` of
    neighbour `n`'s spring alone. Where two neighbours each give a spring over 0, no
    table of one number a neighbour sums to the count's free energy of every set of
    neighbours. -/
theorem count_no_table {ι : Type*} (h : ι → ℝ) {i j : ι} (hij : i ≠ j) (hi : 0 < h i)
    (hj : 0 < h j) :
    ¬ ∃ w : ι → ℝ, ∀ s : Finset ι, Count.free (√(∑ n ∈ s, h n ^ 2)) = ∑ n ∈ s, w n := by
  classical
  rintro ⟨w, hw⟩
  have h1 := hw {i}
  have h2 := hw {j}
  have h3 := hw {i, j}
  rw [Finset.sum_singleton, Finset.sum_singleton, Real.sqrt_sq hi.le] at h1
  rw [Finset.sum_singleton, Finset.sum_singleton, Real.sqrt_sq hj.le] at h2
  rw [Finset.sum_pair hij, Finset.sum_pair hij] at h3
  linarith [count_add_lt hi hj]

/-- **For a stiff turning the count's free energy goes as the root of the spring.** It
    is `h`, the zero-point word in `kT`, less `ln 2h`, with `ln (1 − exp (−2h))` added.
    That last part dies as `h` grows. -/
theorem free_stiff {h : ℝ} (hh : 0 < h) :
    Count.free h = h - log (2 * h) + log (1 - exp (-(2 * h))) := by
  have hx : 0 < 1 - exp (-(2 * h)) := by
    have : exp (-(2 * h)) < 1 := by
      rw [Real.exp_lt_one_iff]
      linarith
    linarith
  have e0 : exp (-h) = exp h * exp (-(2 * h)) := by
    rw [← Real.exp_add]
    congr 1
    ring
  have e1 : sinh h / h = exp h * (1 - exp (-(2 * h))) / (2 * h) := by
    rw [Real.sinh_eq, e0]
    field_simp
  unfold Count.free
  rw [e1, Real.log_div (mul_pos (Real.exp_pos h) hx).ne' (mul_pos two_pos hh).ne',
    Real.log_mul (Real.exp_pos h).ne' hx.ne', Real.log_exp]
  ring

/-- The count's free energy lies under `h − ln 2h`: the zero-point word in `kT` less the
    classical walk's own free energy. -/
theorem free_lt_stiff {h : ℝ} (hh : 0 < h) : Count.free h < h - log (2 * h) := by
  have hx : 0 < 1 - exp (-(2 * h)) := by
    have : exp (-(2 * h)) < 1 := by
      rw [Real.exp_lt_one_iff]
      linarith
    linarith
  have hl : log (1 - exp (-(2 * h))) < 0 :=
    Real.log_neg hx (by linarith [Real.exp_pos (-(2 * h))])
  rw [free_stiff hh]
  linarith

/-! ### At least three copies: a ring -/

/-- **A ring is a ring from three copies on.** In a ring of `n` copies the copy after
    a copy and the copy before it are two copies exactly when `n` is at least 3. With
    fewer the ring is one copy or one pair. -/
theorem ring_three {n : ℕ} (hn : 0 < n) : (∀ i : ZMod n, i + 1 ≠ i - 1) ↔ 3 ≤ n := by
  have key : (∀ i : ZMod n, i + 1 ≠ i - 1) ↔ ¬ n ∣ 2 := by
    rw [← ZMod.natCast_eq_zero_iff]
    constructor
    · intro h h2
      apply h 0
      have : (1 : ZMod n) + 1 = 0 := by
        rw [one_add_one_eq_two]
        exact_mod_cast h2
      linear_combination this
    · intro h i hi
      apply h
      have : (2 : ZMod n) = 0 := by linear_combination hi
      exact_mod_cast this
  rw [key]
  constructor
  · intro h
    by_contra hlt
    push_neg at hlt
    apply h
    interval_cases n <;> decide
  · intro h hd
    have := Nat.le_of_dvd (by norm_num) hd
    omega

end CIRISHolon.Spread
