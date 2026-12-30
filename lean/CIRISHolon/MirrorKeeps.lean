/-
MirrorKeeps: a mirror keeps a family light (campaign 131).

The setting is one block of the keystone's walk: a space of copies, a beat `U` on it, and a read that wears one
class vector. The read is `x - (1 - keep) (phi x) r`: it reads `x` against the class by the functional `phi` and
wears that part. A mirror is a linear map `R`. It fixes the read's class when `phi (R x) = phi x`.

What is proved, for every such block:

* `walk_keeps_odd`: a beat that commutes with the mirror takes a mirror-odd vector to a mirror-odd vector.
* `read_blind_to_odd`: the read's functional is zero on every mirror-odd vector.
* `beats_keep_odd`, `beats_keep_odd'`: over any number of beats, in either order of turn and read, a mirror-odd
  vector moves by the walk alone. The read never wears it, at any order in anything the beat holds.
* `even_part_misses_odd`, `odd_part_misses_even`, `reach_splits`: write a split as a part that commutes with the
  mirror and a part that anticommutes. The even part reaches the read only from mirror-even vectors and the odd
  part only from mirror-odd ones.
* On the copies `j` in `ZMod n` with the mirror `j -> -j` and the read of class zero (the sum over the copies):
  a split with `d (-j) = d j` commutes with the mirror, a split with `d (-j) = - d j` anticommutes, and the read's
  class is fixed (`even_split_commutes`, `odd_split_anticommutes`, `classRead_mirror`,
  `even_split_blind_to_odd`, `odd_split_blind_to_even`).

So a breaking of rank one that keeps the mirror gives a mass to the mirror-even light copies and none to the
mirror-odd ones; the mirror-odd copies take their mass from the part that breaks the mirror. BREAK-RANK-ONE-3's
turn split the copies in a straight line, `d (-j) = - d j` about the middle, and gave one light scale.
-/
import Mathlib

set_option linter.unusedSectionVars false

namespace CIRISHolon.MirrorKeeps

variable {K V : Type*} [Field K] [CharZero K] [AddCommGroup V] [Module K V]

/-- A beat that commutes with the mirror keeps a mirror-odd vector mirror-odd. -/
theorem walk_keeps_odd (R U : V →ₗ[K] V) (hc : U ∘ₗ R = R ∘ₗ U) {v : V} (hv : R v = -v) :
    R (U v) = -(U v) := by
  have h := LinearMap.congr_fun hc v
  simp only [LinearMap.comp_apply] at h
  rw [← h, hv, map_neg]

/-- A beat that commutes with the mirror keeps a mirror-even vector mirror-even. -/
theorem walk_keeps_even (R U : V →ₗ[K] V) (hc : U ∘ₗ R = R ∘ₗ U) {w : V} (hw : R w = w) :
    R (U w) = U w := by
  have h := LinearMap.congr_fun hc w
  simp only [LinearMap.comp_apply] at h
  rw [← h, hw]

/-- The read's functional is zero on every mirror-odd vector, when the mirror fixes the read's class. -/
theorem read_blind_to_odd (R : V →ₗ[K] V) (φ : V →ₗ[K] K) (hφ : φ ∘ₗ R = φ) {v : V} (hv : R v = -v) :
    φ v = 0 := by
  have h := LinearMap.congr_fun hφ v
  simp only [LinearMap.comp_apply] at h
  rw [hv, map_neg] at h
  have h2 : (2 : K) * φ v = 0 := by linear_combination -h
  rcases mul_eq_zero.mp h2 with h3 | h3
  · exact absurd h3 two_ne_zero
  · exact h3

/-- The read: the part of `x` on the class `r`, read by `φ`, is worn to `keep` of itself. -/
def read (keep : K) (φ : V →ₗ[K] K) (r : V) (x : V) : V := x - ((1 - keep) * φ x) • r

/-- The read leaves a mirror-odd vector as it is. -/
theorem read_leaves_odd (R : V →ₗ[K] V) (φ : V →ₗ[K] K) (hφ : φ ∘ₗ R = φ) (keep : K) (r : V) {v : V}
    (hv : R v = -v) : read keep φ r v = v := by
  unfold read
  rw [read_blind_to_odd R φ hφ hv]
  simp

