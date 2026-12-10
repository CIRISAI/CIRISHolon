# HAND-1, amendment 3: the zero on three equal frames is checked point by point, and the integral's gate is the single frame's

2026-12-09. Committed alone, before any integral of HAND-1 on a staked list is taken.

**What has been seen:** the kernel's stage A (65,536 points bit for bit); the driver's first run, on `triple_list()`,
the scalar field at `q = 0.4` and a tolerance of `4.8e-4`, which had not ended after 805 seconds on 4 threads and
printed no value before the lead session stopped it; and the pointwise check below
(`hand1_runs/referee_odd_pointwise.txt`). No value of `E2` exists on any list.

**The fault.** G-H1 asks for an integral over the zone on `triple_list()`. Three equal frames have the matrix
`cos 3 Omega - i sin 3 Omega (n . sigma)`, whose vector part vanishes wherever the frame's own quasi-energy is `pi / 3`
or `2 pi / 3`: on surfaces, not at points. The filled band changes hands across them, the integrand jumps there, and
the adaptive rule, whose tolerance in a box goes as the box's volume, never ends on a jump. `control_list()` has
curves of nodes (`lorentz3c_runs/geometry/NODES.md`) and the same holds there. The beat has 36 nodes, all points,
and the single frame 8.

**The gates as amended.**

- **G-H1, zero by T1, point by point.** On `triple_list()` at 4,096 fixed points, for each field and each of the 6
  values of `q`: `|f(k) + f(k + pi e_2)| <= 1e-12 (1 + |f(k)|)`, `f` the integrand. This is theorem T1 itself
  (`U(k + pi e_3) = -U(k)` in the stake's numbering of axes), and the integral over the zone is then zero for any rule
  that treats the two halves alike. The referee reads `1.0e-13`.
- **G-H1c, the integral, on the single frame.** On `frame_list()`: `|E2| <= 1e-9` for the scalar field and each
  `A_a` at each of the 6 `q` (stage 2), and `|E2| <= 3e-3 q^2` at stage 1 (amendment 2).
- **Plant P-H1** stands with the gate it now meets: `control_list()` in place of `triple_list()`; G-H1 must fail. The
  referee reads `38.75`.
- G-H2 keeps `control_list()` for its pointwise Ward residuals. No integral is taken on `triple_list()` or
  `control_list()` anywhere in this campaign.

Nothing else in the stake or in amendments 1 and 2 changes.

misfits: M-PLANT-OBS, M-PLANT-SECTOR, M-BAR-FROM-THE-READ.

- M-PLANT-OBS, M-PLANT-SECTOR: plant P-H1 stands and is nonzero in the sector the plant acts on.
- M-BAR-FROM-THE-READ: the bars are the stake's and amendment 2's; `1e-12` is the rounding of a sum of two values of
  the integrand, fixed with no integral taken.

witness: `CIRISHolon.StraightLine.step2_three_frames_one_beat`.
