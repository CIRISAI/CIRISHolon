/-
CIRISHolon.RowRead: the engine's reader read against one frame's own phase, beside the corners and at the neutrino
rule's rows (campaign 118).

The second weak bit is the beat's bit read against a parity. The spine says whose parity: the frame's. "The cosine of
the frame's phase is `(-1)^|n|`: quasi-energy `0` at an even corner, `π` at an odd one" (`Forced.corner_phase`,
`Forced.odd_iff_phase`, `Forced.forced_iff_phase`). At a corner the beat is the frame's value cubed, so the beat's sign
there is the frame's, and `NuWeakRead.beatEven` and `CornerRead.weakKept` read the beat's sign in the parity's place.
Off the corners the two part: at the rule's third rows the frame's phase has cosine `1/2` and the beat's cosine is
`-(1 + 2 √2)/4`.

This file reads the spine's parity, the frame's phase, against the engine's reader (the paper's Definition 1.11,
`CornerRead.keptTerm`): one reader kept across the beat and turned after every hop about colour's axis.

DEFINED
  * `opposite k`      the momentum reversed: where the walk's CPT map takes a thing (`WalkCPT.cpt`).
  * `turned k`        the momentum with the directions turned one place, `(k₁, k₂, k₀)`: the step from one frame to the
                      next.
  * `frameEven k`     `0 ≤ frameCos`: the frame's parity, the nearer of `0` and `π` for the frame's phase.
  * `weakFrame k`     `xor (frameEven k) (withKept k)`: the frame's parity read against the kept reader's turn.
  * `frameBit s k`    the second weak bit that read gives a state.
  * `frameL t`        the sixteen bits, each state read at a step `t` along colour's axis from its own corner.

THE GOAL (`study/forward/rows.read`, `goal`; the statements below were written before their proofs)

  1. One frame's phase.
  * `frame_phase_one`    the three frames of the beat have one phase: each has the cosine `frameCos`.
  * `frameEven_corner`   at a corner the frame's parity is the spine's (`Forced.odd`).
  * `frame_backward`, `beat_backward`   at the opposite momentum each frame is the same frame run backward; the beat is
                         the three frames in the other order run backward.
  * `frameEven_opposite`, `frameEven_turned`   the frame's parity is the same at a momentum, at its opposite and with the
                         directions turned.
  * `beat_hand`          the beat's cosine at a momentum and at its opposite differ by
                         `2 sin k₀ sin k₁ sin k₂ (1 - frameCos)²`.
  * `beat_sign_opposite` at `(π/2, π/2, π/2)` the beat is even and at the opposite momentum it is odd: the beat's sign is
                         not a parity that a thing shares with its CPT image.

  2. Beside a corner the two parities are one.
  * `frameEven_beside`, `weakFrame_beside`, `weakFrame_at`   beside every corner, along every step, the frame's parity is
                         the beat's sign, so the read is `CornerRead.weakKept`; at the corner it is the paper's rule.
  * `frameL_beside`, `frame_sixteen_below`, `frame_sixteen_above`   the sixteen, read against the frame's phase, are a
                         family of the Standard Model below their corners and its mirror image above.

  3. The rule's rows.
  * `keptTerm_rows`      the kept term at the five rows: `15 sin (3π/8)`, `-15 sin (3π/8)`, `-3`, `-3/4`, `(9 - 6 √2)/4`.
  * `frameEven_rows`     the frame's parity is even at every row.
  * `weakFrame_table`    **off the heavy row the read takes exactly `fastAgainst`, `rest`, `thirdWith`** (the form of
                         `EndToEnd.Owed.weak_light`, as `NuWeakRead.weakRead_table`); it does not take the heavy row.
  * `beat_sign_other_member`   with the beat's sign in the parity's place the same reader takes the third pair's other
                         member.

  4. The three directions alike.
  * `keptTerm_rotations` the kept term is the beat started after each of its fifteen hops, each one's three parts added:
                         it does not depend on where in the beat the reader starts.
  * `beat_re_turned`, `keptTerm_turned`, `weakFrame_turned`   the beat's cosine, the kept term and the read are the same
                         with the directions turned.
  * `weakRead_names_an_axis`   the one-frame read (`NuWeakRead.weakRead`) is not: it takes `thirdWith` and not
                         `thirdWith` with the directions turned.

