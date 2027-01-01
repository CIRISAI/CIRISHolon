/-
# Light's own line: what lifts its slow points slows it

Along an axis light goes one cell a frame, up the line or down it. In one beat its two directions part by six cells,
so on a wave they come back into step at five further momenta on the same line: a third of `pi`, two thirds, `pi`, and
the first two again from the other side. There the two meet with no gap between them: these are slow points of the
beat, five on each axis, fifteen of its thirty-five. This file finds what it costs light to have them lifted.

## PROVED

1. THE SUM RULE. Take any step that carries a marked walker `0` to `N` places and keeps every length, any momentum and
   any state. `N` times what the state lacks of the top place is one square, its spread, and one square for each of
   the `N - 1` further points: how far what the step makes of the state there is from what it makes of it here, over
   `2 (1 - cos)` of the turn between the two (`line_sum`, from `root_sum`, `spread_square` and `apart`).
2. THE TOP SPEED IS ALL OR NOTHING ON A LINE. A state at the top speed is moved as light is at every other momentum of
   the line too (`whole_line`). So it is found with one phase at every further point (`top_keeps`, `one_cell_keeps`),
   and where light goes at the top speed both ways the two stay met there (`low_keeps`, `both_ways`).
3. LIFTING SLOWS. Where no state at a further point has light's phase, light is slower than the hops
   (`lifted_is_slower`). It is slower by at least the squares of the gaps over the same weights (`lifting_slows`), and
   with one least gap `g` for all of them by `(N^2 - 1) / 12` of `g^2` (`lifting_slows_all`, from `weight_sum`).
4. ON THE RECORD'S BEAT, with a meeting of any form and any strength after every one of its fifteen sub-steps, on
   every axis: eighteen times what a level lacks of light's speed is its spread and the squares of the five points
   with the weights `1`, `1/3`, `1/4`, `1/3`, `1` (`record_sum`). At exactly one cell a frame the five points stay as
   they were, and lifting all five by `g` costs at least `35/216` of `g^2` of light's speed (`record_line`).
5. THE RECORD'S MASS STEP IS NO STEP OF FINITE REACH. Its levels are `cos Φ = cos ω cos m`. Any mass near light's
   point stands the level above light's line (`mass_stands_above`), so some wave there goes faster than one cell a
   frame (`mass_outruns`), whatever the mass is and however it grows.

## WHAT THIS DOES NOT GIVE

* The sea. A thing here is any finite number of walkers that hold together, with every reader and every other walker
  they meet, as in `NeverFaster.lean`. A filled sea is no such thing.
* The other twenty slow points. They lie off light's three lines; `MeetsNothing.lean` holds all 35.
* That something lifts the five. This is what light pays where something does.
* A gap from a read. That a read's loss is a mass is a step of its own (campaign 100b).

## RELATIONAL

What a thing meets on its short waves shows in how fast its long waves go. Its speed here and its gaps there are one
account of one step, and the sum rule is the balance.

## CREDIT

A wave built of `N + 1` places that is never larger than one has a slope of at most `N`, reached by a pure wave alone:
S. Bernstein (1912). Its slope as a sum over evenly spaced points: M. Riesz (1914). Massless points of a lattice come
with others of the opposite hand: H. B. Nielsen and M. Ninomiya (1981); a term that lifts the others and leaves
light's: K. G. Wilson (1977). A step that moves no faster than its hops, as a sum of squares: `NeverFaster.lean` and
the credits there.
-/
import Mathlib
import CIRISHolon.NeverFaster

namespace CIRISHolon.LightLine

open Finset
open CIRISHolon.NeverFaster
open scoped InnerProductSpace

noncomputable section

variable {E : Type*} [NormedAddCommGroup E] [InnerProductSpace ℂ E]

/-! ## The further points and their weights -/

/-- The turn from a point of light's line to the `j`-th further one: `j` parts in `N` of a whole turn. -/
def turnTo (N j : ℕ) : ℝ := 2 * Real.pi * j / N

/-- No further point is a whole turn away. -/
theorem turnTo_cos {N j : ℕ} (hj : j ∈ Ico 1 N) : 0 < 1 - Real.cos (turnTo N j) := by
  obtain ⟨h1, h2⟩ := mem_Ico.mp hj
  have hN : (0 : ℝ) < N := by exact_mod_cast (by omega : 0 < N)
  have hj0 : (0 : ℝ) < j := by exact_mod_cast (by omega : 0 < j)
  have hjN : (j : ℝ) < N := by exact_mod_cast h2
  have hne : Real.cos (turnTo N j) ≠ 1 := by
    intro hc
    have h0 : 0 < turnTo N j := by unfold turnTo; positivity
    have h3 : turnTo N j < 2 * Real.pi := by
      unfold turnTo
      rw [div_lt_iff₀ hN]
      have := Real.pi_pos
      nlinarith
    have := (Real.cos_eq_one_iff_of_lt_of_lt (by linarith [Real.pi_pos]) h3).mp hc
    linarith
  have := lt_of_le_of_ne (Real.cos_le_one (turnTo N j)) hne
  linarith

/-- Two turns one after the other. -/
theorem z_add (a b : ℝ) : z (a + b) = z a * z b := by
  unfold z
  rw [← Complex.exp_add]
  congr 1
  push_cast
  ring

/-- A whole turn is no turn. -/
theorem whole {N : ℕ} (hN : 1 ≤ N) (j : ℕ) : z (turnTo N j) ^ N = 1 := by
  have hN' : (N : ℝ) ≠ 0 := by exact_mod_cast (by omega : N ≠ 0)
  rw [z_pow]
  have h : (N : ℝ) * turnTo N j = 2 * Real.pi * j := by unfold turnTo; field_simp
  rw [h]
  unfold z
  have := Complex.exp_int_mul_two_pi_mul_I (-(j : ℤ))
  rw [← this]
  congr 1
  push_cast
  ring

/-- The `j`-th turn is the first, `j` times over. -/
theorem turnTo_pow (N j : ℕ) : z (turnTo N j) = z (turnTo N 1) ^ j := by
  rw [z_pow]
  congr 1
  unfold turnTo
  push_cast
  ring

/-- One less the turn's cosine, from the turn itself. -/
theorem twice (θ : ℝ) : (2 : ℂ) * (1 - Real.cos θ : ℝ) * z θ = -(1 - z θ) ^ 2 := by
  have h1 : z θ = Complex.cos θ - Complex.sin θ * Complex.I := by
    unfold z
    rw [← neg_mul, Complex.exp_mul_I, Complex.cos_neg, Complex.sin_neg]
    ring
  have h2 : Complex.sin θ ^ 2 + Complex.cos θ ^ 2 = 1 := Complex.sin_sq_add_cos_sq θ
  rw [h1]
  push_cast
  linear_combination (-1 : ℂ) * h2 + (Complex.sin θ ^ 2) * Complex.I_sq

