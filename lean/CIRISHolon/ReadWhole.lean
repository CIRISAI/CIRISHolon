/-
# The site is read whole: one reader, and the meeting's strength is the read's own

`CrewCharge.lean` takes the sentence that nothing reads a balanced set and finds what it does to the table of the
meetings' strengths. The research lead ruled on 2027-01-02 that the sentence covers the reader and every balanced set
(`conformance/unify/READ_WHOLE_RULING_2027-01-02.md`). This file takes the same sentence to the reader: a reader is a
thing that reads. A word has a read angle `ϑ` and a reader `r`; a set of words, alike along the line, turns the reader
`k` by the sum of the angles of those of its words that `k` reads (`turn`).

## PROVED

1. A NUMBER FOR EACH WORD THAT NO BALANCED SET ADDS UP IS LINEAR IN THE CHARGE (`blind_iff_linear`), and with one kind
   of charge it is one number times the charge (`blind_one_charge`).
2. WHAT EACH READER READS IS A LINEAR FORM IN THE CHARGES. No balanced set turns any reader exactly when, for every
   reader, the angles of its own words, with nothing for the rest, are linear in the charges (`read_form`). Where
   every word has the same reader, the angle is one linear form (`shared_reader_form`).
3. ONE CHARGE, ONE READER. With one kind of charge, no balanced set turns any reader if and only if every word's angle
   is one number times its charge and all the words that are read share one reader (`one_reader`).
4. A READER FOR EACH WORD READS THE COMPLETE SET. Where every word has a reader of its own, all the words together turn
   a word's reader by that word's angle (`own_reader_turned`). So where the words together are balanced and nothing
   reads a balanced set, no word is read (`own_readers_read_nothing`). This uses the complete set and no other.
5. THE MEETING IS THE READ WITH THE OTHER'S CHARGE IN THE MARK'S PLACE. If a pair's strength is one's read angle times
   the other's charge (`InReadersPlace`), and no balanced set turns a reader, then the strength is one number times the
   product of the two charges, the same number as the read's; it is the same both ways and it leaves every balanced
   set unread by every word (`meeting_forced`). Where two of a word of unit charge meet at `θ`, the number is `θ`
   (`record_number`).
6. THE SITE IS READ WHOLE. Walkers and a reader's mark on a site: the reads and the pairs' meetings are half the
   square of the site's whole, less each one's own square (`site_whole`). A part that adds up to nothing is not in the
   whole (`part_adds_nothing`).
7. THE SIXTEEN. In the electric charge, 3 on the sixteen (`sixteen_one_reader`); in the five signs, 2
   (`sixteen_read_form`); a reader for each of the sixteen reads nothing (`sixteen_own_readers`).

## WHAT THIS DOES NOT GIVE

* The sentence, and that it covers the reader. Both are ruled; here they are the hypothesis `ReadSilent`.
* `InReadersPlace`. It is MEET-READ's wording (`conformance/unify/A9B_ENCOUNTER1_STAKE.md`: "the other's colour spin
  in the reader's place") with the charge written in; the ruling of 2027-01-01 took MEET-READ as the walk's.
* That the charge the one reader counts is the electric one. That is the straight line's step 3.
* In the five signs, how many readers: 2 allows more than one. The count is a run's (`read_whole/check.mjs`).

## RELATIONAL

The thing is a site: its walkers and what reads them. What reads a site reads the sum of what is there. A part that
brings nothing to the sum is not there for the reader, and not for another walker.

## CREDIT

Silence as a form in the charges, and the step from rational relations to sets of words: `CrewCharge.lean`. MEET-READ:
ENCOUNTER-1. One bath between several parts, and a part a shared bath does not see: G. M. Palma, K.-A. Suominen and
A. K. Ekert (1996); P. Zanardi and M. Rasetti (1997). A coupling that is the square of one sum: D. C. Mattis (1976).
-/
import Mathlib
import CIRISHolon.CrewCharge

namespace CIRISHolon.ReadWhole

open CIRISHolon.CrewCharge

/-! ## 1. What no balanced set adds up -/

section Blind

variable {ι V : Type} [AddCommGroup V]

/-- A number for each word that every balanced set adds up to nothing. -/
def Blind (q : ι → V) (f : ι → ℝ) : Prop := ∀ s : Multiset ι, (s.map q).sum = 0 → (s.map f).sum = 0

