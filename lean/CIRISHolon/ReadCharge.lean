/-
# What a reader reads, when nothing reads a balanced set

`CrewCharge.lean` takes one sentence of the record, that nothing reads a set balanced in every charge, and finds what
it does to the strength at which two walkers meet. A reader reads too. This file says the same sentence of the reader:
a balanced set of words, all with the same value of the line, turns it by nothing.

## PROVED

1. THE READ IS LINEAR IN THE CHARGES (`silent_read_iff`). Where one charge is read, a word's angle is its charge times
   one number (`read_one_charge`). Said of the turn and not of the angle it holds up to whole half turns, which turn
   the reader's two marks alike (`marks_alike_iff`): the read is a character of the charge (`silent_turn_iff`), on the
   sixteen too (`sixteen_turn_iff`).
2. ONE READER FOR EVERY WORD, WHERE THE ELECTRIC CHARGE IS READ. A reader with words of its own reads nothing, or its
   words hold every charged one (`own_words_iff`): four sets of 65,536 (`own_words_count`). Where each word is read by
   one reader, one reader reads them all (`one_reader`). The complete sixteen turn one shared reader by nothing, and
   fourteen of sixteen readers of a word each (`shared_and_each`).
3. THE MEETING'S STRENGTH IS THE READ'S OWN, WITH THE OTHER'S CHARGE IN THE PLACE OF THE READER'S ONE
   (`strength_of_the_read`), once the two are equal at one word. They can be equal at one charge only: at two, a
   thing's and its antiparticle's for example, nothing is read at all (`one_charge_only`). The read's sign is a name
   (`read_sign_is_a_name`), so the meeting's sign is no part of the read.
4. EACH SITE IS READ WHOLE, THE READER IN IT. The pairs' meeting and the reads add up to half the sum over the sites
   of the form of the site's whole, with the reader standing there as one walker, less each one's own
   (`sites_with_reader`). A part that brings nothing to its site does not turn the reader (`balanced_part_unread`).
5. BALANCED IN CHARGE IS NOT ENOUGH. A thing and its antiparticle with opposite values of the line bring twice the one
   charge (`opposed_pair_brings_two`).
6. THE NEUTRINO. A reader of the electric charge reads no word without it (`neutral_unread`). Where all five signs are
   read the same silence has room for two readers of eight words each: one reads the words with weak isospin, a
   neutrino among them, and the other the rest (`two_readers_share`).
7. FRAME BY FRAME EVERY WORD MEETS ITS OWN AT ITS OWN READ. The record's charge is the time of the read, so it counts
   the frames of the beat in which a word is read (`charge_counts_frames`). In a frame a word is read whole or not at
   all (`whole_or_none`), so in every frame every word meets its own at the strength of its own read
   (`meets_at_its_read`). No set balanced in the five signs is read in any frame (`frame_silent`). Over the three
   colours the frames' meetings add up to the product of the two charges (`frames_over_colours`), and so they do over
   the three delays for every colour (`frames_over_delays`). Two ups and a down in the three colours are read in every
   frame as one whole charge, and an up and two downs in no frame (`one_of_each_colour`); with a colour twice they are
   read within the beat (`colour_twice_is_read`).
8. EVERY WORD ALIKE. A reader that turns alike for every word and that no set balanced in the five signs turns reads
   one of the five signs and no charge (`one_turn_one_sign`). Words that all meet their own at one strength meet by
   the five signs, with weights that add up to it (`own_at_one_strength`).
9. AND THAT SIGN IS THE BEAT BIT. Let the reader turn the same way for the three colours, and as one for a thing and
   its other hand, so that mass leaves the read whole. Then it reads which beat the word is on (`reads_the_beat`), and
   the beat bit is such a read (`beat_is_read`). A neutrino is read by the electron's amount, the other way. Two words
   on one beat meet one way, and on two beats the other way (`beat_meeting`). The charge is that read and when in the
   beat (`charge_is_beat_and_steps`), and the read is a word's charge less its weak partner's, one whole unit for every
   word (`beat_is_own_less_partners`).

## WHAT THIS DOES NOT GIVE

* The sentence, for the reader and for every balanced set. They are the hypotheses `SilentRead` and `Silent`. The
  record says it of the complete sixteen.
* Which charge the walk's reader reads: the electric one, the weak one, both, or the beat bit. The electric one alone
  leaves the neutrino unread in every frame (`neutral_iff_no_frame`). The beat bit alone reads every word whole, and
  leaves the thirds unread (`charge_is_beat_and_steps`).
* The sign of the meeting.
* Whether the reader is kept from hop to hop. At each hop the number is that hop's own.
* A set's silence over a beat. Walkers on one site part at the first hop (`conformance/unify/READ_CHARGE_NOTE.md`).

## RELATIONAL

The thing is a reader and the words that turn it. What is between them is the sum of the words' charges, each with the
sign of its walker along the line. A sum of nothing leaves no mark.

## CREDIT

Silence as a form in the charges: `CrewCharge.lean`. Whole charges that go with the colour and have the thirds for
their mean: M. Y. Han and Y. Nambu (1965), whose numbers colour by colour are those of 7 frame by frame. The
statements of 1 to 4 were set down in the draft READ-WHOLE of 2 January 2027. A function of a lattice that is blind to
its relations is a character of what is left: L. S. Pontryagin (1934). One bath between several parts, and a part of
them it does not see: G. M. Palma, K.-A. Suominen and A. K. Ekert (1996), P. Zanardi and M. Rasetti (1997).
-/
import Mathlib
import CIRISHolon.CrewCharge

namespace CIRISHolon.ReadCharge

open CIRISHolon.CrewMeet CIRISHolon.CrewCharge
open CIRISHolon.StraightLine (Word Allowed charge6 isospin4)

/-! ## 1. A reader that balanced sets do not turn -/

section Read

variable {ι V : Type} [AddCommGroup V]

/-- What a set of words turns a reader by, when all have the same value of the line: the sum of the words' angles. -/
noncomputable def turned (ϑ : ι → ℝ) (s : Multiset ι) : ℝ := (s.map ϑ).sum

/-- **A BALANCED SET TURNS THE READER BY NOTHING.** -/
def SilentRead (q : ι → V) (ϑ : ι → ℝ) : Prop := ∀ s : Multiset ι, (s.map q).sum = 0 → turned ϑ s = 0

theorem load_of_angles (ϑ : ι → ℝ) (p : ι) (s : Multiset ι) :
    load (fun i j => ϑ i * ϑ j) p s = ϑ p * turned ϑ s := by
  unfold load turned
  exact Multiset.sum_map_mul_left

variable [Module ℚ V]

/-- **THE READ IS LINEAR IN THE CHARGES.** -/
theorem silent_read_iff (q : ι → V) (hq : Completes q) (ϑ : ι → ℝ) :
    SilentRead q ϑ ↔ ∃ f : V →ₗ[ℚ] ℝ, ∀ i, ϑ i = f (q i) := by
  constructor
  · intro hs
    by_cases h0 : ∀ i, ϑ i = 0
    · exact ⟨0, fun i => by rw [h0 i, LinearMap.zero_apply]⟩
    · push Not at h0
      obtain ⟨p, hp⟩ := h0
      have hg : Silent q (fun i j => ϑ i * ϑ j) := fun s h r => by rw [load_of_angles, hs s h, mul_zero]
      obtain ⟨β, -, hβ⟩ := (silent_iff_form q hq _ fun i j => mul_comm _ _).mp hg
      refine ⟨(LinearMap.mulLeft ℚ (ϑ p)⁻¹).comp (β (q p)), fun i => ?_⟩
      rw [LinearMap.comp_apply, LinearMap.mulLeft_apply, ← hβ, inv_mul_cancel_left₀ hp]
  · rintro ⟨f, hf⟩ s h
    have e : ϑ = fun i => f (q i) := funext hf
    rw [turned, e, show (s.map fun i => f (q i)) = (s.map q).map f from (Multiset.map_map _ _ _).symm,
      ← map_multiset_sum, h, map_zero]

