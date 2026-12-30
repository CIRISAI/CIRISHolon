/-
CIRISHolon.FieldCloud — a charge's field past the reach of the pass.

A charge acts at every distance and a pass meets pairs to a reach `a`. The
kernel gives each charge a cloud of the opposite charge that ends at `a`, and
adds charge against clothed charge. This file proves the two things that form
stands on:

* `cloud_near` — a charge less the cloud `(1 − (r/a)²)²` is, inside the reach,
  one product: `(1 − r/a)⁴ (16 + 29 r/a + 20 (r/a)² + 5 (r/a)³) / (16 r)`. So
  it ends at the rim with its first three slopes at rest (`near_rim`), and it
  keeps the sign of the bare charge all the way (`near_nonneg`).
* `cloud_sum` — over any finite set of charges and any cloud `g`, the bare sum
  is the clothed sum, plus the clouds' own sum over all, less what each cloud
  holds of itself. No energy is lost and none is met twice, whatever `g` is.

No `sorry`, no new axiom, no `native_decide`.
-/
import Mathlib.Algebra.BigOperators.Ring.Finset
import Mathlib.Algebra.BigOperators.Ring.Multiset
import Mathlib.Algebra.BigOperators.Ring.List
import Mathlib.Algebra.BigOperators.Ring.Nat
import Mathlib.Data.Real.Basic
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

namespace CIRISHolon.FieldCloud

open Finset

/-- The potential of the cloud of a unit charge, inside the reach `a`. The
    four numbers follow from the cloud's form `(1 − (r/a)²)²` alone. -/
noncomputable def cloud (a r : ℝ) : ℝ :=
  (1 / a) * (35 / 16 - (r / a) ^ 2 * (35 / 16 - (r / a) ^ 2 * (21 / 16 - (r / a) ^ 2 * (5 / 16))))

/-- What the pass adds: a unit charge less its cloud. -/
noncomputable def near (a r : ℝ) : ℝ := 1 / r - cloud a r

/-- **A clothed charge is one product inside the reach.** -/
theorem cloud_near (a r : ℝ) (ha : 0 < a) (hr : 0 < r) :
    near a r =
      (1 - r / a) ^ 4 * (16 + 29 * (r / a) + 20 * (r / a) ^ 2 + 5 * (r / a) ^ 3) / (16 * r) := by
  have ha' : a ≠ 0 := ha.ne'
  have hr' : r ≠ 0 := hr.ne'
  unfold near cloud
  field_simp
  ring

/-- At the rim a clothed charge is nothing. The fourth power of `cloud_near`
    says the same of its first three slopes. -/
theorem near_rim (a : ℝ) (ha : 0 < a) : near a a = 0 := by
  rw [cloud_near a a ha ha, div_self ha.ne']
  norm_num

/-- Inside the reach a clothed charge keeps the bare charge's sign. -/
theorem near_nonneg (a r : ℝ) (ha : 0 < a) (hr : 0 < r) : 0 ≤ near a r := by
  rw [cloud_near a r ha hr]
  positivity

/-- The force the pass takes, `1/r² − (r/a³)(35/8 − (r/a)²(21/4 − (r/a)² 15/8))`,
    is one product too. -/
theorem force_near (a r : ℝ) (ha : 0 < a) (hr : 0 < r) :
    1 / r ^ 2 - (r / a ^ 3) * (35 / 8 - (r / a) ^ 2 * (21 / 4 - (r / a) ^ 2 * (15 / 8))) =
      (1 - r / a) ^ 3 * (8 + 24 * (r / a) + 48 * (r / a) ^ 2 + 45 * (r / a) ^ 3
        + 15 * (r / a) ^ 4) / (8 * r ^ 2) := by
  have ha' : a ≠ 0 := ha.ne'
  have hr' : r ≠ 0 := hr.ne'
  field_simp
  ring

/-- Inside the reach the force between clothed charges keeps the bare force's
    sign, and at the rim it is nothing. The shifted force's constant push has no
    place in it. -/
theorem force_nonneg (a r : ℝ) (ha : 0 < a) (hr : 0 < r) (hra : r ≤ a) :
    0 ≤ 1 / r ^ 2 - (r / a ^ 3) * (35 / 8 - (r / a) ^ 2 * (21 / 4 - (r / a) ^ 2 * (15 / 8))) := by
  rw [force_near a r ha hr]
  have h1 : 0 ≤ 1 - r / a := sub_nonneg.2 ((div_le_one ha).2 hra)
  have h2 : 0 < r / a := div_pos hr ha
  positivity

/-- **No energy is lost and none is met twice.** For any charges `q`, any
    interaction `v` and any cloud `g`: the pairs' bare sum is the pairs' clothed
    sum, plus the clouds' sum over every two and every one with itself, less
    what each cloud holds of itself. -/
theorem cloud_sum {ι : Type*} [DecidableEq ι] (s : Finset ι) (q : ι → ℝ) (v g : ι → ι → ℝ) :
    (1 / 2) * ∑ i ∈ s, ∑ j ∈ s.erase i, q i * q j * v i j =
      (1 / 2) * ∑ i ∈ s, ∑ j ∈ s.erase i, q i * q j * (v i j - g i j)
        + (1 / 2) * ∑ i ∈ s, ∑ j ∈ s, q i * q j * g i j
        - (1 / 2) * ∑ i ∈ s, q i ^ 2 * g i i := by
  have h : ∀ i ∈ s, ∑ j ∈ s, q i * q j * g i j =
      q i ^ 2 * g i i + ∑ j ∈ s.erase i, q i * q j * g i j := by
    intro i hi
    rw [← add_sum_erase s _ hi]
    ring
  rw [sum_congr rfl h, sum_add_distrib]
  have h2 : ∑ i ∈ s, ∑ j ∈ s.erase i, q i * q j * (v i j - g i j) =
      ∑ i ∈ s, ∑ j ∈ s.erase i, q i * q j * v i j
        - ∑ i ∈ s, ∑ j ∈ s.erase i, q i * q j * g i j := by
    rw [← sum_sub_distrib]
    refine sum_congr rfl fun i _ => ?_
    rw [← sum_sub_distrib]
    exact sum_congr rfl fun j _ => by ring
  rw [h2]
  ring

end CIRISHolon.FieldCloud
