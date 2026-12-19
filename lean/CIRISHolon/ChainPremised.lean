/-
CIRISHolon.ChainPremised: Proposition 3.13 (`ShortChain2.short_chain_read`) and the restatement part of Theorem 2.25
(`ShortChain2.short_chain_of_2`, word for word `EndToEndShort.short_chain`) with their measured rows and their rulings as
named premises.

The originals take the structures `NuThirdRead.Rows` (four measured numbers, each with its value as a field) and
`EndToEnd.Ruled` (the ruled principles). Only seven fields are used: the four rows and three of the rulings
(`act_fills`, `light_whole`, `fill_is_record`). This file states the same conclusions as implications: for ANY values,
if each premise holds then the conclusion holds. The implications take no input; the measured values and the rulings
enter only as the named premises, each docstring naming its source. The originals are not edited; each is recovered
below as the instance at the structures' fields (`*_recovered`, one line, the statement read from the original by
`type_of%`, so nothing is copied by hand).

The same form as `HandTwoRowsPremised` (link 22).

No `sorry`, no new axiom, no `native_decide`.
-/
import CIRISHolon.ShortChain2

namespace CIRISHolon.ChainPremised

open CIRISHolon CIRISHolon.StraightLine

/-- **The read, from its four measured rows.** The premises:
    * `h_dT : dT = -1.553700760e-6`, `h_bT : bT = 8.9978e-14` -- NU-DOSE-1 amendment 8
      (`conformance/unify/NU_DOSE1_RESULTS_A8.md`, `NU_DOSE1_AMEND8.md`): at `lambda_T` the take difference `Delta_3`
      and its bar (the fields `NuThirdRead.Rows.deltaT_value`, `barT_value`).
    * `h_dW : dW = -5.579014276e-6`, `h_bW : bW = 9.6389e-14` -- the same run at `lambda_W` (the fields
      `deltaW_value`, `barW_value`). -/
theorem read_of_measured (dT bT dW bW : ℝ)
    (h_dT : dT = -1.553700760e-6) (h_bT : bT = 8.9978e-14)
    (h_dW : dW = -5.579014276e-6) (h_bW : bW = 9.6389e-14) :
    dT < -bT ∧ dW < -bW := by
  subst h_dT h_bT h_dW h_bW; constructor <;> norm_num

/-- **The rulings' consequences, from the three ruled premises.** The premises:
    * `h_act` -- holonomics, ruled 2026-12-13 (`conformance/unify/FORCE_WHOLE.md`): the force's act at angle `a` writes
      the step whole (the field `EndToEnd.Ruled.act_fills`, `lean/CIRISHolon/EndToEnd.lean`).
    * `h_light` -- holonomics, ruled 2026-12-13 (`FORCE_WHOLE.md`): light's act with coupling `lc` on the sixteen takes
      one whole (the field `EndToEnd.Ruled.light_whole`).
    * `h_fill` -- holonomics extended to a state's occupation, ruled 2026-12-14
      (`conformance/omega/FIRST_FILL_RATE_NOTE.md`): the heaviest state's deficit `f` is one less what the closed group
      has written (the field `EndToEnd.Ruled.fill_is_record`). -/
theorem ruled_of_premises (a : ℝ) (lc : ℚ) (f : ℕ → ℝ)
    (h_act : (8 * (ForceWhole.coupling ClosedGroup.colour 0 a / 4)) * Real.log 16 = Real.log 16)
    (h_light : Whole.sumOver (fun q _ => lc * (q * q)) = 1)
    (h_fill : ∃ k : Axis → ℝ, Phi k ≠ 0 ∧ ∀ t, f t = 1 - orbitShare k (5 * t)) :
    4 * Real.pi / ForceWhole.coupling ClosedGroup.colour 0 a = 8 * Real.pi ∧
      lc = 3 / 16 ∧ (f 0 = 1 ∧ f 1 = 2 / 3 ∧ f 2 = 1 / 3) := by
  have hf := ForceWholeJoin.chain_first_order 0 1 a (by rw [one_mul]; exact h_act)
  rw [one_mul] at hf
  have hl := ForceWhole.light_whole lc _ (fun _ _ => rfl) h_light
  obtain ⟨k, hk, hfk⟩ := h_fill
  obtain ⟨h0, h1, h2, _⟩ := EndToEnd.write_rule k hk
  unfold EndToEnd.written at h0 h1 h2
  refine ⟨hf.2.1, hl.1, ?_, ?_, ?_⟩
  · rw [hfk, h0]; norm_num
  · rw [hfk, h1]; norm_num
  · rw [hfk, h2]; norm_num

