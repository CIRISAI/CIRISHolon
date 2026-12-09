/-
CIRISHolon.ForcedThree: why the cells are three to a step.

Three statements, each short.

  * `frame_spans_three_cells`   A frame's hops total six half-cells: three cells, one for each of
                                the three directions. So the walk's front moves three cells a
                                frame along the line through the three directions, colour's axis.
  * `front_plane_one_class`     A plane across that axis riding the front advances by three cells a
                                frame, so it stays in one of three classes of planes.
  * `tripled_is_driven`         The walk with every hop three times as long is the walk with every
                                sub-step taken three times: the frame at mode `3 k` is the driven
                                frame at setting three. A walk whose step is three cells and a
                                lattice three times finer than the walk's step are one statement.
  * `three_copies`              On that walk a mode moved a third of the way round the fine grid,
                                on all three directions together, carries the same frame: three
                                copies of every word along colour's axis.

The cut of the beat in time and the tripling of the cells in space are one statement
(`Drive.driven_frame_scaled_mode`), and its three is the walk's own: three directions, one cell each
a frame.
-/
import CIRISHolon.DriveProgram
import CIRISHolon.OneClass

namespace CIRISHolon.ForcedThree

open CIRISHolon

/-- A frame's hops, in half-cells, total six: three cells, one for each direction. -/
theorem frame_spans_three_cells :
    ∀ r : Fin 3, ((StraightLine.frame r).map StraightLine.SubStep.size).sum = 2 * 3 := by
  decide

/-- A plane across colour's axis that advances three cells a frame stays in one of three classes. -/
theorem front_plane_one_class (s : ℤ) (n : ℕ) : (s + 3 * (n : ℤ)) % 3 = s % 3 := by
  omega

variable {G : Type*} [Group G]

/-- **Three cells to a step is the drive at three.** The frame at mode `3 k` is the frame a thing at
mode `k` feels when every hop is three times as long. -/
theorem tripled_is_driven {turn : Fin 3 → ℤ → G} (h : Drive.AddsAngles turn) (k₁ k₂ k₃ : ℤ) :
    Drive.frame turn (3 * k₁) (3 * k₂) (3 * k₃) = Drive.driven turn 3 3 3 k₁ k₂ k₃ :=
  (Drive.driven_frame_scaled_mode h 3 3 3 k₁ k₂ k₃).symm

/-- **Three copies along colour's axis.** With hops three cells long the fine grid has 96 modes to a
direction and the frame at fine mode `q` is the walk's frame at `q`; moving `q` by a third of the
fine grid on all three directions together leaves the frame unchanged. -/
theorem three_copies {turn : Fin 3 → ℤ → G} (h : Drive.AddsAngles turn) {z : G}
    (p : Drive.Period32 turn z) (q₁ q₂ q₃ : ℤ) (j : Fin 3) :
    Drive.frame turn (q₁ + (j : ℤ) * 32) (q₂ + (j : ℤ) * 32) (q₃ + (j : ℤ) * 32)
      = Drive.frame turn q₁ q₂ q₃ :=
  Drive.frame_period_32_mul h p q₁ q₂ q₃ j j j

end CIRISHolon.ForcedThree