variable [Module ℚ V]

/-- **BLIND TO THE BALANCED SETS IS LINEAR IN THE CHARGES.** -/
theorem blind_iff_linear (q : ι → V) (hq : Completes q) (f : ι → ℝ) :
    Blind q f ↔ ∃ φ : V →ₗ[ℚ] ℝ, ∀ i, f i = φ (q i) := by
  constructor
  · intro hb
    have hs : Silent q (fun i j => f i * f j) := by
      intro s hs p
      show (s.map fun j => f p * f j).sum = 0
      rw [Multiset.sum_map_mul_left, hb s hs, mul_zero]
    obtain ⟨β, -, hβ⟩ := (silent_iff_form q hq (fun i j => f i * f j) (fun i j => mul_comm _ _)).mp hs
    by_cases h0 : ∀ i, f i = 0
    · exact ⟨0, fun i => by rw [h0 i, LinearMap.zero_apply]⟩
    · push Not at h0
      obtain ⟨j, hj⟩ := h0
      refine ⟨(LinearMap.mul ℚ ℝ (f j)⁻¹).comp (β.flip (q j)), fun i => ?_⟩
      have e : β (q i) (q j) = f i * f j := (hβ i j).symm
      rw [LinearMap.comp_apply, LinearMap.flip_apply, LinearMap.mul_apply', e, mul_comm (f i) (f j), ← mul_assoc,
        inv_mul_cancel₀ hj, one_mul]
  · rintro ⟨φ, h⟩ s hs
    have e : f = fun i => φ (q i) := funext h
    rw [e, show (s.map fun i => φ (q i)) = (s.map q).map φ from (Multiset.map_map _ _ _).symm,
      ← map_multiset_sum, hs, map_zero]

/-- **ONE CHARGE, ONE NUMBER.** -/
theorem blind_one_charge (q : ι → ℚ) (hq : Completes q) (f : ι → ℝ) :
    Blind q f ↔ ∃ c : ℝ, ∀ i, f i = c * q i := by
  rw [blind_iff_linear q hq f]
  constructor
  · rintro ⟨φ, h⟩
    refine ⟨φ 1, fun i => ?_⟩
    have e : φ (q i) = q i • φ 1 := by rw [← map_smul, smul_eq_mul, mul_one]
    rw [h, e, Rat.smul_def, mul_comm]
  · rintro ⟨c, h⟩
    refine ⟨LinearMap.toSpanSingleton ℚ ℝ c, fun i => ?_⟩
    rw [h, LinearMap.toSpanSingleton_apply, Rat.smul_def, mul_comm]

end Blind

/-! ## 2. The readers -/

section Readers

variable {ι ρ V : Type} [AddCommGroup V] [DecidableEq ρ]

/-- What a set of words, alike along the line, turns the reader `k` by: the angles of the words that `k` reads. -/
noncomputable def turn (ϑ : ι → ℝ) (r : ι → ρ) (k : ρ) (s : Multiset ι) : ℝ :=
  (s.map fun i => if r i = k then ϑ i else 0).sum

/-- **NOTHING READS A BALANCED SET, THE READER INCLUDED**: a set whose charges add up to zero turns no reader. -/
def ReadSilent (q : ι → V) (ϑ : ι → ℝ) (r : ι → ρ) : Prop :=
  ∀ s : Multiset ι, (s.map q).sum = 0 → ∀ k, turn ϑ r k s = 0

theorem readSilent_iff_blind (q : ι → V) (ϑ : ι → ℝ) (r : ι → ρ) :
    ReadSilent q ϑ r ↔ ∀ k, Blind q (fun i => if r i = k then ϑ i else 0) :=
  ⟨fun h k s hs => h s hs k, fun h s hs k => h k s hs⟩

/-- **WHAT EACH READER READS IS A LINEAR FORM IN THE CHARGES.** -/
theorem read_form [Module ℚ V] (q : ι → V) (hq : Completes q) (ϑ : ι → ℝ) (r : ι → ρ) :
    ReadSilent q ϑ r ↔ ∀ k, ∃ φ : V →ₗ[ℚ] ℝ, ∀ i, (if r i = k then ϑ i else 0) = φ (q i) := by
  rw [readSilent_iff_blind]
  exact forall_congr' fun k => blind_iff_linear q hq _

