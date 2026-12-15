/-
CIRISHolon.EndToEndShort: the chain in seven links (`conformance/unify/END_TO_END_SHORT.md`).

One theorem, `short_chain`, states each link from the file that proves it. Its two hypotheses are named:
  * `rows : NuThirdRead.Rows`, NU-DOSE-1 amendment 8's read (link 6, read on the kernel);
  * `ruled : EndToEnd.Ruled`, the principles the research lead ruled (link 7, as the ledger carries them).
Three small statements are arithmetic proved here, each named on the page: `coefficient` and `price_form` (link 5, on K10's
corner shares written as fractions) and `rule_at_turns` (link 6). What links 5 and 6 owe is on the page.
-/
import CIRISHolon.EndToEnd
import CIRISHolon.CubeWalk
import CIRISHolon.ReadStack
import CIRISHolon.NuThirdRead
import CIRISHolon.NuWeakRead
import CIRISHolon.ConeCount
import CIRISHolon.WalkCPT

namespace CIRISHolon.EndToEndShort

open CIRISHolon CIRISHolon.StraightLine

/-- **Link 5, the coefficient.** K10's three moving corner orbits at `-80/9`, `8`, `-8/3` (words) sum to `-32/9`; with the
    partners, `3/2` of it over `24 pi^2` is `2 / (9 pi^2)`. -/
theorem coefficient :
    (-80 / 9 + 8 - 8 / 3 : ℝ) = -32 / 9 ∧
    (3 / 2 : ℝ) * (32 / 9) = 16 / 3 ∧
    (16 / 3 : ℝ) / (24 * Real.pi ^ 2) = 2 / (9 * Real.pi ^ 2) := by
  have hp : Real.pi ^ 2 ≠ 0 := by positivity
  refine ⟨by norm_num, by norm_num, ?_⟩
  field_simp; ring

/-- **Link 5, the record's table.** `ConeCount`'s shares for the three orbits sum to `-35556` (units `1e-4`), within `1e-4`
    of `-32/9`. -/
theorem table_shares :
    ConeCount.W 3 + ConeCount.W 4 + ConeCount.W 5 = -35556 ∧
    |(-35556 : ℝ) / 10000 - (-32 / 9)| < 1e-4 := by
  refine ⟨by decide, ?_⟩
  rw [abs_lt]; constructor <;> norm_num

/-- **Link 5, the price's form.** The coefficient times `ln 3`, less `1/(24 pi^2)`, is `(16 ln 3 - 3) / (72 pi^2)`. -/
theorem price_form :
    2 / (9 * Real.pi ^ 2) * Real.log 3 - 1 / (24 * Real.pi ^ 2) = (16 * Real.log 3 - 3) / (72 * Real.pi ^ 2) := by
  have hp : Real.pi ^ 2 ≠ 0 := by positivity
  field_simp; ring

/-- **Link 6, the rule at the reader's turns.** `v = tan (pi/4 - theta)` at `theta = pi/12, pi/4, pi/2` (one frame, one beat,
    two beats on a kept reader) is `1/sqrt 3`, `0`, `-1`, and the rule there gives `12 + 6 sqrt 3`, `4`, `1`. -/
theorem rule_at_turns :
    Real.tan (Real.pi / 4 - Real.pi / 12) = 1 / Real.sqrt 3 ∧
    Real.tan (Real.pi / 4 - Real.pi / 4) = 0 ∧
    Real.tan (Real.pi / 4 - Real.pi / 2) = -1 ∧
    Locks.ruleMass (Real.tan (Real.pi / 4 - Real.pi / 12)) = 12 + 6 * Real.sqrt 3 ∧
    Locks.ruleMass (Real.tan (Real.pi / 4 - Real.pi / 4)) = 4 ∧
    Locks.ruleMass (Real.tan (Real.pi / 4 - Real.pi / 2)) = 1 := by
  have h1 : Real.tan (Real.pi / 4 - Real.pi / 12) = 1 / Real.sqrt 3 := by
    rw [show Real.pi / 4 - Real.pi / 12 = Real.pi / 6 by ring, Real.tan_pi_div_six]
  have h2 : Real.tan (Real.pi / 4 - Real.pi / 4) = 0 := by rw [sub_self, Real.tan_zero]
  have h3 : Real.tan (Real.pi / 4 - Real.pi / 2) = -1 := by
    rw [show Real.pi / 4 - Real.pi / 2 = -(Real.pi / 4) by ring, Real.tan_neg, Real.tan_pi_div_four]
  refine ⟨h1, h2, h3, ?_, ?_, ?_⟩
  · rw [h1]; exact Locks.rule_third
  · rw [h2]; exact Locks.rule_second
  · rw [h3]; exact Locks.rule_lightest

