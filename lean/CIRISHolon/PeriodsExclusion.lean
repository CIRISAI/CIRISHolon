/-
CIRISHolon.PeriodsExclusion: DISC-02's exclusion, that no first return time other than the divisors of `L` (and 3 and 6
when `8 ∣ L`) occurs, proved on the grids `L = 2^m` (paper I, DISC-02; `PeriodsAllL` proved the occurrence for every
`L` and the exclusion at `L = 32` only).

PROVED:

  * `galois`              (every `L`) the cyclotomic step: if three cosines of the `L`-grid multiply to
                          `cos (2 π a / P)` with `a` prime to `P`, then every `b` prime to `L P` with `b ≡ 1 (mod L)`
                          has `b ≡ ±1 (mod P)`. Proof: the cleared equation is a rational polynomial vanishing at
                          `ζ = e^{2 π i / (L P)}`; the cyclotomic polynomial is its minimal polynomial (irreducible over
                          `ℚ`), so it vanishes at `ζ^b`, which fixes every grid cosine and sends `cos (2 π a / P)` to
                          `cos (2 π a b / P)`.
  * `exclusion_two_pow`   on the `2^m`-grid every first return time divides `2^m`, or is 3 or 6 with `8 ∣ 2^m`.
  * `period_set_two_pow`  the period set of the `2^m`-grid, both directions.

