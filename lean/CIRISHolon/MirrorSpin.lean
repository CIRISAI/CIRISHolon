/-
MirrorSpin: the read reaches a mirror-odd pair through the spin (campaign 131, MIRROR-1).

`MirrorKeeps` proves that a mirror which fixes the read's class leaves every mirror-odd vector unworn. On the
walk each copy carries a spin, the mirror turns the spin, and the read's plane holds both spin states. This file
puts the spin in. A vector is a spin vector on each copy `j` in `ZMod n`; the read's functional is a spin
functional `psi` summed over the copies.

What is proved:

* `spinRead_single`: the read takes `psi u` from a vector with spin `u` on one copy.
* `odd_reach`: the read takes `psi (u - v)` from the odd vector with spin `u` on copy `j` and `v` on copy `-j`.
  The reach is the difference of the two spin vectors, read by the plane.
* `odd_unreached_of_same_spin`, `odd_unreached_iff`: the odd vector is unread exactly when the plane reads the two
  spin vectors alike. With no spin that is always, which is `MirrorKeeps`.
* `spinRead_mirror`, `mirror_fixes_read_iff`: with the mirror `j -> -j` turning the spin by `sigma`, the mirror
  takes the read of `psi` to the read of `psi . sigma`; it fixes the read's class exactly when `psi . sigma = psi`.
* `reach_of_copy`, `second_is_four_times_first`: when the two spin vectors of copy `c` stand `c` times one
  difference apart, the reach is `c` times the first copy's, and its square, which is the weight the read wears,
  is `c ^ 2` times: the second pair is worn at 4 times the first.
* `first_read_of_odd`: the first read takes `(1 - keep) psi (u - v)` of the class vector from the odd vector.

MIRROR-1 read this on the kernel on the box of 21: the odd pair is reached directly at 108 of 108 modes, at second
order in the turn (`1.998`, `1.997`), and the second pair's rate is `4.003`, `4.011`, `4.034` times the first's.
-/
import Mathlib

set_option linter.unusedSectionVars false

namespace CIRISHolon.MirrorSpin

variable {K S : Type*} [Field K] [AddCommGroup S] [Module K S] {n : ℕ} [NeZero n]

/-- The read's functional: the spin functional `psi`, summed over the copies. -/
def spinRead (ψ : S →ₗ[K] K) : (ZMod n → S) →ₗ[K] K where
  toFun f := ∑ j, ψ (f j)
  map_add' f g := by simp [Finset.sum_add_distrib]
  map_smul' c f := by simp [Finset.mul_sum]

/-- The mirror `j -> -j`, turning the spin by `sigma`. -/
def spinMirror (σ : S →ₗ[K] S) : (ZMod n → S) →ₗ[K] (ZMod n → S) where
  toFun f := fun j => σ (f (-j))
  map_add' f g := by funext j; simp
  map_smul' c f := by funext j; simp

/-- The read takes `psi u` from a vector with spin `u` on one copy. -/
theorem spinRead_single (ψ : S →ₗ[K] K) (a : ZMod n) (u : S) :
    spinRead ψ (Pi.single a u) = ψ u := by
  show ∑ j, ψ ((Pi.single a u : ZMod n → S) j) = ψ u
  rw [Finset.sum_eq_single a]
  · simp
  · intro b _ hb
    simp [Pi.single_eq_of_ne hb]
  · intro h
    exact absurd (Finset.mem_univ a) h

/-- The read reaches the odd vector of copies `j` and `-j` by the difference of their spin vectors. -/
theorem odd_reach (ψ : S →ₗ[K] K) (j : ZMod n) (u v : S) :
    spinRead ψ (Pi.single j u - Pi.single (-j) v) = ψ (u - v) := by
  rw [map_sub, spinRead_single, spinRead_single, map_sub]

/-- With the same spin on both copies the odd vector is unread. -/
theorem odd_unreached_of_same_spin (ψ : S →ₗ[K] K) (j : ZMod n) (u : S) :
    spinRead ψ (Pi.single j u - Pi.single (-j) u) = 0 := by
  rw [odd_reach, sub_self, map_zero]

/-- The odd vector is unread exactly when the plane reads its two spin vectors alike. -/
theorem odd_unreached_iff (ψ : S →ₗ[K] K) (j : ZMod n) (u v : S) :
    spinRead ψ (Pi.single j u - Pi.single (-j) v) = 0 ↔ ψ u = ψ v := by
  rw [odd_reach, map_sub, sub_eq_zero]

