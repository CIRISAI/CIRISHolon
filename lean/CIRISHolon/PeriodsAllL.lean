/-
CIRISHolon.PeriodsAllL: the period set on every grid, the part that is proved for every `L`, and the census table
at `L = 32` (DISC-02, DISC-02-count; paper I, DISC-02; original paper 2, Theorems t:periods and t:axis).

On the grid `k_j = 2 π n_j / L` the frame's first return time is `HasPeriod (phase k₀ k₁ k₂)`.

PROVED, for every `L`:

  * `divisor_occurs`    every divisor `r` of `L` is the first return time of a mode of the `L`-grid (the axis mode
                        `n = (L / r, 0, 0)`).
  * `three_six_occur`   when `8 ∣ L`, 3 and 6 are first return times, at `(π/4, π/4, π)` and `(π/4, π/4, 0)`
                        (`n = (L/8, L/8, L/2)` and `(L/8, L/8, 0)`), whether or not `3 ∣ L`.

PROVED, at `L = 32` (the finite part of the all-`L` statement):

  * `period_set_32`     the first return times on the 32-grid are exactly the divisors of 32 together with 3 and 6
                        (from `Periods.periods_32`).
  * `table_32`          the paper's multiplicity table (`tableCount`: odd grids `1` and `3 φ(r)`; even grids `4`,
                        `4`, `L³ - (L-2)³` at 4 when `4 ∣ L`, `12 φ(r)` at other divisors; `+48` at 3 and at 6 when
                        `8 ∣ L`) is the census of the 32-grid at every `r`.

