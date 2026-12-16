# Amendment 2: measure the speed at the shifted zero

**Superseded before implementation.** The requested read is the joint pole
comparison after the kernel upgrade. See [the bridge assessment](RCA_KERNEL_BRIDGES.md).

**Scope: a diagnostic after the original run.** The frozen speed comparison
remains `NOT-READ`. The census and the exact node replay are already known.
The replay found two zero modes at `k_y = pi/288`. Counting tiny negative
rounding errors as occupied states gave a misleading count of four.

The original test treated zero momentum as the bottom of a massive band.
Instead, follow each equal-copy spin wave through the actual crossing.
`StraightLine.span_beat` gives six half-cell steps per axis in three frames.
The two spin waves therefore predict signed slopes `+6` and `-6` in
half-cells per beat, or `+1` and `-1` in cells per frame.

Run the pinned PAIR_B WASM on `L = 6, 12, 18, 24`. Use the normalized
spinors `(1, ±i)` with equal copies. At `pi/288 ± h`, for both original
steps `h = 0.001, 0.002`, take minus the phase of the input/output overlap
after one beat. Subtract the two phases and divide by `2h`. Require the
existing node identities and plant, and compare every wave to its predicted
phase with G-GC0's `1e-13` component bar. For six equal components the
overlap error is bounded by `sqrt(6) * 1e-13`; the slope error bar is
`asin(sqrt(6) * 1e-13) / h`. Plant: exchange the predicted spin signs;
the slope error must exceed 6 (half the separation). Any failure stops
the diagnostic. Otherwise report both signed slopes as `Y-CROSSING`.

This measures propagation along y in one sector. It supplies neither the
massive charged speed at rest nor a transverse gauge speed.

---
*Audit footer, added 2026-12-16 for `Audit/prereg_audit.py`; nothing above moved. This diagnostic was superseded before it was built, so none of it ran.*

witness: `StraightLine.span_beat` (six half-cell steps on each axis in a beat)

**misfits:** M-PLANT-OBS, M-PLANT-SECTOR, M-BARE-CHARGE.
- **M-PLANT-OBS.** The plant was never run, so it has convicted nothing.
- **M-PLANT-SECTOR.** The sector the plant acts on is nonzero in both normalized spinors `(1, ±i)` with equal copies, the only two waves the diagnostic reads.
- **M-BARE-CHARGE.** The amendment says it supplies no massive charged speed. No bare charged pair is read.
