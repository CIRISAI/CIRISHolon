/-
G1(d) TWIN: RefuteClosed.lean with the staked third component restored. The same refutation script must FAIL here.
`cos (phi t₂)` exchanged in the third component. This file proves the planted closed form FALSE (closed, no sorry)
at `t = (0,16,0)` (in the sector `t₂` with `sin (phi t₂) ≠ cos (phi t₂)`, which holds `t₂ = 1` and `t₂ = 16`; 16 is
taken because the frame there is exactly `-1`), where the third component is `0` and the planted form says `-1`.
Its twin `RefuteClosedTwin.lean` restores the one term; the same script must FAIL there.
Run from lean/: lake env lean ../conformance/unify/f3a_runs/plants/RefuteClosed.lean
-/
import CIRISHolon.ForcedThree
import Mathlib.Data.ZMod.Basic

open CIRISHolon Drive Real Quaternion

noncomputable def phi (t : ℤ) : ℝ := π * t / 16

theorem frame_0_16_0 : ((frame walkTurn 0 16 0 : (ℍ[ℝ])ˣ) : ℍ[ℝ]) = -1 := by
  have e0 : π * ((0 : ℤ) : ℝ) / 32 = 0 := by simp
  have e2 : π * ((2 * 0 : ℤ) : ℝ) / 32 = 0 := by simp
  have e1 : π * ((16 : ℤ) : ℝ) / 32 = π / 2 := by push_cast; ring
  simp only [frame, Units.val_mul, walkTurn_val, e0, e2, qrot_zero, one_mul, mul_one, e1]
  rw [qrot_add, add_halves, qrot_pi]

theorem planted_frame_walk_closed_false :
    ¬ ∀ t₁ t₂ t₃ : ℤ,
      ((frame walkTurn t₁ t₂ t₃ : (ℍ[ℝ])ˣ) : ℍ[ℝ]) =
        QuaternionAlgebra.mk (cos (phi t₃) * cos (phi t₂) * cos (phi t₁))
          (cos (phi t₃) * cos (phi t₂) * sin (phi t₁)) (cos (phi t₃) * sin (phi t₂)) (sin (phi t₃)) := by -- UNPLANTED (the staked form)
  intro h
  have h1 := congrArg QuaternionAlgebra.imJ (h 0 16 0)
  have p0 : phi 0 = 0 := by simp [phi]
  have p16 : phi 16 = π := by simp only [phi]; push_cast; ring
  rw [frame_0_16_0, p0, p16] at h1
  norm_num at h1
