# KBENCH-1, amendment 1 (before any timing is taken)

Frozen 2026-12-04, before the harness exists and before any timing. It changes how M3 is read
on a tier whose scene does not do the same work on every rendered frame.

Scene 1 steps its walk on about one rendered frame in thirty and restarts it every fifteen
steps. A median over frames is the cost of a frame that takes no step, and hides the step.

- **M3** is the mean over the 600 frames: the amortised cost of a rendered frame, its share of
  the steps and the restart included. Bars B1 and B2 read this mean.
- **M3a** is the median, reported beside it.
- **M3b** is the mean over the frames that take a step, reported beside it.
- KG3 (quiet machine) compares the M3 means of the two runs.

Both engines do the same work on each rendered frame; the work is listed per engine in
`SPEC_D1.md` section 10. Nothing else in `KBENCH1_STAKE.md` changes.