NOT HERE
  * The reader's record at the engine's own angle `π / 60`, past first order. It is a run owed (campaign 118,
    `conformance/unify/NU_ROWS_KEPT1_STAKE.md`).
  * The masses. The rule gives a row its mass from its speed along the read on one frame (`Locks.ruleMass`,
    `NuPass.rule_is_dwell_sq`). This file says which rows the weak force reads.
-/
import CIRISHolon.CornerRead

namespace CIRISHolon.RowRead

open CIRISHolon CIRISHolon.StraightLine CIRISHolon.Forced CIRISHolon.NuWeakRead CIRISHolon.CornerHands
open CIRISHolon.CornerRead
open Filter Topology

/-! ## 1. One frame's phase -/

/-- The momentum reversed: where the walk's CPT map takes a thing (`WalkCPT.cpt`). -/
def opposite (k : Axis → ℝ) : Axis → ℝ := fun a => -k a

/-- The momentum with the directions turned one place, `(k₁, k₂, k₀)`: what frame `r` sees of the momentum is what
    frame `r + 1` sees of this one. -/
def turned (k : Axis → ℝ) : Axis → ℝ := fun a => k (a + 1)

/-- **The frame's parity** off the corners: even when the cosine of the frame's phase is not negative. At a corner it
    is the spine's parity (`Forced.corner_phase`, `Forced.odd_iff_phase`). -/
noncomputable def frameEven (k : Axis → ℝ) : Bool := decide (0 ≤ frameCos (k 0) (k 1) (k 2))

/-- **The weak read with the frame's phase**: the frame's parity read against the kept reader's turn. -/
noncomputable def weakFrame (k : Axis → ℝ) : Bool := xor (frameEven k) (withKept k)

/-- The second weak bit that read gives a state: the beat's bit, turned where the weak force acts. -/
noncomputable def frameBit (s : State) (k : Axis → ℝ) : Bool := xor s.2.2.2 (weakFrame k)

/-- The sixteen second weak bits, each state read at a step `t` along colour's axis from its own corner. -/
noncomputable def frameL (t : ℝ) : List Bool :=
  (List.range 16).map fun i => frameBit (stateAt i) (near (cornerAt i) colourStep t)

/-- **The three frames of the beat have one phase.** -/
theorem frame_phase_one (k : Axis → ℝ) (r : Fin 3) : (walkOf k (frame r)).re = frameCos (k 0) (k 1) (k 2) := by
  sorry

/-- **At a corner the frame's parity is the spine's.** -/
theorem frameEven_corner (s : State) : frameEven (kCorner s) = !(odd s) := by
  sorry

/-- **At the opposite momentum each frame is the same frame run backward**: a frame is its own image. -/
theorem frame_backward (k : Axis → ℝ) (r : Fin 3) :
    walkOf (opposite k) (frame r) = tconj (walkOf k (frame r)) := by
  sorry

/-- **At the opposite momentum the beat is the three frames in the other order, run backward.** -/
theorem beat_backward (k : Axis → ℝ) :
    walkOf (opposite k) beat = tconj (walkOf k (frame 2 ++ frame 1 ++ frame 0)) := by
  sorry

/-- The frame's parity is the same at a momentum and at its opposite. -/
theorem frameEven_opposite (k : Axis → ℝ) : frameEven (opposite k) = frameEven k := by
  sorry

/-- The frame's parity is the same with the directions turned. -/
theorem frameEven_turned (k : Axis → ℝ) : frameEven (turned k) = frameEven k := by
  sorry

/-- **The beat's hand.** The beat's cosine at a momentum and at its opposite differ by
    `2 sin k₀ sin k₁ sin k₂ (1 - frameCos)²`. -/
theorem beat_hand (k : Axis → ℝ) :
    (walkOf k beat).re - (walkOf (opposite k) beat).re =
      2 * Real.sin (k 0) * Real.sin (k 1) * Real.sin (k 2) * (1 - frameCos (k 0) (k 1) (k 2)) ^ 2 := by
  sorry

/-- **The beat's sign is not kept by the opposite momentum**: at `(π/2, π/2, π/2)` the beat is even and at the opposite
    momentum it is odd. -/
theorem beat_sign_opposite :
    beatEven (fun _ => Real.pi / 2) = true ∧ beatEven (opposite fun _ => Real.pi / 2) = false := by
  sorry

/-! ## 2. Beside a corner the two parities are one -/

