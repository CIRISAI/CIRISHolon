/-
CIRISHolon.GenerationReps: the representation labels of the sixteen words.

The statement is part (a) of `t:gen` in paper 5 (`archive/2026-12-15f/papers/5/sixteen.tex`). The words are
`StraightLine.Word` with the parity rule `Allowed`; `m` is `stepCount`, `n = w₁ + w₂` is `Forced.weakCount`,
and the hypercharge is `Y = hyper12 / 12`, which is the paper's `m/3 + n/2 - 1` (`hyper_eq`).

THE LABELS. The paper's section on the gauge representations sends a word to a basis vector of
`Λ^(3-m) ℂ³ ⊗ Λ^n ℂ²`: its colour letters are the frames after the read, its weak letters the beat bits that are
on. So colour is `3` for `m = 2`, `3̄` for `m = 1`, and `1` for `m = 0, 3`; the weak label is the doublet for
`n = 1` and the singlet for `n = 0, 2` (`colourRep`, `weakRep`).

THESE ARE LABELS. No action of `SU(3)` or `SU(2)` is constructed here. What is proved beside the labels is that
the diagonal charges of the words of each class, the colour weights and `4 T₃` that the paper's basis vectors
have, are exactly the weights of the representation the label names, each once (`class_weights`).

The words are read as the paper reads them, all sixteen with one hand. `CornerHands` treats the question of
which hand each corner has; nothing here speaks to it.

PROVED.

  * `generation_reps`        over the sixteen words the triple (colour label, weak label, `Y`), with
                             multiplicity, is each of the six multiplets of `generation` repeated as many times
                             as its dimension: `6, 3, 3, 2, 1, 1`.
  * `each_multiplet_once`    so the classes that occur are exactly the six, no two of the six are the same, and
                             each has as many words as one copy of its multiplet has states.
  * `class_weights`          the words of each class carry the weights of its multiplet, each once.
-/
import CIRISHolon.Forced

namespace CIRISHolon.GenerationReps

open CIRISHolon.StraightLine CIRISHolon.Forced

/-- The `SU(3)` labels that occur: the singlet, the triplet, the conjugate triplet. -/
inductive ColourRep
  | one | three | threeBar
  deriving DecidableEq, Fintype

/-- The `SU(2)` labels that occur: the singlet and the doublet. -/
inductive WeakRep
  | one | two
  deriving DecidableEq, Fintype

/-- The dimension a colour label names. -/
def ColourRep.dim : ColourRep → ℕ
  | .one => 1
  | .three => 3
  | .threeBar => 3

/-- The dimension a weak label names. -/
def WeakRep.dim : WeakRep → ℕ
  | .one => 1
  | .two => 2

/-- Colour from the frames before the read: `3` for two, `3̄` for one, `1` for none or all three. -/
def colourRep (w : Word) : ColourRep :=
  if stepCount w = 2 then .three else if stepCount w = 1 then .threeBar else .one

/-- The weak label from the beat bits: the doublet when exactly one is on. -/
def weakRep (w : Word) : WeakRep := if weakCount w = 1 then .two else .one

/-- The hypercharge. -/
def hyper (w : Word) : ℚ := (hyper12 w : ℚ) / 12

/-- **The hypercharge is the paper's**: `Y = Q - T₃` with `Q = b + m/3 - 1` and `T₃ = (w₁ - w₂)/2`, that is
    `m/3 + n/2 - 1`. -/
theorem hyper_eq (w : Word) :
    hyper w = (w.2.2.2.1.toNat : ℚ) + (stepCount w : ℚ) / 3 - 1
        - ((w.2.2.2.1.toNat : ℚ) - (w.2.2.2.2.toNat : ℚ)) / 2 ∧
    hyper w = (stepCount w : ℚ) / 3 + (weakCount w : ℚ) / 2 - 1 := by
  revert w
  decide +kernel

/-- A multiplet: its colour label, its weak label, its hypercharge. -/
abbrev Multiplet := ColourRep × WeakRep × ℚ

/-- How many states a multiplet has. -/
def Multiplet.dim (x : Multiplet) : ℕ := x.1.dim * x.2.1.dim

/-- The multiplet of a word. -/
def repOf (w : Word) : Multiplet := (colourRep w, weakRep w, hyper w)

/-- The six multiplets of one generation, as the paper lists them. -/
def generation : List Multiplet :=
  [(.three, .two, 1 / 6), (.threeBar, .one, -2 / 3), (.threeBar, .one, 1 / 3),
   (.one, .two, -1 / 2), (.one, .one, 1), (.one, .one, 0)]

/-- The sixteen allowed words. -/
def words : Finset Word := Finset.univ.filter fun w => Allowed w

theorem words_card : words.card = 16 := by decide +kernel

/-- Their dimensions, in the paper's order. -/
theorem generation_dims : generation.map Multiplet.dim = [6, 3, 3, 2, 1, 1] := by decide +kernel

/-- **One generation, by representation label** (paper 5, `t:gen` (a)). Over the sixteen words the multiplet
    labels, with multiplicity, are the six of `generation`, each repeated as often as it has states. -/
theorem generation_reps :
    words.val.map repOf
      = (generation.flatMap fun x => List.replicate x.dim x : Multiset Multiplet) := by
  decide +kernel

/-- **Each once.** The labels that occur are exactly the six, the six are different, and each is carried by as
    many words as one copy of the multiplet has states. -/
theorem each_multiplet_once :
    words.image repOf = generation.toFinset ∧ generation.Nodup ∧
    (∀ x ∈ generation, (words.filter fun w => repOf w = x).card = x.dim) := by
  refine ⟨by decide +kernel, by decide +kernel, by decide +kernel⟩

/-! ## The weights behind the labels -/

/-- Three times the colour weight of a word's basis vector: each frame after the read adds one unit on its own
    axis, less a third of their number, so that the three add to zero. -/
def colourWeight (w : Word) : ℤ × ℤ × ℤ :=
  (3 * (1 - w.1.toNat) - (3 - stepCount w), 3 * (1 - w.2.1.toNat) - (3 - stepCount w),
    3 * (1 - w.2.2.1.toNat) - (3 - stepCount w))

/-- Three times the weights of the named colour representations: `e_i - (1/3)(1, 1, 1)` for the triplet, their
    negatives for the conjugate. -/
def ColourRep.weights : ColourRep → List (ℤ × ℤ × ℤ)
  | .one => [(0, 0, 0)]
  | .three => [(2, -1, -1), (-1, 2, -1), (-1, -1, 2)]
  | .threeBar => [(-2, 1, 1), (1, -2, 1), (1, 1, -2)]

/-- Four times `T₃` on the named weak representations. -/
def WeakRep.weights : WeakRep → List ℤ
  | .one => [0]
  | .two => [2, -2]

/-- **The words of each class carry its multiplet's weights, each once.** -/
theorem class_weights : ∀ x ∈ generation,
    (words.filter fun w => repOf w = x).val.map (fun w => (colourWeight w, isospin4 w))
      = (x.1.weights.product x.2.1.weights : Multiset ((ℤ × ℤ × ℤ) × ℤ)) := by
  decide +kernel

end CIRISHolon.GenerationReps
