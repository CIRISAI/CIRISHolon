/-
CIRISHolon.Reach: what the walk's frames reach, for one thing and for two in contact.

One thing is a two-component pattern, and a frame of the walk turns it. Three frames of the 32-grid are enough: `a`, a
half-turn about axis 1, `x`, an eighth-turn about axis 3, and `y`, a quarter-turn about axis 2 (`ReachFrames`). Two
things have in addition the contact `K g = exp (-i g σ₃ ⊗ σ₃)`, the read's reversible form (`ReachBrackets`).

PROVED.

  1. `reach_one`            The topological closure of what `a`, `x` and `y` generate is the special unitary group
                            `SU(2)`: every turn of one thing is a limit of products of the three frames.
  2. `reach_two`            For every `g` with `sin (2g) ≠ 0`, the topological closure of what `a`, `x`, `y` on each
                            thing and `K g` generate is the special unitary group on `ℂ² ⊗ ℂ²`, `SU(4)`.
     `reach_two_armE`       At `g = π/4`, the record's exact arm.

The path of the proof: a word in the frames never returns (`ReachOrder`), so the closure holds every turn about its
axis (`ReachClosure`); conjugates and brackets give all three directions for one thing and, through the contact, all
fifteen for two (`ReachBrackets`); the rank theorem then gives the whole group (`ReachGroups`). In the record both
statements are citations: the closed subgroups of `SU(2)`, and Brylinski and Brylinski (2002), Theorem 4.1. Here each
is a proof with no hypothesis past `sin (2g) ≠ 0`.

LIMITS.

  * These are statements about groups of matrices. The class names `NC^1` and `BQP` are the record's citations
    (Barrington 1989; Ablayev, Moore and Pollett 2002; Brylinski and Brylinski 2002), and no theorem here names a class.
  * Density says every member of the group is a limit of products of the generators. It gives no count of how many
    frames a given accuracy takes.
  * The contact strength `g` is the record's parameter; nothing here derives it.
  * Which frame acts at which step, and on which thing, is chosen from outside the walk.

CREDIT. Barrington (1989) and Ablayev, Moore and Pollett (2002) for the programs; Brylinski and Brylinski (2002) for
universality from one entangling gate, a convergent finding; the anonymous author of `constantterm/gln` for the rank
theorem; Mathlib for the rest.
-/
import CIRISHolon.ReachGroups

namespace CIRISHolon.Reach

open Matrix Complex CIRISHolon.PalindromeCJWW Science.QuantumControl
open scoped Kronecker

noncomputable section

attribute [local instance 100] LieRing.ofAssociativeRing

/-! ## One thing -/

theorem lieSpan_axes :
    LieSubalgebra.lieSpan ℝ (Matrix (Fin 2) (Fin 2) ℂ) {I • σ₁, I • σ₂, I • σ₃} = su (Fin 2) := by
  apply le_antisymm
  · refine LieSubalgebra.lieSpan_le.2 fun X hX => ?_
    have h : X ∈ (su (Fin 2)).toSubmodule := by rw [← span_axes]; exact Submodule.subset_span hX
    exact h
  · intro M hM
    have h : M ∈ Submodule.span ℝ {I • σ₁, I • σ₂, I • σ₃} := by rw [span_axes]; exact hM
    exact (Submodule.span_le (p := (LieSubalgebra.lieSpan ℝ _ {I • σ₁, I • σ₂, I • σ₃}).toSubmodule)).2
      LieSubalgebra.subset_lieSpan h

/-- **What the walk's three frames reach on one thing is all of `SU(2)`.** -/
theorem reach_one :
    (Submonoid.closure {a, x, y}).topologicalClosure = Matrix.specialUnitaryGroup (Fin 2) ℂ :=
  eq_SU_of_lieSpan groupOne_le (by
    rintro X (rfl | rfl | rfl)
    · exact axes_mem_groupOne.1
    · exact axes_mem_groupOne.2.1
    · exact axes_mem_groupOne.2.2) lieSpan_axes

/-! ## Two things -/

/-- The seven generators for two things: each frame on each thing, and the contact. -/
def generatorsTwo (g : ℝ) : Set (Matrix (Fin 2 × Fin 2) (Fin 2 × Fin 2) ℂ) :=
  {a ⊗ₖ 1, x ⊗ₖ 1, y ⊗ₖ 1, 1 ⊗ₖ a, 1 ⊗ₖ x, 1 ⊗ₖ y, K g}