/-- **ONE READER READS ONE LINEAR FORM**: where every word has the same reader, no balanced set turns it exactly when
    the angle is one linear form in the charges. -/
theorem shared_reader_form [Module ℚ V] (q : ι → V) (hq : Completes q) (ϑ : ι → ℝ) (k₀ : ρ) :
    ReadSilent q ϑ (fun _ => k₀) ↔ ∃ φ : V →ₗ[ℚ] ℝ, ∀ i, ϑ i = φ (q i) := by
  rw [read_form q hq]
  constructor
  · intro h
    obtain ⟨φ, hφ⟩ := h k₀
    exact ⟨φ, fun i => by have h1 := hφ i; rwa [ite_eq_left rfl] at h1⟩
  · rintro ⟨φ, hφ⟩ k
    by_cases h : k₀ = k
    · exact ⟨φ, fun i => by rw [ite_eq_left h]; exact hφ i⟩
    · exact ⟨0, fun i => by rw [ite_eq_right h, LinearMap.zero_apply]⟩

/-- **ONE CHARGE, ONE READER.** -/
theorem one_reader (q : ι → ℚ) (hq : Completes q) (ϑ : ι → ℝ) (r : ι → ρ) :
    ReadSilent q ϑ r ↔ ∃ c : ℝ, (∀ i, ϑ i = c * q i) ∧ ∀ i j, ϑ i ≠ 0 → ϑ j ≠ 0 → r i = r j := by
  rw [readSilent_iff_blind]
  constructor
  · intro hb
    have hc : ∀ k, ∃ c : ℝ, ∀ i, (if r i = k then ϑ i else 0) = c * q i := fun k =>
      (blind_one_charge q hq _).mp (hb k)
    choose c hc using hc
    by_cases h0 : ∀ i, ϑ i = 0
    · exact ⟨0, fun i => by rw [h0 i, zero_mul], fun i _ hi _ => absurd (h0 i) hi⟩
    · push Not at h0
      obtain ⟨i0, hi0⟩ := h0
      have e0 : ϑ i0 = c (r i0) * q i0 := by
        have h := hc (r i0) i0
        rwa [ite_eq_left rfl] at h
      have hc0 : c (r i0) ≠ 0 := fun h => hi0 (by rw [e0, h, zero_mul])
      have off : ∀ i, r i ≠ r i0 → c (r i0) * (q i : ℝ) = 0 := fun i hne => by
        have h := hc (r i0) i
        rw [ite_eq_right hne] at h
        exact h.symm
      have key : ∀ i, r i ≠ r i0 → ϑ i = 0 := fun i hne => by
        have h2 : (q i : ℝ) = 0 := (mul_eq_zero.mp (off i hne)).resolve_left hc0
        have h3 := hc (r i) i
        rw [ite_eq_left rfl] at h3
        rw [h3, h2, mul_zero]
      refine ⟨c (r i0), fun i => ?_, fun i j hi hj => ?_⟩
      · by_cases h : r i = r i0
        · have h1 := hc (r i0) i
          rwa [ite_eq_left h] at h1
        · rw [key i h, off i h]
      · have hi' : r i = r i0 := by_contra fun h => hi (key i h)
        have hj' : r j = r i0 := by_contra fun h => hj (key j h)
        rw [hi', hj']
  · rintro ⟨c, hϑ, hr⟩ k
    rw [blind_one_charge q hq]
    by_cases h : ∃ i0, r i0 = k ∧ ϑ i0 ≠ 0
    · obtain ⟨i0, hk, hi0⟩ := h
      refine ⟨c, fun i => ?_⟩
      show (if r i = k then ϑ i else 0) = c * (q i : ℝ)
      by_cases hi : r i = k
      · rw [ite_eq_left hi, hϑ i]
      · rw [ite_eq_right hi]
        by_contra hne
        have hread : ϑ i ≠ 0 := fun h0 => hne (by rw [← hϑ i, h0])
        exact hi ((hr i i0 hread hi0).trans hk)
    · push Not at h
      refine ⟨0, fun i => ?_⟩
      show (if r i = k then ϑ i else 0) = 0 * (q i : ℝ)
      by_cases hi : r i = k
      · rw [ite_eq_left hi, h i hi, zero_mul]
      · rw [ite_eq_right hi, zero_mul]

