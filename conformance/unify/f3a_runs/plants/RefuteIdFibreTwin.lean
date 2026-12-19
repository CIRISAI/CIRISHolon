/-
G1(a) TWIN: RefuteIdFibre.lean with the staked idFibre restored. The same refutation script must FAIL here.
This file proves the planted `frame_eq_one_iff` FALSE (closed, no sorry) in its sector `t = (0,0,16)`, where the
frame is `-1`. Its twin `RefuteIdFibreTwin.lean` is this file with the one term restored; the same script must
FAIL there (exit nonzero), so the conviction comes from the term changed and not from the script.
Run from lean/: lake env lean ../conformance/unify/f3a_runs/plants/RefuteIdFibre.lean
-/
import CIRISHolon.ForcedThree
import Mathlib.Data.ZMod.Basic

open CIRISHolon Drive Real Quaternion

def idFibreUnderTest : Finset (ZMod 32 × ZMod 32 × ZMod 32) := {(0, 0, 0), (0, 16, 16), (16, 0, 16), (16, 16, 0)} -- UNPLANTED (the staked idFibre)

theorem frame_0_0_16 : ((frame walkTurn 0 0 16 : (ℍ[ℝ])ˣ) : ℍ[ℝ]) = -1 := by
  have e0 : π * ((0 : ℤ) : ℝ) / 32 = 0 := by simp
  have e1 : π * ((2 * 16 : ℤ) : ℝ) / 32 = π := by push_cast; ring
  simp only [frame, Units.val_mul, walkTurn_val, e0, qrot_zero, one_mul, mul_one]
  rw [e1, qrot_pi]

theorem planted_frame_eq_one_iff_false :
    ¬ ∀ t₁ t₂ t₃ : ℤ,
      (frame walkTurn t₁ t₂ t₃ = 1 ↔ ((t₁ : ZMod 32), (t₂ : ZMod 32), (t₃ : ZMod 32)) ∈ idFibreUnderTest) := by
  intro h
  have h1 := (h 0 0 16).mpr (by decide)
  have h2 := congrArg (fun u : (ℍ[ℝ])ˣ => ((u : ℍ[ℝ])).re) h1
  simp only [frame_0_0_16, Units.val_one] at h2
  norm_num at h2