OWED for general `L`: the number theory after `galois` and the value step. By hand (not checked here), for general
`L` the cyclotomic step leaves `P ∈ {2, 3, 4, 6}` and, for odd `L`, `P = 2 gcd (L, P)`; excluding those needs the 2-adic valuation argument
the paper cites (Cohn; the referee's axis proof). On `2^m` the residue is only the grids 1, 2 and 4, checked here by
value.

No `sorry`, no new axiom, no `native_decide`.
-/
import CIRISHolon.PeriodsAllL
import Mathlib.RingTheory.Polynomial.Cyclotomic.Roots
import Mathlib.RingTheory.RootsOfUnity.Complex

namespace CIRISHolon.PeriodsExclusion

open Real CIRISHolon.StraightLine CIRISHolon.Periods CIRISHolon.PeriodsAllL Polynomial

noncomputable section

/-- The cleared form of `cos k₀ cos k₁ cos k₂ = cos ω` with `e^{i k_j} = z^{u_j}`, `e^{i ω} = z^w`. -/
def G (u0 u1 u2 w : ℕ) : ℚ[X] :=
  (X ^ (2 * u0) + 1) * (X ^ (2 * u1) + 1) * (X ^ (2 * u2) + 1) * X ^ w
    - 4 * (X ^ (2 * w) + 1) * X ^ (u0 + u1 + u2)

theorem aeval_G (z : ℂ) (u0 u1 u2 w : ℕ) :
    aeval z (G u0 u1 u2 w) = ((z ^ u0) ^ 2 + 1) * ((z ^ u1) ^ 2 + 1) * ((z ^ u2) ^ 2 + 1) * z ^ w
      - 4 * ((z ^ w) ^ 2 + 1) * (z ^ u0 * z ^ u1 * z ^ u2) := by
  simp only [G, map_sub, map_mul, map_add, map_pow, aeval_X, map_one, map_ofNat]
  rw [← pow_mul, ← pow_mul, ← pow_mul, ← pow_mul, ← pow_add, ← pow_add]
  ring_nf

/-- **Conjugation.** A rational polynomial that vanishes at a primitive `N`-th root of unity vanishes at each of its
    powers prime to `N` (they share the minimal polynomial, the cyclotomic polynomial, irreducible over `ℚ`). -/
theorem conj_root {N : ℕ} (hN : 0 < N) {ζ : ℂ} (hζ : IsPrimitiveRoot ζ N) (b : ℕ) (hb : b.Coprime N)
    (F : ℚ[X]) (hF : aeval ζ F = 0) : aeval (ζ ^ b) F = 0 := by
  have h1 := cyclotomic_eq_minpoly_rat hζ hN
  have h2 := cyclotomic_eq_minpoly_rat (hζ.pow_of_coprime b hb) hN
  obtain ⟨Q, hQ⟩ := minpoly.dvd ℚ ζ hF
  rw [hQ, map_mul, ← h1, h2, minpoly.aeval, zero_mul]

/-- A grid cosine as a root of unity: `2 cos (2 π n / L) = z^{n P} + z^{-n P}` with `z = e^{2 π i / (L P)}`. -/
theorem cos_grid (L P n : ℕ) (hL : 0 < L) (hP : 0 < P) :
    2 * ((Real.cos (2 * π * n / L) : ℝ) : ℂ) =
      Complex.exp (2 * π * Complex.I / ((L * P : ℕ) : ℂ)) ^ (n * P) +
        (Complex.exp (2 * π * Complex.I / ((L * P : ℕ) : ℂ)) ^ (n * P))⁻¹ := by
  rw [Complex.ofReal_cos, Complex.two_cos, ← Complex.exp_nat_mul, ← Complex.exp_neg]
  have hL' : (L : ℂ) ≠ 0 := by exact_mod_cast hL.ne'
  have hP' : (P : ℂ) ≠ 0 := by exact_mod_cast hP.ne'
  have e : ((2 * π * n / L : ℝ) : ℂ) * Complex.I =
      ((n * P : ℕ) : ℂ) * (2 * π * Complex.I / ((L * P : ℕ) : ℂ)) := by
    push_cast; field_simp; ring
  rw [e, neg_mul, ← e]

theorem pow_eq_of_modEq {M : Type*} [Monoid M] (x : M) {n m : ℕ} (h : n ≡ m [MOD orderOf x]) :
    x ^ n = x ^ m := by
  rw [← pow_mod_orderOf, h, pow_mod_orderOf]

theorem clear4 (A0 A1 A2 B : ℂ) (h0 : A0 ≠ 0) (h1 : A1 ≠ 0) (h2 : A2 ≠ 0) (hB : B ≠ 0)
    (e8 : (A0 + A0⁻¹) * (A1 + A1⁻¹) * (A2 + A2⁻¹) = 4 * (B + B⁻¹)) :
    (A0 ^ 2 + 1) * (A1 ^ 2 + 1) * (A2 ^ 2 + 1) * B = 4 * (B ^ 2 + 1) * (A0 * A1 * A2) := by
  field_simp at e8
  linear_combination e8

/-- **The cyclotomic step.** If three grid cosines of the `L`-grid multiply to `cos (2 π a / P)` with `a` prime to `P`,
    then every `b` prime to `L P` with `b ≡ 1 (mod L)` has `b ≡ ±1 (mod P)`: the conjugation `ζ ↦ ζ^b` fixes each
    grid cosine, so it fixes `cos (2 π a / P)`. -/
theorem galois (L P n0 n1 n2 a b : ℕ) (hL : 0 < L) (hP : 0 < P) (ha : a.Coprime P)
    (h : Real.cos (2 * π * n0 / L) * Real.cos (2 * π * n1 / L) * Real.cos (2 * π * n2 / L) =
      Real.cos (2 * π * a / P))
    (hb : b.Coprime (L * P)) (hb1 : b ≡ 1 [MOD L]) : b ≡ 1 [MOD P] ∨ b + 1 ≡ 0 [MOD P] := by
  have hN : 0 < L * P := Nat.mul_pos hL hP
  set ζ := Complex.exp (2 * π * Complex.I / ((L * P : ℕ) : ℂ)) with hζdef
  have hζ : IsPrimitiveRoot ζ (L * P) := Complex.isPrimitiveRoot_exp _ hN.ne'
  have hz : ζ ≠ 0 := Complex.exp_ne_zero _
  have c0 := cos_grid L P n0 hL hP
  have c1 := cos_grid L P n1 hL hP
  have c2 := cos_grid L P n2 hL hP
  have cB := cos_grid P L a hP hL
  rw [Nat.mul_comm P L] at cB
  rw [← hζdef] at c0 c1 c2 cB
  set A0 := ζ ^ (n0 * P)
  set A1 := ζ ^ (n1 * P)
  set A2 := ζ ^ (n2 * P)
  set B := ζ ^ (a * L) with hBdef
  have hA0 : A0 ≠ 0 := pow_ne_zero _ hz
  have hA1 : A1 ≠ 0 := pow_ne_zero _ hz
  have hA2 : A2 ≠ 0 := pow_ne_zero _ hz
  have hB0 : B ≠ 0 := pow_ne_zero _ hz
  have hc : ((Real.cos (2 * π * n0 / L) : ℝ) : ℂ) * ((Real.cos (2 * π * n1 / L) : ℝ) : ℂ) *
      ((Real.cos (2 * π * n2 / L) : ℝ) : ℂ) = ((Real.cos (2 * π * a / P) : ℝ) : ℂ) := by
    exact_mod_cast congrArg (fun x : ℝ => (x : ℂ)) h
  have i0 : A0 * A0⁻¹ = 1 := mul_inv_cancel₀ hA0
  have i1 : A1 * A1⁻¹ = 1 := mul_inv_cancel₀ hA1
  have i2 : A2 * A2⁻¹ = 1 := mul_inv_cancel₀ hA2
  have iB : B * B⁻¹ = 1 := mul_inv_cancel₀ hB0
  -- the cleared equation at ζ
  have hE : (A0 ^ 2 + 1) * (A1 ^ 2 + 1) * (A2 ^ 2 + 1) * B = 4 * (B ^ 2 + 1) * (A0 * A1 * A2) := by
    have e8 : (2 * ((Real.cos (2 * π * n0 / L) : ℝ) : ℂ)) * (2 * ((Real.cos (2 * π * n1 / L) : ℝ) : ℂ)) *
        (2 * ((Real.cos (2 * π * n2 / L) : ℝ) : ℂ)) = 4 * (2 * ((Real.cos (2 * π * a / P) : ℝ) : ℂ)) := by
      linear_combination 8 * hc
    rw [c0, c1, c2, cB] at e8
    exact clear4 A0 A1 A2 B hA0 hA1 hA2 hB0 e8
  have hG : aeval ζ (G (n0 * P) (n1 * P) (n2 * P) (a * L)) = 0 := by
    rw [aeval_G]; linear_combination hE
  have hG' := conj_root hN hζ b hb _ hG
  rw [aeval_G] at hG'
  have key : ∀ n : ℕ, (ζ ^ b) ^ (n * P) = ζ ^ (n * P) := by
    intro n
    rw [← pow_mul]
    apply pow_eq_of_modEq
    rw [← hζ.eq_orderOf]
    have := (hb1.mul_right n).mul_right' P
    convert this using 1 <;> ring
  rw [key n0, key n1, key n2] at hG'
  have hBb : (ζ ^ b) ^ (a * L) = B ^ b := by rw [hBdef, ← pow_mul, ← pow_mul, mul_comm]
  rw [hBb] at hG'
  have hM : 4 * (A0 * A1 * A2) ≠ 0 := by
    have : A0 * A1 * A2 ≠ 0 := mul_ne_zero (mul_ne_zero hA0 hA1) hA2
    exact mul_ne_zero (by norm_num) this
  have fac : (4 * (A0 * A1 * A2)) * ((B * B ^ b - 1) * (B - B ^ b)) = 0 := by
    linear_combination B * hG' - B ^ b * hE
  have hη : IsPrimitiveRoot B P := by
    rw [hBdef, Nat.mul_comm a L, pow_mul]
    exact (hζ.pow hN rfl).pow_of_coprime a ha
  rcases mul_eq_zero.mp ((mul_eq_zero.mp fac).resolve_left hM) with h1 | h1
  · right
    apply Nat.modEq_zero_iff_dvd.mpr
    apply (hη.pow_eq_one_iff_dvd (b + 1)).mp
    rw [pow_succ]; linear_combination h1
  · left
    have hbB : B ^ b = B := by linear_combination -h1
    rcases Nat.eq_zero_or_pos b with hb0 | hb0
    · subst hb0
      have : P ∣ 1 := (hη.pow_eq_one_iff_dvd 1).mp (by rw [pow_one]; rw [pow_zero] at hbB; exact hbB.symm)
      have : P = 1 := Nat.dvd_one.mp this
      subst this; exact Nat.modEq_one
    · have hb' : B ^ (b - 1) = 1 := by
        have : B ^ (b - 1) * B = 1 * B := by rw [← pow_succ, Nat.sub_add_cancel hb0, one_mul, hbB]
        exact mul_right_cancel₀ hB0 this
      exact ((Nat.modEq_iff_dvd' hb0).mpr ((hη.pow_eq_one_iff_dvd _).mp hb')).symm

/-! ## The exclusion on the grids `L = 2^m` -/

theorem cos_small (m n : ℕ) (hm : m ≤ 2) (hn : n < 2 ^ m) :
    Real.cos (2 * π * n / ((2 ^ m : ℕ) : ℝ)) = -1 ∨ Real.cos (2 * π * n / ((2 ^ m : ℕ) : ℝ)) = 0 ∨
      Real.cos (2 * π * n / ((2 ^ m : ℕ) : ℝ)) = 1 := by
  interval_cases m
  · interval_cases n; right; right; simp
  · interval_cases n
    · right; right; simp
    · left
      have : 2 * π * ((1 : ℕ) : ℝ) / ((2 ^ 1 : ℕ) : ℝ) = π := by push_cast; ring
      rw [this, Real.cos_pi]
  · interval_cases n
    · right; right; simp
    · right; left
      have : 2 * π * ((1 : ℕ) : ℝ) / ((2 ^ 2 : ℕ) : ℝ) = π / 2 := by push_cast; ring
      rw [this, Real.cos_pi_div_two]
    · left
      have : 2 * π * ((2 : ℕ) : ℝ) / ((2 ^ 2 : ℕ) : ℝ) = π := by push_cast; ring
      rw [this, Real.cos_pi]
    · right; left
      have : 2 * π * ((3 : ℕ) : ℝ) / ((2 ^ 2 : ℕ) : ℝ) = π / 2 + π := by push_cast; ring
      rw [this, Real.cos_add_pi, Real.cos_pi_div_two, neg_zero]

theorem cos_small1 (m n : ℕ) (hm : m ≤ 1) (hn : n < 2 ^ m) :
    Real.cos (2 * π * n / ((2 ^ m : ℕ) : ℝ)) = -1 ∨ Real.cos (2 * π * n / ((2 ^ m : ℕ) : ℝ)) = 1 := by
  interval_cases m
  · interval_cases n; right; simp
  · interval_cases n
    · right; simp
    · left
      have : 2 * π * ((1 : ℕ) : ℝ) / ((2 ^ 1 : ℕ) : ℝ) = π := by push_cast; ring
      rw [this, Real.cos_pi]

theorem prod_small {x y z : ℝ} (hx : x = -1 ∨ x = 0 ∨ x = 1) (hy : y = -1 ∨ y = 0 ∨ y = 1)
    (hz : z = -1 ∨ z = 0 ∨ z = 1) : x * y * z = -1 ∨ x * y * z = 0 ∨ x * y * z = 1 := by
  rcases hx with rfl | rfl | rfl <;> rcases hy with rfl | rfl | rfl <;> rcases hz with rfl | rfl | rfl <;> norm_num

theorem prod_small1 {x y z : ℝ} (hx : x = -1 ∨ x = 1) (hy : y = -1 ∨ y = 1) (hz : z = -1 ∨ z = 1) :
    x * y * z = -1 ∨ x * y * z = 1 := by
  rcases hx with rfl | rfl <;> rcases hy with rfl | rfl <;> rcases hz with rfl | rfl <;> norm_num

set_option linter.unusedTactic false in
set_option linter.unreachableTactic false in
/-- The one admissible numerator at `r = 2, 3, 4, 6`, and its cosine. -/
theorem cos_r (r a : ℕ) (hr : r = 2 ∨ r = 3 ∨ r = 4 ∨ r = 6) (ha : a.Coprime r) (ha2 : 2 * a ≤ r) :
    (r = 2 ∧ Real.cos (2 * π * a / r) = -1) ∨ (r = 3 ∧ Real.cos (2 * π * a / r) = -(1 / 2)) ∨
      (r = 4 ∧ Real.cos (2 * π * a / r) = 0) ∨ (r = 6 ∧ Real.cos (2 * π * a / r) = 1 / 2) := by
  rcases hr with rfl | rfl | rfl | rfl
  · have : a = 1 := by
      have hab : a ≤ 3 := by omega
      interval_cases a <;> simp_all <;> revert ha <;> decide
    subst this; left
    refine ⟨rfl, ?_⟩
    have : 2 * π * ((1 : ℕ) : ℝ) / ((2 : ℕ) : ℝ) = π := by push_cast; ring
    rw [this, Real.cos_pi]
  · have : a = 1 := by
      have hab : a ≤ 3 := by omega
      interval_cases a <;> simp_all <;> revert ha <;> decide
    subst this; right; left
    refine ⟨rfl, ?_⟩
    have : 2 * π * ((1 : ℕ) : ℝ) / ((3 : ℕ) : ℝ) = π - π / 3 := by push_cast; ring
    rw [this, Real.cos_pi_sub, Real.cos_pi_div_three]
  · have : a = 1 := by
      have hab : a ≤ 3 := by omega
      interval_cases a <;> simp_all <;> revert ha <;> decide
    subst this; right; right; left
    refine ⟨rfl, ?_⟩
    have : 2 * π * ((1 : ℕ) : ℝ) / ((4 : ℕ) : ℝ) = π / 2 := by push_cast; ring
    rw [this, Real.cos_pi_div_two]
  · have : a = 1 := by
      have hab : a ≤ 3 := by omega
      interval_cases a <;> simp_all <;> revert ha <;> decide
    subst this; right; right; right
    refine ⟨rfl, ?_⟩
    have : 2 * π * ((1 : ℕ) : ℝ) / ((6 : ℕ) : ℝ) = π / 3 := by push_cast; ring
    rw [this, Real.cos_pi_div_three]

theorem coprime_of_one_mod_two_pow {b k : ℕ} (hk : 1 ≤ k) (h : b ≡ 1 [MOD 2 ^ k]) (j : ℕ) :
    b.Coprime (2 ^ j) := by
  apply Nat.Coprime.pow_right
  rw [Nat.coprime_two_right]
  have h2 : b ≡ 1 [MOD 2] := h.of_dvd (dvd_pow_self 2 (by omega))
  rw [Nat.odd_iff]
  exact h2

/-- **DISC-02's exclusion on the grids `L = 2^m`.** A first return time of a mode of the `2^m`-grid divides `2^m`, or
    it is 3 or 6 and `8 ∣ 2^m`. With `divisor_occurs` and `three_six_occur`, the period set of the `2^m`-grid is
    exactly the divisors of `2^m`, with 3 and 6 added when `m ≥ 3`. -/
theorem exclusion_two_pow (m r : ℕ) (h : PeriodOn (2 ^ m) r) :
    r ∣ 2 ^ m ∨ (8 ∣ 2 ^ m ∧ (r = 3 ∨ r = 6)) := by
  obtain ⟨n, hper⟩ := h
  rw [phase_period_iff] at hper
  obtain ⟨hr, a, ha, ha2, hcos⟩ := hper
  simp only [frameCos, latL] at hcos
  have hL : 0 < 2 ^ m := by positivity
  have G : ∀ b : ℕ, b.Coprime (2 ^ m * r) → b ≡ 1 [MOD 2 ^ m] → b ≡ 1 [MOD r] ∨ b + 1 ≡ 0 [MOD r] :=
    fun b hb hb1 => galois (2 ^ m) r n.1 n.2.1 n.2.2 a b hL hr ha hcos hb hb1
  -- the value checks on the grids 1, 2, 4
  have small : m ≤ 2 → r = 2 ∨ r = 3 ∨ r = 4 ∨ r = 6 → (r = 2 ∨ r = 4 → m ≤ 1) → (r = 2 → m = 0) →
      False := by
    intro hm hr' h24 h2
    have hp := prod_small (cos_small m _ hm n.1.2) (cos_small m _ hm n.2.1.2) (cos_small m _ hm n.2.2.2)
    rcases cos_r r a hr' ha ha2 with ⟨rfl, hv⟩ | ⟨rfl, hv⟩ | ⟨rfl, hv⟩ | ⟨rfl, hv⟩
    · have hm0 := h2 rfl
      subst hm0
      have h1 : ∀ i : Fin (2 ^ 0), Real.cos (2 * π * (i : ℕ) / ((2 ^ 0 : ℕ) : ℝ)) = 1 := by
        intro i; have : (i : ℕ) = 0 := by have := i.2; simp at this; omega
        rw [this]; simp
      rw [h1, h1, h1, hv] at hcos; norm_num at hcos
    · rw [hv] at hcos; rw [hcos] at hp; norm_num at hp
    · have hm1 := h24 (Or.inr rfl)
      have hp1 := prod_small1 (cos_small1 m _ hm1 n.1.2) (cos_small1 m _ hm1 n.2.1.2)
        (cos_small1 m _ hm1 n.2.2.2)
      rw [hv] at hcos; rw [hcos] at hp1; norm_num at hp1
    · rw [hv] at hcos; rw [hcos] at hp; norm_num at hp
  obtain ⟨e, q, hq, hrq⟩ := Nat.exists_eq_two_pow_mul_odd hr.ne'
  rcases Nat.lt_or_ge q 3 with hq3 | hq3
  · -- q = 1: r = 2^e
    have hq1 : q = 1 := by
      obtain ⟨t, ht⟩ := hq
      omega
    subst hq1
    rw [mul_one] at hrq
    subst hrq
    by_cases he : e ≤ m
    · left; exact pow_dvd_pow 2 he
    · push_neg at he
      exfalso
      by_cases hm2 : 2 ≤ m
      · have hb1 : 2 ^ m + 1 ≡ 1 [MOD 2 ^ m] := by
          rw [Nat.ModEq, Nat.add_mod_left]
        have hbc : (2 ^ m + 1).Coprime (2 ^ m * 2 ^ e) := by
          rw [← pow_add]
          exact coprime_of_one_mod_two_pow (k := m) (by omega) hb1 _
        rcases G _ hbc hb1 with h1 | h1
        · have := (Nat.modEq_iff_dvd' (by omega)).mp h1.symm
          rw [Nat.add_sub_cancel] at this
          have := Nat.pow_dvd_pow_iff_le_right (by norm_num : 1 < 2) |>.mp this
          omega
        · have h4 : 4 ∣ 2 ^ m + 1 + 1 := by
            have : 4 ∣ 2 ^ e := by
              have : (4 : ℕ) = 2 ^ 2 := by norm_num
              rw [this]; exact pow_dvd_pow 2 (by omega)
            exact this.trans (Nat.modEq_zero_iff_dvd.mp h1)
          have h4m : 4 ∣ 2 ^ m := by
            have : (4 : ℕ) = 2 ^ 2 := by norm_num
            rw [this]; exact pow_dvd_pow 2 hm2
          omega
      · push_neg at hm2
        by_cases he3 : 3 ≤ e
        · have hb1 : 3 ≡ 1 [MOD 2 ^ m] := by
            interval_cases m <;> decide
          have hbc : (3 : ℕ).Coprime (2 ^ m * 2 ^ e) := by
            rw [← pow_add]; apply Nat.Coprime.pow_right; decide
          have h8 : 8 ∣ 2 ^ e := by
            have : (8 : ℕ) = 2 ^ 3 := by norm_num
            rw [this]; exact pow_dvd_pow 2 he3
          rcases G 3 hbc hb1 with h1 | h1
          · have := h8.trans ((Nat.modEq_iff_dvd' (by norm_num)).mp h1.symm)
            omega
          · have := h8.trans (Nat.modEq_zero_iff_dvd.mp h1)
            omega
        · push_neg at he3
          have he1 : 1 ≤ e := by omega
          apply small (by omega)
          · interval_cases e <;> simp
          · intro h; interval_cases e <;> interval_cases m <;> simp_all
          · intro h; interval_cases e <;> interval_cases m <;> simp_all
  · -- q ≥ 3 odd
    have hcop : Nat.Coprime (2 ^ (m + e + 2)) q := Nat.Coprime.pow_left _ (Nat.coprime_two_left.mpr hq)
    obtain ⟨b, hb1, hb2⟩ := Nat.chineseRemainder hcop 1 2
    have hbm : b ≡ 1 [MOD 2 ^ m] := hb1.of_dvd (pow_dvd_pow 2 (by omega))
    have hbq : b.Coprime q := by
      rw [Nat.Coprime, Nat.ModEq.gcd_eq hb2]
      exact Nat.coprime_two_left.mpr hq
    have hbc : b.Coprime (2 ^ m * r) := by
      rw [hrq]
      exact Nat.Coprime.mul_right (coprime_of_one_mod_two_pow (by omega) hb1 m)
        (Nat.Coprime.mul_right (coprime_of_one_mod_two_pow (by omega) hb1 e) hbq)
    have hqr : q ∣ r := ⟨2 ^ e, by rw [hrq, mul_comm]⟩
    rcases G b hbc hbm with h1 | h1
    · exfalso
      have h21 : 2 ≡ 1 [MOD q] := hb2.symm.trans (h1.of_dvd hqr)
      have := (Nat.modEq_iff_dvd' (by norm_num)).mp h21.symm
      have := Nat.le_of_dvd (by norm_num) this
      omega
    · have h3 : q ∣ 3 := by
        have h30 : b + 1 ≡ 0 [MOD q] := h1.of_dvd hqr
        have : b + 1 ≡ 3 [MOD q] := hb2.add_right 1
        exact Nat.modEq_zero_iff_dvd.mp (this.symm.trans h30)
      have hq3' : q = 3 := le_antisymm (Nat.le_of_dvd (by norm_num) h3) hq3
      subst hq3'
      have he1 : e ≤ 1 := by
        by_contra he
        push_neg at he
        have h4r : 4 ∣ r := by
          rw [hrq]
          have : (4 : ℕ) = 2 ^ 2 := by norm_num
          rw [this]; exact Dvd.dvd.mul_right (pow_dvd_pow 2 he) 3
        have hb4 : b ≡ 1 [MOD 4] := hb1.of_dvd (by
          have : (4 : ℕ) = 2 ^ 2 := by norm_num
          rw [this]; exact pow_dvd_pow 2 (by omega))
        have h0 : b + 1 ≡ 0 [MOD 4] := h1.of_dvd h4r
        have : (2 : ℕ) ≡ 0 [MOD 4] := (hb4.add_right 1).symm.trans h0
        exact absurd this (by decide)
      have hr36 : r = 3 ∨ r = 6 := by interval_cases e <;> simp [hrq]
      by_cases hm3 : 3 ≤ m
      · right
        refine ⟨?_, hr36⟩
        have : (8 : ℕ) = 2 ^ 3 := by norm_num
        rw [this]; exact pow_dvd_pow 2 hm3
      · exfalso
        apply small (by omega)
        · rcases hr36 with h | h <;> simp [h]
        · rcases hr36 with h | h <;> simp [h]
        · rcases hr36 with h | h <;> simp [h]

/-- **The period set of the `2^m`-grid**: the divisors of `2^m`, and 3 and 6 when `8 ∣ 2^m`. -/
theorem period_set_two_pow (m r : ℕ) : PeriodOn (2 ^ m) r ↔ r ∣ 2 ^ m ∨ (8 ∣ 2 ^ m ∧ (r = 3 ∨ r = 6)) := by
  refine ⟨exclusion_two_pow m r, ?_⟩
  have hL : 0 < 2 ^ m := by positivity
  rintro (h | ⟨h8, rfl | rfl⟩)
  · exact divisor_occurs _ r hL h
  · exact (three_six_occur _ hL h8).1
  · exact (three_six_occur _ hL h8).2

end

end CIRISHolon.PeriodsExclusion
