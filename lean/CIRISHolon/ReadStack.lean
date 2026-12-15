/-
CIRISHolon.ReadStack: how three frames' reads stack, on one kept reader and on a fresh reader each frame
(campaign 118; `conformance/unify/READ_STACK.md`).

THE READ (`ReadWidth`). The walker meets a reader bit in `|0>` through a turn `θ` about `A ⊗ σ_x`, `A^2 = 1`; on the
eigenvalue `a = ±1` of `A` the reader is left in `record θ a = (cos θ, -i a sin θ)`; the two records overlap by
`cos 2θ` (`ReadWidth.record_overlap`), and one bit is written whole exactly when that overlap is `0`
(`ReadWidth.one_bit_iff`, `quarter_turn`).

PROVED.
  Kept reader (one reader across the beat, each frame's read turns it further).
  * `turn_step`           A further read of turn `θ` on a reader left at `record θ' a` leaves it at `record (θ + θ') a`.
  * `kept_stack`          So `n` reads of turn `θ` on one reader are one read of turn `n θ`: overlap `cos (2 n θ)`.
  * `kept_three_thirds`   Three turns of `π/12` give overlap `0`: one bit whole at the beat.
  Fresh reader (a new reader bit each frame, as NU-DOSE-1's channel A).
  * `fresh_two`           The records of two readers overlap by the product of their overlaps.
  * `fresh_three_thirds`  Three frames at a third of the turn leave overlap `(cos (π/6))^3 = 3 sqrt 3 / 8`, not `0`; in the
                          weight measure, three frames at `1/3` leave `(2/3)^3 = 8/27` unwritten and `19/27` written.
  The window and the table.
  * `thirds_in_window`    A frame's third of the bit, `1 - sqrt 3 / 2` (turn) and `1/3` (weight), each lies strictly inside
                          NU-DOSE-1's window, `0.0056998` to `0.6242268`.
  * `stack_table`         With the kernel's sign at both as the run's rows (`NuThirdRead.Rows`, NU-DOSE-1 amendment 8):
                          `s = 1` and the table through `NuOrder.with_table`.
-/
import CIRISHolon.ReadWidth
import CIRISHolon.NuThirdRead

namespace CIRISHolon.ReadStack

open Complex CIRISHolon.ReadWidth

/-- One further read of turn `θ` on the reader, on the eigenvalue `a`: the turn `exp(-i a θ σ_x)`. -/
noncomputable def turnBy (θ a : ℝ) (v : Fin 2 → ℂ) : Fin 2 → ℂ :=
  ![(Real.cos θ : ℂ) * v 0 - I * a * Real.sin θ * v 1, -I * a * Real.sin θ * v 0 + (Real.cos θ : ℂ) * v 1]

/-- **A further read turns the kept reader further.** -/
theorem turn_step (θ θ' a : ℝ) (ha : a ^ 2 = 1) : turnBy θ a (record θ' a) = record (θ + θ') a := by
  have hc : ((a : ℂ)) ^ 2 = 1 := by exact_mod_cast ha
  funext i
  fin_cases i
  · simp only [turnBy, record, Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.head_cons, Fin.zero_eta,
      Real.cos_add, Complex.ofReal_sub, Complex.ofReal_mul]
    linear_combination ((Real.sin θ : ℂ) * Real.sin θ' * (a : ℂ) ^ 2) * Complex.I_sq
      - ((Real.sin θ : ℂ) * Real.sin θ') * hc
  · simp only [turnBy, record, Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.head_cons, Fin.mk_one,
      Real.sin_add, Complex.ofReal_add, Complex.ofReal_mul]
    ring

/-- **The kept reader stacks turns**: `n` reads of turn `θ` leave the reader at `record (n θ) a`, overlap `cos (2 n θ)`. -/
theorem kept_stack (θ : ℝ) (n : ℕ) :
    overlap (record (n * θ) 1) (record (n * θ) (-1)) = (Real.cos (2 * (n * θ)) : ℂ) :=
  record_overlap (n * θ)

/-- **Three thirds of the quarter turn make one bit whole on a kept reader.** -/
theorem kept_three_thirds :
    (3 : ℝ) * (Real.pi / 12) = Real.pi / 4 ∧
    overlap (record ((3 : ℕ) * (Real.pi / 12)) 1) (record ((3 : ℕ) * (Real.pi / 12)) (-1)) = 0 := by
  have e : ((3 : ℕ) : ℝ) * (Real.pi / 12) = Real.pi / 4 := by push_cast; ring
  refine ⟨by ring, ?_⟩
  rw [e]; exact quarter_turn

/-- The overlap of the joint records of two readers. -/
noncomputable def overlap2 (u1 u2 v1 v2 : Fin 2 → ℂ) : ℂ := ∑ i, ∑ j, star (u1 i * u2 j) * (v1 i * v2 j)

/-- **Fresh readers multiply their overlaps.** -/
theorem fresh_two (u1 u2 v1 v2 : Fin 2 → ℂ) : overlap2 u1 u2 v1 v2 = overlap u1 v1 * overlap u2 v2 := by
  simp only [overlap2, overlap, Fin.sum_univ_two, star_mul']
  ring

/-- **Three frames at a third on a fresh reader each frame do not make the bit whole.** -/
theorem fresh_three_thirds :
    Real.cos (Real.pi / 6) ^ 3 = 3 * Real.sqrt 3 / 8 ∧ 3 * Real.sqrt 3 / 8 ≠ 0 ∧
    ((2 : ℝ) / 3) ^ 3 = 8 / 27 ∧ 1 - ((2 : ℝ) / 3) ^ 3 = 19 / 27 := by
  have h3 : Real.sqrt 3 ^ 2 = 3 := Real.sq_sqrt (by norm_num)
  have hp : 0 < Real.sqrt 3 := by positivity
  refine ⟨?_, by positivity, by norm_num, by norm_num⟩
  rw [Real.cos_pi_div_six]
  have : Real.sqrt 3 ^ 3 = 3 * Real.sqrt 3 := by rw [pow_succ, h3]
  rw [div_pow, this]; norm_num

/-- **A frame's third, in either measure, lies strictly inside NU-DOSE-1's window.** -/
theorem thirds_in_window :
    (0.0056998 : ℝ) < 1 - Real.sqrt 3 / 2 ∧ 1 - Real.sqrt 3 / 2 < 0.6242268 ∧
    (0.0056998 : ℝ) < 1 / 3 ∧ (1 / 3 : ℝ) < 0.6242268 :=
  NuThirdRead.both_in_window

/-- **The table.** With the kernel's sign at a frame's third as the run's rows: `s = 1`, the third with the read at
    `12 + 6 sqrt 3`, the lightest against at `1`, the second at `4`, gap ratio `33.36` to `33.362`. -/
theorem stack_table (r : NuThirdRead.Rows) :
    NuThirdRead.sign r = 1 ∧
    NuOrder.matterRead (NuThirdRead.sign r * (1 / Real.sqrt 3)) = 12 + 6 * Real.sqrt 3 ∧
    Locks.ruleMass (NuOrbits.Row.cpt NuOrbits.Row.fastWith).v = 1 ∧
    NuOrder.matterRead 0 = 4 ∧
    33.36 < Locks.gapRatio ∧ Locks.gapRatio < 33.362 := by
  obtain ⟨h1, -, h3, h4, h5, h6, h7, -⟩ := NuThirdRead.third_read_table r
  exact ⟨h1, h5, h3, h4, h6, h7⟩

end CIRISHolon.ReadStack
