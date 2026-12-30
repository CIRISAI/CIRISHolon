/-
CIRISHolon.PeriodsEveryL: DISC-02 on every grid. Which modes return, and after how many frames.

The frame turns a mode by `ω` with `cos ω = c₀ c₁ c₂`, each `c_j = cos (2 π n_j / L)` a cosine of the `L`-grid
(`StraightLine.phase`, `PeriodsAllL.latL`). `PeriodsAllL` proved that every divisor of `L` is a first return time, and
3 and 6 when `8 ∣ L`. `PeriodsExclusion` proved that nothing else is, on the grids `L = 2^m`. This file proves it on
every grid, and says which modes return.

PROVED (every `L ≥ 1`):

  * `returns_iff`         **which modes return.** A mode returns exactly when a momentum is a quarter turn
                          (`π/2` or `3π/2`), or two momenta are `0` or `π`, or one is `0` or `π` and the other two are
                          odd multiples of `π/4` (`ReturnKind`, a statement about divisibility).
  * `exclusion`           every first return time divides `L`, or is 3 or 6 with `8 ∣ L`.
  * `period_set`          **the period set of the `L`-grid**: the divisors of `L`, and 3 and 6 exactly when `8 ∣ L`.
  * `period_four_iff`     the first return is at frame 4 exactly when a momentum is a quarter turn.
  * `on_axis_of_period`   a mode whose first return is not at frame 3, 4 or 6 has two momenta at `0` or `π`: it
                          lies on an axis line.
  * `box_periodic_iff`    every mode of the grid returns exactly when `L` is 1, 2 or 4.
  * `box_period`          on those three grids the walk on the box has period `L`.

Each period, by its modes (paper 2, Theorem t:modes):

  * `period_one_iff`, `period_two_iff`, `period_three_iff`, `period_four_iff_zero`, `period_six_iff`
                          the frame first returns at frame 1, 2, 3, 4 or 6 exactly when the product of its cosines is
                          `1`, `-1`, `-1/2`, `0` or `1/2`.
  * `period_one_or_two_iff`  frames 1 and 2: every momentum is `0` or `π`.
  * `period_three_or_six_iff`  frames 3 and 6: two momenta are `0` or `π` and the third has cosine `±1/2`
                          (`Third`), or one is `0` or `π` and the other two are odd multiples of `π/4`.
  * `period_two_pow_iff`  frame `2^f`, `f ≥ 3`: two momenta are `0` or `π` and the third is `2 π a / 2^f` with `a`
                          odd (`OddOver`).
  * `period_eq_orderOf`, `axis_period`  the period is an order: on an axis line, the order of the sign of the two
                          cosines times the third momentum's root of unity.
  * `returns_odd_iff`     on an odd grid a mode returns exactly when two of its momenta are zero.

Speeds (paper 2, Proposition p:speeds (a) and Theorem t:rest):

  * `vel_transverse`      across an axis line the velocity has no component.
  * `rest_iff`            where the phase has a slope, the velocity vanishes exactly when two cosines vanish;
                          `rest_period_four`: such a mode returns at frame 4.

By hand, not checked here: the number of modes at each period on a general grid (the multiplicity table,
`PeriodsAllL.tableCount`, proved at `L = 32`), and the number of modes at rest.

The proof is a count at the prime 2, in the ring of algebraic integers. Write `c = (ρ + ρ⁻¹) / 2` with `ρ` an `L`-th
root of unity. `weight`: `(ρ + ρ⁻¹)⁶` divides `2^e` times an odd number, where `e = 6` only when `c = ±1`, `e = 3`
only when `c = ±1/√2`, and `e ≤ 2` otherwise (or `c = 0`). The product of three such numbers is `4 (w + w⁻¹)`, so
`2¹²` divides `2^(e₀ + e₁ + e₂)` times an odd number, and a rational algebraic integer is an integer
(`natCast_dvd_of_algInt`): `e₀ + e₁ + e₂ ≥ 12`. That leaves `6 + 6 + e` and `6 + 3 + 3` (`trichotomy`). In the first
the frame turns as a mode of the grid, so its period divides `L`; in the second twice the frame's cosine is `±1`,
the period is 3 or 6, and `ρ⁴ = -1` gives `8 ∣ L` (`core`).

The weights are the valuations of the paper's Lemma (`2^(-q)` there, a bound here); the count is a referee's axis
argument. Credit: `PRIOR_ART.md`, the period law.

No `sorry`, no new axiom, no `native_decide`.
-/
import CIRISHolon.PeriodsAllL
import Mathlib.RingTheory.IntegralClosure.IntegrallyClosed
import Mathlib.RingTheory.RootsOfUnity.Complex

namespace CIRISHolon.PeriodsEveryL

section Abstract

variable {R : Type*} [CommRing R] [IsDomain R]

