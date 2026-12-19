/-
CIRISHolon.SO10ForcedOwed: task A12, the SO(10) question. STAKE DRAFT, not imported by the root,
written 2026-12-19 by the CIRISHolon forward study at step 3 (Stake); unreviewed.

This file holds the statements `conformance/unify/SO10_FORCED_STAKE.md` stakes beyond what
`SO10ForcedDraft.lean` (commit 1084b15e) already proves. A statement proved here is proved by
`decide` or a one-line term; every `sorry` is a theorem the stake owes, to be reported after the
freeze as PROVED AS STATED, PROVED WITH AN ADDED HYPOTHESIS (named), REFUTED (with the
counterexample proved), or NOT DECIDED. A `sorry` is allowed in this file and in no file the root
imports.

What no statement here assumes: no statement takes `smGen`, `Forced.target`, a charge formula
other than the inherited `charge6`, `isospin4`, `hyper12`, or a symmetry of the sixteen as a
hypothesis. The labels of section 3 are written from the walk's own labels (corner bits, corner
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
    anomaly-free chiral readings.** OWED (a proof by reindexing the states is expected; a
    96-fold `decide` is not staked). So the second weak bit's count carries no information about
    the identification: only the charge formula selects 6 of 96 (`colour_bits_six_of_96`). -/
theorem ident_uniform : ∀ x : Ident,
    identCnt x isGen sts Acc.zero = 1 ∧ identCnt x isAFC sts Acc.zero = 2 := by
  sorry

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

/-- **Which commutants hold the SM algebra.** K1 does; K2, K3, K4 do not. OWED. -/
theorem sm_in_commutants :
    smIn parityL = true ∧ smIn cornerL = false ∧ smIn beatL = false ∧ smIn labelsL = false := by
  sorry

/-! ## 4. Planted false variants (each must FAIL to check; kept out of the file's theorems)

The plants live in `conformance/unify/so10_forced_runs/plants/` at the freeze, one file each,
and each must give a Lean error:
* P1 `count_af_chiral` with `= 3`;
* P2 `af_chiral_iff` with `bs = fA` alone (the complement dropped);
* P3 `plant_no_reading` against `smGen` itself;
* P4 `commutant_parity` with `= 45` (the walk keeps all of so(10));
* P5 `tables_4096` with `= 65536` (CHANCE_LEDGER.md:79's sentence);
* P6 `sm_in_commutants` with `smIn cornerL = true`.
-/

end CIRISHolon.SO10ForcedOwed
