/-
CIRISHolon.Periods: a frame's return time is the denominator of its turn, and the census
of the 32-lattice in Lean's words.

On the frame the walk at momentum `k` turns by `ω` with `cos ω = c0 c1 c2`
(`StraightLine.phase`). `HasPeriod ω P` says the wave is first back after `P` frames.

PROVED:

  * `hasPeriod_of_coprime`  A turn of `a / P` of a circle, `a` prime to `P`, has period `P`.
  * `hasPeriod_iff`         For `ω ≥ 0`: period `P` exactly when `ω P = 2 π a` with `a` prime
                            to `P`.
  * `phase_period_iff`      **The cyclotomic closed form.** A mode has period `P` exactly when
                            `c0 c1 c2 = cos (2 π a / P)` with `a` prime to `P`, `2 a ≤ P`.
  * `frameCos_abs_le`       `|c0 c1 c2| ≤ 1`.
  * `periods_32`            **The census of the 32-lattice** (`Census32`, paper 2,
                            Corollary c:32): `4, 4, 48, 5768, 48, 48, 96, 192` modes at
                            periods `1, 2, 3, 4, 6, 8, 16, 32`, and `0` at every other
                            period `P : ℕ`.

The kernel proof of `periods_32` reduces every mode of `(ℤ/32)³` by cosine symmetries
to `Fin 9³` (canonical sorted triples `0 ≤ a ≤ b ≤ c ≤ 8`), settles the 9 returning
families directly through `phase_period_iff`, and rules out all 111 remaining triples
at every period `P : ℕ` by algebraic integrality in `CyclotomicField 32 ℚ`:
`2 cos(2 π a / P)` is an algebraic integer, so in `ℤ[ζ_32]` every returning mode's
`8 c0 c1 c2` has all 16 coordinates divisible by `4`, which fails for all 111 non-returning
triples (`decide +kernel`, standard axioms only, no `native_decide`).
-/
import CIRISHolon.StraightLine
import Mathlib.NumberTheory.NumberField.Cyclotomic.Basic
import Mathlib.RingTheory.RootsOfUnity.Complex

namespace CIRISHolon.Periods

open Real CIRISHolon.StraightLine

/-- **A turn of `a / P` of a circle, `a` prime to `P`, has period exactly `P`.** -/
theorem hasPeriod_of_coprime (P a : ℕ) (hP : 0 < P) (ha : Nat.Coprime a P) (ω : ℝ)
    (h : ω * (P : ℝ) = 2 * π * a) : HasPeriod ω P := by
  refine ⟨hP, ⟨a, ?_⟩, ?_⟩
  · push_cast; linarith [h]
  · rintro n hn ⟨m, hm⟩
    have hpi : (2 * π : ℝ) ≠ 0 := by positivity
    have hP' : (P : ℝ) ≠ 0 := by exact_mod_cast hP.ne'
    have e : ((n * a : ℤ) : ℝ) * (2 * π) = ((m * P : ℤ) : ℝ) * (2 * π) := by
      push_cast
      calc (n : ℝ) * a * (2 * π) = (n : ℝ) * (2 * π * a) := by ring
        _ = (n : ℝ) * (ω * P) := by rw [h]
        _ = ((n : ℝ) * ω) * P := by ring
        _ = m * (2 * π) * P := by rw [hm]
        _ = m * P * (2 * π) := by ring
    have e2 : ((n : ℤ) * (a : ℤ)) = m * (P : ℤ) := by exact_mod_cast mul_right_cancel₀ hpi e
    have hd : (P : ℤ) ∣ (n : ℤ) * (a : ℤ) := ⟨m, by rw [e2]; ring⟩
    have hd' : P ∣ n * a := by exact_mod_cast hd
    have hn' : P ∣ n := (Nat.Coprime.dvd_of_dvd_mul_right ha.symm hd')
    exact Nat.le_of_dvd hn hn'

/-- **The period is the denominator of the turn.** For `ω ≥ 0`, the wave has period `P`
    exactly when `ω P = 2 π a` with `a` prime to `P`. -/
