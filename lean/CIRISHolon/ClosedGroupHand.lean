/-
CIRISHolon.ClosedGroupHand: the kept group's beat set against the turn `ForcedThree` names.

`ForcedThree.kick_proportional_is_turn`: a thing kicked from mode `k` to `k + (m - 1) k` feels the
frame driven at the whole-hop setting `m` (`Drive.driven_frame_scaled_mode`). `ClosedGroupBeat`:
with three kept partners, in branch `ε` the beat is the bare beat at the mode `(ε_a k_a)`.

PROVED.

  Item 1. The kept beat against the drive.
  * `branch_setting`, `flipK_is_setting`  In branch `ε` the kept beat's mode is the setting
                             `m_a = ε_a ∈ {1, -1}` times the mode: `flipK ε k a = m_a k_a`.
  * `branch_frame_is_driven`, `branch_kick`  In `Drive`'s terms, for every walk whose turns add their
                             angles, the frame at that mode is the frame driven at the setting
                             `(ε_0, ε_1, ε_2)`, and it is the frame after the kick `(m - 1) k`, which is
                             `0` on a line whose partner reads `+1` and `-2 k_a` on a line whose partner
                             reads `-1`.
  * `subs_axis_sum`          Each axis takes six half-cells a beat: the `6` of `bareBeat_axis` is
                             the walk's own travel, two half-cells an axis a frame
                             (`ForcedThree.frame_spans_three_cells` counts the six of one frame over
                             the three axes).
  * `kept_is_not_drive`      The kept group's colour part along an axis is the bare beat's at mode
                             `m κ` for every `κ` only at `m = 1` or `m = -1`: the kept beat is not the
                             drive at three, nor at two, nor at any whole setting but `±1`.

  Item 2. The branch mean.
  * `weight_on_line`, `thingG_on_line`  With every partner on its line, `w_a = ε*_a ∈ {±1}`, one
                             branch carries all the weight and the thing's vector is that branch's.
  * `bareBeat_length`, `kept_on_line_no_leak`  Then after a beat, at every mode, the thing is the
                             bare beat at mode `(ε*_a k_a)` and keeps its length: no leak.
  * `kept_axis_is_one_meeting`  Along an axis, for every partner state, the kept beat is one meeting
                             along `e_a` at the angle `6 κ` with partner `a`: `thingMeet (e_a) w_a`.
  * `kept_axis_on_line`      With partner `a` on its line it is the hop by `6 κ`
                             (`ClosedGroupTurned.meeting_on_line_is_hop`): a turn.
  * `kept_axis_across_length`  With partner `a` across its line it is the read along `e_a` with keep
                             `cos 6κ`: the length squared is `1 - (2/3) sin² 6κ`. The colour part
                             is the same as the turn's (`ClosedGroupBeat.kept_axis`), and the length is
                             not: the loss lies across colour's axis.

  Item 4.
  * `H_line`, `one_function_on_line`  The statement that replaces `H_pump` for a closed group: each
                             kept partner lies on its line. Under it the group's beat is the bare beat
                             in one branch, at every mode, with no leak; `one_function` keeps
                             `H_mass` and `H_pump` as hypotheses.

NOT IN THIS FILE. Item 3, the leading coefficient off the axes: it needs the fifteen turns of the
bare beat expanded to second order with a bound on the rest; that expansion is not proved.
-/
import CIRISHolon.ClosedGroupBeat
import CIRISHolon.ForcedThree

namespace CIRISHolon.ClosedGroupHand

open CIRISHolon CIRISHolon.Read CIRISHolon.Contact CIRISHolon.ClosedGroup
  CIRISHolon.ClosedGroupTurned CIRISHolon.ClosedGroupBeat

/-! ## Item 1. The kept beat against the drive. -/

/-- The whole-hop setting of a branch: `+1` or `-1` on each line. -/
def branch_setting (ε : Branch) (a : Fin 3) : ℤ := if br ε a then 1 else -1

theorem branch_setting_cast (ε : Branch) (a : Fin 3) : ((branch_setting ε a : ℤ) : ℝ) = sg (br ε a) := by
  unfold branch_setting sg
  split_ifs <;> simp

/-- **In branch `ε` the kept beat's mode is the setting times the mode.** -/
theorem flipK_is_setting (ε : Branch) (k : Fin 3 → ℝ) :
    flipK ε k = fun a => (branch_setting ε a : ℝ) * k a := by
  funext a
  rw [flipK, branch_setting_cast]

/-- **The branch's frame is the driven frame at the setting `(ε_0, ε_1, ε_2)`.** -/
theorem branch_frame_is_driven {G : Type*} [Group G] {turn : Fin 3 → ℤ → G}
    (h : Drive.AddsAngles turn) (ε : Branch) (k₁ k₂ k₃ : ℤ) :
    Drive.frame turn (branch_setting ε 0 * k₁) (branch_setting ε 1 * k₂) (branch_setting ε 2 * k₃)
      = Drive.driven turn (branch_setting ε 0) (branch_setting ε 1) (branch_setting ε 2) k₁ k₂ k₃ :=
  (Drive.driven_frame_scaled_mode h _ _ _ k₁ k₂ k₃).symm

