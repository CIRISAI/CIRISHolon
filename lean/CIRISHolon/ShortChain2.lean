/-
CIRISHolon.ShortChain2: the short chain stated once, in three parts (DRAFT; `conformance/unify/END_TO_END_SHORT_2.md`).

`EndToEndShort.short_chain` is left as it is. This file regroups its conjuncts by what each needs, with the duplicates
`conformance/unify/LEAN_DUPLICATES.md` found taken out, and adds the legs on the route to M4 that a direct citation gives.

  * `chain_core`      no hypotheses: everything the walk's definition gives.
  * `chain_measured`  the kernel's rows alone (`NuThirdRead.Rows`, NU-DOSE-1 amendment 8).
  * `chain_ruled`     the ruled principles alone (`EndToEnd.Ruled`), each conjunct naming the field it uses.
  * `short_chain_2`   the three together.
  * `short_chain_of_2`  the old `short_chain`'s statement, word for word, from the three and four direct citations:
                      nothing was lost.
  * `Identifications` each physical reading the chain uses and does not prove, as a named proposition;
    `short_chain_read` takes them as named hypotheses and returns them beside the chain, so a reader sees them.

Taken out of the core as restatements, and cited again only in `short_chain_of_2`:
  * the three turns' overlap (old conjunct 8): the quarter turn (6) at `3 (pi/12) = pi/4` (7);
  * `CubeWalk.pos 15 = 2 * 3` (old 3): three frames of the corner line (2);
  * `Fintype.card {w // Allowed w} = 16` (old 13): the first conjunct of `Step6`, which the core states whole;
  * `Whole.sumOver (q * q) = 16/3` (old 14), on the hand table `Whole.sixteenIso`: in its place the walk's own words,
    `Forced.squared_charge.1` (`192` in units of `1/36`) and `Forced.dark_ratio_and_neutron.1` (`192/36 = 16/3`).

Every proof term below is a term `short_chain` already uses, or a projection of a named theorem of the tree.
Under the research lead's ruling ("lean on the statements' veracity at time of generation, and then once we have a green
chain we can go back and strengthen"), every green leg of the evidence graph on the route to M4 is cited by its theorem
as stated; the mismatches noticed are listed in `END_TO_END_SHORT_2.md`, "For the strengthening pass".
-/
import CIRISHolon.EndToEndShort
import CIRISHolon.EndToEndGroup
import CIRISHolon.RelationalEndToEnd
import CIRISHolon.OffsetWalk
import CIRISHolon.Forced
import CIRISHolon.OneSpeed
import CIRISHolon.ForcedThree
import CIRISHolon.CompoundKeep
import CIRISHolon.LinkRead

namespace CIRISHolon.ShortChain2

open CIRISHolon CIRISHolon.StraightLine

/-! ## 1. What the walk gives, with no input -/