/-- With a reader for each word, all the words together turn a word's reader by that word's angle. -/
theorem own_reader_turned [Fintype ι] (ϑ : ι → ℝ) (r : ι → ρ) (hr : Function.Injective r) (i : ι) :
    turn ϑ r (r i) (Finset.univ : Finset ι).val = ϑ i := by
  classical
  have e : (fun j => if r j = r i then ϑ j else 0) = fun j => if j = i then ϑ j else 0 := by
    funext j
    by_cases h : j = i
    · rw [ite_eq_left h, ite_eq_left (congrArg r h)]
    · rw [ite_eq_right h, ite_eq_right fun h' => h (hr h')]
  unfold turn
  rw [e]
  change ∑ j, (if j = i then ϑ j else 0) = ϑ i
  simp

/-- **A READER FOR EACH WORD READS THE COMPLETE SET**: where the words together are balanced and no reader is turned
    by them, no word is read. -/
theorem own_readers_read_nothing [Fintype ι] (ϑ : ι → ℝ) (r : ι → ρ) (hr : Function.Injective r)
    (h : ∀ k, turn ϑ r k (Finset.univ : Finset ι).val = 0) (i : ι) : ϑ i = 0 := by
  rw [← own_reader_turned ϑ r hr i]
  exact h (r i)

end Readers

/-! ## 3. The meeting -/

section Meeting

variable {ι ρ : Type} [DecidableEq ρ]

/-- MEET-READ with the charge written in: a pair's strength is the one's read angle times the other's charge, the
    other's charged sign standing where the reader's mark stands. -/
def InReadersPlace (q : ι → ℚ) (ϑ : ι → ℝ) (g : ι → ι → ℝ) : Prop := ∀ i j, g i j = ϑ i * q j

/-- **THE MEETING'S STRENGTH IS THE READ'S OWN NUMBER TIMES THE TWO CHARGES.** -/
theorem meeting_forced (q : ι → ℚ) (hq : Completes q) (ϑ : ι → ℝ) (r : ι → ρ) (g : ι → ι → ℝ)
    (hs : ReadSilent q ϑ r) (hp : InReadersPlace q ϑ g) :
    ∃ c : ℝ, (∀ i, ϑ i = c * q i) ∧ (∀ i j, g i j = c * (q i * q j)) ∧ (∀ i j, g i j = g j i) ∧ Silent q g := by
  obtain ⟨c, hϑ, -⟩ := (one_reader q hq ϑ r).mp hs
  have hg : ∀ i j, g i j = c * (q i * q j) := fun i j => by rw [hp i j, hϑ i]; ring
  have hsym : ∀ i j, g i j = g j i := fun i j => by rw [hg i j, hg j i]; ring
  exact ⟨c, hϑ, hg, hsym, (one_charge q hq g hsym).mpr ⟨c, hg⟩⟩

/-- Where two of a word of unit charge meet at `θ`, the number is `θ`. -/
theorem record_number (q : ι → ℚ) (g : ι → ι → ℝ) (c θ : ℝ) (hg : ∀ i j, g i j = c * (q i * q j)) (e : ι)
    (he : q e * q e = 1) (hθ : g e e = θ) : c = θ := by
  have h1 : ((q e : ℝ) * (q e : ℝ)) = 1 := by exact_mod_cast he
  rw [← hθ, hg e e, h1, mul_one]

end Meeting

/-! ## 4. The site's whole -/

section Whole

variable {κ : Type} [DecidableEq κ]

/-- **THE SITE IS READ WHOLE.** `a i` is a walker's charge with its sign along the line and `m` the reader's mark.
    The reads, `m` times each `a i`, and the pairs' meetings, each pair once, are half the square of the site's whole
    less each one's own square. -/
