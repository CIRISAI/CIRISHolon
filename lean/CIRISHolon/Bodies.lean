/-
CIRISHolon.Bodies — what a set of bodies has that no smaller set of them has.

A tier hands up energies of sets of bodies. This file names the part of each
that is new at its own size, its REMAINDER, and proves what the kernel's law
of water stands on:

* `whole` — a set's energy is the sum of the remainders of its parts. Nothing
  is lost and nothing is added.
* `remainder_unique` — no other numbers do that. The remainders are forced by
  the energies below; none is a choice.
* `miss` — a law that carries every remainder up to `n` bodies misses a set by
  exactly the remainders of its larger parts.
* `remainder_apart` — bodies that do not meet have no remainder, so a law's
  terms are as local as the energies are.
* `three_miss` — on three bodies the pairs miss the third body's remainder, no
  more and no less. That it is there at all, and in no rule of pairs, is
  `Third.lean`. Its number is handed up by a solve of three.
* `bend_*` — a body that bends in the pull of its neighbours, to first order,
  has remainders of one neighbour and of two, and of no more. This is the form
  the law's third body takes.
* `ledger` — a difference between two models is the sum of the steps between
  them, in whatever order the steps are taken.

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

namespace CIRISHolon.Bodies

open Finset

variable {ι : Type*} [DecidableEq ι]

/-! ### The remainder -/

/-- What `S` has beyond the remainders of all its smaller parts. -/
noncomputable def remainder (E : Finset ι → ℝ) (S : Finset ι) : ℝ :=
  Finset.strongInductionOn S fun S ih =>
    E S - ∑ T ∈ S.ssubsets.attach, ih T.1 (mem_ssubsets.1 T.2)

theorem remainder_eq (E : Finset ι → ℝ) (S : Finset ι) :
    remainder E S = E S - ∑ T ∈ S.ssubsets, remainder E T := by
  unfold remainder
  rw [Finset.strongInductionOn_eq]
  congr 1
  exact Finset.sum_attach S.ssubsets fun T => remainder E T

/-- **The whole is the sum of the remainders of its parts.** -/
theorem whole (E : Finset ι → ℝ) (S : Finset ι) :
    E S = ∑ T ∈ S.powerset, remainder E T := by
  have h : S.powerset = insert S S.ssubsets := by
    ext T
    simp only [mem_powerset, mem_insert, mem_ssubsets]
    exact ⟨fun h => (eq_or_ssubset_of_subset h), fun h => h.elim (fun h => h ▸ Subset.refl _) (·.1)⟩
  have hn : S ∉ S.ssubsets := fun h => (mem_ssubsets.1 h).2 (Subset.refl S)
  rw [h, sum_insert hn, remainder_eq E S]
  ring

/-- **The remainders are forced.** Any numbers that add up to every energy are
    the remainders. -/
theorem remainder_unique (E r : Finset ι → ℝ)
    (h : ∀ S, E S = ∑ T ∈ S.powerset, r T) : r = remainder E := by
  funext S
  induction S using Finset.strongInduction with
  | H S ih =>
    have hp : S.powerset = insert S S.ssubsets := by
      ext T
      simp only [mem_powerset, mem_insert, mem_ssubsets]
      exact ⟨fun h => (eq_or_ssubset_of_subset h), fun h => h.elim (fun h => h ▸ Subset.refl _) (·.1)⟩
    have hn : S ∉ S.ssubsets := fun h => (mem_ssubsets.1 h).2 (Subset.refl S)
    have hs := h S
    rw [hp, sum_insert hn] at hs
    rw [remainder_eq E S, hs, sum_congr rfl fun T hT => ih T (mem_ssubsets.1 hT)]
    ring

/-! ### A law of so many bodies, and what it misses -/

/-- The law that carries every remainder of at most `n` bodies. -/
noncomputable def law (n : ℕ) (E : Finset ι → ℝ) (S : Finset ι) : ℝ :=
  ∑ T ∈ S.powerset.filter (fun T => T.card ≤ n), remainder E T

/-- **What the law misses is exactly the remainders of more bodies than it
    carries.** -/
theorem miss (n : ℕ) (E : Finset ι → ℝ) (S : Finset ι) :
    E S - law n E S = ∑ T ∈ S.powerset.filter (fun T => ¬ T.card ≤ n), remainder E T := by
  have h := sum_filter_add_sum_filter_not S.powerset (fun T => T.card ≤ n) (remainder E)
  rw [law, whole E S, ← h]
  ring