/-- The core's statement: every conjunct needs neither the rows nor the rulings. -/
def CoreProp : Prop :=
    -- 1. one cell a frame: the top speed
    Step1 ∧
    -- 2. a frame crosses one cell corner to corner; a beat; three directions alike; three copies of every word
    (∀ r : Fin 3, CubeWalk.pos (5 * r.val + 5) = CubeWalk.pos (5 * r.val) + fun _ => 2) ∧
    Step2 ∧
    (∀ (q₁ q₂ q₃ : ℤ) (j : Fin 3),
      Drive.frame Drive.walkTurn (q₁ + (j : ℤ) * 32) (q₂ + (j : ℤ) * 32) (q₃ + (j : ℤ) * 32)
        = Drive.frame Drive.walkTurn q₁ q₂ q₃) ∧
    -- 2b. on the 1, 2, 3, 2, 1 frame nothing outruns one cell a frame, in any direction (`OffsetWalk.speed_bound`)
    (∀ k₁ k₂ k₃ : ℝ, (Real.cos k₁ * Real.cos k₂ * Real.cos k₃) ^ 2 ≠ 1 →
      ((Real.sin k₁ * Real.cos k₂ * Real.cos k₃) ^ 2
        + (Real.cos k₁ * Real.sin k₂ * Real.cos k₃) ^ 2
        + (Real.cos k₁ * Real.cos k₂ * Real.sin k₃) ^ 2)
        / (1 - (Real.cos k₁ * Real.cos k₂ * Real.cos k₃) ^ 2) ≤ 1) ∧
    -- 3. a quarter turn is one bit; three turns of pi/12 make it on one kept reader, and on a fresh reader each frame
    --    they do not; charge in thirds; antimatter
    ReadWidth.overlap (ReadWidth.record (Real.pi / 4) 1) (ReadWidth.record (Real.pi / 4) (-1)) = 0 ∧
    (3 : ℝ) * (Real.pi / 12) = Real.pi / 4 ∧
    (Real.cos (Real.pi / 6) ^ 3 = 3 * Real.sqrt 3 / 8 ∧ 3 * Real.sqrt 3 / 8 ≠ 0 ∧
      ((2 : ℝ) / 3) ^ 3 = 8 / 27 ∧ 1 - ((2 : ℝ) / 3) ^ 3 = 19 / 27) ∧
    Step3 ∧
    (∀ (n x : Fin 3 → ℝ), KeptLeak.dot n n = 1 →
      (KeptLeak.dot x x - KeptLeak.dot n x ^ 2 = 0 ↔ x = fun i => KeptLeak.dot n x * n i)) ∧
    (∀ θ : ℝ, WalkCPT.cpt (WalkCPT.readOp ClosedGroup.colour ClosedGroup.colour_unit θ * WalkCPT.travelOp)⁻¹
      = WalkCPT.travelOp * WalkCPT.readOp ClosedGroup.colour ClosedGroup.colour_unit θ) ∧
    -- 4. the eight corners; the sixteen by one parity, one and three by step count, anomaly-free; their squared
    --    charge on the walk's own words, 192/36 = 16/3; the beat's 36
    (∀ s : Forced.State, NuWeakRead.walkOf (NuWeakRead.kCorner s) (frame 0) = ⟨NuWeakRead.cornerSign s, 0, 0, 0⟩) ∧
    Step6 ∧
    ((∑ w ∈ Finset.univ.filter (fun w : Word => Allowed w), charge6 w ^ 2) = 192 ∧ (192 : ℚ) / 36 = 16 / 3) ∧
    ∑ i : Fin 10, ConeCount.count i = 36 ∧
    -- 4b. the gauge group: 4 of 132 candidates hold a generation (`EndToEndGroup.link_gauge_group`)
    (GaugeGroup.candidates.length = 132 ∧
      GaugeGroup.candidates.countP GaugeGroup.Cand.complex = 52 ∧
      (∀ c ∈ GaugeGroup.candidates,
        c.consistent ↔ c ∈ [GaugeGroup.so10_16, GaugeGroup.so10_16bar, GaugeGroup.e6_27, GaugeGroup.e6_27bar]) ∧
      (GaugeGroup.HoldsGeneration GaugeGroup.so10_16 ∧ GaugeGroup.HoldsGeneration GaugeGroup.so10_16bar ∧
        GaugeGroup.HoldsGeneration GaugeGroup.e6_27 ∧ GaugeGroup.HoldsGeneration GaugeGroup.e6_27bar)) ∧
    -- 5. beside the price, which is a read: the corners' exact weight, the coefficient and the form
    (-4 * 1 + 4 / (9 * 1) : ℚ) = -32 / 9 ∧
    ((3 / 2 : ℝ) * (32 / 9) = 16 / 3 ∧ (16 / 3 : ℝ) / (24 * Real.pi ^ 2) = 2 / (9 * Real.pi ^ 2)) ∧
    2 / (9 * Real.pi ^ 2) * Real.log 3 - 1 / (24 * Real.pi ^ 2) = (16 * Real.log 3 - 3) / (72 * Real.pi ^ 2) ∧
    -- 6. the rule's three masses and the gap ratio
    (Locks.ruleMass (-1) = 1 ∧ Locks.ruleMass 0 = 4 ∧ Locks.ruleMass (1 / Real.sqrt 3) = 12 + 6 * Real.sqrt 3) ∧
    (33.36 < Locks.gapRatio ∧ Locks.gapRatio < 33.362) ∧
    -- 7. the cell and the two portions
    Step11 ∧
    -- R. relational closure (`RelationalEndToEnd`): A1 the closure obstruction
    (∀ (E : Type) [AddCommGroup E] [Module ℂ E] (P Q T : E →ₗ[ℂ] E),
      P.comp Q = 0 → P.comp (T.comp Q) ≠ 0 → ∃ x y : E, P x = P y ∧ P (T x) ≠ P (T y)) ∧
    -- A2 the minimal reversible cyclic hull
    (∀ (E : Type) [AddCommGroup E] [Module ℂ E] (T : E →ₗ[ℂ] E) (S : Set E),
      ∀ x ∈ RelationalEndToEnd.cyclic T S, T x ∈ RelationalEndToEnd.cyclic T S) ∧
    (∀ (E : Type) [AddCommGroup E] [Module ℂ E] (T : E →ₗ[ℂ] E) (S : Set E) (M : Submodule ℂ E),
      (∀ x ∈ S, x ∈ M) → (∀ x ∈ M, T x ∈ M) → RelationalEndToEnd.cyclic T S ≤ M) ∧
    (∀ (E : Type) [AddCommGroup E] [Module ℂ E] [FiniteDimensional ℂ E] (T : E →ₗ[ℂ] E) (S : Set E),
      Function.Injective T → ∀ y ∈ RelationalEndToEnd.cyclic T S, ∃ x ∈ RelationalEndToEnd.cyclic T S, T x = y) ∧
    -- A3 covariant polar links
    (∀ (k : Type) [Fintype k] [DecidableEq k] (M L Y gy gx : Matrix k k ℂ),
      M = L * (Y.conjTranspose * Y) → L.conjTranspose * L = 1 → gx.conjTranspose * gx = 1 →
      gx * gx.conjTranspose = 1 → gy * gy.conjTranspose = 1 →
      gy.conjTranspose * M * gx = (gy.conjTranspose * L * gx) * ((Y * gx).conjTranspose * (Y * gx)) ∧
        (gy.conjTranspose * L * gx).conjTranspose * (gy.conjTranspose * L * gx) = 1) ∧
    -- A4 the one-body no-gos
    (∀ (r : Fin 3) (t n : ℕ), t ∈ OneClass.planeOffsets r → (t + 18 * n) % 3 = 0) ∧
    (∀ Hu Hd : RelationalEndToEnd.M3, RelationalEndToEnd.bracket Hu Hd ≠ 0 → Hu ≠ Hd) ∧
    (∀ (u v : Fin 3 → ℂ) (X : RelationalEndToEnd.M3),
      (RelationalEndToEnd.bracket (RelationalEndToEnd.outer u v) X).det = 0) ∧
    (∀ (a b : ℂ) (X : RelationalEndToEnd.M3),
      (RelationalEndToEnd.bracket (RelationalEndToEnd.heavyDoublet a b) X).det = 0) ∧
    -- the interior strata: hops 1 and 4 at edge middles, hops 2 and 3 at face middles
    --   (`RelationalEndToEnd.interior_strata`; STEELMAN line 77)
    (∀ r : Fin 3,
      RelationalEndToEnd.pairA.map (fun i => CubeWalk.oddCount (CubeWalk.pos (5 * r.val + i))) = [1, 1] ∧
      RelationalEndToEnd.pairB.map (fun i => CubeWalk.oddCount (CubeWalk.pos (5 * r.val + i))) = [2, 2]) ∧
    -- G. further green legs on the route to M4 (the evidence graph, `--weak --all`)
    -- a kick proportional to the mode is a turn, on the walk (`ForcedThree.kick_proportional_is_turn`; line 805, F3a)
    (∀ m₁ m₂ m₃ k₁ k₂ k₃ : ℤ,
      Drive.frame Drive.walkTurn (k₁ + (m₁ - 1) * k₁) (k₂ + (m₂ - 1) * k₂) (k₃ + (m₃ - 1) * k₃)
        = Drive.driven Drive.walkTurn m₁ m₂ m₃ k₁ k₂ k₃) ∧
    -- of the partner's placements, one gives the factor 27 (`OneSpeed.exchange_forces_27`; line 753)
    (∀ f B x D : ℝ, 0 < B → x ≠ 0 → D ≠ 0 → (f / (3 * B) * (x / D) = 9 / B * (x / D) ↔ f = 27)) ∧
    -- the light families' turn is not the hand (`EndToEnd.hand_two_rows`; line 759)
    ((21 * (1.88e-4 : ℝ) < EndToEnd.x0LightShare ∧ EndToEnd.x0LightShare < 22 * 1.88e-4) ∧
      (∀ t : ℝ, 21330 < t → 0.5129 / (2 * t) < (1.21e-5 : ℝ)) ∧
      15 * (1.21e-5 : ℝ) < 1.88e-4 ∧
      (∀ t eps : ℝ, 21330 < t → eps ≤ 0.5129 / (2 * t) → eps ≠ 1.88e-4) ∧
      (0.5129 / (1.88e-4 : ℝ) < 2729 ∧ (2729 : ℝ) < 56120 - 21480) ∧
      (5.70e-3 < 36 * Real.pi ^ 2 * EndToEnd.x0LightShare ^ 2 ∧
        36 * Real.pi ^ 2 * EndToEnd.x0LightShare ^ 2 < 5.71e-3)) ∧
    -- the carrier's mass, the read's compounded leak, is zero at the origin and nowhere else, so light is the only
    --   massless thing at every strength (`CompoundKeep.Kb_zero_iff`; line 805, F3a; the graph names no theorem)
    (∀ lam : ℝ, 0 < lam → lam ≤ 1 → ∀ k : Fin 3 → ℝ,
      (CompoundKeep.Kb lam k = 0 ↔ ∀ a, Real.cos (k a) = 1)) ∧
    -- the read built of the walk's hops carries the link, and a longitudinal link keeps the beat's spectrum
    --   (`LinkRead.spectrum_kept`; line 805, F3a; the graph names no theorem)
    (∀ (n : Type) [Fintype n] [DecidableEq n] (g : n → ℂ), (∀ i, g i ≠ 0) → ∀ (W R : Matrix n n ℂ) (z : ℂ),
      (z • (1 : Matrix n n ℂ) - LinkRead.dress g W * LinkRead.dress g R).det = (z • (1 : Matrix n n ℂ) - W * R).det)

