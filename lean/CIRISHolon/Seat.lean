/-
CIRISHolon.Seat — a charge that sits between the nuclei.

The wider space puts a water's negative charge on a seat up the bisector, off
the oxygen. No nucleus stands there, so the walk has to give the push on the
seat to the three nuclei. This file proves the rule the kernel uses: the seat
is a weighted place of the nuclei, `S = Σ c i • x i` with weights that add to
one, and each nucleus takes its weight's share of the push. Nothing is lost:

* `sum_kept`   — the shares add to the push.
* `kept`       — one law for every reading that is linear in the place and in
  the push: the shares read at the nuclei give what the push gives at the seat.
* `turning_kept` — so the turning about any point is the same.
* `work_kept`    — so the work is the same, with the seat's own velocity.
* `water`      — the kernel's three weights, `1 − 2w`, `w`, `w`.
* `alone`      — with weights that do not add to one, some push is lost or made.

No `sorry`, no new axiom, no `native_decide`.
-/
import Mathlib.Algebra.BigOperators.Fin
import Mathlib.Algebra.Module.BigOperators
import Mathlib.Algebra.Module.LinearMap.Basic
import Mathlib.Data.Real.Basic
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.Ring

namespace CIRISHolon.Seat

open Finset

variable {ι V W U : Type*} [Fintype ι]
variable [AddCommGroup V] [Module ℝ V] [AddCommGroup W] [Module ℝ W]
variable [AddCommGroup U] [Module ℝ U]

/-- The seat: a place between the nuclei, by weights. -/
def seat (c : ι → ℝ) (x : ι → V) : V := ∑ i, c i • x i

/-- What nucleus `i` takes of a push on the seat. -/
def share (c : ι → ℝ) (F : W) (i : ι) : W := c i • F

/-- **The shares add to the push**, for weights that add to one. -/
theorem sum_kept (c : ι → ℝ) (hc : ∑ i, c i = 1) (F : W) : ∑ i, share c F i = F := by
  unfold share
  rw [← Finset.sum_smul, hc, one_smul]

/-- A reading with its push held: linear in the place. -/
def held (B : V →ₗ[ℝ] W →ₗ[ℝ] U) (F : W) : V →ₗ[ℝ] U where
  toFun v := B v F
  map_add' u v := by show B (u + v) F = B u F + B v F; rw [map_add, LinearMap.add_apply]
  map_smul' r v := by show B (r • v) F = r • B v F; rw [map_smul, LinearMap.smul_apply]

/-- **One law for every reading** that is linear in the place and in the push:
    the shares at the nuclei read as the push at the seat. The weights need not
    add to one for this. -/
theorem kept (B : V →ₗ[ℝ] W →ₗ[ℝ] U) (c : ι → ℝ) (x : ι → V) (F : W) :
    ∑ i, B (x i) (share c F i) = B (seat c x) F := by
  have h : B (seat c x) F = held B F (∑ i, c i • x i) := rfl
  rw [h, map_sum]
  refine Finset.sum_congr rfl fun i _ => ?_
  rw [map_smul, share, map_smul]
  rfl

/-- **The turning about any point is the same.** `B` is the turning, linear in
    the arm and in the push; `o` is the point. -/
theorem turning_kept (B : V →ₗ[ℝ] W →ₗ[ℝ] U) (c : ι → ℝ) (hc : ∑ i, c i = 1)
    (x : ι → V) (o : V) (F : W) :
    ∑ i, B (x i - o) (share c F i) = B (seat c x - o) F := by
  have h : ∑ i, B (x i - o) (share c F i)
      = ∑ i, B (x i) (share c F i) - B o (∑ i, share c F i) := by
    rw [map_sum (B o), ← Finset.sum_sub_distrib]
    refine Finset.sum_congr rfl fun i _ => ?_
    rw [map_sub, LinearMap.sub_apply]
  rw [h, kept, sum_kept c hc, map_sub, LinearMap.sub_apply]

/-- **The work is the same.** `B` pairs a velocity with a push; the seat moves
    by the nuclei's velocities under the same weights. -/
theorem work_kept (B : V →ₗ[ℝ] W →ₗ[ℝ] U) (c : ι → ℝ) (v : ι → V) (F : W) :
    ∑ i, B (v i) (share c F i) = B (∑ i, c i • v i) F := kept B c v F

/-- The kernel's weights for a water: the oxygen, then the two hydrogens. -/
def weights (w : ℝ) : Fin 3 → ℝ := ![1 - 2 * w, w, w]

theorem water (w : ℝ) : ∑ i, weights w i = 1 := by
  simp [weights, Fin.sum_univ_three]
  ring

/-- **The weights have to add to one**: with any other sum a push of one comes
    back as that sum, and not as one. -/
theorem alone (c : ι → ℝ) (h : ∑ i, share c (1 : ℝ) i = 1) : ∑ i, c i = 1 := by
  simpa [share] using h

/-- **What the seat does to the dipole.** Two hydrogens of charge `q` at the
    height `a` up the bisector and `−2q` at the seat's height `d` hold
    `2 q (a − d)`. A seat above the oxygen asks a larger charge for the same
    dipole. -/
theorem dipole (q a d : ℝ) : q * a + q * a + (-(2 * q)) * d = 2 * q * (a - d) := by ring

theorem larger_charge (p a d : ℝ) (hp : 0 < p) (hd : 0 < d) (hda : d < a) :
    p / (2 * a) < p / (2 * (a - d)) := by
  apply div_lt_div_of_pos_left hp
  · linarith
  · linarith

end CIRISHolon.Seat