/-- On sets no larger than it carries, the law is the energy. -/
theorem law_exact (n : ℕ) (E : Finset ι → ℝ) (S : Finset ι) (h : S.card ≤ n) :
    law n E S = E S := by
  rw [law, whole E S, filter_true_of_mem]
  intro T hT
  exact (card_le_card (mem_powerset.1 hT)).trans h

/-- One more body in the law closes exactly that body count's remainders. -/
theorem law_succ (n : ℕ) (E : Finset ι → ℝ) (S : Finset ι) :
    law (n + 1) E S - law n E S =
      ∑ T ∈ S.powerset.filter (fun T => T.card = n + 1), remainder E T := by
  have hs : S.powerset.filter (fun T => T.card ≤ n + 1) =
      S.powerset.filter (fun T => T.card ≤ n) ∪ S.powerset.filter (fun T => T.card = n + 1) := by
    ext T
    simp only [mem_filter, mem_union, mem_powerset]
    constructor
    · rintro ⟨h, hc⟩
      rcases Nat.lt_or_ge n T.card with hl | hl
      · exact Or.inr ⟨h, by omega⟩
      · exact Or.inl ⟨h, hl⟩
    · rintro (⟨h, hc⟩ | ⟨h, hc⟩)
      · exact ⟨h, by omega⟩
      · exact ⟨h, by omega⟩
  have hd : Disjoint (S.powerset.filter (fun T => T.card ≤ n))
      (S.powerset.filter (fun T => T.card = n + 1)) := by
    rw [disjoint_left]
    intro T h1 h2
    have := (mem_filter.1 h1).2
    have := (mem_filter.1 h2).2
    omega
  rw [law, law, hs, sum_union hd]
  ring

/-! ### Bodies that do not meet -/

/-- `A` and `B` do not meet under `E`: every set of bodies drawn from them has
    the energy of its share in `A` and of its share in `B`. -/
def Apart (E : Finset ι → ℝ) (A B : Finset ι) : Prop :=
  ∀ S ⊆ A ∪ B, E S = E (S ∩ A) + E (S ∩ B)

/-- **Bodies that do not meet have no remainder together.** -/
theorem remainder_apart (E : Finset ι → ℝ) (A B : Finset ι) (hAB : Disjoint A B)
    (h0 : E ∅ = 0) (h : Apart E A B) :
    ∀ S ⊆ A ∪ B, (S ∩ A).Nonempty → (S ∩ B).Nonempty → remainder E S = 0 := by
  intro S
  induction S using Finset.strongInduction with
  | H S ih =>
    intro hS hA hB
    have r0 : remainder E ∅ = 0 := by
      have := whole E ∅
      rw [powerset_empty, sum_singleton, h0] at this
      exact this.symm
    -- the parts of S are those inside A, those inside B, and those that meet both
    have key : ∑ T ∈ S.ssubsets, remainder E T =
        ∑ T ∈ (S ∩ A).powerset, remainder E T + ∑ T ∈ (S ∩ B).powerset, remainder E T := by
      have hsplit : ∑ T ∈ S.ssubsets, remainder E T =
          ∑ T ∈ (S ∩ A).powerset ∪ (S ∩ B).powerset, remainder E T := by
        symm
        apply sum_subset
        · intro T hT
          rw [mem_ssubsets]
          rcases mem_union.1 hT with hT | hT
          · have hT := mem_powerset.1 hT
            refine ⟨hT.trans inter_subset_left, fun hc => ?_⟩
            obtain ⟨b, hb⟩ := hB
            have hbS := (mem_inter.1 hb).1
            have hbA := (mem_inter.1 (hT (hc hbS))).2
            exact (disjoint_left.1 hAB hbA) (mem_inter.1 hb).2
          · have hT := mem_powerset.1 hT
            refine ⟨hT.trans inter_subset_left, fun hc => ?_⟩
            obtain ⟨a, ha⟩ := hA
            have haS := (mem_inter.1 ha).1
            have haB := (mem_inter.1 (hT (hc haS))).2
            exact (disjoint_left.1 hAB (mem_inter.1 ha).2) haB
        · intro T hT hT'
          have hTS := mem_ssubsets.1 hT
          rw [mem_union, mem_powerset, mem_powerset, not_or] at hT'
          have hTAB : T ⊆ A ∪ B := hTS.1.trans hS
          refine ih T hTS hTAB ?_ ?_
          · -- T is not inside B, so it has a member in A
            by_contra hne
            rw [not_nonempty_iff_eq_empty] at hne
            apply hT'.2
            intro x hx
            refine mem_inter.2 ⟨hTS.1 hx, ?_⟩
            rcases mem_union.1 (hTAB hx) with hxA | hxB
            · exact absurd (mem_inter.2 ⟨hx, hxA⟩) (by rw [hne]; exact notMem_empty x)
            · exact hxB
          · by_contra hne
            rw [not_nonempty_iff_eq_empty] at hne
            apply hT'.1
            intro x hx
            refine mem_inter.2 ⟨hTS.1 hx, ?_⟩
            rcases mem_union.1 (hTAB hx) with hxA | hxB
            · exact hxA
            · exact absurd (mem_inter.2 ⟨hx, hxB⟩) (by rw [hne]; exact notMem_empty x)
      have hinter : (S ∩ A).powerset ∩ (S ∩ B).powerset = {∅} := by
        ext T
        simp only [mem_inter, mem_powerset, mem_singleton]
        constructor
        · rintro ⟨h1, h2⟩
          rw [eq_empty_iff_forall_notMem]
          intro x hx
          exact (disjoint_left.1 hAB (mem_inter.1 (h1 hx)).2) (mem_inter.1 (h2 hx)).2
        · rintro rfl
          exact ⟨empty_subset _, empty_subset _⟩
      have hu := sum_union_inter (s₁ := (S ∩ A).powerset) (s₂ := (S ∩ B).powerset)
        (f := remainder E)
      rw [hinter, sum_singleton, r0, add_zero] at hu
      rw [hsplit, hu]
    rw [remainder_eq E S, key, ← whole E (S ∩ A), ← whole E (S ∩ B), h S hS]
    ring