/-- Turn and then read, any number of beats: a mirror-odd vector moves by the walk alone, and stays odd. -/
theorem beats_keep_odd (R U : V →ₗ[K] V) (hc : U ∘ₗ R = R ∘ₗ U) (φ : V →ₗ[K] K) (hφ : φ ∘ₗ R = φ)
    (keep : K) (r : V) {v : V} (hv : R v = -v) (n : ℕ) :
    (fun x => read keep φ r (U x))^[n] v = (U ^ n) v ∧ R ((U ^ n) v) = -((U ^ n) v) := by
  induction n with
  | zero => exact ⟨by simp, by simpa using hv⟩
  | succ n ih =>
    obtain ⟨h1, h2⟩ := ih
    have h3 : R (U ((U ^ n) v)) = -(U ((U ^ n) v)) := walk_keeps_odd R U hc h2
    refine ⟨?_, ?_⟩
    · rw [Function.iterate_succ_apply', h1, pow_succ', Module.End.mul_apply]
      exact read_leaves_odd R φ hφ keep r h3
    · rw [pow_succ', Module.End.mul_apply]
      exact h3

/-- Read and then turn, any number of beats: the same. -/
theorem beats_keep_odd' (R U : V →ₗ[K] V) (hc : U ∘ₗ R = R ∘ₗ U) (φ : V →ₗ[K] K) (hφ : φ ∘ₗ R = φ)
    (keep : K) (r : V) {v : V} (hv : R v = -v) (n : ℕ) :
    (fun x => U (read keep φ r x))^[n] v = (U ^ n) v ∧ R ((U ^ n) v) = -((U ^ n) v) := by
  induction n with
  | zero => exact ⟨by simp, by simpa using hv⟩
  | succ n ih =>
    obtain ⟨h1, h2⟩ := ih
    refine ⟨?_, ?_⟩
    · rw [Function.iterate_succ_apply', h1, pow_succ', Module.End.mul_apply,
        read_leaves_odd R φ hφ keep r h2]
    · rw [pow_succ', Module.End.mul_apply]
      exact walk_keeps_odd R U hc h2

/-- The read's functional stays zero on a mirror-odd vector after any number of beats. -/
theorem read_never_reaches_odd (R U : V →ₗ[K] V) (hc : U ∘ₗ R = R ∘ₗ U) (φ : V →ₗ[K] K)
    (hφ : φ ∘ₗ R = φ) (keep : K) (r : V) {v : V} (hv : R v = -v) (n : ℕ) :
    φ ((fun x => read keep φ r (U x))^[n] v) = 0 := by
  obtain ⟨h1, h2⟩ := beats_keep_odd R U hc φ hφ keep r hv n
  rw [h1]
  exact read_blind_to_odd R φ hφ h2

/-- A part of the split that commutes with the mirror does not reach the read from a mirror-odd vector. -/
theorem even_part_misses_odd (R H : V →ₗ[K] V) (hH : H ∘ₗ R = R ∘ₗ H) (φ : V →ₗ[K] K) (hφ : φ ∘ₗ R = φ)
    {v : V} (hv : R v = -v) : φ (H v) = 0 :=
  read_blind_to_odd R φ hφ (walk_keeps_odd R H hH hv)

/-- A part of the split that anticommutes with the mirror does not reach the read from a mirror-even vector. -/
theorem odd_part_misses_even (R H : V →ₗ[K] V) (hH : H ∘ₗ R = -(R ∘ₗ H)) (φ : V →ₗ[K] K)
    (hφ : φ ∘ₗ R = φ) {w : V} (hw : R w = w) : φ (H w) = 0 := by
  have h := LinearMap.congr_fun hH w
  simp only [LinearMap.comp_apply, LinearMap.neg_apply] at h
  rw [hw] at h
  exact read_blind_to_odd R φ hφ (neg_eq_iff_eq_neg.mp h.symm)

/-- The reach of a split, at first order: from a mirror-odd vector only its odd part reaches the read, and from a
mirror-even vector only its even part. -/
theorem reach_splits (R He Ho : V →ₗ[K] V) (he : He ∘ₗ R = R ∘ₗ He) (ho : Ho ∘ₗ R = -(R ∘ₗ Ho))
    (φ : V →ₗ[K] K) (hφ : φ ∘ₗ R = φ) :
    (∀ v : V, R v = -v → φ ((He + Ho) v) = φ (Ho v)) ∧
    (∀ w : V, R w = w → φ ((He + Ho) w) = φ (He w)) := by
  refine ⟨fun v hv => ?_, fun w hw => ?_⟩
  · rw [LinearMap.add_apply, map_add, even_part_misses_odd R He he φ hφ hv, zero_add]
  · rw [LinearMap.add_apply, map_add, odd_part_misses_even R Ho ho φ hφ hw, add_zero]

/-! The copies of one block: `j` in `ZMod n`, the mirror `j -> -j`, the read of class zero. -/

section Copies

variable {n : ℕ} [NeZero n]

/-- The mirror on the copies: copy `j` to copy `-j`. -/
def mirror : (ZMod n → K) →ₗ[K] (ZMod n → K) where
  toFun f := fun j => f (-j)
  map_add' _ _ := rfl
  map_smul' _ _ := rfl

/-- A split of the copies: copy `j` takes the level `d j`. -/
def split (d : ZMod n → K) : (ZMod n → K) →ₗ[K] (ZMod n → K) where
  toFun f := fun j => d j * f j
  map_add' f g := by funext j; simp [mul_add]
  map_smul' c f := by funext j; simp [mul_left_comm]

/-- The read of class zero: the sum over the copies. -/
def classRead : (ZMod n → K) →ₗ[K] K where
  toFun f := ∑ j, f j
  map_add' f g := by simp [Finset.sum_add_distrib]
  map_smul' c f := by simp [Finset.mul_sum]

/-- The mirror fixes the read's class. -/
theorem classRead_mirror : (classRead : (ZMod n → K) →ₗ[K] K) ∘ₗ mirror = classRead := by
  refine LinearMap.ext fun f => ?_
  show ∑ j, f (-j) = ∑ j, f j
  exact Equiv.sum_comp (Equiv.neg (ZMod n)) f

/-- A split with the same level on `j` and `-j` commutes with the mirror. -/
theorem even_split_commutes (d : ZMod n → K) (hd : ∀ j, d (-j) = d j) :
    (split d) ∘ₗ mirror = mirror ∘ₗ (split d) := by
  refine LinearMap.ext fun f => funext fun j => ?_
  show d j * f (-j) = d (-j) * f (-j)
  rw [hd j]

/-- A split with opposite levels on `j` and `-j`, a straight line through the read's copy, anticommutes with the
mirror. -/
theorem odd_split_anticommutes (d : ZMod n → K) (hd : ∀ j, d (-j) = -d j) :
    (split d) ∘ₗ mirror = -(mirror ∘ₗ (split d)) := by
  refine LinearMap.ext fun f => funext fun j => ?_
  show d j * f (-j) = -(d (-j) * f (-j))
  rw [hd j]
  ring

/-- Under a split that keeps the mirror, a mirror-odd vector of copies does not reach the read. -/
theorem even_split_blind_to_odd (d : ZMod n → K) (hd : ∀ j, d (-j) = d j) (f : ZMod n → K)
    (hf : ∀ j, f (-j) = -f j) : ∑ j, d j * f j = 0 := by
  have hv : (mirror : (ZMod n → K) →ₗ[K] (ZMod n → K)) f = -f := funext fun j => hf j
  exact even_part_misses_odd mirror (split d) (even_split_commutes d hd) classRead classRead_mirror hv

/-- Under a straight-line split, a mirror-even vector of copies does not reach the read. -/
theorem odd_split_blind_to_even (d : ZMod n → K) (hd : ∀ j, d (-j) = -d j) (f : ZMod n → K)
    (hf : ∀ j, f (-j) = f j) : ∑ j, d j * f j = 0 := by
  have hw : (mirror : (ZMod n → K) →ₗ[K] (ZMod n → K)) f = f := funext fun j => hf j
  exact odd_part_misses_even mirror (split d) (odd_split_anticommutes d hd) classRead classRead_mirror hw

end Copies

end CIRISHolon.MirrorKeeps
