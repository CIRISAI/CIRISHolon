/-
CIRISHolon.SO10ForcedDeferred: task A12, the SO(10) question. DEFERRED STATEMENTS, not staked by
`conformance/unify/SO10_FORCED_STAKE.md` draft 3, not imported by the root, not under
`lean/CIRISHolon/`. Moved here unchanged at draft 3 (2026-12-19) from draft 2 of
`lean/CIRISHolon/SO10ForcedOwed.lean` (sha256 18b14c87...a395a), so that the frozen file holds
only what is staked. They wait for a second stake (the stake's section "Deferred to a second
stake"):

* the tables (`tables_4096`, `single_256`, `max_mult_81`, `table_iff_class_counts`): they serve the
  chance ledger's population, which is the research lead's ruling (M-POPULATION-CHOICE);
* the sums table (`sums_table`): `af_two_sums`, which is staked, answers the question asked;
* the 96-way corollary (`ident_uniform`): a corollary of `prefix_independent` and
  `prefix_generation_one` with `identPrefix_injective`; it cannot vary on its own;
* the label commutants (section 3, 17 statements): commutants of label algebras, which cannot
  settle code-or-group without the walk's step on the sixteen, which no Lean file defines.

Every `sorry` here is owed to the second stake, not to SO10-FORCED-1. Check, from `lean/`, with
the owed file's scratch olean first on `LEAN_PATH`:
`lake env lean ../conformance/unify/so10_forced_runs/SO10ForcedDeferred.lean`.
-/
import CIRISHolon.SO10ForcedOwed

namespace CIRISHolon.SO10ForcedDeferred

open CIRISHolon.StraightLine CIRISHolon.Forced CIRISHolon.SO10ForcedDraft CIRISHolon.SO10ForcedOwed

/-! ## 1. Tables, and the 96-way corollary -/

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

/-! ## 2. The sums table -/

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

/-- **The whole robustness table.** OWED (16 walks of 65,536). -/
theorem sums_table : ∀ m : Bool × Bool × Bool × Bool,
    cnt (fun a => isAFm m a && isChiral a) sts Acc.zero = sumsTable m := by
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

/-- The labels (K1 `parityL` is in `SO10ForcedOwed`). K1 the corner parity, which is the quasi-energy at the node
    (`Forced.odd_iff_phase`, proved from the frame's definition). K2 the corner bits, the
    characters of the lattice translations at the eight node momenta. K3 the beat bit. K4 the beat
    bit with the number of `π`s (the labels of `SO10ForcedDraft.walk_compatible_six`). -/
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

/-! ## 4. Draft 2's G3 plants, kept as a record

They are corollaries of their own theorems and cannot fail once G1 is green; draft 3 replaces
them by definition mutations (the stake's section 7).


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

end CIRISHolon.SO10ForcedDeferred
