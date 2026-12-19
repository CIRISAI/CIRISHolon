/-
CIRISHolon.ReadTime: a word's step count is its read time on the walk (CLEAN_PAPER.md Definition 1.11; GAPS 4).

`StraightLine.Word`'s docstring notes that the record (`FRAME_SIXTEEN1_RESULTS.md`) counts `j = 3 - stepCount` and so
"the record and this file call opposite bits 'before the read'". This file settles it from the definitions.

THE READ TIME. A read after `m` of the beat's frames sits at place `5 m` of the fifteen hops; the first `5 m` hops are
the walk's first `m` frames (`readPlace_frames`). By `StraightLine.charge_is_read_place`, a word's charge is
`b + F_O(5 m) - 1`, with `F_O` the share a closed group of three colours holds at the read place.

PROVED (no sorry, no new axiom):
  * `orbitShare_frames`   wherever the turn is not zero, the closed group holds `m/3` after `m` frames, `m ≤ 3`.
  * `readPlace_frames`    the hops before the read place `5 m` are the walk's first `m` frames (`StraightLine.frames`).
  * `step_count_is_read_time`   for every word and every momentum that turns, the one `m ≤ 3` at which the word's
                          charge is `b + F_O(5 m) - 1` is `stepCount w`, the number of its first three bits that are
                          `true` (plus).
  * `record_j_after_read` the record's `j = 3 - stepCount w` is never that `m`: it is the number of `false` (minus)
                          bits, the frames AFTER the read, and the charge is `b - j/3` in it.

THE CONVENTION THE DEFINITIONS GIVE: a `true` (plus) step bit is a frame before the read; `stepCount` is the number of
frames before the read. The record's `j` counts the frames after it. The charges agree (`record_j_after_read`, last
clause); only the reading of `j` as "before the read" is the opposite of the definitions.
-/
import CIRISHolon.StraightLine

namespace CIRISHolon.ReadTime

open CIRISHolon.StraightLine

/-- The read place of a word: five hops for each frame before the read. -/
def readPlace (w : Word) : ℕ := 5 * stepCount w

theorem stepCount_le (w : Word) : stepCount w ≤ 3 := by
  rcases w with ⟨a, b, c, d, e⟩
  cases a <;> cases b <;> cases c <;> simp [stepCount]

/-- After `m` frames the closed group of three colours holds `m/3` of the beat. -/
theorem orbitShare_frames (k : Axis → ℝ) (hk : Phi k ≠ 0) :
    ∀ m : ℕ, m ≤ 3 → orbitShare k (5 * m) = (m : ℝ) / 3 := by
  intro m hm
  interval_cases m
  · simp [orbitShare_zero]
  · simpa using orbitShare_five k hk
  · simpa using orbitShare_ten k hk
  · simpa using orbitShare_fifteen k hk

/-- **The hops before the read place `5 m` are the walk's first `m` frames.** -/
theorem readPlace_frames : ∀ m : ℕ, m ≤ 3 → beat.take (5 * m) = frames m := by
  intro m hm
  interval_cases m <;> decide

/-- **A word's step count is its read time.** For every momentum that turns and every word, the read after `m ≤ 3`
    frames gives the word its charge, `6 Q = 6 (b + F_O(5 m) - 1)`, exactly when `m` is `stepCount w`, the number of
    its first three bits that are plus; and the hops before that read are the walk's first `stepCount w` frames. -/
theorem step_count_is_read_time (k : Axis → ℝ) (hk : Phi k ≠ 0) (w : Word) :
    (∀ m : ℕ, m ≤ 3 →
      ((charge6 w : ℝ) = 6 * ((w.2.2.2.1.toNat : ℝ) + orbitShare k (5 * m) - 1) ↔ m = stepCount w)) ∧
    beat.take (readPlace w) = frames (stepCount w) := by
  refine ⟨fun m hm => ?_, readPlace_frames _ (stepCount_le w)⟩
  rw [charge_is_read_place k hk w, orbitShare_frames k hk m hm, orbitShare_frames k hk _ (stepCount_le w)]
  constructor
  · intro h
    have : (stepCount w : ℝ) = m := by linarith
    exact_mod_cast this.symm
  · intro h; rw [h]

/-- **The record's `j` counts the frames after the read.** `j = 3 - stepCount w` is the number of minus bits among the
    first three (the step count of the flipped word), it is never the read time, and the charge is `b - j/3` in it. -/
theorem record_j_after_read (k : Axis → ℝ) (hk : Phi k ≠ 0) (w : Word) :
    3 - stepCount w = stepCount (flipWord w) ∧
    3 - stepCount w ≠ stepCount w ∧
    (charge6 w : ℝ) ≠ 6 * ((w.2.2.2.1.toNat : ℝ) + orbitShare k (5 * (3 - stepCount w)) - 1) ∧
    (charge6 w : ℝ) = 6 * ((w.2.2.2.1.toNat : ℝ) - ((3 - stepCount w : ℕ) : ℝ) / 3) := by
  have hle := stepCount_le w
  refine ⟨(other_parity.2 w).2.2.2.symm, by omega, ?_, ?_⟩
  · intro h
    have := ((step_count_is_read_time k hk w).1 (3 - stepCount w) (by omega)).1 h
    omega
  · rw [charge_is_read_place k hk w, orbitShare_frames k hk _ hle]
    push_cast [hle]
    ring

end CIRISHolon.ReadTime
