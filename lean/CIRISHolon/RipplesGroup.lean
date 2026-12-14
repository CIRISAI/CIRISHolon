/-
CIRISHolon.RipplesGroup: the closed group keeps its record at every beat, so the whole on the ladder is the walk's
(campaign 117; `conformance/omega/FIRST_RIPPLES_NOTE.md`).

The spine's object is the closed group of three colours, read together (`ClosedGroup`), never the lone word. A lone
member's beat turns its flavour vector by a third of a turn and reads it; along the read's axis it keeps
`cos (2 pi / 3) = -1/2` of what it had, the same `-1/2` a frame the lone walker's spin channel gives
(`engine/crates/holon-closure/tests/ripples_channel.rs`): so the lone member's reads forget from one scale to the
next, and a sum of them over `j` scales grows as `j` (CHAIN, `RipplesTilt.chain_variance`). The group's beat turns by
the three thirds' sum, a whole turn, and leaves the read's axis alone (`ClosedGroup.thirds_group_kept`): its channel
has eigenvalue one on the record. So the group's record is the same at every beat, every scale reads one record, the
covariance between any two scales is the whole variance, and the `j` shifts of one record add: `j^2` (WHOLE, `p = 2`).

PROVED:

  * `lone_axis_third`        A lone member with the read's axis across `z` keeps `-1/2` of it along the axis in one
                             beat, at every keep `e`.
  * `group_record_every_beat` The closed group's beat, taken any number of times, leaves the read's axis alone.
  * `group_axis_one`         Along the read's axis the group keeps all of it at every beat: eigenvalue one.
  * `one_record_shift`       Outcomes that are one record read at every scale (`o i = o 0`) shift a tier-`j` block by
                             `wholeOnLadder j u * o 0`, which is `j u o 0`.
  * `one_record_variance`    One record at every scale: every pair of the `j` scales covaries by the whole `u^2 q`, so
                             the block's variance is `j^2 (u^2 q)`: the whole on the ladder, `p = 2`.
  * `group_gives_whole`      So the closed group's reads give the whole on the ladder's variance, and the tilt
                             `-2 / x` with running `-2 / x^2` (`RipplesTilt.tilt_whole`).

The hypotheses each theorem uses are stated on it: a unit read axis off `z` (`dot n n = 1`, `¬ (n 0 = 0 ∧ n 1 = 0)`),
across `z` for the lone member's `-1/2` (`n 2 = 0`), and for the tilt `0 < x`. The record constructs the group as
`ClosedGroup` does: three alike members at a third of a turn each, carried through the beat together and read once.
-/
import Mathlib.Tactic
import CIRISHolon.ClosedGroup
import CIRISHolon.RipplesTilt

namespace CIRISHolon.RipplesGroup

open CIRISHolon.Read CIRISHolon.Contact CIRISHolon.ClosedGroup CIRISHolon.RipplesTilt Finset

/-- **A lone member forgets.** With the read's axis a unit vector across `z`, one beat at a third of a turn keeps
`-1/2` of the axis along it, at every keep `e`. -/
theorem lone_axis_third (n : Vec) (hn : dot n n = 1) (hz : n 2 = 0) (e : ℝ) (i : Fin 3) :
    dot n (beat n e (third i) n) = -1 / 2 := by
  have hxy : n 0 * n 0 + n 1 * n 1 = 1 := by
    have := hn; simp only [dot, hz] at this; linarith
  have hc : Real.cos (third i) = -1 / 2 := by simp only [third, cos_third]
  simp only [beat, CIRISHolon.Read.read, dot, turnZ_zero', turnZ_one, turnZ_two, hz]
  rw [hc]
  have hDv : n 0 * (-1 / 2 * n 0 - Real.sin (third i) * n 1) + n 1 * (Real.sin (third i) * n 0 + -1 / 2 * n 1)
      = -1 / 2 := by linear_combination (-1 / 2 : ℝ) * hxy
  linear_combination (e + (1 - e) * (n 0 * n 0 + n 1 * n 1)) * hDv + (1 - e) * (-1 / 2) * hxy

/-- **The group keeps its record at every beat.** -/
theorem group_record_every_beat (n : Vec) (hn : dot n n = 1) (hoff : ¬ (n 0 = 0 ∧ n 1 = 0)) (e : ℝ) (k : ℕ) :
    (groupBeat n e third)^[k] n = n :=
  Function.iterate_fixed (thirds_group_kept n hn hoff e).1 k

/-- **Eigenvalue one on the record.** Along the read's axis the group keeps all of it, beat after beat. -/
theorem group_axis_one (n : Vec) (hn : dot n n = 1) (hoff : ¬ (n 0 = 0 ∧ n 1 = 0)) (e : ℝ) (k : ℕ) :
    dot n ((groupBeat n e third)^[k] n) = 1 := by
  rw [group_record_every_beat n hn hoff e k]; exact hn

/-- **One record at every scale shifts the block by the whole on the ladder.** -/
theorem one_record_shift (j : ℕ) (u : ℝ) (o : ℕ → ℝ) (ho : ∀ i, o i = o 0) :
    ∑ i ∈ range j, u * o i = wholeOnLadder j u * o 0 := by
  simp only [ho, wholeOnLadder, sum_mul]

/-- **One record at every scale: every pair of scales covaries by the whole.** With the covariance of scales `i`
and `k` equal to the whole `u^2 q` for every pair, the block's variance is `j^2 (u^2 q)`. -/
theorem one_record_variance (j : ℕ) (u q : ℝ) (c : ℕ → ℕ → ℝ) (hc : ∀ i k, c i k = u ^ 2 * q) :
    ∑ i ∈ range j, ∑ k ∈ range j, c i k = (j : ℝ) ^ 2 * (u ^ 2 * q) := by
  simp only [hc, sum_const, card_range, nsmul_eq_mul]; ring

/-- **The closed group gives the whole on the ladder.** Its record is kept at every beat (eigenvalue one), so one
record is read at every scale, the block's variance is `j^2 (u^2 q)`, which is the whole on the ladder's, and the
tilt is `-2 / x` with running `-2 / x^2`. -/
theorem group_gives_whole (n : Vec) (hn : dot n n = 1) (hoff : ¬ (n 0 = 0 ∧ n 1 = 0)) (e : ℝ)
    (j : ℕ) (u q c x : ℝ) (hx : 0 < x) :
    (∀ k : ℕ, dot n ((groupBeat n e third)^[k] n) = 1) ∧
    (∑ _i ∈ range j, ∑ _k ∈ range j, (u ^ 2 * q) = (wholeOnLadder j u) ^ 2 * q) ∧
    HasDerivAt (fun l : ℝ => Real.log c + 2 * Real.log (-l)) (-2 / x) (-x) := by
  refine ⟨group_axis_one n hn hoff e, ?_, (tilt_whole c x hx).1⟩
  rw [one_record_variance j u q (fun _ _ => u ^ 2 * q) (fun _ _ => rfl), wholeOnLadder_variance]

end CIRISHolon.RipplesGroup
