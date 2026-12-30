/-
CIRISHolon.NuOrder: does step 4's order of the read fix which member of the third orbit is the mass of a thing of matter?

Objects on the record: step 4 (`Locks.antiparticle_frame`: matter's frame is the travel then the read, `U F`; antimatter's
is the read then the travel, `F U`); `NuOrbits` (the CPT image of a row moves the other way, `cpt_v`; the third's image has
the rule's mass `12 - 6 sqrt 3`, `rule_image_third`; the first orbit is the heavy state and the lightest,
`image_lightest_heavy`); `NuOrbitMember` (a level of the carrier holds matter's order with weight `(1 + eps b / r) / 2`,
`matter_weight`, strictly between `0` and `1` with the read's mass on, `weight_strict`); `NuPass` (the mass is the dose of
one pass squared).

DEFINITIONS. A pattern moving at `v` along the read's line, read in matter's order, has the rule's mass `ruleMass v`
(`matterRead`); read in antimatter's order it is its CPT image, which moves at `-v` (`NuOrbits.cpt_v`), so it reads
`ruleMass (-v)` (`antiRead`).

PROVED.

  The order alone.
  * `frames_conjugate`     Matter's frame and antimatter's are conjugate, `F U = F (U F) F^-1`: the same spectrum.
  * `anti_is_matter_neg`   `antiRead v = matterRead (-v)`: the antimatter reading of a pattern is the matter reading of the
                           pattern moving the other way.
  * `third_both_matter`    The third orbit's two patterns are both read in matter's order, at `12 + 6 sqrt 3` (with) and
                           `12 - 6 sqrt 3` (against).
  * `order_blind`          **Over an orbit, the matter readings and the antimatter readings are the same pair.** So no
                           definition by step 4's order alone picks a member: the pick is the pattern's direction
                           against the read.

  The direction, applied to every orbit at once (a sign `s`: matter rides with the read, `s = 1`, or against, `s = -1`).
  * `with_table`           `s = 1`: the first orbit's matter pattern has `g = 0`, the heavy state, and the light state of
                           that orbit is its image, mass `1` (the seesaw pair); the second `4`; the third
                           `12 + 6 sqrt 3`. Gap ratio between `33.36` and `33.362`.
  * `against_table`        `s = -1`: the first orbit's matter pattern is the lightest itself, `1`; the second `4`; the
                           third `12 - 6 sqrt 3`. Gap ratio between `0.10` and `0.11`.

  The carrier's levels.
  * `dominant_weight_close` For a level of definite mass with the read's mass on (`x != 0`) and the pattern moving
                           (`b != 0`), the matter-dominant level (`eps b = |b|`) has matter weight `w < 1` and
                           `1 - w <= x^2 / (4 b^2)`: one order alone exactly only at `x = 0`, and within `x^2 / (4 b^2)` of
                           it otherwise.

VERDICT. H-MEMBER (`w = 1`) is not a consequence of step 4's order: `order_blind`. It is the direction "matter rides with
the read" (`s = 1`), under which one definition gives the table (`with_table`); `s = -1` gives the third at `1.608` and the
gap ratio `0.106` (`against_table`). On the carrier a level of definite mass is the matter order alone only with the read's
mass off, and within `x^2 / (4 b^2)` of it for a moving pattern (`dominant_weight_close`).
-/
import Mathlib.Analysis.Real.Sqrt
import Mathlib.Tactic
import CIRISHolon.Locks
import CIRISHolon.NuOrbits
import CIRISHolon.NuOrbitMember
import CIRISHolon.NuMember

namespace CIRISHolon.NuOrder

open CIRISHolon

/-! ## 1. The order alone -/

/-- **Matter's frame and antimatter's frame are conjugate.** -/
theorem frames_conjugate {G : Type*} [Group G] (F U : G) : F * U = F * (U * F) * F⁻¹ := by group

/-- A pattern moving at `v`, read in matter's order. -/
noncomputable def matterRead (v : ℝ) : ℝ := Locks.ruleMass v

/-- The same pattern read in antimatter's order: its CPT image, which moves at `-v`. -/
noncomputable def antiRead (v : ℝ) : ℝ := Locks.ruleMass (-v)

theorem anti_is_matter_neg (v : ℝ) : antiRead v = matterRead (-v) := rfl

