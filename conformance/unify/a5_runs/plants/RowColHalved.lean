import CIRISHolon.PairReturn

/-! Plant for gate G0 of A5_OMITTED_BOUND_STAKE.md: the Schur bound with R * C halved. False (M = 1 by 1, x = 1, R = C = 1 gives 1 ≤ 1/2), so this file MUST FAIL to check, with the error at this theorem (the calc chain no longer closes the stated goal), not at an import or parse.
    Self-contained: it imports only `CIRISHolon.PairReturn` (built .olean in the worktree), so
    module resolution cannot be why it fails. The proof is copied verbatim from
    `lean/CIRISHolon/A5OmittedBoundDraft.lean` `row_col_norm`; only the conclusion is changed, `R * C` to `R * C / 2`.
    Not imported by anything. -/

namespace A5Plant
open Finset
theorem row_col_norm_halved {ι κ : Type*} [Fintype ι] [Fintype κ]
    (M : κ → ι → ℝ) (R C : ℝ) (x : ι → ℝ)
    (nonneg : ∀ k i, 0 ≤ M k i) (hR : 0 ≤ R)
    (rows : ∀ k, ∑ i, M k i ≤ R)
    (cols : ∀ i, ∑ k, M k i ≤ C) :
    ∑ k, (∑ i, M k i * x i)^2 ≤ R * C / 2 * ∑ i, (x i)^2 := by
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

end A5Plant
