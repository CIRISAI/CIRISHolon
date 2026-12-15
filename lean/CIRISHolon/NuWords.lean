/-
CIRISHolon.NuWords: which corner, and so which word, each of the rule's five rows sits at.

The record reads a word at a corner of the zone, every momentum `0` or `pi` (`Forced.forced_iff`, `Forced.corner_phase`:
at a corner the frame's cosine is `+-1`). The rule's rows are returning patterns of paper 2: fast (periods 8, 16, 32, two
momenta in `{0, pi}` and the third `2 pi a / 2^f`), at rest (period 4, two momenta `pi/2`), period 3 or 6 (one momentum in
`{0, pi}`, two odd multiples of `pi/4`). The members used on the record: fast `(0, +-pi/8, 0)`, third `(pi/4, +-pi/4, 0)`,
rest `(pi/2, k, pi/2)`.

PROVED.
  * `corner_unit`        At every corner the frame's cosine is `1` or `-1`.
  * `fast_cos`, `third_cos`, `rest_cos`
                         The rows' cosines: `cos (pi/8)`, strictly between `0` and `1`; `1/2`; `0`. Each is the same for the
                         member with the read and the member against it.
  * `rows_off_corners`   **No row of the rule sits at a corner**: each row's cosine differs from every corner's.
  * `heavy_off_free`     In particular the first orbit's member with the read (`g = 0`) is not the all-`pi` corner, where the
                         charge-free word is read (`NuFourth.free_word`).

VERDICT. The rule's rows are not corners, and the record's reading of words is at corners: no theorem on the record gives a
row its word. `NuFourth`'s step (the fourth at the neutrino's corner) has no footing for the rows: the mirror fixes every
corner, but the third and the fourth are not at one. The heavy state of the rule (`g = 0`) is a fast returning pattern, not
the charge-free word; the record holds no map from it to that word.
-/
import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
import Mathlib.Tactic
import CIRISHolon.Forced

namespace CIRISHolon.NuWords

open CIRISHolon CIRISHolon.StraightLine CIRISHolon.Forced

theorem corner_unit (n : Axis → Bool) :
    frameCos (corner n 0) (corner n 1) (corner n 2) = 1 ∨
    frameCos (corner n 0) (corner n 1) (corner n 2) = -1 := by
  rw [corner_phase]
  rcases neg_one_pow_eq_or ℝ (pis n) with h | h <;> simp [h]

theorem fast_cos (s : ℝ) (hs : s = 1 ∨ s = -1) :
    frameCos 0 (s * (Real.pi / 8)) 0 = Real.cos (Real.pi / 8) ∧
    0 < Real.cos (Real.pi / 8) ∧ Real.cos (Real.pi / 8) < 1 := by
  have hp := Real.pi_pos
  refine ⟨?_, ?_, ?_⟩
  · rcases hs with rfl | rfl <;> simp [frameCos, Real.cos_neg]
  · apply Real.cos_pos_of_mem_Ioo; constructor <;> linarith
  · rw [← Real.cos_zero]
    apply Real.cos_lt_cos_of_nonneg_of_le_pi_div_two (le_refl 0) (by linarith) (by linarith)

theorem third_cos (s : ℝ) (hs : s = 1 ∨ s = -1) :
    frameCos (Real.pi / 4) (s * (Real.pi / 4)) 0 = 1 / 2 := by
  have h2 : Real.sqrt 2 ^ 2 = 2 := Real.sq_sqrt (by norm_num)
  rcases hs with rfl | rfl <;>
  · simp only [frameCos, one_mul, neg_one_mul, Real.cos_neg, Real.cos_zero, mul_one, Real.cos_pi_div_four]
    nlinarith [h2]

theorem rest_cos (k : ℝ) : frameCos (Real.pi / 2) k (Real.pi / 2) = 0 := by
  simp [frameCos, Real.cos_pi_div_two]

/-- **No row of the rule sits at a corner.** -/
theorem rows_off_corners (n : Axis → Bool) (s : ℝ) (hs : s = 1 ∨ s = -1) (k : ℝ) :
    frameCos 0 (s * (Real.pi / 8)) 0 ≠ frameCos (corner n 0) (corner n 1) (corner n 2) ∧
    frameCos (Real.pi / 4) (s * (Real.pi / 4)) 0 ≠ frameCos (corner n 0) (corner n 1) (corner n 2) ∧
    frameCos (Real.pi / 2) k (Real.pi / 2) ≠ frameCos (corner n 0) (corner n 1) (corner n 2) := by
  obtain ⟨hf, hf0, hf1⟩ := fast_cos s hs
  have ht := third_cos s hs
  have hr := rest_cos k
  rcases corner_unit n with hc | hc <;> rw [hc] <;> refine ⟨?_, ?_, ?_⟩ <;>
    first
    | (rw [hf]; intro h; linarith)
    | (rw [ht]; norm_num)
    | (rw [hr]; norm_num)

/-- The all-`pi` corner, where the charge-free word is read. -/
def allPi : Axis → Bool := fun _ => true

/-- **The heavy state is not the charge-free corner.** -/
theorem heavy_off_free :
    frameCos 0 (1 * (Real.pi / 8)) 0 ≠ frameCos (corner allPi 0) (corner allPi 1) (corner allPi 2) :=
  (rows_off_corners allPi 1 (Or.inl rfl) 0).1

end CIRISHolon.NuWords
