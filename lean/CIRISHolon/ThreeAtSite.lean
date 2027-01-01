/-
# Three at one site: what each reading makes of the rest

ENCOUNTER-2 (`conformance/unify/A9B_ENCOUNTER2_STAKE.md`) computes the meeting at three walkers on a site under two
readings that agree at two: the pairs' (`exp(-i κ (A₁A₂ + A₁A₃ + A₂A₃))`) and the set's (`exp(-i κ A₁A₂A₃)`). This
file is on the three spins at one site, in the terms of `AxisSign.lean`, with the line `C` a parameter and
`C * C = 1` a hypothesis. It writes each reading's generator as what the rest do to one walker.

## PROVED

1. THE GENERATORS. `AxisSign.setAt` is the cosine and the sine on `setGen`, the product of the three lines
   (`setAt_eq`); each pair's meeting is the cosine and the sine on the product of its two lines (`pair12_eq`,
   `pair13_eq`, `pair23_eq`), and the pairs' generator `pairGen` is their sum.
2. THE REST AS ONE READER. Under the set's reading the generator is walker 1's line times one operator of the other
   two, `l2 * l3` (`setGen_rest`), and that operator squares to one (`rest_set_sq`): it takes two values. Under the
   pairs' reading the rest's operator is `l2 + l3` (`pairGen_rest`); its square is `2 + 2 l2 l3` (`rest_pairs_sq`),
   which is not one (`rest_pairs_sq_ne_one`), and its cube is four times itself (`rest_pairs_cube`): it takes three
   values.
3. WHAT ONE WALKER IS TO ANOTHER. Under the pairs' reading walker 2 enters walker 1's term by `l2` at two and at
   three (`pairGen` is the sum of the three pair terms). Under the set's reading it enters by `l2` at two and by
   `l2 * l3` at three, and those differ unless the line is the identity (`set_rest_changes`).
4. THE SET'S READING IS NOT RELATIONAL. The two generators are different matrices (`setGen_ne_pairGen`). So the
   rule that is each pair's term where two share a site and `setGen` where three do is no `Paid5.encounter` of any
   pair table: it is not `Paid5.Relational` (`set_not_relational`).
5. ON COLOUR'S LINE. `Encounter.colour` squares to one (`colour_mul_self`) and is not the identity
   (`colour_ne_one`), so 2, 3 and 4 hold on ENCOUNTER-1's own line (`colour_rest_pairs`, `colour_set_changes`,
   `colour_set_not_relational`).

## WHAT THIS DOES NOT GIVE

* Which reading is the walk's. 2 and 3 say what each reading keeps and what it gives up; no line here chooses.
* Anything about the beat: these are statements about three spins at one site.
* The rest's operator at four and more on a site.

## RELATIONAL

The thing is the three spins at one site, and the question is who reads whom. In the pairs' reading each walker
is read by each other walker, two readers for one walker at three. In the set's reading each walker is read by the
rest together, one reader of two values, and what one walker is to another then depends on who else is there.

## CREDIT

The two readings: ENCOUNTER-1's section 12 (`conformance/unify/A9B_ENCOUNTER1_STAKE.md`). The relational
hypothesis and the encounter: `Paid5.lean`. The term no pair test sees: `ContactDensity.triple_invisible`.
-/
import Mathlib
import CIRISHolon.AxisSign
import CIRISHolon.Paid5

namespace CIRISHolon.ThreeAtSite

open Matrix Complex
open scoped Kronecker
open CIRISHolon.Encounter CIRISHolon.AxisSign

abbrev M2 := Matrix (Fin 2) (Fin 2) ℂ

/-! ## 1. The lines on three spins, and the two generators -/

/-- The line on the first of three spins at one site. -/
def l1 (C : M2) : Matrix S3 S3 ℂ := C ⊗ₖ ((1 : M2) ⊗ₖ (1 : M2))

/-- The line on the second. -/
def l2 (C : M2) : Matrix S3 S3 ℂ := (1 : M2) ⊗ₖ (C ⊗ₖ (1 : M2))

/-- The line on the third. -/
def l3 (C : M2) : Matrix S3 S3 ℂ := (1 : M2) ⊗ₖ ((1 : M2) ⊗ₖ C)

/-- The set's generator: the product of the three lines. -/
def setGen (C : M2) : Matrix S3 S3 ℂ := l1 C * l2 C * l3 C

/-- The pairs' generator: the sum over the three pairs of the product of the pair's two lines. -/
def pairGen (C : M2) : Matrix S3 S3 ℂ := l1 C * l2 C + l1 C * l3 C + l2 C * l3 C

