module

public import Mathlib.Algebra.Lie.Basic
public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.Field.Basic
public import Mathlib.Data.Fintype.Pi
public import Mathlib.Data.Nat.Factorial.Basic
public import Mathlib.Topology.Algebra.InfiniteSum.Defs

@[expose] public section

open scoped Nat

namespace Science.CampbellHausdorff

def rightBracket {L : Type*} [Zero L] [Bracket L L] : List L → L
  | [] => 0
  | [a] => a
  | a :: b :: l => ⁅a, rightBracket (b :: l)⁆

def word {L : Type*} (x y : L) {n : ℕ} (p : Fin n → ℕ × ℕ) : List L :=
  (List.ofFn fun i => List.replicate (p i).1 x ++ List.replicate (p i).2 y).flatten

def dynkinCoeff {n : ℕ} (p : Fin n → ℕ × ℕ) : ℚ :=
  (-1) ^ (n + 1) / (n * (∑ i, ((p i).1 + (p i).2 : ℕ) : ℕ) * (∏ i, (p i).1 ! * (p i).2 ! : ℕ))

def blocks (n m : ℕ) : Finset (Fin n → ℕ × ℕ) :=
  (Fintype.piFinset fun _ => Finset.range (m + 1) ×ˢ Finset.range (m + 1)).filter
    fun p => (∀ i, p i ≠ 0) ∧ ∑ i, ((p i).1 + (p i).2) = m

def dynkinTerm (𝕜 : Type*) {L : Type*} [Field 𝕜] [AddCommGroup L] [Module 𝕜 L] [Bracket L L]
    (x y : L) (m : ℕ) : L :=
  ∑ n ∈ Finset.range (m + 1), ∑ p ∈ blocks n m, (dynkinCoeff p : 𝕜) • rightBracket (word x y p)

noncomputable def bch (𝕜 : Type*) {L : Type*} [Field 𝕜] [AddCommGroup L] [Module 𝕜 L]
    [Bracket L L] [TopologicalSpace L] (x y : L) : L :=
  ∑' m, dynkinTerm 𝕜 x y m

end Science.CampbellHausdorff
