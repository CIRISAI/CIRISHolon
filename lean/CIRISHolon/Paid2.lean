/-
CIRISHolon.Paid2: two owed items paid in Lean (label pay2; branch `lean/pay-owed`).

  * P02 (GANTT F8, with B1 and F9; legs `steelman.l805.instrument_silicon`, `steelman.l214.one_read1_kernel_tiers`,
    `steelman.l175.kernel_s0_s4`): a kernel tier against its spec.
      - `read_kernel_order`   the shared read in the kernel's operation order (`engine/kernel/SPEC_GOLDWORM.md`, "The
                              read, item 3, and its bits") is the spec's `ReadAny.readMat` about `a / |a|`, entry by
                              entry, in exact arithmetic. No hypothesis but `a ≠ 0`, which the kernel refuses otherwise.
      - `read_entry_bound`, `read_tier_error`
                              the same order with a rounding error at each operation: the entry is within
                              `|a i| εd + 3 η` of the spec's.
      - `tier_diagram_exact`  the diagram `F_impl ∘ E = E ∘ F_spec` for an ordered sum, where every operation is exact.
      - `ordered_sum_error`, `light_read_error`
                              the error bound accumulated over an ordered sum of `N` points, and at light's `65,536`.
    WHAT IS NOT HERE. The tree has no Lean model of the WAT tier's f64 or f32 operations, nor a Lean definition of
    light's integrand. The rounding bounds therefore enter as NAMED hypotheses (`hpt`, `hadd`, `hd`, `h1` to `h4`):
    P02 is paid "with an added hypothesis", and these theorems do not bind the kernel's bytes.

  * P12 (GANTT F10a; leg `steelman.l85.hypotheses_counted`): the binder set of the chain's entry points, as terms that
    stop compiling when it changes. `END_TO_END_AUDIT_M4.md` (branch `docs/f10-audit`) counts 55 distinct `Prop`
    binders: `Ruled` 7, `Measured` 10, `EngineRead` 12, `Owed` 4, `NuThirdRead.Rows` 4, the return algebra 3 + 5,
    `EffectiveCone` 2, the cone's binders 8.
      - `ruledOf`, `measuredOf`, `engineReadOf`, `owedOf`, `rowsOf`, `returnsOf`, `coneOf`
                              each structure built by an anonymous constructor from its fields, each field with its
                              statement written out: a field added, removed, reordered or restated fails here.
      - `ruled_eta` ... `cone_fields`
                              each structure rebuilt from its own projections, by name: a renamed field fails here.
      - `*_binders`           each entry point applied to exactly its binders.
      - `distinct_binders_55` the count, each entry required to be a proof of a proposition (`counted`).

The research lead's three relational misfits (`conformance/gravity/MISFITS.md`) are answered in each docstring: whether
the theorem speaks of one thing or of the set, and where the reader is.
-/
import CIRISHolon.ReadAny
import CIRISHolon.NuThirdRead
import CIRISHolon.ShortChain2
import CIRISHolon.ContactEndToEnd

namespace CIRISHolon.Paid2

open CIRISHolon CIRISHolon.StraightLine

noncomputable section

/-! ## P02. A kernel tier against its spec -/

/-- **P02, the shared read, the diagram in exact arithmetic** (leg `steelman.l214.one_read1_kernel_tiers`; tasks F8,
    F9).
    PAYS: the kernel's operation order for the read, `d = (a · v) / (a · a)`, `along = a i * d`,
    `across = v i - along`, `out = along + e * across`, is the spec `R_n(e) = e I + (1 - e) n nᵀ` at `n = a / |a|`.
    EXPECTED: proved as stated.
    MUST NOT ASSUME: that the axis is a unit axis, or any relation between `out` and the spec; only `a ≠ 0`.
    ONE OR THE SET: one thing, one kernel tier's read against its spec, at one entry `i` of one vector.
    THE READER: does not enter as a walker's reader: one application of the read, one axis `a` and one keep `e`.
    Nothing is said across frames, so this is no statement about a kept reader or a fresh one.
    IT DOES NOT SAY: anything of rounding; that is `read_tier_error`. Nor the leg's bit-for-bit agreement of the
    kernel's tiers with each other: that is a statement of the set of tiers, held by the run's record. -/
theorem read_kernel_order {d : ℕ} (a : Fin d → ℝ) (ha : a ≠ 0) (e : ℝ) (v : Fin d → ℝ) (i : Fin d) :
    a i * (Matrix.dotProduct a v / Matrix.dotProduct a a)
        + e * (v i - a i * (Matrix.dotProduct a v / Matrix.dotProduct a a))
      = (ReadAny.readMat ((Real.sqrt (Matrix.dotProduct a a))⁻¹ • a) e).mulVec v i := by
  have hspec : (ReadAny.readMat ((Real.sqrt (Matrix.dotProduct a a))⁻¹ • a) e).mulVec v i
      = e * v i + (1 - e) * (Matrix.dotProduct a v / Matrix.dotProduct a a) * a i :=
    congrFun (ReadAny.readMat_unnormalised a ha e v) i
  rw [hspec]
  ring

/- PLANTED FALSE VARIANT (must fail): one direction changed, `across = along - v i`.
theorem read_kernel_order_planted {d : ℕ} (a : Fin d → ℝ) (ha : a ≠ 0) (e : ℝ) (v : Fin d → ℝ) (i : Fin d) :
    a i * (Matrix.dotProduct a v / Matrix.dotProduct a a)
        + e * (a i * (Matrix.dotProduct a v / Matrix.dotProduct a a) - v i)
      = (ReadAny.readMat ((Real.sqrt (Matrix.dotProduct a a))⁻¹ • a) e).mulVec v i := by
  have hspec : (ReadAny.readMat ((Real.sqrt (Matrix.dotProduct a a))⁻¹ • a) e).mulVec v i
      = e * v i + (1 - e) * (Matrix.dotProduct a v / Matrix.dotProduct a a) * a i :=
    congrFun (ReadAny.readMat_unnormalised a ha e v) i
  rw [hspec]
  ring
-/

