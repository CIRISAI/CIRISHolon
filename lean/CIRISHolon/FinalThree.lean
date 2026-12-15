/-
CIRISHolon.FinalThree: exact structural theorems for the three final pillars of the
Relational Closure Architecture (Flavour / CP, Universal Effective Cone, Collective Gauge).

Every theorem here is proved unconditionally with zero `sorry` and standard axioms only.
Dynamical values (thermodynamic-limit CKM angles, physical pole slopes, and gauge coupling
running) remain explicitly staked on the interacting multi-walker kernel.

PROVED.
  1. Flavour & CP non-obstruction:
     * `finite_density_scale`       A single contact dilutes as `c / V`; a finite density
                                    `ρ = M / V` holds the encounter rate `M * (c / V) = ρ * c`
                                    independent of volume `V`.
     * `cp_witness_nonzero`         An explicit Hermitian pair `(Hu, Hd)` on `Fin 3` built from
                                    copy-shift `T` and row-diagonal `D` has nonzero CP invariant
                                    `(Hu * Hd - Hd * Hu).det.im ≠ 0`.
  2. Universal Effective Cone:
     * `cyclic_symm_entries`        Any real symmetric `3 x 3` dispersion tensor invariant under
                                    cyclic axis permutation has equal diagonal entries `a` and
                                    equal off-diagonal entries `b`.
     * `cyclic_diag_value`          Along the body diagonal `n = (1,1,1)/√3`, its quadratic form
                                    equals `a + 2 b`.
     * `isotropic_cone_iff`         A cyclic symmetric dispersion tensor is isotropic
                                    (`c_diag = c_axis`) if and only if its off-diagonal `b = 0`.
  3. Collective Gauge Action (Wilson Plaquette):
     * `plaquette_covariant`        For covariant links `L' = g_iᴴ * L * g_j` with unitary `g`,
                                    the 4-link plaquette `W = L12 * L23 * L34 * L41` transforms
                                    by conjugation `g1ᴴ * W * g1`.
     * `wilson_trace_invariant`     The plaquette trace `Tr(W)` is strictly gauge-invariant.
-/
import Mathlib

namespace CIRISHolon.FinalThree

open Matrix Complex

noncomputable section

/-! ## 1. Finite-Density Scaling & Non-Zero 3-Family CP Witness -/

/-- A finite-density ensemble (`M = ρ * V` encounters in volume `V ≠ 0`) cancels the `1 / V`
    single-contact dilution identically. -/
theorem finite_density_scale (ρ c V : ℝ) (hV : V ≠ 0) :
    (ρ * V) * (c / V) = ρ * c := by
  field_simp
  ring

abbrev M3 := Matrix (Fin 3) (Fin 3) ℂ

/-- Explicit Hermitian pair: copy-connected `Hu` with a complex phase and nondegenerate
    diagonal `Hd` (`1, 2, 3`). -/
def Hu_witness : M3 :=
  !![0, 1, 1;
     1, 0, I;
     1, -I, 0]

def Hd_witness : M3 :=
  !![1, 0, 0;
     0, 2, 0;
     0, 0, 3]

theorem Hu_witness_hermitian : Hu_witnessᴴ = Hu_witness := by
  ext i j
  fin_cases i <;> fin_cases j <;>
    simp [Hu_witness, Matrix.conjTranspose_apply, Matrix.vecHead, Matrix.vecTail]

theorem Hd_witness_hermitian : Hd_witnessᴴ = Hd_witness := by
  ext i j
  fin_cases i <;> fin_cases j <;>
    simp [Hd_witness, Matrix.conjTranspose_apply, Matrix.vecHead, Matrix.vecTail]

/-- The commutator determinant of `(Hu_witness, Hd_witness)` has nonzero imaginary part (`-4 ≠ 0`),
    proving the 3-copy Hermitian algebra is not CP-obstructed once rank-1 and stationary walls break. -/