/-- **And it is `ForcedThree`'s kick proportional to the mode,** with `m_a = ε_a`: the kick is `0`
    on a line whose partner reads `+1` and `-2 k_a` on a line whose partner reads `-1`. -/
theorem branch_kick {G : Type*} [Group G] {turn : Fin 3 → ℤ → G}
    (h : Drive.AddsAngles turn) (ε : Branch) (k₁ k₂ k₃ : ℤ) :
    Drive.frame turn (k₁ + (branch_setting ε 0 - 1) * k₁) (k₂ + (branch_setting ε 1 - 1) * k₂)
        (k₃ + (branch_setting ε 2 - 1) * k₃)
      = Drive.driven turn (branch_setting ε 0) (branch_setting ε 1) (branch_setting ε 2) k₁ k₂ k₃ ∧
    ∀ a, (branch_setting ε a - 1 = 0 ∨ branch_setting ε a - 1 = -2) := by
  refine ⟨ForcedThree.kick_proportional_is_turn h _ _ _ k₁ k₂ k₃, fun a => ?_⟩
  unfold branch_setting
  split_ifs <;> norm_num

/-- **Six half-cells an axis a beat.** -/
theorem subs_axis_sum :
    ∀ a : Fin 3, ((OrderBlind.subs.filter (fun t => t.1 = a)).map (fun t => t.2)).sum = 6 := by
  decide

/-- **The kept beat is not the drive at any whole setting but `±1`.** If the kept group's colour
    part along an axis equals the bare beat's at mode `m κ` for every `κ`, then `m = 1` or `m = -1`. -/
theorem kept_is_not_drive (w : Fin 3 → ℝ) (a : Fin 3) (m : ℤ)
    (h : ∀ κ : ℝ,
      dot colour (thingG w (beatG (fun b => κ * unit a b) OrderBlind.subs (fun _ => colour)))
        = dot colour (bareBeat (fun b => ((m : ℝ) * κ) * unit a b) OrderBlind.subs colour)) :
    m = 1 ∨ m = -1 := by
  have hc : ∀ κ : ℝ, Real.cos (6 * κ) = Real.cos (6 * ((m : ℝ) * κ)) := by
    intro κ
    have hk := h κ
    rw [kept_axis, bareBeat_axis, hop_axis_dot colour colour_unit, colour_sq] at hk
    linarith
  by_cases hm0 : m = 0
  · have h1 := hc (Real.pi / 6)
    rw [hm0, show 6 * (Real.pi / 6) = Real.pi by ring, Real.cos_pi] at h1
    simp at h1
    norm_num at h1
  · have hmabs : (1 : ℝ) ≤ |(m : ℝ)| := by
      have : (1 : ℤ) ≤ |m| := Int.one_le_abs hm0
      exact_mod_cast this
    by_contra hne
    push_neg at hne
    have h2 : (2 : ℝ) ≤ |(m : ℝ)| := by
      have : (2 : ℤ) ≤ |m| := by
        rcases abs_cases m with ⟨h, _⟩ | ⟨h, _⟩ <;> omega
      exact_mod_cast this
    have hmne : (m : ℝ) ≠ 0 := by exact_mod_cast hm0
    have h1 := hc (Real.pi / (6 * (m : ℝ)))
    rw [show 6 * ((m : ℝ) * (Real.pi / (6 * (m : ℝ)))) = Real.pi by field_simp; ring, Real.cos_pi,
      show 6 * (Real.pi / (6 * (m : ℝ))) = Real.pi / (m : ℝ) by field_simp; ring] at h1
    have hp := Real.pi_pos
    have hb : |Real.pi / (m : ℝ)| ≤ Real.pi / 2 := by
      rw [abs_div, abs_of_pos hp, div_le_div_iff₀ (by linarith) (by norm_num)]
      nlinarith
    have hnn : 0 ≤ Real.cos (Real.pi / (m : ℝ)) :=
      Real.cos_nonneg_of_neg_pi_div_two_le_of_le (by linarith [(abs_le.mp hb).1])
        (by linarith [(abs_le.mp hb).2])
    linarith

/-! ## Item 2. The branch mean. -/

/-- With every partner on its line, one branch carries all the weight. -/
theorem weight_on_line (ε₀ ε : Branch) :
    weight (fun a => sg (br ε₀ a)) ε = if ε = ε₀ then 1 else 0 := by
  obtain ⟨a, b, c⟩ := ε
  obtain ⟨d, e, f⟩ := ε₀
  cases a <;> cases b <;> cases c <;> cases d <;> cases e <;> cases f <;>
    simp [weight, br, sg]