/-- **P02, one entry of the read with a rounding error at each operation** (the real-number core of
    `read_tier_error`).
    PAYS: leg `steelman.l214.one_read1_kernel_tiers`, tasks F8, F9: the error-theorem form.
    EXPECTED: proved with added hypotheses, the rounding bounds `hd`, `h1` to `h4`.
    MUST NOT ASSUME: any bound on `out` against the spec; each hypothesis bounds one operation against the exact
    result of that operation on the computed operands, and `hd` bounds the computed quotient.
    ONE OR THE SET: one thing, one entry of one read.
    THE READER: does not enter: one application of the read, the keep `e` in `[0, 1]` and the axis entry `A` the
    same at every operation; nothing across frames. -/
theorem read_entry_bound (A x e q dh along across scaled out εd η : ℝ) (he0 : 0 ≤ e) (he1 : e ≤ 1)
    (hd : |dh - q| ≤ εd)
    (h1 : |along - A * dh| ≤ η)
    (h2 : |across - (x - along)| ≤ η)
    (h3 : |scaled - e * across| ≤ η)
    (h4 : |out - (along + scaled)| ≤ η) :
    |out - (e * x + (1 - e) * q * A)| ≤ |A| * εd + 3 * η := by
  have hw : |A * dh - A * q| ≤ |A| * εd := by
    rw [← mul_sub, abs_mul]
    exact mul_le_mul_of_nonneg_left hd (abs_nonneg A)
  obtain ⟨w1, w2⟩ := abs_le.mp hw
  obtain ⟨a1, a2⟩ := abs_le.mp h1
  obtain ⟨b1, b2⟩ := abs_le.mp h2
  obtain ⟨c1, c2⟩ := abs_le.mp h3
  obtain ⟨d1, d2⟩ := abs_le.mp h4
  have he1' : (0 : ℝ) ≤ 1 - e := by linarith
  have hK : (0 : ℝ) ≤ |A| * εd := le_trans (abs_nonneg _) hw
  have pK : 0 ≤ e * (|A| * εd) := mul_nonneg he0 hK
  rw [abs_le]
  constructor
  · have p1 : 0 ≤ e * (across - (x - along) + η) := mul_nonneg he0 (by linarith)
    have p2 : 0 ≤ (1 - e) * (along - A * dh + η) := mul_nonneg he1' (by linarith)
    have p3 : 0 ≤ (1 - e) * (A * dh - A * q + |A| * εd) := mul_nonneg he1' (by linarith)
    nlinarith [p1, p2, p3, pK]
  · have p1 : 0 ≤ e * (η - (across - (x - along))) := mul_nonneg he0 (by linarith)
    have p2 : 0 ≤ (1 - e) * (η - (along - A * dh)) := mul_nonneg he1' (by linarith)
    have p3 : 0 ≤ (1 - e) * (|A| * εd - (A * dh - A * q)) := mul_nonneg he1' (by linarith)
    nlinarith [p1, p2, p3, pK]

/- PLANTED FALSE VARIANT (must fail): one number changed, `3 * η` to `2 * η`. At `e = 0`, `A = 0`, `dh = q`,
   `along = η`, `scaled = η`, `out = 3 * η` every hypothesis holds and the error is `3 * η`.
theorem read_entry_bound_planted (A x e q dh along across scaled out εd η : ℝ) (he0 : 0 ≤ e) (he1 : e ≤ 1)
    (hd : |dh - q| ≤ εd) (h1 : |along - A * dh| ≤ η) (h2 : |across - (x - along)| ≤ η)
    (h3 : |scaled - e * across| ≤ η) (h4 : |out - (along + scaled)| ≤ η) :
    |out - (e * x + (1 - e) * q * A)| ≤ |A| * εd + 2 * η := by
  exact read_entry_bound A x e q dh along across scaled out εd η he0 he1 hd h1 h2 h3 h4
-/

/-- **P02, the shared read's tier against `ReadAny.readMat`, with rounding** (legs
    `steelman.l214.one_read1_kernel_tiers`, `steelman.l175.kernel_s0_s4`; tasks F8, F9).
    PAYS: the floating-point error theorem for the read `R_n(e) = e I + (1 - e) n nᵀ` in the kernel's order: if the
    computed quotient `dh` is within `εd` of `(a · v) / (a · a)` and each of the four entry operations is within `η`
    of its exact result, the computed entry is within `|a i| εd + 3 η` of the spec's.
    EXPECTED: proved with added hypotheses: `hd` (the two ordered dot products and the division, whose own
    accumulation is `ordered_sum_error`'s to give) and `h1` to `h4` (the tier's rounding, which Lean does not model).
    MUST NOT ASSUME: closeness of `out` to the spec, or a unit axis.
    ONE OR THE SET: one thing, one kernel tier's read at one entry; nothing of two tiers together.
    THE READER: does not enter: one application of the read, one axis and one keep in `[0, 1]`, as `gw_read`
    admits; nothing across frames, so no statement about a kept or a fresh reader.
    IT DOES NOT SAY: that the tiers agree bit for bit; a bound of one tier against the spec gives two tiers within
    twice the bound of each other, not equal bytes. That agreement is a claim of the set of tiers and the run's. -/
theorem read_tier_error {d : ℕ} (a : Fin d → ℝ) (ha : a ≠ 0) (e : ℝ) (he0 : 0 ≤ e) (he1 : e ≤ 1)
    (v : Fin d → ℝ) (i : Fin d) (dh along across scaled out εd η : ℝ)
    (hd : |dh - Matrix.dotProduct a v / Matrix.dotProduct a a| ≤ εd)
    (h1 : |along - a i * dh| ≤ η)
    (h2 : |across - (v i - along)| ≤ η)
    (h3 : |scaled - e * across| ≤ η)
    (h4 : |out - (along + scaled)| ≤ η) :
    |out - (ReadAny.readMat ((Real.sqrt (Matrix.dotProduct a a))⁻¹ • a) e).mulVec v i|
      ≤ |a i| * εd + 3 * η := by
  have hspec : (ReadAny.readMat ((Real.sqrt (Matrix.dotProduct a a))⁻¹ • a) e).mulVec v i
      = e * v i + (1 - e) * (Matrix.dotProduct a v / Matrix.dotProduct a a) * a i :=
    congrFun (ReadAny.readMat_unnormalised a ha e v) i
  rw [hspec]
  exact read_entry_bound (a i) (v i) e (Matrix.dotProduct a v / Matrix.dotProduct a a) dh along across scaled out
    εd η he0 he1 hd h1 h2 h3 h4

