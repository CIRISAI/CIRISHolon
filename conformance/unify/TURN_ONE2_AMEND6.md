# TURN-ONE-2, amendment 6: both sides of G-PLACE are solved alike

2027-01-02. Committed alone, before the stage is run again. It changes no rule, no answer, no bar, no expected value and
nothing a gate or a plant counts as caught.

## What was seen

- **The run under amendment 5 stopped at stage `place`.** Every gate before it is green with its plant convicted: G-COUNT;
  G-ZERO and G-HEAVY on 15, 21 and 27; G-REPLAY; G-FORM-PIN's first clause; G-TURN, G-RAY, G-EMBED and G-BITS on 21, 15 and
  27 (`turn_one2_runs/logs_cpu/`).
- **G-PLACE red**, bar `b_P = 7.748e-14`, at each of places 1 and 2: T-ONE 81 of 108 modes, the largest difference
  `6.802e-12`; T-FRAME 68 of 108, the largest `5.563e-8`. P-PLACE passes at 0 of 108, convicted.
- **The cause is the driver's.** Place 0 is the two form cells O11 and F11. The stake runs them with `vec=1`, and since
  amendment 3 item 1 that flag returns converged eigenpairs, their rates with them. Stage `place` goes on asking for its five
  form jobs without it. So the gate held converged levels at place 0 against the record's unpolished roots at places 1 and 2.
  The rerun under amendment 3 stopped at bits on box 21 and nothing ran under amendment 4, so no run had met this stage since.
- **Two controls** (`turn_one2_runs/logs_cpu/place_controls.txt`).
  - The record's solve on both sides, at the staked point: 108 of 108 modes for each carrier and place, the largest
    differences `4.441e-16`, `4.441e-16`, `4.441e-16` and `6.662e-16`. These are the first run's four numbers
    (`turn_one2_runs/logs/gplace.txt`). P-PLACE passes at 0 of 108.
  - The converged solve on both sides, off the staked point, at a turn of `0.03` in place of `0.0214`: 108 of 108 for each,
    the largest from `4.441e-16` to `6.662e-16`. P-PLACE passes at 0 of 108.
- **Counts taken by this amendment's reader on the run's 36 form files**, with no rate printed and no kernel table opened: no
  level is at or under the NOT-READ bar, and under P-CROSS's swap all twelve lines are CROSSED.
- **Not seen:** the converged levels at places 1 and 2 at the staked turn; a rate of any kernel table of an eigen-start; a
  line.

## The amendment

1. **G-PLACE.** The five form jobs of stage `place` run with `vec=1`. Amendment 3 item 1 names the 36 form cells and P-FORM's
   run, so place 0 is converged by it and these five jobs are not named there. The stake compares "the form's six rates at
   place `p = 1, 2` against place 0", one quantity on both sides, and this makes it one. What the gate asks (every one of the
   108 modes, both carriers, both places), its bar `b_P`, and what convicts P-PLACE stand. The polish stops at a residual of
   `2 b_P`, so a level whose two places stop a step apart can differ by more than `b_P`; if one does, the gate is red and the
   run stops.
2. **P-SCOPE is built as amendment 3 item 7 writes it.** The host answered T-ONE's half without reading a file, so that half
   could not fail. It now reads P-CONV's planted cell in place of box 21's T-ONE cell, and T-ONE's lines fire NOT-READ when
   that cell holds a level over `2 b_P`.
3. **G-DISTINCT and G-ASSIGN print what fails.** Amendment 3 item 7 asks for the cell, mode and residual of a level that
   fails. The host printed the counts alone. It now prints each failing mode with its levels: for G-DISTINCT the number
   compared, for G-ASSIGN the level's own residual, since that gate compares overlaps and has no number of its own.
4. The run goes on from stage `place`, after stage `digests`, which is made again because it binds the host and the host
   has changed. The tables and the other logs of the stages before `place` stand.
5. The stages behind it were read for the same fault. Every form job of `conv`, `gvec` and `gcells` asks for `vec=1`, and
   `second`, `lines` and `beside` run none.

## Known, and not changed here

- **P-BOX asks BOX of every line not CROSSED, and FEW comes before BOX in the order of the branches.** If a line fires FEW, the
  planted line fires FEW too, P-BOX does not convict, and the run stops before a line is printed. Taking a FEW line out of
  P-BOX's sector changes what the plant counts as caught, so it is the research lead's. It is named here before a count of
  one-rate starts has been seen. G-ONE-P asks that each start be one rate at more than half of the modes. That does not rule
  FEW out, which needs a line's two levels one rate at the same modes.
- **P-SCOPE cannot show T-ONE's red spilling over to T-FRAME.** The T-FRAME lines are NOT-READ unplanted too (amendment 3 item
  8), so that half fails only where the planted read lifts their own red.

The host and the driver with items 1 to 3 are committed alone after this file and before the run.
