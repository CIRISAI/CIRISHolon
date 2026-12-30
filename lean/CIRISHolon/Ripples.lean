/-
CIRISHolon.Ripples: the two bounds under the early universe's ripples
(campaign RIPPLES-1, `conformance/omega/RIPPLES1_STAKE.md`).

The ripple power of a state is how much its density jitters from place to
place. Two facts set its size. A mixture of states jitters by each state's own
jitter plus the spread between the states. And a state of fermions jitters by
at most a fixed amount at every scale, because a mode holds at most one fermion.

PROVED:

  * `mixture_split`      The law of total variance for a finite mixture. With
                         weights `p a ≥ 0` summing to one, component means
                         `m a` and second moments `s a`, the mixture's variance
                         is exactly the weighted sum of each component's own
                         variance plus the spread of the means.
  * `spread_eq`          The spread of the means is the weighted sum of squared
                         distances of each mean from the mixture's mean.
  * `spread_nonneg`      The spread of the means is never negative (the
                         weighted Cauchy-Schwarz inequality, Mathlib's
                         `Finset.sum_sq_le_sum_mul_sum_of_sq_eq_mul`).
  * `mixture_ge_within`  So a mixture jitters at least as much as the weighted
                         jitter of its parts.
  * `pauli_cap`          With every occupation in `[0, 1]` and every weight
                         nonnegative, the sum of `c a (1 - d a) w a` is at most
                         the sum of the weights. The proof uses only `c ≤ 1`
                         and `0 ≤ d ≤ 1`, so the theorem is stated with those.
  * `pauli_cap_every_k`  For a family over momenta `k` whose weights total at
                         most `W` at every `k`, the connected power
                         `P k = Σ c a (1 - d k a) w k a` is at most `W` at every
                         `k`: one bound, the same at every scale. White noise
                         at most.
  * `delta_sq_cap`       The dimensionless spectrum
                         `Δ² k = k³ P k / (2 π²)` is at most `k³ W / (2 π²)`
                         for `k ≥ 0`: it falls as `k³` toward large scales.

The physics. A state of the first frame that is one quasi-free (Gaussian) state
of fermions has, in the band basis, a connected density power at momentum `k`
that is a sum over modes of `c(q) (1 - c(q + k))` times nonnegative overlap
weights. Pauli exclusion puts every `c` in `[0, 1]`, so `pauli_cap_every_k`
caps it at a constant at every `k`. A mixture of such states adds the spread
between them (`mixture_split`), and only the first part is capped by Pauli
exclusion.

NOT IN THIS FILE.
  * The band-basis form of the quasi-free two-point function is the standard
    Wick (quasi-free) identity. It is used here and not proved here.
  * The cap at the CMB pivot is arithmetic on this bound, far below the
    measured `2.1e-9`; the figures are in `conformance/omega/RIPPLES1_STAKE.md`
    and `RIPPLES1_AMEND1.md`.
  * Whether the walk's first frame holds the classical spread between blocks
    (the ladder) is owed to campaign 122.
-/
import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
import Mathlib.Tactic

namespace CIRISHolon.Ripples

open Finset

/-! ### The mixture splits into jitter within and spread between -/

/-- **The law of total variance for a finite mixture.** The mixture's variance
is each component's own variance, weighted, plus the spread of the means. -/
theorem mixture_split {ι : Type*} (S : Finset ι) (p m s : ι → ℝ) :
    (∑ a ∈ S, p a * s a) - (∑ a ∈ S, p a * m a) ^ 2
      = (∑ a ∈ S, p a * (s a - m a ^ 2))
        + ((∑ a ∈ S, p a * m a ^ 2) - (∑ a ∈ S, p a * m a) ^ 2) := by
  have h : ∑ a ∈ S, p a * (s a - m a ^ 2)
      = (∑ a ∈ S, p a * s a) - ∑ a ∈ S, p a * m a ^ 2 := by
    rw [← sum_sub_distrib]
    exact sum_congr rfl fun a _ => by ring
  rw [h]
  ring

/-- **The spread of the means is the weighted squared distance from the
mixture's mean**, for weights summing to one. -/
theorem spread_eq {ι : Type*} (S : Finset ι) (p m : ι → ℝ)
    (hsum : ∑ a ∈ S, p a = 1) :
    (∑ a ∈ S, p a * m a ^ 2) - (∑ a ∈ S, p a * m a) ^ 2
      = ∑ a ∈ S, p a * (m a - ∑ b ∈ S, p b * m b) ^ 2 := by
  set M := ∑ b ∈ S, p b * m b with hM
  have h : ∑ a ∈ S, p a * (m a - M) ^ 2
      = (∑ a ∈ S, p a * m a ^ 2) - 2 * M * (∑ a ∈ S, p a * m a)
        + M ^ 2 * (∑ a ∈ S, p a) := by
    have e : ∀ a ∈ S, p a * (m a - M) ^ 2
        = (p a * m a ^ 2 - 2 * M * (p a * m a)) + M ^ 2 * p a :=
      fun a _ => by ring
    rw [sum_congr rfl e, sum_add_distrib, sum_sub_distrib, ← mul_sum, ← mul_sum]
  rw [h, hsum, ← hM]
  ring