/- PLANTED FALSE VARIANT (must fail): one number changed, `3 * η` to `2 * η`.
theorem read_tier_error_planted {d : ℕ} (a : Fin d → ℝ) (ha : a ≠ 0) (e : ℝ) (he0 : 0 ≤ e) (he1 : e ≤ 1)
    (v : Fin d → ℝ) (i : Fin d) (dh along across scaled out εd η : ℝ)
    (hd : |dh - Matrix.dotProduct a v / Matrix.dotProduct a a| ≤ εd)
    (h1 : |along - a i * dh| ≤ η) (h2 : |across - (v i - along)| ≤ η)
    (h3 : |scaled - e * across| ≤ η) (h4 : |out - (along + scaled)| ≤ η) :
    |out - (ReadAny.readMat ((Real.sqrt (Matrix.dotProduct a a))⁻¹ • a) e).mulVec v i|
      ≤ |a i| * εd + 2 * η :=
  read_tier_error a ha e he0 he1 v i dh along across scaled out εd η hd h1 h2 h3 h4
-/

/-- **P02, the diagram for an ordered sum** (leg `steelman.l805.instrument_silicon`; tasks F8, B1).
    PAYS: `F_impl ∘ E = E ∘ F_spec` for the driver's sum: `acc` is the tier's accumulator read as reals (`E`), started
    at `+0.0`, adding the tier's integrand `gh` in the stated order; `g` is the spec's integrand.
    EXPECTED: proved with added hypotheses: every operation exact (`hpt`, `hadd`). A tier with rounding does not meet
    them; `ordered_sum_error` is the form that does.
    MUST NOT ASSUME: the total; each hypothesis is one step or one point.
    ONE OR THE SET: one thing, one tier's sum against its spec.
    THE READER: does not enter: one integrand `g` at every one of the `N` points, one sum; nothing across frames. -/
theorem tier_diagram_exact (g gh acc : ℕ → ℝ) (N : ℕ) (h0 : acc 0 = 0)
    (hpt : ∀ k, k < N → gh k = g k)
    (hadd : ∀ k, k < N → acc (k + 1) = acc k + gh k) :
    ∀ n, n ≤ N → acc n = ∑ k ∈ Finset.range n, g k := by
  intro n
  induction n with
  | zero => intro _; simp [h0]
  | succ n ih =>
    intro hn
    have hlt : n < N := hn
    rw [Finset.sum_range_succ, hadd n hlt, hpt n hlt, ih (Nat.le_of_lt hlt)]

/- PLANTED FALSE VARIANT (must fail): one direction changed, the accumulator subtracts.
theorem tier_diagram_exact_planted (g gh acc : ℕ → ℝ) (N : ℕ) (h0 : acc 0 = 0)
    (hpt : ∀ k, k < N → gh k = g k)
    (hadd : ∀ k, k < N → acc (k + 1) = acc k - gh k) :
    ∀ n, n ≤ N → acc n = ∑ k ∈ Finset.range n, g k := by
  intro n
  induction n with
  | zero => intro _; simp [h0]
  | succ n ih =>
    intro hn
    have hlt : n < N := hn
    rw [Finset.sum_range_succ, hadd n hlt, hpt n hlt, ih (Nat.le_of_lt hlt)]
-/

/-- **P02, the error accumulated over an ordered sum** (leg `steelman.l805.instrument_silicon`; tasks F8, B1).
    PAYS: the floating-point error theorem for the read's points and the driver's sum: with each point's integrand
    within `ε` of the spec's and each addition within `η` of the exact sum of its operands, the accumulator after `n`
    points is within `n (ε + η)` of the spec's sum.
    EXPECTED: proved with added hypotheses, `hpt` (the integrand tier at a point) and `hadd` (one addition's
    rounding): Lean has neither the WAT tier's operations nor light's integrand.
    MUST NOT ASSUME: a bound on any partial sum against the spec; the bound is built by induction from the steps.
    ONE OR THE SET: one thing, one kernel tier against its spec. It is not a statement of two tiers agreeing bit for
    bit; that agreement is a run's record.
    THE READER: does not enter: one integrand `g` at every point, one accumulator in one order; nothing across
    frames. `g`, `gh` and `acc` are any functions: nothing here ties them to light's integrand. -/
theorem ordered_sum_error (g gh acc : ℕ → ℝ) (ε η : ℝ) (N : ℕ) (h0 : acc 0 = 0)
    (hpt : ∀ k, k < N → |gh k - g k| ≤ ε)
    (hadd : ∀ k, k < N → |acc (k + 1) - (acc k + gh k)| ≤ η) :
    ∀ n, n ≤ N → |acc n - ∑ k ∈ Finset.range n, g k| ≤ (n : ℝ) * (ε + η) := by
  intro n
  induction n with
  | zero => intro _; simp [h0]
  | succ n ih =>
    intro hn
    have hlt : n < N := hn
    obtain ⟨i1, i2⟩ := abs_le.mp (ih (Nat.le_of_lt hlt))
    obtain ⟨p1, p2⟩ := abs_le.mp (hpt n hlt)
    obtain ⟨s1, s2⟩ := abs_le.mp (hadd n hlt)
    rw [Finset.sum_range_succ, abs_le]
    push_cast
    constructor
    · nlinarith [i1, p1, s1]
    · nlinarith [i2, p2, s2]

/- PLANTED FALSE VARIANT (must fail): one number changed, the bound `n (ε + η)` to `n ε`: the additions' rounding
   dropped.
theorem ordered_sum_error_planted (g gh acc : ℕ → ℝ) (ε η : ℝ) (N : ℕ) (h0 : acc 0 = 0)
    (hpt : ∀ k, k < N → |gh k - g k| ≤ ε)
    (hadd : ∀ k, k < N → |acc (k + 1) - (acc k + gh k)| ≤ η) :
    ∀ n, n ≤ N → |acc n - ∑ k ∈ Finset.range n, g k| ≤ (n : ℝ) * ε := by
  intro n hn
  exact ordered_sum_error g gh acc ε η N h0 hpt hadd n hn
