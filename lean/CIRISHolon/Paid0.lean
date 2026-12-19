/-
CIRISHolon.Paid0: owed items paid in Lean (label pay0; the list is `--weak`'s and the audits' owed items P01 to P70).

Nothing here was checked on the machine that wrote it (no Lean there): CI's `lake build` is the check. Every existing
statement is taken as true as generated and cited by name; no existing file is edited.

Every theorem's docstring says: what it pays (item, leg, task), the outcome expected, what it must NOT assume, whether it
speaks of ONE thing or of the SET (walkers, copies, words, readers together), and where the READER is (kept, fresh, or
does not enter). The three relational misfits of `conformance/gravity/MISFITS.md` (M-LONE-READ-FOR-A-JOINT,
M-READER-LEFT-OUT, M-JOINT-NOT-MEASURED) are answered there.

After each theorem a comment block `PLANTED-FALSE Pnn` holds the statement with one number or one direction changed,
"proved" by the true theorem's proof, for a later CI check that it FAILS.

PAID (a theorem below):
  P03, P04, P07, P08, P09, P13, P15 (one direction), P16, P19, P25, P27 (in part), P28, P31, P32, P33, P34, P40, P41,
  P42, P43, P44 (in part), P45, P47 (in part), P49, P52, P53, P54, P55, P56 (in part), P57, P58 (in part), P59, P60 (in
  part), P61, P62, P63, P64, P66.

