/-
# The six copies' light levels, exactly

One read sees one vector of a word's six copies, and wears that one. The other five are light: they wear because a
turn sets the copies' phases apart. `LightFamilies.lean` takes the heavy vector out at second order and reads the five
light levels from the phases. This file takes it out with no order dropped, and then gives the second order as a
limit.

## PROVED

1. THE LAW. Let the copies stand at phases `x_J` with weights `h_J^2`, and let the read take the share `c` of the one
   vector it sees. Then `zeta exp (i x)` is a level exactly when `sum_J h_J^2 cot ((x_J - x) / 2) = i (2 - c) / c`
   (`level_law`; in the levels themselves, `level_iff`). It holds at every turn and every read.
2. THE READ'S PART. With `Gamma = -2 ln (1 - c)` the heavy copy's own rate, `(2 - c) / c` is `1 / tanh (Gamma / 4)`
   (`heavy_rate`). It stands between `4 / Gamma` and `4 / Gamma + Gamma / 12` (`weak_read`), so the record's closed
   level is the weak read of the exact one, low by at most `Gamma^2 / 48` of itself (`record_level`).
3. THE WEAR IS SHARED. The six levels' product has the heavy copy's size, whatever the phases (`wear_shared`), so the
   six rates add to the heavy copy's own (`rates_add`). A turn moves wear to the light levels and adds none.
4. ONE LINE OF LEVELS FOR EACH ROOT. Each root of the copies' secular sum starts one line of levels (`branch`). Along
   it, for a real share `0 < c < 1`, the rate over the square of the turn goes to `1 / (tanh (Gamma / 4) |k|^2)`
   (`light_rate`): the second order that `LightFamilies.lean` states.