/-- **The spread of the means is never negative.** Weighted Cauchy-Schwarz:
`(Σ p m)² ≤ (Σ p) (Σ p m²) = Σ p m²`. -/
theorem spread_nonneg {ι : Type*} (S : Finset ι) (p m : ι → ℝ)
    (hp : ∀ a ∈ S, 0 ≤ p a) (hsum : ∑ a ∈ S, p a = 1) :
    0 ≤ (∑ a ∈ S, p a * m a ^ 2) - (∑ a ∈ S, p a * m a) ^ 2 := by
  have hcs : (∑ a ∈ S, p a * m a) ^ 2 ≤ (∑ a ∈ S, p a) * ∑ a ∈ S, p a * m a ^ 2 :=
    sum_sq_le_sum_mul_sum_of_sq_le_mul S hp
      (fun a ha => mul_nonneg (hp a ha) (sq_nonneg _))
      (fun a _ => le_of_eq (by ring))
  rw [hsum, one_mul] at hcs
  linarith

/-- **A mixture jitters at least as much as its parts, weighted.** -/
theorem mixture_ge_within {ι : Type*} (S : Finset ι) (p m s : ι → ℝ)
    (hp : ∀ a ∈ S, 0 ≤ p a) (hsum : ∑ a ∈ S, p a = 1) :
    ∑ a ∈ S, p a * (s a - m a ^ 2)
      ≤ (∑ a ∈ S, p a * s a) - (∑ a ∈ S, p a * m a) ^ 2 := by
  rw [mixture_split S p m s]
  linarith [spread_nonneg S p m hp hsum]

/-! ### Pauli exclusion caps the connected power -/

/-- **The Pauli cap.** With occupations in `[0, 1]` and nonnegative weights,
`Σ c (1 - d) w ≤ Σ w`. -/
theorem pauli_cap {ι : Type*} (S : Finset ι) (w c d : ι → ℝ)
    (hw : ∀ a ∈ S, 0 ≤ w a)
    (hc1 : ∀ a ∈ S, c a ≤ 1)
    (hd0 : ∀ a ∈ S, 0 ≤ d a) (hd1 : ∀ a ∈ S, d a ≤ 1) :
    ∑ a ∈ S, c a * (1 - d a) * w a ≤ ∑ a ∈ S, w a := by
  refine sum_le_sum fun a ha => ?_
  have h1 : c a * (1 - d a) ≤ 1 := by
    have : 0 ≤ 1 - d a := by linarith [hd1 a ha]
    nlinarith [hc1 a ha, hd0 a ha]
  have := mul_le_mul_of_nonneg_right h1 (hw a ha)
  linarith

/-- The connected power at momentum `k`: `P k = Σ_a c a (1 - d k a) w k a`. -/
def power {κ ι : Type*} (S : Finset ι) (c : ι → ℝ) (d w : κ → ι → ℝ) (k : κ) : ℝ :=
  ∑ a ∈ S, c a * (1 - d k a) * w k a

/-- **One cap at every momentum.** If the weights total at most `W` at every
`k`, the connected power is at most `W` at every `k`: white noise at most. -/
theorem pauli_cap_every_k {κ ι : Type*} (S : Finset ι) (c : ι → ℝ) (d w : κ → ι → ℝ)
    (W : ℝ)
    (hw : ∀ k, ∀ a ∈ S, 0 ≤ w k a) (hW : ∀ k, ∑ a ∈ S, w k a ≤ W)
    (hc1 : ∀ a ∈ S, c a ≤ 1)
    (hd0 : ∀ k, ∀ a ∈ S, 0 ≤ d k a) (hd1 : ∀ k, ∀ a ∈ S, d k a ≤ 1) :
    ∀ k, power S c d w k ≤ W := fun k =>
  (pauli_cap S (w k) c (d k) (hw k) hc1 (hd0 k) (hd1 k)).trans (hW k)

/-- **The dimensionless spectrum falls as `k³` toward large scales.**
`Δ² k = k³ P k / (2 π²) ≤ k³ W / (2 π²)` for `k ≥ 0`. -/
theorem delta_sq_cap {ι : Type*} (S : Finset ι) (c : ι → ℝ) (d w : ℝ → ι → ℝ)
    (W : ℝ)
    (hw : ∀ k, ∀ a ∈ S, 0 ≤ w k a) (hW : ∀ k, ∑ a ∈ S, w k a ≤ W)
    (hc1 : ∀ a ∈ S, c a ≤ 1)
    (hd0 : ∀ k, ∀ a ∈ S, 0 ≤ d k a) (hd1 : ∀ k, ∀ a ∈ S, d k a ≤ 1)
    (k : ℝ) (hk : 0 ≤ k) :
    k ^ 3 * power S c d w k / (2 * Real.pi ^ 2) ≤ k ^ 3 * W / (2 * Real.pi ^ 2) := by
  have hP := pauli_cap_every_k S c d w W hw hW hc1 hd0 hd1 k
  have hden : 0 < 2 * Real.pi ^ 2 := by positivity
  apply div_le_div_of_nonneg_right _ hden.le
  exact mul_le_mul_of_nonneg_left hP (pow_nonneg hk 3)

end CIRISHolon.Ripples