NOT ATTEMPTED (no theorem, the reason in one line each):
  P01  A9b's encounter rule and finite-density state: no state space in Lean yet (A9a), the derivation is not written.
  P05  the kept every-hop carrier's leak per beat: Lean has no definition of that carrier's beat (only `KeptLeak`'s forms).
  P06  the kept once-a-frame leak's zero set: the leak as a function of `k` is not defined in Lean.
  P14  the charge read of the CPT image: `WalkCPT` acts on spin and bath, `share` on the travel's sub-steps; no map joins them.
  P17  the drive's reach of X2's 15 frames from 11,520 starts: U8 and X2 are not Lean objects.
  P18  the frame-read leak `L_f`: `R_f` is not defined in Lean (only `ConeCount.share 57`).
  P20  the gap at `(pi, pi, pi)` in the five frame weights: the kept operator on frame weights is not defined in Lean.
  P21  the side the walk takes for four reader schedules: needs the beat's blocks at leading order, not in Lean.
  P22  A5's truncation bound `b(d, L, N)`: the pair-transfer expansion is not defined in Lean.
  P24  B17a's lattice current: differentiating every charged travel needs the travel's link dependence, not in Lean.
  P29  B12a's `U(T k)` conjugacy: needs the frame's matrix under the axis turn; not done here.
  P30  the node table's algebra and the 36 nodes' handedness: `NODES.md`'s orbits are outside Lean.
  P35  `R_fill`'s window and line G's `G`: line G's weight is proved at `G = 1` only; the improper integral in `G` is not.
  P36, P37  HELD-CHARGE-1's and MS-1's responses: the drive's response is not defined in Lean.
  P38  27 distinct shares of the 36 held patterns: needs `HeldPatterns`' slice tables re-reduced; not done here.
  P39  A12's map for charge: waits on A11 and A14.
  P48  completeness of `GaugeGroup.candidates`: the class's defining predicate is not written in Lean.
  P50, P51  the three floors' read matrices; N4's float enclosure: need `ReadAny`'s carriers restated; not done here.
  P65  W-SHARP's centroid `1.6255`: its closed form is not in Lean.
  P67  one aggregate reaching eighteen uncited theorems: eighteen statements would be copied by hand unchecked; the
       ledger should mark them unreached.
  P68  B21, `act_fills` from the walk: owed derivation B19 to B21.
  P70  RANK-JOIN's `sqrt 3`: the join's Dirac coupling is not a Lean object.
-/
import CIRISHolon.ShortChain2
import CIRISHolon.ContactEndToEnd
import CIRISHolon.DerivedBars
import CIRISHolon.HeldPatterns

namespace CIRISHolon.Paid0

open CIRISHolon CIRISHolon.StraightLine

noncomputable section

/-! ## P03, P04, P07. The readers of the three reads, together -/

/-- The overlap of the joint records of three readers (the three-reader form of `ReadStack.overlap2`). -/
def overlap3 (u1 u2 u3 v1 v2 v3 : Fin 2 → ℂ) : ℂ :=
  ∑ i, ∑ j, ∑ l, star (u1 i * u2 j * u3 l) * (v1 i * v2 j * v3 l)

/-- **Three readers multiply their overlaps.**
    PAYS: groundwork for P03 and P04 (leg `l75.thirds_whole_kept_reader`; tasks B2, B4a).
    EXPECTED: proved as stated, by `ReadStack.fresh_two`'s proof on three factors.
    MUST NOT ASSUME: that the joint overlap is a product; it is computed from the joint records' sum.
    ONE OR SET: the set of three readers jointly (the joint record, not three lone reads).
    READER: three readers, each its own bit; nothing is dropped here. -/
theorem fresh_three (u1 u2 u3 v1 v2 v3 : Fin 2 → ℂ) :
    overlap3 u1 u2 u3 v1 v2 v3
      = ReadWidth.overlap u1 v1 * ReadWidth.overlap u2 v2 * ReadWidth.overlap u3 v3 := by
  simp only [overlap3, ReadWidth.overlap, Fin.sum_univ_two, star_mul']
  ring

/- PLANTED-FALSE P03a (one factor dropped)
theorem fresh_three_false (u1 u2 u3 v1 v2 v3 : Fin 2 → ℂ) :
    overlap3 u1 u2 u3 v1 v2 v3 = ReadWidth.overlap u1 v1 * ReadWidth.overlap u2 v2 := by
  simp only [overlap3, ReadWidth.overlap, Fin.sum_univ_two, star_mul']
  ring
-/

/-- The width of a reader that took `n` reads of turn `pi/12`: `cos (2 n pi/12)` (`ReadStack.kept_stack`). -/
def stackCos (n : ℕ) : ℝ := Real.cos (2 * ((n : ℝ) * (Real.pi / 12)))

theorem stackCos_eq (n : ℕ) : stackCos n = Real.cos ((n : ℝ) * (Real.pi / 6)) := by
  unfold stackCos; congr 1; ring

theorem stackCos_zero : stackCos 0 = 1 := by
  have e : ((0 : ℕ) : ℝ) * (Real.pi / 6) = 0 := by simp
  rw [stackCos_eq, e]; exact Real.cos_zero

theorem stackCos_one : stackCos 1 = Real.sqrt 3 / 2 := by
  have e : ((1 : ℕ) : ℝ) * (Real.pi / 6) = Real.pi / 6 := by simp
  rw [stackCos_eq, e]; exact Real.cos_pi_div_six

theorem stackCos_two : stackCos 2 = 1 / 2 := by
  have e : ((2 : ℕ) : ℝ) * (Real.pi / 6) = Real.pi / 3 := by push_cast; ring
  rw [stackCos_eq, e]; exact Real.cos_pi_div_three

theorem stackCos_three : stackCos 3 = 0 := by
  have e : ((3 : ℕ) : ℝ) * (Real.pi / 6) = Real.pi / 2 := by push_cast; ring
  rw [stackCos_eq, e]; exact Real.cos_pi_div_two

theorem stackCos_zero_iff (n : ℕ) (hn : n ≤ 3) : stackCos n = 0 ↔ n = 3 := by
  have h3 : (0 : ℝ) < Real.sqrt 3 := Real.sqrt_pos.mpr (by norm_num)
  obtain rfl | rfl | rfl | rfl : n = 0 ∨ n = 1 ∨ n = 2 ∨ n = 3 := by omega
  · rw [stackCos_zero]; norm_num
  · rw [stackCos_one]
    constructor
    · intro h; exfalso; linarith
    · intro h; exact absurd h (by norm_num)
  · rw [stackCos_two]; norm_num
  · rw [stackCos_three]; norm_num

/-- The joint overlap when the three reads are split `n₁, n₂, n₃` among three readers; each reader is kept across the
    reads it takes (`ReadStack.turn_step`: it sits at `record (n θ)`), and a reader that takes none sits at `record 0`. -/
def splitOverlap (n₁ n₂ n₃ : ℕ) : ℂ :=
  overlap3 (ReadWidth.record ((n₁ : ℝ) * (Real.pi / 12)) 1) (ReadWidth.record ((n₂ : ℝ) * (Real.pi / 12)) 1)
    (ReadWidth.record ((n₃ : ℝ) * (Real.pi / 12)) 1)
    (ReadWidth.record ((n₁ : ℝ) * (Real.pi / 12)) (-1)) (ReadWidth.record ((n₂ : ℝ) * (Real.pi / 12)) (-1))
    (ReadWidth.record ((n₃ : ℝ) * (Real.pi / 12)) (-1))

/-- **The split's joint overlap is the product of the readers' widths.**
    PAYS: P03, first half (leg `steelman.l75.thirds_whole_kept_reader`; supports `l75.reader_forced`,
    `l915.reader_forced`; tasks B2, B4a).
    EXPECTED: proved as stated.
    MUST NOT ASSUME: the product form (it comes from `fresh_three` on the joint records and `ReadWidth.record_overlap`).
    ONE OR SET: the set of readers jointly; this is the statement M-READER-LEFT-OUT and M-JOINT-NOT-MEASURED ask for.
    READER: each reader kept across its own reads, fresh against the others; a reader with no read is left at `record 0`
    and nothing of it is dropped. -/
theorem split_overlap (n₁ n₂ n₃ : ℕ) :
    splitOverlap n₁ n₂ n₃ = ((stackCos n₁ * stackCos n₂ * stackCos n₃ : ℝ) : ℂ) := by
  unfold splitOverlap stackCos
  rw [fresh_three, ReadWidth.record_overlap, ReadWidth.record_overlap, ReadWidth.record_overlap,
    Complex.ofReal_mul, Complex.ofReal_mul]

/-- **"Only" for the kept reader.** For every split of the three reads among readers, the joint overlap is zero (one bit
    whole at the beat) exactly when one reader takes all three.
    PAYS: P03 (leg `steelman.l75.thirds_whole_kept_reader`; tasks B2, B4a).
    EXPECTED: proved as stated, for every split `n₁ + n₂ + n₃ = 3` (so `3`; `2 + 1`; `1 + 1 + 1`, in every order).
    MUST NOT ASSUME: which split is whole; the four widths `1, sqrt 3 / 2, 1/2, 0` decide it.
    ONE OR SET: the set of readers jointly.
    READER: named by the split; kept where a reader takes more than one read, fresh between readers. -/
theorem kept_reader_only (n₁ n₂ n₃ : ℕ) (h : n₁ + n₂ + n₃ = 3) :
    splitOverlap n₁ n₂ n₃ = 0 ↔ (n₁ = 3 ∨ n₂ = 3 ∨ n₃ = 3) := by
  rw [split_overlap, Complex.ofReal_eq_zero, mul_eq_zero, mul_eq_zero, stackCos_zero_iff n₁ (by omega),
    stackCos_zero_iff n₂ (by omega), stackCos_zero_iff n₃ (by omega), or_assoc]

/-- The three splits by name: all three on one reader `0`; two and one `sqrt 3 / 4`; one each `3 sqrt 3 / 8`.
    PAYS: P03's values. EXPECTED: proved as stated. MUST NOT ASSUME: the values. ONE OR SET: the set of readers.
    READER: as `kept_reader_only`. -/
theorem split_values :
    splitOverlap 3 0 0 = 0 ∧
    splitOverlap 2 1 0 = ((1 / 2 * (Real.sqrt 3 / 2) * 1 : ℝ) : ℂ) ∧
    splitOverlap 1 1 1 = ((Real.sqrt 3 / 2 * (Real.sqrt 3 / 2) * (Real.sqrt 3 / 2) : ℝ) : ℂ) := by
  refine ⟨?_, ?_, ?_⟩
  · exact (kept_reader_only 3 0 0 rfl).mpr (Or.inl rfl)
  · rw [split_overlap, stackCos_two, stackCos_one, stackCos_zero]
  · rw [split_overlap, stackCos_one]

/- PLANTED-FALSE P03 (direction changed: the split 2 + 1 claimed whole)
theorem kept_reader_only_false : splitOverlap 2 1 0 = 0 :=
  (kept_reader_only 2 1 0 rfl).mpr (Or.inl rfl)
-/

/-- Three fresh readers, each read once at turn `θ`: their joint overlap. -/
def freshThree (θ : ℝ) : ℂ :=
  overlap3 (ReadWidth.record θ 1) (ReadWidth.record θ 1) (ReadWidth.record θ 1)
    (ReadWidth.record θ (-1)) (ReadWidth.record θ (-1)) (ReadWidth.record θ (-1))

theorem freshThree_eq (θ : ℝ) : freshThree θ = ((Real.cos (2 * θ) ^ 3 : ℝ) : ℂ) := by
  unfold freshThree
  rw [fresh_three, ReadWidth.record_overlap, Complex.ofReal_pow]
  ring

/-- **`fresh_three_thirds` on the fresh readers.** The numbers `(cos (pi/6))^3 = 3 sqrt 3 / 8` and `(2/3)^3 = 8/27` are
    the joint overlap of three fresh readers' records, each read once: at the turn's third `pi/12`, and at any turn whose
    strength is the weight's third (`NuShareStrength.strength θ = 1/3`).
    PAYS: P04 (END_TO_END_SHORT_2 strengthening item 5; legs `l75.thirds_whole_kept_reader`, `l75.reader_forced`;
    tasks B2, B4a).
    EXPECTED: proved as stated; the walk's-own form equal to the present one (`ReadStack.fresh_three_thirds`).
    MUST NOT ASSUME: the numbers as bare arithmetic; they are concluded from the joint records through `fresh_three`.
    ONE OR SET: the set of three fresh readers jointly.
    READER: fresh at each read; what is dropped is each reader's bit after its frame (it is not turned again), so the
    three records are three bits and not one. -/
theorem fresh_three_thirds_on_readers :
    freshThree (Real.pi / 12) = ((3 * Real.sqrt 3 / 8 : ℝ) : ℂ) ∧
    freshThree (Real.pi / 12) ≠ 0 ∧
    (∀ θ : ℝ, NuShareStrength.strength θ = 1 / 3 → freshThree θ = ((8 / 27 : ℝ) : ℂ)) := by
  have e : freshThree (Real.pi / 12) = ((3 * Real.sqrt 3 / 8 : ℝ) : ℂ) := by
    rw [freshThree_eq, show 2 * (Real.pi / 12) = Real.pi / 6 by ring, ReadStack.fresh_three_thirds.1]
  refine ⟨e, ?_, ?_⟩
  · rw [e]; exact Complex.ofReal_ne_zero.mpr ReadStack.fresh_three_thirds.2.1
  · intro θ hθ
    have hc : Real.cos (2 * θ) = 2 / 3 := by
      unfold NuShareStrength.strength at hθ; linarith
    rw [freshThree_eq, hc, ReadStack.fresh_three_thirds.2.2.1]

/- PLANTED-FALSE P04 (one number changed: 8/27 to 8/28)
theorem fresh_three_weight_false (θ : ℝ) (hθ : NuShareStrength.strength θ = 1 / 3) :
    freshThree θ = ((8 / 28 : ℝ) : ℂ) :=
  fresh_three_thirds_on_readers.2.2 θ hθ
-/

/-- The named finite class of reader schedules. -/
inductive ReaderSchedule
  | freshEveryHop
  | keptOncePerFrame
  | keptEveryHop
  deriving DecidableEq

/-- The overlap of the joint records of `N` readers: the sum over every joint outcome `x : Fin N → Fin 2` of the
    product of the readers' amplitudes (the `N`-reader form of `ReadStack.overlap2` and `overlap3`). -/
def overlapN {N : ℕ} (u v : Fin N → Fin 2 → ℂ) : ℂ :=
  ∑ x : Fin N → Fin 2, star (∏ i, u i (x i)) * ∏ i, v i (x i)

/-- **`N` fresh readers multiply their overlaps,** for every `N`: the product is computed from the joint records' sum
    (`Finset.prod_univ_sum`), not assumed. `ReadStack.fresh_two` and `fresh_three` are `N = 2, 3`.
    PAYS: groundwork for P07 (the fresh schedule's fifteen readers). ONE OR SET: the set of `N` readers jointly.
    READER: `N` readers, each its own bit. -/
theorem fresh_N {N : ℕ} (u v : Fin N → Fin 2 → ℂ) :
    overlapN u v = ∏ i, ReadWidth.overlap (u i) (v i) := by
  unfold overlapN ReadWidth.overlap
  rw [Finset.prod_univ_sum]
  refine Finset.sum_congr rfl (fun x _ => ?_)
  rw [star_prod, ← Finset.prod_mul_distrib]

/-- `N` fresh readers, each read once at turn `θ`: their joint overlap. -/
def freshN (N : ℕ) (θ : ℝ) : ℂ :=
  overlapN (fun _ : Fin N => ReadWidth.record θ 1) (fun _ => ReadWidth.record θ (-1))

theorem freshN_eq (N : ℕ) (θ : ℝ) : freshN N θ = ((Real.cos (2 * θ) ^ N : ℝ) : ℂ) := by
  unfold freshN
  rw [fresh_N, Finset.prod_const, Finset.card_univ, Fintype.card_fin, ReadWidth.record_overlap,
    Complex.ofReal_pow]

/-- The bit is whole at the beat on a schedule: the joint overlap of the beat's records is zero. Fresh after every hop
    with equal shares `pi/60`: fifteen readers, their joint record's overlap (`freshN`, computed from the joint sum by
    `fresh_N`). Kept: one reader at the summed turn (`ReadStack.kept_stack`), three turns of `pi/12` or fifteen of
    `pi/60`, its record's overlap. -/
def wholeAtBeat : ReaderSchedule → Prop
  | .freshEveryHop => freshN 15 (Real.pi / 60) = 0
  | .keptOncePerFrame =>
      ReadWidth.overlap (ReadWidth.record (3 * (Real.pi / 12)) 1) (ReadWidth.record (3 * (Real.pi / 12)) (-1)) = 0
  | .keptEveryHop =>
      ReadWidth.overlap (ReadWidth.record (15 * (Real.pi / 60)) 1) (ReadWidth.record (15 * (Real.pi / 60)) (-1)) = 0

theorem fresh_not_whole : ¬ wholeAtBeat ReaderSchedule.freshEveryHop := by
  intro h
  have h' : freshN 15 (Real.pi / 60) = 0 := h
  rw [freshN_eq, Complex.ofReal_eq_zero] at h'
  have hpos : 0 < Real.cos (2 * (Real.pi / 60)) :=
    Real.cos_pos_of_mem_Ioo ⟨by linarith [Real.pi_pos], by linarith [Real.pi_pos]⟩
  exact (pow_pos hpos 15).ne' h'

theorem kept_frame_whole : wholeAtBeat ReaderSchedule.keptOncePerFrame := by
  show ReadWidth.overlap (ReadWidth.record (3 * (Real.pi / 12)) 1) (ReadWidth.record (3 * (Real.pi / 12)) (-1)) = 0
  rw [ReadWidth.record_overlap, show 2 * (3 * (Real.pi / 12)) = Real.pi / 2 by ring, Real.cos_pi_div_two,
    Complex.ofReal_zero]

theorem kept_hop_whole : wholeAtBeat ReaderSchedule.keptEveryHop := by
  show ReadWidth.overlap (ReadWidth.record (15 * (Real.pi / 60)) 1) (ReadWidth.record (15 * (Real.pi / 60)) (-1)) = 0
  rw [ReadWidth.record_overlap, show 2 * (15 * (Real.pi / 60)) = Real.pi / 2 by ring, Real.cos_pi_div_two,
    Complex.ofReal_zero]

/-- **Elimination over the three reader schedules.** The bit is whole at the beat on a kept reader and not on the fresh
    one; with P06's and P05's conclusions as NAMED hypotheses (`hFrame`: the once-a-frame kept reader is not light-only,
    it has massless corners slower than light; `hHop`: the every-hop kept reader is), only the every-hop kept reader
    passes both.
    PAYS: P07 (leg `steelman.l75.reader_forced`, `l915.reader_forced`; tasks B2, B4a).
    EXPECTED: proved with an added hypothesis: `hFrame` and `hHop` are P06 and P05, which have no Lean statement yet
    (their carriers' leaks are not Lean objects), so `lightOnly` is a predicate the caller supplies.
    MUST NOT ASSUME: which schedule is whole (proved here); it DOES assume the massless sets through `hFrame`, `hHop`.
    ONE OR SET: the set of three reader schedules; within the fresh one, the set of fifteen readers jointly.
    READER: the reader is the subject. -/
theorem reader_elimination (lightOnly : ReaderSchedule → Prop)
    (hFrame : ¬ lightOnly ReaderSchedule.keptOncePerFrame) (hHop : lightOnly ReaderSchedule.keptEveryHop) :
    ∀ r : ReaderSchedule, (wholeAtBeat r ∧ lightOnly r) ↔ r = ReaderSchedule.keptEveryHop := by
  intro r
  cases r with
  | freshEveryHop =>
    constructor
    · intro h; exact absurd h.1 fresh_not_whole
    · intro h; cases h
  | keptOncePerFrame =>
    constructor
    · intro h; exact absurd h.2 hFrame
    · intro h; cases h
  | keptEveryHop =>
    constructor
    · intro _; rfl
    · intro _; exact ⟨kept_hop_whole, hHop⟩

/- PLANTED-FALSE P07 (direction changed: the fresh reader claimed whole at the beat)
theorem fresh_whole_false : wholeAtBeat ReaderSchedule.freshEveryHop := kept_hop_whole
-/

/-! ## P08, P09. The relational end to end, on the fields its proof uses, with A3 and A4 folded in -/

/-- `rca_end_to_end`'s conclusion, word for word (`rca_recovered` checks the copy against the original). -/
def RcaConcl {E : Type*} [AddCommGroup E] [Module ℂ E] (P T : E →ₗ[ℂ] E) (S : Set E)
    (Hu Hd : RelationalEndToEnd.M3) {Species : Type*} (D : Species → Fin 3 → Fin 3 → ℝ) (c : ℝ) : Prop :=
    RelationalEndToEnd.MicroscopicFoundation ∧
    (RelationalEndToEnd.schedule RelationalEndToEnd.pairA).length = 6 ∧
    (RelationalEndToEnd.schedule RelationalEndToEnd.pairB).length = 6 ∧
    (6 : ℝ) * (Real.pi / 24) = Real.pi / 4 ∧
    (∃ x y : E,
      P x = P y ∧ P (T x) ≠ P (T y)) ∧
    (∀ x ∈ RelationalEndToEnd.cyclic T S, T x ∈ RelationalEndToEnd.cyclic T S) ∧
    (∀ M : Submodule ℂ E,
      (∀ x ∈ S, x ∈ M) →
      (∀ x ∈ M, T x ∈ M) →
      RelationalEndToEnd.cyclic T S ≤ M) ∧
    (∀ y ∈ RelationalEndToEnd.cyclic T S,
      ∃ x ∈ RelationalEndToEnd.cyclic T S, T x = y) ∧
    Hu ≠ Hd ∧
    (RelationalEndToEnd.bracket Hu Hd).det.im ≠ 0 ∧
    0 < c ∧
    (∀ s i j,
      D s i j = if i = j then c^2 else 0)

/-- **`rca_end_to_end` on the one field of the return algebra its conclusion needs.** `returns.accessible`,
    `classTransfer` and `scalarCommutant` (RA4 to RA6) are dropped with their data `Obs`, `transfer`, `generators`; and
    `noncommuting` is dropped too, since `cp` gives it (a zero bracket has determinant zero).
    PAYS: P09 (END_TO_END_AUDIT_M4 rows RA4, RA5, RA6; leg `steelman.l105.rca_end_to_end`; tasks F10b, F10c).
    EXPECTED: proved as stated, the same theorem without the unused binders; one binder more than asked is dropped.
    MUST NOT ASSUME: `Hu ≠ Hd` or the bracket's non-vanishing; both are derived from `hcp`.
    ONE OR SET: the set (the return algebra of the pair `Hu`, `Hd`; the closure of the joint space).
    READER: does not enter. -/
theorem rca_on_cp {E : Type*} [AddCommGroup E] [Module ℂ E] [FiniteDimensional ℂ E]
    (P Q T : E →ₗ[ℂ] E) (S : Set E) (hPQ : P.comp Q = 0) (hreturn : P.comp (T.comp Q) ≠ 0)
    (hinj : Function.Injective T) (Hu Hd : RelationalEndToEnd.M3)
    {Species : Type*} (D : Species → Fin 3 → Fin 3 → ℝ) (c : ℝ)
    (hcp : (RelationalEndToEnd.bracket Hu Hd).det.im ≠ 0)
    (cone : RelationalEndToEnd.EffectiveCone D c) :
    RcaConcl P T S Hu Hd D c := by
  have hnc : RelationalEndToEnd.bracket Hu Hd ≠ 0 := by
    intro h
    apply hcp
    rw [h, Matrix.det_zero (⟨0⟩ : Nonempty (Fin 3)), Complex.zero_im]
  unfold RcaConcl
  refine ⟨RelationalEndToEnd.microscopic_foundation,
    RelationalEndToEnd.six_pulse_geometry.2.2.1,
    RelationalEndToEnd.six_pulse_geometry.2.2.2,
    RelationalEndToEnd.kept_six_twelfths.2.1,
    RelationalEndToEnd.relational_closure_witness P Q T hPQ hreturn,
    RelationalEndToEnd.cyclic_invariant T S,
    ?_,
    RelationalEndToEnd.cyclic_reversible T S hinj,
    RelationalEndToEnd.stationary_mixing_requires_distinct_reductions Hu Hd hnc,
    hcp,
    cone.positive,
    cone.common⟩
  intro M hcontains hinv
  exact RelationalEndToEnd.cyclic_minimal T S M hcontains hinv

/-- The copy is the original's statement: `rca_end_to_end` itself proves `RcaConcl`.
    PAYS: P09's check that nothing was changed in the restatement. EXPECTED: proved as stated.
    MUST NOT ASSUME: anything beyond the original's binders. ONE OR SET: the set. READER: does not enter. -/
theorem rca_recovered {E : Type*} [AddCommGroup E] [Module ℂ E] [FiniteDimensional ℂ E]
    (P Q T : E →ₗ[ℂ] E) (S : Set E) (hPQ : P.comp Q = 0) (hreturn : P.comp (T.comp Q) ≠ 0)
    (hinj : Function.Injective T) (Obs : RelationalEndToEnd.M3)
    (transfer : Fin 3 → Fin 3 → RelationalEndToEnd.M3) (generators : Set RelationalEndToEnd.M3)
    (Hu Hd : RelationalEndToEnd.M3) {Species : Type*} (D : Species → Fin 3 → Fin 3 → ℝ) (c : ℝ)
    (returns : RelationalEndToEnd.RELATIONAL_RETURN_ALGEBRA_01 Obs transfer generators Hu Hd)
    (cone : RelationalEndToEnd.EffectiveCone D c) :
    RcaConcl P T S Hu Hd D c :=
  RelationalEndToEnd.rca_end_to_end P Q T S hPQ hreturn hinj Obs transfer generators Hu Hd D c returns cone

/- PLANTED-FALSE P09 (one number changed: the pulse count 6 to 7, in a corollary of `rca_on_cp`)
theorem rca_on_cp_false {E : Type*} [AddCommGroup E] [Module ℂ E] [FiniteDimensional ℂ E]
    (P Q T : E →ₗ[ℂ] E) (S : Set E) (hPQ : P.comp Q = 0) (hreturn : P.comp (T.comp Q) ≠ 0)
    (hinj : Function.Injective T) (Hu Hd : RelationalEndToEnd.M3)
    {Species : Type*} (D : Species → Fin 3 → Fin 3 → ℝ) (c : ℝ)
    (hcp : (RelationalEndToEnd.bracket Hu Hd).det.im ≠ 0)
    (cone : RelationalEndToEnd.EffectiveCone D c) :
    (RelationalEndToEnd.schedule RelationalEndToEnd.pairA).length = 7 :=
  (rca_on_cp P Q T S hPQ hreturn hinj Hu Hd D c hcp cone).2.1
-/

/-- **`contact_end_to_end` on the one field it uses.** The return algebra enters only through `cp`.
    PAYS: P09, second theorem (leg `l85.chain_one_theorem`; tasks F10b, F10c).
    EXPECTED: proved as stated without `obs`, `transfer`, `generators`, `returns`.
    MUST NOT ASSUME: `EffectiveCone` (it is derived from `cross` by `cone_iff_cross`, as in the original).
    ONE OR SET: the set (pair of walkers at the ports; the species jointly on one cone).
    READER: does not enter. -/
theorem contact_on_cp {E : Type*} [AddCommGroup E] [Module ℂ E] [FiniteDimensional ℂ E]
    (P Q T : E →ₗ[ℂ] E) (seed : Set E) (hPQ : P.comp Q = 0)
    (hreturn : P.comp (T.comp Q) ≠ 0) (hinj : Function.Injective T)
    (Hu Hd : RelationalEndToEnd.M3)
    (cp : (RelationalEndToEnd.bracket Hu Hd).det.im ≠ 0)
    {S : Type*} (D : S → Matrix (Fin 3) (Fin 3) ℝ)
    (t x : S → ℝ) (ZE ZB : ℝ) (he : 0 < ZE) (hb : 0 < ZB)
    (ht : ∀ s, 0 < t s) (axis : ∀ s, D s 0 0 = x s / t s)
    (symm : ∀ s, (D s).transpose = D s)
    (cyc : ∀ s i j, D s (i+1) (j+1) = D s i j)
    (refl : ∀ s (k : Fin 3 → ℝ), FinalThree.cyclicQuad (D s 0 0) (D s 0 1) ![-k 0, k 1, k 2] =
      FinalThree.cyclicQuad (D s 0 0) (D s 0 1) k)
    (cross : ∀ s, x s * ZE = ZB * t s) :
    RelationalEndToEnd.MicroscopicFoundation ∧
    (RelationalEndToEnd.schedule RelationalEndToEnd.pairB).length * Fintype.card (Fin 4) = 24 ∧
    (∃ a b, P a = P b ∧ P (T a) ≠ P (T b)) ∧
    (∀ y ∈ RelationalEndToEnd.cyclic T seed, ∃ a ∈ RelationalEndToEnd.cyclic T seed, T a = y) ∧
    (RelationalEndToEnd.bracket Hu Hd).det.im ≠ 0 ∧
    RelationalEndToEnd.EffectiveCone D (Real.sqrt (ZB / ZE)) := by
  have cone := (ContactEndToEnd.cone_iff_cross D t x ZE ZB he hb ht axis symm cyc refl).mpr cross
  have h := rca_on_cp P Q T seed hPQ hreturn hinj Hu Hd D _ cp cone
  unfold RcaConcl at h
  obtain ⟨base, _, _, _, witness, _, _, reverse, _, cp', _, _⟩ := h
  exact ⟨base, ContactEndToEnd.port_count, witness, reverse, cp', cone⟩

/-- **A1, A2, A3 and A4 in one named theorem.** `rca_end_to_end`'s conclusion (A1 the closure witness, A2 the cyclic
    hull) with A3 (`polar_link_covariant`'s conclusion) and A4 (`rank_one_no_CP`, `two_outer_det_zero`) as conjuncts.
    PAYS: P08 (weak_links `l105.rca_end_to_end`; END_TO_END_SHORT_2 strengthening item 7; tasks F10b, F10c, B16, A14).
    EXPECTED: proved as stated: "proves A1, A2, A3, A4" is true of this theorem.
    MUST NOT ASSUME: A3's or A4's conclusions; A3 keeps `polar_link_covariant`'s own five hypotheses, A4 has none.
    ONE OR SET: the set (the joint, relational assembly: pair `P`, `Q`; the pair `Hu`, `Hd`; the link between two sites).
    READER: the link's polar frame, `gy` at the link's head and `gx` at its tail (A3); elsewhere the reader does not
    enter. -/
theorem rca_end_to_end_A1_A4 {E : Type*} [AddCommGroup E] [Module ℂ E] [FiniteDimensional ℂ E]
    (P Q T : E →ₗ[ℂ] E) (S : Set E) (hPQ : P.comp Q = 0) (hreturn : P.comp (T.comp Q) ≠ 0)
    (hinj : Function.Injective T) (Hu Hd : RelationalEndToEnd.M3)
    {Species : Type*} (D : Species → Fin 3 → Fin 3 → ℝ) (c : ℝ)
    (hcp : (RelationalEndToEnd.bracket Hu Hd).det.im ≠ 0)
    (cone : RelationalEndToEnd.EffectiveCone D c)
    {k : Type*} [Fintype k] [DecidableEq k] (M L Y gy gx : Matrix k k ℂ)
    (hM : M = L * (Y.conjTranspose * Y)) (hL : L.conjTranspose * L = 1)
    (hgx : gx.conjTranspose * gx = 1) (hgx' : gx * gx.conjTranspose = 1) (hgy' : gy * gy.conjTranspose = 1) :
    RcaConcl P T S Hu Hd D c ∧
    (gy.conjTranspose * M * gx = (gy.conjTranspose * L * gx) * ((Y * gx).conjTranspose * (Y * gx)) ∧
      (gy.conjTranspose * L * gx).conjTranspose * (gy.conjTranspose * L * gx) = 1) ∧
    (∀ (u v : Fin 3 → ℂ) (X : RelationalEndToEnd.M3),
      (RelationalEndToEnd.bracket (RelationalEndToEnd.outer u v) X).det = 0) ∧
    (∀ u p q v : Fin 3 → ℂ, (Matrix.of fun i j => u i * p j - q i * v j).det = 0) :=
  ⟨rca_on_cp P Q T S hPQ hreturn hinj Hu Hd D c hcp cone,
    RelationalEndToEnd.polar_link_covariant M L Y gy gx hM hL hgx hgx' hgy',
    fun u v X => RelationalEndToEnd.rank_one_no_CP u v X,
    fun u p q v => RelationalEndToEnd.two_outer_det_zero u p q v⟩

/- PLANTED-FALSE P08 (direction changed: a rank-one bracket's determinant claimed nonzero)
theorem rank_one_CP_false (u v : Fin 3 → ℂ) (X : RelationalEndToEnd.M3) :
    (RelationalEndToEnd.bracket (RelationalEndToEnd.outer u v) X).det ≠ 0 :=
  RelationalEndToEnd.rank_one_no_CP u v X
-/

/-! ## P13, P44. The rulings on the fields used -/

/-- The three ruled fields `chain_ruled`'s proof uses, with their data, and nothing else of `EndToEnd.Ruled`. -/
structure RuledCore where
  /-- The angle of the force's act on colour's axis, per unit of charge (`Ruled.actAngle`). -/
  actAngle : ℝ
  /-- `Ruled.act_fills`. -/
  act_fills : (8 * (ForceWhole.coupling ClosedGroup.colour 0 actAngle / 4)) * Real.log 16
    = Real.log 16
  /-- Light's coupling squared on the sixteen (`Ruled.lightCoupling`). -/
  lightCoupling : ℚ
  /-- `Ruled.light_whole`. -/
  light_whole : Whole.sumOver (fun q _ => lightCoupling * (q * q)) = 1
  /-- `Ruled.fillDeficit`. -/
  fillDeficit : ℕ → ℝ
  /-- `Ruled.fill_is_record`. -/
  fill_is_record : ∃ k : Axis → ℝ, Phi k ≠ 0 ∧ ∀ t, fillDeficit t = 1 - orbitShare k (5 * t)

/-- The map from `Ruled`: forget `holder_span`, `force_whole_every_scale`, `light_whole_every_scale`, `soft_hold` and
    their data. -/
def RuledCore.ofRuled (r : EndToEnd.Ruled) : RuledCore :=
  ⟨r.actAngle, r.act_fills, r.lightCoupling, r.light_whole, r.fillDeficit, r.fill_is_record⟩

/-- **The rulings, on the three fields the proof uses.**
    PAYS: P13 (weak_links `l105.short_chain`, `l85.chain_one_theorem`; LEAN_DUPLICATES sections 5, 6; tasks F10a to F10c).
    EXPECTED: proved as stated (`chain_ruled`'s conclusion on `RuledCore`), by `force_coupling`'s, `light_coupling`'s and
    `fill_ruled`'s own proof terms.
    MUST NOT ASSUME: `8 pi`, `3/16` or the fill's `1, 2/3, 1/3`; each is concluded from its one field.
    ONE OR SET: the set of sixteen words (the act and light's act are on the complete sixteen); the fill is of one state.
    READER: does not enter (the read's whole is the premise `act_fills`; no reader is named in it). -/
theorem chain_ruled_core (c : RuledCore) :
    4 * Real.pi / ForceWhole.coupling ClosedGroup.colour 0 c.actAngle = 8 * Real.pi ∧
      c.lightCoupling = 3 / 16 ∧
      (c.fillDeficit 0 = 1 ∧ c.fillDeficit 1 = 2 / 3 ∧ c.fillDeficit 2 = 1 / 3) := by
  have h := ForceWholeJoin.chain_first_order 0 1 c.actAngle (by rw [one_mul]; exact c.act_fills)
  rw [one_mul] at h
  obtain ⟨k, hk, hf⟩ := c.fill_is_record
  obtain ⟨h0, h1, h2, _⟩ := EndToEnd.write_rule k hk
  have e0 : c.fillDeficit 0 = 1 := by
    rw [hf]; have := h0; unfold EndToEnd.written at this; rw [this]; norm_num
  have e1 : c.fillDeficit 1 = 2 / 3 := by
    rw [hf]; have := h1; unfold EndToEnd.written at this; rw [this]; norm_num
  have e2 : c.fillDeficit 2 = 1 / 3 := by
    rw [hf]; have := h2; unfold EndToEnd.written at this; rw [this]; norm_num
  exact ⟨h.2.1, (ForceWhole.light_whole c.lightCoupling _ (fun _ _ => rfl) c.light_whole).1, e0, e1, e2⟩

/-- `ShortChain2.chain_ruled` from the small structure: the whole `Ruled` enters only through `RuledCore.ofRuled`.
    PAYS: P13's map from `Ruled`. EXPECTED: proved as stated. MUST NOT ASSUME: any other field of `Ruled`.
    ONE OR SET: as `chain_ruled_core`. READER: does not enter. -/
theorem chain_ruled_of_core (ruled : EndToEnd.Ruled) : ShortChain2.RuledProp ruled := by
  unfold ShortChain2.RuledProp
  exact chain_ruled_core (RuledCore.ofRuled ruled)

/- PLANTED-FALSE P13 (one number changed: 3/16 to 3/17)
theorem chain_ruled_core_false (c : RuledCore) : c.lightCoupling = 3 / 17 := (chain_ruled_core c).2.1
-/

/-- **Light's cell form is the every-scale form at the cell.** `Ruled.light_whole`'s statement holds of the every-scale
    coupling at any scale at or above the breaking, and that coupling is the cell's `lightCoupling`.
    PAYS: P44, light's half (LEAN_DUPLICATES sections 4, 6; legs `l650.eight_pi_couplings`, `l105.short_chain`; task F10b).
    EXPECTED: proved as stated: the principle need be carried once (the every-scale field gives the cell's form).
    `Ruled` is read-only, so it still carries both fields; moving `fill_is_record` to `Identifications` is not done here.
    MUST NOT ASSUME: `light_whole` for the every-scale coupling (it is `light_whole_every_scale` at `μ`).
    ONE OR SET: the set of sixteen words. READER: does not enter. -/
theorem cell_light_from_every_scale (r : EndToEnd.Ruled) (v μ : ℝ) (h : v ≤ μ) :
    Whole.sumOver (fun q _ => r.lightAt v μ * (q * q)) = 1 ∧ r.lightAt v μ = r.lightCoupling :=
  ⟨r.light_whole_every_scale v μ h, by rw [(EndToEnd.light_above r v μ h).1, (EndToEnd.light_coupling r).1]⟩

/-- **The force's cell form from the every-scale form,** with the identification of the act's coupling at angle `θ`
    with the every-scale coupling squared as a NAMED hypothesis `hid`.
    PAYS: P44, the force's half.
    EXPECTED: proved with an added hypothesis: `hid` (the angle's coupling is the scale's coupling squared), which no
    field of `Ruled` states; with it `act_fills`'s form at `θ` follows from `force_whole_every_scale` alone.
    MUST NOT ASSUME: `act_fills` (it is the conclusion) or the value `1/2` (from `carry_paid_above`).
    ONE OR SET: the set of sixteen words (eight of charge `1/2` taken together). READER: does not enter. -/
theorem cell_act_from_every_scale (r : EndToEnd.Ruled) (v μ θ : ℝ) (h : v ≤ μ)
    (hid : ForceWhole.coupling ClosedGroup.colour 0 θ = ((r.forceAt v μ : ℚ) : ℝ)) :
    (8 * (ForceWhole.coupling ClosedGroup.colour 0 θ / 4)) * Real.log 16 = Real.log 16 := by
  have hg : r.forceAt v μ = 1 / 2 :=
    ((EndToEnd.carry_paid_above v μ h (r.forceAt v) (r.brokenAt v) (r.force_whole_every_scale v)).1 μ
      ⟨h, le_refl μ⟩).1
  rw [hid, hg]
  norm_num

/- PLANTED-FALSE P44 (one number changed: eight words to nine)
theorem cell_act_false (r : EndToEnd.Ruled) (v μ θ : ℝ) (h : v ≤ μ)
    (hid : ForceWhole.coupling ClosedGroup.colour 0 θ = ((r.forceAt v μ : ℚ) : ℝ)) :
    (9 * (ForceWhole.coupling ClosedGroup.colour 0 θ / 4)) * Real.log 16 = Real.log 16 :=
  cell_act_from_every_scale r v μ θ h hid
-/

/-! ## P15, P16. When a kick is a turn, on the walk's own turns -/

/-- **A kick congruent to `(m - 1) k` modulo the frame's period is the drive's turn** (the "if" half of F3a's converse).
    PAYS: P15, one direction (weak_links `l516.one_term.one_speed`, `l805.kick_is_turn`; GANTT F3a; tasks F3a, F3, F3b, B4).
    EXPECTED: this direction proved as stated; the "only if" (the frame separates modes modulo 32 on each axis) is NOT
    attempted: it is a statement about which quaternion frames coincide and no theorem of the tree gives it.
    MUST NOT ASSUME: plain equality `d = (m - 1) k`; the kick may differ from it by any multiple of 32 on each axis.
    ONE OR SET: every mode `k` jointly (the statement is for all `k` and all three axes at once).
    READER: does not enter (the travel alone). -/
theorem kick_congruent_is_turn (m₁ m₂ m₃ k₁ k₂ k₃ j₁ j₂ j₃ : ℤ) :
    Drive.frame Drive.walkTurn (k₁ + ((m₁ - 1) * k₁ + j₁ * 32)) (k₂ + ((m₂ - 1) * k₂ + j₂ * 32))
        (k₃ + ((m₃ - 1) * k₃ + j₃ * 32))
      = Drive.driven Drive.walkTurn m₁ m₂ m₃ k₁ k₂ k₃ := by
  have e₁ : k₁ + ((m₁ - 1) * k₁ + j₁ * 32) = (k₁ + (m₁ - 1) * k₁) + j₁ * 32 := by ring
  have e₂ : k₂ + ((m₂ - 1) * k₂ + j₂ * 32) = (k₂ + (m₂ - 1) * k₂) + j₂ * 32 := by ring
  have e₃ : k₃ + ((m₃ - 1) * k₃ + j₃ * 32) = (k₃ + (m₃ - 1) * k₃) + j₃ * 32 := by ring
  rw [e₁, e₂, e₃, Drive.frame_period_32_mul Drive.walk_adds Drive.walk_period32]
  exact ForcedThree.kick_proportional_is_turn Drive.walk_adds m₁ m₂ m₃ k₁ k₂ k₃

/- PLANTED-FALSE P15 (one number changed: the period 32 to 31)
theorem kick_congruent_false (m₁ m₂ m₃ k₁ k₂ k₃ j₁ j₂ j₃ : ℤ) :
    Drive.frame Drive.walkTurn (k₁ + ((m₁ - 1) * k₁ + j₁ * 31)) (k₂ + ((m₂ - 1) * k₂ + j₂ * 32))
        (k₃ + ((m₃ - 1) * k₃ + j₃ * 32))
      = Drive.driven Drive.walkTurn m₁ m₂ m₃ k₁ k₂ k₃ :=
  kick_congruent_is_turn m₁ m₂ m₃ k₁ k₂ k₃ j₁ j₂ j₃
-/

/-- **A kick that does not depend on the thing's own mode has the turn's form only trivially.** If the kick is one
    number `c` at every mode `k` (it depends only on where the two meet), then `c ≡ (m - 1) k (mod 32)` for every `k`
    exactly when `c ≡ 0` and `m ≡ 1`: no kick and no drive.
    PAYS: P16 (weak_links `l516.one_term.one_speed`, second statement; GANTT F3a; tasks F3a, F3b, B4).
    EXPECTED: decided: such a kick cannot have the form except trivially. Proved as stated on the form (arithmetic
    modulo the period); that the frames then differ needs P15's "only if", not attempted.
    MUST NOT ASSUME: that a contact's kick is mode-independent in the walk; that is the hypothesis being tested, stated
    as "`c` is the same at every `k`".
    ONE OR SET: the pair (a contact is a joint thing: the kick is a function of the meeting, not of one walker's mode).
    READER: the meeting place; it fixes `c` and nothing else enters. -/
theorem meeting_kick_not_a_turn (c m : ℤ) :
    (∀ k : ℤ, (32 : ℤ) ∣ c - (m - 1) * k) ↔ ((32 : ℤ) ∣ c ∧ (32 : ℤ) ∣ m - 1) := by
  constructor
  · intro h
    have h0 : (32 : ℤ) ∣ c := by
      have := h 0
      rwa [mul_zero, sub_zero] at this
    have h1 : (32 : ℤ) ∣ m - 1 := by
      have := dvd_sub h0 (h 1)
      rwa [mul_one, sub_sub_cancel] at this
    exact ⟨h0, h1⟩
  · rintro ⟨⟨a, ha⟩, ⟨b, hb⟩⟩ k
    exact ⟨a - b * k, by rw [ha, hb]; ring⟩

/- PLANTED-FALSE P16 (direction changed: a mode-independent kick of 1 claimed to be the turn at m = 2)
theorem meeting_kick_false : ∀ k : ℤ, (32 : ℤ) ∣ 1 - (2 - 1) * k :=
  (meeting_kick_not_a_turn 1 2).mpr ⟨by decide, by decide⟩
-/

/-! ## P19. HOP-READ-1's sign -/

/-- The sign a take difference `delta` gives against its bar, in `NuThirdRead.sign`'s convention: `1` (WITH) when
    `delta < -bar`, else `-1`. -/
def hopSign (delta bar : ℝ) : ℝ := if delta < -bar then 1 else -1

/-- **HOP-READ-1's sign.** A take difference above its bar is the stake's MINUS; the record's value `1.124974e-3` is
    above every bar below it.
    PAYS: P19 (weak_links `l75.hop_read_1_12e3`; task B4a).
    EXPECTED: proved as stated, `delta` and `bar` plain hypotheses, no new structure.
    MUST NOT ASSUME: the sign; it is concluded from `bar < delta` with `0 ≤ bar`. The value `1.124974e-3` is the run's,
    kept in the record, and enters only the last conjunct as a number.
    ONE OR SET: one read (one take difference).
    READER: one reader, kept across the beat and turned at every hop (HOP-READ-1's carrier); it does not enter the
    arithmetic. -/
theorem hop_read_minus :
    (∀ delta bar : ℝ, 0 ≤ bar → bar < delta → hopSign delta bar = -1 ∧ ¬ (delta < -bar) ∧ 0 < delta) ∧
    (∀ bar : ℝ, 0 ≤ bar → bar < 1.124974e-3 → hopSign 1.124974e-3 bar = -1) := by
  have key : ∀ delta bar : ℝ, 0 ≤ bar → bar < delta → hopSign delta bar = -1 ∧ ¬ (delta < -bar) ∧ 0 < delta := by
    intro delta bar hb h
    have hn : ¬ (delta < -bar) := by intro h'; linarith
    refine ⟨?_, hn, by linarith⟩
    unfold hopSign
    rw [if_neg hn]
  exact ⟨key, fun bar hb h => (key _ bar hb h).1⟩

/- PLANTED-FALSE P19 (direction changed: MINUS to WITH)
theorem hop_read_with_false (bar : ℝ) (hb : 0 ≤ bar) (h : bar < 1.124974e-3) : hopSign 1.124974e-3 bar = 1 :=
  hop_read_minus.2 bar hb h
-/

/-! ## P25. The instrument's equivalence: the secular determinant -/

section Secular

variable {n k : Type*} [Fintype n] [DecidableEq n] [Fintype k] [DecidableEq k]

/-- **The Weinstein-Aronszajn determinant.** With the full operator `F + J B` (the free two-walker operator `F` and a
    contact of the ports' rank, `J` from the ports and `B` to them) and `z` off the free spectrum:
    `det (z - (F + J B)) = det (z - F) det (1 - B (z - F)⁻¹ J)`.
    PAYS: P25 (weak_links `l83.effective_cone_reads`; `l107.cone2_drift`; tasks A13a, B12b, B5).
    EXPECTED: proved with an added hypothesis: `h`, `z` is not a free level (`det (z - F)` a unit). At a free level the
    small determinant is not defined, so the hypothesis is the instrument's own regime ("away from free poles").
    That the walk's periodic two-walker Floquet operator IS `F + J B` with 24 ports is not proved here: the theorem is
    for every `F`, `J`, `B`, and `secular_24` reads it at 24 ports.
    MUST NOT ASSUME: any relation between the two determinants; the identity is `Matrix.det_one_sub_mul_comm`.
    ONE OR SET: the pair (two walkers jointly: `F` acts on the joint space, the ports are where they meet).
    READER: does not enter. -/
theorem secular_det (F : Matrix n n ℂ) (J : Matrix n k ℂ) (B : Matrix k n ℂ) (z : ℂ)
    (h : IsUnit (z • (1 : Matrix n n ℂ) - F).det) :
    (z • (1 : Matrix n n ℂ) - (F + J * B)).det
      = (z • (1 : Matrix n n ℂ) - F).det * (1 - B * ((z • (1 : Matrix n n ℂ) - F)⁻¹ * J)).det := by
  have hi : (z • (1 : Matrix n n ℂ) - F) * (z • (1 : Matrix n n ℂ) - F)⁻¹ = 1 := Matrix.mul_nonsing_inv _ h
  have e : z • (1 : Matrix n n ℂ) - (F + J * B)
      = (z • (1 : Matrix n n ℂ) - F) * (1 - ((z • (1 : Matrix n n ℂ) - F)⁻¹ * J) * B) := by
    rw [Matrix.mul_sub, Matrix.mul_one, ← Matrix.mul_assoc, ← Matrix.mul_assoc, hi, Matrix.one_mul]
    abel
  rw [e, Matrix.det_mul, Matrix.det_one_sub_mul_comm]

/-- **Off the free levels, `z` is a level of the full operator exactly when the small determinant vanishes.**
    PAYS: P25. EXPECTED: proved with the added hypothesis `h` (as `secular_det`). MUST NOT ASSUME: the equivalence.
    ONE OR SET: the pair. READER: does not enter. -/
theorem secular_root_iff (F : Matrix n n ℂ) (J : Matrix n k ℂ) (B : Matrix k n ℂ) (z : ℂ)
    (h : IsUnit (z • (1 : Matrix n n ℂ) - F).det) :
    (z • (1 : Matrix n n ℂ) - (F + J * B)).det = 0
      ↔ (1 - B * ((z • (1 : Matrix n n ℂ) - F)⁻¹ * J)).det = 0 := by
  rw [secular_det F J B z h]
  constructor
  · intro e
    exact (mul_eq_zero.mp e).resolve_left h.ne_zero
  · intro e
    rw [e, mul_zero]

/-- **At 24 ports, with an eigenvector.** The full operator has a nonzero vector at the level `z` exactly when the 24 by
    24 determinant vanishes there.
    PAYS: P25 as the source words it (24 by 24; "has that eigenvalue").
    EXPECTED: proved with the added hypothesis `h`. MUST NOT ASSUME: the walk's operator's split (see `secular_det`).
    ONE OR SET: the pair. READER: does not enter. -/
theorem secular_24 (F : Matrix n n ℂ) (J : Matrix n (Fin 24) ℂ) (B : Matrix (Fin 24) n ℂ) (z : ℂ)
    (h : IsUnit (z • (1 : Matrix n n ℂ) - F).det) :
    (∃ v ≠ 0, (z • (1 : Matrix n n ℂ) - (F + J * B)).mulVec v = 0)
      ↔ (1 - B * ((z • (1 : Matrix n n ℂ) - F)⁻¹ * J)).det = 0 :=
  Matrix.exists_mulVec_eq_zero_iff.trans (secular_root_iff F J B z h)

/- PLANTED-FALSE P25 (direction changed: a sign in the small determinant)
theorem secular_det_false (F : Matrix n n ℂ) (J : Matrix n k ℂ) (B : Matrix k n ℂ) (z : ℂ)
    (h : IsUnit (z • (1 : Matrix n n ℂ) - F).det) :
    (z • (1 : Matrix n n ℂ) - (F + J * B)).det
      = (z • (1 : Matrix n n ℂ) - F).det * (1 + B * ((z • (1 : Matrix n n ℂ) - F)⁻¹ * J)).det :=
  secular_det F J B z h
-/

end Secular

/-! ## P27, P28. The link for unit site phases -/

section UnitLink

variable {n : Type*} [Fintype n] [DecidableEq n]

/-- **`hg` discharged for unit phases** (first of thirteen; the rest are cited the same way).
    PAYS: P28 (LEAN_DUPLICATES section 4; leg `steelman.l805.link_read`; tasks F3a, B7a).
    EXPECTED: proved as stated, each the original theorem at `LinkRead.ne_zero_of_unit g hu`.
    MUST NOT ASSUME: `g i ≠ 0`; it is derived from the unit condition `star (g i) * g i = 1`.
    ONE OR SET: one link field `g`, on all sites at once (a joint transformation of sites and links).
    READER: carries the link on its hops where the theorem has a read (`W`, `R`); otherwise does not enter. -/
theorem unit_inv_cancel (g : n → ℂ) (hu : ∀ i, star (g i) * g i = 1) :
    Matrix.diagonal (fun i => (g i)⁻¹) * Matrix.diagonal g = (1 : Matrix n n ℂ) :=
  LinkRead.inv_cancel g (LinkRead.ne_zero_of_unit g hu)

/-- P28, `cancel_inv` for unit phases (as `unit_inv_cancel`: one link field; reader does not enter). -/
theorem unit_cancel_inv (g : n → ℂ) (hu : ∀ i, star (g i) * g i = 1) :
    Matrix.diagonal g * Matrix.diagonal (fun i => (g i)⁻¹) = (1 : Matrix n n ℂ) :=
  LinkRead.cancel_inv g (LinkRead.ne_zero_of_unit g hu)

/-- P28, `dress_mul` for unit phases (one link field; reader does not enter). -/
theorem unit_dress_mul (g : n → ℂ) (hu : ∀ i, star (g i) * g i = 1) (A B : Matrix n n ℂ) :
    LinkRead.dress g (A * B) = LinkRead.dress g A * LinkRead.dress g B :=
  LinkRead.dress_mul g (LinkRead.ne_zero_of_unit g hu) A B

/-- P28, `dress_one` for unit phases (one link field; reader does not enter). -/
theorem unit_dress_one (g : n → ℂ) (hu : ∀ i, star (g i) * g i = 1) :
    LinkRead.dress g (1 : Matrix n n ℂ) = 1 :=
  LinkRead.dress_one g (LinkRead.ne_zero_of_unit g hu)

/-- P28, `dress_pow` for unit phases (one link field; reader does not enter). -/
theorem unit_dress_pow (g : n → ℂ) (hu : ∀ i, star (g i) * g i = 1) (A : Matrix n n ℂ) (t : ℕ) :
    LinkRead.dress g (A ^ t) = LinkRead.dress g A ^ t :=
  LinkRead.dress_pow g (LinkRead.ne_zero_of_unit g hu) A t

/-- P28, `turnOp_dress` for unit phases (one link field; the reader's turn is built of the dressed hops). -/
theorem unit_turnOp_dress (g : n → ℂ) (hu : ∀ i, star (g i) * g i = 1) (T Tinv : Matrix n n ℂ) (m : ℕ) :
    LinkRead.turnOp (LinkRead.dress g T) (LinkRead.dress g Tinv) m = LinkRead.dress g (LinkRead.turnOp T Tinv m) :=
  LinkRead.turnOp_dress g (LinkRead.ne_zero_of_unit g hu) T Tinv m

/-- P28, `beat_dress` for unit phases (one link field; the reader carries the link). -/
theorem unit_beat_dress (g : n → ℂ) (hu : ∀ i, star (g i) * g i = 1) (W R : Matrix n n ℂ) :
    LinkRead.dress g W * LinkRead.dress g R = LinkRead.dress g (W * R) :=
  LinkRead.beat_dress g (LinkRead.ne_zero_of_unit g hu) W R

/-- P28, `dress_det` for unit phases (one link field; reader does not enter). -/
theorem unit_dress_det (g : n → ℂ) (hu : ∀ i, star (g i) * g i = 1) (M : Matrix n n ℂ) :
    (LinkRead.dress g M).det = M.det :=
  LinkRead.dress_det g (LinkRead.ne_zero_of_unit g hu) M

/-- P28, `dress_trace` for unit phases (one link field; reader does not enter). -/
theorem unit_dress_trace (g : n → ℂ) (hu : ∀ i, star (g i) * g i = 1) (M : Matrix n n ℂ) :
    Matrix.trace (LinkRead.dress g M) = Matrix.trace M :=
  LinkRead.dress_trace g (LinkRead.ne_zero_of_unit g hu) M

/-- P28, `spectrum_kept` for unit phases (one link field; the reader carries the link). -/
theorem unit_spectrum_kept (g : n → ℂ) (hu : ∀ i, star (g i) * g i = 1) (W R : Matrix n n ℂ) (z : ℂ) :
    (z • (1 : Matrix n n ℂ) - LinkRead.dress g W * LinkRead.dress g R).det
      = (z • (1 : Matrix n n ℂ) - W * R).det :=
  LinkRead.spectrum_kept g (LinkRead.ne_zero_of_unit g hu) W R z

/-- P28, `ForceWholeJoin.dressed_mode` for unit phases (one link field, one mode; reader does not enter). -/
theorem unit_dressed_mode (g : n → ℂ) (hu : ∀ i, star (g i) * g i = 1) (T : Matrix n n ℂ) (v : n → ℂ) (lam : ℂ)
    (hT : T.mulVec v = lam • v) :
    (LinkRead.dress g T).mulVec ((Matrix.diagonal g).mulVec v) = lam • ((Matrix.diagonal g).mulVec v) :=
  ForceWholeJoin.dressed_mode g (LinkRead.ne_zero_of_unit g hu) T v lam hT

/-- P28, `ForceWholeJoin.dressed_turn_mode` for unit phases (one link field, one mode; the reader's turn on it). -/
theorem unit_dressed_turn_mode (g : n → ℂ) (hu : ∀ i, star (g i) * g i = 1) (T Tinv : Matrix n n ℂ)
    (v : n → ℂ) (lam : ℂ) (hT : T.mulVec v = lam • v) (hTi : Tinv.mulVec v = lam⁻¹ • v) (m : ℕ) :
    (LinkRead.turnOp (LinkRead.dress g T) (LinkRead.dress g Tinv) m).mulVec ((Matrix.diagonal g).mulVec v)
      = (1 - (lam ^ m + lam⁻¹ ^ m) / 2) • ((Matrix.diagonal g).mulVec v) :=
  ForceWholeJoin.dressed_turn_mode g (LinkRead.ne_zero_of_unit g hu) T Tinv v lam hT hTi m

/-- P28, `ForceWholeJoin.link_is_pure_gauge` for unit phases (one link field; the reader carries the link). -/
theorem unit_link_is_pure_gauge (g : n → ℂ) (hu : ∀ i, star (g i) * g i = 1) (W R : Matrix n n ℂ) (z : ℂ) :
    (z • (1 : Matrix n n ℂ) - LinkRead.dress g W * LinkRead.dress g R).det
      = (z • (1 : Matrix n n ℂ) - W * R).det :=
  ForceWholeJoin.link_is_pure_gauge g (LinkRead.ne_zero_of_unit g hu) W R z

/- PLANTED-FALSE P28 (direction changed: the dressed determinant claimed to be minus the undressed)
theorem unit_dress_det_false (g : n → ℂ) (hu : ∀ i, star (g i) * g i = 1) (M : Matrix n n ℂ) :
    (LinkRead.dress g M).det = -M.det :=
  unit_dress_det g hu M
-/

/-- **The dress by unit site phases is the local gauge transformation, and the one-walker beat is covariant.**
    (i) On a hop from `y` to `x` the entry becomes `g x * M x y * star (g y)`: the site phase at the head, its conjugate
    at the tail, which is the link's transformation. (ii) The beat built of dressed hops is the dressed beat. (iii) A
    unitary beat stays unitary. (iv) The spectrum is kept for every `z`. (v) A constant phase does nothing: the global
    transformation is trivial on every hop.
    PAYS: P27, in part (GANTT B7a without A14; legs `steelman.l805.link_read`, `l59.independent_stiffness`; tasks B7a,
    B7b, B11, A7b).
    EXPECTED: (i) to (v) proved as stated. NOT paid: the constraint the transformation generates (Gauss) is not stated:
    on the one-walker beat the link is a fixed site function with no dynamics of its own, so there is no link momentum to
    constrain; (v) is the only conserved statement here (the global phase). The encounter rule's form waits on A9, A10,
    A14.
    MUST NOT ASSUME: `g i ≠ 0` (from the unit condition), or that `W` is unitary except in (iii) where it is the premise.
    ONE OR SET: site and link together (a joint transformation: every site's phase and every hop's entry at once).
    READER: the read `R` carries the link on its own hops (with the link on the walk's hops alone a longitudinal link
    shows: `LinkRead.read_off_the_link_shows`). -/
theorem unit_gauge (g : n → ℂ) (hu : ∀ i, star (g i) * g i = 1) (W R : Matrix n n ℂ) :
    (∀ (M : Matrix n n ℂ) (x y : n), LinkRead.dress g M x y = g x * M x y * star (g y)) ∧
    LinkRead.dress g W * LinkRead.dress g R = LinkRead.dress g (W * R) ∧
    (W.conjTranspose * W = 1 → (LinkRead.dress g W).conjTranspose * LinkRead.dress g W = 1) ∧
    (∀ z : ℂ, (z • (1 : Matrix n n ℂ) - LinkRead.dress g W * LinkRead.dress g R).det
      = (z • (1 : Matrix n n ℂ) - W * R).det) ∧
    (∀ (c : ℂ) (M : Matrix n n ℂ), c ≠ 0 → LinkRead.dress (fun _ => c) M = M) := by
  have hg := LinkRead.ne_zero_of_unit g hu
  refine ⟨?_, LinkRead.beat_dress g hg W R, ?_, fun z => LinkRead.spectrum_kept g hg W R z, ?_⟩
  · intro M x y
    rw [LinkRead.dress_apply, inv_eq_of_mul_eq_one_left (hu y)]
  · intro hW
    rw [LinkRead.dress_conjTranspose g hu, ← LinkRead.dress_mul g hg, hW, LinkRead.dress_one g hg]
  · intro c M hc
    ext x y
    rw [LinkRead.dress_apply, mul_right_comm, mul_inv_cancel₀ hc, one_mul]

/- PLANTED-FALSE P27 (direction changed: the tail's phase not conjugated)
theorem unit_gauge_entry_false (g : n → ℂ) (hu : ∀ i, star (g i) * g i = 1) (W R M : Matrix n n ℂ) (x y : n) :
    LinkRead.dress g M x y = g x * M x y * g y :=
  (unit_gauge g hu W R).1 M x y
-/

end UnitLink

/-! ## P31, P34. The species and their one cone -/

/-- B14a's species: the charged pole (B5) and the transverse pole (B8). -/
inductive Species
  | charged
  | transverse
  deriving DecidableEq, Fintype

/-- Where each species' pole is read. -/
def Species.readAt : Species → String
  | .charged => "B5: the charged pole of the conserved current's two-point function"
  | .transverse => "B8: the gapless transverse pole of the link's response"

/-- **`S` is not empty, and on it the cross condition is exactly two equations.**
    PAYS: P31 (GANTT B14a; END_TO_END_AUDIT_M4 section B14a, row CC8; legs `l67.top_speed_is_light`,
    `l108.remainder_c1_c12`; tasks B14a, B14, B16, F10c).
    EXPECTED: proved as stated: with `S := Species`, `cone_iff_cross`'s right side is the charged equation and the
    transverse equation, so the cone is not vacuous.
    MUST NOT ASSUME: either equation, or `EffectiveCone` (the theorem is an equivalence).
    ONE OR SET: the set of species jointly (one cone for both); `Species.readAt` says per species where its pole is read.
    READER: does not enter the algebra; each pole is a read of its own (B5, B8), named in `Species.readAt`. -/
theorem species_cone (D : Species → Matrix (Fin 3) (Fin 3) ℝ)
    (t x : Species → ℝ) (ZE ZB : ℝ) (he : 0 < ZE) (hb : 0 < ZB)
    (ht : ∀ s, 0 < t s) (axis : ∀ s, D s 0 0 = x s / t s)
    (symm : ∀ s, (D s).transpose = D s)
    (cyc : ∀ s i j, D s (i+1) (j+1) = D s i j)
    (refl : ∀ s (k : Fin 3 → ℝ), FinalThree.cyclicQuad (D s 0 0) (D s 0 1) ![-k 0, k 1, k 2] =
      FinalThree.cyclicQuad (D s 0 0) (D s 0 1) k) :
    Nonempty Species ∧
    (RelationalEndToEnd.EffectiveCone D (Real.sqrt (ZB / ZE)) ↔
      (x Species.charged * ZE = ZB * t Species.charged ∧
        x Species.transverse * ZE = ZB * t Species.transverse)) := by
  refine ⟨⟨Species.charged⟩, ?_⟩
  refine (ContactEndToEnd.cone_iff_cross D t x ZE ZB he hb ht axis symm cyc refl).trans ?_
  constructor
  · intro h; exact ⟨h Species.charged, h Species.transverse⟩
  · intro h s
    cases s with
    | charged => exact h.1
    | transverse => exact h.2

/- PLANTED-FALSE P31 (direction changed: the two species claimed equal, so the cross condition one equation)
theorem species_one_false : Species.charged = Species.transverse := by decide
-/

/-- **One cone below the signal bound** (B15b's conditional algebraic form). If every species' coefficients satisfy the
    cross condition, every species' pole speed `sqrt (x s / t s)` is the one speed `sqrt (ZB / ZE)`; and if ONE species'
    pole coefficient obeys the causal bound (`x s₀ ≤ t s₀`, the NAMED hypothesis `hcausal`), that common speed is at
    most `1`.
    PAYS: P34 (weak_links `l235.top_speed_is_light`, `l67.top_speed_is_light`; GANTT B15b; tasks B15b, B14, B16).
    EXPECTED: proved with an added hypothesis: `hcausal`. The speed named is the POLE COEFFICIENT's (`sqrt (x/t)`, the
    half-Hessian's), not the group velocity nor the front; `c_light = 1` is NOT claimed (only `≤ 1`); that the walk's
    species meet `cross` and `hcausal` waits on B13, B15a.
    MUST NOT ASSUME: that the common speed is the top speed, or the bound for more than one species.
    ONE OR SET: the set of species on one cone (the bound passes from one species to all through the joint condition).
    READER: does not enter. -/
theorem common_speed_le_one {S : Type*} (t x : S → ℝ) (ZE ZB : ℝ) (he : 0 < ZE) (hb : 0 < ZB)
    (ht : ∀ s, 0 < t s) (cross : ∀ s, x s * ZE = ZB * t s) (s₀ : S) (hcausal : x s₀ ≤ t s₀) :
    (∀ s, Real.sqrt (x s / t s) = Real.sqrt (ZB / ZE)) ∧ Real.sqrt (ZB / ZE) ≤ 1 := by
  have e : ∀ s, x s / t s = ZB / ZE := fun s => (div_eq_div_iff (ht s).ne' he.ne').mpr (cross s)
  refine ⟨fun s => by rw [e s], ?_⟩
  have h1 : ZB / ZE ≤ 1 := by
    rw [← e s₀, div_le_one (ht s₀)]; exact hcausal
  have hs := Real.sq_sqrt (div_pos hb he).le
  have h0 := Real.sqrt_nonneg (ZB / ZE)
  nlinarith

/-- P34 on B14a's species: both poles at one speed, at most one. (As `common_speed_le_one`; the set of two species.) -/
theorem species_speed_le_one (t x : Species → ℝ) (ZE ZB : ℝ) (he : 0 < ZE) (hb : 0 < ZB)
    (ht : ∀ s, 0 < t s) (cross : ∀ s, x s * ZE = ZB * t s) (hcausal : x Species.charged ≤ t Species.charged) :
    Real.sqrt (x Species.transverse / t Species.transverse) = Real.sqrt (x Species.charged / t Species.charged) ∧
      Real.sqrt (x Species.transverse / t Species.transverse) ≤ 1 := by
  obtain ⟨h1, h2⟩ := common_speed_le_one t x ZE ZB he hb ht cross Species.charged hcausal
  exact ⟨by rw [h1 Species.transverse, h1 Species.charged], by rw [h1 Species.transverse]; exact h2⟩

/- PLANTED-FALSE P34 (direction changed: the common speed claimed at least one)
theorem common_speed_false {S : Type*} (t x : S → ℝ) (ZE ZB : ℝ) (he : 0 < ZE) (hb : 0 < ZB)
    (ht : ∀ s, 0 < t s) (cross : ∀ s, x s * ZE = ZB * t s) (s₀ : S) (hcausal : x s₀ ≤ t s₀) :
    1 ≤ Real.sqrt (ZB / ZE) :=
  (common_speed_le_one t x ZE ZB he hb ht cross s₀ hcausal).2
-/

/-! ## P32, P33. The signal bound, in units and on the walk -/

/-- A speed given in cells per frame, in other units: half-cells (the model's count, two to a cell) or cells; beats
    (three frames) or frames. -/
def inUnits (halfCells beats : Bool) (v : ℝ) : ℝ :=
  (if halfCells then 2 else 1) * (if beats then 3 else 1) * v

/-- **The signal bound in common units.** The walk's squared speed is at most the unit speed's square in every choice of
    units; one cell a frame is `2` half-cells a frame (`Step1`'s `2`), `3` cells a beat, `6` half-cells a beat.
    PAYS: P32 (GANTT B15a; END_TO_END_SHORT_2 "Where the proved core stops short"; legs `l67.top_speed_is_light`,
    `l235.top_speed_is_light`; tasks B15a, B15b, B13).
    EXPECTED: proved as stated for the free walk, extending `Tower.never_faster_than_one`. The coefficients of B9, B10,
    B13 are not Lean objects yet; the conversions are fixed here for them to use. U_RCA's bound waits on A14.
    MUST NOT ASSUME: the bound in any unit (it is `Tower.never_faster_than_one` scaled).
    ONE OR SET: one walker, every mode. READER: does not enter (the travel alone). -/
theorem signal_bound_units (hc bt : Bool) (k₁ k₂ k₃ : ℝ)
    (h : (Real.cos k₁ * Real.cos k₂ * Real.cos k₃) ^ 2 ≠ 1) :
    inUnits hc bt 1 ^ 2 * Tower.speedSquared k₁ k₂ k₃ ≤ inUnits hc bt 1 ^ 2 ∧
    inUnits true false 1 = 2 ∧ inUnits false true 1 = 3 ∧ inUnits true true 1 = 6 ∧ inUnits false false 1 = 1 := by
  refine ⟨mul_le_of_le_one_right (sq_nonneg _) (Tower.never_faster_than_one k₁ k₂ k₃ h), ?_, ?_, ?_, ?_⟩ <;>
    (unfold inUnits; norm_num)

/- PLANTED-FALSE P32 (one number changed: a beat of three frames to four)
theorem units_false : inUnits false true 1 = 4 := by unfold inUnits; norm_num
-/

/-- **The bound is the walk's.** The 1, 2, 3, 2, 1 frame's dispersion is `cos w = c₁ c₂ c₃` at the walk's half-cell
    momenta (`Step7`'s first conjunct, `wave_frame_re`); the speed along an axis is the slope of that phase
    (`vel_is_slope`); and the three slopes' squares sum to at most one (`walk_speed_le_one`).
    PAYS: P33 (END_TO_END_SHORT_2 strengthening item 4; LEAN_DUPLICATES 3.3; legs `l235.top_speed_is_light`,
    `l67.top_speed_is_light`; tasks B15b, B15a).
    EXPECTED: proved as stated: one theorem, the bound stated of the walk's frame and not of a formula.
    MUST NOT ASSUME: the dispersion (it is the frame's own wave); the non-degeneracy `(c₁ c₂ c₃)² ≠ 1` is a hypothesis
    of the slope, as in the cited theorems.
    ONE OR SET: one walker, every mode and all three frames of the beat. READER: does not enter (the travel alone). -/
theorem walk_dispersion_speed (h : Axis → ℝ) :
    (∀ r : Fin 3, (wave h (frame r)).re = Real.cos (2 * h 0) * Real.cos (2 * h 1) * Real.cos (2 * h 2)) ∧
    ((Real.cos (2 * h 0) * Real.cos (2 * h 1) * Real.cos (2 * h 2)) ^ 2 ≠ 1 →
      HasDerivAt (fun t => Real.arccos (Real.cos t * (Real.cos (2 * h 1) * Real.cos (2 * h 2))))
        (vel (2 * h 0) (Real.cos (2 * h 1) * Real.cos (2 * h 2))) (2 * h 0) ∧
      vel (2 * h 0) (Real.cos (2 * h 1) * Real.cos (2 * h 2)) ^ 2
        + vel (2 * h 1) (Real.cos (2 * h 0) * Real.cos (2 * h 2)) ^ 2
        + vel (2 * h 2) (Real.cos (2 * h 0) * Real.cos (2 * h 1)) ^ 2 ≤ 1) := by
  refine ⟨fun r => wave_frame_re h r, fun hne => ⟨?_, walk_speed_le_one (fun a => 2 * h a) hne⟩⟩
  exact vel_is_slope (2 * h 0) (Real.cos (2 * h 1) * Real.cos (2 * h 2)) (by rw [← mul_assoc]; exact hne)

/- PLANTED-FALSE P33 (one number changed: the bound 1 to 1/2)
theorem walk_speed_false (h : Axis → ℝ)
    (hne : (Real.cos (2 * h 0) * Real.cos (2 * h 1) * Real.cos (2 * h 2)) ^ 2 ≠ 1) :
    vel (2 * h 0) (Real.cos (2 * h 1) * Real.cos (2 * h 2)) ^ 2
      + vel (2 * h 1) (Real.cos (2 * h 0) * Real.cos (2 * h 2)) ^ 2
      + vel (2 * h 2) (Real.cos (2 * h 0) * Real.cos (2 * h 1)) ^ 2 ≤ 1 / 2 :=
  ((walk_dispersion_speed h).2 hne).2
-/

/-! ## P40, P41, P42, P43. The words, their charges, and the corners -/

set_option maxRecDepth 100000 in
set_option maxHeartbeats 4000000 in
/-- **Thirty-two words, and the sixteen are exactly half.**
    PAYS: P40 (END_TO_END_SHORT_2 strengthening item 8; legs `l23.one_generation`, `l375.sixteen_one_generation`;
    tasks A12, B17a).
    EXPECTED: proved as stated, by `decide` as `sixteen_words` is.
    MUST NOT ASSUME: `32` or the half. ONE OR SET: the set of all words, and the set of the sixteen within it.
    READER: does not enter (a count of words; the fifth mark's reading is `Forced.forced_iff`'s). -/
theorem card_word : Fintype.card Word = 32 ∧ 2 * Fintype.card {w : Word // Allowed w} = Fintype.card Word := by
  have h : Fintype.card Word = 32 := by decide
  exact ⟨h, by have h16 := sixteen_words; omega⟩

/- PLANTED-FALSE P40 (one number changed: 32 to 31)
theorem card_word_false : Fintype.card Word = 31 := card_word.1
-/

/-- **The sixteen on the walk's own words: their count and their squared charge.**
    PAYS: P41, first part (END_TO_END_SHORT_2 strengthening item 11; LEAN_DUPLICATES 3.2 and conjunct 14; leg
    `steelman.l390.forced_charge`; tasks B17a, F10b).
    EXPECTED: proved as stated: one theorem, `card = 16` and `Σ q² = 16/3`, on `Word`, `Allowed`, `charge6`.
    MUST NOT ASSUME: either number, or any hand table. ONE OR SET: the set of sixteen words.
    READER: does not enter (the charge's reading as a read place is `charge_is_read_place`). -/
theorem walk_sixteen :
    Fintype.card {w : Word // Allowed w} = 16 ∧
    ((∑ w ∈ Finset.univ.filter (fun w : Word => Allowed w), charge6 w ^ 2 : ℤ) : ℚ) / 36 = 16 / 3 := by
  refine ⟨sixteen_words, ?_⟩
  rw [Forced.squared_charge.1]; norm_num

theorem whole_charge_only (f : ℚ → ℚ) :
    Whole.sumOver (fun q _ => f q)
      = ((Whole.sixteenIso.map (fun w => (w.1, w.2.1))).map (fun p : ℚ × ℚ => p.1 * f p.2)).sum := by
  rw [List.map_map]; rfl

theorem locks_charge_only (f : ℚ → ℚ) :
    Locks.total (fun q _ _ => f q)
      = ((Locks.sixteen.map (fun w => (w.1, w.2.1))).map (fun p : ℚ × ℚ => p.1 * f p.2)).sum := by
  rw [List.map_map]; rfl

/-- **`Whole`'s hand table sums any function of charge as `Locks`' table does** (through `Whole.same_words`).
    PAYS: P41's bridge. EXPECTED: proved as stated. MUST NOT ASSUME: any sum's value. ONE OR SET: the set of sixteen.
    READER: does not enter. -/
theorem whole_is_locks (f : ℚ → ℚ) : Whole.sumOver (fun q _ => f q) = Locks.total (fun q _ _ => f q) := by
  rw [whole_charge_only f, locks_charge_only f, Whole.same_words]

/-- **`Whole.charge_sq` and `Locks.sixteen_charge_sq` derived from the walk's words,** and light's `3/16` on the walk's
    words: `Whole`'s squared charge is `Locks`' (`whole_is_locks`), `Locks`' is the walk's
    (`Forced.locks_table_is_the_walks`), the walk's is `192/36 = 16/3` (`walk_sixteen`); and a coupling `e2` whose act on
    the walk's sixteen is whole is `3/16`.
    PAYS: P41 (as `walk_sixteen`; `chain_ruled`'s `3/16`, legs `l105.short_chain`).
    EXPECTED: proved as stated. `Ruled.light_whole` is still stated on `Whole.sumOver` (read-only); the last conjunct is
    its form on the walk's words, and the first shows the two forms are one number.
    MUST NOT ASSUME: `16/3` from a hand table (`Whole.charge_sq` and `Locks.sixteen_charge_sq` are not cited).
    ONE OR SET: the set of sixteen words. READER: does not enter. -/
theorem charge_sq_from_walk :
    Whole.sumOver (fun q _ => q * q)
      = ((∑ w ∈ Finset.univ.filter (fun w : Word => Allowed w), charge6 w ^ 2 : ℤ) : ℚ) / 36 ∧
    Whole.sumOver (fun q _ => q * q) = 16 / 3 ∧
    Locks.total (fun q _ _ => q * q) = 16 / 3 ∧
    (∀ e2 : ℚ,
      e2 * (((∑ w ∈ Finset.univ.filter (fun w : Word => Allowed w), charge6 w ^ 2 : ℤ) : ℚ) / 36) = 1 →
      e2 = 3 / 16) := by
  have h1 : Whole.sumOver (fun q _ => q * q) = Locks.total (fun q _ _ => q * q) :=
    whole_is_locks (fun q => q * q)
  have h2 := Forced.locks_table_is_the_walks.2
  have h3 := walk_sixteen.2
  refine ⟨h1.trans h2, (h1.trans h2).trans h3, h2.trans h3, ?_⟩
  intro e2 he
  rw [h3] at he
  linarith

/- PLANTED-FALSE P41 (one number changed: 16/3 to 17/3)
theorem charge_sq_false : Whole.sumOver (fun q _ => q * q) = 17 / 3 := charge_sq_from_walk.2.1
-/

/-- **`Phi k ≠ 0` discharged at the seven corners that turn,** uniformly through `Forced.corner_turns` with
    `Forced.pis_ne_zero_of_ne`: `charge_is_read_place`, `Step3`, and `Forced.squared_charge_group_read`.
    PAYS: P42 (LEAN_DUPLICATES section 4; END_TO_END_AUDIT_M4 rows 8, 9, 30; legs `l647.charge_thirds`,
    `l390.forced_charge`, `l284.charge_read_place`; tasks B17a, A12).
    EXPECTED: proved as stated, each the original at the corner's `Phi ≠ 0`.
    MUST NOT ASSUME: `Phi (corner n) ≠ 0` (derived from `n` not the origin); the origin is excluded because it does not
    turn (`Forced.origin_no_turn`).
    ONE OR SET: one word at a time for the first; the group of three colours read together for the second (a group
    reads `1/3`, no single colour does); the set of sixteen for the third.
    READER: the charge read's place in the beat, `5 * stepCount w` sub-steps before the read; the same for every corner. -/
theorem corner_forms (n : Axis → Bool) (hn : n ≠ fun _ => false) :
    (∀ w : Word, (charge6 w : ℝ) =
      6 * ((w.2.2.2.1.toNat : ℝ) + orbitShare (Forced.corner n) (5 * stepCount w) - 1)) ∧
    (orbitShare (Forced.corner n) 0 = 0 ∧ orbitShare (Forced.corner n) 5 = 1 / 3 ∧
      orbitShare (Forced.corner n) 10 = 2 / 3 ∧ orbitShare (Forced.corner n) 15 = 1 ∧
      share (Forced.corner n) 5 + share (sigma (Forced.corner n)) 5
        + share (sigma (sigma (Forced.corner n))) 5 = 1) ∧
    (∑ w ∈ Finset.univ.filter (fun w : Word => Allowed w),
      (6 * ((w.2.2.2.1.toNat : ℝ) + orbitShare (Forced.corner n) (5 * stepCount w) - 1)) ^ 2) = 192 := by
  have hk : Phi (Forced.corner n) ≠ 0 := Forced.corner_turns n (Forced.pis_ne_zero_of_ne n hn)
  exact ⟨fun w => charge_is_read_place (Forced.corner n) hk w, step3_thirds (Forced.corner n) hk,
    Forced.squared_charge_group_read (Forced.corner n) hk⟩

/- PLANTED-FALSE P42 (one number changed: a third after one frame to a half)
theorem corner_third_false (n : Axis → Bool) (hn : n ≠ fun _ => false) :
    orbitShare (Forced.corner n) 5 = 1 / 2 := (corner_forms n hn).2.1.2.1
-/

/-- **The held form is the one to cite.** `grid8_share_quadratic`'s `hP` is discharged on every held pattern by
    `held_Phi_ne_zero`; `HeldPatterns.held_share_quadratic` already states it, and this restates it under the item's
    number so the chain and the records cite the held form. The bare form is kept for modes that are not held.
    PAYS: P43 (LEAN_DUPLICATES section 4; legs `l941.held_charge_derived`, `l354.drive_follows_share`; task A12).
    EXPECTED: proved as stated (already paid by `held_share_quadratic`; nothing new is proved).
    MUST NOT ASSUME: `Phi (grid8 j) ≠ 0`. ONE OR SET: one held pattern, every place.
    READER: the read's place `p`. -/
theorem held_share_form (j : Axis → Fin 8) (hj : HeldPatterns.Held (HeldPatterns.grid8 j)) (p : ℕ) :
    Phi (HeldPatterns.grid8 j) ≠ 0 ∧
    ∃ a b c : ℤ, c ≠ 0 ∧ share (HeldPatterns.grid8 j) p = (a + b * Real.sqrt 2) / c :=
  ⟨HeldPatterns.held_Phi_ne_zero j hj, HeldPatterns.held_share_quadratic j hj p⟩

/- PLANTED-FALSE P43 (direction changed: a held pattern claimed not to turn)
theorem held_no_turn_false (j : Axis → Fin 8) (hj : HeldPatterns.Held (HeldPatterns.grid8 j)) :
    Phi (HeldPatterns.grid8 j) = 0 := (held_share_form j hj 0).1
-/

/-! ## P45. `W(1) = -32/9` from the kept carrier's sums -/

/-- The kept carrier's first sum over the eight corners, `Σ s e` (`KeptLeak.kept_sums`' first expression). -/
def keptE : ℚ := 1 * 1 + 3 * (-1) * (11 / 3) + 3 * 1 * 3 + (-1) * 3
/-- The kept carrier's second sum, `Σ s b` (`KeptLeak.kept_sums`' second expression). -/
def keptB : ℚ := 1 * 1 + 3 * (-1) * (19 / 27) + 3 * 1 * (1 / 3) + (-1) * (1 / 3)
/-- The corners' weight at light's speed `c`: `W(c) = (Σ s e) c - (Σ s b) / c`. -/
def keptW (c : ℚ) : ℚ := keptE * c - keptB / c

/-- **`W(1) = -32/9`, with the carrier in it.** From `kept_sums`' two sums; `KeptLeak.kept_W_one`'s arithmetic,
    `EndToEndShort.coefficient`'s `-80/9 + 8 - 8/3` and `Locks.price_coefficient`'s `2^5 / 3^2` are this one number.
    PAYS: P45 (LEAN_DUPLICATES 3.4 and conjunct 16; leg `steelman.l105.short_chain`; tasks F10b, F1).
    EXPECTED: proved as stated: the walk's-own form (the sums over the corners) equal to the present bare arithmetic.
    MUST NOT ASSUME: `-4`, `-4/9` or `-32/9`; the sums are `KeptLeak.kept_sums`' expressions, summed here.
    ONE OR SET: one carrier (light on the kept reader), summed over the eight corners.
    READER: one, kept across the beat (`KeptLeak`'s carrier). -/
theorem keptW_one :
    keptE = -4 ∧ keptB = -4 / 9 ∧ keptW 1 = -32 / 9 ∧
    keptW 1 = (-4 * 1 + 4 / (9 * 1) : ℚ) ∧
    ((keptW 1 : ℚ) : ℝ) = -80 / 9 + 8 - 8 / 3 ∧
    -keptW 1 = (2 : ℚ) ^ 5 / 3 ^ 2 := by
  have hE : keptE = -4 := KeptLeak.kept_sums.1
  have hB : keptB = -4 / 9 := KeptLeak.kept_sums.2
  have hW : keptW 1 = -32 / 9 := by unfold keptW; rw [hE, hB]; norm_num
  refine ⟨hE, hB, hW, ?_, ?_, ?_⟩
  · rw [hW]; norm_num
  · rw [hW]; norm_num
  · rw [hW]; norm_num

/- PLANTED-FALSE P45 (one number changed: -32/9 to -31/9)
theorem keptW_one_false : keptW 1 = -31 / 9 := keptW_one.2.2.1
-/

/-! ## P47. The interior strata are the edge middles and the face middles -/

/-- An edge middle of the cell lattice, in half-cells: exactly one coordinate odd (on an edge, halfway along it). -/
abbrev EdgeMiddle (x : Axis → ℤ) : Prop := ∃ a : Axis, x a % 2 ≠ 0 ∧ ∀ b : Axis, b ≠ a → x b % 2 = 0
/-- A face middle: exactly two coordinates odd (in a face, at its centre). -/
abbrev FaceMiddle (x : Axis → ℤ) : Prop := ∃ a : Axis, x a % 2 = 0 ∧ ∀ b : Axis, b ≠ a → x b % 2 ≠ 0

set_option maxRecDepth 100000 in
set_option maxHeartbeats 4000000 in
/-- **Hops 1 and 4 end at edge middles, hops 2 and 3 at face middles, in every frame.**
    PAYS: P47, in part (END_TO_END_SHORT_2 strengthening item 9; leg `steelman.l77.screen_141_lift`; task B4a).
    EXPECTED: the reading proved for the walk's positions by `decide`, as `interior_strata` is, on a definition of the
    middles by which coordinates are odd. NOT paid: the general equality `EdgeMiddle x ↔ oddCount x = 1` for every
    site `x` (only the walk's six positions a frame are checked).
    MUST NOT ASSUME: the odd counts `[1, 1]`, `[2, 2]` (not cited); the positions are computed from the beat.
    ONE OR SET: one walker's forward piece, at each of its interior positions.
    READER: does not enter (where the pulse pairs sit; the read at them is `RelationalEndToEnd`'s). -/
theorem interior_middles :
    ∀ r : Fin 3,
      (∀ i ∈ RelationalEndToEnd.pairA, EdgeMiddle (CubeWalk.pos (5 * r.val + i))) ∧
      (∀ i ∈ RelationalEndToEnd.pairB, FaceMiddle (CubeWalk.pos (5 * r.val + i))) := by
  decide

/- PLANTED-FALSE P47 (direction changed: hops 1 and 4 claimed at face middles)
set_option maxRecDepth 100000 in
set_option maxHeartbeats 4000000 in
theorem interior_middles_false :
    ∀ r : Fin 3, ∀ i ∈ RelationalEndToEnd.pairA, FaceMiddle (CubeWalk.pos (5 * r.val + i)) := by
  decide
-/

/-! ## P49. Which side of the exchange holds -/

/-- **`27` from the record's continuity, named.** `OneSpeed.exchange_forces_27` is an equivalence; here the continuity
    side (the photino-selectron loop's identity part equals the gauge loop's with its lines exchanged) is the NAMED
    hypothesis `continuity`, and `27` is concluded; and if `f ≠ 27` the two parts differ.
    PAYS: P49 (END_TO_END_SHORT_2 strengthening item 10; legs `l753.partner_lines_owed`, `l751.origin_constants`; task B3).
    EXPECTED: proved with an added hypothesis: `continuity`, the side the record holds; it is not proved here.
    MUST NOT ASSUME: `f = 27`. ONE OR SET: the pair of loops (the two placements compared; a joint statement).
    READER: does not enter. -/
theorem continuity_forces_27 (f B x D : ℝ) (hB : 0 < B) (hx : x ≠ 0) (hD : D ≠ 0) :
    (f / (3 * B) * (x / D) = 9 / B * (x / D) → f = 27) ∧
    (f ≠ 27 → f / (3 * B) * (x / D) ≠ 9 / B * (x / D)) :=
  ⟨fun continuity => (OneSpeed.exchange_forces_27 f B x D hB hx hD).mp continuity,
    fun hne h => hne ((OneSpeed.exchange_forces_27 f B x D hB hx hD).mp h)⟩

/- PLANTED-FALSE P49 (one number changed: 27 to 28)
theorem continuity_forces_28_false (f B x D : ℝ) (hB : 0 < B) (hx : x ≠ 0) (hD : D ≠ 0)
    (continuity : f / (3 * B) * (x / D) = 9 / B * (x / D)) : f = 28 :=
  (continuity_forces_27 f B x D hB hx hD).1 continuity
-/

/-! ## P52, P53, P54. The order of events without the owed link; `h` as arithmetic; `rhoQ_pos` -/

/-- **The order of events without `m1_link`.** For every lightest mass `m1` with `0 < m1 ≤ 2.70` meV and every
    `h ≥ 25`, every frame past `21330` (so the epoch and its whole frame `3 t`) is at a temperature below
    `v_u² / m1`.
    PAYS: P52 (weak_links `l807.last_write`; END_TO_END_AUDIT_M4 row 93; task F10b).
    EXPECTED: proved as stated: the owed equality `m1 = rho_Lambda^(1/4)` is not used; the debt moves to `h` (P53) and
    to the bound `m1 ≤ 2.70`, which the measured `2.2404` meets.
    MUST NOT ASSUME: `Owed.m1_link`, or `Owed` at all. The margin is small: `T < 1.1222e16 < v_u² / m1`, with the cell
    at `1.11` Planck lengths from `log 2 > 0.6931471803`.
    ONE OR SET: one frame at a time (each frame's temperature against the one meeting scale).
    READER: does not enter. -/
theorem order_of_events_no_link (m : EndToEnd.Measured) (m1 h : ℝ) (hm0 : 0 < m1) (hm : m1 ≤ 2.70)
    (hh : 25 ≤ h) :
    (∀ t : ℝ, 21330 < t → EndToEnd.T0 m.planck h EndToEnd.cellA t < m.vu ^ 2 / (m1 * 1e-12)) ∧
    EndToEnd.T0 m.planck h EndToEnd.cellA m.epoch < m.vu ^ 2 / (m1 * 1e-12) ∧
    EndToEnd.T0 m.planck h EndToEnd.cellA (3 * m.epoch) < m.vu ^ 2 / (m1 * 1e-12) := by
  have key : ∀ t : ℝ, 21330 < t →
      EndToEnd.T0 m.planck h EndToEnd.cellA t < m.vu ^ 2 / (m1 * 1e-12) := by
    intro t ht
    have l2a := Real.log_two_gt_d9
    have hsq : (0.8325 : ℝ) < Real.sqrt (Real.log 2) := by
      rw [Real.lt_sqrt (by norm_num)]; linarith
    have hc : (1.11 : ℝ) < EndToEnd.cellA := by rw [EndToEnd.cellA_eq]; linarith
    have e1 : (50 : ℝ) ≤ 2 * h := by linarith
    have e2 : (55.5 : ℝ) < 2 * h * EndToEnd.cellA := by
      nlinarith [mul_nonneg (sub_nonneg.mpr e1) (sub_pos.mpr hc).le]
    have hx : (1183744 : ℝ) < 2 * h * EndToEnd.cellA * t := by
      nlinarith [mul_pos (sub_pos.mpr e2) (sub_pos.mpr ht)]
    have hs : (1088 : ℝ) < Real.sqrt (2 * h * EndToEnd.cellA * t) := by
      rw [Real.lt_sqrt (by norm_num)]; linarith
    have hT : EndToEnd.T0 m.planck h EndToEnd.cellA t < 1.1222e16 := by
      unfold EndToEnd.T0
      rw [m.planck_value, div_lt_iff₀ (by linarith)]
      nlinarith
    have hM : (1.1222e16 : ℝ) < m.vu ^ 2 / (m1 * 1e-12) := by
      rw [m.vu_value, lt_div_iff₀ (mul_pos hm0 (by norm_num))]
      nlinarith
    linarith
  have he := (EndToEnd.link_ripples_epoch m).2.2.1
  exact ⟨key, key _ he.1, key _ (by linarith [he.1])⟩

/- PLANTED-FALSE P52 (one number changed: the mass bound 2.70 to 27.0)
theorem order_of_events_no_link_false (m : EndToEnd.Measured) (m1 h : ℝ) (hm0 : 0 < m1) (hm : m1 ≤ 27.0)
    (hh : 25 ≤ h) :
    ∀ t : ℝ, 21330 < t → EndToEnd.T0 m.planck h EndToEnd.cellA t < m.vu ^ 2 / (m1 * 1e-12) :=
  (order_of_events_no_link m m1 h hm0 hm hh).1
-/

/-- **`h` is closed-form arithmetic, not a read.** `1.66 sqrt 228.75` lies in `(25.1065, 25.1067)`, within `2e-4` of the
    record's rounded `25.1067`, and is at least `25`; so `order_of_events` holds at `h = 1.66 sqrt (g*)` with
    `g* = 228.75` (the partners' count, the NAMED assumption carried by the number `228.75`) and no `EngineRead` field.
    PAYS: P53 (END_TO_END_AUDIT_M4 row R9, mislabel 2; legs `l807.last_write`, `l795.hypothesis_count`,
    `l660.early_universe_row`; tasks F10b, E6, E7).
    EXPECTED: proved as stated; the entry point restated without `EngineRead.hH0`. The field's value `25.1067` is NOT
    equal to `1.66 sqrt 228.75` (it is its rounding, above it): the field as an equation is not derivable, the window is.
    MUST NOT ASSUME: `hH0_value`; `g* = 228.75` is assumed (H0's count), `1.66` is the radiation era's constant.
    ONE OR SET: one number. READER: does not enter. -/
theorem h_closed_form :
    (25.1065 < 1.66 * Real.sqrt 228.75 ∧ 1.66 * Real.sqrt 228.75 < 25.1067) ∧
    |25.1067 - 1.66 * Real.sqrt 228.75| < 0.0002 ∧
    (25 : ℝ) ≤ 1.66 * Real.sqrt 228.75 := by
  have h1 : (15.1244 : ℝ) < Real.sqrt 228.75 := by
    rw [Real.lt_sqrt (by norm_num)]; norm_num
  have h2 : Real.sqrt 228.75 < 15.1245 := by
    rw [Real.sqrt_lt' (by norm_num)]; norm_num
  refine ⟨⟨by linarith, by linarith⟩, ?_, by linarith⟩
  rw [abs_lt]
  constructor <;> linarith

/-- `order_of_events` at `h = 1.66 sqrt 228.75`, with no engine read of `h`. (P53's restated entry point; as
    `h_closed_form`.) -/
theorem order_of_events_gstar (m : EndToEnd.Measured) {e : EndToEnd.EngineRead} (o : EndToEnd.Owed m e) :
    (∀ t : ℝ, 21330 < t →
      EndToEnd.T0 m.planck (1.66 * Real.sqrt 228.75) EndToEnd.cellA t < EndToEnd.meeting m o) ∧
    EndToEnd.T0 m.planck (1.66 * Real.sqrt 228.75) EndToEnd.cellA m.epoch < EndToEnd.meeting m o ∧
    EndToEnd.T0 m.planck (1.66 * Real.sqrt 228.75) EndToEnd.cellA (3 * m.epoch) < EndToEnd.meeting m o :=
  EndToEnd.order_of_events m o (1.66 * Real.sqrt 228.75) h_closed_form.2.2

/- PLANTED-FALSE P53 (one number changed: the window's upper edge 25.1067 to 25.1066)
theorem h_closed_form_false : 1.66 * Real.sqrt 228.75 < 25.1066 := by
  have h2 : Real.sqrt 228.75 < 15.1245 := by
    rw [Real.sqrt_lt' (by norm_num)]; norm_num
  linarith
-/

/-- **`rhoQ_pos` is implied by `rhoQ_value`,** and `neutrino_gaps`' one use of it (`o.m1 ^ 2 ≠ 0`) follows from the value.
    PAYS: P54 (END_TO_END_AUDIT_M4 "the binders END_TO_END.md leaves out"; legs `l795.hypothesis_count`,
    `l85.hypotheses_counted`; task F10a).
    EXPECTED: proved as stated: the field is redundant; the ledger need not count it. `Measured` is read-only, so the
    field stays in the structure.
    MUST NOT ASSUME: `rhoQ_pos`. ONE OR SET: one measured number. READER: does not enter. -/
theorem rhoQ_pos_of_value (m : EndToEnd.Measured) {e : EndToEnd.EngineRead} (o : EndToEnd.Owed m e) :
    0 < m.rhoQ ∧ o.m1 ^ 2 ≠ 0 := by
  refine ⟨by rw [m.rhoQ_value]; norm_num, ?_⟩
  rw [o.m1_link, m.rhoQ_value]; norm_num

/- PLANTED-FALSE P54 (direction changed)
theorem rhoQ_neg_false (m : EndToEnd.Measured) : m.rhoQ < 0 := by rw [m.rhoQ_value]; norm_num
-/

/-! ## P55 to P64. Run and measured numbers on their fields -/

/-- **`hand_two_rows` on `EngineRead`'s fields** `nu`, `ctTurn`, `x0`: the statement moves from the hypothesis-free core
    to the read part.
    PAYS: P55 and P63 (END_TO_END_SHORT_2 strengthening item 1; LEAN_DUPLICATES section 4; END_TO_END_AUDIT_M4 literals
    table and R10; legs `l643.hand_numbers`, `l805.hand_strength`; tasks B4a, B4, F10a).
    EXPECTED: proved as stated, the field form equal to the present one (the three values rewritten, then
    `EndToEnd.hand_two_rows`). The ripples' bound `1.21e-5` and the frames `21330`, `56120`, `21480` stay literals: they
    are derived windows (`RipplesEpoch`), not `EngineRead` fields.
    MUST NOT ASSUME: the three run numbers; they enter only through `e`.
    ONE OR SET: one function (light's share of the electron's deficit) read by two rows.
    READER: does not enter the arithmetic; the runs' readers are HAND-5's and PLACE-MOVE-1's. -/
theorem hand_two_rows_read (e : EndToEnd.EngineRead) :
    (21 * e.ctTurn < 3 / 16 * e.x0 ∧ 3 / 16 * e.x0 < 22 * e.ctTurn) ∧
    (∀ t : ℝ, 21330 < t → e.nu / (2 * t) < (1.21e-5 : ℝ)) ∧
    15 * (1.21e-5 : ℝ) < e.ctTurn ∧
    (∀ t eps : ℝ, 21330 < t → eps ≤ e.nu / (2 * t) → eps ≠ e.ctTurn) ∧
    (e.nu / e.ctTurn < 2729 ∧ (2729 : ℝ) < 56120 - 21480) ∧
    (5.70e-3 < 36 * Real.pi ^ 2 * (3 / 16 * e.x0) ^ 2 ∧
      36 * Real.pi ^ 2 * (3 / 16 * e.x0) ^ 2 < 5.71e-3) := by
  rw [e.ctTurn_value, e.x0_value, e.nu_value]
  exact EndToEnd.hand_two_rows

/- PLANTED-FALSE P55 (one number changed: 21 times to 23 times)
theorem hand_two_rows_read_false (e : EndToEnd.EngineRead) : 23 * e.ctTurn < 3 / 16 * e.x0 := by
  rw [e.ctTurn_value, e.x0_value]; norm_num
-/

/-- **`0.5129` on the field `EngineRead.nu`,** in `RipplesEpoch.hand_at_epoch_number`, `HandEpoch.fails_at_join_epoch`,
    `DerivedBars.nu` and `EndToEnd.link_x0_share` (with `x0` on its field).
    PAYS: P56, in part (LEAN_DUPLICATES section 4; END_TO_END_AUDIT_M4 literals table, R8; legs `l158.holds_strength`,
    `l805.hand_strength`, `l807.last_write`; tasks B4, F10a). `diff_hand_numbers` is `diff_hand_numbers_read` (P57),
    `HandEpoch.fails_below_meeting` is `fails_below_meeting_read` (P59). NOT restated: `hand_at_last_move`, `link_hand`
    (they take `Owed`, whose field `last_write_whole` already carries `e.nu`).
    EXPECTED: proved as stated, each the original with the value rewritten.
    MUST NOT ASSUME: the run's number. ONE OR SET: one read (the place's move rate). READER: PLACE-MOVE-1's carrier's;
    does not enter the arithmetic. -/
theorem nu_on_field (e : EndToEnd.EngineRead) :
    (∀ eps t : ℝ, 0 < eps → 21330 < t → 2 * t ≤ e.nu / eps → eps < 1.21e-5) ∧
    (∀ t : ℝ, 21330 < t → 333 * (e.nu / (2 * t)) < 3 / 16 * e.x0) ∧
    DerivedBars.nu = e.nu := by
  refine ⟨?_, ?_, e.nu_value.symm⟩
  · intro eps t heps ht hwhole
    rw [e.nu_value] at hwhole
    exact RipplesEpoch.hand_at_epoch_number eps t heps ht hwhole
  · intro t ht
    rw [e.nu_value, e.x0_value]
    exact HandEpoch.fails_at_join_epoch t ht

/-- `EndToEnd.link_x0_share` with `0.0213699295377` on `EngineRead.x0` and `0.5129` on `EngineRead.nu`.
    PAYS: P56 and P58 (as `nu_on_field`). EXPECTED: proved as stated. MUST NOT ASSUME: the runs' numbers.
    ONE OR SET: the set of sixteen words (light's share is a share of the whole). READER: does not enter. -/
theorem link_x0_share_read (e : EndToEnd.EngineRead) (r : EndToEnd.Ruled) (v : ℝ) :
    (∀ μ, v ≤ μ → (r.lightAt v μ : ℝ) * e.x0 = EndToEnd.x0LightShare) ∧
    (∀ μ ν, v ≤ μ → v ≤ ν →
      ((r.lightAt v μ : ℚ) : ℝ) * e.x0 = ((r.lightAt v ν : ℚ) : ℝ) * e.x0) ∧
    ((0.0040068 : ℝ) < EndToEnd.x0LightShare ∧ EndToEnd.x0LightShare < 0.0040069) ∧
    ((128.00 : ℝ) < e.nu / EndToEnd.x0LightShare ∧ e.nu / EndToEnd.x0LightShare < 128.01) ∧
    ((64.00 : ℝ) < e.nu / (2 * EndToEnd.x0LightShare) ∧ e.nu / (2 * EndToEnd.x0LightShare) < 64.01) ∧
    (∀ t : ℝ, 21330 < t → 333 * (e.nu / (2 * t)) < EndToEnd.x0LightShare) := by
  rw [e.x0_value, e.nu_value]
  exact EndToEnd.link_x0_share r v

/- PLANTED-FALSE P56 (one number changed: 333 to 334000)
theorem nu_on_field_false (e : EndToEnd.EngineRead) (t : ℝ) (ht : 21330 < t) :
    334000 * (e.nu / (2 * t)) < 3 / 16 * e.x0 := by
  rw [e.nu_value, e.x0_value]
  exact HandEpoch.fails_at_join_epoch t ht
-/

/-- HAND-6's `d` at `0.90`, `0.95` and `1`, from `EngineRead`'s six fields (R2 to R7). -/
def dLoOf (e : EndToEnd.EngineRead) : ℝ := e.dGamma90 - e.dF90
def dHiOf (e : EndToEnd.EngineRead) : ℝ := e.dGamma95 - e.dF95
def dOneOf (e : EndToEnd.EngineRead) : ℝ := e.dGamma1 - e.dF1
/-- Its slope on the segment and the strength of one price, from the fields. -/
def slopeDOf (e : EndToEnd.EngineRead) : ℝ := (dHiOf e - dLoOf e) / (0.95 - 0.90)
def lamStarOf (e : EndToEnd.EngineRead) : ℝ := 0.90 - dLoOf e / slopeDOf e

theorem dLoOf_eq (e : EndToEnd.EngineRead) : dLoOf e = EndToEnd.dLo := by
  unfold dLoOf EndToEnd.dLo; rw [e.dGamma90_value, e.dF90_value]

theorem dHiOf_eq (e : EndToEnd.EngineRead) : dHiOf e = EndToEnd.dHi := by
  unfold dHiOf EndToEnd.dHi; rw [e.dGamma95_value, e.dF95_value]

theorem dOneOf_eq (e : EndToEnd.EngineRead) : dOneOf e = EndToEnd.dOne := by
  unfold dOneOf EndToEnd.dOne; rw [e.dGamma1_value, e.dF1_value]

theorem slopeDOf_eq (e : EndToEnd.EngineRead) : slopeDOf e = EndToEnd.slopeD := by
  unfold slopeDOf EndToEnd.slopeD; rw [dHiOf_eq, dLoOf_eq]

theorem lamStarOf_eq (e : EndToEnd.EngineRead) : lamStarOf e = EndToEnd.lamStar := by
  unfold lamStarOf EndToEnd.lamStar; rw [dLoOf_eq, slopeDOf_eq]

/-- **HAND-6's prices on their fields.** `dLo`, `dHi`, `dOne`, `slopeD`, `lamStar` defined from `EngineRead`'s six price
    fields equal the literal definitions, and `diff_hand_numbers` holds of them, with `nu` and `ctTurn` on their fields.
    PAYS: P57 (LEAN_DUPLICATES section 4; END_TO_END_AUDIT_M4 R2 to R7 and literals table; legs `l805.hand6_prices`,
    `l643.hand_numbers`; tasks B1, B1b, B4a, F10a). With it R2 to R5 are read by a theorem.
    EXPECTED: proved as stated, the field form equal to the present one. The ripples' `1.198e-5`, `1.21e-5` stay
    literals (derived windows, no field).
    MUST NOT ASSUME: the six prices. ONE OR SET: the pair (light's price and the electron's: the hand is their
    difference, a relation of two things and not a property of one).
    READER: HAND-6's first-order carrier's; does not enter the arithmetic. -/
theorem diff_hand_numbers_read (e : EndToEnd.EngineRead) :
    (dLoOf e = EndToEnd.dLo ∧ dHiOf e = EndToEnd.dHi ∧ dOneOf e = EndToEnd.dOne ∧
      slopeDOf e = EndToEnd.slopeD ∧ lamStarOf e = EndToEnd.lamStar) ∧
    ((0.94645 < lamStarOf e ∧ lamStarOf e < 0.94646) ∧
    (5.704e-4 < e.ctTurn / slopeDOf e ∧ e.ctTurn / slopeDOf e < 5.706e-4) ∧
    (3.042e-3 < e.ctTurn / (3 / 16 * slopeDOf e) ∧ e.ctTurn / (3 / 16 * slopeDOf e) < 3.043e-3) ∧
    (3.635e-5 < 1.198e-5 / slopeDOf e ∧ 1.198e-5 / slopeDOf e < 3.636e-5) ∧
    (1.938e-4 < 1.198e-5 / (3 / 16 * slopeDOf e) ∧ 1.198e-5 / (3 / 16 * slopeDOf e) < 1.939e-4) ∧
    (40.1 < e.nu / dOneOf e ∧ e.nu / dOneOf e < 40.2) ∧
    (214.0 < e.nu / (3 / 16 * dOneOf e) ∧ e.nu / (3 / 16 * dOneOf e) < 214.1) ∧
    (12 * e.ctTurn < 3 / 16 * dOneOf e ∧ 3 / 16 * dOneOf e < 13 * e.ctTurn) ∧
    197 * 1.21e-5 < 3 / 16 * dOneOf e) := by
  refine ⟨⟨dLoOf_eq e, dHiOf_eq e, dOneOf_eq e, slopeDOf_eq e, lamStarOf_eq e⟩, ?_⟩
  rw [lamStarOf_eq e, slopeDOf_eq e, dOneOf_eq e, e.ctTurn_value, e.nu_value]
  exact EndToEnd.diff_hand_numbers

/- PLANTED-FALSE P57 (one number changed: 90 and 95 swapped in the low price)
theorem dLoOf_false (e : EndToEnd.EngineRead) : e.dGamma95 - e.dF90 = EndToEnd.dLo := by
  unfold EndToEnd.dLo; rw [e.dGamma95_value, e.dF90_value]
-/

/-- **`0.0213699295377` on the field `EngineRead.x0`:** `x0LightShare` is `(3/16) x0`, and HAND-6's `dF1` is the same
    read as HAND-5's `x0` (R1 and R7 are one number).
    PAYS: P58, in part (LEAN_DUPLICATES section 4; END_TO_END_AUDIT_M4 R1, row 63, mislabel 4; legs `l643.hand_numbers`,
    `l805.hand6_prices`; tasks B4a, F10a). NOT paid: row 63's `hand_steady`, met by a constant function (the steadiness
    is B4's, P23).
    EXPECTED: proved as stated. MUST NOT ASSUME: the run's number. ONE OR SET: one read. READER: HAND-5's carrier's;
    does not enter. -/
theorem x0_on_field (e : EndToEnd.EngineRead) :
    EndToEnd.x0LightShare = 3 / 16 * e.x0 ∧ e.dF1 = e.x0 := by
  refine ⟨?_, by rw [e.dF1_value, e.x0_value]⟩
  unfold EndToEnd.x0LightShare; rw [e.x0_value]

/- PLANTED-FALSE P58 (one number changed: light's share 3/16 to 3/8)
theorem x0_on_field_false (e : EndToEnd.EngineRead) : EndToEnd.x0LightShare = 3 / 8 * e.x0 := by
  unfold EndToEnd.x0LightShare; rw [e.x0_value]
-/

/-- **`127.95` on the field `Measured.alphaInvMZ`,** in `HandEpoch.fails_below_meeting` (with `nu`, `x0` on theirs).
    PAYS: P59 (LEAN_DUPLICATES section 4; legs `l805.hand_strength`, `l158.holds_strength`; tasks B4, F10a). The
    `EndToEnd` sites named (`share_pos`, `hand_at_last_move`, `window_every_share`'s caller) already reach the number
    through `Owed.share_range` on the field and rewrite it; they are not restated.
    EXPECTED: proved as stated. MUST NOT ASSUME: the measured number. ONE OR SET: one coupling at one scale.
    READER: does not enter. -/
theorem fails_below_meeting_read (m : EndToEnd.Measured) (e : EndToEnd.EngineRead) (e2 t : ℝ)
    (he : 4 * Real.pi / m.alphaInvMZ ≤ e2) (ht : 21330 < t) :
    172 * (e.nu / (2 * t)) < e2 * e.x0 := by
  rw [m.alphaInvMZ_value] at he
  rw [e.nu_value, e.x0_value]
  exact HandEpoch.fails_below_meeting e2 t he ht

/- PLANTED-FALSE P59 (one number changed: 172 to 173000)
theorem fails_below_meeting_false (m : EndToEnd.Measured) (e : EndToEnd.EngineRead) (e2 t : ℝ)
    (he : 4 * Real.pi / m.alphaInvMZ ≤ e2) (ht : 21330 < t) :
    173000 * (e.nu / (2 * t)) < e2 * e.x0 := by
  rw [m.alphaInvMZ_value] at he
  rw [e.nu_value, e.x0_value]
  exact HandEpoch.fails_below_meeting e2 t he ht
-/

/-- **`2.099e-9` on the field `Measured.amplitude`,** in `RipplesEpoch.epoch_window`'s hypothesis `hA`.
    PAYS: P60, in part (LEAN_DUPLICATES section 4; weak_links `l807.last_write`; tasks F10b, F10a). NOT paid: Planck
    2018's error carried through the window (the window is for the central value; an interval for `A_s` needs
    `epoch_window`'s proof redone with two-sided bounds).
    EXPECTED: the field form proved as stated. MUST NOT ASSUME: the measured number.
    ONE OR SET: one measured size. READER: does not enter (the size is the sky's; who reads it is not in the algebra). -/
theorem epoch_window_read (m : EndToEnd.Measured) (t C a2 : ℝ) (ht : 0 < t) (ha : a2 = 16 * Real.log 2 / 9)
    (hC1 : 133.5 < C) (hC2 : C < 134.5) (hA : C / (Real.pi * a2 * (6 * t) ^ 2) = m.amplitude) :
    21330 < t ∧ t < 21480 := by
  rw [m.amplitude_value] at hA
  exact RipplesEpoch.epoch_window t C a2 ht ha hC1 hC2 hA

/- PLANTED-FALSE P60 (one number changed: the window's lower edge 21330 to 21430)
theorem epoch_window_read_false (m : EndToEnd.Measured) (t C a2 : ℝ) (ht : 0 < t) (ha : a2 = 16 * Real.log 2 / 9)
    (hC1 : 133.5 < C) (hC2 : C < 134.5) (hA : C / (Real.pi * a2 * (6 * t) ^ 2) = m.amplitude) :
    21430 < t :=
  (epoch_window_read m t C a2 ht ha hC1 hC2 hA).1
-/

/-- **`2.2404`, `174.10`, `1.22089e19` on `Measured`'s fields:** `NuMember.m1` is `rhoQ`, and
    `GaugeCarryPaid.meeting_scale` holds of `vu`, `rhoQ`, `planck`.
    PAYS: P61 (LEAN_DUPLICATES section 4; legs `l807.last_write`, `l795.hypothesis_count`; tasks F10a, F10b).
    EXPECTED: proved as stated. `1.110` (the cell, in Planck lengths) stays a literal: it is `cellA`'s rounding, proved
    in `EndToEnd.cellA_bounds`.
    MUST NOT ASSUME: the measured numbers; nor that `m1` IS `rhoQ` physically (the equality here is of two copies of one
    number; the link is `Owed.m1_link`).
    ONE OR SET: one scale. READER: does not enter. -/
theorem meeting_scale_read (m : EndToEnd.Measured) :
    NuMember.m1 = m.rhoQ ∧
    (1.3528e16 : ℝ) < m.vu ^ 2 / (m.rhoQ * 1e-12) ∧ m.vu ^ 2 / (m.rhoQ * 1e-12) < 1.3530e16 ∧
    (1.3530e16 : ℝ) < m.planck / 1.110 := by
  refine ⟨m.rhoQ_value.symm, ?_, ?_, ?_⟩
  · rw [m.vu_value, m.rhoQ_value]; norm_num
  · rw [m.vu_value, m.rhoQ_value]; norm_num
  · rw [m.planck_value]; norm_num

/- PLANTED-FALSE P61 (one number changed: 1.3528e16 to 1.3529e16, above the scale)
theorem meeting_scale_read_false (m : EndToEnd.Measured) :
    (1.3530e16 : ℝ) < m.vu ^ 2 / (m.rhoQ * 1e-12) := by
  rw [m.vu_value, m.rhoQ_value]; norm_num
-/

/-- **`796.62` and `7.83e15` on `EngineRead.partnerScale`, `wallScale`,** in `PartnerBreak.wall_twist`.
    PAYS: P62 (LEAN_DUPLICATES section 4; END_TO_END_AUDIT_M4 R11, R12; leg `l795.hypothesis_count`; task F10a).
    `ProtonWall` holds the number in a comment only; `EndToEnd.proton_suppression` is already on the fields.
    EXPECTED: proved as stated. MUST NOT ASSUME: the runs' numbers. ONE OR SET: one ratio of two scales.
    READER: does not enter. -/
theorem wall_twist_read (e : EndToEnd.EngineRead) :
    (1.017e-13 : ℝ) < e.partnerScale / e.wallScale ∧ e.partnerScale / e.wallScale < 1.018e-13 := by
  rw [e.partnerScale_value, e.wallScale_value]
  exact PartnerBreak.wall_twist

/- PLANTED-FALSE P62 (one number changed: 1.018e-13 to 1.017e-13)
theorem wall_twist_read_false (e : EndToEnd.EngineRead) : e.partnerScale / e.wallScale < 1.017e-13 := by
  rw [e.partnerScale_value, e.wallScale_value]; norm_num
-/

/-- Two run numbers that had no field: HALF-1's DR-bar `1/alpha_U = 25.2511` and TRIPLET-1's median lifetime `6.6e26` yr
    (`TRIPLET1_RESULTS.md` line 7, `p -> K+ nu-bar` at `M_HC = 6.17e15` GeV). Run, not measured and not derived. -/
structure EngineRead2 where
  /-- HALF-1 (`PARTNER_SCALE_NOTE.md`): the DR-bar `1/alpha_U` at the meeting scale. -/
  alphaUDRbar : ℝ
  alphaUDRbar_value : alphaUDRbar = 25.2511
  /-- TRIPLET-1 (`TRIPLET1_RESULTS.md` line 7): the four-dimensional dimension-five lifetime, years. -/
  tripletLifetime : ℝ
  tripletLifetime_value : tripletLifetime = 6.6e26

/-- **`25.2511` and `6.6e26` on fields.** `GaugeCarryPaid.three_sixteens_off` (and through it `counts_at_meeting`'s last
    conjunct) and `EndToEnd.proton_suppression` restated on `EngineRead2`.
    PAYS: P64 (END_TO_END_AUDIT_M4 "run numbers that enter as literals", row 43; legs `l795.hypothesis_count`,
    `l85.hypotheses_counted`; tasks F10a, F10b).
    EXPECTED: proved as stated; the fields are in a new structure beside `EngineRead` (read-only), so the ledger's count
    of reads rises by two.
    MUST NOT ASSUME: the runs' numbers. ONE OR SET: one coupling; one lifetime. READER: does not enter. -/
theorem run_numbers_on_fields (x : EngineRead2) (e : EndToEnd.EngineRead) :
    (∀ L : ℝ, 6.70 < L →
      8 * Real.pi - 18 / (2 * Real.pi) * L < 6.2 ∧ |x.alphaUDRbar - 8 * Real.pi| < 0.12) ∧
    ((1.017e-13 < e.partnerScale / e.wallScale ∧ e.partnerScale / e.wallScale < 1.018e-13) ∧
      (1.034e-26 < (e.partnerScale / e.wallScale) ^ 2 ∧ (e.partnerScale / e.wallScale) ^ 2 < 1.037e-26) ∧
      6e52 < x.tripletLifetime / (e.partnerScale / e.wallScale) ^ 2) := by
  rw [x.alphaUDRbar_value, x.tripletLifetime_value]
  exact ⟨fun L hL => GaugeCarryPaid.three_sixteens_off L hL, EndToEnd.proton_suppression e⟩

/- PLANTED-FALSE P64 (one number changed: 0.12 to 0.012)
theorem run_numbers_false (x : EngineRead2) : |x.alphaUDRbar - 8 * Real.pi| < 0.012 := by
  rw [x.alphaUDRbar_value]
  exact (GaugeCarryPaid.three_sixteens_off 6.71 (by norm_num)).2
-/

/-! ## P66. The weak read's form, derived -/

/-- `NuOrbits.Row` as `NuWeakRead.NuRow` (the same five rows, restated there). -/
def toNuRow : NuOrbits.Row → NuWeakRead.NuRow
  | .fastWith => .fastWith
  | .thirdWith => .thirdWith
  | .rest => .rest
  | .thirdAgainst => .thirdAgainst
  | .fastAgainst => .fastAgainst

/-- The walk's weak read on the rule's rows: `NuWeakRead.weakRead` at the row's momenta. -/
def walkWeakRead (r : NuOrbits.Row) : Bool := NuWeakRead.weakRead (NuWeakRead.kRow (toNuRow r))

/-- **`Owed.weak_light`'s form is derived:** the walk's weak read on the rows meets the field's property word for word
    (`NuWeakRead.weakRead_table`), and does not read the heavy row.
    PAYS: P66 (END_TO_END_AUDIT_M4 row 47; legs `l72.third_pattern_with_read`, `l83.finite_density_owed` neutrino rows;
    tasks F10b, B4a, C19).
    EXPECTED: proved as stated: the FORM of the weak read is discharged by citation; `Owed` (read-only) still carries the
    field, and what stays owed is the read's direction (the sign, read on the kernel: `NuThirdRead.Rows`) and C19, C20.
    MUST NOT ASSUME: the table of which rows are read; it is `weakRead_table`'s, from the rows' beat parity and motion.
    ONE OR SET: the set of five rows (which of them the weak read takes, jointly).
    READER: the weak read off the corners, with the read's direction as `NuWeakRead.withRead` takes it; the direction
    itself is the part still owed. -/
theorem weak_light_derived :
    (∀ r, r ≠ NuOrbits.Row.fastWith →
      (walkWeakRead r = true ↔
        r = NuOrbits.Row.fastAgainst ∨ r = NuOrbits.Row.rest ∨ r = NuOrbits.Row.thirdWith)) ∧
    walkWeakRead NuOrbits.Row.fastWith = false := by
  obtain ⟨tab, heavy⟩ := NuWeakRead.weakRead_table
  refine ⟨?_, heavy⟩
  intro r hr
  cases r with
  | fastWith => exact absurd rfl hr
  | thirdWith =>
    have h := tab NuWeakRead.NuRow.thirdWith (by decide)
    exact ⟨fun _ => Or.inr (Or.inr rfl), fun _ => h.mpr (Or.inr (Or.inr rfl))⟩
  | rest =>
    have h := tab NuWeakRead.NuRow.rest (by decide)
    exact ⟨fun _ => Or.inr (Or.inl rfl), fun _ => h.mpr (Or.inr (Or.inl rfl))⟩
  | thirdAgainst =>
    have h := tab NuWeakRead.NuRow.thirdAgainst (by decide)
    constructor
    · intro hw
      have h' := h.mp hw
      rcases h' with h1 | h1 | h1 <;> cases h1
    · intro hg
      rcases hg with h1 | h1 | h1 <;> cases h1
  | fastAgainst =>
    have h := tab NuWeakRead.NuRow.fastAgainst (by decide)
    exact ⟨fun _ => Or.inl rfl, fun _ => h.mpr (Or.inl rfl)⟩

/- PLANTED-FALSE P66 (direction changed: the heavy row claimed read)
theorem weak_heavy_false : walkWeakRead NuOrbits.Row.fastWith = true := weak_light_derived.2
-/

end

end CIRISHolon.Paid0
