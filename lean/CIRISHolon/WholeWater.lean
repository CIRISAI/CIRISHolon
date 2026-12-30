/-
CIRISHolon.WholeWater — the whole answers, and two waters still read their solve.

Under the sixth law every water of a set bends at once, so the answer `A` of a
set is one number of the whole set and no sum over its pairs. The pairs are
solved as well. This file proves the rule that joins the two and counts nothing
twice: the law of a set is, over its pairs, the solve less the answer of that
pair, and then the answer of the set, `L s = Σ (S p − A p) + A s`. `A` is any
number of a finite set that is nothing on one water:

* `alone`      — one water has no energy.
* `two`        — two waters read their solve, whatever the answer is.
* `three`      — three waters read their three solves and the answer's own third.
* `three_solved` — so where that third is the solved one, three read their solve.
* `whole`      — any set reads its solves by pairs, and past them the answer's own
  parts of three, of four and of more, each once.
* `blind`      — what an answer holds a pair at a time leaves no trace in the law.

No `sorry`, no new axiom, no `native_decide`.
-/
import Mathlib.Algebra.BigOperators.Ring.Finset
import Mathlib.Algebra.BigOperators.Ring.Multiset
import Mathlib.Algebra.BigOperators.Ring.List
import Mathlib.Algebra.BigOperators.Ring.Nat
import Mathlib.Data.Finset.Powerset
import Mathlib.Data.Real.Basic
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.Ring

namespace CIRISHolon.WholeWater

open Finset

variable {ι : Type*}

/-- The law of a set of waters: over its pairs the solve `S` less the answer `A`,
    and the answer of the set. -/
def law (S A : Finset ι → ℝ) (s : Finset ι) : ℝ :=
  ∑ p ∈ s.powersetCard 2, (S p - A p) + A s

/-- What a set holds past its pairs. -/
def third (A : Finset ι → ℝ) (s : Finset ι) : ℝ := A s - ∑ p ∈ s.powersetCard 2, A p

/-- **The law is the solves by pairs, and what the answer holds past its pairs.** -/
theorem law_eq (S A : Finset ι → ℝ) (s : Finset ι) :
    law S A s = ∑ p ∈ s.powersetCard 2, S p + third A s := by
  rw [law, third, Finset.sum_sub_distrib]; ring

/-- **One water has no energy.** -/
theorem alone (S A : Finset ι → ℝ) (h : ∀ i, A {i} = 0) (i : ι) : law S A {i} = 0 := by
  rw [law, Finset.powersetCard_eq_empty.2 (by simp), Finset.sum_empty, h i, add_zero]

/-- **Two waters read their solve**, whatever the answer is. -/
theorem two (S A : Finset ι → ℝ) (s : Finset ι) (h : s.card = 2) : law S A s = S s := by
  have hs : s.powersetCard 2 = {s} := by rw [← h, Finset.powersetCard_self]
  rw [law, hs, Finset.sum_singleton]; ring

/-- **The law is blind to what an answer holds a pair at a time.** An answer and
    the same answer with any number `g` of each pair added give one law. -/
theorem blind (S A g : Finset ι → ℝ) (s : Finset ι) :
    law S (fun t => A t + ∑ p ∈ t.powersetCard 2, g p) s = law S A s := by
  have hp : ∀ p ∈ s.powersetCard 2, ∑ r ∈ p.powersetCard 2, g r = g p := fun p hp => by
    have hc := (Finset.mem_powersetCard.1 hp).2
    have hs : p.powersetCard 2 = {p} := by rw [← hc, Finset.powersetCard_self]
    rw [hs, Finset.sum_singleton]
  rw [law_eq, law_eq, third, third, Finset.sum_add_distrib, Finset.sum_congr rfl hp]; ring

variable [DecidableEq ι]

/-- The pairs of three waters are three. -/
theorem pairs_of_three {i j k : ι} (hij : i ≠ j) (hik : i ≠ k) (hjk : j ≠ k)
    (f : Finset ι → ℝ) :
    ∑ p ∈ ({i, j, k} : Finset ι).powersetCard 2, f p = f {i, j} + f {i, k} + f {j, k} := by
  have hs : ({i, j, k} : Finset ι).powersetCard 2 = {{i, j}, {i, k}, {j, k}} := by
    ext p
    simp only [Finset.mem_powersetCard, Finset.mem_insert, Finset.mem_singleton]
    constructor
    · rintro ⟨hp, hc⟩
      obtain ⟨a, b, hab, rfl⟩ := Finset.card_eq_two.1 hc
      have ha := hp (Finset.mem_insert_self a {b})
      have hb := hp (Finset.mem_insert_of_mem (Finset.mem_singleton_self b))
      simp only [Finset.mem_insert, Finset.mem_singleton] at ha hb
      rcases ha with rfl | rfl | rfl <;> rcases hb with rfl | rfl | rfl <;>
        simp_all [Finset.pair_comm]
    · rintro (rfl | rfl | rfl)
      · exact ⟨by intro x; simp; tauto, Finset.card_pair hij⟩
      · exact ⟨by intro x; simp; tauto, Finset.card_pair hik⟩
      · exact ⟨by intro x; simp; tauto, Finset.card_pair hjk⟩
  have h1 : ({i, j} : Finset ι) ≠ {i, k} := fun h => by
    have : j ∈ ({i, k} : Finset ι) := h ▸ (by simp)
    simp at this; exact this.elim (fun e => hij e.symm) hjk
  have h2 : ({i, j} : Finset ι) ≠ {j, k} := fun h => by
    have : i ∈ ({j, k} : Finset ι) := h ▸ (by simp)
    simp at this; exact this.elim hij hik
  have h3 : ({i, k} : Finset ι) ≠ {j, k} := fun h => by
    have : i ∈ ({j, k} : Finset ι) := h ▸ (by simp)
    simp at this; exact this.elim hij hik
  rw [hs, Finset.sum_insert (by simp [h1, h2]), Finset.sum_insert (by simp [h3]),
    Finset.sum_singleton]
  ring

