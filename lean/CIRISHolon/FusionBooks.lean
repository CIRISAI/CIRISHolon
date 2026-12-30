/-
CIRISHolon.FusionBooks: the books of a nuclear reaction, on the walk's sixteen words.

The kernel keeps four whole numbers on each side of a reaction (`engine/kernel/briefs/FUSE.md`): the closed sets,
the words, the beat bits and the colour places. A reaction closes when the four are equal on both sides. This file
says what the four give, on the library's own states and words (`Forced.State`, `Forced.wordOf`, `Forced.forcedBit`,
`StraightLine.charge6`, `isospin4`, `hyper12`, `stepSum`).

The reading. A state is three corner bits and a beat bit. Its places are how many corner bits are on. No place: the
electron and the neutrino. One: an antiquark. Two: a quark. Three: the antineutrino and the positron. A side is a list
of states. A list is chosen over a multiset because atoms are built by repeating and joining lists. The order carries
nothing: `books_perm`.

The closed sets are counted here through their quark words: a closed set holds three, so a side of atoms with `3 A`
quark words holds `A` sets.

PROVED.

  1. `charge_of_books`       Six times the charge of any side is `6 beats + 2 places - 6 words`.
  2. `generation_with_bl`    The sixteen words carry `(4 T3, 12 Y, 3 (B - L))` of one generation, written by hand
                             (`smGenBL`), with multiplicity. The third entry is the walk's step sum.
     `bl_of_books`           The step sum of any side is `2 places - 3 words`.
  3. `baryon_less_lepton`    On every state the step sum is three times the baryon number less three times the lepton
                             number.
     `counts_of_books`       On a side with no antiquark word, the quark words, the words and the places give the
                             lepton words and the antilepton words.
     `books_give_all`        Two such sides with the same four books have the same charge, baryon number, lepton
                             number, lepton words and antilepton words.
  4. `atom_books`            An atom `(Z, A)` holds `3 A` quark words, `3 A + Z` words, `A + Z` beat bits and `6 A`
                             places, and its charge is `0`, for all `Z ≤ A`.
  5. `hydrogen_to_helium`, `helium_to_carbon`, `carbon_to_oxygen`
                             The books of these reactions are equal on both sides.
     `no_neutrinos_refused`  Without its neutrinos the helium has the charge of four hydrogens and two words fewer.
     `electrons_refused`     With two electrons in the neutrinos' place the first book that differs is the beat bits.
     `proton_to_light_refused`, `proton_to_pairs_refused`
                             A hydrogen against light particles: the charge is equal and the quark words are not.
                             Against two positrons and two electrons the quark words are the one book that differs.
  6. `weak_step`             An up and an electron against the down of the same colour and a neutrino: the same words,
                             beat bits, places, weak isospin and hypercharge.
     `pair_books`, `pair_added`
                             A word and its complement hold two words, one beat bit, three places and no charge. So a
                             pair made or unmade moves the books and not the charge.

WHAT IT DOES NOT GIVE.
  The books are counts. Nothing here says that a reaction whose books close happens, or how often, or that the walk
  forbids one whose books differ.
  Baryon and lepton number are the textbook's assignment to the generation's fields, tied to the walk's words by the
  table `smGenBL`. They are not derived from the walk here.
  No quark word is tested for closing with two others: the count of quark words is not a proof that they close.
  There is no energy here. The kernel takes it from declared masses.
-/
import CIRISHolon.Forced

namespace CIRISHolon.FusionBooks

open CIRISHolon.StraightLine CIRISHolon.Forced

/-! ## 1. The books of a side, and the charge from three of them -/

/-- The colour places of a state: how many of its three corner bits are on. -/
def places (s : State) : ℕ := s.1.toNat + s.2.1.toNat + s.2.2.1.toNat

/-- The beat bit of a state, as a number. -/
def beat (s : State) : ℕ := s.2.2.2.toNat

/-- The words of a side. -/
def words (l : List State) : ℕ := l.length

/-- The beat bits of a side. -/
def beats (l : List State) : ℕ := (l.map beat).sum

/-- The colour places of a side. -/
def placesSum (l : List State) : ℕ := (l.map places).sum

/-- The quark words of a side: the states with two places. -/
def quarks (l : List State) : ℕ := l.countP fun s => places s = 2

/-- The four books of a side: quark words (three to a closed set), words, beat bits, places. -/
def books (l : List State) : ℕ × ℕ × ℕ × ℕ := (quarks l, words l, beats l, placesSum l)