theorem l1_mul_l2 (C : M2) : l1 C * l2 C = C ⊗ₖ (C ⊗ₖ (1 : M2)) := by
  simp only [l1, l2, ← Matrix.mul_kronecker_mul, Matrix.mul_one, Matrix.one_mul]

theorem l1_mul_l3 (C : M2) : l1 C * l3 C = C ⊗ₖ ((1 : M2) ⊗ₖ C) := by
  simp only [l1, l3, ← Matrix.mul_kronecker_mul, Matrix.mul_one, Matrix.one_mul]

theorem l2_mul_l3 (C : M2) : l2 C * l3 C = (1 : M2) ⊗ₖ (C ⊗ₖ C) := by
  simp only [l2, l3, ← Matrix.mul_kronecker_mul, Matrix.mul_one, Matrix.one_mul]

theorem l3_mul_l2 (C : M2) : l3 C * l2 C = (1 : M2) ⊗ₖ (C ⊗ₖ C) := by
  simp only [l2, l3, ← Matrix.mul_kronecker_mul, Matrix.mul_one, Matrix.one_mul]

theorem l2_comm_l3 (C : M2) : l2 C * l3 C = l3 C * l2 C := by rw [l2_mul_l3, l3_mul_l2]

theorem l2_sq (C : M2) (hC : C * C = 1) : l2 C * l2 C = 1 := by
  simp only [l2, ← Matrix.mul_kronecker_mul, hC, Matrix.mul_one, Matrix.one_kronecker_one]

theorem l3_sq (C : M2) (hC : C * C = 1) : l3 C * l3 C = 1 := by
  simp only [l3, ← Matrix.mul_kronecker_mul, hC, Matrix.mul_one, Matrix.one_kronecker_one]

theorem setGen_eq (C : M2) : setGen C = C ⊗ₖ (C ⊗ₖ C) := by
  simp only [setGen, l1, l2, l3, ← Matrix.mul_kronecker_mul, Matrix.mul_one, Matrix.one_mul]

/-- **The set's reading where three share a site is the cosine and the sine on `setGen`.** -/
theorem setAt_eq (C : M2) (κ : ℝ) :
    setAt C κ = (Real.cos κ : ℂ) • (1 : Matrix S3 S3 ℂ) - (I * (Real.sin κ : ℂ)) • setGen C := by
  ext s t
  simp only [setAt, setGen_eq, Matrix.sub_apply, Matrix.smul_apply, Matrix.one_apply, Matrix.kroneckerMap_apply,
    smul_eq_mul]
  split_ifs <;> ring

/-- **Each pair's meeting among three is the cosine and the sine on the product of its two lines.** -/
theorem pair12_eq (C : M2) (κ : ℝ) :
    pair12 C κ = (Real.cos κ : ℂ) • (1 : Matrix S3 S3 ℂ) - (I * (Real.sin κ : ℂ)) • (l1 C * l2 C) := by
  ext s t
  simp only [pair12, l1_mul_l2, Matrix.sub_apply, Matrix.smul_apply, Matrix.one_apply, Matrix.kroneckerMap_apply,
    smul_eq_mul]
  split_ifs <;> ring

theorem pair13_eq (C : M2) (κ : ℝ) :
    pair13 C κ = (Real.cos κ : ℂ) • (1 : Matrix S3 S3 ℂ) - (I * (Real.sin κ : ℂ)) • (l1 C * l3 C) := by
  ext s t
  simp only [pair13, l1_mul_l3, Matrix.sub_apply, Matrix.smul_apply, Matrix.one_apply, Matrix.kroneckerMap_apply,
    smul_eq_mul]
  split_ifs <;> ring

theorem pair23_eq (C : M2) (κ : ℝ) :
    pair23 C κ = (Real.cos κ : ℂ) • (1 : Matrix S3 S3 ℂ) - (I * (Real.sin κ : ℂ)) • (l2 C * l3 C) := by
  ext s t
  simp only [pair23, l2_mul_l3, Matrix.sub_apply, Matrix.smul_apply, Matrix.one_apply, Matrix.kroneckerMap_apply,
    smul_eq_mul]
  split_ifs <;> ring

/-! ## 2. The rest as one reader -/

/-- **Under the set's reading the rest read walker 1 as one operator.** -/
theorem setGen_rest (C : M2) : setGen C = l1 C * (l2 C * l3 C) := Matrix.mul_assoc _ _ _

