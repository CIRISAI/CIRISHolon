/-
CIRISHolon.ThirdShare: one read on three copies, and what one copy holds.

The walk read at its own steps holds three identical copies of every word, and one read
sits on one class of sites (`ForcedThree`, `OneClass`; KEYSTONE-1, campaign 129). On the
three copies the read's rates are the matrix `Locks.rate Γ l`: rank one, with the whole
rate `Γ` on the class vector (`Locks.rate_rank_one`, `Locks.rate_class_vector`). This file
reads off the share of one copy, and the coupling that goes with a share.

Everything here is exact. Which word of the world is read as one copy and which as the
whole class is the business of a run (`conformance/unify/THIRD_SHARE.md`), not of this file.

PROVED.

  * `omega_normSq`          The cube root of unity has length one.
  * `copy_holds_third`      For every class `l` and every copy `a`, what the read takes
                            from that copy alone is `Γ / 3`.
  * `thirds_make_whole`     The three copies' rates add to `Γ`: the trace is the whole.
  * `entries_alike`         Every entry of the rate matrix has the same squared size,
                            `|Γ|² / 9`: the democratic form, whichever class the read is on.
  * `class_weight_third`    The class vector of length one has weight `1/3` on each copy.
  * `class_occupancy_thrice`
                            A plane inside one class of three fills that class three times
                            as densely as it fills the whole lattice: KEYSTONE-1's `3 f`.
  * `third_coupling`        A rate is a squared coupling. The coupling whose square is a
                            third of `y ^ 2` is `y / sqrt 3`.
  * `three_thirds_unit`     Three copies at `1 / sqrt 3` make the unit: `3 (1/sqrt 3)^2 = 1`.
  * `whole_over_copy`       The whole's coupling is `sqrt 3` times one copy's, and the
                            square of that factor is `3`.
  * `root_three_window`     `1.7320 < sqrt 3 < 1.7321`.
  * `third_root_window`     `0.5773 < 1 / sqrt 3 < 0.5774`.

Credit: the democratic mass matrix and its heavy vector `(1, 1, 1) / sqrt 3` are Harari,
Haut and Weyers (1978), Fritzsch (1978, 1979) and Koide (1983), a convergent finding; the
walk supplies where the three and the one read come from.
-/
import Mathlib.Data.Real.Sqrt
import Mathlib.LinearAlgebra.Matrix.Trace
import Mathlib.Tactic
import CIRISHolon.Locks

namespace CIRISHolon.ThirdShare

open CIRISHolon

/-- The cube root of unity has length one. -/
theorem omega_normSq : Complex.normSq Locks.omega = 1 := by
  have h3 : Complex.normSq Locks.omega ^ 3 = 1 := by
    rw [← map_pow, Locks.omega_cube, map_one]
  have h0 : 0 ≤ Complex.normSq Locks.omega := Complex.normSq_nonneg _
  have key : (Complex.normSq Locks.omega - 1)
      * (Complex.normSq Locks.omega ^ 2 + Complex.normSq Locks.omega + 1) = 0 := by
    have e : (Complex.normSq Locks.omega - 1)
        * (Complex.normSq Locks.omega ^ 2 + Complex.normSq Locks.omega + 1)
        = Complex.normSq Locks.omega ^ 3 - 1 := by ring
    rw [e, h3, sub_self]
  rcases mul_eq_zero.mp key with h | h
  · linarith
  · nlinarith [sq_nonneg (Complex.normSq Locks.omega)]

/-- Every power of the cube root of unity has length one. -/
theorem omega_pow_normSq (n : ℕ) : Complex.normSq (Locks.omega ^ n) = 1 := by
  rw [map_pow, omega_normSq, one_pow]

/-- **One copy holds a third.** For every class `l` the read sits on, and every copy `a`,
    what the read takes from that copy alone is `Γ / 3`. -/
theorem copy_holds_third (Γ : ℂ) (l : ℕ) (a : Fin 3) : Locks.rate Γ l a a = Γ / 3 := by
  have h : Locks.omega ^ (l * a.val) * Locks.omega ^ (2 * l * a.val) = 1 := by
    rw [← pow_add, show l * a.val + 2 * l * a.val = 3 * (l * a.val) by ring, pow_mul,
      Locks.omega_cube, one_pow]
  simp only [Locks.rate, Matrix.of_apply]
  rw [mul_assoc, h, mul_one]

/-- **Three thirds make the whole.** The three copies' rates add to `Γ`, the one nonzero
    rate of the read (`Locks.rate_class_vector`). -/
theorem thirds_make_whole (Γ : ℂ) (l : ℕ) : (Locks.rate Γ l).trace = Γ := by
  rw [Matrix.trace, Fin.sum_univ_three]
  simp only [Matrix.diag_apply, copy_holds_third]
  ring

/-- **Every entry is the same size.** For every class, each entry of the rate matrix on
    the three copies has squared size `|Γ|² / 9`: the democratic form. -/
