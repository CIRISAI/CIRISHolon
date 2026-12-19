/-
CIRISHolon.SO10ForcedOwed: task A12, the SO(10) question. STAKE DRAFT, not imported by the root,
written 2026-12-19 by the CIRISHolon forward study at step 3 (Stake); unreviewed.

This file holds the statements `conformance/unify/SO10_FORCED_STAKE.md` stakes beyond what
`SO10ForcedDraft.lean` (commit 1084b15e) already proves. A statement proved here is proved by
`decide` or a one-line term; every `sorry` is a theorem the stake owes, to be reported after the
freeze as PROVED AS STATED, PROVED WITH AN ADDED HYPOTHESIS (named), REFUTED (with the
counterexample proved), or NOT DECIDED. A `sorry` is allowed in this file and in no file the root
imports.

What no statement here assumes: no statement takes `smGen`, `Forced.target`, a target TABLE, or
a symmetry of the sixteen as a hypothesis. The target's charge formulas and multiplet assignment
DO enter, as inherited definitions, not as hypotheses: `hyper12` and `isospin4` (Baez and Huerta's
code, written from the Standard Model's `Y` and `T3`) and the doublet and triplet predicates of
`SO10ForcedDraft.contrib` (`isospin4 w ≠ 0`; `stepCount w` in `{1, 2}`). Section 2c shows how much
of them the selection needs, and section 2d plants a different `U(1)` in place of `hyper12`. The labels of section 3 are written from the walk's own labels (corner bits, corner
parity, beat bit, number of `π`s) and nothing else; the Standard Model's root set `smRoot` enters
only in the comparisons `sm_in_*`, after the commutants are counted.