/-- **The core.** No hypotheses: 37 conjuncts. -/
theorem chain_core : CoreProp := by
  unfold CoreProp
  obtain ⟨_, c2, c3⟩ := EndToEndShort.coefficient
  have gg := EndToEndGroup.link_gauge_group
  exact ⟨step1_one_cell_per_frame, fun r => (CubeWalk.frame_in_cell r).2.2.2,
    step2_three_frames_one_beat,
    fun q₁ q₂ q₃ j => ForcedThree.three_copies Drive.walk_adds Drive.walk_period32 q₁ q₂ q₃ j,
    fun k₁ k₂ k₃ h => OffsetWalk.speed_bound k₁ k₂ k₃ h,
    ReadWidth.quarter_turn, ReadStack.kept_three_thirds.1, ReadStack.fresh_three_thirds,
    step3_thirds, KeptLeak.leak_zero_iff, WalkCPT.antiparticle_frame_walk,
    NuWeakRead.corner_frame, step6_sixteen,
    ⟨Forced.squared_charge.1, Forced.dark_ratio_and_neutron.1⟩, ConeCount.count_36,
    ⟨gg.1, gg.2.1, gg.2.2.1, gg.2.2.2.1⟩,
    KeptLeak.kept_W_one, ⟨c2, c3⟩, EndToEndShort.price_form,
    ⟨Locks.rule_lightest, Locks.rule_second, Locks.rule_third⟩, Locks.gapRatio_bounds,
    step11_cell_and_two_portions,
    by intro E _ _ P Q T h1 h2; exact RelationalEndToEnd.relational_closure_witness P Q T h1 h2,
    by intro E _ _ T S; exact RelationalEndToEnd.cyclic_invariant T S,
    by intro E _ _ T S M h1 h2; exact RelationalEndToEnd.cyclic_minimal T S M h1 h2,
    by intro E _ _ _ T S h; exact RelationalEndToEnd.cyclic_reversible T S h,
    by intro k _ _ M L Y gy gx h1 h2 h3 h4 h5; exact RelationalEndToEnd.polar_link_covariant M L Y gy gx h1 h2 h3 h4 h5,
    fun r t n ht => RelationalEndToEnd.frame_boundary_schedule_one_class r t n ht,
    fun Hu Hd h => RelationalEndToEnd.stationary_mixing_requires_distinct_reductions Hu Hd h,
    fun u v X => RelationalEndToEnd.rank_one_no_CP u v X,
    fun a b X => RelationalEndToEnd.heavyDoublet_comm_det a b X,
    RelationalEndToEnd.interior_strata,
    fun m₁ m₂ m₃ k₁ k₂ k₃ => ForcedThree.kick_proportional_is_turn Drive.walk_adds m₁ m₂ m₃ k₁ k₂ k₃,
    fun f B x D hB hx hD => OneSpeed.exchange_forces_27 f B x D hB hx hD,
    EndToEnd.hand_two_rows,
    fun lam h0 h1 k => CompoundKeep.Kb_zero_iff lam h0 h1 k,
    by intro n _ _ g hg W R z; exact LinkRead.spectrum_kept g hg W R z⟩

