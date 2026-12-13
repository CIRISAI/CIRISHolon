/-
MirrorFamilies: the mirror exchanges the two light classes (campaign 131, after MIRROR-1).

`SixCopies` counts the six sectors as three classes by two parities: sector `s` has class `s % 3` and parity
`s % 2`, and the read's class, the heavy one, is class 0, sectors 0 and 3. The mirror of MIRROR-1 sends copy `j`
to copy `-j`, and so sector `s` to sector `-s`.

What is proved:

* `sector_of_mirror`: the sector `s` part of a mirrored vector is the sector `-s` part of the vector.
* `mirror_keeps_parity`, `mirror_swaps_light_classes`: the mirror keeps a sector's parity, keeps class 0 and
  exchanges classes 1 and 2.
* `mirror_fixes_heavy_class_only`: the sectors the mirror fixes are the heavy class's 2, and no other.
* `odd_misses_heavy_class`: a mirror-odd vector has nothing on the heavy class.
* `odd_is_class_difference`: a mirror-odd vector holds the two light classes with opposite signs at each parity.
* `odd_determined_by_two`: the mirror-odd vectors are 2 dimensions, 1 for each parity.
* `even_is_class_sum`: a mirror-even vector holds the two light classes alike at each parity.

So the odd pair MIRROR-1 read is the difference of the two light families, once at each parity, and the even
vectors are their sum and the heavy class. One turn and one read give the difference and the sum different laws.
-/
import Mathlib

set_option linter.unusedSectionVars false

namespace CIRISHolon.MirrorFamilies

/-- The mirror keeps a sector's parity. -/
theorem mirror_keeps_parity (s : ℤ) : (-s) % 2 = s % 2 := by omega

/-- The mirror keeps class 0 and exchanges classes 1 and 2. -/
theorem mirror_swaps_light_classes (s : ℤ) :
    (s % 3 = 0 → (-s) % 3 = 0) ∧ (s % 3 = 1 → (-s) % 3 = 2) ∧ (s % 3 = 2 → (-s) % 3 = 1) := by
  refine ⟨?_, ?_, ?_⟩ <;> omega

/-- The sectors the mirror fixes are the heavy class's 2, and no other. -/
theorem mirror_fixes_heavy_class_only (s : ℤ) : (-s) % 6 = s % 6 ↔ s % 3 = 0 := by
  constructor <;> omega

variable {K : Type*} [Field K] [CharZero K]

/-- The sector `s` part of a mirrored vector is the sector `-s` part of the vector, for any weights `χ`. -/
theorem sector_of_mirror (χ : ZMod 6 → K) (f : ZMod 6 → K) (s : ZMod 6) :
    ∑ j, χ (s * j) * f (-j) = ∑ j, χ ((-s) * j) * f j := by
  refine Fintype.sum_equiv (Equiv.neg (ZMod 6)) _ _ (fun j => ?_)
  simp [Equiv.neg_apply]

/-- A mirror-odd vector has nothing on the heavy class, sectors 0 and 3. -/
theorem odd_misses_heavy_class (f : ZMod 6 → K) (h : ∀ s, f (-s) = -f s) : f 0 = 0 ∧ f 3 = 0 := by
  have h0 := h 0
  have h3 := h 3
  rw [neg_zero] at h0
  rw [show (-3 : ZMod 6) = 3 by decide] at h3
  constructor
  · linear_combination (1 / 2 : K) * h0
  · linear_combination (1 / 2 : K) * h3

/-- A mirror-odd vector holds the two light classes with opposite signs at each parity:
sectors 1 and 5 are classes 1 and 2 at odd parity, sectors 4 and 2 are classes 1 and 2 at even parity. -/
theorem odd_is_class_difference (f : ZMod 6 → K) (h : ∀ s, f (-s) = -f s) :
    f 5 = -f 1 ∧ f 2 = -f 4 := by
  have h1 := h 1
  have h4 := h 4
  rw [show (-1 : ZMod 6) = 5 by decide] at h1
  rw [show (-4 : ZMod 6) = 2 by decide] at h4
  exact ⟨h1, h4⟩

/-- The mirror-odd vectors are 2 dimensions: one is fixed by its values on sectors 1 and 4. -/
theorem odd_determined_by_two (f g : ZMod 6 → K) (hf : ∀ s, f (-s) = -f s) (hg : ∀ s, g (-s) = -g s)
    (h1 : f 1 = g 1) (h4 : f 4 = g 4) : f = g := by
  obtain ⟨f0, f3⟩ := odd_misses_heavy_class f hf
  obtain ⟨g0, g3⟩ := odd_misses_heavy_class g hg
  obtain ⟨f5, f2⟩ := odd_is_class_difference f hf
  obtain ⟨g5, g2⟩ := odd_is_class_difference g hg
  funext s
  fin_cases s
  · exact f0.trans g0.symm
  · exact h1
  · exact f2.trans (by rw [h4]; exact g2.symm)
  · exact f3.trans g3.symm
  · exact h4
  · exact f5.trans (by rw [h1]; exact g5.symm)

/-- A mirror-even vector holds the two light classes alike at each parity. -/
theorem even_is_class_sum (f : ZMod 6 → K) (h : ∀ s, f (-s) = f s) : f 5 = f 1 ∧ f 2 = f 4 := by
  have h1 := h 1
  have h4 := h 4
  rw [show (-1 : ZMod 6) = 5 by decide] at h1
  rw [show (-4 : ZMod 6) = 2 by decide] at h4
  exact ⟨h1, h4⟩

end CIRISHolon.MirrorFamilies