/-- Six times the charge of a side: the sum over its words. -/
def charge (l : List State) : ℤ := (l.map fun s => charge6 (wordOf s (forcedBit s))).sum

/-- **The charge from three books.** `forced_charge` summed over a side. -/
theorem charge_of_books (l : List State) :
    (l.map fun s => charge6 (wordOf s (forcedBit s))).sum
      = 6 * (beats l : ℤ) + 2 * (placesSum l : ℤ) - 6 * (words l : ℤ) := by
  induction l with
  | nil => rfl
  | cons s l ih =>
    have h := forced_charge s
    simp only [beats, placesSum, words, places, beat, List.map_cons, List.sum_cons,
      List.length_cons] at ih ⊢
    push_cast at ih h ⊢
    rw [ih, h]
    ring

/-- The order of a side carries nothing. -/
theorem books_perm {l m : List State} (h : l.Perm m) : books l = books m := by
  simp only [books, quarks, words, beats, placesSum, h.countP_eq, h.length_eq,
    (h.map beat).sum_eq, (h.map places).sum_eq]

/-- The books of two sides together are the sums. -/
theorem books_append (l m : List State) : books (l ++ m) = books l + books m := by
  simp [books, quarks, words, beats, placesSum]

/-- The charge of two sides together is the sum. -/
theorem charge_append (l m : List State) : charge (l ++ m) = charge l + charge m := by
  simp [charge]

/-! ## 2. Baryon number less lepton number is the walk's step sum -/

/-- **One generation with `B - L`**, written by hand from the textbook table, not from the walk:
    `(4 T3, 12 Y, 3 (B - L))` of the sixteen left-handed fields. The quark doublet in three colours, the up and
    the down antiquarks in three colours, the lepton doublet, the positron, the antineutrino. -/
def smGenBL : Multiset (ℤ × ℤ × ℤ) :=
  ↑([(2, 2, 1), (2, 2, 1), (2, 2, 1), (-2, 2, 1), (-2, 2, 1), (-2, 2, 1),
    (0, -8, -1), (0, -8, -1), (0, -8, -1), (0, 4, -1), (0, 4, -1), (0, 4, -1),
    (2, -6, -3), (-2, -6, -3), (0, 12, 3), (0, 0, 3)] : List (ℤ × ℤ × ℤ))

/-- Its first two entries are the library's hand table `Forced.smGen`. -/
theorem smGenBL_smGen : smGenBL.map (fun t => (t.1, t.2.1)) = smGen := rfl

/-- `stateAt` lists every state once. -/
theorem stateAt_all :
    (((List.range 16).map stateAt : List State) : Multiset State) = Finset.univ.val := by
  decide

/-- **The sixteen words carry the generation's `B - L`.** The weak isospin, the hypercharge and the step sum of
    the sixteen forced words are the hand table, with multiplicity. -/
theorem generation_with_bl :
    (((List.range 16).map fun i =>
      (isospin4 (wordOf (stateAt i) (forcedBit (stateAt i))),
        hyper12 (wordOf (stateAt i) (forcedBit (stateAt i))),
        stepSum (wordOf (stateAt i) (forcedBit (stateAt i)))) : List (ℤ × ℤ × ℤ)) :
      Multiset (ℤ × ℤ × ℤ)) = smGenBL := by
  decide

/-- The step sum of a state's word is twice its places less three. -/
theorem stepSum_state : ∀ s : State,
    stepSum (wordOf s (forcedBit s)) = 2 * (places s : ℤ) - 3 := by
  decide

/-- **`B - L` from two books.** Three times the baryon number less the lepton number of a side is
    `2 places - 3 words`. -/
theorem bl_of_books (l : List State) :
    (l.map fun s => stepSum (wordOf s (forcedBit s))).sum
      = 2 * (placesSum l : ℤ) - 3 * (words l : ℤ) := by
  induction l with
  | nil => rfl
  | cons s l ih =>
    simp only [placesSum, words, List.map_cons, List.sum_cons, List.length_cons] at ih ⊢
    push_cast at ih ⊢
    rw [ih, stepSum_state]
    ring

/-! ## 3. Baryon number and lepton number apart -/

/-- Three times the baryon number of a state, by the textbook: a quark `1`, an antiquark `-1`, else `0`. -/
def threeB (s : State) : ℤ := if places s = 2 then 1 else if places s = 1 then -1 else 0

/-- The lepton number of a state, by the textbook: a lepton `1`, an antilepton `-1`, else `0`. -/
def lep (s : State) : ℤ := if places s = 0 then 1 else if places s = 3 then -1 else 0

