/-
CIRISHolon.NuPass: the rule's mass is the dose of one pass, squared.

The record derives the rule's form from one pass of the moving read (`conformance/unify/TABLE_ROWS1_NOTE.md`, section 2):
a plane at light's speed spends `1 / (1 - v)` on a pattern moving at `v` along its line; the dose is that dwell; the seesaw
squares it. MOVING-READ-1 (line B, B-NOT-G) puts the law `1 / g` on one pass, not on a rate per frame.

PROVED.
  * `dwell`, `rule_is_dwell_sq`   `ruleMass v = (2 dwell v)^2`, `dwell v = 1 / (1 - v)`: the rule is the dose of one pass.
  * `dwell_third_with`, `dwell_third_against`  the third orbit's two members dwell `(3 + sqrt 3)/2` and `(3 - sqrt 3)/2`.
  * `dwell_ratio`                 their ratio is `2 + sqrt 3`.
  * `with_dwells_longer`          the member moving with the read takes the larger dose of one pass.
  * `both_members_massive`        the dose gives both members a mass, `12 + 6 sqrt 3` and `12 - 6 sqrt 3`: one pass does not
                                  remove either member.

The dose of one pass gives every pattern its mass; it does not say which of an orbit's two members is the light state
(`NU_GAPS1_STAKE.md`: "The three are chosen, not selected by the rule").
-/
import Mathlib.Analysis.Real.Sqrt
import Mathlib.Tactic
import CIRISHolon.Locks
import CIRISHolon.NuOrbits

namespace CIRISHolon.NuPass

/-- The dwell of one pass: a plane at light's speed on a pattern moving at `v` along its line. -/
noncomputable def dwell (v : ℝ) : ℝ := 1 / (1 - v)

theorem rule_is_dwell_sq (v : ℝ) : Locks.ruleMass v = (2 * dwell v) ^ 2 := by
  unfold Locks.ruleMass dwell; rw [mul_pow, div_pow]; ring

theorem dwell_third_with : dwell (1 / Real.sqrt 3) = (3 + Real.sqrt 3) / 2 := by
  have h3 : (0 : ℝ) < Real.sqrt 3 := Real.sqrt_pos.mpr (by norm_num)
  have hs : Real.sqrt 3 ^ 2 = 3 := Real.sq_sqrt (by norm_num)
  have hlt : (1 : ℝ) < Real.sqrt 3 := by nlinarith
  unfold dwell
  rw [div_eq_div_iff (sub_pos.2 ((div_lt_one h3).2 hlt)).ne' (by norm_num)]
  field_simp
  nlinarith [hs]

theorem dwell_third_against : dwell (-(1 / Real.sqrt 3)) = (3 - Real.sqrt 3) / 2 := by
  have h3 : (0 : ℝ) < Real.sqrt 3 := Real.sqrt_pos.mpr (by norm_num)
  have hs : Real.sqrt 3 ^ 2 = 3 := Real.sq_sqrt (by norm_num)
  unfold dwell
  rw [div_eq_div_iff (by linarith [one_div_pos.2 h3] : (0 : ℝ) < 1 - -(1 / Real.sqrt 3)).ne' (by norm_num)]
  field_simp
  nlinarith [hs]

theorem dwell_ratio :
    dwell (1 / Real.sqrt 3) / dwell (-(1 / Real.sqrt 3)) = 2 + Real.sqrt 3 := by
  have hs : Real.sqrt 3 ^ 2 = 3 := Real.sq_sqrt (by norm_num)
  have h3 : Real.sqrt 3 < 2 := by nlinarith [Real.sqrt_nonneg 3]
  rw [dwell_third_with, dwell_third_against, div_eq_iff (by linarith)]
  nlinarith [hs]

theorem with_dwells_longer : dwell (-(1 / Real.sqrt 3)) < dwell (1 / Real.sqrt 3) := by
  have h3 : (0 : ℝ) < Real.sqrt 3 := Real.sqrt_pos.mpr (by norm_num)
  rw [dwell_third_with, dwell_third_against]; linarith

theorem both_members_massive :
    Locks.ruleMass (1 / Real.sqrt 3) = 12 + 6 * Real.sqrt 3 ∧
    Locks.ruleMass (-(1 / Real.sqrt 3)) = 12 - 6 * Real.sqrt 3 ∧
    0 < 12 - 6 * Real.sqrt 3 := by
  have hs : Real.sqrt 3 ^ 2 = 3 := Real.sq_sqrt (by norm_num)
  have h3 : Real.sqrt 3 < 2 := by nlinarith [Real.sqrt_nonneg 3]
  exact ⟨Locks.rule_third, NuOrbits.rule_image_third, by linarith⟩

end CIRISHolon.NuPass
