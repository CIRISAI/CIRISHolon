/-
CIRISHolon.HeldValues: the three held waves of paper 3, every value.

The proposition is `p:values` of paper 3 (`archive/2026-12-15f/papers/3/beat_thirds.tex`). Its waves are
`A = (π/4, π/2, -π/4)`, `B = (π/2, π/4, 3π/4)`, `C = (π/2, -3π/4, -π/4)`: `StraightLine.modeA`, `modeB`,
`modeC`. Its `Φ(k)` and `F_k(p)` are `StraightLine.Phi` and `StraightLine.share`: `Phi_eq` is the paper's
`Φ(k) = 4 Σ (1 - c_j) + 2 Σ (1 - c_j²)`, with the same `k`.

The turns and the shares at places 2 and 5 are proved one by one in `StraightLine` (`Phi_modeA` to
`share_modeC_five`). This file puts them in one statement and adds what the paper says beside them:

  * `three_held_waves`       the three turns, the six shares, and none of the three at place 5 is `1/3`.
  * `share_five_irrational`  the three shares at place 5 are irrational, the paper's reason.
  * `startedBeat_periodic`   a momentum moved by whole turns gives the same started beat, which carries the
                             three waves onto `HeldPatterns`' grid of `π/4`.
  * `held_at_two_only`       each of the three is held at place 2 of the beat and at no other place
                             (computed in the paper).
-/
import Mathlib.NumberTheory.Real.Irrational
import CIRISHolon.StraightLine
import CIRISHolon.HeldPatterns

namespace CIRISHolon.HeldValues

open CIRISHolon.StraightLine CIRISHolon.HeldPatterns Real

/-- **The three waves are the paper's.** -/
theorem modes_eq :
    modeA = ![π / 4, π / 2, -(π / 4)] ∧ modeB = ![π / 2, π / 4, 3 * π / 4] ∧
    modeC = ![π / 2, -(3 * π / 4), -(π / 4)] := by
  refine ⟨?_, ?_, ?_⟩ <;> (funext a; fin_cases a <;> rfl)

/-- **The three held waves** (paper 3, `p:values`), every value. -/
theorem three_held_waves :
    (Phi modeA = 16 - 4 * Real.sqrt 2 ∧ Phi modeB = 16 ∧ Phi modeC = 16) ∧
    (share modeA 2 = 1 / 8 ∧ share modeB 2 = (4 - Real.sqrt 2) / 32 ∧
      share modeC 2 = (4 + Real.sqrt 2) / 32) ∧
    (share modeA 5 = (18 + Real.sqrt 2) / 56 ∧ share modeB 5 = (5 - Real.sqrt 2) / 16 ∧
      share modeC 5 = (5 + Real.sqrt 2) / 16) ∧
    (share modeA 5 ≠ 1 / 3 ∧ share modeB 5 ≠ 1 / 3 ∧ share modeC 5 ≠ 1 / 3) :=
  ⟨⟨Phi_modeA, Phi_modeB, Phi_modeC⟩, ⟨share_modeA_two, share_modeB_two, share_modeC_two⟩,
    ⟨share_modeA_five, share_modeB_five, share_modeC_five⟩, no_single_third⟩

/-- **The three shares at place 5 are irrational.** -/
theorem share_five_irrational :
    Irrational (share modeA 5) ∧ Irrational (share modeB 5) ∧ Irrational (share modeC 5) := by
  have h2 := irrational_sqrt_two
  rw [share_modeA_five, share_modeB_five, share_modeC_five]
  refine ⟨?_, ?_, ?_⟩
  · exact_mod_cast (h2.natCast_add 18).div_natCast (m := 56) (by norm_num)
  · exact_mod_cast (h2.natCast_sub 5).div_natCast (m := 16) (by norm_num)
  · exact_mod_cast (h2.natCast_add 5).div_natCast (m := 16) (by norm_num)

/-! ## Where the three are held -/

