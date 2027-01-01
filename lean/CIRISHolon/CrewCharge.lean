/-
# How a meeting's strength goes with charge

`CrewMeet.lean` gives the meeting at every number of walkers: two walkers on a site turn by the strength of their two
words, and a crew by the sum over its pairs. The strength of each pair of words is a table there, and every statement
holds for every table. This file takes one sentence of the record and finds what it does to the table. The sentence is
the twelve steps' eleventh: the sixteen words together are balanced in every charge, so nothing reads them but
gravity.

## PROVED

1. SILENCE IS A FORM IN THE CHARGES. Let every word have a set of words that balances it. A table, the same both ways,
   leaves every balanced set unread by every word exactly when the strength of two words is a symmetric form in their
   two charges (`silent_iff_form`). Where there is one kind of charge it is one number times the product of the two
   (`one_charge`).
2. THE WALK'S RULE THEN READS EACH SITE WHOLE. With such a table the pairs on a site add up to half the form of the
   site's whole, less the walkers' own (`e2_whole`, `e2_sites`). The whole is the sum of the charges there, each with
   the sign its walker has along the line. So a part of the crew that stands on one site and brings nothing to it is
   not met by any other walker (`balanced_part_unmet`).
3. ONE STRENGTH FOR EVERY PAIR IS NOT SUCH A TABLE. At one strength a part of alike walkers on a site is met by its
   count (`equal_table_counts`), and the sixteen by sixteen strengths (`equal_table_reads_sixteen`). Such a table is
   silent only when the strength is zero (`equal_table_silent_iff`).
4. THE SIXTEEN. Their five signs add up to nothing (`sixteen_signs`), and so does their charge (`sixteen_charge`), so
   every word of the sixteen has its balancing set, the other fifteen. 1 then holds on them: in the five signs
   (`sixteen_form`) and in the electric charge (`sixteen_one_charge`).
5. A THING AND ITS ANTIPARTICLE. A form in the charges is the same with both charges reversed (`form_reversed`), as
   the walk's CPT map asks of the meeting (`CrewCPT.pairs_beat_backward`). A strength for two of one word that goes
   with the charge itself, and not with its square, is the same for the antiparticle only when it is zero
   (`odd_strength_zero`).

## WHAT THIS DOES NOT GIVE

* The sentence. It is the hypothesis `Silent` here. The record says it of the complete sixteen; `Silent` says it of
  every set that is balanced in every charge.
* The one number of `one_charge`, and the fifteen of a symmetric form in five charges.
* Which charges a meeting reads: the five signs, or the electric charge alone.

## RELATIONAL

The thing is a set of words and one more that meets it. What is between them is a product of two charges, each with
the sign of its walker along the line. A set whose charges add up to nothing gives the product nothing.

## CREDIT

The pairs' meeting: `CrewMeet.lean`. The sixteen's balance: `Locks.sixteen_balanced`, and for the five signs of the
spinor of Spin(10) F. Wilczek and A. Zee (1982). A coupling of spins along one line that is the product of a mark on
each: D. C. Mattis (1976); its energy as the square of one sum is the same step. That a linear relation kept by a
function makes it linear is linear algebra.
-/
import Mathlib
import CIRISHolon.CrewMeet
import CIRISHolon.StraightLine

namespace CIRISHolon.CrewCharge

open CIRISHolon.CrewMeet

/-! ## 1. A table that leaves every balanced set unread -/

section Table

variable {ι V : Type} [AddCommGroup V]

/-- What a set of words, each counted as often as it stands there, does to one more word `p` when all have the same
    value of the line: the sum of the pairs' strengths. -/
noncomputable def load (g : ι → ι → ℝ) (p : ι) (s : Multiset ι) : ℝ := (s.map (g p)).sum

/-- **NOTHING READS A BALANCED SET**: a set whose charges add up to zero does nothing to any word. -/
def Silent (q : ι → V) (g : ι → ι → ℝ) : Prop := ∀ s : Multiset ι, (s.map q).sum = 0 → ∀ p, load g p s = 0

/-- Every word has a set that balances it. -/
def Completes (q : ι → V) : Prop := ∀ i, ∃ s : Multiset ι, q i + (s.map q).sum = 0