/-- **With every partner on its line the thing is that branch's vector.** -/
theorem thingG_on_line (ε₀ : Branch) (S : GState) :
    thingG (fun a => sg (br ε₀ a)) S = S ε₀ := by
  unfold thingG
  simp only [weight_on_line, ite_smul, one_smul, zero_smul]
  rw [Finset.sum_ite_eq' Finset.univ ε₀ (fun ε => S ε)]
  simp

/-- The bare beat keeps the length. -/
theorem bareBeat_length (k : Fin 3 → ℝ) (l : List (Fin 3 × ℕ)) (v : Vec) :
    dot (bareBeat k l v) (bareBeat k l v) = dot v v := by
  induction l generalizing v with
  | nil => rfl
  | cons t l ih => simp only [bareBeat]; rw [ih, turnAbout_length]

/-- **On the line, no leak, at every mode.** With every partner on its line the kept group's beat is
    the bare beat at the mode `(ε₀_a k_a)`, and the thing keeps its length. -/
theorem kept_on_line_no_leak (ε₀ : Branch) (k : Fin 3 → ℝ) :
    thingG (fun a => sg (br ε₀ a)) (beatG k OrderBlind.subs (fun _ => colour))
        = bareBeat (flipK ε₀ k) OrderBlind.subs colour ∧
    dot (thingG (fun a => sg (br ε₀ a)) (beatG k OrderBlind.subs (fun _ => colour)))
        (thingG (fun a => sg (br ε₀ a)) (beatG k OrderBlind.subs (fun _ => colour))) = 1 := by
  have h : thingG (fun a => sg (br ε₀ a)) (beatG k OrderBlind.subs (fun _ => colour))
      = bareBeat (flipK ε₀ k) OrderBlind.subs colour := by
    rw [thingG_on_line, beatG_branch]
  refine ⟨h, ?_⟩
  rw [h, bareBeat_length, colour_unit]

/-- **Along an axis the kept beat is one meeting at `6 κ`,** for every partner state. -/
theorem kept_axis_is_one_meeting (w : Fin 3 → ℝ) (a : Fin 3) (κ : ℝ) :
    thingG w (beatG (fun b => κ * unit a b) OrderBlind.subs (fun _ => colour))
      = thingMeet (unit a) (w a) (Real.cos (6 * κ)) (Real.sin (6 * κ)) colour := by
  have h : beatG (fun b => κ * unit a b) OrderBlind.subs (fun _ => colour)
      = meetG a (6 * κ) (fun _ => colour) := by
    funext ε
    rw [beatG_branch, flipK_axis, bareBeat_axis, meetG]
    ring_nf
  rw [h, meetG_agrees]

/-- **With partner `a` on its line, the kept beat along the axis is the hop by `6 κ`.** -/
theorem kept_axis_on_line (w : Fin 3 → ℝ) (a : Fin 3) (κ : ℝ) (hw : w a = 1) :
    thingG w (beatG (fun b => κ * unit a b) OrderBlind.subs (fun _ => colour))
      = turnAbout a (6 * κ) colour := by
  rw [kept_axis_is_one_meeting, hw, meeting_on_line_is_hop]

/-- **With partner `a` across its line, it is a read: the length is lost across colour's axis.** -/
theorem kept_axis_across_length (w : Fin 3 → ℝ) (a : Fin 3) (κ : ℝ) (hw : w a = 0) :
    dot (thingG w (beatG (fun b => κ * unit a b) OrderBlind.subs (fun _ => colour)))
        (thingG w (beatG (fun b => κ * unit a b) OrderBlind.subs (fun _ => colour)))
      = 1 - (2 / 3) * Real.sin (6 * κ) ^ 2 := by
  rw [kept_axis_is_one_meeting, hw]
  have hs := Real.sin_sq_add_cos_sq (6 * κ)
  have h0 := colour_sq 0
  have h1 := colour_sq 1
  have h2 := colour_sq 2
  fin_cases a <;> simp only [dot, thingMeet_across] <;> simp
  · linear_combination h0 + Real.cos (6 * κ) ^ 2 * h1 + Real.cos (6 * κ) ^ 2 * h2 + (2 / 3) * hs
  · linear_combination Real.cos (6 * κ) ^ 2 * h0 + h1 + Real.cos (6 * κ) ^ 2 * h2 + (2 / 3) * hs
  · linear_combination Real.cos (6 * κ) ^ 2 * h0 + Real.cos (6 * κ) ^ 2 * h1 + h2 + (2 / 3) * hs

/-! ## Item 4. -/

/-- **The statement that replaces `H_pump` for a closed group: every kept partner on its line.** -/
def H_line (w : Fin 3 → ℝ) : Prop := ∃ ε₀ : Branch, w = fun a => sg (br ε₀ a)

/-- Under `H_line` the kept group's beat leaks nothing, at every mode. -/
theorem one_function_on_line (w : Fin 3 → ℝ) (hl : H_line w) (k : Fin 3 → ℝ) :
    dot (thingG w (beatG k OrderBlind.subs (fun _ => colour)))
      (thingG w (beatG k OrderBlind.subs (fun _ => colour))) = 1 := by
  obtain ⟨ε₀, rfl⟩ := hl
  exact (kept_on_line_no_leak ε₀ k).2

end CIRISHolon.ClosedGroupHand
