# COSMO-POINT-1, amendment 1: gate G-C6 reads the hand values to their printed figures

2026-12-09. Committed alone, before the instrument is built. **What has been seen:** nothing new; no instrument
exists and no distance has been computed at point F.

**The fault.** G-C6 asks that `h`, the share, `Omega_m`, `m1` and `omega_nu` "equal section 2's hand values to
`1e-6` relative". Section 2 prints them to 6, 6, 6, 7 and 4 figures (`0.673208`, `0.686579`, `0.313367`,
`2.240357` meV, `0.0006607`). A value printed to 4 figures is known to `8e-5`, and one printed as `0.313367` to
`1.6e-6`, so a correct instrument can fail the gate through the rounding of the stake's own text.

**The gate as amended.** G-C6, point F's construction: each of the 5 values, rounded to the figures section 2
prints, equals section 2's value EXACTLY. Plant P-C7 is unchanged: `omega_c = 5.364 omega_b` moves `h` to
`0.6737` and must fail it.

Nothing else in the stake changes.

misfits: M-PLANT-OBS, M-PLANT-SECTOR, M-BAR-FROM-THE-READ, M-FORMAT-FLOOR.

- M-PLANT-OBS, M-PLANT-SECTOR: plant P-C7 stands, and is nonzero in the sector the plant acts on.
- M-BAR-FROM-THE-READ: the bar is the number of figures the stake prints, fixed before any instrument exists.
- M-FORMAT-FLOOR: this amendment is that misfit met in a gate: a bar finer than the figures its reference was
  written to. The gate now compares at the reference's own figures and no finer.

witness: `CIRISHolon.StraightLine.lambda_cell_area`.