-/

/-- **P02, light's integrand tier at 65,536 points** (leg `steelman.l805.instrument_silicon`, 34 legs; tasks F8, B1).
    PAYS: F8's statement for light's integrand tier in its error-theorem form: over the 65,536-point read and the
    driver's sum the tier is within `65536 (ε + η)` of the spec's sum.
    EXPECTED: proved with added hypotheses, `hpt` and `hadd` as in `ordered_sum_error`. The values of `ε` and `η` on
    the WAT tier are not derived here.
    MUST NOT ASSUME: the total's closeness.
    ONE OR THE SET: one thing, one kernel tier against its spec; the 65,536 points are one read's points, summed, and
    the theorem says nothing of a joint of two readers.
    THE READER: does not enter: one integrand at all 65,536 points of one sum. `g`, `gh` and `acc` are any
    functions; the name says which tier the hypotheses are meant for, the theorem does not bind it. -/
theorem light_read_error (g gh acc : ℕ → ℝ) (ε η : ℝ) (h0 : acc 0 = 0)
    (hpt : ∀ k, k < 65536 → |gh k - g k| ≤ ε)
    (hadd : ∀ k, k < 65536 → |acc (k + 1) - (acc k + gh k)| ≤ η) :
    |acc 65536 - ∑ k ∈ Finset.range 65536, g k| ≤ 65536 * (ε + η) := by
  have h := ordered_sum_error g gh acc ε η 65536 h0 hpt hadd 65536 le_rfl
  exact_mod_cast h

/- PLANTED FALSE VARIANT (must fail): one number changed, the bound's `65536` to `65535`.
theorem light_read_error_planted (g gh acc : ℕ → ℝ) (ε η : ℝ) (h0 : acc 0 = 0)
    (hpt : ∀ k, k < 65536 → |gh k - g k| ≤ ε)
    (hadd : ∀ k, k < 65536 → |acc (k + 1) - (acc k + gh k)| ≤ η) :
    |acc 65536 - ∑ k ∈ Finset.range 65536, g k| ≤ 65535 * (ε + η) := by
  have h := ordered_sum_error g gh acc ε η 65536 h0 hpt hadd 65536 le_rfl
  exact_mod_cast h
-/

/-! ## P12. The binder set of the chain's entry points

Every declaration of this section PAYS P12 (leg `steelman.l85.hypotheses_counted`, 22 legs; task F10a). EXPECTED: proved
as stated. MUST NOT ASSUME: nothing is proved of the chain here; each term only rebuilds a hypothesis structure from its
fields or applies an entry point to its binders, so no field is given a value. ONE OR THE SET: the set, the 55 binders
together as the entry points carry them; no statement of one binder's truth. THE READER: does not enter; these are
statements about the hypotheses' form, and the reads they name (`EngineRead`, `Rows`) are carried as they are. -/

/-- One proof of one proposition, counted as one. `counted h` elaborates only where `h` proves a proposition, so a
    field that became data fails. -/
def counted {p : Prop} (_ : p) : ℕ := 1

/-! ### Each structure from its fields, each field as stated -/

/-- `EndToEnd.Ruled` has exactly these fifteen fields, seven of them propositions, each as stated. -/
def ruledOf (actAngle : ℝ)
    (act_fills : (8 * (ForceWhole.coupling ClosedGroup.colour 0 actAngle / 4)) * Real.log 16 = Real.log 16)
    (lightCoupling : ℚ)
    (light_whole : Whole.sumOver (fun q _ => lightCoupling * (q * q)) = 1)
    (holderAcross : ℕ)
    (holder_span : holderAcross = 2 * 2)
    (forceAt : ℝ → ℝ → ℚ)
    (brokenAt : ℝ → ℝ → ℚ → ℚ → ℚ)
    (force_whole_every_scale :
      ∀ v μ, v ≤ μ → GaugeCarryPaid.WritesWhole (GaugeCarryPaid.act v (forceAt v) (brokenAt v) μ))
    (lightAt : ℝ → ℝ → ℚ)
    (light_whole_every_scale : ∀ v μ, v ≤ μ → Whole.sumOver (fun q _ => lightAt v μ * (q * q)) = 1)
    (fillDeficit : ℕ → ℝ)
    (fill_is_record : ∃ k : Axis → ℝ, Phi k ≠ 0 ∧ ∀ t, fillDeficit t = 1 - orbitShare k (5 * t))
    (legYukawa : Fin 3 → ℝ)
    (soft_hold : PartnerScale.NoRun legYukawa EndToEnd.legC) : EndToEnd.Ruled :=
  ⟨actAngle, act_fills, lightCoupling, light_whole, holderAcross, holder_span, forceAt, brokenAt,
    force_whole_every_scale, lightAt, light_whole_every_scale, fillDeficit, fill_is_record, legYukawa, soft_hold⟩

/- PLANTED FALSE VARIANT (must fail): one number changed, `holder_span : holderAcross = 2 * 3`.
def ruledOf_planted (r : EndToEnd.Ruled) (holder_span : r.holderAcross = 2 * 3) : EndToEnd.Ruled :=
  ⟨r.actAngle, r.act_fills, r.lightCoupling, r.light_whole, r.holderAcross, holder_span, r.forceAt, r.brokenAt,
    r.force_whole_every_scale, r.lightAt, r.light_whole_every_scale, r.fillDeficit, r.fill_is_record, r.legYukawa,
    r.soft_hold⟩
-/

