/-
CIRISHolon.Paid5: owed item P01 paid in Lean (label pay2_1): A9b's encounter rule and finite-density state, stated
on a Lean state space.

Built on the writer's machine with Lean 4.14.0 and the pinned Mathlib (`lake build CIRISHolon.Paid5`). Every existing
statement is taken as true as generated and cited by name; no existing file is edited.

Every theorem's docstring says: what it pays (item, leg, task), the outcome expected, what it must NOT assume, whether it
speaks of ONE thing or of the SET (walkers, copies, words, readers together), and where the READER is (kept, fresh, or
does not enter). The three relational misfits of `conformance/gravity/MISFITS.md` (M-LONE-READ-FOR-A-JOINT,
M-READER-LEFT-OUT, M-JOINT-NOT-MEASURED) are answered there. No theorem here involves a read: the encounter is a joint
object of the walkers in a cell, and every statement below is about the whole placement of all walkers at once.

After each theorem a comment block `PLANTED-FALSE P01x` holds the statement with one number or one direction changed.
Those marked CHECKED were built against this module in a scratch file and FAIL; the error's first line is recorded.

THE STATE SPACE (a stand-in for A9a, which no file fixes yet). A finite set `W` of walkers (labels; the statistics enter
only through `encounter_relabel`), a set `Λ` of cells, and a placement `pos : W → Λ`. The internal space (spin, word,
copy, charge) is not modelled here: the encounter's value lies in any additive group `A`, in practice the operators on
the joint internal space (`ContactDensity.Op`). The occupancy of a cell is how many walkers the placement puts there.

THE ENCOUNTER RULE (A9b). One pair generator `g i j : A`, the same in every cell. The encounter of a placement is the
sum of `g i j` over ordered pairs of distinct walkers in one cell (`encounter`). What is proved of it:
  * `encounter_eq_sum_cells`, `encounter_offsite`  off-site restriction: it is a sum of per-cell terms, and walkers in
                                                   different cells never enter it.
  * `encounter_lone`, `encounter_injective`         lone-walker restriction: a walker alone in its cell does not enter it;
                                                   with every cell at occupancy at most one it is zero.
  * `encounter_relabel`                             relabelling the walkers relabels the rule (the statistics' skeleton).
  * `cell_collective`, `cell_contact`               at every occupancy `n` in one cell, the rule is `ContactDensity`'s
                                                   collective form, with the pair generator's charge dependence.
  * `triple_low`, `triple_three`                    the term at occupancy three: a three-walker term vanishes on every
                                                   placement of occupancy at most two and is seen at three.
  * `relational_unique`                             with the NAMED hypothesis `Relational` (the rule is pair-additive:
                                                   every encounter is between two), the rule at every occupancy is fixed
                                                   by its values on placements of occupancy at most two.
  * `low_occupancy_does_not_fix`                    REFUTED without that hypothesis: two rules agree on every placement of
                                                   occupancy at most two and differ at three; the second is not relational.
THE FINITE-DENSITY STATE AND ITS EVOLUTION.
  * `uniform_occ`, `uniform_pairs`, `uniform_pairs_per_cell`  the state with `m` walkers in every cell: occupancy `m`
                                                   everywhere, `|Λ| m (m - 1)` ordered pairs, so `m (m - 1)` per cell at
                                                   every volume (the `1 / V` dilution of a single contact is absent).
  * `shift_occ`, `shift_maxOcc`, `shift_encounter`, `shift_uniform`  the evolution's position skeleton, one cell
                                                   permutation applied to every walker: occupancy is carried, the
                                                   encounter is unchanged, the uniform state stays uniform.

NOT PROVED HERE (what is left of P01):
  * that the encounter is pair-additive: it enters `relational_unique` as the hypothesis `Relational`; that no
    three-walker term is present is the lead's or the derivation's to decide (`ContactDensity.triple_invisible` leaves
    it open, `low_occupancy_does_not_fix` shows the low-occupancy tests cannot close it).
  * the walk's own position update: the true step moves each walker by a spin-dependent shift (a superposition of
    placements). Only the one-translation skeleton is here; the quantum evolution `exp(-i H)` on the joint space of
    placements and internal states is not built.
  * mixed word charges in one cell: `cell_contact` takes one charge for the cell; a pair charge that varies between
    pairs is A10's question (whether an encounter acts on the copy index or changes a charge).
-/
import CIRISHolon.ContactDensity
import CIRISHolon.FinalThree

namespace CIRISHolon.Paid5

open Finset

section Rule

variable {W Λ A : Type*} [Fintype W] [DecidableEq W] [DecidableEq Λ] [AddCommGroup A]

/-- The occupancy of cell `c` under the placement `pos`: how many walkers sit there. -/
def occ (pos : W → Λ) (c : Λ) : ℕ := (univ.filter fun w => pos w = c).card

/-- Every cell holds at most `k` walkers. -/
def MaxOcc (pos : W → Λ) (k : ℕ) : Prop := ∀ c, occ pos c ≤ k

