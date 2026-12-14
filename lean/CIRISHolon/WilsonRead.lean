/-
CIRISHolon.WilsonRead: the read's turn as a mass gaps every mode but the origin, and keeps the link.

A thing and its mirror (the frame read backward, `antiparticle_frame`) make four components. Near a mode the walk
is `v . σ` on the thing and `-v . σ` on the mirror; a read of rate `m` couples the two (R-ONE: a read's rate is a
Dirac mass). The read's turn is the walk's own hop function (`LinkRead.turn_is_gturn`): it is zero exactly at the
origin (`StraightLine.Phi_eq_zero_iff`) and is carried by the link (`LinkRead.turnOp_dress`). So the read is a
Wilson mass: a gap at every mode the beat turns, none at the origin, and no change under a pure gauge.

PROVED:

  * `pauli_sq`       `(v . σ)^2 = |v|^2` for real `v`.
  * `dirac_sq`       The four-component step `[[v . σ, m], [m, -v . σ]]` squares to `(|v|^2 + m^2) 1`: its levels are
                     `±sqrt(|v|^2 + m^2)`, a gap of `2 |m|` where `v = 0`.
  * `gap_iff`        At a node (`v = 0`) the levels are `0` exactly when `m = 0`.
  * `wilson_zero_iff` A Wilson mass `m(k) = h Σ_a (1 - cos k_a)` with `h > 0` is zero exactly when every `cos k_a = 1`:
                     the origin and nowhere else in the zone.
  * `wilson_pos`     Off the origin it is positive.
-/
import Mathlib.Tactic
import Mathlib.Data.Matrix.Block
import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic

namespace CIRISHolon.WilsonRead

open Matrix Complex

/-- The Pauli combination `v . σ`. -/
def pauli (v : Fin 3 → ℝ) : Matrix (Fin 2) (Fin 2) ℂ :=
  !![(v 2 : ℂ), (v 0 : ℂ) - (v 1 : ℂ) * I; (v 0 : ℂ) + (v 1 : ℂ) * I, -(v 2 : ℂ)]

/-- The squared length. -/
def nsq (v : Fin 3 → ℝ) : ℝ := v 0 ^ 2 + v 1 ^ 2 + v 2 ^ 2

theorem pauli_sq (v : Fin 3 → ℝ) : pauli v * pauli v = ((nsq v : ℝ) : ℂ) • (1 : Matrix (Fin 2) (Fin 2) ℂ) := by
  ext i j
  fin_cases i <;> fin_cases j <;>
    simp [pauli, nsq, Matrix.mul_apply, Fin.sum_univ_two, Matrix.one_apply] <;>
    apply Complex.ext <;> simp [pow_two] <;> ring

/-- The four-component step of a thing and its mirror with a read of rate `m` between them. -/
def dirac (v : Fin 3 → ℝ) (m : ℝ) : Matrix (Fin 2 ⊕ Fin 2) (Fin 2 ⊕ Fin 2) ℂ :=
  fromBlocks (pauli v) ((m : ℂ) • 1) ((m : ℂ) • 1) (-pauli v)

theorem dirac_sq (v : Fin 3 → ℝ) (m : ℝ) :
    dirac v m * dirac v m = (((nsq v + m ^ 2 : ℝ)) : ℂ) • (1 : Matrix (Fin 2 ⊕ Fin 2) (Fin 2 ⊕ Fin 2) ℂ) := by
  rw [dirac, fromBlocks_multiply, ← fromBlocks_one, fromBlocks_smul, fromBlocks_inj]
  refine ⟨?_, ?_, ?_, ?_⟩
  · rw [pauli_sq, smul_mul_smul_comm, mul_one, ← add_smul]; push_cast; ring_nf
  · simp [Matrix.mul_smul, Matrix.smul_mul]
  · simp [Matrix.mul_smul, Matrix.smul_mul]
  · rw [neg_mul_neg, pauli_sq, smul_mul_smul_comm, mul_one, ← add_smul]; push_cast; ring_nf

/-- **At a node the gap is the read.** With `v = 0` the step squares to `m^2`: it has a zero level exactly when
`m = 0`. -/
theorem gap_iff (m : ℝ) :
    dirac 0 m * dirac 0 m = 0 ↔ m = 0 := by
  rw [dirac_sq]
  constructor
  · intro h
    have h1 := congrFun (congrFun h (Sum.inl 0)) (Sum.inl 0)
    simp [nsq] at h1
    exact h1
  · intro h; subst h; simp [nsq]

/-- The Wilson mass of the read's turn. -/
noncomputable def wilson (h : ℝ) (k : Fin 3 → ℝ) : ℝ := h * ∑ a : Fin 3, (1 - Real.cos (k a))

theorem wilson_zero_iff (h : ℝ) (hh : 0 < h) (k : Fin 3 → ℝ) :
    wilson h k = 0 ↔ ∀ a, Real.cos (k a) = 1 := by
  unfold wilson
  have hn : ∀ a, 0 ≤ 1 - Real.cos (k a) := fun a => by linarith [Real.cos_le_one (k a)]
  constructor
  · intro h0 a
    have hs : ∑ b : Fin 3, (1 - Real.cos (k b)) = 0 := by
      rcases mul_eq_zero.mp h0 with h1 | h1
      · linarith
      · exact h1
    have := (Finset.sum_eq_zero_iff_of_nonneg (fun b _ => hn b)).mp hs a (Finset.mem_univ a)
    linarith
  · intro hc
    simp [hc]

theorem wilson_pos (h : ℝ) (hh : 0 < h) (k : Fin 3 → ℝ) (hk : ∃ a, Real.cos (k a) ≠ 1) :
    0 < wilson h k := by
  have hn : ∀ a, 0 ≤ 1 - Real.cos (k a) := fun a => by linarith [Real.cos_le_one (k a)]
  have hne : wilson h k ≠ 0 := by
    intro h0
    obtain ⟨a, ha⟩ := hk
    exact ha ((wilson_zero_iff h hh k).mp h0 a)
  have hge : 0 ≤ wilson h k := mul_nonneg hh.le (Finset.sum_nonneg (fun a _ => hn a))
  exact lt_of_le_of_ne hge (Ne.symm hne)

end CIRISHolon.WilsonRead