theorem entries_alike (Γ : ℂ) (l : ℕ) (a b : Fin 3) :
    Complex.normSq (Locks.rate Γ l a b) = Complex.normSq Γ / 9 := by
  simp only [Locks.rate, Matrix.of_apply]
  rw [map_mul, map_mul, omega_pow_normSq, omega_pow_normSq, map_div₀]
  have h3 : Complex.normSq (3 : ℂ) = 9 := by
    rw [show (3 : ℂ) = ((3 : ℝ) : ℂ) by norm_num, Complex.normSq_ofReal]; norm_num
  rw [h3]; ring

/-- **The class vector has a third of its weight on each copy.** The heavy state of the
    class `l`, taken at length one, is `ω^(l a) / sqrt 3` on the copy `a`. -/
theorem class_weight_third (l : ℕ) (a : Fin 3) :
    Complex.normSq (Locks.omega ^ (l * a.val) / ((Real.sqrt 3 : ℝ) : ℂ)) = 1 / 3 := by
  rw [map_div₀, omega_pow_normSq, Complex.normSq_ofReal, Real.mul_self_sqrt (by norm_num)]

/-- **KEYSTONE-1's `3 f`.** A plane of `p` sites inside one class of `n` sites, on a lattice
    of three such classes, fills its class three times as densely as it fills the lattice. -/
theorem class_occupancy_thrice (p n : ℚ) (hn : n ≠ 0) : p / n = 3 * (p / (3 * n)) := by
  field_simp
  ring

/-- **The coupling of a third.** A rate is a squared coupling. If the whole's coupling is
    `y` and one copy's is `c`, both taken non-negative, and the copy's rate is a third of
    the whole's, then `c = y / sqrt 3`. -/
theorem third_coupling (y c : ℝ) (hy : 0 ≤ y) (hc : 0 ≤ c) (h : c ^ 2 = y ^ 2 / 3) :
    c = y / Real.sqrt 3 := by
  have hd : 0 ≤ y / Real.sqrt 3 := div_nonneg hy (Real.sqrt_nonneg 3)
  have hsq : (y / Real.sqrt 3) ^ 2 = y ^ 2 / 3 := by
    rw [div_pow, Real.sq_sqrt (by norm_num : (0 : ℝ) ≤ 3)]
  have e : (c - y / Real.sqrt 3) * (c + y / Real.sqrt 3) = 0 := by
    have e2 : (c - y / Real.sqrt 3) * (c + y / Real.sqrt 3)
        = c ^ 2 - (y / Real.sqrt 3) ^ 2 := by ring
    rw [e2, h, hsq, sub_self]
  rcases mul_eq_zero.mp e with h1 | h1
  · linarith
  · linarith

/-- **Three thirds at the unit.** Three copies, each at the coupling `1 / sqrt 3`, hold
    squared couplings that add to one. -/
theorem three_thirds_unit : 3 * (1 / Real.sqrt 3) ^ 2 = 1 := by
  rw [div_pow, one_pow, Real.sq_sqrt (by norm_num : (0 : ℝ) ≤ 3)]
  norm_num

/-- **The whole over one copy.** The whole's coupling is `sqrt 3` times one copy's, and
    the square of that factor is `3`. -/
theorem whole_over_copy (y : ℝ) :
    y = Real.sqrt 3 * (y / Real.sqrt 3) ∧ Real.sqrt 3 ^ 2 = 3 := by
  have hne : Real.sqrt 3 ≠ 0 := by positivity
  refine ⟨?_, Real.sq_sqrt (by norm_num)⟩
  field_simp

/-- `1.7320 < sqrt 3 < 1.7321`. -/
theorem root_three_window : (1.7320 : ℝ) < Real.sqrt 3 ∧ Real.sqrt 3 < (1.7321 : ℝ) := by
  have hs : Real.sqrt 3 ^ 2 = 3 := Real.sq_sqrt (by norm_num)
  have h3 : (0 : ℝ) < Real.sqrt 3 := Real.sqrt_pos.mpr (by norm_num)
  constructor <;> nlinarith

/-- `0.5773 < 1 / sqrt 3 < 0.5774`. -/
theorem third_root_window :
    (0.5773 : ℝ) < 1 / Real.sqrt 3 ∧ 1 / Real.sqrt 3 < (0.5774 : ℝ) := by
  have hs : Real.sqrt 3 * Real.sqrt 3 = 3 := Real.mul_self_sqrt (by norm_num)
  have h3 : (0 : ℝ) < Real.sqrt 3 := Real.sqrt_pos.mpr (by norm_num)
  have e : 1 / Real.sqrt 3 = Real.sqrt 3 / 3 := by
    rw [div_eq_div_iff (ne_of_gt h3) (by norm_num)]
    linarith
  obtain ⟨lo, hi⟩ := root_three_window
  rw [e]
  constructor <;> linarith

end CIRISHolon.ThirdShare