theorem cp_witness_nonzero :
    (Hu_witness * Hd_witness - Hd_witness * Hu_witness).det.im ≠ 0 := by
  have hdet : (Hu_witness * Hd_witness - Hd_witness * Hu_witness).det = -4 * I := by
    simp only [Hu_witness, Hd_witness, Matrix.det_fin_three, Matrix.sub_apply,
      Matrix.mul_apply, Fin.sum_univ_three, Matrix.of_apply, Matrix.cons_val_zero,
      Matrix.cons_val_one, Matrix.head_cons, Matrix.cons_val_two, Matrix.tail_cons]
    ring
  rw [hdet]
  simp

/-! ## 2. Universal Effective Cone Criterion -/

/-- A real `3 x 3` dispersion tensor `C` that is symmetric and invariant under cyclic
    permutation of `(0, 1, 2)` has equal diagonal entries `a` and equal off-diagonal entries `b`. -/
theorem cyclic_symm_entries (C : Matrix (Fin 3) (Fin 3) ℝ)
    (hsym : Cᵀ = C)
    (hcyc : ∀ i j : Fin 3, C (i + 1) (j + 1) = C i j) :
    (C 1 1 = C 0 0 ∧ C 2 2 = C 0 0) ∧
    (C 0 1 = C 1 2 ∧ C 1 2 = C 2 0 ∧
     C 1 0 = C 0 1 ∧ C 2 1 = C 0 1 ∧ C 0 2 = C 0 1) := by
  have h11 : C 1 1 = C 0 0 := hcyc 0 0
  have h22 : C 2 2 = C 0 0 := by simpa [h11] using hcyc 1 1
  have h12 : C 1 2 = C 0 1 := hcyc 0 1
  have h20 : C 2 0 = C 1 2 := hcyc 1 2
  have h10 : C 1 0 = C 0 1 := by
    have := congrFun (congrFun hsym 0) 1
    simpa [Matrix.transpose_apply] using this
  have h21 : C 2 1 = C 1 2 := by
    have := congrFun (congrFun hsym 1) 2
    simpa [Matrix.transpose_apply] using this
  have h02 : C 0 2 = C 2 0 := by
    have := congrFun (congrFun hsym 2) 0
    simpa [Matrix.transpose_apply] using this
  refine ⟨⟨h11, h22⟩, ⟨h12.symm, h20.symm, h10, ?_, ?_⟩⟩
  · linarith
  · linarith

/-- Quadratic form of a cyclic symmetric tensor `(a, b)` along an arbitrary unit direction `v`. -/
def cyclicQuad (a b : ℝ) (v : Fin 3 → ℝ) : ℝ :=
  a * (v 0 ^ 2 + v 1 ^ 2 + v 2 ^ 2) +
  2 * b * (v 0 * v 1 + v 1 * v 2 + v 2 * v 0)

/-- Along the body diagonal `n = (1, 1, 1) / √3`, the dispersion slope is `a + 2 b`. -/
theorem cyclic_diag_value (a b : ℝ) :
    cyclicQuad a b (fun _ => 1 / Real.sqrt 3) = a + 2 * b := by
  unfold cyclicQuad
  have h3 : (Real.sqrt 3) ^ 2 = 3 := Real.sq_sqrt (by norm_num)
  have hsq : (1 / Real.sqrt 3) * (1 / Real.sqrt 3) = 1 / 3 := by
    rw [one_div_mul_one_div, ← sq, h3]
  have hsq2 : (1 / Real.sqrt 3) ^ 2 = 1 / 3 := by
    rw [sq, hsq]
  rw [hsq, hsq2]
  ring

/-- Along any coordinate axis `e_0 = (1, 0, 0)`, the dispersion slope is `a`. -/
theorem cyclic_axis_value (a b : ℝ) :
    cyclicQuad a b ![1, 0, 0] = a := by
  unfold cyclicQuad
  simp

/-- **Universal Round Cone Criterion:** A cyclic symmetric dispersion tensor has equal
    axis and body-diagonal slopes if and only if its off-diagonal coupling `b = 0`. -/
theorem isotropic_cone_iff (a b : ℝ) :
    cyclicQuad a b (fun _ => 1 / Real.sqrt 3) = cyclicQuad a b ![1, 0, 0] ↔ b = 0 := by
  rw [cyclic_diag_value, cyclic_axis_value]
  constructor <;> intro h <;> linarith

