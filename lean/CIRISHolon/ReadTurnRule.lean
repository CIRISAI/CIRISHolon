/-
CIRISHolon.ReadTurnRule: the neutrino rule written in a reader's turn, and the record's own turn in one pass (campaign 118;
`conformance/unify/READ_TURN_RULE.md`).

THE IDENTITY. With `v = tan (π/4 - θ)` the rule `4 / (1 - v)^2` (`Locks.ruleMass`) is `2 (1 + sin 2θ) / (1 - cos 2θ)`, and
`1 - cos 2θ` is the strength of a read that turns its reader by `θ` (`NuShareStrength.strength`).

PROVED.
  * `tan_quarter_sub`   `tan (π/4 - θ) = (cos θ - sin θ) / (cos θ + sin θ)` where `cos θ + sin θ ≠ 0`.
  * `rule_turn`         The identity, for `sin θ ≠ 0` and `cos θ + sin θ ≠ 0`.
  * `turn_values`       `2 (1 + sin 2θ) / (1 - cos 2θ)` at `θ = π/12, π/6, π/4, 5π/12, π/2` is `12 + 6 sqrt 3`, `4 + 2 sqrt 3`, `4`,
                        `12 - 6 sqrt 3`, `1`.
  * `dose_ratio_cot`    With `v = tan (π/4 - θ)`, `(1 + v)/(1 - v) = cos θ / sin θ`.
  * `pass_turn`         The record's own turn of a reader in one pass, at `π/12` a frame over the pass's `1 / (1 - v)` frames
                        (`NuPass.dwell`): `θ_pass v = (π/12) / (1 - v)`.
  * `pass_not_identity` It is not the identity's `θ`: at the third orbit's `v = 1/sqrt 3` the pass turns
                        `π (3 + sqrt 3)/24`, not `π/12`; at rest `π/12`, not `π/4`; at `v = -1` `π/24`, not `π/2`.
-/
import CIRISHolon.Locks

namespace CIRISHolon.ReadTurnRule

open Real

theorem tan_quarter_sub (θ : ℝ) (_h : cos θ + sin θ ≠ 0) :
    tan (π / 4 - θ) = (cos θ - sin θ) / (cos θ + sin θ) := by
  have h2 : Real.sqrt 2 ≠ 0 := by positivity
  rw [tan_eq_sin_div_cos, sin_sub, cos_sub, sin_pi_div_four, cos_pi_div_four]
  have e1 : √2 / 2 * cos θ - √2 / 2 * sin θ = √2 / 2 * (cos θ - sin θ) := by ring
  have e2 : √2 / 2 * cos θ + √2 / 2 * sin θ = √2 / 2 * (cos θ + sin θ) := by ring
  rw [e1, e2, mul_div_mul_left _ _ (by positivity)]

/-- **The rule in a reader's turn.** -/
theorem rule_turn (θ : ℝ) (hs : sin θ ≠ 0) (h : cos θ + sin θ ≠ 0) :
    Locks.ruleMass (tan (π / 4 - θ)) = 2 * (1 + sin (2 * θ)) / (1 - cos (2 * θ)) := by
  rw [Locks.ruleMass, tan_quarter_sub θ h, sin_two_mul, cos_two_mul]
  have hu := sin_sq_add_cos_sq θ
  have h1 : 1 - (cos θ - sin θ) / (cos θ + sin θ) = 2 * sin θ / (cos θ + sin θ) := by
    field_simp; ring
  have h3 : 1 - (2 * cos θ ^ 2 - 1) = 2 * sin θ ^ 2 := by linarith
  rw [h1, h3]
  field_simp
  linear_combination (8 * sin θ ^ 2) * hu

/-- The right side, `2 (1 + sin 2θ) / (1 - cos 2θ)`. -/
noncomputable def turnRule (θ : ℝ) : ℝ := 2 * (1 + sin (2 * θ)) / (1 - cos (2 * θ))