The weight basis. A word's five bits are the signs of the five weights of the Spin(10) spinor
(Baez and Huerta's code; `StraightLine.Word`). The 40 roots of D5 are `s_i e_i + s_j e_j`,
`i < j`; a root's operator moves the weight `w` to `w + α` when that is a weight, which flips bits
`i` and `j`. The Clifford signs of the construction are NOT modelled. They do not enter the
question asked: an operator commutes with every operator diagonal in a label `L` exactly when
each of its nonzero matrix entries joins two words of equal `L`, and a root operator's nonzero
entries are exactly its moves, whatever their signs.
-/
import CIRISHolon.SO10ForcedDraft

namespace CIRISHolon.SO10ForcedOwed

open CIRISHolon.StraightLine CIRISHolon.Forced CIRISHolon.SO10ForcedDraft

/-! ## 1. The input: what `forced` means in the spine -/

/-- The forced bit is the five-bit parity rule solved for the fifth bit (the probe's (a)). -/
theorem forcedBit_is_parity_rule : ∀ s : State, forcedBit s = decide (Allowed (wordOf s true)) := by
  decide

/-- `charge6` does not read the fifth bit, so `forced_charge` holds for either fifth bit. -/
theorem charge_ignores_w2 : ∀ (s : State) (b : Bool), charge6 (wordOf s b) = charge6 (wordOf s (!b)) := by
  decide

/-- The complement of the forced bit is never allowed: it gives the other parity, whose table is
    the negated one (`StraightLine.other_parity`). The choice of the sixteen over its conjugate is
    the leading `!` of `forcedBit`. -/
theorem complement_other_parity : ∀ s : State, ¬ Allowed (wordOf s (!forcedBit s)) := by
  decide

/-! ## 2. The count over alternatives (owed in Lean; computed outside Lean) -/

/-- The table (census of `(4 T3, 12 Y)`) of every one of the 65,536 readings. -/
def tables : List ℕ := (assigns 16).map fun bs => (accOf sts bs).cen

/-- **4,096 distinct tables** among the 65,536 readings. OWED. -/
theorem tables_4096 : tables.dedup.length = 4096 := by sorry

/-- **256 tables have exactly one reading.** OWED. -/
theorem single_256 : (tables.dedup.filter fun c => tables.count c = 1).length = 256 := by sorry

/-- **The most readings of one table is 81** (`3^4`, the four classes of size 3). OWED. -/
theorem max_mult_81 : (∀ c ∈ tables, tables.count c ≤ 81) ∧ ∃ c ∈ tables, tables.count c = 81 := by
  sorry

/-- The number of ones a reading puts in the class of states with beat bit `b` and `k` corner
    bits on. -/
def classOnes (bs : List Bool) (b : Bool) (k : ℕ) : ℕ :=
  (((List.range 16).zip bs).filter fun ib =>
    (stateAt ib.1).2.2.2 == b && pis (stateCorner (stateAt ib.1)) == k && ib.2).length

/-- **The table depends on the reading only through the class counts, and determines them.**
    OWED. This is the reason for 4,096 = 2 * 4 * 4 * 2 * 2 * 4 * 4 * 2. -/
theorem table_iff_class_counts (bs bs' : List Bool) (hl : bs.length = 16) (hl' : bs'.length = 16) :
    (accOf sts bs).cen = (accOf sts bs').cen ↔
      ∀ (b : Bool) (k : ℕ), k ≤ 3 → classOnes bs b k = classOnes bs' b k := by
  sorry

/-- A state's word under an identification (`Forced.Ident`: axis order, complements, beat flip),
    with the fifth bit free. -/
def identWord (x : Ident) (s : State) (w2 : Bool) : Word :=
  let n : Fin 3 → Bool := fun i => match i with | 0 => s.1 | 1 => s.2.1 | 2 => s.2.2.1
  (xor (n (x.1 0)) (x.2.1 0), xor (n (x.1 1)) (x.2.1 1), xor (n (x.1 2)) (x.2.1 2),
    xor s.2.2.2 x.2.2, w2)

/-- `cnt` under an identification. -/
def identCnt (x : Ident) (P : Acc → Bool) : List State → Acc → ℕ
  | [], acc => if P acc then 1 else 0
  | s :: ss, acc =>
      identCnt x P ss (acc.add (contrib (identWord x s true))) +
      identCnt x P ss (acc.add (contrib (identWord x s false)))

/-- The identity identification gives `Forced.wordOf`. -/
theorem identWord_one : ∀ (s : State) (b : Bool),
    identWord (1, fun _ => false, false) s b = wordOf s b := by
  decide

/-- So `identCnt` at the identity is the draft's `cnt`. -/
theorem identCnt_one : identCnt (1, fun _ => false, false) = SO10ForcedDraft.cnt := by
  funext P ss acc
  induction ss generalizing acc with
  | nil => rfl
  | cons s ss ih => simp only [identCnt, SO10ForcedDraft.cnt, identWord_one, ih]

/-- **Every one of the 96 identifications has exactly one generation reading and exactly two
    anomaly-free chiral readings.** OWED, as a corollary of `prefix_independent` (each
    identification's prefix map is injective). A lemma check, not a test: it cannot vary. The
    6 of 96 of `colour_bits_six_of_96` is a per-state identification against the charge formula
    `readQ6`, and `orbit_six_of_96` restates it on the closed orbits. -/
theorem ident_uniform : ∀ x : Ident,
    identCnt x isGen sts Acc.zero = 1 ∧ identCnt x isAFC sts Acc.zero = 2 := by
  sorry

/-! ## 2b. What the walk adds to the fifth-bit result: nothing beyond the parity

Fix ANY injective map of the sixteen states into the sixteen four-bit prefixes. The anomaly-free
chiral fifth-bit assignments are the two parity completions, and one assignment gives the
generation's census, whatever the map. So the fifth-bit result is a property of the inherited
five-bit code; what the walk adds is only `parityL_is_quasi_energy`, that the parity the code needs
is the frame's sign at the node. -/

/-- A state's word under a map `e` of the states to four-bit prefixes, the fifth bit free. -/
def wordVia (e : State → Bool × Bool × Bool × Bool) (s : State) (w2 : Bool) : Word :=
  ((e s).1, (e s).2.1, (e s).2.2.1, (e s).2.2.2, w2)

/-- The sum over states under `e`. -/
def accVia (e : State → Bool × Bool × Bool × Bool) : List State → List Bool → Acc
  | s :: ss, b :: bs => (contrib (wordVia e s b)).add (accVia e ss bs)
  | _, _ => Acc.zero

/-- The parity completion of a prefix: the fifth bit that makes the word allowed. -/
def parityBit (p : Bool × Bool × Bool × Bool) : Bool :=
  decide (Allowed (p.1, p.2.1, p.2.2.1, p.2.2.2, true))

/-- `wordOf` is `wordVia` at the identity. -/
theorem wordVia_id : ∀ (s : State) (b : Bool), wordVia id s b = wordOf s b := by decide

/-- **Prefix independence (anomaly-free chiral).** OWED, by reindexing: `accVia e sts bs` is the sum
    over the words `(p, f p)` with `f = bs ∘ e⁻¹`, and `af_chiral_iff` at `wordOf` decides `f`. -/
theorem prefix_independent (e : State → Bool × Bool × Bool × Bool) (he : Function.Injective e)
    (bs : List Bool) (hl : bs.length = 16) :
    isAFC (accVia e sts bs) = true ↔
      bs = sts.map (fun s => parityBit (e s)) ∨ bs = sts.map (fun s => !parityBit (e s)) := by
  sorry

/-- **Prefix independence (generation).** OWED, by the same reindexing and `count_gen`. -/
theorem prefix_generation_one (e : State → Bool × Bool × Bool × Bool) (he : Function.Injective e) :
    ((assigns 16).filter fun bs => isGen (accVia e sts bs)).length = 1 := by
  sorry

/-! ## 2c. Which of the inherited sums the selection needs

The four sums of `isAF` are a CHOICE built on the inherited code (`sixteen_forced.rs`,
`anomalies_zero`): `y1 = Σ Y`, `y3 = Σ Y^3`, `yd = Σ Y` over words with `isospin4 ≠ 0`,
`yc = Σ Y` over words with `stepCount` in `{1, 2}`. They are sums over a code, not traces over a
representation, and `yd`, `yc` use the inherited multiplet predicates. `sumsTable` is the count of
chiral readings for each subset of the four sums kept, computed outside Lean at the mend (seen). -/

/-- The sums kept: `(y1, y3, yd, yc)`. -/
def isAFm (m : Bool × Bool × Bool × Bool) (a : Acc) : Bool :=
  (!m.1 || a.y1 == 0) && (!m.2.1 || a.y3 == 0) && (!m.2.2.1 || a.yd == 0) && (!m.2.2.2 || a.yc == 0)

/-- The counts of chiral readings meeting the kept sums (computed outside Lean; seen). -/
def sumsTable : Bool × Bool × Bool × Bool → ℕ
  | (false, false, false, false) => 63936 | (false, false, false, true) => 13184
  | (false, false, true, false) => 5706   | (false, false, true, true) => 802
  | (false, true, false, false) => 164    | (false, true, false, true) => 2
  | (false, true, true, false) => 164     | (false, true, true, true) => 2
  | (true, false, false, false) => 11270  | (true, false, false, true) => 3944
  | (true, false, true, false) => 1172    | (true, false, true, true) => 2
  | (true, true, false, false) => 2       | (true, true, false, true) => 2
  | (true, true, true, false) => 2        | (true, true, true, true) => 2

/-- **`Σ Y = 0`, `Σ Y^3 = 0` and chirality alone select the pair**: no multiplet predicate is
    needed. OWED (`decide!`, one 65,536-fold walk). -/
theorem af_two_sums : cnt (fun a => isAFm (true, true, false, false) a && isChiral a) sts Acc.zero = 2 := by
  sorry

/-- **The whole robustness table.** OWED (16 walks of 65,536). -/
theorem sums_table : ∀ m : Bool × Bool × Bool × Bool,
    cnt (fun a => isAFm m a && isChiral a) sts Acc.zero = sumsTable m := by
  sorry

/-! ## 2d. A plant in the CODE, not the table: another `U(1)` in place of `hyper12` -/

/-- One word's contribution with `Y` in place of `hyper12` (the multiplet predicates kept). -/
def contribY (Y : Word → ℤ) (w : Word) : Acc :=
  ⟨17 ^ qcode (isospin4 w) (Y w), 17 ^ qcode (-isospin4 w) (-Y w), Y w, Y w ^ 3,
    if isospin4 w ≠ 0 then Y w else 0, if stepCount w = 0 ∨ stepCount w = 3 then 0 else Y w⟩

def cntY (Y : Word → ℤ) (P : Acc → Bool) : List State → Acc → ℕ
  | [], acc => if P acc then 1 else 0
  | s :: ss, acc => cntY Y P ss (acc.add (contribY Y (wordOf s true))) +
      cntY Y P ss (acc.add (contribY Y (wordOf s false)))

/-- The `U(1)` with weight `a` on the five Cartan signs. -/
def wY (a : Fin 5 → ℤ) (w : Word) : ℤ :=
  a 0 * sg w.1 + a 1 * sg w.2.1 + a 2 * sg w.2.2.1 + a 3 * sg w.2.2.2.1 + a 4 * sg w.2.2.2.2

/-- `hyper12` is the weight `(2, 2, 2, 3, 3)`. -/
theorem hyper12_is_weight : ∀ w : Word, wY ![2, 2, 2, 3, 3] w = hyper12 w := by decide

/-- **Code plant PC1**: the weight `(1, 2, 3, 4, 5)` widens the anomaly-free chiral set to 12.
    OWED (`decide!`). -/
theorem code_plant_generic : cntY (wY ![1, 2, 3, 4, 5]) isAFC sts Acc.zero = 12 := by sorry

/-- **Code plant PC2**: the weight `(0, 0, 0, 3, 3)` leaves none. OWED (`decide!`). -/
theorem code_plant_weak : cntY (wY ![0, 0, 0, 3, 3]) isAFC sts Acc.zero = 0 := by sorry

/-! ## 2e. A plant the old search can reach -/

/-- **A reachable wrong target**: the table of the forced reading with state 1's bit set. -/
def plant2 : Multiset (ℤ × ℤ) := qnList (fA.set 1 true)

/-- The target search finds it: three readings carry it. OWED (`decide!`). -/
theorem plant2_count : cnt (fun a => a.cen == (accOf sts (fA.set 1 true)).cen) sts Acc.zero = 3 := by
  sorry

set_option maxRecDepth 100000 in
/-- **No anomaly-free chiral reading carries it**: characterise first, then compare, misses.
    Proved at the mend. -/
theorem plant2_no_afc (bs : List Bool) (hl : bs.length = 16) (h : isAFC (accOf sts bs) = true) :
    (qnList bs : Multiset (ℤ × ℤ)) ≠ plant2 := by
  rcases (af_chiral_iff bs hl).mp h with rfl | rfl <;> decide

/-! ## 2f. The charge comparison on the objects that hold a third -/

/-- Six times a charge summed over the states of one beat with `k` corner bits on. These classes
    are the closed orbits of the cyclic axis shift (sizes 1, 3, 3, 1 per beat), the objects
    `Forced.corner_thirds` speaks of; a lone state at a three-member orbit holds no third
    (`Forced.corner_alone_all`). -/
def orbitSum (f : State → ℤ) (b : Bool) (k : ℕ) : ℤ :=
  ((Finset.univ.filter fun s : State =>
    s.2.2.2 = b ∧ s.1.toNat + s.2.1.toNat + s.2.2.1.toNat = k).sum f)

set_option maxRecDepth 100000 in
/-- **Six of 96 on the orbits**: the identifications whose charge matches `readQ6` summed over
    every closed orbit are the same six. Proved at the mend (`decide`). -/
theorem orbit_six_of_96 :
    (Finset.univ.filter fun x : Ident =>
      ∀ (b : Bool) (k : Fin 4), orbitSum (identCharge6 x) b k = orbitSum readQ6 b k).card = 6 := by
  decide

set_option maxRecDepth 100000 in
/-- Summed over the whole sixteen, every identification matches: the closed sixteen does not
    select. Proved at the mend (`decide`). -/
theorem whole_sum_96 :
    (Finset.univ.filter fun x : Ident =>
      (Finset.univ.sum fun s : State => identCharge6 x s) =
        Finset.univ.sum fun s : State => readQ6 s).card = 96 := by
  decide

/-! ## 2g. What one word holds -/

/-- **No lone word is both anomaly-free and chiral.** -/
theorem lone_word_not_afc : ∀ w : Word, Allowed w → isAFC (contrib w) = false := by decide

/-- The singlet meets the four sums alone (its `Y` is 0); it fails only chirality. -/
theorem singlet_sums : isAF (contrib (true, true, true, false, false)) = true ∧
    isChiral (contrib (true, true, true, false, false)) = false := by decide

/-! ## 3. Code or group: which generators of so(10) commute with the walk's labels -/

/-- The five bits of a word. -/
def bit (w : Word) : Fin 5 → Bool := ![w.1, w.2.1, w.2.2.1, w.2.2.2.1, w.2.2.2.2]

def ofBits (f : Fin 5 → Bool) : Word := (f 0, f 1, f 2, f 3, f 4)

/-- A root `s_i e_i + s_j e_j` of D5, kept when `i < j`. -/
abbrev Root := Fin 5 × Fin 5 × Bool × Bool

def Root.valid (r : Root) : Bool := decide (r.1 < r.2.1)

/-- The root's move on a weight: defined when bit `i` is `!s_i` and bit `j` is `!s_j`. -/
def Root.move (r : Root) (w : Word) : Option Word :=
  if bit w r.1 = !r.2.2.1 ∧ bit w r.2.1 = !r.2.2.2 then
    some (ofBits (Function.update (Function.update (bit w) r.1 r.2.2.1) r.2.1 r.2.2.2))
  else none

/-- The move of `r` on `w`, if any, keeps the label `L`. -/
def okMove (L : Word → ℕ) (r : Root) (w : Word) : Bool :=
  match r.move w with
  | some w' => L w' == L w
  | none => true

/-- A root operator commutes with every operator diagonal in `L` on the sixteen. -/
def compat (L : Word → ℕ) (r : Root) : Bool :=
  decide (∀ w : Word, Allowed w → okMove L r w = true)

/-- The dimension of the commutant in so(10): the Cartan's 5 and the compatible roots. -/
def commutantDim (L : Word → ℕ) : ℕ :=
  5 + (Finset.univ.filter fun r : Root => r.valid = true ∧ compat L r = true).card

/-- The labels. K1 the corner parity, which is the quasi-energy at the node
    (`Forced.odd_iff_phase`, proved from the frame's definition). K2 the corner bits, the
    characters of the lattice translations at the eight node momenta. K3 the beat bit. K4 the beat
    bit with the number of `π`s (the labels of `SO10ForcedDraft.walk_compatible_six`). -/
def parityL (w : Word) : ℕ := (xor w.1 (xor w.2.1 w.2.2.1)).toNat
def cornerL (w : Word) : ℕ := w.1.toNat + 2 * w.2.1.toNat + 4 * w.2.2.1.toNat
def beatL (w : Word) : ℕ := w.2.2.2.1.toNat
def labelsL (w : Word) : ℕ := 4 * beatL w + stepCount w
def parityBeatL (w : Word) : ℕ := parityL w + 2 * beatL w
def cornerBeatL (w : Word) : ℕ := cornerL w + 8 * beatL w
/-- K5, the node's handedness `sign cos q_b` on the corners, `b` the order's second axis: under
    the order `(1, 2, 3)` the corner bit of axis 2 (generations1.s2, taken as generated; the label
    depends on the order). -/
def chiL (w : Word) : ℕ := w.2.1.toNat
def parityChiL (w : Word) : ℕ := parityL w + 2 * chiL w
def beatChiL (w : Word) : ℕ := beatL w + 2 * chiL w

/-- K1 on the frame: the label is the frame's sign at the node. Proved from the spine. -/
theorem parityL_is_quasi_energy (s : State) :
    parityL (wordOf s (forcedBit s)) = 1 ↔
      frameCos (corner (stateCorner s) 0) (corner (stateCorner s) 1) (corner (stateCorner s) 2) = -1 := by
  rw [← odd_iff_phase s]
  rcases s with ⟨a, b, c, d⟩
  cases a <;> cases b <;> cases c <;> cases d <;> decide

/-- The root moves keep the sixteen (two flipped bits keep the parity). OWED (by `decide`). -/
theorem move_allowed : ∀ (r : Root) (w w' : Word), Allowed w → r.move w = some w' → Allowed w' := by
  sorry

theorem roots_40 : (Finset.univ.filter fun r : Root => r.valid = true).card = 40 := by sorry

/-- The Standard Model's roots in this basis: colour `±(e_i - e_j)`, `i, j < 3`, and weak
    isospin `±(e_3 - e_4)` (`isospin4 = sg bit3 - sg bit4`). Written from the textbook, a
    comparison only. -/
def smRoot (r : Root) : Bool :=
  r.valid && r.2.2.1 != r.2.2.2 && ((decide (r.2.1.val < 3)) || (decide (r.1.val = 3 ∧ r.2.1.val = 4)))

theorem smRoots_8 : (Finset.univ.filter fun r : Root => smRoot r = true).card = 8 := by sorry

/-- The SM algebra commutes with every operator diagonal in `L`. -/
def smIn (L : Word → ℕ) : Bool := decide (∀ r : Root, smRoot r = true → compat L r = true)

/-- **K1, the frame at the node: dimension 21**, the roots with both indices among the colour
    bits or both among the weak bits (so(6) + so(4), Pati-Salam). OWED. -/
theorem commutant_parity : commutantDim parityL = 21 := by sorry

theorem commutant_parity_roots : ∀ r : Root, r.valid = true →
    (compat parityL r = true ↔ (r.1.val < 3 ↔ r.2.1.val < 3)) := by sorry

/-- **K2, the translations at the node momenta: dimension 9.** OWED. -/
theorem commutant_corner : commutantDim cornerL = 9 := by sorry

/-- **K3, the beat bit: dimension 29.** OWED. -/
theorem commutant_beat : commutantDim beatL = 29 := by sorry

/-- **K4, the beat bit and the number of `π`s: dimension 11.** OWED. -/
theorem commutant_labels : commutantDim labelsL = 11 := by sorry

/-- **K1 with K3: dimension 17. K2 with K3: dimension 5, the Cartan alone.** OWED. -/
theorem commutant_parity_beat : commutantDim parityBeatL = 17 := by sorry
theorem commutant_corner_beat : commutantDim cornerBeatL = 5 := by sorry

/-- **K5, the node's handedness: dimension 29; K1 with K5: 13; K3 with K5: 17.** OWED. -/
theorem commutant_chi : commutantDim chiL = 29 := by sorry
theorem commutant_parity_chi : commutantDim parityChiL = 13 := by sorry
theorem commutant_beat_chi : commutantDim beatChiL = 17 := by sorry

/-- **Which commutants hold the SM algebra.** K1 does; no other label or joint does. OWED. -/
theorem sm_in_commutants :
    smIn parityL = true ∧ smIn cornerL = false ∧ smIn beatL = false ∧ smIn labelsL = false ∧
    smIn parityBeatL = false ∧ smIn cornerBeatL = false ∧ smIn chiL = false ∧
    smIn parityChiL = false ∧ smIn beatChiL = false := by
  sorry

/-- The su(5) whose roots are `e_i - e_j` in this sign convention (sign bits different; the one
    holding `smRoot`), and the Pati-Salam so(6) + so(4) (both indices colour, or both weak). -/
def su5Root (r : Root) : Bool := r.valid && r.2.2.1 != r.2.2.2
def psRoot (r : Root) : Bool := r.valid && (decide (r.1.val < 3) == decide (r.2.1.val < 3))
def su5In (L : Word → ℕ) : Bool := decide (∀ r : Root, su5Root r = true → compat L r = true)
def psIn (L : Word → ℕ) : Bool := decide (∀ r : Root, psRoot r = true → compat L r = true)

/-- **su(5) is in no label's commutant; Pati-Salam is in K1's only.** OWED. -/
theorem su5_in_none :
    su5In parityL = false ∧ su5In cornerL = false ∧ su5In beatL = false ∧ su5In labelsL = false ∧
    su5In parityBeatL = false ∧ su5In cornerBeatL = false ∧ su5In chiL = false := by
  sorry
theorem ps_in_parity_only :
    psIn parityL = true ∧ psIn cornerL = false ∧ psIn beatL = false ∧ psIn labelsL = false ∧
    psIn parityBeatL = false ∧ psIn cornerBeatL = false ∧ psIn chiL = false := by
  sorry

/-- **K1's commutant beyond K2's moves the node momentum.** Every root compatible with K1 and not
    with K2 changes the corner bits (a `π`-shift of the node momentum); there are 12, the colour
    roots. OWED. -/
theorem parity_beyond_corner_moves_momentum :
    (Finset.univ.filter fun r : Root =>
      r.valid = true ∧ compat parityL r = true ∧ compat cornerL r = false).card = 12 := by
  sorry

/-! ## 4. Planted false variants (G3)

Each plant is a NEGATION that must be PROVED, with 0 errors and 0 `sorry` (a `sorry` in a plant
file is a red G3), in `conformance/unify/so10_forced_runs/plants/`, one file each, importing the
frozen file. A plant convicts the frozen statements if its negation cannot be proved:
* P1 `count_af_chiral ≠ 3`;
* P2 `¬ ∀ bs, bs.length = 16 → (isAFC (accOf sts bs) = true ↔ bs = fA)` (witness `cA`);
* P3 `¬ ∀ bs, bs.length = 16 → (qnList bs : Multiset _) ≠ smGen` (witness `fA`);
* P4 `commutantDim parityL ≠ 45`;
* P5 `tables.dedup.length ≠ 65536` (CHANCE_LEDGER.md:79's sentence), from `tables_4096`, or from
  `tables_not_injective` with `List.dedup` of a list of length 65,536;
* P6 `smIn cornerL ≠ true`;
* P7 `cntY (wY ![1, 2, 3, 4, 5]) isAFC sts Acc.zero ≠ 2` (the code plant widens the set);
* P8 `cnt (fun a => a.cen == (accOf sts (fA.set 1 true)).cen) sts Acc.zero ≠ 0` (the reachable
  plant is reached).
-/

end CIRISHolon.SO10ForcedOwed
