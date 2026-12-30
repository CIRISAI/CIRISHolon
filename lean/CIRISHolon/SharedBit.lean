/-
CIRISHolon.SharedBit — one bit that several places hold together, counted once.

Every place holds the same bit. After the change `(1, 1; 1, −1)` at each place it is a
parity: the words with an even number of `−1` and no others. No reader that leaves a
place out sees it. This file proves that, and proves what it is to count such a bit:
by its pairs, by its pairs and triples, and by every set of up to `n` places.

* `change`, `change_sign` — over the shared bit's two values the product of the signs
  at the places adds up to `1 + parity`: 2 on an even word and 0 on an odd one. With a
  sign at any one place it is `1 − parity`.
* `blind` — a reader that leaves one place out, whichever it is, reads the same from the
  even table and from the odd one. `whole_sees` — all the places together read 1 and −1.
* `remainder_parted` — a cut counts the bit of a set once where it parts the set. What
  the set then holds beyond all its smaller sets is `(−1)^|S|`: as large at every size
  as the count itself.
* `remainder_shared` — so for every count that is a sum over cuts, with any weights: the
  remainder of a set is its own count, with the sign of its size.
* `three_half` — so three places cost half of the sum over their three pairs: half the
  way round their triangle. `four_new` — four are not fixed by their pairs and triples.
* `pairs_count`, `triples_count` — where a cut leaves `k` places on one side and `l` on
  the other, the pairs count the one bit `k l` times, and the pairs and the triples
  together `k l (4 − k − l)/2` times: right at three places, nothing at four, and of the
  wrong sign past four.
* `one_against` — every set of up to `n` places together counts a bit of `N` places, one
  of them parted from the rest, `1 + (−1)^n C(N − 2, n − 1)` times.
* `no_order_short` — so no law of up to `n` places counts right a bit that more than `n`
  places hold. A shared thing is counted once, on the whole set that shares it.
* `fourth` — so the whole has a word of its own beside its pairs and triples: what it
  holds of every larger size, at once. `whole_of_fourth` — the three together are the
  whole. `fourth_lent` — where the pairs and triples are solved, the fourth of an answer
  that is known on the whole stands in, and misses only by its own fourth's fault.
  `lent_once` — it is added by forming the pairs and triples on what the answer leaves,
  and then the answer of the whole, one time.
* `joint` — an answer in which every part's is a spring's gives the whole by one joint
  answer: half of the pulls at rest times the answers, and no sum over sets.
* `levels_once` — for answers that pull on each other: each answer's own level holds what
  it shares with every other, so the sum of the levels holds it twice, and half comes off.
* `line_three` — three places on a line: their distances add up to twice the span.

No `sorry`, no new axiom, no `native_decide`.
-/
import CIRISHolon.Bodies
import Mathlib.Algebra.BigOperators.Field
import Mathlib.Algebra.BigOperators.Fin
import Mathlib.Algebra.Order.BigOperators.Ring.Finset
import Mathlib.Data.Fintype.BigOperators
import Mathlib.Data.Nat.Choose.Sum
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.LinearCombination

namespace CIRISHolon.SharedBit

open Finset CIRISHolon.Bodies

/-! ### The shared bit is a parity -/

/-- A bit as a sign. -/
def sign (b : Bool) : ℝ := if b then -1 else 1

/-- The change at one place, `(1, 1; 1, −1)`: what the shared bit's value `c` gives to
    the place's new bit `b`. -/
def turn (c b : Bool) : ℝ := if c && b then -1 else 1

section Table

variable {ι : Type*} [Fintype ι]

/-- The parity of a word, as a sign. -/
def parity (b : ι → Bool) : ℝ := ∏ i, sign (b i)

lemma turn_false (b : Bool) : turn false b = 1 := by simp [turn]

lemma turn_true (b : Bool) : turn true b = sign b := by simp [turn, sign]

/-- **After the change at every place the shared bit is the parity**: 2 on an even word
    and 0 on an odd one. -/
theorem change (b : ι → Bool) : ∑ c : Bool, ∏ i, turn c (b i) = 1 + parity b := by
  simp only [Fintype.sum_bool, turn_true, turn_false, prod_const_one, parity]
  ring

/-- **A sign at any one place turns the even table into the odd one.** Every place holds
    the bit `c`, so the sign is `sign c` whichever place it falls on. -/
