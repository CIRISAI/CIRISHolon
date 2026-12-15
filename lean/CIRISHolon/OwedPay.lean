/-
CIRISHolon.OwedPay: the ripples' angle, from the read's place on the three copies; and the join's factor as the
whole over one copy, under the statement that identifies them.

THE COPIES' TURN. The three copies of every word (`ForcedThree.three_copies`) are turned one place by the shift
`turnVec v a = v (a + 1)`. A read on the copies commutes with the turn when `R (turnVec x) = turnVec (R x)` for every
`x` (`Commutes`); entrywise this is `R (a + 1) (b + 1) = R a b` (`commutes_of_invariant`). On the record the read on
the copies is `Locks.rate Γ l` (`ThirdShare`, header; KEYSTONE-1), and every one of these commutes with the turn
(`rate_commutes`).

PROVED.

  1. The ripples' angle.
  * `rate_invariant`, `rate_commutes`   Locks' class reads are invariant under the turn and commute with it.
  * `class_eigen`               Each class vector `v_l a = ω^(l a)` is an eigenvector of the turn, eigenvalue `ω^l`.
  * `eigen_distinct`            The eigenvalues `1, ω, ω^2` are distinct.
  * `eigen_is_class`            Every eigenvector of the turn is a multiple of one class vector.
  * `rank_one_axis_is_class`    A read that commutes with the turn and whose range is one line has its axis a
                                multiple of one class vector.
  * `overlap_zero_or_three`     Two class vectors have Hermitian overlap `0` or `3`: normalised, `c = 0` or `c = 1`.
  * `colour_plane_real`         The real and imaginary parts of a class vector off class `0` sum to zero, and every
                                real axis with zero sum has `c = 0` with colour's (`colour_plane_c_zero`).
  * `ripples_angle`             So a change of the read's axis among these reads has `c = 0` or `c = 1`: no drift of
                                the axis is a change, and a move off colour's class has `c = 0`.

  2. The join's factor.
  * `join_factor_whole_over_copy`  If the join's coupling `y` is the whole's and the coupling read is one copy's,
                                `c^2 = y^2 / 3` (`hcopy`, the statement campaign 130 owes), then `y = sqrt 3 c`, and
                                `1.7320 < sqrt 3 < 1.7321` (`ThirdShare.third_coupling`, `whole_over_copy`).
-/
import Mathlib.Tactic
import Mathlib.RingTheory.RootsOfUnity.Complex
import CIRISHolon.Locks
import CIRISHolon.ThirdShare
import CIRISHolon.PlaceMove
import CIRISHolon.ClosedGroup

namespace CIRISHolon.OwedPay

open CIRISHolon

noncomputable section

/-- The copies' turn: each copy takes the next one's value. -/
def turnVec (v : Fin 3 → ℂ) : Fin 3 → ℂ := fun a => v (a + 1)

/-- The class vector `v_l a = ω^(l a)` (`Locks.rate_class_vector`). -/
def classVec (l : ℕ) : Fin 3 → ℂ := fun a => Locks.omega ^ (l * a.val)

/-- A read on the copies commutes with the turn. -/
def Commutes (R : Matrix (Fin 3) (Fin 3) ℂ) : Prop := ∀ x, R.mulVec (turnVec x) = turnVec (R.mulVec x)

/-- **Invariance is commuting.** A read with `R (a + 1) (b + 1) = R a b` commutes with the turn. -/
theorem commutes_of_invariant (R : Matrix (Fin 3) (Fin 3) ℂ) (hR : ∀ a b, R (a + 1) (b + 1) = R a b) :
    Commutes R := by
  intro x
  funext a
  simp only [Matrix.mulVec, Matrix.dotProduct, turnVec]
  rw [← Equiv.sum_comp (Equiv.addRight (1 : Fin 3)) (fun b => R (a + 1) b * x b)]
  simp only [Equiv.coe_addRight, hR]

/-- `ω^(l (a + 1)) = ω^(l a) ω^l` on the three copies. -/
theorem pow_succ_val (l : ℕ) (a : Fin 3) :
    Locks.omega ^ (l * (a + 1).val) = Locks.omega ^ (l * a.val) * Locks.omega ^ l := by
  fin_cases a
  · simp
  · show Locks.omega ^ (l * 2) = Locks.omega ^ (l * 1) * Locks.omega ^ l
    rw [← pow_add]; ring_nf
  · show Locks.omega ^ (l * 0) = Locks.omega ^ (l * 2) * Locks.omega ^ l
    rw [← pow_add, show l * 2 + l = 3 * l by ring, pow_mul Locks.omega 3 l, Locks.omega_cube, one_pow]
    simp

