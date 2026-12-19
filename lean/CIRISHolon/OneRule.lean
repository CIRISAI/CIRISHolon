/-
CIRISHolon.OneRule: the one rule as a definition (the papers' define step).

"The one rule": a pattern moves at most one cell a frame. Before this file the rule existed only inside the
theorem `StraightLine.Step1`. Here it is a predicate on an update, and the walk's frame satisfies it.

Space is held in half-cells (`StraightLine.Site`), so one cell is two half-cells.

PROVED:

  * `frame_oneRule`        every frame of the walk, with every spin rule, obeys the one rule.
  * `walkFrame_oneRule`    so does frame number `n` of the walk (`StraightLine.walkFrame`).
  * `oneRule_frames`       `n` frames move a pattern at most `n` cells.
  * `oneRule_sharp`        the rule is attained: under the mover a frame carries every value exactly one cell on
                           every axis, so no smaller reach holds for every spin rule.
  * `step1_iff_oneRule`    `StraightLine.Step1` is the one rule for every frame and every spin rule, its `n`-frame
                           form, and the mover's attainment.

`StraightLine.lean` is not changed.
-/
import CIRISHolon.StraightLine

namespace CIRISHolon

open CIRISHolon.StraightLine

variable {V : Type} [AddCommGroup V]

/-- **The one rule.** An update obeys the one rule when the new value at every site depends only on the old values
within one cell (two half-cells) of it along every axis: a pattern moves at most one cell a frame. -/
def OneRule (T : (Site → V) → (Site → V)) : Prop := Reach T (fun _ => 2)

/-- The rule over `n` frames: at most `n` cells. -/
def OneRuleN (n : ℕ) (T : (Site → V) → (Site → V)) : Prop := Reach T (fun _ => 2 * n)

/-- **The walk's frame obeys the one rule**, for every spin rule. -/
theorem frame_oneRule (S : Spin V) (r : Fin 3) : OneRule (run S (frame r)) := cone_frame S r

/-- Frame number `n` of the walk obeys the one rule. -/
theorem walkFrame_oneRule (S : Spin V) (n : ℕ) : OneRule (walkFrame S n) :=
  cone_frame S (frameOf n)

/-- `n` frames move a pattern at most `n` cells. -/
theorem oneRule_frames (S : Spin V) (n : ℕ) : OneRuleN n (run S (frames n)) := cone_frames S n

/-- **The rule is attained**: under the mover a frame carries every value exactly one cell on every axis. -/
theorem oneRule_sharp (r : Fin 3) (ψ : Site → V) (x : Site) :
    run (mover V) (frame r) ψ x = ψ (fun a => x a - 2) := frame_moves_one_cell r ψ x

/-- `Step1` is the one rule, its `n`-frame form and its attainment. -/
theorem step1_iff_oneRule :
    Step1 ↔ ∀ (V : Type) [AddCommGroup V] (S : Spin V),
      (∀ r, OneRule (run S (frame r))) ∧ (∀ n, OneRuleN n (run S (frames n))) ∧
      (∀ (r : Fin 3) (ψ : Site → V) (x : Site), run (mover V) (frame r) ψ x = ψ (fun a => x a - 2)) :=
  Iff.rfl

end CIRISHolon