5. A TIE IS WHOLE. Two copies at one phase leave a level with no wear, at every read (`tie_unworn`).
6. THE LADDER IN CLOSED NUMBERS. At a turn alike on the three axes the five vectors' sizes are `1036 / 675`, and `7
   (55 + 2 sqrt 7) / 216` and `7 (55 - 2 sqrt 7) / 216`, each twice (`ladder_middle`, `ladder_pairs`). Their rates add
   to the ladder's variance, `35 / 12` (`ladder_adds`).
7. ANY FORM WITH ONE HEAVY STATE. Its light levels are those of the light block less the loop through the heavy state,
   with no order dropped (`heavy_out`).
8. WITH SPIN, WHOLE. The record's form (`SixSpin.cluster_form`) lets each copy carry a spin vector of its own. Its
   levels obey the same law with a small matrix in place of the sum: `V cot ((x_J - x) / 2) U - i (2 A / c - V U)` has
   no inverse (`level_law_spin`). Where the copies share one spin vector it is law 1 (`form_of_cluster`).
9. TWO WAYS TO BE WORN. Let the copies share one spin vector at no turn and take a second part of the turn's own size.
   Each root still starts one line of levels, and the line leaves the root along `i / (2 |k|^2) ((2 / c) (A_00 - (A_01
   + i c b) (A_10 + i c b') / A_11) - 1)` (`branch_spin`). `b` and `b'` are the light vector's own share in the second
   spin state (`second`). One part of the wear comes through the heavy copy, the other through the copies' own spin.

## WHAT THIS DOES NOT GIVE

* The second light scale. With one spin vector a tie leaves a level with no wear at all. What lifts it is the copies'
  second spin vector, or what breaks the tie: campaign 131. The whole law holds at a tie (`level_law_spin`); item 9 is
  for copies whose phases all differ from the root.
* That the walk holds the form level by level. TURN-ONE-2 reads it.
* The size of the turn.

## RELATIONAL

No copy is light or heavy by itself. The read sees one vector made of all six, and a light level is what the six
phases leave between them from one read to the next. Move all six together and nothing changes: only the differences
`x_J - x` enter.

## CREDIT

The secular equation of a diagonal matrix changed at rank one is Golub's (1973), `PRIOR_ART.md` C79; for a unitary
matrix, Gragg and Reichel (1990). The levels of a walk that is read again and again as points of balance among charges
on a circle are Yin, Ziegler, Thiel and Barkai's (2019), at the whole read. The second order's `4 / Gamma` is Muga,
Echanobe, del Campo and Lizuain's (2008).
-/
import CIRISHolon.LightFamilies
import CIRISHolon.SixSpin
import Mathlib

set_option linter.unusedSectionVars false

namespace CIRISHolon.LightLevels

open Finset Filter Topology Matrix
open CIRISHolon.LightFamilies (knorm level)

section Form

variable {n : Type*} [Fintype n] [DecidableEq n]

/-- One kept beat on the copies, all six with one spin vector: each copy's own walk level, then the read, which takes
the share `c` of the one vector `h` it sees. -/
noncomputable def form (h : n → ℝ) (c : ℂ) (z : n → ℂ) : Matrix n n ℂ :=
  (1 - c • Matrix.vecMulVec (fun J => (h J : ℂ)) (fun J => (h J : ℂ))) * Matrix.diagonal z

theorem form_apply (h : n → ℝ) (c : ℂ) (z v : n → ℂ) (J : n) :
    (form h c z *ᵥ v) J = z J * v J - c * h J * ∑ K, h K * (z K * v K) := by
  unfold form
  rw [← Matrix.mulVec_mulVec, Matrix.sub_mulVec, Matrix.one_mulVec, Matrix.smul_mulVec]
  have e : Matrix.diagonal z *ᵥ v = fun K => z K * v K := by
    funext K; exact Matrix.mulVec_diagonal z v K
  rw [e, Matrix.vecMulVec_mulVec]
  simp only [Pi.sub_apply, Pi.smul_apply, dotProduct, MulOpposite.smul_eq_mul_unop, MulOpposite.unop_op, smul_eq_mul]
  ring

/-- `w` is a level of the map: some vector that is not zero comes back `w` times itself. -/
def IsLevel (M : Matrix n n ℂ) (w : ℂ) : Prop := ∃ v : n → ℂ, v ≠ 0 ∧ M *ᵥ v = w • v

/-- The record's form of the copies, `(1 - c U A^-1 V) D` (`SixSpin.cluster_form`), is this one when the read of the
six spin vectors is one vector's: `U A^-1 V = g h h^T`. Its share is then `c g`. -/
theorem form_of_cluster {k : Type*} [Fintype k] [DecidableEq k] (A : Matrix k k ℂ) (V : Matrix k n ℂ) (U : Matrix n k ℂ)
    (h : n → ℝ) (c g : ℂ) (z : n → ℂ)
    (hG : U * A⁻¹ * V = g • Matrix.vecMulVec (fun J => (h J : ℂ)) (fun J => (h J : ℂ))) :
    (1 - c • (U * A⁻¹ * V)) * Matrix.diagonal z = form h (c * g) z := by
  rw [hG, smul_smul]; rfl

/-- **The secular law.** Off the copies' own levels, `w` is a level of the form exactly when the copies' shares `h_J^2
z_J / (z_J - w)` add to `1 / c`; the level's vector is `h_J / (z_J - w)`. -/
theorem level_iff (h : n → ℝ) (c : ℂ) (z : n → ℂ) (w : ℂ) (hw : ∀ J, z J ≠ w) :
    IsLevel (form h c z) w ↔ c * ∑ J, (h J : ℂ) ^ 2 * (z J / (z J - w)) = 1 := by
  have hd : ∀ J, z J - w ≠ 0 := fun J => sub_ne_zero.mpr (hw J)
  constructor
  · rintro ⟨v, hv0, hv⟩
    set s : ℂ := ∑ K, h K * (z K * v K) with hs
    have hJ : ∀ J, v J = c * s * (h J / (z J - w)) := by
      intro J
      have e := congrFun hv J
      rw [form_apply, Pi.smul_apply, smul_eq_mul, ← hs] at e
      rw [mul_div_assoc', eq_div_iff (hd J)]
      linear_combination e
    have hs0 : s ≠ 0 := by
      intro h0
      refine hv0 (funext fun J => ?_)
      rw [hJ J, h0]; simp
    have e : s = (c * ∑ J, (h J : ℂ) ^ 2 * (z J / (z J - w))) * s := by
      have e1 : s = ∑ J, c * s * ((h J : ℂ) ^ 2 * (z J / (z J - w))) := by
        conv_lhs => rw [hs]
        refine sum_congr rfl fun J _ => ?_
        rw [hJ J]; ring
      rw [← mul_sum] at e1
      linear_combination e1
    exact (mul_right_cancel₀ hs0 (by rw [one_mul]; exact e)).symm
  · intro e
    refine ⟨fun J => h J / (z J - w), ?_, ?_⟩
    · intro h0
      have : ∀ J, (h J : ℂ) = 0 := by
        intro J
        have := congrFun h0 J
        simpa [hd J] using this
      simp [this] at e
    · funext J
      rw [form_apply, Pi.smul_apply, smul_eq_mul]
      have e2 : ∑ K, (h K : ℂ) * (z K * (h K / (z K - w))) = ∑ J, (h J : ℂ) ^ 2 * (z J / (z J - w)) :=
        sum_congr rfl fun K _ => by ring
      rw [e2]
      have hJ := hd J
      have : z J * ((h J : ℂ) / (z J - w)) - w * (h J / (z J - w)) = h J := by
        field_simp
      linear_combination this - (h J : ℂ) * e

end Form

section Cot

/-- A copy's share, by the half-difference of the two phases: `z_J / (z_J - w) = (1 - i cot u) / 2`. -/
theorem share_cot (ζ a x : ℂ) (hζ : ζ ≠ 0) (hs : Complex.sin ((a - x) / 2) ≠ 0) :
    ζ * Complex.exp (Complex.I * a) ≠ ζ * Complex.exp (Complex.I * x) ∧
    ζ * Complex.exp (Complex.I * a) / (ζ * Complex.exp (Complex.I * a) - ζ * Complex.exp (Complex.I * x))
      = (1 - Complex.I * Complex.cot ((a - x) / 2)) / 2 := by
  set u : ℂ := (a - x) / 2 with hu
  have ea : Complex.exp (Complex.I * a)
      = Complex.exp (Complex.I * x) * (Complex.exp (Complex.I * u) * Complex.exp (Complex.I * u)) := by
    rw [← Complex.exp_add, ← Complex.exp_add]; congr 1; rw [hu]; ring
  have hE : Complex.exp (Complex.I * u) = Complex.cos u + Complex.sin u * Complex.I := by
    rw [mul_comm]; exact Complex.exp_mul_I u
  have hcs := Complex.sin_sq_add_cos_sq u
  have hx := Complex.exp_ne_zero (Complex.I * x)
  have key : Complex.exp (Complex.I * u) * Complex.exp (Complex.I * u) - 1
      = 2 * Complex.I * Complex.sin u * Complex.exp (Complex.I * u) := by
    rw [hE]
    linear_combination hcs - Complex.sin u ^ 2 * Complex.I_sq
  have hne : Complex.exp (Complex.I * u) * Complex.exp (Complex.I * u) - 1 ≠ 0 := by
    rw [key]
    exact mul_ne_zero (mul_ne_zero (mul_ne_zero two_ne_zero Complex.I_ne_zero) hs) (Complex.exp_ne_zero _)
  have hdiff : ζ * Complex.exp (Complex.I * a) - ζ * Complex.exp (Complex.I * x)
      = ζ * Complex.exp (Complex.I * x) * (Complex.exp (Complex.I * u) * Complex.exp (Complex.I * u) - 1) := by
    rw [ea]; ring
  refine ⟨fun h => ?_, ?_⟩
  · have := sub_eq_zero.mpr h
    rw [hdiff] at this
    exact (mul_ne_zero (mul_ne_zero hζ hx) hne) this
  · rw [hdiff, ea, key, Complex.cot_eq_cos_div_sin, hE]
    have h1 : Complex.cos u + Complex.sin u * Complex.I ≠ 0 := by rw [← hE]; exact Complex.exp_ne_zero _
    have hI := Complex.I_ne_zero
    field_simp
    linear_combination (Complex.cos u : ℂ) * Complex.I_sq

/-- **The exact law.** With the copies' phases `x_J` and weights that add to one, `zeta exp (i x)` is a level of the
form exactly when `sum_J h_J^2 cot ((x_J - x) / 2) = i (2 - c) / c`, at every turn and every read. -/
theorem level_law {n : Type*} [Fintype n] [DecidableEq n] (h : n → ℝ) (hn : ∑ J, h J ^ 2 = 1) (c : ℂ) (hc : c ≠ 0)
    (ζ : ℂ) (hζ : ζ ≠ 0) (a : n → ℂ) (x : ℂ) (hs : ∀ J, Complex.sin ((a J - x) / 2) ≠ 0) :
    IsLevel (form h c fun J => ζ * Complex.exp (Complex.I * a J)) (ζ * Complex.exp (Complex.I * x)) ↔
      ∑ J, (h J : ℂ) ^ 2 * Complex.cot ((a J - x) / 2) = Complex.I * ((2 - c) / c) := by
  rw [level_iff _ _ _ _ fun J => (share_cot ζ (a J) x hζ (hs J)).1]
  have hnC : ∑ J, (h J : ℂ) ^ 2 = 1 := by exact_mod_cast hn
  have e : ∑ J, (h J : ℂ) ^ 2 * (ζ * Complex.exp (Complex.I * a J) /
      (ζ * Complex.exp (Complex.I * a J) - ζ * Complex.exp (Complex.I * x)))
      = (1 - Complex.I * ∑ J, (h J : ℂ) ^ 2 * Complex.cot ((a J - x) / 2)) / 2 := by
    rw [mul_sum, ← hnC, ← sum_sub_distrib, sum_div]
    refine sum_congr rfl fun J _ => ?_
    rw [(share_cot ζ (a J) x hζ (hs J)).2]; ring
  rw [e]
  set S : ℂ := ∑ J, (h J : ℂ) ^ 2 * Complex.cot ((a J - x) / 2)
  have hI := Complex.I_sq
  constructor
  · intro q
    rw [mul_div_assoc', eq_div_iff hc]
    linear_combination (2 * Complex.I : ℂ) * q + c * S * hI
  · intro q
    rw [q]; field_simp; linear_combination (c - 2 : ℂ) * hI

/-- **The law with spin, whole.** Let the copies carry spin vectors of any kind: `V` holds them, `U` their partners
and `A` the read's own small matrix, as in `SixSpin.cluster_form`. Then `zeta exp (i x)` is a level of the record's
form exactly when the small matrix `V cot ((x_J - x) / 2) U - i (2 A / c - V U)` has no inverse. -/
theorem level_law_spin {n k : Type*} [Fintype n] [DecidableEq n] [Fintype k] [DecidableEq k] (A : Matrix k k ℂ)
    (V : Matrix k n ℂ) (U : Matrix n k ℂ) (hA : IsUnit A.det) (c : ℂ) (hc : c ≠ 0) (ζ : ℂ) (hζ : ζ ≠ 0) (a : n → ℂ)
    (x : ℂ) (hs : ∀ J, Complex.sin ((a J - x) / 2) ≠ 0) :
    ((1 - c • (U * A⁻¹ * V)) * Matrix.diagonal (fun J => ζ * Complex.exp (Complex.I * a J))
        - (ζ * Complex.exp (Complex.I * x)) • (1 : Matrix n n ℂ)).det = 0 ↔
      (V * Matrix.diagonal (fun J => Complex.cot ((a J - x) / 2)) * U - Complex.I • ((2 / c) • A - V * U)).det = 0 := by
  set w : ℂ := ζ * Complex.exp (Complex.I * x) with hw
  set z : n → ℂ := fun J => ζ * Complex.exp (Complex.I * a J) with hz
  have hne : ∀ J, z J - w ≠ 0 := fun J => sub_ne_zero.mpr (share_cot ζ (a J) x hζ (hs J)).1
  have ed : Matrix.diagonal z - w • (1 : Matrix n n ℂ) = Matrix.diagonal fun J => z J - w := by
    rw [Matrix.smul_one_eq_diagonal, Matrix.diagonal_sub]
  have hD : IsUnit (Matrix.diagonal z - w • (1 : Matrix n n ℂ)).det := by
    rw [ed, Matrix.det_diagonal, isUnit_iff_ne_zero]; exact prod_ne_zero_iff.mpr fun J _ => hne J
  have ei : (Matrix.diagonal z - w • (1 : Matrix n n ℂ))⁻¹ = Matrix.diagonal fun J => (z J - w)⁻¹ := by
    refine Matrix.inv_eq_right_inv ?_
    rw [ed, Matrix.diagonal_mul_diagonal, ← Matrix.diagonal_one]
    congr 1; funext J; exact mul_inv_cancel₀ (hne J)
  have es : Matrix.diagonal z * (Matrix.diagonal z - w • (1 : Matrix n n ℂ))⁻¹
      = (1 / 2 : ℂ) • ((1 : Matrix n n ℂ) - Complex.I • Matrix.diagonal fun J => Complex.cot ((a J - x) / 2)) := by
    rw [ei, Matrix.diagonal_mul_diagonal]
    ext I J
    by_cases h : I = J
    · subst h
      have := (share_cot ζ (a I) x hζ (hs I)).2
      simp only [Matrix.diagonal_apply_eq, Matrix.smul_apply, Matrix.sub_apply, Matrix.one_apply_eq, smul_eq_mul]
      rw [← div_eq_mul_inv]; exact this.trans (by ring)
    · simp [Matrix.diagonal_apply_ne _ h, Matrix.one_apply_ne h]
  rw [← CIRISHolon.SixSpin.cluster_root_iff A V U (Matrix.diagonal z) c w hA hD]
  have e : A - c • (V * Matrix.diagonal z * (Matrix.diagonal z - w • (1 : Matrix n n ℂ))⁻¹ * U)
      = (Complex.I * c / 2) • (V * Matrix.diagonal (fun J => Complex.cot ((a J - x) / 2)) * U
          - Complex.I • ((2 / c) • A - V * U)) := by
    rw [Matrix.mul_assoc V, es, Matrix.mul_smul, Matrix.smul_mul, Matrix.mul_sub, Matrix.mul_one, Matrix.mul_smul,
      Matrix.sub_mul, Matrix.smul_mul]
    generalize V * Matrix.diagonal (fun J => Complex.cot ((a J - x) / 2)) * U = C
    have hI := Complex.I_sq
    ext I J
    simp only [Matrix.sub_apply, Matrix.smul_apply, smul_eq_mul]
    field_simp
    linear_combination (2 * A I J - c * (V * U) I J : ℂ) * hI
  rw [e, Matrix.det_smul]
  have h0 : (Complex.I * c / 2) ^ Fintype.card k ≠ 0 :=
    pow_ne_zero _ (div_ne_zero (mul_ne_zero Complex.I_ne_zero hc) two_ne_zero)
  exact ⟨fun q => (mul_eq_zero.mp q).resolve_left h0, fun q => by rw [q, mul_zero]⟩

end Cot

section Wear

variable {n : Type*} [Fintype n] [DecidableEq n]

/-- The read's own determinant: it takes one vector, so it takes `c` once. -/
theorem det_read (h : n → ℝ) (hn : ∑ J, h J ^ 2 = 1) (c : ℂ) :
    (1 - c • Matrix.vecMulVec (fun J => (h J : ℂ)) (fun J => (h J : ℂ))).det = 1 - c := by
  have hnC : ∑ J, (h J : ℂ) ^ 2 = 1 := by exact_mod_cast hn
  have e : c • Matrix.vecMulVec (fun J => (h J : ℂ)) (fun J => (h J : ℂ))
      = Matrix.replicateCol Unit (fun J => c * (h J : ℂ)) * Matrix.replicateRow Unit (fun J => (h J : ℂ)) := by
    ext i j
    simp [Matrix.vecMulVec_apply, Matrix.mul_apply, mul_assoc]
  rw [e, Matrix.det_one_sub_mul_comm, Matrix.det_unique]
  simp only [Matrix.sub_apply, Matrix.one_apply_eq, Matrix.mul_apply, Matrix.replicateRow_apply,
    Matrix.replicateCol_apply]
  have e2 : ∑ J, (h J : ℂ) * (c * h J) = c * ∑ J, (h J : ℂ) ^ 2 := by
    rw [mul_sum]; exact sum_congr rfl fun J _ => by ring
  rw [e2, hnC, mul_one]

/-- **The wear is shared, not made.** Whatever the copies' phases, the six levels' product has the size `1 - c` of the
heavy copy's own: a turn moves wear from the heavy level to the light ones and adds none. -/
theorem wear_shared (h : n → ℝ) (hn : ∑ J, h J ^ 2 = 1) (c : ℂ) (z : n → ℂ) (hz : ∀ J, ‖z J‖ = 1) :
    ‖(form h c z).det‖ = ‖1 - c‖ := by
  unfold form
  rw [Matrix.det_mul, det_read h hn c, Matrix.det_diagonal, norm_mul, norm_prod]
  simp [hz]

/-- The same as rates: over the form's levels with their multiplicities, `-2 ln |w|` adds to the heavy copy's `-2 ln
|1 - c|`. -/
theorem rates_add (h : n → ℝ) (hn : ∑ J, h J ^ 2 = 1) (c : ℂ) (hc : c ≠ 1) (z : n → ℂ) (hz : ∀ J, ‖z J‖ = 1) :
    ((form h c z).charpoly.roots.map fun w => -2 * Real.log ‖w‖).sum = -2 * Real.log ‖1 - c‖ := by
  have hd := wear_shared h hn c z hz
  rw [Matrix.det_eq_prod_roots_charpoly] at hd
  have hpos : ‖1 - c‖ ≠ 0 := norm_ne_zero_iff.mpr (sub_ne_zero.mpr (Ne.symm hc))
  have hne : ∀ w ∈ (form h c z).charpoly.roots, w ≠ 0 := by
    intro w hw h0
    rw [h0] at hw
    exact hpos (by rw [← hd, Multiset.prod_eq_zero hw, norm_zero])
  rw [← hd]
  generalize (form h c z).charpoly.roots = R at hne
  clear hd
  induction R using Multiset.induction_on with
  | empty => simp
  | cons a t ih =>
    have ha : a ≠ 0 := hne a (Multiset.mem_cons_self a t)
    have ht : ∀ w ∈ t, w ≠ 0 := fun w hw => hne w (Multiset.mem_cons_of_mem hw)
    have hp : t.prod ≠ 0 := Multiset.prod_ne_zero fun h0 => ht 0 h0 rfl
    rw [Multiset.map_cons, Multiset.sum_cons, ih ht, Multiset.prod_cons, norm_mul,
      Real.log_mul (norm_ne_zero_iff.mpr ha) (norm_ne_zero_iff.mpr hp)]
    ring

/-- **Copies that share a phase leave a level with no wear at all**, at every strength of the read: the difference of
the two, weighed so that the read sees nothing of it, comes back whole. -/
theorem tie_unworn (h : n → ℝ) (c : ℂ) (z : n → ℂ) (a b : n) (hab : a ≠ b) (hz : z a = z b) (hh : h a ≠ 0) :
    IsLevel (form h c z) (z a) := by
  refine ⟨fun J => if J = a then (h b : ℂ) else if J = b then -(h a : ℂ) else 0, ?_, ?_⟩
  · intro h0
    have := congrFun h0 b
    simp [hab.symm] at this
    exact hh this
  · have e : ∑ K, (h K : ℂ) * (z K * (if K = a then (h b : ℂ) else if K = b then -(h a : ℂ) else 0)) = 0 := by
      rw [← Finset.add_sum_erase _ _ (mem_univ a), ← Finset.add_sum_erase _ _ (mem_erase.mpr ⟨hab.symm, mem_univ b⟩)]
      rw [Finset.sum_eq_zero]
      · simp [hab.symm, hz]; ring
      · intro K hK
        have h1 : K ≠ b := (mem_erase.mp hK).1
        have h2 : K ≠ a := (mem_erase.mp (mem_erase.mp hK).2).1
        simp [h1, h2]
    funext J
    rw [form_apply, e, Pi.smul_apply, smul_eq_mul, mul_zero, sub_zero]
    by_cases h1 : J = a
    · rw [h1]
    · by_cases h2 : J = b
      · rw [h2, hz]
      · simp [h1, h2]

end Wear

section Branch

/-- `sin u / u`, whole at zero. -/
noncomputable def snc : ℂ → ℂ := dslope Complex.sin 0

theorem snc_zero : snc 0 = 1 := by simp [snc, dslope_same]

theorem snc_mul (u : ℂ) : u * snc u = Complex.sin u := by
  rcases eq_or_ne u 0 with rfl | hu
  · simp
  · rw [snc, dslope_of_ne _ hu, slope_def_field]; simp; field_simp

theorem snc_even (u : ℂ) : snc (-u) = snc u := by
  rcases eq_or_ne u 0 with rfl | hu
  · simp
  · have h1 := snc_mul u
    have h2 := snc_mul (-u)
    rw [Complex.sin_neg, ← h1] at h2
    have : u * (snc (-u) - snc u) = 0 := by linear_combination -h2
    exact sub_eq_zero.mp ((mul_eq_zero.mp this).resolve_left hu)

theorem snc_differentiable : Differentiable ℂ snc := by
  have := (Complex.differentiableOn_dslope (s := Set.univ) (c := 0) (f := Complex.sin) Filter.univ_mem).mpr
    Complex.differentiable_sin.differentiableOn
  exact differentiableOn_univ.mp this

/-- `u cot u`, whole at zero. -/
noncomputable def ucot (u : ℂ) : ℂ := Complex.cos u / snc u

theorem ucot_zero : ucot 0 = 1 := by simp [ucot, snc_zero]

theorem ucot_eq (u : ℂ) (hu : u ≠ 0) : ucot u = u * Complex.cot u := by
  have h1 := snc_mul u
  rw [ucot, Complex.cot_eq_cos_div_sin, ← h1]
  rcases eq_or_ne (snc u) 0 with h0 | h0
  · simp [h0]
  · field_simp

theorem ucot_even (u : ℂ) : ucot (-u) = ucot u := by simp [ucot, snc_even, Complex.cos_neg]

theorem ucot_smooth {u : ℂ} (hu : snc u ≠ 0) : ContDiffAt ℂ 1 ucot u :=
  (Complex.contDiff_cos.contDiffAt).div (snc_differentiable.contDiff.contDiffAt) hu

/-- An even function has no first order at zero, so the read's own phase is felt at the second order only. -/
theorem ucot_flat : HasDerivAt ucot 0 0 := by
  have hd : DifferentiableAt ℂ ucot 0 :=
    (ucot_smooth (by rw [snc_zero]; exact one_ne_zero)).differentiableAt one_ne_zero
  have h1 : HasDerivAt ucot (deriv ucot 0) 0 := hd.hasDerivAt
  have h2 : HasDerivAt (fun u => ucot (-u)) (deriv ucot 0 * (-1)) 0 := by
    have hn : HasDerivAt (fun u : ℂ => -u) (-1) 0 := (hasDerivAt_id (0 : ℂ)).neg
    exact HasDerivAt.comp (0 : ℂ) (by rw [neg_zero]; exact h1) hn
  have h3 : (fun u => ucot (-u)) = ucot := funext ucot_even
  rw [h3] at h2
  have h4 := h1.unique h2
  have h5 : deriv ucot 0 = 0 := by linear_combination h4 / 2
  rw [h5] at h1; exact h1

end Branch

section Levels

variable {n : Type*} [Fintype n] [DecidableEq n]

/-- Each copy's share of the law, times half the turn, in the copies' own units: whole at no turn. `p.1` is the turn,
`p.2` the level's place among the copies' phases, `w` any weights. -/
noncomputable def swing (θ : n → ℝ) (w : n → ℂ) (p : ℂ × ℂ) : ℂ :=
  ∑ J, w J * (ucot (p.1 * (θ J - p.2) / 2) / (θ J - p.2))

/-- A weight that moves smoothly with the turn, read at a pair. -/
theorem turned (f : ℂ → ℂ) (hf : ContDiffAt ℂ 1 f 0) (μ : ℂ) : ContDiffAt ℂ 1 (fun p : ℂ × ℂ => f p.1) (0, μ) :=
  ContDiffAt.comp (g := f) (f := Prod.fst) (0, μ) hf contDiffAt_fst

/-- The sum is smooth, its weights moving smoothly with the turn. -/
theorem swing_smooth (θ : n → ℝ) (w : n → ℂ → ℂ) (μ : ℂ) (hμ : ∀ J, (θ J : ℂ) - μ ≠ 0)
    (hw : ∀ J, ContDiffAt ℂ 1 (w J) 0) :
    ContDiffAt ℂ 1 (fun p : ℂ × ℂ => swing θ (fun J => w J p.1) p) (0, μ) := by
  unfold swing
  refine ContDiffAt.sum fun J _ => (turned (w J) (hw J) μ).mul
    (ContDiffAt.div ?_ (contDiffAt_const.sub contDiffAt_snd) (hμ J))
  have hin : ContDiffAt ℂ 1 (fun p : ℂ × ℂ => p.1 * (θ J - p.2) / 2) (0, μ) :=
    (contDiffAt_fst.mul (contDiffAt_const.sub contDiffAt_snd)).div_const 2
  refine ContDiffAt.comp (0, μ) (ucot_smooth ?_) hin
  simp [snc_zero]

theorem swing_zero (θ : n → ℝ) (w : n → ℂ) (v : ℂ) : swing θ w (0, v) = ∑ J, w J / (θ J - v) := by
  simp [swing, ucot_zero, div_eq_mul_inv]

/-- The first move with the turn is nothing. -/
theorem swing_turn (θ : n → ℝ) (w : n → ℂ) (μ : ℂ) : HasDerivAt (fun e : ℂ => swing θ w (e, μ)) 0 0 := by
  unfold swing
  have hs : HasDerivAt (fun e : ℂ => ∑ J, w J * (ucot (e * (θ J - μ) / 2) / (θ J - μ)))
      (∑ J, w J * (0 * ((θ J - μ) / 2) / (θ J - μ))) 0 := by
    refine HasDerivAt.fun_sum fun J _ => HasDerivAt.const_mul _ (HasDerivAt.div_const ?_ _)
    have hin : HasDerivAt (fun e : ℂ => e * (θ J - μ) / 2) ((θ J - μ) / 2) 0 := by
      have := ((hasDerivAt_id (0 : ℂ)).mul_const ((θ J : ℂ) - μ)).div_const 2
      simpa using this
    have h0 : HasDerivAt ucot 0 ((0 : ℂ) * (θ J - μ) / 2) := by rw [zero_mul, zero_div]; exact ucot_flat
    exact HasDerivAt.comp (0 : ℂ) h0 hin
  exact hs.congr_deriv (by simp)

/-- At no turn the law is the secular sum, and it climbs at the vector's own size. -/
theorem swing_place (θ : n → ℝ) (w : n → ℂ) (μ : ℂ) (hμ : ∀ J, (θ J : ℂ) - μ ≠ 0) :
    HasDerivAt (fun v : ℂ => swing θ w (0, v)) (∑ J, w J / (θ J - μ) ^ 2) μ := by
  have e : (fun v : ℂ => swing θ w (0, v)) = fun v => ∑ J, w J * (1 / (θ J - v)) := by
    funext v; rw [swing_zero]; simp [div_eq_mul_inv]
  rw [e]
  refine HasDerivAt.fun_sum fun J _ => ?_
  have h1 : HasDerivAt (fun v : ℂ => (θ J : ℂ) - v) (-1) μ := by
    simpa using (hasDerivAt_id μ).const_sub (θ J : ℂ)
  have h2 := (h1.fun_inv (hμ J)).const_mul (w J)
  refine (h2.congr_of_eventuallyEq (Eventually.of_forall fun v => by simp [one_div])).congr_deriv ?_
  have := hμ J
  field_simp

/-- Off no turn it is half the turn times the law's own sum. -/
theorem swing_cot (θ : n → ℝ) (w : n → ℂ) (e v : ℂ) (he : e ≠ 0) (h1 : ∀ J, (θ J : ℂ) - v ≠ 0) :
    swing θ w (e, v) = e / 2 * ∑ J, w J * Complex.cot ((e * (θ J : ℂ) - e * v) / 2) := by
  unfold swing
  rw [mul_sum]
  refine sum_congr rfl fun J _ => ?_
  have hu : (e * (θ J : ℂ) - e * v) / 2 = e * ((θ J : ℂ) - v) / 2 := by ring
  rw [hu, ucot_eq _ (div_ne_zero (mul_ne_zero he (h1 J)) two_ne_zero)]
  have := h1 J
  field_simp

theorem knorm_pos (θ h : n → ℝ) (hn : ∑ J, h J ^ 2 = 1) (μ : ℝ) (hμ : ∀ J, θ J ≠ μ) : 0 < knorm θ h μ := by
  unfold knorm
  have h0 : ∃ J, h J ≠ 0 := by
    by_contra q
    push Not at q
    simp [q] at hn
  obtain ⟨J, hJ⟩ := h0
  refine Finset.sum_pos' (fun K _ => by positivity) ⟨J, mem_univ J, ?_⟩
  have := sub_ne_zero.mpr (hμ J)
  positivity

/-- **A line of roots.** Where a smooth `F` of two numbers vanishes and its slope in the second is not zero, one line
of roots passes, and it leaves along minus the ratio of the slopes. -/
theorem root_line (F : ℂ × ℂ → ℂ) (y₀ : ℂ) (hF : ContDiffAt ℂ 1 F (0, y₀)) (h0 : F (0, y₀) = 0) (M N : ℂ)
    (hM : HasDerivAt (fun e : ℂ => F (e, y₀)) M 0) (hN : HasDerivAt (fun y : ℂ => F (0, y)) N y₀) (hN0 : N ≠ 0) :
    ∃ ν : ℂ → ℂ, ν 0 = y₀ ∧ HasDerivAt ν (-M / N) 0 ∧ ∀ᶠ e in 𝓝 (0 : ℂ), F (e, ν e) = 0 := by
  have hst : HasStrictFDerivAt F (fderiv ℂ F (0, y₀)) (0, y₀) := hF.hasStrictFDerivAt_fderiv one_ne_zero
  set f' := fderiv ℂ F (0, y₀) with hf'
  have d1 : f' (1, 0) = M := by
    have a : HasDerivAt (fun e : ℂ => (e, y₀)) ((1 : ℂ), (0 : ℂ)) 0 :=
      (hasDerivAt_id (0 : ℂ)).prodMk (hasDerivAt_const _ _)
    have b : HasDerivAt (fun e : ℂ => F (e, y₀)) (f' (1, 0)) 0 :=
      HasFDerivAt.comp_hasDerivAt (l := F) (f := fun e : ℂ => (e, y₀)) (0 : ℂ) hst.hasFDerivAt a
    exact b.unique hM
  have d2 : f' (0, 1) = N := by
    have a : HasDerivAt (fun v : ℂ => ((0 : ℂ), v)) ((0 : ℂ), (1 : ℂ)) y₀ :=
      (hasDerivAt_const _ _).prodMk (hasDerivAt_id _)
    have b : HasDerivAt (fun v : ℂ => F (0, v)) (f' (0, 1)) y₀ :=
      HasFDerivAt.comp_hasDerivAt (l := F) (f := fun v : ℂ => ((0 : ℂ), v)) y₀ hst.hasFDerivAt a
    exact b.unique hN
  have inv : (f' ∘L ContinuousLinearMap.inr ℂ ℂ ℂ).IsInvertible := by
    refine ⟨ContinuousLinearEquiv.unitsEquivAut ℂ (Units.mk0 N hN0), ?_⟩
    ext; simp [d2]
  set ν := hst.implicitFunctionOfProdDomain inv with hν
  have hν0 : ν 0 = y₀ := (hst.eventually_apply_eq_iff_implicitFunctionOfProdDomain inv).self_of_nhds.mp rfl
  have hνd : DifferentiableAt ℂ ν 0 :=
    (hst.hasStrictFDerivAt_implicitFunctionOfProdDomain inv).hasFDerivAt.differentiableAt
  have hev : ∀ᶠ e in 𝓝 (0 : ℂ), F (e, ν e) = 0 := by
    have := hst.eventually_apply_implicitFunctionOfProdDomain inv
    filter_upwards [this] with e he
    rw [← hν] at he; rw [he, h0]
  have hder : deriv ν 0 = -M / N := by
    have a : HasDerivAt (fun e : ℂ => (e, ν e)) ((1 : ℂ), deriv ν 0) 0 :=
      (hasDerivAt_id (0 : ℂ)).prodMk hνd.hasDerivAt
    have hst' : HasFDerivAt F f' (0, ν 0) := by rw [hν0]; exact hst.hasFDerivAt
    have b : HasDerivAt (fun e => F (e, ν e)) (f' (1, deriv ν 0)) 0 :=
      HasFDerivAt.comp_hasDerivAt (l := F) (f := fun e : ℂ => (e, ν e)) (0 : ℂ) hst' a
    have b0 : HasDerivAt (fun e => F (e, ν e)) 0 0 :=
      (hasDerivAt_const (0 : ℂ) (0 : ℂ)).congr_of_eventuallyEq hev
    have q := b.unique b0
    have s : ((1 : ℂ), deriv ν 0) = (1, 0) + deriv ν 0 • ((0 : ℂ), (1 : ℂ)) := by ext <;> simp
    rw [s, map_add, map_smul, smul_eq_mul, d1, d2] at q
    rw [eq_div_iff hN0]
    linear_combination q
  exact ⟨ν, hν0, hder ▸ hνd.hasDerivAt, hev⟩

/-- What is not zero at the line's start stays so along it, near no turn. -/
theorem stays (f : ℂ × ℂ → ℂ) (ν : ℂ → ℂ) (y₀ : ℂ) (h0 : ν 0 = y₀) (hν : ContinuousAt ν 0)
    (hf : ContinuousAt f (0, y₀)) (hn : f (0, y₀) ≠ 0) : ∀ᶠ e in 𝓝 (0 : ℂ), f (e, ν e) ≠ 0 := by
  have hc1 : ContinuousAt (fun e : ℂ => (e, ν e)) 0 := continuousAt_id.prodMk hν
  have hc2 : ContinuousAt f ((fun e : ℂ => (e, ν e)) 0) := by
    show ContinuousAt f (0, ν 0); rw [h0]; exact hf
  have : ContinuousAt (fun e : ℂ => f (e, ν e)) 0 := ContinuousAt.comp (f := fun e : ℂ => (e, ν e)) hc2 hc1
  exact this.eventually_ne (by rw [h0]; exact hn)

/-- **One line for each root, whatever the read.** Let the read's side of the law be any smooth `R` of the turn and
the place. Where the copies' secular sum vanishes off their phases, one line of places starts at the root and leaves
it along `R / |k|^2`; on it the law holds, no phase is met and no half-angle is a whole turn. -/
theorem line (θ h : n → ℝ) (hn : ∑ J, h J ^ 2 = 1) (μ : ℝ) (hμ : ∀ J, θ J ≠ μ) (hsec : ∑ J, h J ^ 2 / (θ J - μ) = 0)
    (R : ℂ × ℂ → ℂ) (hR : ContDiffAt ℂ 1 R (0, (μ : ℂ))) :
    ∃ ν : ℂ → ℂ, ν 0 = μ ∧ HasDerivAt ν (R (0, (μ : ℂ)) / (knorm θ h μ : ℝ)) 0 ∧
      (∀ᶠ e in 𝓝 (0 : ℂ), swing θ (fun J => (h J : ℂ) ^ 2) (e, ν e) = e * R (e, ν e)) ∧
      (∀ᶠ e in 𝓝 (0 : ℂ), ∀ J, (θ J : ℂ) - ν e ≠ 0) ∧
      ∀ᶠ e in 𝓝 (0 : ℂ), ∀ J, snc (e * ((θ J : ℂ) - ν e) / 2) ≠ 0 := by
  set w : n → ℂ := fun J => (h J : ℂ) ^ 2 with hw
  have hN0 : ((knorm θ h μ : ℝ) : ℂ) ≠ 0 := by exact_mod_cast (knorm_pos θ h hn μ hμ).ne'
  have hμC : ∀ J, (θ J : ℂ) - (μ : ℂ) ≠ 0 := fun J => sub_ne_zero.mpr (by exact_mod_cast hμ J)
  have hFs : ContDiffAt ℂ 1 (fun p : ℂ × ℂ => swing θ w p - p.1 * R p) (0, (μ : ℂ)) :=
    (swing_smooth θ (fun J _ => w J) μ hμC fun J => contDiffAt_const).sub (contDiffAt_fst.mul hR)
  have h0 : swing θ w (0, (μ : ℂ)) - (0 : ℂ) * R (0, (μ : ℂ)) = 0 := by
    have : (∑ J, (h J : ℂ) ^ 2 / ((θ J : ℂ) - μ)) = 0 := by exact_mod_cast hsec
    simp only [swing_zero, hw]; simpa using this
  have hM : HasDerivAt (fun e : ℂ => swing θ w (e, (μ : ℂ)) - e * R (e, (μ : ℂ))) (-R (0, (μ : ℂ))) 0 := by
    have a : HasDerivAt (fun e : ℂ => (e, (μ : ℂ))) ((1 : ℂ), (0 : ℂ)) 0 :=
      (hasDerivAt_id (0 : ℂ)).prodMk (hasDerivAt_const _ _)
    have r : HasDerivAt (fun e : ℂ => R (e, (μ : ℂ))) (fderiv ℂ R (0, (μ : ℂ)) (1, 0)) 0 :=
      HasFDerivAt.comp_hasDerivAt (l := R) (f := fun e : ℂ => (e, (μ : ℂ))) (0 : ℂ)
        (hR.differentiableAt one_ne_zero).hasFDerivAt a
    exact ((swing_turn θ w μ).fun_sub ((hasDerivAt_id' (0 : ℂ)).fun_mul r)).congr_deriv (by ring)
  have hN : HasDerivAt (fun v : ℂ => swing θ w (0, v) - (0 : ℂ) * R (0, v)) ((knorm θ h μ : ℝ) : ℂ) μ := by
    have g : HasDerivAt (fun v : ℂ => swing θ w (0, v) - (0 : ℂ) * R (0, v)) (∑ J, w J / (θ J - μ) ^ 2) μ :=
      (swing_place θ w μ hμC).congr_of_eventuallyEq (Eventually.of_forall fun v => by simp)
    refine g.congr_deriv ?_
    unfold knorm; push_cast; rfl
  obtain ⟨ν, hν0, hνd, hev⟩ := root_line (fun p => swing θ w p - p.1 * R p) μ hFs h0 _ _ hM hN hN0
  refine ⟨ν, hν0, hνd.congr_deriv (by rw [neg_neg]), ?_, ?_, ?_⟩
  · filter_upwards [hev] with e he using sub_eq_zero.mp he
  · refine eventually_all.mpr fun J => ?_
    exact stays (fun p => (θ J : ℂ) - p.2) ν μ hν0 hνd.continuousAt
      (continuousAt_const.sub continuousAt_snd) (hμC J)
  · refine eventually_all.mpr fun J => ?_
    refine stays (fun p => snc (p.1 * ((θ J : ℂ) - p.2) / 2)) ν μ hν0 hνd.continuousAt ?_ (by simp [snc_zero])
    exact ContinuousAt.comp (f := fun p : ℂ × ℂ => p.1 * ((θ J : ℂ) - p.2) / 2)
      snc_differentiable.continuous.continuousAt
      ((continuousAt_fst.mul (continuousAt_const.sub continuousAt_snd)).div_const 2)

/-- Off no turn, a place that meets no phase has every half-angle's sine not zero. -/
theorem half_sine (θ : n → ℝ) (e v : ℂ) (he : e ≠ 0) (h1 : ∀ J, (θ J : ℂ) - v ≠ 0)
    (h2 : ∀ J, snc (e * ((θ J : ℂ) - v) / 2) ≠ 0) (J : n) : Complex.sin ((e * (θ J : ℂ) - e * v) / 2) ≠ 0 := by
  have hu : (e * (θ J : ℂ) - e * v) / 2 = e * ((θ J : ℂ) - v) / 2 := by ring
  rw [hu, ← snc_mul]
  exact mul_ne_zero (div_ne_zero (mul_ne_zero he (h1 J)) two_ne_zero) (h2 J)

/-- **One branch of levels for each root.** Where the copies' secular sum vanishes off their phases, the turned form
has a level `zeta exp (i eps nu(eps))` that starts at the root and leaves it along `i (2 - c) / (2 c |k|^2)`. -/
theorem branch (θ h : n → ℝ) (hn : ∑ J, h J ^ 2 = 1) (c : ℂ) (hc : c ≠ 0) (ζ : ℂ) (hζ : ζ ≠ 0) (μ : ℝ)
    (hμ : ∀ J, θ J ≠ μ) (hsec : ∑ J, h J ^ 2 / (θ J - μ) = 0) :
    ∃ ν : ℂ → ℂ, ν 0 = μ ∧ HasDerivAt ν (Complex.I * ((2 - c) / c) / 2 / (knorm θ h μ : ℝ)) 0 ∧
      ∀ᶠ ε in 𝓝[≠] (0 : ℂ), IsLevel (form h c fun J => ζ * Complex.exp (Complex.I * (ε * θ J)))
        (ζ * Complex.exp (Complex.I * (ε * ν ε))) := by
  obtain ⟨ν, hν0, hνd, hev, c1, c2⟩ := line θ h hn μ hμ hsec (fun _ => Complex.I * ((2 - c) / c) / 2) contDiffAt_const
  refine ⟨ν, hν0, hνd, ?_⟩
  rw [eventually_nhdsWithin_iff]
  filter_upwards [hev, c1, c2] with e he h1 h2 he0
  have he0' : e ≠ 0 := he0
  rw [level_law h hn c hc ζ hζ (fun J => e * (θ J : ℂ)) (e * ν e) (half_sine θ e (ν e) he0' h1 h2)]
  rw [swing_cot θ _ e (ν e) he0' h1] at he
  have h3 : e / 2 * (∑ J, (h J : ℂ) ^ 2 * Complex.cot ((e * (θ J : ℂ) - e * ν e) / 2)
      - Complex.I * ((2 - c) / c)) = 0 := by linear_combination he
  exact sub_eq_zero.mp ((mul_eq_zero.mp h3).resolve_left (div_ne_zero he0' two_ne_zero))

end Levels

section Rate

/-- The read's share as a rate: with `Gamma = -2 ln (1 - c)` the heavy copy's own, `(2 - c) / c` is `1 / tanh (Gamma /
4)`. -/
theorem heavy_rate (c : ℝ) (h0 : 0 < c) (h1 : c < 1) :
    (2 - c) / c = (Real.tanh (-2 * Real.log (1 - c) / 4))⁻¹ := by
  have hp : 0 < 1 - c := by linarith
  set y := -2 * Real.log (1 - c) / 4 with hy
  have e1 : Real.exp y * Real.exp y = (1 - c)⁻¹ := by
    rw [← Real.exp_add, hy, show -2 * Real.log (1 - c) / 4 + -2 * Real.log (1 - c) / 4 = -Real.log (1 - c) by ring,
      Real.exp_neg, Real.exp_log hp]
  have e3 : Real.exp y * Real.exp y * (1 - c) = 1 := by rw [e1]; exact inv_mul_cancel₀ hp.ne'
  have hE := Real.exp_pos y
  rw [Real.tanh_eq_sinh_div_cosh, Real.sinh_eq, Real.cosh_eq, inv_div, Real.exp_neg]
  have hne : Real.exp y * Real.exp y - 1 ≠ 0 := by
    rw [e1]; intro q
    have : (1 - c)⁻¹ = 1 := by linarith
    rw [inv_eq_one] at this; linarith
  have hd : Real.exp y - (Real.exp y)⁻¹ = (Real.exp y * Real.exp y - 1) / Real.exp y := by field_simp
  have hs : Real.exp y + (Real.exp y)⁻¹ = (Real.exp y * Real.exp y + 1) / Real.exp y := by field_simp
  have hq : (2 - c) / c = (Real.exp y * Real.exp y + 1) / (Real.exp y * Real.exp y - 1) := by
    rw [div_eq_div_iff h0.ne' hne]; linear_combination 2 * e3
  rw [hq, hd, hs]
  have hE' := hE.ne'
  field_simp

/-- `sinh x <= x cosh x` and `3 x cosh x <= (3 + x^2) sinh x` from zero on. -/
theorem sinh_bounds (x : ℝ) (hx : 0 ≤ x) :
    Real.sinh x ≤ x * Real.cosh x ∧ 3 * x * Real.cosh x ≤ (3 + x ^ 2) * Real.sinh x := by
  have g1 : ∀ y : ℝ, HasDerivAt (fun y => y * Real.cosh y - Real.sinh y) (y * Real.sinh y) y := by
    intro y
    refine (((hasDerivAt_id' y).fun_mul (Real.hasDerivAt_cosh y)).fun_sub (Real.hasDerivAt_sinh y)).congr_deriv ?_
    ring
  have m1 : MonotoneOn (fun y => y * Real.cosh y - Real.sinh y) (Set.Ici 0) := by
    refine monotoneOn_of_deriv_nonneg (convex_Ici 0) (fun y _ => (g1 y).continuousAt.continuousWithinAt)
      (fun y _ => (g1 y).differentiableAt.differentiableWithinAt) fun y hy => ?_
    rw [interior_Ici] at hy
    rw [(g1 y).deriv]
    exact mul_nonneg (le_of_lt hy) (Real.sinh_nonneg_iff.mpr (le_of_lt hy))
  have b1 : ∀ y : ℝ, 0 ≤ y → Real.sinh y ≤ y * Real.cosh y := by
    intro y hy
    have := m1 (Set.mem_Ici.mpr le_rfl) (Set.mem_Ici.mpr hy) hy
    simp at this; linarith
  have g2 : ∀ y : ℝ, HasDerivAt (fun y => (3 + y ^ 2) * Real.sinh y - 3 * y * Real.cosh y)
      (y * (y * Real.cosh y - Real.sinh y)) y := by
    intro y
    have a1 : HasDerivAt (fun y : ℝ => 3 + y ^ 2) (2 * y) y := by simpa using (hasDerivAt_pow 2 y).const_add 3
    have a2 : HasDerivAt (fun y : ℝ => 3 * y) 3 y := by simpa using (hasDerivAt_id y).const_mul 3
    refine ((a1.fun_mul (Real.hasDerivAt_sinh y)).fun_sub (a2.fun_mul (Real.hasDerivAt_cosh y))).congr_deriv ?_
    ring
  have m2 : MonotoneOn (fun y => (3 + y ^ 2) * Real.sinh y - 3 * y * Real.cosh y) (Set.Ici 0) := by
    refine monotoneOn_of_deriv_nonneg (convex_Ici 0) (fun y _ => (g2 y).continuousAt.continuousWithinAt)
      (fun y _ => (g2 y).differentiableAt.differentiableWithinAt) fun y hy => ?_
    rw [interior_Ici] at hy
    rw [(g2 y).deriv]
    exact mul_nonneg (le_of_lt hy) (by linarith [b1 y (le_of_lt hy)])
  refine ⟨b1 x hx, ?_⟩
  have := m2 (Set.mem_Ici.mpr le_rfl) (Set.mem_Ici.mpr hx) hx
  simp at this; linarith

/-- **At a weak read the law is the record's.** `1 / tanh (Gamma / 4)` stands between `4 / Gamma` and `4 / Gamma +
Gamma / 12`. -/
theorem weak_read (Γ : ℝ) (hΓ : 0 < Γ) :
    4 / Γ ≤ (Real.tanh (Γ / 4))⁻¹ ∧ (Real.tanh (Γ / 4))⁻¹ ≤ 4 / Γ + Γ / 12 := by
  have hx : 0 < Γ / 4 := by positivity
  obtain ⟨b1, b2⟩ := sinh_bounds (Γ / 4) hx.le
  have hs : 0 < Real.sinh (Γ / 4) := Real.sinh_pos_iff.mpr hx
  rw [Real.tanh_eq_sinh_div_cosh, inv_div]
  constructor
  · rw [div_le_div_iff₀ hΓ hs]; nlinarith
  · rw [div_le_iff₀ hs]
    have : (4 / Γ + Γ / 12) * Real.sinh (Γ / 4) = (3 + (Γ / 4) ^ 2) * Real.sinh (Γ / 4) * (4 / (3 * Γ)) := by
      field_simp; ring
    rw [this]
    have h3 : Real.cosh (Γ / 4) = 3 * (Γ / 4) * Real.cosh (Γ / 4) * (4 / (3 * Γ)) := by field_simp
    calc Real.cosh (Γ / 4) = 3 * (Γ / 4) * Real.cosh (Γ / 4) * (4 / (3 * Γ)) := h3
      _ ≤ _ := mul_le_mul_of_nonneg_right b2 (by positivity)

variable {n : Type*} [Fintype n] [DecidableEq n]

/-- A line of places that leaves a whole-phase root along `d` has the rate `2 Im d` over the square of the turn. -/
theorem line_rate (ν : ℂ → ℂ) (μ : ℝ) (d : ℂ) (h0 : ν 0 = μ) (hd : HasDerivAt ν d 0) :
    Tendsto (fun ε : ℝ => -2 * Real.log ‖Complex.exp (Complex.I * ((ε : ℂ) * ν ε))‖ / ε ^ 2) (𝓝[≠] 0)
      (𝓝 (2 * d.im)) := by
  have hre : HasDerivAt (fun ε : ℝ => (ν (ε : ℂ)).im) d.im 0 := by
    have a : HasDerivAt (fun ε : ℝ => ν (ε : ℂ)) d 0 := HasDerivAt.comp_ofReal (by simpa using hd)
    exact (Complex.imCLM.hasFDerivAt.comp_hasDerivAt (0 : ℝ) a).congr_deriv (by simp)
  refine ((hasDerivAt_iff_tendsto_slope.mp hre).const_mul 2).congr' ?_
  filter_upwards [self_mem_nhdsWithin] with ε hε
  have hε' : ε ≠ 0 := hε
  have e1 : (Complex.I * ((ε : ℂ) * ν ε)).re = -(ε * (ν ε).im) := by
    simp [Complex.mul_re, Complex.mul_im]
  rw [Complex.norm_exp, Real.log_exp, e1, slope_def_field]
  simp only [Complex.ofReal_zero, h0, Complex.ofReal_im, sub_zero]
  field_simp

/-- Real turns reach no turn through turns that are not zero. -/
theorem real_turn {P : ℂ → Prop} (h : ∀ᶠ ε in 𝓝[≠] (0 : ℂ), P ε) : ∀ᶠ ε : ℝ in 𝓝[≠] 0, P ε := by
  have ht : Tendsto (fun ε : ℝ => (ε : ℂ)) (𝓝[≠] (0 : ℝ)) (𝓝[≠] (0 : ℂ)) := by
    refine tendsto_nhdsWithin_iff.mpr ⟨?_, ?_⟩
    · exact (Complex.continuous_ofReal.tendsto' 0 0 Complex.ofReal_zero).mono_left nhdsWithin_le_nhds
    · filter_upwards [self_mem_nhdsWithin] with ε hε
      simpa using hε
  exact ht.eventually h

/-- **Each light level's rate.** Along its branch the level's rate over the square of the turn goes to `1 / (tanh
(Gamma / 4) |k|^2)`, with `Gamma` the heavy copy's rate and `|k|^2` the vector's size from the copies' phases. -/
theorem light_rate (θ h : n → ℝ) (hn : ∑ J, h J ^ 2 = 1) (c : ℝ) (h0 : 0 < c) (h1 : c < 1) (ζ : ℂ) (hζ : ζ ≠ 0) (μ : ℝ)
    (hμ : ∀ J, θ J ≠ μ) (hsec : ∑ J, h J ^ 2 / (θ J - μ) = 0) :
    ∃ ν : ℂ → ℂ, ν 0 = μ ∧
      (∀ᶠ ε : ℝ in 𝓝[≠] 0, IsLevel (form h c fun J => ζ * Complex.exp (Complex.I * ((ε : ℂ) * θ J)))
        (ζ * Complex.exp (Complex.I * ((ε : ℂ) * ν ε)))) ∧
      Tendsto (fun ε : ℝ => -2 * Real.log ‖Complex.exp (Complex.I * ((ε : ℂ) * ν ε))‖ / ε ^ 2) (𝓝[≠] 0)
        (𝓝 ((Real.tanh (-2 * Real.log (1 - c) / 4))⁻¹ / knorm θ h μ)) := by
  obtain ⟨ν, hν0, hνd, hev⟩ := branch θ h hn (c : ℂ) (by exact_mod_cast h0.ne') ζ hζ μ hμ hsec
  refine ⟨ν, hν0, real_turn hev, ?_⟩
  have q := line_rate ν μ _ hν0 hνd
  have e : Complex.I * ((2 - (c : ℂ)) / c) / 2 / ((knorm θ h μ : ℝ) : ℂ)
      = (((2 - c) / c / 2 / knorm θ h μ : ℝ) : ℂ) * Complex.I := by push_cast; ring
  rw [e] at q
  have e2 : 2 * ((((2 - c) / c / 2 / knorm θ h μ : ℝ) : ℂ) * Complex.I).im
      = (Real.tanh (-2 * Real.log (1 - c) / 4))⁻¹ / knorm θ h μ := by
    rw [← heavy_rate c h0 h1]
    generalize (2 - c) / c = t
    simp; ring
  rwa [e2] at q

/-- The record's closed level, `4 / (Gamma |k|^2)`, is the exact one's weak read: never above it, and low by at most
`Gamma^2 / 48` of itself. -/
theorem record_level (θ h : n → ℝ) (μ Γ : ℝ) (hΓ : 0 < Γ) (hN : 0 < knorm θ h μ) :
    level θ h μ Γ ≤ (Real.tanh (Γ / 4))⁻¹ / knorm θ h μ ∧
      (Real.tanh (Γ / 4))⁻¹ / knorm θ h μ ≤ level θ h μ Γ * (1 + Γ ^ 2 / 48) := by
  obtain ⟨b1, b2⟩ := weak_read Γ hΓ
  have e : level θ h μ Γ = 4 / Γ / knorm θ h μ := by unfold level; rw [div_div]
  have e2 : level θ h μ Γ * (1 + Γ ^ 2 / 48) = (4 / Γ + Γ / 12) / knorm θ h μ := by
    rw [e]; field_simp; ring
  exact ⟨by rw [e]; exact div_le_div_of_nonneg_right b1 hN.le, by rw [e2]; exact div_le_div_of_nonneg_right b2 hN.le⟩

end Rate

section Spin

variable {n : Type*} [Fintype n] [DecidableEq n]

/-- The copies' spin vectors at a small turn: one common part `h_J`, and a second part of the turn's own size. -/
def spins (h : n → ℝ) (s : n → ℂ) (ε : ℂ) : Matrix (Fin 2) n ℂ := Matrix.of ![fun J => (h J : ℂ), fun J => ε * s J]

/-- Their partners on the other side of the read. -/
def partners (h : n → ℝ) (t : n → ℂ) (ε : ℂ) : Matrix n (Fin 2) ℂ := Matrix.of fun J => ![(h J : ℂ), ε * t J]

/-- The record's form of the copies, with spin. -/
noncomputable def spinForm (h : n → ℝ) (s t : n → ℂ) (A : Matrix (Fin 2) (Fin 2) ℂ) (c ζ : ℂ) (θ : n → ℝ) (ε : ℂ) :
    Matrix n n ℂ :=
  (1 - c • (partners h t ε * A⁻¹ * spins h s ε)) * Matrix.diagonal fun J => ζ * Complex.exp (Complex.I * (ε * θ J))

/-- How much of a light vector `h_J / (theta_J - mu)` stands in the second spin state. -/
noncomputable def second (θ h : n → ℝ) (s : n → ℂ) (μ : ℝ) : ℂ := ∑ J, h J * s J / (θ J - μ)

/-- The small matrix of the law at a small turn, as four sums over the copies. -/
theorem spin_det (h : n → ℝ) (s t C : n → ℂ) (A : Matrix (Fin 2) (Fin 2) ℂ) (c e : ℂ) (he : e ≠ 0)
    (hn : ∑ J, (h J : ℂ) ^ 2 = 1) (P T S W : ℂ) (hP : ∑ J, (h J : ℂ) ^ 2 * C J = 2 / e * P)
    (hT : ∑ J, h J * t J * C J = 2 / e * T) (hS : ∑ J, h J * s J * C J = 2 / e * S)
    (hW : ∑ J, s J * t J * C J = 2 / e * W) :
    (spins h s e * Matrix.diagonal C * partners h t e
        - Complex.I • ((2 / c) • A - spins h s e * partners h t e)).det
      = (2 / e * P - Complex.I * (2 / c * A 0 0 - 1))
          * (2 * e * W - Complex.I * (2 / c * A 1 1 - e ^ 2 * ∑ J, s J * t J))
        - (2 * T - Complex.I * (2 / c * A 0 1 - e * ∑ J, h J * t J))
          * (2 * S - Complex.I * (2 / c * A 1 0 - e * ∑ J, h J * s J)) := by
  have ent : ∀ a b : Fin 2, (spins h s e * Matrix.diagonal C * partners h t e) a b
      = ∑ J, spins h s e a J * C J * partners h t e J b := by
    intro a b
    rw [Matrix.mul_apply]
    exact sum_congr rfl fun J _ => by rw [Matrix.mul_diagonal]
  have m00 : (spins h s e * Matrix.diagonal C * partners h t e) 0 0 = 2 / e * P := by
    rw [← hP, ent]
    exact sum_congr rfl fun J _ => by simp [spins, partners]; ring
  have m01 : (spins h s e * Matrix.diagonal C * partners h t e) 0 1 = 2 * T := by
    rw [show 2 * T = e * (2 / e * T) by field_simp, ← hT, mul_sum, ent]
    exact sum_congr rfl fun J _ => by simp [spins, partners]; ring
  have m10 : (spins h s e * Matrix.diagonal C * partners h t e) 1 0 = 2 * S := by
    rw [show 2 * S = e * (2 / e * S) by field_simp, ← hS, mul_sum, ent]
    exact sum_congr rfl fun J _ => by simp [spins, partners]; ring
  have m11 : (spins h s e * Matrix.diagonal C * partners h t e) 1 1 = 2 * e * W := by
    rw [show 2 * e * W = e ^ 2 * (2 / e * W) by field_simp, ← hW, mul_sum, ent]
    exact sum_congr rfl fun J _ => by simp [spins, partners]; ring
  have q00 : (spins h s e * partners h t e) 0 0 = 1 := by
    rw [← hn, Matrix.mul_apply]
    exact sum_congr rfl fun J _ => by simp [spins, partners]; ring
  have q01 : (spins h s e * partners h t e) 0 1 = e * ∑ J, h J * t J := by
    rw [mul_sum, Matrix.mul_apply]
    exact sum_congr rfl fun J _ => by simp [spins, partners]; ring
  have q10 : (spins h s e * partners h t e) 1 0 = e * ∑ J, h J * s J := by
    rw [mul_sum, Matrix.mul_apply]
    exact sum_congr rfl fun J _ => by simp [spins, partners]; ring
  have q11 : (spins h s e * partners h t e) 1 1 = e ^ 2 * ∑ J, s J * t J := by
    rw [mul_sum, Matrix.mul_apply]
    exact sum_congr rfl fun J _ => by simp [spins, partners]; ring
  rw [Matrix.det_fin_two]
  simp only [Matrix.sub_apply, Matrix.smul_apply, smul_eq_mul, m00, m01, m10, m11, q00, q01, q10, q11]

/-- **Two ways to be worn.** With spin, each root of the secular sum still starts one line of levels. It leaves the
root along `i / (2 |k|^2)` times `(2 / c) (A_00 - (A_01 + i c b_t) (A_10 + i c b_s) / A_11) - 1`: the heavy copy's
way, and the level's own second spin part `b`. -/
theorem branch_spin (θ h : n → ℝ) (hn : ∑ J, h J ^ 2 = 1) (s t : n → ℂ) (A : Matrix (Fin 2) (Fin 2) ℂ)
    (hA : A.det ≠ 0) (hA1 : A 1 1 ≠ 0) (c : ℂ) (hc : c ≠ 0) (ζ : ℂ) (hζ : ζ ≠ 0) (μ : ℝ)
    (hμ : ∀ J, θ J ≠ μ) (hsec : ∑ J, h J ^ 2 / (θ J - μ) = 0) :
    ∃ ν : ℂ → ℂ, ν 0 = μ ∧
      HasDerivAt ν (Complex.I / 2 * (2 / c * (A 0 0 - (A 0 1 + Complex.I * c * second θ h t μ)
        * (A 1 0 + Complex.I * c * second θ h s μ) / A 1 1) - 1) / (knorm θ h μ : ℝ)) 0 ∧
      ∀ᶠ ε in 𝓝[≠] (0 : ℂ),
        (spinForm h s t A c ζ θ ε - (ζ * Complex.exp (Complex.I * (ε * ν ε))) • (1 : Matrix n n ℂ)).det = 0 := by
  have hμC : ∀ J, (θ J : ℂ) - (μ : ℂ) ≠ 0 := fun J => sub_ne_zero.mpr (by exact_mod_cast hμ J)
  have hnC : ∑ J, (h J : ℂ) ^ 2 = 1 := by exact_mod_cast hn
  have hI := Complex.I_sq
  set T : ℂ × ℂ → ℂ := swing θ fun J => h J * t J with hT
  set S : ℂ × ℂ → ℂ := swing θ fun J => h J * s J with hS
  set W : ℂ × ℂ → ℂ := swing θ fun J => s J * t J with hW
  set a : ℂ := ∑ J, (h J : ℂ) * t J with ha
  set b : ℂ := ∑ J, (h J : ℂ) * s J with hb
  set g : ℂ := ∑ J, s J * t J with hg
  set X01 : ℂ × ℂ → ℂ := fun p => 2 * T p - Complex.I * (2 / c * A 0 1 - p.1 * a) with h01
  set X10 : ℂ × ℂ → ℂ := fun p => 2 * S p - Complex.I * (2 / c * A 1 0 - p.1 * b) with h10
  set X11 : ℂ × ℂ → ℂ := fun p => 2 * p.1 * W p - Complex.I * (2 / c * A 1 1 - p.1 ^ 2 * g) with h11
  have s01 : ContDiffAt ℂ 1 X01 (0, (μ : ℂ)) :=
    (contDiffAt_const.mul (swing_smooth θ (fun J _ => (h J : ℂ) * t J) μ hμC fun J => contDiffAt_const)).sub
      (contDiffAt_const.mul (contDiffAt_const.sub (contDiffAt_fst.mul contDiffAt_const)))
  have s10 : ContDiffAt ℂ 1 X10 (0, (μ : ℂ)) :=
    (contDiffAt_const.mul (swing_smooth θ (fun J _ => (h J : ℂ) * s J) μ hμC fun J => contDiffAt_const)).sub
      (contDiffAt_const.mul (contDiffAt_const.sub (contDiffAt_fst.mul contDiffAt_const)))
  have s11 : ContDiffAt ℂ 1 X11 (0, (μ : ℂ)) :=
    ((contDiffAt_const.mul contDiffAt_fst).mul
      (swing_smooth θ (fun J _ => s J * t J) μ hμC fun J => contDiffAt_const)).sub
      (contDiffAt_const.mul (contDiffAt_const.sub ((contDiffAt_fst.pow 2).mul contDiffAt_const)))
  have z11 : X11 (0, (μ : ℂ)) = -(Complex.I * (2 / c * A 1 1)) := by simp [h11]
  have n11 : X11 (0, (μ : ℂ)) ≠ 0 := by
    rw [z11]; exact neg_ne_zero.mpr (mul_ne_zero Complex.I_ne_zero (mul_ne_zero (div_ne_zero two_ne_zero hc) hA1))
  set R : ℂ × ℂ → ℂ := fun p => (Complex.I * (2 / c * A 0 0 - 1) + X01 p * X10 p / X11 p) / 2 with hR
  have sR : ContDiffAt ℂ 1 R (0, (μ : ℂ)) :=
    (contDiffAt_const.add ((s01.mul s10).div s11 n11)).div_const 2
  obtain ⟨ν, hν0, hνd, hev, c1, c2⟩ := line θ h hn μ hμ hsec R sR
  refine ⟨ν, hν0, hνd.congr_deriv ?_, ?_⟩
  · congr 1
    have e1 : X01 (0, (μ : ℂ)) = 2 * second θ h t μ - Complex.I * (2 / c * A 0 1) := by
      simp [h01, hT, swing_zero, second]
    have e2 : X10 (0, (μ : ℂ)) = 2 * second θ h s μ - Complex.I * (2 / c * A 1 0) := by
      simp [h10, hS, swing_zero, second]
    simp only [hR]
    rw [e1, e2, z11]
    generalize second θ h t μ = x
    generalize second θ h s μ = y
    have p1 : 2 * x - Complex.I * (2 / c * A 0 1) = -(Complex.I * (2 / c)) * (A 0 1 + Complex.I * c * x) := by
      field_simp; linear_combination (c * x : ℂ) * hI
    have p2 : 2 * y - Complex.I * (2 / c * A 1 0) = -(Complex.I * (2 / c)) * (A 1 0 + Complex.I * c * y) := by
      field_simp; linear_combination (c * y : ℂ) * hI
    rw [p1, p2]
    have h2 := Complex.I_ne_zero
    field_simp
    ring
  · have c3 : ∀ᶠ e in 𝓝 (0 : ℂ), X11 (e, ν e) ≠ 0 := by
      have hc1 : ContinuousAt (fun e : ℂ => (e, ν e)) 0 := continuousAt_id.prodMk hνd.continuousAt
      have hc2 : ContinuousAt X11 ((fun e : ℂ => (e, ν e)) 0) := by
        show ContinuousAt X11 (0, ν 0); rw [hν0]; exact s11.continuousAt
      have : ContinuousAt (fun e : ℂ => X11 (e, ν e)) 0 := ContinuousAt.comp (f := fun e : ℂ => (e, ν e)) hc2 hc1
      exact this.eventually_ne (by rw [hν0]; exact n11)
    rw [eventually_nhdsWithin_iff]
    filter_upwards [hev, c1, c2, c3] with e he h1 h2 h3 he0
    have he0' : e ≠ 0 := he0
    unfold spinForm
    rw [level_law_spin A (spins h s e) (partners h t e) (isUnit_iff_ne_zero.mpr hA) c hc ζ hζ (fun J => e * (θ J : ℂ))
      (e * ν e) (half_sine θ e (ν e) he0' h1 h2)]
    have sc : ∀ w : n → ℂ, ∑ J, w J * Complex.cot ((e * (θ J : ℂ) - e * ν e) / 2) = 2 / e * swing θ w (e, ν e) := by
      intro w; rw [swing_cot θ w e (ν e) he0' h1]; field_simp
    rw [spin_det h s t _ A c e he0' hnC (swing θ (fun J => (h J : ℂ) ^ 2) (e, ν e)) (T (e, ν e)) (S (e, ν e))
      (W (e, ν e)) (sc _) (sc _) (sc _) (sc _), he]
    have x01 : 2 * T (e, ν e) - Complex.I * (2 / c * A 0 1 - e * ∑ J, (h J : ℂ) * t J) = X01 (e, ν e) := rfl
    have x10 : 2 * S (e, ν e) - Complex.I * (2 / c * A 1 0 - e * ∑ J, (h J : ℂ) * s J) = X10 (e, ν e) := rfl
    have x11 : 2 * e * W (e, ν e) - Complex.I * (2 / c * A 1 1 - e ^ 2 * ∑ J, s J * t J) = X11 (e, ν e) := rfl
    rw [x01, x10, x11]
    have x00 : 2 / e * (e * R (e, ν e)) - Complex.I * (2 / c * A 0 0 - 1)
        = X01 (e, ν e) * X10 (e, ν e) / X11 (e, ν e) := by
      simp only [hR]; field_simp; ring
    rw [x00, div_mul_cancel₀ _ h3, sub_self]

end Spin

section Ladder

/-- The even ladder of six: the copies' phases at a turn alike on the three axes, in units of its step. -/
noncomputable def rung (J : Fin 6) : ℝ := ((J : ℕ) : ℝ) - 5 / 2

/-- Six copies of one weight. -/
noncomputable def even6 (_ : Fin 6) : ℝ := 1 / Real.sqrt 6

theorem even6_sq (J : Fin 6) : even6 J ^ 2 = 1 / 6 := by
  unfold even6; rw [div_pow, one_pow, Real.sq_sqrt (by norm_num)]

theorem even6_unit : ∑ J, even6 J ^ 2 = 1 := by simp [even6_sq]

/-- The ladder's middle level: its root is the middle, and its vector's size is `1036 / 675`. -/
theorem ladder_middle : (∀ J, rung J ≠ 0) ∧ ∑ J, even6 J ^ 2 / (rung J - 0) = 0 ∧ knorm rung even6 0 = 1036 / 675 := by
  refine ⟨fun J => ?_, ?_, ?_⟩
  · fin_cases J <;> norm_num [rung]
  · simp only [even6_sq, rung, Fin.sum_univ_six]; norm_num
  · simp only [knorm, even6_sq, rung, Fin.sum_univ_six]; norm_num

/-- **The ladder's two pairs in closed form.** The roots have `y^2 = 35/12 +- (2/3) sqrt 7`, and the vector's size is
`7 (55 +- 2 sqrt 7) / 216`. -/
theorem ladder_pairs (r : ℝ) (hr : r ^ 2 = 7) (y : ℝ) (hy : y ^ 2 = 35 / 12 + 2 / 3 * r) :
    (∀ J, rung J ≠ y) ∧ ∑ J, even6 J ^ 2 / (rung J - y) = 0 ∧ knorm rung even6 y = 7 * (55 + 2 * r) / 216 := by
  have q1 : (y ^ 2 - 1 / 4) * ((4 - r) / 6) = 1 := by rw [hy]; linear_combination (-1 / 9 : ℝ) * hr
  have q3 : (y ^ 2 - 9 / 4) * ((r - 1) / 4) = 1 := by rw [hy]; linear_combination (1 / 6 : ℝ) * hr
  have q5 : (y ^ 2 - 25 / 4) * (-(r + 5) / 12) = 1 := by rw [hy]; linear_combination (-1 / 18 : ℝ) * hr
  have i1 : ((1 : ℝ) / 2 - y)⁻¹ = -(1 / 2 + y) * ((4 - r) / 6) :=
    inv_eq_of_mul_eq_one_right (by linear_combination q1)
  have j1 : (-(1 : ℝ) / 2 - y)⁻¹ = -(-1 / 2 + y) * ((4 - r) / 6) :=
    inv_eq_of_mul_eq_one_right (by linear_combination q1)
  have i3 : ((3 : ℝ) / 2 - y)⁻¹ = -(3 / 2 + y) * ((r - 1) / 4) :=
    inv_eq_of_mul_eq_one_right (by linear_combination q3)
  have j3 : (-(3 : ℝ) / 2 - y)⁻¹ = -(-3 / 2 + y) * ((r - 1) / 4) :=
    inv_eq_of_mul_eq_one_right (by linear_combination q3)
  have i5 : ((5 : ℝ) / 2 - y)⁻¹ = -(5 / 2 + y) * (-(r + 5) / 12) :=
    inv_eq_of_mul_eq_one_right (by linear_combination q5)
  have j5 : (-(5 : ℝ) / 2 - y)⁻¹ = -(-5 / 2 + y) * (-(r + 5) / 12) :=
    inv_eq_of_mul_eq_one_right (by linear_combination q5)
  have e0 : rung 0 = -5 / 2 := by norm_num [rung]
  have e1 : rung 1 = -3 / 2 := by norm_num [rung]
  have e2 : rung 2 = -1 / 2 := by norm_num [rung]
  have e3 : rung 3 = 1 / 2 := by norm_num [rung]
  have e4 : rung 4 = 3 / 2 := by norm_num [rung]
  have e5 : rung 5 = 5 / 2 := by norm_num [rung]
  refine ⟨fun J hJ => ?_, ?_, ?_⟩
  · have hsq : ∀ a : ℝ, y = a → y ^ 2 = a ^ 2 := fun a h => by rw [h]
    fin_cases J
    · have := hsq (-5 / 2) (by rw [← hJ]; exact e0); rw [this] at q5; norm_num at q5
    · have := hsq (-3 / 2) (by rw [← hJ]; exact e1); rw [this] at q3; norm_num at q3
    · have := hsq (-1 / 2) (by rw [← hJ]; exact e2); rw [this] at q1; norm_num at q1
    · have := hsq (1 / 2) (by rw [← hJ]; exact e3); rw [this] at q1; norm_num at q1
    · have := hsq (3 / 2) (by rw [← hJ]; exact e4); rw [this] at q3; norm_num at q3
    · have := hsq (5 / 2) (by rw [← hJ]; exact e5); rw [this] at q5; norm_num at q5
  · simp only [even6_sq, Fin.sum_univ_six, e0, e1, e2, e3, e4, e5, div_eq_mul_inv (1 / 6 : ℝ), i1, j1, i3, j3, i5, j5]
    ring
  · unfold knorm
    simp only [even6_sq, Fin.sum_univ_six, e0, e1, e2, e3, e4, e5, div_eq_mul_inv (1 / 6 : ℝ), ← inv_pow, i1, j1, i3,
      j3, i5, j5]
    linear_combination (1 / 3 * ((4 - r) ^ 2 / 36 + (r - 1) ^ 2 / 16 + (r + 5) ^ 2 / 144) : ℝ) * hy
      + (125 / 1296 + 7 * r / 324 : ℝ) * hr

/-- The five light rates at second order add to the ladder's variance `35/12`, the whole of what the heavy level gives
up. -/
theorem ladder_adds (r : ℝ) (hr : r ^ 2 = 7) :
    675 / 1036 + 2 * (216 / (7 * (55 + 2 * r))) + 2 * (216 / (7 * (55 + 2 * -r))) = (35 / 12 : ℝ) := by
  have h1 : (55 + 2 * r) * (55 + 2 * -r) = 2997 := by linear_combination (-4 : ℝ) * hr
  have a : 55 + 2 * r ≠ 0 := fun h => by rw [h, zero_mul] at h1; norm_num at h1
  have b : 55 + 2 * -r ≠ 0 := fun h => by rw [h, mul_zero] at h1; norm_num at h1
  have i : 216 / (7 * (55 + 2 * r)) = 216 / 7 * ((55 + 2 * -r) / 2997) := by
    rw [div_eq_iff (mul_ne_zero (by norm_num) a)]; linear_combination (-216 / 2997 : ℝ) * h1
  have j : 216 / (7 * (55 + 2 * -r)) = 216 / 7 * ((55 + 2 * r) / 2997) := by
    rw [div_eq_iff (mul_ne_zero (by norm_num) b)]; linear_combination (-216 / 2997 : ℝ) * h1
  rw [i, j]; ring

end Ladder

section Out

/-- **The heavy state taken out, exactly.** For any form with one heavy state, off the heavy state's own place a level
is a level of the light block less the loop through the heavy state. No order is dropped. -/
theorem heavy_out {m : Type*} [Fintype m] [DecidableEq m] (a w : ℂ) (r : Matrix Unit m ℂ) (l : Matrix m Unit ℂ)
    (B : Matrix m m ℂ) (ha : a - w ≠ 0) :
    (Matrix.fromBlocks (Matrix.of fun _ _ => a - w) r l (B - w • 1)).det
      = (a - w) * (B - w • 1 - (a - w)⁻¹ • (l * r)).det := by
  have hA : (Matrix.of fun (_ _ : Unit) => a - w) = (a - w) • (1 : Matrix Unit Unit ℂ) := by
    ext i j; simp
  have h1 : ((a - w) • (1 : Matrix Unit Unit ℂ)) * ((a - w)⁻¹ • 1) = 1 := by
    rw [smul_mul_smul_comm, mul_inv_cancel₀ ha, one_mul, one_smul]
  have h2 : ((a - w)⁻¹ • (1 : Matrix Unit Unit ℂ)) * ((a - w) • 1) = 1 := by
    rw [smul_mul_smul_comm, inv_mul_cancel₀ ha, one_mul, one_smul]
  have inst : Invertible ((a - w) • (1 : Matrix Unit Unit ℂ)) := ⟨(a - w)⁻¹ • 1, h2, h1⟩
  rw [hA, Matrix.det_fromBlocks₁₁, invOf_eq_right_inv h1]
  congr 1
  · simp
  · simp

end Out

/- PLANTED FALSE (must fail): the law with the read's share the wrong way up.
theorem level_law_planted {n : Type*} [Fintype n] [DecidableEq n] (h : n → ℝ) (hn : ∑ J, h J ^ 2 = 1) (c : ℂ)
    (hc : c ≠ 0) (ζ : ℂ) (hζ : ζ ≠ 0) (a : n → ℂ) (x : ℂ) (hs : ∀ J, Complex.sin ((a J - x) / 2) ≠ 0) :
    IsLevel (form h c fun J => ζ * Complex.exp (Complex.I * a J)) (ζ * Complex.exp (Complex.I * x)) ↔
      ∑ J, (h J : ℂ) ^ 2 * Complex.cot ((a J - x) / 2) = Complex.I * (c / (2 - c)) := by
  with_reducible exact level_law h hn c hc ζ hζ a x hs
-/

/- PLANTED FALSE (must fail): with spin, the read's own matrix alone stands against the turn.
theorem level_law_spin_planted {n k : Type*} [Fintype n] [DecidableEq n] [Fintype k] [DecidableEq k] (A : Matrix k k ℂ)
    (V : Matrix k n ℂ) (U : Matrix n k ℂ) (hA : IsUnit A.det) (c : ℂ) (hc : c ≠ 0) (ζ : ℂ) (hζ : ζ ≠ 0) (a : n → ℂ)
    (x : ℂ) (hs : ∀ J, Complex.sin ((a J - x) / 2) ≠ 0) :
    ((1 - c • (U * A⁻¹ * V)) * Matrix.diagonal (fun J => ζ * Complex.exp (Complex.I * a J))
        - (ζ * Complex.exp (Complex.I * x)) • (1 : Matrix n n ℂ)).det = 0 ↔
      (V * Matrix.diagonal (fun J => Complex.cot ((a J - x) / 2)) * U - Complex.I • ((2 / c) • A)).det = 0 := by
  with_reducible exact level_law_spin A V U hA c hc ζ hζ a x hs
-/

/- PLANTED FALSE (must fail): the six levels keep everything.
theorem wear_shared_planted {n : Type*} [Fintype n] [DecidableEq n] (h : n → ℝ) (hn : ∑ J, h J ^ 2 = 1) (c : ℂ)
    (z : n → ℂ) (hz : ∀ J, ‖z J‖ = 1) : ‖(form h c z).det‖ = 1 := by
  with_reducible exact wear_shared h hn c z hz
-/

/- PLANTED FALSE (must fail): the record's `4 / Gamma` is the exact part of the read at every strength.
theorem heavy_rate_planted (c : ℝ) (h0 : 0 < c) (h1 : c < 1) : (2 - c) / c = 4 / (-2 * Real.log (1 - c)) := by
  with_reducible exact heavy_rate c h0 h1
-/

/- PLANTED FALSE (must fail): two copies at different phases leave a level with no wear.
theorem tie_unworn_planted {n : Type*} [Fintype n] [DecidableEq n] (h : n → ℝ) (c : ℂ) (z : n → ℂ) (a b : n)
    (hab : a ≠ b) (hz : z a ≠ z b) (hh : h a ≠ 0) : IsLevel (form h c z) (z a) := by
  with_reducible exact tie_unworn h c z a b hab hz hh
-/

/- PLANTED FALSE (must fail): the ladder's pairs with the root's sign turned.
theorem ladder_pairs_planted (r : ℝ) (hr : r ^ 2 = 7) (y : ℝ) (hy : y ^ 2 = 35 / 12 + 2 / 3 * r) :
    knorm rung even6 y = 7 * (55 - 2 * r) / 216 := by
  with_reducible exact (ladder_pairs r hr y hy).2.2
-/

/- PLANTED FALSE (must fail): the light rates add to half the ladder's variance.
theorem ladder_adds_planted (r : ℝ) (hr : r ^ 2 = 7) :
    675 / 1036 + 2 * (216 / (7 * (55 + 2 * r))) + 2 * (216 / (7 * (55 + 2 * -r))) = (35 / 24 : ℝ) := by
  with_reducible exact ladder_adds r hr
-/

/- PLANTED FALSE (must fail): a light level's rate goes with the heavy copy's rate, not against it.
theorem light_rate_planted {n : Type*} [Fintype n] [DecidableEq n] (θ h : n → ℝ) (hn : ∑ J, h J ^ 2 = 1) (c : ℝ)
    (h0 : 0 < c) (h1 : c < 1) (ζ : ℂ) (hζ : ζ ≠ 0) (μ : ℝ) (hμ : ∀ J, θ J ≠ μ) (hsec : ∑ J, h J ^ 2 / (θ J - μ) = 0) :
    ∃ ν : ℂ → ℂ, ν 0 = μ ∧
      (∀ᶠ ε : ℝ in 𝓝[≠] 0, IsLevel (form h c fun J => ζ * Complex.exp (Complex.I * ((ε : ℂ) * θ J)))
        (ζ * Complex.exp (Complex.I * ((ε : ℂ) * ν ε)))) ∧
      Tendsto (fun ε : ℝ => -2 * Real.log ‖Complex.exp (Complex.I * ((ε : ℂ) * ν ε))‖ / ε ^ 2) (𝓝[≠] 0)
        (𝓝 (Real.tanh (-2 * Real.log (1 - c) / 4) / knorm θ h μ)) := by
  with_reducible exact light_rate θ h hn c h0 h1 ζ hζ μ hμ hsec
-/

/- PLANTED FALSE (must fail): with spin, the heavy copy's way is the only one.
theorem branch_spin_planted {n : Type*} [Fintype n] [DecidableEq n] (θ h : n → ℝ) (hn : ∑ J, h J ^ 2 = 1)
    (s t : n → ℂ) (A : Matrix (Fin 2) (Fin 2) ℂ)
    (hA : A.det ≠ 0) (hA1 : A 1 1 ≠ 0) (c : ℂ) (hc : c ≠ 0) (ζ : ℂ) (hζ : ζ ≠ 0) (μ : ℝ)
    (hμ : ∀ J, θ J ≠ μ) (hsec : ∑ J, h J ^ 2 / (θ J - μ) = 0) :
    ∃ ν : ℂ → ℂ, ν 0 = μ ∧
      HasDerivAt ν (Complex.I / 2 * (2 / c * A 0 0 - 1) / (knorm θ h μ : ℝ)) 0 ∧
      ∀ᶠ ε in 𝓝[≠] (0 : ℂ),
        (spinForm h s t A c ζ θ ε - (ζ * Complex.exp (Complex.I * (ε * ν ε))) • (1 : Matrix n n ℂ)).det = 0 := by
  with_reducible exact branch_spin θ h hn s t A hA hA1 c hc ζ hζ μ hμ hsec
-/

/- PLANTED FALSE (must fail): the loop through the heavy state adds to the light block.
theorem heavy_out_planted {m : Type*} [Fintype m] [DecidableEq m] (a w : ℂ) (r : Matrix Unit m ℂ) (l : Matrix m Unit ℂ)
    (B : Matrix m m ℂ) (ha : a - w ≠ 0) :
    (Matrix.fromBlocks (Matrix.of fun _ _ => a - w) r l (B - w • 1)).det
      = (a - w) * (B - w • 1 + (a - w)⁻¹ • (l * r)).det := by
  with_reducible exact heavy_out a w r l B ha
-/

end CIRISHolon.LightLevels
