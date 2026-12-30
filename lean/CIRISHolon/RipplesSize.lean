/-
CIRISHolon.RipplesSize: the ripples' size under holonomics' write rule
(campaign 117; `conformance/omega/RIPPLES_SIZE_NOTE.md`).

This file is the frame-one algebra: the holder, one bit's shift and the size for a bit whole at the first frame. The
write frame is `RipplesWrite`'s: built in thirds, the bit is whole at frame `9` for every tier, and the size there is
this file's `A_1 / 9^4`.

Holonomics (ruled 2026-12-13): a record is written whole into its cell, at every scale. Under the whole on the ladder
(`RipplesTilt.wholeOnLadder`) the size is `A = (y / ln 3)^2 q M u^2 / ln 3`, with `y` the pivot's count of scales
(`ln K1` plus the window's centroid), `q` a read's variance, `M` the reads behind a tier's outcome and `u` the shift of
one read at each scale.

The write rule. A tier's outcome is written at the frame its cell first holds the whole record for that scale. By the
cone (`cone_frames`, H0) no frame after the first correlates the pivot's scale before it re-enters the horizon, so the
record of every scale above the horizon is the first frame's: every tier is written at the first frame, none singled
out. There the holder of records over a region is the horizon (the ruling's third instance, a quarter nat per Planck
area): the first frame's Hubble cell, radius `2` cells of `a` Planck lengths, holding `S = pi (2a)^2` nats. One
outcome is one bit written whole (`ReadWidth.weights_half`): `q = 1/4`, `M = 1`. Its shift: a bit added whole to a
holder of `S` nats whose record is its area moves the holder's scale by `ln 2 / (2 S)`.

PROVED:

  * `holder_at_cell`    With `a^2 = 16 ln 2 / 9` (the cell, `ClosedGroup.cell_sixteen_third`), `pi (2a)^2 = 64 pi ln 2 / 9`.
  * `bit_shift_at_cell` So one bit shifts the scale by `u = ln 2 / (2 S) = 9 / (128 pi)`.
  * `size_closed`       `A = 81 y^2 / (65536 pi^2 (ln 3)^3)` at `q = 1/4`, `M = 1`.
  * `size_window`       With `64.02 ≤ y ≤ 64.05`: `0.38 < A < 0.52`.
  * `many_reads`        With every bit of the holder a read (`M = S / ln 2`), `M u^2 = ln 2 / (4 S)`.

Hypotheses, each named on its theorem: `ha` the cell's square; `hy` the window on `y`. The record constructs `a` from
`cell_of_sixteen` and `y = 62.411 + 1.6255` from `ln K1` and W-SHARP's centroid (`RipplesTilt.window_ns`).
-/
import Mathlib.Tactic
import Mathlib.Analysis.SpecialFunctions.Log.Basic
import Mathlib.Analysis.Complex.ExponentialBounds
import Mathlib.Analysis.Real.Pi.Bounds

namespace CIRISHolon.RipplesSize

open Real

/-- The ripples' size under the whole on the ladder. -/
noncomputable def size (y q M u : ℝ) : ℝ := (y / Real.log 3) ^ 2 * q * M * u ^ 2 / Real.log 3

/-- **The holder at the first frame.** The Hubble cell of radius `2 a` holds `pi (2a)^2 = 64 pi ln 2 / 9` nats. -/
theorem holder_at_cell (a : ℝ) (ha : a ^ 2 = 16 * Real.log 2 / 9) :
    π * (2 * a) ^ 2 = 64 * π * Real.log 2 / 9 := by
  have : (2 * a) ^ 2 = 4 * a ^ 2 := by ring
  rw [this, ha]; ring

/-- **One bit's shift.** `ln 2 / (2 S)` at `S = 64 pi ln 2 / 9` is `9 / (128 pi)`. -/
theorem bit_shift_at_cell (a : ℝ) (ha : a ^ 2 = 16 * Real.log 2 / 9) :
    Real.log 2 / (2 * (π * (2 * a) ^ 2)) = 9 / (128 * π) := by
  rw [holder_at_cell a ha]
  have h2 : Real.log 2 ≠ 0 := (Real.log_pos (by norm_num)).ne'
  have hp : π ≠ 0 := Real.pi_ne_zero
  field_simp; ring

/-- **The size in closed form.** At `q = 1/4`, `M = 1`, `u = 9 / (128 pi)`. -/
theorem size_closed (y : ℝ) :
    size y (1 / 4) 1 (9 / (128 * π)) = 81 * y ^ 2 / (65536 * π ^ 2 * (Real.log 3) ^ 3) := by
  have hl : Real.log 3 ≠ 0 := (Real.log_pos (by norm_num)).ne'
  have hp : π ≠ 0 := Real.pi_ne_zero
  unfold size; field_simp; ring

theorem log3_gt_one : 1 < Real.log 3 := by
  rw [Real.lt_log_iff_exp_lt (by norm_num)]
  have := Real.exp_one_lt_d9; linarith

theorem log3_lt : Real.log 3 < 1.1 := by
  rw [Real.log_lt_iff_lt_exp (by norm_num)]
  have h1 := Real.exp_one_gt_d9
  have h2 := Real.quadratic_le_exp_of_nonneg (show (0 : ℝ) ≤ 0.1 by norm_num)
  have hsplit : Real.exp 1.1 = Real.exp 1 * Real.exp 0.1 := by rw [← Real.exp_add]; norm_num
  rw [hsplit]
  have h0 : (0 : ℝ) < Real.exp 0.1 := Real.exp_pos _
  nlinarith

/-- **The number.** With `64.02 ≤ y ≤ 64.05`, `0.38 < A < 0.52`. -/
theorem size_window (y : ℝ) (hy1 : 64.02 ≤ y) (hy2 : y ≤ 64.05) :
    0.38 < size y (1 / 4) 1 (9 / (128 * π)) ∧ size y (1 / 4) 1 (9 / (128 * π)) < 0.52 := by
  rw [size_closed]
  have hl1 := log3_gt_one
  have hl2 := log3_lt
  have hp1 := Real.pi_gt_d2
  have hp2 := Real.pi_lt_d2
  have hL3 : 1 < Real.log 3 ^ 3 := by nlinarith [pow_lt_pow_left₀ hl1 (by norm_num) (by norm_num : (3 : ℕ) ≠ 0)]
  have hL3' : Real.log 3 ^ 3 < 1.331 := by
    have h0 : 0 < Real.log 3 := by linarith
    have := pow_lt_pow_left₀ hl2 h0.le (by norm_num : (3 : ℕ) ≠ 0)
    norm_num at this ⊢; linarith
  have hd : 0 < 65536 * π ^ 2 * Real.log 3 ^ 3 := by positivity
  constructor
  · rw [lt_div_iff₀ hd]
    have hpi2 : π ^ 2 < 9.9225 := by nlinarith
    have : 65536 * π ^ 2 * Real.log 3 ^ 3 < 65536 * 9.9225 * 1.331 := by
      have hp0 : 0 < π ^ 2 := by positivity
      have hl0 : 0 < Real.log 3 ^ 3 := by linarith
      nlinarith [mul_lt_mul'' hpi2 hL3' hp0.le hl0.le]
    nlinarith
  · rw [div_lt_iff₀ hd]
    have hpi2 : 9.8596 < π ^ 2 := by nlinarith
    have : 65536 * 9.8596 * 1 < 65536 * π ^ 2 * Real.log 3 ^ 3 := by
      nlinarith [mul_lt_mul'' hpi2 hL3 (by norm_num) (by norm_num)]
    nlinarith

/-- **Every bit a read.** With `M = S / ln 2` reads of shift `ln 2 / (2 S)`, `M u^2 = ln 2 / (4 S)`. -/
theorem many_reads (S : ℝ) (hS : 0 < S) :
    (S / Real.log 2) * (Real.log 2 / (2 * S)) ^ 2 = Real.log 2 / (4 * S) := by
  have h2 : Real.log 2 ≠ 0 := (Real.log_pos (by norm_num)).ne'
  field_simp; ring

end CIRISHolon.RipplesSize
