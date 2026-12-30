/-
CIRISHolon.ClosedGroupBeat: the thing with three kept partners, one for each line, through the beat.

`ClosedGroupTurned` writes the meeting along each of the three axes for a thing and one partner.
A closed group keeps its partners, and the beat's hops run along all three lines, so the thing
meets three partners in turn and keeps all three. This file defines that state and reads the beat
along colour's axis.

THE STATE (item 1). A meeting along `e_a` with partner `a` is the step `exp(-i χ σ_a ⊗ σ_a)` on the
thing and that partner; it commutes with partner `a`'s part along its own line. So the partners
enter what the thing holds only through their along-line parts, and the thing's state is carried by
its vector in each of the eight branches `ε ∈ {±1}³` of the three partners' along-line signs,
weighted by `∏_a (1 + ε_a w_a) / 2`, `w_a` partner `a`'s part along `e_a`. In the fifteen-number
language of `Meeting.lean` the same content is the thing's three components times each product of
the partners' along-line parts, `1, z_a, z_a z_b, z_0 z_1 z_2`: `3 × 8 = 24` joint numbers (the
eight branches and the eight products are one change of basis; that change is stated here, not
proved). Those are the joint numbers that must be kept once meetings along different lines follow
one another; the count is closed under the three meetings, by construction, because a meeting along `e_a` turns each branch's vector
about `e_a` by `ε_a θ` and makes no new kind of number (`meetG`). The branch form is the
definition here. Its agreement with `Meeting`'s step is proved for one line (`meetG_agrees`,
`meetG_kept_agrees`); that it is the reduced state of the four things for meetings along different
lines is the block-diagonal form of each meeting in its partner's line, a fact about the four
things' Hilbert space, which the record does not define.

PROVED.

  The state and its meetings (items 1, 2).
  * `Branch`, `br`, `sg`, `weight`, `GState`, `meetG`, `thingG`  The eight branches, their weights,
                             the meeting along `e_a`, and the thing's vector.
  * `sum_weight`, `sum_weight_sg`  The weights add to one; the signed weights of line `a` add to
                             `w_a`.
  * `turnAbout_zero_angle'`, `turnAbout_add`, `turnAbout_neg_cos`, `turnAbout_length`  The hop's
                             turn: by zero it does nothing, angles about one axis add, and it keeps
                             the length.
  * `meetG_agrees`           From two things holding nothing between them, the group's meeting
                             along `e_a` gives the thing `ClosedGroupTurned.thingMeet`, the meeting of
                             `meetAlong`, whatever the other two partners hold.
  * `meetG_kept_agrees`      Two meetings along one line with the partner kept: the summed angle,
                             as `ClosedGroupTurned.kept_angles_add` has it.
  * `meetG_length`           Each branch keeps its length: nothing is lost from the four.

  The beat (item 3).
  * `bareBeat`, `beatG`, `flipK`, `beatG_branch`  The beat's fifteen hops in the walk's order, each a
                             meeting with that line's kept partner. In branch `ε` the beat is the
                             bare beat at the mode with each component's sign flipped by `ε`.
  * `dot_sum_smul`, `colour_part_is_branch_mean`  **Exact.** The kept group's colour part after one
                             beat is the weighted mean of the bare beat's colour return over the eight
                             sign flips of `k`.
  * `bareBeat_axis`          Along an axis, `k = κ e_a`, the bare beat is the turn about `e_a` by
                             `6 κ` (each axis takes hops of `1, 1, 2, 1, 1` half-cells).
  * `kept_axis`              So along an axis the kept group's colour part after one beat is
                             `1 - (2/3)(1 - cos 6κ)`, exactly, whatever the partners hold.
  * `G_axis`                 And `G(κ e_a) = 4 (1 - cos κ) + (1 - cos 2κ)`.
  * `kept_axis_closes`       At `κ = π / 3` the kept group's colour part is `1`, while
                             `G = 7/2`.
  * `kept_not_one_minus_xG`  **No pure number `x` gives `1 - x G` at every mode.**
  * `kept_axis_leading`      **Leading order, `x = 3`.** Along an axis with `|κ| ≤ 1/6`,
                             `|(1 - part) - 3 G| ≤ 49 κ⁴`.
  * `G_axis_lower`           `G(κ e_a) ≥ 4 κ² - (25/24) κ⁴` for `|κ| ≤ 1/2`.
  * `kept_loses_more`        Along an axis with `0 < |κ| ≤ 1/6`, the kept group's colour loss after a
                             beat exceeds the lone thing's (`letGo_beat_take_le`: at most `(2/3) G`).

  Item 5.
  * `one_function_left`      `ClosedGroup.one_function` with `H_mass` and `H_pump` still hypotheses.

