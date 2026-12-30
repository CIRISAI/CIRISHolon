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

  * `step_three_keeps_class`    A hop three times as long keeps a site's class: its position
                                modulo three does not change.
  * `step_three_is_the_walk_on_a_class`
                                On each class the hop three times as long is the walk's own hop:
                                placing the walk on the sites `3 y + r` and hopping `3 z` is hopping
                                `z` and then placing. Each class of sites carries an exact copy of
                                the walk.
  * `classPlace_injective`, `every_site_in_a_class`
                                The three placings are one to one and together cover every site
                                once: the classes are the copies, and there are three.

  * `kick_proportional_is_turn` A contact kicks a thing from mode `k` to `k + d`. The frame it then
                                feels is the driven frame at setting `m` exactly when the kick is
                                proportional to its own mode, `d = (m - 1) k`. So a contact turns the
                                walk when, and only as far as, its kick is proportional to the mode.

The cut of the beat in time and the tripling of the cells in space are one statement
(`Drive.driven_frame_scaled_mode`), and its three is the walk's own: three directions, one cell each
a frame.
-/
import CIRISHolon.Drive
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

/-! ### The classes are the copies

On the walk's line (`Drive.Site`: a position and a spin sector), with the hop three times as long. -/

/-- The walk placed on class `r`: the site at `y` goes to `3 y + r`. -/
def classPlace (r : ℤ) (p : Drive.Site) : Drive.Site := (3 * p.1 + r, p.2)

/-- **A hop three times as long keeps the class.** -/
theorem step_three_keeps_class (z : ℤ) (p : Drive.Site) :
    (Drive.shiftFn (3 * z) p).1 % 3 = p.1 % 3 := by
  obtain ⟨y, s⟩ := p
  cases s <;> simp only [Drive.shiftFn] <;> omega

/-- **Each class carries the walk.** Hopping `3 z` on the placed walk is placing the walk hopped
by `z`: on each class of sites the walk with a step of three is the walk itself. -/
theorem step_three_is_the_walk_on_a_class (z r : ℤ) (p : Drive.Site) :
    Drive.shiftFn (3 * z) (classPlace r p) = classPlace r (Drive.shiftFn z p) := by
  obtain ⟨y, s⟩ := p
  cases s <;> simp only [Drive.shiftFn, classPlace] <;>
    (refine Prod.ext ?_ rfl; show (_ : ℤ) = _; ring)

/-- A placing loses nothing. -/
theorem classPlace_injective (r : ℤ) : Function.Injective (classPlace r) := by
  intro p q h
  obtain ⟨y, s⟩ := p
  obtain ⟨y', s'⟩ := q
  simp only [classPlace, Prod.mk.injEq] at h
  obtain ⟨h1, h2⟩ := h
  refine Prod.ext ?_ h2
  show y = y'
  omega

/-- **Three classes, and every site is in exactly one.** -/
theorem every_site_in_a_class (p : Drive.Site) :
    ∃ q : Drive.Site, classPlace (p.1 % 3) q = p ∧ 0 ≤ p.1 % 3 ∧ p.1 % 3 < 3 := by
  refine ⟨(p.1 / 3, p.2), ?_, Int.emod_nonneg _ (by norm_num), Int.emod_lt_of_pos _ (by norm_num)⟩
  obtain ⟨y, s⟩ := p
  refine Prod.ext ?_ rfl
  show 3 * (y / 3) + y % 3 = y
  exact Int.mul_ediv_add_emod y 3

/-! ### The hand: when a contact is a turn -/

/-- **A kick proportional to the mode is a turn.** A thing kicked from mode `k` to `k + (m - 1) k`
feels the frame a thing at mode `k` feels under the drive at setting `m`. -/
theorem kick_proportional_is_turn {turn : Fin 3 → ℤ → G} (h : Drive.AddsAngles turn)
    (m₁ m₂ m₃ k₁ k₂ k₃ : ℤ) :
    Drive.frame turn (k₁ + (m₁ - 1) * k₁) (k₂ + (m₂ - 1) * k₂) (k₃ + (m₃ - 1) * k₃)
      = Drive.driven turn m₁ m₂ m₃ k₁ k₂ k₃ := by
  have e₁ : k₁ + (m₁ - 1) * k₁ = m₁ * k₁ := by ring
  have e₂ : k₂ + (m₂ - 1) * k₂ = m₂ * k₂ := by ring
  have e₃ : k₃ + (m₃ - 1) * k₃ = m₃ * k₃ := by ring
  rw [e₁, e₂, e₃, Drive.driven_frame_scaled_mode h]

end CIRISHolon.ForcedThree