/-- Where all the words together are balanced, the rest balance each one. -/
theorem completes_of_balanced [Fintype ι] [DecidableEq ι] (q : ι → V) (h : ∑ i, q i = 0) : Completes q := fun i =>
  ⟨(Finset.univ.erase i).val, by rw [← h]; exact Finset.add_sum_erase Finset.univ q (Finset.mem_univ i)⟩

/-- Whole numbers of words, the negative ones taken as their balancing sets: a sum over the set made so is the sum with
    the numbers. -/
theorem sum_of_copies {W : Type} [AddCommGroup W] (c : ι → Multiset ι) (φ : ι → W)
    (hφ : ∀ i, φ i + ((c i).map φ).sum = 0) (S : Finset ι) (z : ι → ℤ) :
    ((∑ i ∈ S, ((z i).toNat • ({i} : Multiset ι) + (-(z i)).toNat • c i)).map φ).sum = ∑ i ∈ S, z i • φ i := by
  let H : Multiset ι →+ W := Multiset.sumAddMonoidHom.comp (Multiset.mapAddMonoidHom φ)
  change H _ = _
  rw [map_sum]
  refine Finset.sum_congr rfl fun i _ => ?_
  have h1 : H {i} = φ i := by simp [H]
  have h2 : H (c i) = -φ i := eq_neg_of_add_eq_zero_right (hφ i)
  rw [map_add, map_nsmul, map_nsmul, h1, h2, smul_neg, ← sub_eq_add_neg, ← natCast_zsmul, ← natCast_zsmul, ← sub_smul,
    Int.toNat_sub_toNat_neg]

variable [Module ℚ V]

/-- A relation between the charges, with rational numbers, is a relation between the strengths. -/
theorem silent_relation (q : ι → V) (hq : Completes q) (g : ι → ι → ℝ) (hs : Silent q g) (p : ι) (n : ι →₀ ℚ)
    (hn : ∑ i ∈ n.support, n i • q i = 0) : ∑ i ∈ n.support, (n i : ℝ) * g p i = 0 := by
  choose c hc using hq
  have fc : ∀ i, g p i + ((c i).map (g p)).sum = 0 := fun i => by
    have h := hs (i ::ₘ c i) (by simpa using hc i) p
    simpa [load] using h
  set d : ℕ := ∏ i ∈ n.support, (n i).den with hd
  have hd0 : d ≠ 0 := Finset.prod_ne_zero_iff.mpr fun i _ => (n i).den_nz
  have hz : ∀ i, ∃ z : ℤ, (d : ℚ) * n i = z := fun i => by
    by_cases h : i ∈ n.support
    · obtain ⟨k, hk⟩ := Finset.dvd_prod_of_mem (fun i => (n i).den) h
      refine ⟨k * (n i).num, ?_⟩
      have e : (n i) * ((n i).den : ℚ) = (n i).num := Rat.mul_den_eq_num (n i)
      rw [hd, hk]
      push_cast
      rw [← e]
      ring
    · exact ⟨0, by rw [Finsupp.notMem_support_iff.mp h]; simp⟩
  choose z hz using hz
  have hsum : ∑ i ∈ n.support, z i • q i = 0 := by
    have e : ∀ i ∈ n.support, z i • q i = (d : ℚ) • (n i • q i) := fun i _ => by
      rw [smul_smul, hz i, Int.cast_smul_eq_zsmul]
    rw [Finset.sum_congr rfl e, ← Finset.smul_sum, hn, smul_zero]
  have h := hs _ ((sum_of_copies c q hc n.support z).trans hsum) p
  rw [load, sum_of_copies c (g p) fc n.support z] at h
  have e : ∑ i ∈ n.support, z i • g p i = (d : ℝ) * ∑ i ∈ n.support, (n i : ℝ) * g p i := by
    rw [Finset.mul_sum]
    refine Finset.sum_congr rfl fun i _ => ?_
    rw [zsmul_eq_mul, ← mul_assoc]
    congr 1
    exact_mod_cast (hz i).symm
  rw [e] at h
  exact (mul_eq_zero.mp h).resolve_left (Nat.cast_ne_zero.mpr hd0)

