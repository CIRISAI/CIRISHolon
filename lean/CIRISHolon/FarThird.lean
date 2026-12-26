/-
CIRISHolon.FarThird — what three far clouds do that no two show.

Two molecules far apart pull because their electrons' flicker is shared. The
kernel holds that pull as `−C6/R⁶`. Three molecules share it as well, and what
the three share past their pairs has one formula, with one number, `C9`. This
file proves where the number comes from, so that nothing is left to choose:

* `root_third`   — a cloud's rest energy goes with `√(1 − x)`, `x` the coupling.
  Its second and third looks are `−x²/8` and `−x³/16`, and the rest is of order
  four.
* `pair_has_none` — the third look walks three steps from cloud to cloud and
  comes home. Among two clouds there is no such walk, so a pair shows nothing.
* `flat`          — three sides close into a triangle, so the squares of their
  three angles' cosines add to one less twice their product.
* `walk_home`     — the walk round a triangle, with the field of a dipole on each
  side, is `−3·(1 + 3·cos·cos·cos)`, whatever the triangle.
* `c9_of_c6`      — so the third look's number is `¾·α·C6`, with the cloud's
  bending `α` and the pair's own `C6`.

No `sorry`, no new axiom, no `native_decide`.
-/
import Mathlib.Algebra.BigOperators.Fin
import Mathlib.Data.Real.Basic
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.LinearCombination
import Mathlib.Tactic.Ring

namespace CIRISHolon.FarThird

open Finset

/-- **The looks of a root**: the square of `1 − x/2 − x²/8 − x³/16` is `1 − x` up
    to a rest of order four, written out. -/
theorem root_third (x : ℝ) :
    (1 - x / 2 - x ^ 2 / 8 - x ^ 3 / 16) ^ 2
      = 1 - x + x ^ 4 * (5 / 64 + x / 64 + x ^ 2 / 256) := by
  ring

/-- A walk of three steps among clouds: from `i` to `j`, to `k`, and home. -/
def home {ι : Type*} [Fintype ι] (w : ι → ι → ι → ℝ) : ℝ := ∑ i, ∑ j, ∑ k, w i j k

/-- **Two clouds have no such walk.** A step from a cloud to itself is nothing,
    and three steps among two clouds always hold one. -/
theorem pair_has_none (w : Fin 2 → Fin 2 → Fin 2 → ℝ)
    (h : ∀ i j k, i = j ∨ j = k ∨ k = i → w i j k = 0) : home w = 0 := by
  unfold home
  refine Finset.sum_eq_zero fun i _ => Finset.sum_eq_zero fun j _ =>
    Finset.sum_eq_zero fun k _ => h i j k ?_
  fin_cases i <;> fin_cases j <;> fin_cases k <;> simp

/-- The product of two arrows. -/
def dot (u v : Fin 3 → ℝ) : ℝ := ∑ a, u a * v a

/-- **Three sides that close are flat**: with `u + v + w = 0`, the squares of the
    three products, each over its two sides, add as the triangle's cosines do. -/
theorem flat (u v w : Fin 3 → ℝ) (h : ∀ a, u a + v a + w a = 0) :
    dot u u * dot v w ^ 2 + dot v v * dot w u ^ 2 + dot w w * dot u v ^ 2
      = dot u u * dot v v * dot w w + 2 * (dot u v * dot v w * dot w u) := by
  have hw : ∀ a, w a = -(u a + v a) := fun a => by linarith [h a]
  simp only [dot, Fin.sum_univ_three, hw]
  ring

/-- The field of a dipole along the side `u`, times the cube of the side: three
    times the side's own line less the plain turn. `p` stands for one over the
    side's square. -/
def field (u : Fin 3 → ℝ) (p : ℝ) (a b : Fin 3) : ℝ :=
  3 * (u a * u b) * p - if a = b then 1 else 0

/-- The walk round the triangle: the three fields one after another, and home. -/
def round (u v w : Fin 3 → ℝ) (p q r : ℝ) : ℝ :=
  ∑ a, ∑ b, ∑ c, field u p a b * field v q b c * field w r c a

/-- The walk in the products of the sides alone. -/
theorem round_in_products (u v w : Fin 3 → ℝ) (p q r : ℝ) :
    round u v w p q r
      = 27 * (p * q * r) * (dot u v * dot v w * dot w u)
        - 9 * (p * q * dot u v ^ 2 + q * r * dot v w ^ 2 + r * p * dot w u ^ 2)
        + 3 * (p * dot u u + q * dot v v + r * dot w w) - 3 := by
  simp only [round, field, dot, Fin.sum_univ_three]
  simp only [Fin.isValue, if_true, Fin.reduceEq, if_false]
  ring

/-- The product of the cosines of the triangle's three angles. Each angle opens
    between one side and the next one turned back. -/
noncomputable def turns (u v w : Fin 3 → ℝ) : ℝ :=
  -(dot u v * dot v w * dot w u) / (dot u u * dot v v * dot w w)

/-- **The walk round any triangle** is `−3·(1 + 3·cos·cos·cos)`. -/
theorem walk_home (u v w : Fin 3 → ℝ) (h : ∀ a, u a + v a + w a = 0)
    (hu : dot u u ≠ 0) (hv : dot v v ≠ 0) (hw : dot w w ≠ 0) :
    round u v w (1 / dot u u) (1 / dot v v) (1 / dot w w) = -3 * (1 + 3 * turns u v w) := by
  have f := flat u v w h
  rw [round_in_products, turns]
  generalize dot u u = U at *
  generalize dot v v = V at *
  generalize dot w w = W at *
  generalize dot u v = a at *
  generalize dot v w = b at *
  generalize dot w u = c at *
  field_simp
  linear_combination (-9 * (U * V * W) ^ 3) * f

/-- **The third look's number.** A cloud that bends by `α` and rests at the rate
    `ω` gives a pair the second look, `C6 = 12·(ω/16)·α²`, for two walks go out
    and home and each is `6`; and it gives three the third, `C9 = 18·(ω/32)·α³`,
    for six walks go round and each is `3·(1 + 3·cos·cos·cos)`. So `C9` is
    `¾·α·C6`, and the rate leaves. -/
theorem c9_of_c6 (ω α C6 C9 : ℝ) (h6 : C6 = 12 * (ω / 16) * α ^ 2)
    (h9 : C9 = 18 * (ω / 32) * α ^ 3) : C9 = 3 / 4 * α * C6 := by
  rw [h6, h9]; ring

end CIRISHolon.FarThird