/-- **Three waters read their three solves and the answer's own third.** -/
theorem three (S A : Finset ι → ℝ) {i j k : ι} (hij : i ≠ j) (hik : i ≠ k) (hjk : j ≠ k) :
    law S A {i, j, k} = S {i, j} + S {i, k} + S {j, k}
      + (A {i, j, k} - A {i, j} - A {i, k} - A {j, k}) := by
  rw [law_eq, third, pairs_of_three hij hik hjk, pairs_of_three hij hik hjk]; ring

omit [DecidableEq ι] in
/-- **Where the answer's third is the solved one, the law of three is their solve.**
    So the near third is formed on thirds alone, and no pair of it is read. -/
theorem three_solved (S A : Finset ι → ℝ) (s : Finset ι) (h : third A s = third S s) :
    law S A s = S s := by
  rw [law_eq, h, third]; ring

/-- An answer's own part of a set: what it holds past the parts of every smaller
    set of the same waters. -/
noncomputable def part (A : Finset ι → ℝ) (s : Finset ι) : ℝ :=
  A s - ∑ t ∈ s.ssubsets.attach, part A t.1
termination_by s.card
decreasing_by exact Finset.card_lt_card (Finset.mem_ssubsets.1 t.2)

/-- The parts of every set of the waters add to the answer, each once. -/
theorem sum_parts (A : Finset ι → ℝ) (s : Finset ι) : ∑ t ∈ s.powerset, part A t = A s := by
  have h : ∑ t ∈ s.ssubsets.attach, part A t.1 = ∑ t ∈ s.ssubsets, part A t :=
    Finset.sum_attach _ _
  have hs : s.powerset = insert s s.ssubsets := by
    rw [Finset.ssubsets, Finset.insert_erase (Finset.mem_powerset_self s)]
  rw [hs, Finset.sum_insert fun h => (Finset.mem_ssubsets.1 h).ne rfl, part, h]; ring

/-- No water has no part, and one water alone has none. -/
theorem part_few (A : Finset ι → ℝ) (h0 : A ∅ = 0) (h : ∀ i, A {i} = 0) (t : Finset ι)
    (ht : t.card < 2) : part A t = 0 := by
  have none : part A ∅ = 0 := by have e := sum_parts A ∅; simpa [h0] using e
  rcases Nat.lt_succ_iff_lt_or_eq.1 ht with hz | ho
  · rw [Finset.card_eq_zero.1 (Nat.lt_one_iff.1 hz)]; exact none
  · obtain ⟨i, rfl⟩ := Finset.card_eq_one.1 ho
    have hs : ({i} : Finset ι).powerset = {∅, {i}} := by
      ext t; simp [Finset.subset_singleton_iff]
    have e := sum_parts A {i}
    rw [hs, Finset.sum_pair (Finset.singleton_ne_empty i).symm, none, h i, zero_add] at e
    exact e

/-- Where one water and none have nothing, the part of a pair is the pair's answer. -/
theorem part_pair (A : Finset ι → ℝ) (h0 : A ∅ = 0) (h : ∀ i, A {i} = 0) (p : Finset ι)
    (hp : p.card = 2) : part A p = A p := by
  have small : ∑ t ∈ p.ssubsets, part A t = 0 := Finset.sum_eq_zero fun t ht =>
    part_few A h0 h t (hp ▸ Finset.card_lt_card (Finset.mem_ssubsets.1 ht))
  rw [part, Finset.sum_attach p.ssubsets (fun t => part A t), small, sub_zero]

/-- **The whole.** The law of any set is its solves by pairs and the answer's own
    parts of three waters and of more, each once. -/
theorem whole (S A : Finset ι → ℝ) (h0 : A ∅ = 0) (h : ∀ i, A {i} = 0) (s : Finset ι) :
    law S A s = ∑ p ∈ s.powersetCard 2, S p
      + ∑ t ∈ s.powerset.filter (fun t => 3 ≤ t.card), part A t := by
  have few : ∑ t ∈ s.powerset.filter (fun t => ¬ 3 ≤ t.card), part A t
      = ∑ p ∈ s.powersetCard 2, A p := by
    have hs : s.powersetCard 2 ⊆ s.powerset.filter (fun t => ¬ 3 ≤ t.card) := fun p hp => by
      rw [Finset.mem_powersetCard] at hp
      simp [Finset.mem_filter, Finset.mem_powerset, hp.1, hp.2]
    rw [← Finset.sum_subset hs fun t ht hn => ?_]
    · exact Finset.sum_congr rfl fun p hp =>
        part_pair A h0 h p (Finset.mem_powersetCard.1 hp).2
    · rw [Finset.mem_filter, Finset.mem_powerset] at ht
      have : t.card ≠ 2 := fun e => hn (Finset.mem_powersetCard.2 ⟨ht.1, e⟩)
      exact part_few A h0 h t (by omega)
  have all := Finset.sum_filter_add_sum_filter_not s.powerset (fun t => 3 ≤ t.card) (part A)
  rw [sum_parts, few] at all
  rw [law_eq, third]; linarith

end CIRISHolon.WholeWater