/-- **ONE CHARGE: A WORD'S ANGLE IS ITS CHARGE TIMES ONE NUMBER.** -/
theorem read_one_charge (q : ι → ℚ) (hq : Completes q) (ϑ : ι → ℝ) :
    SilentRead q ϑ ↔ ∃ c : ℝ, ∀ i, ϑ i = c * q i := by
  rw [silent_read_iff q hq ϑ]
  constructor
  · rintro ⟨f, hf⟩
    refine ⟨f 1, fun i => ?_⟩
    rw [hf i, show f (q i) = q i • f 1 by rw [← map_smul, smul_eq_mul, mul_one], Rat.smul_def, mul_comm]
  · rintro ⟨c, hc⟩
    refine ⟨LinearMap.toSpanSingleton ℚ ℝ c, fun i => ?_⟩
    rw [hc i, LinearMap.toSpanSingleton_apply, Rat.smul_def, mul_comm]

/-- The reader's two marks turn by `exp (∓ i a)`: they come out alike just when `a` is a whole number of half turns.
-/
theorem marks_alike_iff (a : ℝ) :
    Complex.exp (-(a * Complex.I)) = Complex.exp (a * Complex.I) ↔ ∃ k : ℤ, a = k * Real.pi := by
  rw [Complex.exp_eq_exp_iff_exists_int]
  constructor
  · rintro ⟨n, hn⟩
    refine ⟨-n, ?_⟩
    have h : (a : ℂ) * Complex.I = (((-n : ℤ) : ℝ) * Real.pi : ℝ) * Complex.I := by
      push_cast
      linear_combination (-1 / 2 : ℂ) * hn
    exact_mod_cast mul_right_cancel₀ Complex.I_ne_zero h
  · rintro ⟨k, hk⟩
    refine ⟨-k, ?_⟩
    rw [hk]
    push_cast
    ring

/-- **A BALANCED SET LEAVES THE READER'S TWO MARKS ALIKE**: the same silence said of the turn and not of the angle. -/
def SilentTurn (q : ι → V) (ϑ : ι → ℝ) : Prop :=
  ∀ s : Multiset ι, (s.map q).sum = 0 → ∃ k : ℤ, turned ϑ s = k * Real.pi

/-- **SAID OF THE TURN, THE READ IS A CHARACTER OF THE CHARGE**: where every charge is a whole number of one word's,
each word's angle is its charge times one number, up to whole half turns, which turn both marks alike. -/
theorem silent_turn_iff (q : ι → ℚ) (hq : Completes q) (ϑ : ι → ℝ) (d : ι) (hd : q d ≠ 0)
    (hm : ∀ i, ∃ m : ℤ, q i = m * q d) :
    SilentTurn q ϑ ↔ ∃ c : ℝ, ∀ i, ∃ k : ℤ, ϑ i = c * q i + k * Real.pi := by
  classical
  constructor
  · intro hs
    let H : AddSubgroup ℝ := AddSubgroup.zmultiples Real.pi
    let φ : ι → ℝ ⧸ H := fun i => QuotientAddGroup.mk' H (ϑ i)
    have hφ : ∀ s : Multiset ι, (s.map q).sum = 0 → (s.map φ).sum = 0 := fun s h => by
      obtain ⟨k, hk⟩ := hs s h
      have e : (s.map φ).sum = QuotientAddGroup.mk' H (turned ϑ s) := by
        rw [turned, map_multiset_sum, Multiset.map_map]
        rfl
      rw [e, hk, QuotientAddGroup.mk'_apply, QuotientAddGroup.eq_zero_iff]
      exact ⟨k, by simp⟩
    choose c hc using hq
    have fc : ∀ i, φ i + ((c i).map φ).sum = 0 := fun i => by
      have h := hφ (i ::ₘ c i) (by simpa using hc i)
      simpa using h
    have key : ∀ i, ∀ m : ℤ, q i = m * q d → φ i = m • φ d := fun i m hi => by
      by_cases hid : i = d
      · subst hid
        have h1 : ((m : ℚ) - 1) * q i = 0 := by linear_combination -hi
        have h2 : m = 1 := by
          have h3 := (mul_eq_zero.mp h1).resolve_right hd
          exact_mod_cast sub_eq_zero.mp h3
        rw [h2, one_smul]
      · let z : ι → ℤ := fun j => if j = i then 1 else -m
        have zi : z i = 1 := ite_eq_left rfl
        have zd : z d = -m := ite_eq_right (Ne.symm hid)
        have hz : ∑ j ∈ ({i, d} : Finset ι), z j • q j = 0 := by
          rw [Finset.sum_pair hid, zi, zd, one_smul, hi, zsmul_eq_mul]
          push_cast
          ring
        have h := hφ _ ((sum_of_copies c q hc ({i, d} : Finset ι) z).trans hz)
        rw [sum_of_copies c φ fc, Finset.sum_pair hid, zi, zd, one_smul, neg_smul] at h
        exact add_neg_eq_zero.mp h
    refine ⟨ϑ d / q d, fun i => ?_⟩
    obtain ⟨m, hm⟩ := hm i
    have h1 : QuotientAddGroup.mk' H (ϑ i) = QuotientAddGroup.mk' H (m • ϑ d) := by
      rw [map_zsmul]
      exact key i m hm
    obtain ⟨k, hk⟩ := (QuotientAddGroup.eq (s := H)).mp h1
    refine ⟨-k, ?_⟩
    have hk' : (k : ℝ) * Real.pi = -ϑ i + m * ϑ d := by simpa using hk
    have hd' : (q d : ℝ) ≠ 0 := Rat.cast_ne_zero.mpr hd
    have e : ϑ d / q d * (q i : ℝ) = m * ϑ d := by
      rw [hm]
      push_cast
      field_simp
    rw [e]
    push_cast
    linear_combination hk'
  · rintro ⟨c, hc⟩ s h
    choose k hk using hc
    refine ⟨(s.map k).sum, ?_⟩
    have e : ϑ = fun i => c * (q i : ℝ) + (k i : ℝ) * Real.pi := funext hk
    rw [turned, e, Multiset.sum_map_add, Multiset.sum_map_mul_left, Multiset.sum_map_mul_right]
    have h1 : (s.map fun i => (q i : ℝ)).sum = (((s.map q).sum : ℚ) : ℝ) := by
      rw [← Rat.coe_castHom, map_multiset_sum, Multiset.map_map]
      rfl
    have h2 : (s.map fun i => (k i : ℝ)).sum = (((s.map k).sum : ℤ) : ℝ) := by
      rw [← Int.coe_castRingHom, map_multiset_sum, Multiset.map_map]
      rfl
    rw [h1, h2, h, Rat.cast_zero, mul_zero, zero_add]

/-! ## 2. Readers with words of their own -/

/-- A reader that balanced sets do not turn, and that reads anything, reads every charged word and no neutral one. -/
theorem reads_the_charged (q : ι → ℚ) (hq : Completes q) (ϑ : ι → ℝ) (hs : SilentRead q ϑ) (h : ϑ ≠ 0) (i : ι) :
    ϑ i ≠ 0 ↔ q i ≠ 0 := by
  obtain ⟨c, hc⟩ := (read_one_charge q hq ϑ).mp hs
  have c0 : c ≠ 0 := fun e => h (funext fun j => by rw [hc j, e, zero_mul, Pi.zero_apply])
  rw [hc i, mul_ne_zero_iff, Rat.cast_ne_zero]
  exact ⟨fun h => h.2, fun h => ⟨c0, h⟩⟩

/-- **ONE READER FOR EVERY WORD**: where each word is read by one reader and no reader is turned by a balanced set,
one reader at most reads anything. -/
theorem one_reader (q : ι → ℚ) (hq : Completes q) {R : Type} (ϑ : R → ι → ℝ) (hs : ∀ r, SilentRead q (ϑ r))
    (own : ∀ i r r', ϑ r i ≠ 0 → ϑ r' i ≠ 0 → r = r') (r r' : R) (hr : ϑ r ≠ 0) (hr' : ϑ r' ≠ 0) : r = r' := by
  obtain ⟨i, hi⟩ := Function.ne_iff.mp hr
  exact own i r r' hi ((reads_the_charged q hq _ (hs r') hr' i).mpr ((reads_the_charged q hq _ (hs r) hr i).mp hi))