/-- Beside a corner, along any step, the frame's parity is the beat's sign. -/
theorem frameEven_beside (n : Axis → Bool) (d : Axis → ℝ) :
    ∀ᶠ t in 𝓝 (0 : ℝ), frameEven (near n d t) = beatEven (near n d t) := by
  sorry

/-- **Beside a corner the read is the kept read of `CornerRead`.** -/
theorem weakFrame_beside (n : Axis → Bool) (d : Axis → ℝ) :
    ∀ᶠ t in 𝓝 (0 : ℝ), weakFrame (near n d t) = weakKept (near n d t) := by
  sorry

/-- At the corner itself it is the paper's rule. -/
theorem weakFrame_at (s : State) : weakFrame (kCorner s) = !(odd s) := by
  sorry

/-- Beside their corners the sixteen bits are those of `CornerRead.readL`. -/
theorem frameL_beside : ∀ᶠ t in 𝓝 (0 : ℝ), frameL t = readL t := by
  sorry

/-- **Read below their corners against the frame's phase, the sixteen are a family of the Standard Model.** -/
theorem frame_sixteen_below :
    ∀ᶠ t in 𝓝[<] (0 : ℝ), (reading hand (frameL t) : Multiset (ℤ × ℤ × ℤ)) = family := by
  sorry

/-- **Read above their corners they are the family's mirror image.** -/
theorem frame_sixteen_above :
    ∀ᶠ t in 𝓝[>] (0 : ℝ), (reading hand (frameL t) : Multiset (ℤ × ℤ × ℤ)) = CornerHands.mirror := by
  sorry

/-! ## 3. The rule's rows -/

/-- **The kept term at the rule's five rows.** -/
theorem keptTerm_rows :
    keptTerm (kRow .fastWith) = 15 * Real.sin (3 * Real.pi / 8) ∧
    keptTerm (kRow .fastAgainst) = -(15 * Real.sin (3 * Real.pi / 8)) ∧
    keptTerm (kRow .rest) = -3 ∧
    keptTerm (kRow .thirdWith) = -(3 / 4) ∧
    keptTerm (kRow .thirdAgainst) = (9 - 6 * Real.sqrt 2) / 4 := by
  sorry

/-- The frame's parity is even at every row. -/
theorem frameEven_rows (r : NuRow) : frameEven (kRow r) = true := by
  sorry

/-- **The table.** Off the heavy row the frame's parity read against the kept reader takes exactly `fastAgainst`,
    `rest`, `thirdWith` (the form of `EndToEnd.Owed.weak_light`); it does not take the heavy row. -/
theorem weakFrame_table :
    (∀ r : NuRow, r ≠ .fastWith →
      (weakFrame (kRow r) = true ↔ r = .fastAgainst ∨ r = .rest ∨ r = .thirdWith)) ∧
    weakFrame (kRow .fastWith) = false := by
  sorry

/-- **With the beat's sign in the parity's place the same reader takes the third pair's other member.** -/
theorem beat_sign_other_member :
    weakKept (kRow .thirdWith) = false ∧ weakKept (kRow .thirdAgainst) = true := by
  sorry

/-! ## 4. The three directions alike -/

/-- **The kept term is the beat started after each of its fifteen hops, each one's three parts added.** -/
theorem keptTerm_rotations (k : Axis → ℝ) :
    keptTerm k = ∑ j ∈ Finset.range 15, ∑ b : Axis, part b (walkOf k (beat.rotate j)) := by
  sorry

/-- The beat's cosine is the same with the directions turned. -/
theorem beat_re_turned (k : Axis → ℝ) : (walkOf (turned k) beat).re = (walkOf k beat).re := by
  sorry

/-- **The kept term is the same with the directions turned.** -/
theorem keptTerm_turned (k : Axis → ℝ) : keptTerm (turned k) = keptTerm k := by
  sorry

/-- **The read is the same with the directions turned.** -/
theorem weakFrame_turned (k : Axis → ℝ) : weakFrame (turned k) = weakFrame k := by
  sorry

/-- **The one-frame read names an axis**: it takes `thirdWith` and not `thirdWith` with the directions turned. -/
theorem weakRead_names_an_axis :
    weakRead (kRow .thirdWith) = true ∧ weakRead (turned (kRow .thirdWith)) = false := by
  sorry

end CIRISHolon.RowRead
