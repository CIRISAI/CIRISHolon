module

public import Mathlib.Algebra.BigOperators.NatAntidiagonal
public import Mathlib.Algebra.Lie.OfAssociative
public import Mathlib.Data.Rat.Cast.CharZero
public import Mathlib.Tactic.Module
public import ForMathlib.Algebra.CampbellHausdorff.Algebraic

@[expose] public section

namespace Science.CampbellHausdorff

variable {𝕜 L : Type*} [Field 𝕜] [CharZero 𝕜] [LieRing L] [LieAlgebra 𝕜 L]

omit [CharZero 𝕜] in
theorem dynkinTerm_zero (x y : L) : dynkinTerm 𝕜 x y 0 = 0 := by
  simp [dynkinTerm, dynkinCoeff]

omit [CharZero 𝕜] in
theorem dynkinTerm_one (x y : L) :
    dynkinTerm 𝕜 x y 1 = x + y := by
  simp only [dynkinTerm, Finset.sum_range_succ, Finset.sum_range_zero, sum_blocks_succ,
    sum_blocks_zero, Finset.Nat.sum_antidiagonal_succ, Finset.Nat.antidiagonal_zero,
    Finset.sum_singleton, word_cons, word_zero, Nat.reduceAdd, Nat.reduceEqDiff, ↓reduceIte,
    zero_add, add_zero, one_ne_zero]
  simp [dynkinCoeff, rightBracket, List.replicate]
  exact add_comm _ _

theorem dynkinTerm_two (x y : L) :
    dynkinTerm 𝕜 x y 2 = (1 / 2 : 𝕜) • ⁅x, y⁆ := by
  simp only [dynkinTerm, Finset.sum_range_succ, Finset.sum_range_zero, sum_blocks_succ,
    sum_blocks_zero, Finset.Nat.sum_antidiagonal_succ, Finset.Nat.antidiagonal_zero,
    Finset.sum_singleton, word_cons, word_zero, Nat.reduceAdd, Nat.reduceEqDiff, ↓reduceIte,
    zero_add, add_zero, OfNat.ofNat_ne_zero, one_ne_zero]
  simp [dynkinCoeff, rightBracket, Fin.sum_univ_succ, Fin.prod_univ_succ,
    List.replicate]
  rw [← lie_skew y x]
  module

theorem dynkinTerm_three (x y : L) :
    dynkinTerm 𝕜 x y 3 = (1 / 12 : 𝕜) • (⁅x, ⁅x, y⁆⁆ + ⁅y, ⁅y, x⁆⁆) := by
  simp only [dynkinTerm, Finset.sum_range_succ, Finset.sum_range_zero, sum_blocks_succ,
    sum_blocks_zero, Finset.Nat.sum_antidiagonal_succ, Finset.Nat.antidiagonal_zero,
    Finset.sum_singleton, word_cons, word_zero, Nat.reduceAdd, Nat.reduceEqDiff, ↓reduceIte,
    zero_add, add_zero, OfNat.ofNat_ne_zero, one_ne_zero]
  simp [dynkinCoeff, rightBracket, Fin.sum_univ_succ, Fin.prod_univ_succ, Nat.factorial,
    List.replicate]
  simp only [← lie_skew y x, lie_neg]
  module

theorem dynkinTerm_four (x y : L) :
    dynkinTerm 𝕜 x y 4 = -(1 / 24 : 𝕜) • ⁅y, ⁅x, ⁅x, y⁆⁆⁆ := by
  have hJ : ⁅x, ⁅y, ⁅x, y⁆⁆⁆ = ⁅y, ⁅x, ⁅x, y⁆⁆⁆ := by rw [leibniz_lie x y]; simp
  have hs : ⁅y, x⁆ = -⁅x, y⁆ := (lie_skew y x).symm
  have ha : ∀ z : L, LieAlgebra.ad 𝕜 L x • z = ⁅x, z⁆ := fun _ => rfl
  have hb : ∀ z : L, LieAlgebra.ad 𝕜 L y • z = ⁅y, z⁆ := fun _ => rfl
  have h10 : blockSum 𝕜 x y 1 0 = 0 := blockSum_eq_zero x y (by norm_num)
  have h1 := blockSum_one_succ (𝕜 := 𝕜) y ha
  have h2 := blockSum_succ_succ (𝕜 := 𝕜) ha hb
  rw [dynkinTerm_eq_sum_blockSum]
  simp only [Finset.sum_range_succ, Finset.sum_range_zero, h2, Finset.Nat.sum_antidiagonal_succ,
    Finset.Nat.antidiagonal_zero, Finset.sum_singleton, expProdSubOne, PowerSeries.coeff_mk,
    Nat.reduceAdd, Nat.reduceEqDiff, ↓reduceIte, zero_add, add_zero, OfNat.ofNat_ne_zero,
    one_ne_zero, zero_smul, smul_zero, h10, h1]
  simp [pow_succ, Nat.factorial, -lie_skew, hs, hJ]
  module

theorem dynkinTerm_mem {𝕜 L : Type*} [Field 𝕜] [LieRing L] [LieAlgebra 𝕜 L]
    (S : LieSubalgebra 𝕜 L) {x y : L} (hx : x ∈ S) (hy : y ∈ S) (m : ℕ) :
    dynkinTerm 𝕜 x y m ∈ S := by
  have key : ∀ l : List L, (∀ a ∈ l, a ∈ S) → rightBracket l ∈ S := by
    intro l
    induction l with
    | nil => exact fun _ => S.zero_mem
    | cons a l ih =>
      intro h
      cases l with
      | nil => exact h a (by simp)
      | cons b l =>
        exact S.lie_mem (h a (by simp)) (ih fun c hc => h c (List.mem_cons_of_mem _ hc))
  refine sum_mem fun n _ => sum_mem fun p _ => S.smul_mem _ (key _ fun a ha => ?_)
  rcases eq_of_mem_word ha with rfl | rfl <;> assumption

omit [CharZero 𝕜] in
theorem dynkinTerm_eq_zero_of_commute_lie (x y : L) (hx : ⁅x, ⁅x, y⁆⁆ = 0) (hy : ⁅y, ⁅x, y⁆⁆ = 0)
    {m : ℕ} (hm : 3 ≤ m) : dynkinTerm 𝕜 x y m = 0 := by
  have key : ∀ l : List L, (∀ a ∈ l, a = x ∨ a = y) → 3 ≤ l.length → rightBracket l = 0 := by
    intro l
    induction l with
    | nil => exact fun _ _ => rfl
    | cons a l ih =>
      intro h hl
      match l, ih, h, hl with
      | [b, c], _, h, _ =>
        have hs : ⁅y, x⁆ = -⁅x, y⁆ := (lie_skew y x).symm
        rcases h a (by simp) with ha | ha <;> rcases h b (by simp) with hb | hb <;>
          rcases h c (by simp) with hc | hc <;>
          simp only [rightBracket, ha, hb, hc, lie_self, lie_zero, hs, lie_neg, hx, hy, neg_zero]
      | b :: c :: d :: l, ih, h, _ =>
        rw [rightBracket, ih (fun e he => h e (List.mem_cons_of_mem _ he)) (by simp), lie_zero]
  refine Finset.sum_eq_zero fun n _ => Finset.sum_eq_zero fun p hp => ?_
  rw [key _ (fun a ha => eq_of_mem_word ha) (by rw [length_word, (mem_blocks.1 hp).2]; exact hm),
    smul_zero]

end Science.CampbellHausdorff