/-- **That operator squares to one**: it takes two values. -/
theorem rest_set_sq (C : M2) (hC : C * C = 1) : (l2 C * l3 C) * (l2 C * l3 C) = 1 := by
  rw [l2_mul_l3]
  simp only [← Matrix.mul_kronecker_mul, hC, Matrix.mul_one, Matrix.one_kronecker_one]

/-- **Under the pairs' reading the rest's operator is the sum of their two lines.** -/
theorem pairGen_rest (C : M2) : pairGen C = l1 C * (l2 C + l3 C) + l2 C * l3 C := by
  simp only [pairGen, Matrix.mul_add]

/-- Its square is two and twice the product of the two lines. -/
theorem rest_pairs_sq (C : M2) (hC : C * C = 1) :
    (l2 C + l3 C) * (l2 C + l3 C) = (2 : ℂ) • (1 : Matrix S3 S3 ℂ) + (2 : ℂ) • (l2 C * l3 C) := by
  rw [Matrix.add_mul, Matrix.mul_add, Matrix.mul_add, l2_sq C hC, l3_sq C hC, ← l2_comm_l3]
  module

/-- **So it does not square to one**: the rest are not one reader of two values. -/
theorem rest_pairs_sq_ne_one (C : M2) (hC : C * C = 1) : (l2 C + l3 C) * (l2 C + l3 C) ≠ 1 := by
  intro h
  rw [rest_pairs_sq C hC] at h
  have hL : l2 C * l3 C = (-(1 / 2 : ℂ)) • (1 : Matrix S3 S3 ℂ) := by
    linear_combination (norm := module) (1 / 2 : ℂ) • h
  have h1 := rest_set_sq C hC
  rw [hL] at h1
  have h0 := congrFun (congrFun h1 (0, 0, 0)) (0, 0, 0)
  simp only [Matrix.smul_mul, Matrix.mul_smul, Matrix.one_mul, Matrix.smul_apply, Matrix.one_apply_eq,
    smul_eq_mul] at h0
  norm_num at h0

/-- Its cube is four times itself: it takes the values `2`, `0` and `-2`. -/
theorem rest_pairs_cube (C : M2) (hC : C * C = 1) :
    (l2 C + l3 C) * ((l2 C + l3 C) * (l2 C + l3 C)) = (4 : ℂ) • (l2 C + l3 C) := by
  have h23 : l2 C * (l2 C * l3 C) = l3 C := by rw [← Matrix.mul_assoc, l2_sq C hC, Matrix.one_mul]
  have h32 : l3 C * (l2 C * l3 C) = l2 C := by
    rw [l2_comm_l3, ← Matrix.mul_assoc, l3_sq C hC, Matrix.one_mul]
  rw [rest_pairs_sq C hC, Matrix.mul_add, Matrix.mul_smul, Matrix.mul_smul, Matrix.mul_one, Matrix.add_mul, h23, h32]
  module

/-! ## 3. What one walker is to another -/

/-- **Under the set's reading, what walker 2 is to walker 1 changes when a third arrives**, unless the line is the
    identity: at two it is `l2`, at three `l2 * l3`. -/
theorem set_rest_changes (C : M2) (hC : C * C = 1) (hne : C ≠ 1) : l2 C * l3 C ≠ l2 C := by
  intro h
  have h3 : l3 C = 1 := by
    calc l3 C = l2 C * (l2 C * l3 C) := by rw [← Matrix.mul_assoc, l2_sq C hC, Matrix.one_mul]
      _ = l2 C * l2 C := by rw [h]
      _ = 1 := l2_sq C hC
  apply hne
  ext a b
  have h0 := congrFun (congrFun h3 (0, 0, a)) (0, 0, b)
  simpa [l3, Matrix.kroneckerMap_apply, Matrix.one_apply] using h0

/-! ## 4. The set's reading is not relational -/

/-- **The two generators are different matrices.** -/
theorem setGen_ne_pairGen (C : M2) (hC : C * C = 1) : setGen C ≠ pairGen C := by
  intro h
  have hb : C 0 1 = 0 := by
    have h0 := congrFun (congrFun h (0, 0, 0)) (1, 1, 1)
    simp [setGen_eq, pairGen, l1_mul_l2, l1_mul_l3, l2_mul_l3, Matrix.kroneckerMap_apply] at h0
    exact h0
  have ha : C 0 0 * C 0 0 = 1 := by
    have h0 := congrFun (congrFun hC 0) 0
    simpa [Matrix.mul_apply, Fin.sum_univ_two, hb] using h0
  have h0 := congrFun (congrFun h (0, 0, 0)) (0, 0, 0)
  simp only [setGen_eq, pairGen, l1_mul_l2, l1_mul_l3, l2_mul_l3, Matrix.kroneckerMap_apply, Matrix.one_apply_eq,
    Matrix.add_apply, mul_one, one_mul] at h0
  have h3 : C 0 0 = 3 := by linear_combination h0 - (C 0 0 - 3) * ha
  rw [h3] at ha
  norm_num at ha