theorem change_sign (b : ι → Bool) :
    ∑ c : Bool, sign c * ∏ i, turn c (b i) = 1 - parity b := by
  simp only [Fintype.sum_bool, turn_true, turn_false, prod_const_one, parity]
  simp only [sign, if_true, Bool.false_eq_true, if_false]
  ring

lemma sign_sq (b : Bool) : sign b * sign b = 1 := by cases b <;> simp [sign]

lemma parity_sq (b : ι → Bool) : parity b * parity b = 1 := by
  rw [parity, ← prod_mul_distrib]
  exact prod_eq_one fun i _ => sign_sq (b i)

/-- The chance of a word in the table of the even parity, or of the odd one. -/
noncomputable def even (b : ι → Bool) : ℝ := (1 + parity b) / 2 ^ Fintype.card ι

/-- The chance of a word in the table of the odd parity. -/
noncomputable def odd (b : ι → Bool) : ℝ := (1 - parity b) / 2 ^ Fintype.card ι

/-- The even table is the square of the shared bit's state after the change. -/
theorem even_square (b : ι → Bool) :
    (∑ c : Bool, ∏ i, turn c (b i)) ^ 2 / (2 * 2 ^ Fintype.card ι) = even b := by
  have h := parity_sq b
  rw [change, even, div_eq_div_iff (by positivity) (by positivity)]
  linear_combination (2 : ℝ) ^ Fintype.card ι * h

/-- And the odd table is the square of its state with a sign at one place. -/
theorem odd_square (b : ι → Bool) :
    (∑ c : Bool, sign c * ∏ i, turn c (b i)) ^ 2 / (2 * 2 ^ Fintype.card ι) = odd b := by
  have h := parity_sq b
  rw [change_sign, odd, div_eq_div_iff (by positivity) (by positivity)]
  linear_combination (2 : ℝ) ^ Fintype.card ι * h

/-! ### No reader short of the whole sees it -/

variable [DecidableEq ι]

/-- The word with the bit of place `j` turned over. -/
def flip (j : ι) (b : ι → Bool) : ι → Bool := Function.update b j (!b j)

omit [Fintype ι] in
lemma flip_flip (j : ι) (b : ι → Bool) : flip j (flip j b) = b := by
  simp [flip]

lemma parity_flip (j : ι) (b : ι → Bool) : parity (flip j b) = -parity b := by
  have h1 : parity (flip j b) = sign (!b j) * ∏ i ∈ univ.erase j, sign (b i) := by
    rw [parity, ← mul_prod_erase univ _ (mem_univ j)]
    congr 1
    · simp [flip]
    · exact prod_congr rfl fun i hi => by simp [flip, ne_of_mem_erase hi]
  have h2 : parity b = sign (b j) * ∏ i ∈ univ.erase j, sign (b i) := by
    rw [parity, ← mul_prod_erase univ _ (mem_univ j)]
  rw [h1, h2]
  cases b j <;> simp [sign]

/-- A reader that leaves place `j` out finds nothing of the parity. -/
lemma blind_zero (j : ι) (F : (ι → Bool) → ℝ) (hF : ∀ b, F (flip j b) = F b) :
    ∑ b, parity b * F b = 0 := by
  let e : (ι → Bool) ≃ (ι → Bool) := ⟨flip j, flip j, flip_flip j, flip_flip j⟩
  have h : ∑ b, parity b * F b = ∑ b, parity (flip j b) * F (flip j b) :=
    (Equiv.sum_comp e fun b => parity b * F b).symm
  have h2 : ∑ b, parity (flip j b) * F (flip j b) = -∑ b, parity b * F b := by
    rw [← sum_neg_distrib]
    exact sum_congr rfl fun b _ => by rw [parity_flip, hF]; ring
  linarith [h.trans h2]

/-- **A reader that leaves one place out reads the same from both tables**, whichever
    place it leaves out and whatever it makes of the others. -/
theorem blind (j : ι) (F : (ι → Bool) → ℝ) (hF : ∀ b, F (flip j b) = F b) :
    ∑ b, even b * F b = ∑ b, odd b * F b := by
  have h := blind_zero j F hF
  have h1 : ∑ b, even b * F b - ∑ b, odd b * F b =
      2 / 2 ^ Fintype.card ι * ∑ b, parity b * F b := by
    rw [← sum_sub_distrib, mul_sum]
    exact sum_congr rfl fun b _ => by rw [even, odd]; ring
  rw [h, mul_zero] at h1
  linarith

