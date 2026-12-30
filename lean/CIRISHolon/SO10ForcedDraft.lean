/-
CIRISHolon.SO10ForcedDraft: task A12, the SO(10) question. DRAFT, not imported by the root,
written 2026-12-19 by the CIRISHolon forward study (Claude Opus 5.5 on the forward-study step);
unreviewed. Statements are the intended ones; every one below is proved here (no `sorry`), and
what is not stated is listed as OWED at the end.

THE QUESTION. How much of one generation's Spin(10) sixteen does the walk FORCE, and how much is
chosen or inherited? The record (SIXTEEN-FORCED-1; `Forced.lean`) says "nothing in the sixteen is
read off the charges". The five-bit code is Baez and Huerta's, the spinor construction Wilczek
and Zee's, SO(10) Georgi's and Fritzsch and Minkowski's (STEELMAN.md:374-394); paper II says
"the uniqueness statement concerns this encoding" (papers/II.md:41-42).

1. THE INPUT, each with its standing.
   * the sixteen states, 8 corners times 2 beat sectors: DEFINITION (`Forced.State`);
     the product of two records' objects (GENERATIONS1 nodes, FRAME-SIXTEEN-1 sectors).
   * the corner bits: DEFINITION of a corner (`Forced.corner`).
   * the corner parity is the quasi-energy: PROVED from the frame's definition
     (`input_parity_is_quasi_energy`, from `Forced.odd_iff_phase`).
   * the beat bit: DEFINITION (`State`'s fourth bit); its being the first weak bit is an
     IDENTIFICATION (`Forced.wordOf`).
   * the read-moment charge `b + |n|/3 - 1`: written on corner bits; measured by read moment on
     another instrument (FRAME-SIXTEEN-1 S1) and carried to corner bits by assumption
     (study/forward/STEELMAN_EVALUATION.md, row 381/390): an IDENTIFICATION here (`readQ6`).
   * the chirality label on the symmetric step: a RUN only (sixteen_forced1/run.txt); not in Lean.

2. THE COUNT OVER ALTERNATIVES (colour = corner bits and first weak bit = beat held fixed;
   the second weak bit any function of the state; 65,536 functions, walked by `cnt`).
   * one generation's `(4 T3, 12 Y)`: 1 (`count_gen`, the record's `reading_forced`);
   * the four abelian anomaly sums zero: 1,602 (`count_af`);
   * anomaly-free AND chiral: 2, the forced reading and its complement (`count_af_chiral`,
     `af_chiral_iff`), whose tables are the generation and its conjugate (`compare_target`).
   * inside the class of rules reading only (beat, corner parity): 16 rules, 16 distinct tables
     (`be_counts`, `be_tables_distinct`); 6 anomaly-free, 2 anomaly-free and chiral, 1 generation.
   * inside the class reading (beat, |n|): 256 rules, 256 distinct tables (`bn_counts`,
     `bn_tables_distinct`); 18 anomaly-free, 2 anomaly-free and chiral, 1 generation.
   * the 65,536 readings do NOT give 65,536 tables (`tables_not_injective`): the table depends on
     the state only through (beat, |n|) and the count of ones in each such class; by enumeration
     outside Lean, 4,096 distinct tables, 256 of them with one reading (OWED in Lean).
     CHANCE_LEDGER.md:79 says "each assignment gives a different table": that is false.

