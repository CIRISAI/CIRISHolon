/-
CIRISHolon.Forced: what the walk forces at its eight corners.

The walk's Weyl nodes sit at the corners of the zone, each momentum `0` or `π`
(`conformance/unify/GENERATIONS1_RESULTS.md`). With `k = 2 h` the same `k` enters
the frame's phase (`frameCos`, through `wave_frame_re`) and the charge carrier's
turn (`gturn`), so one definition of a corner serves both.

PROVED.

  1. `corner_phase`       At a corner the cosine of the frame's phase is `+1` for an
                          even number of `π`s and `-1` for an odd number: the
                          quasi-energy is `π` exactly at odd corner parity.
  2. `Phi_corner`         A corner's whole turn in one beat is `8` for each `π`.
     `origin_no_turn`     The origin does not turn. It is the one corner outside
                          Step 3's hypothesis `Phi k ≠ 0`.
     `corner_thirds`      At every other corner the three colours read together
                          hold exactly `1/3` and `2/3` (Step 3 applied).
     `corner_alone`       Read alone, the members of the one-`π` group hold
                          `1/2`, `1/2`, `0` after one frame: no single one holds a
                          third. The closed group is the object, not the lone word.
     `all_pi_lone_third`  At the all-`π` corner, which `sigma` fixes, the lone
                          word is its own group and holds `1/3`.
     `corner_alone_two_pi`, `corner_alone_all`
                          The two-`π` corners hold `1/2`, `1/4`, `1/4`; at every
                          corner with one or two `π`s a lone word misses `1/3`.
     `colour_bits_six_of_96`
                          Of the 96 ways to read a state as frame and beat bits,
                          six (the axis orders) give the walk's charges.
  3. `forced_iff`         With the corner bits as the three step bits and the beat
                          bit as the first weak bit, a word is allowed exactly
                          when its second weak bit is the beat read against the
                          corner's parity. The parity rule of Step 6 is the
                          walk's identity between corner parity and quasi-energy.
     `forced_charge`      The forced word's charge is the walk's read-moment
                          charge `b + |n|/3 - 1`.
     `reading_forced`     Of the 65,536 ways to give the sixteen states a second
                          weak bit, exactly one gives one generation's weak
                          isospin and hypercharge, and it is the forced one;
                          every one of them is walked by `search`
                          (`conformance/omega/SIXTEEN_FORCED1_RESULTS.md`).
  4. `squared_charge`     Summed squared charge, in units of `1/36`: the sixteen
                          `192`, the proton `36`, the neutron `24`. So the
                          sixteen is `16/3` of the proton and the neutron `2/3`
                          of it: squared charge gives the dark ratio and cannot
                          be a baryon's mass
                          (`conformance/unify/WORD_COST_RESULTS.md`, COMPARE).
     `third_per_word`     The sixteen's mean squared charge is `1/3` a word, and
                          so is the proton's.
     `locks_table_is_the_walks`
                          The hand table of `CIRISHolon.Locks` carries the walk's
                          own charge sum and squared charge.
     `squared_charge_group_read`
                          The same `192`, with each charge read as its group's
                          share at the read place.
  5. `forced_is_generation`, `reading_forced_sm`
                          The forced reading gives exactly one Standard Model
                          generation's `(4 T3, 12 Y)`, written by hand (`smGen`),
                          and it is the only reading that does.
     `sixteen_encodings_agree`
                          The allowed words and the hand table of `Locks` carry
                          one multiset of charges.

NOT IN THIS FILE. The upkeep of a held word (a run: `4.6192` for the sixteen
over the proton, the electron and the neutrino holding at zero rent on the
corner that does not turn), and which walk observable is the mass of a closed
set. `origin_no_turn` is why the upkeep reads zero there.
-/
import CIRISHolon.StraightLine

namespace CIRISHolon.Forced

open CIRISHolon.StraightLine

/-! ## 1. The corners and their phase -/

/-- A corner of the zone: each momentum `0` or `π`. -/
noncomputable def corner (n : Axis → Bool) : Axis → ℝ := fun a => if n a then Real.pi else 0

/-- How many of a corner's momenta are `π`. -/
def pis (n : Axis → Bool) : ℕ := (n 0).toNat + (n 1).toNat + (n 2).toNat

/-- **The quasi-energy at a corner.** The cosine of the frame's phase is `(-1)^|n|`:
    quasi-energy `0` at an even corner, `π` at an odd one. -/
theorem corner_phase (n : Axis → Bool) :
    frameCos (corner n 0) (corner n 1) (corner n 2) = (-1 : ℝ) ^ pis n := by
  simp only [frameCos, corner, pis]
  cases n 0 <;> cases n 1 <;> cases n 2 <;> simp [Real.cos_pi] <;> norm_num

/-! ## 2. The turn at a corner, and the thirds -/

/-- **A corner turns `8` for each `π`.** -/
theorem Phi_corner (n : Axis → Bool) : Phi (corner n) = 8 * (pis n : ℝ) := by
  rw [Phi_eq]
  simp only [corner, pis]
  cases n 0 <;> cases n 1 <;> cases n 2 <;> simp [Real.cos_pi] <;> norm_num