/-! ## 2. What is read: the kernel's rows -/

/-- The read's statement: NU-DOSE-1 amendment 8, WITH at both measures of a third. -/
def ReadProp (rows : NuThirdRead.Rows) : Prop :=
  rows.deltaT < -rows.barT ∧ rows.deltaW < -rows.barW

/-- **The read.** Uses `rows` and nothing else: its four values (`deltaT_value`, `barT_value`, `deltaW_value`,
    `barW_value`). -/
theorem chain_measured (rows : NuThirdRead.Rows) : ReadProp rows := by
  unfold ReadProp
  exact NuThirdRead.takes_with rows

/-! ## 3. What is ruled -/

/-- The ruled statement. `8 pi` uses `Ruled.actAngle` with `Ruled.act_fills`; `3/16` uses `Ruled.lightCoupling` with
    `Ruled.light_whole`; the fill uses `Ruled.fillDeficit` with `Ruled.fill_is_record` (its values are `Step3`'s). -/
def RuledProp (ruled : EndToEnd.Ruled) : Prop :=
  4 * Real.pi / ForceWhole.coupling ClosedGroup.colour 0 ruled.actAngle = 8 * Real.pi ∧
    ruled.lightCoupling = 3 / 16 ∧
    (ruled.fillDeficit 0 = 1 ∧ ruled.fillDeficit 1 = 2 / 3 ∧ ruled.fillDeficit 2 = 1 / 3)

/-- **The rulings.** Uses `ruled` and nothing else. -/
theorem chain_ruled (ruled : EndToEnd.Ruled) : RuledProp ruled := by
  unfold RuledProp
  obtain ⟨f0, f1, f2, _⟩ := EndToEnd.fill_ruled ruled
  exact ⟨(EndToEnd.force_coupling ruled).2.1, (EndToEnd.light_coupling ruled).1, ⟨f0, f1, f2⟩⟩

/-! ## 4. The chain, and nothing lost -/

/-- **The short chain, stated once.** -/
theorem short_chain_2 (rows : NuThirdRead.Rows) (ruled : EndToEnd.Ruled) :
    CoreProp ∧ ReadProp rows ∧ RuledProp ruled :=
  ⟨chain_core, chain_measured rows, chain_ruled ruled⟩

/-- **Nothing was lost.** The old `short_chain`'s statement, word for word, from the three parts and four direct
    citations of the conjuncts the core drops as restatements (`CubeWalk.beat_three_cells`,
    `ReadStack.kept_three_thirds`, `Tower.sixteen`, `Whole.charge_sq`). -/
theorem short_chain_of_2 (rows : NuThirdRead.Rows) (ruled : EndToEnd.Ruled) :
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
    (rows.deltaT < -rows.barT ∧ rows.deltaW < -rows.barW) ∧
    (4 * Real.pi / ForceWhole.coupling ClosedGroup.colour 0 ruled.actAngle = 8 * Real.pi ∧
      ruled.lightCoupling = 3 / 16) ∧
    Step11 ∧
    (ruled.fillDeficit 0 = 1 ∧ ruled.fillDeficit 1 = 2 / 3 ∧ ruled.fillDeficit 2 = 1 / 3) := by
  obtain ⟨core, rd, rl⟩ := short_chain_2 rows ruled
  unfold CoreProp at core
  unfold ReadProp at rd
  unfold RuledProp at rl
  obtain ⟨s1, cl, s2, cp, _, qt, _, _, s3, lk, cpt, cor, _, _, w36, _, kw, co, pf, rm, gr, s11, _⟩ := core
  obtain ⟨g8, l316, fill⟩ := rl
  exact ⟨s1, cl, CubeWalk.beat_three_cells.1, s2, cp, qt, ReadStack.kept_three_thirds, s3, lk, cpt, cor,
    Tower.sixteen, Whole.charge_sq, w36, kw, co, pf, rm, gr, rd, ⟨g8, l316⟩, s11, fill⟩

/-! ## 5. The identifications

Each physical reading the chain uses and does not prove. They are not proved here and not assumed true: each is a
proposition the reader names, and `short_chain_read` takes them as hypotheses and hands them back beside the chain. -/

/-- The physical readings of the chain, one proposition each. -/
structure Identifications where
  /-- The walk's top speed, one cell a frame (`Step1`, `OffsetWalk.speed_bound`), is the speed of light. Tested by the
      common cone: `Zx ZE = ZB Zt` on every species, with the common speed against the causal bound (GANTT B13, B14,
      B15b, B16; M4). -/
  topSpeedIsLight : Prop
  /-- The orbit's shares `1/3, 2/3` (`Step3`) are electric charge in units of the proton's. Tested by the conserved
      current normalised to the word charges and its charged pole (GANTT B17a, B5, B9; A12's map). -/
  thirdsAreCharge : Prop
  /-- The frame read before its travel (`WalkCPT.antiparticle_frame_walk`) is antimatter. Tested by the CPT map and its
      discarded-state witness on the interacting walk (GANTT M1, paper III, DISC-08; A12). -/
  readFirstIsAntimatter : Prop
  /-- The sixteen allowed words (`Step6`) are one generation of matter, and the gauge group selected (4 of 132) is
      the Standard Model's unified group. Tested by the sectors of the interacting rule and the map of observables
      (GANTT A10, A12; SIXTEEN-FORCED-1 holds the reading). -/
  sixteenIsGeneration : Prop
  /-- The corners' exact weight `-32/9` with the partners' `3/2` is the coefficient of the electron's price. Tested by
      PRICE-FORM-3, which reads NOT-32/9 on the frame's own cut (`conformance/unify/PRICE_FORM3_RESULTS.md`; campaign 128). -/
  cornersArePriceCoefficient : Prop
  /-- The three copies of every word (`ForcedThree.three_copies`) are the three families. Tested by what breaks rank
      one and the second light scale (GANTT C-lane; campaign 131). -/
  copiesAreFamilies : Prop
  /-- The rule's three masses (`Locks.ruleMass`) are the neutrinos' masses over the lightest. Tested by the rule's rows
      on the beat and the link `m1 = rho_Lambda^(1/4)` (GANTT C1, C19 to C21; campaign 118). -/
  ruleIsNeutrinoMasses : Prop
  /-- The ten orbits of `NODES.md`, whose algebra is outside Lean, are the beat's nodes, so `ConeCount.count` counts
      its wells. Tested by the node table's algebra in Lean (GANTT B12a). -/
  orbitsAreNodes : Prop
  /-- The coupling `4 pi / g^2 = 8 pi` at the cell is `1 / alpha_U`. Tested by the conversion from the cell to the
      meeting scale (GANTT B21, B22). -/
  shareIsUnifiedCoupling : Prop
  /-- The read's reader is one reader kept across the beat and turned at every hop (STEELMAN line 75). Tested by
      HAND-9's read on that carrier and the carriers tested as hypotheses (GANTT B2, B4a). -/
  readerIsForced : Prop
  /-- The two words of the sixteen at the origin are the lepton doublet's (STEELMAN line 564). Tested by the carriers'
      reads at the origin (GANTT B4a). -/
  originWordsAreLeptons : Prop
  /-- Light lives in its first band, and the price is computed from the beat alone (STEELMAN line 512). Tested by the
      gapless transverse pole (GANTT B8). -/
  lightInFirstBand : Prop

/-- All the identifications together. -/
def Identifications.Held (I : Identifications) : Prop :=
  I.topSpeedIsLight ∧ I.thirdsAreCharge ∧ I.readFirstIsAntimatter ∧ I.sixteenIsGeneration ∧
    I.cornersArePriceCoefficient ∧ I.copiesAreFamilies ∧ I.ruleIsNeutrinoMasses ∧ I.orbitsAreNodes ∧
    I.shareIsUnifiedCoupling ∧ I.readerIsForced ∧ I.originWordsAreLeptons ∧ I.lightInFirstBand

/-- **The chain, read physically.** The identifications are named hypotheses, returned beside the chain. -/
theorem short_chain_read (I : Identifications) (hI : I.Held) (rows : NuThirdRead.Rows) (ruled : EndToEnd.Ruled) :
    I.Held ∧ CoreProp ∧ ReadProp rows ∧ RuledProp ruled :=
  ⟨hI, short_chain_2 rows ruled⟩

end CIRISHolon.ShortChain2