3. CODE OR GROUP (discrete part only). The Weyl group of D5 (permutations of the five bits with
   an even number of flips, 1,920 elements) maps the sixteen to itself (`weyl_preserves_allowed`).
   Of the 1,920, exactly 6 keep every allowed word's walk labels (beat bit and |n|), and the
   same 6 keep every word's `(4 T3, 12 Y)` and every word's charge: the colour permutations
   (`walk_compatible_six`, `charge_preserving_six`, `ty_preserving_six`). The walk's labels carry
   the Weyl group of the colour SU(3) and nothing more of SO(10)'s. The continuous generators
   (does any element of so(10), su(5), Pati-Salam or the SM algebra commute with the walk's step)
   need the step on the 16 states in Lean: OWED.

4. INDEPENDENCE FROM THE TARGET. `af_chiral_iff` characterises the forced reading (up to the
   complement) by anomaly freedom and chirality alone, with no target table. Only then
   `compare_target` compares with `smGen`. A planted target (`plant`, the positron's
   hypercharge negated) has no reading at all (`plant_no_reading`), and is not the table of
   either anomaly-free chiral reading (`plant_fails`).

THE RELATIONAL MISFITS. One state holds its `(4 T3, 12 Y)` pair and its charge; anomaly freedom
and chirality are properties of the SET: no lone word but the singlet has zero hypercharge
(`lone_word_hypercharge`), while the sixteen's sums vanish together (`charge_sums_vanish`).
The reader: the charge is read at the read place (`charge_is_read_place`, hypothesis
`Phi k ≠ 0`); this file does not add a reader.

WHAT THE ANOMALY SUMS ARE HERE. The four abelian sums of the instrument
(`sixteen_forced.rs`, `anomalies_zero`): sum Y, sum Y^3, sum Y over words with T3 ≠ 0, sum Y
over words with |n| not 0 or 3. They are sums over a code, not traces over a representation;
for an assignment that is not a generation the "doublet" words need not pair.

COMPUTED OUTSIDE LEAN (exact enumerations in the forward study's scratch, unreviewed; Lean
statements OWED): the 65,536 readings give 4,096 distinct tables, 256 with one reading; over the
96 identifications times 65,536, each identification has exactly one generation reading, and
anomaly-free with chiral is 192 = the 96 generation readings and the 96 conjugate ones, 6 of
which meet the walk's charge; with all five bits any affine Boolean function of the four state
bits (2^25 assignments), 322,560 give the generation table, 6 of them with the walk's charge,
and anomaly-free, chiral and one word per state is exactly generation or conjugate (645,120);
over all C(32,16) = 601,080,390 sixteen-word subsets, 2 carry the generation table and
1,592,636 are anomaly-free and chiral.

OWED. (a) The counts just listed, in Lean. (b) The continuous question: the walk's step on the
16 states in Lean and which generators of so(10), su(5), su(4)+su(2)+su(2), su(3)+su(2)+u(1)
commute with it. (c) The chirality label on the symmetric step (run only). (d) That
`b + |n|/3 - 1` is the walk's charge on corner bits (B17a's current). (e) A literature check,
not done here: that the parity-fixed five-bit code is the standard weight code of the Spin(10)
spinor 16, and anomaly cancellation in the 16.
-/
import CIRISHolon.Forced

namespace CIRISHolon.SO10ForcedDraft

open CIRISHolon.StraightLine CIRISHolon.Forced

/-! ## 1. The input -/

/-- **Sixteen states**: the eight corners times the two beat sectors. A definition. -/
theorem input_states : Fintype.card State = 16 := by decide