/-- Over all the points a turn of fewer than `N` places adds up to nothing. -/
theorem ring_sum {N m : ℕ} (h1 : 1 ≤ m) (h2 : m < N) : ∑ j ∈ Ico 1 N, z (turnTo N j) ^ m = -1 := by
  have hne : z (turnTo N 1) ^ m ≠ 1 := by
    intro hc
    have hp : (turnTo N m) = m * turnTo N 1 := by unfold turnTo; push_cast; ring
    have h3 : z (turnTo N m) = 1 := by rw [hp, ← z_pow]; exact hc
    have h4 := turnTo_cos (N := N) (j := m) (mem_Ico.mpr ⟨h1, h2⟩)
    have h5 := twice (turnTo N m)
    rw [h3] at h5
    have h6 : ((1 - Real.cos (turnTo N m) : ℝ) : ℂ) = 0 := by linear_combination h5 / 2
    have h7 : (1 - Real.cos (turnTo N m) : ℝ) = 0 := by exact_mod_cast h6
    linarith
  have h3 : ∑ j ∈ range N, z (turnTo N j) ^ m = 0 := by
    have h4 : ∀ j ∈ range N, z (turnTo N j) ^ m = (z (turnTo N 1) ^ m) ^ j := by
      intro j _
      rw [turnTo_pow N j, ← pow_mul, ← pow_mul, mul_comm]
    rw [sum_congr rfl h4, geom_sum_eq hne, ← pow_mul, mul_comm m N, pow_mul, whole (by omega) 1, one_pow, sub_self,
      zero_div]
  rw [range_eq_Ico, sum_eq_sum_Ico_succ_bot (by omega)] at h3
  have h5 : z (turnTo N 0) ^ m = 1 := by simp [turnTo, z]
  rw [h5] at h3
  linear_combination h3

/-- A row with no bend that starts at nothing and ends at nothing is nothing. -/
theorem flat (N : ℕ) (D : ℕ → ℂ) (h0 : D 0 = 0) (hN : D N = 0) (h : ∀ m, m + 1 < N → D (m + 2) = 2 * D (m + 1) - D m) :
    ∀ m, m ≤ N → D m = 0 := by
  have h1 : ∀ m, m + 1 ≤ N → D m = m * D 1 ∧ D (m + 1) = ((m : ℂ) + 1) * D 1 := by
    intro m
    induction m with
    | zero => intro _; simp [h0]
    | succ m ih =>
      intro hm
      obtain ⟨a, b⟩ := ih (by omega)
      refine ⟨by rw [b]; push_cast; ring, ?_⟩
      rw [show m + 1 + 1 = m + 2 from rfl, h m (by omega), a, b]
      push_cast
      ring
  rcases Nat.eq_zero_or_pos N with h2 | h2
  · intro m hm
    have : m = 0 := by omega
    rw [this, h0]
  · obtain ⟨k, rfl⟩ : ∃ k, N = k + 1 := ⟨N - 1, by omega⟩
    have h3 := (h1 k le_rfl).2
    rw [hN] at h3
    have h4 : ((k : ℂ) + 1) ≠ 0 := by exact_mod_cast (by omega : k + 1 ≠ 0)
    have h5 : D 1 = 0 := (mul_eq_zero.mp h3.symm).resolve_left h4
    intro m hm
    rcases Nat.lt_or_ge m (k + 1) with h6 | h6
    · rw [(h1 m (by omega)).1, h5, mul_zero]
    · have : m = k + 1 := by omega
      rw [this, hN]

/-- **The sum over the further points**: what a turn of `m` places does at each of them, over its weight, adds up to
`m (N - m)`. -/
theorem root_sum {N m : ℕ} (hN : 1 ≤ N) (hm : m ≤ N) :
    ∑ j ∈ Ico 1 N, (1 - z (turnTo N j) ^ m) / ((1 - Real.cos (turnTo N j) : ℝ) : ℂ) = (m : ℂ) * (N - m) := by
  have hc : ∀ j ∈ Ico 1 N, ((1 - Real.cos (turnTo N j) : ℝ) : ℂ) ≠ 0 := fun j hj => by
    exact_mod_cast (turnTo_cos hj).ne'
  have key := flat N (fun m => (∑ j ∈ Ico 1 N, (1 - z (turnTo N j) ^ m) / ((1 - Real.cos (turnTo N j) : ℝ) : ℂ))
      - (m : ℂ) * (N - m)) (by simp) (by simp [whole hN]) ?_ m hm
  · exact sub_eq_zero.mp key
  · intro m hm
    have h1 : ∑ j ∈ Ico 1 N, (1 - z (turnTo N j) ^ (m + 2)) / ((1 - Real.cos (turnTo N j) : ℝ) : ℂ)
        = 2 * ∑ j ∈ Ico 1 N, (1 - z (turnTo N j) ^ (m + 1)) / ((1 - Real.cos (turnTo N j) : ℝ) : ℂ)
          - ∑ j ∈ Ico 1 N, (1 - z (turnTo N j) ^ m) / ((1 - Real.cos (turnTo N j) : ℝ) : ℂ)
          + 2 * ∑ j ∈ Ico 1 N, z (turnTo N j) ^ (m + 1) := by
      rw [mul_sum, mul_sum, ← sum_sub_distrib, ← sum_add_distrib]
      refine sum_congr rfl fun j hj => ?_
      have h2 := twice (turnTo N j)
      have h3 := hc j hj
      field_simp
      linear_combination (-(z (turnTo N j) ^ m)) * h2
    rw [h1, ring_sum (by omega) hm]
    push_cast
    ring

