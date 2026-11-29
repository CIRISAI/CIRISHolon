# BARYO-REPRO-0 — AMENDMENT 2 (2026-11-29): header items only

This amendment supplies header items (a witness statement, a misfit citation, and a pointer
to the plants' carriers and sectors) that `BARYO_REPRO0_AMENDMENT_1.md` lacked. It was written
after run 2 (`f0caac1`, results `a892e25`) and changes nothing in Amendment 1, in
`BARYO_REPRO0_PREREG.md` (frozen at `d923c04`) or in either run: no stake, tolerance, plant,
branch or outcome rule is touched and no number is re-read.

- `witness: none (every stake is a comparison of two numerical integrations of the density-matrix equation, and no theorem in lean/CIRISHolon/ instantiates it; the cross-check that exists is the prereg's gate G-X, the Gauss rule against the exponential-midpoint rule, which is evidence and not a Lean witness, and per the prereg it agrees only where the midpoint rule is in its asymptotic regime, K = 10 and 20 and kappa = 0.7 and 10^7, so it does not cover the large-K S1 that Amendment 1 corrected; that quantity is covered by the off-lattice finite-difference test of Amendment 1)`
- `misfits: M-PLANT-OBS, M-PLANT-SECTOR, M-VOLUME-SCALE, M-COND-PROBE`
  - `M-PLANT-SECTOR`: stated below for the plants of record, which the frozen prereg already gives with their sectors; this amendment adds no plant.
  - `M-PLANT-OBS`: the amendment's own off-lattice test is a plant-like check at points that are not T5's; it failed on the old code before the fix (agreement 0.88 and 0.79 at K = 1000) and passed after, so it fires on the carrier of record, the instrument's own S1.
  - `M-VOLUME-SCALE`: the match is the word "off-lattice", meaning test points off T5's table of (K, p, delta-epsilon), not a spatial lattice. The nearby concern is real in a different form: a grid must keep its resolution as the coupling K grows. The instrument's grid is fixed in ln z at 1,000 Gauss grids at every K, and its own error estimate, not a scaling rule, decides VOID; at K = 100 and 300 on the old code that estimate did return VOID.
  - `M-COND-PROBE`: a false contact of the audit's keyword (the phrase "inside the 10^-6 figure" in Amendment 1 is a tolerance). No operator is applied after a step in this instrument; the tangent equation is the linearised dynamics itself.

## Plants: carrier and sector

The plants are the prereg's own section "Plants" (ten plants, each with its carrier, the sector
it must be nonzero in, and where it lands on paper), unchanged by Amendment 1. The carrier of
record for the quantity Amendment 1 corrected is `S1`, the first-order slope at kappa = 0; the
sector it is nonzero in is the washed-population part of the tangent equation, `R(Z1)`, which
is where the large-K failure lived. The prereg's P-DOUBLE and P-SIGN read the same slope and are
nonzero in the flavour coherence, as the prereg states. None of the prereg's plants was
changed, added or re-fired by this amendment.