/-- **The corner parity is the quasi-energy** (proved from the frame's definition). -/
theorem input_parity_is_quasi_energy (s : State) :
    odd s = true ↔ frameCos (corner (stateCorner s) 0) (corner (stateCorner s) 1)
      (corner (stateCorner s) 2) = -1 :=
  odd_iff_phase s

/-- Six times the read-moment charge `b + |n|/3 - 1`, written on corner bits. An
    identification: measured by read moment on FRAME-SIXTEEN-1 and carried to corner bits. -/
def readQ6 (s : State) : ℤ :=
  6 * (s.2.2.2.toNat : ℤ) + 2 * ((s.1.toNat + s.2.1.toNat + s.2.2.1.toNat : ℕ) : ℤ) - 6

/-- The sixteen states in `Forced.stateAt`'s order. -/
def sts : List State := (List.range 16).map stateAt

/-! ## 2. The count over alternatives -/

/-- What a set of words carries, summed word by word: the census of its `(4 T3, 12 Y)`, the
    census of the negated pairs, and the four abelian anomaly sums. -/
structure Acc where
  cen : ℕ
  neg : ℕ
  y1 : ℤ
  y3 : ℤ
  yd : ℤ
  yc : ℤ
deriving DecidableEq

def Acc.add (a b : Acc) : Acc :=
  ⟨a.cen + b.cen, a.neg + b.neg, a.y1 + b.y1, a.y3 + b.y3, a.yd + b.yd, a.yc + b.yc⟩

def Acc.zero : Acc := ⟨0, 0, 0, 0, 0, 0⟩

theorem Acc.add_assoc (a b c : Acc) : (a.add b).add c = a.add (b.add c) := by
  cases a; cases b; cases c; simp only [Acc.add, Acc.mk.injEq]; omega

theorem Acc.add_zero (a : Acc) : a.add Acc.zero = a := by
  cases a; simp [Acc.add, Acc.zero]

theorem Acc.zero_add (a : Acc) : Acc.zero.add a = a := by
  cases a; simp [Acc.add, Acc.zero]

/-- The code of a pair `(4 T3, 12 Y)`, as `Forced.bin` gives it. -/
def qcode (t y : ℤ) : ℕ := 25 * ((t + 2) / 2).toNat + (y + 12).toNat

/-- One word's contribution. -/
def contrib (w : Word) : Acc :=
  ⟨17 ^ qcode (isospin4 w) (hyper12 w), 17 ^ qcode (-isospin4 w) (-hyper12 w), hyper12 w,
    hyper12 w ^ 3, if isospin4 w ≠ 0 then hyper12 w else 0,
    if stepCount w = 0 ∨ stepCount w = 3 then 0 else hyper12 w⟩

/-- The sum over states, each given its second weak bit from the list. -/
def accOf : List State → List Bool → Acc
  | s :: ss, b :: bs => (contrib (wordOf s b)).add (accOf ss bs)
  | _, _ => Acc.zero

def isGen (a : Acc) : Bool := a.cen == Forced.target
def isAF (a : Acc) : Bool := a.y1 == 0 && a.y3 == 0 && a.yd == 0 && a.yc == 0
def isChiral (a : Acc) : Bool := a.cen != a.neg
def isAFC (a : Acc) : Bool := isAF a && isChiral a

/-- Every assignment of `n` bits, true first. -/
def assigns : ℕ → List (List Bool)
  | 0 => [[]]
  | n + 1 => (assigns n).map (List.cons true) ++ (assigns n).map (List.cons false)

theorem mem_assigns : ∀ (n : ℕ) (bs : List Bool), bs ∈ assigns n ↔ bs.length = n
  | 0, bs => by cases bs <;> simp [assigns]
  | n + 1, bs => by
    cases bs with
    | nil => simp [assigns]
    | cons b bs => cases b <;> simp [assigns, mem_assigns n]

theorem assigns_nodup : ∀ n : ℕ, (assigns n).Nodup
  | 0 => by simp [assigns]
  | n + 1 => by
    simp only [assigns]
    rw [List.nodup_append]
    refine ⟨(assigns_nodup n).map (fun _ _ h => by simpa using h),
      (assigns_nodup n).map (fun _ _ h => by simpa using h), ?_⟩
    intro x hx y hy hxy
    subst hxy
    simp only [List.mem_map] at hx hy
    obtain ⟨a, -, rfl⟩ := hx
    obtain ⟨b, -, hb⟩ := hy
    simp at hb

theorem length_assigns : ∀ n : ℕ, (assigns n).length = 2 ^ n
  | 0 => rfl
  | n + 1 => by simp [assigns, length_assigns n, pow_succ]; omega

/-- Count the assignments, state by state, whose sum meets `P`. -/
def cnt (P : Acc → Bool) : List State → Acc → ℕ
  | [], acc => if P acc then 1 else 0
  | s :: ss, acc =>
      cnt P ss (acc.add (contrib (wordOf s true))) + cnt P ss (acc.add (contrib (wordOf s false)))

theorem cnt_spec (P : Acc → Bool) : ∀ (ss : List State) (acc : Acc),
    cnt P ss acc = ((assigns ss.length).filter fun bs => P (acc.add (accOf ss bs))).length
  | [], acc => by
    simp only [cnt, List.length_nil, assigns, accOf, Acc.add_zero]
    cases h : P acc <;> simp [h]
  | s :: ss, acc => by
    simp only [cnt, List.length_cons, assigns, List.filter_append, List.length_append,
      List.filter_map, List.length_map]
    rw [cnt_spec P ss, cnt_spec P ss]
    congr 2 <;> apply List.filter_congr <;> intro bs _ <;>
      simp [Function.comp, accOf, Acc.add_assoc]

/-- The number of the `2 ^ 16` assignments meeting `P`. -/
theorem count_eq (P : Acc → Bool) :
    ((assigns 16).filter fun bs => P (accOf sts bs)).length = cnt P sts Acc.zero := by
  rw [cnt_spec]; simp [Acc.zero_add, sts]

theorem assigns_card : (assigns 16).length = 65536 := by rw [length_assigns]; rfl

set_option maxRecDepth 1000000 in
/-- **One generation: 1 of 65,536** (the record's count, walked again here). -/
theorem count_gen : cnt isGen sts Acc.zero = 1 := by decide +kernel

set_option maxRecDepth 1000000 in
/-- **Anomaly-free: 1,602 of 65,536.** -/
theorem count_af : cnt isAF sts Acc.zero = 1602 := by decide +kernel

set_option maxRecDepth 1000000 in
/-- **Anomaly-free and chiral: 2 of 65,536.** -/
theorem count_af_chiral : cnt isAFC sts Acc.zero = 2 := by decide +kernel

/-- The forced assignment and its complement. -/
def fA : List Bool := sts.map forcedBit
def cA : List Bool := sts.map fun s => !forcedBit s

theorem fA_eq : fA = forcedL table := by decide

/-- Walk every assignment: true when every one meeting `P` is the forced one or its
    complement. -/
def search2 (P : Acc → Bool) : List State → Acc → Bool → Bool → Bool
  | [], acc, sf, sc => !P acc || sf || sc
  | s :: ss, acc, sf, sc =>
      search2 P ss (acc.add (contrib (wordOf s true))) (sf && forcedBit s) (sc && !forcedBit s) &&
      search2 P ss (acc.add (contrib (wordOf s false))) (sf && !forcedBit s) (sc && forcedBit s)

theorem search2_spec (P : Acc → Bool) : ∀ (ss : List State) (acc : Acc) (sf sc : Bool),
    search2 P ss acc sf sc = true → ∀ bs : List Bool, bs.length = ss.length →
      P (acc.add (accOf ss bs)) = true →
      (sf = true ∧ bs = ss.map forcedBit) ∨ (sc = true ∧ bs = ss.map fun s => !forcedBit s)
  | [], acc, sf, sc, h, bs, hl, hp => by
    have hb : bs = [] := List.length_eq_zero_iff.mp (by simpa using hl)
    subst hb
    simp only [accOf, Acc.add_zero] at hp
    simp only [search2, hp, Bool.not_true, Bool.false_or, Bool.or_eq_true] at h
    simpa using h
  | s :: ss, acc, sf, sc, h, bs, hl, hp => by
    match bs, hl, hp with
    | [], hl, _ => simp at hl
    | b :: bs', hl, hp =>
      simp only [search2, Bool.and_eq_true] at h
      have hl' : bs'.length = ss.length := by simpa using hl
      cases b with
      | true =>
        have hp' : P ((acc.add (contrib (wordOf s true))).add (accOf ss bs')) = true := by
          simpa [accOf, Acc.add_assoc] using hp
        rcases search2_spec P ss _ _ _ h.1 bs' hl' hp' with ⟨hs, hb⟩ | ⟨hs, hb⟩
        · simp only [Bool.and_eq_true] at hs
          exact Or.inl ⟨hs.1, by rw [hb]; simp [hs.2]⟩
        · simp only [Bool.and_eq_true, Bool.not_eq_true'] at hs
          exact Or.inr ⟨hs.1, by rw [hb]; simp [hs.2]⟩
      | false =>
        have hp' : P ((acc.add (contrib (wordOf s false))).add (accOf ss bs')) = true := by
          simpa [accOf, Acc.add_assoc] using hp
        rcases search2_spec P ss _ _ _ h.2 bs' hl' hp' with ⟨hs, hb⟩ | ⟨hs, hb⟩
        · simp only [Bool.and_eq_true, Bool.not_eq_true'] at hs
          exact Or.inl ⟨hs.1, by rw [hb]; simp [hs.2]⟩
        · simp only [Bool.and_eq_true] at hs
          exact Or.inr ⟨hs.1, by rw [hb]; simp [hs.2]⟩

set_option maxRecDepth 1000000 in
theorem search2_all : search2 isAFC sts Acc.zero true true = true := by decide +kernel

/-- **Anomaly freedom and chirality alone fix the reading, up to the complement.** No target
    table enters: of the 65,536 second weak bits, a set is anomaly-free and chiral exactly when it
    is the forced reading or its complement. -/
theorem af_chiral_iff (bs : List Bool) (hl : bs.length = 16) :
    isAFC (accOf sts bs) = true ↔ bs = fA ∨ bs = cA := by
  constructor
  · intro h
    have := search2_spec isAFC sts Acc.zero true true search2_all bs (by rw [hl]; rfl)
      (by rw [Acc.zero_add]; exact h)
    rcases this with ⟨-, hb⟩ | ⟨-, hb⟩
    · exact Or.inl hb
    · exact Or.inr hb
  · rintro (rfl | rfl) <;> decide

/-- The census of `accOf` is `Forced.censusL`. -/
theorem accOf_cen (is : List ℕ) (bs : List Bool) :
    (accOf (is.map stateAt) bs).cen =
      censusL (is.map fun i => (bin (stateAt i) true, bin (stateAt i) false, forcedBit (stateAt i))) bs := by
  induction is generalizing bs with
  | nil => cases bs <;> rfl
  | cons i is ih =>
    cases bs with
    | nil => rfl
    | cons b bs =>
      simp only [List.map_cons, accOf, censusL, Acc.add, ih]
      cases b <;> rfl

theorem accOf_cen_qn (bs : List Bool) :
    (accOf sts bs).cen = ((qnList bs).map qnCode).sum := by
  rw [← censusL_eq, table_eq]; exact accOf_cen _ bs

/-- The negation of a multiset of pairs. -/
def negM (m : Multiset (ℤ × ℤ)) : Multiset (ℤ × ℤ) := m.map fun p => (-p.1, -p.2)

set_option maxRecDepth 100000 in
/-- **Only then, the comparison.** The forced reading's table is `smGen`, the complement's is
    its conjugate, and they differ: the target picks one of the two, an orientation. -/
theorem compare_target :
    (qnList fA : Multiset (ℤ × ℤ)) = smGen ∧ (qnList cA : Multiset (ℤ × ℤ)) = negM smGen ∧
    smGen ≠ negM smGen := by
  refine ⟨by rw [fA_eq]; exact forced_is_generation, by decide, by decide⟩

/-- **A planted target**: `smGen` with the positron's hypercharge negated. -/
def plant : Multiset (ℤ × ℤ) :=
  ↑([(2, 2), (2, 2), (2, 2), (-2, 2), (-2, 2), (-2, 2),
    (0, -8), (0, -8), (0, -8), (0, 4), (0, 4), (0, 4),
    (2, -6), (-2, -6), (0, -12), (0, 0)] : List (ℤ × ℤ))

def plantCensus : ℕ := ((plant.map qnCode).sum)

theorem plantCensus_eq : plantCensus = ((([(2, 2), (2, 2), (2, 2), (-2, 2), (-2, 2), (-2, 2),
    (0, -8), (0, -8), (0, -8), (0, 4), (0, 4), (0, 4),
    (2, -6), (-2, -6), (0, -12), (0, 0)] : List (ℤ × ℤ)).map qnCode).sum) := rfl

set_option maxRecDepth 1000000 in
theorem count_plant : cnt (fun a => a.cen == plantCensus) sts Acc.zero = 0 := by
  rw [plantCensus_eq]; decide +kernel

/-- **The planted target has no reading**: the record's procedure, run against a different
    table, fails. -/
theorem plant_no_reading (bs : List Bool) (hl : bs.length = 16) :
    (qnList bs : Multiset (ℤ × ℤ)) ≠ plant := by
  intro h
  have hc : (accOf sts bs).cen = plantCensus := by
    rw [accOf_cen_qn, plantCensus]
    have := congrArg (fun m : Multiset (ℤ × ℤ) => (m.map qnCode).sum) h
    simpa using this
  have h0 := count_plant
  rw [← count_eq] at h0
  have hmem : bs ∈ (assigns 16).filter fun bs => (accOf sts bs).cen == plantCensus := by
    rw [List.mem_filter, mem_assigns]; exact ⟨hl, by simp [hc]⟩
  rw [List.length_eq_zero_iff] at h0
  rw [h0] at hmem
  simp at hmem

set_option maxRecDepth 100000 in
/-- The planted target is the table of neither anomaly-free chiral reading. -/
theorem plant_fails (bs : List Bool) (hl : bs.length = 16) (h : isAFC (accOf sts bs) = true) :
    (qnList bs : Multiset (ℤ × ℤ)) ≠ plant := by
  rcases (af_chiral_iff bs hl).mp h with rfl | rfl <;> decide

/-! ### The rule classes -/

/-- A rule reading the beat bit and the corner parity, indexed `0 ≤ r < 16`. -/
def beRule (r : ℕ) (s : State) : Bool := r.testBit (2 * s.2.2.2.toNat + (odd s).toNat)

/-- A rule reading the beat bit and the number of `π`s, indexed `0 ≤ r < 256`. -/
def bnRule (r : ℕ) (s : State) : Bool :=
  r.testBit (4 * s.2.2.2.toNat + (s.1.toNat + s.2.1.toNat + s.2.2.1.toNat))

set_option maxRecDepth 1000000 in
/-- **The rules of (beat, parity)**: 16 rules; 1 generation, 6 anomaly-free, 2 anomaly-free and
    chiral. -/
theorem be_counts :
    ((List.range 16).filter fun r => isGen (accOf sts (sts.map (beRule r)))).length = 1 ∧
    ((List.range 16).filter fun r => isAF (accOf sts (sts.map (beRule r)))).length = 6 ∧
    ((List.range 16).filter fun r => isAFC (accOf sts (sts.map (beRule r)))).length = 2 := by
  decide +kernel

set_option maxRecDepth 1000000 in
theorem be_tables_distinct :
    ((List.range 16).map fun r => (accOf sts (sts.map (beRule r))).cen).Nodup := by decide +kernel

set_option maxRecDepth 1000000 in
/-- **The rules of (beat, |n|)**: 256 rules; 1 generation, 18 anomaly-free, 2 anomaly-free and
    chiral. -/
theorem bn_counts :
    ((List.range 256).filter fun r => isGen (accOf sts (sts.map (bnRule r)))).length = 1 ∧
    ((List.range 256).filter fun r => isAF (accOf sts (sts.map (bnRule r)))).length = 18 ∧
    ((List.range 256).filter fun r => isAFC (accOf sts (sts.map (bnRule r)))).length = 2 := by
  decide +kernel

set_option maxRecDepth 1000000 in
theorem bn_tables_distinct :
    ((List.range 256).map fun r => (accOf sts (sts.map (bnRule r))).cen).Nodup := by decide +kernel

set_option maxRecDepth 100000 in
/-- **Two readings, one table** (against CHANCE_LEDGER.md:79): the forced reading with the
    second state's bit flipped and with the third state's bit flipped differ, and carry the same
    `(4 T3, 12 Y)`. -/
theorem tables_not_injective :
    let b1 := fA.set 1 true
    let b2 := fA.set 2 true
    b1 ≠ b2 ∧ (qnList b1 : Multiset (ℤ × ℤ)) = qnList b2 := by
  decide

/-! ## 3. Code or group: the Weyl group of D5 on the sixteen -/

def toF (w : Word) : Fin 5 → Bool := ![w.1, w.2.1, w.2.2.1, w.2.2.2.1, w.2.2.2.2]
def ofF (f : Fin 5 → Bool) : Word := (f 0, f 1, f 2, f 3, f 4)

/-- A signed permutation of the five bits. -/
def act (p : Equiv.Perm (Fin 5)) (fl : Fin 5 → Bool) (w : Word) : Word :=
  ofF fun i => xor (toF w (p i)) (fl i)

/-- An even number of flips. -/
def evenFlip (fl : Fin 5 → Bool) : Bool :=
  ((fl 0).toNat + (fl 1).toNat + (fl 2).toNat + (fl 3).toNat + (fl 4).toNat) % 2 == 0

abbrev G5 := Equiv.Perm (Fin 5) × (Fin 5 → Bool)

set_option maxRecDepth 1000000 in
set_option maxHeartbeats 0 in
/-- **W(D5) has 1,920 elements and keeps the sixteen.** -/
theorem weyl_count_and_keeps :
    (Finset.univ.filter fun g : G5 => evenFlip g.2).card = 1920 ∧
    ∀ g : G5, evenFlip g.2 = true → ∀ w : Word, Allowed w → Allowed (act g.1 g.2 w) := by
  decide +kernel

set_option maxRecDepth 1000000 in
set_option maxHeartbeats 0 in
/-- **The walk's labels keep 6 of 1,920**: the elements of W(D5) that keep every allowed word's
    beat bit and number of `π`s are the six colour permutations. -/
theorem walk_compatible_six :
    (Finset.univ.filter fun g : G5 => evenFlip g.2 ∧ ∀ w : Word, Allowed w →
      (act g.1 g.2 w).2.2.2.1 = w.2.2.2.1 ∧ stepCount (act g.1 g.2 w) = stepCount w).card = 6 := by
  decide +kernel

set_option maxRecDepth 1000000 in
set_option maxHeartbeats 0 in
/-- The same six keep every word's charge. -/
theorem charge_preserving_six :
    (Finset.univ.filter fun g : G5 => evenFlip g.2 ∧ ∀ w : Word, Allowed w →
      charge6 (act g.1 g.2 w) = charge6 w).card = 6 := by
  decide +kernel

set_option maxRecDepth 1000000 in
set_option maxHeartbeats 0 in
/-- The same six keep every word's `(4 T3, 12 Y)`. -/
theorem ty_preserving_six :
    (Finset.univ.filter fun g : G5 => evenFlip g.2 ∧ ∀ w : Word, Allowed w →
      isospin4 (act g.1 g.2 w) = isospin4 w ∧ hyper12 (act g.1 g.2 w) = hyper12 w).card = 6 := by
  decide +kernel

/-! ## The relational misfits: what one word holds, what only the set holds -/

set_option maxRecDepth 100000 in
/-- **One word alone is anomalous**: of the sixteen, only the singlet has zero hypercharge. The
    sums vanish for the set (`StraightLine.charge_sums_vanish`), not word by word. -/
theorem lone_word_hypercharge :
    (Finset.univ.filter fun w : Word => Allowed w ∧ hyper12 w = 0).card = 1 := by
  decide

-- AXIOMS-BEGIN
#print axioms count_af_chiral
#print axioms af_chiral_iff
#print axioms compare_target
#print axioms plant_no_reading
#print axioms plant_fails
#print axioms bn_counts
#print axioms tables_not_injective
#print axioms walk_compatible_six
#print axioms weyl_count_and_keeps
#print axioms lone_word_hypercharge
-- AXIOMS-END

end CIRISHolon.SO10ForcedDraft