/-- The lepton words of a side: the states with no place. -/
def leptons (l : List State) : ℕ := l.countP fun s => places s = 0

/-- The antilepton words of a side: the states with three places. -/
def antileptons (l : List State) : ℕ := l.countP fun s => places s = 3

/-- **The step sum is `3 B - 3 L`** on every state. -/
theorem baryon_less_lepton : ∀ s : State,
    threeB s - 3 * lep s = stepSum (wordOf s (forcedBit s)) := by
  decide

/-- A side with no antiquark word, counted by kind. -/
theorem counts_add (l : List State) (h : ∀ s ∈ l, places s ≠ 1) :
    words l = quarks l + leptons l + antileptons l ∧
    placesSum l = 2 * quarks l + 3 * antileptons l ∧
    (l.map threeB).sum = (quarks l : ℤ) ∧
    (l.map lep).sum = (leptons l : ℤ) - (antileptons l : ℤ) := by
  induction l with
  | nil => exact ⟨rfl, rfl, rfl, rfl⟩
  | cons s l ih =>
    obtain ⟨h1, h2, h3, h4⟩ := ih fun t ht => h t (List.mem_cons_of_mem _ ht)
    have hk : ∀ t : State, places t ≠ 1 → places t = 0 ∨ places t = 2 ∨ places t = 3 := by decide
    have hs := hk s (h s List.mem_cons_self)
    simp only [words, quarks, leptons, antileptons, placesSum] at h1 h2 h3 h4 ⊢
    rcases hs with e | e | e <;>
      simp only [List.length_cons, List.countP_cons, List.map_cons, List.sum_cons, threeB, lep, e,
        h1, h2, h3, h4] <;>
      norm_num <;> omega

/-- **The kinds of word from the books.** On a side with no antiquark word and `q` quark words, the lepton words
    and the antilepton words are read off `q`, the words and the places. The subtractions are of naturals, and
    none is cut off at `0`: `counts_add`. -/
theorem counts_of_books (l : List State) (h : ∀ s ∈ l, places s ≠ 1) (q : ℕ) (hq : quarks l = q) :
    quarks l = q ∧
    leptons l = words l - q - (placesSum l - 2 * q) / 3 ∧
    antileptons l = (placesSum l - 2 * q) / 3 := by
  obtain ⟨h1, h2, -, -⟩ := counts_add l h
  omega

/-- **The four books give the rest.** Two sides with no antiquark word and the same quark words, words, beat bits
    and places have the same charge, baryon number, lepton number, lepton words and antilepton words. -/
theorem books_give_all (l m : List State)
    (hl : ∀ s ∈ l, places s ≠ 1) (hm : ∀ s ∈ m, places s ≠ 1)
    (hq : quarks l = quarks m) (hw : words l = words m) (hb : beats l = beats m)
    (hp : placesSum l = placesSum m) :
    (l.map fun s => charge6 (wordOf s (forcedBit s))).sum
        = (m.map fun s => charge6 (wordOf s (forcedBit s))).sum ∧
    (l.map threeB).sum = (m.map threeB).sum ∧
    (l.map lep).sum = (m.map lep).sum ∧
    leptons l = leptons m ∧
    antileptons l = antileptons m := by
  obtain ⟨l1, l2, l3, l4⟩ := counts_add l hl
  obtain ⟨m1, m2, m3, m4⟩ := counts_add m hm
  refine ⟨by rw [charge_of_books, charge_of_books, hw, hb, hp], ?_, ?_, ?_, ?_⟩ <;> omega

/-! ## 4. The atom -/

/-- The state of an up of a colour: `Forced.up` is its word. -/
def upState (c : Fin 3) : State := (c ≠ 0, c ≠ 1, c ≠ 2, true)

/-- The state of a down of a colour: `Forced.down` is its word. -/
def downState (c : Fin 3) : State := (c ≠ 0, c ≠ 1, c ≠ 2, false)

/-- The two states carry the library's up and down words. -/
theorem up_down_words : ∀ c : Fin 3,
    wordOf (upState c) (forcedBit (upState c)) = up c ∧
    wordOf (downState c) (forcedBit (downState c)) = down c := by
  decide

/-- The proton: two ups and a down, one of each colour. -/
def proton : List State := [upState 0, upState 1, downState 2]

/-- The neutron: an up and two downs, one of each colour. -/
def neutron : List State := [upState 0, downState 1, downState 2]

/-- The electron, the kernel's word 0. -/
def electron : State := stateAt 0

/-- The neutrino, the kernel's word 8. -/
def neutrino : State := stateAt 8