/-- A turn of the beat about an axis sees its angle up to whole turns. -/
theorem rotTurn_periodic (a : Axis) (θ : ℝ) (n : ℕ) (z : ℤ) (q : Turn) :
    rotTurn a ((n : ℝ) * (θ + z * (2 * π))) q = rotTurn a ((n : ℝ) * θ) q := by
  have e : (n : ℝ) * (θ + z * (2 * π)) = (n : ℝ) * θ + ((n * z : ℤ) : ℝ) * (2 * π) := by
    push_cast; ring
  have hc : Real.cos ((n : ℝ) * (θ + z * (2 * π))) = Real.cos ((n : ℝ) * θ) := by
    rw [e, Real.cos_add_int_mul_two_pi]
  have hs : Real.sin ((n : ℝ) * (θ + z * (2 * π))) = Real.sin ((n : ℝ) * θ) := by
    rw [e, Real.sin_add_int_mul_two_pi]
  fin_cases a <;> simp only [rotTurn, hc, hs]

/-- **Whole turns do not change the started beat.** -/
theorem startedBeat_periodic (k : Axis → ℝ) (z : Axis → ℤ) (p : ℕ) :
    startedBeat (fun a => k a + z a * (2 * π)) p = startedBeat k p := by
  have hb : beatTurn (fun a => k a + z a * (2 * π)) = beatTurn k := by
    rw [beatTurn_eq_frames, beatTurn_eq_frames, wave_frame_zero_full, wave_frame_one_full,
      wave_frame_two_full, wave_frame_zero_full, wave_frame_one_full, wave_frame_two_full]
    simp only [Real.cos_add_int_mul_two_pi, Real.sin_add_int_mul_two_pi]
  have hf : (fun (q : Turn) (s : SubStep) =>
        rotTurn s.axis ((s.size : ℝ) * (k s.axis + z s.axis * (2 * π))) q)
      = fun q s => rotTurn s.axis ((s.size : ℝ) * k s.axis) q := by
    funext q s
    exact rotTurn_periodic s.axis (k s.axis) s.size (z s.axis) q
  rw [startedBeat_foldl, startedBeat_foldl, hb, hf]

theorem heldAt_periodic (k : Axis → ℝ) (z : Axis → ℤ) (p : Fin 15) :
    HeldAt (fun a => k a + z a * (2 * π)) p ↔ HeldAt k p := by
  unfold HeldAt
  rw [startedBeat_periodic]

theorem modeA_grid : (fun a => modeA a + (![0, 0, 1] a : ℤ) * (2 * π)) = grid8 (vec8 (1, 2, 7)) := by
  funext a
  fin_cases a <;> simp [modeA, grid8, vec8] <;> ring

theorem modeB_grid : (fun a => modeB a + (![0, 0, 0] a : ℤ) * (2 * π)) = grid8 (vec8 (2, 1, 3)) := by
  funext a
  fin_cases a <;> simp [modeB, grid8, vec8] <;> ring

theorem modeC_grid : (fun a => modeC a + (![0, 1, 1] a : ℤ) * (2 * π)) = grid8 (vec8 (2, 5, 7)) := by
  funext a
  fin_cases a <;> simp [modeC, grid8, vec8] <;> ring

/-- **Each of the three is held at place 2 of the beat and at no other place.** -/
theorem held_at_two_only (p : Fin 15) :
    (HeldAt modeA p ↔ p = 2) ∧ (HeldAt modeB p ↔ p = 2) ∧ (HeldAt modeC p ↔ p = 2) := by
  rw [← heldAt_periodic modeA ![0, 0, 1], ← heldAt_periodic modeB ![0, 0, 0],
    ← heldAt_periodic modeC ![0, 1, 1], modeA_grid, modeB_grid, modeC_grid,
    heldAt_iff_Z2, heldAt_iff_Z2, heldAt_iff_Z2]
  revert p
  decide +kernel

end CIRISHolon.HeldValues