/-- The topological closure of what they generate. -/
def groupTwo (g : ℝ) : Submonoid (Matrix (Fin 2 × Fin 2) (Fin 2 × Fin 2) ℂ) :=
  (Submonoid.closure (generatorsTwo g)).topologicalClosure

/-- A matrix on the first thing. -/
def onFirst : Matrix (Fin 2) (Fin 2) ℂ →+* Matrix (Fin 2 × Fin 2) (Fin 2 × Fin 2) ℂ where
  toFun A := A ⊗ₖ 1
  map_one' := one_kronecker_one
  map_mul' A B := by rw [← mul_kronecker_mul, one_mul]
  map_zero' := zero_kronecker _
  map_add' A B := add_kronecker _ _ _

/-- A matrix on the second thing. -/
def onSecond : Matrix (Fin 2) (Fin 2) ℂ →+* Matrix (Fin 2 × Fin 2) (Fin 2 × Fin 2) ℂ where
  toFun A := 1 ⊗ₖ A
  map_one' := one_kronecker_one
  map_mul' A B := by rw [← mul_kronecker_mul, one_mul]
  map_zero' := kronecker_zero _
  map_add' A B := kronecker_add _ _ _

theorem continuous_onFirst : Continuous onFirst :=
  continuous_matrix fun i j => (continuous_id.matrix_elem i.1 j.1).mul continuous_const
theorem continuous_onSecond : Continuous onSecond :=
  continuous_matrix fun i j => continuous_const.mul (continuous_id.matrix_elem i.2 j.2)

/-- A unitary matrix of determinant 1 on one thing is one on the pair. -/
theorem kron_mem_SU {A B : Matrix (Fin 2) (Fin 2) ℂ} (hA : A ∈ specialUnitaryGroup (Fin 2) ℂ)
    (hB : B ∈ specialUnitaryGroup (Fin 2) ℂ) : A ⊗ₖ B ∈ specialUnitaryGroup (Fin 2 × Fin 2) ℂ := by
  obtain ⟨hA1, hA2⟩ := mem_specialUnitaryGroup_iff.1 hA
  obtain ⟨hB1, hB2⟩ := mem_specialUnitaryGroup_iff.1 hB
  rw [mem_specialUnitaryGroup_iff, mem_unitaryGroup_iff, star_eq_conjTranspose, conjTranspose_kronecker,
    ← mul_kronecker_mul, ← star_eq_conjTranspose, ← star_eq_conjTranspose, mem_unitaryGroup_iff.1 hA1,
    mem_unitaryGroup_iff.1 hB1, one_kronecker_one, det_kronecker, hA2, hB2, one_pow, one_mul]
  exact ⟨rfl, rfl⟩

theorem isClosed_groupTwo (g : ℝ) : IsClosed (groupTwo g : Set (Matrix (Fin 2 × Fin 2) (Fin 2 × Fin 2) ℂ)) :=
  Submonoid.isClosed_topologicalClosure _

theorem generatorsTwo_subset (g : ℝ) : generatorsTwo g ⊆ groupTwo g := fun _ hu =>
  Submonoid.le_topologicalClosure _ (Submonoid.subset_closure hu)

theorem groupTwo_le (g : ℝ) : groupTwo g ≤ specialUnitaryGroup (Fin 2 × Fin 2) ℂ :=
  Submonoid.topologicalClosure_minimal _ (Submonoid.closure_le.2 (by
    rintro u (rfl | rfl | rfl | rfl | rfl | rfl | rfl)
    · exact kron_mem_SU a_mem_SU (one_mem _)
    · exact kron_mem_SU x_mem_SU (one_mem _)
    · exact kron_mem_SU y_mem_SU (one_mem _)
    · exact kron_mem_SU (one_mem _) a_mem_SU
    · exact kron_mem_SU (one_mem _) x_mem_SU
    · exact kron_mem_SU (one_mem _) y_mem_SU
    · exact K_mem_SU g)) isCompact_specialUnitaryGroup.isClosed

/-- What the frames reach on one thing, they reach on that thing of the pair. -/
theorem onFirst_mem {g : ℝ} {u : Matrix (Fin 2) (Fin 2) ℂ} (hu : u ∈ groupOne) : onFirst u ∈ groupTwo g := by
  have h : groupOne ≤ (groupTwo g).comap onFirst := by
    refine Submonoid.topologicalClosure_minimal _ (Submonoid.closure_le.2 ?_)
      ((isClosed_groupTwo g).preimage continuous_onFirst)
    rintro u (rfl | rfl | rfl) <;> exact generatorsTwo_subset g (by simp [generatorsTwo, onFirst])
  exact h hu