/-- **Proposition 3.13 as an implication from its measured and ruled premises.** The identifications `I` stay named
    hypotheses as in `ShortChain2.short_chain_read`. The premises, each with its source:
    * `h_dT`, `h_bT`, `h_dW`, `h_bW` -- the four rows of NU-DOSE-1 amendment 8 (`NU_DOSE1_RESULTS_A8.md`), as in
      `read_of_measured`.
    * `h_act`, `h_light`, `h_fill` -- the three rulings (`FORCE_WHOLE.md`, 2026-12-13; `FIRST_FILL_RATE_NOTE.md`,
      2026-12-14), as in `ruled_of_premises`.
    The conclusion is `short_chain_read`'s with `dT, bT, dW, bW, a, lc, f` in place of the structures' fields. -/
theorem short_chain_read_of_measured (I : ShortChain2.Identifications) (hI : I.Held)
    (dT bT dW bW : ℝ)
    (h_dT : dT = -1.553700760e-6) (h_bT : bT = 8.9978e-14)
    (h_dW : dW = -5.579014276e-6) (h_bW : bW = 9.6389e-14)
    (a : ℝ) (lc : ℚ) (f : ℕ → ℝ)
    (h_act : (8 * (ForceWhole.coupling ClosedGroup.colour 0 a / 4)) * Real.log 16 = Real.log 16)
    (h_light : Whole.sumOver (fun q _ => lc * (q * q)) = 1)
    (h_fill : ∃ k : Axis → ℝ, Phi k ≠ 0 ∧ ∀ t, f t = 1 - orbitShare k (5 * t)) :
    I.Held ∧ ShortChain2.CoreProp ∧ (dT < -bT ∧ dW < -bW) ∧
      (4 * Real.pi / ForceWhole.coupling ClosedGroup.colour 0 a = 8 * Real.pi ∧
        lc = 3 / 16 ∧ (f 0 = 1 ∧ f 1 = 2 / 3 ∧ f 2 = 1 / 3)) :=
  ⟨hI, ShortChain2.chain_core, read_of_measured dT bT dW bW h_dT h_bT h_dW h_bW,
    ruled_of_premises a lc f h_act h_light h_fill⟩

/-- `ShortChain2.short_chain_read` is the instance of `short_chain_read_of_measured` at the structures' fields. -/
theorem short_chain_read_recovered (I : ShortChain2.Identifications) (hI : I.Held) (rows : NuThirdRead.Rows)
    (ruled : EndToEnd.Ruled) : type_of% (ShortChain2.short_chain_read I hI rows ruled) :=
  short_chain_read_of_measured I hI _ _ _ _ rows.deltaT_value rows.barT_value rows.deltaW_value rows.barW_value
    _ _ _ ruled.act_fills ruled.light_whole ruled.fill_is_record

/-- **Theorem 2.25's restatement as an implication from its measured and ruled premises.** The premises are those of
    `short_chain_read_of_measured` (the four rows of NU-DOSE-1 amendment 8, `NU_DOSE1_RESULTS_A8.md`; the three rulings,
    `FORCE_WHOLE.md` 2026-12-13 and `FIRST_FILL_RATE_NOTE.md` 2026-12-14). The conclusion is
    `ShortChain2.short_chain_of_2`'s, which is `EndToEndShort.short_chain`'s word for word, with
    `dT, bT, dW, bW, a, lc, f` in place of the structures' fields. -/
