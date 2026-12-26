/-
CIRISHolon.Squares — a repulsion kept as a sum of squares, and what is left out.

The repulsion of two charge clouds is a form that is never negative on a cloud
with itself. The kernel takes it down a column at a time: the cloud with the
largest number of its own gives the column, and the column's square is taken
off. This file proves what that stands on:

* `rest_nonneg` — what is left is never negative on a cloud with itself, so
  the taking never breaks and each square lowers what is left (`rest_le`).
* `rest_small` — where no cloud keeps more than `t` of its own, no two clouds
  keep more than `t` of each other. The bar read on the diagonal is a bound on
  every number that was not formed.

No `sorry`, no new axiom, no `native_decide`.
-/
import Mathlib.Data.Real.Basic
import Mathlib.Algebra.Module.Basic
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.Ring

namespace CIRISHolon.Squares

variable {V : Type*} [AddCommGroup V] [Module ℝ V]

/-- A symmetric form, linear in its first place, never negative on the
    diagonal. -/
structure Push (B : V → V → ℝ) : Prop where
  symm : ∀ x y, B x y = B y x
  add : ∀ x y z, B (x + y) z = B x z + B y z
  smul : ∀ (a : ℝ) x y, B (a • x) y = a * B x y
  nonneg : ∀ x, 0 ≤ B x x

/-- What is left once the column of `e` is taken off as a square. -/
noncomputable def rest (B : V → V → ℝ) (e : V) (x y : V) : ℝ := B x y - B x e * B y e / B e e

theorem push_line {B : V → V → ℝ} (h : Push B) (x e : V) (a : ℝ) :
    B (x + a • e) (x + a • e) = B x x + 2 * a * B x e + a * a * B e e := by
  rw [h.add, h.smul, h.symm x (x + a • e), h.symm e (x + a • e), h.add, h.add, h.smul, h.smul,
    h.symm e x]
  ring

/-- **What is left is never negative on a cloud with itself.** -/
theorem rest_nonneg {B : V → V → ℝ} (h : Push B) {e : V} (he : 0 < B e e) (x : V) :
    0 ≤ rest B e x x := by
  have h1 := h.nonneg (x + (-(B x e / B e e)) • e)
  rw [push_line h] at h1
  have h2 : B x x + 2 * (-(B x e / B e e)) * B x e
      + -(B x e / B e e) * -(B x e / B e e) * B e e = rest B e x x := by
    unfold rest
    field_simp
    ring
  linarith

omit [AddCommGroup V] [Module ℝ V] in
/-- Each square lowers what a cloud keeps of its own. -/
theorem rest_le {B : V → V → ℝ} {e : V} (he : 0 < B e e) (x : V) :
    rest B e x x ≤ B x x := by
  have : 0 ≤ B x e * B x e / B e e := div_nonneg (mul_self_nonneg _) he.le
  unfold rest
  linarith

/-- What is left is a form of the same kind, so the next column goes the same
    way. -/
theorem rest_push {B : V → V → ℝ} (h : Push B) {e : V} (he : 0 < B e e) : Push (rest B e) where
  symm x y := by
    unfold rest
    rw [h.symm x y]
    ring
  add x y z := by
    unfold rest
    rw [h.add, h.add]
    ring
  smul a x y := by
    unfold rest
    rw [h.smul, h.smul]
    ring
  nonneg := rest_nonneg h he

/-- **The bar on the diagonal bounds every number left out.** -/
theorem rest_small {B : V → V → ℝ} (h : Push B) {t : ℝ} {x y : V} (hx : B x x ≤ t)
    (hy : B y y ≤ t) : |B x y| ≤ t := by
  have h1 := h.nonneg (x + (1 : ℝ) • y)
  have h2 := h.nonneg (x + (-1 : ℝ) • y)
  rw [push_line h] at h1 h2
  rw [abs_le]
  constructor <;> linarith

end CIRISHolon.Squares