THE ANSWER TO ITEM 3. Along each axis, exactly: the kept group's colour part after a beat is
`1 - (2/3)(1 - cos 6κ)`, a turn by the beat's summed angle `6κ`, which at leading order is
`1 - 3 G` against the lone thing's `1 - (2/3) G` at most; the kept group loses four and a half times
as much at leading order and gets all of it back when `6κ` is a whole turn (`κ = π/3`), which the
lone thing never does. The rate `x = 3` is neither of the survey's candidates, `1/3` and `1/sqrt 3`.

NOT IN THIS FILE. The leading coefficient off the axes (the branch mean of the bare beat's
second-order return, `1 - 18 |k|² + 6 (Σ ε_a k_a)²` averaged over the branches) is not proved; the
exact identity `colour_part_is_branch_mean` holds at every mode.
-/
import CIRISHolon.ClosedGroupTurned

namespace CIRISHolon.ClosedGroupBeat

open CIRISHolon CIRISHolon.Read CIRISHolon.Contact CIRISHolon.ClosedGroup CIRISHolon.ClosedGroupTurned

/-! ## Items 1 and 2. The thing with three kept partners. -/

/-- The three partners' along-line signs. -/
abbrev Branch := Bool × Bool × Bool

/-- Partner `a`'s sign in a branch. -/
def br (ε : Branch) : Fin 3 → Bool := ![ε.1, ε.2.1, ε.2.2]

/-- `+1` or `-1`. -/
def sg (b : Bool) : ℝ := if b then 1 else -1

/-- The weight of a branch, with `w a` partner `a`'s part along `e_a`. -/
noncomputable def weight (w : Fin 3 → ℝ) (ε : Branch) : ℝ :=
  (1 + sg (br ε 0) * w 0) / 2 * ((1 + sg (br ε 1) * w 1) / 2) * ((1 + sg (br ε 2) * w 2) / 2)

/-- The thing's vector in each branch. -/
abbrev GState := Branch → Vec

/-- **The meeting along `e_a` with partner `a` kept,** at the angle `θ`: in each branch a turn about
    `e_a` by `ε_a θ`. -/
noncomputable def meetG (a : Fin 3) (θ : ℝ) (S : GState) : GState :=
  fun ε => turnAbout a (sg (br ε a) * θ) (S ε)

/-- The thing's vector: the weighted branches. -/
noncomputable def thingG (w : Fin 3 → ℝ) (S : GState) : Vec := ∑ ε, weight w ε • S ε

theorem sum_weight (w : Fin 3 → ℝ) : ∑ ε, weight w ε = 1 := by
  simp [weight, br, sg, Fintype.sum_prod_type, Fintype.sum_bool]
  ring

theorem sum_weight_sg (w : Fin 3 → ℝ) (a : Fin 3) : ∑ ε, weight w ε * sg (br ε a) = w a := by
  fin_cases a <;> simp [weight, br, sg, Fintype.sum_prod_type, Fintype.sum_bool] <;> ring

theorem turnAbout_zero_angle' (a : Fin 3) (v : Vec) : turnAbout a 0 v = v := by
  funext i
  fin_cases a <;> fin_cases i <;> simp [turnAbout, unit, cr]

/-- Angles about one axis add. -/
theorem turnAbout_add (a : Fin 3) (α β : ℝ) (v : Vec) :
    turnAbout a α (turnAbout a β v) = turnAbout a (α + β) v := by
  funext i
  fin_cases a <;> fin_cases i <;> simp [turnAbout, unit, cr, Real.cos_add, Real.sin_add] <;> ring