/-- **The further points' weights add up to `(N^2 - 1) / 6`.** -/
theorem weight_sum {N : ℕ} (hN : 1 ≤ N) : ∑ j ∈ Ico 1 N, 1 / (1 - Real.cos (turnTo N j)) = ((N : ℝ) ^ 2 - 1) / 6 := by
  have h1 : ∑ m ∈ range N, ∑ j ∈ Ico 1 N, (1 - z (turnTo N j) ^ m) / ((1 - Real.cos (turnTo N j) : ℝ) : ℂ)
      = ∑ m ∈ range N, (m : ℂ) * (N - m) :=
    sum_congr rfl fun m hm => root_sum hN (by have := mem_range.mp hm; omega)
  have h2 : ∀ n : ℕ, ∑ m ∈ range n, (m : ℂ) * (N - m)
      = (n : ℂ) * (n - 1) / 2 * N - (n : ℂ) * (n - 1) * (2 * n - 1) / 6 := by
    intro n
    induction n with
    | zero => simp
    | succ n ih => rw [sum_range_succ, ih]; push_cast; ring
  have h3 : ∀ j ∈ Ico 1 N, ∑ m ∈ range N, (1 - z (turnTo N j) ^ m) = N := by
    intro j hj
    have hne : z (turnTo N j) ≠ 1 := by
      intro hc
      have h5 := twice (turnTo N j)
      rw [hc] at h5
      have h6 : ((1 - Real.cos (turnTo N j) : ℝ) : ℂ) = 0 := by linear_combination h5 / 2
      have h7 : (1 - Real.cos (turnTo N j) : ℝ) = 0 := by exact_mod_cast h6
      linarith [turnTo_cos hj]
    rw [sum_sub_distrib, geom_sum_eq hne, whole hN j]
    simp
  rw [sum_comm, h2] at h1
  have h4 : ∀ j ∈ Ico 1 N, ∑ m ∈ range N, (1 - z (turnTo N j) ^ m) / ((1 - Real.cos (turnTo N j) : ℝ) : ℂ)
      = N * ((1 / (1 - Real.cos (turnTo N j)) : ℝ) : ℂ) := by
    intro j hj
    rw [← sum_div, h3 j hj]
    push_cast
    ring
  rw [sum_congr rfl h4, ← mul_sum, ← Complex.ofReal_sum] at h1
  have hN' : (N : ℂ) ≠ 0 := by exact_mod_cast (by omega : N ≠ 0)
  have h5 : ((∑ j ∈ Ico 1 N, 1 / (1 - Real.cos (turnTo N j)) : ℝ) : ℂ) = (((N : ℝ) ^ 2 - 1) / 6 : ℝ) := by
    apply mul_left_cancel₀ hN'
    rw [h1]
    push_cast
    ring
  exact_mod_cast h5

/-! ## The spread, as a square -/

/-- Pairs of parts, counted by how far apart they are. -/
theorem by_gap (N : ℕ) (G : ℕ → ℕ → ℝ) (hout : ∀ e d, N < d → G e d = 0) :
    ∑ e ∈ range (N + 1), ∑ d ∈ range (N + 1), (if e < d then ((d : ℝ) - e) ^ 2 * G e d else 0)
      = ∑ m ∈ range (N + 1), (m : ℝ) ^ 2 * ∑ e ∈ range (N + 1), G e (e + m) := by
  have h1 : ∀ e ∈ range (N + 1), ∑ d ∈ range (N + 1), (if e < d then ((d : ℝ) - e) ^ 2 * G e d else 0)
      = ∑ m ∈ range (N + 1), (m : ℝ) ^ 2 * G e (e + m) := by
    intro e he
    have he' := mem_range.mp he
    have h2 : ∑ m ∈ range (N + 1), (m : ℝ) ^ 2 * G e (e + m) = ∑ m ∈ range (N + 1 - e), (m : ℝ) ^ 2 * G e (e + m) := by
      symm
      refine sum_subset (fun i hi => mem_range.mpr (by have := mem_range.mp hi; omega)) fun i _ hi2 => ?_
      have h4 : N + 1 - e ≤ i := by by_contra hc; exact hi2 (mem_range.mpr (by omega))
      rw [hout e (e + i) (by omega), mul_zero]
    rw [h2, ← sum_range_add_sum_Ico (fun d => if e < d then ((d : ℝ) - e) ^ 2 * G e d else 0) (by omega : e ≤ N + 1)]
    have h3 : ∑ d ∈ range e, (if e < d then ((d : ℝ) - e) ^ 2 * G e d else 0) = 0 :=
      sum_eq_zero fun d hd => by rw [ite_eq_right (by have := mem_range.mp hd; omega)]
    rw [h3, zero_add, sum_Ico_eq_sum_range]
    refine sum_congr rfl fun m _ => ?_
    rcases Nat.eq_zero_or_pos m with h5 | h5
    · simp [h5]
    · rw [ite_eq_left (by omega)]
      push_cast
      ring
  rw [sum_congr rfl h1, sum_comm]
  exact sum_congr rfl fun m _ => by rw [mul_sum]

