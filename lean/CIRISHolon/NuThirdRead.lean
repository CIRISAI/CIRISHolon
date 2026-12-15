/-
CIRISHolon.NuThirdRead: the frame's read writes a third of the bit, and the third orbit's light state rides with the
read (campaign 118; `conformance/unify/NU_DOSE1_AMEND8.md`, `NU_DOSE1_RESULTS_A8.md`).

THE CHAIN.
  1. NU-DOSE-1's moving read acts once a frame (`NU_DOSE1_STAKE.md`, line 50).
  2. One frame writes a third of the bit and its beat makes it whole (`RipplesWrite.thirds_make_beat`, ruled derived
     2026-12-14).
  3. So a frame's read is a third of the whole bit's. In the turn, three turns of `pi/12` make the quarter turn that writes
     one bit (`ReadWidth.quarter_turn`): `lambda_T = 1 - cos (pi/6) = 1 - sqrt 3 / 2` (`turn_third`). In the overlap and the
     marked weight, linear in `lambda` (`NuShareStrength.share_of_weight`): `lambda_W = 1/3` (`weight_third`).
  4. Both lie inside NU-DOSE-1's window, `0.0056998 < lambda < 0.6242268` (amendments 4, 5) (`both_in_window`).
  5. The run's rows (amendment 8, read twice, byte-equal): at `lambda_T`, `Delta_3 = -1.553700760e-6` against the bar
     `8.9978e-14`; at `lambda_W`, `-5.579014276e-6` against `9.6389e-14`. Carried as the structure `Rows`, as the end-to-end
     chain carries its measured rows; the walk takes more from the member moving with the read at both (`takes_with`).
  6. So `s = 1`: the third orbit's light state is the member with the read, and `NuOrder.with_table` gives the table, with
     `NuMember.masses_at_m1`: `2.24`, `8.96`, `50.17` meV, sum `61.37`, gap ratio `33.361` (`third_read_table`).

PROVED: `three_turns`, `turn_third`, `weight_third`, `both_in_window`, `takes_with`, `sign_with`, `third_read_table`.
-/
import CIRISHolon.NuShareStrength
import CIRISHolon.NuOrder

namespace CIRISHolon.NuThirdRead

open CIRISHolon.NuShareStrength

/-- Three turns of `pi/12` make the quarter turn that writes one bit whole. -/
theorem three_turns : 3 * (Real.pi / 12) = Real.pi / 4 := by ring

/-- **The turn measure.** A third of the quarter turn has strength `1 - sqrt 3 / 2`. -/
theorem turn_third : strength (Real.pi / 12) = 1 - Real.sqrt 3 / 2 := by
  unfold strength
  rw [show 2 * (Real.pi / 12) = Real.pi / 6 by ring, Real.cos_pi_div_six]

/-- **The weight measure.** Marked weight a third of the whole bit's: strength `1/3`. -/
theorem weight_third (θ : ℝ) (h : marked θ = (1 / 3) * marked (Real.pi / 4)) : strength θ = 1 / 3 :=
  share_of_weight θ (1 / 3) h

/-- Both lie inside the window where the walk takes the third pattern with the read. -/
theorem both_in_window :
    (0.0056998 : ℝ) < 1 - Real.sqrt 3 / 2 ∧ 1 - Real.sqrt 3 / 2 < 0.6242268 ∧
    (0.0056998 : ℝ) < 1 / 3 ∧ (1 / 3 : ℝ) < 0.6242268 := by
  have h3 : Real.sqrt 3 ^ 2 = 3 := Real.sq_sqrt (by norm_num)
  have h0 : 0 ≤ Real.sqrt 3 := Real.sqrt_nonneg 3
  have hlo : 1.73 < Real.sqrt 3 := by nlinarith
  have hhi : Real.sqrt 3 < 1.74 := by nlinarith
  refine ⟨by linarith, by linarith, by norm_num, by norm_num⟩

/-- The run's rows (amendment 8, read twice and byte-equal): the take difference and its bar at each measure. -/
structure Rows where
  deltaT : ℝ
  barT : ℝ
  deltaW : ℝ
  barW : ℝ
  deltaT_value : deltaT = -1.553700760e-6
  barT_value : barT = 8.9978e-14
  deltaW_value : deltaW = -5.579014276e-6
  barW_value : barW = 9.6389e-14

/-- **The walk takes the member with the read at both measures** (`Delta_3 < -2 z_G`, the stake's WITH). -/
theorem takes_with (r : Rows) : r.deltaT < -r.barT ∧ r.deltaW < -r.barW := by
  rw [r.deltaT_value, r.barT_value, r.deltaW_value, r.barW_value]; constructor <;> norm_num

/-- The sign the rows give: `1` (with the read) when the member with the read is taken at both measures. -/
noncomputable def sign (r : Rows) : ℝ := if r.deltaT < -r.barT ∧ r.deltaW < -r.barW then 1 else -1

theorem sign_with (r : Rows) : sign r = 1 := by
  simp only [sign, if_pos (takes_with r)]

/-- **The table.** With `s = 1`: the heavy state with the read, the lightest against it, the second at rest, the third
    with the read at `12 + 6 sqrt 3`; gap ratio between `33.36` and `33.362`; at `m1 = 2.2404` meV the masses `8.9616`,
    `50.16` to `50.18`, sum `61.36` to `61.38`. -/
theorem third_read_table (r : Rows) :
    sign r = 1 ∧
    1 - NuOrbits.Row.fastWith.v = 0 ∧
    Locks.ruleMass (NuOrbits.Row.cpt NuOrbits.Row.fastWith).v = 1 ∧
    NuOrder.matterRead 0 = 4 ∧
    NuOrder.matterRead (sign r * (1 / Real.sqrt 3)) = 12 + 6 * Real.sqrt 3 ∧
    33.36 < Locks.gapRatio ∧ Locks.gapRatio < 33.362 ∧
    4 * NuMember.m1 = 8.9616 ∧
    50.16 < (12 + 6 * Real.sqrt 3) * NuMember.m1 ∧ (12 + 6 * Real.sqrt 3) * NuMember.m1 < 50.18 ∧
    61.36 < NuMember.m1 + 4 * NuMember.m1 + (12 + 6 * Real.sqrt 3) * NuMember.m1 ∧
    NuMember.m1 + 4 * NuMember.m1 + (12 + 6 * Real.sqrt 3) * NuMember.m1 < 61.38 := by
  obtain ⟨a1, a2, a3, a4, a5, a6⟩ := NuOrder.with_table
  obtain ⟨b1, b2, b3, b4, b5⟩ := NuMember.masses_at_m1
  rw [sign_with r, one_mul]
  exact ⟨rfl, a1, a2, a3, a4, a5, a6, b1, b2, b3, b4, b5⟩

end CIRISHolon.NuThirdRead