lemma sum_parity [Nonempty ι] : ∑ b : ι → Bool, parity b = 0 := by
  have h := blind_zero (Classical.arbitrary ι) (fun _ => (1 : ℝ)) fun _ => rfl
  simpa using h

lemma sum_one : ∑ _b : ι → Bool, (1 : ℝ) = 2 ^ Fintype.card ι := by
  simp

/-- **All the places together see it**: the parity reads 1 from the even table and −1
    from the odd one. -/
theorem whole_sees [Nonempty ι] :
    ∑ b : ι → Bool, even b * parity b = 1 ∧ ∑ b : ι → Bool, odd b * parity b = -1 := by
  have hp : (2 : ℝ) ^ Fintype.card ι ≠ 0 := by positivity
  have hs : ∑ b : ι → Bool, parity b * parity b = 2 ^ Fintype.card ι := by
    rw [← sum_one]
    exact sum_congr rfl fun b _ => parity_sq b
  constructor
  · have : ∑ b : ι → Bool, even b * parity b =
        (∑ b : ι → Bool, parity b + ∑ b : ι → Bool, parity b * parity b) /
          2 ^ Fintype.card ι := by
      rw [← sum_add_distrib, sum_div]
      exact sum_congr rfl fun b _ => by rw [even]; ring
    rw [this, hs, sum_parity, zero_add, div_self hp]
  · have : ∑ b : ι → Bool, odd b * parity b =
        (∑ b : ι → Bool, parity b - ∑ b : ι → Bool, parity b * parity b) /
          2 ^ Fintype.card ι := by
      rw [← sum_sub_distrib, sum_div]
      exact sum_congr rfl fun b _ => by rw [odd]; ring
    rw [this, hs, sum_parity, zero_sub, neg_div, div_self hp]

end Table

/-! ### A cut counts it once -/

section Cuts

variable {ι : Type*} [DecidableEq ι]

/-- The count of the bit that the places of `S` share, at one cut: 1 where the cut `A`
    parts them, and 0 where all of them stand on one side. -/
noncomputable def parted (A S : Finset ι) : ℝ :=
  if (S ∩ A).Nonempty ∧ (S \ A).Nonempty then 1 else 0

lemma parted_eq (A T : Finset ι) :
    parted A T = 1 - (if T ∩ A = ∅ then 1 else 0) - (if T \ A = ∅ then 1 else 0) +
      (if T = ∅ then 1 else 0) := by
  have h : T = ∅ ↔ T ∩ A = ∅ ∧ T \ A = ∅ := by
    constructor
    · rintro rfl; simp
    · rintro ⟨h1, h2⟩
      rw [← sdiff_union_inter T A, h1, h2, union_empty]
  unfold parted
  by_cases h1 : T ∩ A = ∅ <;> by_cases h2 : T \ A = ∅ <;>
    simp [h, h1, h2, nonempty_iff_ne_empty]

/-- The signs of all the parts of a set add up to nothing, but for the empty set. -/
lemma sum_signs (S : Finset ι) :
    ∑ T ∈ S.powerset, (-1 : ℝ) ^ T.card = if S = ∅ then 1 else 0 := by
  have h2 := congrArg (Int.cast : ℤ → ℝ) (sum_powerset_neg_one_pow_card (x := S))
  push_cast at h2
  rw [h2]

/-- The parts of `S` that have nothing in `U`, for the two sides of a cut. -/
lemma sum_signs_off (S U V : Finset ι) (h : ∀ T ⊆ S, T ∩ U = ∅ ↔ T ⊆ S ∩ V) :
    ∑ T ∈ S.powerset, (-1 : ℝ) ^ T.card * (if T ∩ U = ∅ then 1 else 0) =
      if S ∩ V = ∅ then 1 else 0 := by
  rw [← sum_signs]
  simp only [mul_ite, mul_one, mul_zero]
  rw [← sum_filter]
  refine sum_congr ?_ fun _ _ => rfl
  ext T
  simp only [mem_filter, mem_powerset]
  exact ⟨fun ht => (h T ht.1).1 ht.2,
    fun ht => ⟨ht.trans inter_subset_left, (h T (ht.trans inter_subset_left)).2 ht⟩⟩

/-- The count at a cut is the sum of the counts of the parts, each with the sign of its
    size. -/