/-- The turn with a sign. -/
theorem turnAbout_neg_cos (a : Fin 3) (b : Bool) (θ : ℝ) (v : Vec) (i : Fin 3) :
    turnAbout a (sg b * θ) v i
      = Real.cos θ * v i + (1 - Real.cos θ) * v a * unit a i + sg b * Real.sin θ * cr (unit a) v i := by
  cases b <;> simp [turnAbout, sg, Real.cos_neg, Real.sin_neg]

/-- The turn keeps the length. -/
theorem turnAbout_length (a : Fin 3) (φ : ℝ) (v : Vec) :
    dot (turnAbout a φ v) (turnAbout a φ v) = dot v v := by
  have h := Real.sin_sq_add_cos_sq φ
  fin_cases a <;> simp [dot, turnAbout, unit, cr]
  · linear_combination (v 1 ^ 2 + v 2 ^ 2) * h
  · linear_combination (v 0 ^ 2 + v 2 ^ 2) * h
  · linear_combination (v 0 ^ 2 + v 1 ^ 2) * h

/-- **The group's meeting is `meetAlong`'s,** from two things holding nothing between them,
    whatever the other two partners hold. -/
theorem meetG_agrees (w : Fin 3 → ℝ) (a : Fin 3) (θ : ℝ) (t : Vec) :
    thingG w (meetG a θ (fun _ => t)) = thingMeet (unit a) (w a) (Real.cos θ) (Real.sin θ) t := by
  funext i
  simp only [thingG, meetG, Finset.sum_apply, Pi.smul_apply, smul_eq_mul, turnAbout_neg_cos]
  have e : ∀ ε, weight w ε * (Real.cos θ * t i + (1 - Real.cos θ) * t a * unit a i
        + sg (br ε a) * Real.sin θ * cr (unit a) t i)
      = weight w ε * (Real.cos θ * t i + (1 - Real.cos θ) * t a * unit a i)
        + (weight w ε * sg (br ε a)) * (Real.sin θ * cr (unit a) t i) := fun ε => by ring
  simp only [e, Finset.sum_add_distrib, ← Finset.sum_mul, sum_weight, sum_weight_sg]
  simp only [thingMeet, Read.dot_unit]
  ring

/-- **Two meetings along one line, the partner kept: the summed angle.** -/
theorem meetG_kept_agrees (w : Fin 3 → ℝ) (a : Fin 3) (θ₁ θ₂ : ℝ) (t : Vec) :
    thingG w (meetG a θ₂ (meetG a θ₁ (fun _ => t)))
      = thingMeet (unit a) (w a) (Real.cos (θ₁ + θ₂)) (Real.sin (θ₁ + θ₂)) t := by
  have h : meetG a θ₂ (meetG a θ₁ (fun _ => t)) = meetG a (θ₁ + θ₂) (fun _ => t) := by
    funext ε
    simp only [meetG, turnAbout_add]
    ring_nf
  rw [h, meetG_agrees]

/-- **Each branch keeps its length.** -/
theorem meetG_length (a : Fin 3) (θ : ℝ) (S : GState) (ε : Branch) :
    dot (meetG a θ S ε) (meetG a θ S ε) = dot (S ε) (S ε) :=
  turnAbout_length a _ _

/-! ## Item 3. The beat. -/

/-- The bare beat's hops on the thing's vector, in the walk's order. -/
noncomputable def bareBeat (k : Fin 3 → ℝ) : List (Fin 3 × ℕ) → Vec → Vec
  | [], v => v
  | t :: l, v => bareBeat k l (turnAbout t.1 ((t.2 : ℝ) * k t.1) v)

/-- The beat with every partner kept: each hop a meeting with that line's partner. -/
noncomputable def beatG (k : Fin 3 → ℝ) : List (Fin 3 × ℕ) → GState → GState
  | [], S => S
  | t :: l, S => beatG k l (meetG t.1 ((t.2 : ℝ) * k t.1) S)

