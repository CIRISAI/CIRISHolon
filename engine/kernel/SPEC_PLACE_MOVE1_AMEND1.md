# SPEC_PLACE_MOVE1 amendment 1: the `.ref` line carries copy 0's band-+ phase

Committed alone, before the referee's change. It adds one field to section 1's `<out>.ref` line and nothing else.

**Seen.** PLACE-MOVE-1's G-LINE at the staked strengths (`conformance/unify/place_move1_run/logs/gline.txt` on
`unify/place-move1`): green at `X_0 / 2`, red at `X_0` (54 modes off the line) and `2 X_0` (306); the off-line modes' band-+
phases are a line folded at `0` (`omega = arccos` of the half trace lies in `[0, π]`). To test the folded line the host needs
the phase itself, not only its differences.

**The change.** After the five cumulative phases, the `.ref` line carries `omega_0 = -arg (lam_0)`, copy 0's band-+ phase as
`six` computes `lam_0`, as the hex of its bits.

misfits: M-PLANT-OBS, M-PLANT-SECTOR (no plant changes: P-BITS keeps its carrier, the turn, nonzero in every series, the sector the plant acts on)

witness: none, this branch carries no spine for the step; the stake on main carries its witnesses
