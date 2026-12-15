/-
TurnBreak: the walk's own breakings of the copies' turn, and which of them the beat bit carries (campaigns 131 and 135;
`conformance/unify/TURN_BREAK_NOTE.md`).

The copies sit at `k + (2 pi / 3) J (1, 1, 1)`. A sub-step of size `s` on axis `a` turns by `k_a s / 2`, so moving one
copy turns it by `pi J s / 3` more: a sign `(-1)^J` for `s = 3` and nothing for `s = 6`.

What is proved:

* `frame_axis_six`: in each of the beat's three frames, the sizes on every axis add to 6 (roles `a b c b a`, sizes
  `3 3 6 3 3`), so a whole frame carries the copy sign `(-1)^(2 J) = 1` on every axis: a frame commutes with the copies'
  move. `first_step_odd`: a read after the frame's first sub-step sees the sign `(-1)^J` (size 3): the six copies' parity.
* `even_no_first_order`: a function even in `k_0` has zero derivative at `k_0 = 0`. On a mirror mode the beat's phase is
  even in `k_0`, so a turn on axis 0 moves the copies' phases at second order only.
* `quadratic_ladder_ties`: the second-order phases `beta (J^2 - 6 J)` tie at `J = 1, 5` and at `J = 2, 4` (the mirror
  pairs), and take the four values `0, -5 beta, -8 beta, -9 beta` with weights `1, 2, 2, 1`.
* `quadratic_ladder_var`: their variance under equal weights is `329/36 beta^2`; four times it, the even levels' sum in
  units of `beta^2 / Gamma_h`, is `329/9`.
* `beat_bit_is_a_beat`: the beat bit names the beat a word is read in; at a steady schedule the read of beat `k + 15 b`
  is the read of beat `k` (`EndToEnd.steady_words_one_read` with fifteen steps a beat), so every breaking above, being a
  property of the walk, the read's place or the turn, is one and the same for the up and the down word.
-/
import Mathlib

namespace CIRISHolon.TurnBreak

/-- The beat's fifteen sub-steps, frame `f` taking the axes in the roles `a b c b a` turned `f` places, sizes `3 3 6 3 3`. -/
def subs : List (Fin 3 × ℕ) :=
  [(0, 3), (1, 3), (2, 6), (1, 3), (0, 3),
   (1, 3), (2, 3), (0, 6), (2, 3), (1, 3),
   (2, 3), (0, 3), (1, 6), (0, 3), (2, 3)]

/-- The sizes on axis `a` in frame `f` (sub-steps `5 f .. 5 f + 4`). -/
def frameSize (f a : Fin 3) : ℕ :=
  ((subs.drop (5 * f.val)).take 5).foldl (fun acc p => if p.1 = a then acc + p.2 else acc) 0

/-- **Every frame gives every axis size 6**, so a whole frame carries the copy sign `(-1)^(2J) = 1` on each axis. -/
theorem frame_axis_six : ∀ f a : Fin 3, frameSize f a = 6 := by decide

/-- The copy sign a sub-step of size `s` carries for copy `J`: `(-1)^(s/3 * J)`. -/
def copySign (s J : ℕ) : ℤ := (-1) ^ (s / 3 * J)

/-- **A whole frame commutes with the copies' move** on each axis: the signs of its sub-steps on that axis multiply to 1. -/
theorem frame_commutes (J : ℕ) : copySign 3 J * copySign 3 J = 1 ∧ copySign 6 J = 1 := by
  unfold copySign
  constructor
  · rw [← pow_add]; norm_num
  · norm_num

/-- **A read after the frame's first sub-step sees the six copies' parity** `(-1)^J`. -/
theorem first_step_odd (J : ℕ) : copySign 3 J = (-1) ^ J := by
  unfold copySign; norm_num

/-- **An even function has no first order at zero.** -/
theorem even_no_first_order (f : ℝ → ℝ) (hf : ∀ x, f (-x) = f x) : deriv f 0 = 0 := by
  have h : deriv (fun x => f (-x)) 0 = -deriv f (-0) := deriv_comp_neg f 0
  have hfun : (fun x => f (-x)) = f := funext hf
  rw [hfun, neg_zero] at h
  linarith

/-- The second-order phases on a mirror mode. -/
def quad (β : ℝ) (J : ℕ) : ℝ := β * ((J : ℝ) ^ 2 - 6 * J)

/-- **The quadratic ladder ties the mirror pairs** and takes four values. -/
theorem quadratic_ladder_ties (β : ℝ) :
    quad β 1 = quad β 5 ∧ quad β 2 = quad β 4 ∧
    quad β 0 = 0 ∧ quad β 1 = -5 * β ∧ quad β 2 = -8 * β ∧ quad β 3 = -9 * β := by
  unfold quad; norm_num
  exact ⟨by ring, by ring, by ring⟩

/-- **Its variance under equal weights** is `329/36 beta^2`, so four times it is `329/9 beta^2`. -/
theorem quadratic_ladder_var (β : ℝ) :
    (∑ J ∈ Finset.range 6, quad β J ^ 2) / 6 - ((∑ J ∈ Finset.range 6, quad β J) / 6) ^ 2 = 329 / 36 * β ^ 2 ∧
    4 * (329 / 36 * β ^ 2) = 329 / 9 * β ^ 2 := by
  constructor
  · simp only [Finset.sum_range_succ, Finset.sum_range_zero, quad]; push_cast; ring
  · ring

/-- **The beat bit is a beat.** At a steady schedule the read of step `k + 15 b` is the read of step `k`, so the up word,
read in the next beat, and the down word, read in this one, take one read. -/
theorem beat_bit_is_a_beat {Y : Type} (R : ℕ → Y → Y) (hs : ∀ k, R (k + 15) = R k) (k b : ℕ) :
    R (k + 15 * b) = R k := by
  induction b with
  | zero => simp
  | succ b ih => rw [show k + 15 * (b + 1) = (k + 15 * b) + 15 by ring, hs, ih]

end CIRISHolon.TurnBreak
