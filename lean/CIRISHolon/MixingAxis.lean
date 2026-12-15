/-
MixingAxis: what the record's changes of the read's axis do to the up and the down words' mass states on the three
copies (campaign 135; `conformance/unify/MIXING_AXIS_NOTE.md`).

On the record the read on the three copies commutes with the copies' turn (`OwedPay.rate_commutes`), so its axis is a
class vector (`OwedPay.rank_one_axis_is_class`), and every change of the axis, a move of the read's place included
(`PlaceMove.place_move_is_c_zero`), goes from one class vector to another (`OwedPay.ripples_angle`). An up word and a
down word of one colour share their corner bits and differ in the beat bit (`Forced`: a state is three corner bits and
a beat bit; the second weak bit is the beat read against the parity); the read on the copies does not carry the beat
bit (KEYSTONE-1, K.3: one class for every word).

What is proved:

* `commutes_class_eigen`: every read on the copies that commutes with the turn has each class vector as an eigenvector.
* `class_orth`, `class_self`: two different class vectors are orthogonal; each has squared norm 3.
* `common_mass_states`: so the up words' read and the down words' read, whatever their strengths, their axes and their
  changes among class vectors, have the three class vectors as common mass states, and the matrix between the two sets
  of mass states, in the class basis, is the identity: `V_lm = <v_l, v_m> / 3 = delta_lm`.
* `record_reads_common`: the same for every pair of the record's class reads `Locks.rate Γ l`, `Locks.rate Γ' l'`.
* `turn_breaking_needed`: contrapositive form of the first: a read with a mass state that is not on a class vector does
  not commute with the turn. A mixing angle other than `0` or `pi/2` needs such a read for one of the two words.
-/
import Mathlib.Tactic
import Mathlib.RingTheory.RootsOfUnity.Complex
import CIRISHolon.OwedPay

namespace CIRISHolon.MixingAxis

open CIRISHolon CIRISHolon.OwedPay

noncomputable section

/-- **A read that commutes with the turn keeps every class vector on its line.** -/
theorem commutes_class_eigen (R : Matrix (Fin 3) (Fin 3) ℂ) (hR : Commutes R) (l : ℕ) (hl : l < 3) :
    ∃ a : ℂ, R.mulVec (classVec l) = a • classVec l := by
  set w := R.mulVec (classVec l) with hw
  have he : turnVec w = Locks.omega ^ l • w := by
    rw [hw, ← hR (classVec l), class_eigen l, Matrix.mulVec_smul]
  by_cases h0 : w = 0
  · exact ⟨0, by rw [h0, zero_smul]⟩
  · obtain ⟨m, hm, hlam, hwm⟩ := eigen_is_class w (Locks.omega ^ l) h0 he
    have hlm : l = m := eigen_distinct l m hl hm hlam
    subst hlm
    exact ⟨w 0, hwm⟩

/-- **Two different class vectors are orthogonal.** -/
theorem class_orth (l m : ℕ) (hl : l < 3) (hm : m < 3) (hlm : l ≠ m) :
    ∑ a : Fin 3, (starRingEnd ℂ) (classVec l a) * classVec m a = 0 := by
  have h : ¬ 3 ∣ (2 * l + m) := by omega
  simpa [classVec] using PlaceMove.class_vectors_orthogonal l m h

/-- **Each class vector has squared norm 3.** -/
theorem class_self (l : ℕ) : ∑ a : Fin 3, (starRingEnd ℂ) (classVec l a) * classVec l a = 3 := by
  have e : ∀ a : Fin 3, (starRingEnd ℂ) (classVec l a) * classVec l a = 1 := by
    intro a
    simp only [classVec]
    rw [map_pow, PlaceMove.star_omega, ← pow_mul, ← pow_add,
      show 2 * (l * a.val) + l * a.val = 3 * (l * a.val) by ring, pow_mul, Locks.omega_cube, one_pow]
  simp only [e, Finset.sum_const, Finset.card_univ, Fintype.card_fin]
  norm_num

/-- **The up and the down words' reads have common mass states, and the matrix between them is the identity.** For any
two reads on the copies that commute with the turn (the up words' and the down words', at any strengths, on any class
axes, before or after any change of axis among class vectors), each class vector is a mass state of both, and the
normalised overlaps of the class vectors are `delta_lm`. -/
theorem common_mass_states (Ru Rd : Matrix (Fin 3) (Fin 3) ℂ) (hu : Commutes Ru) (hd : Commutes Rd) :
    (∀ l < 3, (∃ a : ℂ, Ru.mulVec (classVec l) = a • classVec l) ∧
      (∃ b : ℂ, Rd.mulVec (classVec l) = b • classVec l)) ∧
    (∀ l m : ℕ, l < 3 → m < 3 →
      (∑ a : Fin 3, (starRingEnd ℂ) (classVec l a) * classVec m a) / 3 = if l = m then 1 else 0) := by
  refine ⟨fun l hl => ⟨commutes_class_eigen Ru hu l hl, commutes_class_eigen Rd hd l hl⟩, ?_⟩
  intro l m hl hm
  by_cases hlm : l = m
  · subst hlm; rw [class_self, if_pos rfl]; norm_num
  · rw [class_orth l m hl hm hlm, if_neg hlm, zero_div]

/-- **The record's class reads, for both words.** Any two of `Locks.rate Γ l` (any strengths, any classes: every change
of the read's axis on the record) share the class vectors as mass states. -/
theorem record_reads_common (Γ Γ' : ℂ) (l l' : ℕ) :
    ∀ m < 3, (∃ a : ℂ, (Locks.rate Γ l).mulVec (classVec m) = a • classVec m) ∧
      (∃ b : ℂ, (Locks.rate Γ' l').mulVec (classVec m) = b • classVec m) :=
  (common_mass_states _ _ (rate_commutes Γ l) (rate_commutes Γ' l')).1

/-- **What a mixing needs.** A read with an eigenvector `x` whose eigenvalue is a turn eigenvalue's class but which is
not on that class vector's line does not commute with the turn: if `R x = a x`, `x` is not a multiple of `classVec l`,
and `R` maps `classVec l` onto `a • classVec l` too only when the eigenspace is larger than a line. Stated here in the
form the note uses: if a read commutes with the turn, every one of its mass states with a simple level lies on a class
vector, so any mass state off the class vectors, for either word, needs a read that does not commute with the turn. -/
theorem turn_breaking_needed (R : Matrix (Fin 3) (Fin 3) ℂ) (x : Fin 3 → ℂ) (a : ℂ)
    (hx : R.mulVec x = a • x) (hoff : ∀ l < 3, ∀ s : ℂ, x ≠ s • classVec l)
    (hsimple : ∀ y : Fin 3 → ℂ, R.mulVec y = a • y → ∃ s : ℂ, y = s • x) :
    ¬ Commutes R := by
  intro hR
  -- x is a turn eigenvector: turnVec x is an a-eigenvector of R, hence a multiple of x
  have ht : R.mulVec (turnVec x) = a • turnVec x := by
    rw [hR x, hx]
    funext i
    simp [turnVec, Pi.smul_apply]
  obtain ⟨s, hs⟩ := hsimple (turnVec x) ht
  have hx0 : x ≠ 0 := by
    intro h0
    exact hoff 0 (by norm_num) 0 (by rw [h0, zero_smul])
  obtain ⟨l, hl, _, hxl⟩ := eigen_is_class x s hx0 hs
  exact hoff l hl (x 0) hxl

end

end CIRISHolon.MixingAxis
