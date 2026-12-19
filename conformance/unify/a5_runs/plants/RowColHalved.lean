import CIRISHolon.A5OmittedBoundDraft

/-! Plant for gate G0 of A5_OMITTED_BOUND_STAKE.md: the Schur bound with R * C halved.
    It is false (M = 1 by 1, x = 1, R = C = 1 gives 1 ≤ 1/2), so this file MUST FAIL to check.
    Not imported by anything. -/

open Finset in
theorem row_col_norm_halved {ι κ : Type*} [Fintype ι] [Fintype κ]
    (M : κ → ι → ℝ) (R C : ℝ) (x : ι → ℝ)
    (nonneg : ∀ k i, 0 ≤ M k i) (hR : 0 ≤ R)
    (rows : ∀ k, ∑ i, M k i ≤ R)
    (cols : ∀ i, ∑ k, M k i ≤ C) :
    ∑ k, (∑ i, M k i * x i)^2 ≤ R * C / 2 * ∑ i, (x i)^2 := by
  have := CIRISHolon.A5OmittedBound.row_col_norm M R C x nonneg hR rows cols
  nlinarith [this]