theorem hasPeriod_iff (ω : ℝ) (h0 : 0 ≤ ω) (P : ℕ) :
    HasPeriod ω P ↔ 0 < P ∧ ∃ a : ℕ, Nat.Coprime a P ∧ ω * (P : ℝ) = 2 * π * a := by
  constructor
  · rintro ⟨hP, ⟨m, hm⟩, hmin⟩
    refine ⟨hP, ?_⟩
    have hm0 : 0 ≤ m := by
      by_contra hneg
      push_neg at hneg
      have : (m : ℝ) * (2 * π) < 0 :=
        mul_neg_of_neg_of_pos (by exact_mod_cast hneg) (by positivity)
      have : 0 ≤ (P : ℝ) * ω := mul_nonneg (Nat.cast_nonneg _) h0
      linarith
    obtain ⟨a, rfl⟩ := Int.eq_ofNat_of_zero_le hm0
    refine ⟨a, ?_, by push_cast at hm; linarith [hm]⟩
    by_contra hc
    set g := Nat.gcd a P with hg
    have hg1 : 1 < g := by
      have hgpos : 0 < g := Nat.gcd_pos_of_pos_right _ hP
      rcases Nat.lt_or_ge 1 g with h | h
      · exact h
      · exact absurd (show Nat.Coprime a P by unfold Nat.Coprime; omega) hc
    obtain ⟨a', ha'⟩ := Nat.gcd_dvd_left a P
    obtain ⟨P', hP'⟩ := Nat.gcd_dvd_right a P
    rw [← hg] at ha' hP'
    have hP'pos : 0 < P' := by
      rcases Nat.eq_zero_or_pos P' with h | h
      · rw [h, mul_zero] at hP'; omega
      · exact h
    have hret : Returns ω P' := by
      refine ⟨a', ?_⟩
      have hgR : (g : ℝ) ≠ 0 := by exact_mod_cast (show g ≠ 0 by omega)
      have e : (g : ℝ) * ((P' : ℝ) * ω) = (g : ℝ) * ((a' : ℝ) * (2 * π)) := by
        have := hm
        rw [hP', ha'] at this
        push_cast at this
        linarith [this]
      have := mul_left_cancel₀ hgR e
      push_cast
      linarith [this]
    have hle := hmin P' hP'pos hret
    have : P' < P := by
      rw [hP']
      nlinarith
    omega
  · rintro ⟨hP, a, ha, h⟩
    exact hasPeriod_of_coprime P a hP ha ω h

/-- `|c0 c1 c2| ≤ 1`. -/
theorem frameCos_abs_le (k0 k1 k2 : ℝ) : |frameCos k0 k1 k2| ≤ 1 := by
  simp only [frameCos, abs_mul]
  have h0 := abs_cos_le_one k0
  have h1 := abs_cos_le_one k1
  have h2 := abs_cos_le_one k2
  have : |cos k0| * |cos k1| ≤ 1 :=
    mul_le_one₀ h0 (abs_nonneg _) h1
  exact mul_le_one₀ this (abs_nonneg _) h2

/-- **The cyclotomic closed form.** A mode has period `P` exactly when the product of its
    cosines is the cosine of `2 π a / P` with `a` prime to `P` and `2 a ≤ P`. -/
theorem phase_period_iff (k0 k1 k2 : ℝ) (P : ℕ) :
    HasPeriod (phase k0 k1 k2) P ↔
      0 < P ∧ ∃ a : ℕ, Nat.Coprime a P ∧ 2 * a ≤ P ∧
        frameCos k0 k1 k2 = cos (2 * π * a / P) := by
  have hb := abs_le.mp (frameCos_abs_le k0 k1 k2)
  rw [hasPeriod_iff _ (by unfold phase; exact Real.arccos_nonneg _)]
  constructor
  · rintro ⟨hP, a, ha, h⟩
    have hPR : (0 : ℝ) < P := by exact_mod_cast hP
    have hω : phase k0 k1 k2 = 2 * π * a / P := by
      field_simp
      linarith [h]
    refine ⟨hP, a, ha, ?_, ?_⟩
    · have hle : phase k0 k1 k2 ≤ π := Real.arccos_le_pi _
      rw [hω, div_le_iff₀ hPR] at hle
      have : (2 * a : ℝ) ≤ P := by nlinarith [Real.pi_pos]
      exact_mod_cast this
    · rw [← hω, phase, Real.cos_arccos hb.1 hb.2]
  · rintro ⟨hP, a, ha, h2a, hc⟩
    have hPR : (0 : ℝ) < P := by exact_mod_cast hP
    have hlo : 0 ≤ 2 * π * a / P := by positivity
    have hhi : 2 * π * a / P ≤ π := by
      rw [div_le_iff₀ hPR]
      have : (2 * a : ℝ) ≤ P := by exact_mod_cast h2a
      nlinarith [Real.pi_pos]
    have hω : phase k0 k1 k2 = 2 * π * a / P := by
      rw [phase, hc, Real.arccos_cos hlo hhi]
    refine ⟨hP, a, ha, ?_⟩
    rw [hω]
    field_simp

open Classical in
/-- The number of modes `n ∈ (ℤ/32)³` of the 32-lattice whose frame has period `P`. -/
noncomputable def modesOfPeriod (P : ℕ) : ℕ :=
  (Finset.univ.filter fun n : Fin 32 × Fin 32 × Fin 32 =>
    HasPeriod (phase (lat (n.1 : ℕ)) (lat (n.2.1 : ℕ)) (lat (n.2.2 : ℕ))) P).card

/-- **The census of the 32-lattice** (paper 2, Corollary c:32): `4, 4, 48, 5768, 48, 48, 96,
    192` modes at periods `1, 2, 3, 4, 6, 8, 16, 32`, and none at any other period. -/
def Census32 : Prop :=
  modesOfPeriod 1 = 4 ∧ modesOfPeriod 2 = 4 ∧ modesOfPeriod 3 = 48 ∧
  modesOfPeriod 4 = 5768 ∧ modesOfPeriod 6 = 48 ∧ modesOfPeriod 8 = 48 ∧
  modesOfPeriod 16 = 96 ∧ modesOfPeriod 32 = 192 ∧
  ∀ P : ℕ, P ∉ ({1, 2, 3, 4, 6, 8, 16, 32} : Finset ℕ) → modesOfPeriod P = 0

/-! ## Kernel proof of `Census32` (`periods_32`) -/

section CensusProof

open Polynomial

private theorem hasPeriod_unique {ω : ℝ} {P₁ P₂ : ℕ}
    (h1 : HasPeriod ω P₁) (h2 : HasPeriod ω P₂) : P₁ = P₂ :=
  le_antisymm (h1.2.2 P₂ h2.1 h2.2.1) (h2.2.2 P₁ h1.1 h1.2.1)

/-! ### 1. Algebraic integrality in `ℚ(ζ_32)` -/

/-- The 32nd cyclotomic field, written with prime power `2^5` for `isIntegralClosure_adjoin_singleton_of_prime_pow`. -/
private abbrev n32 : ℕ := 2 ^ 5
private abbrev K32 : Type := CyclotomicField n32 ℚ

/-- Named, because instance search reads `Algebra ℚ K32` as the rational algebra of a division ring and
    does not see through to `CyclotomicField.algebra` at instance transparency. -/
private instance instCyc32 : IsCyclotomicExtension {n32} ℚ K32 :=
  CyclotomicField.isCyclotomicExtension n32 ℚ

private noncomputable def ζ32 : K32 := IsCyclotomicExtension.zeta n32 ℚ K32

private theorem hζ32 : IsPrimitiveRoot ζ32 32 :=
  IsCyclotomicExtension.zeta_spec n32 ℚ K32

private noncomputable def zC : ℂ := Complex.exp (2 * π * Complex.I / 32)

private theorem hzC : IsPrimitiveRoot zC 32 :=
  Complex.isPrimitiveRoot_exp 32 (by norm_num)

private theorem zC_pow_32 : zC ^ 32 = 1 := hzC.pow_eq_one

private theorem zC_pow_16 : zC ^ 16 = -1 := by
  have hsq : (zC ^ 16) ^ 2 = 1 := by rw [← pow_mul]; exact zC_pow_32
  rcases sq_eq_one_iff.mp hsq with h | h
  · exfalso
    have hdvd := hzC.dvd_of_pow_eq_one 16 h
    omega
  · exact h

private theorem ζ32_pow_16 : ζ32 ^ 16 = -1 := by
  have hsq : (ζ32 ^ 16) ^ 2 = 1 := by rw [← pow_mul]; exact hζ32.pow_eq_one
  rcases sq_eq_one_iff.mp hsq with h | h
  · exfalso
    have hdvd := hζ32.dvd_of_pow_eq_one 16 h
    omega
  · exact h

/-- The embedding `ℚ(ζ_32) →ₐ[ℚ] ℂ` sending `ζ_32` to `exp(2πi/32)`. -/
private noncomputable def emb32 : K32 →ₐ[ℚ] ℂ :=
  ((IsCyclotomicExtension.zeta_spec n32 ℚ K32).embeddingsEquivPrimitiveRoots ℂ
    (Polynomial.cyclotomic.irreducible_rat (by norm_num : 0 < n32))).symm
    ⟨zC, (mem_primitiveRoots (by norm_num : 0 < n32)).mpr (by simpa [n32] using hzC)⟩

private theorem emb32_zeta : emb32 ζ32 = zC := by
  have h := ((IsCyclotomicExtension.zeta_spec n32 ℚ K32).embeddingsEquivPrimitiveRoots ℂ
    (Polynomial.cyclotomic.irreducible_rat (by norm_num : 0 < n32))).apply_symm_apply
    ⟨zC, (mem_primitiveRoots (by norm_num : 0 < n32)).mpr (by simpa [n32] using hzC)⟩
  exact congrArg Subtype.val h

private theorem two_cos_isIntegral (P a : ℕ) (hP : 0 < P) :
    IsIntegral ℤ ((2 * Real.cos (2 * π * a / P) : ℝ) : ℂ) := by
  have hcos : ((2 * Real.cos (2 * π * a / P) : ℝ) : ℂ) =
      Complex.exp (((2 * π * a / P : ℝ) : ℂ) * Complex.I) +
      Complex.exp (-(((2 * π * a / P : ℝ) : ℂ) * Complex.I)) := by
    rw [Complex.ofReal_mul, Complex.ofReal_ofNat, Complex.ofReal_cos, Complex.two_cos, neg_mul]
  rw [hcos]
  have hpow : ∀ s : ℂ, (s = 1 ∨ s = -1) →
      (Complex.exp (s * (((2 * π * a / P : ℝ) : ℂ) * Complex.I))) ^ P = 1 := by
    intro s hs
    rw [← Complex.exp_natCast_mul]
    have hP0 : (P : ℂ) ≠ 0 := by exact_mod_cast hP.ne'
    have hexp : (P : ℂ) * (s * (((2 * π * a / P : ℝ) : ℂ) * Complex.I)) =
        (s * a) * (2 * π * Complex.I) := by
      push_cast
      field_simp [hP0]
    rw [hexp]
    rcases hs with rfl | rfl
    · rw [one_mul, Complex.exp_natCast_mul, Complex.exp_two_pi_mul_I, one_pow]
    · rw [neg_one_mul, neg_mul, Complex.exp_neg, Complex.exp_natCast_mul,
        Complex.exp_two_pi_mul_I, one_pow, inv_one]
  have hint_u : ∀ u : ℂ, u ^ P = 1 → IsIntegral ℤ u := by
    intro u hu
    refine ⟨X ^ P - 1, Polynomial.monic_X_pow_sub_C 1 hP.ne', ?_⟩
    simp [hu]
  refine IsIntegral.add (hint_u _ ?_) (hint_u _ ?_)
  · simpa using hpow 1 (Or.inl rfl)
  · simpa using hpow (-1) (Or.inr rfl)

/-- If `∑ c_i zC^i = 8 cos(2πa/P)` with `P > 0`, then `4 ∣ c_i` for every `i : Fin 16`. -/
private theorem four_dvd_of_cyc32_eq_eight_cos (c : Fin 16 → ℤ) (P a : ℕ) (hP : 0 < P)
    (h : ∑ i : Fin 16, (c i : ℂ) * zC ^ i.val = ((8 * Real.cos (2 * π * a / P) : ℝ) : ℂ)) :
    ∀ i : Fin 16, (4 : ℤ) ∣ c i := by
  let x : K32 := ∑ i : Fin 16, (c i : K32) * ζ32 ^ i.val
  let y : K32 := x / 4
  have hφx : emb32 x = ∑ i : Fin 16, (c i : ℂ) * zC ^ i.val := by
    simp only [x, map_sum, map_mul, map_intCast, map_pow, emb32_zeta]
  have hφy : emb32 y = ((2 * Real.cos (2 * π * a / P) : ℝ) : ℂ) := by
    have hdiv : emb32 y = emb32 x / 4 := by
      simp only [y, map_div₀, map_ofNat]
    rw [hdiv, hφx, h]
    push_cast
    ring
  have hint_φy : IsIntegral ℤ (emb32 y) := by
    rw [hφy]; exact two_cos_isIntegral P a hP
  have hint_y : IsIntegral ℤ y := by
    rcases hint_φy with ⟨p, hp_monic, hp_eval⟩
    refine ⟨p, hp_monic, ?_⟩
    have hinj : Function.Injective emb32.toRingHom := RingHom.injective emb32.toRingHom
    apply hinj
    rw [map_zero]
    have hmap : emb32.toRingHom (Polynomial.aeval y p) = Polynomial.aeval (emb32 y) p :=
      (Polynomial.aeval_algHom_apply (emb32.restrictScalars ℤ) y p).symm
    change emb32.toRingHom (Polynomial.aeval y p) = 0
    rw [hmap]
    exact hp_eval
  have : Fact (Nat.Prime 2) := ⟨Nat.prime_two⟩
  have hic := IsCyclotomicExtension.Rat.isIntegralClosure_adjoin_singleton_of_prime_pow
    (p := 2) (k := 5) (K := K32) (IsCyclotomicExtension.zeta_spec n32 ℚ K32)
  obtain ⟨⟨y', hy'⟩, hyeq⟩ := hic.isIntegral_iff.mp hint_y
  have hy_mem : y ∈ Algebra.adjoin ℤ ({ζ32} : Set K32) := by
    have : y' = y := hyeq
    rw [← this]
    exact hy'
  rw [Algebra.adjoin_singleton_eq_range_aeval] at hy_mem
  obtain ⟨f, hf⟩ := hy_mem
  change Polynomial.aeval ζ32 f = y at hf
  let q : Polynomial ℤ := X ^ 16 + 1
  have hq_monic : q.Monic := Polynomial.monic_X_pow_add_C 1 (by norm_num)
  have hq_deg : q.natDegree = 16 := by
    dsimp only [q]
    rw [Polynomial.natDegree_add_eq_left_of_natDegree_lt]
    · simp
    · simp
  have hq_eval : Polynomial.aeval ζ32 q = 0 := by
    simp [q, ζ32_pow_16]
  let r : Polynomial ℤ := f %ₘ q
  have hr_eval : Polynomial.aeval ζ32 r = y := by
    have hdiv := Polynomial.modByMonic_add_div f q
    have hev := congrArg (Polynomial.aeval ζ32) hdiv
    simp only [map_add, map_mul, hq_eval, zero_mul, add_zero] at hev
    exact hev.trans hf
  have hr_sum : y = ∑ i : Fin 16, (r.coeff i.val : K32) * ζ32 ^ i.val := by
    rw [← hr_eval, Polynomial.aeval_eq_sum_range]
    have hlt : r.natDegree < 16 := by
      have hdeg := Polynomial.natDegree_modByMonic_lt f hq_monic (by
        intro h0; have := congrArg Polynomial.natDegree h0; simp [hq_deg] at this)
      change (f %ₘ q).natDegree < 16
      omega
    rw [Finset.sum_subset (Finset.range_mono (by omega : r.natDegree + 1 ≤ 16))]
    · rw [← Fin.sum_univ_eq_sum_range]
      refine Finset.sum_congr rfl fun i _ => ?_
      simp [Algebra.smul_def]
    · intro k _ hk
      have hgt : r.natDegree < k := by
        simp only [Finset.mem_range, not_lt] at hk
        omega
      rw [Polynomial.coeff_eq_zero_of_natDegree_lt hgt]
      simp
  have h4y : (4 : K32) * y = x := by
    dsimp only [y]
    ring
  have heq : ∑ i : Fin 16, (c i : ℚ) • ζ32 ^ i.val =
      ∑ i : Fin 16, ((4 * r.coeff i.val : ℤ) : ℚ) • ζ32 ^ i.val := by
    have hsm : ∀ (q : ℚ) (z : K32), q • z = (q : K32) * z := fun q z =>
      (Algebra.smul_def q z).trans (by rw [eq_ratCast])
    have hl : ∑ i : Fin 16, (c i : ℚ) • ζ32 ^ i.val = x := by
      simp only [x, hsm, Rat.cast_intCast]
    have hr : ∑ i : Fin 16, ((4 * r.coeff i.val : ℤ) : ℚ) • ζ32 ^ i.val = (4 : K32) * y := by
      rw [hr_sum, Finset.mul_sum]
      refine Finset.sum_congr rfl fun i _ => ?_
      simp only [hsm]
      push_cast
      ring
    rw [hl, hr, h4y]
  let pb := (IsCyclotomicExtension.zeta_spec n32 ℚ K32).powerBasis ℚ
  have hdim : pb.dim = 16 := by
    dsimp only [pb]
    have hmin : minpoly ℚ (IsCyclotomicExtension.zeta n32 ℚ K32) = Polynomial.cyclotomic n32 ℚ :=
      ((IsCyclotomicExtension.zeta_spec n32 ℚ K32).minpoly_eq_cyclotomic_of_irreducible
        (Polynomial.cyclotomic.irreducible_rat (by norm_num : 0 < n32))).symm
    rw [IsPrimitiveRoot.powerBasis_dim, hmin, Polynomial.natDegree_cyclotomic]
    decide
  have hlin : LinearIndependent ℚ (fun i : Fin 16 => ζ32 ^ i.val) := by
    have hbi := pb.basis.linearIndependent
    have heq_f : (fun i : Fin 16 => ζ32 ^ i.val) = pb.basis ∘ Fin.cast hdim.symm := by
      funext i
      simp only [Function.comp_apply, PowerBasis.basis_eq_pow, pb,
        IsPrimitiveRoot.powerBasis_gen, ζ32]
      rfl
    rw [heq_f]
    exact hbi.comp _ (Fin.cast_injective _)
  have hcoeff := Fintype.linearIndependent_iff.mp hlin (fun i => (c i : ℚ) - ((4 * r.coeff i.val : ℤ) : ℚ)) (by
    simp only [sub_smul, Finset.sum_sub_distrib]
    exact sub_eq_zero.mpr heq)
  intro i
  have hi : (c i : ℚ) = ((4 * r.coeff i.val : ℤ) : ℚ) := sub_eq_zero.mp (hcoeff i)
  have hiZ : c i = 4 * r.coeff i.val := by exact_mod_cast hi
  exact ⟨r.coeff i.val, hiZ⟩

/-! ### 2. Exact `ℤ[ζ_32]` coordinates of `8 cos(π a / 16) cos(π b / 16) cos(π c / 16)` -/

/-- Coefficient of `z^i` in `z^k` modulo `z^16 = -1`. -/
private def zc (k : ℤ) (i : Fin 16) : ℤ :=
  let r := k % 32
  if r = (i.val : ℤ) then 1
  else if r = (i.val : ℤ) + 16 then -1
  else 0

private theorem zC_zpow_eq_sum (k : ℤ) :
    zC ^ k = ∑ i : Fin 16, (zc k i : ℂ) * zC ^ i.val := by
  have hzne : zC ≠ 0 := hzC.ne_zero (by norm_num)
  have hk : k = k % 32 + 32 * (k / 32) := (Int.emod_add_mul_ediv k 32).symm
  have hmod : zC ^ k = zC ^ (k % 32) := by
    conv_lhs => rw [hk]
    rw [zpow_add₀ hzne, zpow_mul, show zC ^ (32 : ℤ) = 1 from by exact_mod_cast zC_pow_32,
      one_zpow, mul_one]
  rw [hmod]
  have hr0 : 0 ≤ k % 32 := Int.emod_nonneg k (by norm_num)
  have hr32 : k % 32 < 32 := Int.emod_lt_of_pos k (by norm_num)
  by_cases h16 : k % 32 < 16
  · let i0 : Fin 16 := ⟨(k % 32).toNat, by omega⟩
    have hi0 : (i0.val : ℤ) = k % 32 := by simp [i0]; omega
    rw [Finset.sum_eq_single i0]
    · simp only [zc, hi0, ↓reduceIte, Int.cast_one, one_mul]
      rw [← zpow_natCast, hi0]
    · intro j _ hj
      have hne1 : k % 32 ≠ (j.val : ℤ) := by
        intro h; apply hj; exact Fin.ext (by omega)
      have hne2 : k % 32 ≠ (j.val : ℤ) + 16 := by omega
      simp [zc, hne1, hne2]
    · intro h; exact absurd (Finset.mem_univ i0) h
  · let i0 : Fin 16 := ⟨(k % 32 - 16).toNat, by omega⟩
    have hi0 : (i0.val : ℤ) + 16 = k % 32 := by simp [i0]; omega
    rw [Finset.sum_eq_single i0]
    · have hne1 : k % 32 ≠ (i0.val : ℤ) := by omega
      simp only [zc, hne1, hi0, ↓reduceIte, Int.cast_neg, Int.cast_one, neg_one_mul]
      conv_lhs => rw [← hi0]
      rw [zpow_add₀ hzne, show zC ^ (16 : ℤ) = -1 from by exact_mod_cast zC_pow_16,
        zpow_natCast, mul_neg_one]
    · intro j _ hj
      have hne1 : k % 32 ≠ (j.val : ℤ) := by omega
      have hne2 : k % 32 ≠ (j.val : ℤ) + 16 := by
        intro h; apply hj; exact Fin.ext (by omega)
      simp [zc, hne1, hne2]
    · intro h; exact absurd (Finset.mem_univ i0) h

private theorem two_cos_pi_div_16 (m : ℕ) :
    ((2 * Real.cos (π * m / 16) : ℝ) : ℂ) = zC ^ (m : ℤ) + zC ^ (-(m : ℤ)) := by
  rw [Complex.ofReal_mul, Complex.ofReal_ofNat, Complex.ofReal_cos, Complex.two_cos,
    zC, zpow_natCast, zpow_neg, zpow_natCast, ← Complex.exp_natCast_mul, ← Complex.exp_neg]
  congr 1 <;> congr 1 <;> push_cast <;> ring

/-- Coordinate `i` of `8 cos(π a / 16) cos(π b / 16) cos(π c / 16)` in `ℤ[ζ_32]`. -/
private def coeff3 (a b c : ℕ) (i : Fin 16) : ℤ :=
  let za : ℤ := a; let zb : ℤ := b; let zc_ : ℤ := c
  zc (za + zb + zc_) i + zc (za + zb - zc_) i +
  zc (za - zb + zc_) i + zc (za - zb - zc_) i +
  zc (-za + zb + zc_) i + zc (-za + zb - zc_) i +
  zc (-za - zb + zc_) i + zc (-za - zb - zc_) i

private theorem eight_cos_prod_eq_sum (a b c : ℕ) :
    ((8 * (Real.cos (π * a / 16) * Real.cos (π * b / 16) * Real.cos (π * c / 16)) : ℝ) : ℂ) =
      ∑ i : Fin 16, (coeff3 a b c i : ℂ) * zC ^ i.val := by
  have hzne : zC ≠ 0 := hzC.ne_zero (by norm_num)
  have hprod : ((8 * (Real.cos (π * a / 16) * Real.cos (π * b / 16) * Real.cos (π * c / 16)) : ℝ) : ℂ) =
      ((2 * Real.cos (π * a / 16) : ℝ) : ℂ) * ((2 * Real.cos (π * b / 16) : ℝ) : ℂ) *
      ((2 * Real.cos (π * c / 16) : ℝ) : ℂ) := by push_cast; ring
  rw [hprod, two_cos_pi_div_16 a, two_cos_pi_div_16 b, two_cos_pi_div_16 c]
  have hexp : ∀ (x y w : ℤ), zC ^ x * zC ^ y * zC ^ w = zC ^ (x + y + w) := by
    intro x y w; rw [← zpow_add₀ hzne, ← zpow_add₀ hzne]
  have h8 : (zC ^ (a : ℤ) + zC ^ (-(a : ℤ))) * (zC ^ (b : ℤ) + zC ^ (-(b : ℤ))) *
      (zC ^ (c : ℤ) + zC ^ (-(c : ℤ))) =
      zC ^ ((a : ℤ) + b + c) + zC ^ ((a : ℤ) + b - c) +
      zC ^ ((a : ℤ) - b + c) + zC ^ ((a : ℤ) - b - c) +
      zC ^ (-(a : ℤ) + b + c) + zC ^ (-(a : ℤ) + b - c) +
      zC ^ (-(a : ℤ) - b + c) + zC ^ (-(a : ℤ) - b - c) := by
    have e1 := hexp a b c
    have e2 := hexp a b (-c)
    have e3 := hexp a (-b) c
    have e4 := hexp a (-b) (-c)
    have e5 := hexp (-a) b c
    have e6 := hexp (-a) b (-c)
    have e7 := hexp (-a) (-b) c
    have e8 := hexp (-a) (-b) (-c)
    simp only [sub_eq_add_neg] at *
    linear_combination e1 + e2 + e3 + e4 + e5 + e6 + e7 + e8
  rw [h8]
  rw [zC_zpow_eq_sum, zC_zpow_eq_sum, zC_zpow_eq_sum, zC_zpow_eq_sum,
      zC_zpow_eq_sum, zC_zpow_eq_sum, zC_zpow_eq_sum, zC_zpow_eq_sum]
  simp only [← Finset.sum_add_distrib, coeff3, Int.cast_add, add_mul]

/-! ### 3. The 111 non-returning canonical triples fail divisibility by 4 -/

private def isSpecialTriple (a b c : Fin 8) : Bool :=
  (a.val == 0 && b.val == 0) || (a.val == 0 && b.val == 4 && c.val == 4)

private def tripleNotDiv4 (a b c : Fin 8) : Bool :=
  !(decide (a.val ≤ b.val ∧ b.val ≤ c.val)) || isSpecialTriple a b c ||
    (List.finRange 16).any fun i => decide (coeff3 a.val b.val c.val i % 4 ≠ 0)

private theorem tripleNotDiv4_all : ∀ a b c : Fin 8, tripleNotDiv4 a b c = true := by decide +kernel

private theorem non_special_no_period (a b c : Fin 8) (hab : a.val ≤ b.val) (hbc : b.val ≤ c.val)
    (hns : isSpecialTriple a b c = false) (ε : ℤ) (hε : ε = 1 ∨ ε = -1)
    (P k : ℕ) (hP : 0 < P) :
    (ε : ℝ) * (Real.cos (π * a.val / 16) * Real.cos (π * b.val / 16) * Real.cos (π * c.val / 16)) ≠
      Real.cos (2 * π * k / P) := by
  intro heq
  have hok := tripleNotDiv4_all a b c
  have hord_true : decide (a.val ≤ b.val ∧ b.val ≤ c.val) = true := decide_eq_true ⟨hab, hbc⟩
  unfold tripleNotDiv4 at hok
  rw [hord_true, hns] at hok
  simp only [Bool.not_true, Bool.false_or, List.any_eq_true, List.mem_finRange, true_and,
    decide_eq_true_eq] at hok
  obtain ⟨i, hi⟩ := hok
  have hsum : ∑ j : Fin 16, ((ε * coeff3 a.val b.val c.val j : ℤ) : ℂ) * zC ^ j.val =
      ((8 * Real.cos (2 * π * k / P) : ℝ) : ℂ) := by
    have hmul : ((8 * ((ε : ℝ) * (Real.cos (π * a.val / 16) * Real.cos (π * b.val / 16) *
        Real.cos (π * c.val / 16))) : ℝ) : ℂ) = ((8 * Real.cos (2 * π * k / P) : ℝ) : ℂ) := by
      rw [heq]
    rw [← hmul]
    have h1 : ((8 * ((ε : ℝ) * (Real.cos (π * a.val / 16) * Real.cos (π * b.val / 16) *
        Real.cos (π * c.val / 16))) : ℝ) : ℂ) =
      (ε : ℂ) * ((8 * (Real.cos (π * a.val / 16) * Real.cos (π * b.val / 16) *
        Real.cos (π * c.val / 16)) : ℝ) : ℂ) := by push_cast; ring
    rw [h1, eight_cos_prod_eq_sum, Finset.mul_sum]
    refine Finset.sum_congr rfl fun j _ => ?_
    push_cast; ring
  have hdvd := four_dvd_of_cyc32_eq_eight_cos (fun j => ε * coeff3 a.val b.val c.val j) P k hP hsum i
  rcases hε with rfl | rfl
  · simp only [one_mul] at hdvd
    exact hi (Int.emod_eq_zero_of_dvd hdvd)
  · simp only [neg_one_mul, dvd_neg] at hdvd
    exact hi (Int.emod_eq_zero_of_dvd hdvd)

/-! ### 4. Folding `Fin 32` to `Fin 9` with sign, and exact classification -/

private def fold (n : Fin 32) : Fin 9 :=
  let r := if n.val ≤ 16 then n.val else 32 - n.val
  if h : r ≤ 8 then ⟨r, by omega⟩ else ⟨16 - r, by omega⟩

private def sgn (n : Fin 32) : ℤ :=
  let r := if n.val ≤ 16 then n.val else 32 - n.val
  if r ≤ 8 then 1 else -1

private theorem sgn_pm (n : Fin 32) : sgn n = 1 ∨ sgn n = -1 := by
  unfold sgn
  dsimp only
  split_ifs <;> simp

private theorem cos_lat_eq_sgn_fold (n : Fin 32) :
    Real.cos (lat n.val) = (sgn n : ℝ) * Real.cos (π * (fold n).val / 16) := by
  unfold lat fold sgn
  dsimp only
  simp only [Int.cast_natCast]
  by_cases h16 : n.val ≤ 16
  · simp only [h16, ↓reduceIte]
    by_cases h8 : n.val ≤ 8
    · simp only [h8, ↓reduceDIte, ↓reduceIte, Int.cast_one, one_mul]
      congr 1; ring
    · simp only [h8, ↓reduceDIte, ↓reduceIte, Int.cast_neg, Int.cast_one, neg_one_mul]
      have harg : 2 * π * ((n.val : ℕ) : ℝ) / 32 = π - π * ((16 - n.val : ℕ) : ℝ) / 16 := by
        rw [Nat.cast_sub (by omega)]; push_cast; ring
      rw [harg, Real.cos_pi_sub]
  · simp only [h16, ↓reduceIte]
    by_cases h8 : 32 - n.val ≤ 8
    · simp only [h8, ↓reduceDIte, ↓reduceIte, Int.cast_one, one_mul]
      have harg : 2 * π * ((n.val : ℕ) : ℝ) / 32 = 2 * π - π * ((32 - n.val : ℕ) : ℝ) / 16 := by
        rw [Nat.cast_sub (by omega)]; push_cast; ring
      rw [harg, Real.cos_two_pi_sub]
    · simp only [h8, ↓reduceDIte, ↓reduceIte, Int.cast_neg, Int.cast_one, neg_one_mul]
      have harg : 2 * π * ((n.val : ℕ) : ℝ) / 32 = π + π * ((16 - (32 - n.val) : ℕ) : ℝ) / 16 := by
        rw [Nat.cast_sub (by omega), Nat.cast_sub (by omega)]; push_cast; ring
      rw [harg, add_comm π, Real.cos_add_pi]

/-- Sort three elements of `Fin 9` into nondecreasing order. -/
private def sort3 (x y z : Fin 9) : Fin 9 × Fin 9 × Fin 9 :=
  if x.val ≤ y.val then
    if y.val ≤ z.val then (x, y, z)
    else if x.val ≤ z.val then (x, z, y)
    else (z, x, y)
  else
    if x.val ≤ z.val then (y, x, z)
    else if y.val ≤ z.val then (y, z, x)
    else (z, y, x)

private theorem sort3_ordered (x y z : Fin 9) :
    (sort3 x y z).1.val ≤ (sort3 x y z).2.1.val ∧
    (sort3 x y z).2.1.val ≤ (sort3 x y z).2.2.val := by
  unfold sort3
  split_ifs <;> dsimp only <;> omega

private theorem sort3_prod (f : Fin 9 → ℝ) (x y z : Fin 9) :
    f x * f y * f z = f (sort3 x y z).1 * f (sort3 x y z).2.1 * f (sort3 x y z).2.2 := by
  unfold sort3
  split_ifs <;> ring

/-- Exact period of a sorted folded triple `(a, b, c)` and sign `pos` (`0` = never returns). -/
private def classifySorted (a b c : Fin 9) (pos : Bool) : ℕ :=
  if c.val = 8 then 4
  else if a.val = 0 ∧ b.val = 0 ∧ c.val = 0 then (if pos then 1 else 2)
  else if a.val = 0 ∧ b.val = 4 ∧ c.val = 4 then (if pos then 6 else 3)
  else if a.val = 0 ∧ b.val = 0 then 32 / Nat.gcd c.val 32
  else 0

private def classifyFold (x y z : Fin 9) (pos : Bool) : ℕ :=
  let t := sort3 x y z
  classifySorted t.1 t.2.1 t.2.2 pos

private def classify (n : Fin 32 × Fin 32 × Fin 32) : ℕ :=
  classifyFold (fold n.1) (fold n.2.1) (fold n.2.2) (decide (sgn n.1 * sgn n.2.1 * sgn n.2.2 = 1))

private theorem classifySorted_mem :
    ∀ (a b c : Fin 9) (pos : Bool),
      classifySorted a b c pos = 0 ∨
      classifySorted a b c pos ∈ ({1, 2, 3, 4, 6, 8, 16, 32} : Finset ℕ) := by decide +kernel

private theorem hasPeriod_of_axis_cos (c : ℕ) (hc1 : 1 ≤ c) (hc7 : c ≤ 7) (ε : ℤ)
    (hε : ε = 1 ∨ ε = -1) (k0 k1 k2 : ℝ)
    (hf : frameCos k0 k1 k2 = (ε : ℝ) * Real.cos (π * c / 16)) :
    HasPeriod (phase k0 k1 k2) (32 / Nat.gcd c 32) := by
  rw [phase_period_iff]
  have hcases : c = 1 ∨ c = 2 ∨ c = 3 ∨ c = 4 ∨ c = 5 ∨ c = 6 ∨ c = 7 := by omega
  rcases hε with rfl | rfl
  · rcases hcases with rfl | rfl | rfl | rfl | rfl | rfl | rfl
    · refine ⟨by norm_num, 1, by decide, by norm_num, ?_⟩
      rw [hf]; push_cast; rw [one_mul]; congr 1; ring
    · refine ⟨by norm_num, 1, by decide, by norm_num, ?_⟩
      rw [hf]; push_cast; rw [one_mul]; congr 1; ring
    · refine ⟨by norm_num, 3, by decide, by norm_num, ?_⟩
      rw [hf]; push_cast; rw [one_mul]; congr 1; ring
    · refine ⟨by norm_num, 1, by decide, by norm_num, ?_⟩
      rw [hf]; push_cast; rw [one_mul]; congr 1; ring
    · refine ⟨by norm_num, 5, by decide, by norm_num, ?_⟩
      rw [hf]; push_cast; rw [one_mul]; congr 1; ring
    · refine ⟨by norm_num, 3, by decide, by norm_num, ?_⟩
      rw [hf]; push_cast; rw [one_mul]; congr 1; ring
    · refine ⟨by norm_num, 7, by decide, by norm_num, ?_⟩
      rw [hf]; push_cast; rw [one_mul]; congr 1; ring
  · rcases hcases with rfl | rfl | rfl | rfl | rfl | rfl | rfl
    · refine ⟨by norm_num, 15, by decide, by norm_num, ?_⟩
      rw [hf]; push_cast; rw [neg_one_mul, ← Real.cos_pi_sub]; congr 1; ring
    · refine ⟨by norm_num, 7, by decide, by norm_num, ?_⟩
      rw [hf]; push_cast; rw [neg_one_mul, ← Real.cos_pi_sub]; congr 1; ring
    · refine ⟨by norm_num, 13, by decide, by norm_num, ?_⟩
      rw [hf]; push_cast; rw [neg_one_mul, ← Real.cos_pi_sub]; congr 1; ring
    · refine ⟨by norm_num, 3, by decide, by norm_num, ?_⟩
      rw [hf]; push_cast; rw [neg_one_mul, ← Real.cos_pi_sub]; congr 1; ring
    · refine ⟨by norm_num, 11, by decide, by norm_num, ?_⟩
      rw [hf]; push_cast; rw [neg_one_mul, ← Real.cos_pi_sub]; congr 1; ring
    · refine ⟨by norm_num, 5, by decide, by norm_num, ?_⟩
      rw [hf]; push_cast; rw [neg_one_mul, ← Real.cos_pi_sub]; congr 1; ring
    · refine ⟨by norm_num, 9, by decide, by norm_num, ?_⟩
      rw [hf]; push_cast; rw [neg_one_mul, ← Real.cos_pi_sub]; congr 1; ring

/-- **Exact period classification on the 32-lattice**: a mode `n ∈ (ℤ/32)³` has period `P`
    if and only if `classify n = P` and `P ≠ 0`. -/
private theorem hasPeriod_iff_classify (n : Fin 32 × Fin 32 × Fin 32) (P : ℕ) :
    HasPeriod (phase (lat (n.1 : ℕ)) (lat (n.2.1 : ℕ)) (lat (n.2.2 : ℕ))) P ↔
      classify n = P ∧ P ≠ 0 := by
  set k0 := lat (n.1 : ℕ)
  set k1 := lat (n.2.1 : ℕ)
  set k2 := lat (n.2.2 : ℕ)
  set ε : ℤ := sgn n.1 * sgn n.2.1 * sgn n.2.2
  have hε : ε = 1 ∨ ε = -1 := by
    rcases sgn_pm n.1 with h1 | h1 <;> rcases sgn_pm n.2.1 with h2 | h2 <;>
      rcases sgn_pm n.2.2 with h3 | h3 <;> simp [ε, h1, h2, h3]
  set t := sort3 (fold n.1) (fold n.2.1) (fold n.2.2)
  set a := t.1; set b := t.2.1; set c := t.2.2
  have hord := sort3_ordered (fold n.1) (fold n.2.1) (fold n.2.2)
  have hab : a.val ≤ b.val := hord.1
  have hbc : b.val ≤ c.val := hord.2
  have hfc : frameCos k0 k1 k2 =
      (ε : ℝ) * (Real.cos (π * a.val / 16) * Real.cos (π * b.val / 16) * Real.cos (π * c.val / 16)) := by
    unfold frameCos
    rw [cos_lat_eq_sgn_fold n.1, cos_lat_eq_sgn_fold n.2.1, cos_lat_eq_sgn_fold n.2.2]
    have hprod := sort3_prod (fun m : Fin 9 => Real.cos (π * m.val / 16)) (fold n.1) (fold n.2.1) (fold n.2.2)
    have : (ε : ℝ) = (sgn n.1 : ℝ) * (sgn n.2.1 : ℝ) * (sgn n.2.2 : ℝ) := by simp [ε]
    rw [this]
    calc ((sgn n.1 : ℝ) * Real.cos (π * (fold n.1).val / 16)) *
           ((sgn n.2.1 : ℝ) * Real.cos (π * (fold n.2.1).val / 16)) *
           ((sgn n.2.2 : ℝ) * Real.cos (π * (fold n.2.2).val / 16))
        = ((sgn n.1 : ℝ) * (sgn n.2.1 : ℝ) * (sgn n.2.2 : ℝ)) *
            (Real.cos (π * (fold n.1).val / 16) * Real.cos (π * (fold n.2.1).val / 16) *
             Real.cos (π * (fold n.2.2).val / 16)) := by ring
      _ = _ := by rw [hprod]
  have hcls : classify n = classifySorted a b c (decide (ε = 1)) := rfl
  rw [hcls]
  unfold classifySorted
  by_cases hc8 : c.val = 8
  · simp only [hc8, ↓reduceIte]
    have hp4 : HasPeriod (phase k0 k1 k2) 4 := by
      rw [phase_period_iff]
      refine ⟨by norm_num, 1, by decide, by norm_num, ?_⟩
      rw [hfc, hc8]
      have h0 : Real.cos (π * (8 : ℕ) / 16) = 0 := by
        rw [show π * ((8 : ℕ) : ℝ) / 16 = π / 2 by push_cast; ring, Real.cos_pi_div_two]
      have h1 : Real.cos (2 * π * (1 : ℕ) / (4 : ℕ)) = 0 := by
        rw [show 2 * π * ((1 : ℕ) : ℝ) / (4 : ℕ) = π / 2 by push_cast; ring, Real.cos_pi_div_two]
      rw [h0, h1]; ring
    constructor
    · intro hP; exact ⟨hasPeriod_unique hp4 hP, by have := hasPeriod_unique hp4 hP; omega⟩
    · rintro ⟨rfl, _⟩; exact hp4
  · simp only [hc8, ↓reduceIte]
    by_cases h000 : a.val = 0 ∧ b.val = 0 ∧ c.val = 0
    · simp only [h000, and_self, ↓reduceIte]
      have hfc1 : frameCos k0 k1 k2 = (ε : ℝ) := by
        rw [hfc, h000.1, h000.2.1, h000.2.2]; simp
      rcases hε with h1 | h1
      · simp only [h1, show decide ((1 : ℤ) = 1) = true by decide, ↓reduceIte]
        have hp1 : HasPeriod (phase k0 k1 k2) 1 := by
          rw [phase_period_iff]
          refine ⟨by norm_num, 0, by decide, by norm_num, ?_⟩
          rw [hfc1, h1]; simp
        constructor
        · intro hP; exact ⟨hasPeriod_unique hp1 hP, by have := hasPeriod_unique hp1 hP; omega⟩
        · rintro ⟨rfl, _⟩; exact hp1
      · simp only [h1, show decide ((-1 : ℤ) = 1) = false by decide, Bool.false_eq_true, ↓reduceIte]
        have hp2 : HasPeriod (phase k0 k1 k2) 2 := by
          rw [phase_period_iff]
          refine ⟨by norm_num, 1, by decide, by norm_num, ?_⟩
          rw [hfc1, h1]
          rw [show 2 * π * ((1 : ℕ) : ℝ) / (2 : ℕ) = π by push_cast; ring, Real.cos_pi]; norm_num
        constructor
        · intro hP; exact ⟨hasPeriod_unique hp2 hP, by have := hasPeriod_unique hp2 hP; omega⟩
        · rintro ⟨rfl, _⟩; exact hp2
    · simp only [h000, ↓reduceIte]
      by_cases h044 : a.val = 0 ∧ b.val = 4 ∧ c.val = 4
      · simp only [h044, and_self, ↓reduceIte]
        have hfc2 : frameCos k0 k1 k2 = (ε : ℝ) * (1 / 2) := by
          rw [hfc, h044.1, h044.2.1, h044.2.2]
          have h4 : Real.cos (π * ((4 : ℕ) : ℝ) / 16) = Real.sqrt 2 / 2 := by
            rw [show π * ((4 : ℕ) : ℝ) / 16 = π / 4 by push_cast; ring, Real.cos_pi_div_four]
          simp only [Nat.cast_zero, mul_zero, zero_div, Real.cos_zero, one_mul, h4]
          have hs : Real.sqrt 2 * Real.sqrt 2 = 2 := Real.mul_self_sqrt (by norm_num)
          have hhalf : Real.sqrt 2 / 2 * (Real.sqrt 2 / 2) = 1 / 2 := by nlinarith
          rw [hhalf]
        rcases hε with h1 | h1
        · simp only [h1, show decide ((1 : ℤ) = 1) = true by decide, ↓reduceIte]
          have hp6 : HasPeriod (phase k0 k1 k2) 6 := by
            rw [phase_period_iff]
            refine ⟨by norm_num, 1, by decide, by norm_num, ?_⟩
            rw [hfc2, h1, show 2 * π * ((1 : ℕ) : ℝ) / (6 : ℕ) = π / 3 by push_cast; ring,
              Real.cos_pi_div_three]; norm_num
          constructor
          · intro hP; exact ⟨hasPeriod_unique hp6 hP, by have := hasPeriod_unique hp6 hP; omega⟩
          · rintro ⟨rfl, _⟩; exact hp6
        · simp only [h1, show decide ((-1 : ℤ) = 1) = false by decide, Bool.false_eq_true, ↓reduceIte]
          have hp3 : HasPeriod (phase k0 k1 k2) 3 := by
            rw [phase_period_iff]
            refine ⟨by norm_num, 1, by decide, by norm_num, ?_⟩
            rw [hfc2, h1, show 2 * π * ((1 : ℕ) : ℝ) / (3 : ℕ) = π - π / 3 by push_cast; ring,
              Real.cos_pi_sub, Real.cos_pi_div_three]; norm_num
          constructor
          · intro hP; exact ⟨hasPeriod_unique hp3 hP, by have := hasPeriod_unique hp3 hP; omega⟩
          · rintro ⟨rfl, _⟩; exact hp3
      · simp only [h044, ↓reduceIte]
        by_cases h00 : a.val = 0 ∧ b.val = 0
        · simp only [h00, and_self, ↓reduceIte]
          have hc1 : 1 ≤ c.val := by omega
          have hc7 : c.val ≤ 7 := by omega
          have hfc_ax : frameCos k0 k1 k2 = (ε : ℝ) * Real.cos (π * c.val / 16) := by
            rw [hfc, h00.1, h00.2]; simp
          have hp := hasPeriod_of_axis_cos c.val hc1 hc7 ε hε k0 k1 k2 hfc_ax
          have hpos : 32 / Nat.gcd c.val 32 ≠ 0 := by
            have hcases : c.val = 1 ∨ c.val = 2 ∨ c.val = 3 ∨ c.val = 4 ∨
                c.val = 5 ∨ c.val = 6 ∨ c.val = 7 := by omega
            rcases hcases with h | h | h | h | h | h | h <;> rw [h] <;> decide
          constructor
          · intro hP; exact ⟨hasPeriod_unique hp hP, by rw [← hasPeriod_unique hp hP]; exact hpos⟩
          · rintro ⟨rfl, _⟩; exact hp
        · simp only [h00, ↓reduceIte]
          constructor
          · intro hP
            exfalso
            rw [phase_period_iff] at hP
            rcases hP with ⟨hPpos, k, _, _, hcos⟩
            have hc8' : c.val < 8 := by omega
            have ha8' : a.val < 8 := by omega
            have hb8' : b.val < 8 := by omega
            let a' : Fin 8 := ⟨a.val, ha8'⟩
            let b' : Fin 8 := ⟨b.val, hb8'⟩
            let c' : Fin 8 := ⟨c.val, hc8'⟩
            have hns : isSpecialTriple a' b' c' = false := by
              unfold isSpecialTriple
              rw [Bool.or_eq_false_iff, Bool.and_eq_false_iff, Bool.and_eq_false_iff,
                Bool.and_eq_false_iff]
              simp only [beq_eq_false_iff_ne, a', b', c']
              refine ⟨?_, ?_⟩
              · by_cases ha0 : a.val = 0
                · right; omega
                · left; exact ha0
              · by_cases ha0 : a.val = 0
                · by_cases hb4 : b.val = 4
                  · right; omega
                  · left; right; exact hb4
                · left; left; exact ha0
            have hcos' : (ε : ℝ) * (Real.cos (π * a'.val / 16) * Real.cos (π * b'.val / 16) *
                Real.cos (π * c'.val / 16)) = Real.cos (2 * π * k / P) := by
              change (ε : ℝ) * (Real.cos (π * a.val / 16) * Real.cos (π * b.val / 16) *
                Real.cos (π * c.val / 16)) = Real.cos (2 * π * k / P)
              rw [← hfc]
              exact hcos
            exact non_special_no_period a' b' c' hab hbc hns ε hε P k hPpos hcos'
          · rintro ⟨h0, hne⟩; exact absurd h0.symm hne

/-! ### 5. Exact fiberwise counts over `Fin 9³` -/

private def mult (m : Fin 9) (pos : Bool) : ℕ :=
  match m.val, pos with
  | 0, true => 1
  | 0, false => 1
  | 8, true => 2
  | 8, false => 0
  | _, _ => 2

private theorem card_fold_sgn :
    ∀ (m : Fin 9) (b : Bool),
      (Finset.univ.filter fun n : Fin 32 => fold n = m ∧ decide (sgn n = 1) = b).card =
        mult m b := by decide +kernel

private def countPeriod (P : ℕ) : ℕ :=
  ∑ m0 : Fin 9, ∑ b0 : Bool, ∑ m1 : Fin 9, ∑ b1 : Bool, ∑ m2 : Fin 9, ∑ b2 : Bool,
    mult m0 b0 * (mult m1 b1 * (mult m2 b2 *
      if classifyFold m0 m1 m2 (b0 == (b1 == b2)) = P then 1 else 0))

private theorem modesOfPeriod_eq_countPeriod (P : ℕ) (hP : P ≠ 0) :
    modesOfPeriod P = countPeriod P := by
  classical
  have h1 : modesOfPeriod P =
      (Finset.univ.filter fun n : Fin 32 × Fin 32 × Fin 32 => classify n = P).card := by
    unfold modesOfPeriod
    apply congrArg Finset.card
    ext n
    simp only [Finset.mem_filter, Finset.mem_univ, true_and, hasPeriod_iff_classify, hP, ne_eq,
      not_false_eq_true, and_true]
  rw [h1, Finset.card_filter]
  have hsgn_bool : ∀ n0 n1 n2 : Fin 32,
      decide (sgn n0 * sgn n1 * sgn n2 = 1) =
        (decide (sgn n0 = 1) == (decide (sgn n1 = 1) == decide (sgn n2 = 1))) := by
    intro n0 n1 n2
    rcases sgn_pm n0 with h0 | h0 <;> rcases sgn_pm n1 with h1 | h1 <;>
      rcases sgn_pm n2 with h2 | h2 <;> simp [h0, h1, h2]
  have hfactor : ∀ (g : Fin 9 × Bool → ℕ),
      (∑ n : Fin 32, g (fold n, decide (sgn n = 1))) =
        ∑ m : Fin 9, ∑ b : Bool, mult m b * g (m, b) := by
    intro g
    rw [← Fintype.sum_prod_type']
    rw [← Finset.sum_fiberwise_of_maps_to (s := Finset.univ)
      (t := (Finset.univ : Finset (Fin 9 × Bool)))
      (g := fun n : Fin 32 => (fold n, decide (sgn n = 1))) (fun _ _ => Finset.mem_univ _)]
    refine Finset.sum_congr rfl fun mb _ => ?_
    have hconst : ∀ n ∈ Finset.univ.filter (fun n : Fin 32 => (fold n, decide (sgn n = 1)) = mb),
        g (fold n, decide (sgn n = 1)) = g mb := fun n hn => by
      rw [(Finset.mem_filter.mp hn).2]
    rw [Finset.sum_congr rfl hconst, Finset.sum_const, smul_eq_mul]
    congr 1
    have hfilt : (Finset.univ.filter fun n : Fin 32 => (fold n, decide (sgn n = 1)) = mb) =
        (Finset.univ.filter fun n : Fin 32 => fold n = mb.1 ∧ decide (sgn n = 1) = mb.2) := by
      ext n; simp [Prod.ext_iff]
    rw [hfilt, card_fold_sgn]
  rw [Fintype.sum_prod_type]
  simp_rw [Fintype.sum_prod_type, classify, hsgn_bool]
  have step1 := hfactor (fun p0 => ∑ n1 : Fin 32, ∑ n2 : Fin 32,
    if classifyFold p0.1 (fold n1) (fold n2) (p0.2 == (decide (sgn n1 = 1) == decide (sgn n2 = 1))) = P
    then 1 else 0)
  dsimp only at step1
  rw [step1]
  unfold countPeriod
  refine Finset.sum_congr rfl fun m0 _ => Finset.sum_congr rfl fun b0 _ => ?_
  have step2 := hfactor (fun p1 => ∑ n2 : Fin 32,
    if classifyFold m0 p1.1 (fold n2) (b0 == (p1.2 == decide (sgn n2 = 1))) = P then 1 else 0)
  dsimp only at step2
  rw [step2, Finset.mul_sum]
  refine Finset.sum_congr rfl fun m1 _ => ?_
  rw [Finset.mul_sum]
  refine Finset.sum_congr rfl fun b1 _ => ?_
  have step3 := hfactor (fun p2 =>
    if classifyFold m0 m1 p2.1 (b0 == (b1 == p2.2)) = P then 1 else 0)
  dsimp only at step3
  rw [step3, Finset.mul_sum, Finset.mul_sum]
  refine Finset.sum_congr rfl fun m2 _ => ?_
  rw [Finset.mul_sum, Finset.mul_sum]

-- Fast list-based evaluator for `countPeriod` so kernel `decide +kernel` runs in milliseconds.
private def countPeriodList (P : ℕ) : ℕ :=
  (List.finRange 9).foldl (fun acc0 m0 =>
    ([false, true] : List Bool).foldl (fun acc1 b0 =>
      (List.finRange 9).foldl (fun acc2 m1 =>
        ([false, true] : List Bool).foldl (fun acc3 b1 =>
          (List.finRange 9).foldl (fun acc4 m2 =>
            ([false, true] : List Bool).foldl (fun acc5 b2 =>
              acc5 + mult m0 b0 * (mult m1 b1 * (mult m2 b2 *
                if classifyFold m0 m1 m2 (b0 == (b1 == b2)) = P then 1 else 0))) acc4) acc3) acc2) acc1) acc0) 0

private theorem foldl_add_eq {α : Type*} (l : List α) (f : α → ℕ) (init : ℕ) :
    l.foldl (fun acc x => acc + f x) init = init + (l.map f).sum := by
  induction l generalizing init with
  | nil => simp
  | cons x xs ih =>
    simp only [List.foldl_cons, List.map_cons, List.sum_cons, ih]
    omega

private theorem sum_bool_eq (f : Bool → ℕ) :
    (∑ b : Bool, f b) = ([false, true].map f).sum := by
  simp [Fintype.sum_bool, Nat.add_comm]

private theorem sum_fin9_eq (f : Fin 9 → ℕ) :
    (∑ m : Fin 9, f m) = ((List.finRange 9).map f).sum := by
  rw [← Fin.sum_univ_def]

private theorem countPeriod_eq_list (P : ℕ) : countPeriod P = countPeriodList P := by
  unfold countPeriod countPeriodList
  simp_rw [foldl_add_eq, Nat.zero_add, sum_fin9_eq, sum_bool_eq]

private theorem countPeriodList_1 : countPeriodList 1 = 4 := by decide +kernel
private theorem countPeriodList_2 : countPeriodList 2 = 4 := by decide +kernel
private theorem countPeriodList_3 : countPeriodList 3 = 48 := by decide +kernel
private theorem countPeriodList_4 : countPeriodList 4 = 5768 := by decide +kernel
private theorem countPeriodList_6 : countPeriodList 6 = 48 := by decide +kernel
private theorem countPeriodList_8 : countPeriodList 8 = 48 := by decide +kernel
private theorem countPeriodList_16 : countPeriodList 16 = 96 := by decide +kernel
private theorem countPeriodList_32 : countPeriodList 32 = 192 := by decide +kernel

end CensusProof

/-- **The census of the 32-lattice (`periods_32`)**: paper 2's Corollary c:32, proved in the
    Lean kernel without `native_decide`. On the 32-lattice the return times are exactly
    `1, 2, 3, 4, 6, 8, 16, 32` frames, with `4, 4, 48, 5768, 48, 48, 96, 192` modes
    respectively, and `0` modes at every other period `P : ℕ`. -/
theorem periods_32 : Census32 := by
  refine ⟨?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_⟩
  · rw [modesOfPeriod_eq_countPeriod 1 (by norm_num), countPeriod_eq_list, countPeriodList_1]
  · rw [modesOfPeriod_eq_countPeriod 2 (by norm_num), countPeriod_eq_list, countPeriodList_2]
  · rw [modesOfPeriod_eq_countPeriod 3 (by norm_num), countPeriod_eq_list, countPeriodList_3]
  · rw [modesOfPeriod_eq_countPeriod 4 (by norm_num), countPeriod_eq_list, countPeriodList_4]
  · rw [modesOfPeriod_eq_countPeriod 6 (by norm_num), countPeriod_eq_list, countPeriodList_6]
  · rw [modesOfPeriod_eq_countPeriod 8 (by norm_num), countPeriod_eq_list, countPeriodList_8]
  · rw [modesOfPeriod_eq_countPeriod 16 (by norm_num), countPeriod_eq_list, countPeriodList_16]
  · rw [modesOfPeriod_eq_countPeriod 32 (by norm_num), countPeriod_eq_list, countPeriodList_32]
  · intro P hP
    classical
    unfold modesOfPeriod
    rw [Finset.card_eq_zero, Finset.filter_eq_empty_iff]
    intro n _
    rw [hasPeriod_iff_classify]
    rintro ⟨hcls, hne⟩
    have hmem := classifySorted_mem (sort3 (fold n.1) (fold n.2.1) (fold n.2.2)).1
      (sort3 (fold n.1) (fold n.2.1) (fold n.2.2)).2.1
      (sort3 (fold n.1) (fold n.2.1) (fold n.2.2)).2.2
      (decide (sgn n.1 * sgn n.2.1 * sgn n.2.2 = 1))
    change classify n = 0 ∨ classify n ∈ ({1, 2, 3, 4, 6, 8, 16, 32} : Finset ℕ) at hmem
    rw [hcls] at hmem
    rcases hmem with rfl | hin
    · exact hne rfl
    · exact hP hin

end CIRISHolon.Periods
