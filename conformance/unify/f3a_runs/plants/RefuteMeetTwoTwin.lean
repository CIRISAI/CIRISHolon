/-
G1(c) TWIN: RefuteMeetTwo.lean with the staked bound `3 ≤` restored. The same refutation script must FAIL here.
place of `3 ≤`. This file proves the planted statement FALSE (closed, no sorry) at `X = ZMod 2`, `ι` one point, the
plane waves `χ p x = (-1)^(p x)`, and `A = δ(x, y) · (-2)` (the constant contact `W = -1`, the swap): every pair mode
goes to exactly one pair mode (the other one of its total, block `-4`) while `A ≠ 0`. The sector: pair modes of one
total. Its twin `RefuteMeetTwoTwin.lean` restores `3 ≤`; the same script must FAIL there.
The definitions `Pairing`, `meetGenPos` and `meetGenKernel` are copied verbatim from F3aSignatures.lean.
Run from lean/: lake env lean ../conformance/unify/f3a_runs/plants/RefuteMeetTwo.lean
-/
import Mathlib.Data.ZMod.Basic
import Mathlib.Data.Matrix.Basic
import Mathlib.Data.Complex.Basic
import Mathlib.Algebra.BigOperators.Fin

structure Pairing (X : Type*) [AddCommGroup X] [Fintype X] [DecidableEq X] where
  χ : X → X → ℂ
  add_right : ∀ p x y, χ p (x + y) = χ p x * χ p y
  add_left : ∀ p q x, χ (p + q) x = χ p x * χ q x
  orth : ∀ p, ∑ x, χ p x = if p = 0 then (Fintype.card X : ℂ) else 0

def chi2 (p x : ZMod 2) : ℂ := if p = 1 ∧ x = 1 then -1 else 1

theorem sum_z2 {M : Type*} [AddCommMonoid M] (f : ZMod 2 → M) : ∑ x, f x = f 0 + f 1 := Fin.sum_univ_two f

def P2 : Pairing (ZMod 2) where
  χ := chi2
  add_right := by intro p x y; fin_cases p <;> fin_cases x <;> fin_cases y <;> simp [chi2]
  add_left := by intro p q x; fin_cases p <;> fin_cases q <;> fin_cases x <;> simp [chi2]
  orth := by intro p; fin_cases p <;> simp [sum_z2, chi2]

variable {X : Type*} [AddCommGroup X] [Fintype X] [DecidableEq X]
variable {ι : Type*} [Fintype ι] [DecidableEq ι]

noncomputable def meetGenPos (A : X → X → Matrix ι ι ℂ) (x y : X × X) : Matrix ι ι ℂ :=
  (if x = y then 1 else 0) + (if x.1 = x.2 ∧ y.1 = y.2 then A x.1 y.1 else 0)

noncomputable def meetGenKernel (P : Pairing X) (A : X → X → Matrix ι ι ℂ) (p' p : X × X) :
    Matrix ι ι ℂ :=
  ∑ x : X × X, ∑ y : X × X,
    (P.χ (-p'.1) x.1 * P.χ (-p'.2) x.2 * P.χ p.1 y.1 * P.χ p.2 y.2) • meetGenPos A x y

noncomputable def Aswap : ZMod 2 → ZMod 2 → Matrix Unit Unit ℂ := fun x y => if x = y then (-2 : ℂ) • 1 else 0

theorem neg_z2 (x : ZMod 2) : -x = x := by fin_cases x <;> decide
theorem one_add_one_z2 : (1 : ZMod 2) + 1 = 0 := by decide

theorem entry (p' p : ZMod 2 × ZMod 2) :
    meetGenKernel P2 Aswap p' p () () =
      (if p' = p then (4 : ℂ) else 0) - (if p'.1 + p'.2 = p.1 + p.2 then 4 else 0) := by
  obtain ⟨a, b⟩ := p'; obtain ⟨c, d⟩ := p
  fin_cases a <;> fin_cases b <;> fin_cases c <;> fin_cases d <;>
    simp [meetGenKernel, meetGenPos, Aswap, Fintype.sum_prod_type, sum_z2, P2, chi2, Matrix.add_apply,
      Matrix.smul_apply, Matrix.sum_apply, neg_z2, one_add_one_z2, Prod.ext_iff, Matrix.one_apply,
      Matrix.neg_apply] <;> norm_num

theorem unit_ne_zero_iff (M : Matrix Unit Unit ℂ) : M ≠ 0 ↔ M () () ≠ 0 := by
  constructor
  · intro h h0; exact h (Matrix.ext fun i j => by cases i; cases j; simpa using h0)
  · intro h h0; exact h (by simp [h0])

theorem swap_one_to_one : ∀ p : ZMod 2 × ZMod 2, ∃! p' : ZMod 2 × ZMod 2, meetGenKernel P2 Aswap p' p ≠ 0 := by
  intro p
  refine ⟨(p.1 + 1, p.2 + 1), ?_, ?_⟩
  · show meetGenKernel P2 Aswap _ _ ≠ 0
    rw [unit_ne_zero_iff, entry]
    obtain ⟨c, d⟩ := p
    fin_cases c <;> fin_cases d <;> simp [Prod.ext_iff, one_add_one_z2]
  · intro q hq
    change meetGenKernel P2 Aswap _ _ ≠ 0 at hq
    rw [unit_ne_zero_iff, entry] at hq
    obtain ⟨c, d⟩ := p; obtain ⟨a, b⟩ := q
    fin_cases a <;> fin_cases b <;> fin_cases c <;> fin_cases d <;> simp [Prod.ext_iff, one_add_one_z2] at hq ⊢

theorem Aswap_ne_zero : Aswap ≠ 0 := by
  intro h
  have := congrFun (congrFun (congrFun (congrFun h 0) 0) ()) ()
  simp [Aswap] at this

theorem planted_meetGen_one_to_one_iff_false : ¬ (∀ (X : Type) [AddCommGroup X] [Fintype X] [DecidableEq X]
    (ι : Type) [Fintype ι] [DecidableEq ι] [Nonempty ι], 3 ≤ Fintype.card X → -- UNPLANTED (the staked bound)
      ∀ (P : Pairing X) (A : X → X → Matrix ι ι ℂ),
        (∀ p : X × X, ∃! p' : X × X, meetGenKernel P A p' p ≠ 0) ↔ A = 0) := by
  intro h
  exact Aswap_ne_zero ((h (ZMod 2) Unit (by decide) P2 Aswap).mp swap_one_to_one)
