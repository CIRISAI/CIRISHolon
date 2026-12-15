import CIRISHolon.CollectiveResponse

namespace CIRISHolon.PairReturn
open Finset
noncomputable section

/-- At any position of a returning path the depth is bounded by the
    number of transfers both before and after it. -/
theorem return_length (d : ℕ → ℕ) (n k : ℕ) (hk : k ≤ n)
    (start : d 0 = 0) (finish : d n = 0)
    (step : ∀ i < n, d (i+1) ≤ d i + 1 ∧ d i ≤ d (i+1) + 1) :
    2 * d k ≤ n := by
  have reach (a b : ℕ) (hab : a ≤ b) (hb : b ≤ n) :
      d b ≤ d a + (b-a) ∧ d a ≤ d b + (b-a) := by
    induction b, hab using Nat.le_induction with
    | base => simp
    | succ b h ih =>
      have := ih (by omega)
      have := step b (by omega)
      omega
  have left := reach 0 k (Nat.zero_le _) hk
  have right := reach k n hk le_rfl
  omega

/-- The positive-vector upper bound used on the Gram matrix of the
    transfer incidence majorant. No eigenvector convergence is needed. -/
theorem weighted_rows {ι : Type*} [Fintype ι] (C : ι → ι → ℝ) (w x : ι → ℝ) (ρ : ℝ)
    (symm : ∀ i j, C i j = C j i) (pos : ∀ i, 0 < w i)
    (nonneg : ∀ i j, 0 ≤ C i j)
    (rows : ∀ i, ∑ j, C i j * w j ≤ ρ * w i) :
    ∑ i, ∑ j, C i j * x i * x j ≤ ρ * ∑ i, (x i)^2 := by
  let term (i j : ι) := C i j * w j * ((x i)^2 / w i)
  have one (i j : ι) : 2 * (C i j * x i * x j) ≤ term i j + term j i := by
    have hi := pos i
    have hj := pos j
    have h := mul_nonneg (nonneg i j) (sq_nonneg (x i * w j - x j * w i))
    unfold term
    rw [symm j i]
    field_simp
    rw [le_div_iff₀ (mul_pos hi hj)]
    linarith only [h]
  have total : ∑ i, ∑ j, term i j ≤ ρ * ∑ i, (x i)^2 := by
    rw [mul_sum]
    refine sum_le_sum ?_
    intro i _
    unfold term
    rw [← sum_mul]
    refine (mul_le_mul_of_nonneg_right (rows i) (div_nonneg (sq_nonneg _) (pos i).le)).trans_eq ?_
    have := pos i
    field_simp
    ring
  have twice : 2 * (∑ i, ∑ j, C i j * x i * x j) ≤
      ∑ i, ∑ j, (term i j + term j i) := by
    simp only [mul_sum]
    exact sum_le_sum fun i _ => sum_le_sum fun j _ => one i j
  have flip : ∑ i, ∑ j, term j i = ∑ i, ∑ j, term i j := sum_comm
  simp only [sum_add_distrib, flip] at twice
  linarith

end
end CIRISHolon.PairReturn

#print axioms CIRISHolon.PairReturn.return_length
#print axioms CIRISHolon.PairReturn.weighted_rows
