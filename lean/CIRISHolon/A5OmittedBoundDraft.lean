import CIRISHolon.PairReturn

/-!
# A5 draft: the omitted pair-transfer layer, bounded from counts (NOT imported by the root)

Stake: `conformance/unify/A5_OMITTED_BOUND_STAKE.md`. A draft, kept out of `lean/CIRISHolon.lean`
so CI's library build does not see it; built here alone with
`lake env lean CIRISHolon/A5OmittedBoundDraft.lean`. Unreviewed.

What is here, and what is not:
* `row_col_norm` (the Schur test): a nonnegative map from layer `j` (index `ι`) to layer `j+1`
  (index `κ`) whose every row sum is at most `R` and every column sum at most `C` has
  `‖M x‖² ≤ R C ‖x‖²`. Its hypotheses are SUMS, so an upper bound on each sum, from counts, is
  enough; nothing needs the list of layer `j+1` stored. This is the step A5 puts in place of the
  six weighted trials on `Mᵀ M`, which need layer `j+1` built (`engine/kernel/pair_depth.mjs:62`).
* `dominate`: an entrywise larger nonnegative map gives a larger bound (the count majorant).
* `product_mono`, `return_bound_mono`: the depth product `(2T)^(2d+2) ∏ h_j² / (2d+2)!` capped at 2
  does not decrease when each `h_j` is replaced by a larger `ĥ_j`.
* `nine_from_one`: the nine components share one base number times `1`, `12 beats`, `(12 beats)²`;
  the joint release `every component ≤ ε` is decided by the second-derivative one.
* NOT here: the Duhamel inequality (omitted contribution ≤ the depth product), the claim that the
  labelled majorant dominates the kernel's transfer norm, and the closed-form count functions
  themselves. Those are argued in `RCA_PAIR_RETURN1_RESULTS.md:45-84` (taken as generated) and
  in the stake's section 3; the stake says which later task owes them.
-/

namespace CIRISHolon.A5OmittedBound
open Finset
noncomputable section

/-- The Schur test, from sums only. `M k i`: the weight from source orbit `i` (layer `j`) to
    destination orbit `k` (layer `j+1`). -/
theorem row_col_norm {ι κ : Type*} [Fintype ι] [Fintype κ]
    (M : κ → ι → ℝ) (R C : ℝ) (x : ι → ℝ)
    (nonneg : ∀ k i, 0 ≤ M k i) (hR : 0 ≤ R)
    (rows : ∀ k, ∑ i, M k i ≤ R)
    (cols : ∀ i, ∑ k, M k i ≤ C) :
    ∑ k, (∑ i, M k i * x i)^2 ≤ R * C * ∑ i, (x i)^2 := by
  have one (k : κ) : (∑ i, M k i * x i)^2 ≤ R * ∑ i, M k i * (x i)^2 := by
    have cs := sum_sq_le_sum_mul_sum_of_sq_eq_mul (s := univ) (r := fun i => M k i * x i)
      (f := fun i => M k i) (g := fun i => M k i * (x i)^2)
      (fun i _ => nonneg k i) (fun i _ => mul_nonneg (nonneg k i) (sq_nonneg _))
      (fun i _ => by ring)
    refine cs.trans ?_
    exact mul_le_mul_of_nonneg_right (rows k)
      (sum_nonneg fun i _ => mul_nonneg (nonneg k i) (sq_nonneg _))
  calc ∑ k, (∑ i, M k i * x i)^2 ≤ ∑ k, R * ∑ i, M k i * (x i)^2 := sum_le_sum fun k _ => one k
    _ = R * ∑ i, (x i)^2 * ∑ k, M k i := by
        rw [← mul_sum, sum_comm]
        congr 1
        refine sum_congr rfl fun i _ => ?_
        rw [mul_sum]
        exact sum_congr rfl fun k _ => by ring
    _ ≤ R * ∑ i, (x i)^2 * C := by
        refine mul_le_mul_of_nonneg_left (sum_le_sum fun i _ => ?_) hR
        exact mul_le_mul_of_nonneg_left (cols i) (sq_nonneg _)
    _ = R * C * ∑ i, (x i)^2 := by rw [← sum_mul]; ring