/-- `EndToEnd.Measured` has exactly these eighteen fields, ten of them propositions, each as stated. -/
def measuredOf (lnK1 : ℝ) (lnK1_window : 62.40 ≤ lnK1 ∧ lnK1 ≤ 62.42)
    (rhoQ : ℝ) (rhoQ_pos : 0 < rhoQ) (rhoQ_value : rhoQ = 2.2404)
    (vu : ℝ) (vu_value : vu = 174.10)
    (planck : ℝ) (planck_value : planck = 1.22089e19)
    (pivotY : ℝ) (pivotY_window : 64.02 ≤ pivotY ∧ pivotY ≤ 64.05)
    (amplitude : ℝ) (amplitude_value : amplitude = 2.099e-9)
    (epoch : ℝ) (epoch_pos : 0 < epoch)
    (epoch_size : (1 / 4) * Real.log 2 * (pivotY / Real.log 3) ^ 2 / (4 * Real.log 3)
      / (Real.pi * (StraightLine.cellWidth (Real.log 16) / 3) ^ 2 * (6 * epoch) ^ 2) = amplitude)
    (alphaInvMZ : ℝ) (alphaInvMZ_value : alphaInvMZ = 127.95) : EndToEnd.Measured :=
  ⟨lnK1, lnK1_window, rhoQ, rhoQ_pos, rhoQ_value, vu, vu_value, planck, planck_value, pivotY, pivotY_window,
    amplitude, amplitude_value, epoch, epoch_pos, epoch_size, alphaInvMZ, alphaInvMZ_value⟩

/- PLANTED FALSE VARIANT (must fail): one number changed, `rhoQ_value : m.rhoQ = 2.2405`.
def measuredOf_planted (m : EndToEnd.Measured) (rhoQ_value : m.rhoQ = 2.2405) : EndToEnd.Measured :=
  ⟨m.lnK1, m.lnK1_window, m.rhoQ, m.rhoQ_pos, rhoQ_value, m.vu, m.vu_value, m.planck, m.planck_value, m.pivotY,
    m.pivotY_window, m.amplitude, m.amplitude_value, m.epoch, m.epoch_pos, m.epoch_size, m.alphaInvMZ,
    m.alphaInvMZ_value⟩
-/

/-- `EndToEnd.EngineRead` has exactly these twenty-four fields, twelve of them propositions, each as stated. -/
def engineReadOf (x0 : ℝ) (x0_value : x0 = 0.0213699295377)
    (dGamma90 : ℝ) (dGamma90_value : dGamma90 = 6.614754691e-3)
    (dF90 : ℝ) (dF90_value : dF90 = 0.021923451550)
    (dGamma95 : ℝ) (dGamma95_value : dGamma95 = 2.282753457e-2)
    (dF95 : ℝ) (dF95_value : dF95 = 0.021659187058)
    (dGamma1 : ℝ) (dGamma1_value : dGamma1 = 3.414723001e-2)
    (dF1 : ℝ) (dF1_value : dF1 = 0.0213699295377)
    (nu : ℝ) (nu_value : nu = 0.5129)
    (hH0 : ℝ) (hH0_value : hH0 = 25.1067)
    (ctTurn : ℝ) (ctTurn_value : ctTurn = 1.88e-4)
    (partnerScale : ℝ) (partnerScale_value : partnerScale = 796.62)
    (wallScale : ℝ) (wallScale_value : wallScale = 7.83e15) : EndToEnd.EngineRead :=
  ⟨x0, x0_value, dGamma90, dGamma90_value, dF90, dF90_value, dGamma95, dGamma95_value, dF95, dF95_value,
    dGamma1, dGamma1_value, dF1, dF1_value, nu, nu_value, hH0, hH0_value, ctTurn, ctTurn_value,
    partnerScale, partnerScale_value, wallScale, wallScale_value⟩

/- PLANTED FALSE VARIANT (must fail): one number changed, `nu_value : e.nu = 0.5128`.
def engineReadOf_planted (e : EndToEnd.EngineRead) (nu_value : e.nu = 0.5128) : EndToEnd.EngineRead :=
  ⟨e.x0, e.x0_value, e.dGamma90, e.dGamma90_value, e.dF90, e.dF90_value, e.dGamma95, e.dGamma95_value, e.dF95,
    e.dF95_value, e.dGamma1, e.dGamma1_value, e.dF1, e.dF1_value, e.nu, nu_value, e.hH0, e.hH0_value, e.ctTurn,
    e.ctTurn_value, e.partnerScale, e.partnerScale_value, e.wallScale, e.wallScale_value⟩
-/

/-- `EndToEnd.Owed m e` has exactly these eight fields, four of them propositions, each as stated. -/
def owedOf (m : EndToEnd.Measured) (e : EndToEnd.EngineRead)
    (weakRead : NuOrbits.Row → Bool)
    (weak_light : ∀ r, r ≠ NuOrbits.Row.fastWith →
      (weakRead r = true ↔ r = NuOrbits.Row.fastAgainst ∨ r = NuOrbits.Row.rest ∨ r = NuOrbits.Row.thirdWith))
    (m1 : ℝ) (m1_link : m1 = m.rhoQ)
    (strength : ℝ) (share : ℝ)
    (share_range : 4 * Real.pi / m.alphaInvMZ ≤ share ∧ share ≤ 3 / 16)
    (last_write_whole : 2 * m.epoch ≤ e.nu / (share * |EndToEnd.dLin strength|)) : EndToEnd.Owed m e :=
  ⟨weakRead, weak_light, m1, m1_link, strength, share, share_range, last_write_whole⟩

/- PLANTED FALSE VARIANT (must fail): one number changed, the share's ceiling `3 / 16` to `3 / 17`.
def owedOf_planted (m : EndToEnd.Measured) (e : EndToEnd.EngineRead) (o : EndToEnd.Owed m e)
    (share_range : 4 * Real.pi / m.alphaInvMZ ≤ o.share ∧ o.share ≤ 3 / 17) : EndToEnd.Owed m e :=
  ⟨o.weakRead, o.weak_light, o.m1, o.m1_link, o.strength, o.share, share_range, o.last_write_whole⟩
-/

/-- `NuThirdRead.Rows` has exactly these eight fields, four of them propositions, each as stated. -/
def rowsOf (deltaT barT deltaW barW : ℝ)
    (deltaT_value : deltaT = -1.553700760e-6)
    (barT_value : barT = 8.9978e-14)
    (deltaW_value : deltaW = -5.579014276e-6)
    (barW_value : barW = 9.6389e-14) : NuThirdRead.Rows :=
  ⟨deltaT, barT, deltaW, barW, deltaT_value, barT_value, deltaW_value, barW_value⟩

