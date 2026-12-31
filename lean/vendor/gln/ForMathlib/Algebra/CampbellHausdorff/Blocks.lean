module

public import Mathlib.RingTheory.PowerSeries.Order
public import Mathlib.Algebra.Lie.OfAssociative
public import Mathlib.Algebra.Module.Rat
public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Data.List.OfFn
public import Mathlib.Data.Rat.Cast.Lemmas
public import ForMathlib.Algebra.CampbellHausdorff.Proof.Defs

@[expose] public section

open scoped Nat

namespace Science.CampbellHausdorff

theorem mem_blocks {n m : ℕ} {p : Fin n → ℕ × ℕ} :
    p ∈ blocks n m ↔ (∀ i, p i ≠ 0) ∧ ∑ i, ((p i).1 + (p i).2) = m := by
  simp only [blocks, Finset.mem_filter, Fintype.mem_piFinset, Finset.mem_product, Finset.mem_range,
    and_iff_right_iff_imp]
  rintro ⟨-, h⟩ i
  have := Finset.single_le_sum (f := fun i => (p i).1 + (p i).2) (fun _ _ => Nat.zero_le _)
    (Finset.mem_univ i)
  omega

theorem sum_blocks_zero {M : Type*} [AddCommMonoid M] (m : ℕ) (f : (Fin 0 → ℕ × ℕ) → M) :
    ∑ p ∈ blocks 0 m, f p = if m = 0 then f Fin.elim0 else 0 := by
  split_ifs with h
  · rw [Finset.sum_eq_single_of_mem Fin.elim0]
    · simp [mem_blocks, h]
    · intro b _ hb; exact absurd (Subsingleton.elim _ _) hb
  · rw [Finset.sum_eq_zero]
    intro p hp
    rw [mem_blocks] at hp
    simp at hp
    omega

