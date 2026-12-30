/-
CIRISHolon.SO10ForcedOwed: task A12, the SO(10) question. STAKE DRAFT 3, not imported by the root,
written 2026-12-19 by the CIRISHolon forward study (step 4, mend after a fourth reader); unreviewed.

This file holds what `conformance/unify/SO10_FORCED_STAKE.md` (draft 3) stakes beyond what
`SO10ForcedDraft.lean` (commit 1084b15e) already proves, and nothing else. Statements drafted in
draft 2 that draft 3 defers to a second stake (the tables, the sums table, the 96-way corollary
and the label commutants) were moved, unchanged, to
`conformance/unify/so10_forced_runs/SO10ForcedDeferred.lean`; they are not staked here.

A statement proved here is proved by `decide` or a short term; every `sorry` is a theorem the
stake owes, to be reported after the freeze as PROVED AS STATED, PROVED WITH AN ADDED HYPOTHESIS
(named), REFUTED (with the counterexample proved), or NOT DECIDED. A `sorry` is allowed in this
file and in no file the root imports.

What no statement here assumes: no statement takes `smGen`, `Forced.target`, a target TABLE, or
a symmetry of the sixteen as a hypothesis. The target's charge formulas and multiplet assignment
DO enter, as inherited definitions: `hyper12`, `isospin4`, `charge6` (Baez and Huerta's code,
written from the Standard Model's `Y`, `T3` and `Q`) and the doublet and triplet predicates of
`SO10ForcedDraft.contrib`. No statement contains a reader: the read charge enters as the formula
`readQ6`, which section 2b proves is the code's own `charge6` on the record's labels
(`readQ6_is_code_charge`). That it is what a walk reads is FRAME-SIXTEEN-1's measurement, on one
kept reader, taken as generated.

THE QUESTION THIS FILE ASKS. The sixteen words as a SET are the same under every one-to-one map of
the states to the four-bit prefixes (the parity completion of every prefix is one of them). What a
map decides is which walk state is called which word. The fifth bit is the walk's quasi-energy
only for maps in the PARITY CLASS (`inParityClass`), 2 (8!)^2 of 16!, that is 2 in 12,870
(`parity_class_count`, owed). Section 2b asks which maps the walk's read charges select.
-/
import CIRISHolon.SO10ForcedDraft

namespace CIRISHolon.SO10ForcedOwed

open CIRISHolon.StraightLine CIRISHolon.Forced CIRISHolon.SO10ForcedDraft

/-! ## 1. The input: what `forced` means in the spine -/

/-- The forced bit is the five-bit parity rule solved for the fifth bit. -/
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

/-- K1, the corner parity, as a label on words. -/
def parityL (w : Word) : ℕ := (xor w.1 (xor w.2.1 w.2.2.1)).toNat

/-- K1 on the frame: the label is the frame's sign at the node. Proved from the spine, at the
    corner momenta (that the sixteen states sit there is GENERATIONS1 N1, taken as generated). -/
theorem parityL_is_quasi_energy (s : State) :
    parityL (wordOf s (forcedBit s)) = 1 ↔
      frameCos (corner (stateCorner s) 0) (corner (stateCorner s) 1) (corner (stateCorner s) 2) = -1 := by
  rw [← odd_iff_phase s]
  rcases s with ⟨a, b, c, d⟩
  cases a <;> cases b <;> cases c <;> cases d <;> decide

/-! ## 2. Prefix maps: the fifth bit is the code's, given a map in the parity class -/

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

/-- The parity completion, read on a prefix, is the walk's forced bit read on the same four bits
    taken as a state. So `parityBit ∘ e = forcedBit` says `e` keeps the walk's quasi-energy. -/
theorem parityBit_eq_forcedBit : ∀ p : State, parityBit p = forcedBit p := by decide

/-- **Prefix independence (anomaly-free chiral).** OWED, by reindexing: `accVia e sts bs` is the
    sum over the words `(p, f p)` with `f = bs ∘ e⁻¹`, and `af_chiral_iff` at `wordOf` decides `f`.
    The two readings are the parity completions of the map. They are the walk's quasi-energy and
    its complement exactly when `e` is in the parity class (`inParityClass`, below). -/
theorem prefix_independent (e : State → Bool × Bool × Bool × Bool) (he : Function.Injective e)
    (bs : List Bool) (hl : bs.length = 16) :
    isAFC (accVia e sts bs) = true ↔
      bs = sts.map (fun s => parityBit (e s)) ∨ bs = sts.map (fun s => !parityBit (e s)) := by
  sorry

/-- **Prefix independence (generation).** OWED, by the same reindexing and `count_gen`. -/
theorem prefix_generation_one (e : State → Bool × Bool × Bool × Bool) (he : Function.Injective e) :
    ((assigns 16).filter fun bs => isGen (accVia e sts bs)).length = 1 := by
  sorry

/-! ## 2a. The parity class -/

/-- The parity class: maps whose parity completion is the walk's forced bit, or its complement,
    on every state. For these, and only these, the fifth bit the code needs is the walk's
    quasi-energy at the node (or its complement, the conjugate sixteen). -/
def inParityClass (e : State → Bool × Bool × Bool × Bool) : Prop :=
  (∀ s, parityBit (e s) = forcedBit s) ∨ (∀ s, parityBit (e s) = !forcedBit s)

instance (e : State → Bool × Bool × Bool × Bool) : Decidable (inParityClass e) := by
  unfold inParityClass; infer_instance

/-- There are 16! one-to-one prefix maps (a one-to-one map of a 16-set to a 16-set is a bijection,
    so they are the permutations of `State`). -/
theorem card_maps_perm : Fintype.card (Equiv.Perm State) = Nat.factorial (Fintype.card State) :=
  Fintype.card_perm

theorem card_maps : Fintype.card (Equiv.Perm State) = Nat.factorial 16 := by
  rw [card_maps_perm, input_states]

/-- **The parity class holds 2 (8!)^2 of the 16! maps**, 2 in 12,870. OWED, by a counting
    argument (a bijection in the class sends the 8 states of each forced bit onto the 8 prefixes
    of one parity completion; two choices of which, 8! and 8! within), not by a decide over 16!.
    Seen: the argument, and 2 (8!)^2 / 16! = 2 / 12,870 by arithmetic. -/
theorem parity_class_count :
    (Finset.univ.filter fun e : Equiv.Perm State => inParityClass e).card =
      2 * (Nat.factorial 8) ^ 2 := by
  sorry

/-- The 96 identifications of `Forced.Ident` (axis order, a complement on each corner bit, a flip
    of the beat bit), as prefix maps. -/
def identPrefix (x : Ident) (s : State) : Bool × Bool × Bool × Bool :=
  let n : Fin 3 → Bool := fun i => match i with | 0 => s.1 | 1 => s.2.1 | 2 => s.2.2.1
  (xor (n (x.1 0)) (x.2.1 0), xor (n (x.1 1)) (x.2.1 1), xor (n (x.1 2)) (x.2.1 2), xor s.2.2.2 x.2.2)

/-- The inverse of an identification: undo the beat flip, the complements and the axis order. -/
def identUnprefix (x : Ident) (p : Bool × Bool × Bool × Bool) : State :=
  let q : Fin 3 → Bool := fun i => match i with | 0 => p.1 | 1 => p.2.1 | 2 => p.2.2.1
  let m : Fin 3 → Bool := fun j => xor (q (x.1.symm j)) (x.2.1 (x.1.symm j))
  (m 0, m 1, m 2, xor p.2.2.2 x.2.2)

set_option maxRecDepth 100000 in
theorem identUnprefix_left : ∀ (x : Ident) (s : State), identUnprefix x (identPrefix x s) = s := by
  decide

/-- Each of the 96 is one to one. -/
theorem identPrefix_injective (x : Ident) : Function.Injective (identPrefix x) := fun a b h => by
  have h' := congrArg (identUnprefix x) h
  rwa [identUnprefix_left, identUnprefix_left] at h'

set_option maxRecDepth 100000 in
/-- **Every one of the 96 lies in the parity class.** This is why the 96 looked uniform: the
    record checked identifications only inside the class. -/
theorem ident_in_parity_class : ∀ x : Ident, inParityClass (identPrefix x) := by
  decide

/-! ## 2b. Does the walk's own data select the map?

The walk objects that could select a map: the corner bits (a definition: `Forced.corner`); the
beat bit (a definition: `State`'s fourth bit); the corner parity, which is the quasi-energy
(`parityL_is_quasi_energy`); and the read-moment charges, written `readQ6` and held only by the
closed colour orbits (`Forced.corner_thirds`, against `Forced.corner_alone_all`). The first two
are the labels themselves: a map is a relabelling of them, so they cannot select it without a
structure on the map. The parity selects the parity class (2a). The charges are the only datum
left, and `readQ6_is_code_charge` shows the reference is the code's `charge6` on the record's own
labels: matching it per state is keeping the code's charge of the record's map. -/

/-- The read charge is the code's charge on the record's labels. -/
theorem readQ6_is_code_charge : ∀ s : State, readQ6 s = charge6 (wordOf s false) := by decide

/-- The charge a map gives a state (the fifth bit does not enter, `charge_ignores_w2`). -/
def chargeVia (e : State → Bool × Bool × Bool × Bool) (s : State) : ℤ := charge6 (wordVia e s false)

/-- The map reproduces the read charge on every state. -/
def matchesPerState (e : State → Bool × Bool × Bool × Bool) : Prop := ∀ s, chargeVia e s = readQ6 s

instance (e : State → Bool × Bool × Bool × Bool) : Decidable (matchesPerState e) := by
  unfold matchesPerState; infer_instance

/-- Six times a charge summed over the states of one beat with `k` corner bits on. These classes
    are the closed orbits of the cyclic axis shift (sizes 1, 3, 3, 1 per beat), the objects
    `Forced.corner_thirds` speaks of; a lone state at a three-member orbit holds no third
    (`Forced.corner_alone_all`). -/
def orbitSum (f : State → ℤ) (b : Bool) (k : ℕ) : ℤ :=
  ((Finset.univ.filter fun s : State =>
    s.2.2.2 = b ∧ s.1.toNat + s.2.1.toNat + s.2.2.1.toNat = k).sum f)

/-- The map reproduces the read charge summed over every closed orbit. -/
def matchesOrbits (e : State → Bool × Bool × Bool × Bool) : Prop :=
  ∀ (b : Bool) (k : Fin 4), orbitSum (chargeVia e) b k = orbitSum readQ6 b k

instance (e : State → Bool × Bool × Bool × Bool) : Decidable (matchesOrbits e) := by
  unfold matchesOrbits; infer_instance

/-- A charge level fixes the parity completion: two prefixes of equal `charge6` have equal
    forced bits. -/
theorem charge_level_parity : ∀ p q : State,
    charge6 (wordVia id p false) = charge6 (wordVia id q false) → parityBit p = forcedBit q := by
  decide

/-- **The read charges force the parity class, with its orientation.** Any map (one to one or not)
    that reproduces `readQ6` on every state has `parityBit ∘ e = forcedBit`: not the complement.
    Proved. Conditional on `readQ6` being the walk's read charge (FRAME-SIXTEEN-1, one kept reader,
    taken as generated; B17a's current owed). -/
theorem per_state_match_in_class (e : State → Bool × Bool × Bool × Bool) (h : matchesPerState e) :
    ∀ s, parityBit (e s) = forcedBit s := by
  intro s
  apply charge_level_parity (e s) s
  have h1 : charge6 (wordVia id (e s) false) = readQ6 s := h s
  rw [h1, readQ6_is_code_charge s, ← wordVia_id s false]

set_option maxRecDepth 100000 in
/-- **Over the 96, the read charges per state select the six axis orders** (no complement, no
    flip): the record's map up to the six colour relabellings. Proved (`decide`); the same count
    as `Forced.colour_bits_six_of_96`, here with the six named. -/
theorem map96_per_state_axis_orders : ∀ x : Ident,
    matchesPerState (identPrefix x) ↔ (x.2.1 = fun _ => false) ∧ x.2.2 = false := by
  decide

set_option maxRecDepth 100000 in
/-- **Six of 96 on the orbits**: the identifications whose charge matches `readQ6` summed over
    every closed orbit are the same six. Proved at the draft-2 mend (`decide`). A label
    aggregation: it uses `readQ6` and the code's `charge6`, and no walk object; it is not the
    discharge of M-LONE-READ-FOR-A-JOINT. -/
theorem orbit_six_of_96 :
    (Finset.univ.filter fun x : Ident =>
      ∀ (b : Bool) (k : Fin 4), orbitSum (identCharge6 x) b k = orbitSum readQ6 b k).card = 6 := by
  decide

set_option maxRecDepth 100000 in
/-- Summed over the whole sixteen, every identification matches: the closed sixteen does not
    select. Proved at the draft-2 mend (`decide`). -/
theorem whole_sum_96 :
    (Finset.univ.filter fun x : Ident =>
      (Finset.univ.sum fun s : State => identCharge6 x s) =
        Finset.univ.sum fun s : State => readQ6 s).card = 96 := by
  decide

/-- **Over all 16! maps, the read charges per state select 2,592** (= 1 · 3! · 3! · 2! · 3! · 3! · 1,
    the permutations within the seven charge levels of sizes 1, 3, 3, 2, 3, 3, 1). OWED, by
    counting. Seen: the argument, and a scratch count by levels at draft 3. -/
theorem all_maps_per_state :
    (Finset.univ.filter fun e : Equiv.Perm State => matchesPerState e).card = 2592 := by
  sorry

/-- **In the parity class, the same 2,592**: every per-state match is in the class
    (`per_state_match_in_class`), so the count is the count over all maps. OWED (from
    `all_maps_per_state` and `per_state_match_in_class`). UNDERDETERMINED by 2,592 against 6. -/
theorem parity_class_per_state :
    (Finset.univ.filter fun e : Equiv.Perm State => inParityClass e ∧ matchesPerState e).card = 2592 := by
  sorry

/-- **On the closed orbits, a one-to-one map matches the orbit sums exactly when it matches per
    state.** OWED (the extreme orbit sums force each orbit's charges in turn). Seen: a scratch
    count by levels at draft 3 gives 2,592 orbit matches over all maps, all of them per-state
    matches. So the orbit, the object that holds the third, selects no more than the lone state. -/
theorem orbit_iff_per_state (e : Equiv.Perm State) : matchesOrbits e ↔ matchesPerState e := by
  sorry

/-! ## 3. Which of the inherited sums the selection needs -/

/-- The sums kept: `(y1, y3, yd, yc)`. -/
def isAFm (m : Bool × Bool × Bool × Bool) (a : Acc) : Bool :=
  (!m.1 || a.y1 == 0) && (!m.2.1 || a.y3 == 0) && (!m.2.2.1 || a.yd == 0) && (!m.2.2.2 || a.yc == 0)

/-- **`Σ Y = 0`, `Σ Y^3 = 0` and chirality alone select the pair**: no multiplet predicate is
    needed. OWED (`decide +kernel`, one 65,536-fold walk). -/
theorem af_two_sums : cnt (fun a => isAFm (true, true, false, false) a && isChiral a) sts Acc.zero = 2 := by
  sorry

/-! ## 4. A plant in the CODE, not the table: another `U(1)` in place of `hyper12` -/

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
    OWED (`decide +kernel`). -/
theorem code_plant_generic : cntY (wY ![1, 2, 3, 4, 5]) isAFC sts Acc.zero = 12 := by sorry

/-- **Code plant PC2**: the weight `(0, 0, 0, 3, 3)` leaves none. OWED (`decide +kernel`). -/
theorem code_plant_weak : cntY (wY ![0, 0, 0, 3, 3]) isAFC sts Acc.zero = 0 := by sorry

/-! ## 5. A plant the old search can reach -/

/-- **A reachable wrong target**: the table of the forced reading with state 1's bit set. -/
def plant2 : Multiset (ℤ × ℤ) := qnList (fA.set 1 true)

/-- The target search finds it: three readings carry it. OWED (`decide +kernel`). -/
theorem plant2_count : cnt (fun a => a.cen == (accOf sts (fA.set 1 true)).cen) sts Acc.zero = 3 := by
  sorry

set_option maxRecDepth 100000 in
/-- **No anomaly-free chiral reading carries it**: characterise first, then compare, misses.
    Proved at the draft-2 mend. -/
theorem plant2_no_afc (bs : List Bool) (hl : bs.length = 16) (h : isAFC (accOf sts bs) = true) :
    (qnList bs : Multiset (ℤ × ℤ)) ≠ plant2 := by
  rcases (af_chiral_iff bs hl).mp h with rfl | rfl <;> decide

/-! ## 6. What one word holds -/

/-- **No lone word is both anomaly-free and chiral.** -/
theorem lone_word_not_afc : ∀ w : Word, Allowed w → isAFC (contrib w) = false := by decide

/-- The singlet meets the four sums alone (its `Y` is 0); it fails only chirality. -/
theorem singlet_sums : isAF (contrib (true, true, true, false, false)) = true ∧
    isChiral (contrib (true, true, true, false, false)) = false := by decide

/-! ## 7. Planted faults (G3)

Draft 2's plants P1 to P8 each stated the negation of a false claim, and each is a one-line
corollary of its own frozen theorem: once G1 is green they cannot fail. Draft 3 replaces them,
where it can, by plants that MUTATE A DEFINITION of the frozen file (as P-G4 does): the frozen
file with one definition changed must elaborate with 1 error or more; the plant fails (convicts
nothing) if it elaborates with 0 errors. The mutations and what each must break are in the
stake's section 7 (PD1 to PD6); the runner `conformance/unify/so10_forced_runs/plants.sh` is not
yet written.
-/

end CIRISHolon.SO10ForcedOwed