/- PLANTED FALSE VARIANT (must fail): one direction changed, the sign of `deltaT`.
def rowsOf_planted (deltaT barT deltaW barW : ℝ)
    (deltaT_value : deltaT = 1.553700760e-6)
    (barT_value : barT = 8.9978e-14)
    (deltaW_value : deltaW = -5.579014276e-6)
    (barW_value : barW = 9.6389e-14) : NuThirdRead.Rows :=
  ⟨deltaT, barT, deltaW, barW, deltaT_value, barT_value, deltaW_value, barW_value⟩
-/

/-- The return algebra has exactly these five fields, each as stated. -/
theorem returnsOf (Obs : RelationalEndToEnd.M3) (transfer : Fin 3 → Fin 3 → RelationalEndToEnd.M3)
    (generators : Set RelationalEndToEnd.M3) (Hu Hd : RelationalEndToEnd.M3)
    (accessible : Obs.det ≠ 0)
    (classTransfer : ∃ j k : Fin 3, j ≠ k ∧ transfer j k ≠ 0)
    (scalarCommutant : ∀ X : RelationalEndToEnd.M3,
      (∀ A ∈ generators, RelationalEndToEnd.bracket X A = 0) → ∃ c : ℂ, X = c • (1 : RelationalEndToEnd.M3))
    (noncommuting : RelationalEndToEnd.bracket Hu Hd ≠ 0)
    (cp : (RelationalEndToEnd.bracket Hu Hd).det.im ≠ 0) :
    RelationalEndToEnd.RELATIONAL_RETURN_ALGEBRA_01 Obs transfer generators Hu Hd :=
  ⟨accessible, classTransfer, scalarCommutant, noncommuting, cp⟩

/- PLANTED FALSE VARIANT (must fail): one field dropped, `cp`.
theorem returnsOf_planted (Obs : RelationalEndToEnd.M3) (transfer : Fin 3 → Fin 3 → RelationalEndToEnd.M3)
    (generators : Set RelationalEndToEnd.M3) (Hu Hd : RelationalEndToEnd.M3)
    (accessible : Obs.det ≠ 0)
    (classTransfer : ∃ j k : Fin 3, j ≠ k ∧ transfer j k ≠ 0)
    (scalarCommutant : ∀ X : RelationalEndToEnd.M3,
      (∀ A ∈ generators, RelationalEndToEnd.bracket X A = 0) → ∃ c : ℂ, X = c • (1 : RelationalEndToEnd.M3))
    (noncommuting : RelationalEndToEnd.bracket Hu Hd ≠ 0) :
    RelationalEndToEnd.RELATIONAL_RETURN_ALGEBRA_01 Obs transfer generators Hu Hd :=
  ⟨accessible, classTransfer, scalarCommutant, noncommuting⟩
-/

/-- `EffectiveCone` has exactly these two fields, each as stated. -/
theorem coneOf {Species : Type*} (D : Species → Fin 3 → Fin 3 → ℝ) (c : ℝ)
    (positive : 0 < c)
    (common : ∀ s i j, D s i j = if i = j then c ^ 2 else 0) :
    RelationalEndToEnd.EffectiveCone D c :=
  ⟨positive, common⟩

/- PLANTED FALSE VARIANT (must fail): one number changed, the common value `c ^ 2` to `c ^ 3`.
theorem coneOf_planted {Species : Type*} (D : Species → Fin 3 → Fin 3 → ℝ) (c : ℝ)
    (positive : 0 < c)
    (common : ∀ s i j, D s i j = if i = j then c ^ 3 else 0) :
    RelationalEndToEnd.EffectiveCone D c :=
  ⟨positive, common⟩
-/

/-! ### Each structure from its own projections, by name -/

/-- `Ruled` is its fifteen named fields and nothing else. -/
theorem ruled_eta (r : EndToEnd.Ruled) :
    r = ⟨r.actAngle, r.act_fills, r.lightCoupling, r.light_whole, r.holderAcross, r.holder_span, r.forceAt,
      r.brokenAt, r.force_whole_every_scale, r.lightAt, r.light_whole_every_scale, r.fillDeficit,
      r.fill_is_record, r.legYukawa, r.soft_hold⟩ := rfl

/-- `Measured` is its eighteen named fields and nothing else. -/
theorem measured_eta (m : EndToEnd.Measured) :
    m = ⟨m.lnK1, m.lnK1_window, m.rhoQ, m.rhoQ_pos, m.rhoQ_value, m.vu, m.vu_value, m.planck, m.planck_value,
      m.pivotY, m.pivotY_window, m.amplitude, m.amplitude_value, m.epoch, m.epoch_pos, m.epoch_size,
      m.alphaInvMZ, m.alphaInvMZ_value⟩ := rfl

/-- `EngineRead` is its twenty-four named fields and nothing else. -/
theorem engineRead_eta (e : EndToEnd.EngineRead) :
    e = ⟨e.x0, e.x0_value, e.dGamma90, e.dGamma90_value, e.dF90, e.dF90_value, e.dGamma95, e.dGamma95_value,
      e.dF95, e.dF95_value, e.dGamma1, e.dGamma1_value, e.dF1, e.dF1_value, e.nu, e.nu_value, e.hH0,
      e.hH0_value, e.ctTurn, e.ctTurn_value, e.partnerScale, e.partnerScale_value, e.wallScale,
      e.wallScale_value⟩ := rfl

/-- `Owed m e` is its eight named fields and nothing else. -/
theorem owed_eta (m : EndToEnd.Measured) (e : EndToEnd.EngineRead) (o : EndToEnd.Owed m e) :
    o = ⟨o.weakRead, o.weak_light, o.m1, o.m1_link, o.strength, o.share, o.share_range,
      o.last_write_whole⟩ := rfl

/-- `Rows` is its eight named fields and nothing else. -/
theorem rows_eta (r : NuThirdRead.Rows) :
    r = ⟨r.deltaT, r.barT, r.deltaW, r.barW, r.deltaT_value, r.barT_value, r.deltaW_value, r.barW_value⟩ := rfl

