/-
CIRISHolon.ChipLimits: why two of the GPU's channels cannot carry the drive's signature
(campaign 133, ARRAY-DRIVE-1; the records are on branch `omega/array-drive1-run`).

Each theorem is short. Its content is in its premise, which is a fact about the chip, stated as a hypothesis:

  1. Clock and power control. The SMs run from one clock and one supply controller, so every SM reads the same
     value at the same time (`h : ∀ x t, r x t = c t`). Then every SM crosses any threshold at the same time: the
     onset is the same everywhere, there is no order by distance, and no pace can be read. And a dynamics that
     treats every site alike, driven by an input that is the same everywhere, stays the same everywhere: a uniform
     drive cannot make a front.

  2. Scheduling and memory order. An SM can read only its neighbours, and a read that does not wait returns the
     neighbour's value at the current step or an earlier one. Then whatever the schedule, the value at a site after
     `t` steps depends only on starting values within `t` sites. A race can spoil values; it cannot carry anything
     faster than the lattice's own cone, so it cannot show a faster region that the lattice does not already have.
     What it does depend on is when each SM gets to read, which is set by how much work each SM carries.
-/
import Mathlib.Data.Real.Basic
import Mathlib.Tactic

namespace CIRISHolon.ChipLimits

/-! ## 1. One clock: the same reading everywhere -/

/-- If every SM's reading is the chip's common value, any two SMs read alike at every time. -/
theorem uniform_reading {ι : Type*} (r : ι → ℕ → ℝ) (c : ℕ → ℝ) (h : ∀ x t, r x t = c t)
    (x y : ι) (t : ℕ) : r x t = r y t := by
  rw [h x t, h y t]

/-- ... so the times at which a reading passes any threshold are the same set at every SM: the onset is the same
    everywhere and cannot be ordered by distance. -/
theorem uniform_onset {ι : Type*} (r : ι → ℕ → ℝ) (c : ℕ → ℝ) (h : ∀ x t, r x t = c t)
    (θ : ℝ) (x y : ι) : {t | θ < r x t} = {t | θ < r y t} := by
  ext t; simp only [Set.mem_setOf_eq, h]

/-- A step that treats every site alike (commutes with the shift `τ`), applied to a state that is the same at every
    site, gives a state that is the same at every site: a uniform input cannot make a front. -/
theorem uniform_stays_uniform {α : Type*} (τ Φ : α → α) (hcomm : ∀ s, Φ (τ s) = τ (Φ s))
    (s : α) (hs : τ s = s) : τ (Φ s) = Φ s := by
  rw [← hcomm, hs]

/-- The same over any number of steps. -/
theorem uniform_stays_uniform_iter {α : Type*} (τ Φ : α → α) (hcomm : ∀ s, Φ (τ s) = τ (Φ s))
    (s : α) (hs : τ s = s) (n : ℕ) : τ (Φ^[n] s) = Φ^[n] s := by
  induction n with
  | zero => simpa using hs
  | succ n ih => rw [Function.iterate_succ_apply', uniform_stays_uniform τ Φ hcomm _ ih]

/-! ## 2. Reads only from neighbours, stale or not: the cone holds under any schedule -/

/-- `Dep t p q`: after `t` steps the value at site `p` may depend on the starting value at site `q`. A site keeps
    its own value, or reads a neighbour's value from any earlier step `s ≤ t` (a fresh read is `s = t`, a stale read
    `s < t`). -/
inductive Dep : ℕ → ℤ → ℤ → Prop
  | start (p : ℤ) : Dep 0 p p
  | keep {t : ℕ} {p q : ℤ} : Dep t p q → Dep (t + 1) p q
  | fromLeft {t s : ℕ} {p q : ℤ} : s ≤ t → Dep s (p - 1) q → Dep (t + 1) p q
  | fromRight {t s : ℕ} {p q : ℤ} : s ≤ t → Dep s (p + 1) q → Dep (t + 1) p q

/-- Whatever the schedule, after `t` steps a site depends only on starting values within `t` sites. -/
theorem cone {t : ℕ} {p q : ℤ} (h : Dep t p q) : p - t ≤ q ∧ q ≤ p + t := by
  induction h with
  | start p => simp
  | keep _ ih => constructor <;> push_cast <;> omega
  | fromLeft hs _ ih => obtain ⟨h1, h2⟩ := ih; constructor <;> push_cast <;> omega
  | fromRight hs _ ih => obtain ⟨h1, h2⟩ := ih; constructor <;> push_cast <;> omega

/-- Stale reads never widen the cone: a site that reads every neighbour fresh already reaches the whole cone, and
    the cone bound holds for every schedule. -/
theorem fresh_reaches (t : ℕ) (p : ℤ) : Dep t p (p - t) := by
  induction t generalizing p with
  | zero => simpa using Dep.start p
  | succ t ih =>
    have h := ih (p - 1)
    have e : p - 1 - (t : ℤ) = p - ((t + 1 : ℕ) : ℤ) := by push_cast; ring
    rw [e] at h
    exact Dep.fromLeft (le_refl t) h

end CIRISHolon.ChipLimits
