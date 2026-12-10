# HAND-1, amendment 4: the plants as stage 1 reads them

2026-12-09. Committed alone, before any integral of HAND-1 on a staked list is taken.

**What has been seen:** the kernel's stage A and its driver (gate G-D1 green on the single frame, bit for bit with
the Rust twin on 1 and 4 threads); the driver's cost on the single frame; gate G-H1c's integrals on the single
frame as they arrive, each `|E2|` of order `1e-17`. No integral on `beat_list()` or `beat_rev_list()` exists.

**The fault.** Amendment 2 says the plants "stand, each against its gate as read at stage 1". Stage 1 reads the
logarithm `L` and no `D0`, and by amendment 1 the two polarisations carry one logarithm. Read that way, 3 plants
cannot turn their gates red:

- **P-H4** exchanges a link for the next axis's. Where that is the other polarisation, `L` does not change.
- **P-H5** moves `delta_plus` by `1e-4` on 1 axis. Stage 1 forms no `delta`.
- **P-H6** adds a logarithm of `1 / (12 pi^2)` to `Z_E`. Beside a real logarithm of `-1.845` the outcome is the same
  with it and without it.

**The plants at stage 1.**

- **P-H2:** the 9 integrals of G-H3 at stage 1 on `beat_list()` with the link's second-order term left out. G-H3 at
  stage 1 must fail.
- **P-H4:** on `beat_list()`, the link `A_2` with `q` along axis 0 at `q = 0.05`, read with the plant: the planted
  link is then `A_0`, along `q`. The planted `Z_B` must differ from the reversed beat's unplanted `Z_B` for the same
  pair by more than `2e-3`, twice the stage's tolerance on `Z`. This is G-H6 read on `Z_B` at 1 point, where the
  plant acts.
- **P-H5:** `L` on 1 axis of the plus polarisation moved by `0.01 + 2 N_L`, in the reader. G-H7 at stage 1 must fail.
- **P-H6:** on the single frame's integrals, where every `Z` is zero by T1, the reader must not report outcome 2;
  with a synthetic `0.5 ln(1 / q)` added to `Z_E` it must.
- **P-H7:** as amendment 2: the forward beat's 54 integrals again with the half tolerance replaced by `3e-1 q^2`, and
  G-H5 at stage 1 must fail. If the rule's own first pass already meets the finer tolerance, so that the coarse run
  returns the same bits, the plant is recorded as inert for that reason and G-H5 is convicted by P-H5's kind: the
  half-tolerance `Z_E` moved by `0.05 (-1)^i` over the 6 points, in the reader.
- **P-H1, P-H3, P-H8** are pointwise and stand as they are (`hand1_runs/referee_odd_pointwise.txt`,
  `referee_pointwise.txt`, and the kernel's `plants_hand1.sh`).

Nothing else in the stake or in amendments 1 to 3 changes.

misfits: M-PLANT-OBS, M-PLANT-SECTOR, M-BAR-FROM-THE-READ.

- M-PLANT-OBS, M-PLANT-SECTOR: each plant is restated so that it is nonzero in the sector the plant acts on, as
  stage 1 reads that sector.
- M-BAR-FROM-THE-READ: `2e-3` is twice the stage's tolerance and `0.01 + 2 N_L` is set from the stage's own noise;
  no integral on a staked list exists.

witness: `CIRISHolon.StraightLine.step2_three_frames_one_beat`.
