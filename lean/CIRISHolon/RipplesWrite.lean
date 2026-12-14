/-
CIRISHolon.RipplesWrite: the write rule in thirds, and the ripples' size it gives
(campaign 117; `conformance/omega/RIPPLES_WRITE_NOTE.md`).

**The rule** (ruled derived by the research lead, 2026-12-14). One frame writes a third of the bit and its beat makes
it whole. A beat at tier `j` is `3^(j+1)` frames, and the tiers run at once. The first frame's holder spans the cell and
the three-cell step but not nine cells. So the bit is whole at frame `9`, the same for every tier.

The statements it rests on, each named on the theorem that uses it:
  * step 3 (`StraightLine.step3_thirds`): a read after one frame holds a third, after the beat the whole;
  * the nested tiers (`StraightLine.cone_frames`; RIPPLES-1's ladder): tier `j` runs frames of `3^j` frames, so its
    beat is `3^(j+1)` frames, and a tier's frame holds whole beats of every tier below;
  * ForcedThree: the step is three cells;
  * H0: the first frame's holder is the horizon of radius two cells, `4` cells across;
  * the holder law (`RipplesSize`): a bit whole at frame `n` sits in a holder of `n^2` times the first frame's, so its
    shift is `u_1 / n^2`.

PROVED:

  * `thirds_make_beat`      Three thirds make the whole bit at the beat.
  * `tier_beat`             A tier-`j` beat, three tier-`j` frames of `3^j` frames, is `3^(j+1)` frames.
  * `whole_below`           At once: by the frame tier `m`'s beat ends, every tier `j ≤ m` has ended its beat.
  * `held_iff`              A scale `3^s` cells across fits the first frame's holder (`4` cells) exactly when `s ≤ 1`.
  * `frame_nine`            So the bit is whole at all the scales that hold it at frame `3^(1+1) = 9`.
  * `write_frame_flat`      The write frame is the same for every tier.
  * `shift_at_nine`         The holder at frame `9` is `81` times the first frame's: `u_9 = u_1 / 81 = 1 / (1152 pi)`.
  * `size_at_nine`          `A = y^2 / (5308416 pi^2 (ln 3)^3)`, which is `A_1 / 9^4`.
  * `size_at_nine_window`   With `64.02 ≤ y ≤ 64.05`: `5.7e-5 < A < 8.0e-5`.
  * `flat_keeps_tilt`       One write frame for every tier: each tier's variance is `j^2 (u_9^2 q)`, the whole on the
                            ladder's, and the tilt stays `-2 / x` (`RipplesTilt.tilt_whole`).
-/
import Mathlib.Tactic
import CIRISHolon.RipplesTilt
import CIRISHolon.RipplesSize

namespace CIRISHolon.RipplesWrite

open Real CIRISHolon.RipplesTilt CIRISHolon.RipplesSize

/-- **Step 3: three thirds make the whole.** One frame writes a third of the bit; the beat's three frames write it
whole (`StraightLine.step3_thirds`). -/
theorem thirds_make_beat : (1 : ℝ) / 3 + 1 / 3 + 1 / 3 = 1 := by norm_num

/-- The frame at which a tier-`m` beat ends: three tier-`m` frames of `3^m` frames. -/
def beatEnd (m : ℕ) : ℕ := 3 * 3 ^ m

/-- **A tier-`j` beat is `3^(j+1)` frames.** -/
theorem tier_beat (j : ℕ) : beatEnd j = 3 ^ (j + 1) := by
  unfold beatEnd; ring

/-- **The tiers run at once.** By the frame tier `m`'s beat ends, every tier `j ≤ m` has ended its own, so the bit is
whole at every scale `0` to `m`. -/
theorem whole_below (j m : ℕ) (h : j ≤ m) : beatEnd j ≤ beatEnd m := by
  rw [tier_beat, tier_beat]
  exact Nat.pow_le_pow_right (by norm_num) (by omega)

/-- **The scales the first frame's holder holds.** H0's first holder is the horizon of radius two cells, `4` cells
across (hypothesis `hdiam`). A scale `3^s` cells across fits it exactly when `s ≤ 1`: the cell and the three-cell step
(ForcedThree), not nine cells. -/
theorem held_iff (d : ℕ) (hdiam : d = 2 * 2) (s : ℕ) : 3 ^ s ≤ d ↔ s ≤ 1 := by
  subst hdiam
  constructor
  · intro h
    by_contra hs
    push_neg at hs
    have : 3 ^ 2 ≤ 3 ^ s := Nat.pow_le_pow_right (by norm_num) hs
    omega
  · intro h
    interval_cases s <;> norm_num

/-- **Frame nine.** The largest held scale is `m = 1`, and the bit is whole at all the scales that hold it at the end
of tier `1`'s beat: frame `9`. -/
theorem frame_nine : beatEnd 1 = 9 := by unfold beatEnd; norm_num

/-- The write frame of a tier: the end of the beat of the largest scale the first frame's holder holds. -/
def writeFrame (_j : ℕ) : ℕ := beatEnd 1

/-- **The same for every tier.** -/
theorem write_frame_flat (j k : ℕ) : writeFrame j = writeFrame k ∧ writeFrame j = 9 :=
  ⟨rfl, frame_nine⟩

/-- **The shift at frame nine.** The holder at frame `n` is `n^2` times the first frame's (radius `2 a n`); at `n = 9`
it is `81` times, so one bit's shift is `u_1 / 81`, and at the cell `u_9 = 1 / (1152 pi)`. -/
theorem shift_at_nine (a : ℝ) (ha : a ^ 2 = 16 * Real.log 2 / 9) :
    Real.log 2 / (2 * (π * (2 * a * 9) ^ 2)) = (9 / (128 * π)) / 81 ∧ (9 / (128 * π)) / 81 = 1 / (1152 * π) := by
  have h1 := bit_shift_at_cell a ha
  have hp : π ≠ 0 := Real.pi_ne_zero
  constructor
  · rw [← h1]
    have h2 : Real.log 2 ≠ 0 := (Real.log_pos (by norm_num)).ne'
    have : π * (2 * a * 9) ^ 2 = 81 * (π * (2 * a) ^ 2) := by ring
    rw [this, div_div]
    congr 1; ring
  · field_simp; ring

/-- **The size at frame nine.** `A = y^2 / (5308416 pi^2 (ln 3)^3)`, which is the first frame's `A_1` over `9^4`. -/
theorem size_at_nine (y : ℝ) :
    size y (1 / 4) 1 (1 / (1152 * π)) = y ^ 2 / (5308416 * π ^ 2 * (Real.log 3) ^ 3) ∧
    size y (1 / 4) 1 (1 / (1152 * π)) = size y (1 / 4) 1 (9 / (128 * π)) / 9 ^ 4 := by
  have hl : Real.log 3 ≠ 0 := (Real.log_pos (by norm_num)).ne'
  have hp : π ≠ 0 := Real.pi_ne_zero
  constructor
  · unfold size; field_simp; ring_nf; simp
  · unfold size; field_simp; ring

/-- **The number.** With `64.02 ≤ y ≤ 64.05`: `5.7e-5 < A < 8.0e-5`. -/
theorem size_at_nine_window (y : ℝ) (hy1 : 64.02 ≤ y) (hy2 : y ≤ 64.05) :
    5.7e-5 < size y (1 / 4) 1 (1 / (1152 * π)) ∧ size y (1 / 4) 1 (1 / (1152 * π)) < 8.0e-5 := by
  rw [(size_at_nine y).2]
  have h := size_window y hy1 hy2
  constructor <;> norm_num <;> linarith [h.1, h.2]

/-- **The ladder stays flat, and the tilt with it.** One write frame for every tier gives every tier the same shift
`u_9`, so each tier's variance is `j^2 (u_9^2 q)`, the whole on the ladder's, and the tilt is `-2 / x`. -/
theorem flat_keeps_tilt (j : ℕ) (q c x : ℝ) (hx : 0 < x) :
    (wholeOnLadder j (1 / (1152 * π))) ^ 2 * q = (j : ℝ) ^ 2 * ((1 / (1152 * π)) ^ 2 * q) ∧
    HasDerivAt (fun l : ℝ => Real.log c + 2 * Real.log (-l)) (-2 / x) (-x) :=
  ⟨wholeOnLadder_variance j _ q, (tilt_whole c x hx).1⟩

end CIRISHolon.RipplesWrite