/-- The record's image is the row at `-v`. -/
theorem anti_row (r : NuOrbits.Row) : antiRead r.v = Locks.ruleMass (NuOrbits.Row.cpt r).v := by
  unfold antiRead; rw [NuOrbits.cpt_v]

theorem third_both_matter :
    matterRead (1 / Real.sqrt 3) = 12 + 6 * Real.sqrt 3 ∧
    matterRead (-(1 / Real.sqrt 3)) = 12 - 6 * Real.sqrt 3 :=
  ⟨Locks.rule_third, NuMember.rule_against_third⟩

/-- **Over an orbit `{v, -v}` the matter readings and the antimatter readings are the same pair.** -/
theorem order_blind (v : ℝ) :
    ({matterRead v, matterRead (-v)} : Set ℝ) = {antiRead v, antiRead (-v)} := by
  unfold antiRead matterRead
  rw [neg_neg, Set.pair_comm]

/-! ## 2. The direction, one sign for every orbit -/

/-- **Matter rides with the read.** -/
theorem with_table :
    1 - NuOrbits.Row.fastWith.v = 0 ∧
    Locks.ruleMass (NuOrbits.Row.cpt NuOrbits.Row.fastWith).v = 1 ∧
    matterRead 0 = 4 ∧
    matterRead (1 / Real.sqrt 3) = 12 + 6 * Real.sqrt 3 ∧
    33.36 < Locks.gapRatio ∧ Locks.gapRatio < 33.362 := by
  refine ⟨NuOrbits.heavy_g_zero, ?_, Locks.rule_second, Locks.rule_third, Locks.gapRatio_bounds.1,
    Locks.gapRatio_bounds.2⟩
  show Locks.ruleMass (-1) = 1
  exact Locks.rule_lightest

/-- **Matter rides against the read.** -/
theorem against_table :
    matterRead (-1) = 1 ∧ matterRead 0 = 4 ∧
    matterRead (-(1 / Real.sqrt 3)) = 12 - 6 * Real.sqrt 3 ∧
    0.10 < ((12 - 6 * Real.sqrt 3) ^ 2 - 1) / 15 ∧ ((12 - 6 * Real.sqrt 3) ^ 2 - 1) / 15 < 0.11 :=
  ⟨Locks.rule_lightest, Locks.rule_second, NuMember.rule_against_third, NuMember.against_gap.1,
    NuMember.against_gap.2⟩

/-! ## 3. The carrier's levels -/

/-- **The matter-dominant level is the matter order alone only with the read's mass off, and within `x^2 / (4 b^2)` of
    it.** -/
theorem dominant_weight_close (b x r ε : ℝ) (hr : r ^ 2 = b ^ 2 + x ^ 2) (hr0 : 0 < r) (hε : ε ^ 2 = 1)
    (hx : x ≠ 0) (hb : b ≠ 0) (hdom : ε * b = |b|) :
    NuOrbitMember.proj b x r ε 0 0 < 1 ∧
    1 - NuOrbitMember.proj b x r ε 0 0 ≤ x ^ 2 / (4 * b ^ 2) := by
  refine ⟨(NuOrbitMember.weight_strict b x r ε hr hr0 hε hx).2, ?_⟩
  rw [NuOrbitMember.matter_weight _ _ _ _ hr0.ne', hdom]
  have ha : 0 < |b| := abs_pos.mpr hb
  have hab : |b| ^ 2 = b ^ 2 := sq_abs b
  have hb2 : 0 < b ^ 2 := by positivity
  have hrb : |b| ≤ r := by nlinarith [sq_nonneg x, sq_nonneg (r - |b|)]
  -- 1 - (1 + |b|/r)/2 = (r - |b|) / (2 r) and (r - |b|)(r + |b|) = x^2
  have key : (r - |b|) * (r + |b|) = x ^ 2 := by nlinarith
  have e1 : (1 : ℝ) - (1 + |b| / r) / 2 = (r - |b|) / (2 * r) := by field_simp; ring
  rw [e1, div_le_div_iff₀ (by positivity) (by positivity)]
  have f2 : 0 ≤ 2 * r * (r + |b|) - 4 * b ^ 2 := by nlinarith
  have f3 : 0 ≤ (r - |b|) * (2 * r * (r + |b|) - 4 * b ^ 2) := mul_nonneg (sub_nonneg.mpr hrb) f2
  nlinarith [f3, key]

end CIRISHolon.NuOrder