/-- The encounter rule: the pair generator summed over ordered pairs of distinct walkers in one cell. -/
def encounter (g : W → W → A) (pos : W → Λ) : A :=
  ∑ i, ∑ j, if i ≠ j ∧ pos i = pos j then g i j else 0

/-- The encounter's term in one cell. -/
def cellTerm (g : W → W → A) (pos : W → Λ) (c : Λ) : A :=
  ∑ i, ∑ j, if i ≠ j ∧ pos i = c ∧ pos j = c then g i j else 0

/-- **Off-site restriction, I: the encounter is a sum of per-cell terms.**
    PAYS: P01 (A9b, "the off-site restriction"; leg `l83.finite_density_owed`).
    EXPECTED: proved as stated, by exchanging the sums.
    MUST NOT ASSUME: that cells are independent; the per-cell split is computed from the pair sum.
    ONE OR SET: the set: all walkers of the placement together, every cell at once.
    READER: does not enter (no read; the encounter is the walkers' joint generator). -/
theorem encounter_eq_sum_cells [Fintype Λ] (g : W → W → A) (pos : W → Λ) :
    encounter g pos = ∑ c, cellTerm g pos c := by
  unfold encounter cellTerm
  conv_rhs => rw [Finset.sum_comm]
  refine Finset.sum_congr rfl fun i _ => ?_
  conv_rhs => rw [Finset.sum_comm]
  refine Finset.sum_congr rfl fun j _ => ?_
  rw [Finset.sum_eq_single (pos i)]
  · by_cases h : i ≠ j ∧ pos i = pos j
    · rw [if_pos h, if_pos ⟨h.1, rfl, h.2.symm⟩]
    · rw [if_neg h, if_neg]
      rintro ⟨h1, -, h3⟩
      exact h ⟨h1, h3.symm⟩
  · intro c _ hc
    rw [if_neg]
    rintro ⟨-, h2, -⟩
    exact hc h2.symm
  · intro h; exact absurd (Finset.mem_univ _) h

/- PLANTED-FALSE P01a (the off-site pairs claimed to count: the cell sum replaced by twice itself)
theorem encounter_eq_sum_cells_false [Fintype Λ] (g : W → W → A) (pos : W → Λ) :
    encounter g pos = 2 • ∑ c, cellTerm g pos c := by
  ... (the true proof)
-/

/-- **Off-site restriction, II: walkers in different cells never enter the encounter.**
    PAYS: P01 (A9b, "the off-site restriction").
    EXPECTED: proved as stated.
    MUST NOT ASSUME: anything about `g` across cells; two generators that differ on every pair in different cells give
    one encounter.
    ONE OR SET: the set: the whole placement.
    READER: does not enter. -/
theorem encounter_offsite (g g' : W → W → A) (pos : W → Λ)
    (h : ∀ i j, i ≠ j → pos i = pos j → g i j = g' i j) :
    encounter g pos = encounter g' pos := by
  unfold encounter
  refine Finset.sum_congr rfl fun i _ => Finset.sum_congr rfl fun j _ => ?_
  split_ifs with hij
  · exact h i j hij.1 hij.2
  · rfl

/- PLANTED-FALSE P01b (the restriction dropped: any two generators claimed to give one encounter)
theorem encounter_offsite_false (g g' : W → W → A) (pos : W → Λ) :
    encounter g pos = encounter g' pos := by
  unfold encounter
  refine Finset.sum_congr rfl fun i _ => Finset.sum_congr rfl fun j _ => ?_
  split_ifs with hij
  · exact h i j hij.1 hij.2
  · rfl
-/

/-- **Lone-walker restriction: a walker alone in its cell does not enter the encounter.**
    PAYS: P01 (A9b, "the lone-walker restriction").
    EXPECTED: proved as stated.
    MUST NOT ASSUME: that the generator vanishes on `i`'s pairs; it may be anything there.
    ONE OR SET: the set: the encounter of the whole placement; the lone walker is one member and is shown absent from
    the joint term, not read alone.
    READER: does not enter. -/
theorem encounter_lone (g g' : W → W → A) (pos : W → Λ) (i : W)
    (hi : ∀ j, j ≠ i → pos j ≠ pos i) (hg : ∀ a b, a ≠ i → b ≠ i → g a b = g' a b) :
    encounter g pos = encounter g' pos := by
  refine encounter_offsite g g' pos fun a b hab hpos => hg a b ?_ ?_
  · rintro rfl; exact hi b (Ne.symm hab) hpos.symm
  · rintro rfl; exact hi a hab hpos

/- PLANTED-FALSE P01c (direction changed: the lone walker claimed to enter, the encounter differs)
theorem encounter_lone_false (g g' : W → W → A) (pos : W → Λ) (i : W)
    (hi : ∀ j, j ≠ i → pos j ≠ pos i) (hg : ∀ a b, a ≠ i → b ≠ i → g a b = g' a b) :
    encounter g pos ≠ encounter g' pos := ...
-/

/-- **At occupancy at most one everywhere, the encounter is zero.**
    PAYS: P01 (A9b, the lone-walker restriction at the level of the whole placement).
    EXPECTED: proved as stated.
    MUST NOT ASSUME: anything about `g`.
    ONE OR SET: the set: every walker of the placement.
    READER: does not enter. -/
theorem encounter_injective (g : W → W → A) (pos : W → Λ) (hpos : Function.Injective pos) :
    encounter g pos = 0 := by
  unfold encounter
  refine Finset.sum_eq_zero fun i _ => Finset.sum_eq_zero fun j _ => ?_
  rw [if_neg]
  rintro ⟨h1, h2⟩
  exact h1 (hpos h2)

/- PLANTED-FALSE P01d (the number changed: at occupancy one the encounter claimed to be the generator's sum)
theorem encounter_injective_false (g : W → W → A) (pos : W → Λ) (hpos : Function.Injective pos) :
    encounter g pos = ∑ i, ∑ j, g i j := ...
-/

/-- **Relabelling the walkers relabels the rule.** The statistics' skeleton: a permutation `σ` of the labels, applied
    to the placement and the generator together, leaves the encounter as it is.
    PAYS: P01 (A9b; groundwork for A10's statistics sector).
    EXPECTED: proved as stated.
    MUST NOT ASSUME: that the walkers are identical; `g` is arbitrary and relabelled with them.
    ONE OR SET: the set: all walkers, permuted together.
    READER: does not enter. -/
theorem encounter_relabel (g : W → W → A) (pos : W → Λ) (σ : W ≃ W) :
    encounter (fun i j => g (σ i) (σ j)) (pos ∘ σ) = encounter g pos := by
  unfold encounter
  conv_rhs => rw [← Equiv.sum_comp σ]
  refine Finset.sum_congr rfl fun i _ => ?_
  conv_rhs => rw [← Equiv.sum_comp σ]
  refine Finset.sum_congr rfl fun j _ => ?_
  simp only [Function.comp, σ.injective.ne_iff]

/-! ### Linearity of the rule in the generator -/

theorem encounter_add (g g' : W → W → A) (pos : W → Λ) :
    encounter (fun i j => g i j + g' i j) pos = encounter g pos + encounter g' pos := by
  unfold encounter
  rw [← Finset.sum_add_distrib]
  refine Finset.sum_congr rfl fun i _ => ?_
  rw [← Finset.sum_add_distrib]
  refine Finset.sum_congr rfl fun j _ => ?_
  split_ifs <;> simp

theorem encounter_sub (g g' : W → W → A) (pos : W → Λ) :
    encounter (fun i j => g i j - g' i j) pos = encounter g pos - encounter g' pos := by
  unfold encounter
  rw [← Finset.sum_sub_distrib]
  refine Finset.sum_congr rfl fun i _ => ?_
  rw [← Finset.sum_sub_distrib]
  refine Finset.sum_congr rfl fun j _ => ?_
  split_ifs <;> simp

theorem encounter_smul (r : ℂ) {B : Type*} [AddCommGroup B] [Module ℂ B] (g : W → W → B) (pos : W → Λ) :
    encounter (fun i j => r • g i j) pos = r • encounter g pos := by
  unfold encounter
  rw [Finset.smul_sum]
  refine Finset.sum_congr rfl fun i _ => ?_
  rw [Finset.smul_sum]
  refine Finset.sum_congr rfl fun j _ => ?_
  split_ifs <;> simp

/-- In one cell the encounter is the off-diagonal sum `ContactDensity.pairs` uses. -/
theorem encounter_one_cell (g : W → W → A) (pos : W → Λ) (hpos : ∀ i j, pos i = pos j) :
    encounter g pos = ∑ i, ∑ j, if i = j then 0 else g i j := by
  unfold encounter
  refine Finset.sum_congr rfl fun i _ => Finset.sum_congr rfl fun j _ => ?_
  by_cases h : i = j
  · simp [h]
  · simp [h, hpos i j]

end Rule

section Occupancy

open CIRISHolon.ContactDensity

variable {Λ : Type*} [DecidableEq Λ]

/-- **At every occupancy `n` in one cell, the rule is the collective square.** With the pair generator `s i * s j`
    (each `s i` squaring to one), `n` walkers in one cell give `(∑ s)^2 - n`, at every `n`, by
    `ContactDensity.collective_square`.
    PAYS: P01 (A9b, "the pair generator at every occupancy").
    EXPECTED: proved as stated.
    MUST NOT ASSUME: a bound on `n`; the statement holds at occupancy zero, one, two, three and above alike.
    ONE OR SET: the set: the `n` walkers of the cell together (the collective sum).
    READER: does not enter. -/
theorem cell_collective {d : Type*} [Fintype d] [DecidableEq d] {n : ℕ} (s : Fin n → Op d)
    (h : ∀ i, s i * s i = 1) (pos : Fin n → Λ) (hpos : ∀ i j, pos i = pos j) :
    encounter (fun i j => s i * s j) pos = (∑ i, s i) ^ 2 - (n : ℂ) • (1 : Op d) := by
  rw [encounter_one_cell _ pos hpos, ← collective_square s h]
  rfl

/- PLANTED-FALSE P01e (the number changed: the self terms counted twice) CHECKED
theorem cell_collective_false {d : Type*} [Fintype d] [DecidableEq d] {n : ℕ} (s : Fin n → Op d)
    (h : ∀ i, s i * s i = 1) (pos : Fin n → Λ) (hpos : ∀ i j, pos i = pos j) :
    encounter (fun i j => s i * s j) pos = (∑ i, s i) ^ 2 - (2 * n : ℂ) • (1 : Op d) := by
  rw [encounter_one_cell _ pos hpos, ← collective_square s h]
  rfl
  FAILS in scratchpad/pay2/pay2_1/Planted.lean (lake env lean): error: tactic 'rewrite' failed, did not find instance of the pattern in the target expression
-/

/-- **The pair generator with its charge dependence, at every occupancy.** The pair generator
    `1 - X_i X_j - Y_i Y_j - Z_i Z_j + 4 q A_i A_j` (eight times the PAIR_B contact on the pair, with the cell's word
    charge `q`) summed over the cell is `ContactDensity.eightContact`, and so by `ContactDensity.collective_contact`
    it is the closed form in the collective spin and axis sums, at every occupancy `n`.
    PAYS: P01 (A9b, "the pair generator with its charge dependence").
    EXPECTED: proved as stated for one charge in the cell; mixed charges are left (header).
    MUST NOT ASSUME: an occupancy bound; that the charges of a cell are mixed (they are one `q` here, which is the
    hypothesis `ContactDensity` already makes).
    ONE OR SET: the set: the cell's walkers together.
    READER: does not enter. -/
theorem cell_contact {d : Type*} [Fintype d] [DecidableEq d] {n : ℕ} (x y z a : Fin n → Op d) (q : ℂ)
    (hx : ∀ i, x i * x i = 1) (hy : ∀ i, y i * y i = 1)
    (hz : ∀ i, z i * z i = 1) (ha : ∀ i, a i * a i = 1)
    (pos : Fin n → Λ) (hpos : ∀ i j, pos i = pos j) :
    encounter (fun i j => 1 - x i * x j - y i * y j - z i * z j + (4 * q) • (a i * a j)) pos
      = ((n : ℂ) * (n + 2)) • (1 : Op d) - (∑ i, x i) ^ 2 - (∑ i, y i) ^ 2 - (∑ i, z i) ^ 2
          + (4 * q) • ((∑ i, a i) ^ 2 - (n : ℂ) • (1 : Op d)) := by
  rw [← collective_contact x y z a q hx hy hz ha, encounter_one_cell _ pos hpos]
  unfold eightContact pairs
  simp only [Finset.smul_sum, ← Finset.sum_sub_distrib, ← Finset.sum_add_distrib]
  refine Finset.sum_congr rfl fun i _ => Finset.sum_congr rfl fun j _ => ?_
  split_ifs <;> simp

/- PLANTED-FALSE P01f (direction changed: the charge term's sign flipped)
theorem cell_contact_false ... :
    encounter (fun i j => 1 - x i * x j - y i * y j - z i * z j + (4 * q) • (a i * a j)) pos
      = ((n : ℂ) * (n + 2)) • (1 : Op d) - (∑ i, x i) ^ 2 - (∑ i, y i) ^ 2 - (∑ i, z i) ^ 2
          - (4 * q) • ((∑ i, a i) ^ 2 - (n : ℂ) • (1 : Op d)) := (the true proof)
-/

end Occupancy

section Triple

variable {W Λ A : Type*} [Fintype W] [DecidableEq W] [DecidableEq Λ] [AddCommGroup A]

/-- A three-walker term: `h i j k` summed over ordered triples of distinct walkers in one cell. -/
def triple3 (h : W → W → W → A) (pos : W → Λ) : A :=
  ∑ i, ∑ j, ∑ k, if i ≠ j ∧ j ≠ k ∧ i ≠ k ∧ pos i = pos j ∧ pos j = pos k then h i j k else 0

/-- **The term at occupancy three is invisible below three.** On every placement with at most two walkers in each
    cell, any three-walker term vanishes: the state-space form of `ContactDensity.triple_invisible`.
    PAYS: P01 (A9b, "the term at occupancy three and above that `triple_invisible` leaves open").
    EXPECTED: proved as stated.
    MUST NOT ASSUME: anything about `h`.
    ONE OR SET: the set: every triple of the placement.
    READER: does not enter. -/
theorem triple_low (h : W → W → W → A) (pos : W → Λ) (hocc : MaxOcc pos 2) : triple3 h pos = 0 := by
  unfold triple3
  refine Finset.sum_eq_zero fun i _ => Finset.sum_eq_zero fun j _ => Finset.sum_eq_zero fun k _ => ?_
  rw [if_neg]
  rintro ⟨hij, hjk, hik, h1, h2⟩
  have hsub : ({i, j, k} : Finset W) ⊆ univ.filter fun w => pos w = pos i := by
    intro w hw
    simp only [Finset.mem_insert, Finset.mem_singleton] at hw
    rcases hw with rfl | rfl | rfl
    · simp
    · simp [h1]
    · simp [h1, h2]
  have h3 : ({i, j, k} : Finset W).card = 3 := Finset.card_eq_three.mpr ⟨i, j, k, hij, hik, hjk, rfl⟩
  have := Finset.card_le_card hsub
  have := hocc (pos i)
  unfold occ at this
  omega

/- PLANTED-FALSE P01g (the number changed: occupancy three claimed to hide the triple as well) CHECKED
theorem triple_low_false (h : W → W → W → A) (pos : W → Λ) (hocc : MaxOcc pos 3) : triple3 h pos = 0 := (the true
proof)
  FAILS in scratchpad/pay2/pay2_1/Planted.lean (lake env lean): error: omega could not prove the goal:
-/

/-- **And the term is seen at occupancy three.** Three walkers in one cell: a constant three-walker term `a` counts
    the six ordered triples.
    PAYS: P01 (A9b, the occupancy-three term).
    EXPECTED: proved as stated.
    MUST NOT ASSUME: that `a` is zero.
    ONE OR SET: the set: the three walkers together.
    READER: does not enter. -/
theorem triple_three (a : A) (c : Λ) : triple3 (fun _ _ _ => a) (fun _ : Fin 3 => c) = 6 • a := by
  simp [triple3, Fin.sum_univ_three]
  abel

/- PLANTED-FALSE P01h (the number changed: three ordered triples, not six) CHECKED
theorem triple_three_false (a : A) (c : Λ) : triple3 (fun _ _ _ => a) (fun _ : Fin 3 => c) = 3 • a := by
  simp [triple3, Fin.sum_univ_three]
  abel
  FAILS in scratchpad/pay2/pay2_1/Planted.lean (lake env lean): error: unsolved goals
-/

end Triple

section Unique

variable {W Λ A : Type*} [Fintype W] [DecidableEq W] [DecidableEq Λ] [AddCommGroup A]

/-- A rule (a generator for every placement) is relational when it is one pair generator's encounter: every
    encounter is between two walkers. This is the NAMED hypothesis of `relational_unique`. -/
def Relational (R : (W → Λ) → A) : Prop := ∃ g : W → W → A, ∀ pos, R pos = encounter g pos

/-- The encounter over unordered pairs: each pair once, with both orders of the generator. -/
theorem encounter_lt [LinearOrder W] (g : W → W → A) (pos : W → Λ) :
    encounter g pos = ∑ i, ∑ j, if i < j ∧ pos i = pos j then g i j + g j i else 0 := by
  have split : ∀ i j, (if i ≠ j ∧ pos i = pos j then g i j else 0)
      = (if i < j ∧ pos i = pos j then g i j else 0) + (if j < i ∧ pos j = pos i then g i j else 0) := by
    intro i j
    rcases lt_trichotomy i j with h | rfl | h
    · simp [h, h.ne, not_lt.mpr h.le]
    · simp
    · simp [h, h.ne', not_lt.mpr h.le, eq_comm]
  unfold encounter
  simp only [split, Finset.sum_add_distrib]
  rw [Finset.sum_comm (f := fun i j => if j < i ∧ pos j = pos i then g i j else 0)]
  rw [← Finset.sum_add_distrib]
  refine Finset.sum_congr rfl fun i _ => ?_
  rw [← Finset.sum_add_distrib]
  refine Finset.sum_congr rfl fun j _ => ?_
  split_ifs <;> simp

/-- The placement that puts walkers `i` and `j` together in `e i` and every other walker alone. -/
def pairPlace (e : W ↪ Λ) (i j : W) : W → Λ := fun k => if k = j then e i else e k

theorem pairPlace_eq (e : W ↪ Λ) {i j : W} (hij : i ≠ j) (a b : W) :
    pairPlace e i j a = pairPlace e i j b ↔ a = b ∨ (a = i ∧ b = j) ∨ (a = j ∧ b = i) := by
  unfold pairPlace
  by_cases ha : a = j <;> by_cases hb : b = j
  · subst ha; subst hb; simp
  · subst ha
    simp only [↓reduceIte, if_neg hb, e.injective.eq_iff]
    constructor
    · intro h; exact Or.inr (Or.inr ⟨trivial, h.symm⟩)
    · rintro (h | ⟨h1, -⟩ | ⟨-, h2⟩)
      · exact absurd h.symm hb
      · exact absurd h1.symm hij
      · exact h2.symm
  · subst hb
    simp only [↓reduceIte, if_neg ha, e.injective.eq_iff]
    constructor
    · intro h; exact Or.inr (Or.inl ⟨h, trivial⟩)
    · rintro (h | ⟨h1, -⟩ | ⟨h1, -⟩)
      · exact absurd h ha
      · exact h1
      · exact absurd h1 ha
  · simp only [if_neg ha, if_neg hb, e.injective.eq_iff]
    constructor
    · intro h; exact Or.inl h
    · rintro (h | ⟨-, h2⟩ | ⟨h1, -⟩)
      · exact h
      · exact absurd h2 hb
      · exact absurd h1 ha

theorem pairPlace_maxOcc (e : W ↪ Λ) {i j : W} (hij : i ≠ j) : MaxOcc (pairPlace e i j) 2 := by
  intro c
  unfold occ
  by_cases hc : c = e i
  · subst hc
    calc (univ.filter fun w => pairPlace e i j w = e i).card ≤ ({i, j} : Finset W).card := by
          apply Finset.card_le_card
          intro w hw
          simp only [Finset.mem_filter, Finset.mem_univ, true_and] at hw
          have h' : pairPlace e i j w = pairPlace e i j i := by
            rw [hw]; unfold pairPlace; rw [if_neg hij]
          rcases (pairPlace_eq e hij w i).mp h' with h | ⟨h, -⟩ | ⟨h, -⟩ <;> simp [h]
      _ ≤ 2 := Finset.card_le_two
  · refine le_trans (Finset.card_le_one.mpr ?_) (by norm_num)
    intro a ha b hb
    simp only [Finset.mem_filter, Finset.mem_univ, true_and] at ha hb
    have h' : pairPlace e i j a = pairPlace e i j b := by rw [ha, hb]
    rcases (pairPlace_eq e hij a b).mp h' with h | ⟨-, h⟩ | ⟨h, -⟩
    · exact h
    · exfalso; apply hc; rw [← hb]; unfold pairPlace; rw [if_pos h]
    · exfalso; apply hc; rw [← ha]; unfold pairPlace; rw [if_pos h]

theorem encounter_pairPlace [LinearOrder W] (g : W → W → A) (e : W ↪ Λ) {i j : W} (hij : i < j) :
    encounter g (pairPlace e i j) = g i j + g j i := by
  rw [encounter_lt]
  have key : ∀ a b, (if a < b ∧ pairPlace e i j a = pairPlace e i j b then g a b + g b a else 0)
      = if a = i then (if b = j then g a b + g b a else 0) else 0 := by
    intro a b
    simp only [pairPlace_eq e hij.ne]
    by_cases ha : a = i <;> by_cases hb : b = j
    · subst ha; subst hb; simp [hij]
    · subst ha
      rw [if_neg, if_pos rfl, if_neg hb]
      rintro ⟨hlt, h | ⟨-, h⟩ | ⟨h, -⟩⟩
      · exact absurd h hlt.ne
      · exact hb h
      · exact hij.ne h
    · subst hb
      rw [if_neg, if_neg ha]
      rintro ⟨hlt, h | ⟨h, -⟩ | ⟨-, h⟩⟩
      · exact absurd h hlt.ne
      · exact ha h
      · exact hij.ne h.symm
    · rw [if_neg, if_neg ha]
      rintro ⟨hlt, h | ⟨h, -⟩ | ⟨h1, h2⟩⟩
      · exact absurd h hlt.ne
      · exact ha h
      · subst h1; subst h2; exact absurd hlt (not_lt.mpr hij.le)
  simp only [key]
  rw [Finset.sum_eq_single i (fun b _ hb => by simp [hb]) (by simp)]
  simp

/-- **The rule at every occupancy is fixed by occupancy two, given that it is relational.**
    Two relational rules (each one pair generator's encounter, the NAMED hypothesis `Relational`) that agree on every
    placement with at most two walkers per cell agree on every placement, at every occupancy.
    PAYS: P01 (A9b, "derive the encounter from one relational rule at every occupancy").
    EXPECTED: proved with an added hypothesis: `Relational` for both rules, and room for the walkers to stand apart
    (`e : W ↪ Λ`, at least as many cells as walkers).
    MUST NOT ASSUME: that the rules have no three-walker term without saying so: that is exactly `Relational`, and
    `low_occupancy_does_not_fix` shows it cannot be dropped.
    ONE OR SET: the set: rules on whole placements of all walkers; the agreement used is on joint placements of two
    walkers in one cell with the others present (alone), never on one walker.
    READER: does not enter. -/
theorem relational_unique [LinearOrder W] (e : W ↪ Λ) (R R' : (W → Λ) → A)
    (hR : Relational R) (hR' : Relational R') (hlow : ∀ pos, MaxOcc pos 2 → R pos = R' pos) : R = R' := by
  obtain ⟨g, hg⟩ := hR
  obtain ⟨g', hg'⟩ := hR'
  have hsym : ∀ i j, i < j → g i j + g j i = g' i j + g' j i := by
    intro i j hij
    rw [← encounter_pairPlace g e hij, ← encounter_pairPlace g' e hij, ← hg, ← hg']
    exact hlow _ (pairPlace_maxOcc e hij.ne)
  funext pos
  rw [hg, hg', encounter_lt, encounter_lt]
  refine Finset.sum_congr rfl fun i _ => Finset.sum_congr rfl fun j _ => ?_
  split_ifs with h
  · exact hsym i j h.1
  · rfl

/- PLANTED-FALSE P01i (the hypothesis dropped: occupancy one claimed to fix the rule) CHECKED
theorem relational_unique_false [LinearOrder W] (e : W ↪ Λ) (R R' : (W → Λ) → A)
    (hR : Relational R) (hR' : Relational R') (hlow : ∀ pos, MaxOcc pos 1 → R pos = R' pos) : R = R' := by
  (the true proof)
  FAILS in scratchpad/pay2/pay2_1/Planted.lean (lake env lean): error: application type mismatch (pairPlace_maxOcc gives MaxOcc _ 2, not 1)
-/

/-- **Refuted without the hypothesis: occupancy two does not fix the rule.** On three walkers and three cells, the
    zero rule and the rule that is a constant three-walker term agree on every placement of occupancy at most two and
    differ when the three share a cell; the second is not relational.
    PAYS: P01 (A9b: the occupancy-three term is not fixed by the low-occupancy tests; the record's
    `ContactDensity.triple_invisible` on a state space).
    EXPECTED: refuted (the claim "the tests at occupancy at most two fix the encounter" without `Relational`).
    MUST NOT ASSUME: anything beyond the two rules written.
    ONE OR SET: the set: rules on whole placements of the three walkers.
    READER: does not enter. -/
theorem low_occupancy_does_not_fix :
    ∃ R R' : (Fin 3 → Fin 3) → ℤ, Relational R ∧ (∀ pos, MaxOcc pos 2 → R pos = R' pos) ∧ R ≠ R'
      ∧ ¬ Relational R' := by
  have hR : Relational (fun _ : Fin 3 → Fin 3 => (0 : ℤ)) :=
    ⟨fun _ _ => 0, fun pos => by simp [encounter]⟩
  have hlow : ∀ pos : Fin 3 → Fin 3, MaxOcc pos 2 →
      (fun _ : Fin 3 → Fin 3 => (0 : ℤ)) pos = triple3 (fun _ _ _ => (1 : ℤ)) pos :=
    fun pos h => (triple_low _ pos h).symm
  have hne : (fun _ : Fin 3 → Fin 3 => (0 : ℤ)) ≠ triple3 (fun _ _ _ => (1 : ℤ)) := by
    intro h
    have := congrFun h (fun _ => 0)
    rw [triple_three] at this
    norm_num at this
  refine ⟨_, _, hR, hlow, hne, fun hR' => hne ?_⟩
  exact relational_unique (Function.Embedding.refl _) _ _ hR hR' hlow

end Unique

section Density

variable {Λ : Type*} [Fintype Λ] [DecidableEq Λ]

/-- The finite-density state: `m` walkers in every cell, walker `(c, a)` the `a`-th walker of cell `c`. -/
def uniform (Λ : Type*) (m : ℕ) : Λ × Fin m → Λ := Prod.fst

/-- **The finite-density state has occupancy `m` in every cell.**
    PAYS: P01 (A9b, "specify the finite-density state").
    EXPECTED: proved as stated.
    MUST NOT ASSUME: anything about the volume.
    ONE OR SET: the set: the whole placement, every cell.
    READER: does not enter. -/
theorem uniform_occ (m : ℕ) (c : Λ) : occ (uniform Λ m) c = m := by
  unfold occ uniform
  rw [Finset.card_filter, Fintype.sum_prod_type]
  simp [apply_ite Finset.card]

/-- **The finite-density state's encounter count: `|Λ| m (m - 1)` ordered pairs.**
    PAYS: P01 (A9b, the finite-density state; leg `l83.finite_density_owed`).
    EXPECTED: proved as stated.
    MUST NOT ASSUME: a single contact; every cell's pairs are counted.
    ONE OR SET: the set: all `|Λ| m` walkers.
    READER: does not enter. -/
theorem uniform_pairs (m : ℕ) :
    encounter (fun _ _ => (1 : ℤ)) (uniform Λ m) = (Fintype.card Λ : ℤ) * ((m : ℤ) * ((m : ℤ) - 1)) := by
  unfold encounter uniform
  rw [Fintype.sum_prod_type]
  have inner : ∀ (c : Λ) (a : Fin m),
      (∑ w : Λ × Fin m, if (c, a) ≠ w ∧ c = w.1 then (1 : ℤ) else 0) = (m : ℤ) - 1 := by
    intro c a
    rw [Fintype.sum_prod_type]
    have e : ∀ (c' : Λ) (a' : Fin m), (if (c, a) ≠ (c', a') ∧ c = (c', a').1 then (1 : ℤ) else 0)
        = if c = c' then (1 - if a = a' then 1 else 0) else 0 := by
      intro c' a'
      by_cases hc : c = c'
      · subst hc; by_cases ha : a = a' <;> simp [ha]
      · simp [hc]
    simp only [e, Finset.sum_ite_eq, Finset.mem_univ, if_true, Finset.sum_sub_distrib]
    simp
  simp only [inner]
  simp
  ring

/- PLANTED-FALSE P01j (the number changed: the pairs counted unordered with the ordered total)
theorem uniform_pairs_false (m : ℕ) :
    encounter (fun _ _ => (1 : ℤ)) (uniform Λ m) = (Fintype.card Λ : ℤ) * ((m : ℤ) * (m : ℤ)) := (the true proof)
-/

/-- **The finite-density state's encounter per cell is `m (m - 1)` at every volume, and it cancels the `1 / V`
    dilution of a single contact.** With `V = |Λ|` cells and a per-contact weight `c / V`, the finite-density state
    gives `m (m - 1) c`, independent of `V`, by `FinalThree.finite_density_scale` with `ρ = m (m - 1)`.
    PAYS: P01 (A9b, the finite-density state; leg `l83.finite_density_owed`, the dilution the CP, cone and baryon
    reads met at `1 / L^3`).
    EXPECTED: proved as stated.
    MUST NOT ASSUME: that the encounters scale with the volume; that is computed from `uniform_pairs`.
    ONE OR SET: the set: all walkers of the finite-density state.
    READER: does not enter. -/
theorem uniform_density_scale (m : ℕ) (c : ℝ) (hV : (Fintype.card Λ : ℝ) ≠ 0) :
    ((encounter (fun _ _ => (1 : ℤ)) (uniform Λ m) : ℤ) : ℝ) * (c / (Fintype.card Λ : ℝ))
      = ((m : ℝ) * ((m : ℝ) - 1)) * c := by
  rw [uniform_pairs]
  push_cast
  rw [← FinalThree.finite_density_scale ((m : ℝ) * ((m : ℝ) - 1)) c _ hV]
  ring

/- PLANTED-FALSE P01k (direction changed: the dilution claimed to remain, `/ V` on the right)
theorem uniform_density_scale_false (m : ℕ) (c : ℝ) (hV : (Fintype.card Λ : ℝ) ≠ 0) :
    ((encounter (fun _ _ => (1 : ℤ)) (uniform Λ m) : ℤ) : ℝ) * (c / (Fintype.card Λ : ℝ))
      = ((m : ℝ) * ((m : ℝ) - 1)) * c / (Fintype.card Λ : ℝ) := (the true proof)
-/

end Density

section Evolution

variable {W Λ A : Type*} [Fintype W] [DecidableEq W] [DecidableEq Λ] [AddCommGroup A]

/-- **The evolution's position skeleton carries occupancy.** One cell permutation `τ` (the walk's shift, applied to
    every walker alike) moves the occupancy of `c` to `τ c`.
    PAYS: P01 (A9b, "the finite-density state and its evolution"), in part: the skeleton only (header).
    EXPECTED: proved as stated.
    MUST NOT ASSUME: that the walk's step is one permutation for all walkers; this is the skeleton, and the
    spin-dependent shift is left.
    ONE OR SET: the set: every walker moved together.
    READER: does not enter. -/
theorem shift_occ (τ : Λ ≃ Λ) (pos : W → Λ) (c : Λ) : occ (fun w => τ (pos w)) (τ c) = occ pos c := by
  unfold occ
  simp only [τ.injective.eq_iff]

theorem shift_maxOcc (τ : Λ ≃ Λ) (pos : W → Λ) (k : ℕ) (h : MaxOcc pos k) :
    MaxOcc (fun w => τ (pos w)) k := by
  intro c
  rw [← τ.apply_symm_apply c, shift_occ]
  exact h _

/-- **The encounter is unchanged by the evolution's position skeleton.** So the finite-density state's encounter is
    the same at every beat of the skeleton.
    PAYS: P01 (A9b, the evolution), in part.
    EXPECTED: proved as stated.
    MUST NOT ASSUME: that the generator depends on the cell; it does not (one rule in every cell), and that is what
    makes this hold.
    ONE OR SET: the set: the whole placement.
    READER: does not enter. -/
theorem shift_encounter (τ : Λ ≃ Λ) (g : W → W → A) (pos : W → Λ) :
    encounter g (fun w => τ (pos w)) = encounter g pos := by
  unfold encounter
  simp only [τ.injective.eq_iff]

/- PLANTED-FALSE P01l (direction changed: the skeleton claimed to change the encounter by its own value)
theorem shift_encounter_false (τ : Λ ≃ Λ) (g : W → W → A) (pos : W → Λ) :
    encounter g (fun w => τ (pos w)) = 2 • encounter g pos := (the true proof)
-/

theorem shift_iterate_encounter (τ : Λ ≃ Λ) (g : W → W → A) (pos : W → Λ) (t : ℕ) :
    encounter g (fun w => (τ ^ t) (pos w)) = encounter g pos :=
  shift_encounter (τ ^ t) g pos

/-- **The finite-density state stays finite-density under the skeleton.**
    PAYS: P01 (A9b, the finite-density state's evolution), in part.
    EXPECTED: proved as stated.
    MUST NOT ASSUME: anything about `τ` beyond its being a permutation of the cells.
    ONE OR SET: the set.
    READER: does not enter. -/
theorem shift_uniform [Fintype Λ] (τ : Λ ≃ Λ) (m : ℕ) (c : Λ) :
    occ (fun w => τ (uniform Λ m w)) c = m := by
  rw [← τ.apply_symm_apply c, shift_occ, uniform_occ]

end Evolution

end CIRISHolon.Paid5
