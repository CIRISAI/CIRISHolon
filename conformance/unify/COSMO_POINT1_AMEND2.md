# COSMO-POINT-1, amendment 2: the critical density is the product of its two stated factors

2026-12-09. Committed alone before the rerun.

**What has been seen:** run 1 (`cosmo_point1_runs/RUN1.txt`), gates and plants only. G-C1, G-C2, G-C3, G-C4, G-C5a,
G-C5b and G-C7 are green and all 8 plants are caught. G-C6 is red: the instrument gives `h = 0.673209` and
`Omega_m = 0.313366` where section 2 has `0.673208` and `0.313367`. The instrument stopped there, as the stake
requires: no `chi2` at point F, Z or P was computed or printed.

**The fault.** Section 2 states the critical density at `h = 1` twice: as `8.09616e-11 eV^4`, and as
`1.05371e-5 GeV cm^-3` with `hbar c = 1.973269804e-5` eV cm. The product of the second is `8.0961867e-11 eV^4`. The
first was a slip in its sixth figure. Section 2's hand values were worked with the product; the instrument was
built with the slip, and the two differ by `3.3e-6`, which is the red gate.

**The constant as amended.** The critical density at `h = 1` is `1.05371e-5 GeV cm^-3 x (hbar c)^3 =
8.0961867e-11 eV^4`. Host and referee compute it from those 2 factors. Section 2's hand values and every gate stand
as written (G-C6 as amendment 1 has it).

misfits: M-PLANT-OBS, M-PLANT-SECTOR, M-BAR-FROM-THE-READ.

- M-PLANT-OBS, M-PLANT-SECTOR: no plant changes; each is nonzero in the sector the plant acts on.
- M-BAR-FROM-THE-READ: no bar moves. The constant is the one the hand values were worked with before any instrument
  existed, and no read has been taken.

witness: `CIRISHolon.StraightLine.lambda_cell_area`.
