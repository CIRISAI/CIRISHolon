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

STATED (`Census32`): paper 2's Corollary c:32, the numbers of modes of the 32-lattice at each
period: `4, 4, 48, 5768, 48, 48, 96, 192` at `1, 2, 3, 4, 6, 8, 16, 32` and none at any other.
The referee run `holon-closure/examples/periods32_census.rs` establishes it in exact arithmetic
on `Z[z]`, `z` a primitive 32nd root of unity, through `phase_period_iff`
(`conformance/omega/PERIODS32_CENSUS_RUN.txt`); the kernel check of `Census32` is the owed
theorem `periods_32`.
-/
import CIRISHolon.StraightLine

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

end CIRISHolon.Periods