/-- The mirror takes the read of `psi` to the read of `psi . sigma`. -/
theorem spinRead_mirror (ψ : S →ₗ[K] K) (σ : S →ₗ[K] S) :
    (spinRead ψ : (ZMod n → S) →ₗ[K] K) ∘ₗ spinMirror σ = spinRead (ψ ∘ₗ σ) := by
  refine LinearMap.ext (fun f => ?_)
  show ∑ j, ψ (σ (f (-j))) = ∑ j, ψ (σ (f j))
  exact Fintype.sum_equiv (Equiv.neg (ZMod n)) _ _ (fun j => rfl)

/-- The mirror fixes the read's class when the plane reads the turned spin as it reads the spin. -/
theorem mirror_fixes_read_of (ψ : S →ₗ[K] K) (σ : S →ₗ[K] S) (h : ψ ∘ₗ σ = ψ) :
    (spinRead ψ : (ZMod n → S) →ₗ[K] K) ∘ₗ spinMirror σ = spinRead ψ := by
  rw [spinRead_mirror, h]

/-- And only then: if the mirror fixes the read's class, the plane reads the turned spin as the spin. -/
theorem mirror_fixes_read_iff (ψ : S →ₗ[K] K) (σ : S →ₗ[K] S) :
    (spinRead ψ : (ZMod n → S) →ₗ[K] K) ∘ₗ spinMirror σ = spinRead ψ ↔ ψ ∘ₗ σ = ψ := by
  constructor
  · intro h
    refine LinearMap.ext (fun u => ?_)
    have h1 := LinearMap.congr_fun h (Pi.single (0 : ZMod n) u)
    rw [spinRead_mirror, spinRead_single, spinRead_single] at h1
    exact h1
  · exact mirror_fixes_read_of ψ σ

/-- When the spin vectors of copy `c` stand `c` times one difference apart, the reach is `c` times the first's. -/
theorem reach_of_copy (ψ : S →ₗ[K] K) (j : ZMod n) (u v δ : S) (c : K) (h : u - v = c • δ) :
    spinRead ψ (Pi.single j u - Pi.single (-j) v) = c * ψ δ := by
  rw [odd_reach, h, map_smul, smul_eq_mul]

/-- The weight the read wears goes as the square of the reach: copy `c` is worn at `c ^ 2` times the first. -/
theorem worn_of_copy (ψ : S →ₗ[K] K) (j : ZMod n) (u v δ : S) (c : K) (h : u - v = c • δ) :
    spinRead ψ (Pi.single j u - Pi.single (-j) v) ^ 2 = c ^ 2 * ψ δ ^ 2 := by
  rw [reach_of_copy ψ j u v δ c h, mul_pow]

/-- The second pair is worn at 4 times the first. -/
theorem second_is_four_times_first (ψ : S →ₗ[K] K) (j₁ j₂ : ZMod n) (u₁ v₁ u₂ v₂ δ : S)
    (h₁ : u₁ - v₁ = δ) (h₂ : u₂ - v₂ = (2 : K) • δ) :
    spinRead ψ (Pi.single j₂ u₂ - Pi.single (-j₂) v₂) ^ 2
      = 4 * spinRead ψ (Pi.single j₁ u₁ - Pi.single (-j₁) v₁) ^ 2 := by
  rw [worn_of_copy ψ j₂ u₂ v₂ δ 2 h₂, odd_reach, h₁]
  norm_num

/-- The read, as in `MirrorKeeps`: it reads `x` against the class and wears that part. -/
def read (keep : K) (φ : (ZMod n → S) →ₗ[K] K) (r x : ZMod n → S) : ZMod n → S :=
  x - ((1 - keep) * φ x) • r

/-- The first read takes `(1 - keep) psi (u - v)` of the class vector from the odd vector. -/
theorem first_read_of_odd (keep : K) (ψ : S →ₗ[K] K) (r : ZMod n → S) (j : ZMod n) (u v : S) :
    read keep (spinRead ψ) r (Pi.single j u - Pi.single (-j) v)
      = (Pi.single j u - Pi.single (-j) v) - ((1 - keep) * ψ (u - v)) • r := by
  unfold read
  rw [odd_reach]

end CIRISHolon.MirrorSpin