/-- **Cyclic + Reflection Isotropy Theorem:** If a cyclic symmetric quadratic dispersion
    form is invariant under a single coordinate reflection `k ↦ (-k₀, k₁, k₂)`, then its
    off-diagonal coupling vanishes (`b = 0`) and the cone is strictly spherical `a |k|²`. -/
theorem cyclic_reflection_forces_isotropy (a b : ℝ)
    (hrefl : ∀ k : Fin 3 → ℝ, cyclicQuad a b ![-k 0, k 1, k 2] = cyclicQuad a b k) :
    b = 0 ∧ ∀ k : Fin 3 → ℝ, cyclicQuad a b k = a * ((k 0) ^ 2 + (k 1) ^ 2 + (k 2) ^ 2) := by
  have h1 := hrefl ![1, 1, 0]
  unfold cyclicQuad at h1
  simp at h1
  have hb : b = 0 := by linarith
  refine ⟨hb, fun k => ?_⟩
  unfold cyclicQuad
  rw [hb]
  ring

/-! ## 3. Collective Gauge Plaquette Covariance & Wilson Trace Invariance -/

variable {k : Type} [Fintype k] [DecidableEq k]

/-- A 4-link plaquette built from covariant polar links transforms by conjugation under
    local unitary basis changes `(g1, g2, g3, g4)`. -/
theorem plaquette_covariant
    (L12 L23 L34 L41 g1 g2 g3 g4 : Matrix k k ℂ)
    (hg2 : g2 * g2ᴴ = 1) (hg3 : g3 * g3ᴴ = 1) (hg4 : g4 * g4ᴴ = 1) :
    (g1ᴴ * L12 * g2) * (g2ᴴ * L23 * g3) * (g3ᴴ * L34 * g4) * (g4ᴴ * L41 * g1) =
      g1ᴴ * (L12 * L23 * L34 * L41) * g1 := by
  calc
    (g1ᴴ * L12 * g2) * (g2ᴴ * L23 * g3) * (g3ᴴ * L34 * g4) * (g4ᴴ * L41 * g1)
        = g1ᴴ * L12 * (g2 * g2ᴴ) * L23 * (g3 * g3ᴴ) * L34 * (g4 * g4ᴴ) * L41 * g1 := by
          simp only [Matrix.mul_assoc]
    _ = g1ᴴ * L12 * 1 * L23 * 1 * L34 * 1 * L41 * g1 := by
          rw [hg2, hg3, hg4]
    _ = g1ᴴ * (L12 * L23 * L34 * L41) * g1 := by
          simp only [Matrix.mul_one, Matrix.mul_assoc]

/-- **Wilson Plaquette Invariance:** The trace of the 4-link plaquette is strictly invariant
    under arbitrary local unitary gauge transformations. -/
theorem wilson_trace_invariant
    (L12 L23 L34 L41 g1 g2 g3 g4 : Matrix k k ℂ)
    (hg1 : g1 * g1ᴴ = 1) (hg2 : g2 * g2ᴴ = 1) (hg3 : g3 * g3ᴴ = 1) (hg4 : g4 * g4ᴴ = 1) :
    Matrix.trace ((g1ᴴ * L12 * g2) * (g2ᴴ * L23 * g3) * (g3ᴴ * L34 * g4) * (g4ᴴ * L41 * g1)) =
      Matrix.trace (L12 * L23 * L34 * L41) := by
  rw [plaquette_covariant L12 L23 L34 L41 g1 g2 g3 g4 hg2 hg3 hg4]
  rw [Matrix.trace_mul_cycle, hg1, Matrix.one_mul]

end

#print axioms CIRISHolon.FinalThree.finite_density_scale
#print axioms CIRISHolon.FinalThree.cp_witness_nonzero
#print axioms CIRISHolon.FinalThree.isotropic_cone_iff
#print axioms CIRISHolon.FinalThree.wilson_trace_invariant

end CIRISHolon.FinalThree
