/-
CIRISHolon.NuStep9: step 9's read (the share of its own turn a pattern has finished) on the rule's rows.

Step 9 (`StraightLine.step9_charge_between_reads`): a pattern read at place `p` of the beat answers with
`share k p = cum k p / Phi k`, `cum` the turn done before the read (`gturn ⟨a, n⟩ = 1 - cos (n k_a)`); a lone word does not hold
a third; the group of three read together holds `1/3` and `2/3` wherever `Phi k != 0`.

PROVED.
  * `fast_turn`, `third_turn`, `rest_turn`   Each row turns: `Phi != 0` (the rows are off the origin).
  * `fast_share`      The fast rows `(0, +-pi/8, 0)`, read alone after one frame: `1 / (3 + cos (pi/8))`.
  * `third_share`     The period-3-or-6 rows `(pi/4, +-pi/4, 0)`: `(6 - sqrt 2) / 17`.
  * `mirror_share`    For every pattern, the member against the read (`k1 -> -k1`) reads the same share after one frame
                      and the same whole turn as the member with it: step 9 does not tell the two apart.
  * `rows_group_thirds` Every row's group of three reads `1/3` after one frame and `2/3` after two.

VERDICT. Step 9 reaches every row (each turns). It gives the member with the read and the member against it the same share
(`mirror_share`), and every row the same group thirds (`rows_group_thirds`). It reads the electric charge's place in the
beat; it does not read weak isospin. So it does not remove the fourth and does not fix which rows the weak force reads.
-/
import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
import Mathlib.Tactic
import CIRISHolon.StraightLine

namespace CIRISHolon.NuStep9

open CIRISHolon CIRISHolon.StraightLine

/-- A row's momentum `(k0, k1, k2)`. -/
noncomputable def row (k0 k1 k2 : ℝ) : Axis → ℝ := ![k0, k1, k2]

theorem fast_turn (s : ℝ) (hs : s = 1 ∨ s = -1) : Phi (row 0 (s * (Real.pi / 8)) 0) ≠ 0 := by
  rw [Ne, Phi_eq_zero_iff]
  intro h
  have h1 := h 1
  simp only [row, Matrix.cons_val_one, Matrix.cons_val_zero] at h1
  have hp := Real.pi_pos
  have hlt : Real.cos (Real.pi / 8) < 1 := by
    rw [← Real.cos_zero]
    exact Real.cos_lt_cos_of_nonneg_of_le_pi_div_two (le_refl 0) (by linarith) (by linarith)
  rcases hs with rfl | rfl
  · simp only [one_mul] at h1; linarith
  · simp only [neg_one_mul, Real.cos_neg] at h1; linarith

theorem third_turn (s : ℝ) (_hs : s = 1 ∨ s = -1) : Phi (row (Real.pi / 4) (s * (Real.pi / 4)) 0) ≠ 0 := by
  rw [Ne, Phi_eq_zero_iff]
  intro h
  have h0 := h 0
  simp only [row, Matrix.cons_val_zero, Real.cos_pi_div_four] at h0
  have h2 : Real.sqrt 2 < 2 := by nlinarith [Real.sq_sqrt (show (0:ℝ) ≤ 2 by norm_num), Real.sqrt_nonneg 2]
  linarith

theorem rest_turn (k : ℝ) : Phi (row (Real.pi / 2) k (Real.pi / 2)) ≠ 0 := by
  rw [Ne, Phi_eq_zero_iff]
  intro h
  have h0 := h 0
  simp only [row, Matrix.cons_val_zero, Real.cos_pi_div_two] at h0
  norm_num at h0

theorem fast_share (s : ℝ) (hs : s = 1 ∨ s = -1) :
    share (row 0 (s * (Real.pi / 8)) 0) 5 = 1 / (3 + Real.cos (Real.pi / 8)) := by
  have hc0 : 0 < Real.cos (Real.pi / 8) := by
    apply Real.cos_pos_of_mem_Ioo; constructor <;> linarith [Real.pi_pos]
  have hc1 : Real.cos (Real.pi / 8) < 1 := by
    rw [← Real.cos_zero]
    exact Real.cos_lt_cos_of_nonneg_of_le_pi_div_two (le_refl 0) (by linarith [Real.pi_pos]) (by linarith [Real.pi_pos])
  have key : ∀ c : ℝ, 0 < c → c < 1 →
      (2 * (1 - c)) / (4 * (1 - c) + 2 * (1 - c ^ 2)) = 1 / (3 + c) := by
    intro c h0 h1
    rw [div_eq_div_iff (by nlinarith) (by linarith)]
    ring
  rw [share, cum_five, Phi_eq]
  rcases hs with rfl | rfl <;>
  · simp only [row, Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.head_cons, Matrix.cons_val_two,
      Matrix.tail_cons, one_mul, neg_one_mul, Real.cos_neg, Real.cos_zero, mul_zero]
    rw [← key _ hc0 hc1]
    congr 1 <;> ring

theorem third_share (s : ℝ) (hs : s = 1 ∨ s = -1) :
    share (row (Real.pi / 4) (s * (Real.pi / 4)) 0) 5 = (6 - Real.sqrt 2) / 17 := by
  have h2 : Real.sqrt 2 ^ 2 = 2 := Real.sq_sqrt (by norm_num)
  have hlt : Real.sqrt 2 < 2 := by nlinarith [Real.sqrt_nonneg 2]
  rw [share, cum_five, Phi_eq]
  rcases hs with rfl | rfl <;>
  · simp only [row, Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.head_cons, Matrix.cons_val_two,
      Matrix.tail_cons, one_mul, neg_one_mul, Real.cos_neg, Real.cos_zero, mul_zero, Real.cos_pi_div_four]
    rw [div_eq_div_iff (by nlinarith) (by norm_num)]
    nlinarith [h2]

/-- **The member against the read reads the same as the member with it.** -/
theorem mirror_share (k0 k1 k2 : ℝ) :
    cum (row k0 (-k1) k2) 5 = cum (row k0 k1 k2) 5 ∧ Phi (row k0 (-k1) k2) = Phi (row k0 k1 k2) := by
  constructor
  · rw [cum_five, cum_five]
    simp [row, Real.cos_neg]
  · rw [Phi_eq, Phi_eq]
    simp [row, Real.cos_neg]

theorem rows_group_thirds (s : ℝ) (hs : s = 1 ∨ s = -1) (k : ℝ) :
    orbitShare (row 0 (s * (Real.pi / 8)) 0) 5 = 1 / 3 ∧ orbitShare (row 0 (s * (Real.pi / 8)) 0) 10 = 2 / 3 ∧
    orbitShare (row (Real.pi / 4) (s * (Real.pi / 4)) 0) 5 = 1 / 3 ∧
    orbitShare (row (Real.pi / 4) (s * (Real.pi / 4)) 0) 10 = 2 / 3 ∧
    orbitShare (row (Real.pi / 2) k (Real.pi / 2)) 5 = 1 / 3 ∧ orbitShare (row (Real.pi / 2) k (Real.pi / 2)) 10 = 2 / 3 :=
  ⟨orbitShare_five _ (fast_turn s hs), orbitShare_ten _ (fast_turn s hs),
   orbitShare_five _ (third_turn s hs), orbitShare_ten _ (third_turn s hs),
   orbitShare_five _ (rest_turn k), orbitShare_ten _ (rest_turn k)⟩

end CIRISHolon.NuStep9
