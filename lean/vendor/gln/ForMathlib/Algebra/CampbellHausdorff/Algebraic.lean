module

public import Mathlib.Algebra.BigOperators.NatAntidiagonal
public import Mathlib.Algebra.Lie.Basic
public import Mathlib.Data.Rat.Cast.CharZero
public import Mathlib.RingTheory.PowerSeries.Basic
public import Mathlib.Tactic.FieldSimp
public import ForMathlib.Algebra.CampbellHausdorff.Blocks
public import ForMathlib.Algebra.CampbellHausdorff.RightBracket

@[expose] public section

open scoped Nat
open Finset.HasAntidiagonal (antidiagonal)

namespace Science.CampbellHausdorff

private theorem sum_antidiagonal_assoc {M : Type*} [AddCommMonoid M] (m : ℕ) (f : ℕ → ℕ → ℕ → M) :
    ∑ kl ∈ antidiagonal m, ∑ ij ∈ antidiagonal kl.2, f kl.1 ij.1 ij.2 =
      ∑ ij ∈ antidiagonal m, ∑ kl ∈ antidiagonal ij.1, f kl.1 kl.2 ij.2 := by
  rw [Finset.sum_sigma', Finset.sum_sigma']
  refine Finset.sum_nbij' (fun q => ⟨(q.1.1 + q.2.1, q.2.2), (q.1.1, q.2.1)⟩)
    (fun q => ⟨(q.2.1, q.2.2 + q.1.2), (q.2.2, q.1.2)⟩) ?_ ?_ ?_ ?_ ?_
  · rintro ⟨⟨k, l⟩, ⟨i, j⟩⟩ h
    simp only [Finset.mem_sigma, Finset.HasAntidiagonal.mem_antidiagonal, and_true] at h ⊢
    omega
  · rintro ⟨⟨k, l⟩, ⟨i, j⟩⟩ h
    simp only [Finset.mem_sigma, Finset.HasAntidiagonal.mem_antidiagonal, and_true] at h ⊢
    omega
  · rintro ⟨⟨k, l⟩, ⟨i, j⟩⟩ h
    simp only [Finset.mem_sigma, Finset.HasAntidiagonal.mem_antidiagonal] at h
    simp [h.2]
  · rintro ⟨⟨k, l⟩, ⟨i, j⟩⟩ h
    simp only [Finset.mem_sigma, Finset.HasAntidiagonal.mem_antidiagonal] at h
    simp [h.2]
  · rintro ⟨⟨k, l⟩, ⟨i, j⟩⟩ _
    rfl

variable {𝕜 L : Type*} [Field 𝕜] [CharZero 𝕜] [LieRing L] [LieAlgebra 𝕜 L]

private theorem rightBracket_replicate_append {E : Type*} [Ring E] [Module E L] {x : L} {a : E}
    (ha : ∀ z : L, a • z = ⁅x, z⁆) (r : ℕ) {l : List L} (hl : l ≠ []) :
    rightBracket (List.replicate r x ++ l) = a ^ r • rightBracket l := by
  induction r with
  | zero => simp
  | succ r ih =>
    rw [List.replicate_succ, List.cons_append, rightBracket_cons _ (by simp [hl]), ih, pow_succ',
      mul_smul, ha]

theorem dynkinTerm_eq_sum_blockSum (x y : L) (m : ℕ) :
    dynkinTerm 𝕜 x y m =
      ∑ n ∈ Finset.range (m + 1), ((-1) ^ (n + 1) / (n * m) : 𝕜) • blockSum 𝕜 x y n m := by
  refine Finset.sum_congr rfl fun n _ => ?_
  rw [blockSum, Finset.smul_sum]
  refine Finset.sum_congr rfl fun p hp => ?_
  rw [smul_smul, dynkinCoeff, (mem_blocks.1 hp).2]
  congr 1
  simp only [Rat.cast_pow, Rat.cast_neg, Rat.cast_one, Rat.cast_mul,
    Rat.cast_natCast, div_eq_mul_inv, mul_inv, Rat.cast_inv, mul_assoc]