/-- **THE MEETING'S STRENGTH IS THE READ'S OWN, WITH THE OTHER'S CHARGE IN THE PLACE OF THE READER'S ONE.** Let no
reader be turned and no walker met by a balanced set, and at one word `e` let two walkers meet at the strength at
which the reader reads one. Then every word's angle and every pair's strength follow. -/
theorem strength_of_the_read (q : ι → ℚ) (hq : Completes q) (ϑ : ι → ℝ) (g : ι → ι → ℝ) (hg : ∀ i j, g i j = g j i)
    (hs : SilentRead q ϑ) (hG : Silent q g) (e : ι) (he : q e ≠ 0) (h : g e e = ϑ e) :
    (∀ i, ϑ i = ϑ e * (q i / q e)) ∧ ∀ i j, g i j = ϑ i * (q j / q e) := by
  obtain ⟨c, hc⟩ := (read_one_charge q hq ϑ).mp hs
  obtain ⟨k, hk⟩ := (one_charge q hq g hg).mp hG
  have he' : (q e : ℝ) ≠ 0 := Rat.cast_ne_zero.mpr he
  have e1 : k * q e = c := by
    have h1 : k * (q e * q e) = c * q e := by rw [← hk, h, hc]
    exact mul_right_cancel₀ he' (by linear_combination h1)
  refine ⟨fun i => ?_, fun i j => ?_⟩
  · rw [hc i, hc e]
    field_simp
  · rw [hk i j, hc i, ← e1]
    field_simp

/-- **IT CAN BE SAID AT ONE CHARGE ONLY.** Two walkers of one word that meet at the strength of that word's own read,
at two words of different charge, leave nothing read. A thing and its antiparticle are two such words. -/
theorem one_charge_only (q : ι → ℚ) (hq : Completes q) (ϑ : ι → ℝ) (g : ι → ι → ℝ) (hg : ∀ i j, g i j = g j i)
    (hs : SilentRead q ϑ) (hG : Silent q g) (e u : ι) (he : q e ≠ 0) (hu : q u ≠ 0) (hne : q e ≠ q u)
    (h : g e e = ϑ e) (h' : g u u = ϑ u) : ϑ = 0 ∧ g = 0 := by
  obtain ⟨c, hc⟩ := (read_one_charge q hq ϑ).mp hs
  obtain ⟨k, hk⟩ := (one_charge q hq g hg).mp hG
  have he' : (q e : ℝ) ≠ 0 := Rat.cast_ne_zero.mpr he
  have hu' : (q u : ℝ) ≠ 0 := Rat.cast_ne_zero.mpr hu
  have e1 : k * q e = c := mul_right_cancel₀ he' (by rw [← hc, ← h, hk]; ring)
  have e2 : k * q u = c := mul_right_cancel₀ hu' (by rw [← hc, ← h', hk]; ring)
  have hk0 : k = 0 := by
    have h1 : k * ((q e : ℝ) - q u) = 0 := by rw [mul_sub, e1, e2, sub_self]
    exact (mul_eq_zero.mp h1).resolve_right (sub_ne_zero.mpr (Rat.cast_injective.ne hne))
  have hc0 : c = 0 := by rw [← e1, hk0, zero_mul]
  exact ⟨funext fun i => by rw [hc i, hc0, zero_mul, Pi.zero_apply],
    funext fun i => funext fun j => by rw [hk i j, hk0, zero_mul, Pi.zero_apply, Pi.zero_apply]⟩

end Read

/-- **THE READ'S SIGN IS A NAME**: the reader's two marks named the other way round, and the angle turned over, are
the same read. So no read says which sign its meeting has. -/
theorem read_sign_is_a_name (a : ℝ) (ε μ : Bool) : a * (sg ε * sg μ) = -a * (sg ε * sg (!μ)) := by
  cases ε <;> cases μ <;> simp [sg]

/-! ## 3. The site's whole, with the reader in it -/

section Site

variable {κ V : Type} [Fintype κ] [DecidableEq κ] [AddCommGroup V] [Module ℚ V] {τ : Type} [DecidableEq τ]

omit [DecidableEq κ] in
/-- The reads of a crew, as sites: each site's whole against the reader, which has the charge `r` and the mark `μ`. -/
theorem reads_as_sites [Fintype τ] (β : V →ₗ[ℚ] V →ₗ[ℚ] ℝ) (Q : κ → V) (X : κ → τ) (ε : κ → Bool) (r : V) (μ : Bool) :
    ∑ j, β (Q j) r * (sg (ε j) * sg μ) = ∑ x, β (whole Q X ε x) (brought μ r) := by
  simp only [form_whole]
  rw [Finset.sum_comm]
  refine Finset.sum_congr rfl fun j _ => ?_
  rw [Finset.sum_ite_eq Finset.univ (X j), ite_eq_left (Finset.mem_univ _), form_brought]

/-- **EACH SITE IS READ WHOLE, THE READER IN IT**: the pairs' meeting and the reads add up to half the sum over the
sites of the form of the site's whole with the reader standing there as one walker of charge `r`, less each one's own.
-/
theorem sites_with_reader [Fintype τ] (β : V →ₗ[ℚ] V →ₗ[ℚ] ℝ) (hβ : ∀ x y, β x y = β y x) (Q : κ → V) (X : κ → τ)
    (ε : κ → Bool) (r : V) (μ : Bool) :
    e2 (fun j k => β (Q j) (Q k)) X ε + ∑ j, β (Q j) r * (sg (ε j) * sg μ)
      = (∑ x, β (whole Q X ε x + brought μ r) (whole Q X ε x + brought μ r)
          - ∑ j, β (Q j) (Q j) - Fintype.card τ * β r r) / 2 := by
  have e : ∀ x, β (whole Q X ε x + brought μ r) (whole Q X ε x + brought μ r)
      = β (whole Q X ε x) (whole Q X ε x) + 2 * β (whole Q X ε x) (brought μ r) + β r r := fun x => by
    have h1 : β (brought μ r) (brought μ r) = β r r := by rw [form_brought, sg_sq, mul_one]
    simp only [map_add, LinearMap.add_apply]
    rw [h1, hβ (brought μ r) (whole Q X ε x)]
    ring
  rw [e2_sites, reads_as_sites β Q X ε r μ]
  simp only [e]
  rw [Finset.sum_add_distrib, Finset.sum_add_distrib, ← Finset.mul_sum, Finset.sum_const, Finset.card_univ,
    nsmul_eq_mul]
  ring

omit [Fintype κ] [DecidableEq κ] in
/-- **A PART THAT BRINGS NOTHING DOES NOT TURN THE READER.** -/
theorem balanced_part_unread (β : V →ₗ[ℚ] V →ₗ[ℚ] ℝ) (Q : κ → V) (ε : κ → Bool) (S : Finset κ)
    (h0 : ∑ j ∈ S, brought (ε j) (Q j) = 0) (r : V) (μ : Bool) : ∑ j ∈ S, β (Q j) r * (sg (ε j) * sg μ) = 0 := by
  rw [Finset.sum_congr rfl fun j _ => (form_brought β (ε j) μ (Q j) r).symm, ← LinearMap.sum_apply, ← map_sum, h0,
    map_zero, LinearMap.zero_apply]

omit [Fintype κ] [DecidableEq κ] [Module ℚ V] in
/-- **BALANCED IN CHARGE IS NOT ENOUGH**: a thing and its antiparticle with opposite values of the line bring twice
the one charge, and turn the reader by twice what one of them does. -/
theorem opposed_pair_brings_two (v : V) : brought false v + brought true (-v) = v + v := by simp [brought]

end Site

/-! ## 4. The sixteen -/

section Sixteen

/-- The words of the sixteen that carry electric charge. -/
def charged : Finset Sixteen := Finset.univ.filter fun w => charge6 w.1 ≠ 0

set_option maxRecDepth 100000 in
set_option maxHeartbeats 4000000 in
theorem charged_count : charged.card = 14 := by decide

theorem electric_ne_zero (w : Sixteen) : electric w ≠ 0 ↔ w ∈ charged := by
  rw [electric, charged, Finset.mem_filter, Int.cast_ne_zero]
  exact ⟨fun h => ⟨Finset.mem_univ _, h⟩, fun h => h.2⟩

