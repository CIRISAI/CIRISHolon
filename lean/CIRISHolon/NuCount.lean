/-
CIRISHolon.NuCount: how many light states the rule's rows hold, and what "with the read" means.

NU-ORBITS reads the third orbit's member against the read (`12 - 6 sqrt 3`) as the third read in antimatter's order;
`NuOrder.third_both_matter` reads both members of the third orbit in matter's order. This file decides it from the files.

PROVED.

  The image is a pattern of the walk.
  * `image_same_turn`      Every quantity read from the frame's trace (the turn `omega`, hence the period) is the same at the
                           image momentum `(k1, -k2, k3)` (`NuOrbits.fromTrace_even`): the member against the read is a
                           returning pattern of the walk with the third's period, moving the other way
                           (`NuOrbits.middle_speed_flips`). In the first orbit the same statement gives the heavy state and
                           the lightest, both states.

  The count.
  * `four_light`           The rows' finite masses are `1`, `4`, `12 - 6 sqrt 3`, `12 + 6 sqrt 3`, each positive, no two
                           equal; the fifth row has `g = 0`, the heavy state.
  * `four_sum`             Their sum is `29` times the lightest; the rule's three, `17 + 6 sqrt 3`.

  The naming of the line.
  * `naming_invariant`     With the read moving at `d = +-1` along its line, `g = 1 - v d`; renaming the line (`v -> -v`,
                           `d -> -d`) leaves `g` unchanged.
  * `heavy_iff`            `g = 0` exactly when `v = d`: the heavy state moves the read's way in either naming.
  * `with_is_heavy_side`   The third member with `g = 1 - 3^(-1/2)` moves the heavy state's way in either naming
                           (`v d > 0`), the member with `g = 1 + 3^(-1/2)` the other way. "With the read" is the heavy
                           state's side: a statement about the pattern, not a name of the line.

VERDICT. Four light states: the member against the read is a returning pattern of the walk (`image_same_turn`) with its
own finite mass (`four_light`), as both members of the first orbit are states. NU-ORBITS's "not a fourth species. Three
orbits, three light states" does not follow from its theorems; its theorem `rule_image_third` is a statement about values.
-/
import Mathlib.Analysis.Real.Sqrt
import Mathlib.Tactic
import CIRISHolon.Locks
import CIRISHolon.NuOrbits
import CIRISHolon.NuMember

namespace CIRISHolon.NuCount

open CIRISHolon

/-! ## 1. The image is a pattern of the walk -/

theorem image_same_turn {Ω : ℝ → ℝ → ℝ → ℝ} (h : NuOrbits.FromTrace Ω) (k₁ k₂ k₃ : ℝ) :
    Ω k₁ (-k₂) k₃ = Ω k₁ k₂ k₃ :=
  NuOrbits.fromTrace_even h k₁ k₂ k₃

/-! ## 2. The count -/

theorem four_light :
    Locks.ruleMass (-1) = 1 ∧ Locks.ruleMass 0 = 4 ∧
    Locks.ruleMass (-(1 / Real.sqrt 3)) = 12 - 6 * Real.sqrt 3 ∧
    Locks.ruleMass (1 / Real.sqrt 3) = 12 + 6 * Real.sqrt 3 ∧
    0 < 12 - 6 * Real.sqrt 3 ∧
    (1 : ℝ) ≠ 12 - 6 * Real.sqrt 3 ∧ (4 : ℝ) ≠ 12 - 6 * Real.sqrt 3 ∧
    (1 : ℝ) ≠ 12 + 6 * Real.sqrt 3 ∧ (4 : ℝ) ≠ 12 + 6 * Real.sqrt 3 ∧
    12 - 6 * Real.sqrt 3 ≠ 12 + 6 * Real.sqrt 3 ∧
    1 - NuOrbits.Row.fastWith.v = 0 := by
  have hs : Real.sqrt 3 ^ 2 = 3 := Real.sq_sqrt (by norm_num)
  have h0 : 0 ≤ Real.sqrt 3 := Real.sqrt_nonneg 3
  have lo : (1.7 : ℝ) < Real.sqrt 3 := by nlinarith
  have hi : Real.sqrt 3 < (1.8 : ℝ) := by nlinarith
  refine ⟨Locks.rule_lightest, Locks.rule_second, NuMember.rule_against_third, Locks.rule_third, by linarith,
    by intro h; linarith, by intro h; linarith, by intro h; linarith, by intro h; linarith, by intro h; linarith,
    NuOrbits.heavy_g_zero⟩

theorem four_sum :
    (1 : ℝ) + 4 + (12 - 6 * Real.sqrt 3) + (12 + 6 * Real.sqrt 3) = 29 ∧
    (1 : ℝ) + 4 + (12 + 6 * Real.sqrt 3) = 17 + 6 * Real.sqrt 3 := by
  constructor <;> ring

/-! ## 3. The naming of the line -/

/-- `g` for a pattern at `v` under a read moving at `d` along the line. -/
def g (v d : ℝ) : ℝ := 1 - v * d

theorem naming_invariant (v d : ℝ) : g (-v) (-d) = g v d := by unfold g; ring

theorem heavy_iff (v d : ℝ) (hd : d = 1 ∨ d = -1) : g v d = 0 ↔ v = d := by
  unfold g
  rcases hd with rfl | rfl
  · constructor <;> intro h <;> linarith
  · constructor <;> intro h <;> linarith

theorem with_is_heavy_side (d : ℝ) (hd : d = 1 ∨ d = -1) :
    g (d / Real.sqrt 3) d = 1 - 1 / Real.sqrt 3 ∧ 0 < (d / Real.sqrt 3) * d ∧
    g (-d / Real.sqrt 3) d = 1 + 1 / Real.sqrt 3 ∧ (-d / Real.sqrt 3) * d < 0 := by
  have h3 : (0 : ℝ) < Real.sqrt 3 := Real.sqrt_pos.mpr (by norm_num)
  have hdd : d * d = 1 := by rcases hd with rfl | rfl <;> norm_num
  unfold g
  refine ⟨?_, ?_, ?_, ?_⟩
  · field_simp; nlinarith [hdd]
  · rw [div_mul_eq_mul_div, hdd]; positivity
  · field_simp; nlinarith [hdd]
  · rw [div_mul_eq_mul_div, neg_mul, hdd]; have : (0 : ℝ) < 1 / Real.sqrt 3 := by positivity
    rw [neg_div]; linarith

end CIRISHolon.NuCount
