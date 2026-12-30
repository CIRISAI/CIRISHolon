/-
CIRISHolon.Sheet — the far pull past its switch, as the pull of even sheets.

Two oxygens pull on each other as `−C/R⁶` at every distance. The pass meets
them to 14 bohr, and a switch lets them go from 12. What the switch leaves out
the kernel adds as a sum over sheets: past 12 bohr the oxygens at one height
stand even across the column. This file proves what that sum stands on. The
variable is `v = 1/R²`, and `t` runs from 0 where the switch opens to 1 where
it ends.

* `slope`     — the sheet's energy is a polynomial `P` in `t` whose slope is the
  integrand: `P (t + e) = P t + e · p t + e² · (a polynomial)`, with no limit
  taken. `P 0 = 0` and `P 1 = v₁/2 − (5/14)(v₁ − v₀)`.
* `no_push_on_itself` — pushes that turn their sign with the height add to
  nothing over any set of masses, so the column never pulls itself along.
* `spline_one`, `spline_place`, `spline_slope` — the three points by which a
  molecule is laid on the grid hold one molecule, at its own height, and the
  pushes read back from them add to nothing for a flat field.

No `sorry`, no new axiom, no `native_decide`.
-/
import Mathlib.Algebra.BigOperators.Ring.Finset
import Mathlib.Algebra.BigOperators.Ring.Multiset
import Mathlib.Algebra.BigOperators.Ring.List
import Mathlib.Algebra.BigOperators.Ring.Nat
import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Data.Real.Basic
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.Ring

namespace CIRISHolon.Sheet

open Finset

/-- The share the switch leaves out, `0` at `t = 0` and `1` at `t = 1`. -/
noncomputable def left (t : ℝ) : ℝ := t ^ 3 * (10 - 15 * t + 6 * t ^ 2)

theorem left_ends : left 0 = 0 ∧ left 1 = 1 := by
  constructor <;> norm_num [left]

/-- The integrand between the switch's ends: `v = v₁ − D t`, times the share. -/
noncomputable def p (v₁ D t : ℝ) : ℝ := (v₁ - D * t) * left t

/-- Its sum from the switch's near end. -/
noncomputable def P (v₁ D t : ℝ) : ℝ :=
  v₁ * (5 / 2 * t ^ 4 - 3 * t ^ 5 + t ^ 6) - D * (2 * t ^ 5 - 5 / 2 * t ^ 6 + 6 / 7 * t ^ 7)

/-- What is left of a step of `e` past its slope: a polynomial, so it goes as
    `e²` and the slope of `P` is `p`. -/
noncomputable def rest (v₁ D t e : ℝ) : ℝ :=
  v₁ * (5 / 2 * (6 * t ^ 2 + 4 * t * e + e ^ 2)
      - 3 * (10 * t ^ 3 + 10 * t ^ 2 * e + 5 * t * e ^ 2 + e ^ 3)
      + (15 * t ^ 4 + 20 * t ^ 3 * e + 15 * t ^ 2 * e ^ 2 + 6 * t * e ^ 3 + e ^ 4))
    - D * (2 * (10 * t ^ 3 + 10 * t ^ 2 * e + 5 * t * e ^ 2 + e ^ 3)
      - 5 / 2 * (15 * t ^ 4 + 20 * t ^ 3 * e + 15 * t ^ 2 * e ^ 2 + 6 * t * e ^ 3 + e ^ 4)
      + 6 / 7 * (21 * t ^ 5 + 35 * t ^ 4 * e + 35 * t ^ 3 * e ^ 2 + 21 * t ^ 2 * e ^ 3
        + 7 * t * e ^ 4 + e ^ 5))

/-- **The push is the energy's slope.** -/
theorem slope (v₁ D t e : ℝ) :
    P v₁ D (t + e) = P v₁ D t + e * p v₁ D t + e ^ 2 * rest v₁ D t e := by
  unfold P p left rest
  ring

theorem ends (v₁ D : ℝ) : P v₁ D 0 = 0 ∧ P v₁ D 1 = v₁ / 2 - 5 / 14 * D := by
  constructor <;> (unfold P; ring)

/-- **A column does not pull itself along.** Whatever the pull `f`, if it turns
    its sign with the height, the pushes over any masses add to nothing. -/
theorem no_push_on_itself {ι : Type*} (s : Finset ι) (m z : ι → ℝ) (f : ℝ → ℝ)
    (odd : ∀ h, f (-h) = -f h) :
    ∑ i ∈ s, ∑ j ∈ s, m i * m j * f (z i - z j) = 0 := by
  have h1 : ∑ i ∈ s, ∑ j ∈ s, m i * m j * f (z i - z j)
      = ∑ i ∈ s, ∑ j ∈ s, m j * m i * f (z j - z i) := Finset.sum_comm
  have h2 : ∑ i ∈ s, ∑ j ∈ s, m j * m i * f (z j - z i)
      = -∑ i ∈ s, ∑ j ∈ s, m i * m j * f (z i - z j) := by
    rw [← Finset.sum_neg_distrib]
    refine Finset.sum_congr rfl fun i _ => ?_
    rw [← Finset.sum_neg_distrib]
    refine Finset.sum_congr rfl fun j _ => ?_
    have : f (z j - z i) = -f (z i - z j) := by rw [← odd]; ring_nf
    rw [this]; ring
  linarith

/-- A molecule at `x`, from −½ to ½ of a step off its nearest grid point, laid
    on that point and its two neighbours. -/
noncomputable def lay (x : ℝ) : ℝ × ℝ × ℝ :=
  (1 / 2 * (1 / 2 - x) ^ 2, 3 / 4 - x ^ 2, 1 / 2 * (1 / 2 + x) ^ 2)

theorem spline_one (x : ℝ) : (lay x).1 + (lay x).2.1 + (lay x).2.2 = 1 := by
  unfold lay; ring

theorem spline_place (x : ℝ) : -(lay x).1 + (lay x).2.2 = x := by
  unfold lay; ring

/-- The three points' slopes, by which a push is read back. -/
noncomputable def slopes (x : ℝ) : ℝ × ℝ × ℝ := (x - 1 / 2, -(2 * x), x + 1 / 2)

theorem spline_slope (x : ℝ) :
    (slopes x).1 + (slopes x).2.1 + (slopes x).2.2 = 0 ∧
      -(slopes x).1 + (slopes x).2.2 = 1 := by
  unfold slopes; constructor <;> ring

/-- The slopes are the laying's own, with no limit taken. -/
theorem slopes_own (x e : ℝ) :
    (lay (x + e)).1 = (lay x).1 + e * (slopes x).1 + e ^ 2 / 2 ∧
      (lay (x + e)).2.1 = (lay x).2.1 + e * (slopes x).2.1 - e ^ 2 ∧
      (lay (x + e)).2.2 = (lay x).2.2 + e * (slopes x).2.2 + e ^ 2 / 2 := by
  unfold lay slopes; refine ⟨?_, ?_, ?_⟩ <;> ring

end CIRISHolon.Sheet