omit [CharZero 𝕜] in
theorem blockSum_eq_zero (x y : L) {n m : ℕ} (h : m < n) : blockSum 𝕜 x y n m = 0 := by
  simp [blockSum, blocks_eq_empty h]

variable {E : Type*} [Ring E] [Algebra 𝕜 E] [Module E L] [IsScalarTower 𝕜 E L]
  [SMulCommClass 𝕜 E L]

omit [CharZero 𝕜] [Algebra 𝕜 E] [IsScalarTower 𝕜 E L] [SMulCommClass 𝕜 E L] in
theorem blockSum_one_succ {x : L} (y : L) {a : E} (ha : ∀ z : L, a • z = ⁅x, z⁆) (m : ℕ) :
    blockSum 𝕜 x y 1 (m + 1) = (if m = 0 then x else 0) + (m ! : 𝕜)⁻¹ • (a ^ m • y) := by
  rw [blockSum, sum_blocks_succ, Finset.sum_eq_single (m + 1, 0)]
  · simp only [sum_blocks_zero, word_cons, word_zero, List.append_nil, Nat.add_eq_zero_iff,
      one_ne_zero, and_false, ite_false, ite_true, Fin.prod_univ_succ, Fin.cons_zero,
      Finset.univ_eq_empty, Finset.prod_empty, mul_one]
    rw [Finset.Nat.sum_antidiagonal_succ', Finset.sum_eq_single (m, 0)]
    · congr 1
      · simp only [List.replicate_zero, List.append_nil, rightBracket_replicate_succ]
        split_ifs with h
        · simp [h]
        · simp
      · rw [rightBracket_replicate_append ha _ (by simp), rightBracket_replicate_succ]
        simp
    · rintro ⟨r, s⟩ h hne
      have hs : s ≠ 0 := by
        rintro rfl
        simp at h
        exact hne (by simp [h])
      rw [rightBracket_replicate_append ha _ (by simp), rightBracket_replicate_succ]
      simp [hs]
    · simp
  · rintro ⟨k, l⟩ h hne
    have hl : l ≠ 0 := by
      rintro rfl
      simp at h
      exact hne (by simp [h])
    simp [sum_blocks_zero, hl]
  · simp

omit [CharZero 𝕜] in
theorem blockSum_succ_succ {x y : L} {a b : E} (ha : ∀ z : L, a • z = ⁅x, z⁆)
    (hb : ∀ z : L, b • z = ⁅y, z⁆) (n m : ℕ) :
    blockSum 𝕜 x y (n + 2) m = ∑ kl ∈ antidiagonal m,
      PowerSeries.coeff kl.1 (expProdSubOne 𝕜 a b) • blockSum 𝕜 x y (n + 1) kl.2 := by
  rw [blockSum, sum_blocks_succ]
  refine Finset.sum_congr rfl fun kl _ => ?_
  rw [expProdSubOne, PowerSeries.coeff_mk]
  split_ifs with h
  · simp
  rw [Finset.sum_smul]
  refine Finset.sum_congr rfl fun rs _ => ?_
  rw [blockSum, Finset.smul_sum]
  refine Finset.sum_congr rfl fun p hp => ?_
  have hw : word x y p ≠ [] := by
    intro h0
    have h1 := length_word x y p
    rw [h0, (mem_blocks.1 hp).2, List.length_nil] at h1
    rw [← h1, blocks_eq_empty (Nat.succ_pos n)] at hp
    simp at hp
  rw [word_cons, List.append_assoc, rightBracket_replicate_append ha _ (by simp [hw]),
    rightBracket_replicate_append hb _ hw, Fin.prod_univ_succ]
  simp only [Fin.cons_zero, Fin.cons_succ]
  rw [smul_assoc, ← smul_comm (_ : 𝕜) (_ * _ : E), smul_smul (_ : 𝕜), mul_smul (a ^ _),
    Nat.cast_mul, Nat.cast_mul, mul_inv, mul_inv]

omit [CharZero 𝕜] in
private theorem blockSum_succ {x y : L} {a b : E} (ha : ∀ z : L, a • z = ⁅x, z⁆)
    (hb : ∀ z : L, b • z = ⁅y, z⁆) (n m : ℕ) :
    blockSum 𝕜 x y (n + 1) m = ∑ ij ∈ antidiagonal m,
      PowerSeries.coeff ij.1 (expProdSubOne 𝕜 a b ^ n) • blockSum 𝕜 x y 1 ij.2 := by
  induction n generalizing m with
  | zero =>
    rw [Finset.sum_eq_single (0, m)]
    · simp
    · rintro ⟨k, l⟩ h hne
      have hk : k ≠ 0 := by
        rintro rfl
        simp at h
        exact hne (by simp [h])
      simp [PowerSeries.coeff_one, hk]
    · simp
  | succ n ih =>
    rw [blockSum_succ_succ ha hb]
    simp only [ih, Finset.smul_sum, smul_smul, pow_succ', PowerSeries.coeff_mul, Finset.sum_smul]
    exact sum_antidiagonal_assoc m fun k i j =>
      (PowerSeries.coeff k (expProdSubOne 𝕜 a b) * PowerSeries.coeff i (expProdSubOne 𝕜 a b ^ n)) •
        blockSum 𝕜 x y 1 j

theorem succ_smul_dynkinTerm {E : Type*} [Ring E] [Algebra 𝕜 E] [Module E L] [IsScalarTower 𝕜 E L]
    [SMulCommClass 𝕜 E L] (x y : L) (a b : E) (ha : ∀ z : L, a • z = ⁅x, z⁆)
    (hb : ∀ z : L, b • z = ⁅y, z⁆) (m : ℕ) :
    ((m + 1 : ℕ) : 𝕜) • dynkinTerm 𝕜 x y (m + 1) =
      ∑ ij ∈ Finset.HasAntidiagonal.antidiagonal m,
        compCoeff 𝕜 (fun n => (-1) ^ n / (n + 1)) (expProdSubOne 𝕜 a b) ij.1 •
          ((if ij.2 = 0 then x else 0) + (ij.2 ! : 𝕜)⁻¹ • (a ^ ij.2 • y)) := by
  have hm : ((m + 1 : ℕ) : 𝕜) ≠ 0 := Nat.cast_ne_zero.2 (Nat.succ_ne_zero m)
  rw [dynkinTerm_eq_sum_blockSum, Finset.sum_range_succ']
  simp only [Nat.cast_zero, zero_mul, div_zero, zero_smul, add_zero]
  have key : ∀ n ∈ Finset.range (m + 1), ((m + 1 : ℕ) : 𝕜) •
      ((-1) ^ (n + 1 + 1) / (((n + 1 : ℕ) : 𝕜) * ((m + 1 : ℕ) : 𝕜)) : 𝕜) •
        blockSum 𝕜 x y (n + 1) (m + 1) =
      ∑ ij ∈ antidiagonal m, (((-1) ^ n / (n + 1) : 𝕜) •
        PowerSeries.coeff ij.1 (expProdSubOne 𝕜 a b ^ n)) •
          ((if ij.2 = 0 then x else 0) + (ij.2 ! : 𝕜)⁻¹ • (a ^ ij.2 • y)) := by
    intro n _
    rw [blockSum_succ ha hb, Finset.Nat.sum_antidiagonal_succ',
      blockSum_eq_zero x y Nat.one_pos, smul_zero, zero_add, smul_smul, Finset.smul_sum]
    refine Finset.sum_congr rfl fun ij _ => ?_
    rw [blockSum_one_succ y ha, smul_assoc]
    congr 1
    rw [pow_succ, pow_succ, Nat.cast_succ n]
    field_simp
  rw [Finset.smul_sum, Finset.sum_congr rfl key, Finset.sum_comm]
  refine Finset.sum_congr rfl fun ij hij => ?_
  rw [← Finset.sum_smul, compCoeff]
  congr 1
  have hi : ij.1 + ij.2 = m := Finset.HasAntidiagonal.mem_antidiagonal.1 hij
  refine (Finset.sum_subset (Finset.range_subset_range.2 (by omega)) fun n _ hn => ?_).symm
  rw [coeff_pow_eq_zero (coeff_zero_expProdSubOne a b) (by simpa using hn), smul_zero]

end Science.CampbellHausdorff
