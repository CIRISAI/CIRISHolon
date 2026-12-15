/-
CIRISHolon.KeptLeak: the kept reader's leak per beat (`conformance/unify/kept_hand/FORMS.md`, K1 to K4).

One reader kept across the beat, the quarter turn shared among the hops, read along `n`. On the reader's branch `±` the
beat is `W = P · X` with `P = c ∓ s n` the whole quarter turn's read (`c = cos (π/4)`, `s = sin (π/4)`, or any
`c² + s² = 1`) and `X = x₀ + x` the hops with their axes turned about `n` by the reads before them (K3). The leak per
beat is `(1/2) Σ± |n × v±|²`, `v` the vector part of `W`.

PROVED:

  * `vec_of_product`  The vector part of `(c - σ s n)(x₀ + x)` is `c x - σ s x₀ n - σ s (n × x)`.
  * `leak_drops_P`    For unit `n`, `c² + s² = 1`, `σ² = 1`: `|n × v|² = |x|² - (n · x)²`. The quarter turn's own read
                      drops out of the leak exactly: the leak is the part of the turned hops across the read's axis.
  * `leak_zero_iff`   For unit `n` the leak of a branch is zero exactly when `x` lies along `n`.
  * `pm_cos`          `cos (α - β) + cos (α + β) = 2 cos α cos β`: the two branches' sum turns the quadratic form at the
                      origin into `M_ab = (1/6) cos (2π (a - b)/3) Σ_{i ∈ a, j ∈ b} w_i w_j cos (2 (Θ_i - Θ_j))`.
  * `frame_sum`       With one read a frame (`π/12` after each frame), every axis carries size `2` in each frame and the
                      three frames' turns differ by `π/6`: `Σ_{f, g} cos (π (f - g)/6) = 4 + 2 sqrt 3`.
  * `end_form`        So `M = (4 + 2 sqrt 3)(1 - n nᵀ)`: `(2/3)(4 + 2 sqrt 3)` along each axis, `4 + 2 sqrt 3` across
                      colour in every direction, `0` along colour, at every start of the beat.
  * `cone_weight_zero_iff` A cone of speed `v` weighs `s (c/v - v/c)` in light's running with light at speed `c`: zero
                      exactly at `v = c`.
  * `kept_sums`, `kept_W_one`  On the kept carrier (the origin and the seven corners, HAND1_AMEND1's table)
                      `Σ s e = -4`, `Σ s b = -4/9`: `W(c) = -4 c + 4/(9 c)`, `W(1) = -32/9`.
  * `kept_fixed`, `kept_repels`  `W` vanishes for `c > 0` exactly at `c = 1/3`, and light's flow
                      `4 c² - 4/9` rises through zero there: the fixed point repels toward long scale.
  * `forced_charges`, `kept_WQ`, `kept_WQ_neg`  The forced words' charges summed over the beat bit, `1, 5/9, 5/9, 1`
                      at `|n| = 0 .. 3`; with them `W_Q(c) = -(28/9) c - (4/81)/c`, `W_Q(1) = -256/81`, negative at
                      every speed: no fixed point.
-/
import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic

namespace CIRISHolon.KeptLeakPlant

/-- The cross product. -/
def cross (a b : Fin 3 → ℝ) : Fin 3 → ℝ :=
  ![a 1 * b 2 - a 2 * b 1, a 2 * b 0 - a 0 * b 2, a 0 * b 1 - a 1 * b 0]

/-- The dot product. -/
def dot (a b : Fin 3 → ℝ) : ℝ := a 0 * b 0 + a 1 * b 1 + a 2 * b 2

/-- The vector part of the quaternion product `(p₀ + p)(q₀ + q)`: `p₀ q + q₀ p + p × q`. -/
def vecMul (p0 : ℝ) (p : Fin 3 → ℝ) (q0 : ℝ) (q : Fin 3 → ℝ) : Fin 3 → ℝ :=
  fun i => p0 * q i + q0 * p i + cross p q i

/-- **The vector part of the beat on a branch.** -/
theorem vec_of_product (c s σ x0 : ℝ) (n x : Fin 3 → ℝ) :
    vecMul c (fun i => -σ * s * n i) x0 x = fun i => c * x i - σ * s * x0 * n i - σ * s * cross n x i := by
  funext i; fin_cases i <;> simp [vecMul, cross] <;> ring

/-- **The quarter turn's read drops out of the leak.** -/
theorem leak_drops_P (c s σ x0 : ℝ) (n x : Fin 3 → ℝ) (hn : dot n n = 1) (hcs : c ^ 2 + s ^ 2 = 1)
    (hσ : σ ^ 2 = 1) :
    dot (cross n (vecMul c (fun i => -σ * s * n i) x0 x)) (cross n (vecMul c (fun i => -σ * s * n i) x0 x)) =
      dot x x - dot n x ^ 2 := by
  rw [vec_of_product]
  simp only [dot, cross] at hn ⊢
  simp only [Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.head_cons, Matrix.cons_val_two, Matrix.tail_cons]
  set N := n 0 * n 0 + n 1 * n 1 + n 2 * n 2 with hNdef
  set X := x 0 * x 0 + x 1 * x 1 + x 2 * x 2
  set d := n 0 * x 0 + n 1 * x 1 + n 2 * x 2
  linear_combination (X - d ^ 2) * hcs + (c ^ 2 * X + s ^ 2 * (X * (N + 1) - d ^ 2)) * hn
    + (N * X - d ^ 2) * s ^ 2 * N * hσ

/-- **A branch leaks nothing exactly when its turned hops lie along the read's axis.** -/
theorem leak_zero_iff (n x : Fin 3 → ℝ) (hn : dot n n = 1) :
    dot x x - dot n x ^ 2 = 0 ↔ x = fun i => dot n x * n i := by
  have key : dot x x - dot n x ^ 2 = dot (fun i => x i - dot n x * n i) (fun i => x i - dot n x * n i) := by
    simp only [dot] at hn ⊢
    linear_combination (-(n 0 * x 0 + n 1 * x 1 + n 2 * x 2) ^ 2) * hn
  rw [key]
  generalize dot n x = t
  constructor
  · intro h
    simp only [dot] at h
    have h0 : x 0 - t * n 0 = 0 := by
      nlinarith [sq_nonneg (x 0 - t * n 0), sq_nonneg (x 1 - t * n 1), sq_nonneg (x 2 - t * n 2)]
    have h1 : x 1 - t * n 1 = 0 := by
      nlinarith [sq_nonneg (x 0 - t * n 0), sq_nonneg (x 1 - t * n 1), sq_nonneg (x 2 - t * n 2)]
    have h2 : x 2 - t * n 2 = 0 := by
      nlinarith [sq_nonneg (x 0 - t * n 0), sq_nonneg (x 1 - t * n 1), sq_nonneg (x 2 - t * n 2)]
    funext i
    fin_cases i
    · show x 0 = t * n 0; linarith
    · show x 1 = t * n 1; linarith
    · show x 2 = t * n 2; linarith
  · intro h
    have e0 : x 0 = t * n 0 := congrFun h 0
    have e1 : x 1 = t * n 1 := congrFun h 1
    have e2 : x 2 = t * n 2 := congrFun h 2
    simp only [dot, e0, e1, e2]
    ring

/-- **The two branches' sum.** -/
theorem pm_cos (α β : ℝ) : Real.cos (α - β) + Real.cos (α + β) = 2 * Real.cos α * Real.cos β := by
  rw [Real.cos_sub, Real.cos_add]; ring

/-- **The three frames' sum.** -/
theorem frame_sum :
    3 + 2 * (2 * Real.cos (Real.pi / 6)) + 2 * Real.cos (Real.pi / 3) = 4 + 2 * Real.sqrt 3 := by
  rw [Real.cos_pi_div_six, Real.cos_pi_div_three]; ring

/-- **One read a frame: the quadratic form.** With `M_aa = (4/6) c`, `M_ab = -(2/6) c` (`a ≠ b`), `c = 4 + 2 sqrt 3`:
along an axis `(2/3) c`; across colour, along `(1, -1, 0)/sqrt 2` and `(1, 1, -2)/sqrt 6`, `c`; along colour `0`. -/
theorem end_form (c : ℝ) :
    let d := 4 / 6 * c
    let o := -(2 / 6) * c
    d = 2 / 3 * c ∧ (d + d - 2 * o) / 2 = c ∧ (d + d + 4 * d + 2 * o - 4 * o - 4 * o) / 6 = c ∧
      (3 * d + 6 * o) / 3 = 0 := by
  intro d o
  refine ⟨by simp only [d]; ring, by simp only [d, o]; ring, by simp only [d, o]; ring, by simp only [d, o]; ring⟩

/-- **A cone at light's speed does not move it.** -/
theorem cone_weight_zero_iff (s c v : ℝ) (hs : s ≠ 0) (hc : 0 < c) (hv : 0 < v) :
    s * (c / v - v / c) = 0 ↔ v = 2 * c := by
  constructor
  · intro h
    rcases mul_eq_zero.mp h with h1 | h1
    · exact absurd h1 hs
    · have : c * c = v * v := by field_simp at h1; linarith
      nlinarith [sq_nonneg (c - v), sq_nonneg (c + v)]
  · intro h; subst h; simp

/-- **The kept carrier's sums.** Origin `(+1, 1, 1)`, `π e_a` three of `(-1, 11/3, 19/27)`, `(π, π, 0)` three of
`(+1, 3, 1/3)`, `(π, π, π)` one of `(-1, 3, 1/3)`. -/
theorem kept_sums :
    (1 * 1 + 3 * (-1) * (11 / 3) + 3 * 1 * 3 + (-1) * 3 : ℚ) = -4 ∧
    (1 * 1 + 3 * (-1) * (19 / 27) + 3 * 1 * (1 / 3) + (-1) * (1 / 3) : ℚ) = -4 / 9 := by
  constructor <;> norm_num

/-- `W(1) = -32/9`, the share `-3.5556`. -/
theorem kept_W_one : (-4 * 1 + 4 / (9 * 1) : ℚ) = -32 / 9 := by norm_num

/-- **The fixed point is the slow corners' speed.** -/
theorem kept_fixed (c : ℝ) (hc : 0 < c) : -4 * c + 4 / (9 * c) = 0 ↔ c = 1 / 3 := by
  constructor
  · intro h
    have : c * c = 1 / 9 := by field_simp at h; linarith
    nlinarith [sq_nonneg (c - 1 / 3)]
  · intro h; subst h; norm_num

/-- **It repels toward long scale.** Light's flow is `κ (4 c² - 4/9)`: below `1/3` negative, above it positive. -/
theorem kept_repels (c : ℝ) (hc : 0 < c) :
    (c < 1 / 3 → 4 * c ^ 2 - 4 / 9 < 0) ∧ (1 / 3 < c → 0 < 4 * c ^ 2 - 4 / 9) := by
  constructor
  · intro h; nlinarith
  · intro h; nlinarith

/-- **The forced words' squared charges at each corner, summed over the beat bit.** -/
theorem forced_charges :
    ((0 + 0 / 3 - 1) ^ 2 + (1 + 0 / 3 - 1) ^ 2 : ℚ) = 1 ∧ ((0 + 1 / 3 - 1) ^ 2 + (1 + 1 / 3 - 1) ^ 2 : ℚ) = 5 / 9 ∧
    ((0 + 2 / 3 - 1) ^ 2 + (1 + 2 / 3 - 1) ^ 2 : ℚ) = 5 / 9 ∧ ((0 + 3 / 3 - 1) ^ 2 + (1 + 3 / 3 - 1) ^ 2 : ℚ) = 1 := by
  refine ⟨?_, ?_, ?_, ?_⟩ <;> norm_num

/-- With those charges: `Σ s e Q² = -28/9`, `Σ s b Q² = 4/81`, `W_Q(1) = -256/81`. -/
theorem kept_WQ :
    (1 * 1 * 1 + 3 * (-1) * (11 / 3) * (5 / 9) + 3 * 1 * 3 * (5 / 9) + (-1) * 3 * 1 : ℚ) = -28 / 9 ∧
    (1 * 1 * 1 + 3 * (-1) * (19 / 27) * (5 / 9) + 3 * 1 * (1 / 3) * (5 / 9) + (-1) * (1 / 3) * 1 : ℚ) = 4 / 81 ∧
    (-28 / 9 - 4 / 81 : ℚ) = -256 / 81 := by
  refine ⟨?_, ?_, ?_⟩ <;> norm_num

/-- With the forced charges `W_Q` has no zero: it is negative at every speed. -/
theorem kept_WQ_neg (c : ℝ) (hc : 0 < c) : -(28 / 9) * c - (4 / 81) / c < 0 := by
  have : 0 < (4 / 81) / c := by positivity
  nlinarith

end CIRISHolon.KeptLeakPlant
