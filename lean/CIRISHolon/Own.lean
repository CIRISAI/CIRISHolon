/-
CIRISHolon.Own — every own square comes off, and a pair stands on its own.

Under the seventh law the near third is a square form `B` in what a water gathers
of its partners, `v j` of the partner `j`. The square of the whole gathering holds
each partner's own square as well, and a pair is solved by itself. So every own
square comes off: `E s = ½ (B (Σ v j) (Σ v j) − Σ B (v j) (v j))`. `V` is any real
module and `B` any symmetric bilinear form on it:

* `third_eq`  — what is left is the sum over the pairs of partners of `B (v j) (v k)`.
* `none`      — a water with no partner has none of it.
* `one`       — with one partner it is zero, so a pair reads its own function alone.
* `two`       — with two partners it is `B (v j) (v k)` alone.
* `three`     — with three it is their three products, and no more.
* `own_eq`    — where `C − D` comes off for `C`, the pair's own square `D` stays, half
  of it a partner, beside the same sum over the pairs.
* `own_one`   — so one partner leaves half of `D (v j) (v j)`.
* `own_third` — and three waters less their pairs are blind to `D`: the pair's own
  numbers leave the solved thirds as they are.

No `sorry`, no new axiom, no `native_decide`.
-/
import Mathlib.Algebra.BigOperators.Ring.Finset
import Mathlib.Algebra.BigOperators.Ring.Multiset
import Mathlib.Algebra.BigOperators.Ring.List
import Mathlib.Algebra.BigOperators.Ring.Nat
import Mathlib.Algebra.Module.LinearMap.Basic
import Mathlib.Data.Finset.Prod
import Mathlib.Data.Real.Basic
import Mathlib.LinearAlgebra.BilinearMap
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.Ring

namespace CIRISHolon.Own

open Finset

variable {V ι : Type*} [AddCommGroup V] [Module ℝ V]

/-- The near third of one water: half of the square of its whole gathering, less half
    of what comes off for each partner alone, `T`. -/
noncomputable def near (B T : V →ₗ[ℝ] V →ₗ[ℝ] ℝ) (v : ι → V) (s : Finset ι) : ℝ :=
  1 / 2 * B (∑ j ∈ s, v j) (∑ j ∈ s, v j) - 1 / 2 * ∑ j ∈ s, T (v j) (v j)

/-- The square of a sum is the sum over every two of its terms, in both orders. -/
theorem square (B : V →ₗ[ℝ] V →ₗ[ℝ] ℝ) (v : ι → V) (s : Finset ι) :
    B (∑ j ∈ s, v j) (∑ j ∈ s, v j) = ∑ j ∈ s, ∑ k ∈ s, B (v j) (v k) := by
  rw [map_sum B, LinearMap.sum_apply]
  exact Finset.sum_congr rfl fun j _ => map_sum _ _ _

/-- A water with no partner has no near third. -/
theorem none (B T : V →ₗ[ℝ] V →ₗ[ℝ] ℝ) (v : ι → V) : near B T v ∅ = 0 := by
  simp [near]

/-- **With one partner the near third is zero.** -/
theorem one (B : V →ₗ[ℝ] V →ₗ[ℝ] ℝ) (v : ι → V) (j : ι) : near B B v {j} = 0 := by
  simp [near]

variable [LinearOrder ι]

/-- The pairs of partners, each once. -/
def pairs (s : Finset ι) : Finset (ι × ι) := (s ×ˢ s).filter fun p => p.1 < p.2

/-- **What is left is the sum over the pairs of partners.** Half of the square of the
    sum less half of the own squares is `B (v j) (v k)` over `j < k`. -/