theorem site_whole (S : Finset κ) (a : κ → ℝ) (m : ℝ) :
    m * ∑ i ∈ S, a i + (1 / 2) * ∑ i ∈ S, ∑ j ∈ S.erase i, a i * a j =
      ((∑ i ∈ S, a i + m) ^ 2 - ∑ i ∈ S, a i * a i - m ^ 2) / 2 := by
  have h : ∀ i ∈ S, ∑ j ∈ S.erase i, a i * a j = a i * ∑ j ∈ S, a j - a i * a i := fun i hi => by
    have h1 := Finset.add_sum_erase S (fun j => a i * a j) hi
    have h2 := Finset.mul_sum S a (a i)
    beta_reduce at h1
    linarith
  rw [Finset.sum_congr rfl h, Finset.sum_sub_distrib, ← Finset.sum_mul]
  ring

/-- A part that adds up to nothing is not in the whole. -/
theorem part_adds_nothing (S T : Finset κ) (hT : T ⊆ S) (a : κ → ℝ) (h : ∑ i ∈ T, a i = 0) :
    ∑ i ∈ S, a i = ∑ i ∈ S \ T, a i := by
  rw [← Finset.sum_sdiff hT, h, add_zero]

end Whole

/-! ## 5. The sixteen -/

section Sixteen

variable {ρ : Type} [DecidableEq ρ]

/-- **THE SIXTEEN, IN THE ELECTRIC CHARGE**: one reader, each word's angle its charge times one number. -/
theorem sixteen_one_reader (ϑ : Sixteen → ℝ) (r : Sixteen → ρ) :
    ReadSilent electric ϑ r ↔
      ∃ c : ℝ, (∀ w, ϑ w = c * electric w) ∧ ∀ v w, ϑ v ≠ 0 → ϑ w ≠ 0 → r v = r w :=
  one_reader electric (completes_of_balanced electric electric_balanced) ϑ r

/-- **THE SIXTEEN, IN THE FIVE SIGNS**: each reader reads a linear form in the signs. -/
theorem sixteen_read_form (ϑ : Sixteen → ℝ) (r : Sixteen → ρ) :
    ReadSilent five ϑ r ↔
      ∀ k, ∃ φ : (Fin 5 → ℚ) →ₗ[ℚ] ℝ, ∀ w, (if r w = k then ϑ w else 0) = φ (five w) :=
  read_form five (completes_of_balanced five five_balanced) ϑ r

/-- **A READER FOR EACH OF THE SIXTEEN READS NOTHING**, by the complete sixteen alone. -/
theorem sixteen_own_readers (ϑ : Sixteen → ℝ) (r : Sixteen → ρ) (hr : Function.Injective r)
    (h : ∀ k, turn ϑ r k (Finset.univ : Finset Sixteen).val = 0) (w : Sixteen) : ϑ w = 0 :=
  own_readers_read_nothing ϑ r hr h w

end Sixteen

/-! ## 6. Planted false forms -/

/- PLANTED FALSE (must fail): the angle as the charge with no word of the readers.
theorem one_reader_planted {ι ρ : Type} [DecidableEq ρ] (q : ι → ℚ) (hq : Completes q) (ϑ : ι → ℝ) (r : ι → ρ) :
    ReadSilent q ϑ r ↔ ∃ c : ℝ, ∀ i, ϑ i = c * q i :=
  one_reader q hq ϑ r
-/

/- PLANTED FALSE (must fail): the strength with the sum of the two charges.
theorem meeting_planted {ι ρ : Type} [DecidableEq ρ] (q : ι → ℚ) (hq : Completes q) (ϑ : ι → ℝ) (r : ι → ρ)
    (g : ι → ι → ℝ) (hs : ReadSilent q ϑ r) (hp : InReadersPlace q ϑ g) :
    ∃ c : ℝ, ∀ i j, g i j = c * (q i + q j) := by
  obtain ⟨c, -, hg, -⟩ := meeting_forced q hq ϑ r g hs hp
  exact ⟨c, hg⟩
-/

/- PLANTED FALSE (must fail): the whole with each pair counted twice.
theorem site_whole_planted {κ : Type} [DecidableEq κ] (S : Finset κ) (a : κ → ℝ) (m : ℝ) :
    m * ∑ i ∈ S, a i + ∑ i ∈ S, ∑ j ∈ S.erase i, a i * a j =
      ((∑ i ∈ S, a i + m) ^ 2 - ∑ i ∈ S, a i * a i - m ^ 2) / 2 :=
  site_whole S a m
-/

end CIRISHolon.ReadWhole