/-- **THE SETS OF WORDS A READER CAN HAVE AS ITS OWN**: one that reads only the words of `S`, that no balanced set
turns and that reads anything, is there just when `S` holds every charged word. -/
theorem own_words_iff (S : Finset Sixteen) :
    (∃ ϑ : Sixteen → ℝ, SilentRead electric ϑ ∧ ϑ ≠ 0 ∧ ∀ w, w ∉ S → ϑ w = 0) ↔ charged ⊆ S := by
  have hq := completes_of_balanced electric electric_balanced
  constructor
  · rintro ⟨ϑ, hs, h, off⟩ w hw
    by_contra hn
    exact (reads_the_charged electric hq ϑ hs h w).mpr ((electric_ne_zero w).mpr hw) (off w hn)
  · intro h
    have hs : SilentRead electric fun w => (electric w : ℝ) :=
      (read_one_charge electric hq _).mpr ⟨1, fun w => (one_mul _).symm⟩
    have hne : charged.Nonempty := Finset.card_pos.mp (by rw [charged_count]; norm_num)
    obtain ⟨v, hv⟩ := hne
    refine ⟨fun w => (electric w : ℝ), hs, fun e => ?_, fun w hw => ?_⟩
    · exact (Rat.cast_ne_zero (α := ℝ)).mpr ((electric_ne_zero v).mpr hv) (congrFun e v)
    · by_contra hn
      exact hw (h ((electric_ne_zero w).mp ((Rat.cast_ne_zero (α := ℝ)).mp hn)))

/-- **THERE ARE FOUR SUCH SETS, OF 65,536.** -/
theorem own_words_count :
    (Finset.univ.filter fun S : Finset Sixteen => charged ⊆ S).card = 4 ∧ Fintype.card (Finset Sixteen) = 65536 := by
  have h16 : Fintype.card Sixteen = 16 := StraightLine.sixteen_words
  constructor
  · have e : (Finset.univ.filter fun S : Finset Sixteen => charged ⊆ S) = Finset.Icc charged Finset.univ := by
      ext S
      simp [Finset.mem_Icc]
    rw [e, Finset.card_Icc_finset (Finset.subset_univ _), Finset.card_univ, h16, charged_count]
    norm_num
  · rw [Fintype.card_finset, h16]
    norm_num

/-- **THE COMPLETE SIXTEEN TURN ONE SHARED READER BY NOTHING, AND FOURTEEN READERS OF A WORD EACH.** -/
theorem shared_and_each (ϑ : Sixteen → ℝ) (hs : SilentRead electric ϑ) (h : ϑ ≠ 0) :
    turned ϑ (Finset.univ : Finset Sixteen).val = 0 ∧ (Finset.univ.filter fun w => ϑ w ≠ 0).card = 14 := by
  refine ⟨hs _ electric_balanced, ?_⟩
  rw [← charged_count]
  congr 1
  ext w
  rw [Finset.mem_filter, ← electric_ne_zero,
    reads_the_charged electric (completes_of_balanced electric electric_balanced) ϑ hs h w]
  exact ⟨fun h => h.2, fun h => ⟨Finset.mem_univ _, h⟩⟩

/-- **A READER OF THE ELECTRIC CHARGE READS NO NEUTRINO**: a word with no electric charge turns it by nothing. -/
theorem neutral_unread (ϑ : Sixteen → ℝ) (hs : SilentRead electric ϑ) (w : Sixteen) (hw : charge6 w.1 = 0) :
    ϑ w = 0 := by
  obtain ⟨c, hc⟩ := (read_one_charge electric (completes_of_balanced electric electric_balanced) ϑ).mp hs
  rw [hc w, electric, hw, Int.cast_zero, Rat.cast_zero, mul_zero]

/-- One of the five signs, as a form in them. -/
def signAt (a : Fin 5) : (Fin 5 → ℚ) →ₗ[ℚ] ℚ := LinearMap.proj a

/-- The weak isospin of a word, in quarters, as an angle a word turns a reader by. -/
def byIsospin (w : Sixteen) : ℝ := (isospin4 w.1 : ℝ)

/-- The other sum of a word's two beat signs. -/
def bySum (w : Sixteen) : ℝ := ((StraightLine.sg w.1.2.2.2.1 + StraightLine.sg w.1.2.2.2.2 : ℤ) : ℝ)

theorem isospin_silent : SilentRead five byIsospin := by
  refine (silent_read_iff five (completes_of_balanced five five_balanced) byIsospin).mpr
    ⟨(Algebra.linearMap ℚ ℝ).comp (signAt 3 - signAt 4), fun w => ?_⟩
  simp [byIsospin, five, signs, isospin4, signAt]

theorem sum_silent : SilentRead five bySum := by
  refine (silent_read_iff five (completes_of_balanced five five_balanced) bySum).mpr
    ⟨(Algebra.linearMap ℚ ℝ).comp (signAt 3 + signAt 4), fun w => ?_⟩
  simp [bySum, five, signs, signAt]

set_option maxRecDepth 100000 in
set_option maxHeartbeats 4000000 in
/-- **WITH ALL FIVE SIGNS READ, TWO READERS CAN SHARE THE SIXTEEN**: one reads the eight words with weak isospin, the
neutrino among them, and the other the eight without. Nothing balanced in every sign turns either. -/
theorem two_readers_share : SilentRead five byIsospin ∧ SilentRead five bySum ∧ (∀ w, byIsospin w ≠ 0 ↔ bySum w = 0) ∧
    (Finset.univ.filter fun w : Sixteen => isospin4 w.1 ≠ 0).card = 8 ∧
    ∃ w : Sixteen, charge6 w.1 = 0 ∧ byIsospin w ≠ 0 := by
  have h1 : ∀ w : Sixteen, isospin4 w.1 ≠ 0 ↔ StraightLine.sg w.1.2.2.2.1 + StraightLine.sg w.1.2.2.2.2 = 0 := by decide
  have h2 : ∃ w : Sixteen, charge6 w.1 = 0 ∧ isospin4 w.1 ≠ 0 := by decide
  refine ⟨isospin_silent, sum_silent, fun w => ?_, by decide, ?_⟩
  · rw [byIsospin, bySum, Int.cast_ne_zero, Int.cast_eq_zero]
    exact h1 w
  · obtain ⟨w, a, b⟩ := h2
    exact ⟨w, a, by rw [byIsospin, Int.cast_ne_zero]; exact b⟩

set_option maxRecDepth 100000 in
set_option maxHeartbeats 4000000 in
/-- Every charge of the sixteen is a whole number of the third that one of them carries: so, said of the turn itself,
the reader's angle is the charge times one number up to whole half turns. -/
theorem sixteen_turn_iff (ϑ : Sixteen → ℝ) :
    SilentTurn electric ϑ ↔ ∃ c : ℝ, ∀ w, ∃ k : ℤ, ϑ w = c * electric w + k * Real.pi := by
  have h : ∃ d : Sixteen, charge6 d.1 = 2 ∧ ∀ w : Sixteen, charge6 w.1 = charge6 w.1 / 2 * 2 := by decide
  obtain ⟨d, hd, hw⟩ := h
  refine silent_turn_iff electric (completes_of_balanced electric electric_balanced) ϑ d ?_
    fun w => ⟨charge6 w.1 / 2, ?_⟩
  · rw [electric, hd]
    norm_num
  · rw [electric, electric, hd]
    exact_mod_cast hw w

end Sixteen

/-! ## 5. Frame by frame -/

section Frames

/-- Whether a word is read in a frame of the beat: one, with the sign of the beat bit, or nothing. The record's charge
is the time of the read, `b - k / 3`: with the beat bit up a word is read in the frames that come before its read,
with the beat bit down in the others. -/
def inFrame (f : Fin 3) (w : Word) : ℤ :=
  (StraightLine.sg w.2.2.2.1 + ![StraightLine.sg w.1, StraightLine.sg w.2.1, StraightLine.sg w.2.2.1] f) / 2

/-- **THE CHARGE COUNTS THE FRAMES**: in thirds, it is the number of frames in which the word is read, with its sign.
-/
theorem charge_counts_frames : ∀ w : Word, charge6 w = 2 * ∑ f, inFrame f w := by decide