/-- **Locks' class reads are invariant under the turn.** -/
theorem rate_invariant (Γ : ℂ) (l : ℕ) (a b : Fin 3) :
    Locks.rate Γ l (a + 1) (b + 1) = Locks.rate Γ l a b := by
  simp only [Locks.rate, Matrix.of_apply]
  rw [pow_succ_val l a, pow_succ_val (2 * l) b]
  have h : Locks.omega ^ l * Locks.omega ^ (2 * l) = 1 := by
    rw [← pow_add, show l + 2 * l = 3 * l by ring, pow_mul, Locks.omega_cube, one_pow]
  linear_combination (Γ / 3 * Locks.omega ^ (l * a.val) * Locks.omega ^ (2 * l * b.val)) * h

/-- **Locks' class reads commute with the turn.** -/
theorem rate_commutes (Γ : ℂ) (l : ℕ) : Commutes (Locks.rate Γ l) :=
  commutes_of_invariant _ (rate_invariant Γ l)

/-- **Each class vector is an eigenvector of the turn**, eigenvalue `ω^l`. -/
theorem class_eigen (l : ℕ) : turnVec (classVec l) = Locks.omega ^ l • classVec l := by
  funext a
  simp only [turnVec, classVec, Pi.smul_apply, smul_eq_mul]
  rw [pow_succ_val l a, mul_comm]

/-- **The turn's eigenvalues are distinct.** -/
theorem eigen_distinct (i j : ℕ) (hi : i < 3) (hj : j < 3) (h : Locks.omega ^ i = Locks.omega ^ j) : i = j :=
  PlaceMove.omega_primitive.pow_inj hi hj h

/-- **Every eigenvector of the turn is a multiple of one class vector.** -/
theorem eigen_is_class (v : Fin 3 → ℂ) (lam : ℂ) (hv : v ≠ 0) (h : turnVec v = lam • v) :
    ∃ l < 3, lam = Locks.omega ^ l ∧ v = v 0 • classVec l := by
  have h0 : v 1 = lam * v 0 := by have := congrFun h 0; simpa [turnVec] using this
  have h1 : v 2 = lam * v 1 := by have := congrFun h 1; simpa [turnVec] using this
  have h2 : v 0 = lam * v 2 := by have := congrFun h 2; simpa [turnVec] using this
  have hv0 : v 0 ≠ 0 := by
    intro hz
    apply hv
    funext a
    fin_cases a
    · exact hz
    · show v 1 = 0; rw [h0, hz, mul_zero]
    · show v 2 = 0; rw [h1, h0, hz]; ring
  have hl3 : lam ^ 3 = 1 := by
    have : v 0 = lam ^ 3 * v 0 := by
      calc v 0 = lam * v 2 := h2
        _ = lam * (lam * v 1) := by rw [h1]
        _ = lam * (lam * (lam * v 0)) := by rw [h0]
        _ = lam ^ 3 * v 0 := by ring
    have h' : (lam ^ 3 - 1) * v 0 = 0 := by linear_combination -this
    rcases mul_eq_zero.mp h' with h'' | h''
    · exact sub_eq_zero.mp h''
    · exact absurd h'' hv0
  obtain ⟨l, hl, hlam⟩ := PlaceMove.omega_primitive.eq_pow_of_pow_eq_one hl3
  refine ⟨l, hl, hlam.symm, ?_⟩
  funext a
  simp only [Pi.smul_apply, smul_eq_mul, classVec]
  fin_cases a
  · show v 0 = v 0 * Locks.omega ^ (l * 0); simp
  · show v 1 = v 0 * Locks.omega ^ (l * 1); rw [h0, ← hlam]; ring
  · show v 2 = v 0 * Locks.omega ^ (l * 2); rw [h1, h0, ← hlam, pow_mul]; ring

/-- **A rank-one read that commutes with the turn has its axis on one class vector.** `v = R u` spans the read's
    range (`hrank`), and the read commutes with the turn. -/
theorem rank_one_axis_is_class (R : Matrix (Fin 3) (Fin 3) ℂ) (hR : Commutes R) (u v : Fin 3 → ℂ)
    (hv : v = R.mulVec u) (hv0 : v ≠ 0) (hrank : ∀ x, ∃ s : ℂ, R.mulVec x = s • v) :
    ∃ l < 3, v = v 0 • classVec l := by
  obtain ⟨s, hs⟩ := hrank (turnVec u)
  have he : turnVec v = s • v := by rw [hv, ← hR u, ← hv, hs]
  obtain ⟨l, hl, _, hvl⟩ := eigen_is_class v s hv0 he
  exact ⟨l, hl, hvl⟩

