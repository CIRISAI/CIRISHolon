/-
CIRISHolon.ReachClosure: the whole turn about one axis, from the powers of one word.

A unitary 2 by 2 matrix of determinant 1 is a turn about an axis: `g = cos φ + sin φ N`, with `N` skew-Hermitian and
`N² = -1`. Where `g` never returns, its powers come as near as asked to every turn about that axis.

`lieAlgebraOf G`, from gln, is the set of `X` with `exp (t X)` in `G` for every real `t`: the axes about which `G`
holds every turn. `groupOne` is the topological closure of the submonoid that `a`, `x` and `y` generate.

PROVED.

  1. `exp_smul_axis`         For `N² = -1`, `exp (t N) = cos t + sin t N`.
  2. `exists_axis`           Every `g` in `SU(2)` past `1` and `-1` is `cos φ + sin φ N` with `N` skew-Hermitian, `N² = -1`
                             and `sin φ ≠ 0`.
  3. `exp_mem_closure_powers`   With no power of `g` past the zeroth equal to `1`, the closure of the powers of `g` holds
                             `exp (t N)` for every real `t`.
  4. `groupOne_le`, `groupOne_inv`   `groupOne` lies in `SU(2)`, and holds the inverse of each of its members.
  5. `w_axis_mem`            The skew-Hermitian part of the word `w` is in `lieAlgebraOf groupOne`.
     `conj_mem_groupOne`     So is `h X h⁻¹` for each `X` there and each `h` in `groupOne`.

LIMITS. Statements about closures. They give no count of how many powers a given nearness takes.

CREDIT. The density of the multiples of an angle that never returns is Mathlib's (`AddCircle.denseRange_zsmul_iff`).
`lieAlgebraOf`, `inverse_mem` and `conj_mem_lieAlgebraOf` are from `constantterm/gln`, whose author is anonymous.
-/
import CIRISHolon.ReachOrder
import ForMathlib.Operators.QuantumControl.RankCondition
import Mathlib.Analysis.CStarAlgebra.Matrix
import Mathlib.Analysis.SpecialFunctions.Trigonometric.Angle
import Mathlib.Topology.Algebra.Group.SubmonoidClosure
import Mathlib.Topology.Instances.AddCircle.DenseSubgroup

namespace CIRISHolon.Reach

open Matrix Complex CIRISHolon.PalindromeCJWW Science.QuantumControl

noncomputable section

/-! ## One axis -/

/-- **For `N² = -1`, `exp (t N) = cos t + sin t N`.** -/
theorem exp_smul_axis {N : Matrix (Fin 2) (Fin 2) ℂ} (hN : N * N = -1) (t : ℝ) :
    NormedSpace.exp (t • N) = (Real.cos t : ℂ) • 1 + (Real.sin t : ℂ) • N := by
  have hσ : (-I • N) * (-I • N) = 1 := by
    rw [smul_mul_smul_comm, hN, neg_mul_neg, I_mul_I, smul_neg, neg_smul, one_smul, neg_neg]
  have h := E_eq_exp (-I • N) hσ t
  have h1 : (I * (t : ℂ)) • (-I • N) = t • N := by
    rw [smul_smul, show I * (t : ℂ) * -I = (t : ℂ) by linear_combination (-(t : ℂ)) * I_sq, Complex.coe_smul]
  have h2 : E (-I • N) t = (Real.cos t : ℂ) • 1 + (Real.sin t : ℂ) • N := by
    rw [E, smul_smul, show I * (Real.sin t : ℂ) * -I = (Real.sin t : ℂ) by
      linear_combination (-(Real.sin t : ℂ)) * I_sq]
  rw [← h1, ← h, h2]