/-- **The origin does not turn.** -/
theorem origin_no_turn : Phi (corner fun _ => false) = 0 := by
  rw [Phi_corner]; simp [pis]

/-- Every corner but the origin turns. -/
theorem corner_turns (n : Axis → Bool) (h : pis n ≠ 0) : Phi (corner n) ≠ 0 := by
  rw [Phi_corner]
  have : (pis n : ℝ) ≠ 0 := by exact_mod_cast h
  positivity

/-- **Thirds at every corner that turns.** The three colours read together hold
    exactly `1/3` after one frame and `2/3` after two. -/
theorem corner_thirds (n : Axis → Bool) (h : pis n ≠ 0) :
    orbitShare (corner n) 5 = 1 / 3 ∧ orbitShare (corner n) 10 = 2 / 3 :=
  ⟨orbitShare_five _ (corner_turns n h), orbitShare_ten _ (corner_turns n h)⟩

/-- Every corner but the origin has a momentum `π`. -/
theorem pis_ne_zero_of_ne (n : Axis → Bool) (hn : n ≠ fun _ => false) : pis n ≠ 0 := by
  intro h
  apply hn
  unfold pis at h
  have h0 : n 0 = false := by cases e : n 0 <;> simp_all
  have h1 : n 1 = false := by cases e : n 1 <;> simp_all
  have h2 : n 2 = false := by cases e : n 2 <;> simp_all
  funext a
  fin_cases a
  · exact h0
  · exact h1
  · exact h2

/-- **The hypothesis of `corner_thirds` is met on seven of the walk's eight nodes**: every
    corner but the origin holds a third after one frame and two thirds after two. -/
theorem corner_thirds_seven (n : Axis → Bool) (hn : n ≠ fun _ => false) :
    orbitShare (corner n) 5 = 1 / 3 ∧ orbitShare (corner n) 10 = 2 / 3 :=
  corner_thirds n (pis_ne_zero_of_ne n hn)

/-- The corner with `π` on one axis only. -/
def oneAt (a : Axis) : Axis → Bool := fun b => decide (b = a)

/-- **No single member holds the third.** The three corners with one `π`, each
    read alone after one frame, hold `1/2`, `1/2` and `0`; their mean is the
    group's `1/3`. -/
theorem corner_alone :
    share (corner (oneAt 0)) 5 = 1 / 2 ∧ share (corner (oneAt 1)) 5 = 1 / 2 ∧
    share (corner (oneAt 2)) 5 = 0 := by
  refine ⟨?_, ?_, ?_⟩ <;>
  · unfold share
    rw [cum_five, Phi_corner]
    simp [corner, oneAt, pis, Real.cos_pi]
    try norm_num

/-- **The all-`π` corner: a lone word holds exactly a third.** At the corner with
    `π` on every axis, which `sigma` carries to itself, one word read alone after one
    frame holds `cum 5 = 8` of `Phi = 24`: exactly `1/3`. There the group of three
    colours is three copies of one word. -/
theorem all_pi_lone_third : share (corner fun _ => true) 5 = 1 / 3 := by
  unfold share
  rw [cum_five, Phi_corner]
  simp [corner, pis, Real.cos_pi]
  norm_num

/-- **The two-`π` corners, read alone.** After one frame the three corners with two
    `π`s hold `1/2`, `1/4` and `1/4`; their mean is the group's `1/3`. -/
theorem corner_alone_two_pi :
    share (corner fun a => decide (a ≠ 2)) 5 = 1 / 2 ∧
    share (corner fun a => decide (a ≠ 1)) 5 = 1 / 4 ∧
    share (corner fun a => decide (a ≠ 0)) 5 = 1 / 4 := by
  refine ⟨?_, ?_, ?_⟩ <;>
  · unfold share
    rw [cum_five, Phi_corner]
    simp [corner, pis, Real.cos_pi]
    try norm_num

/-- **No lone word holds a third at a corner whose colours are three.** At every
    corner with one or two `π`s, the corners whose `sigma`-orbit has three members,
    a word read alone after one frame does not hold `1/3`. -/
theorem corner_alone_all (n : Axis → Bool) (h : pis n = 1 ∨ pis n = 2) :
    share (corner n) 5 ≠ 1 / 3 := by
  unfold share
  rw [cum_five, Phi_corner]
  simp only [corner, pis] at h ⊢
  revert h
  cases n 0 <;> cases n 1 <;> cases n 2 <;> intro h <;> simp [Real.cos_pi] at h ⊢ <;> norm_num

/-! ## 3. The reading of the sixteen -/

/-- A state of the walk: the three corner bits and the beat bit. -/
abbrev State := Bool × Bool × Bool × Bool

/-- The corner's parity: `true` when the quasi-energy is `π` (`corner_phase`). -/
def odd (s : State) : Bool := xor s.1 (xor s.2.1 s.2.2.1)

/-- The second weak bit the walk gives: the beat read against the parity. -/
def forcedBit (s : State) : Bool := !(xor s.2.2.2 (odd s))