/-- The positron, the kernel's word 15. -/
def positron : State := stateAt 15

/-- `n` copies of a side, joined. -/
def times (n : ℕ) (l : List State) : List State := (List.replicate n l).flatten

/-- The atom `(Z, A)`, for `Z ≤ A`: `Z` protons, `A - Z` neutrons and `Z` electrons. -/
def atom (Z A : ℕ) : List State :=
  times Z proton ++ times (A - Z) neutron ++ List.replicate Z electron

/-- The books of `n` copies are `n` times the books. -/
theorem books_times (n : ℕ) (l : List State) : books (times n l) = n • books l := by
  induction n with
  | zero => simp [times, books, quarks, words, beats, placesSum]
  | succ n ih =>
    have e : times (n + 1) l = l ++ times n l := by simp [times, List.replicate_succ]
    rw [e, books_append, ih, succ_nsmul, add_comm]

/-- `n` copies of a state are `n` copies of the side that holds it alone. -/
theorem replicate_times (n : ℕ) (s : State) : List.replicate n s = times n [s] := by
  induction n with
  | zero => rfl
  | succ n ih =>
    have e : times (n + 1) [s] = s :: times n [s] := by simp [times, List.replicate_succ]
    rw [e, List.replicate_succ, ih]

/-- The four books of an atom, as one. -/
theorem books_atom (Z A : ℕ) (h : Z ≤ A) :
    books (atom Z A) = (3 * A, 3 * A + Z, A + Z, 6 * A) := by
  have hp : books proton = (3, 3, 2, 6) := by decide
  have hn : books neutron = (3, 3, 1, 6) := by decide
  have he : books [electron] = (0, 1, 0, 0) := by decide
  rw [atom, books_append, books_append, replicate_times, books_times, books_times, books_times,
    hp, hn, he]
  simp only [Prod.smul_mk, Prod.mk_add_mk, smul_eq_mul, Prod.mk.injEq]
  omega

/-- **The atom's books**, for all `Z ≤ A`: the kernel's closed forms, and no charge. -/
theorem atom_books (Z A : ℕ) (h : Z ≤ A) :
    words (atom Z A) = 3 * A + Z ∧
    beats (atom Z A) = A + Z ∧
    placesSum (atom Z A) = 6 * A ∧
    quarks (atom Z A) = 3 * A ∧
    ((atom Z A).map fun s => charge6 (wordOf s (forcedBit s))).sum = 0 := by
  have hb := books_atom Z A h
  simp only [books, Prod.mk.injEq] at hb
  obtain ⟨h1, h2, h3, h4⟩ := hb
  refine ⟨h2, h3, h4, h1, ?_⟩
  rw [charge_of_books, h2, h3, h4]
  push_cast
  ring

/-! ## 5. The reactions the kernel pins -/

/-- **Four hydrogens, and a helium with two neutrinos.** Twelve quark words (four sets), sixteen words, eight beat
    bits and twenty-four places on each side. -/
theorem hydrogen_to_helium :
    books (times 4 (atom 1 1)) = (3 * 4, 16, 8, 24) ∧
    books (atom 2 4 ++ List.replicate 2 neutrino) = (3 * 4, 16, 8, 24) := by
  have hn : books [neutrino] = (0, 1, 1, 0) := by decide
  rw [books_times, books_append, replicate_times, books_times, hn, books_atom 1 1 (by norm_num),
    books_atom 2 4 (by norm_num)]
  exact ⟨rfl, rfl⟩

/-- **Three heliums, and a carbon**: twelve sets on each side. -/
theorem helium_to_carbon :
    books (times 3 (atom 2 4)) = (3 * 12, 42, 18, 72) ∧
    books (atom 6 12) = (3 * 12, 42, 18, 72) := by
  rw [books_times, books_atom 2 4 (by norm_num), books_atom 6 12 (by norm_num)]
  exact ⟨rfl, rfl⟩

/-- **A carbon with a helium, and an oxygen**: sixteen sets on each side. -/
theorem carbon_to_oxygen :
    books (atom 6 12 ++ atom 2 4) = (3 * 16, 56, 24, 96) ∧
    books (atom 8 16) = (3 * 16, 56, 24, 96) := by
  rw [books_append, books_atom 2 4 (by norm_num), books_atom 6 12 (by norm_num),
    books_atom 8 16 (by norm_num)]
  exact ⟨rfl, rfl⟩

/-- **The helium without its neutrinos.** The charge is `0` on both sides, so the charge alone does not refuse it.
    The quark words are equal and the words are not: sixteen against fourteen. -/