/-- **The five values** at the reader's turns of `1, 2, 3, 5, 6` frames of `π/12`. -/
theorem turn_values :
    turnRule (π / 12) = 12 + 6 * √3 ∧ turnRule (π / 6) = 4 + 2 * √3 ∧ turnRule (π / 4) = 4 ∧
    turnRule (5 * π / 12) = 12 - 6 * √3 ∧ turnRule (π / 2) = 1 := by
  have h3 : √3 ^ 2 = 3 := sq_sqrt (by norm_num)
  have hlo : (1.7 : ℝ) < √3 := by nlinarith [sqrt_nonneg 3]
  have hhi : √3 < 1.8 := by nlinarith [sqrt_nonneg 3]
  have s56 : sin (5 * π / 6) = 1 / 2 := by
    rw [show 5 * π / 6 = π - π / 6 by ring, sin_pi_sub, sin_pi_div_six]
  have c56 : cos (5 * π / 6) = -(√3 / 2) := by
    rw [show 5 * π / 6 = π - π / 6 by ring, cos_pi_sub, cos_pi_div_six]
  refine ⟨?_, ?_, ?_, ?_, ?_⟩
  · rw [turnRule, show 2 * (π / 12) = π / 6 by ring, sin_pi_div_six, cos_pi_div_six]
    rw [div_eq_iff (by nlinarith)]; nlinarith
  · rw [turnRule, show 2 * (π / 6) = π / 3 by ring, sin_pi_div_three, cos_pi_div_three]
    rw [div_eq_iff (by norm_num)]; ring
  · rw [turnRule, show 2 * (π / 4) = π / 2 by ring, sin_pi_div_two, cos_pi_div_two]; norm_num
  · rw [turnRule, show 2 * (5 * π / 12) = 5 * π / 6 by ring, s56, c56]
    rw [div_eq_iff (by nlinarith)]; nlinarith
  · rw [turnRule, show 2 * (π / 2) = π by ring, sin_pi, cos_pi]; norm_num

/-- **The dose ratio of a pair is the cotangent.** -/
theorem dose_ratio_cot (θ : ℝ) (hs : sin θ ≠ 0) (h : cos θ + sin θ ≠ 0) :
    (1 + tan (π / 4 - θ)) / (1 - tan (π / 4 - θ)) = cos θ / sin θ := by
  rw [tan_quarter_sub θ h]
  have e1 : 1 + (cos θ - sin θ) / (cos θ + sin θ) = 2 * cos θ / (cos θ + sin θ) := by field_simp; ring
  have e2 : 1 - (cos θ - sin θ) / (cos θ + sin θ) = 2 * sin θ / (cos θ + sin θ) := by field_simp; ring
  rw [e1, e2, div_div_div_cancel_right₀ h, mul_div_mul_left _ _ (two_ne_zero)]

/-- The record's turn of a reader in one pass: `π/12` a frame over `1 / (1 - v)` frames (`NuPass.dwell`). -/
noncomputable def passTurn (v : ℝ) : ℝ := (π / 12) * (1 / (1 - v))

theorem pass_turn (v : ℝ) : passTurn v = (π / 12) / (1 - v) := by
  unfold passTurn; ring

/-- **The record's pass turn is not the identity's turn.** -/
theorem pass_not_identity :
    passTurn (1 / √3) = π * (3 + √3) / 24 ∧ π * (3 + √3) / 24 ≠ π / 12 ∧
    passTurn 0 = π / 12 ∧ π / 12 ≠ π / 4 ∧
    passTurn (-1) = π / 24 ∧ π / 24 ≠ π / 2 := by
  have hp := pi_pos
  have h3 : √3 ^ 2 = 3 := sq_sqrt (by norm_num)
  have hlo : (1.7 : ℝ) < √3 := by nlinarith [sqrt_nonneg 3]
  have hs : √3 - 1 ≠ 0 := by linarith
  refine ⟨?_, ?_, by simp [passTurn], by intro h; linarith, ?_, by intro h; linarith⟩
  · unfold passTurn
    have : 1 - 1 / √3 = (√3 - 1) / √3 := by field_simp
    rw [this]
    field_simp
    nlinarith [h3]
  · intro h
    have : 3 + √3 = 2 := by nlinarith
    linarith
  · unfold passTurn; norm_num; ring

end CIRISHolon.ReadTurnRule