/-- A count majorant: an entrywise larger nonnegative map has larger row and column sums, so the
    Schur bound of the majorant bounds the map. -/
theorem dominate {ι κ : Type*} [Fintype ι] [Fintype κ]
    (M Mbar : κ → ι → ℝ) (R C : ℝ) (x : ι → ℝ)
    (nonneg : ∀ k i, 0 ≤ M k i) (le : ∀ k i, M k i ≤ Mbar k i) (hR : 0 ≤ R)
    (rows : ∀ k, ∑ i, Mbar k i ≤ R)
    (cols : ∀ i, ∑ k, Mbar k i ≤ C) :
    ∑ k, (∑ i, M k i * x i)^2 ≤ R * C * ∑ i, (x i)^2 :=
  row_col_norm M R C x nonneg hR
    (fun k => (sum_le_sum fun i _ => le k i).trans (rows k))
    (fun i => (sum_le_sum fun k _ => le k i).trans (cols i))

/-- Replacing each layer norm by a larger one does not decrease the squared product. -/
theorem product_mono (d : ℕ) (h hhat : ℕ → ℝ)
    (pos : ∀ j ≤ d, 0 ≤ h j) (le : ∀ j ≤ d, h j ≤ hhat j) :
    ∏ j ∈ range (d+1), (h j)^2 ≤ ∏ j ∈ range (d+1), (hhat j)^2 := by
  refine prod_le_prod (fun j _ => sq_nonneg _) fun j hj => ?_
  have hj' : j ≤ d := Nat.lt_succ_iff.mp (mem_range.mp hj)
  exact pow_le_pow_left (pos j hj') (le j hj') 2

/-- The capped return bound of `RCA_PAIR_RETURN1_RESULTS.md:76`, as a function of the norms. -/
def returnBound (T : ℝ) (d : ℕ) (h : ℕ → ℝ) : ℝ :=
  min 2 ((2*T)^(2*d+2) * (∏ j ∈ range (d+1), (h j)^2) / (Nat.factorial (2*d+2)))

theorem return_bound_mono (T : ℝ) (d : ℕ) (h hhat : ℕ → ℝ)
    (pos : ∀ j ≤ d, 0 ≤ h j) (le : ∀ j ≤ d, h j ≤ hhat j) :
    returnBound T d h ≤ returnBound T d hhat := by
  unfold returnBound
  refine min_le_min le_rfl ?_
  refine div_le_div_of_nonneg_right ?_ (by positivity)
  refine mul_le_mul_of_nonneg_left (product_mono d h hhat pos le) ?_
  exact pow_nonneg_of_even_exponent (2*T) (by refine ⟨d+1, by ring⟩)
where
  pow_nonneg_of_even_exponent (a : ℝ) {n : ℕ} (he : Even n) : 0 ≤ a^n := he.pow_nonneg a

/-- The nine components: one base `b` times `m^r`, `r = 0, 1, 2`, `m = 12 beats ≥ 1`, plus a
    common tail. All nine are within `ε` iff the `r = 2` one is. -/
theorem nine_from_one (b tail m ε : ℝ) (hb : 0 ≤ b) (hm : 1 ≤ m) :
    (b + tail ≤ ε ∧ b*m + tail ≤ ε ∧ b*m^2 + tail ≤ ε) ↔ b*m^2 + tail ≤ ε := by
  constructor
  · exact fun h => h.2.2
  · intro h
    have h1 : b ≤ b*m := le_mul_of_one_le_right hb hm
    have h2 : b*m ≤ b*m^2 := by
      rw [pow_two, ← mul_assoc]
      exact le_mul_of_one_le_right (mul_nonneg hb (by linarith)) hm
    exact ⟨by linarith, by linarith, h⟩

end
end CIRISHolon.A5OmittedBound

#print axioms CIRISHolon.A5OmittedBound.row_col_norm
#print axioms CIRISHolon.A5OmittedBound.dominate
#print axioms CIRISHolon.A5OmittedBound.product_mono
#print axioms CIRISHolon.A5OmittedBound.return_bound_mono
#print axioms CIRISHolon.A5OmittedBound.nine_from_one