/-- **SILENCE IS A FORM IN THE CHARGES.** -/
theorem silent_iff_form (q : ι → V) (hq : Completes q) (g : ι → ι → ℝ) (hg : ∀ i j, g i j = g j i) :
    Silent q g ↔ ∃ β : V →ₗ[ℚ] V →ₗ[ℚ] ℝ, (∀ x y, β x y = β y x) ∧ ∀ i j, g i j = β (q i) (q j) := by
  constructor
  · intro hs
    let Q : (ι →₀ ℚ) →ₗ[ℚ] V := Finsupp.linearCombination ℚ q
    let G : (ι →₀ ℚ) →ₗ[ℚ] (ι →₀ ℚ) →ₗ[ℚ] ℝ := Finsupp.linearCombination ℚ fun i => Finsupp.linearCombination ℚ (g i)
    have hG : ∀ i j, G (Finsupp.single i 1) (Finsupp.single j 1) = g i j := fun i j => by simp [G]
    have hQ : ∀ i, Q (Finsupp.single i 1) = q i := fun i => by simp [Q]
    have hsym : ∀ m n, G m n = G n m := by
      have e : G = G.flip := by
        ext i j
        simp [G, hg i j]
      intro m n
      conv_lhs => rw [e]
      rfl
    have hker : ∀ n, Q n = 0 → ∀ m, G m n = 0 := by
      intro n hn m
      have h1 : ∀ i, (Finsupp.linearCombination ℚ (g i)) n = 0 := fun i => by
        have h := silent_relation q hq g hs i n (by simpa [Q, Finsupp.linearCombination_apply, Finsupp.sum] using hn)
        rw [Finsupp.linearCombination_apply, Finsupp.sum]
        rw [← h]
        exact Finset.sum_congr rfl fun j _ => by rw [Rat.smul_def]
      change (Finsupp.linearCombination ℚ fun i => Finsupp.linearCombination ℚ (g i)) m n = 0
      rw [Finsupp.linearCombination_apply, Finsupp.sum, LinearMap.sum_apply]
      exact Finset.sum_eq_zero fun i _ => by rw [LinearMap.smul_apply, h1 i, smul_zero]
    obtain ⟨s, hsr⟩ := Q.rangeRestrict.exists_rightInverse_of_surjective Q.range_rangeRestrict
    obtain ⟨S, hS⟩ := s.exists_extend
    have hback : ∀ i, Q (S (q i) - Finsupp.single i 1) = 0 := fun i => by
      have hm : q i ∈ LinearMap.range Q := ⟨Finsupp.single i 1, hQ i⟩
      have e1 : S (q i) = s ⟨q i, hm⟩ := by rw [← hS]; rfl
      have e2 : Q (s ⟨q i, hm⟩) = q i := by
        have h := congrArg Subtype.val (LinearMap.congr_fun hsr ⟨q i, hm⟩)
        simpa using h
      rw [map_sub, e1, e2, hQ, sub_self]
    have hput : ∀ m i, G m (S (q i)) = G m (Finsupp.single i 1) := fun m i => by
      have h := hker _ (hback i) m
      rwa [map_sub, sub_eq_zero] at h
    refine ⟨G.compl₁₂ S S, fun x y => hsym _ _, fun i j => ?_⟩
    change g i j = G (S (q i)) (S (q j))
    rw [hput, hsym, hput, hG, hg]
  · rintro ⟨β, -, h⟩ s hs p
    have e : g p = fun i => β (q p) (q i) := funext fun i => h p i
    rw [load, e, show (s.map fun i => β (q p) (q i)) = (s.map q).map (β (q p)) from (Multiset.map_map _ _ _).symm,
      ← map_multiset_sum, hs, map_zero]

/-- **ONE CHARGE, ONE NUMBER.** -/
theorem one_charge (q : ι → ℚ) (hq : Completes q) (g : ι → ι → ℝ) (hg : ∀ i j, g i j = g j i) :
    Silent q g ↔ ∃ c : ℝ, ∀ i j, g i j = c * (q i * q j) := by
  rw [silent_iff_form q hq g hg]
  constructor
  · rintro ⟨β, -, h⟩
    refine ⟨β 1 1, fun i j => ?_⟩
    have e : β (q i) (q j) = (q i : ℝ) * ((q j : ℝ) * β 1 1) := by
      have h1 : β (q i) = q i • β 1 := by rw [← map_smul, smul_eq_mul, mul_one]
      have h2 : β 1 (q j) = q j • β 1 1 := by rw [← map_smul, smul_eq_mul, mul_one]
      rw [h1, LinearMap.smul_apply, h2, Rat.smul_def, Rat.smul_def]
    rw [h, e]
    ring
  · rintro ⟨c, h⟩
    refine ⟨(LinearMap.mul ℚ ℚ).compr₂ ((LinearMap.toSpanSingleton ℚ ℝ c)), fun x y => ?_, fun i j => ?_⟩
    · simp [mul_comm]
    · rw [h]
      simp [Rat.smul_def]
      ring

