import CIRISHolon.Spread

namespace CIRISHolon.Spread

open Real MeasureTheory ProbabilityTheory Finset
open scoped NNReal ENNReal

/-- **For a stiff turning the count's free energy goes as the root of the spring.** It is `h`, the
    zero-point word in `kT`, less `ln 2h`, with `ln (1 − exp (−2h))` added, which dies as `h` grows. -/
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
    ring
  unfold Count.free
  rw [e1, Real.log_div (mul_pos (Real.exp_pos h) hx).ne' (mul_pos two_pos hh).ne',
    Real.log_mul (Real.exp_pos h).ne' hx.ne', Real.log_exp]
  ring

/-- The count's free energy lies under `h − ln 2h`, the zero-point word less the classical part. -/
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

/-- The count's free energy of two summed springs is at most the sum of the two, where a spring is
    0 as well. -/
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

/-- **At every frequency and temperature, a molecule with two neighbours or more, each giving a
    spring over 0: the count's free energy of its summed springs is less than the sum of its pairs'
    free energies.** -/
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

end CIRISHolon.Spread