/-- The word of a state with a given second weak bit: the corner bits are the
    three step bits and the beat bit is the first weak bit. -/
def wordOf (s : State) (w2 : Bool) : Word := (s.1, s.2.1, s.2.2.1, s.2.2.2, w2)

/-- **The parity rule is the walk's.** A state's word is allowed exactly when its
    second weak bit is the forced one. -/
theorem forced_iff : ∀ (s : State) (w2 : Bool), Allowed (wordOf s w2) ↔ w2 = forcedBit s := by
  decide

/-- The corner of a state: its three corner bits. -/
def stateCorner (s : State) : Axis → Bool := ![s.1, s.2.1, s.2.2.1]

/-- **The parity is the quasi-energy.** A state's corner is odd exactly when the frame's
    phase there has cosine `-1`, quasi-energy `π` (joins `odd` to `corner_phase`). -/
theorem odd_iff_phase (s : State) :
    odd s = true ↔ frameCos (corner (stateCorner s) 0) (corner (stateCorner s) 1)
      (corner (stateCorner s) 2) = -1 := by
  rw [corner_phase]
  obtain ⟨a, b, c, d⟩ := s
  cases a <;> cases b <;> cases c <;> simp [odd, pis, stateCorner] <;> norm_num

/-- **The parity rule, read on the walk's quasi-energy.** A state's word is allowed exactly
    when its second weak bit is the beat read against whether the quasi-energy at its
    corner is `π`. -/
theorem forced_iff_phase (s : State) (w2 : Bool) :
    Allowed (wordOf s w2) ↔ w2 = !(xor s.2.2.2 (decide (frameCos (corner (stateCorner s) 0)
      (corner (stateCorner s) 1) (corner (stateCorner s) 2) = -1))) := by
  have h := odd_iff_phase s
  have e : decide (frameCos (corner (stateCorner s) 0) (corner (stateCorner s) 1)
      (corner (stateCorner s) 2) = -1) = odd s := by
    by_cases hc : frameCos (corner (stateCorner s) 0) (corner (stateCorner s) 1)
        (corner (stateCorner s) 2) = -1
    · rw [decide_eq_true hc]; exact (h.mpr hc).symm
    · rw [decide_eq_false hc]
      cases ho : odd s
      · rfl
      · exact absurd (h.mp ho) hc
  rw [forced_iff, e]
  rfl

/-- **The charge is the walk's.** Six times the forced word's charge is
    `6 b + 2 |n| - 6`: the read-moment charge `b + |n|/3 - 1`. -/
theorem forced_charge : ∀ s : State,
    charge6 (wordOf s (forcedBit s)) =
      6 * (s.2.2.2.toNat : ℤ) + 2 * ((s.1.toNat + s.2.1.toNat + s.2.2.1.toNat : ℕ) : ℤ) - 6 := by
  decide

/-- The sixteen states in a fixed order: state `i` has corner bits the low three
    bits of `i` and beat bit the fourth. -/
def stateAt (i : ℕ) : State := (i.testBit 0, i.testBit 1, i.testBit 2, i.testBit 3)

/-- The weak isospin and hypercharge of a state's word, as one number:
    `25 (isospin4 + 2) / 2 + (hyper12 + 12)`. Distinct pairs get distinct numbers. -/
def bin (s : State) (w2 : Bool) : ℕ :=
  25 * ((isospin4 (wordOf s w2) + 2) / 2).toNat + (hyper12 (wordOf s w2) + 12).toNat

/-- For each of the sixteen states in order: its number with the second weak bit
    on, with it off, and its forced bit. -/
def table : List (ℕ × ℕ × Bool) :=
  [(6, 25, true), (10, 29, false), (10, 29, false), (14, 33, true), (10, 29, false),
   (14, 33, true), (14, 33, true), (18, 37, false), (37, 56, false), (41, 60, true),
   (41, 60, true), (45, 64, false), (41, 60, true), (45, 64, false), (45, 64, false),
   (49, 68, true)]

/-- The table is the states' own numbers and forced bits. -/
theorem table_eq :
    table = (List.range 16).map
      (fun i => (bin (stateAt i) true, bin (stateAt i) false, forcedBit (stateAt i))) := by
  decide

/-- The census of an assignment: each state adds `17 ^` its number. Sixteen states,
    base seventeen: two assignments have the same census exactly when their words
    carry the same weak isospin and hypercharge with the same multiplicities. -/
def censusL : List (ℕ × ℕ × Bool) → List Bool → ℕ
  | (t, f, _) :: ws, b :: bs => 17 ^ (if b then t else f) + censusL ws bs
  | _, _ => 0

/-- The forced assignment. -/
def forcedL (ws : List (ℕ × ℕ × Bool)) : List Bool := ws.map (fun w => w.2.2)

/-- The census of one generation, as the forced assignment gives it. -/
def target : ℕ :=
  16821015962606962206074713159384913289224451293208196023279953122117833756473616

theorem target_eq : censusL table (forcedL table) = target := by decide

/-- Walk every assignment, state by state: true when every assignment that
    reaches the generation's census is the forced one. -/
