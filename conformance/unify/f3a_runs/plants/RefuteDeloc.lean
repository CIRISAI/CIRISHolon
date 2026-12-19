/-
G1(g) plant (draft 4), checked before the freeze. The planted fault: `delocal_frame_turn_iff` with `z ∧` dropped from
its right side. This file proves the planted statement FALSE (closed, no sorry) in its sector: a nonzero contact
(`z` false) that reaches every mode, at `m = (1,1,1)`, where the right side holds and the left fails because
`frameZ (0,0,0) ≠ frameZ (1,0,0)`. Its twin `RefuteDelocTwin.lean` is this file with the one term restored; the same
script must FAIL there (exit nonzero), so the conviction comes from the term changed and not from the script.
Run from lean/: lake env lean ../conformance/unify/f3a_runs/plants/RefuteDeloc.lean
-/
import CIRISHolon.ForcedThree
import Mathlib.Data.ZMod.Basic
open CIRISHolon Drive Real Quaternion

abbrev Z3 := ZMod 32 × ZMod 32 × ZMod 32
noncomputable def frameZ (t : Z3) : (ℍ[ℝ])ˣ :=
  frame walkTurn (t.1.val : ℤ) (t.2.1.val : ℤ) (t.2.2.val : ℤ)

theorem frameZ_axis1_re (j : ℕ) (hj : j < 32) :
    ((frameZ ((j : ZMod 32), 0, 0) : (ℍ[ℝ])ˣ) : ℍ[ℝ]).re = cos (π * j / 16) := by
  have hv : ((j : ZMod 32)).val = j := ZMod.val_natCast_of_lt hj
  have e0 : π * ((0 : ℤ) : ℝ) / 32 = 0 := by simp
  have e2 : π * ((2 * 0 : ℤ) : ℝ) / 32 = 0 := by simp
  simp only [frameZ, hv, ZMod.val_zero, Nat.cast_zero, frame, Units.val_mul, walkTurn_val, e0, e2, qrot_zero,
    one_mul, mul_one, qrot_add]
  rw [qrot_x]
  show cos _ = _
  congr 1; push_cast; ring

theorem frameZ_three_distinct :
    frameZ (0, 0, 0) ≠ frameZ (1, 0, 0) ∧ frameZ (0, 0, 0) ≠ frameZ (2, 0, 0) ∧
      frameZ (1, 0, 0) ≠ frameZ (2, 0, 0) := by
  have r0 := frameZ_axis1_re 0 (by norm_num)
  have r1 := frameZ_axis1_re 1 (by norm_num)
  have r2 := frameZ_axis1_re 2 (by norm_num)
  simp only [Nat.cast_zero, Nat.cast_one, Nat.cast_ofNat] at r0 r1 r2
  have hinj : ∀ a b : ℝ, 0 ≤ a → a ≤ π → 0 ≤ b → b ≤ π → cos a = cos b → a = b :=
    fun a b ha ha' hb hb' h => Real.injOn_cos ⟨ha, ha'⟩ ⟨hb, hb'⟩ h
  have hp := Real.pi_pos
  refine ⟨fun h => ?_, fun h => ?_, fun h => ?_⟩
  · have := congrArg (fun u : (ℍ[ℝ])ˣ => ((u : ℍ[ℝ])).re) h
    simp only [r0, r1] at this
    have := hinj _ _ (by positivity) (by nlinarith) (by positivity) (by nlinarith) this
    nlinarith
  · have := congrArg (fun u : (ℍ[ℝ])ˣ => ((u : ℍ[ℝ])).re) h
    simp only [r0, r2] at this
    have := hinj _ _ (by positivity) (by nlinarith) (by positivity) (by nlinarith) this
    nlinarith
  · have := congrArg (fun u : (ℍ[ℝ])ˣ => ((u : ℍ[ℝ])).re) h
    simp only [r1, r2] at this
    have := hinj _ _ (by positivity) (by nlinarith) (by positivity) (by nlinarith) this
    nlinarith

noncomputable def drivenZ (m : ℤ × ℤ × ℤ) (k : Z3) : (ℍ[ℝ])ˣ :=
  driven walkTurn m.1 m.2.1 m.2.2 (k.1.val : ℤ) (k.2.1.val : ℤ) (k.2.2.val : ℤ)

theorem planted_delocal_false :
    ¬ ∀ (Reach : Z3 → Z3 → Prop) (z : Prop),
      (z → ∀ k k' : Z3, Reach k k' ↔ k' = k) →
      (¬ z → ∀ k : Z3, ∃ u : Z3, ∀ k' : Z3, k' ≠ u → Reach k k') → ∀ m : ℤ × ℤ × ℤ,
      ((∀ k k' : Z3, Reach k k' → frameZ k' = drivenZ m k) ↔
        ((m.1 : ZMod 32), (m.2.1 : ZMod 32), (m.2.2 : ZMod 32)) = (1, 1, 1)) := by -- PLANTED
  intro h
  have H := (h (fun _ _ => True) False (fun hf => hf.elim) (fun _ _ => ⟨0, fun _ _ => trivial⟩) (1, 1, 1)).mpr
    (by decide) 0
  exact frameZ_three_distinct.1 ((H (0, 0, 0) trivial).trans (H (1, 0, 0) trivial).symm)