theorem sum_blocks_succ {M : Type*} [AddCommMonoid M] (n m : ℕ) (f : (Fin (n + 1) → ℕ × ℕ) → M) :
    ∑ p ∈ blocks (n + 1) m, f p =
      ∑ kl ∈ Finset.HasAntidiagonal.antidiagonal m, if kl.1 = 0 then 0 else
        ∑ b ∈ Finset.HasAntidiagonal.antidiagonal kl.1, ∑ p ∈ blocks n kl.2, f (Fin.cons b p) := by
  have h1 : ∀ kl : ℕ × ℕ, (if kl.1 = 0 then (0 : M) else
      ∑ b ∈ Finset.HasAntidiagonal.antidiagonal kl.1, ∑ p ∈ blocks n kl.2, f (Fin.cons b p)) =
      if kl.1 ≠ 0 then ∑ b ∈ Finset.HasAntidiagonal.antidiagonal kl.1,
        ∑ p ∈ blocks n kl.2, f (Fin.cons b p) else 0 := fun kl => by simp
  simp only [h1]
  rw [← Finset.sum_filter]
  simp only [Finset.sum_sigma']
  symm
  refine Finset.sum_nbij' (fun q => Fin.cons q.2.1 q.2.2)
    (fun p => ⟨((p 0).1 + (p 0).2, ∑ i : Fin n, ((p i.succ).1 + (p i.succ).2)), p 0, Fin.tail p⟩)
    ?_ ?_ ?_ ?_ ?_
  · rintro ⟨⟨k, l⟩, b, p⟩ h
    simp only [Finset.mem_sigma, Finset.mem_filter, Finset.HasAntidiagonal.mem_antidiagonal,
      mem_blocks] at h ⊢
    obtain ⟨⟨h1, h2⟩, h3, h4, h5⟩ := h
    refine ⟨fun i => ?_, ?_⟩
    · refine Fin.cases ?_ (fun i => ?_) i
      · rintro h0
        simp only [Fin.cons_zero] at h0
        simp [h0] at h3
        exact h2 h3.symm
      · simpa using h4 i
    · simpa [Fin.sum_univ_succ, h3, h5] using h1
  · intro p h
    simp only [Finset.mem_sigma, Finset.mem_filter, Finset.HasAntidiagonal.mem_antidiagonal,
      mem_blocks, Fin.sum_univ_succ] at h ⊢
    refine ⟨⟨h.2, fun h0 => h.1 0 ?_⟩, trivial, fun i => h.1 _, rfl⟩
    ext <;> simp <;> omega
  · rintro ⟨⟨k, l⟩, b, p⟩ h
    simp only [Finset.mem_sigma, Finset.mem_filter, Finset.HasAntidiagonal.mem_antidiagonal,
      mem_blocks] at h
    obtain ⟨⟨h1, h2⟩, h3, h4, h5⟩ := h
    simp [h3, h5]
  · intro p _
    simp
  · intro q _
    rfl

theorem blocks_eq_empty {n m : ℕ} (h : m < n) : blocks n m = ∅ := by
  refine Finset.eq_empty_of_forall_notMem fun p hp => ?_
  rw [mem_blocks] at hp
  have : ∑ _i : Fin n, 1 ≤ ∑ i, ((p i).1 + (p i).2) := Finset.sum_le_sum fun i _ => by
    by_contra h0
    exact hp.1 i (by ext <;> simp <;> omega)
  simp at this
  omega

theorem word_zero {L : Type*} (x y : L) (p : Fin 0 → ℕ × ℕ) : word x y p = [] := by
  simp [word]

theorem word_cons {L : Type*} (x y : L) {n : ℕ} (b : ℕ × ℕ) (p : Fin n → ℕ × ℕ) :
    word x y (Fin.cons b p : Fin (n + 1) → ℕ × ℕ) =
      List.replicate b.1 x ++ List.replicate b.2 y ++ word x y p := by
  simp [word, List.ofFn_succ]

theorem length_word {L : Type*} (x y : L) {n : ℕ} (p : Fin n → ℕ × ℕ) :
    (word x y p).length = ∑ i, ((p i).1 + (p i).2) := by
  simp [word, List.length_flatten, List.map_ofFn, List.sum_ofFn]

theorem eq_of_mem_word {L : Type*} {x y a : L} {n : ℕ} {p : Fin n → ℕ × ℕ} (h : a ∈ word x y p) :
    a = x ∨ a = y := by
  simp only [word, List.mem_flatten, List.mem_ofFn] at h
  obtain ⟨l, ⟨i, rfl⟩, h⟩ := h
  simp only [List.mem_append, List.mem_replicate] at h
  tauto

theorem map_word {L L' : Type*} (f : L → L') (x y : L) {n : ℕ} (p : Fin n → ℕ × ℕ) :
    (word x y p).map f = word (f x) (f y) p := by
  simp [word, List.map_flatten, List.map_ofFn, Function.comp_def]

private theorem map_rightBracket {L L' : Type*} [Zero L] [Bracket L L] [Zero L'] [Bracket L' L']
    (f : L → L') (h0 : f 0 = 0) (hf : ∀ a b, f ⁅a, b⁆ = ⁅f a, f b⁆) :
    ∀ l : List L, f (rightBracket l) = rightBracket (l.map f)
  | [] => h0
  | [_] => rfl
  | a :: b :: l => by
    rw [rightBracket, hf, map_rightBracket f h0 hf (b :: l)]
    rfl

theorem map_dynkinTerm {𝕜 L L' : Type*} [Field 𝕜] [AddCommGroup L] [Module 𝕜 L] [Bracket L L]
    [AddCommGroup L'] [Module 𝕜 L'] [Bracket L' L'] (f : L →ₗ[𝕜] L')
    (hf : ∀ a b, f ⁅a, b⁆ = ⁅f a, f b⁆) (x y : L) (m : ℕ) :
    f (dynkinTerm 𝕜 x y m) = dynkinTerm 𝕜 (f x) (f y) m := by
  simp only [dynkinTerm, map_sum, map_smul, map_rightBracket f (map_zero f) hf, map_word]

theorem dynkinTerm_eq_rat (𝕜 : Type*) {L : Type*} [Field 𝕜] [CharZero 𝕜] [AddCommGroup L]
    [Module 𝕜 L] [Module ℚ L] [Bracket L L] (x y : L) (m : ℕ) :
    dynkinTerm 𝕜 x y m = dynkinTerm ℚ x y m := by
  simp only [dynkinTerm, ratCast_smul_eq 𝕜 ℚ]

variable {𝕜 B B' : Type*} [Field 𝕜] [Ring B] [Algebra 𝕜 B] [Ring B'] [Algebra 𝕜 B']

theorem coeff_zero_expProdSubOne (x y : B) : PowerSeries.coeff 0 (expProdSubOne 𝕜 x y) = 0 := by
  simp [expProdSubOne]

theorem coeff_pow_eq_zero {u : PowerSeries B} (hu : PowerSeries.coeff 0 u = 0) {m n : ℕ}
    (h : m < n) : PowerSeries.coeff m (u ^ n) = 0 :=
  PowerSeries.coeff_of_lt_order _ (lt_of_lt_of_le (by exact_mod_cast h)
    (PowerSeries.le_order_pow_of_constantCoeff_eq_zero n (by simpa using hu)))

theorem coeff_expProdSubOne_pow (x y : B) (n m : ℕ) :
    PowerSeries.coeff m (expProdSubOne 𝕜 x y ^ n) =
      ∑ p ∈ blocks n m, ((∏ i, (p i).1 ! * (p i).2 ! : ℕ) : 𝕜)⁻¹ • (word x y p).prod := by
  induction n generalizing m with
  | zero => rw [sum_blocks_zero]; simp [PowerSeries.coeff_one, word_zero]
  | succ n ih =>
    rw [pow_succ', PowerSeries.coeff_mul, sum_blocks_succ]
    refine Finset.sum_congr rfl fun kl _ => ?_
    rw [ih, expProdSubOne, PowerSeries.coeff_mk]
    split_ifs with h
    · simp
    · rw [Finset.sum_mul_sum]
      refine Finset.sum_congr rfl fun b _ => Finset.sum_congr rfl fun p _ => ?_
      rw [smul_mul_smul_comm, word_cons, Fin.prod_univ_succ]
      simp only [Fin.cons_zero, Fin.cons_succ, List.prod_append, List.prod_replicate, Nat.cast_mul,
        mul_inv]

theorem coeff_pow_mk_smul (t : 𝕜) (u : PowerSeries B) (n m : ℕ) :
    PowerSeries.coeff m ((PowerSeries.mk fun k => t ^ k • PowerSeries.coeff k u) ^ n) =
      t ^ m • PowerSeries.coeff m (u ^ n) := by
  induction n generalizing m with
  | zero => by_cases h : m = 0 <;> simp [PowerSeries.coeff_one, h]
  | succ n ih =>
    rw [pow_succ', pow_succ', PowerSeries.coeff_mul, PowerSeries.coeff_mul, Finset.smul_sum]
    refine Finset.sum_congr rfl fun ij hij => ?_
    rw [Finset.HasAntidiagonal.mem_antidiagonal] at hij
    rw [ih, PowerSeries.coeff_mk, smul_mul_smul_comm, ← pow_add, hij]

private theorem expProdSubOne_smul (t : 𝕜) (x y : B) :
    expProdSubOne 𝕜 (t • x) (t • y) =
      PowerSeries.mk fun k => t ^ k • PowerSeries.coeff k (expProdSubOne 𝕜 x y) := by
  ext k
  simp only [expProdSubOne, PowerSeries.coeff_mk]
  split_ifs with h
  · simp
  · rw [Finset.smul_sum]
    refine Finset.sum_congr rfl fun ij hij => ?_
    rw [Finset.HasAntidiagonal.mem_antidiagonal] at hij
    rw [smul_pow, smul_pow, smul_mul_smul_comm, ← pow_add, hij, smul_comm]

theorem compCoeff_expProdSubOne_smul (c : ℕ → 𝕜) (t : 𝕜) (x y : B) (m : ℕ) :
    compCoeff 𝕜 c (expProdSubOne 𝕜 (t • x) (t • y)) m =
      t ^ m • compCoeff 𝕜 c (expProdSubOne 𝕜 x y) m := by
  simp only [compCoeff, expProdSubOne_smul, coeff_pow_mk_smul, Finset.smul_sum]
  exact Finset.sum_congr rfl fun n _ => smul_comm _ _ _

private theorem rightBracket_map_smul (t : 𝕜) :
    ∀ l : List B, rightBracket (l.map (t • ·)) = t ^ l.length • rightBracket l
  | [] => by simp [rightBracket]
  | [_] => by simp [rightBracket]
  | a :: b :: l => by
    have := rightBracket_map_smul t (b :: l)
    simp only [List.map_cons] at this
    simp only [List.map_cons, rightBracket, this, Ring.lie_def, smul_mul_smul_comm, smul_sub,
      List.length_cons]
    rw [← pow_succ, ← pow_succ']

theorem dynkinTerm_smul (t : 𝕜) (x y : B) (m : ℕ) :
    dynkinTerm 𝕜 (t • x) (t • y) m = t ^ m • dynkinTerm 𝕜 x y m := by
  simp only [dynkinTerm, Finset.smul_sum]
  refine Finset.sum_congr rfl fun n _ => Finset.sum_congr rfl fun p hp => ?_
  rw [← map_word (t • ·), rightBracket_map_smul, length_word, (mem_blocks.1 hp).2, smul_comm]

theorem algHom_dynkinTerm (f : B →ₐ[𝕜] B') (x y : B) (m : ℕ) :
    f (dynkinTerm 𝕜 x y m) = dynkinTerm 𝕜 (f x) (f y) m := by
  exact map_dynkinTerm f.toLinearMap (fun a b => by simp [Ring.lie_def]) x y m

private theorem algHom_coeff_pow (f : B →ₐ[𝕜] B') (u : PowerSeries B) (n m : ℕ) :
    f (PowerSeries.coeff m (u ^ n)) =
      PowerSeries.coeff m ((PowerSeries.mk fun k => f (PowerSeries.coeff k u)) ^ n) := by
  induction n generalizing m with
  | zero => by_cases h : m = 0 <;> simp [PowerSeries.coeff_one, h]
  | succ n ih => simp [pow_succ', PowerSeries.coeff_mul, ih]

theorem algHom_compCoeff (f : B →ₐ[𝕜] B') (c : ℕ → 𝕜) (u : PowerSeries B) (m : ℕ) :
    f (compCoeff 𝕜 c u m) =
      compCoeff 𝕜 c (PowerSeries.mk fun k => f (PowerSeries.coeff k u)) m := by
  simp only [compCoeff, map_sum, map_smul, algHom_coeff_pow]

theorem algHom_logTerm (f : B →ₐ[𝕜] B') (x y : B) (m : ℕ) :
    f (logTerm 𝕜 x y m) = logTerm 𝕜 (f x) (f y) m := by
  rw [logTerm, logTerm, algHom_compCoeff]
  congr 1
  ext k
  simp only [expProdSubOne, PowerSeries.coeff_mk]
  split_ifs <;> simp

theorem logTerm_eq_rat [CharZero 𝕜] [Algebra ℚ B] (x y : B) (m : ℕ) :
    logTerm 𝕜 x y m = logTerm ℚ x y m := by
  have hu : expProdSubOne 𝕜 x y = expProdSubOne ℚ x y := by
    ext k
    simp only [expProdSubOne, PowerSeries.coeff_mk]
    split_ifs
    · rfl
    · refine Finset.sum_congr rfl fun ij _ => ?_
      have := ratCast_smul_eq 𝕜 ℚ ((ij.1 ! : ℚ)⁻¹ * (ij.2 ! : ℚ)⁻¹) (x ^ ij.1 * y ^ ij.2)
      simpa using this
  simp only [logTerm, compCoeff, hu]
  refine Finset.sum_congr rfl fun n _ => ?_
  have := ratCast_smul_eq 𝕜 ℚ ((-1) ^ (n + 1) / n) (PowerSeries.coeff m (expProdSubOne ℚ x y ^ n))
  simpa using this

end Science.CampbellHausdorff