lemma parted_sum (A S : Finset ι) :
    parted A S = ∑ T ∈ S.powerset, (-1 : ℝ) ^ T.card * parted A T := by
  have h1 : ∑ T ∈ S.powerset, (-1 : ℝ) ^ T.card * (if T ∩ A = ∅ then 1 else 0) =
      if S \ A = ∅ then 1 else 0 := by
    rw [← sum_signs]
    simp only [mul_ite, mul_one, mul_zero]
    rw [← sum_filter]
    refine sum_congr ?_ fun _ _ => rfl
    ext T
    simp only [mem_filter, mem_powerset, subset_sdiff, disjoint_iff_inter_eq_empty]
  have h2 : ∑ T ∈ S.powerset, (-1 : ℝ) ^ T.card * (if T \ A = ∅ then 1 else 0) =
      if S ∩ A = ∅ then 1 else 0 := by
    rw [← sum_signs]
    simp only [mul_ite, mul_one, mul_zero]
    rw [← sum_filter]
    refine sum_congr ?_ fun _ _ => rfl
    ext T
    simp only [mem_filter, mem_powerset, subset_inter_iff, sdiff_eq_empty_iff_subset]
  have h3 : ∑ T ∈ S.powerset, (-1 : ℝ) ^ T.card * (if T = ∅ then 1 else 0) = 1 := by
    simp only [mul_ite, mul_one, mul_zero]
    rw [sum_ite_eq' S.powerset ∅ fun T => (-1 : ℝ) ^ T.card]
    simp
  have h : ∑ T ∈ S.powerset, (-1 : ℝ) ^ T.card * parted A T =
      ∑ T ∈ S.powerset, (-1 : ℝ) ^ T.card -
        ∑ T ∈ S.powerset, (-1 : ℝ) ^ T.card * (if T ∩ A = ∅ then 1 else 0) -
        ∑ T ∈ S.powerset, (-1 : ℝ) ^ T.card * (if T \ A = ∅ then 1 else 0) +
        ∑ T ∈ S.powerset, (-1 : ℝ) ^ T.card * (if T = ∅ then 1 else 0) := by
    rw [← sum_sub_distrib, ← sum_sub_distrib, ← sum_add_distrib]
    exact sum_congr rfl fun T _ => by rw [parted_eq]; ring
  rw [h, sum_signs, h1, h2, h3, parted_eq]
  ring

/-- **What a set holds beyond all its smaller sets is as large as the count itself, at
    every size**: `(−1)^|S|` where the cut parts the set, and nothing where it does not. -/
theorem remainder_parted (A S : Finset ι) :
    remainder (parted A) S = (-1) ^ S.card * parted A S :=
  (congrFun (remainder_unique (parted A) (fun S => (-1) ^ S.card * parted A S)
    fun S => parted_sum A S) S).symm

/-- A count that is a sum over cuts, each with a weight of its own: `w c` for the cut
    `A c`. The number of ways across a set, its span on a line and the mean width of a
    set on a page are such counts. -/
noncomputable def shared {κ : Type*} (s : Finset κ) (w : κ → ℝ) (A : κ → Finset ι)
    (S : Finset ι) : ℝ := ∑ c ∈ s, w c * parted (A c) S

/-- **So for every count over cuts**: the remainder of a set is its own count, with the
    sign of its size. No size of set is small beside the one before it. -/
theorem remainder_shared {κ : Type*} (s : Finset κ) (w : κ → ℝ) (A : κ → Finset ι)
    (S : Finset ι) : remainder (shared s w A) S = (-1) ^ S.card * shared s w A S := by
  refine (congrFun (remainder_unique (shared s w A)
    (fun S => (-1) ^ S.card * shared s w A S) fun S => ?_) S).symm
  simp only [shared, mul_sum]
  rw [sum_comm]
  refine sum_congr rfl fun c _ => ?_
  rw [parted_sum (A c) S, mul_sum]
  exact sum_congr rfl fun T _ => by ring

/-- A set of an odd size is fixed by its smaller sets: its count is half of theirs, each
    with the sign of its size. -/
theorem odd_fixed {κ : Type*} (s : Finset κ) (w : κ → ℝ) (A : κ → Finset ι)
    (S : Finset ι) (h : Odd S.card) :
    shared s w A S = (∑ T ∈ S.ssubsets, (-1) ^ T.card * shared s w A T) / 2 := by
  have h1 := remainder_eq (shared s w A) S
  rw [remainder_shared, h.neg_one_pow,
    sum_congr rfl fun T _ => remainder_shared s w A T] at h1
  linarith

lemma parted_two (A : Finset ι) (a b : ι) :
    parted A {a, b} = if (a ∈ A ↔ b ∈ A) then 0 else 1 := by
  rw [parted_eq]
  by_cases ha : a ∈ A <;> by_cases hb : b ∈ A <;>
    simp [ha, hb, insert_inter_of_mem, insert_inter_of_notMem, insert_sdiff_of_mem,
      insert_sdiff_of_notMem]

lemma parted_three (A : Finset ι) (a b c : ι) :
    parted A {a, b, c} = (parted A {a, b} + parted A {a, c} + parted A {b, c}) / 2 := by
  rw [parted_two, parted_two, parted_two, parted_eq]
  by_cases ha : a ∈ A <;> by_cases hb : b ∈ A <;> by_cases hc : c ∈ A <;>
    simp [ha, hb, hc, insert_inter_of_mem, insert_inter_of_notMem, insert_sdiff_of_mem,
      insert_sdiff_of_notMem]

/-- **Three places cost half of the sum over their three pairs**: half the way round
    their triangle. Every cut that parts three places parts two of the three pairs. -/
theorem three_half {κ : Type*} (s : Finset κ) (w : κ → ℝ) (A : κ → Finset ι)
    (a b c : ι) :
    shared s w A {a, b, c} =
      (shared s w A {a, b} + shared s w A {a, c} + shared s w A {b, c}) / 2 := by
  simp only [shared]
  rw [← sum_add_distrib, ← sum_add_distrib, sum_div]
  exact sum_congr rfl fun i _ => by rw [parted_three (A i)]; ring

/-- The three ways to part four places two and two. -/
def halves : Fin 3 → Finset (Fin 4) := ![{0, 1}, {0, 2}, {0, 3}]

/-- The four ways to part one of four places from the rest. -/
def singles : Fin 4 → Finset (Fin 4) := fun i => {i}

/-- How many of the cuts part a set, as a whole number. -/
def ways {n : ℕ} (A : Fin n → Finset (Fin 4)) (S : Finset (Fin 4)) : ℕ :=
  ∑ c, if (S ∩ A c).Nonempty ∧ (S \ A c).Nonempty then 1 else 0

lemma shared_ways {n : ℕ} (A : Fin n → Finset (Fin 4)) (S : Finset (Fin 4)) :
    shared univ (fun _ => 1) A S = ways A S := by
  simp only [shared, parted, ways, one_mul]
  push_cast
  rfl

/-- **Four hold what no pair and no triple of them holds.** Two counts over cuts agree on
    every set of up to three of four places and differ on the four: 3 and 4. -/
theorem four_new :
    (∀ S : Finset (Fin 4), S.card ≤ 3 →
      shared univ (fun _ => 1) halves S = shared univ (fun _ => 1) singles S) ∧
    shared univ (fun _ => 1) halves univ = 3 ∧
    shared univ (fun _ => 1) singles univ = 4 := by
  have h : ∀ S : Finset (Fin 4), S.card ≤ 3 → ways halves S = ways singles S := by decide
  have h3 : ways halves univ = 3 := by decide
  have h4 : ways singles univ = 4 := by decide
  refine ⟨fun S hS => ?_, ?_, ?_⟩
  · rw [shared_ways, shared_ways, h S hS]
  · rw [shared_ways, h3]
    norm_num
  · rw [shared_ways, h4]
    norm_num

/-! ### Counted by pairs, by triples, and by every set of up to `n` places -/

/-- How many sets of `m` places a cut parts: all of them, less those on either side. -/
lemma sum_parted (A S : Finset ι) {m : ℕ} (hm : m ≠ 0) :
    ∑ T ∈ powersetCard m S, parted A T =
      (S.card.choose m : ℝ) - ((S \ A).card.choose m : ℝ) -
        ((S ∩ A).card.choose m : ℝ) := by
  have h1 : ∑ T ∈ powersetCard m S, (if T ∩ A = ∅ then (1 : ℝ) else 0) =
      ((S \ A).card.choose m : ℝ) := by
    rw [sum_boole, ← card_powersetCard]
    congr 2
    ext T
    simp only [mem_filter, mem_powersetCard, subset_sdiff, disjoint_iff_inter_eq_empty]
    tauto
  have h2 : ∑ T ∈ powersetCard m S, (if T \ A = ∅ then (1 : ℝ) else 0) =
      ((S ∩ A).card.choose m : ℝ) := by
    rw [sum_boole, ← card_powersetCard]
    congr 2
    ext T
    simp only [mem_filter, mem_powersetCard, subset_inter_iff, sdiff_eq_empty_iff_subset]
    tauto
  have h3 : ∑ T ∈ powersetCard m S, (if T = ∅ then (1 : ℝ) else 0) = 0 := by
    refine sum_eq_zero fun T hT => if_neg fun h => hm ?_
    rw [← (mem_powersetCard.1 hT).2, h, card_empty]
  have h4 : ∑ _T ∈ powersetCard m S, (1 : ℝ) = (S.card.choose m : ℝ) := by
    rw [sum_const, card_powersetCard, nsmul_eq_mul, mul_one]
  rw [sum_congr rfl fun T _ => parted_eq A T, sum_add_distrib, sum_sub_distrib,
    sum_sub_distrib, h1, h2, h3, h4]
  ring

/-- One more place in the sets that a law carries. -/
lemma law_next (A S : Finset ι) (n : ℕ) :
    law (n + 1) (parted A) S = law n (parted A) S + (-1) ^ (n + 1) *
      ((S.card.choose (n + 1) : ℝ) - ((S \ A).card.choose (n + 1) : ℝ) -
        ((S ∩ A).card.choose (n + 1) : ℝ)) := by
  have h := law_succ n (parted A) S
  rw [← powersetCard_eq_filter] at h
  have h2 : ∑ T ∈ powersetCard (n + 1) S, remainder (parted A) T =
      (-1) ^ (n + 1) * ∑ T ∈ powersetCard (n + 1) S, parted A T := by
    rw [mul_sum]
    refine sum_congr rfl fun T hT => ?_
    rw [remainder_parted, (mem_powersetCard.1 hT).2]
  rw [h2, sum_parted A S (Nat.succ_ne_zero n)] at h
  linarith

lemma sides (A S : Finset ι) : (S.card : ℝ) = (S \ A).card + (S ∩ A).card := by
  exact_mod_cast (card_sdiff_add_card_inter S A).symm

lemma law_none (A S : Finset ι) : law 0 (parted A) S = 0 := by
  rw [law]
  refine sum_eq_zero fun T hT => ?_
  have h : T = ∅ := card_eq_zero.1 (Nat.le_zero.1 (mem_filter.1 hT).2)
  rw [remainder_parted, h]
  simp [parted]

/-- One place alone holds nothing with another. -/
lemma law_one (A S : Finset ι) : law 1 (parted A) S = 0 := by
  rw [law_next, law_none]
  simp only [zero_add, pow_one, Nat.choose_one_right]
  rw [sides A S]
  ring

lemma choose_two (n : ℕ) : (n.choose 2 : ℝ) = n * (n - 1) / 2 := by
  induction n with
  | zero => simp
  | succ n ih =>
    rw [Nat.choose_succ_succ' n 1, Nat.cast_add, ih, Nat.choose_one_right]
    push_cast
    ring

lemma choose_three (n : ℕ) : (n.choose 3 : ℝ) = n * (n - 1) * (n - 2) / 6 := by
  induction n with
  | zero => simp
  | succ n ih =>
    rw [Nat.choose_succ_succ' n 2, Nat.cast_add, ih, choose_two]
    push_cast
    ring

/-- **The pairs count the one bit once for every pair that the cut parts**: `k l` times,
    for `k` places on one side and `l` on the other. -/
theorem pairs_count (A S : Finset ι) :
    law 2 (parted A) S = (S ∩ A).card * (S \ A).card := by
  rw [law_next, law_one]
  simp only [Nat.reduceAdd, choose_two]
  rw [sides A S]
  ring

/-- **The pairs and the triples together count it `k l (4 − k − l)/2` times.** -/
theorem triples_count (A S : Finset ι) :
    law 3 (parted A) S = (S ∩ A).card * (S \ A).card * (4 - S.card) / 2 := by
  rw [law_next, pairs_count]
  simp only [Nat.reduceAdd, choose_three]
  rw [sides A S]
  ring

/-- At four places the pairs and the triples together count nothing. -/
theorem four_nothing (A S : Finset ι) (h : S.card = 4) : law 3 (parted A) S = 0 := by
  rw [triples_count, h]
  norm_num

/-- Past four they have the wrong sign. -/
theorem past_four (A S : Finset ι) (h : 4 < S.card) (h1 : (S ∩ A).Nonempty)
    (h2 : (S \ A).Nonempty) : law 3 (parted A) S < 0 := by
  rw [triples_count]
  have hk : (0 : ℝ) < (S ∩ A).card := by exact_mod_cast card_pos.2 h1
  have hl : (0 : ℝ) < (S \ A).card := by exact_mod_cast card_pos.2 h2
  have hc : (4 : ℝ) < S.card := by exact_mod_cast h
  nlinarith [mul_pos hk hl]

/-- **Every set of up to `n + 1` places together counts the bit of `m + 2` places, one of
    them parted from the rest, `1 − (−1)^n C(m, n)` times.** -/
theorem one_against (S : Finset ι) {a : ι} (ha : a ∈ S) {m : ℕ} (hm : S.card = m + 2)
    (n : ℕ) : law (n + 1) (parted {a}) S = 1 - (-1) ^ n * (m.choose n : ℝ) := by
  have h1 : (S ∩ {a}).card = 1 := by
    rw [inter_singleton_of_mem ha, card_singleton]
  have h2 : (S \ {a}).card = m + 1 := by
    have := card_sdiff_add_card_inter S {a}
    omega
  induction n with
  | zero => rw [law_one]; simp
  | succ n ih =>
    rw [law_next, ih, h1, h2, hm, Nat.choose_succ_succ' (m + 1) (n + 1),
      Nat.choose_succ_succ' m n, Nat.choose_eq_zero_of_lt (by omega : 1 < n + 1 + 1)]
    push_cast
    ring

/-- **No law of up to `n` places counts right a bit that more than `n` places hold.** The
    count of the whole is 1, and theirs is not. -/
theorem no_order_short (S : Finset ι) {a : ι} (ha : a ∈ S) (h2 : 2 ≤ S.card) {n : ℕ}
    (hn : n < S.card) : law n (parted {a}) S ≠ 1 ∧ parted {a} S = 1 := by
  obtain ⟨m, hm⟩ : ∃ m, S.card = m + 2 := ⟨S.card - 2, by omega⟩
  constructor
  · cases n with
    | zero => rw [law_none]; norm_num
    | succ n =>
      rw [one_against S ha hm]
      have hc : (0 : ℝ) < (m.choose n : ℝ) := by
        exact_mod_cast Nat.choose_pos (by omega : n ≤ m)
      intro h
      have h3 : (-1 : ℝ) ^ n * (m.choose n : ℝ) = 0 := by linarith
      exact (mul_ne_zero (pow_ne_zero n (by norm_num)) hc.ne') h3
  · unfold parted
    refine if_pos ⟨⟨a, by simp [ha]⟩, card_pos.1 ?_⟩
    have h := card_sdiff_add_card_inter S {a}
    rw [inter_singleton_of_mem ha, card_singleton] at h
    omega

/-! ### The fourth: the whole's own word -/

/-- **The fourth**: what the whole holds beyond its pairs and its triples, of every
    larger size at once. -/
noncomputable def fourth (E : Finset ι → ℝ) (S : Finset ι) : ℝ := E S - law 3 E S

/-- **The pairs, the triples and the fourth are the whole**, at any number of places. -/
theorem whole_of_fourth (E : Finset ι → ℝ) (S : Finset ι) :
    E S = law 3 E S + fourth E S := by
  rw [fourth]
  ring

/-- The fourth is the remainders of all the sets of four places and more. -/
theorem fourth_eq (E : Finset ι → ℝ) (S : Finset ι) :
    fourth E S = ∑ T ∈ S.powerset.filter (fun T => ¬ T.card ≤ 3), remainder E T :=
  miss 3 E S

/-- Three places and fewer have none. -/
theorem fourth_none (E : Finset ι → ℝ) (S : Finset ι) (h : S.card ≤ 3) :
    fourth E S = 0 := by
  rw [fourth, law_exact 3 E S h, sub_self]

/-- **A fourth can be lent.** `E` is the energy, with its pairs and triples solved, and
    `F` an answer that is known on the whole. The solved pairs and triples with the fourth
    of `F` miss the energy by the difference of the two fourths, and by nothing else that
    `F` has wrong. -/
theorem fourth_lent (E F : Finset ι → ℝ) (S : Finset ι) :
    E S - (law 3 E S + fourth F S) = fourth E S - fourth F S := by
  rw [fourth, fourth]
  ring

lemma remainder_sub (E F : Finset ι → ℝ) (S : Finset ι) :
    remainder (fun T => E T - F T) S = remainder E S - remainder F S := by
  have h := remainder_unique (fun T => E T - F T) (fun T => remainder E T - remainder F T)
    (fun T => by rw [Finset.sum_sub_distrib, ← whole, ← whole])
  exact (congrFun h S).symm

/-- **How the fourth is added once.** Pairs and triples are formed on what the answer
    leaves of the energy, and the answer of the whole is added to them one time. -/
theorem lent_once (E F : Finset ι → ℝ) (S : Finset ι) :
    law 3 (fun T => E T - F T) S + F S = law 3 E S + fourth F S := by
  have h : law 3 (fun T => E T - F T) S = law 3 E S - law 3 F S := by
    simp only [law, remainder_sub, Finset.sum_sub_distrib]
  rw [h, fourth]
  ring

/-- The fourth of one shared bit, for a cut that leaves `k` places on one side and `l` on
    the other: `1 − k l (4 − k − l)/2`. It is the whole bit at four places, and past four
    it is more than the whole. -/
theorem fourth_parted (A S : Finset ι) (h1 : (S ∩ A).Nonempty) (h2 : (S \ A).Nonempty) :
    fourth (parted A) S =
      1 - (S ∩ A).card * (S \ A).card * (4 - S.card) / 2 := by
  rw [fourth, triples_count, parted, if_pos ⟨h1, h2⟩]

end Cuts

/-! ### Answers that pull on each other -/

section Answers

variable {ι : Type*} [Fintype ι]

/-- **What two answers share stands in both their levels, so half comes off.** `x a` is
    the answer of `a` and `u a` its cost. `p a` is the pull on it while the others stand
    at rest, and `K a b` is how much the answer of `b` adds to that pull. The level of
    `a` is its cost less the whole pull times its answer. -/
theorem levels_once (u p x : ι → ℝ) (K : ι → ι → ℝ) :
    ∑ a, u a - ∑ a, p a * x a - 1 / 2 * ∑ a, ∑ b, K a b * (x a * x b) =
      ∑ a, (u a - (p a + ∑ b, K a b * x b) * x a) +
        1 / 2 * ∑ a, ∑ b, K a b * (x a * x b) := by
  have h : ∑ a, (u a - (p a + ∑ b, K a b * x b) * x a) =
      ∑ a, u a - ∑ a, p a * x a - ∑ a, ∑ b, K a b * (x a * x b) := by
    rw [← sum_sub_distrib, ← sum_sub_distrib]
    refine sum_congr rfl fun a _ => ?_
    have : (∑ b, K a b * x b) * x a = ∑ b, K a b * (x a * x b) := by
      rw [sum_mul]
      exact sum_congr rfl fun b _ => by ring
    linear_combination -this
  rw [h]
  ring

/-- **The whole's energy is half of the pulls at rest times the answers they get
    together**, where every answer is a spring's: `k a x a` is the whole pull on `a`. One
    joint answer gives it, and no sum over sets. -/
theorem joint (k p x : ι → ℝ) (K : ι → ι → ℝ)
    (h : ∀ a, k a * x a = p a + ∑ b, K a b * x b) :
    ∑ a, k a * x a ^ 2 / 2 - ∑ a, p a * x a - 1 / 2 * ∑ a, ∑ b, K a b * (x a * x b) =
      -(1 / 2) * ∑ a, p a * x a := by
  have h1 : ∑ a, k a * x a ^ 2 / 2 =
      1 / 2 * ∑ a, p a * x a + 1 / 2 * ∑ a, ∑ b, K a b * (x a * x b) := by
    rw [mul_sum, mul_sum, ← sum_add_distrib]
    refine sum_congr rfl fun a _ => ?_
    have h2 : ∑ b, K a b * (x a * x b) = (∑ b, K a b * x b) * x a := by
      rw [sum_mul]
      exact sum_congr rfl fun b _ => by ring
    rw [h2]
    linear_combination x a / 2 * h a
  rw [h1]
  ring

end Answers

/-! ### Three places on a line -/

/-- **On a line the distances of three places add up to twice the span**, so half of them
    is the span, and the place in the middle costs nothing. -/
theorem line_three (a b c : ℝ) :
    |a - b| + |a - c| + |b - c| = 2 * (max a (max b c) - min a (min b c)) := by
  rcases le_total a b with h1 | h1 <;> rcases le_total a c with h2 | h2 <;>
    rcases le_total b c with h3 | h3 <;>
    simp only [abs_sub_comm a b, abs_sub_comm a c, abs_sub_comm b c, h1, h2, h3, max_eq_left,
      max_eq_right, min_eq_left, min_eq_right, abs_of_nonneg, abs_of_nonpos, sub_nonneg,
      sub_nonpos] <;> linarith

end CIRISHolon.SharedBit