/- PLANTED FALSE VARIANT (must fail): one field left out of the constructor, `barW_value`.
theorem rows_eta_planted (r : NuThirdRead.Rows) :
    r = ⟨r.deltaT, r.barT, r.deltaW, r.barW, r.deltaT_value, r.barT_value, r.deltaW_value⟩ := rfl
-/

/-- The return algebra is its five named fields. -/
theorem returns_fields {Obs : RelationalEndToEnd.M3} {transfer : Fin 3 → Fin 3 → RelationalEndToEnd.M3}
    {generators : Set RelationalEndToEnd.M3} {Hu Hd : RelationalEndToEnd.M3}
    (h : RelationalEndToEnd.RELATIONAL_RETURN_ALGEBRA_01 Obs transfer generators Hu Hd) :
    RelationalEndToEnd.RELATIONAL_RETURN_ALGEBRA_01 Obs transfer generators Hu Hd :=
  ⟨h.accessible, h.classTransfer, h.scalarCommutant, h.noncommuting, h.cp⟩

/-- The cone is its two named fields. -/
theorem cone_fields {Species : Type*} {D : Species → Fin 3 → Fin 3 → ℝ} {c : ℝ}
    (h : RelationalEndToEnd.EffectiveCone D c) : RelationalEndToEnd.EffectiveCone D c :=
  ⟨h.positive, h.common⟩

/-! ### Each entry point applied to exactly its binders -/

/-- `end_to_end_forced` and `link_gauge_group` take no binder. -/
theorem forced_binders : True := by
  have _h : _ ∧ _ := EndToEnd.end_to_end_forced
  have _g : _ ∧ _ := EndToEndGroup.link_gauge_group
  trivial

/-- `end_to_end_ruled` takes `Ruled` alone. -/
theorem end_to_end_ruled_binders (r : EndToEnd.Ruled) : True := by
  have _h : _ ∧ _ := EndToEnd.end_to_end_ruled r
  trivial

/-- `end_to_end` takes `Ruled`, `Measured`, `EngineRead` and `Owed`, and no more. -/
theorem end_to_end_binders (r : EndToEnd.Ruled) (m : EndToEnd.Measured) (e : EndToEnd.EngineRead)
    (o : EndToEnd.Owed m e) : True := by
  have _h : _ ∧ _ := EndToEnd.end_to_end r m e o
  trivial

/- PLANTED FALSE VARIANT (must fail): one binder left out, `Owed`.
theorem end_to_end_binders_planted (r : EndToEnd.Ruled) (m : EndToEnd.Measured) (e : EndToEnd.EngineRead) :
    True := by
  have _h : _ ∧ _ := EndToEnd.end_to_end r m e
  trivial
-/

/-- `short_chain` takes `Rows` and `Ruled`, and no more. -/
theorem short_chain_binders (rows : NuThirdRead.Rows) (ruled : EndToEnd.Ruled) : True := by
  have _h : _ ∧ _ := EndToEndShort.short_chain rows ruled
  trivial

/-- `rca_end_to_end` takes exactly these: three propositions on the maps, the return algebra and the cone. -/
theorem rca_binders {E : Type*} [AddCommGroup E] [Module ℂ E] [FiniteDimensional ℂ E]
    (P Q T : E →ₗ[ℂ] E) (S : Set E)
    (hPQ : P.comp Q = 0)
    (hreturn : P.comp (T.comp Q) ≠ 0)
    (hinj : Function.Injective T)
    (Obs : RelationalEndToEnd.M3) (transfer : Fin 3 → Fin 3 → RelationalEndToEnd.M3)
    (generators : Set RelationalEndToEnd.M3) (Hu Hd : RelationalEndToEnd.M3)
    {Species : Type*} (D : Species → Fin 3 → Fin 3 → ℝ) (c : ℝ)
    (returns : RelationalEndToEnd.RELATIONAL_RETURN_ALGEBRA_01 Obs transfer generators Hu Hd)
    (cone : RelationalEndToEnd.EffectiveCone D c) :
    RelationalEndToEnd.MicroscopicFoundation :=
  (RelationalEndToEnd.rca_end_to_end P Q T S hPQ hreturn hinj Obs transfer generators Hu Hd D c returns cone).1

/-- `contact_end_to_end` takes exactly these: the three on the maps, the return algebra, and the cone's eight. -/
theorem contact_binders {E : Type*} [AddCommGroup E] [Module ℂ E] [FiniteDimensional ℂ E]
    (P Q T : E →ₗ[ℂ] E) (seed : Set E)
    (hPQ : P.comp Q = 0)
    (hreturn : P.comp (T.comp Q) ≠ 0)
    (hinj : Function.Injective T)
    (obs : RelationalEndToEnd.M3) (transfer : Fin 3 → Fin 3 → RelationalEndToEnd.M3)
    (generators : Set RelationalEndToEnd.M3) (Hu Hd : RelationalEndToEnd.M3)
    (returns : RelationalEndToEnd.RELATIONAL_RETURN_ALGEBRA_01 obs transfer generators Hu Hd)
    {S : Type*} (D : S → Matrix (Fin 3) (Fin 3) ℝ)
    (t x : S → ℝ) (ZE ZB : ℝ)
    (he : 0 < ZE) (hb : 0 < ZB)
    (ht : ∀ s, 0 < t s)
    (axis : ∀ s, D s 0 0 = x s / t s)
    (symm : ∀ s, (D s).transpose = D s)
    (cyc : ∀ s i j, D s (i + 1) (j + 1) = D s i j)
    (refl : ∀ s (k : Fin 3 → ℝ), FinalThree.cyclicQuad (D s 0 0) (D s 0 1) ![-k 0, k 1, k 2] =
      FinalThree.cyclicQuad (D s 0 0) (D s 0 1) k)
    (cross : ∀ s, x s * ZE = ZB * t s) :
    RelationalEndToEnd.MicroscopicFoundation :=
  (ContactEndToEnd.contact_end_to_end P Q T seed hPQ hreturn hinj obs transfer generators Hu Hd returns D t x
    ZE ZB he hb ht axis symm cyc refl cross).1

/-! ### The count -/