/-- The mode with each component's sign flipped by the branch. -/
noncomputable def flipK (ε : Branch) (k : Fin 3 → ℝ) : Fin 3 → ℝ := fun a => sg (br ε a) * k a

/-- **In each branch the kept beat is the bare beat at the flipped mode.** -/
theorem beatG_branch (k : Fin 3 → ℝ) (l : List (Fin 3 × ℕ)) (S : GState) (ε : Branch) :
    beatG k l S ε = bareBeat (flipK ε k) l (S ε) := by
  induction l generalizing S with
  | nil => rfl
  | cons t l ih =>
    simp only [beatG, bareBeat, ih, meetG, flipK]
    ring_nf

theorem dot_sum_smul (n : Vec) (f : Branch → ℝ) (v : Branch → Vec) :
    dot n (∑ ε, f ε • v ε) = ∑ ε, f ε * dot n (v ε) := by
  simp only [dot, Finset.sum_apply, Pi.smul_apply, smul_eq_mul, Finset.mul_sum,
    ← Finset.sum_add_distrib]
  apply Finset.sum_congr rfl
  intro ε _
  ring

/-- **Exact: the kept group's colour part is the branch mean of the bare beat's return.** -/
theorem colour_part_is_branch_mean (w k : Fin 3 → ℝ) :
    dot colour (thingG w (beatG k OrderBlind.subs (fun _ => colour)))
      = ∑ ε, weight w ε * dot colour (bareBeat (flipK ε k) OrderBlind.subs colour) := by
  rw [thingG, dot_sum_smul]
  simp only [beatG_branch]