/-- **The chain in seven links.** -/
theorem short_chain (rows : NuThirdRead.Rows) (ruled : EndToEnd.Ruled) :
    -- 1. one cell a frame: the top speed
    Step1 ∧
    -- 2. a frame crosses one cell corner to corner; a beat, three cells on the corner line; three directions alike;
    --    three copies of every word
    (∀ r : Fin 3, CubeWalk.pos (5 * r.val + 5) = CubeWalk.pos (5 * r.val) + fun _ => 2) ∧
    CubeWalk.pos 15 = (fun _ => 2 * 3) ∧ Step2 ∧
    (∀ (q₁ q₂ q₃ : ℤ) (j : Fin 3),
      Drive.frame Drive.walkTurn (q₁ + (j : ℤ) * 32) (q₂ + (j : ℤ) * 32) (q₃ + (j : ℤ) * 32)
        = Drive.frame Drive.walkTurn q₁ q₂ q₃) ∧
    -- 3. a quarter turn is one bit; three turns of pi/12 on a kept reader make it; charge in thirds; antimatter
    ReadWidth.overlap (ReadWidth.record (Real.pi / 4) 1) (ReadWidth.record (Real.pi / 4) (-1)) = 0 ∧
    ((3 : ℝ) * (Real.pi / 12) = Real.pi / 4 ∧
      ReadWidth.overlap (ReadWidth.record ((3 : ℕ) * (Real.pi / 12)) 1)
        (ReadWidth.record ((3 : ℕ) * (Real.pi / 12)) (-1)) = 0) ∧
    Step3 ∧
    (∀ θ : ℝ, WalkCPT.cpt (WalkCPT.readOp ClosedGroup.colour ClosedGroup.colour_unit θ * WalkCPT.travelOp)⁻¹
      = WalkCPT.travelOp * WalkCPT.readOp ClosedGroup.colour ClosedGroup.colour_unit θ) ∧
    -- 4. the eight corners where a frame turns nothing; the sixteen; their squared charge 16/3; the beat's 36
    (∀ s : Forced.State, NuWeakRead.walkOf (NuWeakRead.kCorner s) (frame 0) = ⟨NuWeakRead.cornerSign s, 0, 0, 0⟩) ∧
    Fintype.card {w : Word // Allowed w} = 16 ∧
    Whole.sumOver (fun q _ => q * q) = 16 / 3 ∧
    ∑ i : Fin 10, ConeCount.count i = 36 ∧
    -- 5. the coefficient and the price's form, arithmetic; the record's table within 1e-4 (owed: one object, 44, 128)
    ((3 / 2 : ℝ) * (32 / 9) = 16 / 3 ∧ (16 / 3 : ℝ) / (24 * Real.pi ^ 2) = 2 / (9 * Real.pi ^ 2)) ∧
    ConeCount.W 3 + ConeCount.W 4 + ConeCount.W 5 = -35556 ∧
    2 / (9 * Real.pi ^ 2) * Real.log 3 - 1 / (24 * Real.pi ^ 2) = (16 * Real.log 3 - 3) / (72 * Real.pi ^ 2) ∧
    -- 6. the rule at the reader's turns, the gap ratio, the kernel's read (owed: the speed is the tangent, 118)
    (Locks.ruleMass (Real.tan (Real.pi / 4 - Real.pi / 12)) = 12 + 6 * Real.sqrt 3 ∧
      Locks.ruleMass (Real.tan (Real.pi / 4 - Real.pi / 4)) = 4 ∧
      Locks.ruleMass (Real.tan (Real.pi / 4 - Real.pi / 2)) = 1) ∧
    (33.36 < Locks.gapRatio ∧ Locks.gapRatio < 33.362) ∧
    (rows.deltaT < -rows.barT ∧ rows.deltaW < -rows.barW) ∧
    -- 7. the ledger's chain: 8 pi as the share of one act, light's 3/16, the first frame's fill; the dark energy's count
    --    of frames is Step11
    (4 * Real.pi / ForceWhole.coupling ClosedGroup.colour 0 ruled.actAngle = 8 * Real.pi ∧
      ruled.lightCoupling = 3 / 16) ∧
    Step11 ∧
    (ruled.fillDeficit 0 = 1 ∧ ruled.fillDeficit 1 = 2 / 3 ∧ ruled.fillDeficit 2 = 1 / 3) := by
  obtain ⟨r1, r2, r3, r4, r5, r6⟩ := rule_at_turns
  obtain ⟨_, c2, c3⟩ := coefficient
  obtain ⟨f0, f1, f2, _⟩ := EndToEnd.fill_ruled ruled
  refine ⟨step1_one_cell_per_frame, fun r => (CubeWalk.frame_in_cell r).2.2.2, CubeWalk.beat_three_cells.1,
    step2_three_frames_one_beat,
    fun q₁ q₂ q₃ j => ForcedThree.three_copies Drive.walk_adds Drive.walk_period32 q₁ q₂ q₃ j,
    ReadWidth.quarter_turn, ReadStack.kept_three_thirds, step3_thirds, WalkCPT.antiparticle_frame_walk,
    NuWeakRead.corner_frame, Tower.sixteen, Whole.charge_sq, ConeCount.count_36,
    ⟨c2, c3⟩, table_shares.1, price_form, ⟨r4, r5, r6⟩, Locks.gapRatio_bounds, NuThirdRead.takes_with rows,
    ⟨(EndToEnd.force_coupling ruled).2.1, (EndToEnd.light_coupling ruled).1⟩,
    straight_line.2.2.2.2.2.2.2.2.2.2.1, ⟨f0, f1, f2⟩⟩

end CIRISHolon.EndToEndShort