section Rel

variable {Λ : Type*} [DecidableEq Λ]

/-- The set's reading as a generator at every placement of three walkers: each pair's term where exactly two share a
    site, `setGen` where all three do, nothing where all are apart. -/
def setRule (C : M2) (pos : Fin 3 → Λ) : Matrix S3 S3 ℂ :=
  if pos 0 = pos 1 then (if pos 1 = pos 2 then setGen C else l1 C * l2 C)
  else if pos 0 = pos 2 then l1 C * l3 C
  else if pos 1 = pos 2 then l2 C * l3 C
  else 0

/-- **THE SET'S READING IS NOT RELATIONAL**: on any two different cells, no pair table's `Paid5.encounter` is the
    set's rule at every placement. -/
theorem set_not_relational (C : M2) (hC : C * C = 1) (a b : Λ) (hab : a ≠ b) :
    ¬ Paid5.Relational (setRule (Λ := Λ) C) := by
  rintro ⟨g, hg⟩
  have hba : b ≠ a := Ne.symm hab
  have h12 := hg ![a, a, b]
  have h13 := hg ![a, b, a]
  have h23 := hg ![b, a, a]
  have h123 := hg ![a, a, a]
  simp [setRule, Paid5.encounter, Fin.sum_univ_three, hab, hba] at h12 h13 h23 h123
  apply setGen_ne_pairGen C hC
  rw [h123, pairGen, h12, h13, h23]
  abel

end Rel

/-! ## 5. On colour's line -/

/-- **Colour's line squares to one.** -/
theorem colour_mul_self : colour * colour = 1 := by
  have hinv : (((Real.sqrt 3)⁻¹ : ℝ) : ℂ) * (((Real.sqrt 3)⁻¹ : ℝ) : ℂ) = 1 / 3 := by
    rw [← Complex.ofReal_mul, ← mul_inv, Real.mul_self_sqrt (by norm_num)]
    norm_num
  unfold colour
  rw [Matrix.smul_mul, Matrix.mul_smul, smul_smul, hinv]
  ext i j
  fin_cases i <;> fin_cases j <;>
    simp [pauli] <;> ring_nf <;> simp <;> norm_num

/-- **And it is not the identity.** -/
theorem colour_ne_one : colour ≠ 1 := by
  intro h
  have h0 := congrFun (congrFun h 0) 1
  exact ReaderBit.colour_01_ne (by simpa [Matrix.one_apply] using h0)

/-- On colour's line the rest, under the pairs' reading, are not one reader of two values. -/
theorem colour_rest_pairs : (l2 colour + l3 colour) * (l2 colour + l3 colour) ≠ 1 :=
  rest_pairs_sq_ne_one colour colour_mul_self

/-- On colour's line, under the set's reading, what walker 2 is to walker 1 changes when a third arrives. -/
theorem colour_set_changes : l2 colour * l3 colour ≠ l2 colour :=
  set_rest_changes colour colour_mul_self colour_ne_one

/-- On colour's line the set's reading is not relational. -/
theorem colour_set_not_relational {Λ : Type*} [DecidableEq Λ] (a b : Λ) (hab : a ≠ b) :
    ¬ Paid5.Relational (setRule (Λ := Λ) colour) :=
  set_not_relational colour colour_mul_self a b hab

/- PLANTED FALSE (must fail): the rest under the pairs' reading claimed one reader of two values, by `rest_pairs_sq`
   itself.
theorem rest_pairs_planted (C : M2) (hC : C * C = 1) : (l2 C + l3 C) * (l2 C + l3 C) = 1 := by
  rw [rest_pairs_sq C hC]
-/

/- PLANTED FALSE (must fail): under the set's reading what walker 2 is to walker 1 claimed to change on every line,
   the hypothesis that the line is not the identity dropped.
theorem set_rest_changes_planted (C : M2) (hC : C * C = 1) : l2 C * l3 C ≠ l2 C := by
  intro h
  exact set_rest_changes C hC (by assumption) h
-/

/- PLANTED FALSE (must fail): the set's generator claimed the pairs', by their definitions.
theorem setGen_planted (C : M2) (hC : C * C = 1) : setGen C = pairGen C := by
  simp only [setGen, pairGen]
-/

end CIRISHolon.ThreeAtSite
