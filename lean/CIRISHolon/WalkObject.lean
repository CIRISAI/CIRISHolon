/-
CIRISHolon.WalkObject: the object the paper defines in its section 1, as one structure.

Before this file the object was spread over `StraightLine` (the grid, the spin rule, the step, the frame, the beat,
the words), `CubeWalk` (the kind of place), `ReadWidth` and `ReadStack` (the reader). Here one structure `WalkObject`
holds every piece as a field, together with the law that fixes it. The laws are the defining equations, so they pin
each field down: `WalkObject.frame_eq`, `WalkObject.beat_eq`, ... prove from the laws alone that every field of every `WalkObject`
IS the existing definition. `WalkObject.the` is the object built from those definitions, and `WalkObject.unique` says it is
the only one.

THE FIELDS (each with its defining law; the paper's numbering on main, `papers/drafts/CLEAN_PAPER.md`):
  * `odd`        Definition 1.1, the grid's kind of place: the number of odd coordinates of a site
                 (`StraightLine.Site`, half-cells on `Z^3`).                                   = `CubeWalk.oddCount`
  * `step`       Definitions 1.2, 1.3: for every spin rule, the step along an axis by `n` half-cells.
                                                                                               = `StraightLine.hop`
  * `frame`      Definition 1.5: frame 0 is `a b c b a` of sizes `1 1 2 1 1`; turning the axes one place carries
                 frame `r` to frame `r + 1`.                                                   = `StraightLine.frame`
  * `beat`       Definition 1.6: three frames, turned one place each.                          = `StraightLine.beat`
  * `record`     Definition 1.7: the reader's record after a read of angle `θ` on branch `a`.  = `ReadWidth.record`
  * `turn`       Definition 1.7: a further read of angle `θ` on the reader (the kept reader).  = `ReadStack.turnBy`
  * `allowed`    Definition 1.12: the one parity on five-bit words (`StraightLine.Word`).      = `StraightLine.Allowed`
  * `stepCount`  Definition 1.11: how many of the three step bits are plus.                    = `StraightLine.stepCount`

PROVED (no sorry, no new axiom):
  * the agreement theorems `WalkObject.odd_eq`, `step_eq`, `frame_eq`, `beat_eq`, `record_eq`, `turn_eq`, `allowed_eq`,
    `stepCount_eq` and `WalkObject.unique`;
  * on every `WalkObject`: `fifteen_hops` (the beat is fifteen steps), `beat_turned` (the beat is frame 0 and its two
    turns), `steps_add` (Proposition 1.4), `reads_stack` (Proposition 1.8), `sixteen` (sixteen allowed words).
-/
import CIRISHolon.StraightLine
import CIRISHolon.CubeWalk
import CIRISHolon.ReadStack

namespace CIRISHolon

open CIRISHolon.StraightLine

/-- **The object** of the paper's section 1: the grid's kind of place, the step for every spin rule, the frame, the
    beat, the reader's record and its further turn, the one parity and the step count on five-bit words, each with
    the law that defines it. -/
structure WalkObject : Type 1 where
  /-- The kind of place of a site: its number of odd coordinates (Definition 1.1). -/
  odd : Site → ℕ
  odd_law : ∀ x, odd x = (Finset.univ.filter fun b : Axis => x b % 2 ≠ 0).card
  /-- The step along axis `a` by `n` half-cells, for every spin rule (Definitions 1.2, 1.3). -/
  step : ∀ (V : Type) [AddCommGroup V], Spin V → Axis → ℤ → (Site → V) → Site → V
  step_law : ∀ (V : Type) [AddCommGroup V] (S : Spin V) (a : Axis) (n : ℤ) (ψ : Site → V) (x : Site),
    step V S a n ψ x = S.up a (ψ (move a (-n) x)) + S.dn a (ψ (move a n x))
  /-- The frame (Definition 1.5). -/
  frame : Fin 3 → List SubStep
  frame_zero_law : frame 0 = [⟨0, 1⟩, ⟨1, 1⟩, ⟨2, 2⟩, ⟨1, 1⟩, ⟨0, 1⟩]
  frame_turn_law : ∀ r : Fin 3, (frame r).map StraightLine.turn = frame (r + 1)
  /-- The beat (Definition 1.6). -/
  beat : List SubStep
  beat_law : beat = frame 0 ++ frame 1 ++ frame 2
  /-- The reader's record after a read of angle `θ` on the branch of eigenvalue `a` (Definition 1.7). -/
  record : ℝ → ℝ → Fin 2 → ℂ
  record_law : ∀ θ a, record θ a = ![(Real.cos θ : ℂ), -Complex.I * a * Real.sin θ]
  /-- A further read of angle `θ` on the branch `a`, acting on the reader (Definition 1.7). -/
  turn : ℝ → ℝ → (Fin 2 → ℂ) → Fin 2 → ℂ
  turn_law : ∀ θ a v, turn θ a v =
    ![(Real.cos θ : ℂ) * v 0 - Complex.I * a * Real.sin θ * v 1,
      -Complex.I * a * Real.sin θ * v 0 + (Real.cos θ : ℂ) * v 1]
  /-- The one parity on five-bit words (Definition 1.12). -/
  allowed : Word → Prop
  allowed_law : ∀ w, allowed w ↔ sg w.1 * sg w.2.1 * sg w.2.2.1 * sg w.2.2.2.1 * sg w.2.2.2.2 = 1
  /-- The step count of a word (Definition 1.11). -/
  stepCount : Word → ℕ
  stepCount_law : ∀ w, stepCount w = w.1.toNat + w.2.1.toNat + w.2.2.1.toNat

namespace WalkObject

/-- The object built from the existing definitions. -/
noncomputable def the : WalkObject where
  odd := CubeWalk.oddCount
  odd_law := fun _ => rfl
  step := fun V _ => hop (V := V)
  step_law := fun _ _ _ _ _ _ _ => rfl
  frame := StraightLine.frame
  frame_zero_law := rfl
  frame_turn_law := frame_turn
  beat := StraightLine.beat
  beat_law := rfl
  record := ReadWidth.record
  record_law := fun _ _ => rfl
  turn := ReadStack.turnBy
  turn_law := fun _ _ _ => rfl
  allowed := Allowed
  allowed_law := fun _ => Iff.rfl
  stepCount := StraightLine.stepCount
  stepCount_law := fun _ => rfl

variable (O : WalkObject)

/-- Definition 1.1: the grid's kind of place is `CubeWalk.oddCount`. -/
theorem odd_eq : O.odd = CubeWalk.oddCount := funext O.odd_law

/-- Definitions 1.2, 1.3: the step is `StraightLine.hop`, for every spin rule. -/
theorem step_eq (V : Type) [AddCommGroup V] : O.step V = hop (V := V) := by
  funext S a n ψ x
  exact O.step_law V S a n ψ x

/-- Definition 1.5: the frame is `StraightLine.frame`. The law gives frame 0; the turn gives frames 1 and 2. -/
theorem frame_eq : O.frame = StraightLine.frame := by
  have h0 := O.frame_zero_law
  have h1 : O.frame 1 = (O.frame 0).map StraightLine.turn := (O.frame_turn_law 0).symm
  have h2 : O.frame 2 = (O.frame 1).map StraightLine.turn := (O.frame_turn_law 1).symm
  funext r
  fin_cases r
  · exact h0
  · show O.frame 1 = StraightLine.frame 1
    rw [h1, h0]; rfl
  · show O.frame 2 = StraightLine.frame 2
    rw [h2, h1, h0]; rfl

/-- Definition 1.6: the beat is `StraightLine.beat`. -/
theorem beat_eq : O.beat = StraightLine.beat := by
  rw [O.beat_law, O.frame_eq]; rfl

/-- Definition 1.7: the record is `ReadWidth.record`. -/
theorem record_eq : O.record = ReadWidth.record := by
  funext θ a
  rw [O.record_law]; rfl

/-- Definition 1.7: the further read is `ReadStack.turnBy`. -/
theorem turn_eq : O.turn = ReadStack.turnBy := by
  funext θ a v
  rw [O.turn_law]; rfl

/-- Definition 1.12: the one parity is `StraightLine.Allowed`. -/
theorem allowed_eq : O.allowed = Allowed := by
  funext w
  exact propext (O.allowed_law w)

/-- Definition 1.11: the step count is `StraightLine.stepCount`. -/
theorem stepCount_eq : O.stepCount = StraightLine.stepCount := funext O.stepCount_law

/-- **There is one object**: every `WalkObject` is `WalkObject.the`. -/
theorem unique : O = the := by
  have hs : O.step = the.step := by
    funext V inst
    exact @step_eq O V inst
  cases O with
  | mk odd odd_law step step_law frame frame_zero_law frame_turn_law beat beat_law record record_law turn
      turn_law allowed allowed_law stepCount stepCount_law =>
    have e1 := odd_eq ⟨odd, odd_law, step, step_law, frame, frame_zero_law, frame_turn_law, beat, beat_law, record,
      record_law, turn, turn_law, allowed, allowed_law, stepCount, stepCount_law⟩
    have e3 := frame_eq ⟨odd, odd_law, step, step_law, frame, frame_zero_law, frame_turn_law, beat, beat_law, record,
      record_law, turn, turn_law, allowed, allowed_law, stepCount, stepCount_law⟩
    have e4 := beat_eq ⟨odd, odd_law, step, step_law, frame, frame_zero_law, frame_turn_law, beat, beat_law, record,
      record_law, turn, turn_law, allowed, allowed_law, stepCount, stepCount_law⟩
    have e5 := record_eq ⟨odd, odd_law, step, step_law, frame, frame_zero_law, frame_turn_law, beat, beat_law,
      record, record_law, turn, turn_law, allowed, allowed_law, stepCount, stepCount_law⟩
    have e6 := turn_eq ⟨odd, odd_law, step, step_law, frame, frame_zero_law, frame_turn_law, beat, beat_law, record,
      record_law, turn, turn_law, allowed, allowed_law, stepCount, stepCount_law⟩
    have e7 := allowed_eq ⟨odd, odd_law, step, step_law, frame, frame_zero_law, frame_turn_law, beat, beat_law,
      record, record_law, turn, turn_law, allowed, allowed_law, stepCount, stepCount_law⟩
    have e8 := stepCount_eq ⟨odd, odd_law, step, step_law, frame, frame_zero_law, frame_turn_law, beat, beat_law,
      record, record_law, turn, turn_law, allowed, allowed_law, stepCount, stepCount_law⟩
    simp only at e1 e3 e4 e5 e6 e7 e8 hs
    subst e1 e3 e4 e5 e6 e7 e8 hs
    rfl

/-! ## What every `WalkObject` carries -/

/-- **Fifteen hops**: the beat is fifteen steps. -/
theorem fifteen_hops : O.beat.length = 15 := by rw [O.beat_eq]; exact beat_length

/-- The beat is frame 0 followed by its two turns. -/
theorem beat_turned : O.beat = O.frame 0 ++ (O.frame 0).map StraightLine.turn ++ ((O.frame 0).map StraightLine.turn).map StraightLine.turn := by
  have h1 : O.frame 1 = (O.frame 0).map StraightLine.turn := (O.frame_turn_law 0).symm
  have h2 : O.frame 2 = (O.frame 1).map StraightLine.turn := (O.frame_turn_law 1).symm
  rw [O.beat_law, h2, h1]

/-- **Steps add** (Proposition 1.4). -/
theorem steps_add (V : Type) [AddCommGroup V] (S : Spin V) (a : Axis) (m n : ℤ) (ψ : Site → V) :
    O.step V S a n (O.step V S a m ψ) = O.step V S a (m + n) ψ ∧ O.step V S a 0 ψ = ψ := by
  rw [O.step_eq]; exact ⟨hop_hop S a m n ψ, hop_zero S a ψ⟩

/-- **Reads stack** (Proposition 1.8): on a branch `a` with `a ^ 2 = 1` a further read adds its angle to the record,
    and the two branches' records overlap by `cos 2θ`. -/
theorem reads_stack (θ θ' a : ℝ) (ha : a ^ 2 = 1) :
    O.turn θ a (O.record θ' a) = O.record (θ + θ') a ∧
    ReadWidth.overlap (O.record θ 1) (O.record θ (-1)) = (Real.cos (2 * θ) : ℂ) := by
  rw [O.turn_eq, O.record_eq]
  exact ⟨ReadStack.turn_step θ θ' a ha, ReadWidth.record_overlap θ⟩

/-- **Sixteen words**: five bits with the one parity. -/
theorem sixteen : Nat.card {w : Word // O.allowed w} = 16 := by
  rw [O.allowed_eq, Nat.card_eq_fintype_card]; exact sixteen_words

end WalkObject

end CIRISHolon