/-! ### Three bodies -/

/-- What the pairs miss on three bodies is the third body's remainder, no more
    and no less. -/
theorem three_miss (E : Finset (Fin 3) → ℝ) :
    E univ - law 2 E univ = remainder E univ := by
  rw [miss]
  have : (univ : Finset (Fin 3)).powerset.filter (fun T => ¬ T.card ≤ 2) = {univ} := by
    decide
  rw [this, sum_singleton]

/-! ### A body that bends -/

/-- A body that answers its neighbours' pulls `F j` to first order, with the
    answer `a`: its energy in the pull of the neighbours in `S`, along one
    direction. -/
noncomputable def bend (a : ℝ) (F : ι → ℝ) (S : Finset ι) : ℝ :=
  -(a / 2) * (∑ j ∈ S, F j) ^ 2

/-- What two neighbours do together to a body that bends: the product of their
    pulls, once. The energy of three bodies is this and is in no pair. -/
theorem bend_two (a : ℝ) (F : ι → ℝ) (i j : ι) (h : i ≠ j) :
    bend a F {i, j} - bend a F {i} - bend a F {j} = -a * (F i * F j) := by
  simp only [bend, sum_pair h, sum_singleton]
  ring

/-- **A body that bends to first order has no share for three neighbours or
    more**: the energy in the pull of three is the sum over the pairs of them
    less the sum over the single ones. -/
theorem bend_three (a : ℝ) (F : ι → ℝ) (i j k : ι) (hij : i ≠ j) (hik : i ≠ k) (hjk : j ≠ k) :
    bend a F {i, j, k} =
      bend a F {i, j} + bend a F {i, k} + bend a F {j, k}
        - bend a F {i} - bend a F {j} - bend a F {k} := by
  have h3 : ∑ x ∈ ({i, j, k} : Finset ι), F x = F i + (F j + F k) := by
    rw [sum_insert (by simp [hij, hik]), sum_pair hjk]
  simp only [bend, h3, sum_pair hij, sum_pair hik, sum_pair hjk, sum_singleton]
  ring

omit [DecidableEq ι] in
/-- For any number of neighbours the bend is one sum over neighbours and one
    over pairs of them, so a walk forms it from sums that each body keeps:
    `(∑ F)² = ∑ F² + (∑ F)² − ∑ F²`. -/
theorem bend_sums (a : ℝ) (F : ι → ℝ) (S : Finset ι) :
    bend a F S = ∑ j ∈ S, bend a F {j} + -(a / 2) * ((∑ j ∈ S, F j) ^ 2 - ∑ j ∈ S, F j ^ 2) := by
  simp only [bend, sum_singleton]
  rw [← mul_sum]
  ring

/-! ### The ledger -/

/-- **A difference is the sum of its steps.** `m 0` is the kernel's water as it
    stands, `m k` the water with `k` wires closed. -/
theorem ledger (m : ℕ → ℝ) (n : ℕ) :
    m n - m 0 = ∑ k ∈ range n, (m (k + 1) - m k) := by
  induction n with
  | zero => simp
  | succ n ih => rw [sum_range_succ, ← ih]; ring

end CIRISHolon.Bodies
