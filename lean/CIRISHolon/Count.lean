/-
CIRISHolon.Count — a motion held in counts, beside the same motion as heat.

The walk moves its nuclei as classical bodies: a motion holds `kT`, whatever
its frequency. The tier below holds a motion of frequency `ν` in counts of
`hν`, and never less than half of one. With `h` for `hν/2kT` the counted motion
has, over the classical one,

    free energy  ln(sinh h / h)      in kT,
    energy       h · coth h          in kT, the classical one 1,
    heat         (h / sinh h)²       in k, the classical one 1.

This file proves which way each of them goes, for every frequency and every
temperature, so that no spectrum the kernel hears moves them the other way:

* `free_pos`, `free_le` — the count's free energy lies over 0 and never past
  `h²/6`, its first order in the count, which holds for any force.
* `free_slope` — the energy is the free energy's own slope.
* `energy_ge_half`, `energy_ge_one` — a counted motion holds at least half a
  count, and at least the classical heat.
* `heat_pos`, `heat_lt_one` — its heat lies strictly between 0 and the
  classical one. A classical ice takes too much heat, whatever its law.
* `spectrum_free`, `spectrum_heat` — the same for any weights over any
  frequencies: the shares of a walk's own spectrum.

No `sorry`, no new axiom, no `native_decide`.
-/
import Mathlib.Analysis.SpecialFunctions.Log.Deriv
import Mathlib.Analysis.SpecialFunctions.Trigonometric.Deriv
import Mathlib.Analysis.SpecialFunctions.Trigonometric.DerivHyp
import Mathlib.Analysis.SpecialFunctions.Trigonometric.Series
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring
import Mathlib.Tactic.FieldSimp

namespace CIRISHolon.Count

open Real Finset

/-- The count's free energy over the classical one, in `kT`. -/
noncomputable def free (h : ℝ) : ℝ := log (sinh h / h)

/-- The counted energy, in `kT`: the classical one is 1. -/
noncomputable def energy (h : ℝ) : ℝ := h * (cosh h / sinh h)

/-- The counted heat, in `k`: the classical one is 1. -/
noncomputable def heat (h : ℝ) : ℝ := (h / sinh h) ^ 2

/-! ### Two bounds on `sinh`, term by term -/

private theorem six_pow_le (n : ℕ) : 6 ^ n * n.factorial ≤ (2 * n + 1).factorial := by
  induction n with
  | zero => simp
  | succ n ih =>
    have e : 2 * (n + 1) + 1 = (2 * n + 1) + 1 + 1 := by ring
    rw [e, Nat.factorial_succ, Nat.factorial_succ, pow_succ, Nat.factorial_succ]
    calc 6 ^ n * 6 * ((n + 1) * n.factorial)
        = (6 * (n + 1)) * (6 ^ n * n.factorial) := by ring
      _ ≤ (6 * (n + 1)) * (2 * n + 1).factorial := Nat.mul_le_mul_left _ ih
      _ ≤ ((2 * n + 1 + 1 + 1) * (2 * n + 1 + 1)) * (2 * n + 1).factorial := by
          apply Nat.mul_le_mul_right
          nlinarith
      _ = (2 * n + 1 + 1 + 1) * ((2 * n + 1 + 1) * (2 * n + 1).factorial) := by ring

theorem sinh_le_mul_exp {h : ℝ} (hh : 0 < h) : sinh h ≤ h * exp (h ^ 2 / 6) := by
  have hs := Real.hasSum_sinh h
  have he : HasSum (fun n : ℕ => h * ((h ^ 2 / 6) ^ n / n.factorial)) (h * exp (h ^ 2 / 6)) := by
    have := NormedSpace.expSeries_div_hasSum_exp (h ^ 2 / 6)
    rw [← Real.exp_eq_exp_ℝ] at this
    exact this.mul_left h
  refine hasSum_le (fun n => ?_) hs he
  have hf : (6 : ℝ) ^ n * n.factorial ≤ (2 * n + 1).factorial := by exact_mod_cast six_pow_le n
  have h6 : (0 : ℝ) < 6 ^ n * n.factorial := by positivity
  calc h ^ (2 * n + 1) / ((2 * n + 1).factorial : ℝ)
      ≤ h ^ (2 * n + 1) / (6 ^ n * n.factorial) := by gcongr
    _ = h * ((h ^ 2 / 6) ^ n / n.factorial) := by
        rw [div_pow, ← pow_mul, pow_succ]
        field_simp

theorem sinh_le_mul_cosh {h : ℝ} (hh : 0 < h) : sinh h ≤ h * cosh h := by
  refine hasSum_le (fun n => ?_) (Real.hasSum_sinh h) ((Real.hasSum_cosh h).mul_left h)
  have hf : ((2 * n).factorial : ℝ) ≤ (2 * n + 1).factorial := by
    exact_mod_cast Nat.factorial_le (Nat.le_succ _)
  calc h ^ (2 * n + 1) / ((2 * n + 1).factorial : ℝ)
      ≤ h ^ (2 * n + 1) / ((2 * n).factorial : ℝ) := by gcongr
    _ = h * (h ^ (2 * n) / ((2 * n).factorial : ℝ)) := by rw [pow_succ]; ring