/-- **IN A FRAME A WORD IS READ WHOLE OR NOT AT ALL.** -/
theorem whole_or_none : ∀ (f : Fin 3) (w : Word), inFrame f w = 0 ∨ inFrame f w = 1 ∨ inFrame f w = -1 := by decide

/-- **SO IN EVERY FRAME EVERY WORD MEETS ITS OWN AT THE STRENGTH OF ITS OWN READ.** -/
theorem meets_at_its_read : ∀ (f : Fin 3) (w : Word), inFrame f w * inFrame f w = |inFrame f w| := by decide

/-- A word with no electric charge is read in no frame, and every other word in some frame. -/
theorem neutral_iff_no_frame : ∀ w : Word, charge6 w = 0 ↔ ∀ f, inFrame f w = 0 := by decide

theorem frame_form (f : Fin 3) (w : Sixteen) :
    ((inFrame f w.1 : ℤ) : ℚ) = (five w 3 + five w (f.castLE (by decide))) / 2 := by
  have h : ∀ (f : Fin 3) (w : Word), 2 * inFrame f w = signs w 3 + signs w (f.castLE (by decide)) := by decide
  have h' : ((2 * inFrame f w.1 : ℤ) : ℚ) = ((signs w.1 3 + signs w.1 (f.castLE (by decide)) : ℤ) : ℚ) := by rw [h]
  push_cast at h'
  unfold five
  linarith

/-- No set balanced in the five signs turns the reader in any frame. -/
theorem frame_silent (θ : ℝ) (f : Fin 3) : SilentRead five fun w => θ * inFrame f w.1 := by
  refine (silent_read_iff five (completes_of_balanced five five_balanced) _).mpr
    ⟨(LinearMap.toSpanSingleton ℚ ℝ (θ / 2)).comp (signAt 3 + signAt (f.castLE (by decide))), fun w => ?_⟩
  have h : ((inFrame f w.1 : ℤ) : ℝ) = (((five w 3 + five w (f.castLE (by decide))) / 2 : ℚ) : ℝ) := by
    rw [← frame_form f w, Rat.cast_intCast]
  rw [LinearMap.comp_apply, LinearMap.toSpanSingleton_apply, Rat.smul_def, h]
  simp only [LinearMap.add_apply, signAt, LinearMap.proj_apply]
  push_cast
  ring

/-- The three colours of a word: its three steps turned one place. -/
def nextColour (w : Word) : Word := (w.2.2.1, w.1, w.2.1, w.2.2.2.1, w.2.2.2.2)

set_option maxRecDepth 100000 in
set_option maxHeartbeats 4000000 in
/-- **OVER THE THREE COLOURS THE FRAMES' MEETINGS ADD UP TO THE PRODUCT OF THE TWO CHARGES.** -/
theorem frames_over_colours : ∀ w v : Word,
    (∑ f, inFrame f w * inFrame f v) + (∑ f, inFrame f w * inFrame f (nextColour v))
      + (∑ f, inFrame f w * inFrame f (nextColour (nextColour v))) = (∑ f, inFrame f w) * ∑ f, inFrame f v := by
  decide +kernel

/-- **COLOUR IS WHICH FRAME**: a colour on is a frame on. -/
theorem colour_is_the_frame : ∀ (f : Fin 3) (w : Word), inFrame (f + 1) (nextColour w) = inFrame f w := by decide

set_option maxRecDepth 100000 in
set_option maxHeartbeats 4000000 in
/-- **SEEN OVER FRAMES APART THE CHARGES ARE THE THIRDS**: over the three delays two words' frames add up to the
product of the two charges, for each colour. -/
theorem frames_over_delays : ∀ w v : Word,
    ∑ d : Fin 3, ∑ f, inFrame f w * inFrame (f + d) v = (∑ f, inFrame f w) * ∑ f, inFrame f v := by
  decide +kernel

/-- An up quark and a down quark of colour `c`, the frame after the read, and the electron and its neutrino. -/
def upAt (c : Fin 3) : Word := (c != 0, c != 1, c != 2, true, false)
def downAt (c : Fin 3) : Word := (c != 0, c != 1, c != 2, false, true)
def electronWord : Word := (false, false, false, false, true)
def neutrinoWord : Word := (false, false, false, true, false)

theorem named_words : (∀ c, Allowed (upAt c) ∧ charge6 (upAt c) = 4) ∧
    (∀ c, Allowed (downAt c) ∧ charge6 (downAt c) = -2) ∧
    (Allowed electronWord ∧ charge6 electronWord = -6) ∧ (Allowed neutrinoWord ∧ charge6 neutrinoWord = 0 ∧
    isospin4 neutrinoWord = 2) := by decide

/-- **ONE OF EACH COLOUR IS READ AS ONE THING**: two ups and a down in the three colours are read in every frame as
one whole charge, and an up and two downs in no frame. -/
theorem one_of_each_colour : ∀ a b c : Fin 3, a ≠ b → a ≠ c → b ≠ c → ∀ f,
    inFrame f (upAt a) + inFrame f (upAt b) + inFrame f (downAt c) = 1 ∧
    inFrame f (upAt a) + inFrame f (downAt b) + inFrame f (downAt c) = 0 := by decide

/-- **WITH A COLOUR TWICE IT IS READ WITHIN THE BEAT**: an up and two downs, no charge over the beat, and read in two
of its frames. -/
theorem colour_twice_is_read : charge6 (upAt 0) + charge6 (downAt 0) + charge6 (downAt 1) = 0 ∧
    inFrame 0 (upAt 0) + inFrame 0 (downAt 0) + inFrame 0 (downAt 1) = -1 ∧
    inFrame 2 (upAt 0) + inFrame 2 (downAt 0) + inFrame 2 (downAt 1) = 1 := by decide

/-- How many of the three frames two words meet in, with the sign. -/
def framesMet (w v : Word) : ℤ := ∑ f, inFrame f w * inFrame f v

theorem frames_met : framesMet electronWord electronWord = 3 ∧ (∀ c, framesMet electronWord (upAt c) = -2) ∧
    (∀ c, framesMet electronWord (downAt c) = 1) ∧
    (∀ c d, framesMet (upAt c) (upAt d) = if c = d then 2 else 1) ∧
    (∀ c d, framesMet (downAt c) (downAt d) = if c = d then 1 else 0) ∧
    (∀ c d, framesMet (upAt c) (downAt d) = if c = d then 0 else -1) ∧
    ∀ v, framesMet neutrinoWord v = 0 := by decide

end Frames

/-! ## 6. Every word alike -/

section Alike

set_option maxRecDepth 100000 in
set_option maxHeartbeats 4000000 in
theorem four_signs : ∀ a b c d : Fin 5, a ≠ b →
    ∑ w : Sixteen, signs w.1 a * signs w.1 b * (signs w.1 c * signs w.1 d)
      = if (c = a ∧ d = b) ∨ (c = b ∧ d = a) then 16 else 0 := by decide +kernel

set_option maxRecDepth 100000 in
set_option maxHeartbeats 4000000 in
theorem two_signs : ∀ a b : Fin 5, a ≠ b → ∑ w : Sixteen, signs w.1 a * signs w.1 b = 0 := by decide

theorem signs_sq : ∀ (w : Word) (a : Fin 5), signs w a * signs w a = 1 := by decide