/-- **Every member of `SU(2)` past `1` and `-1` is a turn about an axis.** -/
theorem exists_axis {g : Matrix (Fin 2) (Fin 2) ℂ} (hg : g ∈ specialUnitaryGroup (Fin 2) ℂ) (h1 : g ≠ 1)
    (h2 : g ≠ -1) : ∃ (φ : ℝ) (N : Matrix (Fin 2) (Fin 2) ℂ), star N = -N ∧ N.trace = 0 ∧ N * N = -1 ∧
      Real.sin φ ≠ 0 ∧ g = (Real.cos φ : ℂ) • 1 + (Real.sin φ : ℂ) • N := by
  obtain ⟨hu, hd⟩ := mem_specialUnitaryGroup_iff.1 hg
  have hstar : star g = !![g 1 1, -g 0 1; -g 1 0, g 0 0] := by
    have h := mem_unitaryGroup_iff'.1 hu
    have h' : !![g 1 1, -g 0 1; -g 1 0, g 0 0] = g⁻¹ := by
      rw [Matrix.inv_def, hd, Ring.inverse_one, one_smul, adjugate_fin_two]
    rw [h', inv_eq_left_inv h]
  have e00 : star (g 0 0) = g 1 1 := by simpa [star_apply] using congrFun (congrFun hstar 0) 0
  have e10 : star (g 1 0) = -g 0 1 := by simpa [star_apply] using congrFun (congrFun hstar 0) 1
  -- the half trace is real, and the rest is skew-Hermitian
  set r : ℝ := (g 0 0).re with hr
  have htr : g 0 0 + g 1 1 = 2 * (r : ℂ) := by
    rw [← e00, star_def, Complex.add_conj]; push_cast; rfl
  have hdet : g 0 0 * g 1 1 - g 0 1 * g 1 0 = 1 := by rw [← det_fin_two, hd]
  have hns : (r : ℂ) ^ 2 + (((g 0 0).im ^ 2 + Complex.normSq (g 1 0) : ℝ) : ℂ) = 1 := by
    have h3 : g 0 0 * g 1 1 = ((r ^ 2 + (g 0 0).im ^ 2 : ℝ) : ℂ) := by
      rw [← e00, star_def, Complex.mul_conj, normSq_apply]; congr 1; rw [hr]; ring
    have h4 : g 0 1 * g 1 0 = -((Complex.normSq (g 1 0) : ℝ) : ℂ) := by
      rw [← Complex.mul_conj, ← star_def, e10]; ring
    rw [h3, h4] at hdet
    rw [← hdet]; push_cast; ring
  have hns' : r ^ 2 + ((g 0 0).im ^ 2 + Complex.normSq (g 1 0)) = 1 := by exact_mod_cast hns
  have hq : 0 ≤ (g 0 0).im ^ 2 + Complex.normSq (g 1 0) := add_nonneg (sq_nonneg _) (normSq_nonneg _)
  have hcos : Real.cos (Real.arccos r) = r := Real.cos_arccos (by nlinarith) (by nlinarith)
  have hs2 : Real.sin (Real.arccos r) ^ 2 = (g 0 0).im ^ 2 + Complex.normSq (g 1 0) := by
    have := Real.sin_sq_add_cos_sq (Real.arccos r); rw [hcos] at this; linarith
  have hs : Real.sin (Real.arccos r) ≠ 0 := by
    intro h0
    rw [h0, zero_pow two_ne_zero] at hs2
    have him : (g 0 0).im = 0 := by
      have := normSq_nonneg (g 1 0); exact pow_eq_zero_iff two_ne_zero |>.1 (by nlinarith [sq_nonneg (g 0 0).im])
    have h10 : g 1 0 = 0 := normSq_eq_zero.1 (by nlinarith [sq_nonneg (g 0 0).im, normSq_nonneg (g 1 0)])
    have h01 : g 0 1 = 0 := by rw [h10, star_zero] at e10; exact neg_eq_zero.1 e10.symm
    have h00 : g 0 0 = (r : ℂ) := Complex.ext (by simp [hr]) (by simp [him])
    have h11 : g 1 1 = (r : ℂ) := by linear_combination htr - h00
    have hr2 : r = 1 ∨ r = -1 := mul_self_eq_one_iff.1 (by nlinarith)
    rcases hr2 with hr2 | hr2
    · exact h1 (by ext i j; fin_cases i <;> fin_cases j <;> simp [h00, h01, h10, h11, hr2])
    · exact h2 (by ext i j; fin_cases i <;> fin_cases j <;> simp [h00, h01, h10, h11, hr2])
  set s : ℝ := Real.sin (Real.arccos r) with hsdef
  have hsc : (s : ℂ) ≠ 0 := by exact_mod_cast hs
  have hs2c : (s : ℂ) ^ 2 = 1 - (r : ℂ) ^ 2 := by
    have : s ^ 2 = 1 - r ^ 2 := by rw [hs2]; linarith
    exact_mod_cast this
  refine ⟨Real.arccos r, (s : ℂ)⁻¹ • (g - (r : ℂ) • 1), ?_, ?_, ?_, hs, ?_⟩
  · rw [star_smul, star_sub, star_smul, star_one, hstar, star_inv₀]
    simp only [star_def, conj_ofReal]
    rw [← smul_neg]
    congr 1
    ext i j; fin_cases i <;> fin_cases j <;> simp
    · linear_combination htr
    · linear_combination htr
  · rw [trace_smul, trace_sub, trace_smul, trace_one, trace_fin_two, htr, Fintype.card_fin]
    push_cast
    simp only [smul_eq_mul]
    ring
  · rw [smul_mul_smul_comm]
    have h5 : (g - (r : ℂ) • 1) * (g - (r : ℂ) • 1) = (-((s : ℂ) ^ 2)) • 1 := by
      rw [hs2c]
      ext i j; fin_cases i <;> fin_cases j <;> simp [Matrix.mul_apply, Fin.sum_univ_two]
      · linear_combination g 0 0 * htr - hdet
      · linear_combination g 0 1 * htr
      · linear_combination g 1 0 * htr
      · linear_combination g 1 1 * htr - hdet
    rw [h5, smul_smul, ← neg_one_smul ℂ (1 : Matrix (Fin 2) (Fin 2) ℂ)]
    congr 1
    field_simp
  · rw [hcos, smul_smul, mul_inv_cancel₀ hsc, one_smul, add_sub_cancel]

/-! ## The powers of one turn -/

/-- The turn about the axis `N` by an angle. -/
def turn (N : Matrix (Fin 2) (Fin 2) ℂ) (θ : Real.Angle) : Matrix (Fin 2) (Fin 2) ℂ :=
  (θ.cos : ℂ) • 1 + (θ.sin : ℂ) • N

theorem turn_add {N : Matrix (Fin 2) (Fin 2) ℂ} (hN : N * N = -1) (α β : Real.Angle) :
    turn N (α + β) = turn N α * turn N β := by
  simp only [turn, Real.Angle.cos_add, Real.Angle.sin_add, add_mul, mul_add, smul_mul_smul_comm, hN, one_mul, mul_one]
  push_cast
  module

theorem turn_zero (N : Matrix (Fin 2) (Fin 2) ℂ) : turn N 0 = 1 := by simp [turn]

theorem turn_nsmul {N : Matrix (Fin 2) (Fin 2) ℂ} (hN : N * N = -1) (θ : Real.Angle) (n : ℕ) :
    turn N (n • θ) = turn N θ ^ n := by
  induction n with
  | zero => rw [zero_smul, turn_zero, pow_zero]
  | succ n ih => rw [succ_nsmul, turn_add hN, ih, pow_succ]

theorem continuous_turn (N : Matrix (Fin 2) (Fin 2) ℂ) : Continuous (turn N) := by
  have h1 : Continuous fun θ : Real.Angle => (θ.cos : ℂ) := continuous_ofReal.comp Real.Angle.continuous_cos
  have h2 : Continuous fun θ : Real.Angle => (θ.sin : ℂ) := continuous_ofReal.comp Real.Angle.continuous_sin
  exact (h1.smul continuous_const).add (h2.smul continuous_const)

/-- The multiples of an angle that never returns are dense in the circle. -/
theorem denseRange_nsmul_angle {θ : Real.Angle} (h : ∀ n : ℕ, 0 < n → n • θ ≠ 0) :
    DenseRange fun n : ℕ => n • θ := by
  have : Fact (0 < 2 * Real.pi) := ⟨Real.two_pi_pos⟩
  have h0 : addOrderOf (G := AddCircle (2 * Real.pi)) θ = 0 := addOrderOf_eq_zero_iff'.2 h
  exact denseRange_zsmul_iff_nsmul (G := AddCircle (2 * Real.pi)) |>.1 (AddCircle.denseRange_zsmul_iff.2 h0)

/-- **The closure of the powers of a turn that never returns holds every turn about its axis.** -/
theorem exp_mem_closure_powers {g N : Matrix (Fin 2) (Fin 2) ℂ} {φ : ℝ} (hN : N * N = -1)
    (hg : g = (Real.cos φ : ℂ) • 1 + (Real.sin φ : ℂ) • N) (hinf : ∀ n : ℕ, 0 < n → g ^ n ≠ 1) (t : ℝ) :
    NormedSpace.exp (t • N) ∈ closure (Set.range fun n : ℕ => g ^ n) := by
  have hg' : g = turn N (φ : Real.Angle) := by rw [hg, turn, Real.Angle.cos_coe, Real.Angle.sin_coe]
  have hd := denseRange_nsmul_angle (θ := (φ : Real.Angle)) fun n hn h0 =>
    hinf n hn (by rw [hg', ← turn_nsmul hN, h0, turn_zero])
  have ht : NormedSpace.exp (t • N) = turn N (t : Real.Angle) := by
    rw [exp_smul_axis hN, turn, Real.Angle.cos_coe, Real.Angle.sin_coe]
  rw [ht]
  have h := image_closure_subset_closure_image (continuous_turn N) (Set.mem_image_of_mem (turn N) (hd (t : Real.Angle)))
  rw [← Set.range_comp] at h
  rw [show (fun n : ℕ => g ^ n) = turn N ∘ fun n : ℕ => n • (φ : Real.Angle) from
    funext fun n => by rw [hg', Function.comp_apply, turn_nsmul hN]]
  exact h

/-! ## Closed submonoids of the special unitary group -/

section General

variable {n : Type*} [Fintype n] [DecidableEq n] {S : Submonoid (Matrix n n ℂ)}

theorem isUnit_of_mem_SU {g : Matrix n n ℂ} (hg : g ∈ specialUnitaryGroup n ℂ) : IsUnit g := by
  rw [isUnit_iff_isUnit_det, (mem_specialUnitaryGroup_iff.1 hg).2]; exact isUnit_one

/-- A closed submonoid of the special unitary group holds the inverse of each of its members. -/
theorem inv_mem_of_closed (hS : IsClosed (S : Set (Matrix n n ℂ))) (hle : S ≤ specialUnitaryGroup n ℂ)
    {g : Matrix n n ℂ} (hg : g ∈ S) : g⁻¹ ∈ S := by
  open scoped Matrix.Norms.Operator in
  rw [nonsing_inv_eq_ringInverse]
  exact inverse_mem (isCompact_specialUnitaryGroup.of_isClosed_subset hS hle)
    (fun g hg => isUnit_of_mem_SU (hle hg)) hg

/-- Such a submonoid's `lieAlgebraOf` is kept by its own conjugations. -/
theorem conj_mem_of_closed (hS : IsClosed (S : Set (Matrix n n ℂ))) (hle : S ≤ specialUnitaryGroup n ℂ)
    {h X : Matrix n n ℂ} (hh : h ∈ S) (hX : X ∈ lieAlgebraOf S) : h * X * h⁻¹ ∈ lieAlgebraOf S := by
  have hu := (isUnit_iff_isUnit_det h).1 (isUnit_of_mem_SU (hle hh))
  open scoped Matrix.Norms.Operator in
  exact conj_mem_lieAlgebraOf hh (inv_mem_of_closed hS hle hh) (mul_nonsing_inv _ hu) (nonsing_inv_mul _ hu) hX

attribute [local instance 100] LieRing.ofAssociativeRing in
/-- Such a submonoid's `lieAlgebraOf` is a real Lie algebra under the bracket `X Y - Y X`. -/
theorem lieSubalgebra_of_closed (hS : IsClosed (S : Set (Matrix n n ℂ))) (hle : S ≤ specialUnitaryGroup n ℂ) :
    ∃ L : LieSubalgebra ℝ (Matrix n n ℂ), (L : Set (Matrix n n ℂ)) = lieAlgebraOf S := by
  open scoped Matrix.Norms.Operator in
  exact exists_lieSubalgebra hS fun g hg => by
    rw [← nonsing_inv_eq_ringInverse]; exact inv_mem_of_closed hS hle hg

end General

/-! ## The group of the frames -/

/-- The topological closure of what the walk's three frames generate. -/
def groupOne : Submonoid (Matrix (Fin 2) (Fin 2) ℂ) := (Submonoid.closure {a, x, y}).topologicalClosure

theorem isClosed_groupOne : IsClosed (groupOne : Set (Matrix (Fin 2) (Fin 2) ℂ)) :=
  Submonoid.isClosed_topologicalClosure _

theorem frames_mem_groupOne : a ∈ groupOne ∧ x ∈ groupOne ∧ y ∈ groupOne := by
  have h : ∀ u ∈ ({a, x, y} : Set (Matrix (Fin 2) (Fin 2) ℂ)), u ∈ groupOne := fun u hu =>
    Submonoid.le_topologicalClosure _ (Submonoid.subset_closure hu)
  exact ⟨h a (by simp), h x (by simp), h y (by simp)⟩

/-- `groupOne` lies in `SU(2)`. -/
theorem groupOne_le : groupOne ≤ specialUnitaryGroup (Fin 2) ℂ :=
  Submonoid.topologicalClosure_minimal _ (Submonoid.closure_le.2 (by
    rintro u (rfl | rfl | rfl)
    · exact a_mem_SU
    · exact x_mem_SU
    · exact y_mem_SU)) isCompact_specialUnitaryGroup.isClosed

theorem groupOne_inv {g : Matrix (Fin 2) (Fin 2) ℂ} (hg : g ∈ groupOne) : g⁻¹ ∈ groupOne :=
  inv_mem_of_closed isClosed_groupOne groupOne_le hg

theorem c_mem_groupOne : c ∈ groupOne := by
  rw [← c_conj]
  exact mul_mem (mul_mem frames_mem_groupOne.2.2 frames_mem_groupOne.1) (groupOne_inv frames_mem_groupOne.2.2)

theorem w_mem_groupOne : w ∈ groupOne :=
  mul_mem (mul_mem (mul_mem frames_mem_groupOne.2.2 frames_mem_groupOne.2.1) (groupOne_inv frames_mem_groupOne.2.2))
    frames_mem_groupOne.2.1

/-- **`lieAlgebraOf groupOne` is kept by the conjugations of `groupOne`.** -/
theorem conj_mem_groupOne {h X : Matrix (Fin 2) (Fin 2) ℂ} (hh : h ∈ groupOne) (hX : X ∈ lieAlgebraOf groupOne) :
    h * X * h⁻¹ ∈ lieAlgebraOf groupOne := conj_mem_of_closed isClosed_groupOne groupOne_le hh hX

/-- A real multiple of a member of `lieAlgebraOf` is a member. -/
theorem smul_mem_lieAlgebraOf {n : Type*} [Fintype n] [DecidableEq n] {S : Submonoid (Matrix n n ℂ)} (r : ℝ)
    {X : Matrix n n ℂ} (hX : X ∈ lieAlgebraOf S) : r • X ∈ lieAlgebraOf S := fun t => by
  rw [smul_smul]; exact hX _

/-- **The skew-Hermitian part of `w` is an axis about which `groupOne` holds every turn.** -/
theorem w_axis_mem : w - ((Real.cos (Real.pi / 8) ^ 2 : ℝ) : ℂ) • 1 ∈ lieAlgebraOf groupOne := by
  have h1 : w ≠ 1 := fun h => w_pow_ne_one one_pos (by rw [pow_one, h])
  have h2 : w ≠ -1 := fun h => w_pow_ne_one two_pos (by rw [h, neg_one_sq])
  obtain ⟨φ, N, -, hNt, hN, -, hw⟩ := exists_axis w_mem_SU h1 h2
  have hmem : N ∈ lieAlgebraOf groupOne := fun t =>
    closure_minimal (by rintro _ ⟨n, rfl⟩; exact pow_mem w_mem_groupOne n) isClosed_groupOne
      (exp_mem_closure_powers hN hw (fun n hn => w_pow_ne_one hn) t)
  -- the axis has trace zero, so the half trace of `w` is `cos φ`
  have hcos : (Real.cos φ : ℂ) = ((Real.cos (Real.pi / 8) ^ 2 : ℝ) : ℂ) := by
    have h3 := w_trace
    rw [hw, trace_add, trace_smul, trace_smul, hNt, smul_zero, add_zero, trace_one, Fintype.card_fin] at h3
    rw [cos_sq_pi_div_eight]
    push_cast at h3 ⊢
    simp only [smul_eq_mul] at h3
    linear_combination h3 / 2
  rw [← hcos, hw, add_sub_cancel_left, Complex.coe_smul]
  exact smul_mem_lieAlgebraOf _ hmem

end

end CIRISHolon.Reach