def search : List (ℕ × ℕ × Bool) → ℕ → Bool → Bool
  | [], acc, same => acc != target || same
  | (t, f, fb) :: ws, acc, same =>
      search ws (acc + 17 ^ t) (same && fb) && search ws (acc + 17 ^ f) (same && !fb)

theorem search_spec : ∀ (ws : List (ℕ × ℕ × Bool)) (acc : ℕ) (same : Bool),
    search ws acc same = true → ∀ bs : List Bool, bs.length = ws.length →
      acc + censusL ws bs = target → same = true ∧ bs = forcedL ws
  | [], acc, same, h, bs, hl, hc => by
    have hb : bs = [] := List.length_eq_zero_iff.mp (by simpa using hl)
    subst hb
    simp only [censusL, Nat.add_zero] at hc
    simp only [search, Bool.or_eq_true, bne_iff_ne, ne_eq] at h
    rcases h with h | h
    · exact absurd hc h
    · exact ⟨h, rfl⟩
  | (t, f, fb) :: ws, acc, same, h, bs, hl, hc => by
    match bs, hl, hc with
    | [], hl, _ => simp at hl
    | b :: bs', hl, hc =>
      simp only [search, Bool.and_eq_true] at h
      have hl' : bs'.length = ws.length := by simpa using hl
      cases b with
      | true =>
        have hc' : (acc + 17 ^ t) + censusL ws bs' = target := by
          simpa [censusL, Nat.add_assoc] using hc
        obtain ⟨hs, hb⟩ := search_spec ws _ _ h.1 bs' hl' hc'
        simp only [Bool.and_eq_true] at hs
        exact ⟨hs.1, by rw [hb]; simp [forcedL, hs.2]⟩
      | false =>
        have hc' : (acc + 17 ^ f) + censusL ws bs' = target := by
          simpa [censusL, Nat.add_assoc] using hc
        obtain ⟨hs, hb⟩ := search_spec ws _ _ h.2 bs' hl' hc'
        simp only [Bool.and_eq_true, Bool.not_eq_true'] at hs
        exact ⟨hs.1, by rw [hb]; simp [forcedL, hs.2]⟩

set_option maxRecDepth 1000000 in
theorem search_all : search table 0 true = true := by decide +kernel

/-- **The reading is forced.** Of the 65,536 ways to give the sixteen states a
    second weak bit, the only one whose words carry one generation's weak isospin
    and hypercharge, counted with multiplicity, is the forced one
    (`conformance/omega/SIXTEEN_FORCED1_RESULTS.md`). -/
theorem reading_forced (bs : List Bool) (hl : bs.length = 16)
    (h : censusL table bs = target) : bs = forcedL table :=
  (search_spec table 0 true search_all bs (by rw [hl]; rfl) (by rw [Nat.zero_add]; exact h)).2

/-- An identification of a walk state with a word's three frame bits and its beat
    bit: an axis order `σ`, a complement on each frame bit, a flip of the beat bit. -/
abbrev Ident := Equiv.Perm (Fin 3) × (Fin 3 → Bool) × Bool

/-- Six times the charge a state gets under an identification. -/
def identCharge6 (x : Ident) (s : State) : ℤ :=
  let n : Fin 3 → Bool := fun i => match i with | 0 => s.1 | 1 => s.2.1 | 2 => s.2.2.1
  charge6 (xor (n (x.1 0)) (x.2.1 0), xor (n (x.1 1)) (x.2.1 1), xor (n (x.1 2)) (x.2.1 2),
    xor s.2.2.2 x.2.2, false)

set_option maxRecDepth 100000 in
/-- **Six of ninety-six** (paper 5, What the walk forces (i)). Of the 96 ways to read a
    state's corner and sector as three frame bits and a beat bit, exactly six give
    every one of the sixteen states the walk's read-moment charge `b + |n|/3 - 1`:
    the six axis orders, with no complement and no flip. -/
theorem colour_bits_six_of_96 :
    Fintype.card Ident = 96 ∧
    (Finset.univ.filter fun x : Ident => ∀ s : State,
      identCharge6 x s = 6 * (s.2.2.2.toNat : ℤ)
        + 2 * ((s.1.toNat + s.2.1.toNat + s.2.2.1.toNat : ℕ) : ℤ) - 6).card = 6 := by
  decide

/-! ## 4. Squared charge: the sixteen, the proton, the neutron -/

/-- The up word of a colour (`m = 2`, beat bit on): charge `2/3`. -/
def up (c : Fin 3) : Word :=
  wordOf (c ≠ 0, c ≠ 1, c ≠ 2, true) (forcedBit (c ≠ 0, c ≠ 1, c ≠ 2, true))

/-- The down word of a colour (`m = 2`, beat bit off): charge `-1/3`. -/
def down (c : Fin 3) : Word :=
  wordOf (c ≠ 0, c ≠ 1, c ≠ 2, false) (forcedBit (c ≠ 0, c ≠ 1, c ≠ 2, false))

theorem up_down_charge : ∀ c : Fin 3, charge6 (up c) = 4 ∧ charge6 (down c) = -2 := by
  decide

set_option maxRecDepth 100000 in
set_option maxHeartbeats 4000000 in
/-- **Squared charge**, in units of `1/36`: the sixteen `192`; a proton (two ups
    and a down, one of each colour) `36`; a neutron `24`. -/
theorem squared_charge :
    (∑ w ∈ Finset.univ.filter (fun w : Word => Allowed w), charge6 w ^ 2) = 192 ∧
    charge6 (up 0) ^ 2 + charge6 (up 1) ^ 2 + charge6 (down 2) ^ 2 = 36 ∧
    charge6 (up 0) ^ 2 + charge6 (down 1) ^ 2 + charge6 (down 2) ^ 2 = 24 := by
  decide

/-- **The squared weak isospin of the sixteen** (paper 5, Thm gen (d)): in units of
    `1/16`, the sixteen's `T3²` sums to `32`, so `Σ T3² = 2`. -/
theorem isospin_sq_sum :
    (∑ w ∈ Finset.univ.filter (fun w : Word => Allowed w), isospin4 w ^ 2) = 32 := by
  decide

/-- **The dark ratio and the neutron, as squared charge.** The sixteen is `16/3`
    of the proton; the neutron is `2/3` of it. -/
theorem dark_ratio_and_neutron : (192 : ℚ) / 36 = 16 / 3 ∧ (24 : ℚ) / 36 = 2 / 3 := by
  norm_num

/-- **A third a word.** The sixteen's mean squared charge is `1/3` a word, and
    the proton's three words have the same mean. -/
theorem third_per_word : (192 : ℚ) / 36 / 16 = 1 / 3 ∧ (36 : ℚ) / 36 / 3 = 1 / 3 := by
  norm_num

/-- **The hand table is the walk's words.** The sixteen's charges written by hand
    in `CIRISHolon.Locks` (`sixteen`) sum and square-sum to the walk's own words:
    charge `0` (in units of `1/6`) and squared charge `16/3` (in units of `1/36`). -/
theorem locks_table_is_the_walks :
    Locks.total (fun q _ _ => q)
        = ((∑ w ∈ Finset.univ.filter (fun w : Word => Allowed w), charge6 w : ℤ) : ℚ) / 6 ∧
    Locks.total (fun q _ _ => q * q)
        = ((∑ w ∈ Finset.univ.filter (fun w : Word => Allowed w), charge6 w ^ 2 : ℤ) : ℚ) / 36 := by
  rw [Locks.sixteen_charge, Locks.sixteen_charge_sq, charge_sums_vanish.1, squared_charge.1]
  norm_num

/-- **The sixteen's squared charge, read as groups.** Writing each word's charge as
    its beat bit plus its group's share at the read place minus one
    (`charge_is_read_place`), the sixteen's summed squared charge in units of `1/36`
    is `192`, at every momentum that turns: `16/3` of the proton's `36`. -/
theorem squared_charge_group_read (k : Axis → ℝ) (hk : Phi k ≠ 0) :
    (∑ w ∈ Finset.univ.filter (fun w : Word => Allowed w),
      (6 * ((w.2.2.2.1.toNat : ℝ) + orbitShare k (5 * stepCount w) - 1)) ^ 2) = 192 := by
  have hw : ∀ w : Word,
      (6 * ((w.2.2.2.1.toNat : ℝ) + orbitShare k (5 * stepCount w) - 1)) ^ 2
        = ((charge6 w : ℤ) : ℝ) ^ 2 := fun w => by rw [charge_is_read_place k hk w]
  simp_rw [hw]
  exact_mod_cast squared_charge.1

/-! ## 5. The sixteen against the Standard Model, and its three encodings -/

/-- The weak isospin (`4 T3`) and hypercharge (`12 Y`) of the sixteen states, the
    state `i` given the second weak bit `bs[i]`. -/
def qnList (bs : List Bool) : List (ℤ × ℤ) :=
  ((List.range 16).zip bs).map fun ib =>
    (isospin4 (wordOf (stateAt ib.1) ib.2), hyper12 (wordOf (stateAt ib.1) ib.2))

/-- **One generation of the Standard Model**, written by hand from the textbook
    table, not from the walk: `(4 T3, 12 Y)` of the left-handed fields and of the
    conjugates of the right-handed ones, with `Q = T3 + Y`. The quark doublet in
    three colours, the up and down antiquarks in three colours, the lepton
    doublet, the positron, the antineutrino. -/
def smGen : Multiset (ℤ × ℤ) :=
  ↑([(2, 2), (2, 2), (2, 2), (-2, 2), (-2, 2), (-2, 2),
    (0, -8), (0, -8), (0, -8), (0, 4), (0, 4), (0, 4),
    (2, -6), (-2, -6), (0, 12), (0, 0)] : List (ℤ × ℤ))

set_option maxRecDepth 100000 in
/-- **The forced reading is one generation.** The walk's forced assignment gives
    the sixteen states exactly the Standard Model generation's weak isospins and
    hypercharges, with multiplicity. -/
theorem forced_is_generation : (qnList (forcedL table) : Multiset (ℤ × ℤ)) = smGen := by
  decide

/-- The code the census gives a pair `(4 T3, 12 Y)`. -/
def qnCode (p : ℤ × ℤ) : ℕ := 17 ^ (25 * ((p.1 + 2) / 2).toNat + (p.2 + 12).toNat)

theorem censusL_map (is : List ℕ) (bs : List Bool) :
    censusL (is.map fun i => (bin (stateAt i) true, bin (stateAt i) false, forcedBit (stateAt i))) bs
      = ((is.zip bs).map fun ib => qnCode
          (isospin4 (wordOf (stateAt ib.1) ib.2), hyper12 (wordOf (stateAt ib.1) ib.2))).sum := by
  induction is generalizing bs with
  | nil => cases bs <;> rfl
  | cons i is ih =>
    cases bs with
    | nil => rfl
    | cons b bs =>
      simp only [List.map_cons, List.zip_cons_cons, List.sum_cons, censusL, ih]
      cases b <;> rfl

/-- The census of an assignment is the sum of the codes of its sixteen pairs. -/
theorem censusL_eq (bs : List Bool) : censusL table bs = ((qnList bs).map qnCode).sum := by
  rw [table_eq, censusL_map, qnList, List.map_map]
  rfl

/-- **The reading is forced, against the Standard Model.** Of the 65,536 ways to give
    the sixteen states a second weak bit, the only one whose weak isospins and
    hypercharges are one Standard Model generation, `smGen`, written by hand, is the
    forced one. -/
theorem reading_forced_sm (bs : List Bool) (hl : bs.length = 16)
    (h : (qnList bs : Multiset (ℤ × ℤ)) = smGen) : bs = forcedL table := by
  apply reading_forced bs hl
  rw [censusL_eq, ← target_eq, censusL_eq]
  have := congrArg (fun m : Multiset (ℤ × ℤ) => (m.map qnCode).sum)
    (h.trans forced_is_generation.symm)
  simpa using this

set_option maxRecDepth 100000 in
/-- **The forced states are the allowed words.** The sixteen states with their
    forced second weak bit are exactly the sixteen words of `StraightLine`'s parity
    rule, each once. -/
theorem forced_words_are_allowed :
    ((List.range 16).map fun i => wordOf (stateAt i) (forcedBit (stateAt i))).toFinset
      = Finset.univ.filter (fun w : Word => Allowed w) ∧
    ((List.range 16).map fun i => wordOf (stateAt i) (forcedBit (stateAt i))).Nodup := by
  decide

/-- The charges of `Locks.sixteen`, each repeated by its count. -/
def locksCharges : List ℚ := Locks.sixteen.flatMap fun w => List.replicate w.1.num.toNat w.2.1

set_option maxRecDepth 100000 in
/-- **The three encodings of the sixteen agree.** The charges of the allowed words,
    the charges of the forced states (`forced_words_are_allowed`) and the hand table
    `Locks.sixteen` are one multiset of sixteen charges. -/
theorem sixteen_encodings_agree :
    ((Finset.univ.filter (fun w : Word => Allowed w)).val.map fun w => (charge6 w : ℚ) / 6)
      = (locksCharges : Multiset ℚ) := by
  decide +kernel

/-! ## Paper 5's remaining finite statements -/

/-- The number of weak bits on, paper 5's `n = w₁ + w₂`. -/
def weakCount (w : Word) : ℕ := w.2.2.2.1.toNat + w.2.2.2.2.toNat

/-- **Every pattern of frames before a read is a run from a start** (paper 5,
    Lemma l:interval). `frameRun p m` is the set of the `m` frames from `p` on, cyclically. -/
def frameRun (p : Fin 3) (m : Fin 4) : Fin 3 → Bool := fun i => decide ((i - p : Fin 3).val < m.val)

set_option maxRecDepth 100000 in
theorem pattern_is_run :
    (∀ s : Fin 3 → Bool, ∃ p : Fin 3, ∃ m : Fin 4, frameRun p m = s ∧
      m.val = (s 0).toNat + (s 1).toNat + (s 2).toNat) ∧
    (∀ (p p' : Fin 3) (m : Fin 4), (m = 1 ∨ m = 2) → frameRun p m = frameRun p' m → p = p') ∧
    (∀ p : Fin 3, frameRun p 0 = frameRun 0 0 ∧ frameRun p 3 = frameRun 0 3) ∧
    (∀ (p : Fin 3) (m : Fin 4) (i : Fin 3), frameRun (p + 1) m i = frameRun p m (i - 1)) := by
  refine ⟨by decide, by decide, by decide, by decide⟩

set_option maxRecDepth 100000 in
set_option maxHeartbeats 4000000 in
/-- **The charge of Baez and Huerta's code** (paper 5, Prop. p:bh). With
    `(u, d, r, g, b) = (w₁, w₂, 1 - s₁, 1 - s₂, 1 - s₃)`, six times the charge is
    `6 u - 2 (r + g + b)`, and a word is allowed exactly when its grade `(3 - m) + n` is
    even. -/
theorem bh_charge :
    (∀ w : Word, charge6 w = 6 * (w.2.2.2.1.toNat : ℤ)
      - 2 * ((1 - (w.1.toNat : ℤ)) + (1 - (w.2.1.toNat : ℤ)) + (1 - (w.2.2.1.toNat : ℤ)))) ∧
    (∀ w : Word, Allowed w ↔ Even ((3 - stepCount w) + weakCount w)) := by
  refine ⟨by decide, by decide⟩

/-- Sum over the allowed words of a real function, written out. -/
theorem sum_allowed (f : Word → ℝ) :
    (∑ w ∈ Finset.univ.filter (fun w : Word => Allowed w), f w) =
      ∑ w : Word, if Allowed w then f w else 0 := by
  rw [Finset.sum_filter]

/-- **One condition for the abelian anomalies** (paper 5, Prop. p:affine). For
    `Y = α m + β n + γ` and `L = 3 α + 2 β + 2 γ`: `Σ Y = 8 L`, over the doublets `4 L`,
    over the coloured words `6 L`, and `L = 0` gives `Σ Y³ = 0`; so (A1) to (A4) hold
    together exactly when `L = 0`. -/
theorem anomalies_affine (α β γ : ℝ) :
    let Y : Word → ℝ := fun w => α * (stepCount w : ℝ) + β * (weakCount w : ℝ) + γ
    let L := 3 * α + 2 * β + 2 * γ
    (∑ w ∈ Finset.univ.filter (fun w : Word => Allowed w), Y w) = 8 * L ∧
    (∑ w ∈ Finset.univ.filter (fun w : Word => Allowed w ∧ isospin4 w ≠ 0), Y w) = 4 * L ∧
    (∑ w ∈ Finset.univ.filter
      (fun w : Word => Allowed w ∧ stepCount w ≠ 0 ∧ stepCount w ≠ 3), Y w) = 6 * L ∧
    (L = 0 → (∑ w ∈ Finset.univ.filter (fun w : Word => Allowed w), Y w ^ 3) = 0) ∧
    (((∑ w ∈ Finset.univ.filter (fun w : Word => Allowed w), Y w ^ 3) = 0 ∧
      (∑ w ∈ Finset.univ.filter (fun w : Word => Allowed w), Y w) = 0 ∧
      (∑ w ∈ Finset.univ.filter (fun w : Word => Allowed w ∧ isospin4 w ≠ 0), Y w) = 0 ∧
      (∑ w ∈ Finset.univ.filter
        (fun w : Word => Allowed w ∧ stepCount w ≠ 0 ∧ stepCount w ≠ 3), Y w) = 0) ↔ L = 0) := by
  intro Y L
  have h1 : (∑ w ∈ Finset.univ.filter (fun w : Word => Allowed w), Y w) = 8 * L := by
    simp only [Finset.sum_filter, Fintype.sum_prod_type, Fintype.sum_bool]
    simp only [Y, L, stepCount,
      weakCount, Allowed, sg, isospin4]
    norm_num
    ring
  have h2 : (∑ w ∈ Finset.univ.filter (fun w : Word => Allowed w ∧ isospin4 w ≠ 0), Y w)
      = 4 * L := by
    simp only [Finset.sum_filter, Fintype.sum_prod_type, Fintype.sum_bool]
    simp only [Y, L, stepCount,
      weakCount, Allowed, sg, isospin4]
    norm_num
    ring
  have h3 : (∑ w ∈ Finset.univ.filter
      (fun w : Word => Allowed w ∧ stepCount w ≠ 0 ∧ stepCount w ≠ 3), Y w) = 6 * L := by
    simp only [Finset.sum_filter, Fintype.sum_prod_type, Fintype.sum_bool]
    simp only [Y, L, stepCount,
      weakCount, Allowed, sg, isospin4]
    norm_num
    ring
  have h4 : L = 0 → (∑ w ∈ Finset.univ.filter (fun w : Word => Allowed w), Y w ^ 3) = 0 := by
    intro hL
    have hγ : γ = -(3 * α + 2 * β) / 2 := by simp only [L] at hL; linarith
    simp only [Finset.sum_filter, Fintype.sum_prod_type, Fintype.sum_bool]
    simp only [Y, stepCount,
      weakCount, Allowed, sg, isospin4]
    norm_num
    rw [hγ]
    ring
  refine ⟨h1, h2, h3, h4, ?_, ?_⟩
  · rintro ⟨-, hs, -, -⟩
    rw [h1] at hs
    linarith
  · intro hL
    exact ⟨h4 hL, by rw [h1, hL]; ring, by rw [h2, hL]; ring, by rw [h3, hL]; ring⟩

/-- **The constant is a centring** (paper 5, Prop. p:centre). With `Q_c = b + m/3 + c` and
    `Y_c = m/3 + n/2 + c`: `Σ Q_c = Σ Y_c = 16 (c + 1)`, the doublet and coloured sums of
    `Y_c` are `8 (c + 1)` and `12 (c + 1)`, `Σ Y_c³ = 2 (c + 1) (8 (c + 1)² + 5)`, the mean
    read time is `1`, and each of (A1) to (A4) alone holds exactly when `c = -1`. -/
theorem centring (c : ℝ) :
    let Q : Word → ℝ := fun w => (w.2.2.2.1.toNat : ℝ) + (stepCount w : ℝ) / 3 + c
    let Y : Word → ℝ := fun w => (stepCount w : ℝ) / 3 + (weakCount w : ℝ) / 2 + c
    (∑ w ∈ Finset.univ.filter (fun w : Word => Allowed w), Q w) = 16 * (c + 1) ∧
    (∑ w ∈ Finset.univ.filter (fun w : Word => Allowed w), Y w) = 16 * (c + 1) ∧
    (∑ w ∈ Finset.univ.filter (fun w : Word => Allowed w ∧ isospin4 w ≠ 0), Y w)
      = 8 * (c + 1) ∧
    (∑ w ∈ Finset.univ.filter
      (fun w : Word => Allowed w ∧ stepCount w ≠ 0 ∧ stepCount w ≠ 3), Y w) = 12 * (c + 1) ∧
    (∑ w ∈ Finset.univ.filter (fun w : Word => Allowed w), Y w ^ 3)
      = 2 * (c + 1) * (8 * (c + 1) ^ 2 + 5) ∧
    (∑ w ∈ Finset.univ.filter (fun w : Word => Allowed w),
      ((w.2.2.2.1.toNat : ℝ) + (stepCount w : ℝ) / 3)) / 16 = 1 ∧
    ((∑ w ∈ Finset.univ.filter (fun w : Word => Allowed w), Y w ^ 3) = 0 ↔ c = -1) ∧
    ((∑ w ∈ Finset.univ.filter (fun w : Word => Allowed w), Y w) = 0 ↔ c = -1) ∧
    ((∑ w ∈ Finset.univ.filter (fun w : Word => Allowed w ∧ isospin4 w ≠ 0), Y w) = 0
      ↔ c = -1) ∧
    ((∑ w ∈ Finset.univ.filter
      (fun w : Word => Allowed w ∧ stepCount w ≠ 0 ∧ stepCount w ≠ 3), Y w) = 0 ↔ c = -1) := by
  intro Q Y
  have hQ : (∑ w ∈ Finset.univ.filter (fun w : Word => Allowed w), Q w) = 16 * (c + 1) := by
    simp only [Finset.sum_filter, Fintype.sum_prod_type, Fintype.sum_bool]
    simp only [Q, stepCount,
      Allowed, sg]
    norm_num
    ring
  have hY : (∑ w ∈ Finset.univ.filter (fun w : Word => Allowed w), Y w) = 16 * (c + 1) := by
    simp only [Finset.sum_filter, Fintype.sum_prod_type, Fintype.sum_bool]
    simp only [Y, stepCount,
      weakCount, Allowed, sg]
    norm_num
    ring
  have hD : (∑ w ∈ Finset.univ.filter (fun w : Word => Allowed w ∧ isospin4 w ≠ 0), Y w)
      = 8 * (c + 1) := by
    simp only [Finset.sum_filter, Fintype.sum_prod_type, Fintype.sum_bool]
    simp only [Y, stepCount,
      weakCount, Allowed, sg, isospin4]
    norm_num
    ring
  have hC : (∑ w ∈ Finset.univ.filter
      (fun w : Word => Allowed w ∧ stepCount w ≠ 0 ∧ stepCount w ≠ 3), Y w) = 12 * (c + 1) := by
    simp only [Finset.sum_filter, Fintype.sum_prod_type, Fintype.sum_bool]
    simp only [Y, stepCount,
      weakCount, Allowed, sg]
    norm_num
    ring
  have hY3 : (∑ w ∈ Finset.univ.filter (fun w : Word => Allowed w), Y w ^ 3)
      = 2 * (c + 1) * (8 * (c + 1) ^ 2 + 5) := by
    simp only [Finset.sum_filter, Fintype.sum_prod_type, Fintype.sum_bool]
    simp only [Y, stepCount,
      weakCount, Allowed, sg]
    norm_num
    ring
  have ht : (∑ w ∈ Finset.univ.filter (fun w : Word => Allowed w),
      ((w.2.2.2.1.toNat : ℝ) + (stepCount w : ℝ) / 3)) / 16 = 1 := by
    simp only [Finset.sum_filter, Fintype.sum_prod_type, Fintype.sum_bool]
    simp only [stepCount,
      Allowed, sg]
    norm_num
  refine ⟨hQ, hY, hD, hC, hY3, ht, ?_, ?_, ?_, ?_⟩
  · rw [hY3]
    constructor
    · intro h
      have hpos : 0 < 8 * (c + 1) ^ 2 + 5 := by positivity
      rcases mul_eq_zero.mp h with h' | h'
      · rcases mul_eq_zero.mp h' with h'' | h''
        · norm_num at h''
        · linarith
      · linarith
    · intro h; rw [h]; ring
  · rw [hY]; constructor <;> intro h <;> [linarith; (rw [h]; ring)]
  · rw [hD]; constructor <;> intro h <;> [linarith; (rw [h]; ring)]
  · rw [hC]; constructor <;> intro h <;> [linarith; (rw [h]; ring)]

end CIRISHolon.Forced