/-- The propositions of each structure, one entry each. -/
def ruledProps (r : EndToEnd.Ruled) : List ℕ :=
  [counted r.act_fills, counted r.light_whole, counted r.holder_span, counted r.force_whole_every_scale,
    counted r.light_whole_every_scale, counted r.fill_is_record, counted r.soft_hold]

def measuredProps (m : EndToEnd.Measured) : List ℕ :=
  [counted m.lnK1_window, counted m.rhoQ_pos, counted m.rhoQ_value, counted m.vu_value, counted m.planck_value,
    counted m.pivotY_window, counted m.amplitude_value, counted m.epoch_pos, counted m.epoch_size,
    counted m.alphaInvMZ_value]

def engineReadProps (e : EndToEnd.EngineRead) : List ℕ :=
  [counted e.x0_value, counted e.dGamma90_value, counted e.dF90_value, counted e.dGamma95_value,
    counted e.dF95_value, counted e.dGamma1_value, counted e.dF1_value, counted e.nu_value, counted e.hH0_value,
    counted e.ctTurn_value, counted e.partnerScale_value, counted e.wallScale_value]

def owedProps {m : EndToEnd.Measured} {e : EndToEnd.EngineRead} (o : EndToEnd.Owed m e) : List ℕ :=
  [counted o.weak_light, counted o.m1_link, counted o.share_range, counted o.last_write_whole]

def rowsProps (r : NuThirdRead.Rows) : List ℕ :=
  [counted r.deltaT_value, counted r.barT_value, counted r.deltaW_value, counted r.barW_value]

def returnsProps {Obs : RelationalEndToEnd.M3} {transfer : Fin 3 → Fin 3 → RelationalEndToEnd.M3}
    {generators : Set RelationalEndToEnd.M3} {Hu Hd : RelationalEndToEnd.M3}
    (h : RelationalEndToEnd.RELATIONAL_RETURN_ALGEBRA_01 Obs transfer generators Hu Hd) : List ℕ :=
  [counted h.accessible, counted h.classTransfer, counted h.scalarCommutant, counted h.noncommuting, counted h.cp]

def coneProps {Species : Type*} {D : Species → Fin 3 → Fin 3 → ℝ} {c : ℝ}
    (h : RelationalEndToEnd.EffectiveCone D c) : List ℕ :=
  [counted h.positive, counted h.common]

/-- The counts, structure by structure: 7, 10, 12, 4, 4. -/
theorem structure_counts (r : EndToEnd.Ruled) (m : EndToEnd.Measured) (e : EndToEnd.EngineRead)
    (o : EndToEnd.Owed m e) (rows : NuThirdRead.Rows) :
    (ruledProps r).length = 7 ∧ (measuredProps m).length = 10 ∧ (engineReadProps e).length = 12 ∧
    (owedProps o).length = 4 ∧ (rowsProps rows).length = 4 :=
  ⟨rfl, rfl, rfl, rfl, rfl⟩

/- PLANTED FALSE VARIANT (must fail): one number changed, `Ruled`'s seven to eight.
theorem structure_counts_planted (r : EndToEnd.Ruled) : (ruledProps r).length = 8 := rfl
-/

/-- **The entry points carry 55 distinct `Prop` binders**: `Ruled` 7, `Measured` 10, `EngineRead` 12, `Owed` 4,
    `Rows` 4, the three on the maps (shared by `rca_end_to_end` and `contact_end_to_end`), the return algebra's 5
    (shared), `EffectiveCone`'s 2, and the cone's eight binders of `contact_end_to_end`. Every entry is `counted`, so
    each is a proof of a proposition; the binders are those `rca_binders` and `contact_binders` pass on. The list is
    written by hand: Lean ties each entry to a binder's type, not the list to the entry points, so a new entry point
    or a new hypothesis structure is not caught here until it is added. -/
theorem distinct_binders_55 (r : EndToEnd.Ruled) (m : EndToEnd.Measured) (e : EndToEnd.EngineRead)
    (o : EndToEnd.Owed m e) (rows : NuThirdRead.Rows)
    {E : Type*} [AddCommGroup E] [Module ℂ E]
    (P Q T : E →ₗ[ℂ] E)
    (hPQ : P.comp Q = 0)
    (hreturn : P.comp (T.comp Q) ≠ 0)
    (hinj : Function.Injective T)
    (Obs : RelationalEndToEnd.M3) (transfer : Fin 3 → Fin 3 → RelationalEndToEnd.M3)
    (generators : Set RelationalEndToEnd.M3) (Hu Hd : RelationalEndToEnd.M3)
    (returns : RelationalEndToEnd.RELATIONAL_RETURN_ALGEBRA_01 Obs transfer generators Hu Hd)
    {Species : Type*} (D : Species → Fin 3 → Fin 3 → ℝ) (c : ℝ)
    (cone : RelationalEndToEnd.EffectiveCone D c)
    {S : Type*} (D' : S → Matrix (Fin 3) (Fin 3) ℝ)
    (t x : S → ℝ) (ZE ZB : ℝ)
    (he : 0 < ZE) (hb : 0 < ZB)
    (ht : ∀ s, 0 < t s)
    (axis : ∀ s, D' s 0 0 = x s / t s)
    (symm : ∀ s, (D' s).transpose = D' s)
    (cyc : ∀ s i j, D' s (i + 1) (j + 1) = D' s i j)
    (refl : ∀ s (k : Fin 3 → ℝ), FinalThree.cyclicQuad (D' s 0 0) (D' s 0 1) ![-k 0, k 1, k 2] =
      FinalThree.cyclicQuad (D' s 0 0) (D' s 0 1) k)
    (cross : ∀ s, x s * ZE = ZB * t s) :
    (ruledProps r ++ measuredProps m ++ engineReadProps e ++ owedProps o ++ rowsProps rows
      ++ [counted hPQ, counted hreturn, counted hinj]
      ++ returnsProps returns ++ coneProps cone
      ++ [counted he, counted hb, counted ht, counted axis, counted symm, counted cyc, counted refl,
          counted cross]).length = 55 := rfl

/- PLANTED FALSE VARIANT (must fail): one number changed, 55 to 54. The statement of `distinct_binders_55` with
   `.length = 54 := rfl`. -/

end

end CIRISHolon.Paid2