/-- `1 - ξ` divides `M` when `ξ ^ M = 1` and `ξ ≠ 1`: `M = ∑_{j<M} (1 - ξ^j)`. -/
theorem one_sub_dvd_natCast {ξ : R} {M : ℕ} (h : ξ ^ M = 1) (h1 : ξ ≠ 1) : (1 - ξ) ∣ (M : R) := by
  have hg : (∑ i ∈ Finset.range M, ξ ^ i) = 0 := by
    have := mul_geom_sum ξ M
    rw [h, sub_self] at this
    rcases mul_eq_zero.mp this with h' | h'
    · exact absurd (sub_eq_zero.mp h') h1
    · exact h'
  have hd : (1 - ξ) ∣ ∑ i ∈ Finset.range M, ((1 : R) ^ i - ξ ^ i) :=
    Finset.dvd_sum fun i _ => sub_dvd_pow_sub_pow 1 ξ i
  rw [Finset.sum_sub_distrib, hg, sub_zero] at hd
  simpa using hd

/-- A root of unity of 2-power order whose fourth power is not 1: `1 - θ^4` divides 2. -/
theorem one_sub_pow_four_dvd_two (e : ℕ) : ∀ θ : R, θ ^ 2 ^ e = 1 → θ ^ 4 ≠ 1 → (1 - θ ^ 4) ∣ (2 : R) := by
  induction e with
  | zero =>
    intro θ h h4
    have h' : θ = 1 := by rw [pow_zero, pow_one] at h; exact h
    exact absurd (by rw [h', one_pow]) h4
  | succ e ih =>
    intro θ h h4
    by_cases hσ : θ ^ 2 ^ e = 1
    · exact ih θ hσ h4
    · have hsq : (θ ^ 2 ^ e) ^ 2 = 1 := by rw [← pow_mul, ← pow_succ]; exact h
      have hneg : θ ^ 2 ^ e = -1 := by
        have : (θ ^ 2 ^ e - 1) * (θ ^ 2 ^ e + 1) = 0 := by linear_combination hsq
        rcases mul_eq_zero.mp this with h' | h'
        · exact absurd (sub_eq_zero.mp h') hσ
        · exact eq_neg_of_add_eq_zero_left h'
      have he : 2 ≤ e := by
        by_contra hlt
        have : e = 0 ∨ e = 1 := by omega
        rcases this with rfl | rfl
        · have h2 : θ ^ 2 = 1 := by rw [zero_add, pow_one] at h; exact h
          exact h4 (by rw [show (4 : ℕ) = 2 * 2 from rfl, pow_mul, h2, one_pow])
        · have e4 : (2 : ℕ) ^ (1 + 1) = 4 := by norm_num
          rw [e4] at h; exact h4 h
      obtain ⟨d, rfl⟩ : ∃ d, e = d + 2 := ⟨e - 2, by omega⟩
      have h2 : (2 : R) = 1 - (θ ^ 4) ^ 2 ^ d := by
        rw [← pow_mul, show 4 * 2 ^ d = 2 ^ (d + 2) by ring, hneg]; ring
      rw [h2]; exact one_sub_dvd_one_sub_pow _ _

/-- `u⁴ = -1` with inverse `v`: `(u + v)² = 2` (the cosine is `±1/√2`). -/
theorem sq_of_pow_four {u v : R} (huv : u * v = 1) (hu : u ^ 4 = -1) : (u + v) ^ 2 = 2 := by
  have hu0 : u ^ 2 ≠ 0 := by
    intro h0; rw [show u ^ 4 = (u ^ 2) ^ 2 by ring, h0] at hu; norm_num at hu
  have hs : u ^ 2 + v ^ 2 = 0 := by
    have : u ^ 2 * (u ^ 2 + v ^ 2) = 0 := by linear_combination hu + (u * v + 1) * huv
    exact (mul_eq_zero.mp this).resolve_left hu0
  linear_combination hs + 2 * huv

/-- **The weight of a grid cosine at 2.** For `ρ` with `ρ ^ L = 1` and inverse `v`, the number `ρ + v`
    (twice a cosine) is 0, or its sixth power divides `2 ^ e` times an odd number, where `e = 6` only for `ρ² = 1`
    (the cosine is `±1`), `e = 3` only for `ρ⁴ = -1` (the cosine is `±1/√2`), and `e ≤ 2` otherwise. -/
theorem weight {ρ v : R} {L : ℕ} (hL : 0 < L) (hρv : ρ * v = 1) (hρ : ρ ^ L = 1) :
    ρ ^ 2 = -1 ∨ ∃ e m : ℕ, Odd m ∧ ((ρ + v) ^ 6 ∣ ((2 ^ e * m : ℕ) : R)) ∧
      ((e = 6 ∧ ρ ^ 2 = 1) ∨ (e = 3 ∧ ρ ^ 4 = -1) ∨ e ≤ 2) := by
  -- `ρ + v` divides `1 + ρ²`
  have hα : (ρ + v) ∣ (1 + ρ ^ 2) := ⟨ρ, by linear_combination (-1 : R) * hρv⟩
  obtain ⟨e, M, hM, rfl⟩ := Nat.exists_eq_two_pow_mul_odd hL.ne'
  have hθL : ((ρ ^ 2) ^ 2 ^ e) ^ M = 1 := by rw [← pow_mul, ← pow_mul, mul_comm 2, pow_mul, hρ, one_pow]
  by_cases hξ : (ρ ^ 2) ^ 2 ^ e = 1
  · -- 2-power order
    by_cases h1 : ρ ^ 2 = 1
    · -- the cosine is ±1
      right
      have hv : v = ρ := by linear_combination ρ * hρv - v * h1
      refine ⟨6, 1, odd_one, ?_, Or.inl ⟨rfl, h1⟩⟩
      have : (ρ + v) ^ 6 = ((2 ^ 6 * 1 : ℕ) : R) := by
        rw [hv]; push_cast; linear_combination (64 * (ρ ^ 4 + ρ ^ 2 + 1)) * h1
      rw [this]
    · by_cases h2 : ρ ^ 2 = -1
      · exact Or.inl h2
      · right
        by_cases h3 : ρ ^ 4 = -1
        · -- the cosine is ±1/√2
          refine ⟨3, 1, odd_one, ?_, Or.inr (Or.inl ⟨rfl, h3⟩)⟩
          have : (ρ + v) ^ 6 = ((2 ^ 3 * 1 : ℕ) : R) := by
            rw [show (ρ + v) ^ 6 = ((ρ + v) ^ 2) ^ 3 by ring, sq_of_pow_four hρv h3]; push_cast; ring
          rw [this]
        · -- a 2-power order above 8: the weight is at most a third
          have h4 : (ρ ^ 2) ^ 4 ≠ 1 := by
            intro h4
            have : (ρ ^ 2 - 1) * (ρ ^ 2 + 1) * (ρ ^ 4 + 1) = 0 := by linear_combination h4
            rcases mul_eq_zero.mp this with h' | h'
            · rcases mul_eq_zero.mp h' with h'' | h''
              · exact h1 (sub_eq_zero.mp h'')
              · exact h2 (eq_neg_of_add_eq_zero_left h'')
            · exact h3 (eq_neg_of_add_eq_zero_left h')
          have hd := one_sub_pow_four_dvd_two e (ρ ^ 2) hξ h4
          set θ := ρ ^ 2 with hθ
          have hfac : (1 - θ ^ 4) = (1 - θ) * (1 + θ) * (1 + θ ^ 2) := by ring
          have d1 : (1 + θ) ∣ (2 : R) := Dvd.dvd.trans ⟨(1 - θ) * (1 + θ ^ 2), by rw [hfac]; ring⟩ hd
          have d2 : (1 + θ) ∣ (1 - θ) := by
            have : (1 - θ) = (1 + θ) - 2 * θ := by ring
            rw [this]; exact dvd_sub dvd_rfl (d1.mul_right θ)
          have d3 : (1 + θ) ∣ (1 + θ ^ 2) := by
            have : (1 + θ ^ 2) = (1 + θ) * (1 + θ) - 2 * θ := by ring
            rw [this]; exact dvd_sub (dvd_mul_right _ _) (d1.mul_right θ)
          have d4 : (1 + θ) ^ 3 ∣ (2 : R) := by
            have : (1 + θ) ^ 3 = (1 + θ) * (1 + θ) * (1 + θ) := by ring
            rw [this]; exact Dvd.dvd.trans (by rw [hfac]; exact mul_dvd_mul (mul_dvd_mul d2 dvd_rfl) d3) hd
          refine ⟨2, 1, odd_one, ?_, Or.inr (Or.inr le_rfl)⟩
          have h6 : (ρ + v) ^ 6 ∣ ((1 + θ) ^ 3) ^ 2 := by
            rw [← pow_mul]; exact pow_dvd_pow_of_dvd (by rw [add_comm] at hα ⊢; exact hα.trans (by rw [add_comm])) 6
          have : (((2 ^ 2 * 1 : ℕ)) : R) = 2 ^ 2 := by push_cast; ring
          rw [this]; exact h6.trans (pow_dvd_pow_of_dvd d4 2)
  · -- the odd part of the order is not 1: `ρ + v` divides an odd number
    right
    have hdM : (1 - (ρ ^ 2) ^ 2 ^ e) ∣ (M : R) := one_sub_dvd_natCast hθL hξ
    refine ⟨0, M ^ 6, hM.pow, ?_, Or.inr (Or.inr (by norm_num))⟩
    have hdiv : (1 + ρ ^ 2) ∣ (M : R) := by
      rcases Nat.eq_zero_or_pos e with rfl | he
      · -- odd order: `1 + θ` is a unit
        have hθ1 : ρ ^ 2 ≠ 1 := by simpa using hξ
        have hθM : (ρ ^ 2) ^ M = 1 := by simpa using hθL
        obtain ⟨k, hk⟩ := hM
        have hstep : (1 - (ρ ^ 2) ^ 2) ∣ (1 - ρ ^ 2) := by
          have : (1 - ρ ^ 2) = 1 - ((ρ ^ 2) ^ 2) ^ (k + 1) := by
            have e1 : ((ρ ^ 2) ^ 2) ^ (k + 1) = (ρ ^ 2) ^ M * ρ ^ 2 := by
              rw [← pow_mul, ← pow_succ]; congr 1; omega
            rw [e1, hθM, one_mul]
          rw [this]; exact one_sub_dvd_one_sub_pow _ _
        have hne : (1 - ρ ^ 2) ≠ 0 := fun h => hθ1 (sub_eq_zero.mp h).symm
        have hunit : (1 + ρ ^ 2) ∣ (1 : R) := by
          have h' : (1 + ρ ^ 2) * (1 - ρ ^ 2) ∣ 1 * (1 - ρ ^ 2) := by
            rw [one_mul]; convert hstep using 1; ring
          exact (mul_dvd_mul_iff_right hne).mp h'
        exact hunit.trans (one_dvd _)
      · obtain ⟨d, rfl⟩ : ∃ d, e = d + 1 := ⟨e - 1, by omega⟩
        have hstep : (1 - (ρ ^ 2) ^ 2) ∣ (1 - (ρ ^ 2) ^ 2 ^ (d + 1)) := by
          have e2 : (ρ ^ 2) ^ 2 ^ (d + 1) = ((ρ ^ 2) ^ 2) ^ 2 ^ d := by
            rw [show 2 ^ (d + 1) = 2 * 2 ^ d by ring]; exact pow_mul (ρ ^ 2) 2 (2 ^ d)
          rw [e2]; exact one_sub_dvd_one_sub_pow _ _
        exact (Dvd.intro (1 - ρ ^ 2) (by ring : (1 + ρ ^ 2) * (1 - ρ ^ 2) = 1 - (ρ ^ 2) ^ 2)).trans (hstep.trans hdM)
    have : (((2 ^ 0 * M ^ 6 : ℕ)) : R) = (M : R) ^ 6 := by push_cast; ring
    rw [this]; exact pow_dvd_pow_of_dvd (hα.trans hdiv) 6

omit [IsDomain R] in
/-- `u² = -1` and `u ^ L = 1` give `4 ∣ L`. -/
theorem four_dvd_of_sq [CharZero R] {u : R} {L : ℕ} (h : u ^ 2 = -1) (hu : u ^ L = 1) : 4 ∣ L := by
  have hne : ¬u ^ 2 ^ 1 = 1 := by
    rw [pow_one, h]; intro h'
    exact (two_ne_zero : (2 : R) ≠ 0) (by linear_combination -h')
  have hfin : u ^ 2 ^ (1 + 1) = 1 := by
    rw [show (2 : ℕ) ^ (1 + 1) = 2 * 2 by norm_num, pow_mul, h]; ring
  have := orderOf_eq_prime_pow (p := 2) hne hfin
  have hd := orderOf_dvd_of_pow_eq_one hu
  rw [this] at hd; simpa using hd

omit [IsDomain R] in
/-- `u⁴ = -1` and `u ^ L = 1` give `8 ∣ L`. -/
theorem eight_dvd_of_pow_four [CharZero R] {u : R} {L : ℕ} (h : u ^ 4 = -1) (hu : u ^ L = 1) : 8 ∣ L := by
  have hne : ¬u ^ 2 ^ 2 = 1 := by
    rw [show (2 : ℕ) ^ 2 = 4 by norm_num, h]; intro h'
    exact (two_ne_zero : (2 : R) ≠ 0) (by linear_combination -h')
  have hfin : u ^ 2 ^ (2 + 1) = 1 := by
    rw [show (2 : ℕ) ^ (2 + 1) = 4 * 2 by norm_num, pow_mul, h]; ring
  have := orderOf_eq_prime_pow (p := 2) hne hfin
  have hd := orderOf_dvd_of_pow_eq_one hu
  rw [this] at hd; simpa using hd

/-- A cosine of the three is 0: the product is 0, the frame's turn is a quarter, and `4 ∣ L`. -/
theorem case_zero [CharZero R] {L : ℕ} {u₀ v₀ a b w z : R} (h₀ : u₀ * v₀ = 1) (hwz : w * z = 1)
    (p₀ : u₀ ^ L = 1) (hz : u₀ ^ 2 = -1) (h : (u₀ + v₀) * a * b = 4 * (w + z)) : w ^ L = 1 := by
  have hu0 : u₀ ≠ 0 := fun h0 => by rw [h0, zero_mul] at h₀; exact zero_ne_one h₀
  have hα : u₀ + v₀ = 0 := by
    have : u₀ * (u₀ + v₀) = 0 := by linear_combination hz + h₀
    exact (mul_eq_zero.mp this).resolve_left hu0
  have hs : w + z = 0 := by
    rw [hα, zero_mul, zero_mul] at h
    exact (mul_eq_zero.mp h.symm).resolve_left (by norm_num)
  have hw2 : w ^ 2 = -1 := by linear_combination w * hs - hwz
  obtain ⟨q, rfl⟩ := four_dvd_of_sq hz p₀
  rw [pow_mul, show w ^ 4 = (w ^ 2) ^ 2 by ring, hw2]; norm_num

/-- Two cosines of the three are `±1`: the frame turns as a mode of the grid, so its turn divides `L`. -/
theorem case_TT [CharZero R] {L : ℕ} {u₀ v₀ u₁ v₁ u₂ v₂ w z : R} (h₀ : u₀ * v₀ = 1) (h₁ : u₁ * v₁ = 1)
    (h₂ : u₂ * v₂ = 1) (hwz : w * z = 1) (p₀ : u₀ ^ L = 1) (p₁ : u₁ ^ L = 1) (p₂ : u₂ ^ L = 1)
    (t₀ : u₀ ^ 2 = 1) (t₁ : u₁ ^ 2 = 1)
    (h : (u₀ + v₀) * (u₁ + v₁) * (u₂ + v₂) = 4 * (w + z)) : w ^ L = 1 := by
  have e₀ : v₀ = u₀ := by linear_combination u₀ * h₀ - v₀ * t₀
  have e₁ : v₁ = u₁ := by linear_combination u₁ * h₁ - v₁ * t₁
  have hs : u₀ * u₁ * (u₂ + v₂) = w + z := by
    have : (4 : R) * (u₀ * u₁ * (u₂ + v₂)) = 4 * (w + z) := by rw [← h, e₀, e₁]; ring
    exact mul_left_cancel₀ (by norm_num) this
  have hv₂ : v₂ ^ L = 1 := by
    have : (u₂ * v₂) ^ L = 1 := by rw [h₂, one_pow]
    rwa [mul_pow, p₂, one_mul] at this
  have hfac : (w - u₀ * u₁ * u₂) * (w - u₀ * u₁ * v₂) = 0 := by
    linear_combination (-w) * hs - hwz + (u₁ ^ 2 * (u₂ * v₂)) * t₀ + (u₂ * v₂) * t₁ + h₂
  rcases mul_eq_zero.mp hfac with h' | h'
  · rw [sub_eq_zero.mp h', mul_pow, mul_pow, p₀, p₁, p₂]; ring
  · rw [sub_eq_zero.mp h', mul_pow, mul_pow, p₀, p₁, hv₂]; ring

/-- One cosine is `±1` and two are `±1/√2`: twice the frame's cosine is `±1`, and `8 ∣ L`. -/
theorem case_THH [CharZero R] {L : ℕ} {u₀ v₀ u₁ v₁ u₂ v₂ w z : R} (h₀ : u₀ * v₀ = 1) (h₁ : u₁ * v₁ = 1)
    (h₂ : u₂ * v₂ = 1) (p₁ : u₁ ^ L = 1)
    (t₀ : u₀ ^ 2 = 1) (t₁ : u₁ ^ 4 = -1) (t₂ : u₂ ^ 4 = -1)
    (h : (u₀ + v₀) * (u₁ + v₁) * (u₂ + v₂) = 4 * (w + z)) : 8 ∣ L ∧ (w + z) ^ 2 = 1 := by
  refine ⟨eight_dvd_of_pow_four t₁ p₁, ?_⟩
  have e₀ : v₀ = u₀ := by linear_combination u₀ * h₀ - v₀ * t₀
  have h16 : (16 : R) * (w + z) ^ 2 = 16 * 1 := by
    have := congrArg (· ^ 2) h
    simp only [mul_pow] at this
    rw [sq_of_pow_four h₁ t₁, sq_of_pow_four h₂ t₂, e₀] at this
    linear_combination (-1 : R) * this + 16 * t₀
  exact mul_left_cancel₀ (by norm_num) h16

/-- The three ways three grid cosines multiply to a cosine, on the roots: a cosine is 0; two are `±1`; one is
    `±1` and two are `±1/√2`. -/
def Tri {S : Type*} [CommRing S] (u₀ u₁ u₂ : S) : Prop :=
  (u₀ ^ 2 = -1 ∨ u₁ ^ 2 = -1 ∨ u₂ ^ 2 = -1) ∨
  ((u₀ ^ 2 = 1 ∧ u₁ ^ 2 = 1) ∨ (u₀ ^ 2 = 1 ∧ u₂ ^ 2 = 1) ∨ (u₁ ^ 2 = 1 ∧ u₂ ^ 2 = 1)) ∨
  ((u₀ ^ 2 = 1 ∧ u₁ ^ 4 = -1 ∧ u₂ ^ 4 = -1) ∨ (u₁ ^ 2 = 1 ∧ u₀ ^ 4 = -1 ∧ u₂ ^ 4 = -1) ∨
    (u₂ ^ 2 = 1 ∧ u₀ ^ 4 = -1 ∧ u₁ ^ 4 = -1))

omit [IsDomain R] in
theorem Tri.map {S : Type*} [CommRing S] (f : R →+* S) {a b c : R} (h : Tri a b c) :
    Tri (f a) (f b) (f c) := by
  have e1 : ∀ x : R, x ^ 2 = 1 → f x ^ 2 = 1 := fun x hx => by rw [← map_pow, hx, map_one]
  have e2 : ∀ x : R, x ^ 2 = -1 → f x ^ 2 = -1 := fun x hx => by rw [← map_pow, hx, map_neg, map_one]
  have e4 : ∀ x : R, x ^ 4 = -1 → f x ^ 4 = -1 := fun x hx => by rw [← map_pow, hx, map_neg, map_one]
  rcases h with (h | h | h) | (⟨h, h'⟩ | ⟨h, h'⟩ | ⟨h, h'⟩) | (⟨h, h', h''⟩ | ⟨h, h', h''⟩ | ⟨h, h', h''⟩)
  · exact Or.inl (Or.inl (e2 _ h))
  · exact Or.inl (Or.inr (Or.inl (e2 _ h)))
  · exact Or.inl (Or.inr (Or.inr (e2 _ h)))
  · exact Or.inr (Or.inl (Or.inl ⟨e1 _ h, e1 _ h'⟩))
  · exact Or.inr (Or.inl (Or.inr (Or.inl ⟨e1 _ h, e1 _ h'⟩)))
  · exact Or.inr (Or.inl (Or.inr (Or.inr ⟨e1 _ h, e1 _ h'⟩)))
  · exact Or.inr (Or.inr (Or.inl ⟨e1 _ h, e4 _ h', e4 _ h''⟩))
  · exact Or.inr (Or.inr (Or.inr (Or.inl ⟨e1 _ h, e4 _ h', e4 _ h''⟩)))
  · exact Or.inr (Or.inr (Or.inr (Or.inr ⟨e1 _ h, e4 _ h', e4 _ h''⟩)))

/-- **The count at 2.** In a ring where one whole number divides another only as in the integers, three grid
    cosines whose product is four times anything (a cosine is half of `w + z`, so the product of three is an eighth
    of `4 (w + z)`) leave three cases: a cosine is 0, two are `±1`, or one is `±1` and two are `±1/√2`. -/
theorem trichotomy [CharZero R] (hR : ∀ a b : ℕ, ((a : R) ∣ (b : R)) → a ∣ b) {L : ℕ} (hL : 0 < L)
    {u₀ v₀ u₁ v₁ u₂ v₂ x : R} (h₀ : u₀ * v₀ = 1) (h₁ : u₁ * v₁ = 1) (h₂ : u₂ * v₂ = 1)
    (p₀ : u₀ ^ L = 1) (p₁ : u₁ ^ L = 1) (p₂ : u₂ ^ L = 1)
    (h : (u₀ + v₀) * (u₁ + v₁) * (u₂ + v₂) = 4 * x) : Tri u₀ u₁ u₂ := by
  rcases weight hL h₀ p₀ with z₀ | ⟨e₀, m₀, o₀, d₀, c₀⟩
  · exact Or.inl (Or.inl z₀)
  rcases weight hL h₁ p₁ with z₁ | ⟨e₁, m₁, o₁, d₁, c₁⟩
  · exact Or.inl (Or.inr (Or.inl z₁))
  rcases weight hL h₂ p₂ with z₂ | ⟨e₂, m₂, o₂, d₂, c₂⟩
  · exact Or.inl (Or.inr (Or.inr z₂))
  -- the count at 2
  have hsum : 12 ≤ e₀ + e₁ + e₂ := by
    have hprod : ((u₀ + v₀) * (u₁ + v₁) * (u₂ + v₂)) ^ 6 ∣
        (((2 ^ e₀ * m₀) * (2 ^ e₁ * m₁) * (2 ^ e₂ * m₂) : ℕ) : R) := by
      rw [mul_pow, mul_pow]; push_cast
      have d₀' := d₀; have d₁' := d₁; have d₂' := d₂
      push_cast at d₀' d₁' d₂'
      exact mul_dvd_mul (mul_dvd_mul d₀' d₁') d₂'
    have h4 : (((4 ^ 6 : ℕ)) : R) ∣ ((u₀ + v₀) * (u₁ + v₁) * (u₂ + v₂)) ^ 6 := by
      rw [h, mul_pow]; push_cast; exact Dvd.intro (x ^ 6) (by norm_num)
    have hN := hR _ _ (h4.trans hprod)
    have hN' : 2 ^ 12 ∣ 2 ^ (e₀ + e₁ + e₂) * (m₀ * m₁ * m₂) := by
      have e : (2 ^ e₀ * m₀) * (2 ^ e₁ * m₁) * (2 ^ e₂ * m₂) = 2 ^ (e₀ + e₁ + e₂) * (m₀ * m₁ * m₂) := by ring
      rw [← e]; simpa using hN
    have hodd : Odd (m₀ * m₁ * m₂) := (o₀.mul o₁).mul o₂
    have hco : Nat.Coprime (2 ^ 12) (m₀ * m₁ * m₂) := Nat.Coprime.pow_left 12 (Nat.coprime_two_left.mpr hodd)
    exact (Nat.pow_dvd_pow_iff_le_right (by norm_num)).mp (hco.dvd_of_dvd_mul_right hN')
  rcases c₀ with ⟨rfl, t₀⟩ | ⟨rfl, t₀⟩ | l₀ <;> rcases c₁ with ⟨rfl, t₁⟩ | ⟨rfl, t₁⟩ | l₁ <;>
    rcases c₂ with ⟨rfl, t₂⟩ | ⟨rfl, t₂⟩ | l₂ <;>
    first
      | omega
      | exact Or.inr (Or.inl (Or.inl ⟨t₀, t₁⟩))
      | exact Or.inr (Or.inl (Or.inr (Or.inl ⟨t₀, t₂⟩)))
      | exact Or.inr (Or.inl (Or.inr (Or.inr ⟨t₁, t₂⟩)))
      | exact Or.inr (Or.inr (Or.inl ⟨t₀, t₁, t₂⟩))
      | exact Or.inr (Or.inr (Or.inr (Or.inl ⟨t₁, t₀, t₂⟩)))
      | exact Or.inr (Or.inr (Or.inr (Or.inr ⟨t₂, t₀, t₁⟩)))

/-- **The frame's turn, from the three cases.** With the product a cosine `(w + z) / 2`, `w z = 1`: the turn is a
    turn of the grid, or `8 ∣ L` and twice the frame's cosine is `±1`. -/
theorem core [CharZero R] (hR : ∀ a b : ℕ, ((a : R) ∣ (b : R)) → a ∣ b) {L : ℕ} (hL : 0 < L)
    {u₀ v₀ u₁ v₁ u₂ v₂ w z : R} (h₀ : u₀ * v₀ = 1) (h₁ : u₁ * v₁ = 1) (h₂ : u₂ * v₂ = 1) (hwz : w * z = 1)
    (p₀ : u₀ ^ L = 1) (p₁ : u₁ ^ L = 1) (p₂ : u₂ ^ L = 1)
    (h : (u₀ + v₀) * (u₁ + v₁) * (u₂ + v₂) = 4 * (w + z)) :
    w ^ L = 1 ∨ (8 ∣ L ∧ (w + z) ^ 2 = 1) := by
  have h' : (u₁ + v₁) * (u₀ + v₀) * (u₂ + v₂) = 4 * (w + z) := by rw [← h]; ring
  have h'' : (u₂ + v₂) * (u₀ + v₀) * (u₁ + v₁) = 4 * (w + z) := by rw [← h]; ring
  rcases trichotomy hR hL h₀ h₁ h₂ p₀ p₁ p₂ h with
    (z₀ | z₁ | z₂) | (⟨t₀, t₁⟩ | ⟨t₀, t₂⟩ | ⟨t₁, t₂⟩) | (⟨t₀, q₁, q₂⟩ | ⟨t₁, q₀, q₂⟩ | ⟨t₂, q₀, q₁⟩)
  · exact Or.inl (case_zero h₀ hwz p₀ z₀ h)
  · exact Or.inl (case_zero h₁ hwz p₁ z₁ h')
  · exact Or.inl (case_zero h₂ hwz p₂ z₂ h'')
  · exact Or.inl (case_TT h₀ h₁ h₂ hwz p₀ p₁ p₂ t₀ t₁ h)
  · exact Or.inl (case_TT h₀ h₂ h₁ hwz p₀ p₂ p₁ t₀ t₂ (by rw [← h]; ring))
  · exact Or.inl (case_TT h₁ h₂ h₀ hwz p₁ p₂ p₀ t₁ t₂ (by rw [← h]; ring))
  · exact Or.inr (case_THH h₀ h₁ h₂ p₁ t₀ q₁ q₂ h)
  · exact Or.inr (case_THH h₁ h₀ h₂ p₀ t₁ q₀ q₂ h')
  · exact Or.inr (case_THH h₂ h₀ h₁ p₀ t₂ q₀ q₁ h'')

end Abstract

/-! ## The kinds of mode, by divisibility -/

/-- The momentum `2 π n / L` is `0` or `π`: its cosine is `±1`. -/
def OnAxis (L n : ℕ) : Prop := L ∣ 2 * n

/-- The momentum is a quarter turn, `π/2` or `3π/2`: its cosine is 0. -/
def Quarter (L n : ℕ) : Prop := L ∣ 4 * n ∧ ¬L ∣ 2 * n

/-- The momentum is an odd multiple of `π/4`: its cosine is `±1/√2`. -/
def Eighth (L n : ℕ) : Prop := L ∣ 8 * n ∧ ¬L ∣ 4 * n

/-- **The modes that return**: a quarter turn; two momenta at `0` or `π`; one at `0` or `π` and two odd eighths. -/
def ReturnKind (L a b c : ℕ) : Prop :=
  (Quarter L a ∨ Quarter L b ∨ Quarter L c) ∨
  ((OnAxis L a ∧ OnAxis L b) ∨ (OnAxis L a ∧ OnAxis L c) ∨ (OnAxis L b ∧ OnAxis L c)) ∨
  ((OnAxis L a ∧ Eighth L b ∧ Eighth L c) ∨ (OnAxis L b ∧ Eighth L a ∧ Eighth L c) ∨
    (OnAxis L c ∧ Eighth L a ∧ Eighth L b))

instance (L a b c : ℕ) : Decidable (ReturnKind L a b c) := by
  unfold ReturnKind OnAxis Quarter Eighth; infer_instance

/-! ## The grid on the circle -/

section Complex

open Complex Polynomial CIRISHolon.PeriodsAllL

/-- The algebraic integers of `ℂ`. -/
abbrev AlgInt : Type := integralClosure ℤ ℂ

/-- One whole number divides another among the algebraic integers only as it does among the integers:
    a rational algebraic integer is an integer. -/
theorem natCast_dvd_of_algInt {a b : ℕ} (h : ((a : AlgInt) ∣ (b : AlgInt))) : a ∣ b := by
  obtain ⟨c, hc⟩ := h
  have hc' : (b : ℂ) = (a : ℂ) * (c : ℂ) := by
    have := congrArg (Subtype.val) hc
    simpa using this
  rcases Nat.eq_zero_or_pos a with rfl | ha
  · have : (b : ℂ) = 0 := by simpa using hc'
    have hb : b = 0 := by exact_mod_cast this
    simp [hb]
  · have ha' : (a : ℂ) ≠ 0 := by exact_mod_cast ha.ne'
    have hq : (c : ℂ) = (((b : ℚ) / (a : ℚ) : ℚ) : ℂ) := by
      push_cast; field_simp; rw [hc']; ring
    have hint : IsIntegral ℤ (((b : ℚ) / (a : ℚ) : ℚ)) := by
      have h1 : IsIntegral ℤ (algebraMap ℚ ℂ ((b : ℚ) / (a : ℚ))) := by
        rw [show algebraMap ℚ ℂ ((b : ℚ) / (a : ℚ)) = (c : ℂ) from by rw [hq]; rfl]
        exact c.2
      exact isIntegral_algebraMap_iff.mp h1
    obtain ⟨y, hy⟩ := IsIntegrallyClosed.isIntegral_iff.mp hint
    have hy' : (y : ℚ) * (a : ℚ) = (b : ℚ) := by
      have ha'' : (a : ℚ) ≠ 0 := by exact_mod_cast ha.ne'
      have : (y : ℚ) = (b : ℚ) / (a : ℚ) := by simpa using hy
      rw [this]; field_simp
    have hz : (y : ℤ) * (a : ℤ) = (b : ℤ) := by exact_mod_cast hy'
    exact Int.natCast_dvd_natCast.mp ⟨y, by rw [← hz]; ring⟩

/-- A root of unity is an algebraic integer. -/
theorem isIntegral_of_pow_eq_one {x : ℂ} {n : ℕ} (hn : 0 < n) (hx : x ^ n = 1) : IsIntegral ℤ x :=
  ⟨X ^ n - 1, monic_X_pow_sub_C 1 hn.ne', by simp [hx]⟩

/-- The mode `n` of the `L`-grid on the circle: `e^{2 π i n / L}`. -/
noncomputable def root (L n : ℕ) : ℂ := exp (2 * Real.pi * I * (n / L))

/-- Its inverse, `e^{-2 π i n / L}`. -/
noncomputable def rootInv (L n : ℕ) : ℂ := exp (-(2 * Real.pi * I * (n / L)))

theorem root_mul_inv (L n : ℕ) : root L n * rootInv L n = 1 := by
  rw [root, rootInv, ← exp_add]; simp

theorem root_one_primitive (L : ℕ) (hL : 0 < L) : IsPrimitiveRoot (root L 1) L :=
  isPrimitiveRoot_exp_of_coprime 1 L hL.ne' (Nat.coprime_one_left L)

theorem root_eq_pow (L n : ℕ) : root L n = root L 1 ^ n := by
  rw [root, root, ← exp_natCast_mul]; congr 1; push_cast; ring

theorem root_pow_eq_one_iff (L n m : ℕ) (hL : 0 < L) : root L n ^ m = 1 ↔ L ∣ n * m := by
  rw [root_eq_pow, ← pow_mul, (root_one_primitive L hL).pow_eq_one_iff_dvd]

theorem root_pow_L (L n : ℕ) (hL : 0 < L) : root L n ^ L = 1 :=
  (root_pow_eq_one_iff L n L hL).mpr (dvd_mul_left L n)

theorem rootInv_pow_L (L n : ℕ) (hL : 0 < L) : rootInv L n ^ L = 1 := by
  have : (root L n * rootInv L n) ^ L = 1 := by rw [root_mul_inv, one_pow]
  rwa [mul_pow, root_pow_L L n hL, one_mul] at this

/-- The root and its inverse add to twice the grid's cosine. -/
theorem root_add_inv (L n : ℕ) : root L n + rootInv L n = 2 * ((Real.cos (latL L n) : ℝ) : ℂ) := by
  rw [ofReal_cos, two_cos, root, rootInv]
  congr 2 <;> · simp only [latL]; push_cast; ring

/-- `ρ² = 1`: the cosine is `±1`. -/
theorem cos_sq_of_root_sq (L n : ℕ) (h : root L n ^ 2 = 1) : Real.cos (latL L n) ^ 2 = 1 := by
  have hs := root_add_inv L n
  have hv : rootInv L n = root L n := by
    linear_combination root L n * root_mul_inv L n - rootInv L n * h
  rw [hv] at hs
  have hc : ((Real.cos (latL L n) : ℝ) : ℂ) = root L n := by linear_combination (-1 / 2 : ℂ) * hs
  have : ((Real.cos (latL L n) : ℝ) : ℂ) ^ 2 = 1 := by rw [hc, h]
  exact_mod_cast this

/-- `ρ² = -1`: the cosine is 0. -/
theorem cos_of_root_sq_neg (L n : ℕ) (h : root L n ^ 2 = -1) : Real.cos (latL L n) = 0 := by
  have hs := root_add_inv L n
  have h0 : root L n ≠ 0 := fun h0 => by
    have := root_mul_inv L n; rw [h0, zero_mul] at this; exact zero_ne_one this
  have hm : root L n * (2 * ((Real.cos (latL L n) : ℝ) : ℂ)) = 0 := by
    rw [← hs]; linear_combination h + root_mul_inv L n
  rcases mul_eq_zero.mp hm with h' | h'
  · exact absurd h' h0
  · have : ((Real.cos (latL L n) : ℝ) : ℂ) = 0 := by simpa using h'
    exact_mod_cast this

/-- The cosine is 0: `ρ² = -1`. -/
theorem root_sq_neg_of_cos (L n : ℕ) (h : Real.cos (latL L n) = 0) : root L n ^ 2 = -1 := by
  have hs := root_add_inv L n
  rw [h, ofReal_zero, mul_zero] at hs
  linear_combination root L n * hs - root_mul_inv L n

/-- `ρ⁴ = -1`: the cosine is `±1/√2`. -/
theorem cos_sq_of_root_pow_four (L n : ℕ) (h : root L n ^ 4 = -1) : 2 * Real.cos (latL L n) ^ 2 = 1 := by
  have h2 : (root L n + rootInv L n) ^ 2 = 2 := sq_of_pow_four (root_mul_inv L n) h
  rw [root_add_inv] at h2
  have : 2 * ((Real.cos (latL L n) : ℝ) : ℂ) ^ 2 = 1 := by linear_combination (1 / 2 : ℂ) * h2
  exact_mod_cast this

theorem root_sq_eq_one_iff (L n : ℕ) (hL : 0 < L) : root L n ^ 2 = 1 ↔ L ∣ 2 * n := by
  rw [root_pow_eq_one_iff L n 2 hL, mul_comm]

theorem root_sq_eq_neg_one_iff (L n : ℕ) (hL : 0 < L) :
    root L n ^ 2 = -1 ↔ L ∣ 4 * n ∧ ¬L ∣ 2 * n := by
  rw [← root_sq_eq_one_iff L n hL, show 4 * n = n * 4 by ring, ← root_pow_eq_one_iff L n 4 hL]
  constructor
  · intro h
    exact ⟨by rw [show (4 : ℕ) = 2 * 2 from rfl, pow_mul, h]; norm_num, by rw [h]; norm_num⟩
  · rintro ⟨h4, h2⟩
    have : (root L n ^ 2) ^ 2 = 1 := by rw [← pow_mul]; exact h4
    rcases sq_eq_one_iff.mp this with h | h
    · exact absurd h h2
    · exact h

theorem root_pow_four_eq_neg_one_iff (L n : ℕ) (hL : 0 < L) :
    root L n ^ 4 = -1 ↔ L ∣ 8 * n ∧ ¬L ∣ 4 * n := by
  rw [show 8 * n = n * 8 by ring, show 4 * n = n * 4 by ring, ← root_pow_eq_one_iff L n 8 hL,
    ← root_pow_eq_one_iff L n 4 hL]
  constructor
  · intro h
    exact ⟨by rw [show (8 : ℕ) = 4 * 2 from rfl, pow_mul, h]; norm_num, by rw [h]; norm_num⟩
  · rintro ⟨h8, h4⟩
    have : (root L n ^ 4) ^ 2 = 1 := by rw [← pow_mul]; exact h8
    rcases sq_eq_one_iff.mp this with h | h
    · exact absurd h h4
    · exact h

/-- The three cases on the roots are the three kinds of mode. -/
theorem tri_root_iff (L a b c : ℕ) (hL : 0 < L) :
    Tri (root L a) (root L b) (root L c) ↔ ReturnKind L a b c := by
  simp only [Tri, ReturnKind, OnAxis, Quarter, Eighth, root_sq_eq_one_iff _ _ hL,
    root_sq_eq_neg_one_iff _ _ hL, root_pow_four_eq_neg_one_iff _ _ hL]

/-- A mode of the grid among the algebraic integers, with its inverse. -/
theorem algInt_root (L n : ℕ) (hL : 0 < L) :
    ∃ u v : AlgInt, (u : ℂ) = root L n ∧ (v : ℂ) = rootInv L n ∧ u * v = 1 ∧ u ^ L = 1 :=
  ⟨⟨root L n, isIntegral_of_pow_eq_one hL (root_pow_L L n hL)⟩,
    ⟨rootInv L n, isIntegral_of_pow_eq_one hL (rootInv_pow_L L n hL)⟩, rfl, rfl,
    Subtype.ext (root_mul_inv L n), Subtype.ext (root_pow_L L n hL)⟩

/-- The cosine equation, on the roots. -/
theorem lift_eq (L P n₀ n₁ n₂ a : ℕ)
    (h : Real.cos (latL L n₀) * Real.cos (latL L n₁) * Real.cos (latL L n₂) = Real.cos (latL P a)) :
    (root L n₀ + rootInv L n₀) * (root L n₁ + rootInv L n₁) * (root L n₂ + rootInv L n₂)
      = 4 * (root P a + rootInv P a) := by
  rw [root_add_inv, root_add_inv, root_add_inv, root_add_inv, ← h]; push_cast; ring

/-- **Three grid cosines that multiply to the cosine of a rational turn** are of one of the three kinds. -/
theorem tri_of_cos (L P n₀ n₁ n₂ a : ℕ) (hL : 0 < L) (hP : 0 < P)
    (h : Real.cos (latL L n₀) * Real.cos (latL L n₁) * Real.cos (latL L n₂) = Real.cos (latL P a)) :
    Tri (root L n₀) (root L n₁) (root L n₂) := by
  obtain ⟨u₀, v₀, hu₀, hv₀, a₀, b₀⟩ := algInt_root L n₀ hL
  obtain ⟨u₁, v₁, hu₁, hv₁, a₁, b₁⟩ := algInt_root L n₁ hL
  obtain ⟨u₂, v₂, hu₂, hv₂, a₂, b₂⟩ := algInt_root L n₂ hL
  obtain ⟨w, z, hw, hz, -, -⟩ := algInt_root P a hP
  have four : (((4 : AlgInt)) : ℂ) = 4 := rfl
  have key : Tri u₀ u₁ u₂ := trichotomy (R := AlgInt) (fun a b => natCast_dvd_of_algInt) hL a₀ a₁ a₂ b₀ b₁ b₂
    (x := w + z)
    (Subtype.ext (by
      push_cast; rw [hu₀, hv₀, hu₁, hv₁, hu₂, hv₂, hw, hz, four]; exact lift_eq L P n₀ n₁ n₂ a h))
  rw [← hu₀, ← hu₁, ← hu₂]
  exact Tri.map (algebraMap AlgInt ℂ) key

/-- **The frame's turns on every grid, on cosines.** If three cosines of the `L`-grid multiply to
    `cos (2 π a / P)` with `a` prime to `P`, then `P` divides `L`, or `8 ∣ L` and `P` is 3 or 6. -/
theorem cos_prod_period (L P n₀ n₁ n₂ a : ℕ) (hL : 0 < L) (hP : 0 < P) (ha : a.Coprime P)
    (h : Real.cos (latL L n₀) * Real.cos (latL L n₁) * Real.cos (latL L n₂) = Real.cos (latL P a)) :
    P ∣ L ∨ (8 ∣ L ∧ (P = 3 ∨ P = 6)) := by
  obtain ⟨u₀, v₀, hu₀, hv₀, a₀, b₀⟩ := algInt_root L n₀ hL
  obtain ⟨u₁, v₁, hu₁, hv₁, a₁, b₁⟩ := algInt_root L n₁ hL
  obtain ⟨u₂, v₂, hu₂, hv₂, a₂, b₂⟩ := algInt_root L n₂ hL
  obtain ⟨w, z, hw, hz, awz, -⟩ := algInt_root P a hP
  have hprim : IsPrimitiveRoot (root P a) P := isPrimitiveRoot_exp_of_coprime a P hP.ne' ha
  have hlz := root_mul_inv P a
  have four : (((4 : AlgInt)) : ℂ) = 4 := rfl
  have key := core (R := AlgInt) (fun a b => natCast_dvd_of_algInt) hL a₀ a₁ a₂ awz b₀ b₁ b₂
    (Subtype.ext (by
      push_cast; rw [hu₀, hv₀, hu₁, hv₁, hu₂, hv₂, hw, hz, four]; exact lift_eq L P n₀ n₁ n₂ a h))
  rcases key with hk | ⟨h8, hk⟩
  · left
    have : root P a ^ L = 1 := by
      have := congrArg Subtype.val hk
      push_cast at this; rwa [hw] at this
    exact (hprim.pow_eq_one_iff_dvd L).mp this
  · right
    refine ⟨h8, ?_⟩
    have hsq : (root P a + rootInv P a) ^ 2 = 1 := by
      have := congrArg Subtype.val hk
      push_cast at this; rwa [hw, hz] at this
    have h6 : root P a ^ 6 = 1 := by
      linear_combination (root P a ^ 2 - 1) * root P a ^ 2 * hsq
        - (root P a ^ 2 - 1) * (2 * root P a ^ 2 + root P a * rootInv P a + 1) * hlz
    have hd6 : P ∣ 6 := (hprim.pow_eq_one_iff_dvd 6).mp h6
    have hn2 : ¬P ∣ 2 := by
      intro hd2
      have h2 : root P a ^ 2 = 1 := (hprim.pow_eq_one_iff_dvd 2).mpr hd2
      have hz' : rootInv P a = root P a := by linear_combination root P a * hlz - rootInv P a * h2
      rw [hz'] at hsq
      have : (4 : ℂ) = 1 := by linear_combination hsq - 4 * h2
      norm_num at this
    have hle : P ≤ 6 := Nat.le_of_dvd (by norm_num) hd6
    interval_cases P <;> omega

end Complex

/-! ## The walk's modes -/

section Walk

open Real CIRISHolon.StraightLine CIRISHolon.Periods CIRISHolon.PeriodsAllL

theorem period_unique {ω : ℝ} {P₁ P₂ : ℕ} (h1 : HasPeriod ω P₁) (h2 : HasPeriod ω P₂) : P₁ = P₂ :=
  le_antisymm (h1.2.2 P₂ h2.1 h2.2.1) (h2.2.2 P₁ h1.1 h1.2.1)

/-- A frame whose cosine is the cosine of a rational turn returns. -/
theorem exists_period (k0 k1 k2 : ℝ) (N : ℕ) (hN : 0 < N) (m : ℤ)
    (h : frameCos k0 k1 k2 = cos (2 * π * m / N)) : ∃ r, HasPeriod (phase k0 k1 k2) r := by
  have hb := frameCos_abs_le k0 k1 k2
  have hω : cos (phase k0 k1 k2) = cos (2 * π * m / N) := by
    rw [phase, cos_arccos (neg_le_of_abs_le hb) (le_of_abs_le hb), h]
  have hN' : (N : ℝ) ≠ 0 := by exact_mod_cast hN.ne'
  have hret : Returns (phase k0 k1 k2) N := by
    obtain ⟨k, hk | hk⟩ := cos_eq_cos_iff.mp hω
    · refine ⟨m - k * N, ?_⟩
      have : phase k0 k1 k2 = 2 * π * m / N - 2 * k * π := by linarith
      rw [this]; push_cast; field_simp
    · refine ⟨k * N - m, ?_⟩
      have : phase k0 k1 k2 = 2 * k * π - 2 * π * m / N := by linarith
      rw [this]; push_cast; field_simp
  classical
  have hex : ∃ n, 0 < n ∧ Returns (phase k0 k1 k2) n := ⟨N, hN, hret⟩
  exact ⟨Nat.find hex, (Nat.find_spec hex).1, (Nat.find_spec hex).2,
    fun n hn hr => Nat.find_min' hex ⟨hn, hr⟩⟩

theorem period_four_of_zero (k0 k1 k2 : ℝ) (h : frameCos k0 k1 k2 = 0) : HasPeriod (phase k0 k1 k2) 4 :=
  (phase_period_iff k0 k1 k2 4).mpr ⟨by norm_num, 1, by norm_num, by norm_num, by
    rw [h, show (2 * π * ((1 : ℕ) : ℝ) / ((4 : ℕ) : ℝ)) = π / 2 by push_cast; ring, cos_pi_div_two]⟩

theorem period_six_of_half (k0 k1 k2 : ℝ) (h : frameCos k0 k1 k2 = 1 / 2) : HasPeriod (phase k0 k1 k2) 6 :=
  (phase_period_iff k0 k1 k2 6).mpr ⟨by norm_num, 1, by norm_num, by norm_num, by
    rw [h, show (2 * π * ((1 : ℕ) : ℝ) / ((6 : ℕ) : ℝ)) = π / 3 by push_cast; ring, cos_pi_div_three]⟩

theorem period_three_of_neg_half (k0 k1 k2 : ℝ) (h : frameCos k0 k1 k2 = -(1 / 2)) :
    HasPeriod (phase k0 k1 k2) 3 :=
  (phase_period_iff k0 k1 k2 3).mpr ⟨by norm_num, 1, by norm_num, by norm_num, by
    rw [h, show (2 * π * ((1 : ℕ) : ℝ) / ((3 : ℕ) : ℝ)) = π - π / 3 by push_cast; ring, cos_pi_sub,
      cos_pi_div_three]⟩

/-- Two cosines `±1`: the frame turns as the third momentum, or as its reflection. It returns. -/
theorem returns_axis (L : ℕ) (hL : 0 < L) (x y : ℝ) (n : ℕ) (hx : x ^ 2 = 1) (hy : y ^ 2 = 1)
    (k0 k1 k2 : ℝ) (hf : frameCos k0 k1 k2 = x * y * cos (latL L n)) :
    ∃ r, HasPeriod (phase k0 k1 k2) r := by
  have hL' : (L : ℝ) ≠ 0 := by exact_mod_cast hL.ne'
  have hxy : (x * y) * (x * y) = 1 := by
    rw [show (x * y) * (x * y) = x ^ 2 * y ^ 2 by ring, hx, hy]; norm_num
  rcases mul_self_eq_one_iff.mp hxy with h1 | h1
  · refine exists_period k0 k1 k2 L hL n ?_
    rw [hf, h1, one_mul]; simp [latL]
  · refine exists_period k0 k1 k2 (2 * L) (by omega) ((L : ℤ) - 2 * n) ?_
    rw [hf, h1, neg_one_mul, ← cos_pi_sub]
    congr 1; simp only [latL]; push_cast; field_simp

/-- One cosine `±1` and two `±1/√2`: the frame's cosine is `±1/2`, and it returns at frame 3 or 6. -/
theorem returns_half (x y z : ℝ) (hx : x ^ 2 = 1) (hy : 2 * y ^ 2 = 1) (hz : 2 * z ^ 2 = 1)
    (k0 k1 k2 : ℝ) (hf : frameCos k0 k1 k2 = x * y * z) :
    HasPeriod (phase k0 k1 k2) 3 ∨ HasPeriod (phase k0 k1 k2) 6 := by
  have hsq : (2 * (x * y * z)) * (2 * (x * y * z)) = 1 := by
    rw [show (2 * (x * y * z)) * (2 * (x * y * z)) = x ^ 2 * (2 * y ^ 2) * (2 * z ^ 2) by ring, hx, hy, hz]
    norm_num
  rcases mul_self_eq_one_iff.mp hsq with h1 | h1
  · exact Or.inr (period_six_of_half k0 k1 k2 (by rw [hf]; linarith))
  · exact Or.inl (period_three_of_neg_half k0 k1 k2 (by rw [hf]; linarith))

/-- A mode that returns is of one of the three kinds. -/
theorem kind_of_period (L r : ℕ) (hL : 0 < L) (n₀ n₁ n₂ : ℕ)
    (h : HasPeriod (phase (latL L n₀) (latL L n₁) (latL L n₂)) r) : ReturnKind L n₀ n₁ n₂ := by
  rw [phase_period_iff] at h
  obtain ⟨hr, a, -, -, hcos⟩ := h
  exact (tri_root_iff L n₀ n₁ n₂ hL).mp (tri_of_cos L r n₀ n₁ n₂ a hL hr hcos)

/-- A mode of one of the three kinds returns. -/
theorem period_of_kind (L : ℕ) (hL : 0 < L) (n₀ n₁ n₂ : ℕ) (h : ReturnKind L n₀ n₁ n₂) :
    ∃ r, HasPeriod (phase (latL L n₀) (latL L n₁) (latL L n₂)) r := by
  rcases (tri_root_iff L n₀ n₁ n₂ hL).mpr h with
    (h | h | h) | (⟨h, h'⟩ | ⟨h, h'⟩ | ⟨h, h'⟩) | (⟨h, h', h''⟩ | ⟨h, h', h''⟩ | ⟨h, h', h''⟩)
  · exact ⟨4, period_four_of_zero _ _ _ (by simp [frameCos, cos_of_root_sq_neg L n₀ h])⟩
  · exact ⟨4, period_four_of_zero _ _ _ (by simp [frameCos, cos_of_root_sq_neg L n₁ h])⟩
  · exact ⟨4, period_four_of_zero _ _ _ (by simp [frameCos, cos_of_root_sq_neg L n₂ h])⟩
  · exact returns_axis L hL _ _ n₂ (cos_sq_of_root_sq L n₀ h) (cos_sq_of_root_sq L n₁ h') _ _ _ rfl
  · exact returns_axis L hL _ _ n₁ (cos_sq_of_root_sq L n₀ h) (cos_sq_of_root_sq L n₂ h') _ _ _
      (by simp only [frameCos]; ring)
  · exact returns_axis L hL _ _ n₀ (cos_sq_of_root_sq L n₁ h) (cos_sq_of_root_sq L n₂ h') _ _ _
      (by simp only [frameCos]; ring)
  · rcases returns_half _ _ _ (cos_sq_of_root_sq L n₀ h) (cos_sq_of_root_pow_four L n₁ h')
      (cos_sq_of_root_pow_four L n₂ h'') (latL L n₀) (latL L n₁) (latL L n₂) rfl with h3 | h6
    exacts [⟨3, h3⟩, ⟨6, h6⟩]
  · rcases returns_half _ _ _ (cos_sq_of_root_sq L n₁ h) (cos_sq_of_root_pow_four L n₀ h')
      (cos_sq_of_root_pow_four L n₂ h'') (latL L n₀) (latL L n₁) (latL L n₂)
      (by simp only [frameCos]; ring) with h3 | h6
    exacts [⟨3, h3⟩, ⟨6, h6⟩]
  · rcases returns_half _ _ _ (cos_sq_of_root_sq L n₂ h) (cos_sq_of_root_pow_four L n₀ h')
      (cos_sq_of_root_pow_four L n₁ h'') (latL L n₀) (latL L n₁) (latL L n₂)
      (by simp only [frameCos]; ring) with h3 | h6
    exacts [⟨3, h3⟩, ⟨6, h6⟩]

/-- **Which modes return, on every grid.** A mode `(n₀, n₁, n₂)` of the `L`-grid returns exactly when a momentum is
    a quarter turn, or two momenta are `0` or `π`, or one is `0` or `π` and the other two are odd multiples of `π/4`. -/
theorem returns_iff (L : ℕ) (hL : 0 < L) (n₀ n₁ n₂ : ℕ) :
    (∃ r, HasPeriod (phase (latL L n₀) (latL L n₁) (latL L n₂)) r) ↔ ReturnKind L n₀ n₁ n₂ :=
  ⟨fun ⟨r, h⟩ => kind_of_period L r hL n₀ n₁ n₂ h, period_of_kind L hL n₀ n₁ n₂⟩

/-- **DISC-02, the exclusion on every grid.** Every first return time of a mode of the `L`-grid divides `L`, or is
    3 or 6 with `8 ∣ L`. -/
theorem exclusion (L r : ℕ) (h : PeriodOn L r) : r ∣ L ∨ (8 ∣ L ∧ (r = 3 ∨ r = 6)) := by
  rcases Nat.eq_zero_or_pos L with rfl | hL
  · exact Or.inl (dvd_zero r)
  obtain ⟨n, hper⟩ := h
  rw [phase_period_iff] at hper
  obtain ⟨hr, a, ha, -, hcos⟩ := hper
  exact cos_prod_period L r n.1 n.2.1 n.2.2 a hL hr ha hcos

/-- **DISC-02, the period set of every grid**: the divisors of `L`, and 3 and 6 exactly when `8 ∣ L`. -/
theorem period_set (L r : ℕ) (hL : 0 < L) : PeriodOn L r ↔ r ∣ L ∨ (8 ∣ L ∧ (r = 3 ∨ r = 6)) := by
  constructor
  · exact exclusion L r
  · rintro (h | ⟨h8, rfl | rfl⟩)
    · exact divisor_occurs L r hL h
    · exact (three_six_occur L hL h8).1
    · exact (three_six_occur L hL h8).2

/-- **Frame 4.** A mode first returns at frame 4 exactly when one of its momenta is a quarter turn. -/
theorem period_four_iff (L : ℕ) (hL : 0 < L) (n₀ n₁ n₂ : ℕ) :
    HasPeriod (phase (latL L n₀) (latL L n₁) (latL L n₂)) 4 ↔ Quarter L n₀ ∨ Quarter L n₁ ∨ Quarter L n₂ := by
  simp only [Quarter, ← root_sq_eq_neg_one_iff _ _ hL]
  constructor
  · intro h
    rw [phase_period_iff] at h
    obtain ⟨-, a, ha, ha2, hcos⟩ := h
    have ha1 : a = 1 := by
      have : a ≤ 2 := by omega
      interval_cases a <;> first | rfl | (exfalso; revert ha; decide)
    subst ha1
    rw [show (2 * π * ((1 : ℕ) : ℝ) / ((4 : ℕ) : ℝ)) = π / 2 by push_cast; ring, cos_pi_div_two] at hcos
    simp only [frameCos, mul_eq_zero] at hcos
    rcases hcos with (h | h) | h
    · exact Or.inl (root_sq_neg_of_cos L n₀ h)
    · exact Or.inr (Or.inl (root_sq_neg_of_cos L n₁ h))
    · exact Or.inr (Or.inr (root_sq_neg_of_cos L n₂ h))
  · rintro (h | h | h)
    · exact period_four_of_zero _ _ _ (by simp [frameCos, cos_of_root_sq_neg L n₀ h])
    · exact period_four_of_zero _ _ _ (by simp [frameCos, cos_of_root_sq_neg L n₁ h])
    · exact period_four_of_zero _ _ _ (by simp [frameCos, cos_of_root_sq_neg L n₂ h])

/-- **Other periods lie on axis lines.** A mode whose first return is not at frame 3, 4 or 6 has two momenta at
    `0` or `π`. -/
theorem on_axis_of_period (L r : ℕ) (hL : 0 < L) (n₀ n₁ n₂ : ℕ)
    (h : HasPeriod (phase (latL L n₀) (latL L n₁) (latL L n₂)) r) (h3 : r ≠ 3) (h4 : r ≠ 4) (h6 : r ≠ 6) :
    (OnAxis L n₀ ∧ OnAxis L n₁) ∨ (OnAxis L n₀ ∧ OnAxis L n₂) ∨ (OnAxis L n₁ ∧ OnAxis L n₂) := by
  rcases kind_of_period L r hL n₀ n₁ n₂ h with hq | ht | he
  · exact absurd (period_unique h ((period_four_iff L hL n₀ n₁ n₂).mpr hq)) h4
  · exact ht
  · exfalso
    have hT := (tri_root_iff L n₀ n₁ n₂ hL).mpr (Or.inr (Or.inr he))
    have h36 : HasPeriod (phase (latL L n₀) (latL L n₁) (latL L n₂)) 3 ∨
        HasPeriod (phase (latL L n₀) (latL L n₁) (latL L n₂)) 6 := by
      simp only [OnAxis, Eighth, ← root_sq_eq_one_iff _ _ hL, ← root_pow_four_eq_neg_one_iff _ _ hL] at he
      rcases he with ⟨h, h', h''⟩ | ⟨h, h', h''⟩ | ⟨h, h', h''⟩
      · exact returns_half _ _ _ (cos_sq_of_root_sq L n₀ h) (cos_sq_of_root_pow_four L n₁ h')
          (cos_sq_of_root_pow_four L n₂ h'') _ _ _ rfl
      · exact returns_half _ _ _ (cos_sq_of_root_sq L n₁ h) (cos_sq_of_root_pow_four L n₀ h')
          (cos_sq_of_root_pow_four L n₂ h'') (latL L n₀) (latL L n₁) (latL L n₂) (by simp only [frameCos]; ring)
      · exact returns_half _ _ _ (cos_sq_of_root_sq L n₂ h) (cos_sq_of_root_pow_four L n₀ h')
          (cos_sq_of_root_pow_four L n₁ h'') (latL L n₀) (latL L n₁) (latL L n₂) (by simp only [frameCos]; ring)
    rcases h36 with h' | h'
    · exact h3 (period_unique h h')
    · exact h6 (period_unique h h')

/-- **The whole box.** Every mode of the `L`-grid returns exactly when `L` is 1, 2 or 4. -/
theorem box_periodic_iff (L : ℕ) (hL : 0 < L) :
    (∀ n : Fin L × Fin L × Fin L, ∃ r, HasPeriod (phase (latL L n.1) (latL L n.2.1) (latL L n.2.2)) r) ↔
      L = 1 ∨ L = 2 ∨ L = 4 := by
  simp only [returns_iff L hL]
  constructor
  · intro h
    by_cases h1 : L = 1
    · exact Or.inl h1
    have hL2 : 1 < L := by omega
    have h110 := h (⟨1, hL2⟩, ⟨1, hL2⟩, ⟨0, hL⟩)
    have h111 := h (⟨1, hL2⟩, ⟨1, hL2⟩, ⟨1, hL2⟩)
    simp only at h110 h111
    by_cases hle : L ≤ 8
    · interval_cases L <;> revert h110 h111 <;> decide
    · exfalso
      have n2 : ¬L ∣ 2 := fun hd => by have := Nat.le_of_dvd (by norm_num) hd; omega
      have n4 : ¬L ∣ 4 := fun hd => by have := Nat.le_of_dvd (by norm_num) hd; omega
      have n8 : ¬L ∣ 8 := fun hd => by have := Nat.le_of_dvd (by norm_num) hd; omega
      simp [ReturnKind, OnAxis, Quarter, Eighth, n2, n4, n8] at h110
  · rintro (rfl | rfl | rfl) <;> rintro ⟨n₀, n₁, n₂⟩ <;>
      simp only [ReturnKind, OnAxis, Quarter, Eighth] <;> omega

end Walk

/-! ## Each period, by its modes (paper 2, Theorem t:modes) -/

section Modes

open Real CIRISHolon.StraightLine CIRISHolon.Periods CIRISHolon.PeriodsAllL

/-- The frame returns at frame 1 exactly when its cosine is 1. -/
theorem period_one_iff (k0 k1 k2 : ℝ) : HasPeriod (phase k0 k1 k2) 1 ↔ frameCos k0 k1 k2 = 1 := by
  rw [phase_period_iff]
  constructor
  · rintro ⟨-, a, -, ha2, hcos⟩
    have ha : a = 0 := by omega
    subst ha
    simpa using hcos
  · intro h
    exact ⟨by norm_num, 0, by decide, by norm_num, by simp [h]⟩

/-- The frame returns at frame 2 exactly when its cosine is `-1`. -/
theorem period_two_iff (k0 k1 k2 : ℝ) : HasPeriod (phase k0 k1 k2) 2 ↔ frameCos k0 k1 k2 = -1 := by
  rw [phase_period_iff]
  constructor
  · rintro ⟨-, a, ha, ha2, hcos⟩
    have ha1 : a = 1 := by
      have : a ≤ 1 := by omega
      interval_cases a <;> first | rfl | (exfalso; revert ha; decide)
    subst ha1
    rw [hcos, show (2 * π * ((1 : ℕ) : ℝ) / ((2 : ℕ) : ℝ)) = π by push_cast; ring, cos_pi]
  · intro h
    exact ⟨by norm_num, 1, by norm_num, by norm_num, by
      rw [h, show (2 * π * ((1 : ℕ) : ℝ) / ((2 : ℕ) : ℝ)) = π by push_cast; ring, cos_pi]⟩

/-- The frame returns at frame 3 exactly when its cosine is `-1/2`. -/
theorem period_three_iff (k0 k1 k2 : ℝ) : HasPeriod (phase k0 k1 k2) 3 ↔ frameCos k0 k1 k2 = -(1 / 2) := by
  constructor
  · intro h
    rw [phase_period_iff] at h
    obtain ⟨-, a, ha, ha2, hcos⟩ := h
    have ha1 : a = 1 := by
      have : a ≤ 1 := by omega
      interval_cases a <;> first | rfl | (exfalso; revert ha; decide)
    subst ha1
    rw [hcos, show (2 * π * ((1 : ℕ) : ℝ) / ((3 : ℕ) : ℝ)) = π - π / 3 by push_cast; ring, cos_pi_sub,
      cos_pi_div_three]
  · exact period_three_of_neg_half k0 k1 k2

/-- The frame returns at frame 4 exactly when its cosine is 0. -/
theorem period_four_iff_zero (k0 k1 k2 : ℝ) : HasPeriod (phase k0 k1 k2) 4 ↔ frameCos k0 k1 k2 = 0 := by
  constructor
  · intro h
    rw [phase_period_iff] at h
    obtain ⟨-, a, ha, ha2, hcos⟩ := h
    have ha1 : a = 1 := by
      have : a ≤ 2 := by omega
      interval_cases a <;> first | rfl | (exfalso; revert ha; decide)
    subst ha1
    rw [hcos, show (2 * π * ((1 : ℕ) : ℝ) / ((4 : ℕ) : ℝ)) = π / 2 by push_cast; ring, cos_pi_div_two]
  · exact period_four_of_zero k0 k1 k2

/-- The frame returns at frame 6 exactly when its cosine is `1/2`. -/
theorem period_six_iff (k0 k1 k2 : ℝ) : HasPeriod (phase k0 k1 k2) 6 ↔ frameCos k0 k1 k2 = 1 / 2 := by
  constructor
  · intro h
    rw [phase_period_iff] at h
    obtain ⟨-, a, ha, ha2, hcos⟩ := h
    have ha1 : a = 1 := by
      have : a ≤ 3 := by omega
      interval_cases a <;> first | rfl | (exfalso; revert ha; decide)
    subst ha1
    rw [hcos, show (2 * π * ((1 : ℕ) : ℝ) / ((6 : ℕ) : ℝ)) = π / 3 by push_cast; ring, cos_pi_div_three]
  · exact period_six_of_half k0 k1 k2

/-- Frames 3 and 6 together: four times the square of the frame's cosine is 1. -/
theorem period_three_or_six_iff_sq (k0 k1 k2 : ℝ) :
    (HasPeriod (phase k0 k1 k2) 3 ∨ HasPeriod (phase k0 k1 k2) 6) ↔ 4 * frameCos k0 k1 k2 ^ 2 = 1 := by
  rw [period_three_iff, period_six_iff]
  constructor
  · rintro (h | h) <;> rw [h] <;> norm_num
  · intro h
    have h2 : (2 * frameCos k0 k1 k2) * (2 * frameCos k0 k1 k2) = 1 := by rw [← h]; ring
    rcases mul_self_eq_one_iff.mp h2 with h1 | h1
    · exact Or.inr (by linarith)
    · exact Or.inl (by linarith)

/-- The cosine is `±1`: `ρ² = 1`. -/
theorem root_sq_of_cos_sq (L n : ℕ) (h : cos (latL L n) ^ 2 = 1) : root L n ^ 2 = 1 := by
  have hs := root_add_inv L n
  have hc : ((cos (latL L n) : ℝ) : ℂ) ^ 2 = 1 := by exact_mod_cast h
  have hd : (root L n - rootInv L n) ^ 2 = 0 := by
    have h4 : (root L n + rootInv L n) ^ 2 = 4 := by rw [hs]; linear_combination 4 * hc
    linear_combination h4 - 4 * root_mul_inv L n
  have he : root L n = rootInv L n := sub_eq_zero.mp ((pow_eq_zero_iff (by norm_num)).mp hd)
  calc root L n ^ 2 = root L n * rootInv L n := by rw [← he]; ring
    _ = 1 := root_mul_inv L n

private theorem eq_one_of_mul_eq_one {x y z : ℝ} (hx0 : 0 ≤ x) (hz0 : 0 ≤ z)
    (hx : x ≤ 1) (hy : y ≤ 1) (hz : z ≤ 1) (h : x * y * z = 1) : x = 1 := by
  have hyz : y * z ≤ 1 := by nlinarith [mul_nonneg (sub_nonneg.mpr hy) hz0]
  have : 1 ≤ x := by nlinarith [mul_nonneg hx0 (sub_nonneg.mpr hyz)]
  linarith

/-- **Frames 1 and 2** (paper 2, Theorem t:modes (a)). A mode first returns at frame 1 or 2 exactly when every
    momentum is `0` or `π`; at frame 1 when the product of the cosines is 1 (`period_one_iff`). -/
theorem period_one_or_two_iff (L : ℕ) (hL : 0 < L) (n₀ n₁ n₂ : ℕ) :
    (HasPeriod (phase (latL L n₀) (latL L n₁) (latL L n₂)) 1 ∨
        HasPeriod (phase (latL L n₀) (latL L n₁) (latL L n₂)) 2) ↔
      OnAxis L n₀ ∧ OnAxis L n₁ ∧ OnAxis L n₂ := by
  simp only [OnAxis, ← root_sq_eq_one_iff _ _ hL, period_one_iff, period_two_iff]
  have hsplit : frameCos (latL L n₀) (latL L n₁) (latL L n₂) ^ 2 =
      cos (latL L n₀) ^ 2 * cos (latL L n₁) ^ 2 * cos (latL L n₂) ^ 2 := by simp only [frameCos]; ring
  constructor
  · intro h
    have hsq : frameCos (latL L n₀) (latL L n₁) (latL L n₂) ^ 2 = 1 := by
      rcases h with h | h <;> rw [h] <;> norm_num
    rw [hsplit] at hsq
    have b0 := cos_sq_le_one (latL L n₀)
    have b1 := cos_sq_le_one (latL L n₁)
    have b2 := cos_sq_le_one (latL L n₂)
    have p0 := sq_nonneg (cos (latL L n₀))
    have p1 := sq_nonneg (cos (latL L n₁))
    have p2 := sq_nonneg (cos (latL L n₂))
    exact ⟨root_sq_of_cos_sq L n₀ (eq_one_of_mul_eq_one p0 p2 b0 b1 b2 hsq),
      root_sq_of_cos_sq L n₁ (eq_one_of_mul_eq_one p1 p2 b1 b0 b2 (by rw [← hsq]; ring)),
      root_sq_of_cos_sq L n₂ (eq_one_of_mul_eq_one p2 p1 b2 b0 b1 (by rw [← hsq]; ring))⟩
  · rintro ⟨h0, h1, h2⟩
    have hsq : frameCos (latL L n₀) (latL L n₁) (latL L n₂) * frameCos (latL L n₀) (latL L n₁) (latL L n₂) = 1 := by
      rw [← sq, hsplit, cos_sq_of_root_sq L n₀ h0, cos_sq_of_root_sq L n₁ h1, cos_sq_of_root_sq L n₂ h2]
      norm_num
    exact mul_self_eq_one_iff.mp hsq

/-- The momentum is a third or a sixth of a turn: its cosine is `±1/2`. -/
def Third (L n : ℕ) : Prop := L ∣ 6 * n ∧ ¬L ∣ 2 * n

/-- Four times the square of a grid cosine is 1 exactly at a third or a sixth of a turn. -/
theorem four_cos_sq_iff (L n : ℕ) (hL : 0 < L) : 4 * cos (latL L n) ^ 2 = 1 ↔ Third L n := by
  have hs := root_add_inv L n
  have hm := root_mul_inv L n
  unfold Third
  rw [← root_sq_eq_one_iff L n hL, Nat.mul_comm 6 n, ← root_pow_eq_one_iff L n 6 hL]
  constructor
  · intro h
    have hc : 4 * ((cos (latL L n) : ℝ) : ℂ) ^ 2 = 1 := by exact_mod_cast h
    have h1 : (root L n + rootInv L n) ^ 2 = 1 := by rw [hs]; linear_combination hc
    have h2 : root L n ^ 4 + root L n ^ 2 + 1 = 0 := by
      linear_combination root L n ^ 2 * h1 - (2 * root L n ^ 2 + root L n * rootInv L n + 1) * hm
    refine ⟨by linear_combination (root L n ^ 2 - 1) * h2, fun h' => ?_⟩
    have : (3 : ℂ) = 0 := by linear_combination h2 - (root L n ^ 2 + 2) * h'
    norm_num at this
  · rintro ⟨h6, h2⟩
    have hf : (root L n ^ 2 - 1) * (root L n ^ 4 + root L n ^ 2 + 1) = 0 := by linear_combination h6
    have h4 : root L n ^ 4 + root L n ^ 2 + 1 = 0 := (mul_eq_zero.mp hf).resolve_left (sub_ne_zero.mpr h2)
    have h1 : (root L n + rootInv L n) ^ 2 = 1 := by
      linear_combination rootInv L n ^ 2 * h4 +
        (1 - root L n ^ 2 - root L n ^ 3 * rootInv L n - root L n * rootInv L n) * hm
    rw [hs] at h1
    have : 4 * ((cos (latL L n) : ℝ) : ℂ) ^ 2 = 1 := by linear_combination h1
    exact_mod_cast this

/-- **Frames 3 and 6** (paper 2, Theorem t:modes (d)). A mode first returns at frame 3 or 6 exactly when two momenta
    are `0` or `π` and the third has cosine `±1/2`, or one is `0` or `π` and the other two are odd multiples of `π/4`.
    It is frame 6 when the product of the cosines is `1/2` and frame 3 when it is `-1/2` (`period_six_iff`,
    `period_three_iff`). -/
theorem period_three_or_six_iff (L : ℕ) (hL : 0 < L) (n₀ n₁ n₂ : ℕ) :
    (HasPeriod (phase (latL L n₀) (latL L n₁) (latL L n₂)) 3 ∨
        HasPeriod (phase (latL L n₀) (latL L n₁) (latL L n₂)) 6) ↔
      ((OnAxis L n₀ ∧ OnAxis L n₁ ∧ Third L n₂) ∨ (OnAxis L n₀ ∧ OnAxis L n₂ ∧ Third L n₁) ∨
        (OnAxis L n₁ ∧ OnAxis L n₂ ∧ Third L n₀)) ∨
      ((OnAxis L n₀ ∧ Eighth L n₁ ∧ Eighth L n₂) ∨ (OnAxis L n₁ ∧ Eighth L n₀ ∧ Eighth L n₂) ∨
        (OnAxis L n₂ ∧ Eighth L n₀ ∧ Eighth L n₁)) := by
  have hsplit : frameCos (latL L n₀) (latL L n₁) (latL L n₂) ^ 2 =
      cos (latL L n₀) ^ 2 * cos (latL L n₁) ^ 2 * cos (latL L n₂) ^ 2 := by simp only [frameCos]; ring
  have ax : ∀ n, OnAxis L n → cos (latL L n) ^ 2 = 1 := fun n h =>
    cos_sq_of_root_sq L n ((root_sq_eq_one_iff L n hL).mpr h)
  constructor
  · intro h
    have hsq := (period_three_or_six_iff_sq _ _ _).mp h
    obtain ⟨r, hr, hr36⟩ : ∃ r, HasPeriod (phase (latL L n₀) (latL L n₁) (latL L n₂)) r ∧ (r = 3 ∨ r = 6) := by
      rcases h with h | h
      exacts [⟨3, h, Or.inl rfl⟩, ⟨6, h, Or.inr rfl⟩]
    rw [hsplit] at hsq
    rcases kind_of_period L r hL n₀ n₁ n₂ hr with hq | ht | he
    · exfalso
      have := period_unique hr ((period_four_iff L hL n₀ n₁ n₂).mpr hq)
      omega
    · left
      rcases ht with ⟨a, b⟩ | ⟨a, b⟩ | ⟨a, b⟩
      · refine Or.inl ⟨a, b, (four_cos_sq_iff L n₂ hL).mp ?_⟩
        rw [ax n₀ a, ax n₁ b] at hsq; linarith
      · refine Or.inr (Or.inl ⟨a, b, (four_cos_sq_iff L n₁ hL).mp ?_⟩)
        rw [ax n₀ a, ax n₂ b] at hsq; linarith
      · refine Or.inr (Or.inr ⟨a, b, (four_cos_sq_iff L n₀ hL).mp ?_⟩)
        rw [ax n₁ a, ax n₂ b] at hsq; linarith
    · exact Or.inr he
  · rintro ((⟨a, b, t⟩ | ⟨a, b, t⟩ | ⟨a, b, t⟩) | he)
    · apply (period_three_or_six_iff_sq _ _ _).mpr
      rw [hsplit, ax n₀ a, ax n₁ b]; linarith [(four_cos_sq_iff L n₂ hL).mpr t]
    · apply (period_three_or_six_iff_sq _ _ _).mpr
      rw [hsplit, ax n₀ a, ax n₂ b]; linarith [(four_cos_sq_iff L n₁ hL).mpr t]
    · apply (period_three_or_six_iff_sq _ _ _).mpr
      rw [hsplit, ax n₁ a, ax n₂ b]; linarith [(four_cos_sq_iff L n₀ hL).mpr t]
    · simp only [OnAxis, Eighth, ← root_sq_eq_one_iff _ _ hL, ← root_pow_four_eq_neg_one_iff _ _ hL] at he
      rcases he with ⟨h, h', h''⟩ | ⟨h, h', h''⟩ | ⟨h, h', h''⟩
      · exact returns_half _ _ _ (cos_sq_of_root_sq L n₀ h) (cos_sq_of_root_pow_four L n₁ h')
          (cos_sq_of_root_pow_four L n₂ h'') _ _ _ rfl
      · exact returns_half _ _ _ (cos_sq_of_root_sq L n₁ h) (cos_sq_of_root_pow_four L n₀ h')
          (cos_sq_of_root_pow_four L n₂ h'') (latL L n₀) (latL L n₁) (latL L n₂) (by simp only [frameCos]; ring)
      · exact returns_half _ _ _ (cos_sq_of_root_sq L n₂ h) (cos_sq_of_root_pow_four L n₀ h')
          (cos_sq_of_root_pow_four L n₁ h'') (latL L n₀) (latL L n₁) (latL L n₂) (by simp only [frameCos]; ring)

/-- **The period is an order.** If `w z = 1` and `w + z` is twice the frame's cosine, the frame's first return time
    is the order of `w` on the unit circle. -/
theorem period_eq_orderOf (k0 k1 k2 : ℝ) (w z : ℂ) (hwz : w * z = 1)
    (h : w + z = 2 * ((frameCos k0 k1 k2 : ℝ) : ℂ)) (r : ℕ) (hr : 0 < r) :
    HasPeriod (phase k0 k1 k2) r ↔ orderOf w = r := by
  have key : ∀ r' : ℕ, HasPeriod (phase k0 k1 k2) r' → orderOf w = r' := by
    intro r' hp
    rw [phase_period_iff] at hp
    obtain ⟨hr', a, ha, -, hcos⟩ := hp
    have hprim : IsPrimitiveRoot (root r' a) r' := by
      rw [root_eq_pow]; exact (root_one_primitive r' hr').pow_of_coprime a ha
    have hm := root_mul_inv r' a
    have hsum : w + z = root r' a + rootInv r' a := by rw [h, root_add_inv, hcos, latL]
    have hfac : (w - root r' a) * (w - rootInv r' a) = 0 := by
      linear_combination w * hsum - hwz + hm
    rcases mul_eq_zero.mp hfac with h1 | h1
    · rw [sub_eq_zero.mp h1]; exact hprim.eq_orderOf.symm
    · have hinv : rootInv r' a = (root r' a)⁻¹ := (inv_eq_of_mul_eq_one_right hm).symm
      rw [sub_eq_zero.mp h1, hinv]; exact hprim.inv.eq_orderOf.symm
  constructor
  · exact key r
  · intro ho
    have hw : IsPrimitiveRoot w r := by rw [← ho]; exact IsPrimitiveRoot.orderOf w
    obtain ⟨b, -, -, hbe⟩ := (Complex.isPrimitiveRoot_iff w r hr.ne').mp hw
    have hwb : w = root r b := hbe.symm
    have hzb : z = rootInv r b := by
      have hm := root_mul_inv r b
      rw [← hwb] at hm
      linear_combination rootInv r b * hwz - z * hm
    have hcos : frameCos k0 k1 k2 = cos (2 * π * ((b : ℤ) : ℝ) / r) := by
      have hs := root_add_inv r b
      rw [← hwb, ← hzb, h] at hs
      have h2 : ((frameCos k0 k1 k2 : ℝ) : ℂ) = ((cos (latL r b) : ℝ) : ℂ) := by
        linear_combination (1 / 2 : ℂ) * hs
      rw [Complex.ofReal_injective h2, latL]; simp
    obtain ⟨r', hr'⟩ := exists_period k0 k1 k2 r hr b hcos
    have h3 := key r' hr'
    rw [ho] at h3
    rw [h3]; exact hr'

/-- **On an axis line the period is an order.** With two momenta at `0` or `π`, of cosines `x` and `y`, the frame's
    first return time is the order of `x y e^{2 π i n / L}`, with `n` the third momentum. -/
theorem axis_period (L : ℕ) (x y : ℝ) (n : ℕ) (hx : x ^ 2 = 1) (hy : y ^ 2 = 1) (k0 k1 k2 : ℝ)
    (hf : frameCos k0 k1 k2 = x * y * cos (latL L n)) (r : ℕ) (hr : 0 < r) :
    HasPeriod (phase k0 k1 k2) r ↔ orderOf (((x * y : ℝ) : ℂ) * root L n) = r := by
  refine period_eq_orderOf k0 k1 k2 _ (((x * y : ℝ) : ℂ) * rootInv L n) ?_ ?_ r hr
  · have hxy : ((x * y : ℝ) : ℂ) ^ 2 = 1 := by
      have : (x * y) ^ 2 = 1 := by rw [mul_pow, hx, hy]; norm_num
      exact_mod_cast this
    linear_combination root L n * rootInv L n * hxy + root_mul_inv L n
  · rw [hf]
    simp only [Complex.ofReal_mul]
    linear_combination ((x : ℂ) * (y : ℂ)) * root_add_inv L n

/-- The momentum is `2 π a / 2^f` with `a` odd. -/
def OddOver (L f n : ℕ) : Prop := L ∣ 2 ^ f * n ∧ ¬L ∣ 2 ^ (f - 1) * n

/-- A sign times a grid root has order `2^f`, `f ≥ 2`, exactly when the root has. -/
theorem orderOf_two_pow_iff (L f n : ℕ) (hL : 0 < L) (hf : 2 ≤ f) (c : ℂ) (hc : c ^ 2 = 1) :
    orderOf (c * root L n) = 2 ^ f ↔ OddOver L f n := by
  obtain ⟨g, rfl⟩ : ∃ g, f = g + 1 := ⟨f - 1, by omega⟩
  have h2 : ∀ m : ℕ, 1 ≤ m → (c * root L n) ^ 2 ^ m = root L n ^ 2 ^ m := by
    intro m hm
    obtain ⟨j, rfl⟩ : ∃ j, m = j + 1 := ⟨m - 1, by omega⟩
    rw [mul_pow, pow_succ' 2 j, pow_mul c, hc, one_pow, one_mul]
  unfold OddOver
  rw [Nat.add_sub_cancel, Nat.mul_comm (2 ^ (g + 1)) n, Nat.mul_comm (2 ^ g) n,
    ← root_pow_eq_one_iff L n _ hL, ← root_pow_eq_one_iff L n _ hL, ← h2 (g + 1) (by omega), ← h2 g (by omega)]
  constructor
  · intro ho
    refine ⟨by rw [← ho]; exact pow_orderOf_eq_one _, fun hb => ?_⟩
    have hd := orderOf_dvd_of_pow_eq_one hb
    rw [ho] at hd
    have h1 : 2 ^ (g + 1) ≤ 2 ^ g := Nat.le_of_dvd (by positivity) hd
    have h3 : 2 ^ g < 2 ^ (g + 1) := Nat.pow_lt_pow_right (by norm_num) (by omega)
    omega
  · rintro ⟨h1, h3⟩
    have : Fact (Nat.Prime 2) := ⟨Nat.prime_two⟩
    exact orderOf_eq_prime_pow h3 h1

/-- **Frames `2^f`, `f ≥ 3`** (paper 2, Theorem t:modes (c)). A mode first returns at frame `2^f` exactly when two
    momenta are `0` or `π` and the third is `2 π a / 2^f` with `a` odd. -/
theorem period_two_pow_iff (L f : ℕ) (hL : 0 < L) (hf : 3 ≤ f) (n₀ n₁ n₂ : ℕ) :
    HasPeriod (phase (latL L n₀) (latL L n₁) (latL L n₂)) (2 ^ f) ↔
      (OnAxis L n₀ ∧ OnAxis L n₁ ∧ OddOver L f n₂) ∨ (OnAxis L n₀ ∧ OnAxis L n₂ ∧ OddOver L f n₁) ∨
        (OnAxis L n₁ ∧ OnAxis L n₂ ∧ OddOver L f n₀) := by
  have h8 : 8 ≤ 2 ^ f := by
    calc 8 = 2 ^ 3 := by norm_num
      _ ≤ 2 ^ f := Nat.pow_le_pow_right (by norm_num) hf
  have ax : ∀ n, OnAxis L n → cos (latL L n) ^ 2 = 1 := fun n h =>
    cos_sq_of_root_sq L n ((root_sq_eq_one_iff L n hL).mpr h)
  have sgn : ∀ x y : ℝ, x ^ 2 = 1 → y ^ 2 = 1 → ((x * y : ℝ) : ℂ) ^ 2 = 1 := fun x y hx hy => by
    have : (x * y) ^ 2 = 1 := by rw [mul_pow, hx, hy]; norm_num
    exact_mod_cast this
  have f01 : frameCos (latL L n₀) (latL L n₁) (latL L n₂) =
      cos (latL L n₀) * cos (latL L n₁) * cos (latL L n₂) := rfl
  have f02 : frameCos (latL L n₀) (latL L n₁) (latL L n₂) =
      cos (latL L n₀) * cos (latL L n₂) * cos (latL L n₁) := by simp only [frameCos]; ring
  have f12 : frameCos (latL L n₀) (latL L n₁) (latL L n₂) =
      cos (latL L n₁) * cos (latL L n₂) * cos (latL L n₀) := by simp only [frameCos]; ring
  constructor
  · intro h
    rcases on_axis_of_period L (2 ^ f) hL n₀ n₁ n₂ h (by omega) (by omega) (by omega) with
      ⟨a, b⟩ | ⟨a, b⟩ | ⟨a, b⟩
    · exact Or.inl ⟨a, b, (orderOf_two_pow_iff L f n₂ hL (by omega) _ (sgn _ _ (ax n₀ a) (ax n₁ b))).mp
        ((axis_period L _ _ n₂ (ax n₀ a) (ax n₁ b) _ _ _ f01 (2 ^ f) (by positivity)).mp h)⟩
    · exact Or.inr (Or.inl ⟨a, b, (orderOf_two_pow_iff L f n₁ hL (by omega) _ (sgn _ _ (ax n₀ a) (ax n₂ b))).mp
        ((axis_period L _ _ n₁ (ax n₀ a) (ax n₂ b) _ _ _ f02 (2 ^ f) (by positivity)).mp h)⟩)
    · exact Or.inr (Or.inr ⟨a, b, (orderOf_two_pow_iff L f n₀ hL (by omega) _ (sgn _ _ (ax n₁ a) (ax n₂ b))).mp
        ((axis_period L _ _ n₀ (ax n₁ a) (ax n₂ b) _ _ _ f12 (2 ^ f) (by positivity)).mp h)⟩)
  · rintro (⟨a, b, t⟩ | ⟨a, b, t⟩ | ⟨a, b, t⟩)
    · exact (axis_period L _ _ n₂ (ax n₀ a) (ax n₁ b) _ _ _ f01 (2 ^ f) (by positivity)).mpr
        ((orderOf_two_pow_iff L f n₂ hL (by omega) _ (sgn _ _ (ax n₀ a) (ax n₁ b))).mpr t)
    · exact (axis_period L _ _ n₁ (ax n₀ a) (ax n₂ b) _ _ _ f02 (2 ^ f) (by positivity)).mpr
        ((orderOf_two_pow_iff L f n₁ hL (by omega) _ (sgn _ _ (ax n₀ a) (ax n₂ b))).mpr t)
    · exact (axis_period L _ _ n₀ (ax n₁ a) (ax n₂ b) _ _ _ f12 (2 ^ f) (by positivity)).mpr
        ((orderOf_two_pow_iff L f n₀ hL (by omega) _ (sgn _ _ (ax n₁ a) (ax n₂ b))).mpr t)

/-- **Odd grids** (paper 2, Theorem t:periods (a)). On an odd grid a mode returns exactly when two of its momenta
    are zero. -/
theorem returns_odd_iff (L : ℕ) (hL : 0 < L) (hodd : Odd L) (n₀ n₁ n₂ : ℕ) :
    (∃ r, HasPeriod (phase (latL L n₀) (latL L n₁) (latL L n₂)) r) ↔
      (L ∣ n₀ ∧ L ∣ n₁) ∨ (L ∣ n₀ ∧ L ∣ n₂) ∨ (L ∣ n₁ ∧ L ∣ n₂) := by
  rw [returns_iff L hL]
  have hc : Nat.Coprime L 2 := Nat.coprime_two_right.mpr hodd
  have hc4 : Nat.Coprime L 4 := by have := hc.pow_right 2; simpa using this
  have ax : ∀ n, OnAxis L n ↔ L ∣ n := fun n =>
    ⟨fun h => hc.dvd_of_dvd_mul_left h, fun h => Dvd.dvd.mul_left h 2⟩
  have nq : ∀ n, ¬Quarter L n := fun n h => h.2 (Dvd.dvd.mul_left (hc4.dvd_of_dvd_mul_left h.1) 2)
  have ne : ∀ n, ¬Eighth L n := fun n h => by
    have hc8 : Nat.Coprime L 8 := by have := hc.pow_right 3; simpa using this
    exact h.2 (Dvd.dvd.mul_left (hc8.dvd_of_dvd_mul_left h.1) 4)
  simp only [ReturnKind, ax, nq, ne, false_or, and_false, or_false]

/-- **The whole box, its period.** On the grids 1, 2 and 4 the walk on the box has period `L`: `L` is a first
    return time, and every first return time divides `L`. -/
theorem box_period (L : ℕ) (hL : L = 1 ∨ L = 2 ∨ L = 4) : PeriodOn L L ∧ ∀ r, PeriodOn L r → r ∣ L := by
  have hpos : 0 < L := by rcases hL with rfl | rfl | rfl <;> norm_num
  refine ⟨divisor_occurs L L hpos (dvd_refl L), fun r hr => ?_⟩
  rcases exclusion L r hr with h | ⟨h8, -⟩
  · exact h
  · exfalso; rcases hL with rfl | rfl | rfl <;> omega

end Modes

/-! ## Speeds: axis lines and rest (paper 2, Proposition p:speeds (a) and Theorem t:rest) -/

section Speeds

open Real CIRISHolon.StraightLine CIRISHolon.Periods CIRISHolon.PeriodsAllL

/-- **Across an axis line the velocity has no component.** Where the momentum on an axis is `0` or `π`, the
    component of the velocity along that axis is zero. -/
theorem vel_transverse (x c : ℝ) (hx : cos x ^ 2 = 1) : vel x c = 0 := by
  have h0 : sin x ^ 2 = 0 := by have := sin_sq_add_cos_sq x; linarith
  have hs : sin x = 0 := (pow_eq_zero_iff (by norm_num)).mp h0
  simp [vel, hs]

/-- A component of the velocity vanishes exactly when its numerator does, where the phase has a slope. -/
theorem vel_eq_zero_iff (x c : ℝ) (h : (cos x * c) ^ 2 ≠ 1) (hle : (cos x * c) ^ 2 ≤ 1) :
    vel x c = 0 ↔ sin x = 0 ∨ c = 0 := by
  have hpos : 0 < 1 - (cos x * c) ^ 2 := by
    rcases lt_or_eq_of_le hle with h' | h'
    · linarith
    · exact absurd h' h
  have hs : sqrt (1 - (cos x * c) ^ 2) ≠ 0 := (sqrt_pos.mpr hpos).ne'
  unfold vel
  rw [div_eq_zero_iff, mul_eq_zero]
  constructor
  · rintro (h1 | h1)
    · exact h1
    · exact absurd h1 hs
  · exact Or.inl

/-- **Rest** (paper 2, Theorem t:rest). Where the frame's phase has a slope, the three components of the velocity
    vanish together exactly when two of the three cosines vanish. -/
theorem rest_iff (k0 k1 k2 : ℝ) (hs : frameCos k0 k1 k2 ^ 2 ≠ 1) :
    (vel k0 (cos k1 * cos k2) = 0 ∧ vel k1 (cos k0 * cos k2) = 0 ∧ vel k2 (cos k0 * cos k1) = 0) ↔
      (cos k0 = 0 ∧ cos k1 = 0) ∨ (cos k0 = 0 ∧ cos k2 = 0) ∨ (cos k1 = 0 ∧ cos k2 = 0) := by
  have hle : frameCos k0 k1 k2 ^ 2 ≤ 1 := by
    have h2 := abs_le.mp (frameCos_abs_le k0 k1 k2)
    nlinarith [mul_nonneg (sub_nonneg.mpr h2.2) (by linarith [h2.1] : (0 : ℝ) ≤ frameCos k0 k1 k2 + 1)]
  have e0 : (cos k0 * (cos k1 * cos k2)) ^ 2 = frameCos k0 k1 k2 ^ 2 := by simp only [frameCos]; ring
  have e1 : (cos k1 * (cos k0 * cos k2)) ^ 2 = frameCos k0 k1 k2 ^ 2 := by simp only [frameCos]; ring
  have e2 : (cos k2 * (cos k0 * cos k1)) ^ 2 = frameCos k0 k1 k2 ^ 2 := by simp only [frameCos]; ring
  rw [vel_eq_zero_iff k0 _ (by rw [e0]; exact hs) (by rw [e0]; exact hle),
    vel_eq_zero_iff k1 _ (by rw [e1]; exact hs) (by rw [e1]; exact hle),
    vel_eq_zero_iff k2 _ (by rw [e2]; exact hs) (by rw [e2]; exact hle)]
  simp only [mul_eq_zero]
  have sc : ∀ k : ℝ, sin k = 0 → cos k ^ 2 = 1 := fun k h => by
    have := sin_sq_add_cos_sq k; rw [h] at this; linarith
  have cs : ∀ k : ℝ, cos k = 0 → sin k ≠ 0 := fun k h h' => by
    have := sin_sq_add_cos_sq k; rw [h, h'] at this; norm_num at this
  constructor
  · rintro ⟨h0, h1, h2⟩
    by_cases c0 : cos k0 = 0
    · by_cases c1 : cos k1 = 0
      · exact Or.inl ⟨c0, c1⟩
      · by_cases c2 : cos k2 = 0
        · exact Or.inr (Or.inl ⟨c0, c2⟩)
        · exfalso
          rcases h0 with h | h | h
          · exact cs k0 c0 h
          · exact c1 h
          · exact c2 h
    · by_cases c1 : cos k1 = 0
      · by_cases c2 : cos k2 = 0
        · exact Or.inr (Or.inr ⟨c1, c2⟩)
        · exfalso
          rcases h1 with h | h | h
          · exact cs k1 c1 h
          · exact c0 h
          · exact c2 h
      · by_cases c2 : cos k2 = 0
        · exfalso
          rcases h2 with h | h | h
          · exact cs k2 c2 h
          · exact c0 h
          · exact c1 h
        · exfalso
          have s0 : sin k0 = 0 := by
            rcases h0 with h | h | h
            exacts [h, absurd h c1, absurd h c2]
          have s1 : sin k1 = 0 := by
            rcases h1 with h | h | h
            exacts [h, absurd h c0, absurd h c2]
          have s2 : sin k2 = 0 := by
            rcases h2 with h | h | h
            exacts [h, absurd h c0, absurd h c1]
          apply hs
          simp only [frameCos]
          rw [mul_pow, mul_pow, sc k0 s0, sc k1 s1, sc k2 s2]; norm_num
  · rintro (⟨a, b⟩ | ⟨a, b⟩ | ⟨a, b⟩)
    · exact ⟨Or.inr (Or.inl b), Or.inr (Or.inl a), Or.inr (Or.inl a)⟩
    · exact ⟨Or.inr (Or.inr b), Or.inr (Or.inl a), Or.inr (Or.inl a)⟩
    · exact ⟨Or.inr (Or.inl a), Or.inr (Or.inr b), Or.inr (Or.inr a)⟩

/-- A mode at rest returns at frame 4: its phase is a quarter turn. -/
theorem rest_period_four (k0 k1 k2 : ℝ)
    (h : (cos k0 = 0 ∧ cos k1 = 0) ∨ (cos k0 = 0 ∧ cos k2 = 0) ∨ (cos k1 = 0 ∧ cos k2 = 0)) :
    HasPeriod (phase k0 k1 k2) 4 := by
  apply period_four_of_zero
  rcases h with ⟨a, -⟩ | ⟨a, -⟩ | ⟨a, -⟩ <;> simp [frameCos, a]

end Speeds

end CIRISHolon.PeriodsEveryL