/-! ### The free energy -/

theorem free_pos {h : ℝ} (hh : 0 < h) : 0 < free h := by
  apply log_pos
  rw [lt_div_iff₀ hh, one_mul]
  exact self_lt_sinh_iff.2 hh

/-- **The count's free energy never passes its first order.** -/
theorem free_le {h : ℝ} (hh : 0 < h) : free h ≤ h ^ 2 / 6 := by
  have hs : 0 < sinh h := sinh_pos_iff.2 hh
  unfold free
  rw [log_le_iff_le_exp (div_pos hs hh), div_le_iff₀ hh, mul_comm]
  exact sinh_le_mul_exp hh

/-- **The energy is the free energy's slope**: `h · d/dh ln(sinh h/h)` is the
    counted energy less the classical one. -/
theorem free_slope {h : ℝ} (hh : 0 < h) : HasDerivAt free ((energy h - 1) / h) h := by
  have hs : 0 < sinh h := sinh_pos_iff.2 hh
  have hd := ((Real.hasDerivAt_sinh h).fun_div (hasDerivAt_id h) hh.ne').log (div_pos hs hh).ne'
  convert hd using 1
  · rfl
  unfold energy
  simp only [id]
  field_simp

/-! ### The energy and the heat -/

/-- **A counted motion holds at least half a count.** -/
theorem energy_ge_half {h : ℝ} (hh : 0 < h) : h ≤ energy h := by
  have hs : 0 < sinh h := sinh_pos_iff.2 hh
  have h1 : 1 ≤ cosh h / sinh h := (one_le_div hs).2 (sinh_lt_cosh h).le
  unfold energy
  nlinarith

/-- **A counted motion holds at least the classical heat.** -/
theorem energy_ge_one {h : ℝ} (hh : 0 < h) : 1 ≤ energy h := by
  have hs : 0 < sinh h := sinh_pos_iff.2 hh
  unfold energy
  rw [← mul_div_assoc, le_div_iff₀ hs, one_mul]
  exact sinh_le_mul_cosh hh

theorem heat_pos {h : ℝ} (hh : 0 < h) : 0 < heat h := by
  have hs : 0 < sinh h := sinh_pos_iff.2 hh
  unfold heat
  positivity

/-- **A counted motion takes less heat than a classical one**, at every
    frequency and every temperature. -/
theorem heat_lt_one {h : ℝ} (hh : 0 < h) : heat h < 1 := by
  have hs : 0 < sinh h := sinh_pos_iff.2 hh
  have h1 : h / sinh h < 1 := (div_lt_one hs).2 (self_lt_sinh_iff.2 hh)
  have h0 : 0 < h / sinh h := div_pos hh hs
  unfold heat
  nlinarith

/-! ### A walk's own spectrum -/

/-- Over any shares `S` of any motions `h`, the count's free energy lies between
    0 and the shares' first order. -/
theorem spectrum_free {ι : Type*} (s : Finset ι) (S h : ι → ℝ) (hS : ∀ i ∈ s, 0 ≤ S i)
    (hh : ∀ i ∈ s, 0 < h i) :
    0 ≤ ∑ i ∈ s, S i * free (h i) ∧
      ∑ i ∈ s, S i * free (h i) ≤ ∑ i ∈ s, S i * (h i ^ 2 / 6) :=
  ⟨sum_nonneg fun i hi => mul_nonneg (hS i hi) (free_pos (hh i hi)).le,
    sum_le_sum fun i hi => mul_le_mul_of_nonneg_left (free_le (hh i hi)) (hS i hi)⟩

/-- **A classical walk takes too much heat, whatever its law**: over shares that
    sum to 1 the counted heat is under the classical one. -/
theorem spectrum_heat {ι : Type*} (s : Finset ι) (S h : ι → ℝ) (hS : ∀ i ∈ s, 0 ≤ S i)
    (hh : ∀ i ∈ s, 0 < h i) (h1 : ∑ i ∈ s, S i = 1) :
    ∑ i ∈ s, S i * heat (h i) < 1 := by
  obtain ⟨i, hi, hpos⟩ : ∃ i ∈ s, 0 < S i := by
    by_contra hne
    push_neg at hne
    have : ∑ i ∈ s, S i ≤ 0 := sum_nonpos hne
    linarith
  calc ∑ i ∈ s, S i * heat (h i) < ∑ i ∈ s, S i := by
        refine sum_lt_sum (fun j hj => ?_) ⟨i, hi, ?_⟩
        · nlinarith [hS j hj, heat_lt_one (hh j hj)]
        · nlinarith [heat_lt_one (hh i hi)]
    _ = 1 := h1

end CIRISHolon.Count