/-- Summed over the sixteen against two of the signs, a form in the signs leaves its two entries there. -/
theorem entry_of_form (M : Fin 5 → Fin 5 → ℝ) (a b : Fin 5) (hab : a ≠ b) :
    ∑ w : Sixteen, ((signs w.1 a * signs w.1 b : ℤ) : ℝ) * ∑ x, ∑ y, M x y * ((signs w.1 x * signs w.1 y : ℤ) : ℝ)
      = 16 * (M a b + M b a) := by
  have e : ∀ w : Sixteen,
      ((signs w.1 a * signs w.1 b : ℤ) : ℝ) * ∑ x, ∑ y, M x y * ((signs w.1 x * signs w.1 y : ℤ) : ℝ)
      = ∑ x, ∑ y, M x y * ((signs w.1 a * signs w.1 b * (signs w.1 x * signs w.1 y) : ℤ) : ℝ) := fun w => by
    rw [Finset.mul_sum]
    refine Finset.sum_congr rfl fun x _ => ?_
    rw [Finset.mul_sum]
    refine Finset.sum_congr rfl fun y _ => ?_
    push_cast
    ring
  rw [Finset.sum_congr rfl fun w _ => e w, Finset.sum_comm]
  have e2 : ∀ x y, ∑ w : Sixteen, M x y * ((signs w.1 a * signs w.1 b * (signs w.1 x * signs w.1 y) : ℤ) : ℝ)
      = (if x = a then if y = b then 16 * M x y else 0 else 0)
        + if x = b then if y = a then 16 * M x y else 0 else 0 := by
    intro x y
    rw [← Finset.mul_sum, ← Int.cast_sum, four_signs a b x y hab]
    by_cases h1 : x = a
    · subst h1
      by_cases h2 : y = b
      · simp [h2, hab, mul_comm]
      · simp [h2, hab]
    · by_cases h3 : x = b
      · subst h3
        by_cases h4 : y = a
        · simp [h4, h1, mul_comm]
        · simp [h4, h1]
      · simp [h1, h3]
  have e3 : ∀ x, ∑ w : Sixteen, ∑ y, M x y * ((signs w.1 a * signs w.1 b * (signs w.1 x * signs w.1 y) : ℤ) : ℝ)
      = (if x = a then 16 * M x b else 0) + if x = b then 16 * M x a else 0 := fun x => by
    rw [Finset.sum_comm, Finset.sum_congr rfl fun y _ => e2 x y, Finset.sum_add_distrib]
    congr 1
    · by_cases h : x = a <;> simp [h]
    · by_cases h : x = b <;> simp [h]
  rw [Finset.sum_congr rfl fun x _ => e3 x, Finset.sum_add_distrib, Finset.sum_ite_eq' Finset.univ a,
    Finset.sum_ite_eq' Finset.univ b, ite_eq_left (Finset.mem_univ _), ite_eq_left (Finset.mem_univ _)]
  ring

/-- **A READER THAT TURNS ALIKE FOR EVERY WORD READS ONE OF THE FIVE SIGNS, AND NO CHARGE.** -/
theorem one_turn_one_sign (ϑ : Sixteen → ℝ) (θ : ℝ) (hθ : θ ≠ 0) (hs : SilentRead five ϑ)
    (h : ∀ w, ϑ w * ϑ w = θ * θ) : ∃ a : Fin 5, ∃ c : ℝ, c * c = θ * θ ∧ ∀ w, ϑ w = c * (signs w.1 a : ℤ) := by
  obtain ⟨f, hf⟩ := (silent_read_iff five (completes_of_balanced five five_balanced) ϑ).mp hs
  set c : Fin 5 → ℝ := fun a => f (Pi.single a 1) with hc
  have hsum : ∀ w, ϑ w = ∑ a, c a * ((signs w.1 a : ℤ) : ℝ) := fun w => by
    rw [hf w, LinearMap.pi_apply_eq_sum_univ f (five w)]
    refine Finset.sum_congr rfl fun a _ => ?_
    have e : (fun j => if a = j then (1 : ℚ) else 0) = Pi.single a 1 := by
      funext j
      rw [Pi.single_apply]
      exact if_congr eq_comm rfl rfl
    rw [e, Rat.smul_def, mul_comm]
    simp [five, hc]
  have key : ∀ a b, a ≠ b → c a * c b = 0 := fun a b hab => by
    have h1 := entry_of_form (fun x y => c x * c y) a b hab
    have h2 : ∀ w : Sixteen, ∑ x, ∑ y, c x * c y * ((signs w.1 x * signs w.1 y : ℤ) : ℝ) = θ * θ := fun w => by
      rw [← h w, hsum w, Finset.sum_mul_sum]
      refine Finset.sum_congr rfl fun x _ => Finset.sum_congr rfl fun y _ => ?_
      push_cast
      ring
    rw [Finset.sum_congr rfl fun w _ => by rw [h2 w], ← Finset.sum_mul, ← Int.cast_sum, two_signs a b hab] at h1
    push_cast at h1
    linarith
  obtain ⟨w₀⟩ : Nonempty Sixteen := ⟨⟨(true, true, true, true, true), by decide⟩⟩
  have h0 : ∃ a, c a ≠ 0 := by
    by_contra hn
    push Not at hn
    have h1 := h w₀
    rw [hsum w₀, Finset.sum_eq_zero fun a _ => by rw [hn a, zero_mul], zero_mul] at h1
    exact hθ (mul_self_eq_zero.mp h1.symm)
  obtain ⟨a, ha⟩ := h0
  have hone : ∀ w, ϑ w = c a * ((signs w.1 a : ℤ) : ℝ) := fun w => by
    rw [hsum w]
    refine Finset.sum_eq_single a (fun b _ hb => ?_) fun hn => absurd (Finset.mem_univ a) hn
    rw [(mul_eq_zero.mp (key a b (Ne.symm hb))).resolve_left ha, zero_mul]
  refine ⟨a, c a, ?_, hone⟩
  have h1 := h w₀
  rw [hone w₀] at h1
  have h2 : ((signs w₀.1 a : ℤ) : ℝ) * ((signs w₀.1 a : ℤ) : ℝ) = 1 := by exact_mod_cast signs_sq w₀.1 a
  linear_combination h1 - c a * c a * h2

/-- **WORDS THAT ALL MEET THEIR OWN AT ONE STRENGTH MEET BY THE FIVE SIGNS**, each sign with a weight, and the weights
add to the strength. -/
theorem own_at_one_strength (g : Sixteen → Sixteen → ℝ) (hg : ∀ i j, g i j = g j i) (hG : Silent five g) (θ : ℝ)
    (h : ∀ w, g w w = θ) : ∃ p : Fin 5 → ℝ, ∑ a, p a = θ ∧
      ∀ w v, g w v = ∑ a, p a * ((signs w.1 a * signs v.1 a : ℤ) : ℝ) := by
  obtain ⟨β, hsym, hβ⟩ := (sixteen_form g hg).mp hG
  set M : Fin 5 → Fin 5 → ℝ := fun a b => β (Pi.single a 1) (Pi.single b 1) with hM
  have unit : ∀ a : Fin 5, (fun j => if a = j then (1 : ℚ) else 0) = Pi.single a 1 := fun a => by
    funext j
    rw [Pi.single_apply]
    exact if_congr eq_comm rfl rfl
  have hsum : ∀ w v, g w v = ∑ x, ∑ y, M x y * ((signs w.1 x * signs v.1 y : ℤ) : ℝ) := fun w v => by
    rw [hβ w v, LinearMap.pi_apply_eq_sum_univ β (five w), LinearMap.sum_apply]
    refine Finset.sum_congr rfl fun x _ => ?_
    rw [unit x, LinearMap.smul_apply, LinearMap.pi_apply_eq_sum_univ (β (Pi.single x 1)) (five v), Finset.smul_sum]
    refine Finset.sum_congr rfl fun y _ => ?_
    rw [unit y, Rat.smul_def, Rat.smul_def]
    simp only [five, hM]
    push_cast
    ring
  have key : ∀ a b, a ≠ b → M a b = 0 := fun a b hab => by
    have h1 := entry_of_form M a b hab
    rw [Finset.sum_congr rfl fun w _ => by rw [← hsum w w, h w], ← Finset.sum_mul, ← Int.cast_sum,
      two_signs a b hab] at h1
    have h2 : M b a = M a b := hsym _ _
    push_cast at h1
    linarith
  have hone : ∀ w v, g w v = ∑ a, M a a * ((signs w.1 a * signs v.1 a : ℤ) : ℝ) := fun w v => by
    rw [hsum w v]
    refine Finset.sum_congr rfl fun x _ => ?_
    refine Finset.sum_eq_single x (fun y _ hy => ?_) fun hn => absurd (Finset.mem_univ x) hn
    rw [key x y (Ne.symm hy), zero_mul]
  refine ⟨fun a => M a a, ?_, hone⟩
  have h1 := hone ⟨(true, true, true, true, true), by decide⟩ ⟨(true, true, true, true, true), by decide⟩
  rw [h] at h1
  rw [h1]
  refine Finset.sum_congr rfl fun a _ => ?_
  rw [signs_sq, Int.cast_one, mul_one]

/-- The word with which a word makes its mass: the electric charge and the three steps turned over, the beat bit with
them, and the second weak bit as it is. An electron's is the one that stands for its other hand. -/
def massPartner (w : Word) : Word := (!w.1, !w.2.1, !w.2.2.1, !w.2.2.2.1, w.2.2.2.2)

theorem mass_partner : ∀ w : Word, (Allowed w → Allowed (massPartner w)) ∧ charge6 (massPartner w) = -charge6 w ∧
    massPartner (massPartner w) = w := by decide

theorem next_colour_allowed : ∀ w : Word, Allowed w → Allowed (nextColour w) := by decide

/-- The word in the next colour, in the sixteen. -/
def recoloured (w : Sixteen) : Sixteen := ⟨nextColour w.1, next_colour_allowed w.1 w.2⟩

/-- The word's partner in mass, in the sixteen. -/
def partner (w : Sixteen) : Sixteen := ⟨massPartner w.1, (mass_partner w.1).1 w.2⟩

theorem colour_moves_steps : ∀ a : Fin 5, a ≠ 3 → a ≠ 4 →
    ∃ w : Word, Allowed w ∧ signs (nextColour w) a = -signs w a := by decide

theorem partner_keeps_last : ∀ w : Word, signs (massPartner w) 4 = signs w 4 := by decide

theorem signs_beat : ∀ w : Word, signs w 3 = StraightLine.sg w.2.2.2.1 := by decide

/-- Which beat a word is on, as a sign. -/
def byBeat (w : Sixteen) : ℝ := ((StraightLine.sg w.1.2.2.2.1 : ℤ) : ℝ)

theorem byBeat_sign (w : Sixteen) : byBeat w = ((signs w.1 3 : ℤ) : ℝ) := by rw [byBeat, signs_beat]

/-- **A READER THAT TURNS ALIKE FOR EVERY WORD READS WHICH BEAT THE WORD IS ON.** No set balanced in the five signs
turns it, it turns by one size for every word and the same way for the three colours, and a thing and its other hand
turn it as one, so that mass leaves the read whole. Then it reads the beat bit, and nothing else of the word. -/
theorem reads_the_beat (ϑ : Sixteen → ℝ) (θ : ℝ) (hθ : θ ≠ 0) (hs : SilentRead five ϑ)
    (h : ∀ w, ϑ w * ϑ w = θ * θ) (hc : ∀ w, ϑ (recoloured w) = ϑ w) (hm : ∀ w, ϑ (partner w) = -ϑ w) :
    ∃ c : ℝ, c * c = θ * θ ∧ ∀ w, ϑ w = c * byBeat w := by
  obtain ⟨a, c, hcc, hw⟩ := one_turn_one_sign ϑ θ hθ hs h
  have hc0 : c ≠ 0 := fun e => hθ (mul_self_eq_zero.mp (by rw [← hcc, e, zero_mul]))
  have hne : ∀ w : Word, ((signs w a : ℤ) : ℝ) ≠ 0 := fun w e => by
    have h1 := signs_sq w a
    have h2 : signs w a = 0 := by exact_mod_cast e
    rw [h2] at h1
    exact absurd h1 (by decide)
  by_cases h3 : a = 3
  · subst h3
    exact ⟨c, hcc, fun w => by rw [hw w, byBeat_sign]⟩
  · exfalso
    by_cases h4 : a = 4
    · subst h4
      obtain ⟨w₀⟩ : Nonempty Sixteen := ⟨⟨(true, true, true, true, true), by decide⟩⟩
      have h1 := hm w₀
      rw [hw, hw] at h1
      have h2 : ((signs (partner w₀).1 4 : ℤ) : ℝ) = ((signs w₀.1 4 : ℤ) : ℝ) := by
        exact_mod_cast partner_keeps_last w₀.1
      rw [h2] at h1
      exact (mul_ne_zero hc0 (hne w₀.1)) (by linarith)
    · obtain ⟨w, hwa, hwn⟩ := colour_moves_steps a h3 h4
      have h1 := hc ⟨w, hwa⟩
      rw [hw, hw] at h1
      have h2 : ((signs (recoloured ⟨w, hwa⟩).1 a : ℤ) : ℝ) = -((signs w a : ℤ) : ℝ) := by exact_mod_cast hwn
      rw [h2] at h1
      exact (mul_ne_zero hc0 (hne w)) (by linarith)

/-- And the beat bit is such a read, at every size. -/
theorem beat_is_read (θ : ℝ) : SilentRead five (fun w => θ * byBeat w) ∧
    (∀ w, θ * byBeat w * (θ * byBeat w) = θ * θ) ∧ (∀ w, θ * byBeat (recoloured w) = θ * byBeat w) ∧
    ∀ w, θ * byBeat (partner w) = -(θ * byBeat w) := by
  refine ⟨(silent_read_iff five (completes_of_balanced five five_balanced) _).mpr
    ⟨(LinearMap.toSpanSingleton ℚ ℝ θ).comp (signAt 3), fun w => ?_⟩, fun w => ?_, fun w => rfl, fun w => ?_⟩
  · have h1 : signAt 3 (five w) = ((signs w.1 3 : ℤ) : ℚ) := rfl
    rw [LinearMap.comp_apply, LinearMap.toSpanSingleton_apply, h1, Rat.smul_def, Rat.cast_intCast, byBeat_sign,
      mul_comm]
  · have h1 : byBeat w * byBeat w = 1 := by
      rw [byBeat_sign]
      exact_mod_cast signs_sq w.1 3
    linear_combination θ * θ * h1
  · have h1 : StraightLine.sg (partner w).1.2.2.2.1 = -StraightLine.sg w.1.2.2.2.1 :=
      (by decide : ∀ v : Word, StraightLine.sg (massPartner v).2.2.2.1 = -StraightLine.sg v.2.2.2.1) w.1
    unfold byBeat
    rw [h1]
    push_cast
    ring

/-- So every word is read, a neutrino as an electron is but the other way, and two words meet one way where they are on
one beat and the other way where they are not. -/
theorem beat_meeting : ∀ w v : Word, StraightLine.sg w.2.2.2.1 * StraightLine.sg v.2.2.2.1
    = if w.2.2.2.1 = v.2.2.2.1 then 1 else -1 := by decide

/-- **THE CHARGE IS THAT READ AND WHEN IN THE BEAT**: the beat bit counts for three sixths and each of the three steps
for one. What a reader of the beat bit alone leaves out is the steps, and with them the thirds. -/
theorem charge_is_beat_and_steps : ∀ w : Word, charge6 w = 3 * StraightLine.sg w.2.2.2.1 + StraightLine.stepSum w := by
  decide

/-- The other word of a word's weak pair: the two weak bits turned over, the steps as they are. -/
def weakPartner (w : Word) : Word := (w.1, w.2.1, w.2.2.1, !w.2.2.2.1, !w.2.2.2.2)

/-- **THE BEAT BIT IS A WORD'S CHARGE LESS ITS WEAK PARTNER'S**, one whole unit for every word: a neutrino's nothing
less an electron's minus one, an up quark's two thirds less a down quark's minus one third. -/
theorem beat_is_own_less_partners : ∀ w : Word, (Allowed w → Allowed (weakPartner w)) ∧
    charge6 w - charge6 (weakPartner w) = 6 * StraightLine.sg w.2.2.2.1 := by decide

end Alike

/-! ## 7. Planted false forms -/

/- PLANTED FALSE (must fail): a word's angle goes with its charge squared.
theorem read_one_charge_planted {ι : Type} (q : ι → ℚ) (hq : Completes q) (ϑ : ι → ℝ) :
    SilentRead q ϑ ↔ ∃ c : ℝ, ∀ i, ϑ i = c * (q i * q i) := by
  with_reducible exact read_one_charge q hq ϑ
-/

/- PLANTED FALSE (must fail): the two marks come out alike at whole turns only.
theorem marks_alike_planted (a : ℝ) :
    Complex.exp (-(a * Complex.I)) = Complex.exp (a * Complex.I) ↔ ∃ k : ℤ, a = k * (2 * Real.pi) := by
  with_reducible exact marks_alike_iff a
-/

/- PLANTED FALSE (must fail): said of the turn, the angle is the charge times one number and no half turn is left over.
theorem sixteen_turn_planted (ϑ : Sixteen → ℝ) :
    SilentTurn electric ϑ ↔ ∃ c : ℝ, ∀ w, ϑ w = c * electric w := by
  with_reducible exact sixteen_turn_iff ϑ
-/

/- PLANTED FALSE (must fail): a reader of its own words is there just when its words are among the charged.
theorem own_words_planted (S : Finset Sixteen) :
    (∃ ϑ : Sixteen → ℝ, SilentRead electric ϑ ∧ ϑ ≠ 0 ∧ ∀ w, w ∉ S → ϑ w = 0) ↔ S ⊆ charged := by
  with_reducible exact own_words_iff S
-/

/- PLANTED FALSE (must fail): a reader of each word's own is turned at all sixteen.
theorem shared_and_each_planted (ϑ : Sixteen → ℝ) (hs : SilentRead electric ϑ) (h : ϑ ≠ 0) :
    turned ϑ (Finset.univ : Finset Sixteen).val = 0 ∧ (Finset.univ.filter fun w => ϑ w ≠ 0).card = 16 := by
  with_reducible exact shared_and_each ϑ hs h
-/

/- PLANTED FALSE (must fail): the strength of two words is the one's angle times the other's.
theorem strength_planted {ι : Type} (q : ι → ℚ) (hq : Completes q) (ϑ : ι → ℝ) (g : ι → ι → ℝ)
    (hg : ∀ i j, g i j = g j i) (hs : SilentRead q ϑ) (hG : Silent q g) (e : ι) (he : q e ≠ 0) (h : g e e = ϑ e) :
    (∀ i, ϑ i = ϑ e * (q i / q e)) ∧ ∀ i j, g i j = ϑ i * ϑ j := by
  with_reducible exact strength_of_the_read q hq ϑ g hg hs hG e he h
-/

/- PLANTED FALSE (must fail): a strength equal to the read at one word alone leaves nothing read.
theorem one_charge_only_planted {ι : Type} (q : ι → ℚ) (hq : Completes q) (ϑ : ι → ℝ) (g : ι → ι → ℝ)
    (hg : ∀ i j, g i j = g j i) (hs : SilentRead q ϑ) (hG : Silent q g) (e : ι) (he : q e ≠ 0) (h : g e e = ϑ e) :
    ϑ = 0 ∧ g = 0 := by
  with_reducible exact one_charge_only q hq ϑ g hg hs hG e e he he he h h
-/

/- PLANTED FALSE (must fail): the reader's marks named the other way round leave the angle as it was.
theorem read_sign_planted (a : ℝ) (ε μ : Bool) : a * (sg ε * sg μ) = a * (sg ε * sg (!μ)) := by
  with_reducible exact read_sign_is_a_name a ε μ
-/

/- PLANTED FALSE (must fail): the site's whole with the reader in it, and the reader's own left in.
theorem sites_with_reader_planted {κ V : Type} [Fintype κ] [DecidableEq κ] [AddCommGroup V] [Module ℚ V] {τ : Type}
    [DecidableEq τ] [Fintype τ] (β : V →ₗ[ℚ] V →ₗ[ℚ] ℝ) (hβ : ∀ x y, β x y = β y x) (Q : κ → V) (X : κ → τ)
    (ε : κ → Bool) (r : V) (μ : Bool) :
    e2 (fun j k => β (Q j) (Q k)) X ε + ∑ j, β (Q j) r * (sg (ε j) * sg μ)
      = (∑ x, β (whole Q X ε x + brought μ r) (whole Q X ε x + brought μ r) - ∑ j, β (Q j) (Q j)) / 2 := by
  with_reducible exact sites_with_reader β hβ Q X ε r μ
-/

/- PLANTED FALSE (must fail): a thing and its antiparticle bring nothing, whatever their values of the line.
theorem opposed_pair_planted {V : Type} [AddCommGroup V] (v : V) : brought false v + brought true (-v) = 0 := by
  with_reducible exact opposed_pair_brings_two v
-/

/- PLANTED FALSE (must fail): a reader of the weak isospin reads no word without electric charge.
theorem neutral_unread_planted (w : Sixteen) (hw : StraightLine.charge6 w.1 = 0) : byIsospin w = 0 := by
  with_reducible exact neutral_unread byIsospin isospin_silent w hw
-/

/- PLANTED FALSE (must fail): in a frame a word is read by its charge.
theorem charge_counts_planted : ∀ (f : Fin 3) (w : Word), charge6 w = 6 * inFrame f w := by
  with_reducible exact charge_counts_frames
-/

/- PLANTED FALSE (must fail): in one colour alone the frames' meetings are the product of the two charges.
theorem frames_one_colour_planted : ∀ w v : Word,
    3 * ∑ f, inFrame f w * inFrame f v = (∑ f, inFrame f w) * ∑ f, inFrame f v := by
  with_reducible exact frames_over_colours
-/

/- PLANTED FALSE (must fail): two words at no delay see the product of the two charges.
theorem no_delay_planted : ∀ w v : Word,
    3 * ∑ f, inFrame f w * inFrame (f + 0) v = (∑ f, inFrame f w) * ∑ f, inFrame f v := by
  with_reducible exact frames_over_delays
-/

/- PLANTED FALSE (must fail): an up and two downs are read in no frame, whatever their colours.
theorem any_colours_planted : ∀ a b c : Fin 3, ∀ f,
    inFrame f (upAt a) + inFrame f (downAt b) + inFrame f (downAt c) = 0 := by
  decide
-/

/- PLANTED FALSE (must fail): a reader that turns alike for every word reads the electric charge.
theorem one_turn_planted (ϑ : Sixteen → ℝ) (θ : ℝ) (hθ : θ ≠ 0) (hs : SilentRead five ϑ)
    (h : ∀ w, ϑ w * ϑ w = θ * θ) : ∃ c : ℝ, c * c = θ * θ ∧ ∀ w, ϑ w = c * electric w := by
  with_reducible exact one_turn_one_sign ϑ θ hθ hs h
-/

/- PLANTED FALSE (must fail): words that all meet their own at one strength meet every other at that strength.
theorem own_at_one_planted (g : Sixteen → Sixteen → ℝ) (hg : ∀ i j, g i j = g j i) (hG : Silent five g) (θ : ℝ)
    (h : ∀ w, g w w = θ) : ∀ w v, g w v = θ := by
  with_reducible exact own_at_one_strength g hg hG θ h
-/

/- PLANTED FALSE (must fail): without a word for mass, the reader is the beat bit. The second weak bit does as well.
theorem reads_the_beat_planted (ϑ : Sixteen → ℝ) (θ : ℝ) (hθ : θ ≠ 0) (hs : SilentRead five ϑ)
    (h : ∀ w, ϑ w * ϑ w = θ * θ) (hc : ∀ w, ϑ (recoloured w) = ϑ w) :
    ∃ c : ℝ, c * c = θ * θ ∧ ∀ w, ϑ w = c * byBeat w := by
  with_reducible exact reads_the_beat ϑ θ hθ hs h hc
-/

/- PLANTED FALSE (must fail): a thing and its partner in mass are on one beat.
theorem beat_is_read_planted : ∀ w, byBeat (partner w) = byBeat w := by
  with_reducible exact (beat_is_read 1).2.2.2
-/

/- PLANTED FALSE (must fail): a word and its weak partner have one charge.
theorem beat_is_own_planted : ∀ w : Word, charge6 w - charge6 (weakPartner w) = 0 := by
  with_reducible exact fun w => (beat_is_own_less_partners w).2
-/

/- PLANTED FALSE (must fail): the charge is the beat bit alone.
theorem charge_is_beat_planted : ∀ w : Word, charge6 w = 6 * StraightLine.sg w.2.2.2.1 := by
  with_reducible exact charge_is_beat_and_steps
-/

end CIRISHolon.ReadCharge