theorem onSecond_mem {g : ℝ} {u : Matrix (Fin 2) (Fin 2) ℂ} (hu : u ∈ groupOne) : onSecond u ∈ groupTwo g := by
  have h : groupOne ≤ (groupTwo g).comap onSecond := by
    refine Submonoid.topologicalClosure_minimal _ (Submonoid.closure_le.2 ?_)
      ((isClosed_groupTwo g).preimage continuous_onSecond)
    rintro u (rfl | rfl | rfl) <;> exact generatorsTwo_subset g (by simp [generatorsTwo, onSecond])
  exact h hu

/-- A continuous ring map carries the exponential to the exponential. -/
theorem map_exp_ring (f : Matrix (Fin 2) (Fin 2) ℂ →+* Matrix (Fin 2 × Fin 2) (Fin 2 × Fin 2) ℂ) (hf : Continuous f)
    (X : Matrix (Fin 2) (Fin 2) ℂ) : f (NormedSpace.exp X) = NormedSpace.exp (f X) := by
  open scoped Matrix.Norms.Operator in
  exact NormedSpace.map_exp f hf X

/-- **The local directions are directions of the pair's group.** -/
theorem localDirs_subset (g : ℝ) : localDirs ⊆ lieAlgebraOf (groupTwo g) := by
  have hax : ∀ j : Fin 4, j ≠ 0 → I • pauli j ∈ lieAlgebraOf groupOne := by
    intro j hj
    fin_cases j
    · exact absurd rfl hj
    · exact axes_mem_groupOne.1
    · exact axes_mem_groupOne.2.1
    · exact axes_mem_groupOne.2.2
  rintro _ ⟨j, hj, rfl | rfl⟩ t
  · have h : t • dir (j, 0) = onFirst (t • (I • pauli j)) := by
      change _ = (t • (I • pauli j)) ⊗ₖ 1
      rw [smul_kronecker, smul_kronecker]; rfl
    rw [h, ← map_exp_ring _ continuous_onFirst]
    exact onFirst_mem (hax j hj t)
  · have h : t • dir (0, j) = onSecond (t • (I • pauli j)) := by
      change _ = 1 ⊗ₖ (t • (I • pauli j))
      rw [kronecker_smul, kronecker_smul]; rfl
    rw [h, ← map_exp_ring _ continuous_onSecond]
    exact onSecond_mem (hax j hj t)

/-- So are their conjugates by the contact. -/
theorem directions_subset_group (g : ℝ) : directions g ⊆ lieAlgebraOf (groupTwo g) := by
  rintro _ (hX | ⟨X, hX, rfl⟩)
  · exact localDirs_subset g hX
  · exact conj_mem_of_closed (isClosed_groupTwo g) (groupTwo_le g)
      (generatorsTwo_subset g (by simp [generatorsTwo])) (localDirs_subset g hX)

/-- **What the walk's frames and one contact reach on two things is all of `SU(4)`**, for every contact strength `g`
with `sin (2g) ≠ 0`. -/
theorem reach_two (g : ℝ) (hg : Real.sin (2 * g) ≠ 0) :
    (Submonoid.closure ({a ⊗ₖ 1, x ⊗ₖ 1, y ⊗ₖ 1, 1 ⊗ₖ a, 1 ⊗ₖ x, 1 ⊗ₖ y, K g} :
      Set (Matrix (Fin 2 × Fin 2) (Fin 2 × Fin 2) ℂ))).topologicalClosure =
      Matrix.specialUnitaryGroup (Fin 2 × Fin 2) ℂ :=
  eq_SU_of_lieSpan (groupTwo_le g) (directions_subset_group g) (lieSpan_directions hg)

/-- **The record's exact arm, `g = π/4`.** -/
theorem reach_two_armE :
    (Submonoid.closure ({a ⊗ₖ 1, x ⊗ₖ 1, y ⊗ₖ 1, 1 ⊗ₖ a, 1 ⊗ₖ x, 1 ⊗ₖ y, K (Real.pi / 4)} :
      Set (Matrix (Fin 2 × Fin 2) (Fin 2 × Fin 2) ℂ))).topologicalClosure =
      Matrix.specialUnitaryGroup (Fin 2 × Fin 2) ℂ :=
  reach_two _ (by
    rw [show 2 * (Real.pi / 4) = Real.pi / 2 by ring, Real.sin_pi_div_two]; exact one_ne_zero)

end

end CIRISHolon.Reach