/-- **Along an axis the bare beat is the turn by `6 κ`.** -/
theorem bareBeat_axis (a : Fin 3) (κ : ℝ) (v : Vec) :
    bareBeat (fun b => κ * unit a b) OrderBlind.subs v = turnAbout a (6 * κ) v := by
  fin_cases a <;>
    simp [bareBeat, OrderBlind.subs, unit, turnAbout_zero_angle', turnAbout_add] <;>
    ring_nf

theorem flipK_axis (ε : Branch) (a : Fin 3) (κ : ℝ) :
    flipK ε (fun b => κ * unit a b) = fun b => (sg (br ε a) * κ) * unit a b := by
  funext b
  simp only [flipK, unit]
  split_ifs with h
  · rw [h]; ring
  · ring

/-- **Along an axis, exactly:** the kept group's colour part after one beat is
    `1 - (2/3)(1 - cos 6κ)`, whatever the partners hold. -/
theorem kept_axis (w : Fin 3 → ℝ) (a : Fin 3) (κ : ℝ) :
    dot colour (thingG w (beatG (fun b => κ * unit a b) OrderBlind.subs (fun _ => colour)))
      = 1 - (2 / 3) * (1 - Real.cos (6 * κ)) := by
  rw [colour_part_is_branch_mean]
  have e : ∀ ε, weight w ε * dot colour (bareBeat (flipK ε (fun b => κ * unit a b))
        OrderBlind.subs colour) = weight w ε * (1 - (2 / 3) * (1 - Real.cos (6 * κ))) := by
    intro ε
    rw [flipK_axis, bareBeat_axis, hop_axis_dot colour colour_unit, colour_sq]
    congr 1
    have hc : Real.cos (6 * (sg (br ε a) * κ)) = Real.cos (6 * κ) := by
      unfold sg
      split_ifs
      · ring_nf
      · rw [show 6 * (-1 * κ) = -(6 * κ) by ring, Real.cos_neg]
    rw [hc]
    ring
  simp only [e, ← Finset.sum_mul, sum_weight, one_mul]

/-- `G` along an axis. -/
theorem G_axis (a : Fin 3) (κ : ℝ) :
    ReadLaw.G (fun b => κ * unit a b) = 4 * (1 - Real.cos κ) + (1 - Real.cos (2 * κ)) := by
  fin_cases a <;> simp [ReadLaw.G, Fin.sum_univ_three, unit]

/-- **The kept group closes.** At `κ = π / 3` its colour part is `1`; `G = 7/2`. -/
theorem kept_axis_closes (w : Fin 3 → ℝ) (a : Fin 3) :
    dot colour (thingG w (beatG (fun b => Real.pi / 3 * unit a b) OrderBlind.subs (fun _ => colour)))
      = 1 ∧ ReadLaw.G (fun b => Real.pi / 3 * unit a b) = 7 / 2 := by
  constructor
  · rw [kept_axis, show 6 * (Real.pi / 3) = 2 * Real.pi by ring, Real.cos_two_pi]
    ring
  · rw [G_axis, Real.cos_pi_div_three, show 2 * (Real.pi / 3) = 2 * Real.pi / 3 by ring, cos_third]
    norm_num

/-- **No pure number gives `1 - x G` at every mode.** -/
theorem kept_not_one_minus_xG (w : Fin 3 → ℝ) (a : Fin 3) :
    ¬ ∃ x : ℝ, ∀ κ : ℝ,
      dot colour (thingG w (beatG (fun b => κ * unit a b) OrderBlind.subs (fun _ => colour)))
        = 1 - x * ReadLaw.G (fun b => κ * unit a b) := by
  rintro ⟨x, hx⟩
  have h1 := hx (Real.pi / 3)
  rw [(kept_axis_closes w a).1, (kept_axis_closes w a).2] at h1
  have hx0 : x = 0 := by linarith
  have h2 := hx (Real.pi / 6)
  rw [kept_axis, show 6 * (Real.pi / 6) = Real.pi by ring, Real.cos_pi, hx0] at h2
  norm_num at h2

/-- `1 - cos y = y² / 2 + r` with `|r| ≤ (5/96) y⁴` for `|y| ≤ 1`. -/
theorem one_sub_cos_near (y : ℝ) (hy : |y| ≤ 1) :
    |(1 - Real.cos y) - y ^ 2 / 2| ≤ y ^ 4 * (5 / 96) := by
  have h := Real.cos_bound hy
  have e : |y| ^ 4 = y ^ 4 := by
    rw [show (4 : ℕ) = 2 * 2 from rfl, pow_mul, sq_abs, ← pow_mul]
  rw [e] at h
  rw [show (1 - Real.cos y) - y ^ 2 / 2 = -(Real.cos y - (1 - y ^ 2 / 2)) by ring, abs_neg]
  exact h

/-- **Leading order along an axis: `x = 3`.** -/
theorem kept_axis_leading (w : Fin 3 → ℝ) (a : Fin 3) (κ : ℝ) (hκ : |κ| ≤ 1 / 6) :
    |(1 - dot colour (thingG w (beatG (fun b => κ * unit a b) OrderBlind.subs (fun _ => colour))))
        - 3 * ReadLaw.G (fun b => κ * unit a b)| ≤ 49 * κ ^ 4 := by
  rw [kept_axis, G_axis]
  have ha : 0 ≤ |κ| := abs_nonneg κ
  have h6 := one_sub_cos_near (6 * κ) (by rw [abs_mul]; norm_num; linarith)
  have h1 := one_sub_cos_near κ (by linarith)
  have h2 := one_sub_cos_near (2 * κ) (by rw [abs_mul]; norm_num; linarith)
  have hk4 : 0 ≤ κ ^ 4 := by positivity
  rw [abs_le] at h6 h1 h2 ⊢
  constructor <;> nlinarith [h6.1, h6.2, h1.1, h1.2, h2.1, h2.2]

/-- A lower bound on `G` along an axis. -/
theorem G_axis_lower (a : Fin 3) (κ : ℝ) (hκ : |κ| ≤ 1 / 2) :
    4 * κ ^ 2 - (25 / 24) * κ ^ 4 ≤ ReadLaw.G (fun b => κ * unit a b) := by
  rw [G_axis]
  have h1 := one_sub_cos_near κ (by linarith [abs_nonneg κ])
  have h2 := one_sub_cos_near (2 * κ) (by rw [abs_mul]; norm_num; linarith)
  rw [abs_le] at h1 h2
  nlinarith [h1.1, h2.1]

/-- **The kept group loses more than the lone thing at leading order.** Along an axis with
    `0 < |κ| ≤ 1/6`, the kept group's colour loss after a beat exceeds the lone thing's
    (`ClosedGroupTurned.letGo_beat_take_le`, at most `(2/3) G`). -/
theorem kept_loses_more (w : Fin 3 → ℝ) (a : Fin 3) (κ : ℝ) (hκ0 : κ ≠ 0) (hκ : |κ| ≤ 1 / 6) :
    1 - dot colour (letGoReads (beatKeeps (fun b => κ * unit a b)) colour)
      < 1 - dot colour (thingG w (beatG (fun b => κ * unit a b) OrderBlind.subs (fun _ => colour))) := by
  have hc : ∀ t ∈ OrderBlind.subs, 0 ≤ Real.cos ((t.2 : ℝ) * (fun b => κ * unit a b) t.1) := by
    intro t ht
    apply Real.cos_nonneg_of_neg_pi_div_two_le_of_le
    · have hp := Real.pi_gt_three
      have hb : |(t.2 : ℝ) * (κ * unit a t.1)| ≤ 1 / 3 := by
        simp [OrderBlind.subs] at ht
        rcases ht with h | h | h | h | h | h | h | h | h | h | h | h | h | h | h <;>
          rw [h] <;> fin_cases a <;> simp [unit, abs_mul] <;> linarith
      have := (abs_le.mp hb).1
      linarith
    · have hp := Real.pi_gt_three
      have hb : |(t.2 : ℝ) * (κ * unit a t.1)| ≤ 1 / 3 := by
        simp [OrderBlind.subs] at ht
        rcases ht with h | h | h | h | h | h | h | h | h | h | h | h | h | h | h <;>
          rw [h] <;> fin_cases a <;> simp [unit, abs_mul] <;> linarith
      have := (abs_le.mp hb).2
      linarith
  have hlone := letGo_beat_take_le (fun b => κ * unit a b) hc
  have hkept := kept_axis_leading w a κ hκ
  have hG := G_axis_lower a κ (by linarith)
  have hpos : 0 < κ ^ 2 := by positivity
  have hk2 : κ ^ 2 ≤ 1 / 36 := by
    have := sq_abs κ
    nlinarith [abs_nonneg κ]
  rw [abs_le] at hkept
  have hk4 : κ ^ 4 ≤ κ ^ 2 * (1 / 36) := by
    rw [show κ ^ 4 = κ ^ 2 * κ ^ 2 by ring]
    exact mul_le_mul_of_nonneg_left hk2 hpos.le
  have hk := hkept.1
  clear hkept hc hk2 hκ hκ0
  generalize dot colour (letGoReads (beatKeeps (fun b => κ * unit a b)) colour) = Y at hlone ⊢
  generalize dot colour (thingG w
    (beatG (fun b => κ * unit a b) OrderBlind.subs (fun _ => colour))) = X at hk ⊢
  generalize ReadLaw.G (fun b => κ * unit a b) = G at hk hG hlone
  linarith only [hk, hk4, hpos, hG, hlone]

/-! ## Item 5. -/

/-- **`one_function`, `H_mass` and `H_pump` still hypotheses.** -/
theorem one_function_left {ι : Type*} [Fintype ι] [DecidableEq ι] (m a : (Fin 3 → ℝ) → ℝ)
    (H_mass : ∀ k, m k = ReadLaw.G k / 3)
    (H_pump : ∀ k,
      a k = (OrderBlind.subs.map (fun t => lossChance colour t.1 ((t.2 : ℝ) * k t.1))).sum)
    (s : ℂ) (k : Fin 3 → ℝ) :
    m k = a k ∧ a k = ReadLaw.G k / 3 ∧
      MirrorCarrier.carrier ((s • 1 : Matrix ι ι ℂ)) (s • 1) (m k / 2)
        = s • MirrorCarrier.mix (a k) :=
  one_function_stands (ι := ι) m a H_mass H_pump s k

end CIRISHolon.ClosedGroupBeat