/-- **Two class vectors overlap by `0` or `3`.** -/
theorem overlap_zero_or_three (l m : ℕ) :
    ∑ a : Fin 3, (starRingEnd ℂ) (classVec l a) * classVec m a = 0 ∨
    ∑ a : Fin 3, (starRingEnd ℂ) (classVec l a) * classVec m a = 3 := by
  by_cases h : 3 ∣ (2 * l + m)
  · right
    have e : ∀ a : Fin 3, (starRingEnd ℂ) (classVec l a) * classVec m a = 1 := by
      intro a
      simp only [classVec]
      rw [map_pow, PlaceMove.star_omega, ← pow_mul, ← pow_add,
        show 2 * (l * a.val) + m * a.val = (2 * l + m) * a.val by ring]
      obtain ⟨k, hk⟩ := h
      rw [hk, mul_assoc, pow_mul, Locks.omega_cube, one_pow]
    simp only [e, Finset.sum_const, Finset.card_univ, Fintype.card_fin]
    norm_num
  · left
    exact PlaceMove.class_vectors_orthogonal l m h

/-- **The colour plane in real form.** Off class `0`, a class vector's real and imaginary parts each sum to zero. -/
theorem colour_plane_real (l : ℕ) (hl : ¬ 3 ∣ l) :
    ∑ a : Fin 3, (classVec l a).re = 0 ∧ ∑ a : Fin 3, (classVec l a).im = 0 := by
  have h := PlaceMove.class_sum_zero l hl
  constructor
  · have := congrArg Complex.re h
    simpa [classVec, Complex.re_sum] using this
  · have := congrArg Complex.im h
    simpa [classVec, Complex.im_sum] using this

/-- **Every real axis in the colour plane has `c = 0` with colour's.** -/
theorem colour_plane_c_zero (n' : Read.Vec) (hs : n' 0 + n' 1 + n' 2 = 0) :
    Read.dot ClosedGroup.colour n' ^ 2 = 0 := by
  have : Read.dot ClosedGroup.colour n' = 1 / Real.sqrt 3 * (n' 0 + n' 1 + n' 2) := by
    simp only [Read.dot, ClosedGroup.colour]; ring
  rw [this, hs]; ring

/-- **The ripples' angle.** A rank-one read on the copies that commutes with the turn has its axis on a class vector;
    two class vectors overlap by `0` or `3`, so a change of the read's axis among these reads has `c = 0` or `c = 1`
    and no drift of the axis is a change; a move off colour's class lands in the colour plane, where every real axis
    has `c = 0` with colour's. -/
theorem ripples_angle (R : Matrix (Fin 3) (Fin 3) ℂ) (hR : Commutes R) (u v : Fin 3 → ℂ)
    (hv : v = R.mulVec u) (hv0 : v ≠ 0) (hrank : ∀ x, ∃ s : ℂ, R.mulVec x = s • v) :
    (∃ l < 3, v = v 0 • classVec l) ∧
    (∀ l m : ℕ, ∑ a : Fin 3, (starRingEnd ℂ) (classVec l a) * classVec m a = 0 ∨
      ∑ a : Fin 3, (starRingEnd ℂ) (classVec l a) * classVec m a = 3) ∧
    (∀ n' : Read.Vec, n' 0 + n' 1 + n' 2 = 0 → Read.dot ClosedGroup.colour n' ^ 2 = 0) ∧
    (∀ (Γ : ℂ) (l : ℕ), Commutes (Locks.rate Γ l)) :=
  ⟨rank_one_axis_is_class R hR u v hv hv0 hrank, overlap_zero_or_three, colour_plane_c_zero, rate_commutes⟩

/-! ## 2. The join's factor -/

/-- **The join's factor is `sqrt 3`, under campaign 130's statement.** If the coupling read is one copy's and the
    join's is the whole's, `c^2 = y^2 / 3` (`hcopy`), then `y = sqrt 3 c`, and `sqrt 3` lies in `(1.7320, 1.7321)`. -/
theorem join_factor_whole_over_copy (y c : ℝ) (hy : 0 ≤ y) (hc : 0 ≤ c) (hcopy : c ^ 2 = y ^ 2 / 3) :
    y = Real.sqrt 3 * c ∧ Real.sqrt 3 ^ 2 = 3 ∧ 1.7320 < Real.sqrt 3 ∧ Real.sqrt 3 < 1.7321 := by
  have h := ThirdShare.third_coupling y c hy hc hcopy
  obtain ⟨h1, h2⟩ := ThirdShare.whole_over_copy y
  refine ⟨?_, h2, ThirdShare.root_three_window⟩
  rw [h]; exact h1

end

end CIRISHolon.OwedPay