theorem short_chain_of_measured (dT bT dW bW : ℝ)
    (h_dT : dT = -1.553700760e-6) (h_bT : bT = 8.9978e-14)
    (h_dW : dW = -5.579014276e-6) (h_bW : bW = 9.6389e-14)
    (a : ℝ) (lc : ℚ) (f : ℕ → ℝ)
    (h_act : (8 * (ForceWhole.coupling ClosedGroup.colour 0 a / 4)) * Real.log 16 = Real.log 16)
    (h_light : Whole.sumOver (fun q _ => lc * (q * q)) = 1)
    (h_fill : ∃ k : Axis → ℝ, Phi k ≠ 0 ∧ ∀ t, f t = 1 - orbitShare k (5 * t)) :
    Step1 ∧
    (∀ r : Fin 3, CubeWalk.pos (5 * r.val + 5) = CubeWalk.pos (5 * r.val) + fun _ => 2) ∧
    CubeWalk.pos 15 = (fun _ => 2 * 3) ∧ Step2 ∧
    (∀ (q₁ q₂ q₃ : ℤ) (j : Fin 3),
      Drive.frame Drive.walkTurn (q₁ + (j : ℤ) * 32) (q₂ + (j : ℤ) * 32) (q₃ + (j : ℤ) * 32)
        = Drive.frame Drive.walkTurn q₁ q₂ q₃) ∧
    ReadWidth.overlap (ReadWidth.record (Real.pi / 4) 1) (ReadWidth.record (Real.pi / 4) (-1)) = 0 ∧
    ((3 : ℝ) * (Real.pi / 12) = Real.pi / 4 ∧
      ReadWidth.overlap (ReadWidth.record ((3 : ℕ) * (Real.pi / 12)) 1)
        (ReadWidth.record ((3 : ℕ) * (Real.pi / 12)) (-1)) = 0) ∧
    Step3 ∧
    (∀ (n x : Fin 3 → ℝ), KeptLeak.dot n n = 1 →
      (KeptLeak.dot x x - KeptLeak.dot n x ^ 2 = 0 ↔ x = fun i => KeptLeak.dot n x * n i)) ∧
    (∀ θ : ℝ, WalkCPT.cpt (WalkCPT.readOp ClosedGroup.colour ClosedGroup.colour_unit θ * WalkCPT.travelOp)⁻¹
      = WalkCPT.travelOp * WalkCPT.readOp ClosedGroup.colour ClosedGroup.colour_unit θ) ∧
    (∀ s : Forced.State, NuWeakRead.walkOf (NuWeakRead.kCorner s) (frame 0) = ⟨NuWeakRead.cornerSign s, 0, 0, 0⟩) ∧
    Fintype.card {w : Word // Allowed w} = 16 ∧
    Whole.sumOver (fun q _ => q * q) = 16 / 3 ∧
    ∑ i : Fin 10, ConeCount.count i = 36 ∧
    (-4 * 1 + 4 / (9 * 1) : ℚ) = -32 / 9 ∧
    ((3 / 2 : ℝ) * (32 / 9) = 16 / 3 ∧ (16 / 3 : ℝ) / (24 * Real.pi ^ 2) = 2 / (9 * Real.pi ^ 2)) ∧
    2 / (9 * Real.pi ^ 2) * Real.log 3 - 1 / (24 * Real.pi ^ 2) = (16 * Real.log 3 - 3) / (72 * Real.pi ^ 2) ∧
    (Locks.ruleMass (-1) = 1 ∧ Locks.ruleMass 0 = 4 ∧ Locks.ruleMass (1 / Real.sqrt 3) = 12 + 6 * Real.sqrt 3) ∧
    (33.36 < Locks.gapRatio ∧ Locks.gapRatio < 33.362) ∧
    (dT < -bT ∧ dW < -bW) ∧
    (4 * Real.pi / ForceWhole.coupling ClosedGroup.colour 0 a = 8 * Real.pi ∧ lc = 3 / 16) ∧
    Step11 ∧
    (f 0 = 1 ∧ f 1 = 2 / 3 ∧ f 2 = 1 / 3) := by
  have core := ShortChain2.chain_core
  unfold ShortChain2.CoreProp at core
  have rd := read_of_measured dT bT dW bW h_dT h_bT h_dW h_bW
  obtain ⟨g8, l316, fill⟩ := ruled_of_premises a lc f h_act h_light h_fill
  obtain ⟨s1, cl, s2, cp, _, qt, _, _, s3, lk, cpt, cor, _, _, w36, _, kw, co, pf, rm, gr, s11, _⟩ := core
  exact ⟨s1, cl, CubeWalk.beat_three_cells.1, s2, cp, qt, ReadStack.kept_three_thirds, s3, lk, cpt, cor,
    Tower.sixteen, Whole.charge_sq, w36, kw, co, pf, rm, gr, rd, ⟨g8, l316⟩, s11, fill⟩

/-- `ShortChain2.short_chain_of_2` is the instance of `short_chain_of_measured` at the structures' fields. -/
theorem short_chain_of_2_recovered (rows : NuThirdRead.Rows) (ruled : EndToEnd.Ruled) :
    type_of% (ShortChain2.short_chain_of_2 rows ruled) :=
  short_chain_of_measured _ _ _ _ rows.deltaT_value rows.barT_value rows.deltaW_value rows.barW_value
    _ _ _ ruled.act_fills ruled.light_whole ruled.fill_is_record

/-- `EndToEndShort.short_chain` is the instance of `short_chain_of_measured` at the structures' fields. -/
theorem short_chain_recovered (rows : NuThirdRead.Rows) (ruled : EndToEnd.Ruled) :
    type_of% (EndToEndShort.short_chain rows ruled) :=
  short_chain_of_measured _ _ _ _ rows.deltaT_value rows.barT_value rows.deltaW_value rows.barW_value
    _ _ _ ruled.act_fills ruled.light_whole ruled.fill_is_record

end CIRISHolon.ChainPremised