theorem third_eq (B : V →ₗ[ℝ] V →ₗ[ℝ] ℝ) (h : ∀ x y, B x y = B y x) (v : ι → V)
    (s : Finset ι) : near B B v s = ∑ p ∈ pairs s, B (v p.1) (v p.2) := by
  have split : ∀ p ∈ s ×ˢ s, B (v p.1) (v p.2)
      = (if p.1 < p.2 then B (v p.1) (v p.2) else 0)
        + (if p.2 < p.1 then B (v p.1) (v p.2) else 0)
        + (if p.1 = p.2 then B (v p.1) (v p.2) else 0) := fun p _ => by
    rcases lt_trichotomy p.1 p.2 with l | e | g
    · simp [l, l.ne, l.le.not_gt]
    · simp [e]
    · simp [g, g.ne', g.le.not_gt]
  have other : ∑ p ∈ s ×ˢ s, (if p.2 < p.1 then B (v p.1) (v p.2) else 0)
      = ∑ p ∈ s ×ˢ s, (if p.1 < p.2 then B (v p.1) (v p.2) else 0) := by
    rw [Finset.sum_product, Finset.sum_product_right]
    exact Finset.sum_congr rfl fun j _ => Finset.sum_congr rfl fun k _ => by
      simp only [h (v j) (v k)]
  have own : ∑ p ∈ s ×ˢ s, (if p.1 = p.2 then B (v p.1) (v p.2) else 0)
      = ∑ j ∈ s, B (v j) (v j) := by
    rw [Finset.sum_product]
    refine Finset.sum_congr rfl fun j hj => ?_
    simp [Finset.sum_ite_eq, hj]
  have all : B (∑ j ∈ s, v j) (∑ j ∈ s, v j)
      = 2 * ∑ p ∈ pairs s, B (v p.1) (v p.2) + ∑ j ∈ s, B (v j) (v j) := by
    rw [square, ← Finset.sum_product' s s fun j k => B (v j) (v k),
      Finset.sum_congr rfl split, Finset.sum_add_distrib, Finset.sum_add_distrib, other, own,
      pairs, Finset.sum_filter]
    ring
  rw [near, all]; ring

/-- **With two partners it is their one product.** -/
theorem two (B : V →ₗ[ℝ] V →ₗ[ℝ] ℝ) (h : ∀ x y, B x y = B y x) (v : ι → V) {j k : ι}
    (hjk : j ≠ k) : near B B v {j, k} = B (v j) (v k) := by
  rw [near, Finset.sum_pair hjk, Finset.sum_pair hjk]
  simp only [map_add, LinearMap.add_apply, h (v k) (v j)]
  ring

/-- **With three it is their three products**, and nothing of three partners at once. -/
theorem three (B : V →ₗ[ℝ] V →ₗ[ℝ] ℝ) (h : ∀ x y, B x y = B y x) (v : ι → V) {i j k : ι}
    (hij : i ≠ j) (hik : i ≠ k) (hjk : j ≠ k) :
    near B B v {i, j, k} = B (v i) (v j) + B (v i) (v k) + B (v j) (v k) := by
  have hi : i ∉ ({j, k} : Finset ι) := by simp [hij, hik]
  rw [near, Finset.sum_insert hi, Finset.sum_insert hi, Finset.sum_pair hjk,
    Finset.sum_pair hjk]
  simp only [map_add, LinearMap.add_apply, h (v k) (v j), h (v j) (v i), h (v k) (v i)]
  ring

omit [LinearOrder ι] in
/-- Where `C − D` comes off for `C`, half of each partner's own `D` stays. -/
theorem own_near (C D : V →ₗ[ℝ] V →ₗ[ℝ] ℝ) (v : ι → V) (s : Finset ι) :
    near C (C - D) v s = near C C v s + 1 / 2 * ∑ j ∈ s, D (v j) (v j) := by
  simp only [near, LinearMap.sub_apply, Finset.sum_sub_distrib]; ring

/-- **The law's near third**: the products of the pairs of partners by `C`, and half of
    each partner's own square by `D`. -/
theorem own_eq (C D : V →ₗ[ℝ] V →ₗ[ℝ] ℝ) (h : ∀ x y, C x y = C y x) (v : ι → V)
    (s : Finset ι) : near C (C - D) v s
      = ∑ p ∈ pairs s, C (v p.1) (v p.2) + 1 / 2 * ∑ j ∈ s, D (v j) (v j) := by
  rw [own_near, third_eq C h]

omit [LinearOrder ι] in
/-- **One partner leaves half of the pair's own square**, and no number of `C`. -/
theorem own_one (C D : V →ₗ[ℝ] V →ₗ[ℝ] ℝ) (v : ι → V) (j : ι) :
    near C (C - D) v {j} = 1 / 2 * D (v j) (v j) := by
  rw [own_near, one, Finset.sum_singleton, zero_add]

omit [LinearOrder ι] in
/-- **A solved third is blind to the pair's own square.** What a water gathers of two
    partners less what it gathers of each alone is `C (v j) (v k)`, whatever `D` is. -/
theorem own_third (C D : V →ₗ[ℝ] V →ₗ[ℝ] ℝ) (h : ∀ x y, C x y = C y x) (v : ι → V)
    [DecidableEq ι] {j k : ι} (hjk : j ≠ k) :
    near C (C - D) v {j, k} - near C (C - D) v {j} - near C (C - D) v {k}
      = C (v j) (v k) := by
  rw [own_one, own_one, near, Finset.sum_pair hjk, Finset.sum_pair hjk]
  simp only [map_add, LinearMap.add_apply, LinearMap.sub_apply, h (v k) (v j)]
  ring

end CIRISHolon.Own
