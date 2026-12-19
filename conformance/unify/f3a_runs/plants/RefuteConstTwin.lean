/-
G1(b) TWIN: RefuteConst.lean with the staked signKicks restored. The same refutation script must FAIL here.
`((0,16,16),(1,1,-1))`. This file proves the planted `constant_kick_iff` FALSE (closed, no sorry) in its sector
`k = 0`, where `frame (0,16,0) = -1` must equal `driven (1,1,-1) 0 = 1`. Its twin `RefuteConstTwin.lean` restores
the one term; the same script must FAIL there.
Run from lean/: lake env lean ../conformance/unify/f3a_runs/plants/RefuteConst.lean
-/
import CIRISHolon.ForcedThree
import Mathlib.Data.ZMod.Basic

open CIRISHolon Drive Real Quaternion

def signKicksUnderTest : Finset ((ZMod 32 × ZMod 32 × ZMod 32) × (ZMod 32 × ZMod 32 × ZMod 32)) :=
  {((0, 0, 0), (1, 1, 1)), ((0, 16, 16), (1, 1, -1)), ((16, 0, 16), (1, -1, -1)), ((16, 16, 0), (1, -1, 1))} -- UNPLANTED (the staked signKicks)

theorem frame_0_16_0 : ((frame walkTurn 0 16 0 : (ℍ[ℝ])ˣ) : ℍ[ℝ]) = -1 := by
  have e0 : π * ((0 : ℤ) : ℝ) / 32 = 0 := by simp
  have e2 : π * ((2 * 0 : ℤ) : ℝ) / 32 = 0 := by simp
  have e1 : π * ((16 : ℤ) : ℝ) / 32 = π / 2 := by push_cast; ring
  simp only [frame, Units.val_mul, walkTurn_val, e0, e2, qrot_zero, one_mul, mul_one, e1]
  rw [qrot_add, add_halves, qrot_pi]

theorem driven_zero_mode : driven walkTurn 1 1 (-1) 0 0 0 = 1 := by
  have h0 : ∀ a, walkTurn a 0 = 1 := fun a => turn_zero walk_adds a
  simp [driven, h0]

theorem planted_constant_kick_iff_false :
    ¬ ∀ s₁ s₂ s₃ m₁ m₂ m₃ : ℤ,
      ((∀ k₁ k₂ k₃ : ℤ,
          frame walkTurn (k₁ + s₁) (k₂ + s₂) (k₃ + s₃) = driven walkTurn m₁ m₂ m₃ k₁ k₂ k₃) ↔
        (((s₁ : ZMod 32), (s₂ : ZMod 32), (s₃ : ZMod 32)),
          ((m₁ : ZMod 32), (m₂ : ZMod 32), (m₃ : ZMod 32))) ∈ signKicksUnderTest) := by
  intro h
  have h1 := (h 0 16 0 1 1 (-1)).mpr (by decide) 0 0 0
  simp only [zero_add, driven_zero_mode] at h1
  have h2 := congrArg (fun u : (ℍ[ℝ])ˣ => ((u : ℍ[ℝ])).re) h1
  simp only [frame_0_16_0, Units.val_one] at h2
  norm_num at h2
