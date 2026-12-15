import Mathlib

/-! Exact local algebra for a pair-additive extension of the PAIR_B contact.
The sum of generators is distinct from an ordered product of pulse unitaries.
All spins in the cell share one word charge in the collective identity. -/
namespace CIRISHolon.ContactDensity

open Matrix
noncomputable section
variable {d : Type*} [Fintype d] [DecidableEq d]
abbrev Op (d : Type*) := Matrix d d ℂ

/-- The two sources of a weight-one gather in the common parity sector.
    A weight-two gather simply changes the coarse coordinate by one. -/
theorem gather_offsets (u p : ℤ) :
    (2*u + (1-p) - 1 = 2*(u-p) + p) ∧
    (2*u + (1-p) + 1 = 2*(u+(1-p)) + p) ∧
    (2*u + p - 2 = 2*(u-1) + p) ∧
    (2*u + p + 2 = 2*(u+1) + p) := by
  constructor
  · ring
  · exact ⟨by ring, by ring, by ring⟩

theorem even_box_wrap (u p L : ℤ) :
    2*u+p+2*L = 2*(u+L)+p ∧ 2*u+p-2*L = 2*(u-L)+p := by
  constructor <;> ring

/-- Ordered off-diagonal sum; express it as a collective square minus self terms.
    No reordering of noncommuting matrix products is needed. -/
def pairs {n : ℕ} (s : Fin n → Op d) : Op d :=
  ∑ i, ∑ j, if i = j then 0 else s i * s j

theorem collective_square {n : ℕ} (s : Fin n → Op d) (h : ∀ i, s i * s i = 1) :
    pairs s = (∑ i, s i)^2 - (n : ℂ) • (1 : Op d) := by
  have row (i : Fin n) : (∑ j, if i = j then 0 else s i * s j) =
      (∑ j, s i * s j) - (1 : Op d) := by
    have each (j : Fin n) : (if i = j then 0 else s i * s j) =
        s i * s j - (if i = j then 1 else 0) := by
      by_cases e : i = j
      · subst j; simp [h]
      · simp [e]
    simp_rw [each]
    rw [Finset.sum_sub_distrib]
    simp
  unfold pairs
  simp_rw [row]
  rw [Finset.sum_sub_distrib, sq, Finset.sum_mul]
  simp [Finset.mul_sum, ← Nat.cast_smul_eq_nsmul ℂ]

/-- Eight times the pair-additive contact. The ordered sum counts each pair
    twice. Four times the singlet projector is I - XX - YY - ZZ. -/
def eightContact {n : ℕ} (x y z a : Fin n → Op d) (q : ℂ) : Op d :=
  pairs (fun _ : Fin n => (1 : Op d)) - pairs x - pairs y - pairs z + (4*q) • pairs a

theorem collective_contact {n : ℕ} (x y z a : Fin n → Op d) (q : ℂ)
    (hx : ∀ i, x i * x i = 1) (hy : ∀ i, y i * y i = 1)
    (hz : ∀ i, z i * z i = 1) (ha : ∀ i, a i * a i = 1) :
    eightContact x y z a q = ((n : ℂ)*(n+2)) • (1 : Op d) -
      (∑ i, x i)^2 - (∑ i, y i)^2 - (∑ i, z i)^2 +
      (4*q) • ((∑ i, a i)^2 - (n : ℂ) • (1 : Op d)) := by
  have ones : (∑ _i : Fin n, (1 : Op d)) = (n : ℂ) • (1 : Op d) := by
    simp [← Nat.cast_smul_eq_nsmul ℂ]
  unfold eightContact
  rw [collective_square x hx, collective_square y hy, collective_square z hz,
    collective_square a ha, collective_square _ (fun _ => one_mul _), ones,
    sq ((n : ℂ) • (1 : Op d)), smul_mul_assoc, mul_smul_comm, one_mul, smul_smul]
  module

/-- Evaluate the collective identity on a common eigenspace. J and M use
    doubled spin units. The hypotheses specify the two spectral equations. -/
theorem contact_phase {n : ℕ} (x y z a : Fin n → Op d) (q J M : ℂ)
    (hx : ∀ i, x i * x i = 1) (hy : ∀ i, y i * y i = 1)
    (hz : ∀ i, z i * z i = 1) (ha : ∀ i, a i * a i = 1)
    (P : Op d)
    (spin : ((∑ i, x i)^2 + (∑ i, y i)^2 + (∑ i, z i)^2) * P = (J*(J+2)) • P)
    (axis : (∑ i, a i)^2 * P = (M^2) • P) :
    (1/8 : ℂ) • (eightContact x y z a q * P) =
      (((n : ℂ)-J)*(n+J+2)/8 + q*(M^2-n)/2) • P := by
  rw [add_assoc] at spin
  rw [collective_contact x y z a q hx hy hz ha, sub_sub, sub_sub,
    add_mul, sub_mul, spin, smul_mul_assoc, one_mul, smul_mul_assoc,
    sub_mul, axis, smul_mul_assoc, one_mul]
  module

/-- A diagonal baryon observable commutes precisely when every nonzero
    transition stays in its charge sector. Includes all spectator indices. -/
theorem conserved_iff (U : Op d) (b : d → ℂ) :
    U * diagonal b = diagonal b * U ↔ ∀ i j, U i j ≠ 0 → b i = b j := by
  constructor
  · intro h i j hij
    have e := congrFun (congrFun h i) j
    rw [mul_diagonal, diagonal_mul, mul_comm] at e
    exact (mul_right_cancel₀ hij e).symm
  · intro h
    ext i j
    rw [mul_diagonal, diagonal_mul]
    by_cases hij : U i j = 0
    · simp [hij]
    · rw [h i j hij, mul_comm]

/-- A three-body contact can agree on all zero-, one- and two-body tests
    and change the generator at triple occupancy. -/
def triple (n : ℕ) : ℂ := (n : ℂ) * (n-1) * (n-2) / 6

theorem triple_invisible : (∀ n ≤ 2, triple n = 0) ∧ triple 3 = 1 := by
  constructor
  · intro n hn; interval_cases n <;> norm_num [triple]
  · norm_num [triple]

end
end CIRISHolon.ContactDensity

#print axioms CIRISHolon.ContactDensity.collective_contact
#print axioms CIRISHolon.ContactDensity.contact_phase
#print axioms CIRISHolon.ContactDensity.gather_offsets
#print axioms CIRISHolon.ContactDensity.conserved_iff
#print axioms CIRISHolon.ContactDensity.triple_invisible