/-- A form is the same with both charges reversed: a thing and its antiparticle meet at one strength. -/
theorem form_reversed (β : V →ₗ[ℚ] V →ₗ[ℚ] ℝ) (x y : V) : β (-x) (-y) = β x y := by simp

omit [Module ℚ V] in
/-- A strength that changes sign with the charge and is the same for the antiparticle is zero. -/
theorem odd_strength_zero (f : V → ℝ) (hodd : ∀ v, f (-v) = -f v) (hsame : ∀ v, f (-v) = f v) (v : V) : f v = 0 := by
  have h := hodd v
  rw [hsame v] at h
  linarith

/-- At one strength for every pair a set does to a word its count times the strength. -/
theorem equal_load (κ₀ : ℝ) (p : ι) (s : Multiset ι) : load (fun _ _ => κ₀) p s = Multiset.card s * κ₀ := by
  simp [load]

omit [Module ℚ V] in
/-- **ONE STRENGTH FOR EVERY PAIR** leaves balanced sets unread only when it is zero. -/
theorem equal_table_silent_iff (q : ι → V) (s : Multiset ι) (hs : (s.map q).sum = 0) (hn : s ≠ 0) (κ₀ : ℝ) :
    Silent q (fun _ _ => κ₀) ↔ κ₀ = 0 := by
  constructor
  · intro h
    obtain ⟨p, -⟩ := Multiset.exists_mem_of_ne_zero hn
    have e := h s hs p
    rw [equal_load] at e
    exact (mul_eq_zero.mp e).resolve_left (Nat.cast_ne_zero.mpr (Multiset.card_pos.mpr hn).ne')
  · rintro rfl t - p
    rw [equal_load, mul_zero]

end Table

/-! ## 2. The rule on a site, with such a table -/

section Site

variable {κ V : Type} [Fintype κ] [DecidableEq κ] [AddCommGroup V] [Module ℚ V] {τ : Type} [DecidableEq τ]

/-- A charge with the sign of the line's value: what a walker brings to its site. -/
def brought (ε : Bool) (v : V) : V := if ε then -v else v

/-- What the walkers at a site bring to it, all together. -/
def whole (Q : κ → V) (X : κ → τ) (ε : κ → Bool) (x : τ) : V := ∑ k, if X k = x then brought (ε k) (Q k) else 0

/-- The form of two walkers' parts is the pair's strength times the product of the two signs. -/
theorem form_brought (β : V →ₗ[ℚ] V →ₗ[ℚ] ℝ) (a b : Bool) (v w : V) :
    β (brought a v) (brought b w) = β v w * (sg a * sg b) := by
  cases a <;> cases b <;> simp [brought, sg]

/-- **THE PAIRS OF A CREW, AS SITES**: each walker against its site's whole, less the walker against itself, halved. -/
theorem e2_whole (β : V →ₗ[ℚ] V →ₗ[ℚ] ℝ) (Q : κ → V) (X : κ → τ) (ε : κ → Bool) :
    e2 (fun j k => β (Q j) (Q k)) X ε
      = (∑ j, β (brought (ε j) (Q j)) (whole Q X ε (X j)) - ∑ j, β (Q j) (Q j)) / 2 := by
  unfold e2
  congr 1
  rw [← Finset.sum_sub_distrib]
  refine Finset.sum_congr rfl fun j _ => ?_
  have h1 : β (brought (ε j) (Q j)) (whole Q X ε (X j))
      = ∑ k, if X j = X k then β (Q j) (Q k) * (sg (ε j) * sg (ε k)) else 0 := by
    unfold whole
    rw [map_sum]
    refine Finset.sum_congr rfl fun k _ => ?_
    by_cases h : X j = X k
    · rw [ite_eq_left h.symm, ite_eq_left h, form_brought]
    · rw [ite_eq_right (Ne.symm h), ite_eq_right h, map_zero]
  rw [h1]
  have h2 : β (Q j) (Q j) = ∑ k, if k = j then β (Q j) (Q k) * (sg (ε j) * sg (ε k)) else 0 := by
    rw [Finset.sum_ite_eq' Finset.univ j, ite_eq_left (Finset.mem_univ j), sg_sq, mul_one]
  conv_rhs => rw [h2]
  rw [← Finset.sum_sub_distrib]
  refine Finset.sum_congr rfl fun k _ => ?_
  by_cases hjk : k = j
  · subst hjk
    simp
  · by_cases h : X j = X k
    · simp [h, hjk, Ne.symm hjk]
    · simp [h, hjk]

omit [DecidableEq κ] in
theorem form_whole (β : V →ₗ[ℚ] V →ₗ[ℚ] ℝ) (Q : κ → V) (X : κ → τ) (ε : κ → Bool) (x : τ) (y : V) :
    β (whole Q X ε x) y = ∑ j, if X j = x then β (brought (ε j) (Q j)) y else 0 := by
  unfold whole
  rw [map_sum, LinearMap.sum_apply]
  refine Finset.sum_congr rfl fun j _ => ?_
  by_cases hx : X j = x
  · rw [ite_eq_left hx, ite_eq_left hx]
  · rw [ite_eq_right hx, ite_eq_right hx, map_zero, LinearMap.zero_apply]

/-- **EACH SITE IS READ WHOLE**: the crew's angle is half the sum over the sites of the form of the site's whole, less
    half the walkers' own. -/
theorem e2_sites [Fintype τ] (β : V →ₗ[ℚ] V →ₗ[ℚ] ℝ) (Q : κ → V) (X : κ → τ) (ε : κ → Bool) :
    e2 (fun j k => β (Q j) (Q k)) X ε
      = (∑ x, β (whole Q X ε x) (whole Q X ε x) - ∑ j, β (Q j) (Q j)) / 2 := by
  rw [e2_whole]
  congr 2
  have h : ∀ x, β (whole Q X ε x) (whole Q X ε x)
      = ∑ j, if X j = x then β (brought (ε j) (Q j)) (whole Q X ε (X j)) else 0 := fun x => by
    rw [form_whole]
    refine Finset.sum_congr rfl fun j _ => ?_
    by_cases hx : X j = x
    · rw [ite_eq_left hx, ite_eq_left hx, hx]
    · rw [ite_eq_right hx, ite_eq_right hx]
  simp only [h]
  rw [Finset.sum_comm]
  refine Finset.sum_congr rfl fun j _ => ?_
  rw [Finset.sum_ite_eq Finset.univ (X j), ite_eq_left (Finset.mem_univ _)]

/-- What a part `S` of the crew does to one more walker `k`: the rule's own pairs, `k` with each of `S` on its site. -/
noncomputable def onOne (g : κ → κ → ℝ) (X : κ → τ) (ε : κ → Bool) (S : Finset κ) (k : κ) : ℝ :=
  ∑ j ∈ S, if X k = X j then g k j * (sg (ε k) * sg (ε j)) else 0

omit [Fintype κ] [DecidableEq κ] in
/-- **A PART THAT BRINGS NOTHING TO ITS SITE IS NOT MET**, by any walker, whatever the walker's charge and sign. -/
theorem balanced_part_unmet (β : V →ₗ[ℚ] V →ₗ[ℚ] ℝ) (Q : κ → V) (X : κ → τ) (ε : κ → Bool) (S : Finset κ) (x : τ)
    (hS : ∀ j ∈ S, X j = x) (h0 : ∑ j ∈ S, brought (ε j) (Q j) = 0) (k : κ) :
    onOne (fun j k => β (Q j) (Q k)) X ε S k = 0 := by
  unfold onOne
  by_cases h : X k = x
  · have e : ∀ j ∈ S, (if X k = X j then β (Q k) (Q j) * (sg (ε k) * sg (ε j)) else 0)
        = β (brought (ε k) (Q k)) (brought (ε j) (Q j)) := fun j hj => by
      rw [ite_eq_left (h.trans (hS j hj).symm), form_brought]
    rw [Finset.sum_congr rfl e, ← map_sum, h0, map_zero]
  · exact Finset.sum_eq_zero fun j hj => ite_eq_right fun e => h (e.trans (hS j hj))

omit [Fintype κ] [DecidableEq κ] in
/-- At one strength for every pair, a part of alike walkers on a site is met by its count. -/
theorem equal_table_counts (κ₀ : ℝ) (X : κ → τ) (b : Bool) (S : Finset κ) (x : τ) (hS : ∀ j ∈ S, X j = x) (k : κ)
    (hk : X k = x) : onOne (fun _ _ => κ₀) X (fun _ => b) S k = S.card * κ₀ := by
  unfold onOne
  rw [Finset.sum_congr rfl fun j hj => ite_eq_left (hk.trans (hS j hj).symm)]
  simp [sg_sq]

end Site

/-! ## 3. The sixteen -/

section Sixteen

open CIRISHolon.StraightLine (Word Allowed charge6)

/-- The sixteen words of one generation: five signs with one parity. -/
abbrev Sixteen := {w : Word // Allowed w}

/-- The five signs of a word. -/
def signs (w : Word) : Fin 5 → ℤ :=
  ![StraightLine.sg w.1, StraightLine.sg w.2.1, StraightLine.sg w.2.2.1, StraightLine.sg w.2.2.2.1,
    StraightLine.sg w.2.2.2.2]

set_option maxRecDepth 100000 in
set_option maxHeartbeats 4000000 in
/-- Each of the five signs adds up to nothing over the sixteen. -/
theorem sixteen_signs : ∀ a : Fin 5, ∑ w : Sixteen, signs w.1 a = 0 := by decide

set_option maxRecDepth 100000 in
set_option maxHeartbeats 4000000 in
/-- So does the electric charge. -/
theorem sixteen_charge : ∑ w : Sixteen, charge6 w.1 = 0 := by decide

/-- The five signs as a charge with five parts. -/
def five (w : Sixteen) : Fin 5 → ℚ := fun a => (signs w.1 a : ℚ)

/-- The electric charge, in sixths. -/
def electric (w : Sixteen) : ℚ := (charge6 w.1 : ℚ)

theorem five_balanced : ∑ w, five w = 0 := by
  funext a
  rw [Finset.sum_apply]
  have h : ((∑ w : Sixteen, signs w.1 a : ℤ) : ℚ) = 0 := by rw [sixteen_signs a, Int.cast_zero]
  rw [Int.cast_sum] at h
  exact h

theorem electric_balanced : ∑ w, electric w = 0 := by
  unfold electric
  exact_mod_cast sixteen_charge

/-- **THE SIXTEEN, IN THE FIVE SIGNS.** -/
theorem sixteen_form (g : Sixteen → Sixteen → ℝ) (hg : ∀ i j, g i j = g j i) :
    Silent five g ↔ ∃ β : (Fin 5 → ℚ) →ₗ[ℚ] (Fin 5 → ℚ) →ₗ[ℚ] ℝ, (∀ x y, β x y = β y x) ∧
      ∀ i j, g i j = β (five i) (five j) :=
  silent_iff_form five (completes_of_balanced five five_balanced) g hg

/-- **THE SIXTEEN, IN THE ELECTRIC CHARGE**: one number is left. -/
theorem sixteen_one_charge (g : Sixteen → Sixteen → ℝ) (hg : ∀ i j, g i j = g j i) :
    Silent electric g ↔ ∃ c : ℝ, ∀ i j, g i j = c * (electric i * electric j) :=
  one_charge electric (completes_of_balanced electric electric_balanced) g hg

/-- At one strength for every pair the sixteen, alike along the line, turn every word by sixteen strengths. -/
theorem equal_table_reads_sixteen (κ₀ : ℝ) (p : Sixteen) :
    load (fun _ _ => κ₀) p (Finset.univ : Finset Sixteen).val = 16 * κ₀ := by
  rw [equal_load, show Multiset.card (Finset.univ : Finset Sixteen).val = 16 from StraightLine.sixteen_words]
  norm_num

/-- **SO ONE STRENGTH FOR EVERY PAIR IS NOT THE RULE OF THE SENTENCE**, unless it is zero. -/
theorem equal_table_on_sixteen (κ₀ : ℝ) : Silent five (fun _ _ => κ₀) ↔ κ₀ = 0 := by
  refine equal_table_silent_iff five (Finset.univ : Finset Sixteen).val five_balanced (fun h => ?_) κ₀
  have e := congrArg Multiset.card h
  rw [show Multiset.card (Finset.univ : Finset Sixteen).val = 16 from StraightLine.sixteen_words] at e
  simp at e

end Sixteen

/-! ## 4. Planted false forms -/

/- PLANTED FALSE (must fail): a silent table that goes with the sum of the two charges.
theorem one_charge_planted {ι : Type} (q : ι → ℚ) (hq : Completes q) (g : ι → ι → ℝ) (hg : ∀ i j, g i j = g j i) :
    Silent q g ↔ ∃ c : ℝ, ∀ i j, g i j = c * (q i + q j) :=
  one_charge q hq g hg
-/

/- PLANTED FALSE (must fail): two walkers' parts with the sign of one of them alone.
theorem form_brought_planted {V : Type} [AddCommGroup V] [Module ℚ V] (β : V →ₗ[ℚ] V →ₗ[ℚ] ℝ) (a b : Bool) (v w : V) :
    β (brought a v) (brought b w) = β v w * sg a := by
  cases a <;> cases b <;> simp [brought, sg]
-/

/- PLANTED FALSE (must fail): the pairs as the site's whole, with the walkers' own left in.
theorem e2_sites_planted {κ V : Type} [Fintype κ] [DecidableEq κ] [AddCommGroup V] [Module ℚ V] {τ : Type}
    [DecidableEq τ] [Fintype τ] (β : V →ₗ[ℚ] V →ₗ[ℚ] ℝ) (Q : κ → V) (X : κ → τ) (ε : κ → Bool) :
    e2 (fun j k => β (Q j) (Q k)) X ε = (∑ x, β (whole Q X ε x) (whole Q X ε x)) / 2 :=
  e2_sites β Q X ε
-/

/- PLANTED FALSE (must fail): a part that brings nothing at two different sites is not met.
theorem balanced_part_planted {κ V : Type} [AddCommGroup V] [Module ℚ V] {τ : Type} [DecidableEq τ]
    (β : V →ₗ[ℚ] V →ₗ[ℚ] ℝ) (Q : κ → V) (X : κ → τ) (ε : κ → Bool) (S : Finset κ)
    (h0 : ∑ j ∈ S, brought (ε j) (Q j) = 0) (k : κ) : onOne (fun j k => β (Q j) (Q k)) X ε S k = 0 :=
  balanced_part_unmet β Q X ε S (X k) (fun _ _ => rfl) h0 k
-/

/- PLANTED FALSE (must fail): one strength for every pair, not zero, leaves the sixteen unread.
theorem equal_table_planted (κ₀ : ℝ) : Silent five (fun _ _ => κ₀) ↔ κ₀ = Real.pi / 60 :=
  equal_table_on_sixteen κ₀
-/

/- PLANTED FALSE (must fail): the sixteen turn a word by fifteen strengths.
theorem equal_table_reads_planted (κ₀ : ℝ) (p : Sixteen) :
    load (fun _ _ => κ₀) p (Finset.univ : Finset Sixteen).val = 15 * κ₀ := by
  rw [equal_load, show Multiset.card (Finset.univ : Finset Sixteen).val = 16 from StraightLine.sixteen_words]
  norm_num
-/

/- PLANTED FALSE (must fail): a form with one charge reversed is the same.
theorem form_reversed_planted {V : Type} [AddCommGroup V] [Module ℚ V] (β : V →ₗ[ℚ] V →ₗ[ℚ] ℝ) (x y : V) :
    β (-x) y = β x y := by simp
-/

/- PLANTED FALSE (must fail): the electric charge of the sixteen adds up to one whole.
set_option maxRecDepth 100000 in
set_option maxHeartbeats 4000000 in
theorem sixteen_charge_planted : ∑ w : Sixteen, StraightLine.charge6 w.1 = 6 := by decide
-/

end CIRISHolon.CrewCharge