/-- **The spread is a square**: where parts that differ by any number of places are orthogonal when summed, the mean
square of what each part lacks is the size of the sum of what they lack. -/
theorem spread_square (N : ℕ) (v : ℕ → E) (hout : ∀ d, N < d → v d = 0)
    (h : ∀ m, 1 ≤ m → ∑ e ∈ range (N + 1), ⟪v e, v (e + m)⟫_ℂ = 0) :
    ∑ d ∈ range (N + 1), ((N : ℝ) - d) ^ 2 * (⟪∑ e ∈ range (N + 1), v e, v d⟫_ℂ).re
      = ‖∑ d ∈ range (N + 1), ((N : ℝ) - d : ℝ) • v d‖ ^ 2 := by
  set G : ℕ → ℕ → ℝ := fun e d => (⟪v e, v d⟫_ℂ).re with hG
  have hsym : ∀ e d, G e d = G d e := fun e d => by
    simp only [hG]
    rw [← inner_conj_symm (v e) (v d), Complex.conj_re]
  have hA : ∑ d ∈ range (N + 1), ((N : ℝ) - d) ^ 2 * (⟪∑ e ∈ range (N + 1), v e, v d⟫_ℂ).re
      = ∑ e ∈ range (N + 1), ∑ d ∈ range (N + 1), ((N : ℝ) - d) ^ 2 * G e d := by
    rw [sum_comm]
    refine sum_congr rfl fun d _ => ?_
    rw [sum_inner, Complex.re_sum, mul_sum]
  have hB : ‖∑ d ∈ range (N + 1), ((N : ℝ) - d : ℝ) • v d‖ ^ 2
      = ∑ e ∈ range (N + 1), ∑ d ∈ range (N + 1), ((N : ℝ) - e) * ((N : ℝ) - d) * G e d := by
    have h1 : ∀ x : E, ‖x‖ ^ 2 = (⟪x, x⟫_ℂ).re := fun x => by
      have := inner_self_eq_norm_sq (𝕜 := ℂ) x
      simpa using this.symm
    rw [h1, sum_inner, Complex.re_sum]
    refine sum_congr rfl fun e _ => ?_
    rw [inner_sum, Complex.re_sum]
    refine sum_congr rfl fun d _ => ?_
    rw [← Complex.coe_smul, ← Complex.coe_smul, inner_smul_left, inner_smul_right, Complex.conj_ofReal]
    simp only [hG, Complex.re_ofReal_mul]
    ring
  have hA' : ∑ e ∈ range (N + 1), ∑ d ∈ range (N + 1), ((N : ℝ) - d) ^ 2 * G e d
      = ∑ e ∈ range (N + 1), ∑ d ∈ range (N + 1), ((N : ℝ) - e) ^ 2 * G e d := by
    rw [sum_comm]
    exact sum_congr rfl fun d _ => sum_congr rfl fun e _ => by rw [hsym]
  have hU : ∑ e ∈ range (N + 1), ∑ d ∈ range (N + 1), (if e < d then ((d : ℝ) - e) ^ 2 * G e d else 0) = 0 := by
    rw [by_gap N G fun e d hd => by simp [hG, hout d hd]]
    refine sum_eq_zero fun m _ => ?_
    rcases Nat.eq_zero_or_pos m with h5 | h5
    · simp [h5]
    · have h6 := congrArg Complex.re (h m h5)
      rw [Complex.re_sum, Complex.zero_re] at h6
      simp only [hG]
      rw [h6, mul_zero]
  have hL : ∑ e ∈ range (N + 1), ∑ d ∈ range (N + 1), (if d < e then ((d : ℝ) - e) ^ 2 * G e d else 0) = 0 := by
    rw [sum_comm]
    refine Eq.trans ?_ hU
    refine sum_congr rfl fun e _ => sum_congr rfl fun d _ => ?_
    by_cases h7 : e < d
    · rw [ite_eq_left h7, ite_eq_left h7, hsym]; ring
    · rw [ite_eq_right h7, ite_eq_right h7]
  have hZ : ∑ e ∈ range (N + 1), ∑ d ∈ range (N + 1), ((d : ℝ) - e) ^ 2 * G e d = 0 := by
    have h8 := congrArg₂ (· + ·) hU hL
    simp only [add_zero] at h8
    rw [← h8, ← sum_add_distrib]
    refine sum_congr rfl fun e _ => ?_
    rw [← sum_add_distrib]
    refine sum_congr rfl fun d _ => ?_
    rcases lt_trichotomy e d with h7 | h7 | h7
    · rw [ite_eq_left h7, ite_eq_right (by omega), add_zero]
    · subst h7; simp
    · rw [ite_eq_right (by omega), ite_eq_left h7, zero_add]
  have hZ' : ∑ e ∈ range (N + 1), ∑ d ∈ range (N + 1), ((d : ℝ) - e) ^ 2 * G e d
      = ∑ e ∈ range (N + 1), ∑ d ∈ range (N + 1), ((N : ℝ) - d) ^ 2 * G e d
        + ∑ e ∈ range (N + 1), ∑ d ∈ range (N + 1), ((N : ℝ) - e) ^ 2 * G e d
        - 2 * ∑ e ∈ range (N + 1), ∑ d ∈ range (N + 1), ((N : ℝ) - e) * ((N : ℝ) - d) * G e d := by
    rw [mul_sum, ← sum_add_distrib, ← sum_sub_distrib]
    refine sum_congr rfl fun e _ => ?_
    rw [mul_sum, ← sum_add_distrib, ← sum_sub_distrib]
    exact sum_congr rfl fun d _ => by ring
  rw [hA, hB]
  rw [hZ, ← hA'] at hZ'
  linarith

/-! ## The sum rule -/

/-- The step at a further point, in its parts at the first. -/
theorem step_turn (N : ℕ) (C : ℕ → E →L[ℂ] E) (K θ : ℝ) (x : E) :
    step N C (K + θ) x = ∑ d ∈ range (N + 1), z θ ^ d • part C K d x := by
  unfold step part
  refine sum_congr rfl fun d _ => ?_
  rw [smul_smul, z_add, mul_pow, mul_comm]

/-- A state's product with itself is its size squared. -/
theorem re_self (x : E) : (⟪x, x⟫_ℂ).re = ‖x‖ ^ 2 := by
  have := inner_self_eq_norm_sq (𝕜 := ℂ) x
  simpa using this

/-- Half the squared distance between what the step makes of one state at two momenta. -/
theorem apart {N : ℕ} {C : ℕ → E →L[ℂ] E} (h : Walks N C) (K K' : ℝ) (x : E) :
    ‖step N C K' x - step N C K x‖ ^ 2 = 2 * (‖x‖ ^ 2 - (⟪step N C K x, step N C K' x⟫_ℂ).re) := by
  have h1 : (⟪step N C K' x, step N C K x⟫_ℂ).re = (⟪step N C K x, step N C K' x⟫_ℂ).re := by
    rw [← inner_conj_symm (step N C K x) (step N C K' x), Complex.conj_re]
  rw [← re_self, inner_sub_left, inner_sub_right, inner_sub_right]
  simp only [Complex.sub_re]
  rw [re_self, re_self, h.keeps, h.keeps, h1]
  ring

/-- **THE SUM RULE ON LIGHT'S LINE.** For every walk of reach `N`, every momentum and every state: `N` times what the
state lacks of the top place is its spread, one square, and one square for each further point of the line. -/
theorem line_sum {N : ℕ} (hN : 1 ≤ N) {C : ℕ → E →L[ℂ] E} (h : Walks N C) (K : ℝ) (x : E) :
    N * (N * ‖x‖ ^ 2 - far N C K x) = ‖∑ d ∈ range (N + 1), ((N : ℝ) - d : ℝ) • part C K d x‖ ^ 2
      + ∑ j ∈ Ico 1 N, ‖step N C (K + turnTo N j) x - step N C K x‖ ^ 2 / (2 * (1 - Real.cos (turnTo N j))) := by
  set b : ℕ → ℂ := fun d => ⟪step N C K x, part C K d x⟫_ℂ with hb
  have hS : ∑ d ∈ range (N + 1), b d = (‖x‖ : ℂ) ^ 2 := by
    simp only [hb]
    rw [← inner_sum, show ∑ d ∈ range (N + 1), part C K d x = step N C K x from rfl, inner_self_eq_norm_sq_to_K,
      h.keeps]
    rfl
  have hSr : ∑ d ∈ range (N + 1), (b d).re = ‖x‖ ^ 2 := by
    rw [← Complex.re_sum, hS]
    norm_cast
  have h1 : ∑ d ∈ range (N + 1), ((N : ℝ) - d) ^ 2 * (b d).re
      = ‖∑ d ∈ range (N + 1), ((N : ℝ) - d : ℝ) • part C K d x‖ ^ 2 :=
    spread_square N (fun d => part C K d x) (fun d hd => by simp [part, h.reach d hd]) (cross_zero h K x)
  have h2 : ∑ j ∈ Ico 1 N, ‖step N C (K + turnTo N j) x - step N C K x‖ ^ 2 / (2 * (1 - Real.cos (turnTo N j)))
      = ∑ d ∈ range (N + 1), (d : ℝ) * (N - d) * (b d).re := by
    have h3 : ∀ j ∈ Ico 1 N,
        ‖step N C (K + turnTo N j) x - step N C K x‖ ^ 2 / (2 * (1 - Real.cos (turnTo N j)))
        = (∑ d ∈ range (N + 1), (1 - z (turnTo N j) ^ d) / ((1 - Real.cos (turnTo N j) : ℝ) : ℂ) * b d).re := by
      intro j hj
      have h4 : ∑ d ∈ range (N + 1), (1 - z (turnTo N j) ^ d) / ((1 - Real.cos (turnTo N j) : ℝ) : ℂ) * b d
          = ((1 / (1 - Real.cos (turnTo N j)) : ℝ) : ℂ)
            * ((‖x‖ : ℂ) ^ 2 - ⟪step N C K x, step N C (K + turnTo N j) x⟫_ℂ) := by
        rw [step_turn, inner_sum, ← hS, ← sum_sub_distrib, mul_sum]
        refine sum_congr rfl fun d _ => ?_
        rw [inner_smul_right]
        push_cast
        ring
      rw [h4, Complex.re_ofReal_mul, apart h K, Complex.sub_re]
      have h5 : ((‖x‖ : ℂ) ^ 2).re = ‖x‖ ^ 2 := by norm_cast
      rw [h5]
      have h6 := (turnTo_cos hj).ne'
      field_simp
    rw [sum_congr rfl h3, ← Complex.re_sum, sum_comm]
    have h7 : ∀ d ∈ range (N + 1), ∑ j ∈ Ico 1 N, (1 - z (turnTo N j) ^ d) / ((1 - Real.cos (turnTo N j) : ℝ) : ℂ) * b d
        = (((d : ℝ) * (N - d) : ℝ) : ℂ) * b d := by
      intro d hd
      rw [← sum_mul, root_sum hN (by have := mem_range.mp hd; omega)]
      push_cast
      ring
    rw [sum_congr rfl h7, Complex.re_sum]
    exact sum_congr rfl fun d _ => by rw [Complex.re_ofReal_mul]
  rw [← h1, h2, ← sum_add_distrib, ← hSr]
  unfold far
  rw [mul_sum, ← sum_sub_distrib, mul_sum]
  refine sum_congr rfl fun d _ => ?_
  simp only [hb]
  ring

/-! ## What it says of light -/

/-- **LIGHT AT THE TOP SPEED KEEPS EVERY FURTHER POINT**: the step does to it there what it does to it here. -/
theorem top_keeps {N : ℕ} {C : ℕ → E →L[ℂ] E} (h : Walks N C) (K : ℝ) (x : E) (htop : far N C K x = N * ‖x‖ ^ 2)
    (hN : 1 ≤ N) (j : ℕ) : step N C (K + turnTo N j) x = step N C K x := by
  have h1 := (top_iff h K x).mp htop
  have h2 : ∀ K : ℝ, step N C K x = z K ^ N • C N x := by
    intro K
    unfold step part
    rw [sum_range_succ, sum_eq_zero fun d hd => by rw [h1 d (mem_range.mp hd), smul_zero], zero_add]
  rw [h2, h2, z_add, mul_pow, whole hN, mul_one]

/-- The same for what goes the other way at the top speed: it never leaves the lowest place. -/
theorem low_keeps {N : ℕ} {C : ℕ → E →L[ℂ] E} (h : Walks N C) (K : ℝ) (y : E) (hlow : far N C K y = 0) (K' : ℝ) :
    step N C K' y = step N C K y := by
  have h1 := (far_squares h K y).1
  rw [hlow] at h1
  have h3 : ∀ j ∈ range N, ‖lead N C K j y‖ ^ 2 = 0 := (sum_eq_zero_iff_of_nonneg fun j _ => sq_nonneg _).mp h1.symm
  have h4 : ∀ j, j < N → lead N C K j y = 0 := fun j hj =>
    norm_eq_zero.mp (pow_eq_zero_iff two_ne_zero |>.mp (h3 j (mem_range.mpr hj)))
  have h5 : ∀ n, n < N → part C K (N - n) y = 0 := by
    intro n hn
    have a := h4 (N - n - 1) (by omega)
    unfold lead at a
    rw [show N - n - 1 + 1 = N - n from by omega, sum_eq_sum_Ico_succ_bot (by omega)] at a
    rcases Nat.eq_zero_or_pos n with h6 | h6
    · subst h6; simpa using a
    · have b := h4 (N - n) (by omega)
      unfold lead at b
      rw [b, add_zero] at a
      exact a
  have h6 : ∀ d, 1 ≤ d → d ≤ N → C d y = 0 := by
    intro d h1 h2
    have := h5 (N - d) (by omega)
    rw [show N - (N - d) = d from by omega] at this
    unfold part at this
    exact (smul_eq_zero.mp this).resolve_left (pow_ne_zero _ (z_ne K))
  have h7 : ∀ K : ℝ, step N C K y = C 0 y := by
    intro K
    unfold step part
    rw [sum_range_succ', sum_eq_zero fun d hd => by
      rw [h6 (d + 1) (by omega) (by have := mem_range.mp hd; omega), smul_zero]]
    simp
  rw [h7, h7]

/-- **BOTH WAYS**: where light goes at the top speed up the line and down it, with one phase at `K`, every mixture of
the two has that same phase at each further point. The two stay met there: no meeting has parted them. -/
theorem both_ways {N : ℕ} (hN : 1 ≤ N) {C : ℕ → E →L[ℂ] E} (h : Walks N C) (K : ℝ) (x y : E) (c : ℂ)
    (hx : step N C K x = c • x) (hy : step N C K y = c • y) (htop : far N C K x = N * ‖x‖ ^ 2) (hlow : far N C K y = 0)
    (a b : ℂ) (j : ℕ) : step N C (K + turnTo N j) (a • x + b • y) = c • (a • x + b • y) := by
  have h1 : step N C (K + turnTo N j) (a • x + b • y)
      = a • step N C (K + turnTo N j) x + b • step N C (K + turnTo N j) y := by
    unfold step part
    rw [smul_sum, smul_sum, ← sum_add_distrib]
    refine sum_congr rfl fun d _ => ?_
    rw [map_add, map_smul, map_smul, smul_add, smul_comm _ a, smul_comm _ b]
  rw [h1, top_keeps h K x htop hN j, low_keeps h K y hlow, hx, hy, smul_add, smul_comm a, smul_comm b]

/-- **LIFTING SLOWS**: if at each further point every state is at least `γ j` from light's phase, then `N` times what
light lacks of the top place is at least the sum of the gaps' squares over the points' weights. -/
theorem lifting_slows {N : ℕ} (hN : 1 ≤ N) {C : ℕ → E →L[ℂ] E} (h : Walks N C) (K : ℝ) (x : E) (c : ℂ)
    (hx : step N C K x = c • x) (γ : ℕ → ℝ) (hγ : ∀ j ∈ Ico 1 N, 0 ≤ γ j)
    (hlift : ∀ j ∈ Ico 1 N, ∀ y : E, γ j * ‖y‖ ≤ ‖step N C (K + turnTo N j) y - c • y‖) :
    (∑ j ∈ Ico 1 N, γ j ^ 2 / (2 * (1 - Real.cos (turnTo N j)))) * ‖x‖ ^ 2 ≤ N * (N * ‖x‖ ^ 2 - far N C K x) := by
  rw [line_sum hN h K x, sum_mul]
  have h1 : ∑ j ∈ Ico 1 N, γ j ^ 2 / (2 * (1 - Real.cos (turnTo N j))) * ‖x‖ ^ 2
      ≤ ∑ j ∈ Ico 1 N, ‖step N C (K + turnTo N j) x - step N C K x‖ ^ 2 / (2 * (1 - Real.cos (turnTo N j))) := by
    refine sum_le_sum fun j hj => ?_
    rw [hx, div_mul_eq_mul_div, ← mul_pow]
    have h2 := turnTo_cos hj
    have h3 := hlift j hj x
    have h4 : 0 ≤ γ j * ‖x‖ := mul_nonneg (hγ j hj) (norm_nonneg _)
    gcongr
  have h5 := sq_nonneg ‖∑ d ∈ range (N + 1), ((N : ℝ) - d : ℝ) • part C K d x‖
  linarith

/-- The same with one least gap for all the further points. -/
theorem lifting_slows_all {N : ℕ} (hN : 1 ≤ N) {C : ℕ → E →L[ℂ] E} (h : Walks N C) (K : ℝ) (x : E) (c : ℂ)
    (hx : step N C K x = c • x) (γ : ℝ) (hγ : 0 ≤ γ)
    (hlift : ∀ j ∈ Ico 1 N, ∀ y : E, γ * ‖y‖ ≤ ‖step N C (K + turnTo N j) y - c • y‖) :
    ((N : ℝ) ^ 2 - 1) / 12 * γ ^ 2 * ‖x‖ ^ 2 ≤ N * (N * ‖x‖ ^ 2 - far N C K x) := by
  have h1 := lifting_slows hN h K x c hx (fun _ => γ) (fun _ _ => hγ) hlift
  have h2 : ∑ j ∈ Ico 1 N, γ ^ 2 / (2 * (1 - Real.cos (turnTo N j))) = ((N : ℝ) ^ 2 - 1) / 12 * γ ^ 2 := by
    have h3 : ∀ j ∈ Ico 1 N,
        γ ^ 2 / (2 * (1 - Real.cos (turnTo N j))) = γ ^ 2 / 2 * (1 / (1 - Real.cos (turnTo N j))) := by
      intro j hj
      have := (turnTo_cos hj).ne'
      field_simp
    rw [sum_congr rfl h3, ← mul_sum, weight_sum hN]
    ring
  rwa [h2] at h1

/-- **THE WHOLE LINE**: a state that goes at the top speed at one momentum is carried the whole way at every other, so
no wave of it on that line is held back or given a gap. -/
theorem whole_line {N : ℕ} {C : ℕ → E →L[ℂ] E} (h : Walks N C) (K : ℝ) (x : E) (htop : far N C K x = N * ‖x‖ ^ 2)
    (θ : ℝ) : step N C (K + θ) x = z θ ^ N • step N C K x := by
  have h1 := (top_iff h K x).mp htop
  have h2 : ∀ K : ℝ, step N C K x = z K ^ N • C N x := by
    intro K
    unfold step part
    rw [sum_range_succ, sum_eq_zero fun d hd => by rw [h1 d (mem_range.mp hd), smul_zero], zero_add]
  rw [h2, h2, z_add, mul_pow, smul_smul, mul_comm]

/-- A level at the top speed is found at every further point, with one phase. -/
theorem one_cell_keeps {N : ℕ} (hN : 1 ≤ N) {C : ℕ → E →L[ℂ] E} (h : Walks N C) {ψ : ℝ → E} {ω : ℝ → ℝ} {ψ' : E}
    {ω' K : ℝ} (hψ : HasDerivAt ψ ψ' K) (hω : HasDerivAt ω ω' K) (hone : ‖ψ K‖ = 1)
    (hlev : ∀ k, step N C k (ψ k) = z (ω k) • ψ k) (htop : ω' = N) (j : ℕ) :
    step N C (K + turnTo N j) (ψ K) = z (ω K) • ψ K := by
  have h1 := level_speed h hψ hω hone hlev
  rw [top_keeps h K (ψ K) (by rw [hone, one_pow, mul_one, ← h1, htop]) hN j, hlev]

/-- **LIFTED MEANS SLOWER THAN THE HOPS**: where at one further point no state has light's phase, light is slower than
the top speed. -/
theorem lifted_is_slower {N : ℕ} (hN : 1 ≤ N) {C : ℕ → E →L[ℂ] E} (h : Walks N C) {ψ : ℝ → E} {ω : ℝ → ℝ} {ψ' : E}
    {ω' K : ℝ} (hψ : HasDerivAt ψ ψ' K) (hω : HasDerivAt ω ω' K) (hone : ‖ψ K‖ = 1)
    (hlev : ∀ k, step N C k (ψ k) = z (ω k) • ψ k) (j : ℕ)
    (hlift : ∀ y : E, step N C (K + turnTo N j) y = z (ω K) • y → y = 0) : ω' < N := by
  have h1 := level_speed h hψ hω hone hlev
  have h2 := never_faster h K (ψ K)
  rw [hone, one_pow, mul_one, ← h1] at h2
  refine lt_of_le_of_ne h2 fun h3 => ?_
  have h4 := hlift _ (one_cell_keeps hN h hψ hω hone hlev h3 j)
  rw [h4, norm_zero] at hone
  exact zero_ne_one hone

/-! ## On the record's beat -/

open CIRISHolon.StraightLine (Axis SubStep)

/-- What a level lacks of light's speed on the record's beat: three cells a beat either way, the places counted from
the lowest. -/
def short (C : ℕ → E →L[ℂ] E) (K : ℝ) (x : E) : ℝ := 1 - (far 6 C K x - 3) / 3

/-- It is twice the price counted from the lowest place. -/
theorem short_eq (C : ℕ → E →L[ℂ] E) (K : ℝ) (x : E) : short C K x = 2 * price 6 C K x := by
  unfold short price
  push_cast
  ring

/-- The cosines at the five further points of the record's beat. -/
theorem five_cos : Real.cos (turnTo 6 1) = 1 / 2 ∧ Real.cos (turnTo 6 2) = -1 / 2 ∧ Real.cos (turnTo 6 3) = -1 ∧
    Real.cos (turnTo 6 4) = -1 / 2 ∧ Real.cos (turnTo 6 5) = 1 / 2 := by
  have h3 : Real.cos (Real.pi / 3) = 1 / 2 := Real.cos_pi_div_three
  refine ⟨?_, ?_, ?_, ?_, ?_⟩
  · rw [show turnTo 6 1 = Real.pi / 3 by unfold turnTo; push_cast; ring, h3]
  · rw [show turnTo 6 2 = Real.pi - Real.pi / 3 by unfold turnTo; push_cast; ring, Real.cos_pi_sub, h3]; ring
  · rw [show turnTo 6 3 = Real.pi by unfold turnTo; push_cast; ring, Real.cos_pi]
  · rw [show turnTo 6 4 = Real.pi / 3 + Real.pi by unfold turnTo; push_cast; ring, Real.cos_add_pi, h3]; ring
  · rw [show turnTo 6 5 = 2 * Real.pi - Real.pi / 3 by unfold turnTo; push_cast; ring, Real.cos_two_pi_sub, h3]

/-- **THE SUM RULE ON THE RECORD'S BEAT.** On every axis, with any meeting after every sub-step: eighteen times what a
state lacks of light's speed is its spread and the squares at the five further points, weighted `1`, `1/3`, `1/4`,
`1/3`, `1`. -/
theorem record_sum (a : Axis) (H : Halves E) (other : SubStep → Meeting E) (met : ℕ → Meeting E) :
    ∃ C : ℕ → E →L[ℂ] E, (∀ K x, NeverFaster.beat (along a H other met 0 StraightLine.beat) K x = step 6 C K x) ∧
      Walks 6 C ∧ ∀ (K : ℝ) (x : E), ‖x‖ = 1 →
        18 * short C K x = ‖∑ d ∈ range 7, ((6 : ℝ) - d : ℝ) • part C K d x‖ ^ 2
          + (‖step 6 C (K + turnTo 6 1) x - step 6 C K x‖ ^ 2 + ‖step 6 C (K + turnTo 6 5) x - step 6 C K x‖ ^ 2)
          + (‖step 6 C (K + turnTo 6 2) x - step 6 C K x‖ ^ 2 + ‖step 6 C (K + turnTo 6 4) x - step 6 C K x‖ ^ 2) / 3
          + ‖step 6 C (K + turnTo 6 3) x - step 6 C K x‖ ^ 2 / 4 := by
  obtain ⟨C, hU, hC, -⟩ := record_price a H other met
  refine ⟨C, hU, hC, fun K x hx => ?_⟩
  have h1 := line_sum (by norm_num) hC K x
  obtain ⟨c1, c2, c3, c4, c5⟩ := five_cos
  rw [show Ico 1 6 = {1, 2, 3, 4, 5} from rfl, sum_insert (by decide), sum_insert (by decide), sum_insert (by decide),
    sum_insert (by decide), sum_singleton, c1, c2, c3, c4, c5, hx] at h1
  unfold short
  push_cast at h1
  linarith

/-- **ONE CELL A FRAME LEAVES FIVE ON EVERY AXIS.** On the record's beat, with any meeting after every sub-step, a
level that goes exactly one cell a frame is there with its one phase at all five further points. Where every state at
the five is at least `γ` from light's phase, light lacks at least `35/216` of `γ^2` of its speed. -/
theorem record_line (a : Axis) (H : Halves E) (other : SubStep → Meeting E) (met : ℕ → Meeting E) :
    ∃ C : ℕ → E →L[ℂ] E, (∀ K x, NeverFaster.beat (along a H other met 0 StraightLine.beat) K x = step 6 C K x) ∧
      Walks 6 C ∧ (∀ (K : ℝ) (x : E) (c : ℂ), ‖x‖ = 1 → step 6 C K x = c • x → short C K x = 0 →
        ∀ j : ℕ, step 6 C (K + turnTo 6 j) x = c • x) ∧
      ∀ (K : ℝ) (x : E) (c : ℂ) (γ : ℝ), ‖x‖ = 1 → step 6 C K x = c • x → 0 ≤ γ →
        (∀ j ∈ Ico 1 6, ∀ y : E, γ * ‖y‖ ≤ ‖step 6 C (K + turnTo 6 j) y - c • y‖) → 35 / 216 * γ ^ 2 ≤ short C K x := by
  obtain ⟨C, hU, hC, -⟩ := record_price a H other met
  refine ⟨C, hU, hC, fun K x c hx hl hs j => ?_, fun K x c γ hx hl hγ hlift => ?_⟩
  · rw [← hl]
    refine top_keeps hC K x ?_ (by norm_num) j
    unfold short at hs
    rw [hx]
    push_cast
    linarith
  · have h1 := lifting_slows_all (by norm_num) hC K x c hl γ hγ hlift
    unfold short
    rw [hx] at h1
    push_cast at h1
    linarith

/-! ## The record's mass step -/

/-- **A mass stands the level off light's line.** The record's step for a thing and its mirror has the levels `cos Φ =
cos ω * cos m`, with `ω` the free beat's phase and `m` the mass at that wave (`MirrorCarrier.lean`). Near light's
point, where `ω` is under a quarter turn, any mass at all puts the level above `ω`. -/
theorem mass_stands_above {ω m Φ : ℝ} (h0 : 0 ≤ ω) (h1 : ω < Real.pi / 2) (hm : Real.cos m < 1)
    (hΦ : 0 ≤ Φ) (h : Real.cos Φ = Real.cos ω * Real.cos m) : ω < Φ := by
  have h2 : 0 < Real.cos ω := Real.cos_pos_of_mem_Ioo ⟨by linarith [Real.pi_pos], h1⟩
  have h3 : Real.cos Φ < Real.cos ω := by rw [h]; nlinarith
  by_contra hle
  have h4 := Real.cos_le_cos_of_nonneg_of_le_pi hΦ (by linarith [Real.pi_pos]) (not_lt.mp hle)
  linarith

/-- **SO SOME WAVE OUTRUNS LIGHT.** Along an axis the free beat's phase is `3 k`, one cell a frame. Where the level
starts at light's point and there is a mass at one wave `k` within a sixth of `pi`, some wave between goes faster than
three cells a beat. A step of finite reach has no such wave (`NeverFaster.never_faster`), so a mass step of this form
is no step of finite reach, whatever the mass is. -/
theorem mass_outruns {Φ m : ℝ → ℝ} {k : ℝ} (hk : 0 < k) (hk' : 3 * k < Real.pi / 2) (h0 : Φ 0 = 0) (hΦ : 0 ≤ Φ k)
    (hlev : Real.cos (Φ k) = Real.cos (3 * k) * Real.cos (m k)) (hm : Real.cos (m k) < 1)
    (hc : ContinuousOn Φ (Set.Icc 0 k)) (hd : DifferentiableOn ℝ Φ (Set.Ioo 0 k)) :
    ∃ x ∈ Set.Ioo 0 k, 3 < deriv Φ x := by
  obtain ⟨x, hx, h⟩ := exists_deriv_eq_slope Φ hk hc hd
  refine ⟨x, hx, ?_⟩
  rw [h, h0, sub_zero, sub_zero, lt_div_iff₀ hk]
  exact mass_stands_above (by linarith) hk' hm hΦ hlev

/-! ## Planted false forms -/

/- PLANTED FALSE (must fail): the further points alone make up what the state lacks, with no spread.
theorem no_spread_planted {N : ℕ} (hN : 1 ≤ N) {C : ℕ → E →L[ℂ] E} (h : Walks N C) (K : ℝ) (x : E) :
    N * (N * ‖x‖ ^ 2 - far N C K x)
      = ∑ j ∈ Ico 1 N, ‖step N C (K + turnTo N j) x - step N C K x‖ ^ 2 / (2 * (1 - Real.cos (turnTo N j))) := by
  with_reducible exact line_sum hN h K x
-/

/- PLANTED FALSE (must fail): light at the top speed keeps its phase at every momentum of the line.
theorem every_momentum_planted {N : ℕ} {C : ℕ → E →L[ℂ] E} (h : Walks N C) (K : ℝ) (x : E)
    (htop : far N C K x = N * ‖x‖ ^ 2) (θ : ℝ) : step N C (K + θ) x = step N C K x := by
  with_reducible exact whole_line h K x htop θ
-/

/- PLANTED FALSE (must fail): the two stay met when only one of them goes at the top speed.
theorem one_of_two_planted {N : ℕ} (hN : 1 ≤ N) {C : ℕ → E →L[ℂ] E} (h : Walks N C) (K : ℝ) (x y : E) (c : ℂ)
    (hx : step N C K x = c • x) (hy : step N C K y = c • y) (htop : far N C K x = N * ‖x‖ ^ 2)
    (a b : ℂ) (j : ℕ) : step N C (K + turnTo N j) (a • x + b • y) = c • (a • x + b • y) := by
  with_reducible exact both_ways hN h K x y c hx hy htop htop a b j
-/

/- PLANTED FALSE (must fail): the further points' weights add up to half as much.
theorem half_weight_planted {N : ℕ} (hN : 1 ≤ N) :
    ∑ j ∈ Ico 1 N, 1 / (1 - Real.cos (turnTo N j)) = ((N : ℝ) ^ 2 - 1) / 12 := by
  with_reducible exact weight_sum hN
-/

/- PLANTED FALSE (must fail): lifting costs twice the squares of the gaps.
theorem twice_planted {N : ℕ} (hN : 1 ≤ N) {C : ℕ → E →L[ℂ] E} (h : Walks N C) (K : ℝ) (x : E) (c : ℂ)
    (hx : step N C K x = c • x) (γ : ℝ) (hγ : 0 ≤ γ)
    (hlift : ∀ j ∈ Ico 1 N, ∀ y : E, γ * ‖y‖ ≤ ‖step N C (K + turnTo N j) y - c • y‖) :
    ((N : ℝ) ^ 2 - 1) / 6 * γ ^ 2 * ‖x‖ ^ 2 ≤ N * (N * ‖x‖ ^ 2 - far N C K x) := by
  with_reducible exact lifting_slows_all hN h K x c hx γ hγ hlift
-/

/- PLANTED FALSE (must fail): a level's speed has no part in it, and every level is found at the further points.
theorem any_speed_planted {N : ℕ} (hN : 1 ≤ N) {C : ℕ → E →L[ℂ] E} (h : Walks N C) {ψ : ℝ → E} {ω : ℝ → ℝ} {ψ' : E}
    {ω' K : ℝ} (hψ : HasDerivAt ψ ψ' K) (hω : HasDerivAt ω ω' K) (hone : ‖ψ K‖ = 1)
    (hlev : ∀ k, step N C k (ψ k) = z (ω k) • ψ k) (j : ℕ) :
    step N C (K + turnTo N j) (ψ K) = z (ω K) • ψ K := by
  with_reducible exact one_cell_keeps hN h hψ hω hone hlev rfl j
-/

/- PLANTED FALSE (must fail): what a level lacks of light's speed is the price counted from the lowest place.
theorem same_price_planted (C : ℕ → E →L[ℂ] E) (K : ℝ) (x : E) : short C K x = price 6 C K x := by
  with_reducible exact short_eq C K x
-/

/- PLANTED FALSE (must fail): on the record's beat lifting all five costs twice as much.
theorem record_twice_planted (a : Axis) (H : Halves E) (other : SubStep → Meeting E) (met : ℕ → Meeting E) :
    ∃ C : ℕ → E →L[ℂ] E, (∀ K x, NeverFaster.beat (along a H other met 0 StraightLine.beat) K x = step 6 C K x) ∧
      Walks 6 C ∧ (∀ (K : ℝ) (x : E) (c : ℂ), ‖x‖ = 1 → step 6 C K x = c • x → short C K x = 0 →
        ∀ j : ℕ, step 6 C (K + turnTo 6 j) x = c • x) ∧
      ∀ (K : ℝ) (x : E) (c : ℂ) (γ : ℝ), ‖x‖ = 1 → step 6 C K x = c • x → 0 ≤ γ →
        (∀ j ∈ Ico 1 6, ∀ y : E, γ * ‖y‖ ≤ ‖step 6 C (K + turnTo 6 j) y - c • y‖) →
          35 / 108 * γ ^ 2 ≤ short C K x := by
  with_reducible exact record_line a H other met
-/

/- PLANTED FALSE (must fail): some wave outruns light with no mass anywhere.
theorem no_mass_planted {Φ m : ℝ → ℝ} {k : ℝ} (hk : 0 < k) (hk' : 3 * k < Real.pi / 2) (h0 : Φ 0 = 0) (hΦ : 0 ≤ Φ k)
    (hlev : Real.cos (Φ k) = Real.cos (3 * k) * Real.cos (m k)) (hm : Real.cos (m k) = 1)
    (hc : ContinuousOn Φ (Set.Icc 0 k)) (hd : DifferentiableOn ℝ Φ (Set.Ioo 0 k)) :
    ∃ x ∈ Set.Ioo 0 k, 3 < deriv Φ x := by
  with_reducible exact mass_outruns hk hk' h0 hΦ hlev hm hc hd
-/

end

end CIRISHolon.LightLine