theorem no_neutrinos_refused :
    ((times 4 (atom 1 1)).map fun s => charge6 (wordOf s (forcedBit s))).sum = 0 ∧
    ((atom 2 4).map fun s => charge6 (wordOf s (forcedBit s))).sum = 0 ∧
    quarks (times 4 (atom 1 1)) = quarks (atom 2 4) ∧
    words (times 4 (atom 1 1)) = 16 ∧ words (atom 2 4) = 14 ∧
    books (times 4 (atom 1 1)) ≠ books (atom 2 4) := by
  decide

/-- **Two electrons in the neutrinos' place.** The quark words and the words are equal; the beat bits are eight
    against six. -/
theorem electrons_refused :
    quarks (times 4 (atom 1 1)) = quarks (atom 2 4 ++ List.replicate 2 electron) ∧
    words (times 4 (atom 1 1)) = words (atom 2 4 ++ List.replicate 2 electron) ∧
    beats (times 4 (atom 1 1)) = 8 ∧ beats (atom 2 4 ++ List.replicate 2 electron) = 6 := by
  decide

/-- **A hydrogen against a positron and an electron.** The charge is `0` on both sides and the quark words are
    three against none. -/
theorem proton_to_light_refused :
    ((atom 1 1).map fun s => charge6 (wordOf s (forcedBit s))).sum = 0 ∧
    ([positron, electron].map fun s => charge6 (wordOf s (forcedBit s))).sum = 0 ∧
    quarks (atom 1 1) = 3 ∧ quarks [positron, electron] = 0 := by
  decide

/-- **A hydrogen against two positrons and two electrons.** The words, the beat bits, the places and the charge are
    all equal. The quark words are the one book that differs. -/
theorem proton_to_pairs_refused :
    words (atom 1 1) = words [positron, positron, electron, electron] ∧
    beats (atom 1 1) = beats [positron, positron, electron, electron] ∧
    placesSum (atom 1 1) = placesSum [positron, positron, electron, electron] ∧
    charge (atom 1 1) = charge [positron, positron, electron, electron] ∧
    quarks (atom 1 1) = 3 ∧ quarks [positron, positron, electron, electron] = 0 := by
  decide

/-! ## 6. The weak step and the pair -/

/-- **The weak step keeps the books**, colour by colour: an up and an electron against the down of the same colour
    and a neutrino, with the same sums of weak isospin and of hypercharge. -/
theorem weak_step : ∀ c : Fin 3,
    words [upState c, electron] = words [downState c, neutrino] ∧
    beats [upState c, electron] = beats [downState c, neutrino] ∧
    placesSum [upState c, electron] = placesSum [downState c, neutrino] ∧
    ([upState c, electron].map fun s => isospin4 (wordOf s (forcedBit s))).sum
      = ([downState c, neutrino].map fun s => isospin4 (wordOf s (forcedBit s))).sum ∧
    ([upState c, electron].map fun s => hyper12 (wordOf s (forcedBit s))).sum
      = ([downState c, neutrino].map fun s => hyper12 (wordOf s (forcedBit s))).sum := by
  decide

/-- The state with all four bits flipped: the kernel's word `15 - w`. -/
def flipped (s : State) : State := (!s.1, !s.2.1, !s.2.2.1, !s.2.2.2)

/-- **A pair**: two words, one beat bit, three places and no charge. -/
theorem pair_books : ∀ s : State,
    words [s, flipped s] = 2 ∧ beats [s, flipped s] = 1 ∧ placesSum [s, flipped s] = 3 ∧
    ([s, flipped s].map fun t => charge6 (wordOf t (forcedBit t))).sum = 0 := by
  decide

/-- **A pair moves the books and not the charge**, on any side. -/
theorem pair_added (l : List State) (s : State) :
    words ([s, flipped s] ++ l) = words l + 2 ∧ beats ([s, flipped s] ++ l) = beats l + 1 ∧
    placesSum ([s, flipped s] ++ l) = placesSum l + 3 ∧ charge ([s, flipped s] ++ l) = charge l := by
  obtain ⟨h1, h2, h3, h4⟩ := pair_books s
  have hb := books_append [s, flipped s] l
  simp only [books, Prod.mk_add_mk, Prod.mk.injEq] at hb
  have hc := charge_append [s, flipped s] l
  have h4' : charge [s, flipped s] = 0 := h4
  refine ⟨?_, ?_, ?_, ?_⟩ <;> omega

end CIRISHolon.FusionBooks