That no other period occurs on a general grid (paper I: outside 1, 2, 3, 4, 6 two momenta lie in `{0, π}`, the
valuation argument and the referee's axis proof) is `PeriodsEveryL.exclusion` and `PeriodsEveryL.on_axis_of_period`.
The multiplicity table is checked here at `L = 32`, and holds on every grid by `PeriodsCount.table_every_L`.
-/
import CIRISHolon.Periods

namespace CIRISHolon.PeriodsAllL

open Real CIRISHolon.StraightLine CIRISHolon.Periods

noncomputable section

/-- The momentum of index `m` on the grid of `L`. -/
def latL (L m : ℕ) : ℝ := 2 * π * (m : ℝ) / L

/-- `r` is the first return time of some mode of the `L`-grid. -/
def PeriodOn (L r : ℕ) : Prop :=
  ∃ n : Fin L × Fin L × Fin L,
    HasPeriod (phase (latL L n.1) (latL L n.2.1) (latL L n.2.2)) r

theorem latL_zero (L : ℕ) : latL L 0 = 0 := by simp [latL]

theorem latL_div (L r : ℕ) (hL : 0 < L) (hr : r ∣ L) (hr0 : 0 < r) : latL L (L / r) = 2 * π / r := by
  unfold latL
  rw [Nat.cast_div hr (by exact_mod_cast hr0.ne')]
  have hL' : (L : ℝ) ≠ 0 := by exact_mod_cast hL.ne'
  have hr' : (r : ℝ) ≠ 0 := by exact_mod_cast hr0.ne'
  field_simp

/-- **Every divisor of `L` occurs.** -/
theorem divisor_occurs (L r : ℕ) (hL : 0 < L) (hr : r ∣ L) : PeriodOn L r := by
  have hr0 : 0 < r := Nat.pos_of_dvd_of_pos hr hL
  have hlt : L / r < L ∨ r = 1 := by
    rcases Nat.lt_or_ge 1 r with h | h
    · exact Or.inl (Nat.div_lt_self hL h)
    · exact Or.inr (by omega)
  rcases hlt with hlt | rfl
  · refine ⟨(⟨L / r, hlt⟩, ⟨0, hL⟩, ⟨0, hL⟩), ?_⟩
    simp only
    rw [latL_div L r hL hr hr0, latL_zero, phase_period_iff]
    have h2 : 2 ≤ r := by
      by_contra h; push_neg at h
      have : r = 1 := by omega
      subst this; simp at hlt
    refine ⟨hr0, 1, Nat.coprime_one_left r, by omega, ?_⟩
    simp [frameCos]
  · refine ⟨(⟨0, hL⟩, ⟨0, hL⟩, ⟨0, hL⟩), ?_⟩
    simp only [latL_zero]
    rw [phase_period_iff]
    exact ⟨one_pos, 0, by norm_num, by norm_num, by simp [frameCos]⟩

theorem cos_pi_four_sq : cos (π / 4) ^ 2 = 1 / 2 := by
  rw [cos_pi_div_four, div_pow, sq_sqrt (by norm_num : (0 : ℝ) ≤ 2)]; norm_num

/-- **3 and 6 occur when `8 ∣ L`.** -/
theorem three_six_occur (L : ℕ) (hL : 0 < L) (h8 : 8 ∣ L) : PeriodOn L 3 ∧ PeriodOn L 6 := by
  have h2 : 2 ∣ L := Nat.dvd_trans (by norm_num) h8
  have e8 : latL L (L / 8) = π / 4 := by rw [latL_div L 8 hL h8 (by norm_num)]; push_cast; ring
  have e2 : latL L (L / 2) = π := by rw [latL_div L 2 hL h2 (by norm_num)]; push_cast; ring
  have l8 : L / 8 < L := Nat.div_lt_self hL (by norm_num)
  have l2 : L / 2 < L := Nat.div_lt_self hL (by norm_num)
  have c3 : cos (2 * π * (1 : ℕ) / (3 : ℕ)) = -(1 / 2) := by
    have : 2 * π * ((1 : ℕ) : ℝ) / ((3 : ℕ) : ℝ) = π - π / 3 := by push_cast; ring
    rw [this, cos_pi_sub, cos_pi_div_three]
  have c6 : cos (2 * π * (1 : ℕ) / (6 : ℕ)) = 1 / 2 := by
    have : 2 * π * ((1 : ℕ) : ℝ) / ((6 : ℕ) : ℝ) = π / 3 := by push_cast; ring
    rw [this, cos_pi_div_three]
  constructor
  · refine ⟨(⟨L / 8, l8⟩, ⟨L / 8, l8⟩, ⟨L / 2, l2⟩), ?_⟩
    simp only
    rw [e8, e2, phase_period_iff]
    refine ⟨by norm_num, 1, by norm_num, by norm_num, ?_⟩
    rw [c3, frameCos, cos_pi, ← sq, cos_pi_four_sq]; norm_num
  · refine ⟨(⟨L / 8, l8⟩, ⟨L / 8, l8⟩, ⟨0, hL⟩), ?_⟩
    simp only
    rw [e8, latL_zero, phase_period_iff]
    refine ⟨by norm_num, 1, by norm_num, by norm_num, ?_⟩
    rw [c6, frameCos, cos_zero, mul_one, ← sq, cos_pi_four_sq]

/-- On the 32-grid `latL` is `StraightLine.lat`. -/
theorem latL_32 (m : ℕ) : latL 32 m = lat (m : ℤ) := by simp [latL, lat]

/-- `PeriodOn 32` is a nonzero census count. -/
theorem periodOn_32_iff (r : ℕ) : PeriodOn 32 r ↔ modesOfPeriod r ≠ 0 := by
  classical
  unfold PeriodOn modesOfPeriod
  rw [Ne, Finset.card_eq_zero, Finset.filter_eq_empty_iff]
  simp only [latL_32, Int.cast_natCast, not_forall, not_not, Finset.mem_univ, exists_prop, true_and]

/-- **The period set of the 32-grid**: the divisors of 32, and 3 and 6. -/
theorem period_set_32 (r : ℕ) : PeriodOn 32 r ↔ r ∣ 32 ∨ r = 3 ∨ r = 6 := by
  obtain ⟨h1, h2, h3, h4, h6, h8, h16, h32, h0⟩ := periods_32
  rw [periodOn_32_iff]
  by_cases hr : r ∈ ({1, 2, 3, 4, 6, 8, 16, 32} : Finset ℕ)
  · simp only [Finset.mem_insert, Finset.mem_singleton] at hr
    rcases hr with rfl | rfl | rfl | rfl | rfl | rfl | rfl | rfl <;> simp_all <;> decide
  · rw [h0 r hr]
    simp only [Finset.mem_insert, Finset.mem_singleton, not_or] at hr
    simp only [ne_eq, not_true_eq_false, false_iff, not_or]
    refine ⟨?_, hr.2.2.1, hr.2.2.2.2.1⟩
    intro hd
    have : r ∈ Nat.divisors 32 := Nat.mem_divisors.mpr ⟨hd, by norm_num⟩
    have hdiv : Nat.divisors 32 = {1, 2, 4, 8, 16, 32} := by decide
    rw [hdiv] at this
    simp only [Finset.mem_insert, Finset.mem_singleton] at this
    omega

/-- The paper's multiplicity table: the number of modes of the `L`-grid with first return time `r`. -/
def tableCount (L r : ℕ) : ℕ :=
  (if L % 2 = 1 then (if r = 1 then 1 else if r ∣ L then 3 * Nat.totient r else 0)
   else (if r = 1 ∨ r = 2 then 4
     else if r = 4 ∧ 4 ∣ L then L ^ 3 - (L - 2) ^ 3
     else if r ∣ L then 12 * Nat.totient r else 0))
  + (if 8 ∣ L ∧ (r = 3 ∨ r = 6) then 48 else 0)

/-- **The table is the census of the 32-grid**, at every `r`. -/
theorem table_32 (r : ℕ) : modesOfPeriod r = tableCount 32 r := by
  obtain ⟨h1, h2, h3, h4, h6, h8, h16, h32, h0⟩ := periods_32
  by_cases hr : r ∈ ({1, 2, 3, 4, 6, 8, 16, 32} : Finset ℕ)
  · simp only [Finset.mem_insert, Finset.mem_singleton] at hr
    rcases hr with rfl | rfl | rfl | rfl | rfl | rfl | rfl | rfl <;> simp_all [tableCount] <;> decide
  · rw [h0 r hr]
    simp only [Finset.mem_insert, Finset.mem_singleton, not_or] at hr
    have hnd : ¬ r ∣ 32 := by
      intro hd
      have : r ∈ Nat.divisors 32 := Nat.mem_divisors.mpr ⟨hd, by norm_num⟩
      have hdiv : Nat.divisors 32 = {1, 2, 4, 8, 16, 32} := by decide
      rw [hdiv] at this
      simp only [Finset.mem_insert, Finset.mem_singleton] at this
      omega
    simp [tableCount, hnd, hr.1, hr.2.1, hr.2.2.1, hr.2.2.2.1, hr.2.2.2.2.1]

end

end CIRISHolon.PeriodsAllL
