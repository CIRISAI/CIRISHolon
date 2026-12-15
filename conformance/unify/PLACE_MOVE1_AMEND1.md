# PLACE-MOVE-1 amendment 1: G-STILL (ii) and (iii) read the other classes' weight

Committed alone, before any request of the stake is answered. It changes G-STILL's clauses (ii) and (iii) and the gate
P-THREE convicts; nothing else.

**Seen when this was written.** The stake, the contract `SPEC_PLACE_MOVE1.md` (d5862608 on `kernel/s1x-place-move1`), and
one pipeline check off the staked strengths: `eps = 0.03`, 40 modes, 64 beats, kernel and referee answered, the view
read on the 12 split modes (`n = 18` frames, `c = 8.5e-3`, the Fejér form's beat). No series at `eps = 0`, `1`,
`X_0 / 2`, `X_0` or `2 X_0` has been answered.

**Why.** Clauses (ii) and (iii) compare `w_0 (t; eps)` with `w_0^ref (t; 0)`. The read takes weight from class 0 at a rate
set by the carrier's own band vectors, about `4.7e-4` a beat, and T(eps) is not T(0): the unsplit modes at `eps = X_0`
and every mode at `eps = 1` have their own band vectors, so the read's loss from class 0 differs from the loss at
`eps = 0` by far more than `z_W = 6.8e-13`, whether or not any weight moves to another class. A still place is one whose
weight does not pass to another class (`OneClass.one_class_read`, `step_three_keeps_class`; at `eps = 1` the
direction-1 sub-step is six half-cells, a whole step, `SixCopies.whole_step_keeps_sector`), and that is read directly.

**The change.**

- **G-STILL (ii).** At `eps ∈ {X_0 / 2, X_0, 2 X_0}`, on the 864 unsplit modes, `w_1 (t) + w_2 (t) <= z_W` at every beat
  to `T` (`c = 1`: no weight leaves class 0 for another class).
- **G-STILL (iii).** At `eps = 1`, the same on every mode.
- **G-STILL (i)** is unchanged: at `eps = 0`, the kernel's `w_0` against the referee's within `z_W`.
- **P-THREE.** At `eps = 1 + 1e-3`, G-STILL (iii)'s clause on the split modes must fail; on the Fejér form,
  `w_1 + w_2 = 1 - w_0`, about `1e-4` at beat 1 and `0.37` at beat 64. **P-HAND** stays on clause (i).

misfits: M-PLANT-OBS (P-THREE names its failing numbers), M-BAR-FROM-THE-READ (no value of the read exists; `z_W` is unchanged), M-CONTROL-CANNOT-FAIL (P-THREE makes the
amended clause fail), M-PLANT-SECTOR (P-THREE acts on the carrier's turn, nonzero in the other classes' weight, the sector
the plant acts on)

witness: `CIRISHolon.OneClass.one_class_read`, `CIRISHolon.ForcedThree.step_three_keeps_class`,
`CIRISHolon.SixCopies.whole_step_keeps_sector`
